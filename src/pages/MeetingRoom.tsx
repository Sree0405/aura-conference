import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuthContext } from '@/contexts/AuthContext';
import { useMediaStream } from '@/hooks/useMediaStream';
import { useWebRTC } from '@/hooks/useWebRTC';
import { useRoomChat } from '@/hooks/useRoomChat';
import { useRoomParticipants } from '@/hooks/useRoomParticipants';
import { VideoTile } from '@/components/meeting/VideoTile';
import { MeetingControls } from '@/components/meeting/MeetingControls';
import { ChatPanel } from '@/components/meeting/ChatPanel';
import { ParticipantsPanel } from '@/components/meeting/ParticipantsPanel';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';

export default function MeetingRoom() {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const { user } = useAuthContext();
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isParticipantsOpen, setIsParticipantsOpen] = useState(false);
  const [joined, setJoined] = useState(false);

  const displayName = user?.user_metadata?.display_name || user?.email?.split('@')[0] || 'User';

  const {
    stream, isAudioEnabled, isVideoEnabled, isScreenSharing,
    startMedia, toggleAudio, toggleVideo, startScreenShare, stopScreenShare, stopMedia,
  } = useMediaStream();

  const { peers, createOffer, cleanup } = useWebRTC(
    roomId || '', user?.id || '', stream
  );

  const { messages, sendMessage } = useRoomChat(roomId || '', user?.id || '');
  const { participants, joinRoom, leaveRoom } = useRoomParticipants(
    roomId || '', user?.id || '', displayName
  );

  // Join flow
  useEffect(() => {
    if (!roomId || !user || joined) return;

    const init = async () => {
      await startMedia();
      await joinRoom();
      setJoined(true);
    };
    init();

    return () => {
      leaveRoom();
      stopMedia();
      cleanup();
    };
  }, [roomId, user?.id]);

  // When new participants join, create offers to them
  useEffect(() => {
    if (!joined || !stream || !user) return;

    participants.forEach((p) => {
      if (p.user_id !== user.id && !peers.has(p.user_id)) {
        createOffer(p.user_id);
      }
    });
  }, [participants, joined, stream, user?.id]);

  const handleLeave = async () => {
    await leaveRoom();
    stopMedia();
    cleanup();
    navigate('/');
  };

  const handleScreenShare = () => {
    if (isScreenSharing) stopScreenShare();
    else startScreenShare();
  };

  if (!user || !roomId) return null;

  const gridCols = (() => {
    const total = peers.size + 1;
    if (total <= 1) return 'grid-cols-1';
    if (total <= 2) return 'grid-cols-1 sm:grid-cols-2';
    if (total <= 4) return 'grid-cols-2';
    if (total <= 6) return 'grid-cols-2 sm:grid-cols-3';
    return 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4';
  })();

  const sidePanel = isChatOpen || isParticipantsOpen;

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      {/* Video Grid */}
      <div className="flex-1 flex overflow-hidden">
        <div className={cn('flex-1 p-3 sm:p-4 overflow-auto transition-all')}>
          <div className={cn('grid gap-3 h-full auto-rows-fr', gridCols)}>
            <VideoTile
              stream={stream}
              label={displayName}
              isMuted={!isAudioEnabled}
              isLocal
            />
            {Array.from(peers.entries()).map(([peerId, peerStream]) => {
              const p = participants.find(p => p.user_id === peerId);
              return (
                <VideoTile
                  key={peerId}
                  stream={peerStream}
                  label={p?.display_name || 'Participant'}
                />
              );
            })}
          </div>
        </div>

        {/* Side Panel */}
        {sidePanel && (
          <div className="w-80 shrink-0 p-3 pl-0 hidden sm:block">
            {isChatOpen && (
              <ChatPanel
                messages={messages}
                participants={participants}
                currentUserId={user.id}
                onSend={sendMessage}
                onClose={() => setIsChatOpen(false)}
              />
            )}
            {isParticipantsOpen && !isChatOpen && (
              <ParticipantsPanel
                participants={participants}
                currentUserId={user.id}
                onClose={() => setIsParticipantsOpen(false)}
              />
            )}
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="p-4 flex justify-center">
        <MeetingControls
          isAudioEnabled={isAudioEnabled}
          isVideoEnabled={isVideoEnabled}
          isScreenSharing={isScreenSharing}
          isChatOpen={isChatOpen}
          isParticipantsOpen={isParticipantsOpen}
          onToggleAudio={toggleAudio}
          onToggleVideo={toggleVideo}
          onToggleScreenShare={handleScreenShare}
          onToggleChat={() => { setIsChatOpen(!isChatOpen); setIsParticipantsOpen(false); }}
          onToggleParticipants={() => { setIsParticipantsOpen(!isParticipantsOpen); setIsChatOpen(false); }}
          onLeave={handleLeave}
        />
      </div>
    </div>
  );
}
