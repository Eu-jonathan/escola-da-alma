import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

type VercelRequest = IncomingMessage & {
  body?: unknown;
};

type VercelResponse = ServerResponse & {
  status: (statusCode: number) => VercelResponse;
  json: (body: unknown) => VercelResponse;
};

const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
];
const MAX_COVER_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_BOOK_PDF_BYTES = 25 * 1024 * 1024; // 25 MB

function initFirebaseAdminAuth() {
  if (getApps().length === 0) {
    const projectId =
      process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const rawPrivateKey = process.env.FIREBASE_PRIVATE_KEY;

    if (!projectId || !clientEmail || !rawPrivateKey) {
      throw new Error('Credenciais do Firebase Admin ausentes no servidor.');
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
    const body = (req.body || {}) as HandleUploadBody;

    // Cria um objeto Request padrão Web API compatível com handleUpload
    const jsonResponse = await handleUpload({
      body,
      request: req as unknown as Request,
      onBeforeGenerateToken: async (pathname) => {
        // Exige autenticação Firebase Admin (somente a Psicóloga Administradora pode fazer upload)
        const authHeader = req.headers.authorization || '';
        const idToken = authHeader.startsWith('Bearer ')
          ? authHeader.slice('Bearer '.length).trim()
          : '';

        if (!idToken) {
          throw new Error('Não autenticado. Faça login como Administradora.');
        }

        const adminAuth = initFirebaseAdminAuth();
        const decoded = await adminAuth.verifyIdToken(idToken);
        const isAdmin =
          decoded.admin === true || decoded.role === 'admin';

        if (!isAdmin) {
          throw new Error(
            'Acesso negado: apenas a Psicóloga Administradora pode enviar arquivos.'
          );
        }

        const isBookPdf = pathname.startsWith('books/');
        const isCoverImage = pathname.startsWith('covers/');

        if (!isBookPdf && !isCoverImage) {
          throw new Error(
            'Pasta não permitida. Use apenas covers/ (imagens) ou books/ (PDFs).'
          );
        }

        return {
          allowedContentTypes: isBookPdf
            ? ['application/pdf']
            : ALLOWED_IMAGE_TYPES,
          maximumSizeInBytes: isBookPdf ? MAX_BOOK_PDF_BYTES : MAX_COVER_BYTES,
          addRandomSuffix: true,
          tokenPayload: JSON.stringify({
            uid: decoded.uid,
            folder: isBookPdf ? 'books' : 'covers',
          }),
        };
      },
      onUploadCompleted: async () => {
        // Nenhuma ação extra obrigatória no servidor (a URL final é salva pela Admin no Firestore)
      },
    });

    return res.status(200).json(jsonResponse);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Falha ao autorizar upload no Blob.';
    const status = message.includes('Não autenticado')
      ? 401
      : message.includes('Acesso negado')
      ? 403
      : 400;
    return res.status(status).json({ error: message });
  }
}
