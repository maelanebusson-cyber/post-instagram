import type {
  InkThemeId,
  ReelProjectDefinition,
  ReelProjectId,
  ReelScene,
  SketchMotif,
  VisualVersion,
  WhiteboardSettings,
} from '../types/reel';

export const LOGO_URL = '/assets/aistudio/E_merysConseilLOGO_5d82af1a.png';
export const BRAND_POST_URL = '/assets/aistudio/post_9ddbb19d.png';

export const REEL1_VIDEO_URL = '/assets/aistudio/reels__1_23dfd67d.mp4';
export const REEL2_VIDEO_URL =
  '/assets/aistudio/Pourquoi_laisser_tout_son_argent_sur_son_compte_courant_est_rarement_une_bonne_strate_gie_260375d2.mp4';
export const REEL_EDU_VIDEO_URL =
  '/assets/aistudio/emerys-conseil-reel-2-education-financiere_ba65b6bc.mp4';

// Exact brand palette sampled from post_9ddbb19d.png
export const EMERYS_GREEN_BRAND = {
  bg: '#153D30',
  bgDeep: '#103126',
  ink: '#F7F6F2',
  accent: '#C4A25B',
  highlightBg: 'rgba(196, 162, 91, 0.24)',
  warn: '#E57A63',
  muted: '#A9BCB4',
  divider: 'rgba(247, 246, 242, 0.20)',
};

export const REEL3_DURATION = 53.5;
export const REEL2_DURATION = 65.45;
export const REEL_EDU_DURATION = 44.071;
export const REEL1_DURATION = 22.634;

