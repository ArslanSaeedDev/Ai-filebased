export default function ResultSection({ data }) {
  if (!data) return <p className="text-slate-400">No data yet</p>;

  const ex = data.extraction || {} ;
  const tables = ex.tables?.length
    ? ex.tables
    : ex.columns && ex.rows
    ? [{ name: ex.title || "Data", columns: ex.columns, rows: ex.rows }]
    : [];

  return (
    <section className="p-6 rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-slate-50 shadow-md">
      
      
      <h2 className="text-2xl font-semibold text-slate-900 tracking-tight">
        {ex.title || data.fileName}
      </h2>

      
      {ex.summary && (
        <p className="text-slate-600 mt-2 leading-relaxed">
          {ex.summary}
        </p>
      )}

      
      <div className="mt-6 space-y-6">
        {tables.map((t, i) => (
          <div
            key={i}
            className="border border-slate-300 rounded-xl overflow-hidden bg-white shadow-sm"
          >
            
            <div className="bg-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 border-b border-slate-200">
              {t.name || "Table"}
            </div>

            
            <div className="overflow-auto">
              <table className="w-full text-sm border-collapse">

                
                <thead>
                  <tr className="bg-slate-50">
                    {t.columns?.map((c) => (
                      <th
                        key={c}
                        className="px-4 py-2 text-left font-medium text-slate-600 whitespace-nowrap border-b border-slate-200"
                      >
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>

                
                <tbody>
                  {t.rows?.map((row, idx) => (
                    <tr
                      key={idx}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      {t.columns?.map((c) => (
                        <td
                          key={c}
                          className="px-4 py-2 text-slate-700 whitespace-nowrap border-b border-slate-100"
                        >
                          {String(row?.[c] ?? "")}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}