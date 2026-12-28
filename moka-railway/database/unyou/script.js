/* ==========================================================================
   車両運用資料スクリプト
   - 1. PDFファイルサイズ自動取得
   - 2. 日別 車両運用充当・ステータス表示エンジン（Googleスプレッドシート連携対応）
   ========================================================================== */

// 車両アイコン解決ヘルパー
function getVehicleIconSrc(vehicleId) {
  if (vehicleId.includes("14-1") || vehicleId.includes("14-2")) {
    return "../../assets/moka14.png";  // 前期形（中央集中ライト）
  }
  if (vehicleId.includes("モオカ14")) {
    return "../../assets/moka14b.png"; // 後期形（左右2灯ライト）
  }
  if (vehicleId.includes("C12")) {
    return "../../assets/c12mk.png";   // SL
  }
  if (vehicleId.includes("DE10")) {
    return "../../assets/de10j1.png";  // DL
  }
  if (vehicleId.includes("50") || vehicleId.includes("オハ")) {
    return "../../assets/moka50.png";  // 50系客車
  }
  if (vehicleId.includes("キハ") || vehicleId.includes("20") || vehicleId.includes("247")) {
    return "../../assets/j52.png";     // キハ20 247
  }
  return null;
}

// 軽量CSVパーサー (RFC 4180準拠)
function parseCSV(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (c === '"') {
        if (next === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += c;
      }
    } else {
      if (c === '"') {
        inQuotes = true;
      } else if (c === ',') {
        row.push(cell);
        cell = "";
      } else if (c === '\r') {
        if (next === '\n') i++;
        row.push(cell);
        rows.push(row);
        row = [];
        cell = "";
      } else if (c === '\n') {
        row.push(cell);
        rows.push(row);
        row = [];
        cell = "";
      } else {
        cell += c;
      }
    }
  }
  if (cell || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

// CSVデータを月間データオブジェクトに変換（複数段ヘッダー・柔軟な列検出対応）
function parseCsvToMonthData(year, month, csvText) {
  const rows = parseCSV(csvText);
  if (rows.length === 0) return null;

  let vColIdx = 1; // デフォルトはB列 (インデックス1)
  let currentDayCols = {};
  const vehicles = [];
  const notes = [];

  function getVehicleType(vid) {
    if (vid.includes("モオカ14")) return "moka14";
    if (vid.includes("C12")) return "sl";
    if (vid.includes("DE10")) return "dl";
    if (vid.includes("50") || vid.includes("オハ")) return "pc";
    if (vid.includes("キハ") || vid.includes("20") || vid.includes("247")) return "kiha20";
    return "other";
  }

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    if (!r || r.length === 0 || r.every(c => !c || c.trim() === "")) continue;

    const firstCell = (r[0] || "").trim();
    if (firstCell.startsWith("◆") || firstCell.startsWith("※") || firstCell.startsWith("（") || firstCell.startsWith("(")) {
      notes.push(firstCell);
      continue;
    }

    // 車両番号列の探索
    for (let c = 0; c < r.length; c++) {
      if ((r[c] || "").includes("車両番号")) {
        vColIdx = c;
        break;
      }
    }

    // 日付ヘッダー行の検出 (例: 1/日, 2/月, 17/火 ...)
    let hasDates = false;
    const newDayCols = {};
    for (let c = 0; c < r.length; c++) {
      const parts = (r[c] || "").trim().split("/");
      if (parts[0] && /^\d+$/.test(parts[0])) {
        const dNum = parseInt(parts[0], 10);
        if (dNum >= 1 && dNum <= 31) {
          newDayCols[dNum] = c;
          hasDates = true;
        }
      }
    }

    if (hasDates) {
      currentDayCols = newDayCols;
      continue;
    }

    // 車両行のパース
    if (r.length > vColIdx) {
      const vid = (r[vColIdx] || "").trim();
      if (!vid || vid === "車両番号" || vid.includes("形式") || vid.endsWith("月")) {
        continue;
      }

      let vObj = vehicles.find(v => v.id === vid);
      if (!vObj) {
        vObj = {
          id: vid,
          type: getVehicleType(vid),
          records: {}
        };
        vehicles.push(vObj);
      }

      Object.keys(currentDayCols).forEach(dStr => {
        const d = parseInt(dStr, 10);
        const colIdx = currentDayCols[d];
        if (colIdx < r.length) {
          const val = (r[colIdx] || "").trim();
          if (val) {
            vObj.records[dStr] = val;
          }
        }
      });
    }
  }

  if (vehicles.length === 0) return null;

  const daysInMonth = new Date(year, month, 0).getDate();
  return {
    year,
    month,
    title: `真岡鐵道 車両運用記録（${year}年${month}月）`,
    daysInMonth,
    vehicles,
    notes
  };
}

