import { createClient } from '@supabase/supabase-js';

// IMPORTANT: Replace with your actual Supabase project URL and Anon Key
// You can find these in your Supabase project settings under "API".
export const supabaseUrl = 'https://pyjnxmkwatngyvmeenbh.supabase.co';
export const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB5am54bWt3YXRuZ3l2bWVlbmJoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA5NzY4OTUsImV4cCI6MjA3NjU1Mjg5NX0.L0NcLpmlb8PlLMky62cGlH8TOz8J2S_NhR3l3PwBvfE';

if (supabaseUrl === 'https://pyjnxmkwatngyvmeenbh.supabase.co' || supabaseAnonKey === 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB5am54bWt3YXRuZ3l2bWVlbmJoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA5NzY4OTUsImV4cCI6MjA3NjU1Mjg5NX0.L0NcLpmlb8PlLMky62cGlH8TOz8J2S_NhR3l3PwBvfE') {
    // This warning will appear in the browser console if the credentials are not updated.
    console.warn("Supabase is not configured. Please update 'lib/supabaseClient.ts' with your project URL and anon key.");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);