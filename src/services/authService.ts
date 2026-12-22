import {
  onAuthStateChanged,
  signInWithCustomToken,
  signInWithEmailAndPassword,
  signOut,
  User,
} from 'firebase/auth';
import { MOCK_ADMIN_USER, MOCK_STUDENT_USER } from '../data/mockData';
import { AccessPlanType, StudentRecord, UserSession } from '../types';
import { firebaseAuth, isFirebaseConfigured } from './firebaseConfig';

const SESSION_STORAGE_KEY = 'escola_alma_session_v3';
const SAFE_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export type LoginAttemptResult =
  | { ok: true; session: UserSession; confirmedFirstAccess?: boolean }
  | {
      ok: false;
      reason:
        | 'invalid_code'
        | 'invite_code_mismatch'
        | 'needs_confirmation'
        | 'confirmation_mismatch'
        | 'terms_required'
        | 'rate_limited'
        | 'paused'
        | 'expired'
        | 'admin_auth'
        | 'server_error';
      message: string;
    };

export function normalizePersonName(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');
}

export function normalizeBirthDate(value: string): string {
  const trimmed = value.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const [yyyy, mm, dd] = trimmed.split('-');
    return `${dd}/${mm}/${yyyy}`;
  }
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length === 8) {
    return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4, 8)}`;
  }
  return trimmed;
}

export function formatBirthDateMask(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

/**
 * Gera códigos alfanuméricos fortes de 8 caracteres aleatórios (ex.: ALMA-7K9P-2X4M)
 * utilizando `crypto.getRandomValues`.
 */
export function generateAccessCode(existingCodes: string[] = []): string {
  const existingSet = new Set(existingCodes.map((c) => c.toUpperCase()));
  const randomChunk = (len: number): string => {
    const bytes = new Uint8Array(len);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => SAFE_CODE_CHARS[b % SAFE_CODE_CHARS.length]).join('');
  };

  for (let attempt = 0; attempt < 50; attempt++) {
    const code = `ALMA-${randomChunk(4)}-${randomChunk(4)}`;
    if (!existingSet.has(code)) return code;
  }
  return `ALMA-${randomChunk(4)}-${randomChunk(5)}`;
}

export function generateInviteToken(): string {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  const token = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `conv-${token}`;
}

export function buildInviteLink(inviteToken: string): string {
  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://escola-da-alma-fernanda.vercel.app';
  return `${origin}/?convite=${encodeURIComponent(inviteToken)}`;
}

/**
 * Converte qualquer URL do YouTube (watch, youtu.be, shorts, live, embed)
 * para `https://www.youtube-nocookie.com/embed/VIDEO_ID?rel=0`.
 */
export function toYoutubeNoCookieEmbed(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return 'https://www.youtube-nocookie.com/embed/inpok4MKVLM?rel=0';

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

  return 'https://www.youtube-nocookie.com/embed/inpok4MKVLM?rel=0';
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
  const now = new Date();
  const target = new Date(now);
  if (planType === 'Mensal') {
    target.setDate(target.getDate() + 30);
  } else {
    target.setFullYear(target.getFullYear() + 1);
  }
  const labelDate = target.toLocaleDateString('pt-BR');
  return {
    expiresAtIso: target.toISOString(),
    expiresAtLabel: `Válido até ${labelDate}`,
  };
}

