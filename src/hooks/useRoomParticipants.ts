import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface Participant {
  id: string;
  user_id: string;
  display_name: string | null;
  joined_at: string;
  left_at: string | null;
}

export function useRoomParticipants(roomId: string, userId: string, displayName: string) {
  const [participants, setParticipants] = useState<Participant[]>([]);

  const joinRoom = useCallback(async () => {
    // Upsert: rejoin if already exists
    await supabase.from('participants').upsert(
      { room_id: roomId, user_id: userId, display_name: displayName, left_at: null, joined_at: new Date().toISOString() },
      { onConflict: 'room_id,user_id' }
    );
  }, [roomId, userId, displayName]);

  const leaveRoom = useCallback(async () => {
    await supabase
      .from('participants')
      .update({ left_at: new Date().toISOString() })
      .eq('room_id', roomId)
      .eq('user_id', userId);
  }, [roomId, userId]);

  useEffect(() => {
    if (!roomId) return;

    // Load current participants
    const load = async () => {
      const { data } = await supabase
        .from('participants')
        .select('*')
        .eq('room_id', roomId)
        .is('left_at', null);
      if (data) setParticipants(data);
    };
    load();

    // Subscribe to changes
    const channel = supabase
      .channel(`participants-${roomId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'participants', filter: `room_id=eq.${roomId}` },
        () => { load(); }
      )
      .subscribe();

    return () => { channel.unsubscribe(); };
  }, [roomId]);

  return { participants, joinRoom, leaveRoom };
}
