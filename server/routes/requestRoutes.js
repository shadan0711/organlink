const express = require("express");

const {
  createRequest,
  getReceivedRequests,
  updateRequestStatus,
  getMyRequests,
  cancelRequest,
} = require("../controllers/requestController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

const router = express.Router();

// Hospital creates a request
router.post(
  "/",
  protect,
  authorize("hospital"),
  createRequest
);

// Hospital views submitted requests
router.get(
  "/my-requests",
  protect,
  authorize("hospital"),
  getMyRequests
);

// Organ bank views incoming requests
router.get(
  "/received",
  protect,
  authorize("organBank"),
  getReceivedRequests
);

// Hospital cancels pending request
router.patch(
  "/:requestId/cancel",
  protect,
  authorize("hospital"),
  cancelRequest
);

// Organ bank approves or rejects requests
router.patch(
  "/:requestId/status",
  protect,
  authorize("organBank"),
  updateRequestStatus
);

module.exports = router;