const mongoose = require("mongoose");

const ITEM_CATEGORIES = [
  "Electronics",
  "ID & Cards",
  "Books & Notes",
  "Keys",
  "Bags & Wallets",
  "Accessories",
  "Clothing",
  "Other",
];

const itemSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["lost", "found"],
      required: [true, "Item type (lost or found) is required"],
    },
    title: {
      type: String,
      required: [true, "Item title is required"],
      trim: true,
      minlength: [2, "Title must be at least 2 characters"],
      maxlength: [120, "Title cannot exceed 120 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, "Description cannot exceed 1000 characters"],
      default: "",
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: ITEM_CATEGORIES,
    },
    place: {
      type: String,
      required: [true, "Place is required"],
      trim: true,
      maxlength: [120, "Place cannot exceed 120 characters"],
    },
    date: {
      type: Date,
      required: [true, "Date is required"],
    },
    photoUrl: {
      type: String,
      trim: true,
      default: "",
    },
    status: {
      type: String,
      enum: ["open", "claimed"],
      default: "open",
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

itemSchema.index({ type: 1, category: 1, date: -1 });
itemSchema.index({ postedBy: 1, createdAt: -1 });

module.exports = mongoose.model("Item", itemSchema);
module.exports.ITEM_CATEGORIES = ITEM_CATEGORIES;
