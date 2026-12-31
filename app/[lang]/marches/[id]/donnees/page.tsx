import { getContract } from "@/lib/data/contract";
import { resolveLocale } from "@/lib/i18n";
import { ContractDataScene } from "@/scenes/contract-data-scene";

export default async function Page({ params }: PageProps<"/[lang]/marches/[id]/donnees">) {
  const { lang, t } = await resolveLocale(params);
  const { db, contract } = await getContract(params);

  return <ContractDataScene db={db} contract={contract} lang={lang} t={t} />;
}
