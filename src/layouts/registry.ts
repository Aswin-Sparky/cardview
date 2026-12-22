import type { LayoutDefinition, LayoutMetadata } from '../types/index.js';

export class LayoutRegistry {
  private readonly layouts = new Map<string, LayoutDefinition>();
  private readonly aliases = new Map<string, string>();

  register(layout: LayoutDefinition): void {
    const id = layout.id.toLowerCase();
    this.layouts.set(id, layout);
    for (const alias of layout.aliases ?? []) {
      this.aliases.set(alias.toLowerCase(), id);
    }
  }

  registerMany(layouts: LayoutDefinition[]): void {
    for (const layout of layouts) {
      this.register(layout);
    }
  }

  get(id: string | undefined): LayoutDefinition | undefined {
    if (!id) return undefined;
    const key = id.trim().toLowerCase();
    return this.layouts.get(key) ?? this.layouts.get(this.aliases.get(key) ?? '');
  }

  has(id: string): boolean {
    return this.get(id) !== undefined;
  }

  list(): LayoutMetadata[] {
    return Array.from(this.layouts.values()).map(({ render: _render, ...meta }) => meta);
  }

  get size(): number {
    return this.layouts.size;
  }
}

export const layoutRegistry = new LayoutRegistry();
