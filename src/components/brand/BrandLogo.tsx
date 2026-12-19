import React, { useState } from 'react';

interface BrandLogoProps {
  variant?: 'full' | 'header' | 'sidebar' | 'emblem';
  className?: string;
}

/**
 * Emblema vetorial minimalista fiel à identidade Escola da Alma:
 * Livro aberto em Verde Sálvia (#4A665A) + arco botânico + broto/lótus em Terracota (#C47D64).
 */
export const BrandEmblem: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <svg
    viewBox="0 0 120 112"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Arco delicado ao fundo */}
    <path
      d="M24 74 V52 C24 27 40 13 60 13 C80 13 96 27 96 52 V74"
      stroke="#4A665A"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeDasharray="9 5"
      opacity="0.55"
    />
    {/* Broto / Flor de Lótus Central em Terracota */}
    <path
      d="M60 28 C54.5 36 53.5 44.5 60 50 C66.5 44.5 65.5 36 60 28 Z"
      stroke="#C47D64"
      strokeWidth="2.1"
      fill="#C47D64"
      fillOpacity="0.14"
      strokeLinejoin="round"
    />
    <path
      d="M60 50 C51 48 47.5 40.5 50 34 C54.5 37 58 42.5 60 50 Z"
      stroke="#C47D64"
      strokeWidth="1.9"
      strokeLinejoin="round"
    />
    <path
      d="M60 50 C69 48 72.5 40.5 70 34 C65.5 37 62 42.5 60 50 Z"
      stroke="#C47D64"
      strokeWidth="1.9"
      strokeLinejoin="round"
    />

    {/* Ramos crescendo do centro do livro aberto */}
    <path
      d="M60 86 C60 69 51 58 38 42 C33.5 35 36 23 47 17"
      stroke="#4A665A"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
    <path
      d="M60 86 C60 69 69 58 82 42 C86.5 35 84 23 73 17"
      stroke="#4A665A"
      strokeWidth="2.1"
      strokeLinecap="round"
    />

    {/* Folhas botânicas */}
    <path
      d="M56 69 C48.5 66 45 59 49.5 54.5 C54.5 57.5 57 63.5 56 69 Z"
      stroke="#4A665A"
      strokeWidth="1.8"
      fill="#FAF7F2"
    />
    <path
      d="M64 69 C71.5 66 75 59 70.5 54.5 C65.5 57.5 63 63.5 64 69 Z"
      stroke="#4A665A"
      strokeWidth="1.8"
      fill="#FAF7F2"
    />
    <path
      d="M42 51 C34 50 29.5 44 33 38.5 C38 40.5 41 45.5 42 51 Z"
      stroke="#4A665A"
      strokeWidth="1.8"
      fill="#FAF7F2"
    />
    <path
      d="M78 51 C86 50 90.5 44 87 38.5 C82 40.5 79 45.5 78 51 Z"
      stroke="#4A665A"
      strokeWidth="1.8"
      fill="#FAF7F2"
    />

    {/* Pequenos botões terracota */}
    <ellipse
      cx="45"
      cy="63"
      rx="3.8"
      ry="2"
      transform="rotate(-18 45 63)"
      stroke="#C47D64"
      strokeWidth="1.6"
    />
    <ellipse
      cx="75"
      cy="63"
      rx="3.8"
      ry="2"
      transform="rotate(18 75 63)"
      stroke="#C47D64"
      strokeWidth="1.6"
    />

    {/* Livro aberto */}
    <path
      d="M60 88 C48 80.5 34 78.5 21 82 L28.5 69 C40 67 51 70 60 77.5 C69 70 80 67 91.5 69 L99 82 C86 78.5 72 80.5 60 88 Z"
      stroke="#4A665A"
      strokeWidth="2.2"
      fill="#FAF7F2"
      strokeLinejoin="round"
    />
    <path
      d="M19 89 C34 85.5 48 86.5 60 92 C72 86.5 86 85.5 101 89"
      stroke="#C47D64"
      strokeWidth="1.9"
      strokeLinecap="round"
    />
    <path
      d="M15 93.5 H54.5 C56.8 96.5 63.2 96.5 65.5 93.5 H105"
      stroke="#4A665A"
      strokeWidth="2.8"
      strokeLinecap="round"
    />
  </svg>
);

export const BrandLogo: React.FC<BrandLogoProps> = ({ variant = 'header', className = '' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (variant === 'emblem') {
    return <BrandEmblem className={className || 'w-11 h-11'} />;
  }

  if (variant === 'full') {
    return (
      <div className={`flex flex-col items-center text-center select-none ${className}`}>
        {!imgFailed ? (
          <img
            src="/brand/logo-completa.jpg"
            alt="Escola da Alma — Método Fernanda Machado | Psicologia • TCC • Cursos & Livros"
            onError={() => setImgFailed(true)}
            className="w-64 sm:w-72 h-auto object-contain mix-blend-multiply rounded-2xl"
          />
        ) : (
          <>
            <BrandEmblem className="w-24 h-24 mb-3" />
            <h1 className="font-serif text-2xl sm:text-3xl tracking-[0.06em] text-graphite font-medium">
              ESCOLA DA ALMA
            </h1>
            <p className="text-xs tracking-[0.2em] text-graphite-muted uppercase mt-1 font-medium">
              Método Fernanda Machado
            </p>
            <div className="w-48 h-px bg-terracotta/50 my-2.5" />
            <p className="text-[11px] tracking-[0.18em] text-sage uppercase font-medium">
              Psicologia • TCC • Cursos &amp; Livros
            </p>
          </>
        )}
      </div>
    );
  }

  if (variant === 'sidebar') {
    return (
      <div className={`flex items-center gap-3 select-none ${className}`}>
        <BrandEmblem className="w-11 h-11 shrink-0" />
        <div className="leading-tight">
          <div className="font-serif text-[17px] tracking-[0.05em] text-graphite font-medium">
            ESCOLA DA ALMA
          </div>
          <div className="text-[9.5px] tracking-[0.16em] text-graphite-muted uppercase mt-0.5 font-medium">
            Método Fernanda Machado
          </div>
          <div className="text-[9px] tracking-[0.12em] text-sage mt-0.5">
            Psicologia • TCC
          </div>
        </div>
      </div>
    );
  }

  // variant === 'header' (fiel ao topo do mockup mobile)
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <BrandEmblem className="w-9 h-9 shrink-0" />
      <div className="text-left leading-none">
        <div className="font-serif text-[15px] sm:text-base tracking-[0.06em] text-graphite font-medium">
          ESCOLA DA ALMA
        </div>
        <div className="text-[9px] tracking-[0.15em] text-graphite-muted uppercase mt-1 font-medium">
          Método Fernanda Machado
        </div>
      </div>
    </div>
  );
};
