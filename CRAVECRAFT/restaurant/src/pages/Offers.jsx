import React, { useState } from "react";

const initialOffers = [
  {
    id: 1,
    title: "Flat 20% Off",
    code: "WELCOME20",
    type: "Percentage",
    value: 20,
    minOrder: 299,
    maxDiscount: 100,
    used: 128,
    limit: 500,
    status: "Active",
    expires: "31 Oct 2026",
  },
  {
    id: 2,
    title: "₹100 Off on Orders",
    code: "SAVE100",
    type: "Fixed",
    value: 100,
    minOrder: 499,
    maxDiscount: 100,
    used: 86,
    limit: 300,
    status: "Active",
    expires: "15 Nov 2026",
  },
  {
    id: 3,
    title: "Weekend Special",
    code: "WEEKEND15",
    type: "Percentage",
    value: 15,
    minOrder: 399,
    maxDiscount: 150,
    used: 74,
    limit: 200,
    status: "Active",
    expires: "30 Nov 2026",
  },
  {
    id: 4,
    title: "First Order Offer",
    code: "FIRST50",
    type: "Fixed",
    value: 50,
    minOrder: 199,
    maxDiscount: 50,
    used: 250,
    limit: 250,
    status: "Expired",
    expires: "30 Sep 2026",
  },
];

