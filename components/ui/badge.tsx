const tones = {
  neutral: "bg-slate-100 text-slate-700",
  info: "bg-blue-100 text-blue-800",
  success: "bg-emerald-100 text-emerald-800",
  warning: "bg-amber-100 text-amber-900",
  danger: "bg-red-100 text-red-800",
};

const statusTones: Record<string, keyof typeof tones> = {
  a_venir: "neutral",
  en_cours: "info",
  termine: "success",
  suspendu: "warning",
  abandonne: "danger",
  recu: "info",
  retenu: "success",
  refuse: "danger",
  manquante: "warning",
  fournie: "success",
};

export function Badge({ status, label }: { status: string; label: string }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold ${tones[statusTones[status] ?? "neutral"]}`}>
      {label}
    </span>
  );
}