export const REEL3_SCENES: ReelScene[] = [
  {
    id: 'rr-1',
    index: 1,
    title: 'Dormir sur son compte : sans risque ?',
    startTime: 0.0,
    endTime: 5.2,
    text: "Tu penses que laisser ton argent dormir sur ton compte bancaire, c'est sans risque ? Pas forcément.",
    highlights: ['dormir', 'sans risque', 'Pas forcément'],
    cues: [
      {
        startTime: 0.1,
        endTime: 2.35,
        text: 'Tu penses que laisser ton argent dormir',
        highlights: ['dormir'],
      },
      {
        startTime: 2.35,
        endTime: 3.95,
        text: "sur ton compte bancaire, c'est sans risque ?",
        highlights: ['sans risque'],
      },
      {
        startTime: 4.0,
        endTime: 5.15,
        text: 'Pas forcément.',
        highlights: ['Pas forcément'],
      },
    ],
    motif: 'sleeping_account_risk',
    captionLabel: 'Question',
  },
  {
    id: 'rr-2',
    index: 2,
    title: 'Définition de l’inflation',
    startTime: 5.2,
    endTime: 9.0,
    text: "L'inflation, c'est l'augmentation générale des prix des biens et des services.",
    highlights: ["L'inflation", 'augmentation générale'],
    cues: [
      {
        startTime: 5.25,
        endTime: 7.15,
        text: "L'inflation, c'est l'augmentation générale",
        highlights: ["L'inflation"],
      },
      {
        startTime: 7.15,
        endTime: 8.95,
        text: 'des prix des biens et des services.',
        highlights: ['prix'],
      },
    ],
    motif: 'inflation_prices_rise',
    captionLabel: 'Inflation',
  },
  {
    id: 'rr-3',
    index: 3,
    title: '10 000 € sans intérêt',
    startTime: 9.0,
    endTime: 13.8,
    text: 'Imaginons que tu possèdes 10 000 € sur ton compte qui ne te rapporte aucun intérêt.',
    highlights: ['10 000 €', 'aucun intérêt'],
    cues: [
      {
        startTime: 9.05,
        endTime: 11.45,
        text: 'Imaginons que tu possèdes 10 000 € sur ton compte',
        highlights: ['10 000 €'],
      },
      {
        startTime: 11.45,
        endTime: 13.75,
        text: 'qui ne te rapporte aucun intérêt.',
        highlights: ['aucun intérêt'],
      },
    ],
    motif: 'ten_k_zero_interest',
    captionLabel: 'Exemple',
  },
  {
    id: 'rr-4',
    index: 4,
    title: 'Inflation à 3 % par an',
    startTime: 13.8,
    endTime: 18.6,
    text: "Si l'inflation est de 3 % par an, les prix augmentent en moyenne de 3 %.",
    highlights: ['3 % par an', 'augmentent'],
    cues: [
      {
        startTime: 13.9,
        endTime: 16.25,
        text: "Si l'inflation est de 3 % par an,",
        highlights: ['3 % par an'],
      },
      {
        startTime: 16.25,
        endTime: 18.55,
        text: 'les prix augmentent en moyenne de 3 %.',
        highlights: ['3 %'],
      },
    ],
    motif: 'inflation_three_percent',
    captionLabel: '+3 % / an',
  },
  {
    id: 'rr-5',
    index: 5,
    title: 'Pouvoir d’achat en baisse',
    startTime: 18.6,
    endTime: 23.0,
    text: "Tes 10 000 € sont toujours là, mais leur pouvoir d'achat diminue.",
    highlights: ['10 000 €', "pouvoir d'achat diminue"],
    cues: [
      {
        startTime: 18.75,
        endTime: 20.65,
        text: 'Tes 10 000 € sont toujours là,',
        highlights: ['10 000 €'],
      },
      {
        startTime: 20.65,
        endTime: 22.9,
        text: "mais leur pouvoir d'achat diminue.",
        highlights: ["pouvoir d'achat"],
      },
    ],
    motif: 'shrinking_basket',
    captionLabel: 'Érosion',
  },
  {
    id: 'rr-6',
    index: 6,
    title: 'Comparer rendement et inflation',
    startTime: 23.0,
    endTime: 32.4,
    text: "Et attention, ce phénomène ne concerne pas uniquement les comptes courants. Même lorsque ton épargne est rémunérée, il faut comparer le rendement obtenu avec l'inflation.",
    highlights: ['pas uniquement', 'comparer le rendement', "l'inflation"],
    cues: [
      {
        startTime: 23.1,
        endTime: 26.8,
        text: 'Et attention, ce phénomène ne concerne pas uniquement les comptes courants.',
        highlights: ['attention', 'pas uniquement'],
      },
      {
        startTime: 26.95,
        endTime: 29.35,
        text: 'Même lorsque ton épargne est rémunérée,',
        highlights: ['rémunérée'],
      },
      {
        startTime: 29.35,
        endTime: 32.3,
        text: "il faut comparer le rendement obtenu avec l'inflation.",
        highlights: ['rendement', "l'inflation"],
      },
    ],
    motif: 'yield_vs_inflation',
    captionLabel: 'Point clé',
  },
  {
    id: 'rr-7',
    index: 7,
    title: 'Rendement réel négatif (2 % vs 3 %)',
    startTime: 32.4,
    endTime: 42.9,
    text: "Par exemple, si ton placement rapporte 2 % alors que l'inflation est de 3 %, ton rendement réel est négatif, avant même de tenir compte d'une éventuelle fiscalité.",
    highlights: ['2 %', '3 %', 'rendement réel est négatif', 'fiscalité'],
    cues: [
      {
        startTime: 32.5,
        endTime: 35.15,
        text: 'Par exemple, si ton placement rapporte 2 %',
        highlights: ['2 %'],
      },
      {
        startTime: 35.15,
        endTime: 37.55,
        text: "alors que l'inflation est de 3 %,",
        highlights: ['3 %'],
      },
      {
        startTime: 37.65,
        endTime: 39.85,
        text: 'ton rendement réel est négatif,',
        highlights: ['rendement réel', 'négatif'],
      },
      {
        startTime: 39.85,
        endTime: 42.8,
        text: "avant même de tenir compte d'une éventuelle fiscalité.",
        highlights: ['fiscalité'],
      },
    ],
    motif: 'negative_real_yield',
    captionLabel: 'Calcul réel',
  },
  {
    id: 'rr-8',
    index: 8,
    title: 'Chez Émerys · Abonne-toi',
    startTime: 42.9,
    endTime: REEL3_DURATION,
    text: 'Chez Émerys, notre objectif est de rendre ces mécanismes accessibles à tous. Abonne-toi pour développer ta culture financière et apprendre à mieux comprendre ton patrimoine.',
    highlights: ['Émerys', 'accessibles à tous', 'culture financière', 'patrimoine'],
    cues: [
      {
        startTime: 43.0,
        endTime: 45.45,
        text: 'Chez Émerys, notre objectif est de rendre',
        highlights: ['Émerys'],
      },
      {
        startTime: 45.45,
        endTime: 47.7,
        text: 'ces mécanismes accessibles à tous.',
        highlights: ['accessibles à tous'],
      },
      {
        startTime: 47.95,
        endTime: 50.65,
        text: 'Abonne-toi pour développer ta culture financière',
        highlights: ['culture financière'],
      },
      {
        startTime: 50.65,
        endTime: 53.4,
        text: 'et apprendre à mieux comprendre ton patrimoine.',
        highlights: ['patrimoine'],
      },
    ],
    motif: 'emerys_subscribe_outro',
    captionLabel: 'Émerys Conseil',
  },
];

