
-- Tables first
CREATE TABLE public.rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL DEFAULT 'Untitled Meeting',
  created_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.participants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text,
  joined_at timestamptz NOT NULL DEFAULT now(),
  left_at timestamptz,
  UNIQUE (room_id, user_id)
);

CREATE TABLE public.messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.signaling (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
  from_user uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  to_user uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('offer', 'answer', 'ice-candidate')),
  payload jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Helper functions
CREATE OR REPLACE FUNCTION public.is_room_participant(_room_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.participants
    WHERE room_id = _room_id
      AND user_id = auth.uid()
      AND left_at IS NULL
  )
$$;

CREATE OR REPLACE FUNCTION public.is_room_creator(_room_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.rooms
    WHERE id = _room_id
      AND created_by = auth.uid()
  )
$$;

-- RLS
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.signaling ENABLE ROW LEVEL SECURITY;

-- Rooms policies
CREATE POLICY "Authenticated can create rooms" ON public.rooms FOR INSERT TO authenticated WITH CHECK (created_by = auth.uid());
CREATE POLICY "Participants or creator can view rooms" ON public.rooms FOR SELECT TO authenticated USING (public.is_room_participant(id) OR created_by = auth.uid());
CREATE POLICY "Creator can delete rooms" ON public.rooms FOR DELETE TO authenticated USING (created_by = auth.uid());

-- Participants policies
CREATE POLICY "Room participants can view" ON public.participants FOR SELECT TO authenticated USING (public.is_room_participant(room_id) OR user_id = auth.uid());
CREATE POLICY "Users can join" ON public.participants FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own participation" ON public.participants FOR UPDATE TO authenticated USING (user_id = auth.uid());

-- Messages policies
CREATE POLICY "Participants can view messages" ON public.messages FOR SELECT TO authenticated USING (public.is_room_participant(room_id));
CREATE POLICY "Participants can send messages" ON public.messages FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid() AND public.is_room_participant(room_id));

-- Signaling policies
CREATE POLICY "Users can read their signals" ON public.signaling FOR SELECT TO authenticated USING (to_user = auth.uid());
CREATE POLICY "Participants can send signals" ON public.signaling FOR INSERT TO authenticated WITH CHECK (from_user = auth.uid() AND public.is_room_participant(room_id));
CREATE POLICY "Users can delete consumed signals" ON public.signaling FOR DELETE TO authenticated USING (to_user = auth.uid());

-- Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.signaling;
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.participants;