export default function Offers() {
  const [offers, setOffers] =
    useState(initialOffers);

  const [search, setSearch] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("All");

  const [showModal, setShowModal] =
    useState(false);

  const [newOffer, setNewOffer] =
    useState({
      title: "",
      code: "",
      type: "Percentage",
      value: "",
      minOrder: "",
      maxDiscount: "",
      expires: "",
    });

  const filteredOffers = offers.filter(
    (offer) => {
      const matchesSearch =
        offer.title
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        offer.code
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" ||
        offer.status === statusFilter;

      return (
        matchesSearch &&
        matchesStatus
      );
    },
  );

  const toggleStatus = (id) => {
    setOffers((current) =>
      current.map((offer) =>
        offer.id === id
          ? {
              ...offer,
              status:
                offer.status === "Active"
                  ? "Paused"
                  : "Active",
            }
          : offer,
      ),
    );
  };

  const deleteOffer = (id) => {
    if (
      !window.confirm(
        "Delete this offer?",
      )
    ) {
      return;
    }

    setOffers((current) =>
      current.filter(
        (offer) => offer.id !== id,
      ),
    );
  };

  const handleCreate = (event) => {
    event.preventDefault();

    if (
      !newOffer.title ||
      !newOffer.code ||
      !newOffer.value
    ) {
      return;
    }

    const offer = {
      id: Date.now(),
      title: newOffer.title,
      code: newOffer.code.toUpperCase(),
      type: newOffer.type,
      value: Number(newOffer.value),
      minOrder:
        Number(newOffer.minOrder) || 0,
      maxDiscount:
        Number(newOffer.maxDiscount) || 0,
      used: 0,
      limit: 500,
      status: "Active",
      expires:
        newOffer.expires || "No expiry",
    };

    setOffers((current) => [
      offer,
      ...current,
    ]);

    setNewOffer({
      title: "",
      code: "",
      type: "Percentage",
      value: "",
      minOrder: "",
      maxDiscount: "",
      expires: "",
    });

    setShowModal(false);
  };

  const activeCount = offers.filter(
    (offer) => offer.status === "Active",
  ).length;

  const totalUsed = offers.reduce(
    (total, offer) =>
      total + offer.used,
    0,
  );

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>
            Offers & Coupons
          </h2>

          <p style={styles.subtitle}>
            Create and manage discounts to
            attract more customers.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            setShowModal(true)
          }
          style={styles.addButton}
        >
          + Create Offer
        </button>
      </div>

      <div style={styles.statsGrid}>
        <StatCard
          title="Total Offers"
          value={offers.length}
          icon="🎁"
        />

        <StatCard
          title="Active Offers"
          value={activeCount}
          icon="✓"
        />

        <StatCard
          title="Total Uses"
          value={totalUsed}
          icon="🎟️"
        />

        <StatCard
          title="Customer Savings"
          value="₹48,650"
          icon="💰"
        />
      </div>

      <section style={styles.card}>
        <div style={styles.toolbar}>
          <div style={styles.searchBox}>
            <span>🔍</span>

            <input
              value={search}
              onChange={(event) =>
                setSearch(
                  event.target.value,
                )
              }
              placeholder="Search offers or coupon codes..."
              style={styles.searchInput}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(
                event.target.value,
              )
            }
            style={styles.select}
          >
            <option value="All">
              All Status
            </option>
            <option value="Active">
              Active
            </option>
            <option value="Paused">
              Paused
            </option>
            <option value="Expired">
              Expired
            </option>
          </select>
        </div>

        <div style={styles.tableHeader}>
          <span>Offer</span>
          <span>Discount</span>
          <span>Minimum Order</span>
          <span>Usage</span>
          <span>Expires</span>
          <span>Status</span>
          <span>Actions</span>
        </div>

        {filteredOffers.map((offer) => {
          const usagePercent =
            Math.min(
              100,
              (offer.used / offer.limit) *
                100,
            );

          return (
            <div
              key={offer.id}
              style={styles.tableRow}
            >
              <div style={styles.offerCell}>
                <div
                  style={
                    styles.offerIcon
                  }
                >
                  🎁
                </div>

                <div>
                  <strong
                    style={
                      styles.offerTitle
                    }
                  >
                    {offer.title}
                  </strong>

                  <span
                    style={
                      styles.couponCode
                    }
                  >
                    {offer.code}
                  </span>
                </div>
              </div>

              <div>
                <strong
                  style={
                    styles.discountValue
                  }
                >
                  {offer.type ===
                  "Percentage"
                    ? `${offer.value}% OFF`
                    : `₹${offer.value} OFF`}
                </strong>

                {offer.maxDiscount >
                  0 && (
                  <span
                    style={
                      styles.smallText
                    }
                  >
                    Max ₹
                    {offer.maxDiscount}
                  </span>
                )}
              </div>

              <span
                style={styles.normalText}
              >
                ₹{offer.minOrder}
              </span>

              <div
                style={styles.usageCell}
              >
                <div
                  style={
                    styles.usageText
                  }
                >
                  <span>
                    {offer.used}
                  </span>

                  <span>
                    / {offer.limit}
                  </span>
                </div>

                <div
                  style={
                    styles.progressTrack
                  }
                >
                  <div
                    style={{
                      ...styles.progressBar,
                      width: `${usagePercent}%`,
                    }}
                  />
                </div>
              </div>

              <span
                style={styles.expiry}
              >
                {offer.expires}
              </span>

              <button
                type="button"
                onClick={() =>
                  toggleStatus(
                    offer.id,
                  )
                }
                style={{
                  ...styles.statusBadge,
                  ...(offer.status ===
                  "Active"
                    ? styles.active
                    : offer.status ===
                        "Paused"
                      ? styles.paused
                      : styles.expired),
                }}
              >
                <span
                  style={
                    styles.statusDot
                  }
                />

                {offer.status}
              </button>

              <div style={styles.actions}>
                <button
                  type="button"
                  onClick={() =>
                    toggleStatus(
                      offer.id,
                    )
                  }
                  style={
                    styles.actionButton
                  }
                  title="Pause or activate"
                >
                  {offer.status ===
                  "Active"
                    ? "⏸"
                    : "▶"}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    deleteOffer(
                      offer.id,
                    )
                  }
                  style={
                    styles.deleteButton
                  }
                  title="Delete"
                >
                  🗑
                </button>
              </div>
            </div>
          );
        })}

        {filteredOffers.length ===
          0 && (
          <div style={styles.empty}>
            <div
              style={
                styles.emptyIcon
              }
            >
              🎁
            </div>

            <strong>
              No offers found
            </strong>

            <span>
              Try changing your search or
              filters.
            </span>
          </div>
        )}
      </section>

      {showModal && (
        <div
          style={styles.overlay}
          onClick={() =>
            setShowModal(false)
          }
        >
          <div
            style={styles.modal}
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <div style={styles.modalHeader}>
              <div>
                <h3
                  style={
                    styles.modalTitle
                  }
                >
                  Create New Offer
                </h3>

                <p
                  style={
                    styles.modalSubtitle
                  }
                >
                  Add a discount coupon for
                  your customers.
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setShowModal(false)
                }
                style={
                  styles.closeButton
                }
              >
                ×
              </button>
            </div>

            <form
              onSubmit={handleCreate}
            >
              <div style={styles.field}>
                <label
                  style={styles.label}
                >
                  Offer Name
                </label>

                <input
                  value={newOffer.title}
                  onChange={(event) =>
                    setNewOffer({
                      ...newOffer,
                      title:
                        event.target
                          .value,
                    })
                  }
                  placeholder="e.g. Weekend Special"
                  style={styles.input}
                  required
                />
              </div>

              <div style={styles.field}>
                <label
                  style={styles.label}
                >
                  Coupon Code
                </label>

                <input
                  value={newOffer.code}
                  onChange={(event) =>
                    setNewOffer({
                      ...newOffer,
                      code:
                        event.target
                          .value
                          .toUpperCase(),
                    })
                  }
                  placeholder="e.g. WEEKEND20"
                  style={styles.input}
                  required
                />
              </div>

              <div
                style={styles.twoColumns}
              >
                <div style={styles.field}>
                  <label
                    style={styles.label}
                  >
                    Discount Type
                  </label>

                  <select
                    value={newOffer.type}
                    onChange={(event) =>
                      setNewOffer({
                        ...newOffer,
                        type:
                          event.target
                            .value,
                      })
                    }
                    style={styles.input}
                  >
                    <option>
                      Percentage
                    </option>

                    <option>
                      Fixed
                    </option>
                  </select>
                </div>

                <div style={styles.field}>
                  <label
                    style={styles.label}
                  >
                    Discount Value
                  </label>

                  <input
                    type="number"
                    min="1"
                    value={newOffer.value}
                    onChange={(event) =>
                      setNewOffer({
                        ...newOffer,
                        value:
                          event.target
                            .value,
                      })
                    }
                    placeholder={
                      newOffer.type ===
                      "Percentage"
                        ? "20"
                        : "100"
                    }
                    style={styles.input}
                    required
                  />
                </div>
              </div>

              <div
                style={styles.twoColumns}
              >
                <div style={styles.field}>
                  <label
                    style={styles.label}
                  >
                    Minimum Order
                  </label>

                  <input
                    type="number"
                    min="0"
                    value={
                      newOffer.minOrder
                    }
                    onChange={(event) =>
                      setNewOffer({
                        ...newOffer,
                        minOrder:
                          event.target
                            .value,
                      })
                    }
                    placeholder="299"
                    style={styles.input}
                  />
                </div>

                <div style={styles.field}>
                  <label
                    style={styles.label}
                  >
                    Maximum Discount
                  </label>

                  <input
                    type="number"
                    min="0"
                    value={
                      newOffer.maxDiscount
                    }
                    onChange={(event) =>
                      setNewOffer({
                        ...newOffer,
                        maxDiscount:
                          event.target
                            .value,
                      })
                    }
                    placeholder="100"
                    style={styles.input}
                  />
                </div>
              </div>

              <div style={styles.field}>
                <label
                  style={styles.label}
                >
                  Expiry Date
                </label>

                <input
                  type="date"
                  value={
                    newOffer.expires
                  }
                  onChange={(event) =>
                    setNewOffer({
                      ...newOffer,
                      expires:
                        event.target
                          .value,
                    })
                  }
                  style={styles.input}
                />
              </div>

              <div
                style={
                  styles.modalActions
                }
              >
                <button
                  type="button"
                  onClick={() =>
                    setShowModal(false)
                  }
                  style={
                    styles.cancelButton
                  }
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  style={
                    styles.createButton
                  }
                >
                  Create Offer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
}) {
  return (
    <div style={styles.statCard}>
      <div style={styles.statIcon}>
        {icon}
      </div>

      <div>
        <span style={styles.statTitle}>
          {title}
        </span>

        <strong style={styles.statValue}>
          {value}
        </strong>
      </div>
    </div>
  );
}

