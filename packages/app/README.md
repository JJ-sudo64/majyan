# スマホアプリ（Capacitor）

本番のゲーム画面（https://play-janhai.maxplantlabs.com）を読み込む、Android / iOS の殻。
画面・音・対戦はWeb版と同じものが動き、ゲームの更新はWeb側のデプロイだけで反映される。

- ルートの `workspaces` には入れていない（Docker/Flyのビルドに影響させないため。`.dockerignore` にも入れてある）。
- 向きは横向き固定、全画面、対局中は画面が消えない（`MainActivity.java` と `AndroidManifest.xml`）。
- `appId`（`com.maxplantlabs.janhai`）は仮。**ストアに出す前に確定させる**（出した後は変えられない）。

## Androidのビルドに必要なもの
- JDK 21（Capacitor 7）
- Android SDK（Android Studio か、コマンドラインツール）。`ANDROID_HOME` を設定する。

## 手順
```
cd packages/app
npm install
npx cap sync android        # 設定をAndroidプロジェクトへ反映
cd android && gradlew.bat assembleDebug
# → android/app/build/outputs/apk/debug/app-debug.apk（実機に入れて試す）
```

## まだ無いもの
- 署名鍵・リリースビルド（Google Play用のAAB）
- アプリ内課金（ストア内で雀玉を売る場合に必要。ブラウザ版のStripeとは別）
- iOS（`npx cap add ios`。ビルドにはMacかクラウドのビルドサービスが要る）
- スプラッシュ画面の絵（今は単色）、通知など
