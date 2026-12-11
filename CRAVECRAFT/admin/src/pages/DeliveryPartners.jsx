import { useEffect, useState } from "react";

import apiClient from "../services/api";

const DeliveryPartners = () => {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadPartners = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await apiClient.get(
        "/admin/delivery-partners"
      );

      const data =
        response.data?.data ??
        response.data?.deliveryPartners ??
        response.data ??
        [];

      setPartners(Array.isArray(data) ? data : []);
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          requestError?.message ||
          "Unable to load delivery partners."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPartners();
  }, []);

  const getName = (partner) =>
    partner.name ||
    partner.user?.name ||
    partner.fullName ||
    "-";

  const getPhone = (partner) =>
    partner.phone ||
    partner.mobile ||
    partner.user?.phone ||
    "-";

  const getStatus = (partner) =>
    partner.status ||
    (partner.isAvailable
      ? "Available"
      : "Unavailable");

  const getVehicle = (partner) =>
    partner.vehicleType ||
    partner.vehicle?.type ||
    "-";

  const getEarnings = (partner) =>
    partner.totalEarnings ??
    partner.earnings ??
    0;

  const formatCurrency = (value) =>
    `₹${Number(value || 0).toLocaleString(
      "en-IN"
    )}`;

  return (
    <div className="cc-page">
      <div className="cc-page-header">
        <div>
          <h1>Delivery Partners</h1>
          <p>
            Manage CraveCraft delivery partners and
            their current availability.
          </p>
        </div>

        <button
          type="button"
          className="cc-button cc-button-secondary"
          onClick={loadPartners}
          disabled={loading}
        >
          Refresh
        </button>
      </div>

      {error ? (
        <div
          className="cc-form-error"
          role="alert"
        >
          {error}
        </div>
      ) : null}

      <div className="cc-content-card">
        <div className="cc-content-card-header">
          <div>
            <h2>Delivery Partners</h2>
            <p>
              {partners.length} partner
              {partners.length === 1
                ? ""
                : "s"}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="cc-page-loading">
            Loading delivery partners...
          </div>
        ) : partners.length === 0 ? (
          <div className="cc-page-empty">
            No delivery partners found.
          </div>
        ) : (
          <div className="cc-table-wrapper">
            <table className="cc-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Vehicle</th>
                  <th>Status</th>
                  <th>Deliveries</th>
                  <th>Earnings</th>
                </tr>
              </thead>

              <tbody>
                {partners.map((partner) => {
                  const id =
                    partner._id ||
                    partner.id;

                  const status =
                    getStatus(partner);

                  return (
                    <tr key={id}>
                      <td>
                        <strong>
                          {getName(partner)}
                        </strong>
                      </td>

                      <td>
                        {getPhone(partner)}
                      </td>

                      <td>
                        {getVehicle(partner)}
                      </td>

                      <td>
                        <span
                          className={
                            status
                              .toLowerCase()
                              .replace(
                                /\s+/g,
                                "-"
                              )
                          }
                        >
                          {status}
                        </span>
                      </td>

                      <td>
                        {Number(
                          partner.totalDeliveries ??
                            partner.completedDeliveries ??
                            0
                        ).toLocaleString(
                          "en-IN"
                        )}
                      </td>

                      <td>
                        {formatCurrency(
                          getEarnings(partner)
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default DeliveryPartners;