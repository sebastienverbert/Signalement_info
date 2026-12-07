export type IconKey =
  | 'laptop'
  | 'wifi'
  | 'projector'
  | 'printer'
  | 'key'
  | 'apps'
  | 'speaker'
  | 'help'
  | 'cart'
  | 'monitor'
  | 'tablet'
  | 'idcard'
  | 'graduation'
  | 'battery'
  | 'crack'
  | 'slow'
  | 'keyboard'
  | 'refresh'
  | 'ban'
  | 'lock'
  | 'signal-low'
  | 'screen-off'
  | 'volume-off'
  | 'plug'
  | 'power'
  | 'blur'
  | 'paper-jam'
  | 'droplet'
  | 'search'
  | 'eye-off'
  | 'clock'
  | 'school'
  | 'chef'
  | 'utensils'
  | 'users'
  | 'building'
  | 'map-pin'
  | 'zap'
  | 'calendar'
  | 'calendar-days'
  | 'infinity'
  | 'octagon-alert'
  | 'triangle-alert'
  | 'circle-check'
  | 'shield-off';

export interface CatalogOption {
  id: string;
  icon: IconKey;
  label: string;
}

export interface CategoryDetailConfig {
  title: string;
  subtitle: string;
  label: string;
  placeholder: string;
  big?: boolean;
  required?: boolean;
  textarea?: boolean;
  inputMode?: 'numeric' | 'text';
  shortLabel: string;
}

export interface CategorySubConfig {
  title: string;
  subtitle: string;
  options: CatalogOption[];
}

export interface CategoryItem {
  id: string;
  icon: IconKey;
  label: string;
  hint: string;
  light?: boolean;
  fixedProb?: string;
  sub?: CategorySubConfig;
  detail?: CategoryDetailConfig;
  probs?: CatalogOption[];
}

export type ImpactLevel = 'Bloquant' | 'Gênant' | 'Mineur';

export interface ImpactOption {
  key: ImpactLevel;
  icon: IconKey;
  label: string;
  subtitle: string;
}

export interface ReportPhoto {
  file: File;
  previewUrl: string;
  name: string;
  sizeLabel: string;
}

export interface ReportState {
  cat: string | null;
  sub: string | null;
  detail: string;
  prob: string | null;
  lieu: string | null;
  salle: string;
  depuis: string | null;
  constateKind?: 'now' | 'today' | 'before' | null;
  impact: ImpactLevel | null;
  essais: string[];
  nom: string;
  email: string;
  comm: string;
  photoName?: string | null;
}

export type WizardStepId =
  | 'cat'
  | 'sub'
  | 'detail'
  | 'prob'
  | 'lieu'
  | 'depuis'
  | 'impact'
  | 'essais'
  | 'who'
  | 'recap';

export interface SavedReportRecord {
  id: string;
  createdAt: string;
  subject: string;
  body: string;
  impact: ImpactLevel;
  equipment: string;
  problem: string;
  location: string;
  channel: 'mail' | 'copy' | 'share';
  photoName?: string;
  stateSnapshot: ReportState;
}

export interface RecentPlace {
  lieu: string;
  salle: string;
}

export type AppView = 'wizard' | 'history' | 'help';
