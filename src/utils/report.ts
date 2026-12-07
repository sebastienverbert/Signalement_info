import { CATEGORIES, LIEUX, SUPPORT_EMAIL } from '../data/catalog';
import {
  CategoryItem,
  RecentPlace,
  ReportState,
  SavedReportRecord,
  WizardStepId,
} from '../types';

const ID_STORAGE_KEY = 'ehtl_signaler_id';
const HISTORY_STORAGE_KEY = 'ehtl_signaler_history';
const PLACES_STORAGE_KEY = 'ehtl_signaler_places';

export function createInitialReportState(): ReportState {
  const saved = loadTeacherIdentity();
  return {
    cat: null,
    sub: null,
    detail: '',
    prob: null,
    lieu: null,
    salle: '',
    depuis: null,
    constateKind: null,
    impact: null,
    essais: [],
    nom: saved.nom,
    email: saved.email,
    comm: '',
    photoName: null,
  };
}

export function createInitialStateFromQuery(searchString?: string): {
  state: ReportState;
  stepIndex: number;
} {
  const state = createInitialReportState();
  const query =
    searchString !== undefined
      ? searchString
      : typeof window !== 'undefined'
        ? window.location.search
        : '';
  if (!query) {
    return { state, stepIndex: 0 };
  }

  try {
    const params = new URLSearchParams(query);
    const catParam = params.get('cat')?.trim();
    const subParam = params.get('sub')?.trim();
    const detailParam = params.get('detail')?.trim();
    const probParam = params.get('prob')?.trim();
    const lieuParam = params.get('lieu')?.trim();
    const salleParam = params.get('salle')?.trim();

    if (catParam) {
      const catMatch = CATEGORIES.find(
        (c) =>
          c.id.toLowerCase() === catParam.toLowerCase() ||
          c.label.toLowerCase() === catParam.toLowerCase()
      );
      if (catMatch) {
        state.cat = catMatch.id;
        if (catMatch.fixedProb) state.prob = catMatch.fixedProb;

        if (subParam && catMatch.sub) {
          const subMatch = catMatch.sub.options.find(
            (o) =>
              o.id.toLowerCase() === subParam.toLowerCase() ||
              o.label.toLowerCase() === subParam.toLowerCase()
          );
          if (subMatch) state.sub = subMatch.label;
        }

        if (detailParam && catMatch.detail) {
          state.detail = detailParam;
        }

        if (probParam && catMatch.probs) {
          const probMatch = catMatch.probs.find(
            (p) =>
              p.id.toLowerCase() === probParam.toLowerCase() ||
              p.label.toLowerCase() === probParam.toLowerCase()
          );
          if (probMatch) state.prob = probMatch.label;
        }
      }
    }

    if (lieuParam) {
      const lieuMatch = LIEUX.find(
        (l) =>
          l.id.toLowerCase() === lieuParam.toLowerCase() ||
          l.label.toLowerCase() === lieuParam.toLowerCase()
      );
      if (lieuMatch) state.lieu = lieuMatch.label;
    }

    if (salleParam) {
      state.salle = salleParam;
    }

    if (!state.cat) {
      return { state, stepIndex: 0 };
    }

    const steps = getWizardSteps(state);
    const catObj = getCategoryById(state.cat);
    for (let i = 0; i < steps.length; i++) {
      const stepId = steps[i];
      if (stepId === 'sub' && !state.sub) return { state, stepIndex: i };
      if (stepId === 'detail' && catObj?.detail?.required && !state.detail.trim()) {
        return { state, stepIndex: i };
      }
      if (stepId === 'prob' && !state.prob) return { state, stepIndex: i };
      if (stepId === 'lieu' && !state.lieu) return { state, stepIndex: i };
      if (stepId === 'depuis' && !state.depuis) return { state, stepIndex: i };
      if (stepId === 'impact' && !state.impact) return { state, stepIndex: i };
    }
    return { state, stepIndex: 0 };
  } catch {
    return { state, stepIndex: 0 };
  }
}

