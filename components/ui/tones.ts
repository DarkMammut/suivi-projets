/** Une couleur par nature de montant, identique sur tous les écrans. */
export const tones = {
  budget: { tile: "border-violet-300 border-l-violet-500 bg-violet-100 text-violet-900", soft: "bg-violet-100 text-violet-900" },
  planned: { tile: "border-amber-300 border-l-amber-500 bg-amber-100 text-amber-900", soft: "bg-amber-100 text-amber-900" },
  contracted: { tile: "border-blue-300 border-l-blue-500 bg-blue-100 text-blue-900", soft: "bg-blue-100 text-blue-900" },
  paid: { tile: "border-emerald-300 border-l-emerald-500 bg-emerald-100 text-emerald-900", soft: "bg-emerald-100 text-emerald-900" },
  remaining: { tile: "border-pink-300 border-l-pink-500 bg-pink-100 text-pink-900", soft: "bg-pink-100 text-pink-900" },
  initial: { tile: "border-slate-300 border-l-slate-500 bg-slate-100 text-slate-800", soft: "bg-slate-100 text-slate-800" },
  amendment: { tile: "border-fuchsia-300 border-l-fuchsia-500 bg-fuchsia-100 text-fuchsia-900", soft: "bg-fuchsia-100 text-fuchsia-900" },
  guarantee: { tile: "border-teal-300 border-l-teal-500 bg-teal-100 text-teal-900", soft: "bg-teal-100 text-teal-900" },
};

export type Tone = keyof typeof tones;
