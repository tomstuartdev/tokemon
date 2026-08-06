type Props = {
  columns: string[];
  rows: string[][];
  caption?: string;
};

export function DataTable({ columns, rows, caption }: Props) {
  return (
    <div className="overflow-x-auto rounded-xl border border-hairline bg-surface">
      <table className="w-full min-w-[560px] border-collapse text-left text-sm">
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        <thead>
          <tr className="border-b border-hairline bg-surface-alt">
            {columns.map((col) => (
              <th
                key={col}
                scope="col"
                className="px-4 py-3 font-mono text-[10px] font-semibold uppercase tracking-widest text-secondary"
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr
              key={i}
              className="border-b border-hairline last:border-b-0"
            >
              {row.map((cell, j) => (
                <td
                  key={j}
                  className={`px-4 py-3 text-secondary ${
                    j === 0 ? "font-semibold text-primary" : ""
                  }`}
                >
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
