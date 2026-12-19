import React, { useState } from 'react';
import { useResolvedMedia } from '../../hooks/useResolvedMedia';
import { BookCoverTheme } from '../../types';

interface BookCoverArtProps {
  title: string;
  author?: string;
  theme: BookCoverTheme;
  coverUrl?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Capas editoriais ilustradas ou imagem enviada diretamente do dispositivo pela Fernanda.
 */
export const BookCoverArt: React.FC<BookCoverArtProps> = ({
  title,
  author = 'Dra. Fernanda Machado',
  theme,
  coverUrl,
  size = 'md',
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);
  const resolvedCover = useResolvedMedia(coverUrl);

  const sizeClasses = {
    sm: 'w-[74px] h-[106px]',
    md: 'w-[108px] h-[154px]',
    lg: 'w-[144px] h-[204px]',
  }[size];

  const shortTitle = title.split('—')[0].trim();
  const subLabel = title.includes('—') ? title.split('—')[1].trim() : 'Psicologia & TCC';

  if (resolvedCover && !imgError && (theme === 'custom' || Boolean(coverUrl))) {
    return (
      <div
        className={`relative ${sizeClasses} rounded-r-lg rounded-l-[4px] overflow-hidden shadow-md border border-sand-dark/60 shrink-0 bg-sand-light ${className}`}
      >
        <div className="absolute inset-y-0 left-0 w-1.5 bg-black/15 z-10" />
        <img
          src={resolvedCover}
          alt={title}
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative ${sizeClasses} rounded-r-lg rounded-l-[4px] overflow-hidden shadow-[0_6px_16px_rgba(47,46,44,0.12)] border border-sand-dark/70 shrink-0 select-none ${
        theme === 'botanical-bloom'
          ? 'bg-[#EFE4DC]'
          : theme === 'sun-arch'
          ? 'bg-[#EFE8DC]'
          : theme === 'lotus-sanctuary'
          ? 'bg-[#E5ECE8]'
          : 'bg-[#EDE6DA]'
      } ${className}`}
    >
      <div className="absolute inset-y-0 left-0 w-2 bg-gradient-to-r from-black/15 via-white/25 to-transparent z-20" />

      {theme === 'river-path' && (
        <svg
          viewBox="0 0 120 170"
          className="absolute inset-0 w-full h-full"
          preserveAspectRatio="none"
        >
          <path d="M0 108 Q42 96 120 112 L120 170 L0 170 Z" fill="#6F8A7D" opacity="0.85" />
          <path d="M0 124 Q65 110 120 126 L120 170 L0 170 Z" fill="#4A665A" />
          <path
            d="M58 107 C45 118 76 129 55 144 C41 154 62 162 68 170 L42 170 C36 160 24 150 43 139 C60 128 36 118 50 107 Z"
            fill="#FAF7F2"
            opacity="0.92"
          />
        </svg>
      )}

      {theme === 'botanical-bloom' && (
        <svg
          viewBox="0 0 120 170"
          className="absolute inset-0 w-full h-full"
          preserveAspectRatio="xMidYMid slice"
        >
          <path d="M60 165 V106" stroke="#4A665A" strokeWidth="2.2" strokeLinecap="round" />
          <path
            d="M60 142 C48 138 44 130 49 126 C55 129 58 135 60 142 Z"
            fill="#4A665A"
            opacity="0.85"
          />
          <path
            d="M60 136 C72 132 76 124 71 120 C65 123 62 129 60 136 Z"
            fill="#4A665A"
            opacity="0.85"
          />
          <circle cx="60" cy="103" r="14" fill="#C47D64" opacity="0.22" />
          <path d="M60 88 C55 96 55 103 60 108 C65 103 65 96 60 88 Z" fill="#C47D64" />
          <path
            d="M60 108 C50 104 47 97 51 92 C56 95 58 101 60 108 Z"
            fill="#D89A84"
          />
          <path
            d="M60 108 C70 104 73 97 69 92 C64 95 62 101 60 108 Z"
            fill="#D89A84"
          />
        </svg>
      )}

      {theme === 'sun-arch' && (
        <svg viewBox="0 0 120 170" className="absolute inset-0 w-full h-full">
          <path
            d="M26 170 V118 C26 98 41 86 60 86 C79 86 94 98 94 118 V170 Z"
            fill="#C47D64"
            opacity="0.22"
          />
          <circle cx="60" cy="116" r="16" fill="#C47D64" opacity="0.65" />
          <path
            d="M36 152 Q60 132 86 148"
            stroke="#4A665A"
            strokeWidth="2.2"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      )}

      {theme === 'lotus-sanctuary' && (
        <svg viewBox="0 0 120 170" className="absolute inset-0 w-full h-full">
          <circle cx="60" cy="122" r="26" stroke="#4A665A" strokeWidth="1.4" fill="none" opacity="0.4" />
          <path
            d="M60 102 C53 113 53 123 60 130 C67 123 67 113 60 102 Z"
            fill="#4A665A"
            opacity="0.8"
          />
          <path
            d="M60 130 C47 127 43 117 47 110 C53 114 57 121 60 130 Z"
            fill="#C47D64"
            opacity="0.75"
          />
          <path
            d="M60 130 C73 127 77 117 73 110 C67 114 63 121 60 130 Z"
            fill="#C47D64"
            opacity="0.75"
          />
        </svg>
      )}

      <div className="relative z-10 p-2.5 flex flex-col items-center text-center h-full">
        <span className="text-[6.5px] tracking-[0.12em] uppercase text-graphite-muted line-clamp-1">
          {author.replace('Dra. ', '')}
        </span>
        <div className="w-6 h-px bg-terracotta/50 my-1" />
        <h4
          className={`font-serif text-graphite font-semibold leading-[1.18] line-clamp-3 ${
            size === 'sm' ? 'text-[9.5px]' : size === 'lg' ? 'text-sm' : 'text-[11.5px]'
          }`}
        >
          {shortTitle}
        </h4>
        <span
          className={`text-graphite-muted mt-0.5 line-clamp-1 ${
            size === 'sm' ? 'text-[6.5px]' : 'text-[8px]'
          }`}
        >
          {subLabel}
        </span>
      </div>
    </div>
  );
};
