import type { IncomingMessage, ServerResponse } from 'node:http';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

type VercelRequest = IncomingMessage & {
  body?: unknown;
};

type VercelResponse = ServerResponse & {
  status: (statusCode: number) => VercelResponse;
  json: (body: unknown) => VercelResponse;
};

function initFirebaseAdminAuth() {
  if (getApps().length === 0) {
    const projectId =
      process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const rawPrivateKey = process.env.FIREBASE_PRIVATE_KEY;

    if (!projectId || !clientEmail || !rawPrivateKey) {
      throw new Error(
        'Credenciais do Firebase Admin ausentes no servidor (FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY).'
      );
    }

    const privateKey = rawPrivateKey
      .replace(/^"|"$/g, '')
      .replace(/\\n/g, '\n');

    initializeApp({
      credential: cert({
        projectId,
        clientEmail,
        privateKey,
      }),
    });
  }

  return getAuth();
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, message: 'Método não permitido.' });
  }

  try {
    const authHeader = req.headers.authorization || '';
    const idToken = authHeader.startsWith('Bearer ')
      ? authHeader.slice('Bearer '.length).trim()
      : '';

    if (!idToken) {
      return res.status(401).json({ ok: false, message: 'Token não fornecido.' });
    }

    const adminAuth = initFirebaseAdminAuth();
    const decoded = await adminAuth.verifyIdToken(idToken);

    const allowedUids = (process.env.FIREBASE_ADMIN_UIDS || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const allowedEmail = (
      process.env.FIREBASE_ADMIN_EMAIL ||
      process.env.VITE_FIREBASE_ADMIN_EMAIL ||
      ''
    )
      .trim()
      .toLowerCase();

    const hasClaim = decoded.admin === true || decoded.role === 'admin';
    const matchesUid = allowedUids.includes(decoded.uid);
    const matchesEmail =
      Boolean(allowedEmail) &&
      Boolean(decoded.email) &&
      decoded.email!.toLowerCase() === allowedEmail;

    if (!hasClaim && !matchesUid && !matchesEmail) {
      return res.status(403).json({
        ok: false,
        message:
          'Esta conta não possui permissão de Psicóloga Administradora na Escola da Alma.',
      });
    }

    let claimsUpdated = false;
    if (!hasClaim) {
      await adminAuth.setCustomUserClaims(decoded.uid, {
        admin: true,
        role: 'admin',
      });
      claimsUpdated = true;
    }

    return res.status(200).json({
      ok: true,
      uid: decoded.uid,
      email: decoded.email,
      claimsUpdated,
    });
  } catch (err) {
    console.error('[verify-admin] Erro ao verificar token Admin:', err);
    return res.status(401).json({
      ok: false,
      message: 'Não foi possível validar sua sessão administrativa.',
    });
  }
}
