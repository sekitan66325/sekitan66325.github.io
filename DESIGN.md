# sekitan.net DESIGN.md

sekitan.net 全体（トップポートフォリオ・ExDia 製品サイト・真岡鐵道情報ポータル）を統一するデザインシステム仕様書。
すべての HTML / CSS / JS 実装は、以下の最上位 7 原則とトークン数値規約に従う。

## 最上位 7 原則

1. **小さな文字を消す**
   - サイト全体で `14px`（`0.875rem`）未満のフォントサイズを使用しない。
   - 標準本文は `16px`（`1rem`）、行間 `1.75`、長文の最大幅は `672px`。
2. **暗い背景＋光の演出をしない**
   - ライトテーマ固定（基底 `#ffffff`）。ダーク背景セクション、発光、ぼかし光彩、グラスモーフィズムを使用しない。
3. **グラデーションを使わない**
   - `linear-gradient` / `radial-gradient` / `conic-gradient` を背景・ボタン・文字・スクロール端影を含め全面禁止し、すべて単色で構成する。
4. **色数を絞る（ExDia ロゴ基準）**
   - 土台は無彩色グレースケール（`#ffffff` / `#f6f8f9` / `#eef2f4` / `#111619` / `#3e474d` / `#5a656d` / `#dfe5e8` / `#c5cfd4`）。
   - アクセントカラーは `portal/exdia/assets/brand/icon-web.svg` および `logo-web.svg` から抽出した公式ティール **`#2C6266`** のみ。
     - `#2C6266` vs `#FFFFFF` = **6.89:1**（WCAG AA / AAA Large）
     - `#2C6266` vs `#F6F8F9` = **6.47:1**
     - ホバー色 `#214C4F` vs `#FFFFFF` = **9.50:1**（WCAG AAA）
   - アクセントカラーは ExDia の主要 CTA および ExDia ブランド要素に限定し、真岡鐵道セクション・副次プロジェクト・一般リンクのホバーには適用しない。
   - テキストリンクは落ち着いたスレート系（ExDia 領域はティール系）で統一し、ブラウザ初期値の青/紫 `:visited` は露出させない。本文インラインリンクの下線は `text-decoration-skip-ink: none; text-underline-offset: 4px;` を指定し、ナビ・パンくず・フッター・テーブル・カードリンクは常時下線を引かない。
   - キーボード操作の `:focus-visible` はマウスクリック時には表示せず、落ち着いた単色リング＋淡いハロー（ExDia: `#2c6266` / 共通・真岡鐵道: `#334155`）を全対話要素に適用する。
5. **飾りの連番をなくす**
   - 実際の手順（`<ol>`）以外で `01` `02` のような番号や、`FEATURED PRODUCT` などの英語装飾ラベルを置かない。
6. **入れ子多重枠をなくし、フラット面とステージで階層を作る**
   - 意味のない多重の囲み枠（カードの中にカード枠を入れる表現）は禁止する。
   - セクション単位で `#FFFFFF`（白）と `#F3F6F7`（淡いクールスレート面）を交互に切り替え、主要な機能・価格プラン・アドオン・ポータル入口は影なしのフラットなサーフェス面パネル（`border-radius: 10px〜12px`、内部余白 `24px〜32px`、`1px solid #DFE5E8` または面コントラストのみ）で構成する。
   - 白基調の実画面スクリーンショット・動画は白背景に直置きせず、`#E3EAEB` のステージ面（App Stage Frame）の中にウィンドウバー付きで配置して図と地を明確に分離する。
   - `box-shadow` は `<dialog>` ドロワーと `:focus-visible` 以外で使用しない。
   - `border-left` による装飾アクセント線を使用しない。
7. **主役を大きくする（高いジャンプ率）**
   - Hero `h1`: PC `44〜46px` / モバイル `30〜32px`
   - 価格数値: PC `32〜36px`（bold, `tabular-nums`）
   - 主要見出し `h2`: PC `26〜28px` / モバイル `24px`

## トークン一覧（`/shared/tokens.css`）

| 区分 | トークン | 値 |
| --- | --- | --- |
| 背景 | `--bg-base` | `#ffffff` |
| サーフェス | `--bg-surface-1` / `--bg-surface-2` | `#f6f8f9` / `#eef2f4` |
| 文字 | `--ink-primary` / `--ink-secondary` / `--ink-muted` | `#111619` / `#3e474d` / `#5a656d` |
| 境界線 | `--border-subtle` / `--border-strong` | `#dfe5e8` / `#c5cfd4` |
| ExDia ブランド | `--accent-exdia` / `--accent-exdia-hover` | `#2c6266` / `#214c4f` |
| リンク | `--link-default` / `--link-visited` | `#1e3a5f` / `#1e3a5f`（ExDia: `#2c6266`） |
| フォーカス | `--focus-ring-color` / `--focus-ring-halo` | `#334155` / `rgba(51, 65, 85, 0.16)`（ExDia: `#2c6266` / `rgba(44, 98, 102, 0.16)`） |
| 角丸 | `--radius-sm` / `--radius-md` / `--radius-lg` | `4px` / `6px` / `8px`（上限 `12px`） |
| 余白 | `--section-gap-desktop` / `--section-gap-mobile` | `96px` / `64px` |
| 幅 | `--container-max` / `--prose-max` | `1120px` / `672px` |

## タイポグラフィ・改行・モーション

- **混植フォント**: `@font-face` で `AdjustedYuGothic`（Windows 游ゴシック Medium 補正）を定義し、`Inter` とシステム和文ゴシックを混植する。
- **等幅フォント禁止**: `--font-mono` は `<code>`, `<pre>`, `<kbd>`, `<samp>` 以外に適用しない。価格・日付・バージョン・表の数値はプロポーショナル書体のまま `font-variant-numeric: tabular-nums` で桁を揃える。
- **改行制御**: `html:lang(ja)` に `line-break: strict; overflow-wrap: anywhere;`。`h1〜h4, th` に `font-feature-settings: "palt" 1; word-break: auto-phrase;`。Safari 対策で主要見出しの意味区切りに `<wbr>` を併用する。比較表の定型値セルは `white-space: nowrap` で 1 文字落ちを防ぐ。
- **モバイルドロワー**: `<dialog>` + `showModal()`、`height: 100vh; height: 100dvh;`、開閉ボタン `44x44px` 以上、iOS X WebView の `safe-area-inset-top` 二重計上対策付き。
- **モーション**: スクロールフェードイン禁止、`transition: all` 禁止、300ms 超の一般 UI 演出禁止。ホバー変化は `@media (hover: hover) and (pointer: fine)` 内のみで背景 1 段シフト（`140ms`）＋右端矢印 `translateX(3px)`。ボタン `:active` は `scale(0.97)`（`100ms cubic-bezier(0.23, 1, 0.32, 1)`）。ホバーでの `font-weight` 変更禁止。`prefers-reduced-motion: reduce` 対応必須。

## 禁止リスト（Ban List）

- `font-size < 14px`
- `linear-gradient` / `radial-gradient` / `conic-gradient`
- `border-radius > 12px`（ピル形状）
- `code / pre / kbd / samp` 以外の等幅フォント
- `border-left` / `#4caf50`
- `box-shadow`（`dialog` と `:focus-visible` を除く）
- `transition: all`・スクロール出現アニメーション・ホバーでの太字化
- OS 絵文字・生 URL 断片・内部実装用語・ダミー文言・廃止項目（OFUSE / 運賃料金シミュレーター / GTFS / ロードマップ / 第1〜3弾表記）
- フッターリンク数上限: 通常ページ 12 個以下、マニュアル個別記事ページ 5 個以下