export function loadTeacherIdentity(): { nom: string; email: string } {
  try {
    const raw = localStorage.getItem(ID_STORAGE_KEY);
    if (!raw) return { nom: '', email: '' };
    const parsed = JSON.parse(raw);
    return {
      nom: typeof parsed.nom === 'string' ? parsed.nom : '',
      email: typeof parsed.email === 'string' ? parsed.email : '',
    };
  } catch {
    return { nom: '', email: '' };
  }
}

export function saveTeacherIdentity(nom: string, email: string): void {
  try {
    localStorage.setItem(ID_STORAGE_KEY, JSON.stringify({ nom, email }));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadRecentPlaces(): RecentPlace[] {
  try {
    const raw = localStorage.getItem(PLACES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed
          .filter(
            (p): p is RecentPlace =>
              !!p && typeof p.lieu === 'string' && typeof p.salle === 'string'
          )
          .slice(0, 3);
      }
    }
  } catch {
    // Fallback below
  }

  const fromHistory: RecentPlace[] = [];
  for (const rec of loadReportHistory()) {
    const lieu = rec.stateSnapshot?.lieu;
    const salle = rec.stateSnapshot?.salle?.trim() ?? '';
    if (!lieu) continue;
    const exists = fromHistory.some(
      (p) =>
        p.lieu.toLowerCase() === lieu.toLowerCase() &&
        p.salle.toLowerCase() === salle.toLowerCase()
    );
    if (!exists) {
      fromHistory.push({ lieu, salle });
      if (fromHistory.length >= 3) break;
    }
  }
  return fromHistory;
}

export function saveRecentPlace(lieu: string | null, salle: string): RecentPlace[] {
  if (!lieu) return loadRecentPlaces();
  const cleanSalle = salle.trim();
  const existing = loadRecentPlaces().filter(
    (p) =>
      !(
        p.lieu.toLowerCase() === lieu.toLowerCase() &&
        p.salle.toLowerCase() === cleanSalle.toLowerCase()
      )
  );
  const next = [{ lieu, salle: cleanSalle }, ...existing].slice(0, 3);
  try {
    localStorage.setItem(PLACES_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function loadReportHistory(): SavedReportRecord[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveReportToHistory(record: SavedReportRecord): SavedReportRecord[] {
  const existing = loadReportHistory();
  const next = [record, ...existing].slice(0, 30);
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function clearReportHistory(): void {
  try {
    localStorage.removeItem(HISTORY_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function getCategoryById(id: string | null): CategoryItem | null {
  if (!id) return null;
  return CATEGORIES.find((c) => c.id === id) ?? null;
}

export function getWizardSteps(state: ReportState): WizardStepId[] {
  const cat = getCategoryById(state.cat);
  const steps: WizardStepId[] = ['cat'];
  if (cat) {
    if (cat.sub) steps.push('sub');
    if (cat.detail) steps.push('detail');
    if (cat.probs) steps.push('prob');
  }
  steps.push('lieu');
  if (!(cat && cat.light)) steps.push('depuis');
  steps.push('impact');
  if (!(cat && cat.light)) steps.push('essais');
  steps.push('who', 'recap');
  return steps;
}

export function formatEquipment(state: ReportState): string {
  const cat = getCategoryById(state.cat);
  if (!cat) return '';
  let text = cat.label;
  if (state.sub) {
    const machinePart =
      cat.id === 'portable' && state.detail.trim() ? `, n° ${state.detail.trim()}` : '';
    text += ` (${state.sub}${machinePart})`;
  }
  return text;
}

export function formatLocation(state: ReportState): string {
  if (!state.lieu) return '';
  return state.salle.trim() ? `${state.lieu} (${state.salle.trim()})` : state.lieu;
}

export function buildMailData(state: ReportState): {
  subject: string;
  body: string;
  mailtoHref: string;
} {
  const cat = getCategoryById(state.cat);
  const equip = formatEquipment(state);
  const loc = formatLocation(state);
  const impact = state.impact ?? 'Gênant';
  const prob = state.prob ?? '';

  let subject = `[${impact}] ${equip} : ${prob} - ${loc}`;
  if (cat && cat.id === 'appli') {
    subject = `[${impact}] Demande d'application ${state.detail.trim()} (${state.sub ?? ''}) - ${loc}`;
  }

  const now = new Date();
  const dateStr = now.toLocaleDateString('fr-FR');
  const timeStr = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

  const lines: string[] = [
    'Bonjour,',
    '',
    "Signalement envoyé depuis l'application Signaler (EHTL).",
    '',
    `Urgence : ${impact}`,
    `Équipement : ${equip}`,
    `Problème : ${prob}`,
  ];

  if (cat && cat.detail && cat.id !== 'portable' && state.detail.trim()) {
    lines.push(`${cat.detail.shortLabel} : ${state.detail.trim()}`);
  }

  lines.push(`Lieu : ${loc}`);

  if (state.depuis) {
    lines.push(`Constaté : ${state.depuis}`);
  }
  if (state.essais.length > 0) {
    lines.push(`Déjà essayé : ${state.essais.join(', ')}`);
  }
  if (state.comm.trim()) {
    lines.push(`Commentaire : ${state.comm.trim()}`);
  }
  if (state.photoName) {
    lines.push(`Photo : ${state.photoName} (à joindre à l'e-mail)`);
  }

  lines.push(
    '',
    `Contact : ${state.nom.trim()}${state.email.trim() ? ` (${state.email.trim()})` : ''}`,
    `Date : ${dateStr} à ${timeStr}`,
    '',
    'Merci.'
  );

  const body = lines.join('\n');
  const mailtoHref = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return { subject, body, mailtoHref };
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}

export async function compressImageFile(
  file: File
): Promise<{ file: File; previewUrl: string; name: string; sizeLabel: string }> {
  const fallback = () => ({
    file,
    previewUrl: URL.createObjectURL(file),
    name: file.name || 'photo.jpg',
    sizeLabel: formatBytes(file.size),
  });

  try {
    const imgUrl = URL.createObjectURL(file);
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = imgUrl;
    });

    const maxDim = 1400;
    let { width, height } = img;
    if (width > maxDim || height > maxDim) {
      if (width >= height) {
        height = Math.round((height * maxDim) / width);
        width = maxDim;
      } else {
        width = Math.round((width * maxDim) / height);
        height = maxDim;
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    URL.revokeObjectURL(imgUrl);

    if (!ctx) return fallback();
    ctx.drawImage(img, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.84)
    );
    if (!blob) return fallback();

    const baseName = (file.name || 'photo').replace(/\.[^.]+$/, '');
    const compressedFile = new File([blob], `${baseName}.jpg`, {
      type: 'image/jpeg',
    });

    return {
      file: compressedFile,
      previewUrl: URL.createObjectURL(compressedFile),
      name: compressedFile.name,
      sizeLabel: formatBytes(compressedFile.size),
    };
  } catch {
    return fallback();
  }
}

export function canShareFile(file: File): boolean {
  try {
    return (
      typeof navigator !== 'undefined' &&
      typeof navigator.share === 'function' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [file] })
    );
  } catch {
    return false;
  }
}

export async function copyImageToClipboard(file: File): Promise<boolean> {
  try {
    if (
      typeof navigator === 'undefined' ||
      !navigator.clipboard ||
      typeof navigator.clipboard.write !== 'function' ||
      typeof ClipboardItem === 'undefined'
    ) {
      return false;
    }

    const imgUrl = URL.createObjectURL(file);
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = imgUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d');
    URL.revokeObjectURL(imgUrl);
    if (!ctx) return false;
    ctx.drawImage(img, 0, 0);

    const pngBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/png')
    );
    if (!pngBlob) return false;

    await navigator.clipboard.write([
      new ClipboardItem({ 'image/png': pngBlob }),
    ]);
    return true;
  } catch {
    return false;
  }
}
