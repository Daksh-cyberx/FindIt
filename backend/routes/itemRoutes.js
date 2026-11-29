const express = require("express");
const {
  getItems,
  getSimilarItems,
  getMyItems,
  getItemById,
  getPossibleMatches,
  createItem,
  deleteItem,
} = require("../controllers/itemController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", getItems);
router.get("/similar", getSimilarItems);
router.get("/my", protect, getMyItems);
router.get("/:id/matches", getPossibleMatches);
router.get("/:id", getItemById);
router.post("/", protect, createItem);
router.delete("/:id", protect, deleteItem);

module.exports = router;
