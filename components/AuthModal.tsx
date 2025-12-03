
import React, { useState } from 'react';
import { supabase } from '../services/storageService';
import { Button, Input, Icons, Modal } from './UI';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultView?: 'login' | 'register';
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, defaultView = 'login' }) => {
  const [view, setView] = useState<'login' | 'register'>(defaultView);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Reset state when modal opens/closes
  React.useEffect(() => {
      if (isOpen) {
          setError(null);
          setSuccessMessage(null);
          setLoading(false);
          // Keep the email/pass if they were typing, or clear? Better to clear for security/UX context switch
          // But for now keeping simple.
      }
  }, [isOpen]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (view === 'register') {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName },
          },
        });
        
        if (error) throw error;

        // Check if session exists (auto-login) or if verification is needed
        if (data.session) {
             onClose();
        } else if (data.user) {
             setSuccessMessage("Registration successful! Please check your email inbox to verify your account before logging in.");
        }

      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        onClose();
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Success View
  if (successMessage) {
      return (
          <Modal isOpen={isOpen} onClose={onClose} title="Check your inbox">
              <div className="text-center py-6">
                  <div className="w-16 h-16 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
                      <Icons.Check className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 mb-2">Registration Successful!</h3>
                  <p className="text-slate-500 mb-6 leading-relaxed">
                      We've sent a verification link to <br/>
                      <span className="font-bold text-slate-700">{email}</span>.
                  </p>
                  <p className="text-sm text-slate-400 mb-6">
                      Please check your email to verify your account. Once verified, you can log in.
                  </p>
                  <Button variant="primary" onClick={() => { setSuccessMessage(null); setView('login'); }} className="w-full">
                      Back to Log In
                  </Button>
              </div>
          </Modal>
      );
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={view === 'login' ? 'Welcome Back' : 'Create Account'}>
      <form onSubmit={handleAuth} className="space-y-4">
        {error && (
          <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg border border-red-100 flex items-start gap-2 animate-fade-in">
            <Icons.Close className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {view === 'register' && (
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Full Name</label>
            <Input
              type="text"
              placeholder="John Doe"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Email Address</label>
          <Input
            type="email"
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Password</label>
          <Input
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
          />
        </div>

        <Button variant="glow" type="submit" className="w-full h-11 text-base shadow-brand-500/20" disabled={loading}>
          {loading ? 'Processing...' : view === 'login' ? 'Log In' : 'Sign Up'}
        </Button>

        <div className="text-center text-sm text-slate-500 pt-2">
          {view === 'login' ? (
            <>
              Don't have an account?{' '}
              <button type="button" onClick={() => { setView('register'); setError(null); }} className="text-brand-600 font-bold hover:underline">
                Sign Up
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button type="button" onClick={() => { setView('login'); setError(null); }} className="text-brand-600 font-bold hover:underline">
                Log In
              </button>
            </>
          )}
        </div>
      </form>
    </Modal>
  );
};
