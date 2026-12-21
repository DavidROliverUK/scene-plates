// A scene as plain HTML text: what a reader gets when nothing draws it (no JavaScript, a text-only fetch, an AI agent).
// The deck page puts this inside each <scene-plate>; the runtime replaces it with the drawing when it mounts.

import type { Spec } from './spec';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function sceneText(spec: Spec): string {
  const name = new Map(spec.nodes.map((n) => [n.id, n.label]));
  const groupOf = new Map<string, string>();
  for (const g of spec.groups ?? []) if (g.label) for (const id of g.contains) if (name.has(id)) groupOf.set(id, g.label);
  const parts = spec.nodes.map((n) => `<li>${esc(n.label)}${n.sub ? `: ${esc(n.sub)}` : ''}${groupOf.has(n.id) ? ` (in ${esc(groupOf.get(n.id)!)})` : ''}</li>`);
  const lines = (spec.edges ?? []).map((e) => `<li>${esc(name.get(e.from) ?? e.from)} to ${esc(name.get(e.to) ?? e.to)}${e.label ? `: ${esc(e.label)}` : ''}</li>`);
  const said = new Map((spec.callouts ?? []).map((c) => [c.id, c.text]));
  const steps = (spec.steps ?? []).filter((s) => s.caption || s.callout?.length)
    .map((s) => `<li>${esc([s.caption, ...(s.callout ?? []).map((id) => said.get(id))].filter(Boolean).join(' '))}</li>`);
  return [
    `<h2>${esc(spec.title)}</h2>`,
    spec.subtitle ? `<p>${esc(spec.subtitle)}</p>` : '',
    `<p>${esc(spec.description)}</p>`,
    steps.length ? `<h3>Steps</h3><ol>${steps.join('')}</ol>` : '',
    `<h3>Parts</h3><ul>${parts.join('')}</ul>`,
    lines.length ? `<h3>Connections</h3><ul>${lines.join('')}</ul>` : '',
  ].filter(Boolean).join('');
}
