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

## 実機での確認項目（仮想スマホが重く確認できなかった分）
APKを実機に入れる: USBデバッグを有効にして `adb install -r android/app/build/outputs/apk/debug/app-debug.apk`。

- [ ] 音: 対局中／タイトルでホームキーを押すと BGM・ボイス・SE が止まり、アプリに戻ると再開する（Web側は修正・本番反映済み c6fb92f）
- [ ] 起動時間: アイコンをタップしてタイトルが出るまでを計る（仮想スマホは初回約40秒。実機で遅いなら原因調査）
- [ ] 課金: 雀玉ショップで購入画面が開くか。※ストア内課金の規約上、アプリ内でStripeが使えるかは要確認
- [ ] 退会確認の文言: 設定を簡体字・繁体字にして退会画面を開き、その言語の単語で確認できる
- [ ] 戻るキー: 押すとアプリが閉じる（仮想スマホで確認済みの挙動）。対局中に誤って閉じないか
- [ ] 長押しで文字選択が出ない（入力欄・引き継ぎ画面以外）
- [ ] 画面回転・全画面・対局中に画面が消えない
- [ ] 電話着信などで中断→復帰後も対局が続く
