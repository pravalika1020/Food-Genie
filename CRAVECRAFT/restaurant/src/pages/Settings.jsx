import React, { useState } from "react";

const initialSettings = {
  restaurantOpen: true,
  acceptOrders: true,
  autoAcceptOrders: false,
  orderNotifications: true,
  newOrderSound: true,
  customerNotifications: true,
  promotionalNotifications: false,
  emailNotifications: true,
  smsNotifications: false,
  darkMode: false,
  compactMode: false,
};

export default function Settings() {
  const [settings, setSettings] =
    useState(initialSettings);

  const [saved, setSaved] = useState(false);

  const updateSetting = (key) => {
    setSettings((current) => ({
      ...current,
      [key]: !current[key],
    }));

    setSaved(false);
  };

  const saveSettings = () => {
    setSaved(true);

    setTimeout(() => {
      setSaved(false);
    }, 2500);
  };

  const resetSettings = () => {
    setSettings(initialSettings);
    setSaved(false);
  };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>
            Settings
          </h2>

          <p style={styles.subtitle}>
            Manage your restaurant preferences,
            notifications and account settings.
          </p>
        </div>

        <button
          type="button"
          onClick={saveSettings}
          style={styles.saveButton}
        >
          Save Changes
        </button>
      </div>

      {saved && (
        <div style={styles.success}>
          ✓ Settings saved successfully.
        </div>
      )}

      <div style={styles.layout}>
        <div style={styles.main}>
          <SettingSection
            icon="🏪"
            title="Restaurant Operations"
            description="Control how your restaurant receives and handles orders."
          >
            <ToggleRow
              title="Restaurant Open"
              description="Show your restaurant as open to customers."
              checked={settings.restaurantOpen}
              onChange={() =>
                updateSetting("restaurantOpen")
              }
            />

            <ToggleRow
              title="Accept Orders"
              description="Allow customers to place new orders."
              checked={settings.acceptOrders}
              onChange={() =>
                updateSetting("acceptOrders")
              }
            />

            <ToggleRow
              title="Auto Accept Orders"
              description="Automatically confirm incoming orders."
              checked={settings.autoAcceptOrders}
              onChange={() =>
                updateSetting(
                  "autoAcceptOrders",
                )
              }
            />
          </SettingSection>

          <SettingSection
            icon="🔔"
            title="Order Notifications"
            description="Choose how you want to receive order alerts."
          >
            <ToggleRow
              title="Order Notifications"
              description="Receive notifications when a new order arrives."
              checked={
                settings.orderNotifications
              }
              onChange={() =>
                updateSetting(
                  "orderNotifications",
                )
              }
            />

            <ToggleRow
              title="New Order Sound"
              description="Play a sound when a new order is received."
              checked={
                settings.newOrderSound
              }
              onChange={() =>
                updateSetting(
                  "newOrderSound",
                )
              }
            />

            <ToggleRow
              title="Customer Notifications"
              description="Send important order updates to customers."
              checked={
                settings.customerNotifications
              }
              onChange={() =>
                updateSetting(
                  "customerNotifications",
                )
              }
            />
          </SettingSection>

          <SettingSection
            icon="📩"
            title="Communication"
            description="Manage email, SMS and promotional notifications."
          >
            <ToggleRow
              title="Email Notifications"
              description="Receive restaurant updates by email."
              checked={
                settings.emailNotifications
              }
              onChange={() =>
                updateSetting(
                  "emailNotifications",
                )
              }
            />

            <ToggleRow
              title="SMS Notifications"
              description="Receive important alerts through SMS."
              checked={
                settings.smsNotifications
              }
              onChange={() =>
                updateSetting(
                  "smsNotifications",
                )
              }
            />

            <ToggleRow
              title="Promotional Notifications"
              description="Receive CraveCraft offers and promotional updates."
              checked={
                settings.promotionalNotifications
              }
              onChange={() =>
                updateSetting(
                  "promotionalNotifications",
                )
              }
            />
          </SettingSection>

          <SettingSection
            icon="🎨"
            title="Appearance"
            description="Customize the restaurant dashboard."
          >
            <ToggleRow
              title="Dark Mode"
              description="Use a darker appearance for the dashboard."
              checked={settings.darkMode}
              onChange={() =>
                updateSetting("darkMode")
              }
            />

            <ToggleRow
              title="Compact Mode"
              description="Use a more compact layout for tables and lists."
              checked={settings.compactMode}
              onChange={() =>
                updateSetting(
                  "compactMode",
                )
              }
            />
          </SettingSection>

          <SettingSection
            icon="🔐"
            title="Security"
            description="Manage your restaurant account security."
          >
            <ActionRow
              title="Change Password"
              description="Update your restaurant account password."
              button="Change"
            />

            <ActionRow
              title="Two-Factor Authentication"
              description="Add an extra layer of security to your account."
              button="Configure"
            />

            <ActionRow
              title="Login Sessions"
              description="Review devices currently signed in to your account."
              button="View"
            />
          </SettingSection>
        </div>

        <aside style={styles.sidebar}>
          <div style={styles.accountCard}>
            <div style={styles.accountIcon}>
              ⚙️
            </div>

            <h3 style={styles.accountTitle}>
              Restaurant Settings
            </h3>

            <p style={styles.accountText}>
              Keep your restaurant preferences
              updated so CraveCraft can provide
              the best ordering experience.
            </p>
          </div>

          <div style={styles.statusCard}>
            <div style={styles.statusHeader}>
              <strong>
                Current Status
              </strong>

              <span style={styles.online}>
                Online
              </span>
            </div>

            <StatusItem
              label="Restaurant"
              value={
                settings.restaurantOpen
                  ? "Open"
                  : "Closed"
              }
              active={
                settings.restaurantOpen
              }
            />

            <StatusItem
              label="Orders"
              value={
                settings.acceptOrders
                  ? "Accepting"
                  : "Paused"
              }
              active={
                settings.acceptOrders
              }
            />

            <StatusItem
              label="Notifications"
              value={
                settings.orderNotifications
                  ? "Enabled"
                  : "Disabled"
              }
              active={
                settings.orderNotifications
              }
            />
          </div>

          <div style={styles.dangerCard}>
            <h3 style={styles.dangerTitle}>
              Reset Settings
            </h3>

            <p style={styles.dangerText}>
              Restore all dashboard preferences
              to their default values.
            </p>

            <button
              type="button"
              onClick={resetSettings}
              style={styles.resetButton}
            >
              Reset Preferences
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}

