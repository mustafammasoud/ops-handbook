import type { CollectionEntry } from 'astro:content';
import { subfolderLabel, compareSubfolders } from './subfolders';

/** One group per folder inside a tool, so a tool page and a single-tool area page match. */
export function toolSections(area: string, tool: string, docs: CollectionEntry<'docs'>[]) {
  const direct = docs.filter((d) => d.id.split('/').length <= 3);
  const bySub = new Map<string, typeof docs>();
  for (const d of docs) {
    const parts = d.id.split('/');
    if (parts.length >= 4) bySub.set(parts[2], [...(bySub.get(parts[2]) ?? []), d]);
  }
  return [
    ...(direct.length ? [{ label: bySub.size ? 'General' : 'Topics', docs: direct }] : []),
    ...[...bySub.keys()]
      .sort((a, b) => compareSubfolders(area, tool, a, b))
      .map((sub) => ({ label: subfolderLabel(area, tool, sub), docs: bySub.get(sub)! })),
  ];
}
