import { useState } from 'react';
import {
  CircleCheck,
  Copy,
  Mail,
  OctagonAlert,
  RotateCcw,
  Trash2,
  TriangleAlert,
} from 'lucide-react';
import { SUPPORT_EMAIL } from '../data/catalog';
import { ImpactLevel, ReportState, SavedReportRecord } from '../types';
import { copyTextToClipboard } from '../utils/report';

interface HistoryViewProps {
  records: SavedReportRecord[];
  onReuseReport: (snapshot: ReportState) => void;
  onClearHistory: () => void;
  onStartNew: () => void;
}

type ImpactFilter = 'Tous' | ImpactLevel;

export function HistoryView({
  records,
  onReuseReport,
  onClearHistory,
  onStartNew,
}: HistoryViewProps) {
  const [filter, setFilter] = useState<ImpactFilter>('Tous');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered =
    filter === 'Tous'
      ? records
      : records.filter((item) => item.impact === filter);

  const handleCopy = async (record: SavedReportRecord) => {
    const text = `À : ${SUPPORT_EMAIL}\nObjet : ${record.subject}\n\n${record.body}`;
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedId(record.id);
      window.setTimeout(() => setCopiedId(null), 2400);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-11">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-black/[0.08]">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#253746] tracking-tight text-balance">
            Mes signalements récents
          </h1>
          <p className="mt-1.5 text-base text-[#6E6E73]">
            Historique conservé localement sur cet appareil pour suivre ou relancer un incident.
          </p>
        </div>

        {records.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-full border border-[#D2D2D7] bg-white/80 text-sm font-medium text-[#6E6E73] hover:text-[#BE582C] hover:border-[#BE582C]/40 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            <span>Effacer l&apos;historique</span>
          </button>
        )}
      </div>

      {records.length === 0 ? (
        <div className="mt-8 glass-panel rounded-3xl border border-black/[0.07] p-10 sm:p-14 text-center shadow-[0_8px_30px_rgba(37,55,70,0.04)]">
          <h2 className="font-display text-xl font-bold text-[#253746]">
            Aucun signalement enregistré
          </h2>
          <p className="mt-2 text-base text-[#6E6E73] max-w-md mx-auto">
            Dès que vous ouvrez un e-mail ou copiez un message récapitulatif, une copie apparaît ici pour référence.
          </p>
          <button
            type="button"
            onClick={onStartNew}
            className="mt-6 inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] rounded-full bg-[#253746] text-white text-sm font-semibold hover:bg-[#1C2B37] transition-colors whitespace-nowrap shrink-0"
          >
            Créer un signalement
          </button>
        </div>
      ) : (
        <>
          <div className="mt-6 inline-flex flex-wrap items-center gap-1 p-1 rounded-full bg-[#253746]/[0.06]">
            {(['Tous', 'Bloquant', 'Gênant', 'Mineur'] as ImpactFilter[]).map(
              (item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setFilter(item)}
                  className={`px-4 py-1.5 min-h-[36px] rounded-full text-sm font-semibold transition-all whitespace-nowrap shrink-0 ${
                    filter === item
                      ? 'bg-white text-[#253746] shadow-sm'
                      : 'text-[#6E6E73] hover:text-[#253746]'
                  }`}
                >
                  {item}
                </button>
              )
            )}
          </div>

          {filtered.length === 0 ? (
            <div className="mt-6 glass-panel rounded-3xl border border-black/[0.07] p-8 text-center text-[#6E6E73]">
              Aucun signalement avec l&apos;urgence « {filter} ».
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {filtered.map((rec) => {
                const dateObj = new Date(rec.createdAt);
                const formattedDate = `${dateObj.toLocaleDateString('fr-FR')} · ${dateObj.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;
                const mailHref = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(rec.subject)}&body=${encodeURIComponent(rec.body)}`;

                return (
                  <article
                    key={rec.id}
                    className="glass-panel rounded-3xl border border-black/[0.07] p-6 shadow-[0_4px_20px_rgba(37,55,70,0.04)]"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#6E6E73]">
                          <span className="font-mono-code">{formattedDate}</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {rec.channel === 'mail'
                              ? 'Ouvert dans Mail'
                              : rec.channel === 'share'
                                ? 'Partagé avec photo'
                                : 'Copié dans le presse-papiers'}
                          </span>
                          {rec.photoName && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>Photo : {rec.photoName}</span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span>{rec.location}</span>
                        </div>
                        <h2 className="mt-1.5 font-display text-lg sm:text-xl font-bold text-[#253746] break-words">
                          {rec.equipment} — {rec.problem}
                        </h2>
                        {rec.stateSnapshot?.comm?.trim() && (
                          <p className="mt-2 text-sm text-[#6E6E73] line-clamp-2">
                            Note : {rec.stateSnapshot.comm.trim()}
                          </p>
                        )}
                      </div>

                      <div className="shrink-0">
                        {rec.impact === 'Bloquant' && (
                          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#BE582C]">
                            <OctagonAlert className="w-4 h-4" aria-hidden="true" />
                            Bloquant
                          </span>
                        )}
                        {rec.impact === 'Gênant' && (
                          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#BA7200]">
                            <TriangleAlert className="w-4 h-4" aria-hidden="true" />
                            Gênant
                          </span>
                        )}
                        {rec.impact === 'Mineur' && (
                          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2E6F4E]">
                            <CircleCheck className="w-4 h-4" aria-hidden="true" />
                            Mineur
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-black/[0.06] flex flex-wrap gap-2.5">
                      <a
                        href={mailHref}
                        className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-full bg-[#EDC16B] text-[#253746] text-sm font-bold hover:bg-[#f2cc80] transition-colors whitespace-nowrap shrink-0"
                      >
                        <Mail className="w-4 h-4" aria-hidden="true" />
                        <span>Renvoyer par e-mail</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => handleCopy(rec)}
                        className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-full border border-[#253746]/20 bg-white/85 text-[#253746] text-sm font-semibold hover:bg-white transition-colors whitespace-nowrap shrink-0"
                      >
                        <Copy className="w-4 h-4 text-[#BA7200]" aria-hidden="true" />
                        <span>
                          {copiedId === rec.id ? 'Copié' : 'Copier le texte'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onReuseReport(rec.stateSnapshot)}
                        className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-full text-[#6E6E73] text-sm font-medium hover:text-[#253746] hover:bg-black/[0.04] transition-colors whitespace-nowrap shrink-0"
                      >
                        <RotateCcw className="w-4 h-4" aria-hidden="true" />
                        <span>Modifier et relancer</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
