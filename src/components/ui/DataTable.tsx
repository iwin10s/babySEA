export interface DataTableColumn<Row> {
  key: string;
  header: React.ReactNode;
  render: (row: Row) => React.ReactNode;
  numeric?: boolean;
}

export function DataTable<Row extends { id: string }>({
  columns,
  rows,
}: {
  columns: DataTableColumn<Row>[];
  rows: Row[];
}) {
  return (
    <div className="overflow-x-auto rounded-md border border-hairline">
      <table className="w-full min-w-max border-collapse text-sm">
        <thead>
          <tr className="bg-marine text-white">
            {columns.map((col) => (
              <th key={col.key} className="px-4 py-2.5 text-left text-xs font-semibold tracking-wide uppercase">
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row.id} className={i % 2 === 1 ? "bg-paper" : "bg-paper-raised"}>
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`px-4 py-3 align-top ${col.numeric ? "font-numeric" : ""}`}
                >
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