export const REEL2_SCENES: ReelScene[] = [
  {
    id: 'cc-1',
    index: 1,
    title: 'L’illusion de sécurité',
    startTime: 0.0,
    endTime: 4.9,
    text: "Tu as peut-être plusieurs milliers d'euros sur ton compte courant et tu penses que ton argent est en sécurité ?",
    highlights: ['compte courant', 'en sécurité'],
    cues: [
      {
        startTime: 0.22,
        endTime: 2.62,
        text: "Tu as peut-être plusieurs milliers d'euros sur ton compte courant",
        highlights: ['compte courant'],
      },
      {
        startTime: 2.62,
        endTime: 4.85,
        text: 'et tu penses que ton argent est en sécurité ?',
        highlights: ['en sécurité'],
      },
    ],
    motif: 'bank_vault_question',
    captionLabel: 'Constat',
  },
  {
    id: 'cc-2',
    index: 2,
    title: 'Le vrai problème',
    startTime: 4.9,
    endTime: 11.6,
    text: "Attention : laisser de l'argent sur son compte courant n'est pas forcément mauvais. Le problème, c'est d'y laisser toute son épargne.",
    highlights: ['compte courant', 'toute son épargne'],
    cues: [
      {
        startTime: 5.0,
        endTime: 7.05,
        text: "Attention : laisser de l'argent sur son compte courant",
        highlights: ['compte courant'],
      },
      {
        startTime: 7.05,
        endTime: 8.65,
        text: "n'est pas forcément mauvais.",
        highlights: [],
      },
      {
        startTime: 8.8,
        endTime: 11.45,
        text: "Le problème, c'est d'y laisser toute son épargne.",
        highlights: ['toute son épargne'],
      },
    ],
    motif: 'split_savings',
    captionLabel: 'Nuance clé',
  },
  {
    id: 'cc-3',
    index: 3,
    title: '0 % d’intérêt',
    startTime: 11.6,
    endTime: 18.1,
    text: "Pourquoi ? Premièrement, ton argent ne te rapporte généralement aucun intérêt. Tes 5 000 € restent 5 000 €.",
    highlights: ['aucun intérêt', '5 000 €'],
    cues: [
      {
        startTime: 11.84,
        endTime: 13.75,
        text: 'Pourquoi ? Premièrement, ton argent',
        highlights: ['Premièrement'],
      },
      {
        startTime: 13.75,
        endTime: 15.82,
        text: 'ne te rapporte généralement aucun intérêt.',
        highlights: ['aucun intérêt'],
      },
      {
        startTime: 15.94,
        endTime: 18.1,
        text: 'Tes 5 000 € restent 5 000 €.',
        highlights: ['5 000 €'],
      },
    ],
    motif: 'flat_zero_interest',
    captionLabel: 'Raison 01',
  },
  {
    id: 'cc-4',
    index: 4,
    title: 'L’effet de l’inflation',
    startTime: 18.1,
    endTime: 26.4,
    text: "Mais pendant ce temps, les prix augmentent. C'est ce qu'on appelle l'inflation. Ton argent conserve sa valeur affichée, mais perd progressivement de son pouvoir d'achat.",
    highlights: ['les prix augmentent', "l'inflation", "pouvoir d'achat"],
    cues: [
      {
        startTime: 18.12,
        endTime: 19.86,
        text: 'Mais pendant ce temps, les prix augmentent.',
        highlights: ['les prix augmentent'],
      },
      {
        startTime: 20.06,
        endTime: 21.62,
        text: "C'est ce qu'on appelle l'inflation.",
        highlights: ["l'inflation"],
      },
      {
        startTime: 21.74,
        endTime: 23.84,
        text: 'Ton argent conserve sa valeur affichée,',
        highlights: ['valeur affichée'],
      },
      {
        startTime: 23.96,
        endTime: 26.38,
        text: "mais perd progressivement de son pouvoir d'achat.",
        highlights: ["pouvoir d'achat"],
      },
    ],
    motif: 'inflation_erosion',
    captionLabel: 'Inflation',
  },
  {
    id: 'cc-5',
    index: 5,
    title: 'Exemple : 10 000 € à 3 %',
    startTime: 26.4,
    endTime: 37.2,
    text: "Prenons un exemple simple. Imaginons que tu possèdes 10 000 € et que l'inflation soit de 3 % par an. Au bout d'un an, il te faudra environ 10 300 € pour acheter les mêmes biens et services.",
    highlights: ['10 000 €', '3 %', '10 300 €'],
    cues: [
      {
        startTime: 26.42,
        endTime: 29.35,
        text: 'Prenons un exemple simple : imaginons que tu possèdes 10 000 €',
        highlights: ['10 000 €'],
      },
      {
        startTime: 29.35,
        endTime: 31.9,
        text: "et que l'inflation soit de 3 % par an.",
        highlights: ['3 %'],
      },
      {
        startTime: 31.92,
        endTime: 34.75,
        text: "Au bout d'un an, il te faudra environ 10 300 €",
        highlights: ['10 300 €'],
      },
      {
        startTime: 34.75,
        endTime: 37.14,
        text: 'pour acheter les mêmes biens et services.',
        highlights: ['mêmes biens'],
      },
    ],
    motif: 'ten_k_example',
    captionLabel: 'Exemple chiffré',
  },
  {
    id: 'cc-6',
    index: 6,
    title: 'Moins de pouvoir d’achat',
    startTime: 37.2,
    endTime: 41.4,
    text: "Tes 10 000 € n'ont pas disparu, mais ils permettent d'acheter moins de choses.",
    highlights: ['10 000 €', 'moins de choses'],
    cues: [
      {
        startTime: 37.36,
        endTime: 39.14,
        text: "Tes 10 000 € n'ont pas disparu,",
        highlights: ['10 000 €'],
      },
      {
        startTime: 39.32,
        endTime: 41.28,
        text: "mais ils permettent d'acheter moins de choses.",
        highlights: ['moins de choses'],
      },
    ],
    motif: 'shrinking_basket',
    captionLabel: 'Impact réel',
  },
  {
    id: 'cc-7',
    index: 7,
    title: 'Mieux rémunérer son épargne',
    startTime: 41.4,
    endTime: 51.1,
    text: "Deuxièmement, tu passes potentiellement à côté de solutions qui pourraient mieux rémunérer ton épargne, selon tes besoins, ton horizon de placement et les risques que tu acceptes de prendre.",
    highlights: ['mieux rémunérer', 'besoins', 'horizon', 'risques'],
    cues: [
      {
        startTime: 41.58,
        endTime: 44.35,
        text: 'Deuxièmement, tu passes potentiellement à côté de solutions',
        highlights: ['Deuxièmement'],
      },
      {
        startTime: 44.35,
        endTime: 46.8,
        text: 'qui pourraient mieux rémunérer ton épargne,',
        highlights: ['mieux rémunérer'],
      },
      {
        startTime: 46.96,
        endTime: 49.02,
        text: 'selon tes besoins, ton horizon de placement',
        highlights: ['besoins', 'horizon'],
      },
      {
        startTime: 49.02,
        endTime: 51.08,
        text: 'et les risques que tu acceptes de prendre.',
        highlights: ['risques'],
      },
    ],
    motif: 'three_criteria',
    captionLabel: 'Raison 02',
  },
  {
    id: 'cc-8',
    index: 8,
    title: 'Garder une épargne disponible',
    startTime: 51.1,
    endTime: 57.6,
    text: "L'objectif n'est pas d'investir tout ton argent. Garde une épargne disponible pour les imprévus et tes dépenses à venir.",
    highlights: ['épargne disponible', 'imprévus'],
    cues: [
      {
        startTime: 51.26,
        endTime: 54.0,
        text: "L'objectif n'est pas d'investir tout ton argent.",
        highlights: ['tout ton argent'],
      },
      {
        startTime: 54.02,
        endTime: 57.58,
        text: 'Garde une épargne disponible pour les imprévus et tes dépenses à venir.',
        highlights: ['épargne disponible', 'imprévus'],
      },
    ],
    motif: 'safety_cushion',
    captionLabel: 'Équilibre',
  },
  {
    id: 'cc-9',
    index: 9,
    title: 'Donner un rôle à son argent',
    startTime: 57.6,
    endTime: REEL2_DURATION,
    text: "Mais pour le reste, prends le temps de réfléchir à la meilleure façon de le placer. Ton argent doit avoir un rôle, pas simplement dormir sur ton compte.",
    highlights: ['meilleure façon', 'avoir un rôle'],
    cues: [
      {
        startTime: 57.62,
        endTime: 61.48,
        text: 'Mais pour le reste, prends le temps de réfléchir à la meilleure façon de le placer.',
        highlights: ['meilleure façon'],
      },
      {
        startTime: 61.48,
        endTime: 62.94,
        text: 'Ton argent doit avoir un rôle,',
        highlights: ['avoir un rôle'],
      },
      {
        startTime: 63.1,
        endTime: 65.25,
        text: 'pas simplement dormir sur ton compte.',
        highlights: ['dormir'],
      },
    ],
    motif: 'money_working',
    captionLabel: 'Conclusion',
  },
];

