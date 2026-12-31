import { createClient } from '@supabase/supabase-js';

type SupabaseClient = ReturnType<typeof createClient>;
let client: SupabaseClient | undefined;

function getClient(): SupabaseClient {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Supabase authentication is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.');
  }
  client ??= createClient(supabaseUrl, supabaseAnonKey);
  return client;
}

export const signUpWithEmail = async (email: string, password: string) => {
  const { data, error } = await getClient().auth.signUp({
    email,
    password,
  });
  return { data, error };
};

export const signInWithEmail = async (email: string, password: string) => {
  const { data, error } = await getClient().auth.signInWithPassword({
    email,
    password,
  });
  return { data, error };
};

export const signInWithGitHub = async () => {
  const { data, error } = await getClient().auth.signInWithOAuth({
    provider: 'github',
  });
  return { data, error };
};

export const signOut = async () => {
  const { error } = await getClient().auth.signOut();
  return { error };
};

export const getCurrentUser = async () => {
  const {
    data: { user },
  } = await getClient().auth.getUser();
  return user;
};
