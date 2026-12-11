const Table = ({
  columns = [],
  data = [],
  loading = false,
  emptyMessage = "No data found",
  rowKey = "id",
}) => {
  if (loading) {
    return (
      <div className="cc-table-state">
        Loading...
      </div>
    );
  }

  return (
    <div className="cc-table-wrapper">
      <table className="cc-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length || 1}
                className="cc-table-empty"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, index) => (
              <tr
                key={
                  row[rowKey] ??
                  row._id ??
                  `row-${index}`
                }
              >
                {columns.map((column) => {
                  let value;

                  if (typeof column.render === "function") {
                    value = column.render(row, index);
                  } else if (
                    typeof column.accessor === "function"
                  ) {
                    value = column.accessor(row, index);
                  } else {
                    value = row[column.key];
                  }

                  return (
                    <td key={column.key}>
                      {value ?? "-"}
                    </td>
                  );
                })}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Table;