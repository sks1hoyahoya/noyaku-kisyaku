# 農薬希釈計算

スマートフォンで使いやすい、シンプルな農薬希釈計算アプリ（Android）です。

## 機能
- **普通農薬用**：希釈倍率と「水量(L)」か「薬量(ml)」のどちらかから、もう一方を計算
  - 薬量(ml) = 水量(L) × 1000 ÷ 倍率
  - 水量(L) = 薬量(ml) × 倍率 ÷ 1000
- **除草剤用**：水量(L)と薬量(ml)から希釈倍率を計算
  - 倍率 = 水量(L) × 1000 ÷ 薬量(ml)
- **散布用（面積計算）**：10aあたり液量(L)・面積(a)・倍率から、必要な希釈後液量(L)と薬量(ml)を計算
  - 必要液量(L) = 10aあたり液量 × (面積 ÷ 10)
  - 必要薬量(ml) = 必要液量(L) × 1000 ÷ 倍率
- 入力が揃うと自動計算、結果のコピー、クリアボタン、日本語のエラー表示

## スクリーンショット
| 普通農薬用 | 除草剤用 | 散布用 |
|---|---|---|
| ![](screenshots-preview/01-normal.png) | ![](screenshots-preview/02-herb.png) | ![](screenshots-preview/03-spray.png) |

## インストール
[Releases](../../releases) から APK をダウンロードしてスマホで開いてください（「提供元不明のアプリ」の許可が必要です）。

## ビルド
- JDK 17 / Android SDK 34 / Gradle 8.7 / AGP 8.5.2
- UI と計算ロジックは `app/src/main/assets/www/`（`index.html`, `calc.js`）
- テスト：`node tests/calc.test.js`
- リリース署名には `keystore/keystore.properties`（リポジトリには含まれません）が必要です
  - `gradle bundleRelease`（AAB） / `gradle assembleRelease`（APK）
