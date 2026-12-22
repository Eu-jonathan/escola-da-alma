import React from 'react';
import { Lock, MessageCircle, X } from 'lucide-react';
import { ResolvedImage } from './ResolvedImage';
import { Course } from '../../types';

interface LockedCourseModalProps {
  course: Course | null;
  categoryName?: string;
  onClose: () => void;
}

export function buildCourseWhatsappUrl(courseTitle: string): string {
  const phone = (import.meta.env.VITE_WHATSAPP_NUMBER ?? '').replace(/\D/g, '');
  const message = encodeURIComponent(
    `Olá, Dra. Fernanda! Vi o curso "${courseTitle}" na Escola da Alma e gostaria de saber como liberá-lo no meu acesso.`
  );
  return phone
    ? `https://wa.me/${phone}?text=${message}`
    : `https://wa.me/?text=${message}`;
}

export const LockedCourseModal: React.FC<LockedCourseModalProps> = ({
  course,
  categoryName,
  onClose,
}) => {
  if (!course) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-graphite/45 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-linen rounded-card border border-sand shadow-warm overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-44 bg-sand">
          {course.coverUrl ? (
            <ResolvedImage
              uri={course.coverUrl}
              alt={course.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-sage-soft to-sand" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-graphite/70 via-graphite/20 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="absolute top-3 right-3 p-2 rounded-full bg-linen/90 text-graphite hover:bg-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
          <span className="absolute bottom-3 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-linen/95 text-terracotta-dark text-[11px] font-semibold">
            <Lock className="w-3.5 h-3.5" />
            Curso disponível para liberação
          </span>
        </div>

        <div className="p-6 space-y-4">
          <div>
            {categoryName && (
              <span className="text-[11px] uppercase tracking-[0.15em] text-sage font-semibold">
                {categoryName}
              </span>
            )}
            <h3 className="font-serif text-2xl text-graphite font-medium leading-snug mt-0.5">
              {course.title}
            </h3>
            <p className="text-xs text-graphite-soft mt-1">
              {course.instructor} • {course.lessonCount || course.modules.reduce((acc, m) => acc + m.lessonCount, 0)} aulas
            </p>
          </div>

          <p className="text-sm text-graphite-muted leading-relaxed">
            {course.description}
          </p>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <a
              href={buildCourseWhatsappUrl(course.title)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-3 px-4 rounded-editorial bg-terracotta hover:bg-terracotta-dark text-white text-sm font-medium inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Quero liberar este curso</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              className="py-3 px-4 rounded-editorial bg-white border border-sand text-sm text-graphite-muted hover:bg-sand/50 transition-colors"
            >
              Voltar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
