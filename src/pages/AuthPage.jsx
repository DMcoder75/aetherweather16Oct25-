import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Input } from '@/components/ui/input.jsx';
import { Button } from '@/components/ui/button.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Sparkles, AlertCircle, X } from 'lucide-react';
import { signUpUser, signInUser } from '../lib/authHelpers';

function AuthPage({ setCurrentUser, setAppUserId, onClose }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [warning, setWarning] = useState(null);

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setWarning(null);

    try {
      let result;
      
      if (isLogin) {
        // Sign in
        result = await signInUser(email, password);
      } else {
        // Sign up
        if (!fullName.trim()) {
          throw new Error('Full name is required');
        }
        result = await signUpUser(email, password, fullName);
      }

      if (result.error) {
        throw new Error(result.error);
      }

      if (result.user) {
        // Check if email is verified
        if (!result.user.email_verified) {
          setWarning('Your email is not verified. Please check your inbox for verification link.');
        }

        // Store user ID in localStorage for session persistence
        localStorage.setItem('aether_user_id', result.user.id);
        
        // Set user in context
        setCurrentUser(result.user);
        setAppUserId(result.user.id);
      }
    } catch (err) {
      setError(err.message);
      console.error('Auth error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background text-foreground">
      <motion.div
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md relative"
      >
        {onClose && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="absolute -top-12 right-0 text-muted-foreground hover:text-foreground"
          >
            <X className="w-6 h-6" />
          </Button>
        )}
        
        <Card className="border-primary/50 bg-card/80 backdrop-blur-sm">
          <CardHeader className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Sparkles className="w-8 h-8 text-primary" />
              <CardTitle className="text-3xl font-bold text-primary">Aether</CardTitle>
            </div>
            <CardDescription className="text-muted-foreground">
              {isLogin ? 'Sign in to your account' : 'Create a new account'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAuth} className="space-y-4">
              {!isLogin && (
                <Input
                  type="text"
                  placeholder="Full Name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  className="bg-card/50 border-primary/30 text-foreground"
                />
              )}
              <Input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-card/50 border-primary/30 text-foreground"
              />
              <Input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="bg-card/50 border-primary/30 text-foreground"
              />
              
              {error && (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/30">
                  <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <p className="text-red-500 text-sm">{error}</p>
                </div>
              )}
              
              {warning && (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/30">
                  <AlertCircle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
                  <p className="text-yellow-500 text-sm">{warning}</p>
                </div>
              )}
              
              <Button type="submit" className="w-full bg-primary hover:bg-primary/80" disabled={loading}>
                {loading ? 'Loading...' : (isLogin ? 'Sign In' : 'Sign Up')}
              </Button>
            </form>
            
            <p className="mt-4 text-center text-sm text-muted-foreground">
              {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
              <Button 
                variant="link" 
                onClick={() => {
                  setIsLogin(!isLogin);
                  setError(null);
                  setWarning(null);
                }} 
                className="p-0 h-auto text-primary hover:text-primary/80"
              >
                {isLogin ? 'Sign Up' : 'Sign In'}
              </Button>
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

export default AuthPage;

