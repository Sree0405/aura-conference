import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthContext } from '@/contexts/AuthContext';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';

import { Video, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const { signIn, signUp } = useAuthContext();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setError('');
    setMessage('');
    setLoading(true);

    if (isLogin) {
      const { error } = await signIn(email, password);
      if (error) setError(error.message);
      else navigate('/');
    } else {
      const { error } = await signUp(email, password, displayName);
      if (error) setError(error.message);
      else setMessage('Check your email to verify your account.');
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-slate-900 to-purple-950 flex items-center justify-center p-4">

      {/* Container */}
      <div className="grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-3xl bg-white/5 backdrop-blur-xl shadow-2xl md:grid-cols-2">

        {/* LEFT PANEL (STATIC) */}
        <div className="hidden flex-col justify-between bg-gradient-to-br from-indigo-600 to-purple-600 p-10 text-white md:flex">

          <div>
            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20">
              <Video className="h-7 w-7" />
            </div>

            <h2 className="text-3xl font-bold">
              Aura Conference
            </h2>

            <p className="mt-3 text-white/80">
              Manage renewals, expenses, and reminders in one place.
            </p>
          </div>

          <p className="text-sm text-white/70">
            © {new Date().getFullYear()} Aura Conference. All rights reserved.
          </p>
        </div>

        {/* RIGHT PANEL (FORM) */}
        <div className="flex items-center justify-center p-6 md:p-10">

          <Card className="w-full max-w-md border-white/10 bg-white/5 backdrop-blur-xl shadow-xl">

            <div className="p-6 md:p-8">

              {/* Header */}
              <div className="mb-6 text-center">

                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500">
                  <Video className="h-6 w-6 text-white" />
                </div>

                <h3 className="text-2xl font-bold text-white">
                  {isLogin ? 'Sign In' : 'Create Account'}
                </h3>

                <p className="mt-1 text-sm text-white/60">
                  {isLogin
                    ? 'Welcome back'
                    : 'Start managing your life today'}
                </p>
              </div>

              {/* Animated Form Switch */}
              <AnimatePresence mode="wait">

                <motion.form
                  key={isLogin ? 'login' : 'signup'}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.25 }}
                  onSubmit={handleSubmit}
                  className="space-y-4"
                >

                  {!isLogin && (
                    <div>
                      <Label className="text-white/80">
                        Display Name
                      </Label>
                      <Input
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="Your name"
                        className="mt-1 bg-white/10 text-white"
                        required
                      />
                    </div>
                  )}

                  <div>
                    <Label className="text-white/80">Email</Label>
                    <Input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1 bg-white/10 text-white"
                      required
                    />
                  </div>

                  <div>
                    <Label className="text-white/80">Password</Label>
                    <Input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="mt-1 bg-white/10 text-white"
                      minLength={6}
                      required
                    />
                  </div>

                  {/* Messages */}
                  {error && (
                    <div className="rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
                      {error}
                    </div>
                  )}

                  {message && (
                    <div className="rounded-lg bg-green-500/10 p-3 text-sm text-green-400">
                      {message}
                    </div>
                  )}

                  {/* Submit */}
                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 hover:opacity-90"
                  >
                    {loading
                      ? 'Please wait...'
                      : isLogin
                      ? 'Sign In'
                      : 'Sign Up'}

                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>

                </motion.form>

              </AnimatePresence>

              {/* Toggle */}
              <div className="mt-6 text-center">

                <button
                  type="button"
                  onClick={() => {
                    setIsLogin(!isLogin);
                    setError('');
                    setMessage('');
                  }}
                  className="text-sm text-white/60 hover:text-white transition"
                >
                  {isLogin
                    ? "Don't have an account? Sign up"
                    : 'Already have an account? Sign in'}
                </button>

              </div>

            </div>
          </Card>

        </div>

      </div>
    </div>
  );
}