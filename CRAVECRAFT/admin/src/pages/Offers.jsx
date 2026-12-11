import { useEffect, useState } from "react";

import apiClient from "../services/api";

const Offers = () => {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOffers = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await apiClient.get("/admin/offers");

      const data =
        response.data?.data ??
        response.data?.offers ??
        response.data ??
        [];

      setOffers(Array.isArray(data) ? data : []);
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          requestError?.message ||
          "Unable to load offers."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOffers();
  }, []);

  const getOfferName = (offer) =>
    offer.name ||
    offer.title ||
    offer.code ||
    "Unnamed Offer";

  const getDiscount = (offer) => {
    if (
      offer.discountPercentage !== undefined &&
      offer.discountPercentage !== null
    ) {
      return `${offer.discountPercentage}%`;
    }

    if (
      offer.discountPercent !== undefined &&
      offer.discountPercent !== null
    ) {
      return `${offer.discountPercent}%`;
    }

    if (
      offer.discountAmount !== undefined &&
      offer.discountAmount !== null
    ) {
      return `₹${Number(
        offer.discountAmount
      ).toLocaleString("en-IN")}`;
    }

    if (
      offer.amount !== undefined &&
      offer.amount !== null
    ) {
      return `₹${Number(
        offer.amount
      ).toLocaleString("en-IN")}`;
    }

    return "-";
  };

  const getValidity = (offer) => {
    const start = offer.startDate || offer.validFrom;
    const end = offer.endDate || offer.validUntil;

    if (!start && !end) {
      return "-";
    }

    const formatDate = (date) => {
      if (!date) return "-";

      const parsedDate = new Date(date);

      if (Number.isNaN(parsedDate.getTime())) {
        return "-";
      }

      return parsedDate.toLocaleDateString("en-IN");
    };

    return `${formatDate(start)} - ${formatDate(end)}`;
  };

  const getStatus = (offer) => {
    if (offer.status) {
      return offer.status;
    }

    if (offer.isActive !== undefined) {
      return offer.isActive
        ? "Active"
        : "Inactive";
    }

    const endDate =
      offer.endDate || offer.validUntil;

    if (endDate) {
      const end = new Date(endDate);

      if (
        !Number.isNaN(end.getTime()) &&
        end < new Date()
      ) {
        return "Expired";
      }
    }

    return "Active";
  };

  const getStatusClass = (status) =>
    String(status)
      .toLowerCase()
      .replace(/\s+/g, "-");

  return (
    <div className="cc-page">
      <div className="cc-page-header">
        <div>
          <h1>Offers</h1>
          <p>
            Manage discounts and promotional offers
            across CraveCraft.
          </p>
        </div>

        <button
          type="button"
          className="cc-button cc-button-secondary"
          onClick={loadOffers}
          disabled={loading}
        >
          {loading ? "Loading..." : "Refresh"}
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
            <h2>Promotional Offers</h2>
            <p>
              {offers.length} offer
              {offers.length === 1 ? "" : "s"}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="cc-page-loading">
            Loading offers...
          </div>
        ) : offers.length === 0 ? (
          <div className="cc-page-empty">
            No offers found.
          </div>
        ) : (
          <div className="cc-table-wrapper">
            <table className="cc-table">
              <thead>
                <tr>
                  <th>Offer</th>
                  <th>Code</th>
                  <th>Discount</th>
                  <th>Validity</th>
                  <th>Usage Limit</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {offers.map((offer) => {
                  const id =
                    offer._id ||
                    offer.id;

                  const status =
                    getStatus(offer);

                  return (
                    <tr key={id}>
                      <td>
                        <strong>
                          {getOfferName(offer)}
                        </strong>
                      </td>

                      <td>
                        {offer.code || "-"}
                      </td>

                      <td>
                        {getDiscount(offer)}
                      </td>

                      <td>
                        {getValidity(offer)}
                      </td>

                      <td>
                        {offer.usageLimit ??
                          offer.maxUses ??
                          "Unlimited"}
                      </td>

                      <td>
                        <span
                          className={getStatusClass(
                            status
                          )}
                        >
                          {status}
                        </span>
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

export default Offers;