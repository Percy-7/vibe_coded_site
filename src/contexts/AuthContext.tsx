import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react';
import { api } from '../lib/api';
import { clearSessionToken, getSessionToken, setSessionToken } from '../lib/session';
import type { ThemeMode, UserProfile } from '../shared/models';
import { useTheme } from './ThemeContext';

export interface RegisterInput {
  name: string;
  password: string;
  location?: string;
  gender?: string;
  age?: number | null;
  birthday?: string | null;
  bioNote?: string;
}

interface AuthContextValue {
  profile: UserProfile | null;
  loading: boolean;
  signingIn: boolean;
  authError: string | null;
  registerAccount: (input: RegisterInput) => Promise<boolean>;
  loginWithPassword: (input: { name: string; password: string }) => Promise<boolean>;
  loginWithGoogle: () => Promise<boolean>;
  signOutUser: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  setProfile: (profile: UserProfile) => void;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const { setTheme } = useTheme();

  const applyThemeFromProfile = useCallback(
    (fetched: UserProfile) => {
      if (fetched.preferredTheme === 'latte' || fetched.preferredTheme === 'macchiato') {
        setTheme(fetched.preferredTheme as ThemeMode);
      }
    },
    [setTheme],
  );

  const registerAccount = useCallback(
    async (input: RegisterInput): Promise<boolean> => {
      setSigningIn(true);
      setAuthError(null);
      try {
        const res = await api.register(input);
        setSessionToken(res.token);
        setProfile(res.profile);
        applyThemeFromProfile(res.profile);
        return true;
      } catch (error) {
        setAuthError(
          error instanceof Error ? error.message : 'Could not create your account. Please try again.',
        );
        return false;
      } finally {
        setSigningIn(false);
      }
    },
    [applyThemeFromProfile],
  );

  const loginWithPassword = useCallback(
    async (input: { name: string; password: string }): Promise<boolean> => {
      setSigningIn(true);
      setAuthError(null);
      try {
        const res = await api.login(input);
        setSessionToken(res.token);
        setProfile(res.profile);
        applyThemeFromProfile(res.profile);
        return true;
      } catch (error) {
        setAuthError(
          error instanceof Error ? error.message : 'Invalid name or password.',
        );
        return false;
      } finally {
        setSigningIn(false);
      }
    },
    [applyThemeFromProfile],
  );

  const loginWithGoogle = useCallback(async (): Promise<boolean> => {
    setSigningIn(true);
    setAuthError(null);
    try {
      // Lazy-load Firebase so it only ships when Google sign-in is used.
      const { signInWithGoogle, logOut } = await import('../lib/firebase');
      const cred = await signInWithGoogle();
      const idToken = await cred.user.getIdToken();
      const res = await api.googleLogin(idToken);
      await logOut().catch(() => undefined); // app uses its own session from here on
      setSessionToken(res.token);
      setProfile(res.profile);
      applyThemeFromProfile(res.profile);
      return true;
    } catch (error) {
      const code = (error as { code?: string })?.code ?? '';
      const message =
        code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request'
          ? null
          : code === 'auth/unauthorized-domain'
            ? 'This site\'s domain is not authorised for Google sign-in yet (add it in Firebase → Authentication → Settings → Authorized domains).'
            : code === 'auth/popup-blocked'
              ? 'Your browser blocked the Google popup. Please allow popups and try again.'
              : error instanceof Error
                ? error.message
                : 'Google sign-in failed. Please try again.';
      setAuthError(message);
      return false;
    } finally {
      setSigningIn(false);
    }
  }, [applyThemeFromProfile]);

  const signOutUser = useCallback(async () => {
    await api.logout();
    clearSessionToken();
    setProfile(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!getSessionToken()) return;
    try {
      const { profile: fetched } = await api.getProfile();
      setProfile(fetched);
      applyThemeFromProfile(fetched);
    } catch (error) {
      console.error('Failed to refresh profile:', error);
    }
  }, [applyThemeFromProfile]);

  return (
    <AuthContext.Provider
      value={{
        profile,
        loading,
        signingIn,
        authError,
        registerAccount,
        loginWithPassword,
        loginWithGoogle,
        signOutUser,
        refreshProfile,
        setProfile,
        clearAuthError: () => setAuthError(null),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
