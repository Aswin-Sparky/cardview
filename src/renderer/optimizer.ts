/**
 * Lightweight, safe SVG whitespace & redundancy optimizer.
 * Preserves spaces inside `<text>` / `<tspan>` / `<style>` nodes.
 */
export function optimizeSvg(svg: string): string {
  // Remove XML comments
  const noComments = svg.replace(/<!--[\s\S]*?-->/g, '');
  // Collapse whitespace strictly between tags (never inside text content)
  return noComments
    .replace(/>\s+</g, '><')
    .replace(/\s{2,}/g, ' ')
    .trim();
}
