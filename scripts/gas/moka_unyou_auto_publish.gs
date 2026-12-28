/**
 * ============================================================================
 * 真岡鐵道 月別車両運用報告書 PDF 自動公開スクリプト（GAS 修復版）
 * ============================================================================
 *
 * 【2026-11-19〜 停止していた原因】
 * リポジトリ構成変更により、運用報告書 PDF の配置先が
 *   旧: database/unyou/YYYYMM.pdf
 *   新: moka-railway/database/unyou/YYYYMM.pdf
 * へ移動したため、旧 GAS からプッシュしたファイルがサイトに反映されていませんでした。
 *
 * 【修正点】
 * 1. GitHub Contents API のプッシュ先を `moka-railway/database/unyou/YYYYMM.pdf` へ修正
 * 2. PDF プッシュ直後に `moka-railway/database/unyou/reports.json` を自動取得 →
 *    該当月を upsert → 降順ソート → コミット更新（HTML 手編集ゼロで自動表示！）
 * 3. 指定月・複数月のバックフィル関数を追加
 * 4. HTTP 401/403/404/409/422 等の失敗時に MailApp で管理者へ詳細エラー通知
 *
 * 【導入手順（Google Apps Script エディタ）】
 * 1. 対象スプレッドシート（ID: 1tzgW4fok2NkcoO2816NcEYSw7zv_jeobifrPIqh4vQY）の
 *    「拡張機能」→「Apps Script」を開く。
 * 2. このファイルの内容をそのまま貼り付けて保存する。
 * 3. 「プロジェクトの設定」→「スクリプト プロパティ」に以下を登録する：
 *      - GITHUB_TOKEN    : GitHub Fine-grained Personal Access Token
 *                          （対象リポジトリの Contents: Read and write 権限必須）
 *      - GITHUB_OWNER    : sekitan66325
 *      - GITHUB_REPO     : sekitan66325.github.io
 *      - GITHUB_BRANCH   : main
 *      - SPREADSHEET_ID  : 1tzgW4fok2NkcoO2816NcEYSw7zv_jeobifrPIqh4vQY
 *      - ALERT_EMAIL     : sekitan.info@gmail.com
 * 4. 初回手動実行で権限承認を行い、バックフィルを実行する：
 *      - エディタ上部の関数選択で `backfill202612`（または `publishSpecificMonth("202612")`）を実行
 *      - 11月最終版も更新する場合は `backfill202611` を実行
 * 5. 毎日 03:40 自動実行トリガーを設定する：
 *      - 手動設定：「トリガー」→「トリガーを追加」
 *        ・実行する関数: publishCurrentMonthReport
 *        ・イベントのソース: 時間主導型
 *        ・タイプ: 日付ベースのタイマー
 *        ・時刻: 午前 3 時〜4 時（または `installDailyTrigger()` を 1 回実行で 03:40 頃に設定）
 *
 * ============================================================================
 */

var DEFAULT_CONFIG = {
  GITHUB_OWNER: 'sekitan66325',
  GITHUB_REPO: 'sekitan66325.github.io',
  GITHUB_BRANCH: 'main',
  SPREADSHEET_ID: '1tzgW4fok2NkcoO2816NcEYSw7zv_jeobifrPIqh4vQY',
  BASE_DIR_PATH: 'moka-railway/database/unyou',
  TIMEZONE: 'Asia/Tokyo'
};

/**
 * 毎日 03:40 の定期実行エントリポイント。
 * 当月シートを PDF 化してプッシュし、reports.json を自動更新する。
 * 毎月 1 日は前月最終版もあわせて確定更新する。
 */
function publishCurrentMonthReport() {
  var now = new Date();
  var tz = DEFAULT_CONFIG.TIMEZONE;
  var currentYm = Utilities.formatDate(now, tz, 'yyyyMM');
  var dayOfMonth = Number(Utilities.formatDate(now, tz, 'd'));

  if (dayOfMonth === 1) {
    var prevDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    var prevYm = Utilities.formatDate(prevDate, tz, 'yyyyMM');
    try {
      publishSpecificMonth(prevYm);
    } catch (e) {
      Logger.log('[WARN] Previous month finalize skipped or failed (' + prevYm + '): ' + e);
    }
  }

  return publishSpecificMonth(currentYm);
}

/**
 * 2026年12月分のワンクリックバックフィル（GAS エディタからそのまま実行可能）
 */
function backfill202612() {
  return publishSpecificMonth('202612');
}

/**
 * 2026年11月分のワンクリックバックフィル（必要に応じて実行）
 */
