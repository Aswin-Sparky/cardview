import type { ThemeCategory, ThemeDefinition } from '../types/index.js';

export class ThemeRegistry {
  private readonly themes = new Map<string, ThemeDefinition>();
  private readonly aliases = new Map<string, string>();

  register(theme: ThemeDefinition): void {
    const id = theme.id.toLowerCase();
    this.themes.set(id, theme);
    for (const alias of theme.aliases ?? []) {
      this.aliases.set(alias.toLowerCase(), id);
    }
  }

  registerMany(themes: ThemeDefinition[]): void {
    for (const theme of themes) {
      this.register(theme);
    }
  }

  get(id: string | undefined): ThemeDefinition | undefined {
    if (!id) return undefined;
    const key = id.trim().toLowerCase();
    const direct = this.themes.get(key);
    if (direct) return direct;
    const aliased = this.aliases.get(key);
    if (aliased) return this.themes.get(aliased);
    return undefined;
  }

  has(id: string): boolean {
    return this.get(id) !== undefined;
  }

  list(category?: ThemeCategory): ThemeDefinition[] {
    const all = Array.from(this.themes.values());
    if (!category) return all;
    return all.filter((t) => t.category === category);
  }

  categories(): Array<{ category: ThemeCategory; count: number }> {
    const counts = new Map<ThemeCategory, number>();
    for (const theme of this.themes.values()) {
      counts.set(theme.category, (counts.get(theme.category) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([category, count]) => ({ category, count }));
  }

  get size(): number {
    return this.themes.size;
  }
}

export const themeRegistry = new ThemeRegistry();