export const REEL1_SCENES: ReelScene[] = [
  {
    id: 'scene-1',
    index: 1,
    title: 'Argent ou temps',
    startTime: 0.0,
    endTime: 3.6,
    text: "Investir tôt n'est pas une question d'argent, mais de temps.",
    highlights: ['de temps'],
    cues: [
      {
        startTime: 0.1,
        endTime: 3.55,
        text: "Investir tôt n'est pas une question d'argent, mais de temps.",
        highlights: ['de temps'],
      },
    ],
    motif: 'hourglass',
    captionLabel: 'Principe 01',
  },
  {
    id: 'scene-2',
    index: 2,
    title: 'Effet du temps',
    startTime: 3.6,
    endTime: 6.6,
    text: 'Plus tu commences tôt, plus le temps travaille pour toi.',
    highlights: ['travaille pour toi'],
    cues: [
      {
        startTime: 3.65,
        endTime: 6.55,
        text: 'Plus tu commences tôt, plus le temps travaille pour toi.',
        highlights: ['travaille pour toi'],
      },
    ],
    motif: 'compound_curve',
    captionLabel: 'Principe 02',
  },
  {
    id: 'scene-3',
    index: 3,
    title: 'Les trois piliers',
    startTime: 6.6,
    endTime: 11.5,
    text: "Pas besoin de grosse somme. Ce qui fait la différence, c'est la régularité, la compréhension et la discipline.",
    highlights: ['régularité', 'compréhension', 'discipline'],
    cues: [
      {
        startTime: 6.65,
        endTime: 8.4,
        text: 'Pas besoin de grosse somme.',
        highlights: ['grosse somme'],
      },
      {
        startTime: 8.4,
        endTime: 11.45,
        text: "Ce qui fait la différence, c'est la régularité, la compréhension et la discipline.",
        highlights: ['régularité', 'compréhension', 'discipline'],
      },
    ],
    motif: 'three_pillars',
    captionLabel: 'Principe 03',
  },
  {
    id: 'scene-4',
    index: 4,
    title: 'Le piège de l’attente',
    startTime: 11.5,
    endTime: 15.4,
    text: "Attendre « d'avoir plus » est souvent la plus grosse erreur.",
    highlights: ['plus grosse erreur'],
    cues: [
      {
        startTime: 11.55,
        endTime: 15.35,
        text: "Attendre « d'avoir plus » est souvent la plus grosse erreur.",
        highlights: ['plus grosse erreur'],
      },
    ],
    motif: 'waiting_mistake',
    captionLabel: 'Principe 04',
  },
  {
    id: 'scene-5',
    index: 5,
    title: 'Agir maintenant',
    startTime: 15.4,
    endTime: REEL1_DURATION,
    text: "Le meilleur moment pour comprendre la finance, c'était hier. Le deuxième meilleur moment, c'est maintenant.",
    highlights: ['hier', 'maintenant'],
    cues: [
      {
        startTime: 15.45,
        endTime: 19.0,
        text: "Le meilleur moment pour comprendre la finance, c'était hier.",
        highlights: ['hier'],
      },
      {
        startTime: 19.0,
        endTime: 22.5,
        text: "Le deuxième meilleur moment, c'est maintenant.",
        highlights: ['maintenant'],
      },
    ],
    motif: 'now_timeline',
    captionLabel: 'Conclusion',
  },
];

