import React, { useState } from "react";

const initialProfile = {
  restaurantName: "CraveCraft Kitchen",
  ownerName: "Restaurant Owner",
  email: "restaurant@example.com",
  phone: "+91 98765 43210",
  description:
    "Serving delicious food with quality ingredients and fast delivery.",
  cuisine: "Indian, Biryani, Chinese",
  address: "123 Main Road, Hyderabad, Telangana",
  pincode: "500001",
  openingTime: "10:00 AM",
  closingTime: "11:00 PM",
};

export default function Profile() {
  const [profile, setProfile] =
    useState(initialProfile);

  const [isEditing, setIsEditing] =
    useState(false);

  const [saved, setSaved] =
    useState(false);

  const updateField = (field, value) => {
    setProfile((current) => ({
      ...current,
      [field]: value,
    }));

    setSaved(false);
  };

  const handleSave = (event) => {
    event.preventDefault();

    setIsEditing(false);
    setSaved(true);

    setTimeout(() => {
      setSaved(false);
    }, 3000);
  };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>
            Restaurant Profile
          </h2>

          <p style={styles.subtitle}>
            Manage your restaurant information
            and business details.
          </p>
        </div>

        {!isEditing && (
          <button
            type="button"
            onClick={() =>
              setIsEditing(true)
            }
            style={styles.editButton}
          >
            ✏️ Edit Profile
          </button>
        )}
      </div>

      {saved && (
        <div style={styles.successMessage}>
          ✓ Restaurant profile updated
          successfully.
        </div>
      )}

      <div style={styles.layout}>
        <section style={styles.profileCard}>
          <div style={styles.cover}>
            <div style={styles.logo}>
              🍽️
            </div>
          </div>

          <div style={styles.profileBody}>
            <h3 style={styles.restaurantName}>
              {profile.restaurantName}
            </h3>

            <p style={styles.cuisine}>
              {profile.cuisine}
            </p>

            <div style={styles.rating}>
              <span>⭐</span>
              <strong>4.8</strong>
              <span>
                1,248 customer reviews
              </span>
            </div>

            <div style={styles.openStatus}>
              <span style={styles.greenDot} />
              Restaurant Open
            </div>

            <div style={styles.infoList}>
              <InfoRow
                icon="📍"
                label="Location"
                value={profile.address}
              />

              <InfoRow
                icon="📞"
                label="Phone"
                value={profile.phone}
              />

              <InfoRow
                icon="✉️"
                label="Email"
                value={profile.email}
              />

              <InfoRow
                icon="🕐"
                label="Business Hours"
                value={`${profile.openingTime} - ${profile.closingTime}`}
              />
            </div>
          </div>
        </section>

        <section style={styles.formCard}>
          <div style={styles.sectionHeader}>
            <div>
              <h3 style={styles.sectionTitle}>
                Restaurant Information
              </h3>

              <p style={styles.sectionSubtitle}>
                Basic information visible to
                customers.
              </p>
            </div>
          </div>

          <form onSubmit={handleSave}>
            <div style={styles.formGrid}>
              <Field
                label="Restaurant Name"
                value={
                  profile.restaurantName
                }
                disabled={!isEditing}
                onChange={(value) =>
                  updateField(
                    "restaurantName",
                    value,
                  )
                }
              />

              <Field
                label="Owner Name"
                value={profile.ownerName}
                disabled={!isEditing}
                onChange={(value) =>
                  updateField(
                    "ownerName",
                    value,
                  )
                }
              />

              <Field
                label="Email Address"
                value={profile.email}
                type="email"
                disabled={!isEditing}
                onChange={(value) =>
                  updateField(
                    "email",
                    value,
                  )
                }
              />

              <Field
                label="Phone Number"
                value={profile.phone}
                disabled={!isEditing}
                onChange={(value) =>
                  updateField(
                    "phone",
                    value,
                  )
                }
              />

              <Field
                label="Cuisine"
                value={profile.cuisine}
                disabled={!isEditing}
                onChange={(value) =>
                  updateField(
                    "cuisine",
                    value,
                  )
                }
              />

              <Field
                label="Pincode"
                value={profile.pincode}
                disabled={!isEditing}
                onChange={(value) =>
                  updateField(
                    "pincode",
                    value,
                  )
                }
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>
                Restaurant Address
              </label>

              <textarea
                value={profile.address}
                disabled={!isEditing}
                onChange={(event) =>
                  updateField(
                    "address",
                    event.target.value,
                  )
                }
                style={{
                  ...styles.input,
                  ...styles.textarea,
                  ...(isEditing
                    ? {}
                    : styles.disabledInput),
                }}
                rows={3}
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>
                Restaurant Description
              </label>

              <textarea
                value={profile.description}
                disabled={!isEditing}
                onChange={(event) =>
                  updateField(
                    "description",
                    event.target.value,
                  )
                }
                style={{
                  ...styles.input,
                  ...styles.textarea,
                  ...(isEditing
                    ? {}
                    : styles.disabledInput),
                }}
                rows={4}
              />
            </div>

            <div style={styles.hoursSection}>
              <div>
                <h4
                  style={styles.hoursTitle}
                >
                  Business Hours
                </h4>

                <p
                  style={
                    styles.hoursSubtitle
                  }
                >
                  Set your restaurant's
                  operating hours.
                </p>
              </div>

              <div style={styles.timeGrid}>
                <Field
                  label="Opening Time"
                  value={
                    profile.openingTime
                  }
                  disabled={!isEditing}
                  onChange={(value) =>
                    updateField(
                      "openingTime",
                      value,
                    )
                  }
                />

                <Field
                  label="Closing Time"
                  value={
                    profile.closingTime
                  }
                  disabled={!isEditing}
                  onChange={(value) =>
                    updateField(
                      "closingTime",
                      value,
                    )
                  }
                />
              </div>
            </div>

            {isEditing && (
              <div style={styles.formActions}>
                <button
                  type="button"
                  onClick={() => {
                    setProfile(
                      initialProfile,
                    );
                    setIsEditing(false);
                  }}
                  style={
                    styles.cancelButton
                  }
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  style={styles.saveButton}
                >
                  Save Changes
                </button>
              </div>
            )}
          </form>
        </section>
      </div>

      <section style={styles.businessCard}>
        <div>
          <h3
            style={styles.businessTitle}
          >
            Restaurant Performance
          </h3>

          <p
            style={styles.businessSubtitle}
          >
            Quick overview of your
            restaurant account.
          </p>
        </div>

        <div style={styles.performanceGrid}>
          <Performance
            label="Total Orders"
            value="2,486"
          />

          <Performance
            label="Total Revenue"
            value="₹8.42L"
          />

          <Performance
            label="Average Rating"
            value="4.8 ⭐"
          />

          <Performance
            label="Customer Reach"
            value="12.6K"
          />
        </div>
      </section>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  disabled,
  type = "text",
}) {
  return (
    <div style={styles.field}>
      <label style={styles.label}>
        {label}
      </label>

      <input
        type={type}
        value={value}
        disabled={disabled}
        onChange={(event) =>
          onChange(event.target.value)
        }
        style={{
          ...styles.input,
          ...(disabled
            ? styles.disabledInput
            : {}),
        }}
      />
    </div>
  );
}

