import { getDatabase } from "@/lib/data";
import { resolveLocale } from "@/lib/i18n";
import { UsersScene } from "@/scenes/users-scene";

export default async function Page({ params }: PageProps<"/[lang]/admin/utilisateurs">) {
  const { t } = await resolveLocale(params);
  return <UsersScene db={await getDatabase()} t={t} />;
}
