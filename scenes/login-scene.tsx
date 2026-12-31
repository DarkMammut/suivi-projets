import { DemoForm } from "@/components/ui/demo-form";
import { Card, PageContainer, PageHeader } from "@/components/ui/page";
import type { Dictionary } from "@/lib/i18n";

export function LoginScene({ t }: { t: Dictionary }) {
  return (
    <PageContainer>
      <div className="mx-auto flex w-full max-w-md flex-col gap-4">
        <PageHeader title={t.login.heading} subtitle={t.login.introduction} />
        <Card>
          <DemoForm
            notice={t.login.unavailable}
            submitLabel={t.login.submit}
            fields={[
              { name: "identifiant", label: t.login.identifier },
              { name: "mot_de_passe", label: t.login.password, type: "password" },
            ]}
          />
        </Card>
      </div>
    </PageContainer>
  );
}
