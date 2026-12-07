import { CatalogOption, CategoryItem, ImpactOption } from '../types';

export const SUPPORT_EMAIL = 'informatique@ehtl.lu';

export const CATEGORIES: CategoryItem[] = [
  {
    id: 'portable',
    icon: 'laptop',
    label: 'Ordinateur portable',
    hint: 'Chariots A à D · PC élève ou prof',
    sub: {
      title: 'Quel chariot ?',
      subtitle: "Choisis le chariot d'où provient l'ordinateur.",
      options: [
        { id: 'chariot-a', icon: 'cart', label: 'Chariot A' },
        { id: 'chariot-b', icon: 'cart', label: 'Chariot B' },
        { id: 'chariot-c', icon: 'cart', label: 'Chariot C' },
        { id: 'chariot-d', icon: 'cart', label: 'Chariot D' },
      ],
    },
    detail: {
      title: 'Quel numéro de machine ?',
      subtitle: "Tu le trouves sur l'étiquette collée sur l'ordinateur.",
      label: 'Numéro de machine (voir étiquette)',
      placeholder: 'Ex. 12',
      big: true,
      required: true,
      inputMode: 'numeric',
      shortLabel: 'N° machine',
    },
    probs: [
      { id: 'power', icon: 'battery', label: "Ne s'allume pas ou ne charge pas" },
      { id: 'broken', icon: 'crack', label: 'Écran ou boîtier cassé' },
      { id: 'slow', icon: 'slow', label: 'Lent ou bloqué' },
      { id: 'input', icon: 'keyboard', label: 'Clavier ou souris défectueux' },
      { id: 'reboot', icon: 'refresh', label: 'Redémarre tout seul' },
      { id: 'other', icon: 'help', label: 'Autre' },
    ],
  },
  {
    id: 'wifi',
    icon: 'wifi',
    label: 'Wi-Fi',
    hint: 'Réseau absent, lent ou instable',
    probs: [
      { id: 'no-net', icon: 'ban', label: 'Pas de réseau' },
      { id: 'very-slow', icon: 'slow', label: 'Très lent' },
      { id: 'refused', icon: 'lock', label: 'Connexion refusée' },
      { id: 'drops', icon: 'signal-low', label: 'Coupures à répétition' },
      { id: 'other', icon: 'help', label: 'Autre' },
    ],
  },
  {
    id: 'projo',
    icon: 'projector',
    label: 'Écran ou vidéoprojecteur',
    hint: 'Affichage salle, câble ou son',
    probs: [
      { id: 'no-image', icon: 'screen-off', label: "Pas d'image" },
      { id: 'no-sound', icon: 'volume-off', label: 'Pas de son' },
      {
        id: 'no-connect',
        icon: 'plug',
        label: "Ne se connecte pas à l'ordinateur ou à l'iPad",
      },
      { id: 'no-power', icon: 'power', label: "Ne s'allume pas" },
      { id: 'blurry', icon: 'blur', label: 'Image floue ou couleurs' },
      { id: 'other', icon: 'help', label: 'Autre' },
    ],
  },
  {
    id: 'imprimante',
    icon: 'printer',
    label: 'Imprimante',
    hint: 'Impression, papier ou toner',
    probs: [
      { id: 'no-print', icon: 'ban', label: "N'imprime pas" },
      { id: 'jam', icon: 'paper-jam', label: 'Bourrage papier' },
      { id: 'toner', icon: 'droplet', label: "Plus d'encre ou de toner" },
      { id: 'not-found', icon: 'search', label: 'Imprimante introuvable' },
      { id: 'other', icon: 'help', label: 'Autre' },
    ],
  },
  {
    id: 'mdp',
    icon: 'key',
    label: 'Mot de passe',
    hint: 'Accès IAM ou Google Classroom',
    sub: {
      title: 'Quel compte ?',
      subtitle: 'Sur quelle plateforme rencontres-tu un souci ?',
      options: [
        { id: 'iam', icon: 'idcard', label: 'IAM' },
        { id: 'classroom', icon: 'graduation', label: 'Google Classroom' },
      ],
    },
    probs: [
      { id: 'forgot', icon: 'eye-off', label: 'Mot de passe oublié' },
      { id: 'locked', icon: 'lock', label: 'Compte bloqué' },
      { id: 'expired', icon: 'clock', label: 'Mot de passe expiré' },
      { id: 'other', icon: 'help', label: 'Autre' },
    ],
  },
  {
    id: 'appli',
    icon: 'apps',
    label: "Demande d'application",
    hint: 'Installation sur PC ou iPad',
    light: true,
    fixedProb: "Demande d'installation",
    sub: {
      title: 'Pour quel appareil ?',
      subtitle: "Où l'application doit-elle être installée ?",
      options: [
        { id: 'pc', icon: 'monitor', label: 'PC' },
        { id: 'ipad', icon: 'tablet', label: 'iPad' },
      ],
    },
    detail: {
      title: 'Quelle application ?',
      subtitle: "Indique son nom (et un lien si tu l'as).",
      label: "Nom de l'application",
      placeholder: 'Ex. Canva, GeoGebra...',
      required: true,
      shortLabel: 'Application',
    },
  },
  {
    id: 'son',
    icon: 'speaker',
    label: 'Son ou vidéo',
    hint: 'Bose mobile ou écran mobile',
    sub: {
      title: 'Quel matériel ?',
      subtitle: "Choisis l'équipement mobile concerné.",
      options: [
        { id: 'bose', icon: 'speaker', label: 'Bose mobile' },
        { id: 'screen-mobile', icon: 'monitor', label: 'Écran mobile' },
      ],
    },
    probs: [
      { id: 'no-sound', icon: 'volume-off', label: 'Pas de son' },
      { id: 'no-image', icon: 'screen-off', label: "Pas d'image" },
      { id: 'no-connect', icon: 'plug', label: 'Ne se connecte pas' },
      {
        id: 'battery',
        icon: 'battery',
        label: "Ne s'allume pas ou batterie vide",
      },
      { id: 'other', icon: 'help', label: 'Autre' },
    ],
  },
  {
    id: 'autre',
    icon: 'help',
    label: 'Autre',
    hint: 'Tout autre incident en classe',
    fixedProb: 'Autre',
    detail: {
      title: 'Décris le problème',
      subtitle: 'Quelques mots suffisent pour situer le besoin.',
      label: 'Ton message',
      placeholder: 'Ce qui ne marche pas...',
      textarea: true,
      required: true,
      shortLabel: 'Description',
    },
  },
];

