const Item = require("../models/Item");
const Claim = require("../models/Claim");
const User = require("../models/User");

const getAdminStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalItems,
      lostItems,
      foundItems,
      openItems,
      claimedItems,
      pendingClaims,
    ] = await Promise.all([
      User.countDocuments(),
      Item.countDocuments(),
      Item.countDocuments({ type: "lost" }),
      Item.countDocuments({ type: "found" }),
      Item.countDocuments({ status: "open" }),
      Item.countDocuments({ status: "claimed" }),
      Claim.countDocuments({ status: "pending" }),
    ]);

    return res.json({
      stats: {
        totalUsers,
        totalItems,
        lostItems,
        foundItems,
        openItems,
        claimedItems,
        pendingClaims,
      },
    });
  } catch (err) {
    next(err);
  }
};

const getAllItemsForAdmin = async (req, res, next) => {
  try {
    const [items, claimCounts] = await Promise.all([
      Item.find()
        .populate("postedBy", "name email campusId role")
        .sort({ createdAt: -1 })
        .lean(),
      Claim.aggregate([{ $group: { _id: "$item", count: { $sum: 1 } } }]),
    ]);

    const countMap = new Map(
      claimCounts.map((entry) => [entry._id.toString(), entry.count])
    );

    const enriched = items.map((item) => ({
      ...item,
      claimCount: countMap.get(item._id.toString()) || 0,
    }));

    return res.json({ items: enriched });
  } catch (err) {
    next(err);
  }
};

const removeFakePost = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: "Post not found" });
    }

    await Claim.deleteMany({ item: item._id });
    await item.deleteOne();

    return res.json({
      message: "Fake or invalid post removed by security staff",
      removedId: req.params.id,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAdminStats,
  getAllItemsForAdmin,
  removeFakePost,
};
