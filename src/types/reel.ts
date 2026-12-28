export type SketchMotif =
  // Reel 3 — Rendement réel & Inflation (newly uploaded 53.5s video)
  | 'sleeping_account_risk'
  | 'inflation_prices_rise'
  | 'ten_k_zero_interest'
  | 'inflation_three_percent'
  | 'yield_vs_inflation'
  | 'negative_real_yield'
  | 'emerys_subscribe_outro'
  // Reel 2 — Compte courant & Inflation
  | 'bank_vault_question'
  | 'split_savings'
  | 'flat_zero_interest'
  | 'inflation_erosion'
  | 'ten_k_example'
  | 'shrinking_basket'
  | 'three_criteria'
  | 'safety_cushion'
  | 'money_working'
  // Reel 1 — Investir tôt
  | 'hourglass'
  | 'compound_curve'
  | 'three_pillars'
  | 'waiting_mistake'
  | 'now_timeline';

export type InkThemeId = 'emerys' | 'graphite' | 'navy';

export type VisualVersion = 'white' | 'emerys_green';

export type ReelProjectId =
  | 'rendement_reel'
  | 'compte_courant'
  | 'education_financiere'
  | 'investir_tot';

export interface CaptionCue {
  startTime: number;
  endTime: number;
  text: string;
  highlights?: string[];
}

export interface ReelScene {
  id: string;
  index: number;
  title: string;
  startTime: number;
  endTime: number;
  text: string;
  highlights: string[];
  cues?: CaptionCue[];
  motif: SketchMotif;
  captionLabel: string;
}

export interface ReelProjectDefinition {
  id: ReelProjectId;
  title: string;
  shortTitle: string;
  sourceVideoUrl: string | null;
  sourceFileName: string;
  duration: number;
  initialPreviewTime: number;
  defaultScenes: ReelScene[];
  instagramCaption: string;
}

export interface WhiteboardSettings {
  version: VisualVersion;
  background: 'pure_white' | 'paper_grain';
  inkTheme: InkThemeId;
  showPenNib: boolean;
  logoScale: number; // 0.75 to 1.3
  showLogo: boolean;
  showProgressBar: boolean;
  showSafeZone: boolean;
  handDrawnJitter: boolean;
  sfxEnabled: boolean;
  sfxVolume: number; // 0 to 1
}

export interface GeneratedAiClip {
  id: string;
  interactionId: string;
  videoUrl: string;
  mimeType: string;
  aspectRatio: '9:16' | '16:9';
  duration: string;
  resolution: string;
  prompt: string;
  label: string;
  version: VisualVersion;
  createdAt: string;
}

export type WorkspaceTab = 'whiteboard' | 'ai_video' | 'script' | 'source';

export type StageMode = 'whiteboard' | 'compare' | 'ai_video' | 'source';
