import { useEffect, useRef } from 'react';
import { Mic, MicOff, User } from 'lucide-react';
import { cn } from '@/lib/utils';

interface VideoTileProps {
  stream: MediaStream | null;
  label: string;
  isMuted?: boolean;
  isLocal?: boolean;
  className?: string;
}

export function VideoTile({ stream, label, isMuted, isLocal, className }: VideoTileProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  const hasVideo = stream?.getVideoTracks().some(t => t.enabled);

  return (
    <div className={cn(
      'relative rounded-2xl overflow-hidden bg-secondary/50 border border-border/30 aspect-video',
      isLocal && 'ring-2 ring-primary/30',
      className
    )}>
      {hasVideo ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={isLocal}
          className={cn('w-full h-full object-cover', isLocal && 'scale-x-[-1]')}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
            <User className="h-10 w-10 text-muted-foreground" />
          </div>
        </div>
      )}

      <div className="absolute bottom-3 left-3 flex items-center gap-2">
        <span className="glass rounded-lg px-3 py-1 text-xs font-medium truncate max-w-[150px]">
          {label} {isLocal && '(You)'}
        </span>
        {isMuted !== undefined && (
          <span className={cn('rounded-lg p-1.5', isMuted ? 'bg-destructive/80' : 'glass')}>
            {isMuted ? <MicOff className="h-3 w-3 text-destructive-foreground" /> : <Mic className="h-3 w-3" />}
          </span>
        )}
      </div>
    </div>
  );
}
