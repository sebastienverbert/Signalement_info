import { CircleCheck, Mail, OctagonAlert, TriangleAlert } from 'lucide-react';
import { SUPPORT_EMAIL } from '../data/catalog';
import { ImpactLevel, ReportState, WizardStepId } from '../types';
import { formatEquipment, formatLocation, getCategoryById } from '../utils/report';

interface SummarySidebarProps {
  state: ReportState;
  steps: WizardStepId[];
  currentStepIndex: number;
  onJumpToStep: (index: number) => void;
}

const STEP_LABELS: Record<WizardStepId, string> = {
  cat: 'Catégorie',
  sub: 'Précision',
  detail: 'Identifiant',
  prob: 'Problème',
  lieu: 'Lieu',
  depuis: 'Constaté',
  impact: 'Urgence',
  essais: 'Vérifications',
  who: 'Contact',
  recap: 'Envoi',
};

function ImpactIndicator({ impact }: { impact: ImpactLevel }) {
  if (impact === 'Bloquant') {
    return (
      <span className="inline-flex items-center gap-1.5 font-semibold text-[#BE582C]">
        <OctagonAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Bloquant</span>
      </span>
    );
  }
  if (impact === 'Gênant') {
    return (
      <span className="inline-flex items-center gap-1.5 font-semibold text-[#BA7200]">
        <TriangleAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Gênant</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 font-semibold text-[#2E6F4E]">
      <CircleCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>Mineur</span>
    </span>
  );
}

export function SummarySidebar({
  state,
  steps,
  currentStepIndex,
  onJumpToStep,
}: SummarySidebarProps) {
  const cat = getCategoryById(state.cat);
  const equipment = formatEquipment(state);
  const location = formatLocation(state);

  const summaryRows: Array<{
    stepId: WizardStepId;
    label: string;
    value: string | null;
    isImpact?: boolean;
  }> = [
    {
      stepId: 'cat',
      label: 'Équipement',
      value: equipment || null,
    },
    ...(cat && cat.detail && cat.id !== 'portable'
      ? [
          {
            stepId: 'detail' as WizardStepId,
            label: cat.detail.shortLabel,
            value: state.detail.trim() || null,
          },
        ]
      : []),
    {
      stepId: 'prob',
      label: 'Problème',
      value: state.prob,
    },
    {
      stepId: 'lieu',
      label: 'Lieu',
      value: location || null,
    },
    ...(!(cat && cat.light)
      ? [
          {
            stepId: 'depuis' as WizardStepId,
            label: 'Constaté',
            value: state.depuis,
          },
        ]
      : []),
    {
      stepId: 'impact',
      label: 'Urgence',
      value: state.impact,
      isImpact: true,
    },
    ...(!(cat && cat.light)
      ? [
          {
            stepId: 'essais' as WizardStepId,
            label: 'Déjà essayé',
            value: state.essais.length > 0 ? state.essais.join(', ') : null,
          },
        ]
      : []),
    {
      stepId: 'who',
      label: 'Enseignant',
      value: state.nom.trim()
        ? `${state.nom.trim()}${state.email.trim() ? ` · ${state.email.trim()}` : ''}`
        : null,
    },
    ...(state.comm.trim()
      ? [
          {
            stepId: 'recap' as WizardStepId,
            label: 'Remarque',
            value: state.comm.trim(),
          },
        ]
      : []),
    ...(state.photoName
      ? [
          {
            stepId: 'recap' as WizardStepId,
            label: 'Photo',
            value: state.photoName,
          },
        ]
      : []),
  ];

  return (
    <aside className="glass-panel rounded-3xl border border-black/[0.07] p-6 shadow-[0_8px_30px_rgba(37,55,70,0.05)]">
      <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-black/[0.06]">
        <h2 className="font-display text-base font-bold tracking-tight text-[#253746]">
          Aperçu du signalement
        </h2>
        <span className="text-xs font-mono-code text-[#6E6E73]">
          {currentStepIndex + 1}/{steps.length}
        </span>
      </div>

      <dl className="divide-y divide-black/[0.05] text-sm">
        {summaryRows.map((row) => {
          const targetIdx = steps.indexOf(row.stepId);
          const canJump = targetIdx >= 0 && targetIdx < currentStepIndex;
          return (
            <div key={row.stepId} className="py-3 flex items-start justify-between gap-3">
              <dt className="text-[#6E6E73] shrink-0">{row.label}</dt>
              <dd className="text-right min-w-0">
                {row.value ? (
                  canJump ? (
                    <button
                      type="button"
                      onClick={() => onJumpToStep(targetIdx)}
                      title={`Modifier : ${STEP_LABELS[row.stepId]}`}
                      className="text-right font-semibold text-[#253746] hover:text-[#BA7200] underline decoration-[#BA7200]/30 underline-offset-4 transition-colors break-words focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BA7200] rounded"
                    >
                      {row.isImpact && state.impact ? (
                        <ImpactIndicator impact={state.impact} />
                      ) : (
                        row.value
                      )}
                    </button>
                  ) : row.isImpact && state.impact ? (
                    <ImpactIndicator impact={state.impact} />
                  ) : (
                    <span className="font-semibold text-[#253746] break-words">
                      {row.value}
                    </span>
                  )
                ) : (
                  <span className="text-[#AEAEB2]">—</span>
                )}
              </dd>
            </div>
          );
        })}
      </dl>

      <div className="mt-4 pt-4 border-t border-black/[0.06] flex items-center gap-2 text-xs text-[#6E6E73]">
        <Mail className="w-3.5 h-3.5 text-[#BA7200] shrink-0" aria-hidden="true" />
        <span className="truncate">
          Support :{' '}
          <span className="font-semibold text-[#253746] select-all">
            {SUPPORT_EMAIL}
          </span>
        </span>
      </div>
    </aside>
  );
}
