import type { CapacitorConfig } from "@capacitor/cli";

/**
 * スマホアプリ（Android / iOS）の殻。最初は「本番のゲーム画面をそのまま読み込む」方式。
 * 画面・音・対戦はWeb版と同じものが動き、更新はWeb側のデプロイだけで反映される。
 *
 * appId は一度ストアに出すと変えられない。公開前に必ず確定させること（仮: com.maxplantlabs.janhai）。
 * 素材（音声・画像）が約124MBあるため、アプリ内に同梱する方式は後で検討する
 * （同梱する場合は、画面側のAPI・WebSocketの接続先を絶対URLにする改修が要る）。
 */
const config: CapacitorConfig = {
  appId: "com.maxplantlabs.janhai",
  appName: "雀杯",
  webDir: "www",
  backgroundColor: "#120c08",
  server: {
    url: "https://play-janhai.maxplantlabs.com",
    cleartext: false,
    androidScheme: "https",
  },
  android: {
    allowMixedContent: false,
  },
};

export default config;
