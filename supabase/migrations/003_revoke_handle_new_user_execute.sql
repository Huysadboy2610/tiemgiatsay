-- Migration 003: Lock down trigger function so anon/authenticated cannot execute it via REST RPC
revoke all on function public.handle_new_user() from public, anon, authenticated;
