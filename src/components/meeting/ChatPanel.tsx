import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, X } from 'lucide-react';
import type { ChatMessage } from '@/hooks/useRoomChat';
import type { Participant } from '@/hooks/useRoomParticipants';
import { cn } from '@/lib/utils';

interface ChatPanelProps {
  messages: ChatMessage[];
  participants: Participant[];
  currentUserId: string;
  onSend: (content: string) => void;
  onClose: () => void;
}

export function ChatPanel({ messages, participants, currentUserId, onSend, onClose }: ChatPanelProps) {
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const getName = (uid: string) => {
    const p = participants.find(p => p.user_id === uid);
    return p?.display_name || 'Unknown';
  };

  const handleSend = () => {
    if (!input.trim()) return;
    onSend(input);
    setInput('');
  };

  return (
    <div className="glass-strong rounded-2xl flex flex-col h-full w-80">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border/30">
        <h3 className="font-semibold text-sm">Chat</h3>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <ScrollArea className="flex-1 px-4 py-3">
        <div className="space-y-3">
          {messages.map((msg) => {
            const isMe = msg.user_id === currentUserId;
            return (
              <div key={msg.id} className={cn('flex flex-col', isMe && 'items-end')}>
                <span className="text-[10px] text-muted-foreground mb-0.5">
                  {isMe ? 'You' : getName(msg.user_id)}
                </span>
                <div className={cn(
                  'rounded-xl px-3 py-2 text-sm max-w-[220px] break-words',
                  isMe ? 'gradient-primary text-primary-foreground' : 'bg-secondary'
                )}>
                  {msg.content}
                </div>
              </div>
            );
          })}
          <div ref={scrollRef} />
        </div>
      </ScrollArea>

      <div className="p-3 border-t border-border/30 flex gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
          className="text-sm"
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
        />
        <Button size="icon" className="shrink-0 gradient-primary" onClick={handleSend} disabled={!input.trim()}>
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
