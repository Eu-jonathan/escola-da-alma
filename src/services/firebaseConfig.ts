/**
 * Configuração desacoplada para integração futura com Firebase
 * (Firebase Auth + Cloud Firestore + Firebase Storage).
 *
 * Para ativar em produção:
 * 1. Instale o SDK: `npm install firebase`
 * 2. Preencha as variáveis `VITE_FIREBASE_*` no `.env.local` e no painel da Vercel
 * 3. Altere `VITE_DATA_PROVIDER=firebase`
 */

export interface FirebaseEnvConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

export const DATA_PROVIDER =
  (import.meta.env.VITE_DATA_PROVIDER as 'local' | 'firebase' | undefined) ?? 'local';

export const firebaseEnvConfig: FirebaseEnvConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY ?? '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ?? '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ?? '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID ?? '',
};

export const FIRESTORE_COLLECTIONS = {
  USERS: 'users',
  COURSES: 'courses',
  BOOKS: 'books',
  PROGRESS: 'student_progress',
  JOURNAL: 'tcc_journal_entries',
} as const;

export function isFirebaseConfigured(): boolean {
  return DATA_PROVIDER === 'firebase' && Boolean(firebaseEnvConfig.apiKey && firebaseEnvConfig.projectId);
}
