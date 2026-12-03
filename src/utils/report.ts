import { CATEGORIES, SUPPORT_EMAIL } from '../data/catalog';
import { CategoryItem, ReportState, SavedReportRecord, WizardStepId } from '../types';

const ID_STORAGE_KEY = 'ehtl_signaler_id';
const HISTORY_STORAGE_KEY = 'ehtl_signaler_history';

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
  };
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
