import { getToday } from "@/lib/data";
import { getContract } from "@/lib/data/contract";
import { resolveLocale } from "@/lib/i18n";
import { ContractSummaryScene } from "@/scenes/contract-summary-scene";

export default async function Page({ params }: PageProps<"/[lang]/marches/[id]">) {
  const { lang, t } = await resolveLocale(params);
  const { db, contract } = await getContract(params);

  return <ContractSummaryScene db={db} contract={contract} today={await getToday()} lang={lang} t={t} />;
}
