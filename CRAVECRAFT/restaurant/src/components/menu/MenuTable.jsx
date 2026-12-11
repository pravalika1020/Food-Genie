import React from "react";
import MenuItem from "./MenuItem";

function MenuTable({
  items = [],
  onEdit,
  onDelete,
  onToggleAvailability,
  loading = false,
}) {
  if (loading && items.length === 0) {
    return (
      <div className="menu-table menu-table--loading">
        <div className="menu-table__loading">
          Loading menu items...
        </div>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="menu-table menu-table--empty">
        <div className="menu-table__empty">
          <h3>No menu items found</h3>
          <p>
            Add your first food item to start building
            your restaurant menu.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="menu-table">
      <div className="menu-table__header">
        <div>
          <h2>Menu Items</h2>
          <span>
            {items.length}{" "}
            {items.length === 1 ? "item" : "items"}
          </span>
        </div>

        {loading && (
          <span className="menu-table__status">
            Updating...
          </span>
        )}
      </div>

      <div className="menu-table__grid">
        {items.map((item) => (
          <MenuItem
            key={item._id || item.id}
            item={item}
            onEdit={onEdit}
            onDelete={onDelete}
            onToggleAvailability={
              onToggleAvailability
            }
            loading={loading}
          />
        ))}
      </div>
    </div>
  );
}

export default MenuTable;