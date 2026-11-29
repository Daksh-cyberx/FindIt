const Claim = require("../models/Claim");
const Item = require("../models/Item");
const Notification = require("../models/Notification");

const createClaim = async (req, res, next) => {
  try {
    const {
      itemId,
      message,
      contactInfo = "",
      isUrgent = false,
      urgentReason = "",
    } = req.body;

    if (!itemId || !message || !message.trim()) {
      return res.status(400).json({
        message: "Item ID and ownership details message are required",
      });
    }

    if (
      typeof isUrgent !== "boolean" ||
      typeof urgentReason !== "string" ||
      typeof contactInfo !== "string"
    ) {
      return res.status(400).json({ message: "Invalid urgency or contact details" });
    }
    if (isUrgent && !urgentReason.trim()) {
      return res.status(400).json({
        message: "Please explain why this claim is urgent",
      });
    }

    const item = await Item.findById(itemId);
    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    if (item.status !== "open") {
      return res
        .status(400)
        .json({ message: "This item has already been claimed/resolved" });
    }

    if (item.postedBy.toString() === req.user._id.toString()) {
      return res
        .status(400)
        .json({ message: "You cannot claim your own posted item" });
    }

    const existingPending = await Claim.findOne({
      item: item._id,
      claimant: req.user._id,
      status: "pending",
    });

    if (existingPending) {
      return res.status(409).json({
        message: "You already have a pending claim for this item",
      });
    }

    const claim = await Claim.create({
      item: item._id,
      claimant: req.user._id,
      finder: item.postedBy,
      message: message.trim(),
      contactInfo: contactInfo.trim(),
      isUrgent,
      urgentReason: isUrgent ? urgentReason.trim() : "",
    });

    await Notification.create({
      recipient: item.postedBy,
      type: "new_claim",
      item: item._id,
      claim: claim._id,
      message: `${isUrgent ? "Urgent claim" : "New claim"} from ${req.user.name} for “${item.title}”`,
    });

    await claim.populate([
      { path: "item", select: "title type category place date status photoUrl" },
      { path: "claimant", select: "name email campusId" },
      { path: "finder", select: "name email campusId" },
    ]);

    return res.status(201).json({
      message: "Claim submitted! The finder will review your request.",
      claim,
    });
  } catch (err) {
    next(err);
  }
};

const getMyClaims = async (req, res, next) => {
  try {
    const populateFields = [
      { path: "item", select: "title type category place date status photoUrl" },
      { path: "claimant", select: "name email campusId" },
      { path: "finder", select: "name email campusId" },
    ];

    const [submittedClaims, receivedClaims] = await Promise.all([
      Claim.find({ claimant: req.user._id })
        .populate(populateFields)
        .sort({ createdAt: -1 }),
      Claim.find({ finder: req.user._id })
        .populate(populateFields)
        .sort({ createdAt: -1 }),
    ]);

    return res.json({ submittedClaims, receivedClaims });
  } catch (err) {
    next(err);
  }
};

const updateClaimStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!["approved", "rejected"].includes(status)) {
      return res
        .status(400)
        .json({ message: "Status must be 'approved' or 'rejected'" });
    }

    const claim = await Claim.findById(req.params.id);
    if (!claim) {
      return res.status(404).json({ message: "Claim not found" });
    }

    if (claim.finder.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "Only the finder who posted this item can approve or reject claims",
      });
    }

    if (claim.status !== "pending") {
      return res
        .status(400)
        .json({ message: `Claim has already been ${claim.status}` });
    }

    claim.status = status;
    claim.reviewedAt = new Date();
    await claim.save();

    if (status === "approved") {
      await Item.findByIdAndUpdate(claim.item, { status: "claimed" });
      await Claim.updateMany(
        {
          item: claim.item,
          _id: { $ne: claim._id },
          status: "pending",
        },
        { status: "rejected", reviewedAt: new Date() }
      );
    }

    await claim.populate([
      { path: "item", select: "title type category place date status photoUrl" },
      { path: "claimant", select: "name email campusId" },
      { path: "finder", select: "name email campusId" },
    ]);

    return res.json({
      message: `Claim ${status} successfully`,
      claim,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { createClaim, getMyClaims, updateClaimStatus };
