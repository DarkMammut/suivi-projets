import type { Locale } from "@/lib/i18n";

// SVG plutôt qu'emoji : Windows n'affiche pas les drapeaux emoji.
export function Flag({ locale }: { locale: Locale }) {
  return (
    <svg className="h-3.5 w-[21px] shrink-0 rounded-[2px] ring-1 ring-black/10" viewBox="0 0 60 40" aria-hidden="true">
      {locale === "fr" ? (
        <>
          <rect width="20" height="40" fill="#002654" />
          <rect x="20" width="20" height="40" fill="#fff" />
          <rect x="40" width="20" height="40" fill="#ce1126" />
        </>
      ) : (
        <>
          <rect width="60" height="40" fill="#012169" />
          <path d="M0 0l60 40M60 0L0 40" stroke="#fff" strokeWidth="8" />
          <path d="M0 0l60 40M60 0L0 40" stroke="#c8102e" strokeWidth="3" />
          <path d="M30 0v40M0 20h60" stroke="#fff" strokeWidth="13" />
          <path d="M30 0v40M0 20h60" stroke="#c8102e" strokeWidth="8" />
        </>
      )}
    </svg>
  );
}