export const LIEUX: CatalogOption[] = [
  { id: 'classe', icon: 'school', label: 'Salle de classe' },
  { id: 'cuisine', icon: 'chef', label: 'Cuisine ou atelier' },
  { id: 'restaurant', icon: 'utensils', label: "Restaurant d'application" },
  { id: 'profs', icon: 'users', label: 'Salle des profs' },
  { id: 'admin', icon: 'building', label: 'Administration' },
  { id: 'autre-lieu', icon: 'map-pin', label: 'Autre lieu' },
];

export interface ObservationOption {
  id: 'now' | 'today' | 'before';
  icon: 'zap' | 'clock' | 'calendar-days';
  label: string;
  subtitle: string;
}

export const CONSTATE_OPTIONS: ObservationOption[] = [
  {
    id: 'now',
    icon: 'zap',
    label: 'Maintenant',
    subtitle: 'Date et heure enregistrées automatiquement',
  },
  {
    id: 'today',
    icon: 'clock',
    label: "Plus tôt aujourd'hui",
    subtitle: 'Remarqué plus tôt dans la journée',
  },
  {
    id: 'before',
    icon: 'calendar-days',
    label: "Avant aujourd'hui",
    subtitle: 'Constaté un jour précédent',
  },
];

export const TODAY_MOMENTS = ['Ce matin', 'À midi', 'Cet après-midi'];
export const BEFORE_PRESETS = ['Hier', 'Il y a 2–3 jours', 'La semaine dernière'];

export const IMPACTS: ImpactOption[] = [
  {
    key: 'Bloquant',
    icon: 'octagon-alert',
    label: 'Bloquant',
    subtitle: 'Je ne peux plus travailler',
  },
  {
    key: 'Gênant',
    icon: 'triangle-alert',
    label: 'Gênant',
    subtitle: 'Je contourne le problème',
  },
  {
    key: 'Mineur',
    icon: 'circle-check',
    label: 'Mineur',
    subtitle: 'Cela peut attendre',
  },
];

export const ESSAIS_OPTIONS: CatalogOption[] = [
  { id: 'reboot', icon: 'refresh', label: "J'ai redémarré" },
  { id: 'cables', icon: 'plug', label: "J'ai vérifié câbles et charge" },
  { id: 'relogin', icon: 'key', label: 'Je me suis reconnecté' },
  { id: 'wifi-toggle', icon: 'wifi', label: "J'ai coupé et rallumé le Wi-Fi" },
  { id: 'none', icon: 'shield-off', label: 'Rien essayé' },
];

export interface QuickTip {
  id: string;
  category: string;
  icon: 'projector' | 'wifi' | 'laptop' | 'printer';
  title: string;
  steps: string[];
}

export const QUICK_TIPS: QuickTip[] = [
  {
    id: 'tip-projo',
    category: 'Écran ou vidéoprojecteur',
    icon: 'projector',
    title: 'Aucune image ou pas de son en salle',
    steps: [
      'Vérifier que la source sélectionnée sur la télécommande correspond au câble branché (HDMI 1 / HDMI 2 / AirPlay).',
      'Débrancher puis rebrancher fermement l’adaptateur USB-C sur le PC ou l’iPad.',
      'Sur Windows, appuyer sur Win + P puis choisir « Dupliquer » ou « Étendre ».',
    ],
  },
  {
    id: 'tip-wifi',
    category: 'Wi-Fi',
    icon: 'wifi',
    title: 'Connexion lente ou refusée',
    steps: [
      'Désactiver puis réactiver le Wi-Fi sur l’appareil pour forcer la bascule vers la borne la plus proche.',
      'Vérifier que le réseau sélectionné est bien le réseau EHTL habituel et non un réseau invité.',
      'En cas d’échec avec identifiant IAM, tester la reconnexion après verrouillage/déverrouillage de session.',
    ],
  },
  {
    id: 'tip-laptop',
    category: 'Chariots A à D',
    icon: 'laptop',
    title: 'Portable qui ne démarre pas',
    steps: [
      'Maintenir le bouton d’alimentation enfoncé pendant 10 secondes complètes pour forcer l’extinction.',
      'Brancher directement le chargeur secteur pendant 2 minutes si la batterie était à 0 %.',
      'Noter le numéro d’étiquette sur le capot pour permettre un échange rapide au chariot.',
    ],
  },
  {
    id: 'tip-printer',
    category: 'Imprimante',
    icon: 'printer',
    title: 'Document bloqué en file d’attente',
    steps: [
      'Contrôler l’écran tactile du copieur pour repérer un éventuel message de bac vide ou de bourrage.',
      'Vérifier que l’impression est bien envoyée vers la file réseau EHTL et non « Enregistrer en PDF ».',
      'En cas de bourrage, ouvrir uniquement la trappe indiquée sur le schéma de l’écran.',
    ],
  },
];
