import { getToday } from "@/lib/data";
import { getContract } from "@/lib/data/contract";
import { resolveLocale } from "@/lib/i18n";
import { ContractShell } from "@/scenes/contract-shell";

export default async function Layout({ children, params }: LayoutProps<"/[lang]/marches/[id]">) {
  const { lang, t } = await resolveLocale(params);
  const { db, contract } = await getContract(params);

  return (
    <ContractShell db={db} contract={contract} today={await getToday()} lang={lang} t={t}>
      {children}
    </ContractShell>
  );
}