export const REEL_EDU_SCENES: ReelScene[] = [
  {
    id: 'edu-1',
    index: 1,
    title: 'Réservé aux riches ?',
    startTime: 0.0,
    endTime: 3.4,
    text: "On pense souvent que placer son argent, c'est réservé aux riches.",
    highlights: ['placer son argent', 'réservé aux riches'],
    cues: [
      {
        startTime: 0.05,
        endTime: 1.9,
        text: 'On pense souvent que placer son argent,',
        highlights: ['placer son argent'],
      },
      {
        startTime: 1.9,
        endTime: 3.25,
        text: "c'est réservé aux riches.",
        highlights: ['réservé'],
      },
    ],
    motif: 'bank_vault_question',
    captionLabel: 'Idée reçue',
  },
  {
    id: 'edu-2',
    index: 2,
    title: 'Comprendre avant tout',
    startTime: 3.4,
    endTime: 7.3,
    text: "En réalité, c'est surtout réservé à ceux qui comprennent.",
    highlights: ['comprennent'],
    cues: [
      {
        startTime: 3.65,
        endTime: 5.4,
        text: "En réalité, c'est surtout réservé",
        highlights: ['En réalité'],
      },
      {
        startTime: 5.4,
        endTime: 6.95,
        text: 'à ceux qui comprennent.',
        highlights: ['comprennent'],
      },
    ],
    motif: 'three_criteria',
    captionLabel: 'Réalité',
  },
  {
    id: 'edu-3',
    index: 3,
    title: 'Pas besoin de grosses sommes',
    startTime: 7.3,
    endTime: 11.5,
    text: "Cette idée vient du fait qu'on associe l'investissement à de grosses sommes.",
    highlights: ["l'investissement", 'grosses sommes'],
    cues: [
      {
        startTime: 7.65,
        endTime: 9.45,
        text: "Cette idée vient du fait qu'on associe",
        highlights: [],
      },
      {
        startTime: 9.45,
        endTime: 11.25,
        text: "l'investissement à de grosses sommes.",
        highlights: ["l'investissement"],
      },
    ],
    motif: 'split_savings',
    captionLabel: 'Mythe',
  },
  {
    id: 'edu-4',
    index: 4,
    title: 'Protéger la valeur',
    startTime: 11.5,
    endTime: 20.1,
    text: "Mais placer son argent, ce n'est pas chercher à devenir riche du jour au lendemain. C'est chercher à ne pas laisser son argent perdre de la valeur avec le temps.",
    highlights: ['perdre de la valeur', 'le temps'],
    cues: [
      {
        startTime: 11.7,
        endTime: 13.7,
        text: "Mais placer son argent, ce n'est pas",
        highlights: ['placer son argent'],
      },
      {
        startTime: 13.7,
        endTime: 15.9,
        text: 'chercher à devenir riche du jour au lendemain.',
        highlights: [],
      },
      {
        startTime: 16.12,
        endTime: 18.0,
        text: "C'est chercher à ne pas laisser son argent",
        highlights: ['ne pas laisser'],
      },
      {
        startTime: 18.0,
        endTime: 20.05,
        text: 'perdre de la valeur avec le temps.',
        highlights: ['valeur', 'temps'],
      },
    ],
    motif: 'inflation_erosion',
    captionLabel: 'Objectif',
  },
  {
    id: 'edu-5',
    index: 5,
    title: 'Même de petites sommes',
    startTime: 20.1,
    endTime: 23.4,
    text: "Aujourd'hui, même de petites sommes peuvent être placées.",
    highlights: ['petites sommes', 'placées'],
    cues: [
      {
        startTime: 20.1,
        endTime: 21.8,
        text: "Aujourd'hui, même de petites sommes",
        highlights: ['petites sommes'],
      },
      {
        startTime: 21.8,
        endTime: 23.3,
        text: 'peuvent être placées.',
        highlights: ['placées'],
      },
    ],
    motif: 'safety_cushion',
    captionLabel: 'Accessibilité',
  },
  {
    id: 'edu-6',
    index: 6,
    title: 'Les 3 vrais moteurs',
    startTime: 23.4,
    endTime: 29.2,
    text: "Ce qui fait la différence, ce n'est pas le montant, c'est la régularité, le temps et la compréhension.",
    highlights: ['régularité', 'le temps', 'compréhension'],
    cues: [
      {
        startTime: 23.52,
        endTime: 25.95,
        text: "Ce qui fait la différence, ce n'est pas le montant,",
        highlights: ['différence'],
      },
      {
        startTime: 25.95,
        endTime: 29.08,
        text: "c'est la régularité, le temps et la compréhension.",
        highlights: ['régularité', 'temps', 'compréhension'],
      },
    ],
    motif: 'three_pillars',
    captionLabel: 'Méthode',
  },
  {
    id: 'edu-7',
    index: 7,
    title: 'Éviter le casino',
    startTime: 29.2,
    endTime: 36.9,
    text: "Attention, placer son argent ne veut pas dire suivre des promesses de rendement. Sans compréhension, investir devient du casino.",
    highlights: ['promesses de rendement', 'compréhension', 'casino'],
    cues: [
      {
        startTime: 29.4,
        endTime: 31.35,
        text: 'Attention, placer son argent ne veut pas dire',
        highlights: ['Attention'],
      },
      {
        startTime: 31.35,
        endTime: 33.42,
        text: 'suivre des promesses de rendement.',
        highlights: ['promesses'],
      },
      {
        startTime: 33.7,
        endTime: 35.15,
        text: 'Sans compréhension,',
        highlights: ['compréhension'],
      },
      {
        startTime: 35.15,
        endTime: 36.85,
        text: 'investir devient du casino.',
        highlights: ['casino'],
      },
    ],
    motif: 'waiting_mistake',
    captionLabel: 'Prudence',
  },
  {
    id: 'edu-8',
    index: 8,
    title: 'Éducation financière',
    startTime: 36.9,
    endTime: REEL_EDU_DURATION,
    text: "Placer son argent, ce n'est pas une question de richesse, c'est une question d'éducation financière. Suis Émerys Conseil pour comprendre davantage.",
    highlights: ["d'éducation financière", 'Émerys Conseil'],
    cues: [
      {
        startTime: 36.95,
        endTime: 39.2,
        text: "Placer son argent, ce n'est pas une question de richesse,",
        highlights: [],
      },
      {
        startTime: 39.2,
        endTime: 41.58,
        text: "c'est une question d'éducation financière.",
        highlights: ["d'éducation financière"],
      },
      {
        startTime: 41.82,
        endTime: 44.0,
        text: 'Suis Émerys Conseil pour comprendre davantage.',
        highlights: ['Émerys Conseil'],
      },
    ],
    motif: 'money_working',
    captionLabel: 'Conclusion',
  },
];

