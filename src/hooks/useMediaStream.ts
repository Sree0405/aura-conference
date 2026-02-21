import { useState, useCallback, useRef, useEffect } from 'react';

export function useMediaStream() {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const originalStream = useRef<MediaStream | null>(null);

  const startMedia = useCallback(async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
      });
      originalStream.current = s;
      setStream(s);
      return s;
    } catch (err) {
      console.error('Failed to get media:', err);
      // Try audio only
      try {
        const s = await navigator.mediaDevices.getUserMedia({ audio: true });
        originalStream.current = s;
        setStream(s);
        setIsVideoEnabled(false);
        return s;
      } catch {
        return null;
      }
    }
  }, []);

  const toggleAudio = useCallback(() => {
    if (stream) {
      stream.getAudioTracks().forEach(t => { t.enabled = !t.enabled; });
      setIsAudioEnabled(prev => !prev);
    }
  }, [stream]);

  const toggleVideo = useCallback(() => {
    if (stream) {
      stream.getVideoTracks().forEach(t => { t.enabled = !t.enabled; });
      setIsVideoEnabled(prev => !prev);
    }
  }, [stream]);

  const startScreenShare = useCallback(async () => {
    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      setStream(screenStream);
      setIsScreenSharing(true);

      screenStream.getVideoTracks()[0].onended = () => {
        if (originalStream.current) {
          setStream(originalStream.current);
          setIsScreenSharing(false);
        }
      };

      return screenStream;
    } catch {
      return null;
    }
  }, []);

  const stopScreenShare = useCallback(() => {
    if (originalStream.current) {
      setStream(originalStream.current);
      setIsScreenSharing(false);
    }
  }, []);

  const stopMedia = useCallback(() => {
    stream?.getTracks().forEach(t => t.stop());
    originalStream.current?.getTracks().forEach(t => t.stop());
    setStream(null);
    originalStream.current = null;
  }, [stream]);

  useEffect(() => {
    return () => {
      stream?.getTracks().forEach(t => t.stop());
      originalStream.current?.getTracks().forEach(t => t.stop());
    };
  }, []);

  return {
    stream, isAudioEnabled, isVideoEnabled, isScreenSharing,
    startMedia, toggleAudio, toggleVideo, startScreenShare, stopScreenShare, stopMedia,
  };
}
