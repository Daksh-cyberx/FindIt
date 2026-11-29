const express = require("express");
const {
  getAdminStats,
  getAllItemsForAdmin,
  removeFakePost,
} = require("../controllers/adminController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

// All routes in /api/admin require authenticated security staff ("admin") role
router.use(protect, authorizeRoles("admin"));

router.get("/stats", getAdminStats);
router.get("/items", getAllItemsForAdmin);
router.delete("/items/:id", removeFakePost);

module.exports = router;