function SettingSection({
  icon,
  title,
  description,
  children,
}) {
  return (
    <section style={styles.section}>
      <div style={styles.sectionHeader}>
        <div style={styles.sectionIcon}>
          {icon}
        </div>

        <div>
          <h3 style={styles.sectionTitle}>
            {title}
          </h3>

          <p style={styles.sectionDescription}>
            {description}
          </p>
        </div>
      </div>

      <div>
        {children}
      </div>
    </section>
  );
}

function ToggleRow({
  title,
  description,
  checked,
  onChange,
}) {
  return (
    <div style={styles.row}>
      <div style={styles.rowText}>
        <strong style={styles.rowTitle}>
          {title}
        </strong>

        <span style={styles.rowDescription}>
          {description}
        </span>
      </div>

      <button
        type="button"
        onClick={onChange}
        aria-label={title}
        style={{
          ...styles.toggle,
          ...(checked
            ? styles.toggleActive
            : {}),
        }}
      >
        <span
          style={{
            ...styles.toggleKnob,
            ...(checked
              ? styles.toggleKnobActive
              : {}),
          }}
        />
      </button>
    </div>
  );
}

function ActionRow({
  title,
  description,
  button,
}) {
  return (
    <div style={styles.row}>
      <div style={styles.rowText}>
        <strong style={styles.rowTitle}>
          {title}
        </strong>

        <span style={styles.rowDescription}>
          {description}
        </span>
      </div>

      <button
        type="button"
        style={styles.actionButton}
      >
        {button}
      </button>
    </div>
  );
}

