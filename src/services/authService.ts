import {
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { AccessPlanType, StudentRecord, ThemeMode, UserSession } from '../types';
import {
  firebaseAuth,
  FIRESTORE_COLLECTIONS,
  firestoreDb,
  isFirebaseConfigured,
} from './firebaseConfig';

const SESSION_STORAGE_KEY = 'escola_alma_session_v4';
const THEME_STORAGE_KEY = 'escola_alma_theme';
const ADMIN_AVATAR_STORAGE_KEY = 'escola_alma_admin_avatar';

function readStoredTheme(): ThemeMode {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === 'dark' || raw === 'floral' || raw === 'light') return raw;
  } catch {
    // ignore
  }
  return 'light';
}

function readAdminAvatar(): string | undefined {
  try {
    return localStorage.getItem(ADMIN_AVATAR_STORAGE_KEY) || undefined;
  } catch {
    return undefined;
  }
}

export type LoginAttemptResult =
  | { ok: true; session: UserSession }
  | {
      ok: false;
      reason: 'invalid_credentials' | 'paused' | 'not_registered' | 'server_error';
      message: string;
    };

/**
 * Converte qualquer URL do YouTube (watch, youtu.be, shorts, live, embed)
 * para `https://www.youtube-nocookie.com/embed/VIDEO_ID?rel=0`.
 */
export function toYoutubeNoCookieEmbed(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';

  const patterns = [
    /(?:youtube(?:-nocookie)?\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/watch\?.*v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/(?:shorts|live)\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/,
  ];

  for (const regex of patterns) {
    const match = trimmed.match(regex);
    if (match?.[1]) {
      return `https://www.youtube-nocookie.com/embed/${match[1]}?rel=0`;
    }
  }

  return trimmed;
}

export function computePlanExpiration(planType: AccessPlanType): {
  expiresAtIso?: string;
  expiresAtLabel: string;
} {
  if (planType === 'Vitalício') {
    return {
      expiresAtIso: undefined,
      expiresAtLabel: 'Acesso Vitalício',
    };
  }
  const target = new Date();
  if (planType === 'Mensal') {
    target.setDate(target.getDate() + 30);
  } else {
    target.setFullYear(target.getFullYear() + 1);
  }
  return {
    expiresAtIso: target.toISOString(),
    expiresAtLabel: `Válido até ${target.toLocaleDateString('pt-BR')}`,
  };
}

function saveCachedSession(session: UserSession): void {
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // ignore storage quota errors
  }
}

async function finalizeAuthenticatedUser(
  fbUser: User,
  fallbackEmail: string
): Promise<LoginAttemptResult> {
  if (!firebaseAuth || !firestoreDb) {
    return {
      ok: false,
      reason: 'server_error',
      message: 'Serviço de autenticação indisponível no momento.',
    };
  }

  const tokenResult = await fbUser.getIdTokenResult();
  let isAdmin =
    tokenResult.claims.admin === true || tokenResult.claims.role === 'admin';

  if (!isAdmin) {
    try {
      const verifyRes = await fetch('/api/auth/verify-admin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenResult.token}`,
        },
      });
      if (verifyRes.ok) {
        const verifyData = (await verifyRes.json()) as {
          ok?: boolean;
          claimsUpdated?: boolean;
        };
        if (verifyData.ok) {
          if (verifyData.claimsUpdated) {
            await fbUser.getIdToken(true);
          }
          isAdmin = true;
        }
      }
    } catch {
      // Segue como verificação de aluna
    }
  }

  if (isAdmin) {
    const displayName = fbUser.displayName || 'Dra. Fernanda Machado';
    const session: UserSession = {
      id: fbUser.uid,
      name: displayName,
      firstName:
        displayName.replace(/^Dra\.\s*/i, '').split(' ')[0] || 'Fernanda',
      email: fbUser.email || fallbackEmail,
      role: 'admin',
      avatarUrl: readAdminAvatar() || fbUser.photoURL || undefined,
      theme: readStoredTheme(),
      joinedAt: 'Fundadora • Psicóloga TCC',
      bio: 'Psicóloga clínica especialista em Terapia Cognitivo-Comportamental (TCC) voltada ao acolhimento de mulheres.',
      allBooksUnlocked: true,
    };
    saveCachedSession(session);
    return { ok: true, session };
  }

  // Trava de segurança obrigatória: verifica documento em `students/{uid}`
  const studentRef = doc(
    firestoreDb,
    FIRESTORE_COLLECTIONS.STUDENTS,
    fbUser.uid
  );
  const snap = await getDoc(studentRef);

  if (!snap.exists()) {
    await signOut(firebaseAuth);
    return {
      ok: false,
      reason: 'not_registered',
      message:
        'Este e-mail ainda não tem acesso liberado na Escola da Alma. Fale com a Dra. Fernanda para liberar seu curso.',
    };
  }

  const student = snap.data() as StudentRecord;
  if (student.status !== 'active') {
    await signOut(firebaseAuth);
    return {
      ok: false,
      reason: 'paused',
      message:
        'Seu acesso encontra-se temporariamente pausado. Entre em contato com a Dra. Fernanda para reativar.',
    };
  }

  const studentName = student.name || fbUser.displayName || 'Aluna';
  const session: UserSession = {
    id: fbUser.uid,
    name: studentName,
    firstName: studentName.trim().split(' ')[0] || 'Aluna',
    email: student.email || fbUser.email || fallbackEmail,
    role: 'student',
    avatarUrl: student.avatarUrl || undefined,
    theme: student.theme || readStoredTheme(),
    joinedAt: student.joinedAt
      ? `Acesso criado em ${student.joinedAt}`
      : 'Aluna Escola da Alma',
    bio: 'Em processo gentil de autoconhecimento, fortalecimento da autoestima e construção de limites seguros.',
    planType: student.planType,
    expiresAtLabel: student.expiresAtLabel,
    status: student.status,
    unlockedCourseIds: student.unlockedCourseIds ?? [],
    unlockedBookIds: student.unlockedBookIds ?? [],
    allBooksUnlocked: Boolean(student.allBooksUnlocked),
  };

  saveCachedSession(session);
  return { ok: true, session };
}

