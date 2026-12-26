export const MAX_TRADE_SEARCH_LENGTH = 100;

const SEARCH_FIELDS = [
  "symbol",
  "strategy",
  "marketCondition",
  "status",
  "direction",
  "segment",
];

export const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const buildTradeSearchFilter = (search) => {
  if (typeof search !== "string") {
    return null;
  }

  const trimmedSearch = search.trim();

  if (!trimmedSearch) {
    return null;
  }

  const safeSearch = escapeRegex(
    trimmedSearch.slice(0, MAX_TRADE_SEARCH_LENGTH),
  );

  return SEARCH_FIELDS.map((field) => ({
    [field]: {
      $regex: safeSearch,
      $options: "i",
    },
  }));
};
