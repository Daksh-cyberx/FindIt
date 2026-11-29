const Item = require("../models/Item");

const STOP_WORDS = new Set([
  "the",
  "and",
  "for",
  "with",
  "lost",
  "found",
  "item",
  "my",
  "in",
  "at",
  "on",
  "of",
  "to",
  "a",
  "an",
  "near",
  "around",
]);

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Extracts normalized keywords from an item title.
 */
const extractKeywords = (title = "") => {
  const tokens = title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length >= 2);

  const meaningful = tokens.filter((word) => !STOP_WORDS.has(word));
  return meaningful.length > 0 ? meaningful : tokens;
};

/**
 * Finds open "found" items matching a lost item's category,
 * sharing at least one similar title keyword, within +-7 days.
 */
const findPossibleMatches = async (lostItem) => {
  if (!lostItem || lostItem.type !== "lost") {
    return [];
  }

  const lostDate = new Date(lostItem.date);
  const minDate = new Date(lostDate.getTime() - 7 * MS_PER_DAY);
  minDate.setUTCHours(0, 0, 0, 0);

  const maxDate = new Date(lostDate.getTime() + 7 * MS_PER_DAY);
  maxDate.setUTCHours(23, 59, 59, 999);

  const candidates = await Item.find({
    type: "found",
    status: "open",
    category: lostItem.category,
    date: { $gte: minDate, $lte: maxDate },
    _id: { $ne: lostItem._id },
  })
    .populate("postedBy", "name email campusId role")
    .lean();

  const lostKeywords = extractKeywords(lostItem.title);
  if (lostKeywords.length === 0) {
    return [];
  }

  const lostPlaceLower = (lostItem.place || "").trim().toLowerCase();

  const matches = [];
  for (const candidate of candidates) {
    const foundKeywords = extractKeywords(candidate.title);
    const matchedKeywords = new Set();

    for (const lk of lostKeywords) {
      for (const fk of foundKeywords) {
        const isExact = lk === fk;
        const isSubstring =
          lk.length >= 3 && fk.length >= 3 && (lk.includes(fk) || fk.includes(lk));
        if (isExact || isSubstring) {
          matchedKeywords.add(fk);
        }
      }
    }

    if (matchedKeywords.size === 0) {
      continue;
    }

    const foundDate = new Date(candidate.date);
    const daysDifference = Math.round(
      Math.abs(foundDate.getTime() - lostDate.getTime()) / MS_PER_DAY
    );

    if (daysDifference > 7) {
      continue;
    }

    const candidatePlaceLower = (candidate.place || "").trim().toLowerCase();
    const samePlace =
      Boolean(lostPlaceLower) &&
      Boolean(candidatePlaceLower) &&
      (candidatePlaceLower.includes(lostPlaceLower) ||
        lostPlaceLower.includes(candidatePlaceLower));

    const score =
      matchedKeywords.size * 10 + (samePlace ? 5 : 0) + (7 - daysDifference);

    matches.push({
      ...candidate,
      matchMeta: {
        matchedKeywords: Array.from(matchedKeywords),
        daysDifference,
        samePlace,
        score,
      },
    });
  }

  matches.sort((a, b) => b.matchMeta.score - a.matchMeta.score);
  return matches;
};

module.exports = { findPossibleMatches, extractKeywords };
