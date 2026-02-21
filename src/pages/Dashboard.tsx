import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthContext } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Video, Plus, LogIn, LogOut, Copy, Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import HeroSection from '@/components/dashboard/HeroSection';
import FeaturesSection from '@/components/dashboard/FeaturesSection';
import PortfolioSection from '@/components/dashboard/PortfolioSection';
export default function Dashboard() {
  const { user, signOut,session } = useAuthContext();
  const navigate = useNavigate();
  const [joinId, setJoinId] = useState('');
  const [creating, setCreating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [newRoomId, setNewRoomId] = useState('');

  const createMeeting = async () => {
    setCreating(true);
    const { data, error } = await supabase
      .from('rooms')
      .insert({ name: 'New Meeting', created_by: user!.id })
      .select('id')
      .single();

    if (error) {
      toast.error('Failed to create meeting');
      setCreating(false);
      return;
    }

    setNewRoomId(data.id);
    setCreating(false);
  };

  const copyAndJoin = async () => {
    await navigator.clipboard.writeText(`${window.location.origin}/meet/${newRoomId}`);
    setCopied(true);
    setTimeout(() => navigate(`/meet/${newRoomId}`), 500);
  };

  const joinMeeting = () => {
    const id = joinId.trim();
    if (!id) return;
    // Support full URL or just ID
    const match = id.match(/meet\/([a-f0-9-]+)/);
    navigate(`/meet/${match ? match[1] : id}`);
  };
if(session === null) {
  navigate('/auth');
  return null;
}
  const displayName = user?.user_metadata?.display_name || user?.email?.split('@')[0] || 'User';

  return (
    <div className="min-h-screen bg-background">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full gradient-primary opacity-5 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] rounded-full gradient-accent opacity-5 blur-3xl" />
      </div>

      <header className="relative border-b border-border/50 glass">
        <div className="container mx-auto flex items-center justify-between h-16 px-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl gradient-primary">
              <Video className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold">MeetStack</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground hidden sm:block">
              Hi, {displayName}
            </span>
            <Button variant="ghost" size="sm" onClick={()=>{
              signOut();
              navigate('/auth');
            }}>
              <LogOut className="h-4 w-4 mr-2" /> Sign Out
            </Button>
          </div>
        </div>
      </header>

      <main className="relative container mx-auto px-4 py-16 max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-4">
            Video meetings for <span className="text-gradient">everyone</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-lg mx-auto">
            Create or join secure, real-time video meetings instantly. No downloads required.
          </p>
        </motion.div>

        <div className="grid gap-6 sm:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="glass-strong h-full shadow-glow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="h-5 w-5 text-primary" /> New Meeting
                </CardTitle>
                <CardDescription>Create a new meeting room and invite others</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {newRoomId ? (
                  <>
                    <div className="flex items-center gap-2 bg-muted rounded-lg p-3">
                      <code className="text-xs flex-1 truncate font-mono text-muted-foreground">
                        {window.location.origin}/meet/{newRoomId}
                      </code>
                    </div>
                    <Button className="w-full gradient-primary" onClick={copyAndJoin}>
                      {copied ? <Check className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
                      {copied ? 'Copied! Joining...' : 'Copy Link & Join'}
                    </Button>
                  </>
                ) : (
                  <Button
                    className="w-full gradient-primary"
                    onClick={createMeeting}
                    disabled={creating}
                  >
                    <Video className="h-4 w-4 mr-2" />
                    {creating ? 'Creating...' : 'Start a Meeting'}
                  </Button>
                )}
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="glass-strong h-full shadow-glow-accent">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <LogIn className="h-5 w-5 text-accent" /> Join Meeting
                </CardTitle>
                <CardDescription>Enter a meeting ID or link to join</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Input
                  placeholder="Paste meeting link or ID"
                  value={joinId}
                  onChange={(e) => setJoinId(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && joinMeeting()}
                  className="font-mono text-sm"
                />
                <Button
                  className="w-full"
                  variant="secondary"
                  onClick={joinMeeting}
                  disabled={!joinId.trim()}
                >
                  <LogIn className="h-4 w-4 mr-2" /> Join
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </div>
        <HeroSection />
        <FeaturesSection />
        <PortfolioSection />  
      </main>
    </div>
  );
}
