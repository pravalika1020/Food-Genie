import React from "react";

function Table({
  columns = [],
  data = [],
  loading = false,
  emptyMessage = "No data available.",
  rowKey,
  onRowClick,
  className = "",
}) {
  const getRowKey = (row, index) => {
    if (typeof rowKey === "function") {
      return rowKey(row, index);
    }

    if (typeof rowKey === "string" && row?.[rowKey] !== undefined) {
      return row[rowKey];
    }

    return row?._id || row?.id || index;
  };

  const renderCell = (column, row, index) => {
    if (typeof column.render === "function") {
      return column.render(row, index);
    }

    if (typeof column.accessor === "function") {
      return column.accessor(row, index);
    }

    if (column.accessor) {
      return row?.[column.accessor] ?? "-";
    }

    return "-";
  };

  return (
    <div
      className={[
        "common-table-wrapper",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <table className="common-table">
        <thead className="common-table__head">
          <tr>
            {columns.map((column, index) => (
              <th
                key={column.key || column.accessor || index}
                className={column.headerClassName || ""}
                style={{
                  width: column.width,
                  textAlign: column.align || "left",
                }}
              >
                {column.label || ""}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="common-table__body">
          {loading ? (
            <tr>
              <td
                colSpan={Math.max(columns.length, 1)}
                className="common-table__loading"
              >
                <span className="common-table__spinner" />
                Loading...
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <td
                colSpan={Math.max(columns.length, 1)}
                className="common-table__empty"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, index) => (
              <tr
                key={getRowKey(row, index)}
                className={
                  onRowClick
                    ? "common-table__row common-table__row--clickable"
                    : "common-table__row"
                }
                onClick={() => onRowClick?.(row, index)}
              >
                {columns.map((column, columnIndex) => (
                  <td
                    key={
                      column.key ||
                      column.accessor ||
                      columnIndex
                    }
                    className={column.cellClassName || ""}
                    style={{
                      textAlign: column.align || "left",
                    }}
                  >
                    {renderCell(column, row, index)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default Table;