function StatusItem({
  label,
  value,
  active,
}) {
  return (
    <div style={styles.statusItem}>
      <span>{label}</span>

      <span
        style={{
          ...styles.statusValue,
          ...(active
            ? styles.statusActive
            : styles.statusInactive),
        }}
      >
        {value}
      </span>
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

  saveButton: {
    border: 0,
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    borderRadius: "8px",
    padding: "10px 17px",
    cursor: "pointer",
    fontSize: "10px",
    fontWeight: "700",
  },

  success: {
    backgroundColor: "#DCFCE7",
    color: "#15803D",
    border: "1px solid #BBF7D0",
    borderRadius: "8px",
    padding: "10px 13px",
    marginBottom: "15px",
    fontSize: "10px",
    fontWeight: "600",
  },

  layout: {
    display: "grid",
    gridTemplateColumns:
      "minmax(0, 1fr) 300px",
    gap: "20px",
    alignItems: "start",
  },

  main: {
    display: "flex",
    flexDirection: "column",
    gap: "15px",
  },

  section: {
    backgroundColor: "#FFFFFF",
    border: "1px solid #E5E7EB",
    borderRadius: "13px",
    overflow: "hidden",
  },

  sectionHeader: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "17px",
    borderBottom:
      "1px solid #E5E7EB",
  },

  sectionIcon: {
    width: "38px",
    height: "38px",
    borderRadius: "9px",
    backgroundColor: "#E3F2FD",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "16px",
  },

  sectionTitle: {
    margin: 0,
    color: "#1F2937",
    fontSize: "13px",
    fontWeight: "750",
  },

  sectionDescription: {
    margin: "3px 0 0",
    color: "#9CA3AF",
    fontSize: "9px",
  },

  row: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "20px",
    padding: "14px 17px",
    borderBottom:
      "1px solid #F1F5F9",
  },

  rowText: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },

  rowTitle: {
    color: "#374151",
    fontSize: "10px",
  },

  rowDescription: {
    color: "#9CA3AF",
    fontSize: "8px",
    lineHeight: "1.5",
  },

  toggle: {
    width: "39px",
    height: "21px",
    border: 0,
    borderRadius: "20px",
    backgroundColor: "#D1D5DB",
    padding: "2px",
    cursor: "pointer",
    position: "relative",
    flexShrink: 0,
    transition:
      "background-color 0.2s",
  },

  toggleActive: {
    backgroundColor: "#1976D2",
  },

  toggleKnob: {
    position: "absolute",
    top: "2px",
    left: "2px",
    width: "17px",
    height: "17px",
    borderRadius: "50%",
    backgroundColor: "#FFFFFF",
    transition:
      "left 0.2s",
  },

  toggleKnobActive: {
    left: "20px",
  },

  actionButton: {
    border: "1px solid #BFDBFE",
    backgroundColor: "#EFF6FF",
    color: "#1976D2",
    borderRadius: "6px",
    padding: "7px 10px",
    cursor: "pointer",
    fontSize: "8px",
    fontWeight: "700",
    flexShrink: 0,
  },

  sidebar: {
    display: "flex",
    flexDirection: "column",
    gap: "15px",
  },

  accountCard: {
    background:
      "linear-gradient(135deg, #1976D2, #0D47A1)",
    borderRadius: "13px",
    padding: "20px",
    color: "#FFFFFF",
  },

  accountIcon: {
    width: "42px",
    height: "42px",
    borderRadius: "10px",
    backgroundColor:
      "rgba(255,255,255,0.15)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "18px",
    marginBottom: "13px",
  },

  accountTitle: {
    margin: 0,
    fontSize: "14px",
  },

  accountText: {
    margin: "8px 0 0",
    color: "#DBEAFE",
    fontSize: "9px",
    lineHeight: "1.6",
  },

  statusCard: {
    backgroundColor: "#FFFFFF",
    border: "1px solid #E5E7EB",
    borderRadius: "13px",
    padding: "17px",
  },

  statusHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: "12px",
    borderBottom:
      "1px solid #E5E7EB",
    color: "#374151",
    fontSize: "11px",
  },

  online: {
    backgroundColor: "#DCFCE7",
    color: "#15803D",
    borderRadius: "20px",
    padding: "5px 8px",
    fontSize: "8px",
    fontWeight: "700",
  },

  statusItem: {
    display: "flex",
    justifyContent: "space-between",
    padding: "11px 0",
    borderBottom:
      "1px solid #F1F5F9",
    color: "#6B7280",
    fontSize: "9px",
  },

  statusValue: {
    fontWeight: "700",
  },

  statusActive: {
    color: "#15803D",
  },

  statusInactive: {
    color: "#DC2626",
  },

  dangerCard: {
    backgroundColor: "#FFFFFF",
    border: "1px solid #FECACA",
    borderRadius: "13px",
    padding: "17px",
  },

  dangerTitle: {
    margin: 0,
    color: "#991B1B",
    fontSize: "12px",
  },

  dangerText: {
    color: "#9CA3AF",
    fontSize: "9px",
    lineHeight: "1.5",
    margin: "6px 0 12px",
  },

  resetButton: {
    width: "100%",
    border: "1px solid #FCA5A5",
    backgroundColor: "#FEF2F2",
    color: "#B91C1C",
    borderRadius: "7px",
    padding: "8px",
    cursor: "pointer",
    fontSize: "9px",
    fontWeight: "700",
  },
};