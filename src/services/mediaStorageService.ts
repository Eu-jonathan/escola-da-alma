/**
 * Serviço de Armazenamento de Mídia (Vídeos, Capas e PDFs enviados do dispositivo).
 *
 * Usa IndexedDB no navegador para suportar arquivos grandes (vídeos MP4/WebM/MOV,
 * imagens de alta resolução e PDFs completos) sem o limite de 5 MB do localStorage.
 *
 * Arquitetura espelhada para futura substituição direta pelo Firebase Storage
 * (`uploadBytesResumable` + `getDownloadURL`).
 */

const DB_NAME = 'escola_alma_media_db_v1';
const STORE_NAME = 'media_files';

export interface StoredMediaRecord {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  folder: 'videos' | 'covers' | 'books';
  blob: Blob;
  createdAt: string;
}

// Cache em memória de ObjectURLs ativos para evitar recriação desnecessária
const objectUrlCache = new Map<string, string>();

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export function isLocalMediaUri(uri?: string): boolean {
  return Boolean(uri && uri.startsWith('idb://'));
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const mediaStorageService = {
  /**
   * Salva um arquivo enviado do dispositivo (vídeo, imagem de capa ou PDF)
   * e retorna uma URI `idb://<id>` persistente.
   */
  async uploadFile(
    file: File,
    folder: StoredMediaRecord['folder'],
    onProgress?: (percent: number) => void
  ): Promise<{ uri: string; fileName: string; sizeLabel: string }> {
    onProgress?.(20);
    const db = await openMediaDb();
    const id = `${folder}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const uri = `idb://${id}`;

    const record: StoredMediaRecord = {
      id,
      name: file.name,
      mimeType: file.type || 'application/octet-stream',
      size: file.size,
      folder,
      blob: file,
      createdAt: new Date().toISOString(),
    };

    onProgress?.(65);

    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });

    // Pré-aquece o cache de URL para exibição imediata
    const objectUrl = URL.createObjectURL(file);
    objectUrlCache.set(uri, objectUrl);

    onProgress?.(100);
    return {
      uri,
      fileName: file.name,
      sizeLabel: formatFileSize(file.size),
    };
  },

  /**
   * Converte uma URI `idb://...` em uma URL reproduzível pelo navegador (`blob:...`),
   * ou devolve a própria URL caso seja um link externo comum.
   */
  async resolveMediaUrl(uri?: string): Promise<string> {
    if (!uri) return '';
    if (!isLocalMediaUri(uri)) return uri;

    const cached = objectUrlCache.get(uri);
    if (cached) return cached;

    try {
      const id = uri.replace('idb://', '');
      const db = await openMediaDb();
      const record = await new Promise<StoredMediaRecord | undefined>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).get(id);
        req.onsuccess = () => resolve(req.result as StoredMediaRecord | undefined);
        req.onerror = () => reject(req.error);
      });

      if (!record?.blob) return '';
      const objectUrl = URL.createObjectURL(record.blob);
      objectUrlCache.set(uri, objectUrl);
      return objectUrl;
    } catch {
      return '';
    }
  },
};
