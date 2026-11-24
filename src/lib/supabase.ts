import { createClient } from '@supabase/supabase-js';

export const PASSWORD_RESET_PATH = '/reset-password';

const recoveryStorageKey = 'movanua.passwordRecoverySessionId';
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl) {
  throw new Error('Missing VITE_SUPABASE_URL');
}

if (!supabasePublishableKey) {
  throw new Error('Missing VITE_SUPABASE_PUBLISHABLE_KEY');
}

function getSessionId(accessToken: string | null): string | null {
  const payload = accessToken?.split('.')[1];
  if (!payload) return null;

  try {
    const { session_id: sessionId } = JSON.parse(
      atob(payload.replace(/-/g, '+').replace(/_/g, '/')),
    );
    return typeof sessionId === 'string' && sessionId ? sessionId : null;
  } catch {
    return null;
  }
}

function prepareRecoveryCallback() {
  const url = new URL(window.location.href);
  const params = new Map([...new URLSearchParams(url.hash.slice(1)), ...url.searchParams]);
  const isRecovery = params.get('type') === 'recovery';

  // Supabase removes the recovery fragment after reading it. Route it before
  // the app can treat the new session as an ordinary sign-in.
  if (isRecovery && url.pathname !== PASSWORD_RESET_PATH) {
    url.pathname = PASSWORD_RESET_PATH;
    window.history.replaceState(window.history.state, '', url);
  }

  if (isRecovery) {
    return { sessionId: getSessionId(params.get('access_token') ?? null) };
  }

  const hasAuthError =
    params.has('error') || params.has('error_code') || params.has('error_description');
  return url.pathname === PASSWORD_RESET_PATH && hasAuthError ? { sessionId: null } : null;
}

function readRecoverySessionId() {
  try {
    return window.sessionStorage.getItem(recoveryStorageKey);
  } catch {
    return null;
  }
}

let recoverySessionId = readRecoverySessionId();

function setRecoverySessionId(sessionId: string | null) {
  recoverySessionId = sessionId;

  try {
    if (sessionId) {
      window.sessionStorage.setItem(recoveryStorageKey, sessionId);
    } else {
      window.sessionStorage.removeItem(recoveryStorageKey);
    }
  } catch {
    // The current page can still complete recovery when tab storage is blocked.
  }
}

const recoveryCallback = prepareRecoveryCallback();
export const supabase = createClient(supabaseUrl, supabasePublishableKey);

async function initializePasswordRecovery(sessionId: string | null) {
  setRecoverySessionId(null);
  if (!sessionId) return;

  const { error } = await supabase.auth.initialize();
  if (error) return;

  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (session && getSessionId(session.access_token) === sessionId) {
    setRecoverySessionId(sessionId);
  }
}

const recoveryInitialization = recoveryCallback
  ? initializePasswordRecovery(recoveryCallback.sessionId)
  : Promise.resolve();

export async function hasPasswordRecoverySession() {
  await recoveryInitialization;
  if (!recoverySessionId) return false;

  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session !== null && getSessionId(session.access_token) === recoverySessionId;
}

export function clearPasswordRecoverySession() {
  setRecoverySessionId(null);
}
