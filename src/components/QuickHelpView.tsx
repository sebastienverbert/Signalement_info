import { ArrowRight, Mail } from 'lucide-react';
import { QUICK_TIPS, SUPPORT_EMAIL } from '../data/catalog';
import { CategoryIcon } from './CategoryIcon';

interface QuickHelpViewProps {
  onStartReport: () => void;
}

export function QuickHelpView({ onStartReport }: QuickHelpViewProps) {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-11">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-black/[0.08]">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#253746] tracking-tight text-balance">
            Premiers réflexes en salle
          </h1>
          <p className="mt-1.5 text-base text-[#6E6E73]">
            Vérifications rapides en moins d&apos;une minute avant de déclencher un ticket.
          </p>
        </div>

        <button
          type="button"
          onClick={onStartReport}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-full bg-[#EDC16B] text-[#253746] text-sm font-bold hover:bg-[#f2cc80] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <span>Signaler un souci</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-7 grid grid-cols-1 md:grid-cols-2 gap-5">
        {QUICK_TIPS.map((tip) => (
          <article
            key={tip.id}
            className="glass-panel rounded-3xl border border-black/[0.07] p-6 sm:p-7 shadow-[0_4px_20px_rgba(37,55,70,0.04)] flex flex-col"
          >
            <div className="flex items-center gap-4">
              <div className="w-15 h-15 rounded-2xl bg-[#253746]/[0.06] text-[#253746] flex items-center justify-center shrink-0">
                <CategoryIcon name={tip.icon} className="w-8 h-8" />
              </div>
              <div>
                <div className="text-xs font-medium text-[#BA7200]">
                  {tip.category}
                </div>
                <h2 className="font-display text-lg font-bold text-[#253746]">
                  {tip.title}
                </h2>
              </div>
            </div>

            <ol className="mt-5 space-y-3 text-sm sm:text-base text-[#1D1D1F]/90 leading-relaxed">
              {tip.steps.map((step, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="font-mono-code text-xs font-bold text-[#BA7200] mt-1 shrink-0">
                    0{idx + 1}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </article>
        ))}
      </div>

      <div className="mt-7 bg-[#253746] text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-[0_12px_32px_rgba(37,55,70,0.14)]">
        <div>
          <h2 className="font-display text-xl font-bold">
            Le souci persiste malgré ces vérifications ?
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-white/80">
            Envoyez un signalement structuré à{' '}
            <span className="font-semibold text-[#EDC16B] select-all">
              {SUPPORT_EMAIL}
            </span>{' '}
            afin que l&apos;équipe intervienne avec le bon matériel.
          </p>
        </div>

        <a
          href={`mailto:${SUPPORT_EMAIL}`}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-full bg-[#EDC16B] text-[#253746] text-sm font-bold hover:bg-[#f2cc80] transition-colors whitespace-nowrap shrink-0"
        >
          <Mail className="w-4 h-4" aria-hidden="true" />
          <span>Écrire directement</span>
        </a>
      </div>
    </div>
  );
}
