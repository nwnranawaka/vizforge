import React from 'react';
import { motion } from 'motion/react';
import { LogIn, Github, Mail, Sparkles, ShieldCheck } from 'lucide-react';
import { supabase } from './lib/supabase';

export function AuthModal({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  if (!isOpen) return null;

  const handleGoogleLogin = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/#tool`
      }
    });
    if (error) alert(error.message);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="absolute inset-0 bg-dark/95 backdrop-blur-xl"
        onClick={onClose}
      />
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="relative w-full max-w-md bg-dark-alt border border-white/10 rounded-sm p-10 gold-glow"
      >
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-gradient-to-tr from-gold to-gold-light rounded-sm flex items-center justify-center mx-auto mb-6">
            <Sparkles className="text-dark" size={32} />
          </div>
          <h2 className="serif text-3xl italic text-gold mb-2">Join VIZFORGE</h2>
          <p className="text-white/40 text-[10px] uppercase tracking-widest">Premium AI Product Photography</p>
        </div>

        <div className="space-y-4">
          <button 
            onClick={handleGoogleLogin}
            className="w-full h-14 bg-white text-dark flex items-center justify-center gap-4 font-bold uppercase tracking-widest text-xs hover:scale-105 active:scale-[0.98] transition-all"
          >
            <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
            Continue with Google
          </button>
          
          <div className="relative py-4 flex items-center justify-center">
            <div className="absolute inset-0 flex items-center px-4"><div className="w-full border-t border-white/10"></div></div>
            <span className="relative z-10 bg-dark-alt px-4 text-[9px] uppercase tracking-widest text-white/20 font-bold">or use email</span>
          </div>

          <div className="space-y-3">
            <input 
              type="email" 
              placeholder="YOUR EMAIL" 
              className="w-full h-12 bg-dark border border-white/10 text-white px-4 text-xs tracking-widest focus:border-gold outline-none"
            />
            <button className="w-full h-12 border border-gold/30 text-gold text-xs font-bold uppercase tracking-widest hover:bg-gold/5 transition-all">
              Send Magic Link
            </button>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-white/5 flex flex-col gap-4 text-center">
          <div className="flex items-center justify-center gap-2 text-gold">
            <ShieldCheck size={14} />
            <span className="text-[10px] uppercase font-bold tracking-widest">5 Free Generations Included</span>
          </div>
          <p className="text-[9px] text-white/30 uppercase tracking-widest leading-relaxed">
            By joining, you agree to our <span className="text-white/60 underline">Terms of Service</span> and <span className="text-white/60 underline">Privacy Policy</span>.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