// 組み込みフォールバックデータ
const FALLBACK_202610_DATA = {"year": 2026, "month": 10, "title": "真岡鐵道 車両運用記録（2026年10月）", "daysInMonth": 31, "vehicles": [{"id": "モオカ14-1", "type": "moka14", "records": {"1": "A4", "2": "A2", "3": "A6", "4": "A1", "5": "A4", "6": "真岡", "7": "A3", "8": "真岡", "9": "A4", "10": "A12/A5", "11": "A3", "12": "A12/A5", "13": "A13/A22", "14": "A2/A31", "15": "A11/(A6)", "16": "(A1)", "17": "真岡", "18": "A2/A31", "19": "A11/A6", "20": "A1", "21": "A12", "22": "真岡", "23": "A4", "24": "A12/A5", "25": "A3", "26": "A4", "27": "A12", "28": "A3", "29": "陶器市", "30": "陶器市", "31": "陶器市"}}, {"id": "モオカ14-2", "type": "moka14", "records": {"1": "合同訓練", "2": "真岡", "3": "真岡", "4": "真岡", "5": "DC検修3", "6": "DC検修3", "7": "DC検修3", "8": "DC検修3", "9": "DC検修3", "10": "DC検修3", "11": "DC検修3", "12": "DC検修3", "13": "DC検修3", "14": "真岡", "15": "真岡", "16": "真岡", "17": "A6", "18": "A1", "19": "真岡", "20": "A4", "21": "A12/A5", "22": "A13/A22", "23": "A2", "24": "A6", "25": "A1", "26": "真岡", "27": "A1", "28": "A3", "29": "A4", "30": "陶器市", "31": "陶器市"}}, {"id": "モオカ14-3", "type": "moka14", "records": {"1": "変A13", "2": "A4", "3": "A2", "4": "A6", "5": "A1", "6": "A4", "7": "A4", "8": "A12/A5", "9": "A13/A22", "10": "A2", "11": "A6", "12": "A1", "13": "A3", "14": "真岡", "15": "A4", "16": "A12/A5", "17": "A3", "18": "A12/A5", "19": "A13/A22", "20": "A2/A31", "21": "A11/A6", "22": "A1", "23": "A3", "24": "真岡", "25": "A4", "26": "A4", "27": "A12/A5", "28": "A13/A22", "29": "A2/A31", "30": "A11/A6", "31": "陶器市"}}, {"id": "モオカ14-4", "type": "moka14", "records": {"1": "A2/A31", "2": "A11/A6", "3": "A1/A5", "4": "A3", "5": "A12/A5", "6": "変A13", "7": "A2/A31", "8": "A11/A6", "9": "A1", "10": "真岡", "11": "A2", "12": "A6", "13": "A1", "14": "A3", "15": "(真岡)", "16": "(真岡)", "17": "A4", "18": "真岡", "19": "A3", "20": "真岡", "21": "A4", "22": "A12/A5", "23": "A13/A22", "24": "A2", "25": "A6", "26": "A1", "27": "陶器市", "28": "陶器市", "29": "陶器市", "30": "陶器市", "31": "陶器市"}}, {"id": "モオカ14-5", "type": "moka14", "records": {"1": "A1", "2": "A3", "3": "A12", "4": "真岡", "5": "真岡", "6": "A3", "7": "A12/A5", "8": "A13/A22", "9": "A2", "10": "A6", "11": "A1/A5", "12": "A3", "13": "A12/A5", "14": "A13/(A6)", "15": "(A1)", "16": "(A3)", "17": "真岡", "18": "DC検修3", "19": "DC検修3", "20": "DC検修3", "21": "DC検修3", "22": "DC検修3", "23": "DC検修3", "24": "DC検修3", "25": "DC検修3", "26": "DC検修3", "27": "DC検修3", "28": "DC検修3", "29": "DC検修3", "30": "DC検修3", "31": "DC検修3"}}, {"id": "モオカ14-6", "type": "moka14", "records": {"1": "A11/A6", "2": "A1", "3": "真岡", "4": "A4", "5": "A2/A31", "6": "A11/A6", "7": "A1/A63", "8": "A3", "9": "真岡", "10": "(A4)", "11": "A4", "12": "真岡", "13": "真岡", "14": "A4", "15": "A12/A5", "16": "A13/A22", "17": "A2", "18": "A6", "19": "A1", "20": "A3", "21": "真岡", "22": "A4", "23": "A12/A5", "24": "A3", "25": "A12/A5", "26": "A13/A22", "27": "A2/A31", "28": "A11/A6", "29": "A1", "30": "陶器市", "31": "陶器市"}}, {"id": "モオカ14-7", "type": "moka14", "records": {"1": "真岡", "2": "真岡", "3": "真岡", "4": "A2/A31", "5": "A11/A6", "6": "A1/A63", "7": "真岡", "8": "A4", "9": "A12/A5", "10": "A3", "11": "A12", "12": "真岡", "13": "A2/A31", "14": "A11/(A22)", "15": "A2/A31", "16": "A11/A6", "17": "A1", "18": "A4", "19": "A4", "20": "A12/A5", "21": "A13/A22", "22": "A2/A31", "23": "A11/A6", "24": "A1", "25": "真岡", "26": "A2/A31", "27": "A11/A6", "28": "A1/A5", "29": "A13/A22", "30": "A2/A31", "31": "陶器市"}}, {"id": "モオカ14-8", "type": "moka14", "records": {"1": "A3", "2": "A12/A5", "3": "A3", "4": "A12/A5", "5": "変A13", "6": "A2/A31", "7": "A11/A6", "8": "A1/A63", "9": "A3", "10": "(真岡)", "11": "真岡", "12": "A2/A31", "13": "A11/A6", "14": "A1", "15": "A3", "16": "A4", "17": "A12/A5", "18": "A3", "19": "A12/A5", "20": "A13/A22", "21": "A2/A31", "22": "A11/A6", "23": "A1", "24": "真岡", "25": "A2/A31", "26": "A11/A6", "27": "A1", "28": "A4", "29": "陶器市", "30": "陶器市", "31": "陶器市"}}, {"id": "モオカ14-9", "type": "moka14", "records": {"1": "A12/A5", "2": "変A13", "3": "A4", "4": "真岡", "5": "A3", "6": "A12/A5", "7": "A13/A22", "8": "A2/A31", "9": "A11/A6", "10": "A1", "11": "真岡", "12": "A4", "13": "A4", "14": "A12/A5", "15": "A13/A22", "16": "A2", "17": "真岡", "18": "真岡", "19": "A2/A31", "20": "A11/A6", "21": "A1", "22": "A3", "23": "真岡", "24": "A4", "25": "真岡", "26": "真岡", "27": "A4", "28": "A12/A5", "29": "A13/A22", "30": "陶器市", "31": "陶器市"}}, {"id": "C12 66", "type": "sl", "records": {"1": "OM(全検)", "2": "OM(全検)", "3": "OM(全検)", "4": "OM(全検)", "5": "OM(全検)", "6": "OM(全検)", "7": "OM(全検)", "8": "OM(全検)", "9": "OM(全検)", "10": "OM(全検)", "11": "OM(全検)", "12": "OM(全検)", "13": "OM(全検)", "14": "OM(全検)", "15": "OM(全検)", "16": "OM(全検)", "17": "OM(全検)", "18": "OM(全検)", "19": "OM(全検)", "20": "OM(全検)", "21": "OM(全検)", "22": "OM(全検)", "23": "OM(全検)", "24": "OM(全検)", "25": "OM(全検)", "26": "OM(全検)", "27": "OM(全検)", "28": "OM(全検)", "29": "OM(全検)", "30": "OM(全検)", "31": "OM(全検)"}}, {"id": "DE10 1535", "type": "dl", "records": {"1": "SL庫", "2": "SL庫", "3": "SL庫", "4": "SL庫", "5": "SL庫", "6": "SL庫", "7": "SL庫", "8": "SL庫", "9": "SL庫", "10": "SL庫", "11": "SL庫", "12": "SL庫", "13": "SL庫", "14": "真岡", "15": "真岡", "16": "真岡", "17": "真岡", "18": "真岡", "19": "真岡", "20": "真岡", "21": "真岡", "22": "真岡", "23": "真岡", "24": "真岡", "25": "展示", "26": "真岡", "27": "真岡", "28": "真岡", "29": "真岡", "30": "真岡", "31": "真岡"}}, {"id": "オハ50 11", "type": "pc", "records": {"1": "下2", "2": "下2", "3": "下2", "4": "下2", "5": "下2", "6": "下2", "7": "下2", "8": "下2", "9": "下2", "10": "下2", "11": "下2", "12": "下2", "13": "下2", "14": "下2", "15": "下2", "16": "下2", "17": "下2", "18": "下2", "19": "下2", "20": "下2", "21": "下2", "22": "下2", "23": "下2", "24": "下2", "25": "下2", "26": "下2", "27": "下2", "28": "下2", "29": "下2", "30": "下2", "31": "下2"}}, {"id": "オハ50 22", "type": "pc", "records": {"1": "下2", "2": "下2", "3": "下2", "4": "下2", "5": "下2", "6": "下2", "7": "下2", "8": "下2", "9": "下2", "10": "下2", "11": "下2", "12": "下2", "13": "下2", "14": "下2", "15": "下2", "16": "下2", "17": "下2", "18": "下2", "19": "下2", "20": "下2", "21": "下2", "22": "下2", "23": "下2", "24": "下2", "25": "下2", "26": "下2", "27": "下2", "28": "下2", "29": "下2", "30": "下2", "31": "下2"}}, {"id": "オハフ50 33", "type": "pc", "records": {"1": "下2", "2": "下2", "3": "下2", "4": "下2", "5": "下2", "6": "下2", "7": "下2", "8": "下2", "9": "下2", "10": "下2", "11": "下2", "12": "下2", "13": "下2", "14": "下2", "15": "下2", "16": "下2", "17": "下2", "18": "下2", "19": "下2", "20": "下2", "21": "下2", "22": "下2", "23": "下2", "24": "下2", "25": "下2", "26": "下2", "27": "下2", "28": "下2", "29": "下2", "30": "下2", "31": "下2"}}, {"id": "キハ20 247", "type": "kiha20", "records": {"1": "新庫", "2": "新庫", "3": "新庫", "4": "新庫", "5": "新庫", "6": "新庫", "7": "新庫", "8": "新庫", "9": "新庫", "10": "新庫", "11": "新庫", "12": "新庫", "13": "新庫", "14": "新庫", "15": "新庫", "16": "新庫", "17": "新庫", "18": "新庫", "19": "新庫", "20": "構内試運転", "21": "新庫", "22": "新庫", "23": "新庫", "24": "新庫", "25": "構内走行", "26": "新庫", "27": "新庫", "28": "新庫", "29": "新庫", "30": "新庫", "31": "新庫"}}], "notes": ["◆1・2・5・6日は茂木高校で中間試験。", "◆6〜9日は真岡高校・真岡女子高校で中間試験。", "◆1日の「合同訓練」は真岡駅下り1番線にて栃木県警察と真岡鐵道が行った「不審者対応合同訓練」。", "◆25日のDE10 1535はSLフェスタでの展示。", "◆25日のキハ20 247は「SLフェスタ2026」の企画「〜昔の真岡線に乗ってみよう〜キハ20 タイムスリップ乗車体験」等。", "※（）付・最終更新日以降のデータは予測に基づくものです。"]};