const styles = {
  page: {
    maxWidth: "1250px",
    margin: "0 auto",
    paddingBottom: "30px",
  },

  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "20px",
  },

  title: {
    margin: 0,
    color: "#1F2937",
    fontSize: "24px",
    fontWeight: "800",
  },

  subtitle: {
    margin: "5px 0 0",
    color: "#6B7280",
    fontSize: "13px",
  },

  addButton: {
    border: 0,
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    borderRadius: "8px",
    padding: "10px 15px",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "700",
  },

  statsGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(4, minmax(0, 1fr))",
    gap: "15px",
    marginBottom: "20px",
  },

  statCard: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    backgroundColor: "#FFFFFF",
    border: "1px solid #E5E7EB",
    borderRadius: "12px",
    padding: "15px",
  },

  statIcon: {
    width: "40px",
    height: "40px",
    borderRadius: "10px",
    backgroundColor: "#E3F2FD",
    color: "#1976D2",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "17px",
  },

  statTitle: {
    display: "block",
    color: "#9CA3AF",
    fontSize: "10px",
    marginBottom: "3px",
  },

  statValue: {
    display: "block",
    color: "#1F2937",
    fontSize: "20px",
    fontWeight: "800",
  },

  card: {
    backgroundColor: "#FFFFFF",
    border: "1px solid #E5E7EB",
    borderRadius: "14px",
    overflow: "hidden",
  },

  toolbar: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "17px",
    borderBottom:
      "1px solid #E5E7EB",
  },

  searchBox: {
    flex: 1,
    maxWidth: "430px",
    display: "flex",
    alignItems: "center",
    gap: "7px",
    border: "1px solid #D1D5DB",
    borderRadius: "8px",
    padding: "0 10px",
  },

  searchInput: {
    width: "100%",
    border: 0,
    outline: "none",
    padding: "10px 0",
    fontSize: "11px",
  },

  select: {
    border: "1px solid #D1D5DB",
    borderRadius: "8px",
    padding: "9px 11px",
    backgroundColor: "#FFFFFF",
    color: "#374151",
    fontSize: "11px",
    outline: "none",
  },

  tableHeader: {
    display: "grid",
    gridTemplateColumns:
      "1.7fr 1fr 1fr 1.1fr 1fr 1fr .8fr",
    gap: "10px",
    padding: "12px 17px",
    backgroundColor: "#F8FAFC",
    color: "#9CA3AF",
    fontSize: "9px",
    fontWeight: "800",
    textTransform: "uppercase",
  },

  tableRow: {
    display: "grid",
    gridTemplateColumns:
      "1.7fr 1fr 1fr 1.1fr 1fr 1fr .8fr",
    gap: "10px",
    alignItems: "center",
    padding: "14px 17px",
    borderTop:
      "1px solid #F1F5F9",
  },

  offerCell: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  offerIcon: {
    width: "38px",
    height: "38px",
    borderRadius: "9px",
    backgroundColor: "#E3F2FD",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "18px",
  },

  offerTitle: {
    display: "block",
    color: "#1F2937",
    fontSize: "11px",
  },

  couponCode: {
    display: "block",
    color: "#1976D2",
    fontSize: "9px",
    fontWeight: "700",
    marginTop: "3px",
  },

  discountValue: {
    display: "block",
    color: "#15803D",
    fontSize: "11px",
  },

  smallText: {
    display: "block",
    color: "#9CA3AF",
    fontSize: "8px",
    marginTop: "3px",
  },

  normalText: {
    color: "#374151",
    fontSize: "10px",
  },

  usageCell: {
    minWidth: "70px",
  },

  usageText: {
    display: "flex",
    color: "#6B7280",
    fontSize: "9px",
    marginBottom: "5px",
  },

  progressTrack: {
    height: "5px",
    backgroundColor: "#E5E7EB",
    borderRadius: "10px",
    overflow: "hidden",
  },

  progressBar: {
    height: "100%",
    backgroundColor: "#1976D2",
    borderRadius: "10px",
  },

  expiry: {
    color: "#6B7280",
    fontSize: "9px",
  },

  statusBadge: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    width: "fit-content",
    border: 0,
    borderRadius: "20px",
    padding: "6px 8px",
    cursor: "pointer",
    fontSize: "8px",
    fontWeight: "700",
  },

  active: {
    backgroundColor: "#DCFCE7",
    color: "#15803D",
  },

  paused: {
    backgroundColor: "#FEF3C7",
    color: "#B45309",
  },

  expired: {
    backgroundColor: "#FEE2E2",
    color: "#B91C1C",
  },

  statusDot: {
    width: "6px",
    height: "6px",
    borderRadius: "50%",
    backgroundColor: "currentColor",
  },

  actions: {
    display: "flex",
    gap: "5px",
  },

  actionButton: {
    width: "28px",
    height: "28px",
    border: "1px solid #BFDBFE",
    backgroundColor: "#EFF6FF",
    color: "#1976D2",
    borderRadius: "6px",
    cursor: "pointer",
  },

  deleteButton: {
    width: "28px",
    height: "28px",
    border: "1px solid #FECACA",
    backgroundColor: "#FEF2F2",
    color: "#DC2626",
    borderRadius: "6px",
    cursor: "pointer",
  },

  empty: {
    minHeight: "220px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "7px",
    color: "#6B7280",
    fontSize: "12px",
  },

  emptyIcon: {
    fontSize: "32px",
    marginBottom: "5px",
  },

  overlay: {
    position: "fixed",
    inset: 0,
    backgroundColor:
      "rgba(15, 23, 42, 0.45)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
    zIndex: 1000,
  },

  modal: {
    width: "100%",
    maxWidth: "500px",
    maxHeight: "90vh",
    overflowY: "auto",
    backgroundColor: "#FFFFFF",
    borderRadius: "14px",
    padding: "22px",
    boxSizing: "border-box",
  },

  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "20px",
  },

  modalTitle: {
    margin: 0,
    color: "#1F2937",
    fontSize: "18px",
    fontWeight: "800",
  },

  modalSubtitle: {
    margin: "5px 0 0",
    color: "#9CA3AF",
    fontSize: "10px",
  },

  closeButton: {
    border: 0,
    backgroundColor: "#F3F4F6",
    color: "#6B7280",
    width: "28px",
    height: "28px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "18px",
  },

  field: {
    marginBottom: "15px",
  },

  label: {
    display: "block",
    color: "#374151",
    fontSize: "11px",
    fontWeight: "700",
    marginBottom: "6px",
  },

  input: {
    width: "100%",
    boxSizing: "border-box",
    border: "1px solid #D1D5DB",
    borderRadius: "8px",
    padding: "10px",
    outline: "none",
    color: "#1F2937",
    backgroundColor: "#FFFFFF",
    fontSize: "11px",
  },

  twoColumns: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "12px",
  },

  modalActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "9px",
    marginTop: "20px",
  },

  cancelButton: {
    border: "1px solid #D1D5DB",
    backgroundColor: "#FFFFFF",
    color: "#374151",
    borderRadius: "8px",
    padding: "10px 16px",
    cursor: "pointer",
    fontSize: "11px",
    fontWeight: "600",
  },

  createButton: {
    border: 0,
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    borderRadius: "8px",
    padding: "10px 17px",
    cursor: "pointer",
    fontSize: "11px",
    fontWeight: "700",
  },
};