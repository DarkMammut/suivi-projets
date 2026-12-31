// Sans texte ni `useParams` : ce fallback doit pouvoir être prérendu sur toutes les routes.
export function Loading() {
  return <p className="py-8 text-2xl" role="status" aria-busy="true">…</p>;
}
