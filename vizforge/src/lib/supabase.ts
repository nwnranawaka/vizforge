/// <reference types="vite/client" />
import { createClient } from '@supabase/supabase-js';

// Vite replaces these process.env calls at build time via the 'define' config in vite.config.ts
const getEnv = (key: string) => {
  if (typeof import.meta.env !== 'undefined' && import.meta.env[`VITE_${key}`]) {
    return import.meta.env[`VITE_${key}`];
  }
  // @ts-ignore - process.env is defined by Vite's build-time replacement
  if (typeof process !== 'undefined' && process.env && process.env[key]) {
    // @ts-ignore
    return process.env[key];
  }
  return '';
};

const supabaseUrl = getEnv('SUPABASE_URL');
const supabaseAnonKey = getEnv('SUPABASE_ANON_KEY');

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("CRITICAL: Supabase credentials missing. App will not function. Ensure SUPABASE_URL and SUPABASE_ANON_KEY are set in settings.");
}

// Export a dummy client if keys are missing to prevent top-level crash, 
// though operations will fail later which is better than a blank screen.
export const supabase = (supabaseUrl && supabaseAnonKey) 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : createClient('https://placeholder.supabase.co', 'placeholder');
