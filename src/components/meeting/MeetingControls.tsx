import { Button } from '@/components/ui/button';
import {
  Mic, MicOff, Video, VideoOff, MonitorUp, MonitorOff,
  MessageSquare, Users, PhoneOff
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface MeetingControlsProps {
  isAudioEnabled: boolean;
  isVideoEnabled: boolean;
  isScreenSharing: boolean;
  isChatOpen: boolean;
  isParticipantsOpen: boolean;
  onToggleAudio: () => void;
  onToggleVideo: () => void;
  onToggleScreenShare: () => void;
  onToggleChat: () => void;
  onToggleParticipants: () => void;
  onLeave: () => void;
  unreadMessages?: number;
}

export function MeetingControls({
  isAudioEnabled, isVideoEnabled, isScreenSharing,
  isChatOpen, isParticipantsOpen,
  onToggleAudio, onToggleVideo, onToggleScreenShare,
  onToggleChat, onToggleParticipants, onLeave,
  unreadMessages = 0,
}: MeetingControlsProps) {
  return (
    <div className="glass-strong rounded-2xl px-4 py-3 flex items-center gap-2 sm:gap-3">
      <Button
        variant="ghost"
        size="icon"
        onClick={onToggleAudio}
        className={cn('rounded-xl h-12 w-12', !isAudioEnabled && 'bg-destructive/20 text-destructive hover:bg-destructive/30')}
      >
        {isAudioEnabled ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
      </Button>

      <Button
        variant="ghost"
        size="icon"
        onClick={onToggleVideo}
        className={cn('rounded-xl h-12 w-12', !isVideoEnabled && 'bg-destructive/20 text-destructive hover:bg-destructive/30')}
      >
        {isVideoEnabled ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
      </Button>

      <Button
        variant="ghost"
        size="icon"
        onClick={onToggleScreenShare}
        className={cn('rounded-xl h-12 w-12', isScreenSharing && 'bg-accent/20 text-accent hover:bg-accent/30')}
      >
        {isScreenSharing ? <MonitorOff className="h-5 w-5" /> : <MonitorUp className="h-5 w-5" />}
      </Button>

      <div className="w-px h-8 bg-border/50 mx-1 hidden sm:block" />

      <Button
        variant="ghost"
        size="icon"
        onClick={onToggleChat}
        className={cn('rounded-xl h-12 w-12 relative', isChatOpen && 'bg-primary/20 text-primary hover:bg-primary/30')}
      >
        <MessageSquare className="h-5 w-5" />
        {unreadMessages > 0 && (
          <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full gradient-primary text-[10px] font-bold text-primary-foreground">
            {unreadMessages}
          </span>
        )}
      </Button>

      <Button
        variant="ghost"
        size="icon"
        onClick={onToggleParticipants}
        className={cn('rounded-xl h-12 w-12', isParticipantsOpen && 'bg-primary/20 text-primary hover:bg-primary/30')}
      >
        <Users className="h-5 w-5" />
      </Button>

      <div className="w-px h-8 bg-border/50 mx-1 hidden sm:block" />

      <Button
        size="icon"
        onClick={onLeave}
        className="rounded-xl h-12 w-12 bg-destructive hover:bg-destructive/90 text-destructive-foreground"
      >
        <PhoneOff className="h-5 w-5" />
      </Button>
    </div>
  );
}
