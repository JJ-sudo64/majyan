import { describe, expect, it } from "vitest";
import { runAdmin } from "../src/admin.js";
import { openDatabase } from "../src/db.js";
import { classifySource, VisitCounter } from "../src/visits.js";

describe("visits", () => {
  it("流入元を分ける", () => {
    expect(classifySource(undefined, null, "g.example")).toBe("direct");
    expect(classifySource("https://www.tiktok.com/", null, "g.example")).toBe("tiktok");
    expect(classifySource("https://t.co/abc", null, "g.example")).toBe("x");
    expect(classifySource("https://www.youtube.com/", null, "g.example")).toBe("youtube");
    expect(classifySource("https://janhai.maxplantlabs.com/", null, "play.maxplantlabs.com")).toBe("official");
    expect(classifySource("https://example.org/", null, "g.example")).toBe("other");
    expect(classifySource("https://example.org/", "TikTok", "g.example")).toBe("tiktok");
  });

  it("同じ人は回数だけ増え、ロボットは数えない", () => {
    const db = openDatabase(":memory:");
    const t = Date.UTC(2026, 11, 7, 3);
    const c = new VisitCounter(db, (ms) => new Date(ms + 9 * 3600000).toISOString().slice(0, 10), () => t);
    const v = { ip: "1.1.1.1", userAgent: "Mozilla/5.0", referer: undefined, tag: "tiktok", ownHost: "g" };
    c.record(v);
    c.record(v);
    c.record({ ...v, ip: "2.2.2.2" });
    c.record({ ...v, userAgent: "Googlebot/2.1" });
    const row = db.prepare("SELECT loads, uniques FROM daily_visits WHERE source='tiktok'").get() as { loads: number; uniques: number };
    expect(row).toEqual({ loads: 3, uniques: 2 });
    const lines = runAdmin(db, ["stats", "--days", "30"], () => t);
    expect(lines.join("\n")).toContain("2026-12-07  2 / 3  （tiktok:2）");
  });
});
