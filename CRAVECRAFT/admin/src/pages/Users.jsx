import { useEffect, useMemo, useState } from "react";

import apiClient from "../services/api";

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] =
    useState("all");
  const [search, setSearch] = useState("");

  const loadUsers = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await apiClient.get(
        "/admin/users"
      );

      const data =
        response.data?.data ??
        response.data?.users ??
        response.data ??
        [];

      setUsers(
        Array.isArray(data) ? data : []
      );
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          requestError?.message ||
          "Unable to load users."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const getName = (user) =>
    user.name ||
    user.fullName ||
    [
      user.firstName,
      user.lastName,
    ]
      .filter(Boolean)
      .join(" ") ||
    "Unnamed User";

  const getEmail = (user) =>
    user.email || "-";

  const getPhone = (user) =>
    user.phone ||
    user.mobile ||
    user.phoneNumber ||
    "-";

  const getRole = (user) =>
    user.role || "customer";

  const getStatus = (user) =>
    user.status ||
    (user.isActive === false
      ? "Inactive"
      : "Active");

  const getOrders = (user) =>
    Number(
      user.totalOrders ??
        user.orderCount ??
        user.ordersCount ??
        0
    );

  const getSpent = (user) =>
    Number(
      user.totalSpent ??
        user.totalOrderValue ??
        user.spending ??
        0
    );

  const formatCurrency = (value) =>
    `₹${Number(value || 0).toLocaleString(
      "en-IN"
    )}`;

  const formatDate = (value) => {
    if (!value) {
      return "-";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "-";
    }

    return date.toLocaleDateString(
      "en-IN",
      {
        dateStyle: "medium",
      }
    );
  };

  const getStatusClass = (status) =>
    String(status)
      .toLowerCase()
      .replace(/\s+/g, "-");

  const filteredUsers = useMemo(() => {
    const normalizedSearch =
      search.trim().toLowerCase();

    return users.filter((user) => {
      const status = String(
        getStatus(user)
      ).toLowerCase();

      const matchesStatus =
        statusFilter === "all" ||
        status === statusFilter;

      if (!normalizedSearch) {
        return matchesStatus;
      }

      const searchableText = [
        getName(user),
        getEmail(user),
        getPhone(user),
        getRole(user),
        getStatus(user),
      ]
        .join(" ")
        .toLowerCase();

      return (
        matchesStatus &&
        searchableText.includes(
          normalizedSearch
        )
      );
    });
  }, [
    users,
    search,
    statusFilter,
  ]);

  const updateUserStatus = async (
    user,
    status
  ) => {
    const id =
      user._id ||
      user.id;

    if (!id) {
      return;
    }

    setError("");

    try {
      await apiClient.patch(
        `/admin/users/${id}/status`,
        { status }
      );

      setUsers((current) =>
        current.map((item) =>
          (item._id || item.id) === id
            ? {
                ...item,
                status,
                isActive: status === "active",
              }
            : item
        )
      );
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          requestError?.message ||
          "Unable to update user status."
      );
    }
  };

  return (
    <div className="cc-page">
      <div className="cc-page-header">
        <div>
          <h1>Users</h1>
          <p>
            Manage CraveCraft customers and
            account status.
          </p>
        </div>

        <button
          type="button"
          className="cc-button cc-button-secondary"
          onClick={loadUsers}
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

      <div className="cc-dashboard-grid">
        <div className="cc-stat-card">
          <span>Total Users</span>
          <strong>{users.length}</strong>
        </div>

        <div className="cc-stat-card">
          <span>Active Users</span>
          <strong>
            {
              users.filter(
                (user) =>
                  String(
                    getStatus(user)
                  ).toLowerCase() ===
                  "active"
              ).length
            }
          </strong>
        </div>

        <div className="cc-stat-card">
          <span>Inactive Users</span>
          <strong>
            {
              users.filter(
                (user) =>
                  String(
                    getStatus(user)
                  ).toLowerCase() ===
                  "inactive"
              ).length
            }
          </strong>
        </div>
      </div>

      <div className="cc-content-card">
        <div className="cc-content-card-header">
          <div>
            <h2>Customer Accounts</h2>
            <p>
              Showing {filteredUsers.length} of{" "}
              {users.length} users
            </p>
          </div>
        </div>

        <div className="cc-page-toolbar">
          <input
            type="search"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Search name, email or phone..."
            aria-label="Search users"
          />

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
            aria-label="Filter users by status"
          >
            <option value="all">
              All Statuses
            </option>
            <option value="active">
              Active
            </option>
            <option value="inactive">
              Inactive
            </option>
            <option value="blocked">
              Blocked
            </option>
          </select>
        </div>

        {loading ? (
          <div className="cc-page-loading">
            Loading users...
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="cc-page-empty">
            No users found.
          </div>
        ) : (
          <div className="cc-table-wrapper">
            <table className="cc-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Orders</th>
                  <th>Total Spent</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => {
                  const id =
                    user._id ||
                    user.id;

                  const status =
                    getStatus(user);

                  const normalizedStatus =
                    String(status).toLowerCase();

                  return (
                    <tr key={id}>
                      <td>
                        <strong>
                          {getName(user)}
                        </strong>
                      </td>

                      <td>
                        {getEmail(user)}
                      </td>

                      <td>
                        {getPhone(user)}
                      </td>

                      <td>
                        {getRole(user)}
                      </td>

                      <td>
                        {getOrders(user).toLocaleString(
                          "en-IN"
                        )}
                      </td>

                      <td>
                        {formatCurrency(
                          getSpent(user)
                        )}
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

                      <td>
                        {formatDate(
                          user.createdAt ||
                            user.created_at
                        )}
                      </td>

                      <td>
                        {normalizedStatus ===
                        "active" ? (
                          <button
                            type="button"
                            className="cc-button cc-button-small cc-button-danger"
                            onClick={() =>
                              updateUserStatus(
                                user,
                                "inactive"
                              )
                            }
                          >
                            Deactivate
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="cc-button cc-button-small cc-button-primary"
                            onClick={() =>
                              updateUserStatus(
                                user,
                                "active"
                              )
                            }
                          >
                            Activate
                          </button>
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

export default Users;