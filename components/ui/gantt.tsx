import Link from "next/link";
import { formatDate } from "@/lib/format";
import type { Dictionary, Locale } from "@/lib/i18n";
import { Icon } from "./icons";

export type GanttItem = { id: number; label: string; start: string | null; end: string | null; href?: string };

type Props = { items: GanttItem[]; today: string; lang: Locale; t: Dictionary };

const time = (date: string) => Date.parse(`${date}T00:00:00Z`);

/** Graduations au 1er du mois, espacées pour en afficher au plus sept. */
function monthTicks(min: number, max: number) {
  const start = new Date(min);
  const month = start.getUTCFullYear() * 12 + start.getUTCMonth();
  const end = new Date(max);
  const span = end.getUTCFullYear() * 12 + end.getUTCMonth() - month;
  const step = [1, 2, 3, 6, 12, 24].find((value) => span / value <= 7) ?? 60;
  const ticks: number[] = [];
  for (let m = (Math.floor(month / step) + 1) * step; Date.UTC(0, m) <= Date.UTC(0, month + span); m += step) {
    ticks.push(Date.UTC(Math.floor(m / 12), m % 12, 1));
  }
  return ticks;
}

function DateChip({ label, date, lang }: { label: string; date: string; lang: Locale }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md bg-brand-soft px-2 py-1 text-sm font-bold tabular-nums text-brand-dark">
      <Icon name="calendar" className="size-4" />
      <span className="sr-only">{label} : </span>
      <time dateTime={date}>{formatDate(date, lang)}</time>
    </span>
  );
}

const columns = "grid gap-2 lg:grid-cols-[14rem_8.5rem_minmax(0,1fr)_8.5rem] lg:items-center lg:gap-3";

export function Gantt({ items, today, lang, t }: Props) {
  const dated = items.flatMap((item) => (item.start && item.end ? [{ ...item, start: item.start, end: item.end }] : []));
  if (dated.length === 0) return <p className="text-sm text-muted">{t.common.none}</p>;

  const min = Math.min(...dated.map((item) => time(item.start)));
  const max = Math.max(...dated.map((item) => time(item.end)));
  const position = (value: number) => ((value - min) / Math.max(max - min, 1)) * 100;
  const now = time(today);
  const ticks = monthTicks(min, max).filter((tick) => position(tick) > 4 && position(tick) < 96);
  const monthFormat = new Intl.DateTimeFormat(lang, { month: "short", year: "numeric", timeZone: "UTC" });

  return (
    <div aria-label={t.gantt.label} role="group">
      <div className={`${columns} mb-2 hidden! lg:grid!`} aria-hidden="true">
        <span />
        <span className="text-xs font-bold uppercase text-muted">{t.common.startDate}</span>
        <div className="relative h-4 text-xs font-bold text-stone">
          {ticks.map((tick) => (
            <span key={tick} className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${position(tick)}%` }}>
              {monthFormat.format(tick)}
            </span>
          ))}
        </div>
        <span className="text-right text-xs font-bold uppercase text-muted">{t.common.endDate}</span>
      </div>
      <ul className="flex flex-col divide-y divide-line">
        {dated.map((item) => (
          <li key={item.id} className={`${columns} py-3 text-sm`}>
            <div>{item.href ? <Link className="link" href={item.href}>{item.label}</Link> : item.label}</div>
            <div><DateChip label={t.common.startDate} date={item.start} lang={lang} /></div>
            <div className="relative h-7 rounded-md bg-slate-100" aria-hidden="true">
              {ticks.map((tick) => (
                <div key={tick} className="absolute h-full w-px bg-slate-300" style={{ left: `${position(tick)}%` }} />
              ))}
              <div
                className="absolute top-1 h-5 rounded bg-brand"
                style={{
                  left: `${position(time(item.start))}%`,
                  width: `${Math.max(position(time(item.end)) - position(time(item.start)), 0.5)}%`,
                }}
              />
              {now >= min && now <= max && (
                <div className="absolute -inset-y-1 w-0.5 bg-orange-500" style={{ left: `${position(now)}%` }} />
              )}
            </div>
            <div className="lg:text-right"><DateChip label={t.common.endDate} date={item.end} lang={lang} /></div>
          </li>
        ))}
      </ul>
      <p className="mt-3 flex items-center gap-2 text-sm font-bold text-orange-700">
        <span className="h-4 w-0.5 bg-orange-500" aria-hidden="true" />
        {t.gantt.today} : {formatDate(today, lang)}
      </p>
    </div>
  );
}
