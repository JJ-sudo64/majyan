import { describe, expect, it } from "vitest";
import { runAdmin } from "../src/admin.js";
import { openDatabase } from "../src/db.js";

describe("admin stats", () => {
  it("日別の新規登録数と、戻った人・段位戦をした人を数える", () => {
    const db = openDatabase(":memory:");
    const DAY = 86400000;
    const base = Date.UTC(2026, 10, 10, 3); // JSTの11/10 12時
    const add = (id: string, created: number, last: number) =>
      db.prepare("INSERT INTO users (id, display_name, created_at, last_login_at) VALUES (?, ?, ?, ?)").run(id, id, created, last);
    add("a", base, base + 100); // 戻っていない
    add("b", base, base + 2 * DAY); // 1日後以降
    add("c", base, base + 4 * DAY); // 3日後以降
    db.prepare("INSERT INTO user_ranks (user_id, tier, level, points, games_played, updated_at) VALUES ('c', 0, 0, 0, 2, 0)").run();
    const lines = runAdmin(db, ["stats", "--days", "30"], () => base + 5 * DAY);
    expect(lines[0]).toContain("全アカウント 3件");
    expect(lines[1]).toBe("2026-11-10  3 / 2 / 1 / 1");
  });
});