const FALLBACK_202611_DATA = {"year": 2026, "month": 11, "title": "真岡鐵道 車両運用記録（2026年11月）", "daysInMonth": 30, "vehicles": [{"id": "モオカ14-1", "type": "moka14", "records": {"1": "陶器市", "2": "陶器市", "3": "陶器市", "4": "真岡", "5": "", "6": "", "7": "", "8": "", "9": "", "10": "", "11": "", "12": "", "13": "", "14": "", "15": "", "16": "", "17": "", "18": "", "19": "", "20": "", "21": "", "22": "", "23": "", "24": "", "25": "", "26": "", "27": "", "28": "", "29": "", "30": ""}}, {"id": "モオカ14-2", "type": "moka14", "records": {"1": "陶器市", "2": "陶器市", "3": "陶器市", "4": "A3", "5": "", "6": "", "7": "", "8": "", "9": "", "10": "", "11": "", "12": "", "13": "", "14": "", "15": "", "16": "", "17": "", "18": "", "19": "", "20": "", "21": "", "22": "", "23": "", "24": "", "25": "", "26": "", "27": "", "28": "", "29": "", "30": ""}}, {"id": "モオカ14-3", "type": "moka14", "records": {"1": "陶器市", "2": "陶器市", "3": "陶器市", "4": "A11", "5": "", "6": "", "7": "", "8": "", "9": "", "10": "", "11": "", "12": "", "13": "", "14": "", "15": "", "16": "", "17": "", "18": "", "19": "", "20": "", "21": "", "22": "", "23": "", "24": "", "25": "", "26": "", "27": "", "28": "", "29": "", "30": ""}}, {"id": "モオカ14-4", "type": "moka14", "records": {"1": "陶器市", "2": "陶器市", "3": "陶器市", "4": "A4", "5": "A12/A5", "6": "", "7": "", "8": "", "9": "", "10": "", "11": "", "12": "", "13": "", "14": "", "15": "", "16": "", "17": "", "18": "", "19": "", "20": "", "21": "", "22": "", "23": "", "24": "", "25": "", "26": "", "27": "", "28": "", "29": "", "30": ""}}, {"id": "モオカ14-5", "type": "moka14", "records": {"1": "新庫", "2": "新庫", "3": "新庫", "4": "新庫", "5": "新庫", "6": "新庫", "7": "新庫", "8": "新庫", "9": "新庫", "10": "新庫", "11": "新庫", "12": "新庫", "13": "新庫", "14": "新庫", "15": "新庫", "16": "", "17": "", "18": "", "19": "", "20": "", "21": "", "22": "", "23": "", "24": "", "25": "", "26": "", "27": "", "28": "", "29": "", "30": ""}}, {"id": "モオカ14-6", "type": "moka14", "records": {"1": "陶器市", "2": "陶器市", "3": "陶器市", "4": "A13", "5": "", "6": "", "7": "", "8": "", "9": "", "10": "", "11": "", "12": "", "13": "", "14": "", "15": "", "16": "", "17": "", "18": "", "19": "", "20": "", "21": "", "22": "", "23": "", "24": "", "25": "", "26": "", "27": "", "28": "", "29": "", "30": ""}}, {"id": "モオカ14-7", "type": "moka14", "records": {"1": "陶器市", "2": "陶器市", "3": "陶器市", "4": "A1", "5": "", "6": "", "7": "", "8": "", "9": "", "10": "", "11": "", "12": "", "13": "", "14": "", "15": "", "16": "", "17": "", "18": "", "19": "", "20": "", "21": "", "22": "", "23": "", "24": "", "25": "", "26": "", "27": "", "28": "", "29": "", "30": ""}}, {"id": "モオカ14-8", "type": "moka14", "records": {"1": "陶器市", "2": "陶器市", "3": "陶器市", "4": "A2", "5": "", "6": "", "7": "", "8": "", "9": "", "10": "", "11": "", "12": "", "13": "", "14": "", "15": "", "16": "", "17": "", "18": "", "19": "", "20": "", "21": "", "22": "", "23": "", "24": "", "25": "", "26": "", "27": "", "28": "", "29": "", "30": ""}}, {"id": "モオカ14-9", "type": "moka14", "records": {"1": "陶器市", "2": "陶器市", "3": "陶器市", "4": "A12", "5": "", "6": "", "7": "", "8": "", "9": "", "10": "", "11": "", "12": "", "13": "", "14": "", "15": "", "16": "", "17": "", "18": "", "19": "", "20": "", "21": "", "22": "", "23": "", "24": "", "25": "", "26": "", "27": "", "28": "", "29": "", "30": ""}}, {"id": "C12 66", "type": "sl", "records": {"1": "OM(全検)", "2": "OM(全検)", "3": "OM(全検)", "4": "OM(全検)", "5": "OM(全検)", "6": "OM(全検)", "7": "OM(全検)", "8": "OM(全検)", "9": "OM(全検)", "10": "OM(全検)", "11": "OM(全検)", "12": "OM(全検)", "13": "OM(全検)", "14": "OM(全検)", "15": "OM(全検)", "16": "OM(全検)", "17": "OM(全検)", "18": "OM(全検)", "19": "OM(全検)", "20": "OM(全検)", "21": "OM(全検)", "22": "OM(全検)", "23": "OM(全検)", "24": "OM(全検)", "25": "OM(全検)", "26": "OM(全検)", "27": "OM(全検)", "28": "OM(全検)", "29": "OM(全検)", "30": "OM(全検)"}}, {"id": "DE10 1535", "type": "dl", "records": {"1": "SL庫", "2": "SL庫", "3": "SL庫", "4": "SL庫", "5": "SL庫", "6": "SL庫", "7": "SL庫", "8": "SL庫", "9": "SL庫", "10": "SL庫", "11": "SL庫", "12": "SL庫", "13": "SL庫", "14": "真岡", "15": "真岡", "16": "真岡", "17": "真岡", "18": "真岡", "19": "真岡", "20": "真岡", "21": "真岡", "22": "真岡", "23": "真岡", "24": "真岡", "25": "真岡", "26": "真岡", "27": "真岡", "28": "真岡", "29": "真岡", "30": "真岡"}}, {"id": "オハ50 11", "type": "pc", "records": {"1": "下二", "2": "下二", "3": "下二", "4": "下二", "5": "下二", "6": "下二", "7": "下二", "8": "下二", "9": "真岡", "10": "真岡", "11": "真岡", "12": "真岡", "13": "真岡", "14": "真岡", "15": "真岡", "16": "真岡", "17": "真岡", "18": "真岡", "19": "真岡", "20": "真岡", "21": "真岡", "22": "真岡", "23": "真岡", "24": "真岡", "25": "真岡", "26": "真岡", "27": "真岡", "28": "真岡", "29": "真岡", "30": "真岡"}}, {"id": "オハ50 22", "type": "pc", "records": {"1": "下二", "2": "下二", "3": "下二", "4": "下二", "5": "下二", "6": "下二", "7": "下二", "8": "下二", "9": "真岡", "10": "真岡", "11": "真岡", "12": "真岡", "13": "真岡", "14": "真岡", "15": "真岡", "16": "真岡", "17": "真岡", "18": "真岡", "19": "真岡", "20": "真岡", "21": "真岡", "22": "真岡", "23": "真岡", "24": "真岡", "25": "真岡", "26": "真岡", "27": "真岡", "28": "真岡", "29": "真岡", "30": "真岡"}}, {"id": "オハフ50 33", "type": "pc", "records": {"1": "下二", "2": "下二", "3": "下二", "4": "下二", "5": "下二", "6": "下二", "7": "下二", "8": "下二", "9": "真岡", "10": "真岡", "11": "真岡", "12": "真岡", "13": "真岡", "14": "真岡", "15": "真岡", "16": "真岡", "17": "真岡", "18": "真岡", "19": "真岡", "20": "真岡", "21": "真岡", "22": "真岡", "23": "真岡", "24": "真岡", "25": "真岡", "26": "真岡", "27": "真岡", "28": "真岡", "29": "真岡", "30": "真岡"}}, {"id": "キハ20 247", "type": "kiha20", "records": {"1": "下五", "2": "下五", "3": "下五", "4": "下五", "5": "下五", "6": "下五", "7": "", "8": "", "9": "", "10": "", "11": "", "12": "", "13": "", "14": "", "15": "", "16": "", "17": "", "18": "", "19": "", "20": "", "21": "", "22": "", "23": "", "24": "", "25": "", "26": "", "27": "", "28": "", "29": "", "30": ""}}], "notes": ["◆1日～3日は益子陶器市開催に伴う臨時ダイヤ。", "（）付・最終更新日以降のデータは予測に基づくものです。"]};

