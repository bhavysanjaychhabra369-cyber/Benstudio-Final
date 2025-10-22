import { createClient } from '@supabase/supabase-js';

// IMPORTANT: Replace with your actual Supabase project URL and Anon Key
// You can find these in your Supabase project settings under "API".
export const supabaseUrl = 'https://cnvizpmymcestnbqfwig.supabase.co';
export const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNudml6cG15bWNlc3RuYnFmd2lnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjEwNDcxNjcsImV4cCI6MjA3NjYyMzE2N30.WvsqSfzrq-GIQYbtwVIBUKMaCWlTBUWHXXbFFQpWo6I';

if (supabaseUrl === 'https://cnvizpmymcestnbqfwig.supabase.co' || supabaseAnonKey === 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNudml6cG15bWNlc3RuYnFmd2lnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjEwNDcxNjcsImV4cCI6MjA3NjYyMzE2N30.WvsqSfzrq-GIQYbtwVIBUKMaCWlTBUWHXXbFFQpWo6I') {
    // This warning will appear in the browser console if the credentials are not updated.
    console.warn("Supabase is not configured. Please update 'lib/supabaseClient.ts' with your project URL and anon key.");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);