const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const {
  getMyNotifications,
  markNotificationsRead,
} = require("../controllers/notificationController");

const router = express.Router();
router.use(protect);
router.get("/", getMyNotifications);
router.patch("/read", markNotificationsRead);

module.exports = router;
