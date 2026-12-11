import { useEffect, useState } from "react";

const DEFAULT_SETTINGS = {
  platformName: "CraveCraft",
  platformFee: 10,
  freeDeliveryThreshold: 99,
  defaultDeliveryFee: 30,
  maxFreeDeliveryDistance: 5,
  supportEmail: "",
  supportPhone: "",
  maintenanceMode: false,
  allowNewRestaurants: true,
  allowNewDeliveryPartners: true,
};

const STORAGE_KEY = "cravecraft_admin_settings";

const Settings = () => {
  const [settings, setSettings] = useState(
    DEFAULT_SETTINGS
  );
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const storedSettings =
        localStorage.getItem(STORAGE_KEY);

      if (storedSettings) {
        const parsedSettings =
          JSON.parse(storedSettings);

        setSettings({
          ...DEFAULT_SETTINGS,
          ...parsedSettings,
        });
      }
    } catch {
      setSettings(DEFAULT_SETTINGS);
    }
  }, []);

  const handleChange = (event) => {
    const { name, value, type, checked } =
      event.target;

    setSettings((current) => ({
      ...current,
      [name]:
        type === "checkbox"
          ? checked
          : value,
    }));

    setSaved(false);
  };

  const handleSave = (event) => {
    event.preventDefault();

    const normalizedSettings = {
      ...settings,
      platformFee: Number(
        settings.platformFee || 0
      ),
      freeDeliveryThreshold: Number(
        settings.freeDeliveryThreshold || 0
      ),
      defaultDeliveryFee: Number(
        settings.defaultDeliveryFee || 0
      ),
      maxFreeDeliveryDistance: Number(
        settings.maxFreeDeliveryDistance || 0
      ),
    };

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(normalizedSettings)
    );

    setSettings(normalizedSettings);
    setSaved(true);

    window.setTimeout(() => {
      setSaved(false);
    }, 3000);
  };

  const handleReset = () => {
    setSettings(DEFAULT_SETTINGS);
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(DEFAULT_SETTINGS)
    );
    setSaved(false);
  };

  return (
    <div className="cc-page">
      <div className="cc-page-header">
        <div>
          <h1>Settings</h1>
          <p>
            Configure important CraveCraft
            platform settings.
          </p>
        </div>
      </div>

      {saved ? (
        <div className="cc-form-success">
          Settings saved successfully.
        </div>
      ) : null}

      <form onSubmit={handleSave}>
        <div className="cc-content-card">
          <div className="cc-content-card-header">
            <div>
              <h2>Platform Settings</h2>
              <p>
                Configure fees and delivery
                rules used by CraveCraft.
              </p>
            </div>
          </div>

          <div className="cc-form-grid">
            <div className="cc-form-group">
              <label htmlFor="platformName">
                Platform Name
              </label>

              <input
                id="platformName"
                name="platformName"
                type="text"
                value={settings.platformName}
                onChange={handleChange}
                placeholder="CraveCraft"
              />
            </div>

            <div className="cc-form-group">
              <label htmlFor="platformFee">
                Platform Fee (₹)
              </label>

              <input
                id="platformFee"
                name="platformFee"
                type="number"
                min="0"
                step="1"
                value={settings.platformFee}
                onChange={handleChange}
              />
            </div>

            <div className="cc-form-group">
              <label htmlFor="freeDeliveryThreshold">
                Free Delivery Above (₹)
              </label>

              <input
                id="freeDeliveryThreshold"
                name="freeDeliveryThreshold"
                type="number"
                min="0"
                step="1"
                value={
                  settings.freeDeliveryThreshold
                }
                onChange={handleChange}
              />
            </div>

            <div className="cc-form-group">
              <label htmlFor="defaultDeliveryFee">
                Default Delivery Fee (₹)
              </label>

              <input
                id="defaultDeliveryFee"
                name="defaultDeliveryFee"
                type="number"
                min="0"
                step="1"
                value={
                  settings.defaultDeliveryFee
                }
                onChange={handleChange}
              />
            </div>

            <div className="cc-form-group">
              <label htmlFor="maxFreeDeliveryDistance">
                Free Delivery Distance (km)
              </label>

              <input
                id="maxFreeDeliveryDistance"
                name="maxFreeDeliveryDistance"
                type="number"
                min="0"
                step="0.1"
                value={
                  settings.maxFreeDeliveryDistance
                }
                onChange={handleChange}
              />
            </div>
          </div>
        </div>

        <div className="cc-content-card">
          <div className="cc-content-card-header">
            <div>
              <h2>Support Contact</h2>
              <p>
                Contact information displayed to
                administrators and support users.
              </p>
            </div>
          </div>

          <div className="cc-form-grid">
            <div className="cc-form-group">
              <label htmlFor="supportEmail">
                Support Email
              </label>

              <input
                id="supportEmail"
                name="supportEmail"
                type="email"
                value={settings.supportEmail}
                onChange={handleChange}
                placeholder="support@cravecraft.com"
              />
            </div>

            <div className="cc-form-group">
              <label htmlFor="supportPhone">
                Support Phone
              </label>

              <input
                id="supportPhone"
                name="supportPhone"
                type="tel"
                value={settings.supportPhone}
                onChange={handleChange}
                placeholder="+91 00000 00000"
              />
            </div>
          </div>
        </div>

        <div className="cc-content-card">
          <div className="cc-content-card-header">
            <div>
              <h2>Platform Controls</h2>
              <p>
                Enable or disable selected platform
                operations.
              </p>
            </div>
          </div>

          <div className="cc-settings-options">
            <label className="cc-checkbox-row">
              <input
                type="checkbox"
                name="maintenanceMode"
                checked={
                  settings.maintenanceMode
                }
                onChange={handleChange}
              />

              <span>
                <strong>
                  Maintenance Mode
                </strong>
                <small>
                  Temporarily restrict normal
                  platform operations.
                </small>
              </span>
            </label>

            <label className="cc-checkbox-row">
              <input
                type="checkbox"
                name="allowNewRestaurants"
                checked={
                  settings.allowNewRestaurants
                }
                onChange={handleChange}
              />

              <span>
                <strong>
                  Allow New Restaurants
                </strong>
                <small>
                  Allow new restaurant registrations.
                </small>
              </span>
            </label>

            <label className="cc-checkbox-row">
              <input
                type="checkbox"
                name="allowNewDeliveryPartners"
                checked={
                  settings.allowNewDeliveryPartners
                }
                onChange={handleChange}
              />

              <span>
                <strong>
                  Allow New Delivery Partners
                </strong>
                <small>
                  Allow new delivery partner
                  registrations.
                </small>
              </span>
            </label>
          </div>
        </div>

        <div className="cc-page-actions">
          <button
            type="button"
            className="cc-button cc-button-secondary"
            onClick={handleReset}
          >
            Reset Defaults
          </button>

          <button
            type="submit"
            className="cc-button cc-button-primary"
          >
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
};

export default Settings;