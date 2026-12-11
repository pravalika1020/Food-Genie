const express = require("express");

const {
  getTickets,
  getTicketById,
  getTicketByNumber,
  createTicket,
  addMessage,
  closeTicket,
  reopenTicket,
  submitFeedback,
  getAdminTickets,
  getAdminTicketById,
  updateAdminTicket,
  addAdminMessage,
  getSupportStats,
} = require("../controllers/supportController");

const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");

const router = express.Router();

/*
|--------------------------------------------------------------------------
| Customer Support Routes
|--------------------------------------------------------------------------
*/

// Get logged-in user's support tickets
router.get(
  "/",
  protect,
  getTickets
);

// Get ticket by ID
router.get(
  "/:id",
  protect,
  getTicketById
);

// Get ticket by ticket number
router.get(
  "/number/:ticketNumber",
  protect,
  getTicketByNumber
);

// Create a support ticket
router.post(
  "/",
  protect,
  createTicket
);

// Add message to a ticket
router.post(
  "/:id/messages",
  protect,
  addMessage
);

// Close a support ticket
router.patch(
  "/:id/close",
  protect,
  closeTicket
);

// Reopen a support ticket
router.patch(
  "/:id/reopen",
  protect,
  reopenTicket
);

// Submit ticket feedback
router.post(
  "/:id/feedback",
  protect,
  submitFeedback
);

/*
|--------------------------------------------------------------------------
| Admin Support Routes
|--------------------------------------------------------------------------
*/

// Get all support tickets
router.get(
  "/admin/all",
  protect,
  adminOnly,
  getAdminTickets
);

// Get any support ticket
router.get(
  "/admin/:id",
  protect,
  adminOnly,
  getAdminTicketById
);

// Update support ticket
router.patch(
  "/admin/:id",
  protect,
  adminOnly,
  updateAdminTicket
);

// Add admin message
router.post(
  "/admin/:id/messages",
  protect,
  adminOnly,
  addAdminMessage
);

// Support dashboard statistics
router.get(
  "/admin/stats/overview",
  protect,
  adminOnly,
  getSupportStats
);

module.exports = router;