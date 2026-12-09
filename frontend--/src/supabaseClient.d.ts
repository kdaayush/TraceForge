import type { AuthResponse, Session, SupabaseClient } from "@supabase/supabase-js";

export const supabase: SupabaseClient | null;

export function handleLogin(email: string, password: string): Promise<AuthResponse["data"]>;
export function signInWithEmail(email: string, password: string): Promise<Session | null>;
export function signUpWithEmail(email: string, password: string): Promise<AuthResponse["data"]>;
export function signOut(): Promise<void>;
export function getAccessToken(): Promise<string | null>;
export function apiFetch(path: string, options?: RequestInit): Promise<Response>;