function backfill202611() {
  return publishSpecificMonth('202611');
}

/**
 * 指定月（YYYYMM 形式）のシートを PDF エクスポートして GitHub へプッシュし、
 * reports.json も自動更新する。
 *
 * 例: publishSpecificMonth("202612")
 *
 * @param {string} yearMonth - 例: "202612"
 * @returns {object} 実行結果サマリ
 */
function publishSpecificMonth(yearMonth) {
  var ym = String(yearMonth || '').trim();
  if (!/^\d{6}$/.test(ym)) {
    throw new Error('yearMonth は YYYYMM 形式で指定してください（例: "202612"）。指定値: ' + ym);
  }

  var cfg = loadConfig_();
  var pdfPath = DEFAULT_CONFIG.BASE_DIR_PATH + '/' + ym + '.pdf';
  var reportsJsonPath = DEFAULT_CONFIG.BASE_DIR_PATH + '/reports.json';

  try {
    // 1. スプレッドシートから該当月シートを PDF としてエクスポート
    var pdfBlob = exportSheetAsPdf_(cfg.spreadsheetId, ym);
    var pdfBytes = pdfBlob.getBytes();
    var sizeBytes = pdfBytes.length;
    if (sizeBytes < 1000) {
      throw new Error('エクスポートした PDF サイズが小さすぎます（' + sizeBytes + ' bytes）。シート内容を確認してください。');
    }

    var nowIso = Utilities.formatDate(new Date(), DEFAULT_CONFIG.TIMEZONE, "yyyy-MM-dd'T'HH:mm:ssXXX");

    // 2. PDF を GitHub Contents API でアップロード（既存ファイルがあれば sha を渡して上書き）
    var pdfBase64 = Utilities.base64Encode(pdfBytes);
    var pdfCommitMsg = 'Update daily operation log PDF [' + ym + '] [Automated]';
    putGitHubFileWithRetry_(cfg, pdfPath, pdfBase64, pdfCommitMsg, 2);

    // 3. reports.json を取得 → upsert → 降順ソート → コミット更新
    var yearNum = ym.slice(0, 4);
    var monthNum = parseInt(ym.slice(4, 6), 10);
    var label = yearNum + '年' + monthNum + '月 車両運用報告書';

    updateReportsJsonWithRetry_(cfg, reportsJsonPath, {
      yearMonth: ym,
      label: label,
      filename: ym + '.pdf',
      updatedAt: nowIso,
      sizeBytes: sizeBytes
    }, 2);

    var summary = {
      ok: true,
      yearMonth: ym,
      pdfPath: pdfPath,
      sizeBytes: sizeBytes,
      updatedAt: nowIso
    };
    Logger.log('[OK] ' + JSON.stringify(summary));
    return summary;
  } catch (err) {
    Logger.log('[ERROR] publishSpecificMonth(' + ym + '): ' + (err && err.stack ? err.stack : err));
    notifyError_('publishSpecificMonth(' + ym + ')', err, cfg);
    throw err;
  }
}

/**
 * 複数月を一括バックフィルするヘルパー。
 * 例: publishMonthRange("202611", "202701")
 */
function publishMonthRange(startYm, endYm) {
  if (!/^\d{6}$/.test(startYm) || !/^\d{6}$/.test(endYm)) {
    throw new Error('startYm / endYm は YYYYMM 形式で指定してください。');
  }
  var sy = parseInt(startYm.slice(0, 4), 10);
  var sm = parseInt(startYm.slice(4, 6), 10);
  var ey = parseInt(endYm.slice(0, 4), 10);
  var em = parseInt(endYm.slice(4, 6), 10);

  var results = [];
  var y = sy;
  var m = sm;
  while (y < ey || (y === ey && m <= em)) {
    var ym = String(y) + ('0' + m).slice(-2);
    results.push(publishSpecificMonth(ym));
    m++;
    if (m > 12) {
      m = 1;
      y++;
    }
  }
  return results;
}

/**
 * 毎日 03:40 実行のトリガーを作成するヘルパー（重複は自動削除）。
 */
function installDailyTrigger() {
  var fnName = 'publishCurrentMonthReport';
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === fnName) {
      ScriptApp.deleteTrigger(t);
    }
  });
  ScriptApp.newTrigger(fnName)
    .timeBased()
    .everyDays(1)
    .atHour(3)
    .nearMinute(40)
    .inTimezone(DEFAULT_CONFIG.TIMEZONE)
    .create();
  Logger.log('[OK] Installed daily trigger for ' + fnName + ' around 03:40 JST');
}

