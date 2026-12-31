import { getToday } from "@/lib/data";
import { getContract } from "@/lib/data/contract";
import { resolveLocale } from "@/lib/i18n";
import { ContractLotsScene } from "@/scenes/contract-lots-scene";

export default async function Page({ params }: PageProps<"/[lang]/marches/[id]/lots">) {
  const { lang, t } = await resolveLocale(params);
  const { db, contract } = await getContract(params);

  return <ContractLotsScene db={db} contract={contract} today={await getToday()} lang={lang} t={t} />;
}
