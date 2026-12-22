import { upload } from '@vercel/blob/client';
import { firebaseAuth, isFirebaseConfigured } from './firebaseConfig';

/**
 * Serviço de Armazenamento de Mídia em Nuvem (Vercel Blob).
 *
 * Aceita ESTRITAMENTE:
 * - Imagens de capa (`covers`): JPEG, PNG, WebP ou GIF até 5 MB
 * - Livros/apostilas (`books`): PDF até 25 MB
 *
 * O upload ocorre direto do navegador para o Vercel Blob usando um token temporário
 * emitido por `/api/blob/upload` (restrito à Psicóloga Administradora autenticada no Firebase).
 * Vídeos de aulas NÃO são enviados ao Blob (utilizam links não listados do YouTube).
 */

export type AllowedMediaFolder = 'covers' | 'books';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_COVER_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_BOOK_PDF_BYTES = 25 * 1024 * 1024; // 25 MB

export function isLocalMediaUri(uri?: string): boolean {
  return Boolean(uri && uri.startsWith('idb://'));
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function sanitizeFileName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .toLowerCase();
}

export function validateMediaFile(file: File, folder: AllowedMediaFolder): void {
  if (folder === 'covers') {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      throw new Error(
        'Formato de imagem inválido. Envie apenas JPG, PNG, WebP ou GIF.'
      );
    }
    if (file.size > MAX_COVER_BYTES) {
      throw new Error('A imagem de capa deve ter no máximo 5 MB.');
    }
    return;
  }

  if (folder === 'books') {
    const isPdf =
      file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      throw new Error('Formato inválido. Envie apenas arquivos PDF (.pdf).');
    }
    if (file.size > MAX_BOOK_PDF_BYTES) {
      throw new Error('O arquivo PDF deve ter no máximo 25 MB.');
    }
  }
}

export const mediaStorageService = {
  async uploadFile(
    file: File,
    folder: AllowedMediaFolder,
    onProgress?: (percent: number) => void
  ): Promise<{ uri: string; fileName: string; sizeLabel: string }> {
    validateMediaFile(file, folder);

    if (!isFirebaseConfigured() || !firebaseAuth?.currentUser) {
      if (import.meta.env.DEV) {
        onProgress?.(100);
        const devUrl = URL.createObjectURL(file);
        return {
          uri: devUrl,
          fileName: file.name,
          sizeLabel: formatFileSize(file.size),
        };
      }
      throw new Error(
        'Faça login novamente como Administradora para enviar arquivos.'
      );
    }

    const idToken = await firebaseAuth.currentUser.getIdToken();
    const safeName = sanitizeFileName(file.name);
    const pathname = `${folder}/${Date.now()}-${safeName}`;

    const blob = await upload(pathname, file, {
      access: 'public',
      handleUploadUrl: '/api/blob/upload',
      contentType:
        folder === 'books' ? 'application/pdf' : file.type || 'image/jpeg',
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
      onUploadProgress: (event) => {
        if (onProgress && event.total > 0) {
          onProgress(Math.round((event.loaded / event.total) * 100));
        }
      },
    });

    onProgress?.(100);
    return {
      uri: blob.url,
      fileName: file.name,
      sizeLabel: formatFileSize(file.size),
    };
  },

  async resolveMediaUrl(uri?: string): Promise<string> {
    if (!uri) return '';
    return uri;
  },
};
