/**
 * Valida, redimensiona e comprime uma foto de avatar no navegador via <canvas>
 * para no máximo 200x200 px (WebP/JPEG qualidade ~0.75, < 40KB),
 * gerando uma data URL pronta para salvar em `students/{uid}.avatarUrl`.
 */
export async function compressAvatarFile(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Escolha um arquivo de imagem válido (JPG, PNG ou WebP).');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Não foi possível ler a imagem.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Arquivo de imagem inválido ou corrompido.'));
    el.src = dataUrl;
  });

  const MAX_SIZE = 200;
  const side = Math.min(img.width, img.height);
  const sx = (img.width - side) / 2;
  const sy = (img.height - side) / 2;
  const target = Math.min(MAX_SIZE, side);

  const canvas = document.createElement('canvas');
  canvas.width = target;
  canvas.height = target;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Seu navegador não suporta processamento de imagem.');
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, sx, sy, side, side, 0, 0, target, target);

  let compressed = canvas.toDataURL('image/webp', 0.75);
  if (!compressed.startsWith('data:image/webp')) {
    compressed = canvas.toDataURL('image/jpeg', 0.75);
  }

  // Garante tamanho reduzido (< 40KB) ajustando a qualidade caso necessário
  if (compressed.length > 54000) {
    compressed = canvas.toDataURL('image/jpeg', 0.6);
  }
  if (compressed.length > 54000) {
    const smaller = document.createElement('canvas');
    smaller.width = 160;
    smaller.height = 160;
    const sctx = smaller.getContext('2d');
    if (sctx) {
      sctx.drawImage(canvas, 0, 0, 160, 160);
      compressed = smaller.toDataURL('image/jpeg', 0.6);
    }
  }

  return compressed;
}
