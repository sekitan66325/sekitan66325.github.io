/**
 * =========================================================================
 * ExDia 更新履歴（アップデートログ）データ定義
 * -------------------------------------------------------------------------
 * 次回リリース時は、この `EXDIA_UPDATES` 配列の【先頭】に1オブジェクトを
 * 追加してください。
 * 静的 HTML の同期は `python portal/exdia/sync_updates.py` を実行します。
 *
 * badge 種別:
 *   'new'     : 新機能
 *   'improve' : 改善（'common' 互換）
 *   'fix'     : 修正
 *   'pro'     : Pro
 *   'ultra'   : Ultra
 * =========================================================================
 */
(function (root) {
  'use strict';

  root.EXDIA_UPDATES = [
    {
      id: 'v27-10-6-timetable-context-menu-clamp',
      desktopVersion: 'v27.10.6',
      webVersion: 'v1.10.7',
      title: '時刻表右クリックメニューのサブメニュー展開時「分断」選択不能不具合を修正',
      date: '2027-01-02',
      datetimeAttr: '2027-01-02',
      lead: '時刻表画面の下部セルで右クリックメニューの「始発化・終着化・直通/分断」を開いた際に、末尾の「分断」コマンド等が画面外へはみ出して選択できなくなる不具合を修正しました。',
      items: [
        {
          badge: 'fix',
          label: '修正',
          text: '時刻表右クリックメニューでサブメニューを展開した際、メニュー位置と最大高さを即時再計算して画面内へ収めるよう修正しました（極小ウィンドウでもスクロールして「分断」等を選択可能）。'
        }
      ]
    },
    {
      id: 'v27-10-5-standard-runtime-pass-timing',
      desktopVersion: 'v27.10.5',
      webVersion: 'v1.10.6',
      title: '基準運転時分からの反映時における通過駅の採時／非採時選択に対応',
      date: '2027-01-02',
      datetimeAttr: '2027-01-02',
      lead: 'ダイヤグラム上の視認性向上のため、基準運転時分から時刻を自動補完・列車生成する際に、通過駅の採時（通過時刻あり）と非採時（時刻なしの「レ」のみ）を選択できるようにしました。',
      items: [
        {
          badge: 'new',
          label: '新機能',
          text: '基準運転時分設定に駅別の「通過（採時）」／「通過（非採時）」切替および一括切替ボタンを追加しました（既存データの通過設定は採時として互換維持）。'
        },
        {
          badge: 'new',
          label: '新機能',
          text: '時刻表の「基準運転時分で自動補完」および新規列車追加ダイアログで、通過駅の扱いを「設定通り／採時／非採時」から選択できるようにしました。非採時でも後続停車駅の着発時刻は基準運転時分どおり正確に算出されます。'
        }
      ]
    },
    {
      id: 'v1-10-5-web-topbar-station-board',
      desktopVersion: 'v27.10.4',
      webVersion: 'v1.10.5',
      title: '無料Web版の上部案内バーを新拡張アドオン案内へ更新',
      date: '2027-01-02',
      datetimeAttr: '2027-01-02',
      lead: '無料Web版（v1.10.5）の上部案内バーを新作公式拡張「駅掲出統合ボード＆停車駅案内図パック」の案内に更新し、ポータル内部リンクの計測パラメータを整理しました（Desktop版は v27.10.4 のまま変更ありません）。',
      items: [
        {
          badge: 'improve',
          label: '改善',
          text: '無料Web版の上部案内バーを「Plus（1,280円）から使える新拡張『駅掲出統合ボード＆停車駅案内図パック』を公開しました」へ更新し、公式拡張アドオン一覧ページへ直接遷移できるようにしました。'
        },
        {
          badge: 'improve',
          label: '改善',
          text: 'Web版からポータルへの内部遷移パラメータを整理し、計測の正確性を改善しました。'
        }
      ]
    },
    {
      id: 'v27-10-4-ui-and-loop-origin-fix',
      desktopVersion: 'v27.10.4',
      webVersion: 'v1.10.4',
      title: 'ダイヤ図印刷クラッシュ・環状線同一駅判定・全画面UIレイアウト修正',
      date: '2027-01-02',
      datetimeAttr: '2027-01-02',
      lead: 'ダイヤ図印刷プレビュー起動時のクラッシュとメニュー表示重なりを修正し、環状線設定時の同一駅判定・番線共有の統一、時刻表ショートカット整理、および全画面のUIレイアウト改善を実施しました。',
      items: [
        {
          badge: 'fix',
          label: '修正',
          text: 'ダイヤ図「印刷 / PDF…」起動時のクラッシュ、および時刻表表示メニュー等のインライン選択肢が折り返しで上下行と重なる不具合を修正しました。'
        },
        {
          badge: 'fix',
          label: '修正',
          text: '駅設定で環状線起点駅を指定した際の同一駅判定・番線共有同期・接続表示（「通常駅」誤表示）を各エンジン・UI横断で統一しました。'
        },
        {
          badge: 'improve',
          label: '改善',
          text: '時刻表の列車移動ショートカット（Alt+←/→・Ctrl+Shift+←/→）の動作とメニュー／ヘルプ表記を統一し、全画面のツールバー・インスペクタ・モーダル配置とフォーム部品を整理しました。'
        }
      ]
    },
    {
      id: 'addon-station-board-pack',
      desktopVersion: 'v27.10.3',
      webVersion: 'v1.10.3',
      title: '公式拡張パック「駅掲出統合ボード＆停車駅案内図パック」発売',
      date: '2027-01-01',
      datetimeAttr: '2027-01-01',
      lead: '公式拡張パック「駅掲出統合ボード＆停車駅案内図パック」（1,480円・Plus / Pro / Ultra 対応）を発売し、完全操作ガイド（Web / A4 PDF）を公開しました。',
      items: [
        {
          badge: 'new',
          label: '新機能',
          text: 'ExDia 公式拡張パック「駅掲出統合ボード＆停車駅案内図パック」（1,480円・税込／BOOTH: https://sekitan66325.booth.pm/items/9581917 ）を発売しました。Windows デスクトップ版 Plus / Pro / Ultra（`v27.10.0` 以降）に対応します。'
        },
        {
          badge: 'new',
          label: '新機能',
          text: '駅掲出統合ボード（4タブ設定・種別書式・肩マーク省略・QRコード・カスタム画像・マイプリセット）と停車駅案内図エディタ（分岐曲線・60駅クラス多段折返し・縦長正立注記）を搭載しました。'
        },
        {
          badge: 'improve',
          label: '改善',
          text: '全機能を画面付きで解説する完全操作ガイド（Web ガイド `/exdia/guides/station-board/` および A4 PDF 説明書）を公開しました。'
        }
      ],
      links: [
        {
          label: 'BOOTH で購入（1,480円）↗',
          href: 'https://sekitan66325.booth.pm/items/9581917',
          external: true
        },
        {
          label: '発売のお知らせを見る →',
          href: './news/2027-01-01-station-board-addon/',
          external: false
        },
        {
          label: '完全操作ガイドを見る →',
          href: './guides/station-board/',
          external: false
        },
        {
          label: '公式拡張アドオン一覧を見る →',
          href: './addons/#pack-station-board',
          external: false
        }
      ]
    },
    {
      id: 'v27-10-3',
      desktopVersion: 'v27.10.3',
      webVersion: 'v1.10.3',
      title: 'Desktop v27.10.3 / Web v1.10.3',
      date: '2027-01-01',
      datetimeAttr: '2027-01-01',
      lead: 'ダイヤ図インスペクタからの駅作業直接編集に対応し、競合検知・TID・運用・スタフ／箱ダイヤ行路表・UI/UX・駅掲出ボードパック対応品質を大規模に改善しました。',
      items: [
        {
          badge: 'new',
          label: '新機能',
          text: 'ダイヤ図画面で列車を選択した状態で、右インスペクタの「駅作業・増解結・運用」から始発駅・終着駅および任意の途中駅の駅作業（出区・入区・入換・接続・増解結・路線外始発／終着）を直接追加・編集・削除できるようになりました。'
        },
        {
          badge: 'fix',
          label: '修正',
          text: '番線占有・閉塞／信号競合検知・遅延波及・TID ルーティング／列車位置、および運用ソルバーの連結伝播・解結プール・日界判定・分岐子駅編集時の車庫保護・編成重複防止・折返し線日跨ぎ保持など、コアエンジンの不具合を一括修正しました。'
        },
        {
          badge: 'fix',
          label: '修正',
          text: '運転士スタフ・出力パッチ（色指定サニタイズ、秒表示／備考／ヘッダ色反映、余白クランプ、分岐・環状線キロ程）および箱ダイヤ式行路表／簡易行路表（手書き風フォント安全フォールバック、増解結コールアウト統一、日界・改ページ・運休・キロ程、出退勤自動追従）の不具合を修正しました。'
        },
        {
          badge: 'improve',
          label: '改善',
          text: 'モーダル／ポップオーバーの Escape 順制御、IME 変換中 Enter 誤確定防止、Undo／Redo・削除確認の統一、ライト／ダーク両テーマの視認性・ヒットエリア・スクロール復元、および駅掲出統合ボード＆停車駅案内図パックの描画品質を改善しました。'
        }
      ],
      links: [
        {
          label: '無料Web版を開く ↗',
          href: 'https://exdia.sekitan.net/',
          external: true
        }
      ]
    },
    {
      id: 'v27-10-2',
      desktopVersion: 'v27.10.2',
      webVersion: 'v1.10.2',
      title: 'Desktop v27.10.2 / Web v1.10.2',
      date: '2026-12-30',
      datetimeAttr: '2026-12-30',
      lead: '分岐基幹駅の電留線出区・入区における番線解決とTID表示不具合の修正、および番線在線表・競合検出・ダイヤ図下部・運用ソルバ・駅作業エディタの分岐駅入出区整合改善',
      items: [
        {
          badge: 'fix',
          label: '修正',
          text: '分岐基幹駅で駅構内電留線または車両基地からの出区（および入区）を設定した際、出区元が支線用番線として表示され一旦本線用番線へ入換した後に支線へ入る不具合を修正し、電留線から指定した支線用番線へ直接入出区・発車待機・支線進入するよう統一しました。'
        },
        {
          badge: 'fix',
          label: '修正',
          text: '番線在線表での誤留置バー・本線番線での偽陽性番線競合検知・ダイヤ図下部在線レーンの連絡破線ずれ・入出区表の車庫名誤表示を解消し、分岐駅2行を跨ぐ作業統合および途中駅出区増結時の列車位置ずれを防止しました。'
        },
        {
          badge: 'improve',
          label: '改善',
          text: '駅作業エディタにおいて、出区元／出区先および入区元／入区先番線の並び順・ラベル表示を役割が分かりやすい表現へ改善しました。'
        }
      ]
    },
    {
      id: 'v27-10-1',
      desktopVersion: 'v27.10.1',
      webVersion: 'v1.10.1',
      title: 'Desktop v27.10.1 / Web v1.10.1',
      date: '2026-12-30',
      datetimeAttr: '2026-12-30',
      lead: '分岐基幹駅の番線・構内配線自動継承と同期、TIDにおける支線発・分岐駅終着列車の番線解決修正、時刻表の列車番号直接入力やIns追加/Del削除を含む全画面キーボード操作強化',
      items: [
        {
          badge: 'improve',
          label: '改善',
          text: '駅設定で「分岐基幹駅」を指定した支線側の重複駅において、基幹駅の番線構成・主本線設定・構内配線を自動継承し、編集・並び替え・一括編集・ファイル読み込み時にも連動同期するよう改善しました。'
        },
        {
          badge: 'fix',
          label: '修正',
          text: '運行シミュレーター（TID）において、支線内始発で分岐駅を終着とする列車（当駅止り変更を含む）が、接近中・停車中・終着後在線表示のすべてで支線用番線へ正しく入線するよう修正しました。'
        },
        {
          badge: 'new',
          label: '新機能',
          text: '時刻表グリッドでヘッダ行・備考行まで矢印移動を拡張し、列車番号・列車名・備考の直接文字入力（F2 / Enter / 直接打鍵）、Insertでの列車挿入、2段階EscapeからのDelete列車削除、Alt+←/→の列移動、Ctrl+F検索に対応しました。'
        },
        {
          badge: 'improve',
          label: '改善',
          text: 'ダイヤ図のInsert列車追加・スジ／駅頂点移動・Enter時刻表ジャンプ、TIDのSpace再生切替・時刻コマ送り・速度変更、設定リストのキーボード並び替え、Ctrl+Kからの列車番号ジャンプを追加し、ショートカット一覧を更新しました。'
        }
      ]
    },
    {
      id: 'v27-10-0',
      desktopVersion: 'v27.10.0',
      webVersion: 'v1.10.0',
      title: 'Desktop v27.10.0 / Web v1.10.0',
      date: '2026-12-29',
      datetimeAttr: '2026-12-29',
      lead: '箱ダイヤ画面の3レイアウト切替・運用抽出・駅幅ドラッグ調整・選択解除修正',
      items: [
        {
          badge: 'new',
          label: '新機能',
          text: '箱ダイヤ画面に「標準・下表・左表」の3レイアウト切替と4タブ構成インスペクタを導入し、運用抽出フィルタ、保存ビュー、スタイル用マイプリセットを追加しました。'
        },
        {
          badge: 'new',
          label: '新機能',
          text: '箱ダイヤの駅間隔に営業キロ比例配分とSVG駅名ヘッダの直接ドラッグ調整を追加し、Alt押下時の注記吸着ガイドとBoxDia互換JSON書き出しに対応しました。'
        },
        {
          badge: 'fix',
          label: '修正',
          text: '箱ダイヤ上で選択した列車スジを再クリック・空白クリック・Escキー等で解除できるよう修正し、PNG・SVG・印刷出力に選択強調線が残らないよう修正しました。'
        },
        {
          badge: 'improve',
          label: '改善',
          text: 'ダイヤ図とのスタイル同期有効時でも箱ダイヤ側の部位別フォント設定を保持できるよう改善し、分のみ時刻表記と時刻軸の折返し駅名統合を追加しました。'
        }
      ]
    },
    {
      id: 'v27-9-3',
      desktopVersion: 'v27.9.3',
      webVersion: 'v1.9.11',
      title: 'Desktop v27.9.3 / Web v1.9.11',
      date: '2026-12-27',
      datetimeAttr: '2026-12-27',
      lead: '線路別複々線対応・OuDiaV2互換統一・安定性向上',
      items: [
        {
          badge: 'improve',
          label: '改善',
          text: '線路別複々線と線路別2面4線プリセットを追加し、TIDと手書き配線変換で交差しないよう描画を改善しました。'
        },
        {
          badge: 'fix',
          label: '修正',
          text: '.oud2書き出し時の増解結タグをOuDiaSecond V2標準へ統一し、初代.oud書き出しメニューも追加しました。'
        },
        {
          badge: 'fix',
          label: '修正',
          text: '2回目以降のファイル読込時の状態リセット、大規模ダイヤの高速化、運転曲線と箱ダイヤ増解結の不具合を修正しました。'
        },
        {
          badge: 'improve',
          label: '改善',
          text: '旧本体環境で一部アドオン導入時にエラーが出る場合、BOOTHからの最新本体再導入を案内するよう改善しました。'
        }
      ]
    },
    {
      id: 'web-v1-9-10',
      desktopVersion: '',
      webVersion: 'v1.9.10',
      title: 'Web v1.9.10',
      date: '2026-12-27',
      datetimeAttr: '2026-12-27',
      lead: 'Web版のキャッシュ更新とポータル連携の調整',
      items: [
        {
          badge: 'improve',
          label: '改善',
          text: '無料Web版の配信キャッシュ構成と公式ポータル各ページへの案内リンクを更新しました。'
        }
      ]
    },
    {
      id: 'v27-9-2',
      desktopVersion: 'v27.9.2',
      webVersion: 'v1.9.9',
      title: 'Desktop v27.9.2 / Web v1.9.9',
      date: '2026-12-27',
      datetimeAttr: '2026-12-27',
      lead: '迂回路線キロ整合・種別別速度制限・視認性修正',
      items: [
        {
          badge: 'fix',
          label: '修正',
          text: '迂回路線の終点合流駅で本線と異なる累計キロを扱えるよう改善し、運転曲線・TID・スタフの整合を修正しました。'
        },
        {
          badge: 'fix',
          label: '修正',
          text: '運転曲線の線形条件を連続線区単位で分離し、支線条件が本線へ誤適用される不具合の解消と種別別速度制限を追加しました。'
        },
        {
          badge: 'fix',
          label: '修正',
          text: '番線在線表の上側ミニダイヤで、淡い軸色のデータでも駅名と罫線が白背景に同化しないよう修正しました。'
        }
      ]
    },
    {
      id: 'v27-9-1',
      desktopVersion: 'v27.9.1',
      webVersion: 'v1.9.8',
      title: 'Desktop v27.9.1 / Web v1.9.8',
      date: '2026-12-26',
      datetimeAttr: '2026-12-26',
      lead: '経由線・多段分岐におけるTID合流配線の描画修正',
      items: [
        {
          badge: 'fix',
          label: '修正',
          text: '両端接続の経由線（バイパス路線）で合流側駅を指定した際、TID配線図の合流線が消える不具合を修正しました。'
        },
        {
          badge: 'fix',
          label: '修正',
          text: '多段ネスト分岐・1区間短バイパス・同駅帰着ループ等における区間境界の判定精度を改善しました。'
        }
      ]
    },
    {
      id: 'v27-9-0',
      desktopVersion: 'v27.9.0',
      webVersion: 'v1.9.7',
      title: 'Desktop v27.9.0 / Web v1.9.7',
      date: '2026-12-26',
      datetimeAttr: '2026-12-26',
      lead: '乗務員仕業モード・TID終着後在線・横長行路表に対応',
      items: [
        {
          badge: 'ultra',
          label: 'Ultra',
          text: 'ダイヤ図に「乗務員仕業モード」を追加し、実乗務の割当済み区間と未割当区間を濃淡で可視化できます。'
        },
        {
          badge: 'ultra',
          label: 'Ultra',
          text: '仕業編集画面に列車番号のインクリメンタル検索と、未割当列車の絞り込み機能を追加しました。'
        },
        {
          badge: 'ultra',
          label: 'Ultra',
          text: 'TIDで終着後の番線在線表示（`[折]` / `[終]`）に対応し、表示項目メニューからON/OFFを切り替えられます。'
        },
        {
          badge: 'ultra',
          label: 'Ultra',
          text: '拡張アドオン「箱ダイヤ式・横長行路表パック（`.exdlc`）」の詳細・簡易行路表と一括出力に対応しました。'
        },
        {
          badge: 'improve',
          label: '改善',
          text: '横長行路表アドオンの設定を含む`.exdia`ファイルを、未導入環境や無料Web版でも破損なく閲覧・保存できます。'
        }
      ]
    },
    {
      id: 'v27-8-6',
      desktopVersion: 'v27.8.6',
      webVersion: 'v1.9.6',
      title: 'Desktop v27.8.6 / Web v1.9.6',
      date: '2026-12-25',
      datetimeAttr: '2026-12-25',
      lead: '非経由駅の保持修正・次折返し候補フィルタ追加',
      items: [
        {
          badge: 'fix',
          label: '修正',
          text: '支線直通列車の展開時に、基準時分で非経由（`||`）とした駅が停車扱いになる不具合を修正しました。'
        },
        {
          badge: 'new',
          label: '新機能',
          text: '次折返し列車番号の候補一覧に、最小折返し時間フィルタと「運用割当済みを除外」切替を追加しました。'
        }
      ]
    },
    {
      id: 'v27-8-5',
      desktopVersion: 'v27.8.5',
      webVersion: '',
      title: 'Desktop v27.8.5',
      date: '2026-12-24',
      datetimeAttr: '2026-12-24',
      lead: 'TID出区開始時刻における移動タイミング修正',
      items: [
        {
          badge: 'fix',
          label: '修正',
          text: '出区開始時刻を出区時刻より前に設定した際、指定時刻に車庫線から移動が始まらない不具合を修正しました。'
        }
      ]
    },
    {
      id: 'v27-8-4',
      desktopVersion: 'v27.8.4',
      webVersion: 'v1.9.5',
      title: 'Desktop v27.8.4 / Web v1.9.5',
      date: '2026-12-23',
      datetimeAttr: '2026-12-23',
      lead: '時刻表「等間隔複製」の秒単位指定に対応',
      items: [
        {
          badge: 'improve',
          label: '改善',
          text: '等間隔複製で分に加えて1秒刻みの間隔を指定可能にし、入換・路線外・入出区時刻も誤差なくシフトできます。'
        }
      ]
    },
    {
      id: 'v27-8-3',
      desktopVersion: 'v27.8.3',
      webVersion: 'v1.9.4',
      title: 'Desktop v27.8.3 / Web v1.9.4',
      date: '2026-12-23',
      datetimeAttr: '2026-12-23',
      lead: '当日運休列車の路線外表記スタイルを統一',
      items: [
        {
          badge: 'fix',
          label: '修正',
          text: '当日運休列車の路線外発着駅名・破線・ラベルを、スジ本体と同じ灰色・減光スタイルで統一描画するよう修正しました。'
        }
      ]
    },
    {
      id: 'web-v1-9-3',
      desktopVersion: '',
      webVersion: 'v1.9.3',
      title: 'Web v1.9.3',
      date: '2026-12-22',
      datetimeAttr: '2026-12-22',
      lead: 'Web版の製品案内リンクと表示の調整',
      items: [
        {
          badge: 'improve',
          label: '改善',
          text: '無料Web版から公式マニュアル・エディション比較への案内導線を整理しました。'
        }
      ]
    },
    {
      id: 'v27-8-2',
      desktopVersion: 'v27.8.2',
      webVersion: 'v1.9.2',
      title: 'Desktop v27.8.2 / Web v1.9.2',
      date: '2026-12-21',
      datetimeAttr: '2026-12-21',
      lead: '内部構成の整理と動作安定性の改善',
      items: [
        {
          badge: 'improve',
          label: '改善',
          text: '内部構成の整理および全体の動作安定性を改善しました。'
        }
      ]
    },
    {
      id: 'v27-8-1',
      desktopVersion: 'v27.8.1',
      webVersion: 'v1.9.1',
      title: 'Desktop v27.8.1 / Web v1.9.1',
      date: '2026-12-21',
      datetimeAttr: '2026-12-21',
      lead: '上部バー・環境設定にアップデート確認導線を追加',
      items: [
        {
          badge: 'new',
          label: '新機能',
          text: '環境設定に「上部バーにアップデート確認を常時表示」を追加し、右端ボタンからすぐ更新状況を確認できます。'
        },
        {
          badge: 'improve',
          label: '改善',
          text: '環境設定内にアップデート確認欄を設け、現在バージョンの表示と手動確認・更新実行に対応しました。'
        }
      ]
    },
    {
      id: 'v27-8-0',
      desktopVersion: 'v27.8.0',
      webVersion: 'v1.9.0',
      title: 'Desktop v27.8.0 / Web v1.9.0',
      date: '2026-12-21',
      datetimeAttr: '2026-12-21',
      lead: '番線選択の主本線表記と複数回入換判定を改善',
      items: [
        {
          badge: 'improve',
          label: '改善',
          text: '時刻表の番線選択UIに、列車方向に応じた「(主本線) / (下り主本線) / (上り主本線)」表記を追加しました。'
        },
        {
          badge: 'fix',
          label: '修正',
          text: '発着前後に2回以上入換する場合も時系列順で評価し、TIDや番線競合の在線位置が正しく一致するよう修正しました。'
        }
      ]
    },
    {
      id: 'v27-7-3',
      desktopVersion: 'v27.7.3',
      webVersion: 'v1.8.3',
      title: 'Desktop v27.7.3 / Web v1.8.3',
      date: '2026-12-20',
      datetimeAttr: '2026-12-20',
      lead: '別窓同期中のインスペクタ入力の巻き戻りを解消',
      items: [
        {
          badge: 'fix',
          label: '修正',
          text: '列車インスペクタの連続入力・IME変換を保護し、別窓同期中に入力文字が消える・戻る不具合を修正しました。'
        },
        {
          badge: 'fix',
          label: '修正',
          text: '別窓間の状態同期に世代連番と確認制御を導入し、古い状態による入力の上書きを防止しました。'
        }
      ]
    },
    {
      id: 'v27-7-2',
      desktopVersion: 'v27.7.2',
      webVersion: 'v1.8.2',
      title: 'Desktop v27.7.2 / Web v1.8.2',
      date: '2026-12-20',
      datetimeAttr: '2026-12-20',
      lead: '運転曲線の高速化・時刻表マルチペイン展開に対応',
      items: [
        {
          badge: 'ultra',
          label: 'Ultra',
          text: '運転曲線ソルバーを最適化し、計算精度を保ったまま最速運転や目標時分の算出を約3〜10倍高速化しました。'
        },
        {
          badge: 'new',
          label: '新機能',
          text: '列車フォルダごとに表示駅範囲と駅時刻形式（発のみ／発着／着のみ等）を個別に設定できるようになりました。'
        },
        {
          badge: 'new',
          label: '新機能',
          text: '時刻表で最大3フォルダを並べて編集できるマルチペイン展開（独立スクロール・駅連動）を追加しました。'
        },
        {
          badge: 'fix',
          label: '修正',
          text: '単一行表示駅への非表示側時刻の混入を防止し、残存インジケータ表示と一括クリア（Undo対応）を追加しました。'
        }
      ]
    },
    {
      id: 'v27-7-1',
      desktopVersion: 'v27.7.1',
      webVersion: 'v1.8.1',
      title: 'Desktop v27.7.1 / Web v1.8.1',
      date: '2026-12-19',
      datetimeAttr: '2026-12-19',
      lead: 'TID手動段組み・基地レーン同期・駅時刻表表示改善',
      items: [
        {
          badge: 'ultra',
          label: 'Ultra',
          text: 'TIDに手動段組み（分岐路線対応）、上下段間隔の自動最適化、駅間最大長の上限設定を追加しました。'
        },
        {
          badge: 'improve',
          label: '改善',
          text: '駅時刻表（ポスター・業務用・SVG出力）で「子種別 / 親種別」の統合表示を切り替えられるようにしました。'
        },
        {
          badge: 'improve',
          label: '改善',
          text: 'タブ切替時に各ビューのスクロール位置を保持し、作業中断後の復帰をスムーズにしました。'
        },
        {
          badge: 'improve',
          label: '改善',
          text: 'ダイヤ図下部の基地・在線レーンの縦スクロール同期、連絡破線ON/OFF、行フィルタを追加しました。'
        },
        {
          badge: 'fix',
          label: '修正',
          text: '途中駅増結の出区元基地連携と、基地名見切れ・選択解除時の二重線残り・ブランドアイコン配色を修正しました。'
        }
      ]
    },
    {
      id: 'v27-7-0',
      desktopVersion: 'v27.7.0',
      webVersion: 'v1.8.0',
      title: 'Desktop v27.7.0 / Web v1.8.0',
      date: '2026-12-19',
      datetimeAttr: '2026-12-19',
      lead: 'UI刷新・列番D&D配置・区間運転見合わせ外乱を追加',
      items: [
        {
          badge: 'improve',
          label: '改善',
          text: 'UIをフラット化し、独立「環境設定」・2ペイン「ヘルプ」刷新とビュータブのD&D並べ替えに対応しました。'
        },
        {
          badge: 'new',
          label: '新機能',
          text: 'ダイヤ図のガイド非表示切替と、列車番号の駅間指定表示・盤面D&D移動／複製（出力同期）を追加しました。'
        },
        {
          badge: 'ultra',
          label: 'Ultra',
          text: 'TIDに外乱「区間運転見合わせ」（進入抑止・臨時停車・封鎖帯・運転再開波及）を追加しました。'
        },
        {
          badge: 'ultra',
          label: 'Ultra',
          text: '運転曲線に編成長による停止位置補正、最後尾通過待ち、上下別線形指定、基準時分の一括反映を追加しました。'
        },
        {
          badge: 'improve',
          label: '改善',
          text: '親子種別の独立表示、基準時分の一括コピー、複数PNG/SVGの単一ZIP一括出力に対応しました。'
        },
        {
          badge: 'fix',
          label: '修正',
          text: '番線展開SVGの不要矩形や無時刻通過駅のダイヤ差計算など、出力・検証まわりの不具合を修正しました。'
        }
      ]
    },
    {
      id: 'v27-6-1',
      desktopVersion: 'v27.6.1',
      webVersion: 'v1.7.1',
      title: 'Desktop v27.6.1 / Web v1.7.1',
      date: '2026-12-13',
      datetimeAttr: '2026-12-13',
      lead: '連続読込のフリーズ解消・.oud出力分離・複々線修正',
      items: [
        {
          badge: 'fix',
          label: '修正',
          text: '別ファイルを2回目以降に読み込んだ際のフリーズと、運転曲線切替時のメモリ負荷増大を解消しました。'
        },
        {
          badge: 'fix',
          label: '修正',
          text: '初代.oud出力から.oud2専用キーを分離し、上下反転の複々線で走行線路の表記と直進維持を修正しました。'
        },
        {
          badge: 'fix',
          label: '修正',
          text: '途中駅増解結時の下部運用レーン表示を箱ダイヤと統一し、解結後区間の列番位置を中央へ調整しました。'
        },
        {
          badge: 'improve',
          label: '改善',
          text: '路線設定の「分岐基幹駅」にリアルタイム接続プレビューとガイドを追加し視認性を向上しました。'
        }
      ]
    },
    {
      id: 'v27-6-0',
      desktopVersion: 'v27.6.0',
      webVersion: 'v1.7.0',
      title: 'Desktop v27.6.0 / Web v1.7.0',
      date: '2026-12-12',
      datetimeAttr: '2026-12-12',
      lead: '走行線路・渡り線指定と途中駅種別変更に対応',
      items: [
        {
          badge: 'fix',
          label: '修正',
          text: '複々線で直進・同一線路維持を優先するよう修正し、列車別・区間別の走行線路／分岐指定に対応しました。'
        },
        {
          badge: 'new',
          label: '新機能',
          text: '時刻表1列のまま途中駅種別変更を保持可能にし、駅ナンバリング連番採番と翌日運用の自動設定を追加しました。'
        },
        {
          badge: 'ultra',
          label: 'Ultra',
          text: 'TID列車プレートに種別・行先切替と、種別色を保った右上遅延バッジ表示を追加しました。'
        },
        {
          badge: 'fix',
          label: '修正',
          text: '15番線以上の大規模駅配線エディタのスクロール構造を改善し、基準時分補完時の通過駅上書きを修正しました。'
        },
        {
          badge: 'pro',
          label: 'Pro',
          text: '拡張アドオン「多複線・縦列留置線パック（Ultra）」と「高度運用・列車番号附番パック（Pro/Ultra）」に対応。'
        }
      ],
      links: [
        {
          label: '公式拡張アドオン発売のお知らせ（PDF）↗',
          href: '/exdia/releases/20261212-exdia-addon-vol2.pdf',
          external: true
        },
        {
          label: '公式拡張アドオン一覧を見る →',
          href: './addons/',
          external: false
        }
      ]
    },
    {
      id: 'v27-5-0',
      desktopVersion: 'v27.5.0',
      webVersion: 'v1.6.4',
      title: 'Desktop v27.5.0 / Web v1.6.4',
      date: '2026-12-11',
      datetimeAttr: '2026-12-11',
      lead: 'UI表示倍率切替・運行日一括選択・配線グリッド追加',
      items: [
        {
          badge: 'fix',
          label: '修正',
          text: '主本線の基準方向リセットと右側通行化不具合を修正し、狭画面でのモーダル見切れを解消しました。'
        },
        {
          badge: 'new',
          label: '新機能',
          text: 'UI表示倍率・コンパクト密度切替、運行日のShift範囲選択、盤面からの番線直接編集を強化しました。'
        },
        {
          badge: 'ultra',
          label: 'Ultra',
          text: '構内配線エディタにドットグリッド接続と40手Undo/Redoを追加し、駅ナンバリング表示に対応しました。'
        }
      ]
    },
    {
      id: 'v27-4-1',
      desktopVersion: 'v27.4.1',
      webVersion: 'v1.6.3',
      title: 'Desktop v27.4.1 / Web v1.6.3',
      date: '2026-12-10',
      datetimeAttr: '2026-12-10',
      lead: '番線占有判定の共通化と駅作業の個別時刻指定',
      items: [
        {
          badge: 'fix',
          label: '修正',
          text: '入換・入出区の誤競合や留置線バー分断を解消し、入出区在線バーの既定時間・駅作業の個別時刻指定に対応しました。'
        },
        {
          badge: 'pro',
          label: 'Pro',
          text: '秒ヒゲ記号プリセットの視認性と、保安方式チェッカーの区間別オーバーライド反映漏れを修正しました。'
        }
      ]
    },
    {
      id: 'v27-4-0',
      desktopVersion: 'v27.4.0',
      webVersion: 'v1.6.2',
      title: 'Desktop v27.4.0 / Web v1.6.2',
      date: '2026-12-09',
      datetimeAttr: '2026-12-09',
      lead: '拡張アドオン（.exdlc）基盤と他線区経由操作を追加',
      items: [
        {
          badge: 'pro',
          label: 'Pro',
          text: '拡張アドオン（`.exdlc`）基盤を搭載し、保安方式チェッカー・秒ヒゲ記号パックの読み込みに対応しました。'
        },
        {
          badge: 'new',
          label: '新機能',
          text: '他線区経由（`||`）ショートカット、折返しの「運用番号のみ」表示、営業キロ連動シフトを追加しました。'
        },
        {
          badge: 'fix',
          label: '修正',
          text: 'ツールバーの狭幅時クランプ、`.oud2`互換、1,200本超ダイヤでの秒ヒゲ衝突解決を高速化しました。'
        },
        {
          badge: 'ultra',
          label: 'Ultra',
          text: '運転曲線の惰行指定時に80km/hへ張り付く不具合と、手書き配線エディタのテーマ保持を修正しました。'
        }
      ]
    },
    {
      id: 'v27-3-2',
      desktopVersion: 'v27.3.2',
      webVersion: 'v1.6.1',
      title: 'Desktop v27.3.2 / Web v1.6.1',
      date: '2026-12-06',
      datetimeAttr: '2026-12-06',
      lead: '運転曲線の更新ループ修正とエラー境界による保護',
      items: [
        {
          badge: 'ultra',
          label: 'Ultra',
          text: '勾配・曲線・速度制限の編集時に更新ループで動作低下・タブ切替不能になる不具合を修正しました。'
        },
        {
          badge: 'fix',
          label: '修正',
          text: '各メインタブをエラー境界で保護し、万一の描画エラー時もダイヤ図へ安全に復帰できるよう改善しました。'
        }
      ]
    },
    {
      id: 'v27-3-1',
      desktopVersion: 'v27.3.1',
      webVersion: 'v1.6.1',
      title: 'Desktop v27.3.1 / Web v1.6.1',
      date: '2026-12-06',
      datetimeAttr: '2026-12-06',
      lead: 'Altショートカット群と暗号化差分更新（.expatch）導入',
      items: [
        {
          badge: 'new',
          label: '新機能',
          text: 'Stream Deck等でも使える`Alt`ショートカット群（タブ切替やズーム、フィルタ、別窓展開）を追加しました。'
        },
        {
          badge: 'new',
          label: '新機能',
          text: 'Desktop版に差分更新（`.expatch`）によるワンクリック更新とオフライン適用機能を追加しました。'
        },
        {
          badge: 'improve',
          label: '改善',
          text: '箱ダイヤ時刻軸の「分のみ」表示に対応し、サンプル3を『白鷺急行電鉄』全機能ショーケースへ刷新しました。'
        },
        {
          badge: 'fix',
          label: '修正',
          text: '「1番線＝上り主本線」の路線設定・TID上段描画の反転不具合を修正し、渡り線を正しく整合させました。'
        }
      ]
    },
    {
      id: 'v27-3-0',
      desktopVersion: 'v27.3.0',
      webVersion: 'v1.6.0',
      title: 'Desktop v27.3.0 / Web v1.6.0',
      date: '2026-12-05',
      datetimeAttr: '2026-12-05',
      lead: '駅表形式編集・三複線・手書き配線・仕業箱ダイヤ搭載',
      items: [
        {
          badge: 'new',
          label: '新機能',
          text: '駅一括表形式編集・CSV取込・基準時分自動補完・マルチウィンドウ展開（別窓同期）を追加しました。'
        },
        {
          badge: 'improve',
          label: '改善',
          text: '直接番線変更・全駅レーン展開・1〜60秒スナップ・`.oud2`着発完全再現と追越競合検知を強化しました。'
        },
        {
          badge: 'new',
          label: '新機能',
          text: '路線外車庫・入出区表・拠点別両数収支・上下方向非依存の直通リンク・箱ダイヤ手動並替を追加しました。'
        },
        {
          badge: 'improve',
          label: '改善',
          text: '無料Web版で駅時刻表2駅プレビュー、Plus以上で三複線（6線区間）と拡張アドオン読込に対応しました。'
        },
        {
          badge: 'ultra',
          label: 'Ultra',
          text: '乗務員仕業の箱ダイヤ表示・並び替え・SVG/PNG/印刷出力に新規対応しました。'
        },
        {
          badge: 'ultra',
          label: 'Ultra',
          text: '盤面手書き配線エディタ、TID自由ズーム（25〜400%）、営業キロ比例配置、三複線6本線描画を追加しました。'
        }
      ]
    },
    {
      id: 'v27-2-1',
      desktopVersion: 'v27.2.1',
      webVersion: 'v1.5.1',
      title: 'Desktop v27.2.1 / Web v1.5.1',
      date: '2026-12-03',
      datetimeAttr: '2026-12-03',
      lead: '「以降も連動」時刻シフトと公式マニュアル公開',
      items: [
        {
          badge: 'new',
          label: '新機能',
          text: '時刻表セル編集時に後続駅も自動シフトする「以降も連動」（`Ctrl+Enter`・Undo対応）を追加しました。'
        },
        {
          badge: 'fix',
          label: '修正',
          text: '多列車データや横スクロール時の列増殖・ヘッダ1列ズレを全ブラウザ環境で修正しました。'
        },
        {
          badge: 'improve',
          label: '改善',
          text: '通過`/`確定時の次駅スキップ、重なりスジの背面選択、入出区点線ズレとスマホ表示を改善しました。'
        },
        {
          badge: 'new',
          label: '新機能',
          text: '公式サイトに操作マニュアル（`/exdia/docs/`）と活用ガイド（`/exdia/guides/`）を公開しました。'
        }
      ]
    },
    {
      id: 'v27-2-0',
      desktopVersion: 'v27.2.0',
      webVersion: 'v1.5.0',
      title: 'Desktop v27.2.0 / Web v1.5.0',
      date: '2026-12-02',
      datetimeAttr: '2026-12-02',
      lead: '1ファイル複数路線ワークブックに本格対応',
      items: [
        {
          badge: 'new',
          label: '新機能',
          text: '複数路線を1ファイルに収録できるワークブックに対応（タブ合流・複製・単体書出・路線別Undo対応）。'
        },
        {
          badge: 'new',
          label: '新機能',
          text: '他路線タブから列車種別マスタを取り込める「他路線から種別をコピー」を追加しました。'
        },
        {
          badge: 'ultra',
          label: 'Ultra',
          text: '運転曲線の車両性能を他路線タブから選択して取り込める機能を追加しました。'
        }
      ]
    },
    {
      id: 'v27-1-2',
      desktopVersion: 'v27.1.2',
      webVersion: 'v1.4.2',
      title: 'Desktop v27.1.2 / Web v1.4.2',
      date: '2026-12-01',
      datetimeAttr: '2026-12-01',
      lead: 'OuDia互換「路線外発着駅」と数値入力刷新',
      items: [
        {
          badge: 'new',
          label: '新機能',
          text: '路線外発着駅（路線外始発・終着）の登録、延長破線・帳票表示、`.oud`/`.oud2`双方向入出力に対応しました。'
        },
        {
          badge: 'improve',
          label: '改善',
          text: '全画面の数値入力を確定時反映（Enter／フォーカスアウト）に刷新し、入力途中の誤補正を廃止しました。'
        },
        {
          badge: 'ultra',
          label: 'Ultra',
          text: '運転曲線の車両性能・勾配制限画面に戻る導線と`Esc`復帰を追加し、距離ガイド計算を修正しました。'
        }
      ]
    },
    {
      id: 'v27-1-1',
      desktopVersion: 'v27.1.1',
      webVersion: 'v1.4.1',
      title: 'Desktop v27.1.1 / Web v1.4.1',
      date: '2026-11-30',
      datetimeAttr: '2026-11-30',
      lead: '運用接続の「発着番線 自動揃え」とTID描画改善',
      items: [
        {
          badge: 'new',
          label: '新機能',
          text: '折返し接続する列車同士の発着番線を3モードで一括統一する自動揃え機能（Undo対応）を追加しました。'
        },
        {
          badge: 'ultra',
          label: 'Ultra',
          text: 'TIDの相互参照分岐・階層駅・駅奥引上線・立体交差・渡り線オーバーレイの描画品質を改善しました。'
        }
      ]
    },
    {
      id: 'v27-1-0',
      desktopVersion: 'v27.1.0',
      webVersion: 'v1.4.0',
      title: 'Desktop v27.1.0 / Web v1.4.0',
      date: '2026-11-29',
      datetimeAttr: '2026-11-29',
      lead: '自動付番・片方向フィルタ・ダークモード搭載',
      items: [
        {
          badge: 'new',
          label: '新機能',
          text: '列車番号の一括自動付番、ダイヤ図の上下／片方向フィルタ、フォント・列幅カスタマイズを追加しました。'
        },
        {
          badge: 'pro',
          label: 'Pro',
          text: '暗色テーマのダークモード（黒スジ視認性補正・印刷時は白紙保護）を追加しました。'
        },
        {
          badge: 'ultra',
          label: 'Ultra',
          text: '駅奥引上線・独立車両基地3形態、運転曲線プリセット7種化、乗務員境界駅設定を追加しました。'
        }
      ]
    },
    {
      id: 'v27-0-0',
      desktopVersion: 'v27.0.0',
      webVersion: 'v1.3.0',
      title: 'Desktop v27.0.0 / Web v1.3.0（正式公開）',
      date: '2026-11-28',
      datetimeAttr: '2026-11-28',
      lead: '無料Web版・Windowsデスクトップ版を正式リリース',
      items: [
        {
          badge: 'new',
          label: '新機能',
          text: '無料Web版 v1.3.0（即時起動）と`.exdia`/`.oud`/`.oud2`相互互換・60fpsドラッグ編集を正式公開しました。'
        },
        {
          badge: 'pro',
          label: 'Pro',
          text: 'Windows版（Plus/Pro/Ultra）の完全オフライン動作、20世代バックアップ、出力パッチ・編成管理を公開しました。'
        },
        {
          badge: 'ultra',
          label: 'Ultra',
          text: '構内配線エディタ、TID指令盤、物理運転曲線、乗務員仕業・運転士スタフSVG/PDF出力を公開しました。'
        }
      ]
    }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