/* ==========================================================================
 * 内部ヘルパー関数
 * ========================================================================== */

function loadConfig_() {
  var props = PropertiesService.getScriptProperties();
  var token = (props.getProperty('GITHUB_TOKEN') || '').trim();
  if (!token) {
    throw new Error('ScriptProperties に GITHUB_TOKEN が設定されていません。');
  }
  return {
    token: token,
    owner: (props.getProperty('GITHUB_OWNER') || DEFAULT_CONFIG.GITHUB_OWNER).trim(),
    repo: (props.getProperty('GITHUB_REPO') || DEFAULT_CONFIG.GITHUB_REPO).trim(),
    branch: (props.getProperty('GITHUB_BRANCH') || DEFAULT_CONFIG.GITHUB_BRANCH).trim(),
    spreadsheetId: (props.getProperty('SPREADSHEET_ID') || DEFAULT_CONFIG.SPREADSHEET_ID).trim(),
    alertEmail: (props.getProperty('ALERT_EMAIL') || '').trim()
  };
}

function exportSheetAsPdf_(spreadsheetId, sheetName) {
  var ss = SpreadsheetApp.openById(spreadsheetId);
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    throw new Error('スプレッドシート内にシート "' + sheetName + '" が見つかりません。');
  }
  var gid = sheet.getSheetId();
  var exportUrl =
    'https://docs.google.com/spreadsheets/d/' + encodeURIComponent(spreadsheetId) + '/export' +
    '?format=pdf' +
    '&gid=' + encodeURIComponent(String(gid)) +
    '&size=A4' +
    '&portrait=false' +
    '&fitw=true' +
    '&gridlines=true' +
    '&printtitle=false' +
    '&sheetnames=false' +
    '&pagenum=UNDEFINED' +
    '&fzr=false' +
    '&top_margin=0.4' +
    '&bottom_margin=0.4' +
    '&left_margin=0.35' +
    '&right_margin=0.35';

  var resp = UrlFetchApp.fetch(exportUrl, {
    method: 'get',
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
    muteHttpExceptions: true
  });
  var code = resp.getResponseCode();
  if (code !== 200) {
    throw new Error('PDF エクスポートに失敗しました (HTTP ' + code + '): ' + resp.getContentText().slice(0, 400));
  }
  return resp.getBlob().setName(sheetName + '.pdf');
}

function githubApiRequest_(cfg, method, apiPath, bodyObj) {
  var url = 'https://api.github.com/repos/' + cfg.owner + '/' + cfg.repo + '/contents/' + apiPath;
  if (method === 'get' && cfg.branch) {
    url += '?ref=' + encodeURIComponent(cfg.branch);
  }
  var params = {
    method: method,
    headers: {
      Authorization: 'Bearer ' + cfg.token,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'sekitan-moka-unyou-gas/2.0'
    },
    muteHttpExceptions: true
  };
  if (bodyObj) {
    params.contentType = 'application/json';
    params.payload = JSON.stringify(bodyObj);
  }
  return UrlFetchApp.fetch(url, params);
}

function formatGitHubError_(action, resp) {
  var code = resp.getResponseCode();
  var text = (resp.getContentText() || '').slice(0, 500);
  var hint = '';
  if (code === 401) hint = '（GITHUB_TOKEN が無効または期限切れの可能性があります）';
  else if (code === 403) hint = '（Contents write 権限不足またはレート制限の可能性があります）';
  else if (code === 404) hint = '（リポジトリ名・ブランチ・パスの指定を確認してください）';
  else if (code === 409) hint = '（ブランチ上のファイル競合が発生しました）';
  else if (code === 422) hint = '（リクエスト内容または sha 不整合の可能性があります）';
  return new Error(action + ' 失敗 [HTTP ' + code + '] ' + hint + ' ' + text);
}

function putGitHubFileWithRetry_(cfg, filePath, base64Content, commitMessage, maxAttempts) {
  var lastErr = null;
  for (var attempt = 1; attempt <= maxAttempts; attempt++) {
    var getResp = githubApiRequest_(cfg, 'get', filePath, null);
    var getCode = getResp.getResponseCode();
    var existingSha = null;
    if (getCode === 200) {
      var parsed = JSON.parse(getResp.getContentText());
      existingSha = parsed.sha || null;
    } else if (getCode !== 404) {
      throw formatGitHubError_('GitHub GET ' + filePath, getResp);
    }

    var putBody = {
      message: commitMessage,
      content: base64Content,
      branch: cfg.branch
    };
    if (existingSha) {
      putBody.sha = existingSha;
    }
    var putResp = githubApiRequest_(cfg, 'put', filePath, putBody);
    var putCode = putResp.getResponseCode();
    if (putCode === 200 || putCode === 201) {
      return JSON.parse(putResp.getContentText());
    }
    lastErr = formatGitHubError_('GitHub PUT ' + filePath, putResp);
    if (putCode !== 409 || attempt === maxAttempts) {
      throw lastErr;
    }
    Utilities.sleep(1000);
  }
  throw lastErr;
}

