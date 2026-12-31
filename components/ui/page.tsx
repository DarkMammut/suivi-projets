import { tones, type Tone } from "./tones";

export function PageContainer({ children }: { children: React.ReactNode }) {
  return <main className="flex flex-col gap-6 py-8">{children}</main>;
}

export function PageHeader({ title, subtitle, aside }: { title: string; subtitle?: string; aside?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-2 text-muted">{subtitle}</p>}
      </div>
      {aside}
    </div>
  );
}

export function Card({ title, actions, children }: { title?: string; actions?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-line bg-white p-5">
      {(title || actions) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          {title && <h2 className="text-lg font-bold">{title}</h2>}
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

type Stat = {
  label: string;
  value: string;
  tone: Tone;
  hint?: string;
  /** Met l'indication en pastille : rouge si dépassement, verte sinon. */
  over?: boolean;
};

export function Stats({ items }: { items: Stat[] }) {
  return (
    <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className={`rounded-xl border border-l-8 p-4 ${tones[item.tone].tile}`}>
          <dt className="text-sm font-bold">{item.label}</dt>
          <dd className="mt-1 text-2xl font-bold tabular-nums">{item.value}</dd>
          {item.hint && (
            <dd className={`mt-2 text-xs ${item.over === undefined ? "" : `inline-block rounded-full bg-white px-2 py-1 font-bold ${item.over ? "text-red-700" : "text-emerald-800"}`}`}>
              {item.over !== undefined && <span aria-hidden="true">{item.over ? "▲ " : "✓ "}</span>}
              {item.hint}
            </dd>
          )}
        </div>
      ))}
    </dl>
  );
}
