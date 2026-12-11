import { useEffect, useState } from "react";

import apiClient from "../services/api";

const initialForm = {
  code: "",
  description: "",
  discountType: "percentage",
  discountValue: "",
  minimumOrderAmount: "",
  maximumDiscount: "",
  usageLimit: "",
  expiresAt: "",
  isActive: true,
};

const Coupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadCoupons = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await apiClient.get("/coupons");

      const data =
        response.data?.data ??
        response.data?.coupons ??
        response.data ??
        [];

      setCoupons(Array.isArray(data) ? data : []);
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          requestError?.message ||
          "Unable to load coupons."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCoupons();
  }, []);

  const handleChange = (event) => {
    const { name, value, type, checked } =
      event.target;

    setForm((current) => ({
      ...current,
      [name]:
        type === "checkbox" ? checked : value,
    }));

    if (error) {
      setError("");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.code.trim()) {
      setError("Coupon code is required.");
      return;
    }

    if (
      !form.discountValue ||
      Number(form.discountValue) <= 0
    ) {
      setError("Enter a valid discount value.");
      return;
    }

    setSaving(true);

    try {
      await apiClient.post("/coupons", {
        code: form.code.trim().toUpperCase(),
        description: form.description.trim(),
        discountType: form.discountType,
        discountValue: Number(
          form.discountValue
        ),
        minimumOrderAmount:
          form.minimumOrderAmount
            ? Number(form.minimumOrderAmount)
            : 0,
        maximumDiscount:
          form.maximumDiscount
            ? Number(form.maximumDiscount)
            : undefined,
        usageLimit: form.usageLimit
          ? Number(form.usageLimit)
          : undefined,
        expiresAt: form.expiresAt || undefined,
        isActive: form.isActive,
      });

      setForm(initialForm);
      await loadCoupons();
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          requestError?.message ||
          "Unable to create coupon."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (coupon) => {
    const couponId =
      coupon?._id || coupon?.id;

    if (!couponId) {
      return;
    }

    const confirmed = window.confirm(
      `Delete coupon "${coupon.code || ""}"?`
    );

    if (!confirmed) {
      return;
    }

    setError("");

    try {
      await apiClient.delete(
        `/coupons/${couponId}`
      );

      setCoupons((current) =>
        current.filter(
          (item) =>
            (item._id || item.id) !== couponId
        )
      );
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          requestError?.message ||
          "Unable to delete coupon."
      );
    }
  };

  const formatDate = (value) => {
    if (!value) {
      return "-";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "-";
    }

    return date.toLocaleDateString("en-IN");
  };

  const formatDiscount = (coupon) => {
    const value = Number(
      coupon.discountValue || 0
    );

    const type =
      coupon.discountType ||
      coupon.type ||
      "percentage";

    return type === "percentage"
      ? `${value}%`
      : `₹${value.toLocaleString("en-IN")}`;
  };

  return (
    <div className="cc-page">
      <div className="cc-page-header">
        <div>
          <h1>Coupons</h1>
          <p>
            Create and manage CraveCraft discount
            coupons.
          </p>
        </div>

        <button
          type="button"
          className="cc-button cc-button-secondary"
          onClick={loadCoupons}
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
            <h2>Create Coupon</h2>
            <p>
              Configure a new discount coupon.
            </p>
          </div>
        </div>

        <form
          className="cc-form"
          onSubmit={handleSubmit}
        >
          <div className="cc-form-grid">
            <div className="cc-form-group">
              <label htmlFor="coupon-code">
                Coupon Code
              </label>

              <input
                id="coupon-code"
                name="code"
                type="text"
                value={form.code}
                onChange={handleChange}
                placeholder="CRAVE50"
                maxLength={30}
                required
              />
            </div>

            <div className="cc-form-group">
              <label htmlFor="coupon-discount-type">
                Discount Type
              </label>

              <select
                id="coupon-discount-type"
                name="discountType"
                value={form.discountType}
                onChange={handleChange}
              >
                <option value="percentage">
                  Percentage
                </option>

                <option value="fixed">
                  Fixed Amount
                </option>
              </select>
            </div>

            <div className="cc-form-group">
              <label htmlFor="coupon-discount-value">
                Discount Value
              </label>

              <input
                id="coupon-discount-value"
                name="discountValue"
                type="number"
                min="0"
                step="0.01"
                value={form.discountValue}
                onChange={handleChange}
                placeholder="50"
                required
              />
            </div>

            <div className="cc-form-group">
              <label htmlFor="coupon-minimum-order">
                Minimum Order Amount
              </label>

              <input
                id="coupon-minimum-order"
                name="minimumOrderAmount"
                type="number"
                min="0"
                step="0.01"
                value={
                  form.minimumOrderAmount
                }
                onChange={handleChange}
                placeholder="299"
              />
            </div>

            <div className="cc-form-group">
              <label htmlFor="coupon-maximum-discount">
                Maximum Discount
              </label>

              <input
                id="coupon-maximum-discount"
                name="maximumDiscount"
                type="number"
                min="0"
                step="0.01"
                value={
                  form.maximumDiscount
                }
                onChange={handleChange}
                placeholder="100"
              />
            </div>

            <div className="cc-form-group">
              <label htmlFor="coupon-usage-limit">
                Usage Limit
              </label>

              <input
                id="coupon-usage-limit"
                name="usageLimit"
                type="number"
                min="1"
                value={form.usageLimit}
                onChange={handleChange}
                placeholder="100"
              />
            </div>

            <div className="cc-form-group">
              <label htmlFor="coupon-expires">
                Expiry Date
              </label>

              <input
                id="coupon-expires"
                name="expiresAt"
                type="datetime-local"
                value={form.expiresAt}
                onChange={handleChange}
              />
            </div>

            <div className="cc-form-checkboxes">
              <label>
                <input
                  type="checkbox"
                  name="isActive"
                  checked={form.isActive}
                  onChange={handleChange}
                />
                Active
              </label>
            </div>

            <div className="cc-form-group cc-form-group-full">
              <label htmlFor="coupon-description">
                Description
              </label>

              <textarea
                id="coupon-description"
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe this coupon"
                rows={3}
              />
            </div>
          </div>

          <div className="cc-form-actions">
            <button
              type="submit"
              className="cc-button cc-button-primary"
              disabled={saving}
            >
              {saving
                ? "Creating..."
                : "Create Coupon"}
            </button>
          </div>
        </form>
      </div>

      <div className="cc-content-card">
        <div className="cc-content-card-header">
          <div>
            <h2>All Coupons</h2>
            <p>
              {coupons.length} coupon
              {coupons.length === 1
                ? ""
                : "s"}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="cc-page-loading">
            Loading coupons...
          </div>
        ) : coupons.length === 0 ? (
          <div className="cc-page-empty">
            No coupons found.
          </div>
        ) : (
          <div className="cc-table-wrapper">
            <table className="cc-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Discount</th>
                  <th>Minimum Order</th>
                  <th>Usage Limit</th>
                  <th>Expiry</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {coupons.map((coupon) => {
                  const couponId =
                    coupon._id || coupon.id;

                  const active =
                    coupon.isActive ??
                    coupon.active ??
                    true;

                  return (
                    <tr key={couponId}>
                      <td>
                        <strong>
                          {coupon.code || "-"}
                        </strong>
                      </td>

                      <td>
                        {formatDiscount(coupon)}
                      </td>

                      <td>
                        ₹
                        {Number(
                          coupon.minimumOrderAmount ||
                            coupon.minOrderAmount ||
                            0
                        ).toLocaleString(
                          "en-IN"
                        )}
                      </td>

                      <td>
                        {coupon.usageLimit ??
                          "Unlimited"}
                      </td>

                      <td>
                        {formatDate(
                          coupon.expiresAt
                        )}
                      </td>

                      <td>
                        {active
                          ? "Active"
                          : "Inactive"}
                      </td>

                      <td>
                        <button
                          type="button"
                          className="cc-button cc-button-danger"
                          onClick={() =>
                            handleDelete(
                              coupon
                            )
                          }
                        >
                          Delete
                        </button>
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

export default Coupons;