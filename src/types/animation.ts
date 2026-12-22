export type AnimationCategory = 'entrance' | 'ambient' | 'background' | 'accent' | 'effect';

export interface AnimationPreset {
  id: string;
  name: string;
  category: AnimationCategory;
  description: string;
  defaultDurationMs: number;
  isLoop: boolean;
  githubSupport: 'full' | 'partial' | 'limited';
  notes?: string;
}

export interface CompiledAnimation {
  id: string;
  css: string;
  defs: string[];
  overlays: string[];
  rootClass: string;
  borderClass: string;
  backgroundClass: string;
  avatarClass: string;
  titleClass: string;
  contentClass: string;
  accentClass: string;
  getSlotClass: (slot: string, index?: number) => string;
}
