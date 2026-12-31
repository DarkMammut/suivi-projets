import { tones, type Tone } from "./tones";

export type Column = { label: string; numeric?: boolean; tone?: Tone };

type Props = {
  columns: Column[];
  rows: { key: React.Key; cells: React.ReactNode[] }[];
  emptyLabel: string;
};

export function DataTable({ columns, rows, emptyLabel }: Props) {
  if (rows.length === 0) return <p className="text-sm text-muted">{emptyLabel}</p>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-line text-muted">
            {columns.map((column) => (
              <th key={column.label} scope="col" className={`p-2 ${column.numeric ? "text-right" : "text-left"}`}>
                {column.tone ? <span className={`inline-block rounded-full px-2 py-0.5 ${tones[column.tone].soft}`}>{column.label}</span> : column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key} className="border-b border-line last:border-0">
              {row.cells.map((cell, index) => (
                <td key={index} className={`p-2 align-top ${columns[index]?.numeric ? "whitespace-nowrap text-right tabular-nums" : ""}`}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
