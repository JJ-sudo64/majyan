/**
 * 画面の表示回数を日別・流入元別に数える（誰が来たかは残さない）。
 * 人数（uniques）は「接続元IP＋ブラウザ名」を毎日変わる乱数と混ぜたハッシュで重複を見分けるだけで、
 * ハッシュはメモリにしか持たない（再起動で消える）。DBに入るのは回数と人数だけ。
 */
import { createHash, randomBytes } from "node:crypto";
import type { Database } from "./db.js";

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|curl|wget|python|node-fetch|monitor|uptime/i;

/** Refererや ?s= から流入元を決める。 */
export function classifySource(referer: string | undefined, tag: string | null, ownHost: string | undefined): string {
  if (tag && /^[a-z0-9_-]{1,20}$/i.test(tag)) return tag.toLowerCase();
  if (!referer) return "direct";
  let host: string;
  try {
    host = new URL(referer).hostname.toLowerCase();
  } catch {
    return "other";
  }
  if (/(^|\.)tiktok\.com$/.test(host)) return "tiktok";
  if (/(^|\.)(x\.com|twitter\.com|t\.co)$/.test(host)) return "x";
  if (/(^|\.)(youtube\.com|youtu\.be)$/.test(host)) return "youtube";
  if (/(^|\.)maxplantlabs\.com$/.test(host) && host !== ownHost) return "official";
  if (host === ownHost) return "direct";
  return "other";
}

export class VisitCounter {
  private day = "";
  private seen = new Set<string>();
  private readonly salt = randomBytes(16);

  constructor(
    private readonly db: Database,
    private readonly dayOf: (ms: number) => string,
    private readonly now: () => number = Date.now,
  ) {}

  /** 画面（HTML）が配られた時に呼ぶ。数えないもの（ロボットなど）は何もしない。 */
  record(opts: { ip: string; userAgent: string | undefined; referer: string | undefined; tag: string | null; ownHost: string | undefined }): void {
    const ua = opts.userAgent ?? "";
    if (!ua || BOT.test(ua)) return;
    const t = this.now();
    const day = this.dayOf(t);
    if (day !== this.day) {
      this.day = day;
      this.seen.clear();
    }
    const source = classifySource(opts.referer, opts.tag, opts.ownHost);
    const key = createHash("sha256").update(this.salt).update(day).update(opts.ip).update("\0").update(ua).digest("hex");
    const fresh = !this.seen.has(key);
    if (fresh) this.seen.add(key);
    this.db
      .prepare(
        `INSERT INTO daily_visits (day, source, loads, uniques) VALUES (?, ?, 1, ?)
         ON CONFLICT(day, source) DO UPDATE SET loads = loads + 1, uniques = uniques + excluded.uniques`,
      )
      .run(day, source, fresh ? 1 : 0);
  }
}
