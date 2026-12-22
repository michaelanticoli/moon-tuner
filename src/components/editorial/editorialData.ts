/**
 * Copy for the homepage "The System" band.
 *
 * Drawn from copy already on moontuner.xyz:
 *   - positioning: public/llms.txt
 *   - principles: src/pages/Manifesto.tsx
 * If either changes, mirror the change here. Navigation and catalogue data
 * live in src/data/siteMap.ts.
 */

export const ED_SYSTEM = {
  label: "The System",
  statement:
    "A lunar alignment system for tracking intention, energy, and momentum through the Moon's cycles.",
  supporting:
    "Reflective, non-deterministic — align with natural rhythms, not predictions. Moontuner is a framework for energetic accountability and self-sovereignty, built around the eight lunar phases and twelve zodiac signs: ninety-six configurations, read live from the sky.",
} as const;

/** The six working principles, from the Manifesto. */
export const ED_PRINCIPLES: ReadonlyArray<{ title: string; line: string }> = [
  { title: "Cyclical Over Linear", line: "Progress is a returning path that rises." },
  { title: "Rhythm Over Schedule", line: "Work with tempo rather than against the clock." },
  { title: "Awareness Over Achievement", line: "Attention is the practice." },
  { title: "Resonance Over Prescription", line: "The Moon suggests; you decide." },
  { title: "Integration Over Inspiration", line: "Companions for the whole cycle, not just the beginning." },
  { title: "Enchantment Over Optimization", line: "Not productivity culture in celestial costume." },
];