export const REEL_PROJECTS: Record<ReelProjectId, ReelProjectDefinition> = {
  rendement_reel: {
    id: 'rendement_reel',
    title: 'Laisser son argent dormir & Rendement réel face à l’inflation',
    shortTitle: 'Rendement réel & Inflation',
    sourceVideoUrl: null,
    sourceFileName: 'Vidéo importée (53.5s — Rendement réel & Inflation)',
    duration: REEL3_DURATION,
    initialPreviewTime: 38.8,
    defaultScenes: REEL3_SCENES,
    instagramCaption: `Tu penses que laisser ton argent dormir sur ton compte bancaire, c'est sans risque ? Pas forcément.

Avec une inflation à 3 % par an, tes 10 000 € restent affichés, mais leur pouvoir d'achat diminue.

Et attention : même lorsque ton épargne est rémunérée, il faut toujours comparer le rendement obtenu avec l'inflation. À 2 % de rendement pour 3 % d'inflation, ton rendement réel est négatif (avant même la fiscalité).

Chez Émerys Conseil, notre objectif est de rendre ces mécanismes accessibles à tous. Abonne-toi pour développer ta culture financière et mieux comprendre ton patrimoine.

— Émerys Conseil

#ÉmerysConseil #ÉducationFinancière #Inflation #RendementRéel #Épargne #GestionDePatrimoine #FinancePersonnelle`,
  },
  compte_courant: {
    id: 'compte_courant',
    title: 'Pourquoi laisser tout son argent sur son compte courant est rarement une bonne stratégie',
    shortTitle: 'Compte courant & Inflation',
    sourceVideoUrl: REEL2_VIDEO_URL,
    sourceFileName:
      'Pourquoi_laisser_tout_son_argent_sur_son_compte_courant_est_rarement_une_bonne_strate_gie_260375d2.mp4',
    duration: REEL2_DURATION,
    initialPreviewTime: 1.85,
    defaultScenes: REEL2_SCENES,
    instagramCaption: `Tu penses que ton argent est en sécurité sur ton compte courant ?

Laisser de l'argent sur son compte courant n'est pas forcément mauvais. Le vrai problème, c'est d'y laisser toute son épargne.

1. Ton compte courant ne rapporte généralement 0 % d'intérêt, pendant que l'inflation réduit progressivement ton pouvoir d'achat (à 3 % par an, 10 000 € ne suffisent plus pour acheter ce qui coûte désormais 10 300 €).
2. Tu passes potentiellement à côté de placements adaptés à tes besoins, ton horizon et ton profil de risque.

Garde une épargne disponible pour tes imprévus — et donne un vrai rôle au reste de ton argent.

— Émerys Conseil

#ÉmerysConseil #ÉducationFinancière #CompteCourant #Inflation #Épargne #GestionDePatrimoine #FinancePersonnelle`,
  },
  education_financiere: {
    id: 'education_financiere',
    title: 'Placer son argent — Une question d’éducation financière',
    shortTitle: 'Éducation financière',
    sourceVideoUrl: REEL_EDU_VIDEO_URL,
    sourceFileName: 'emerys-conseil-reel-2-education-financiere_ba65b6bc.mp4',
    duration: REEL_EDU_DURATION,
    initialPreviewTime: 2.4,
    defaultScenes: REEL_EDU_SCENES,
    instagramCaption: `On pense souvent que placer son argent, c'est réservé aux riches. En réalité, c'est surtout réservé à ceux qui comprennent.

Placer son argent, ce n'est pas chercher à devenir riche du jour au lendemain : c'est éviter de laisser son argent perdre de la valeur avec le temps.

Ce qui fait la différence : la régularité, le temps et la compréhension.

— Émerys Conseil

#ÉmerysConseil #ÉducationFinancière #Investissement #GestionDePatrimoine #FinancePersonnelle`,
  },
  investir_tot: {
    id: 'investir_tot',
    title: 'Investir tôt — Une question de temps',
    shortTitle: 'Investir tôt (Reel 1)',
    sourceVideoUrl: REEL1_VIDEO_URL,
    sourceFileName: 'reels__1_23dfd67d.mp4',
    duration: REEL1_DURATION,
    initialPreviewTime: 2.4,
    defaultScenes: REEL1_SCENES,
    instagramCaption: `Investir tôt n'est pas une question d'argent, mais de temps.

Plus vous commencez tôt, plus le temps travaille pour vous. Pas besoin de grosse somme : ce qui fait réellement la différence, c'est la régularité, la compréhension et la discipline.

Attendre « d'avoir plus » est souvent la plus grosse erreur.
Le meilleur moment pour comprendre la finance, c'était hier. Le deuxième meilleur moment, c'est maintenant.

— Émerys Conseil

#ÉmerysConseil #ÉducationFinancière #Investissement #GestionDePatrimoine #FinancePersonnelle #InvestirTôt`,
  },
};

