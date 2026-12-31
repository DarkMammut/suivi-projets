export type Field = {
  name: string;
  label: string;
  type?: "text" | "number" | "date" | "file" | "password" | "textarea" | "select";
  options?: { value: string; label: string }[];
  defaultValue?: string | number;
};

type Props = { fields: Field[]; notice: string; submitLabel: string };

/** Formulaire de maquette : désactivé tant que l'enregistrement n'existe pas. */
export function DemoForm({ fields, notice, submitLabel }: Props) {
  return (
    <form>
      <p className="notice">{notice}</p>
      <fieldset disabled className="grid gap-3 sm:grid-cols-2">
        {fields.map((field) => (
          <label key={field.name} className={`flex flex-col gap-1 text-sm font-bold ${field.type === "textarea" ? "sm:col-span-2" : ""}`}>
            {field.label}
            {field.type === "select" ? (
              <select className="field" name={field.name} defaultValue={field.defaultValue}>
                {field.options?.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            ) : field.type === "textarea" ? (
              <textarea className="field" name={field.name} rows={3} defaultValue={field.defaultValue} />
            ) : (
              <input className="field" name={field.name} type={field.type ?? "text"} step={field.type === "number" ? "any" : undefined} defaultValue={field.defaultValue} />
            )}
          </label>
        ))}
        <div className="sm:col-span-2">
          <button type="submit" className="button">{submitLabel}</button>
        </div>
      </fieldset>
    </form>
  );
}

export const options = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));
