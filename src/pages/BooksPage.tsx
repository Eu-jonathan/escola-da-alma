import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Heart,
  Sparkles,
  Type,
} from 'lucide-react';
import { BookCoverArt } from '../components/brand/BookCoverArt';
import { useApp } from '../context/AppContext';
import { useResolvedMedia } from '../hooks/useResolvedMedia';
import { isLocalMediaUri, mediaStorageService } from '../services/mediaStorageService';
import { DigitalBook } from '../types';

export const BooksPage: React.FC = () => {
  const {
    books,
    progress,
    selectedBookReaderId,
    openBookReader,
    closeBookReader,
    toggleFavoriteBook,
    setBookBookmark,
  } = useApp();

  const [fontScale, setFontScale] = useState<'normal' | 'large'>('normal');
  const [viewEmbeddedPdf, setViewEmbeddedPdf] = useState(false);

  const activeBook = books.find((b) => b.id === selectedBookReaderId);
  const resolvedActivePdfUrl = useResolvedMedia(
    activeBook && isLocalMediaUri(activeBook.fileUrl) ? activeBook.fileUrl : undefined
  );

  const currentChapterIdx = activeBook
    ? Math.min(
        activeBook.chapters.length - 1,
        Math.max(0, progress.bookBookmarks[activeBook.id] ?? 0)
      )
    : 0;

  const handleDownloadBookPdf = async (book: DigitalBook) => {
    // Caso a Fernanda tenha enviado o arquivo PDF direto do dispositivo dela
    if (isLocalMediaUri(book.fileUrl)) {
      const blobUrl = await mediaStorageService.resolveMediaUrl(book.fileUrl);
      if (blobUrl) {
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = book.pdfFileName || `${book.title}.pdf`;
        link.click();
        return;
      }
    }

    if (book.fileUrl && book.fileUrl.startsWith('http')) {
      window.open(book.fileUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    // Gera versão editorial limpa para impressão / Salvar como PDF
    const printableHtml = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <title>${book.title} — Escola da Alma</title>
  <style>
    body { font-family: Georgia, serif; background: #FAF7F2; color: #2F2E2C; max-width: 680px; margin: 40px auto; padding: 24px; line-height: 1.8; }
    h1 { color: #4A665A; margin-bottom: 4px; }
    h2 { color: #C47D64; font-size: 18px; margin-top: 32px; }
    .meta { font-size: 13px; color: #66635E; border-bottom: 1px solid #EAE2D6; padding-bottom: 16px; margin-bottom: 24px; }
    .prompt { background: #EAE2D6; padding: 16px; border-radius: 12px; font-style: italic; margin-top: 18px; }
  </style>
</head>
<body>
  <p style="letter-spacing: 2px; font-size: 11px; text-transform: uppercase; color: #4A665A;">Escola da Alma • Método Fernanda Machado</p>
  <h1>${book.title}</h1>
  <div class="meta">${book.subtitle}<br/>Autora: ${book.author} • ${book.pages} páginas</div>
  <p><em>${book.synopsis}</em></p>
  ${book.chapters
    .map(
      (ch) => `
    <h2>${ch.title}</h2>
    ${ch.paragraphs.map((p) => `<p>${p}</p>`).join('')}
    ${ch.reflectionPrompt ? `<div class="prompt">Reflexão gentil: ${ch.reflectionPrompt}</div>` : ''}
  `
    )
    .join('')}
  <script>window.onload = () => setTimeout(() => window.print(), 350);</script>
</body>
</html>`;

    const win = window.open('', '_blank');
    if (win) {
      win.document.write(printableHtml);
      win.document.close();
    }
  };

  // VISUALIZADOR INTERNO DE LEITURA CONFORTÁVEL (#FAF7F2)
  if (activeBook) {
    const chapter = activeBook.chapters[currentChapterIdx];
    const hasUploadedPdf = isLocalMediaUri(activeBook.fileUrl);

    return (
      <div className="max-w-3xl mx-auto bg-linen min-h-[75vh] space-y-6">
        <div className="sticky top-16 z-20 bg-linen/95 backdrop-blur-md py-3 border-b border-sand flex flex-wrap items-center justify-between gap-2">
          <button
            onClick={() => {
              setViewEmbeddedPdf(false);
              closeBookReader();
            }}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-graphite-muted hover:text-sage"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar à Biblioteca</span>
          </button>

          <div className="flex items-center gap-2">
            {hasUploadedPdf && (
              <button
                onClick={() => setViewEmbeddedPdf((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                  viewEmbeddedPdf
                    ? 'bg-terracotta text-white border-terracotta'
                    : 'bg-white text-graphite border-sand hover:border-sage'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>{viewEmbeddedPdf ? 'Modo Leitura Editorial' : 'Ver PDF Original'}</span>
              </button>
            )}

            {!viewEmbeddedPdf && (
              <button
                onClick={() =>
                  setFontScale((prev) => (prev === 'normal' ? 'large' : 'normal'))
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-sand text-xs text-graphite hover:border-sage transition-colors"
                title="Ajustar tamanho da letra"
              >
                <Type className="w-3.5 h-3.5 text-terracotta" />
                <span>{fontScale === 'normal' ? 'Letra maior' : 'Letra padrão'}</span>
              </button>
            )}

            <button
              onClick={() => handleDownloadBookPdf(activeBook)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-sage-soft text-sage text-xs font-medium hover:bg-sage hover:text-linen transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Baixar PDF</span>
            </button>
          </div>
        </div>

        {/* Visualizador de PDF enviado do dispositivo */}
        {hasUploadedPdf && viewEmbeddedPdf && resolvedActivePdfUrl ? (
          <div className="bg-white rounded-card border border-sand overflow-hidden shadow-soft">
            <iframe
              src={resolvedActivePdfUrl}
              title={activeBook.title}
              className="w-full h-[75vh]"
            />
          </div>
        ) : (
          <>
            <div className="bg-white/75 rounded-card p-5 sm:p-7 border border-sand flex flex-col sm:flex-row items-center sm:items-start gap-5">
              <BookCoverArt
                title={activeBook.title}
                author={activeBook.author}
                theme={activeBook.coverTheme}
                coverUrl={activeBook.coverUrl}
                size="sm"
              />
              <div className="text-center sm:text-left">
                <span className="text-[11px] uppercase tracking-[0.15em] text-sage font-semibold">
                  Leitura Confortável • {activeBook.author}
                </span>
                <h1 className="font-serif text-xl sm:text-2xl text-graphite font-medium mt-1">
                  {activeBook.title}
                </h1>
                <p className="text-xs text-graphite-muted mt-1">{activeBook.subtitle}</p>

                <div className="mt-3 flex flex-wrap justify-center sm:justify-start gap-1.5">
                  {activeBook.chapters.map((ch, idx) => (
                    <button
                      key={ch.id}
                      onClick={() => setBookBookmark(activeBook.id, idx)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors ${
                        idx === currentChapterIdx
                          ? 'bg-terracotta text-white'
                          : 'bg-sand/70 text-graphite-muted hover:bg-sand'
                      }`}
                    >
                      Cap. {idx + 1}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {chapter && (
              <article className="px-2 sm:px-4 py-2 space-y-5">
                <div className="border-b border-sand pb-4">
                  <span className="text-xs text-terracotta font-medium">
                    {chapter.readingTime}
                  </span>
                  <h2 className="font-serif text-2xl sm:text-[26px] text-graphite font-medium mt-1 leading-snug">
                    {chapter.title}
                  </h2>
                </div>

                <div
                  className={`space-y-5 text-graphite leading-[1.85] ${
                    fontScale === 'large' ? 'text-lg' : 'text-[15.5px] sm:text-base'
                  }`}
                >
                  {chapter.paragraphs.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>

                {chapter.reflectionPrompt && (
                  <div className="mt-8 p-5 rounded-card bg-sand/65 border border-sand-dark/70 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sage">
                      <Sparkles className="w-4 h-4 text-terracotta" />
                      <span>Pausa para reflexão</span>
                    </div>
                    <p className="font-serif italic text-base sm:text-lg text-graphite leading-relaxed">
                      “{chapter.reflectionPrompt}”
                    </p>
                  </div>
                )}

                <div className="pt-6 border-t border-sand flex items-center justify-between">
                  <button
                    disabled={currentChapterIdx === 0}
                    onClick={() => setBookBookmark(activeBook.id, currentChapterIdx - 1)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-sand text-xs sm:text-sm font-medium text-graphite disabled:opacity-40 hover:border-sage transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Capítulo anterior</span>
                  </button>

                  <span className="text-xs text-graphite-soft">
                    {currentChapterIdx + 1} de {activeBook.chapters.length}
                  </span>

                  <button
                    disabled={currentChapterIdx >= activeBook.chapters.length - 1}
                    onClick={() => setBookBookmark(activeBook.id, currentChapterIdx + 1)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sage text-linen text-xs sm:text-sm font-medium disabled:opacity-40 hover:bg-sage-dark transition-colors"
                  >
                    <span>Próximo capítulo</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </article>
            )}
          </>
        )}
      </div>
    );
  }

  // GRADE DA BIBLIOTECA DIGITAL
  return (
    <div className="space-y-6">
      <header>
        <span className="text-[11px] uppercase tracking-[0.16em] text-sage font-semibold">
          Leituras de Acolhimento
        </span>
        <h1 className="font-serif text-2xl sm:text-3xl text-graphite font-medium mt-1">
          Biblioteca de Livros Digitais
        </h1>
        <p className="text-sm text-graphite-muted mt-1.5 max-w-2xl">
          E-books e guias escritos pela Dra. Fernanda Machado com visualizador confortável em tom linho para leitura sem cansaço visual.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {books.map((book) => {
          const isFav = progress.favoriteBookIds.includes(book.id);
          const savedChapter = progress.bookBookmarks[book.id];

          return (
            <article
              key={book.id}
              className="bg-white rounded-card border border-sand p-5 shadow-soft hover:shadow-warm transition-all flex flex-col justify-between gap-4"
            >
              <div className="flex gap-4">
                <BookCoverArt
                  title={book.title}
                  author={book.author}
                  theme={book.coverTheme}
                  coverUrl={book.coverUrl}
                  size="md"
                />

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[11px] uppercase tracking-wider text-sage font-semibold">
                      {book.category}
                    </span>
                    <button
                      onClick={() => toggleFavoriteBook(book.id)}
                      aria-label="Favoritar livro"
                      className="text-terracotta hover:scale-110 transition-transform"
                    >
                      <Heart className={`w-4 h-4 ${isFav ? 'fill-terracotta' : ''}`} />
                    </button>
                  </div>

                  <h2 className="font-serif text-lg sm:text-xl text-graphite font-medium leading-snug mt-1">
                    {book.title}
                  </h2>
                  <p className="text-xs text-graphite-soft mt-1">
                    Por {book.author} • {book.pages} páginas
                  </p>
                  <p className="text-xs text-graphite-muted mt-2.5 leading-relaxed line-clamp-3">
                    {book.synopsis}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-sand/70 flex items-center gap-2.5">
                <button
                  onClick={() => {
                    setViewEmbeddedPdf(isLocalMediaUri(book.fileUrl));
                    openBookReader(book.id);
                  }}
                  className="flex-1 py-2.5 px-4 rounded-editorial bg-terracotta hover:bg-terracotta-dark text-white text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>
                    {savedChapter !== undefined ? 'Continuar leitura' : 'Ler agora'}
                  </span>
                </button>

                <button
                  onClick={() => handleDownloadBookPdf(book)}
                  className="py-2.5 px-3.5 rounded-editorial bg-linen hover:bg-sand/70 text-graphite border border-sand-dark/60 text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Download className="w-4 h-4 text-sage" />
                  <span>Baixar PDF</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
