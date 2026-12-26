import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  MAX_TRADE_SEARCH_LENGTH,
  buildTradeSearchFilter,
  escapeRegex,
} from "../src/modules/trades/trade-search.js";

describe("escapeRegex", () => {
  it("escapes regex metacharacters so search is treated as a literal", () => {
    assert.equal(escapeRegex("NIFTY.FO"), "NIFTY\\.FO");
    assert.equal(escapeRegex("(a+)+$"), "\\(a\\+\\)\\+\\$");
    assert.equal(escapeRegex("bank[nifty]|ce"), "bank\\[nifty\\]\\|ce");
  });
});

describe("buildTradeSearchFilter", () => {
  it("builds a case-insensitive literal search across journal fields", () => {
    const filter = buildTradeSearchFilter("  nifty  ");

    assert.equal(filter.length, 6);
    assert.deepEqual(
      filter.map((clause) => Object.keys(clause)[0]),
      [
        "symbol",
        "strategy",
        "marketCondition",
        "status",
        "direction",
        "segment",
      ],
    );
    assert.deepEqual(filter[0], {
      symbol: {
        $regex: "nifty",
        $options: "i",
      },
    });
  });

  it("escapes ReDoS and wildcard payloads before they reach MongoDB", () => {
    const filter = buildTradeSearchFilter("(a+)+$");

    assert.equal(filter[0].symbol.$regex, "\\(a\\+\\)\\+\\$");
    assert.equal(new RegExp(filter[0].symbol.$regex).test("(a+)+$"), true);
    assert.equal(new RegExp(filter[0].symbol.$regex).test("aaaaaaaa"), false);
  });

  it("ignores empty and non-string input, and caps oversized search", () => {
    assert.equal(buildTradeSearchFilter(""), null);
    assert.equal(buildTradeSearchFilter("   "), null);
    assert.equal(buildTradeSearchFilter(["nifty", "banknifty"]), null);
    assert.equal(buildTradeSearchFilter({ $gt: "" }), null);
    assert.equal(buildTradeSearchFilter(undefined), null);

    const oversized = `${"a".repeat(MAX_TRADE_SEARCH_LENGTH)}.*`;
    const filter = buildTradeSearchFilter(oversized);

    assert.equal(filter[0].symbol.$regex, "a".repeat(MAX_TRADE_SEARCH_LENGTH));
  });
});
