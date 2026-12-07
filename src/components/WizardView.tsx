import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  Copy,
  Download,
  Image as ImageIcon,
  Mail,
  MessageSquarePlus,
  RotateCcw,
  Share2,
  Trash2,
} from 'lucide-react';
import {
  BEFORE_PRESETS,
  CATEGORIES,
  CONSTATE_OPTIONS,
  ESSAIS_OPTIONS,
  IMPACTS,
  LIEUX,
  SUPPORT_EMAIL,
  TODAY_MOMENTS,
} from '../data/catalog';
import {
  ImpactLevel,
  RecentPlace,
  ReportPhoto,
  ReportState,
  SavedReportRecord,
  WizardStepId,
} from '../types';
import {
  buildMailData,
  canShareFile,
  compressImageFile,
  copyImageToClipboard,
  copyTextToClipboard,
  formatEquipment,
  formatLocation,
  getCategoryById,
  saveTeacherIdentity,
} from '../utils/report';
import { CategoryIcon } from './CategoryIcon';
import { SummarySidebar } from './SummarySidebar';

interface WizardViewProps {
  state: ReportState;
  photo: ReportPhoto | null;
  recentPlaces: RecentPlace[];
  steps: WizardStepId[];
  stepIndex: number;
  onUpdateState: (updater: (prev: ReportState) => ReportState) => void;
  onPhotoChange: (photo: ReportPhoto | null) => void;
  onGoToStep: (index: number) => void;
  onReset: () => void;
  onRecordSaved: (record: SavedReportRecord) => void;
}

