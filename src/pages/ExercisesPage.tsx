import React, { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Feather,
  Lock,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TCC_EXERCISES } from '../data/tccExercises';
import { TccExerciseTemplate } from '../types';

const MOOD_OPTIONS = [
  'Mais serena e acolhida',
  'Reflexiva e presente',
  'Sensível, mas segura',
  'Aliviada após escrever',
  'Construindo coragem',
];

export const ExercisesPage: React.FC = () => {
  const { journalEntries, addJournalEntry, deleteJournalEntry } = useApp();
  const [selectedExercise, setSelectedExercise] = useState<TccExerciseTemplate | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [moodTag, setMoodTag] = useState<string>(MOOD_OPTIONS[0]);
  const [savedBanner, setSavedBanner] = useState(false);

  const handleOpenExercise = (exercise: TccExerciseTemplate) => {
    setSelectedExercise(exercise);
    setAnswers({});
    setMoodTag(MOOD_OPTIONS[0]);
    setSavedBanner(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedExercise) return;

    const hasAnyAnswer = Object.values(answers).some((val) => val.trim().length > 0);
    if (!hasAnyAnswer) return;

    addJournalEntry({
      exerciseId: selectedExercise.id,
      exerciseTitle: selectedExercise.title,
      moodTag,
      answers,
    });

    setSavedBanner(true);
    setAnswers({});
    setTimeout(() => {
      setSelectedExercise(null);
      setSavedBanner(false);
    }, 1400);
  };

  // FORMULÁRIO GUIADO DE EXERCÍCIO DE TCC
  if (selectedExercise) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <button
          onClick={() => setSelectedExercise(null)}
          className="inline-flex items-center gap-2 text-sm text-graphite-muted hover:text-sage font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar às atividades de TCC</span>
        </button>

        <div className="bg-white rounded-card border border-sand p-6 sm:p-7 shadow-soft space-y-5">
          <div>
            <span className="text-[11px] uppercase tracking-[0.15em] text-sage font-semibold">
              {selectedExercise.category} • {selectedExercise.estimatedTime}
            </span>
            <h1 className="font-serif text-2xl text-graphite font-medium mt-1">
              {selectedExercise.title}
            </h1>
            <p className="text-sm text-graphite-muted mt-2 leading-relaxed">
              {selectedExercise.introduction}
            </p>
            <div className="mt-3 px-3.5 py-2 rounded-xl bg-linen border border-sand text-xs text-sage font-medium">
              Base TCC: {selectedExercise.tccPrinciple}
            </div>
          </div>

          {savedBanner ? (
            <div className="p-6 rounded-editorial bg-sage-soft/70 border border-sage/30 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-sage mx-auto" />
              <h3 className="font-serif text-lg text-graphite font-medium">
                Sua reflexão foi guardada com carinho
              </h3>
              <p className="text-xs text-graphite-muted">
                Cada registro é um gesto concreto de cuidado com a sua história.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {selectedExercise.fields.map((field) => (
                <div key={field.id} className="space-y-1.5">
                  <label className="block text-sm font-medium text-graphite">
                    {field.label}
                  </label>
                  {field.helperText && (
                    <p className="text-xs text-graphite-soft">{field.helperText}</p>
                  )}
                  {field.multiline ? (
                    <textarea
                      rows={3}
                      value={answers[field.id] ?? ''}
                      onChange={(e) =>
                        setAnswers((prev) => ({ ...prev, [field.id]: e.target.value }))
                      }
                      placeholder={field.placeholder}
                      className="w-full rounded-editorial bg-linen border border-sand-dark/80 p-3.5 text-sm text-graphite placeholder:text-graphite-soft/75 focus:outline-none focus:border-sage leading-relaxed"
                    />
                  ) : (
                    <input
                      type="text"
                      value={answers[field.id] ?? ''}
                      onChange={(e) =>
                        setAnswers((prev) => ({ ...prev, [field.id]: e.target.value }))
                      }
                      placeholder={field.placeholder}
                      className="w-full rounded-editorial bg-linen border border-sand-dark/80 px-3.5 py-2.5 text-sm text-graphite placeholder:text-graphite-soft/75 focus:outline-none focus:border-sage"
                    />
                  )}
                </div>
              ))}

              {/* Como você se sente ao concluir */}
              <div className="space-y-2 pt-2">
                <label className="block text-xs font-medium text-graphite-muted">
                  Como você se sente ao colocar isso em palavras?
                </label>
                <div className="flex flex-wrap gap-2">
                  {MOOD_OPTIONS.map((mood) => (
                    <button
                      type="button"
                      key={mood}
                      onClick={() => setMoodTag(mood)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                        moodTag === mood
                          ? 'bg-terracotta text-white'
                          : 'bg-linen text-graphite-muted border border-sand hover:bg-sand/60'
                      }`}
                    >
                      {mood}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-sand flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 text-xs text-graphite-soft">
                  <Lock className="w-3.5 h-3.5 text-sage" />
                  Salvo localmente no seu aparelho com privacidade
                </span>

                <button
                  type="submit"
                  className="px-5 py-3 rounded-editorial bg-sage hover:bg-sage-dark text-linen text-sm font-medium transition-colors"
                >
                  Salvar reflexão no meu diário
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    );
  }

  // LISTA DE ATIVIDADES GUIADAS + HISTÓRICO DO DIÁRIO
  return (
    <div className="space-y-8">
      <header>
        <span className="text-[11px] uppercase tracking-[0.16em] text-sage font-semibold">
          Diário Prático • Terapia Cognitivo-Comportamental
        </span>
        <h1 className="font-serif text-2xl sm:text-3xl text-graphite font-medium mt-1">
          Exercícios Guiados de TCC
        </h1>
        <p className="text-sm text-graphite-muted mt-1.5 max-w-2xl">
          Ferramentas clínicas traduzidas de forma acolhedora para ajudar você a organizar pensamentos, fortalecer limites e cultivar autocompaixão.
        </p>
      </header>

      {/* Cards de Exercícios */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {TCC_EXERCISES.map((ex) => (
          <article
            key={ex.id}
            className="bg-white rounded-card border border-sand p-5 shadow-soft hover:shadow-warm transition-all flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between text-xs text-sage font-medium mb-2">
                <span className="px-2.5 py-0.5 rounded-full bg-sage-soft">{ex.category}</span>
                <span className="inline-flex items-center gap-1 text-graphite-soft">
                  <Clock className="w-3.5 h-3.5" />
                  {ex.estimatedTime}
                </span>
              </div>

              <h2 className="font-serif text-xl text-graphite font-medium leading-snug">
                {ex.title}
              </h2>
              <p className="text-xs sm:text-sm text-graphite-muted mt-1.5 leading-relaxed">
                {ex.subtitle}
              </p>
            </div>

            <button
              onClick={() => handleOpenExercise(ex)}
              className="w-full py-2.5 px-4 rounded-editorial bg-linen hover:bg-terracotta hover:text-white text-graphite border border-sand-dark/60 hover:border-terracotta text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Feather className="w-4 h-4" />
              <span>Iniciar prática no meu ritmo</span>
            </button>
          </article>
        ))}
      </section>

      {/* Histórico de Reflexões Salvas */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl text-graphite font-medium">
              Meus Registros Pessoais ({journalEntries.length})
            </h2>
            <p className="text-xs text-graphite-soft mt-0.5">
              Apenas você tem acesso a estas reflexões neste dispositivo.
            </p>
          </div>
        </div>

        {journalEntries.length === 0 ? (
          <div className="bg-white/70 rounded-card border border-sand p-7 text-center text-sm text-graphite-muted">
            Quando você responder seu primeiro exercício acima, suas reflexões aparecerão organizadas aqui.
          </div>
        ) : (
          <div className="space-y-3.5">
            {journalEntries.map((entry) => {
              const template = TCC_EXERCISES.find((t) => t.id === entry.exerciseId);
              return (
                <article
                  key={entry.id}
                  className="bg-white rounded-card border border-sand p-5 shadow-soft space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sand/70 pb-3">
                    <div>
                      <h3 className="font-serif text-base sm:text-lg text-graphite font-medium">
                        {entry.exerciseTitle}
                      </h3>
                      <div className="flex items-center gap-2 text-xs text-graphite-soft mt-0.5">
                        <Calendar className="w-3.5 h-3.5 text-terracotta" />
                        <span>{entry.createdAt}</span>
                        <span>•</span>
                        <span className="text-sage font-medium">{entry.moodTag}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => deleteJournalEntry(entry.id)}
                      title="Remover registro"
                      className="p-2 rounded-xl text-graphite-soft hover:text-terracotta hover:bg-linen transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {Object.entries(entry.answers).map(([fieldId, value]) => {
                      if (!value.trim()) return null;
                      const label =
                        template?.fields.find((f) => f.id === fieldId)?.label ?? fieldId;
                      return (
                        <div key={fieldId} className="p-3 rounded-xl bg-linen/80">
                          <p className="text-[11px] font-semibold text-graphite-muted">
                            {label}
                          </p>
                          <p className="text-xs sm:text-sm text-graphite mt-1 leading-relaxed whitespace-pre-line">
                            {value}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <div className="p-4 rounded-card bg-sand/50 border border-sand text-xs text-graphite-muted flex items-start gap-2.5">
        <Sparkles className="w-4 h-4 text-terracotta shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          Os exercícios educativos fortalecem seu autoconhecimento diário e caminham junto — sem substituir — o acompanhamento psicoterapêutico individual quando necessário.
        </p>
      </div>
    </div>
  );
};
