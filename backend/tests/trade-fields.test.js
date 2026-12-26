import assert from "node:assert/strict";
import { describe, it } from "node:test";
import mongoose from "mongoose";

import { pickTradeFields } from "../src/modules/trades/trade-fields.js";
import Trade from "../src/modules/trades/trade.model.js";

const writableTrade = {
  tradeDate: "2026-01-01",
  symbol: "NIFTY",
  segment: "FUTURES",
  direction: "LONG",
  entryTime: "2026-01-01T10:00:00.000Z",
  exitTime: "2026-01-01T11:00:00.000Z",
  entryPrice: 100,
  exitPrice: 110,
  quantity: 1,
  plannedStopLoss: 90,
  plannedTarget: 120,
  charges: 20,
  strategy: "Breakout",
  marketCondition: "Trending",
  emotionEntry: "Calm",
  emotionDuring: "Focused",
  emotionExit: "Relieved",
  rulesFollowed: true,
  mistakes: "",
  notes: "Held the plan",
};

describe("pickTradeFields", () => {
  it("keeps client-writable journal fields", () => {
    assert.deepEqual(pickTradeFields(writableTrade), writableTrade);
  });

  it("drops ownership, screenshot, metric, and identity fields", () => {
    const picked = pickTradeFields({
      ...writableTrade,
      user: "64b0f2c8a1b2c3d4e5f60789",
      screenshots: [
        {
          url: "https://evil.example/track.png",
          publicId: "attacker",
        },
      ],
      grossPnL: 9999,
      netPnL: 9999,
      rMultiple: 50,
      status: "WIN",
      _id: "64b0f2c8a1b2c3d4e5f60780",
      createdAt: "2020-01-01T00:00:00.000Z",
      updatedAt: "2020-01-01T00:00:00.000Z",
    });

    assert.deepEqual(picked, writableTrade);
    assert.equal("user" in picked, false);
    assert.equal("screenshots" in picked, false);
    assert.equal("grossPnL" in picked, false);
    assert.equal("netPnL" in picked, false);
    assert.equal("rMultiple" in picked, false);
    assert.equal("status" in picked, false);
  });

  it("ignores inherited properties and non-object input", () => {
    const inherited = Object.create({ user: "attacker", symbol: "HACK" });
    inherited.notes = "kept";

    assert.deepEqual(pickTradeFields(inherited), { notes: "kept" });
    assert.deepEqual(pickTradeFields(null), {});
    assert.deepEqual(pickTradeFields(undefined), {});
  });

  it("does not reassign trade ownership or screenshots when applying picked fields", () => {
    const ownerId = new mongoose.Types.ObjectId();
    const victimId = new mongoose.Types.ObjectId();

    const trade = new Trade({
      user: ownerId,
      tradeDate: new Date("2026-01-01"),
      symbol: "NIFTY",
      segment: "FUTURES",
      direction: "LONG",
      entryTime: new Date("2026-01-01T10:00:00.000Z"),
      exitTime: new Date("2026-01-01T11:00:00.000Z"),
      entryPrice: 100,
      exitPrice: 110,
      quantity: 1,
      plannedStopLoss: 90,
      plannedTarget: 120,
      charges: 0,
      screenshots: [
        {
          url: "https://res.cloudinary.com/demo/image.png",
          publicId: "tradevault/original",
        },
      ],
      grossPnL: 10,
      netPnL: 10,
      rMultiple: 1,
      status: "WIN",
    });

    trade.set({
      ...pickTradeFields({
        symbol: "BANKNIFTY",
        user: victimId.toString(),
        screenshots: [
          {
            url: "https://evil.example/track.png",
            publicId: "attacker",
          },
        ],
      }),
      grossPnL: 10,
      netPnL: 10,
      rMultiple: 1,
      status: "WIN",
    });

    assert.equal(String(trade.user), String(ownerId));
    assert.equal(trade.symbol, "BANKNIFTY");
    assert.equal(trade.screenshots.length, 1);
    assert.equal(trade.screenshots[0].publicId, "tradevault/original");
  });
});
