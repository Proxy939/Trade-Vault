const TRADE_WRITABLE_FIELDS = [
  "tradeDate",
  "symbol",
  "segment",
  "direction",
  "entryTime",
  "exitTime",
  "entryPrice",
  "exitPrice",
  "quantity",
  "plannedStopLoss",
  "plannedTarget",
  "charges",
  "strategy",
  "marketCondition",
  "emotionEntry",
  "emotionDuring",
  "emotionExit",
  "rulesFollowed",
  "mistakes",
  "notes",
];

export const pickTradeFields = (tradeData = {}) => {
  const picked = {};

  if (!tradeData || typeof tradeData !== "object") {
    return picked;
  }

  for (const field of TRADE_WRITABLE_FIELDS) {
    if (
      Object.prototype.hasOwnProperty.call(tradeData, field) &&
      tradeData[field] !== undefined
    ) {
      picked[field] = tradeData[field];
    }
  }

  return picked;
};