export function WizardView({
  state,
  photo,
  recentPlaces,
  steps,
  stepIndex,
  onUpdateState,
  onPhotoChange,
  onGoToStep,
  onReset,
  onRecordSaved,
}: WizardViewProps) {
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [photoBusy, setPhotoBusy] = useState<boolean>(false);
  const [photoCopied, setPhotoCopied] = useState<boolean>(false);
  const [todayTime, setTodayTime] = useState<string>('');
  const [beforeDate, setBeforeDate] = useState<string>('');
  const [beforeNote, setBeforeNote] = useState<string>('');
  const inputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const currentStepId = steps[stepIndex] ?? 'cat';
  const currentCat = getCategoryById(state.cat);

  useEffect(() => {
    setFeedbackMsg(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [stepIndex, currentStepId]);

  useEffect(() => {
    if (!state.constateKind) {
      setTodayTime('');
      setBeforeDate('');
      setBeforeNote('');
    }
  }, [state.constateKind]);

  useEffect(() => {
    if (currentStepId === 'detail') {
      const timer = window.setTimeout(() => {
        if (inputRef.current) inputRef.current.focus();
        if (textareaRef.current) textareaRef.current.focus();
      }, 60);
      return () => window.clearTimeout(timer);
    }
  }, [currentStepId]);

  const goNext = () => {
    if (stepIndex < steps.length - 1) {
      onGoToStep(stepIndex + 1);
    }
  };

  const goBack = () => {
    if (stepIndex > 0) {
      onGoToStep(stepIndex - 1);
    }
  };

  const selectCategory = (catId: string) => {
    const chosen = getCategoryById(catId);
    onUpdateState((prev) => {
      if (prev.cat === catId) return prev;
      return {
        ...prev,
        cat: catId,
        sub: null,
        detail: '',
        prob: chosen?.fixedProb ?? null,
      };
    });
    onGoToStep(1);
  };

  const selectSubOption = (label: string) => {
    onUpdateState((prev) => ({ ...prev, sub: label }));
    goNext();
  };

  const selectProblem = (label: string) => {
    onUpdateState((prev) => ({ ...prev, prob: label }));
    goNext();
  };

  const selectLocation = (label: string) => {
    onUpdateState((prev) => ({ ...prev, lieu: label }));
  };

  const formatCurrentDateTime = (date: Date) => {
    const d = date.toLocaleDateString('fr-FR');
    const t = date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    return { d, t };
  };

  const selectConstateMode = (mode: 'now' | 'today' | 'before') => {
    const now = new Date();
    const { d, t } = formatCurrentDateTime(now);

    if (mode === 'now') {
      onUpdateState((prev) => ({
        ...prev,
        constateKind: 'now',
        depuis: `Maintenant (le ${d} à ${t})`,
      }));
      goNext();
      return;
    }

    if (mode === 'today') {
      const suffix = todayTime.trim() ? ` — vers ${todayTime.trim()}` : '';
      onUpdateState((prev) => ({
        ...prev,
        constateKind: 'today',
        depuis: `Aujourd'hui (${d})${suffix}`,
      }));
      return;
    }

    onUpdateState((prev) => ({
      ...prev,
      constateKind: 'before',
      depuis: beforeNote.trim() || (beforeDate ? `Le ${new Date(beforeDate + 'T12:00:00').toLocaleDateString('fr-FR')}` : null),
    }));
  };

  const chooseTodayMoment = (moment: string) => {
    const { d } = formatCurrentDateTime(new Date());
    setTodayTime('');
    onUpdateState((prev) => ({
      ...prev,
      constateKind: 'today',
      depuis: `Aujourd'hui (${d}) — ${moment}`,
    }));
    goNext();
  };

  const chooseBeforePreset = (preset: string) => {
    setBeforeDate('');
    setBeforeNote(preset);
    onUpdateState((prev) => ({
      ...prev,
      constateKind: 'before',
      depuis: preset,
    }));
    goNext();
  };

  const applyBeforeDate = (isoDate: string) => {
    setBeforeDate(isoDate);
    if (!isoDate) return;
    const formatted = new Date(`${isoDate}T12:00:00`).toLocaleDateString('fr-FR');
    setBeforeNote(`Le ${formatted}`);
    onUpdateState((prev) => ({
      ...prev,
      constateKind: 'before',
      depuis: `Le ${formatted}`,
    }));
  };

  const selectImpact = (impact: ImpactLevel) => {
    onUpdateState((prev) => ({ ...prev, impact }));
    goNext();
  };

  const toggleEssai = (label: string) => {
    onUpdateState((prev) => {
      const has = prev.essais.includes(label);
      if (label === 'Rien essayé') {
        return { ...prev, essais: has ? [] : [label] };
      }
      const withoutNone = prev.essais.filter((item) => item !== 'Rien essayé');
      const nextEssais = has
        ? withoutNone.filter((item) => item !== label)
        : [...withoutNone, label];
      return { ...prev, essais: nextEssais };
    });
  };

  const saveHistoryRecord = (channel: 'mail' | 'copy' | 'share') => {
    const mail = buildMailData(state);
    const record: SavedReportRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
      subject: mail.subject,
      body: mail.body,
      impact: state.impact ?? 'Gênant',
      equipment: formatEquipment(state),
      problem: state.prob ?? '',
      location: formatLocation(state),
      channel,
      photoName: photo?.name,
      stateSnapshot: { ...state, essais: [...state.essais] },
    };
    onRecordSaved(record);
    return mail;
  };

  const handlePhotoSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const rawFile = files[0];
    if (!rawFile.type.startsWith('image/')) {
      setFeedbackMsg('Veuillez sélectionner un fichier image (JPG, PNG, HEIC…).');
      return;
    }
    setPhotoBusy(true);
    try {
      const processed = await compressImageFile(rawFile);
      onPhotoChange(processed);
      onUpdateState((prev) => ({ ...prev, photoName: processed.name }));
      setPhotoCopied(false);
    } finally {
      setPhotoBusy(false);
      if (cameraInputRef.current) cameraInputRef.current.value = '';
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemovePhoto = () => {
    onPhotoChange(null);
    onUpdateState((prev) => ({ ...prev, photoName: null }));
    setPhotoCopied(false);
  };

  const handleCopyPhoto = async () => {
    if (!photo) return;
    const ok = await copyImageToClipboard(photo.file);
    if (ok) {
      setPhotoCopied(true);
      setFeedbackMsg(
        'Image copiée dans le presse-papiers. Vous pouvez la coller directement (Ctrl+V / Coller) dans votre e-mail.'
      );
      window.setTimeout(() => setPhotoCopied(false), 3000);
    } else {
      setFeedbackMsg(
        "Copie d'image directe non supportée par ce navigateur : utilisez « Télécharger » ou « Partager avec la photo »."
      );
    }
  };

  const handleShareWithPhoto = async () => {
    if (!photo) return;
    const mail = saveHistoryRecord('share');
    try {
      await navigator.share({
        title: mail.subject,
        text: `${mail.subject}\n\nÀ : ${SUPPORT_EMAIL}\n\n${mail.body}`,
        files: [photo.file],
      });
      setFeedbackMsg(
        `Partage ouvert avec la photo jointe. Sélectionnez votre messagerie pour envoyer à ${SUPPORT_EMAIL}.`
      );
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      setFeedbackMsg(
        `Le partage direct a été annulé ou indisponible. Utilisez « Envoyer à l'informatique » puis joignez l'image.`
      );
    }
  };

  const handleSendMail = () => {
    const mail = saveHistoryRecord('mail');
    setFeedbackMsg(
      photo
        ? `Votre messagerie s'ouvre vers ${SUPPORT_EMAIL}. Pensez à coller ou joindre la photo « ${photo.name} » avant d'appuyer sur Envoyer.`
        : `Votre messagerie s'ouvre vers ${SUPPORT_EMAIL}. Vérifiez le message puis appuyez sur Envoyer, ou utilisez « Copier le message ».`
    );
    try {
      window.location.href = mail.mailtoHref;
    } catch {
      // Handled by confirmation notice
    }
  };

  const handleCopyMessage = async () => {
    const mail = saveHistoryRecord('copy');
    const fullText = `À : ${SUPPORT_EMAIL}\nObjet : ${mail.subject}\n\n${mail.body}`;
    const ok = await copyTextToClipboard(fullText);
    if (ok) {
      setFeedbackMsg(
        photo
          ? `Message copié. Collez-le dans votre e-mail vers ${SUPPORT_EMAIL}, puis ajoutez la photo.`
          : `Message copié. Collez-le simplement dans un e-mail adressé à ${SUPPORT_EMAIL}.`
      );
    } else {
      setFeedbackMsg(
        `Copie automatique indisponible ici. Notez les informations ci-dessus et écrivez à ${SUPPORT_EMAIL}.`
      );
    }
  };

  const progressPct = Math.round(((stepIndex + 1) / steps.length) * 100);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7 sm:py-10">
      {/* Progress & navigation row */}
      <div className="mb-7 sm:mb-9">
        <div className="flex items-center justify-between gap-4 mb-3">
          <div className="flex items-center gap-3">
            {stepIndex > 0 ? (
              <button
                type="button"
                onClick={goBack}
                className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[42px] rounded-full glass-panel border border-[#253746]/15 text-[#253746] text-sm font-semibold hover:bg-white active:scale-[0.98] transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BA7200]"
              >
                <ArrowLeft className="w-4 h-4 text-[#BA7200]" aria-hidden="true" />
                <span>Retour</span>
              </button>
            ) : (
              <span className="text-sm font-medium text-[#6E6E73]">
                Signalement rapide en classe
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-mono-code font-medium text-[#6E6E73]">
              Étape {stepIndex + 1} / {steps.length}
            </span>
            {stepIndex > 0 && (
              <button
                type="button"
                onClick={onReset}
                className="sm:hidden inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-full text-xs font-semibold text-[#253746] hover:bg-black/[0.04] whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#BA7200]" aria-hidden="true" />
                <span>Nouveau</span>
              </button>
            )}
          </div>
        </div>

        <div
          className="grid gap-1.5"
          style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Progression du signalement"
        >
          {steps.map((s, idx) => (
            <button
              key={s}
              type="button"
              disabled={idx >= stepIndex}
              onClick={() => idx < stepIndex && onGoToStep(idx)}
              aria-label={`Étape ${idx + 1}`}
              className={`h-1.5 rounded-full transition-colors ${
                idx < stepIndex
                  ? 'bg-[#253746]'
                  : idx === stepIndex
                    ? 'bg-[#EDC16B]'
                    : 'bg-[#253746]/10'
              } ${idx < stepIndex ? 'cursor-pointer hover:bg-[#BA7200]' : 'cursor-default'}`}
            />
          ))}
        </div>

        {/* Discreet clickable summary strip for mobile/tablet viewports */}
        {stepIndex > 0 && currentStepId !== 'recap' && (
          <div className="lg:hidden mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6E6E73]">
            {formatEquipment(state) && (
              <button
                type="button"
                onClick={() => onGoToStep(0)}
                className="font-semibold text-[#253746] hover:text-[#BA7200] underline decoration-black/15 underline-offset-2"
              >
                {formatEquipment(state)}
              </button>
            )}
            {state.prob && steps.indexOf('prob') > -1 && steps.indexOf('prob') < stepIndex && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => onGoToStep(steps.indexOf('prob'))}
                  className="font-medium text-[#253746] hover:text-[#BA7200] underline decoration-black/15 underline-offset-2"
                >
                  {state.prob}
                </button>
              </>
            )}
            {formatLocation(state) && steps.indexOf('lieu') > -1 && steps.indexOf('lieu') < stepIndex && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => onGoToStep(steps.indexOf('lieu'))}
                  className="font-medium text-[#253746] hover:text-[#BA7200] underline decoration-black/15 underline-offset-2"
                >
                  {formatLocation(state)}
                </button>
              </>
            )}
            {state.impact && steps.indexOf('impact') > -1 && steps.indexOf('impact') < stepIndex && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => onGoToStep(steps.indexOf('impact'))}
                  className="font-medium text-[#253746] hover:text-[#BA7200] underline decoration-black/15 underline-offset-2"
                >
                  {state.impact}
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Main 2-column workspace on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        <section className="lg:col-span-8 min-w-0">
          {currentStepId === 'cat' && (
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#253746] tracking-tight text-balance">
                Qu&apos;est-ce qui ne va pas ?
              </h1>
              <p className="mt-2 text-base sm:text-lg text-[#6E6E73]">
                Touchez directement l&apos;icône correspondante.
              </p>

              <div className="mt-7 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {CATEGORIES.map((cat) => {
                  const selected = state.cat === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => selectCategory(cat.id)}
                      className={`group relative rounded-3xl p-5 min-h-[172px] flex flex-col items-center justify-center text-center transition-all duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BA7200] ${
                        selected
                          ? 'bg-[#EDC16B]/20 border border-[#BA7200] ring-2 ring-[#BA7200] shadow-sm'
                          : 'glass-panel border border-black/[0.07] shadow-[0_4px_20px_rgba(37,55,70,0.04)] hover:bg-white hover:border-[#253746]/25 hover:shadow-[0_10px_28px_rgba(37,55,70,0.08)]'
                      }`}
                    >
                      {selected && (
                        <span className="absolute top-3.5 right-3.5 w-6 h-6 rounded-full bg-[#253746] text-[#EDC16B] flex items-center justify-center">
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                      )}
                      <div
                        className={`w-18 h-18 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center transition-colors ${
                          selected
                            ? 'bg-[#253746] text-[#EDC16B]'
                            : 'bg-[#253746]/[0.06] text-[#253746] group-hover:bg-[#EDC16B]/55 group-hover:text-[#253746]'
                        }`}
                      >
                        <CategoryIcon name={cat.icon} className="w-10 h-10" />
                      </div>
                      <div className="mt-4 font-display text-base sm:text-lg font-bold text-[#253746] leading-tight">
                        {cat.label}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {currentStepId === 'sub' && currentCat?.sub && (
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#253746] tracking-tight text-balance">
                {currentCat.sub.title}
              </h1>
              <p className="mt-2 text-base sm:text-lg text-[#6E6E73]">
                {currentCat.sub.subtitle}
              </p>

              <div className="mt-7 grid grid-cols-2 gap-4">
                {currentCat.sub.options.map((opt) => {
                  const selected = state.sub === opt.label;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => selectSubOption(opt.label)}
                      className={`group relative rounded-3xl p-6 min-h-[164px] flex flex-col items-center justify-center text-center transition-all duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BA7200] ${
                        selected
                          ? 'bg-[#EDC16B]/20 border border-[#BA7200] ring-2 ring-[#BA7200] shadow-sm'
                          : 'glass-panel border border-black/[0.07] shadow-[0_4px_20px_rgba(37,55,70,0.04)] hover:bg-white hover:border-[#253746]/25 hover:shadow-[0_10px_28px_rgba(37,55,70,0.08)]'
                      }`}
                    >
                      {selected && (
                        <span className="absolute top-3.5 right-3.5 w-6 h-6 rounded-full bg-[#253746] text-[#EDC16B] flex items-center justify-center">
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                      )}
                      <div
                        className={`w-18 h-18 rounded-2xl flex items-center justify-center transition-colors ${
                          selected
                            ? 'bg-[#253746] text-[#EDC16B]'
                            : 'bg-[#253746]/[0.06] text-[#253746] group-hover:bg-[#EDC16B]/55 group-hover:text-[#253746]'
                        }`}
                      >
                        <CategoryIcon name={opt.icon} className="w-10 h-10" />
                      </div>
                      <span className="mt-4 font-display text-xl font-bold text-[#253746]">
                        {opt.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {currentStepId === 'detail' && currentCat?.detail && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!currentCat.detail?.required || state.detail.trim()) {
                  goNext();
                }
              }}
            >
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#253746] tracking-tight text-balance">
                {currentCat.detail.title}
              </h1>
              <p className="mt-2 text-base sm:text-lg text-[#6E6E73]">
                {currentCat.detail.subtitle}
              </p>

              <div className="mt-7 glass-panel rounded-3xl border border-black/[0.07] p-6 sm:p-8 shadow-[0_8px_30px_rgba(37,55,70,0.05)]">
                <label
                  htmlFor="detail-field"
                  className="block text-sm font-medium text-[#6E6E73] mb-2.5"
                >
                  {currentCat.detail.label}
                </label>

                {currentCat.detail.textarea ? (
                  <textarea
                    id="detail-field"
                    ref={textareaRef}
                    rows={4}
                    value={state.detail}
                    onChange={(e) =>
                      onUpdateState((prev) => ({ ...prev, detail: e.target.value }))
                    }
                    placeholder={currentCat.detail.placeholder}
                    className="w-full rounded-2xl border border-[#D2D2D7] bg-white/95 px-4 py-3.5 text-lg text-[#1D1D1F] placeholder:text-[#AEAEB2] focus:border-[#BA7200] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#EDC16B]/50 transition-all"
                  />
                ) : (
                  <input
                    id="detail-field"
                    ref={inputRef}
                    type="text"
                    inputMode={currentCat.detail.inputMode ?? 'text'}
                    autoComplete="off"
                    value={state.detail}
                    onChange={(e) =>
                      onUpdateState((prev) => ({ ...prev, detail: e.target.value }))
                    }
                    placeholder={currentCat.detail.placeholder}
                    className={`w-full rounded-2xl border border-[#D2D2D7] bg-white/95 px-4 py-4 text-[#253746] placeholder:text-[#AEAEB2] focus:border-[#BA7200] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#EDC16B]/50 transition-all ${
                      currentCat.detail.big
                        ? 'text-center font-mono-code text-4xl sm:text-5xl font-bold tracking-wider'
                        : 'text-lg sm:text-xl'
                    }`}
                  />
                )}

                <div className="mt-6 flex items-center justify-end">
                  <button
                    type="submit"
                    disabled={!!currentCat.detail.required && !state.detail.trim()}
                    className="inline-flex items-center justify-center gap-2 px-7 py-3 min-h-[48px] rounded-full bg-[#253746] text-white text-sm sm:text-base font-semibold hover:bg-[#1C2B37] active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BA7200]"
                  >
                    <span>Continuer</span>
                    <ArrowRight className="w-4 h-4 text-[#EDC16B]" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </form>
          )}

          {currentStepId === 'prob' && currentCat?.probs && (
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#253746] tracking-tight text-balance">
                Quel est le problème ?
              </h1>
              <p className="mt-2 text-base sm:text-lg text-[#6E6E73]">
                {formatEquipment(state)}
              </p>

              <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {currentCat.probs.map((prob) => {
                  const selected = state.prob === prob.label;
                  return (
                    <button
                      key={prob.id}
                      type="button"
                      onClick={() => selectProblem(prob.label)}
                      className={`group rounded-3xl p-5 min-h-[116px] flex items-center gap-5 text-left transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BA7200] ${
                        selected
                          ? 'bg-[#EDC16B]/20 border border-[#BA7200] ring-2 ring-[#BA7200] shadow-sm'
                          : 'glass-panel border border-black/[0.07] shadow-[0_4px_20px_rgba(37,55,70,0.04)] hover:bg-white hover:border-[#253746]/25 hover:shadow-[0_10px_28px_rgba(37,55,70,0.08)]'
                      }`}
                    >
                      <div
                        className={`w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 transition-colors ${
                          selected
                            ? 'bg-[#253746] text-[#EDC16B]'
                            : 'bg-[#253746]/[0.06] text-[#253746] group-hover:bg-[#EDC16B]/55 group-hover:text-[#253746]'
                        }`}
                      >
                        <CategoryIcon name={prob.icon} className="w-9 h-9" />
                      </div>
                      <span className="font-display text-base sm:text-lg font-bold text-[#253746] leading-snug flex-1">
                        {prob.label}
                      </span>
                      {selected && (
                        <span className="w-6 h-6 rounded-full bg-[#253746] text-[#EDC16B] flex items-center justify-center shrink-0">
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {currentStepId === 'lieu' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (state.lieu) goNext();
              }}
            >
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#253746] tracking-tight text-balance">
                Où vous situez-vous ?
              </h1>
              <p className="mt-2 text-base sm:text-lg text-[#6E6E73]">
                Touchez le lieu, puis précisez la salle si besoin.
              </p>

              {recentPlaces.length > 0 && (
                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-[#6E6E73] mr-1">
                    Derniers lieux :
                  </span>
                  {recentPlaces.map((place, idx) => (
                    <button
                      key={`${place.lieu}-${place.salle}-${idx}`}
                      type="button"
                      onClick={() => {
                        onUpdateState((prev) => ({
                          ...prev,
                          lieu: place.lieu,
                          salle: place.salle,
                        }));
                        goNext();
                      }}
                      className="px-3.5 py-2 min-h-[38px] rounded-full border border-[#253746]/15 bg-white/85 text-xs sm:text-sm font-semibold text-[#253746] hover:bg-[#EDC16B]/30 hover:border-[#BA7200] transition-colors whitespace-nowrap shrink-0"
                    >
                      {place.salle ? `${place.lieu} · ${place.salle}` : place.lieu}
                    </button>
                  ))}
                </div>
              )}

              <div className="mt-7 grid grid-cols-2 sm:grid-cols-3 gap-4">
                {LIEUX.map((lieu) => {
                  const selected = state.lieu === lieu.label;
                  return (
                    <button
                      key={lieu.id}
                      type="button"
                      onClick={() => selectLocation(lieu.label)}
                      className={`group relative rounded-3xl p-5 min-h-[144px] flex flex-col items-center justify-center text-center transition-all duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BA7200] ${
                        selected
                          ? 'bg-[#EDC16B]/20 border border-[#BA7200] ring-2 ring-[#BA7200] shadow-sm'
                          : 'glass-panel border border-black/[0.07] shadow-[0_4px_20px_rgba(37,55,70,0.04)] hover:bg-white hover:border-[#253746]/25 hover:shadow-[0_10px_28px_rgba(37,55,70,0.08)]'
                      }`}
                    >
                      {selected && (
                        <span className="absolute top-3 right-3 w-6 h-6 rounded-full bg-[#253746] text-[#EDC16B] flex items-center justify-center">
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                      )}
                      <div
                        className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-colors ${
                          selected
                            ? 'bg-[#253746] text-[#EDC16B]'
                            : 'bg-[#253746]/[0.06] text-[#253746] group-hover:bg-[#EDC16B]/55 group-hover:text-[#253746]'
                        }`}
                      >
                        <CategoryIcon name={lieu.icon} className="w-9 h-9" />
                      </div>
                      <span className="mt-3.5 font-display text-base font-bold text-[#253746] leading-tight">
                        {lieu.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 glass-panel rounded-3xl border border-black/[0.07] p-5 sm:p-6 shadow-[0_8px_30px_rgba(37,55,70,0.04)]">
                <label
                  htmlFor="salle-input"
                  className="block text-sm font-medium text-[#6E6E73] mb-2"
                >
                  Salle ou précision (facultatif)
                </label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    id="salle-input"
                    type="text"
                    value={state.salle}
                    onChange={(e) =>
                      onUpdateState((prev) => ({ ...prev, salle: e.target.value }))
                    }
                    placeholder="Ex. B12, Cuisine pédagogique 2..."
                    className="flex-1 rounded-2xl border border-[#D2D2D7] bg-white/95 px-4 py-3 text-base sm:text-lg text-[#1D1D1F] placeholder:text-[#AEAEB2] focus:border-[#BA7200] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#EDC16B]/50 transition-all"
                  />
                  <button
                    type="submit"
                    disabled={!state.lieu}
                    className="inline-flex items-center justify-center gap-2 px-7 py-3 min-h-[48px] rounded-full bg-[#253746] text-white text-sm sm:text-base font-semibold hover:bg-[#1C2B37] active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BA7200]"
                  >
                    <span>Continuer</span>
                    <ArrowRight className="w-4 h-4 text-[#EDC16B]" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </form>
          )}

          {currentStepId === 'depuis' && (
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#253746] tracking-tight text-balance">
                Quand avez-vous constaté le souci ?
              </h1>
              <p className="mt-2 text-base sm:text-lg text-[#6E6E73]">
                Si c&apos;est maintenant, la date et l&apos;heure sont enregistrées automatiquement.
              </p>

              <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
                {CONSTATE_OPTIONS.map((opt) => {
                  const selected = state.constateKind === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => selectConstateMode(opt.id)}
                      className={`group relative rounded-3xl p-6 min-h-[176px] flex flex-col items-center justify-center text-center transition-all duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BA7200] ${
                        selected
                          ? 'bg-[#EDC16B]/20 border border-[#BA7200] ring-2 ring-[#BA7200] shadow-sm'
                          : 'glass-panel border border-black/[0.07] shadow-[0_4px_20px_rgba(37,55,70,0.04)] hover:bg-white hover:border-[#253746]/25 hover:shadow-[0_10px_28px_rgba(37,55,70,0.08)]'
                      }`}
                    >
                      {selected && (
                        <span className="absolute top-3.5 right-3.5 w-6 h-6 rounded-full bg-[#253746] text-[#EDC16B] flex items-center justify-center">
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                      )}
                      <div
                        className={`w-18 h-18 rounded-2xl flex items-center justify-center transition-colors ${
                          selected
                            ? 'bg-[#253746] text-[#EDC16B]'
                            : 'bg-[#253746]/[0.06] text-[#253746] group-hover:bg-[#EDC16B]/55 group-hover:text-[#253746]'
                        }`}
                      >
                        <CategoryIcon name={opt.icon} className="w-10 h-10" />
                      </div>
                      <span className="mt-4 font-display text-lg font-bold text-[#253746]">
                        {opt.label}
                      </span>
                      <span className="mt-1 text-xs text-[#6E6E73] leading-snug">
                        {opt.subtitle}
                      </span>
                    </button>
                  );
                })}
              </div>

              {state.constateKind === 'today' && (
                <div className="mt-6 glass-panel rounded-3xl border border-[#BA7200]/30 p-6 shadow-[0_8px_30px_rgba(37,55,70,0.05)]">
                  <h2 className="font-display text-lg font-bold text-[#253746]">
                    À quel moment aujourd&apos;hui ?
                  </h2>
                  <p className="mt-1 text-sm text-[#6E6E73]">
                    Touchez un moment pour continuer, ou précisez l&apos;heure (facultatif).
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2.5">
                    {TODAY_MOMENTS.map((moment) => (
                      <button
                        key={moment}
                        type="button"
                        onClick={() => chooseTodayMoment(moment)}
                        className="px-4 py-2.5 min-h-[44px] rounded-full border border-[#253746]/20 bg-white text-sm font-semibold text-[#253746] hover:bg-[#EDC16B]/30 hover:border-[#BA7200] transition-colors whitespace-nowrap shrink-0"
                      >
                        {moment}
                      </button>
                    ))}
                  </div>

                  <div className="mt-4 pt-4 border-t border-black/[0.06] flex flex-col sm:flex-row sm:items-center gap-3">
                    <label
                      htmlFor="today-time-input"
                      className="text-sm font-medium text-[#6E6E73] shrink-0"
                    >
                      Heure exacte (facultatif) :
                    </label>
                    <input
                      id="today-time-input"
                      type="time"
                      value={todayTime}
                      onChange={(e) => {
                        const val = e.target.value;
                        setTodayTime(val);
                        const { d } = formatCurrentDateTime(new Date());
                        onUpdateState((prev) => ({
                          ...prev,
                          constateKind: 'today',
                          depuis: val ? `Aujourd'hui (${d}) — vers ${val}` : `Aujourd'hui (${d})`,
                        }));
                      }}
                      className="rounded-2xl border border-[#D2D2D7] bg-white px-4 py-2.5 text-base font-mono-code text-[#253746] focus:border-[#BA7200] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={goNext}
                      className="sm:ml-auto inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] rounded-full bg-[#253746] text-white text-sm font-semibold hover:bg-[#1C2B37] transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Continuer</span>
                      <ArrowRight className="w-4 h-4 text-[#EDC16B]" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              {state.constateKind === 'before' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (state.depuis) goNext();
                  }}
                  className="mt-6 glass-panel rounded-3xl border border-[#BA7200]/30 p-6 shadow-[0_8px_30px_rgba(37,55,70,0.05)]"
                >
                  <h2 className="font-display text-lg font-bold text-[#253746]">
                    Quand l&apos;avez-vous constaté ?
                  </h2>
                  <p className="mt-1 text-sm text-[#6E6E73]">
                    Choisissez un repère rapide, sélectionnez une date ou écrivez une précision.
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2.5">
                    {BEFORE_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => chooseBeforePreset(preset)}
                        className="px-4 py-2.5 min-h-[44px] rounded-full border border-[#253746]/20 bg-white text-sm font-semibold text-[#253746] hover:bg-[#EDC16B]/30 hover:border-[#BA7200] transition-colors whitespace-nowrap shrink-0"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>

                  <div className="mt-4 pt-4 border-t border-black/[0.06] grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="before-date-input"
                        className="block text-sm font-medium text-[#6E6E73] mb-1.5"
                      >
                        Ou choisir la date
                      </label>
                      <input
                        id="before-date-input"
                        type="date"
                        max={new Date().toISOString().split('T')[0]}
                        value={beforeDate}
                        onChange={(e) => applyBeforeDate(e.target.value)}
                        className="w-full rounded-2xl border border-[#D2D2D7] bg-white px-4 py-2.5 text-base font-mono-code text-[#253746] focus:border-[#BA7200] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="before-note-input"
                        className="block text-sm font-medium text-[#6E6E73] mb-1.5"
                      >
                        Ou préciser librement
                      </label>
                      <input
                        id="before-note-input"
                        type="text"
                        value={beforeNote}
                        onChange={(e) => {
                          const val = e.target.value;
                          setBeforeNote(val);
                          onUpdateState((prev) => ({
                            ...prev,
                            constateKind: 'before',
                            depuis: val.trim() || null,
                          }));
                        }}
                        placeholder="Ex. Mardi en cours de cuisine..."
                        className="w-full rounded-2xl border border-[#D2D2D7] bg-white px-4 py-2.5 text-base text-[#1D1D1F] placeholder:text-[#AEAEB2] focus:border-[#BA7200] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="mt-5 flex justify-end">
                    <button
                      type="submit"
                      disabled={!state.depuis}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] rounded-full bg-[#253746] text-white text-sm font-semibold hover:bg-[#1C2B37] disabled:opacity-40 disabled:cursor-not-allowed transition-all whitespace-nowrap shrink-0"
                    >
                      <span>Continuer</span>
                      <ArrowRight className="w-4 h-4 text-[#EDC16B]" aria-hidden="true" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {currentStepId === 'impact' && (
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#253746] tracking-tight text-balance">
                Quel est l&apos;impact sur votre cours ?
              </h1>
              <p className="mt-2 text-base sm:text-lg text-[#6E6E73]">
                Cela aide l&apos;équipe informatique à prioriser l&apos;intervention.
              </p>

              <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
                {IMPACTS.map((imp) => {
                  const selected = state.impact === imp.key;
                  const cardTone =
                    imp.key === 'Bloquant'
                      ? selected
                        ? 'bg-[#BE582C]/[0.12] border-[#BE582C] ring-2 ring-[#BE582C]'
                        : 'glass-panel border-black/[0.07] hover:bg-white hover:border-[#BE582C]/60'
                      : imp.key === 'Gênant'
                        ? selected
                          ? 'bg-[#EDC16B]/25 border-[#BA7200] ring-2 ring-[#BA7200]'
                          : 'glass-panel border-black/[0.07] hover:bg-white hover:border-[#BA7200]/60'
                        : selected
                          ? 'bg-[#2E6F4E]/[0.12] border-[#2E6F4E] ring-2 ring-[#2E6F4E]'
                          : 'glass-panel border-black/[0.07] hover:bg-white hover:border-[#2E6F4E]/60';

                  const iconTone =
                    imp.key === 'Bloquant'
                      ? selected
                        ? 'bg-[#BE582C] text-white'
                        : 'bg-[#BE582C]/12 text-[#BE582C]'
                      : imp.key === 'Gênant'
                        ? selected
                          ? 'bg-[#BA7200] text-white'
                          : 'bg-[#EDC16B]/40 text-[#9A5D00]'
                        : selected
                          ? 'bg-[#2E6F4E] text-white'
                          : 'bg-[#2E6F4E]/12 text-[#2E6F4E]';

                  return (
                    <button
                      key={imp.key}
                      type="button"
                      onClick={() => selectImpact(imp.key)}
                      className={`relative rounded-3xl p-6 min-h-[190px] flex flex-col items-center justify-center text-center border transition-all duration-150 active:scale-[0.97] shadow-[0_4px_20px_rgba(37,55,70,0.04)] hover:shadow-[0_10px_28px_rgba(37,55,70,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BA7200] ${cardTone}`}
                    >
                      {selected && (
                        <span className="absolute top-3.5 right-3.5 w-6 h-6 rounded-full bg-[#253746] text-white flex items-center justify-center">
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                      )}
                      <div
                        className={`w-18 h-18 rounded-2xl flex items-center justify-center transition-colors ${iconTone}`}
                      >
                        <CategoryIcon name={imp.icon} className="w-10 h-10" />
                      </div>
                      <div className="mt-4 font-display text-xl font-bold text-[#253746]">
                        {imp.label}
                      </div>
                      <div className="mt-1 text-sm text-[#6E6E73]">{imp.subtitle}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {currentStepId === 'essais' && (
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#253746] tracking-tight text-balance">
                Qu&apos;avez-vous déjà essayé ?
              </h1>
              <p className="mt-2 text-base sm:text-lg text-[#6E6E73]">
                Touchez les icônes des vérifications déjà faites (plusieurs choix possibles).
              </p>

              <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {ESSAIS_OPTIONS.map((opt) => {
                  const selected = state.essais.includes(opt.label);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => toggleEssai(opt.label)}
                      className={`group rounded-3xl p-5 min-h-[108px] flex items-center gap-5 text-left transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BA7200] ${
                        selected
                          ? 'bg-[#EDC16B]/20 border border-[#BA7200] ring-2 ring-[#BA7200] shadow-sm'
                          : 'glass-panel border border-black/[0.07] shadow-[0_4px_20px_rgba(37,55,70,0.04)] hover:bg-white hover:border-[#253746]/25 hover:shadow-[0_10px_28px_rgba(37,55,70,0.08)]'
                      }`}
                    >
                      <div
                        className={`w-15 h-15 rounded-2xl flex items-center justify-center shrink-0 transition-colors ${
                          selected
                            ? 'bg-[#253746] text-[#EDC16B]'
                            : 'bg-[#253746]/[0.06] text-[#253746] group-hover:bg-[#EDC16B]/55 group-hover:text-[#253746]'
                        }`}
                      >
                        <CategoryIcon name={opt.icon} className="w-8 h-8" />
                      </div>
                      <span className="font-display text-base sm:text-lg font-bold text-[#253746] flex-1">
                        {opt.label}
                      </span>
                      <div
                        className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                          selected
                            ? 'bg-[#253746] border-[#253746] text-[#EDC16B]'
                            : 'border-[#C7C7CC] bg-white'
                        }`}
                      >
                        {selected && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  type="button"
                  onClick={goNext}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3 min-h-[48px] rounded-full bg-[#253746] text-white text-sm sm:text-base font-semibold hover:bg-[#1C2B37] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BA7200]"
                >
                  <span>Continuer</span>
                  <ArrowRight className="w-4 h-4 text-[#EDC16B]" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {currentStepId === 'who' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!state.nom.trim()) return;
                saveTeacherIdentity(state.nom.trim(), state.email.trim());
                goNext();
              }}
            >
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#253746] tracking-tight text-balance">
                Vos coordonnées
              </h1>
              <p className="mt-2 text-base sm:text-lg text-[#6E6E73]">
                Mémorisées sur cet appareil pour vos prochains signalements.
              </p>

              <div className="mt-7 glass-panel rounded-3xl border border-black/[0.07] p-6 sm:p-8 shadow-[0_8px_30px_rgba(37,55,70,0.05)] space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="nom-input"
                      className="block text-sm font-medium text-[#6E6E73] mb-2"
                    >
                      Nom et prénom
                    </label>
                    <input
                      id="nom-input"
                      type="text"
                      autoComplete="name"
                      required
                      value={state.nom}
                      onChange={(e) =>
                        onUpdateState((prev) => ({ ...prev, nom: e.target.value }))
                      }
                      placeholder="Ex. Marie Klein"
                      className="w-full rounded-2xl border border-[#D2D2D7] bg-white/95 px-4 py-3 text-base sm:text-lg text-[#1D1D1F] placeholder:text-[#AEAEB2] focus:border-[#BA7200] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#EDC16B]/50 transition-all"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="mail-input"
                      className="block text-sm font-medium text-[#6E6E73] mb-2"
                    >
                      Adresse e-mail EHTL
                    </label>
                    <input
                      id="mail-input"
                      type="email"
                      autoComplete="email"
                      inputMode="email"
                      value={state.email}
                      onChange={(e) =>
                        onUpdateState((prev) => ({ ...prev, email: e.target.value }))
                      }
                      placeholder="prenom.nom@education.lu"
                      className="w-full rounded-2xl border border-[#D2D2D7] bg-white/95 px-4 py-3 text-base sm:text-lg text-[#1D1D1F] placeholder:text-[#AEAEB2] focus:border-[#BA7200] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#EDC16B]/50 transition-all"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={!state.nom.trim()}
                    className="inline-flex items-center justify-center gap-2 px-7 py-3 min-h-[48px] rounded-full bg-[#253746] text-white text-sm sm:text-base font-semibold hover:bg-[#1C2B37] active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BA7200]"
                  >
                    <span>Voir le récapitulatif</span>
                    <ArrowRight className="w-4 h-4 text-[#EDC16B]" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </form>
          )}

          {currentStepId === 'recap' && (
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#253746] tracking-tight text-balance">
                Prêt pour l&apos;envoi
              </h1>
              <p className="mt-2 text-base sm:text-lg text-[#6E6E73]">
                Vérifiez les détails et ajoutez si besoin une remarque avant d&apos;envoyer.
              </p>

              <div className="mt-7 glass-panel rounded-3xl border border-black/[0.07] shadow-[0_8px_30px_rgba(37,55,70,0.05)] overflow-hidden">
                <div className="px-6 py-4 bg-white/60 border-b border-black/[0.06] flex flex-wrap items-center justify-between gap-3">
                  <div className="text-sm text-[#6E6E73]">
                    Destinataire :{' '}
                    <span className="font-semibold text-[#253746] select-all">
                      {SUPPORT_EMAIL}
                    </span>
                  </div>
                  <div className="text-sm font-semibold">
                    {state.impact === 'Bloquant' && (
                      <span className="text-[#BE582C]">Urgence : Bloquant</span>
                    )}
                    {state.impact === 'Gênant' && (
                      <span className="text-[#BA7200]">Urgence : Gênant</span>
                    )}
                    {state.impact === 'Mineur' && (
                      <span className="text-[#2E6F4E]">Urgence : Mineur</span>
                    )}
                  </div>
                </div>

                <dl className="px-6 divide-y divide-black/[0.05] text-sm sm:text-base">
                  <div className="py-3.5 flex flex-col sm:flex-row sm:gap-4">
                    <dt className="sm:w-40 text-[#6E6E73] shrink-0">Équipement</dt>
                    <dd className="font-semibold text-[#253746]">
                      {formatEquipment(state)}
                    </dd>
                  </div>
                  <div className="py-3.5 flex flex-col sm:flex-row sm:gap-4">
                    <dt className="sm:w-40 text-[#6E6E73] shrink-0">Problème</dt>
                    <dd className="font-semibold text-[#253746]">{state.prob}</dd>
                  </div>
                  {currentCat?.detail &&
                    currentCat.id !== 'portable' &&
                    state.detail.trim() && (
                      <div className="py-3.5 flex flex-col sm:flex-row sm:gap-4">
                        <dt className="sm:w-40 text-[#6E6E73] shrink-0">
                          {currentCat.detail.shortLabel}
                        </dt>
                        <dd className="font-semibold text-[#253746] whitespace-pre-wrap">
                          {state.detail.trim()}
                        </dd>
                      </div>
                    )}
                  <div className="py-3.5 flex flex-col sm:flex-row sm:gap-4">
                    <dt className="sm:w-40 text-[#6E6E73] shrink-0">Lieu</dt>
                    <dd className="font-semibold text-[#253746]">
                      {formatLocation(state)}
                    </dd>
                  </div>
                  {state.depuis && (
                    <div className="py-3.5 flex flex-col sm:flex-row sm:gap-4">
                      <dt className="sm:w-40 text-[#6E6E73] shrink-0">Constaté</dt>
                      <dd className="font-semibold text-[#253746]">{state.depuis}</dd>
                    </div>
                  )}
                  {state.essais.length > 0 && (
                    <div className="py-3.5 flex flex-col sm:flex-row sm:gap-4">
                      <dt className="sm:w-40 text-[#6E6E73] shrink-0">Déjà essayé</dt>
                      <dd className="font-semibold text-[#253746]">
                        {state.essais.join(', ')}
                      </dd>
                    </div>
                  )}
                  <div className="py-3.5 flex flex-col sm:flex-row sm:gap-4">
                    <dt className="sm:w-40 text-[#6E6E73] shrink-0">Contact</dt>
                    <dd className="font-semibold text-[#253746]">
                      {state.nom.trim()}
                      {state.email.trim() ? ` (${state.email.trim()})` : ''}
                    </dd>
                  </div>
                </dl>

                {/* Final optional note/remark right at the end of every report */}
                <div className="px-6 py-5 bg-white/55 border-t border-black/[0.06]">
                  <label
                    htmlFor="final-comm-input"
                    className="flex items-center gap-2 text-sm font-semibold text-[#253746] mb-2.5"
                  >
                    <MessageSquarePlus
                      className="w-4 h-4 text-[#BA7200] shrink-0"
                      aria-hidden="true"
                    />
                    <span>Ajouter un mot, une note ou une remarque (facultatif)</span>
                  </label>
                  <textarea
                    id="final-comm-input"
                    rows={3}
                    value={state.comm}
                    onChange={(e) =>
                      onUpdateState((prev) => ({ ...prev, comm: e.target.value }))
                    }
                    placeholder="Message d'erreur affiché, créneau libre en salle, précision utile pour le technicien..."
                    className="w-full rounded-2xl border border-[#D2D2D7] bg-white/95 px-4 py-3 text-base text-[#1D1D1F] placeholder:text-[#AEAEB2] focus:border-[#BA7200] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#EDC16B]/50 transition-all"
                  />
                </div>

                {/* Optional photo attachment section */}
                <div className="px-6 py-5 bg-white/40 border-t border-black/[0.06]">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#253746] mb-3">
                    <Camera className="w-4 h-4 text-[#BA7200] shrink-0" aria-hidden="true" />
                    <span>Ajouter une photo du problème (facultatif)</span>
                  </div>

                  <input
                    ref={cameraInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="sr-only"
                    onChange={(e) => handlePhotoSelected(e.target.files)}
                  />
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => handlePhotoSelected(e.target.files)}
                  />

                  {!photo ? (
                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        disabled={photoBusy}
                        onClick={() => cameraInputRef.current?.click()}
                        className="inline-flex items-center justify-center gap-2.5 px-5 py-3 min-h-[46px] rounded-2xl border border-[#253746]/20 bg-white/90 text-[#253746] text-sm font-semibold hover:bg-[#EDC16B]/25 hover:border-[#BA7200] active:scale-[0.98] disabled:opacity-50 transition-all whitespace-nowrap shrink-0"
                      >
                        <Camera className="w-5 h-5 text-[#BA7200]" aria-hidden="true" />
                        <span>{photoBusy ? 'Préparation…' : 'Prendre une photo'}</span>
                      </button>

                      <button
                        type="button"
                        disabled={photoBusy}
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center justify-center gap-2.5 px-5 py-3 min-h-[46px] rounded-2xl border border-[#253746]/20 bg-white/90 text-[#253746] text-sm font-semibold hover:bg-[#EDC16B]/25 hover:border-[#BA7200] active:scale-[0.98] disabled:opacity-50 transition-all whitespace-nowrap shrink-0"
                      >
                        <ImageIcon className="w-5 h-5 text-[#253746]" aria-hidden="true" />
                        <span>Choisir une image</span>
                      </button>
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-black/[0.08] bg-white/85 p-3.5 flex flex-col sm:flex-row sm:items-center gap-4">
                      <img
                        src={photo.previewUrl}
                        alt={`Aperçu de ${photo.name}`}
                        referrerPolicy="no-referrer"
                        className="w-24 h-24 rounded-xl object-cover border border-black/[0.08] shrink-0 bg-[#F6F5F1]"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-sm text-[#253746] truncate">
                          {photo.name}
                        </div>
                        <div className="mt-0.5 text-xs font-mono-code text-[#6E6E73]">
                          {photo.sizeLabel} · Compressée pour l&apos;envoi
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={handleCopyPhoto}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-full border border-[#253746]/20 bg-white text-xs font-semibold text-[#253746] hover:bg-[#EDC16B]/25 transition-colors whitespace-nowrap shrink-0"
                          >
                            <Copy className="w-3.5 h-3.5 text-[#BA7200]" aria-hidden="true" />
                            <span>
                              {photoCopied ? 'Image copiée' : "Copier l'image"}
                            </span>
                          </button>

                          <a
                            href={photo.previewUrl}
                            download={photo.name}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-full border border-[#253746]/20 bg-white text-xs font-semibold text-[#253746] hover:bg-black/[0.03] transition-colors whitespace-nowrap shrink-0"
                          >
                            <Download className="w-3.5 h-3.5 text-[#253746]" aria-hidden="true" />
                            <span>Télécharger</span>
                          </a>

                          <button
                            type="button"
                            onClick={handleRemovePhoto}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-full text-xs font-medium text-[#6E6E73] hover:text-[#BE582C] hover:bg-[#BE582C]/10 transition-colors whitespace-nowrap shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Retirer</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                {photo && canShareFile(photo.file) && (
                  <button
                    type="button"
                    onClick={handleShareWithPhoto}
                    className="inline-flex items-center justify-center gap-2 px-7 py-3.5 min-h-[50px] rounded-full bg-[#253746] text-white text-sm sm:text-base font-bold hover:bg-[#1C2B37] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BA7200]"
                  >
                    <Share2 className="w-4 h-4 text-[#EDC16B]" aria-hidden="true" />
                    <span>Partager avec la photo</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleSendMail}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 min-h-[50px] rounded-full bg-[#EDC16B] text-[#253746] text-sm sm:text-base font-bold hover:bg-[#f2cc80] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#253746]"
                >
                  <Mail className="w-4 h-4" aria-hidden="true" />
                  <span>Envoyer à l&apos;informatique</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyMessage}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[50px] rounded-full border border-[#253746]/25 bg-white/85 text-[#253746] text-sm sm:text-base font-semibold hover:bg-white active:scale-[0.98] transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BA7200]"
                >
                  <Copy className="w-4 h-4 text-[#BA7200]" aria-hidden="true" />
                  <span>Copier le message</span>
                </button>

                <button
                  type="button"
                  onClick={onReset}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[50px] rounded-full text-[#6E6E73] text-sm sm:text-base font-medium hover:text-[#253746] hover:bg-black/[0.04] transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BA7200]"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Nouveau signalement</span>
                </button>
              </div>

              {feedbackMsg && (
                <div
                  role="status"
                  className="mt-5 glass-panel rounded-2xl border border-[#EDC16B] bg-[#EDC16B]/15 px-5 py-4 text-sm sm:text-base text-[#253746]"
                >
                  {feedbackMsg}
                </div>
              )}

              <p className="mt-5 text-xs sm:text-sm text-[#6E6E73] leading-relaxed">
                Le bouton ouvre votre application Mail avec le message prêt pour{' '}
                <span className="font-semibold text-[#253746] select-all">
                  {SUPPORT_EMAIL}
                </span>
                . Il vous reste à appuyer sur Envoyer dans Mail.
              </p>
            </div>
          )}
        </section>

        <div className="hidden lg:block lg:col-span-4 lg:sticky lg:top-20">
          <SummarySidebar
            state={state}
            steps={steps}
            currentStepIndex={stepIndex}
            onJumpToStep={onGoToStep}
          />
        </div>
      </div>
    </div>
  );
}
