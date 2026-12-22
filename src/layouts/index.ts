import { layoutRegistry } from './registry.js';
import { LAYOUT_BUILDERS } from './builders.js';
import type { LayoutDefinition, LayoutMetadata } from '../types/index.js';

layoutRegistry.registerMany(LAYOUT_BUILDERS);

export const DEFAULT_LAYOUT_ID = 'classic';

export function resolveLayout(id: string | undefined): LayoutDefinition {
  const found = layoutRegistry.get(id);
  if (found) return found;
  return layoutRegistry.get(DEFAULT_LAYOUT_ID)!;
}

export function listLayouts(): LayoutMetadata[] {
  return layoutRegistry.list();
}

export { layoutRegistry, LayoutRegistry } from './registry.js';