export const DEFAULT_WHITEBOARD_SETTINGS: WhiteboardSettings = {
  version: 'white',
  background: 'pure_white',
  inkTheme: 'emerys',
  showPenNib: false,
  logoScale: 1.0,
  showLogo: true,
  showProgressBar: false,
  showSafeZone: false,
  handDrawnJitter: true,
  sfxEnabled: true,
  sfxVolume: 0.45,
};

export const INK_THEMES: Record<
  InkThemeId,
  {
    name: string;
    ink: string;
    accent: string;
    highlightBg: string;
    warn: string;
    muted: string;
  }
> = {
  emerys: {
    name: 'Émerys Émeraude',
    ink: '#171C1A',
    accent: '#0D4F3C',
    highlightBg: 'rgba(13, 79, 60, 0.14)',
    warn: '#B94A39',
    muted: '#6B7470',
  },
  graphite: {
    name: 'Encre Graphite',
    ink: '#1A1A1A',
    accent: '#2D3A35',
    highlightBg: 'rgba(45, 58, 53, 0.12)',
    warn: '#A84432',
    muted: '#737373',
  },
  navy: {
    name: 'Encre Minérale',
    ink: '#16202A',
    accent: '#1C4B68',
    highlightBg: 'rgba(28, 75, 104, 0.14)',
    warn: '#B94A39',
    muted: '#64748B',
  },
};

export const MOTIF_LABELS: Record<SketchMotif, { label: string; description: string }> = {
  // Reel 3 motifs — Rendement réel & Inflation
  sleeping_account_risk: {
    label: 'Compte endormi · Sans risque ?',
    description: 'Carte bancaire endormie (Zzz), mention « sans risque » barrée et bouclier',
  },
  inflation_prices_rise: {
    label: 'Hausse générale des prix',
    description: 'Courbe ascendante des prix avec étiquettes biens & services',
  },
  ten_k_zero_interest: {
    label: '10 000 € à 0 % d’intérêt',
    description: 'Cadre 10 000 € posé sur une ligne horizontale à 0 %',
  },
  inflation_three_percent: {
    label: 'Inflation +3 % / an',
    description: 'Escalier ascendant des prix +3 % par an avec flèche fine',
  },
  yield_vs_inflation: {
    label: 'Rendement vs Inflation',
    description: 'Balance fine comparant le rendement de l’épargne et l’inflation',
  },
  negative_real_yield: {
    label: '2 % − 3 % = Rendement négatif',
    description: 'Graphique comparatif 2 % vs 3 % mettant en évidence −1 % réel + fiscalité',
  },
  emerys_subscribe_outro: {
    label: 'Chez Émerys · S’abonner',
    description: 'Gemme Émerys, livre ouvert, flèche courbe et bouton S’abonner épuré',
  },
  // Reel 2 motifs
  bank_vault_question: {
    label: 'Compte & Sécurité ?',
    description: 'Carte bancaire, billets, bouclier de sécurité et point d’interrogation',
  },
  split_savings: {
    label: 'Dépenses vs Épargne',
    description: 'Compte courant validé pour le quotidien vs toute l’épargne bloquée',
  },
  flat_zero_interest: {
    label: 'Ligne plate 0 %',
    description: 'Graphique horizontal à 0 % montrant 5 000 € qui stagnent',
  },
  inflation_erosion: {
    label: 'Inflation & Pouvoir d’achat',
    description: 'Courbe des prix en hausse face au pouvoir d’achat qui baisse',
  },
  ten_k_example: {
    label: 'Schéma 10 000 € → 10 300 €',
    description: 'Calcul visuel +3 % par an sur 10 000 € avec écart de 300 €',
  },
  shrinking_basket: {
    label: 'Panier qui rétrécit',
    description: 'Même billet de 10 000 € mais panier de courses réduit',
  },
  three_criteria: {
    label: 'Besoins · Horizon · Risque',
    description: 'Trois icônes dessinées : boussole, calendrier et balance',
  },
  safety_cushion: {
    label: 'Épargne de précaution',
    description: 'Parapluie protecteur au-dessus d’une réserve liquide disponible',
  },
  money_working: {
    label: 'Réveiller son argent',
    description: 'Compte endormi barré vers une courbe en croissance + gemme Émerys',
  },
  // Reel 1 motifs
  hourglass: {
    label: 'Sablier & Temps',
    description: 'Billets barrés vers un sablier animé au trait',
  },
  compound_curve: {
    label: 'Courbe du temps',
    description: 'Courbe exponentielle dessinée et horloge en croissance',
  },
  three_pillars: {
    label: 'Les 3 piliers',
    description: 'Calendrier, ampoule ouverte et boussole cochés au marqueur',
  },
  waiting_mistake: {
    label: 'L’erreur d’attendre',
    description: 'Panneau « Plus tard » et opportunité entourée d’alerte',
  },
  now_timeline: {
    label: 'Hier → Maintenant',
    description: 'Ligne du temps et mot « Maintenant » surligné émeraude',
  },
};

