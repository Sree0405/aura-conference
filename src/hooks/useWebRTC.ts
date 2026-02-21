import { useState, useRef, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

const ICE_SERVERS: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

interface PeerState {
  pc: RTCPeerConnection;
  stream: MediaStream;
}

export function useWebRTC(roomId: string, userId: string, localStream: MediaStream | null) {
  const [peers, setPeers] = useState<Map<string, MediaStream>>(new Map());
  const peerConnections = useRef<Map<string, PeerState>>(new Map());
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  const createPeerConnection = useCallback((remoteUserId: string) => {
    if (peerConnections.current.has(remoteUserId)) return peerConnections.current.get(remoteUserId)!.pc;

    const pc = new RTCPeerConnection(ICE_SERVERS);
    const remoteStream = new MediaStream();

    // Add local tracks
    if (localStream) {
      localStream.getTracks().forEach(track => pc.addTrack(track, localStream));
    }

    pc.ontrack = (event) => {
      event.streams[0]?.getTracks().forEach(track => remoteStream.addTrack(track));
      setPeers(prev => new Map(prev).set(remoteUserId, remoteStream));
    };

    pc.onicecandidate = async (event) => {
      if (event.candidate) {
        await supabase.from('signaling').insert({
          room_id: roomId,
          from_user: userId,
          to_user: remoteUserId,
          type: 'ice-candidate',
          payload: { candidate: event.candidate.toJSON() } as any,
        });
      }
    };

    pc.oniceconnectionstatechange = () => {
      if (pc.iceConnectionState === 'disconnected' || pc.iceConnectionState === 'failed') {
        removePeer(remoteUserId);
      }
    };

    peerConnections.current.set(remoteUserId, { pc, stream: remoteStream });
    return pc;
  }, [localStream, roomId, userId]);

  const createOffer = useCallback(async (remoteUserId: string) => {
    const pc = createPeerConnection(remoteUserId);
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);

    await supabase.from('signaling').insert({
      room_id: roomId,
      from_user: userId,
      to_user: remoteUserId,
      type: 'offer',
      payload: { sdp: offer } as any,
    });
  }, [createPeerConnection, roomId, userId]);

  const handleOffer = useCallback(async (fromUserId: string, sdp: RTCSessionDescriptionInit) => {
    const pc = createPeerConnection(fromUserId);
    await pc.setRemoteDescription(new RTCSessionDescription(sdp));
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);

    await supabase.from('signaling').insert({
      room_id: roomId,
      from_user: userId,
      to_user: fromUserId,
      type: 'answer',
      payload: { sdp: answer } as any,
    });
  }, [createPeerConnection, roomId, userId]);

  const handleAnswer = useCallback(async (fromUserId: string, sdp: RTCSessionDescriptionInit) => {
    const peer = peerConnections.current.get(fromUserId);
    if (peer) await peer.pc.setRemoteDescription(new RTCSessionDescription(sdp));
  }, []);

  const handleIceCandidate = useCallback(async (fromUserId: string, candidate: RTCIceCandidateInit) => {
    const peer = peerConnections.current.get(fromUserId);
    if (peer) await peer.pc.addIceCandidate(new RTCIceCandidate(candidate));
  }, []);

  const removePeer = useCallback((peerId: string) => {
    const peer = peerConnections.current.get(peerId);
    if (peer) {
      peer.pc.close();
      peerConnections.current.delete(peerId);
      setPeers(prev => {
        const next = new Map(prev);
        next.delete(peerId);
        return next;
      });
    }
  }, []);

  // Listen for signaling messages
  useEffect(() => {
    if (!roomId || !userId || !localStream) return;

    const channel = supabase
      .channel(`signaling-${roomId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'signaling', filter: `to_user=eq.${userId}` },
        async (payload) => {
          const signal = payload.new as any;
          if (signal.from_user === userId) return;

          switch (signal.type) {
            case 'offer':
              await handleOffer(signal.from_user, signal.payload.sdp);
              break;
            case 'answer':
              await handleAnswer(signal.from_user, signal.payload.sdp);
              break;
            case 'ice-candidate':
              await handleIceCandidate(signal.from_user, signal.payload.candidate);
              break;
          }

          // Clean up consumed signal
          await supabase.from('signaling').delete().eq('id', signal.id);
        }
      )
      .subscribe();

    channelRef.current = channel;

    return () => {
      channel.unsubscribe();
    };
  }, [roomId, userId, localStream, handleOffer, handleAnswer, handleIceCandidate]);

  const cleanup = useCallback(() => {
    peerConnections.current.forEach(({ pc }) => pc.close());
    peerConnections.current.clear();
    setPeers(new Map());
    channelRef.current?.unsubscribe();
  }, []);

  return { peers, createOffer, removePeer, cleanup };
}