export const authService = {
  getCurrentUser(): UserSession | null {
    try {
      const raw = localStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as UserSession;
    } catch {
      return null;
    }
  },

  subscribeAuthChanges(callback: (fbUser: User | null) => void): () => void {
    if (!isFirebaseConfigured() || !firebaseAuth) {
      return () => {};
    }
    return onAuthStateChanged(firebaseAuth, callback);
  },

  /**
   * Login unificado via Firebase Authentication (E-mail e Senha) para alunas e Administradora.
   */
  async loginWithEmail(email: string, password: string): Promise<LoginAttemptResult> {
    if (!isFirebaseConfigured() || !firebaseAuth || !firestoreDb) {
      return {
        ok: false,
        reason: 'server_error',
        message:
          'Autenticação em nuvem não configurada. Verifique as variáveis VITE_FIREBASE_*.',
      };
    }

    try {
      const cred = await signInWithEmailAndPassword(
        firebaseAuth,
        email.trim(),
        password
      );
      return await finalizeAuthenticatedUser(cred.user, email.trim());
    } catch {
      return {
        ok: false,
        reason: 'invalid_credentials',
        message: 'E-mail ou senha inválidos. Confira seus dados e tente novamente.',
      };
    }
  },

  /**
   * Envia o e-mail de redefinição de senha via rota própria (`/api/auth/forgot-password`)
   * apontando para `/definir-senha` (quando Resend está ativo), com fallback gracioso para o envio nativo do Firebase.
   */
  async sendPasswordReset(email: string): Promise<{ ok: boolean; message: string }> {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return {
        ok: false,
        message: 'Informe um e-mail válido para receber o link de redefinição.',
      };
    }

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          ok?: boolean;
          emailSent?: boolean;
          useNativeFallback?: boolean;
          message?: string;
        };
        if (data.ok && data.emailSent && !data.useNativeFallback) {
          return {
            ok: true,
            message:
              data.message ||
              'Se este e-mail estiver cadastrado, enviamos um link para criar sua nova senha.',
          };
        }
      }
    } catch {
      // Fallback para o envio nativo do Firebase Auth
    }

    if (!isFirebaseConfigured() || !firebaseAuth) {
      return {
        ok: false,
        message: 'Serviço de autenticação não configurado no momento.',
      };
    }
    try {
      await sendPasswordResetEmail(firebaseAuth, cleanEmail);
      return {
        ok: true,
        message:
          'Enviamos um link para o seu e-mail. Verifique sua caixa de entrada e spam para criar ou redefinir sua senha.',
      };
    } catch {
      return {
        ok: false,
        message:
          'Não foi possível enviar o link agora. Confira o e-mail digitado e tente novamente.',
      };
    }
  },

  updateCachedSession(session: UserSession): void {
    saveCachedSession(session);
  },

  async logout(): Promise<void> {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    if (isFirebaseConfigured() && firebaseAuth) {
      await signOut(firebaseAuth).catch(() => undefined);
    }
  },
};
