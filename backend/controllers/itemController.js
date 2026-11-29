const Item = require("../models/Item");
const Claim = require("../models/Claim");
const { findPossibleMatches } = require("../utils/matchHelper");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getItems = async (req, res, next) => {
  try {
    const { type, category, place, search, date, dateFrom, dateTo, status } =
      req.query;

    const filter = {};
    if (type && ["lost", "found"].includes(type)) {
      filter.type = type;
    }
    if (category && category !== "All") {
      filter.category = category;
    }
    // The public board shows actionable posts by default. Keep resolved records
    // in MongoDB and allow explicit status filters for history/admin workflows.
    filter.status = status && ["open", "claimed"].includes(status)
      ? status
      : "open";
    if (place && place.trim()) {
      filter.place = new RegExp(escapeRegex(place.trim()), "i");
    }
    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), "i");
      filter.$or = [{ title: regex }, { description: regex }, { place: regex }];
    }

    if (date) {
      const dayStart = new Date(date);
      dayStart.setUTCHours(0, 0, 0, 0);
      const dayEnd = new Date(date);
      dayEnd.setUTCHours(23, 59, 59, 999);
      if (!Number.isNaN(dayStart.getTime())) {
        filter.date = { $gte: dayStart, $lte: dayEnd };
      }
    } else if (dateFrom || dateTo) {
      filter.date = {};
      if (dateFrom) {
        const from = new Date(dateFrom);
        from.setUTCHours(0, 0, 0, 0);
        if (!Number.isNaN(from.getTime())) filter.date.$gte = from;
      }
      if (dateTo) {
        const to = new Date(dateTo);
        to.setUTCHours(23, 59, 59, 999);
        if (!Number.isNaN(to.getTime())) filter.date.$lte = to;
      }
      if (Object.keys(filter.date).length === 0) {
        delete filter.date;
      }
    }

    const items = await Item.find(filter)
      .populate("postedBy", "name email campusId role")
      .sort({ createdAt: -1 });

    return res.json({ items, categories: Item.ITEM_CATEGORIES });
  } catch (err) {
    next(err);
  }
};

const getSimilarItems = async (req, res, next) => {
  try {
    const { type, category, search = "" } = req.query;
    if (!["lost", "found"].includes(type) || !category) {
      return res.status(400).json({ message: "Type and category are required" });
    }
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(20, Math.max(1, Number.parseInt(req.query.limit, 10) || 8));
    const filter = { type, category, status: "open" };
    if (search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), "i");
      filter.$or = [{ title: regex }, { description: regex }, { place: regex }];
    }
    const [items, total] = await Promise.all([
      Item.find(filter)
        .populate("postedBy", "name campusId")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Item.countDocuments(filter),
    ]);
    return res.json({ items, total, page, pages: Math.ceil(total / limit), limit });
  } catch (err) {
    next(err);
  }
};

const getMyItems = async (req, res, next) => {
  try {
    const items = await Item.find({ postedBy: req.user._id })
      .populate("postedBy", "name email campusId role")
      .sort({ createdAt: -1 });
    return res.json({ items });
  } catch (err) {
    next(err);
  }
};

const getItemById = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id).populate(
      "postedBy",
      "name email campusId role"
    );
    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    const possibleMatches =
      item.type === "lost" ? await findPossibleMatches(item) : [];

    return res.json({ item, possibleMatches });
  } catch (err) {
    next(err);
  }
};

const getPossibleMatches = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    const possibleMatches = await findPossibleMatches(item);
    return res.json({ possibleMatches });
  } catch (err) {
    next(err);
  }
};

const createItem = async (req, res, next) => {
  try {
    const { type, title, description = "", category, place, date, photoUrl = "" } =
      req.body;

    if (!type || !title || !category || !place || !date) {
      return res.status(400).json({
        message: "Type, title, category, place, and date are required",
      });
    }

    const trimmedPhoto = photoUrl.trim();
    if (trimmedPhoto && !/^https?:\/\/.+/i.test(trimmedPhoto)) {
      return res.status(400).json({
        message: "Photo URL must start with http:// or https://",
      });
    }

    const item = await Item.create({
      type,
      title: title.trim(),
      description: description.trim(),
      category,
      place: place.trim(),
      date: new Date(date),
      photoUrl: trimmedPhoto,
      postedBy: req.user._id,
    });

    await item.populate("postedBy", "name email campusId role");

    const possibleMatches =
      item.type === "lost" ? await findPossibleMatches(item) : [];

    return res.status(201).json({
      message: `${type === "lost" ? "Lost" : "Found"} item posted successfully`,
      item,
      possibleMatches,
    });
  } catch (err) {
    next(err);
  }
};

const deleteItem = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    const isOwner = item.postedBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        message: "You are not authorized to delete this post",
      });
    }

    await Claim.deleteMany({ item: item._id });
    await item.deleteOne();

    return res.json({ message: "Post deleted successfully" });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getItems,
  getSimilarItems,
  getMyItems,
  getItemById,
  getPossibleMatches,
  createItem,
  deleteItem,
};