// 月別キャッシュ（スプレッドシート取得成功時にキャッシュ）
const monthCache = {};

function getSpreadsheetId() {
  if (typeof CONFIG !== "undefined" && CONFIG.UNYOU_SPREADSHEET_ID) {
    return CONFIG.UNYOU_SPREADSHEET_ID;
  }
  if (typeof window !== "undefined" && window.CONFIG && window.CONFIG.UNYOU_SPREADSHEET_ID) {
    return window.CONFIG.UNYOU_SPREADSHEET_ID;
  }
  return "1tzgW4fok2NkcoO2816NcEYSw7zv_jeobifrPIqh4vQY";
}

// 月データの取得
async function fetchMonthData(year, month) {
  const sheetName = `${year}${String(month).padStart(2, "0")}`; // "202611" など
  if (monthCache[sheetName]) {
    return monthCache[sheetName];
  }

  // 1. スプレッドシートID設定がある場合（Google Visualization API）
  const spreadsheetId = getSpreadsheetId();
  if (spreadsheetId) {
    const csvUrl = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/gviz/tq?tqx=out:csv&sheet=${sheetName}&t=${Date.now()}`;
    try {
      const res = await fetch(csvUrl);
      if (res.status === 401 || res.status === 403) {
        console.warn(`[Unyou] スプレッドシートアクセス拒否 (401/403)`);
      } else if (res.ok) {
        const text = await res.text();
        if (!text.trim().startsWith("<!DOCTYPE") && !text.includes("<html")) {
          const parsed = parseCsvToMonthData(year, month, text);
          if (parsed && parsed.vehicles.length > 0) {
            console.log(`[Unyou] Googleスプレッドシート(${sheetName})からデータを取得しました`);
            monthCache[sheetName] = parsed;
            return parsed;
          }
        }
      }
    } catch (err) {
      console.warn(`[Unyou] スプレッドシート取得エラー:`, err);
    }
  }

  // 2. 組み込み初期データへのフォールバック（初期表示・オフライン用）
  if (sheetName === "202610") {
    return FALLBACK_202610_DATA;
  }
  if (sheetName === "202611") {
    return FALLBACK_202611_DATA;
  }

  throw new Error(`運用データ (${year}年${month}月) は未登録または取得できませんでした。`);
}

/**
 * 車両運用パーサー
 */
class DailyOperationParser {
  constructor(monthData) {
    this.monthData = monthData;
    this.year = monthData.year;
    this.month = monthData.month;
  }

  getDaySnapshot(day) {
    const dayStr = String(day);
    const dateObj = new Date(this.year, this.month - 1, day);
    const dayOfWeek = ["日", "月", "火", "水", "木", "金", "土"][dateObj.getDay()];
    const dateFormatted = `${this.year}-${String(this.month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

    const opMap = {};
    const depotVehicles = [];
    const allVehicles = [];

    for (const v of this.monthData.vehicles) {
      const raw = v.records ? (v.records[dayStr] || "") : "";
      if (!raw) {
        allVehicles.push({
          vehicleId: v.id,
          vehicleType: v.type,
          statusText: "未記録",
          statusCategoryLabel: "未記録"
        });
        continue;
      }

      const parsedVehicle = this.parseCell(v.id, v.type, raw);
      allVehicles.push(parsedVehicle);

      if (parsedVehicle.category === "operation") {
        for (const op of parsedVehicle.operations) {
          if (!opMap[op.opCode]) {
            opMap[op.opCode] = [];
          }
          opMap[op.opCode].push({
            vehicleId: v.id,
            vehicleType: v.type,
            phase: op.phase,
            isModified: op.isModified,
            isPredicted: op.isPredicted,
            rawText: raw,
            note: op.note
          });
        }
      } else {
        depotVehicles.push({
          vehicleId: v.id,
          vehicleType: v.type,
          statusText: raw,
          categoryLabel: parsedVehicle.statusCategoryLabel
        });
      }
    }

    const sortedOps = Object.keys(opMap)
      .sort((a, b) => getOpOrder(a) - getOpOrder(b))
      .map(opCode => ({
        opCode,
        assignments: opMap[opCode]
      }));

    return {
      date: dateFormatted,
      day,
      dayOfWeek,
      operations: sortedOps,
      depotVehicles,
      allVehicles,
      notes: this.monthData.notes || []
    };
  }

  parseCell(vehicleId, vehicleType, rawText) {
    const clean = rawText.trim();

    // 1. 車庫・留置系 (真岡駅構内留置番線 貨一・下二・下五 等を含む)
    const depotKeywords = [
      "真岡", "新庫", "SL庫",
      "貨一", "貨1", "貨物",
      "下一", "下二", "下三", "下四", "下五",
      "下1", "下2", "下3", "下4", "下5",
      "上一", "上1", "側線",
      "休車", "留置"
    ];
    for (const kw of depotKeywords) {
      if (clean.includes(kw)) {
        const statusCategoryLabel = (clean.includes("貨一") || clean.includes("貨1"))
          ? "真岡駅貨物一番線・留置"
          : "車庫・留置";
        return {
          vehicleId,
          vehicleType,
          rawText,
          category: "depot",
          statusCategoryLabel,
          statusText: clean
        };
      }
    }

    // 2. 検査・入場系
    if (clean.includes("検修") || clean.includes("OM") || clean.includes("全検")) {
      return {
        vehicleId,
        vehicleType,
        rawText,
        category: "inspection",
        statusCategoryLabel: "検査・入場",
        statusText: clean
      };
    }

    // 3. 訓練・特定行事系
    const eventKeywords = ["合同訓練", "展示", "構内試運転", "構内走行", "陶器市"];
    for (const kw of eventKeywords) {
      if (clean.includes(kw)) {
        return {
          vehicleId,
          vehicleType,
          rawText,
          category: "event",
          statusCategoryLabel: "臨時・訓練・行事",
          statusText: clean
        };
      }
    }

    // 4. 通常運用行路
    const parts = clean.split("/").map(s => s.trim()).filter(Boolean);
    const ops = [];

    parts.forEach((part, idx) => {
      let code = part;
      let isPredicted = false;
      let isModified = false;

      if (code.startsWith("(") && code.endsWith(")")) {
        isPredicted = true;
        code = code.slice(1, -1).trim();
      }
      if (code.startsWith("（") && code.endsWith("）")) {
        isPredicted = true;
        code = code.slice(1, -1).trim();
      }

      if (code.startsWith("変")) {
        isModified = true;
      }

      let note = "";
      if (parts.length > 1) {
        note = (idx === 0) ? "前半充当 (交代)" : "後半充当 (交代)";
      }

      ops.push({
        opCode: code,
        phase: parts.length > 1 ? idx + 1 : 0,
        isModified,
        isPredicted,
        note
      });
    });

    return {
      vehicleId,
      vehicleType,
      rawText,
      category: "operation",
      operations: ops,
      statusCategoryLabel: "本線運用",
      statusText: clean
    };
  }
}

// 運用コードのソート順（A1〜A8、変A、SL、臨時など）
function getOpOrder(opCode) {
  if (/^A\d+$/.test(opCode)) {
    return parseInt(opCode.replace("A", ""), 10);
  }
  if (/^変A\d+$/.test(opCode)) {
    return 100 + parseInt(opCode.replace("変A", ""), 10);
  }
  if (opCode.includes("SL") || opCode.includes("6100") || opCode.includes("6103")) {
    return 200;
  }
  return 300;
}

function findLatestRecordedDay(monthData) {
  let latest = 1;
  if (!monthData || !Array.isArray(monthData.vehicles)) return latest;
  for (const v of monthData.vehicles) {
    if (!v || !v.records) continue;
    for (const [dStr, val] of Object.entries(v.records)) {
      if (val && String(val).trim()) {
        const dNum = parseInt(dStr, 10);
        if (dNum > latest) latest = dNum;
      }
    }
  }
  return Math.min(latest, monthData.daysInMonth || 31);
}

// 状態管理
const state = {
  parser: null,
  currentYear: 2026,
  currentMonth: 11,
  currentDay: 4,
  viewMode: "ops", // "ops" | "vehs"
  fallbackNotice: ""
};

// UIレンダリング（レスポンシブ車両グリッド）
function buildVehicleThumb(vehicleId) {
  const iconSrc = getVehicleIconSrc(vehicleId);
  if (!iconSrc) {
    return `<div class="v-thumb" aria-hidden="true"></div>`;
  }
  return `<div class="v-thumb"><img src="${iconSrc}" class="v-icon" alt="" aria-hidden="true"></div>`;
}

function renderDailyOperation() {
  const container = document.getElementById("daily-op-content");
  const notesContainer = document.getElementById("daily-op-notes");
  if (!container || !state.parser) return;

  const snap = state.parser.getDaySnapshot(state.currentDay);

  // 日付入力欄の同期
  const dateInput = document.getElementById("op-date-input");
  if (dateInput) {
    dateInput.value = snap.date;
  }

  let html = "";
  if (state.fallbackNotice) {
    html += `<p class="empty-message" style="padding: 10px 14px; margin-bottom: 16px;">${state.fallbackNotice}</p>`;
  }

  if (state.viewMode === "ops") {
    // 1. 運用行路別ビュー（本線稼働＋基地・検査）
    html += `
      <div class="op-group-block">
        <div class="op-group-header">
          <h3 class="op-group-title">本線稼働 運用充当一覧</h3>
          <span class="op-group-count">${snap.operations.length} 行路</span>
        </div>
    `;

    if (snap.operations.length === 0) {
      html += `<div class="empty-message">稼働列車のデータがありません</div>`;
    } else {
      html += `<div class="op-status-grid">`;
      snap.operations.forEach(op => {
        op.assignments.forEach(asg => {
          const tagPred = asg.isPredicted ? `<span class="v-tag-pred">予測</span>` : "";
          const tagMod = asg.isModified ? `<span class="v-tag-mod">変更</span>` : "";

          html += `
            <div class="op-status-card">
              ${buildVehicleThumb(asg.vehicleId)}
              <div class="v-body">
                <div class="v-name-row">
                  <span class="v-name">${asg.vehicleId}</span>
                  ${tagPred}${tagMod}
                </div>
                <span class="op-badge op-badge-local">${op.opCode}</span>
                <span class="v-sub">${asg.note || "終日充当"}</span>
              </div>
            </div>
          `;
        });
      });
      html += `</div>`;
    }
    html += `</div>`;

    // 留置・車庫・検査状況グリッド
    html += `
      <div class="op-group-block">
        <div class="op-group-header">
          <h3 class="op-group-title">基地・車庫・検査状況</h3>
          <span class="op-group-count">${snap.depotVehicles.length} 両</span>
        </div>
    `;

    if (snap.depotVehicles.length === 0) {
      html += `<div class="empty-message">留置・検査車両はありません</div>`;
    } else {
      html += `<div class="op-status-grid">`;
      snap.depotVehicles.forEach(d => {
        let badgeClass = "op-badge-depot";
        if (d.categoryLabel === "検査・入場") badgeClass = "op-badge-insp";
        if (d.categoryLabel === "臨時・訓練・行事") badgeClass = "op-badge-event";

        html += `
          <div class="op-status-card">
            ${buildVehicleThumb(d.vehicleId)}
            <div class="v-body">
              <div class="v-name-row">
                <span class="v-name">${d.vehicleId}</span>
              </div>
              <span class="op-badge ${badgeClass}">${d.statusText}</span>
              <span class="v-sub">${d.categoryLabel}</span>
            </div>
          </div>
        `;
      });
      html += `</div>`;
    }
    html += `</div>`;
  } else {
    // 2. 全所属車両ステータス一覧グリッド
    html += `
      <div class="op-group-block">
        <div class="op-group-header">
          <h3 class="op-group-title">全所属車両 現況ステータス一覧</h3>
          <span class="op-group-count">${snap.allVehicles.length} 両</span>
        </div>
        <div class="op-status-grid">
    `;

    snap.allVehicles.forEach(v => {
      let badgeClass = "op-badge-depot";
      if (v.category === "operation") badgeClass = "op-badge-local";
      if (v.category === "inspection") badgeClass = "op-badge-insp";
      if (v.category === "event") badgeClass = "op-badge-event";

      html += `
        <div class="op-status-card">
          ${buildVehicleThumb(v.vehicleId)}
          <div class="v-body">
            <div class="v-name-row">
              <span class="v-name">${v.vehicleId}</span>
            </div>
            <span class="op-badge ${badgeClass}">${v.statusText}</span>
            <span class="v-sub">${v.statusCategoryLabel}</span>
          </div>
        </div>
      `;
    });

    html += `
        </div>
      </div>
    `;
  }

  container.innerHTML = html;

  // 備考・注記欄の更新
  if (notesContainer && snap.notes && snap.notes.length > 0) {
    notesContainer.style.display = "block";
    notesContainer.innerHTML = `
      <strong>特記事項・備考</strong>
      <ul>${snap.notes.map(n => `<li>${n}</li>`).join("")}</ul>
    `;
  } else if (notesContainer) {
    notesContainer.style.display = "none";
  }
}

// 月データのロードと更新
async function loadDate(year, month, day, options = {}) {
  const { allowFallback = false } = options;
  state.fallbackNotice = "";

  if (!state.parser || state.parser.year !== year || state.parser.month !== month) {
    try {
      const monthData = await fetchMonthData(year, month);
      state.parser = new DailyOperationParser(monthData);
      state.currentYear = monthData.year;
      state.currentMonth = monthData.month;
    } catch (err) {
      if (allowFallback) {
        const candidates = [];
        let prevY = year;
        let prevM = month - 1;
        if (prevM < 1) { prevM = 12; prevY--; }
        candidates.push([prevY, prevM]);
        if (!(prevY === 2026 && prevM === 11)) candidates.push([2026, 11]);
        candidates.push([2026, 10]);

        for (const [cy, cm] of candidates) {
          try {
            const fbData = await fetchMonthData(cy, cm);
            const latestDay = findLatestRecordedDay(fbData);
            state.parser = new DailyOperationParser(fbData);
            state.currentYear = fbData.year;
            state.currentMonth = fbData.month;
            state.currentDay = latestDay;
            state.fallbackNotice = `${year}年${month}月の運用データは未収録のため、収録済みの最新データ（${cy}年${cm}月${latestDay}日）を表示しています。`;
            renderDailyOperation();
            return;
          } catch (_) {
            // 次の候補へ
          }
        }
      }

      // 手動選択時や全候補取得不可時は state 日付を同期して無彩色案内を表示
      const daysInTarget = new Date(year, month, 0).getDate();
      state.parser = null;
      state.currentYear = year;
      state.currentMonth = month;
      state.currentDay = Math.min(Math.max(1, day), daysInTarget);

      const container = document.getElementById("daily-op-content");
      if (container) {
        container.innerHTML = `<div class="empty-message" style="line-height: 1.6;">${year}年${month}月の運用データはまだ収録されていません。前日・翌日ボタンまたは日付選択から収録済みの日付をご覧ください。</div>`;
      }
      const notesContainer = document.getElementById("daily-op-notes");
      if (notesContainer) {
        notesContainer.style.display = "none";
      }
      const dateInput = document.getElementById("op-date-input");
      if (dateInput) {
        dateInput.value = `${year}-${String(month).padStart(2, "0")}-${String(state.currentDay).padStart(2, "0")}`;
      }
      return;
    }
  }

  state.currentDay = Math.min(day, state.parser.monthData.daysInMonth || 31);
  renderDailyOperation();
}

// 初期化
async function initDailyOperation() {
  try {
    // 初期日付は現在日付（未収録なら収録済み直近月の最新記録日へ自動フォールバック）
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth() + 1;
    const d = now.getDate();

    const dateInput = document.getElementById("op-date-input");
    if (dateInput) {
      dateInput.value = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    }

    await loadDate(y, m, d, { allowFallback: true });

    // イベントリスナーの登録
    const prevBtn = document.getElementById("op-prev-btn");
    const nextBtn = document.getElementById("op-next-btn");
    const todayBtn = document.getElementById("op-today-btn");
    const btnViewOps = document.getElementById("btn-view-ops");
    const btnViewVehs = document.getElementById("btn-view-vehs");

    if (prevBtn) {
      prevBtn.onclick = () => {
        if (state.currentDay > 1) {
          state.currentDay--;
          if (state.parser) {
            renderDailyOperation();
          } else {
            loadDate(state.currentYear, state.currentMonth, state.currentDay);
          }
        } else {
          // 前月末日へ
          let prevY = state.currentYear;
          let prevM = state.currentMonth - 1;
          if (prevM < 1) { prevM = 12; prevY--; }
          const daysInPrev = new Date(prevY, prevM, 0).getDate();
          loadDate(prevY, prevM, daysInPrev);
        }
      };
    }

    if (nextBtn) {
      nextBtn.onclick = () => {
        const daysInCur = state.parser
          ? (state.parser.monthData.daysInMonth || new Date(state.currentYear, state.currentMonth, 0).getDate())
          : new Date(state.currentYear, state.currentMonth, 0).getDate();
        if (state.currentDay < daysInCur) {
          state.currentDay++;
          if (state.parser) {
            renderDailyOperation();
          } else {
            loadDate(state.currentYear, state.currentMonth, state.currentDay);
          }
        } else {
          // 翌月1日へ
          let nextY = state.currentYear;
          let nextM = state.currentMonth + 1;
          if (nextM > 12) { nextM = 1; nextY++; }
          loadDate(nextY, nextM, 1);
        }
      };
    }

    if (todayBtn) {
      todayBtn.onclick = () => {
        const todayNow = new Date();
        loadDate(todayNow.getFullYear(), todayNow.getMonth() + 1, todayNow.getDate(), { allowFallback: true });
      };
    }

    function handleDateInputChange(val) {
      if (!val) return;
      const parts = val.trim().split("-");
      if (parts.length === 3) {
        const yNum = parseInt(parts[0], 10);
        const mNum = parseInt(parts[1], 10);
        const dNum = parseInt(parts[2], 10);
        if (yNum && mNum && dNum) {
          loadDate(yNum, mNum, dNum);
        }
      }
    }

    if (dateInput) {
      dateInput.addEventListener("change", (e) => {
        handleDateInputChange(e.target.value);
      });
      dateInput.addEventListener("input", (e) => {
        if (/^\d{4}-\d{2}-\d{2}$/.test(e.target.value)) {
          handleDateInputChange(e.target.value);
        }
      });
    }

    if (btnViewOps && btnViewVehs) {
      btnViewOps.onclick = () => {
        state.viewMode = "ops";
        btnViewOps.classList.add("active");
        btnViewVehs.classList.remove("active");
        renderDailyOperation();
      };
      btnViewVehs.onclick = () => {
        state.viewMode = "vehs";
        btnViewVehs.classList.add("active");
        btnViewOps.classList.remove("active");
        renderDailyOperation();
      };
    }
  } catch (err) {
    console.error("[Daily Operation Init Error]", err);
  }
}

// 年 × 12ヶ月 マトリクス自動描画（reports.json から最新データを反映）
function renderReportsMatrix(data) {
  const container = document.getElementById("reports-matrix-container");
  const updatedNote = document.getElementById("reports-updated-note");
  if (!container || !data || !Array.isArray(data.reports) || data.reports.length === 0) {
    return;
  }

  const byYear = {};
  data.reports.forEach((r) => {
    const ym = String(r.yearMonth || "").trim();
    if (!/^\d{6}$/.test(ym)) return;
    const year = ym.slice(0, 4);
    const month = parseInt(ym.slice(4, 6), 10);
    if (month < 1 || month > 12) return;
    if (!byYear[year]) byYear[year] = {};
    byYear[year][month] = r;
  });

  const years = Object.keys(byYear).sort((a, b) => Number(b) - Number(a));
  if (years.length === 0) return;

  // Desktop <table>（年・月が各セルに明記されているため最上段 thead は出力しない）
  const desktopWrap = document.createElement("div");
  desktopWrap.className = "report-matrix-desktop table-scroll";
  const table = document.createElement("table");
  table.className = "report-matrix-table";

  const tbody = document.createElement("tbody");
  years.forEach((year) => {
    const tr = document.createElement("tr");
    const rowTh = document.createElement("th");
    rowTh.scope = "row";
    rowTh.textContent = `${year}年`;
    tr.appendChild(rowTh);

    for (let m = 1; m <= 12; m++) {
      const td = document.createElement("td");
      const entry = byYear[year][m];
      if (entry && entry.filename) {
        const a = document.createElement("a");
        a.className = "report-month-link";
        a.href = entry.filename;
        a.target = "_blank";
        a.rel = "noopener";
        const kb = entry.sizeBytes ? Math.round(Number(entry.sizeBytes) / 1024) : 0;
        const sizeLabel = kb > 0 ? `、${kb} KB` : "";
        a.setAttribute("aria-label", `${year}年${m}月 車両運用報告書（PDF${sizeLabel}）`);
        a.textContent = `${m}月`;
        td.appendChild(a);
      } else {
        const span = document.createElement("span");
        span.className = "report-month-empty";
        span.setAttribute("aria-label", `${year}年${m}月 未発行`);
        span.textContent = `${m}月`;
        td.appendChild(span);
      }
      tr.appendChild(td);
    }
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
  desktopWrap.appendChild(table);

  // Mobile 4x3 Grid
  const mobileWrap = document.createElement("div");
  mobileWrap.className = "report-matrix-mobile";
  years.forEach((year) => {
    const block = document.createElement("div");
    block.className = "report-year-block";
    const h3 = document.createElement("h3");
    h3.className = "report-year-title";
    h3.textContent = `${year}年`;
    block.appendChild(h3);

    const grid = document.createElement("div");
    grid.className = "report-month-grid";
    for (let m = 1; m <= 12; m++) {
      const entry = byYear[year][m];
      if (entry && entry.filename) {
        const a = document.createElement("a");
        a.className = "report-month-link";
        a.href = entry.filename;
        a.target = "_blank";
        a.rel = "noopener";
        const kb = entry.sizeBytes ? Math.round(Number(entry.sizeBytes) / 1024) : 0;
        const sizeLabel = kb > 0 ? `、${kb} KB` : "";
        a.setAttribute("aria-label", `${year}年${m}月 車両運用報告書（PDF${sizeLabel}）`);
        a.textContent = `${m}月`;
        grid.appendChild(a);
      } else {
        const span = document.createElement("span");
        span.className = "report-month-empty";
        span.setAttribute("aria-label", `${year}年${m}月 未発行`);
        span.textContent = `${m}月`;
        grid.appendChild(span);
      }
    }
    block.appendChild(grid);
    mobileWrap.appendChild(block);
  });

  container.innerHTML = "";
  container.appendChild(desktopWrap);
  container.appendChild(mobileWrap);

  if (updatedNote && data.updatedAt) {
    const datePart = String(data.updatedAt).slice(0, 10);
    if (/^\d{4}-\d{2}-\d{2}$/.test(datePart)) {
      updatedNote.innerHTML = `最終反映日：<span style="white-space:nowrap">${datePart}</span>（<span style="white-space:nowrap">全 ${data.reports.length} ヶ月分</span>）`;
    }
  }
}

async function loadReportsArchive() {
  try {
    const res = await fetch(`./reports.json?t=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    renderReportsMatrix(data);
  } catch (err) {
    // 静的HTMLフォールバックを維持
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initDailyOperation();
  loadReportsArchive();
});

function formatBytes(bytes, decimals = 1) {
  if (bytes === 0) return "0KB";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + sizes[i];
}
