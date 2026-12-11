import { useEffect, useMemo, useState } from "react";

import apiClient from "../services/api";
const SupportTickets = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] =
    useState("all");
  const [priorityFilter, setPriorityFilter] =
    useState("all");
  const [search, setSearch] = useState("");

  const loadTickets = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await apiClient.get(
        "/admin/support-tickets"
      );

      const data =
        response.data?.data ??
        response.data?.tickets ??
        response.data ??
        [];

      setTickets(
        Array.isArray(data) ? data : []
      );
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          requestError?.message ||
          "Unable to load support tickets."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const getTitle = (ticket) =>
    ticket.subject ||
    ticket.title ||
    ticket.issue ||
    "Support Request";

  const getCustomer = (ticket) =>
    ticket.user?.name ||
    ticket.customer?.name ||
    ticket.customerName ||
    ticket.userName ||
    "Unknown";

  const getEmail = (ticket) =>
    ticket.user?.email ||
    ticket.customer?.email ||
    ticket.email ||
    "-";

  const getStatus = (ticket) =>
    ticket.status ||
    ticket.ticketStatus ||
    "Open";

  const getPriority = (ticket) =>
    ticket.priority ||
    "Normal";

  const getCategory = (ticket) =>
    ticket.category ||
    ticket.type ||
    "General";

  const getDescription = (ticket) =>
    ticket.description ||
    ticket.message ||
    ticket.details ||
    "-";

  const formatDate = (value) => {
    if (!value) {
      return "-";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "-";
    }

    return date.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const getStatusClass = (status) =>
    String(status)
      .toLowerCase()
      .replace(/\s+/g, "-");

  const getPriorityClass = (priority) =>
    String(priority)
      .toLowerCase()
      .replace(/\s+/g, "-");

  const filteredTickets = useMemo(() => {
    const normalizedSearch =
      search.trim().toLowerCase();

    return tickets.filter((ticket) => {
      const status = String(
        getStatus(ticket)
      ).toLowerCase();

      const priority = String(
        getPriority(ticket)
      ).toLowerCase();

      const matchesStatus =
        statusFilter === "all" ||
        status === statusFilter;

      const matchesPriority =
        priorityFilter === "all" ||
        priority === priorityFilter;

      if (!normalizedSearch) {
        return (
          matchesStatus &&
          matchesPriority
        );
      }

      const searchableText = [
        getTitle(ticket),
        getCustomer(ticket),
        getEmail(ticket),
        getCategory(ticket),
        getDescription(ticket),
        getStatus(ticket),
        getPriority(ticket),
      ]
        .join(" ")
        .toLowerCase();

      return (
        matchesStatus &&
        matchesPriority &&
        searchableText.includes(
          normalizedSearch
        )
      );
    });
  }, [
    tickets,
    search,
    statusFilter,
    priorityFilter,
  ]);

  const updateTicketStatus = async (
    ticket,
    status
  ) => {
    const id =
      ticket._id ||
      ticket.id;

    if (!id) {
      return;
    }

    setError("");

    try {
      await apiClient.patch(
        `/admin/support-tickets/${id}/status`,
        { status }
      );

      setTickets((current) =>
        current.map((item) =>
          (item._id || item.id) === id
            ? {
                ...item,
                status,
                ticketStatus: status,
              }
            : item
        )
      );
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          requestError?.message ||
          "Unable to update ticket status."
      );
    }
  };

  return (
    <div className="cc-page">
      <div className="cc-page-header">
        <div>
          <h1>Support Tickets</h1>
          <p>
            Manage customer support requests and
            resolve reported issues.
          </p>
        </div>

        <button
          type="button"
          className="cc-button cc-button-secondary"
          onClick={loadTickets}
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
            <h2>Support Requests</h2>
            <p>
              Showing {filteredTickets.length} of{" "}
              {tickets.length} tickets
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
            placeholder="Search tickets, customers or issues..."
            aria-label="Search support tickets"
          />

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
            aria-label="Filter tickets by status"
          >
            <option value="all">
              All Statuses
            </option>
            <option value="open">
              Open
            </option>
            <option value="pending">
              Pending
            </option>
            <option value="in_progress">
              In Progress
            </option>
            <option value="resolved">
              Resolved
            </option>
            <option value="closed">
              Closed
            </option>
          </select>

          <select
            value={priorityFilter}
            onChange={(event) =>
              setPriorityFilter(
                event.target.value
              )
            }
            aria-label="Filter tickets by priority"
          >
            <option value="all">
              All Priorities
            </option>
            <option value="low">
              Low
            </option>
            <option value="normal">
              Normal
            </option>
            <option value="high">
              High
            </option>
            <option value="urgent">
              Urgent
            </option>
          </select>
        </div>

        {loading ? (
          <div className="cc-page-loading">
            Loading support tickets...
          </div>
        ) : filteredTickets.length === 0 ? (
          <div className="cc-page-empty">
            No support tickets found.
          </div>
        ) : (
          <div className="cc-table-wrapper">
            <table className="cc-table">
              <thead>
                <tr>
                  <th>Ticket</th>
                  <th>Customer</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredTickets.map(
                  (ticket) => {
                    const id =
                      ticket._id ||
                      ticket.id;

                    const status =
                      getStatus(ticket);

                    const priority =
                      getPriority(ticket);

                    return (
                      <tr key={id}>
                        <td>
                          <strong>
                            {ticket.ticketNumber ||
                              ticket.ticketId ||
                              `#${id}`}
                          </strong>
                          <br />
                          <span>
                            {getTitle(ticket)}
                          </span>
                        </td>

                        <td>
                          <strong>
                            {getCustomer(
                              ticket
                            )}
                          </strong>
                          <br />
                          <small>
                            {getEmail(ticket)}
                          </small>
                        </td>

                        <td>
                          {getCategory(ticket)}
                        </td>

                        <td>
                          <span
                            className={getPriorityClass(
                              priority
                            )}
                          >
                            {priority}
                          </span>
                        </td>

                        <td>
                          {getDescription(
                            ticket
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
                            ticket.createdAt ||
                              ticket.created_at
                          )}
                        </td>

                        <td>
                          <select
                            value={status}
                            onChange={(event) =>
                              updateTicketStatus(
                                ticket,
                                event.target.value
                              )
                            }
                            aria-label={`Update status for ${getTitle(
                              ticket
                            )}`}
                          >
                            <option value="open">
                              Open
                            </option>
                            <option value="pending">
                              Pending
                            </option>
                            <option value="in_progress">
                              In Progress
                            </option>
                            <option value="resolved">
                              Resolved
                            </option>
                            <option value="closed">
                              Closed
                            </option>
                          </select>
                        </td>
                      </tr>
                    );
                  }
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default SupportTickets;