export function buildFullTranscript(scenes: ReelScene[]): string {
  return scenes.map((s) => s.text.trim()).join(' ');
}

export function buildDefaultOmniPrompt(
  scenes: ReelScene[],
  version: VisualVersion = 'white',
  projectId: ReelProjectId = 'rendement_reel',
): string {
  const scriptLines = scenes
    .map((s, i) => `Scene ${i + 1}: "${s.text}"`)
    .join('\n');

  const isGreen = version === 'emerys_green';
  const bgInstruction = isGreen
    ? 'Create a refined vertical 9:16 Instagram Reel hand-drawn explainer video on Émerys Conseil’s signature deep forest green background (#153D30, matching the attached brand post). Keep the Émerys Conseil logo rendered in crisp pure white (#FFFFFF), sharp, and centered neatly at the top center of the frame throughout the entire video. A fine-tip crisp white ink pen (#F7F6F2) and warm champagne gold marker (#C4A25B) smoothly draw minimalist editorial sketches step by step in real time.'
    : 'Create a clean, refined vertical 9:16 Instagram Reel whiteboard explainer video on a crisp pure white paper background (#FFFFFF). Keep the attached Émerys Conseil logo fixed, sharp, and centered neatly at the top center of the frame throughout the entire video. An illustrator’s fine-tip dark charcoal ink pen (#171C1A) and deep emerald green marker (#0D4F3C) smoothly draw minimalist editorial sketches step by step in real time.';

  const visualSummary =
    projectId === 'rendement_reel'
      ? [
          'Visual sketch sequence:',
          '1) A minimalist sleeping bank card with "Zzz" and crossed-out italic "sans risque" next to a shield with a question mark.',
          '2) Rising price tags and a clean upward "+3 % / an" inflation staircase beside a flat "10 000 €" at 0% interest.',
          '3) A shrinking shopping basket showing reduced purchasing power.',
          '4) A minimalist comparison chart showing 2% savings yield below the 3% inflation threshold, revealing a negative "-1 % réel" real return before tax.',
          '5) Closing signature: faceted Émerys gem crest, open financial education book, and clean curved arrow pointing to "S’abonner".',
        ].join('\n')
      : projectId === 'compte_courant'
        ? [
            'Visual sketch sequence:',
            '1) A minimalist bank card and stack of banknotes next to a shield with a hand-drawn question mark.',
            '2) A flat 0% horizontal chart keeping "5 000 €" stagnant while a rising price arrow ("Inflation +3%/an") erodes a sketched shopping basket.',
            '3) A clean visual equation comparing "10 000 €" to "10 300 €" after one year.',
            '4) Three minimalist icons side by side: a compass (Besoins), a calendar (Horizon), and a balance scale (Risque).',
            '5) A protective umbrella over liquid emergency savings, followed by a crossed-out sleeping account transforming into a rising growth curve crowned by a faceted emerald gem.',
          ].join('\n')
        : [
            'Visual sketch sequence:',
            '1) A crossed-out stack of banknotes transforming via an arrow into an elegant hand-drawn hourglass with flowing sand.',
            '2) A hand-drawn rising compound growth curve climbing steadily upward with a small sketched clock.',
            '3) Three crisp minimalist icons drawn side by side — a checked calendar (Régularité), an open book with a lightbulb (Compréhension), and a precision compass (Discipline).',
            '4) A minimal timeline arrow moving from "Hier" to a bold highlighted "Maintenant" crowned with a clean faceted gem sketch.',
          ].join('\n');

  return [
    bgInstruction,
    visualSummary,
    'Minimalist luxury French wealth-advisory hand-drawn explainer aesthetic, clean line art, smooth progressive drawing animation, crisp French hand-lettered key figures, no clutter.',
    '',
    'French script to illustrate:',
    scriptLines,
  ].join('\n');
}
