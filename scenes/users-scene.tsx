import { DataTable } from "@/components/ui/data-table";
import { DemoForm, options, type Field } from "@/components/ui/demo-form";
import { Drawer } from "@/components/ui/drawer";
import { Card, PageContainer, PageHeader } from "@/components/ui/page";
import type { Database, Utilisateur } from "@/lib/data/types";
import type { Dictionary } from "@/lib/i18n";

export function UsersScene({ db, t }: { db: Database; t: Dictionary }) {
  const userFields = (user?: Utilisateur): Field[] => [
    { name: "nom", label: t.users.name, defaultValue: user?.nom },
    { name: "identifiant", label: t.users.identifier, defaultValue: user?.identifiant },
    { name: "mot_de_passe", label: t.users.password, type: "password" },
    { name: "role", label: t.users.role, type: "select", defaultValue: user?.role, options: options(t.roles) },
    { name: "actif", label: t.users.active, type: "select", defaultValue: user && !user.actif ? "non" : "oui", options: [{ value: "oui", label: t.users.yes }, { value: "non", label: t.users.no }] },
  ];

  return (
    <PageContainer>
      <PageHeader title={t.users.heading} />
      <Card
        actions={
          <Drawer title={t.users.add} closeLabel={t.common.close}>
            <DemoForm fields={userFields()} notice={t.demo} submitLabel={t.common.add} />
          </Drawer>
        }
      >
        <DataTable
          emptyLabel={t.common.none}
          columns={[{ label: t.users.name }, { label: t.users.identifier }, { label: t.users.role }, { label: t.users.rights }, { label: t.users.active }, { label: t.common.actions }]}
          rows={db.utilisateurs.map((user) => ({
            key: user.id,
            cells: [
              user.nom,
              user.identifiant,
              t.roles[user.role],
              t.roleRights[user.role],
              user.actif ? t.users.yes : t.users.no,
              <Drawer key="edit" title={`${t.common.edit} — ${user.nom}`} closeLabel={t.common.close} variant="icon">
                <DemoForm fields={userFields(user)} notice={t.demo} submitLabel={t.common.save} />
              </Drawer>,
            ],
          }))}
        />
      </Card>
    </PageContainer>
  );
}