function InfoRow({
  icon,
  label,
  value,
}) {
  return (
    <div style={styles.infoRow}>
      <div style={styles.infoIcon}>
        {icon}
      </div>

      <div>
        <span style={styles.infoLabel}>
          {label}
        </span>

        <strong style={styles.infoValue}>
          {value}
        </strong>
      </div>
    </div>
  );
}

function Performance({
  label,
  value,
}) {
  return (
    <div style={styles.performance}>
      <span>
        {label}
      </span>

      <strong>
        {value}
      </strong>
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

  editButton: {
    border: 0,
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    borderRadius: "8px",
    padding: "10px 15px",
    cursor: "pointer",
    fontSize: "11px",
    fontWeight: "700",
  },

  successMessage: {
    backgroundColor: "#DCFCE7",
    color: "#15803D",
    border: "1px solid #BBF7D0",
    borderRadius: "8px",
    padding: "10px 13px",
    marginBottom: "15px",
    fontSize: "11px",
    fontWeight: "600",
  },

  layout: {
    display: "grid",
    gridTemplateColumns:
      "330px minmax(0, 1fr)",
    gap: "20px",
    alignItems: "start",
  },

  profileCard: {
    backgroundColor: "#FFFFFF",
    border: "1px solid #E5E7EB",
    borderRadius: "14px",
    overflow: "hidden",
  },

  cover: {
    height: "120px",
    background:
      "linear-gradient(135deg, #1976D2, #0D47A1)",
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "center",
  },

  logo: {
    width: "78px",
    height: "78px",
    borderRadius: "50%",
    backgroundColor: "#FFFFFF",
    border: "5px solid #FFFFFF",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "32px",
    transform: "translateY(38px)",
    boxShadow:
      "0 4px 15px rgba(0,0,0,0.12)",
  },

  profileBody: {
    padding: "50px 20px 22px",
    textAlign: "center",
  },

  restaurantName: {
    margin: 0,
    color: "#1F2937",
    fontSize: "18px",
    fontWeight: "800",
  },

  cuisine: {
    margin: "5px 0",
    color: "#6B7280",
    fontSize: "10px",
  },

  rating: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "5px",
    color: "#6B7280",
    fontSize: "10px",
    marginTop: "10px",
  },

  openStatus: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    marginTop: "12px",
    backgroundColor: "#F0FDF4",
    color: "#15803D",
    borderRadius: "20px",
    padding: "6px 9px",
    fontSize: "9px",
    fontWeight: "700",
  },

  greenDot: {
    width: "6px",
    height: "6px",
    borderRadius: "50%",
    backgroundColor: "#16A34A",
  },

  infoList: {
    marginTop: "22px",
    textAlign: "left",
    borderTop:
      "1px solid #E5E7EB",
  },

  infoRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "12px 0",
    borderBottom:
      "1px solid #F1F5F9",
  },

  infoIcon: {
    width: "31px",
    height: "31px",
    borderRadius: "8px",
    backgroundColor: "#E3F2FD",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "13px",
    flexShrink: 0,
  },

  infoLabel: {
    display: "block",
    color: "#9CA3AF",
    fontSize: "8px",
    marginBottom: "3px",
  },

  infoValue: {
    display: "block",
    color: "#374151",
    fontSize: "10px",
    lineHeight: "1.4",
  },

  formCard: {
    backgroundColor: "#FFFFFF",
    border: "1px solid #E5E7EB",
    borderRadius: "14px",
    padding: "20px",
  },

  sectionHeader: {
    paddingBottom: "15px",
    marginBottom: "18px",
    borderBottom:
      "1px solid #E5E7EB",
  },

  sectionTitle: {
    margin: 0,
    color: "#1F2937",
    fontSize: "16px",
    fontWeight: "750",
  },

  sectionSubtitle: {
    margin: "4px 0 0",
    color: "#9CA3AF",
    fontSize: "10px",
  },

  formGrid: {
    display: "grid",
    gridTemplateColumns:
      "1fr 1fr",
    gap: "14px",
  },

  field: {
    marginBottom: "15px",
  },

  label: {
    display: "block",
    color: "#374151",
    fontSize: "10px",
    fontWeight: "700",
    marginBottom: "6px",
  },

  input: {
    width: "100%",
    boxSizing: "border-box",
    border: "1px solid #D1D5DB",
    borderRadius: "8px",
    padding: "10px",
    backgroundColor: "#FFFFFF",
    color: "#1F2937",
    outline: "none",
    fontSize: "11px",
  },

  disabledInput: {
    backgroundColor: "#F8FAFC",
    color: "#6B7280",
    cursor: "not-allowed",
  },

  textarea: {
    resize: "vertical",
    minHeight: "70px",
    fontFamily:
      "inherit",
    lineHeight: "1.5",
  },

  hoursSection: {
    borderTop:
      "1px solid #E5E7EB",
    paddingTop: "18px",
    marginTop: "5px",
  },

  hoursTitle: {
    margin: 0,
    color: "#374151",
    fontSize: "12px",
  },

  hoursSubtitle: {
    margin: "4px 0 14px",
    color: "#9CA3AF",
    fontSize: "9px",
  },

  timeGrid: {
    display: "grid",
    gridTemplateColumns:
      "1fr 1fr",
    gap: "14px",
  },

  formActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "9px",
    borderTop:
      "1px solid #E5E7EB",
    paddingTop: "17px",
    marginTop: "5px",
  },

  cancelButton: {
    border: "1px solid #D1D5DB",
    backgroundColor: "#FFFFFF",
    color: "#374151",
    borderRadius: "7px",
    padding: "9px 15px",
    cursor: "pointer",
    fontSize: "10px",
    fontWeight: "600",
  },

  saveButton: {
    border: 0,
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    borderRadius: "7px",
    padding: "9px 16px",
    cursor: "pointer",
    fontSize: "10px",
    fontWeight: "700",
  },

  businessCard: {
    marginTop: "20px",
    backgroundColor: "#FFFFFF",
    border: "1px solid #E5E7EB",
    borderRadius: "14px",
    padding: "20px",
  },

  businessTitle: {
    margin: 0,
    color: "#1F2937",
    fontSize: "15px",
    fontWeight: "750",
  },

  businessSubtitle: {
    margin: "4px 0 17px",
    color: "#9CA3AF",
    fontSize: "10px",
  },

  performanceGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(4, 1fr)",
    gap: "12px",
  },

  performance: {
    backgroundColor: "#F8FAFC",
    borderRadius: "9px",
    padding: "13px",
  },

  performance: {
    backgroundColor: "#F8FAFC",
    borderRadius: "9px",
    padding: "13px",
    display: "flex",
    flexDirection: "column",
    gap: "5px",
  },
};