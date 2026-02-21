import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { User, X } from 'lucide-react';
import type { Participant } from '@/hooks/useRoomParticipants';

interface ParticipantsPanelProps {
  participants: Participant[];
  currentUserId: string;
  onClose: () => void;
}

export function ParticipantsPanel({ participants, currentUserId, onClose }: ParticipantsPanelProps) {
  return (
    <div className="glass-strong rounded-2xl flex flex-col h-full w-80">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border/30">
        <h3 className="font-semibold text-sm">Participants ({participants.length})</h3>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <ScrollArea className="flex-1 px-4 py-3">
        <div className="space-y-2">
          {participants.map((p) => (
            <div key={p.id} className="flex items-center gap-3 px-3 py-2 rounded-xl bg-secondary/50">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                <User className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  {p.display_name || 'Anonymous'}
                  {p.user_id === currentUserId && (
                    <span className="ml-1 text-xs text-muted-foreground">(You)</span>
                  )}
                </p>
              </div>
              <div className="h-2 w-2 rounded-full bg-accent" />
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