function updateReportsJsonWithRetry_(cfg, jsonPath, entry, maxAttempts) {
  var lastErr = null;
  for (var attempt = 1; attempt <= maxAttempts; attempt++) {
    var getResp = githubApiRequest_(cfg, 'get', jsonPath, null);
    var getCode = getResp.getResponseCode();
    var existingSha = null;
    var data = { updatedAt: entry.updatedAt, reports: [] };

    if (getCode === 200) {
      var meta = JSON.parse(getResp.getContentText());
      existingSha = meta.sha || null;
      var rawBase64 = (meta.content || '').replace(/\n/g, '');
      if (rawBase64) {
        var decodedStr = Utilities.newBlob(Utilities.base64Decode(rawBase64)).getDataAsString('UTF-8');
        var parsedJson = JSON.parse(decodedStr);
        if (parsedJson && Array.isArray(parsedJson.reports)) {
          data.reports = parsedJson.reports;
        }
      }
    } else if (getCode !== 404) {
      throw formatGitHubError_('GitHub GET ' + jsonPath, getResp);
    }

    // upsert by yearMonth
    var replaced = false;
    for (var i = 0; i < data.reports.length; i++) {
      if (String(data.reports[i].yearMonth) === String(entry.yearMonth)) {
        data.reports[i] = entry;
        replaced = true;
        break;
      }
    }
    if (!replaced) {
      data.reports.push(entry);
    }

    // sort descending by yearMonth
    data.reports.sort(function (a, b) {
      return String(b.yearMonth).localeCompare(String(a.yearMonth));
    });
    data.updatedAt = entry.updatedAt;

    var jsonStr = JSON.stringify(data, null, 2) + '\n';
    var base64Json = Utilities.base64Encode(jsonStr, Utilities.Charset.UTF_8);
    var putBody = {
      message: 'Update reports.json [' + entry.yearMonth + '] [Automated]',
      content: base64Json,
      branch: cfg.branch
    };
    if (existingSha) {
      putBody.sha = existingSha;
    }

    var putResp = githubApiRequest_(cfg, 'put', jsonPath, putBody);
    var putCode = putResp.getResponseCode();
    if (putCode === 200 || putCode === 201) {
      return JSON.parse(putResp.getContentText());
    }
    lastErr = formatGitHubError_('GitHub PUT ' + jsonPath, putResp);
    if (putCode !== 409 || attempt === maxAttempts) {
      throw lastErr;
    }
    Utilities.sleep(1000);
  }
  throw lastErr;
}

function notifyError_(context, err, cfg) {
  try {
    var recipient = (cfg && cfg.alertEmail) || '';
    if (!recipient) {
      try {
        recipient = Session.getActiveUser().getEmail() || '';
      } catch (_) {}
    }
    if (!recipient) {
      Logger.log('[WARN] ALERT_EMAIL 未設定のため通知メールをスキップしました。');
      return;
    }
    var subject = '[真岡鐵道 運用報告書GAS] 自動公開エラー: ' + context;
    var body = [
      '真岡鐵道 月別車両運用報告書の自動公開処理でエラーが発生しました。',
      '',
      '処理: ' + context,
      '発生時刻: ' + Utilities.formatDate(new Date(), DEFAULT_CONFIG.TIMEZONE, 'yyyy-MM-dd HH:mm:ss z'),
      '対象: ' + (cfg ? (cfg.owner + '/' + cfg.repo + ' (' + cfg.branch + ')') : '不明'),
      '',
      'エラー詳細:',
      (err && err.stack ? err.stack : String(err)),
      '',
      '確認ポイント:',
      '1. ScriptProperties の GITHUB_TOKEN の有効期限・Contents write 権限',
      '2. スプレッドシート内に当月シート（YYYYMM）が存在するか',
      '3. 必要に応じて GAS エディタから publishSpecificMonth("YYYYMM") を手動実行してください。'
    ].join('\n');

    MailApp.sendEmail(recipient, subject, body);
  } catch (mailErr) {
    Logger.log('[WARN] Failed to send alert email: ' + mailErr);
  }
}
