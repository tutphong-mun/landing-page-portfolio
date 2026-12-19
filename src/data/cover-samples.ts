// Desktop material proofs. The regular leather picker and Story stay independent.
export const coverSamples = [
  { id: 'passport', name: 'Passport', color: 'Cobalt' },
  { id: 'grimoire', name: 'Grimoire', color: 'Oxblood' },
  { id: 'linen', name: 'Linen', color: 'Cobalt' },
  { id: 'thai-codex', name: 'Thai Codex', color: 'Ivory' },
  { id: 'industrial', name: 'Industrial', color: 'Silver' },
] as const;

export type CoverMaterial = typeof coverSamples[number]['id'];

export function previewMaterial(value: string | null) {
  return coverSamples.find(sample => sample.id === value)?.id;
}