function saveCachedSession(session: UserSession): void {
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // ignore storage quota errors
  }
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
   * Valida o código de acesso no servidor (`/api/auth/verify-student`)
   * e autentica no Firebase com Custom Token, sem jamais expor a coleção `students`.
   */
  async attemptCodeLogin(params: {
    accessCode: string;
    confirmName?: string;
    confirmBirthDate?: string;
    inviteToken?: string | null;
    termsAccepted?: boolean;
    devFallbackStudents?: StudentRecord[];
  }): Promise<LoginAttemptResult> {
    if (!isFirebaseConfigured() || !firebaseAuth) {
      // Fallback exclusivamente em ambiente de desenvolvimento local (`npm run dev`)
      if (import.meta.env.DEV && params.devFallbackStudents) {
        return attemptDevLocalStudentLogin(params, params.devFallbackStudents);
      }
      return {
        ok: false,
        reason: 'server_error',
        message:
          'Autenticação em nuvem ainda não configurada. Configure as variáveis do Firebase na Vercel.',
      };
    }

    try {
      const response = await fetch('/api/auth/verify-student', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accessCode: params.accessCode,
          confirmName: params.confirmName,
          confirmBirthDate: params.confirmBirthDate,
          inviteToken: params.inviteToken,
          termsAccepted: params.termsAccepted,
        }),
      });

      const payload = (await response.json()) as {
        ok: boolean;
        reason?: LoginAttemptResult extends { ok: false }
          ? LoginAttemptResult['reason']
          : string;
        message?: string;
        customToken?: string;
        session?: UserSession;
      };

      if (!payload.ok || !payload.customToken || !payload.session) {
        return {
          ok: false,
          reason: (payload.reason as 'invalid_code') || 'invalid_code',
          message:
            payload.message ||
            'Não foi possível validar o código de acesso informado.',
        };
      }

      await signInWithCustomToken(firebaseAuth, payload.customToken);

      const session: UserSession = {
        ...payload.session,
        avatarUrl: payload.session.avatarUrl || MOCK_STUDENT_USER.avatarUrl,
      };
      saveCachedSession(session);
      return { ok: true, session };
    } catch {
      return {
        ok: false,
        reason: 'server_error',
        message:
          'Não foi possível conectar ao servidor de autenticação. Verifique sua conexão e tente novamente.',
      };
    }
  },

  /**
   * Login real da Psicóloga Administradora (Dra. Fernanda) via Firebase Authentication (E-mail e Senha),
   * validando permissão de Admin (`customClaims.admin == true` ou `FIREBASE_ADMIN_UIDS`/`FIREBASE_ADMIN_EMAIL`).
   */
  async loginAsAdmin(email: string, password: string): Promise<LoginAttemptResult> {
    if (!isFirebaseConfigured() || !firebaseAuth) {
      if (import.meta.env.DEV && email.trim() && password.trim()) {
        const devAdmin: UserSession = {
          ...MOCK_ADMIN_USER,
          email: email.trim(),
        };
        saveCachedSession(devAdmin);
        return { ok: true, session: devAdmin };
      }
      return {
        ok: false,
        reason: 'server_error',
        message:
          'Firebase Authentication não está configurado. Defina as variáveis VITE_FIREBASE_* na Vercel.',
      };
    }

    try {
      const cred = await signInWithEmailAndPassword(
        firebaseAuth,
        email.trim(),
        password
      );
      let tokenResult = await cred.user.getIdTokenResult();
      let isAdminClaim =
        tokenResult.claims.admin === true || tokenResult.claims.role === 'admin';

      if (!isAdminClaim) {
        // Valida no servidor e aplica customClaim `admin: true` caso o UID/e-mail pertença à Dra. Fernanda
        const verifyRes = await fetch('/api/auth/verify-admin', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${tokenResult.token}`,
          },
        });

        if (verifyRes.ok) {
          const verifyData = (await verifyRes.json()) as {
            ok: boolean;
            claimsUpdated?: boolean;
          };
          if (verifyData.ok) {
            if (verifyData.claimsUpdated) {
              await cred.user.getIdToken(true);
            }
            isAdminClaim = true;
          }
        }
      }

      if (!isAdminClaim) {
        await signOut(firebaseAuth);
        return {
          ok: false,
          reason: 'admin_auth',
          message:
            'Acesso negado: esta conta não está autorizada como Administradora da Escola da Alma.',
        };
      }

      const displayName = cred.user.displayName || MOCK_ADMIN_USER.name;
      const session: UserSession = {
        id: cred.user.uid,
        name: displayName,
        firstName: displayName.replace(/^Dra\.\s*/i, '').split(' ')[0] || 'Fernanda',
        email: cred.user.email || email.trim(),
        role: 'admin',
        avatarUrl: cred.user.photoURL || MOCK_ADMIN_USER.avatarUrl,
        joinedAt: MOCK_ADMIN_USER.joinedAt,
        bio: MOCK_ADMIN_USER.bio,
      };

      saveCachedSession(session);
      return { ok: true, session };
    } catch {
      return {
        ok: false,
        reason: 'admin_auth',
        message:
          'E-mail ou senha inválidos. Confira suas credenciais administrativas e tente novamente.',
      };
    }
  },

  async logout(): Promise<void> {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    if (isFirebaseConfigured() && firebaseAuth) {
      await signOut(firebaseAuth).catch(() => undefined);
    }
  },
};

/**
 * Fallback exclusivo para `import.meta.env.DEV` quando o desenvolvedor roda `npm run dev`
 * sem `.env.local` preenchido. Nunca existe no bundle de produção (`import.meta.env.PROD`).
 */
function attemptDevLocalStudentLogin(
  params: {
    accessCode: string;
    confirmName?: string;
    confirmBirthDate?: string;
    inviteToken?: string | null;
    termsAccepted?: boolean;
  },
  students: StudentRecord[]
): LoginAttemptResult {
  const cleanCode = params.accessCode.trim().toUpperCase();
  const normalizedCode = cleanCode.startsWith('ALMA-') ? cleanCode : `ALMA-${cleanCode}`;

  const invited = params.inviteToken
    ? students.find((s) => s.inviteToken === params.inviteToken)
    : undefined;

  if (invited && invited.accessCode.toUpperCase() !== normalizedCode) {
    return {
      ok: false,
      reason: 'invite_code_mismatch',
      message: 'O código digitado não corresponde a este link de convite.',
    };
  }

  const found =
    invited ??
    students.find((s) => s.accessCode.trim().toUpperCase() === normalizedCode);

  if (!found) {
    return {
      ok: false,
      reason: 'invalid_code',
      message: 'Código de acesso não encontrado.',
    };
  }

  if (found.status === 'Pausado') {
    return {
      ok: false,
      reason: 'paused',
      message: 'Este acesso encontra-se temporariamente pausado.',
    };
  }

  if (!found.firstAccessConfirmed) {
    if (!params.confirmName?.trim() || !params.confirmBirthDate?.trim()) {
      return {
        ok: false,
        reason: 'needs_confirmation',
        message:
          'Primeiro acesso identificado! Confirme seu nome, data de nascimento e aceite os Termos de Uso e Privacidade.',
      };
    }
    if (!params.termsAccepted) {
      return {
        ok: false,
        reason: 'terms_required',
        message:
          'É necessário aceitar os Termos de Uso e Privacidade (LGPD) para concluir o primeiro acesso.',
      };
    }
    const nameMatches =
      normalizePersonName(params.confirmName) === normalizePersonName(found.name);
    const birthMatches =
      normalizeBirthDate(params.confirmBirthDate) ===
      normalizeBirthDate(found.birthDate);

    if (!nameMatches || !birthMatches) {
      return {
        ok: false,
        reason: 'confirmation_mismatch',
        message: 'Nome ou data de nascimento não conferem com o cadastro.',
      };
    }
  }

  const session: UserSession = {
    id: found.id,
    name: found.name,
    firstName: found.name.trim().split(' ')[0] || 'Aluna',
    role: 'student',
    avatarUrl: MOCK_STUDENT_USER.avatarUrl,
    joinedAt: `Acesso criado em ${found.joinedAt}`,
    bio: MOCK_STUDENT_USER.bio,
    planType: found.planType,
    expiresAtLabel: found.expiresAtLabel,
    accessCode: found.accessCode,
  };

  saveCachedSession(session);
  return { ok: true, session, confirmedFirstAccess: !found.firstAccessConfirmed };
}
