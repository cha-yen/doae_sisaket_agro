
function getScriptProp_(key, defaultVal = '') {
  try {
    return PropertiesService.getScriptProperties().getProperty(key) || defaultVal;
  } catch (err) {
    return defaultVal;
  }
}

const CONFIG = {
  get SPREADSHEET_ID() { return getScriptProp_('SPREADSHEET_ID', ''); },
  get FORM_ID() { return getScriptProp_('FORM_ID', ''); },
  get DEFAULT_FORM_URL() { return getScriptProp_('DEFAULT_FORM_URL', ''); },
  get DASHBOARD_URL() { return getScriptProp_('DASHBOARD_URL', 'https://doae-sisaket-crops.vercel.app/'); },
  TOTAL_DISTRICTS: 22,
  SCRIPT_VERSION: 'v2.21.2',
  PLANTING_SURVEY_SHEET: 'ข้อมูลสำรวจการเพาะปลูก',
  get CONTACT_NAME() { return getScriptProp_('CONTACT_NAME', 'นายอนุชิต แสงดี'); },
  get CONTACT_PHONE() { return getScriptProp_('CONTACT_PHONE', '[REDACTED_PHONE]'); },
  get CONTACT_UNIT() { return getScriptProp_('CONTACT_UNIT', 'กลุ่มยุทธศาสตร์และสารสนเทศ'); },
  OFFICE_NAME: 'สำนักงานเกษตรจังหวัดศรีสะเกษ'
};

function extractFormIdFromUrl_(url) {
  if (!url || typeof url !== 'string') return '';
  if (url.indexOf('/forms/d/e/') !== -1) return '';
  const match = url.match(/\/forms\/d\/([a-zA-Z0-9_-]+)/) || url.match(/\/d\/([a-zA-Z0-9_-]+)/);
  return (match && match[1] !== 'e') ? match[1] : '';
}

function ensureSheetDimensions_(sheet, minRows = 35, minCols = 32) {
  if (!sheet) return;
  try {
    const currentCols = sheet.getMaxColumns();
    if (currentCols < minCols) {
      sheet.insertColumnsAfter(currentCols, minCols - currentCols);
    }
  } catch (err) {}
  try {
    const currentRows = sheet.getMaxRows();
    if (currentRows < minRows) {
      sheet.insertRowsAfter(currentRows, minRows - currentRows);
    }
  } catch (err) {}
}

function getSpreadsheet_(customIdParam) {
  const customId = (customIdParam && customIdParam.trim()) ? customIdParam.trim() : CONFIG.SPREADSHEET_ID;
  if (customId && customId.trim() !== '') {
    return SpreadsheetApp.openById(customId.trim());
  }
  return SpreadsheetApp.getActiveSpreadsheet();
}

function getForm_(customSpreadsheetId) {
  let formId = CONFIG.FORM_ID;
  if (formId && formId.trim() !== '') {
    try { return FormApp.openById(formId.trim()); } catch (err) {}
  }
  try {
    const ss = getSpreadsheet_(customSpreadsheetId);
    const formUrl = ss.getFormUrl() || CONFIG.DEFAULT_FORM_URL;
    if (formUrl) {
      const extId = extractFormIdFromUrl_(formUrl);
      if (extId) {
        try { return FormApp.openById(extId); } catch (e) {}
      }
      const form = FormApp.openByUrl(formUrl);
      if (form) {
        try {
          const realId = form.getId();
          if (realId && realId !== formId) {
            try { PropertiesService.getScriptProperties().setProperty('FORM_ID', realId); } catch (e) {}
            try { return FormApp.openById(realId); } catch (e) {}
          }
        } catch (e) {}
        return form;
      }
    }
  } catch (err) {}
  return null;
}
const SHEET = {
  TITLE_ROW: 2, GROUP_ROW: 3, CROP_ROW: 4, UNIT_ROW: 5,
  FIRST_DATA_ROW: 6,
  FIRST_CROP_COL: 3,
  LAST_CROP_COL: 26,
  TOTAL_AREA_COL: 27,
  TOTAL_HH_COL: 28,
  TIMESTAMP_COL: 29,
  REPORTER_NAME_COL: 30,
  REPORTER_PHONE_COL: 31,
  NOTE_COL: 32
};
const THAI_MONTHS = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
];
const CROPS = [
  { name: 'ข้าวขาวดอกมะลิ 105', group: 'สินค้าข้าว', groupTitle: 'กลุ่มสินค้าข้าว' },
  { name: 'หอมแดง',             group: 'พืชผัก',     groupTitle: 'กลุ่มพืชผัก' },
  { name: 'กระเทียม',           group: 'พืชผัก',     groupTitle: 'กลุ่มพืชผัก' },
  { name: 'พริก',               group: 'พืชผัก',     groupTitle: 'กลุ่มพืชผัก' },
  { name: 'ข้าวโพดเลี้ยงสัตว์',   group: 'พืชไร่',     groupTitle: 'กลุ่มพืชไร่' },
  { name: 'มันสำปะหลังโรงงาน',   group: 'พืชไร่',     groupTitle: 'กลุ่มพืชไร่' },
  { name: 'อ้อยโรงงาน',          group: 'พืชไร่',     groupTitle: 'กลุ่มพืชไร่' },
  { name: 'ทุเรียน',             group: 'ไม้ผล',      groupTitle: 'กลุ่มไม้ผล' },
  { name: 'ส้มโอ',               group: 'ไม้ผล',      groupTitle: 'กลุ่มไม้ผล' },
  { name: 'มะพร้าว',             group: 'ไม้ยืนต้น',   groupTitle: 'กลุ่มไม้ยืนต้น' },
  { name: 'ยางพารา',             group: 'ไม้ยืนต้น',   groupTitle: 'กลุ่มไม้ยืนต้น' },
  { name: 'ปาล์มน้ำมัน',          group: 'ไม้ยืนต้น',   groupTitle: 'กลุ่มไม้ยืนต้น' }
];

function onOpen() {
  try {
    SpreadsheetApp.getUi()
      .createMenu('📊 ระบบแดชบอร์ด')
      .addItem('🌐 เปิดหน้าเว็บ Dashboard', 'openDashboardDialog')
      .addItem('📝 เปิดแบบฟอร์มบันทึกข้อมูล (Google Forms)', 'openFormDialog')
      .addSeparator()
      .addItem('📥 นำเข้าข้อมูลสำรวจการเพาะปลูก (Excel)', 'openPlantingSurveyImportDialog')
      .addSeparator()
      .addItem('🔄 ซิงก์ฟอร์มและตรวจสอบตาราง/สูตร (เดือนปัจจุบัน)', 'ensureMonthReady')
      .addItem('🛠️ ซ่อมแซมทุกแท็บและติดตั้งทริกเกอร์อัตโนมัติ', 'setupAndRepairAll')
      .addToUi();
  } catch (err) {}
}
const THAI_SHORT_MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
function formatThaiAsOfDate_(val) {
  if (val === null || val === undefined || val === '') return '';
  if (val instanceof Date && !isNaN(val.getTime())) {
    return formatThaiDateTime_(val);
  }
  const str = val.toString().trim();
  const slashMatch = str.match(new RegExp('^(\\d{1,2})/(\\d{1,2})/(\\d{4})(?:\\s+(?:เวลา\\s*)?(\\d{1,2}:\\d{2})(?:\\s*น\\.?)?)?$'));
  if (slashMatch) {
    const day = Number(slashMatch[1]);
    const mIdx = Number(slashMatch[2]) - 1;
    let yr = Number(slashMatch[3]);
    if (yr < 2400) yr += 543;
    const hhmm = slashMatch[4] || '';
    if (mIdx >= 0 && mIdx < 12) {
      return hhmm ? `${day} ${THAI_SHORT_MONTHS[mIdx]} ${yr} เวลา ${hhmm} น.` : `${day} ${THAI_SHORT_MONTHS[mIdx]} ${yr}`;
    }
  }
  return str;
}
function normalizeThaiMonthCell_(val) {
  if (val === null || val === undefined || val === '') return '';
  if (val instanceof Date && !isNaN(val.getTime())) {
    const mIdx = val.getMonth();
    let yr = val.getFullYear();
    if (yr < 2400) yr += 543;
    return THAI_MONTHS[mIdx] + ' ' + yr;
  }
  const str = val.toString().trim();
  const parsedDate = new Date(str);
  if (/^[A-Za-z]{3}\s+[A-Za-z]{3}\s+\d{1,2}\s+\d{4}/.test(str) && !isNaN(parsedDate.getTime())) {
    const mIdx = parsedDate.getMonth();
    let yr = parsedDate.getFullYear();
    if (yr < 2400) yr += 543;
    return THAI_MONTHS[mIdx] + ' ' + yr;
  }
  return str;
}
function getExistingPlantingSurveyKeys_(customSpreadsheetId) {
  const ss = getSpreadsheet_(customSpreadsheetId);
  if (!ss) return [];
  const sheet = ss.getSheetByName(CONFIG.PLANTING_SURVEY_SHEET);
  if (!sheet) return [];
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return [];
  const rows = sheet.getRange(2, 1, lastRow - 1, 2).getValues();
  const keyMap = {};
  rows.forEach(r => {
    const m = normalizeThaiMonthCell_(r[0]);
    const c = (r[1] || '').toString().trim();
    if (m && c) keyMap[m + '||' + c] = true;
  });
  return Object.keys(keyMap);
}
function buildPlantingSurveyImportHtml_(existingKeys) {
  const cropNames = CROPS.map(c => c.name);
  const safeExisting = Array.isArray(existingKeys) ? existingKeys : [];
  return [
    '<!DOCTYPE html><html lang="th"><head><meta charset="utf-8">',
    '<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@400;500;600;700;800&display=swap" rel="stylesheet">',
    '<script src="https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js"></script>',
    '<style>',
    '*{box-sizing:border-box;font-family:"Noto Sans Thai",sans-serif;}',
    'body{margin:0;padding:12px 18px 18px;background:#ffffff;color:#0f172a;font-size:13px;}',
    '.sub{margin:0 0 14px;font-size:12.5px;color:#64748b;line-height:1.5;}',
    '.drop{border:2px dashed #cbd5e1;border-radius:16px;background:#ffffff;padding:24px 16px;text-align:center;cursor:pointer;transition:border-color .15s,background .15s;}',
    '.drop:hover,.drop.drag{border-color:#2563eb;background:#f0f7ff;}',
    '.drop-ic{width:40px;height:40px;margin:0 auto 8px;border-radius:12px;background:#eff6ff;color:#2563eb;display:flex;align-items:center;justify-content:center;}',
    '.drop strong{display:block;font-size:14px;color:#0f172a;margin-bottom:4px;}',
    '.drop span{font-size:12px;color:#64748b;}',
    '.list{margin-top:14px;display:flex;flex-direction:column;gap:12px;max-height:310px;overflow-y:auto;padding-bottom:6px;}',
    '.card{background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:14px 16px;box-shadow:0 4px 14px -4px rgba(15,23,42,.06);position:relative;}',
    '.row{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;}',
    '.fname-wrap{display:flex;align-items:center;gap:8px;min-width:0;flex:1;}',
    '.fname{font-weight:700;color:#0f172a;font-size:12.5px;word-break:break-all;}',
    '.badge-new{background:#ecfdf5;color:#047857;border:1px solid #a7f3d0;border-radius:999px;padding:2px 9px;font-size:11px;font-weight:700;white-space:nowrap;}',
    '.badge-ow{background:#fffbeb;color:#b45309;border:1px solid #fde68a;border-radius:999px;padding:2px 9px;font-size:11px;font-weight:700;white-space:nowrap;}',
    '.rm{border:1px solid #fecaca;background:#fef2f2;color:#b91c1c;border-radius:999px;padding:3px 11px;font-size:11px;font-weight:700;cursor:pointer;transition:.15s;}',
    '.rm:hover{background:#fee2e2;}',
    '.ctrl{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:11px;}',
    '.fld-lbl{display:block;font-size:11.5px;font-weight:700;color:#475569;margin-bottom:5px;}',
    '.locked{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 12px;border-radius:12px;border:1.5px solid #e2e8f0;background:#f8fafc;color:#0f172a;font-size:13px;font-weight:700;}',
    '.locked-yr{font-size:11px;font-weight:600;color:#64748b;background:#ffffff;border:1px solid #e2e8f0;padding:1px 7px;border-radius:999px;}',
    '.dd-wrap{position:relative;}',
    '.dd-btn{width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 12px;border-radius:12px;border:1.5px solid #e2e8f0;background:#ffffff;color:#0f172a;font-size:13px;font-weight:700;cursor:pointer;transition:border-color .15s,box-shadow .15s;text-align:left;}',
    '.dd-btn:hover,.dd-wrap.open .dd-btn{border-color:#2563eb;box-shadow:0 0 0 3px rgba(37,99,235,.12);}',
    '.dd-chev{width:16px;height:16px;color:#64748b;transition:transform .18s;flex-shrink:0;}',
    '.dd-wrap.open .dd-chev{transform:rotate(180deg);color:#2563eb;}',
    '.dd-menu{display:none;position:fixed;background:#ffffff;border:1px solid #e2e8f0;border-radius:14px;box-shadow:0 16px 36px -8px rgba(15,23,42,.2);padding:5px;z-index:999;max-height:210px;overflow-y:auto;}',
    '.dd-menu.open{display:block;}',
    '.dd-opt{width:100%;border:none;background:transparent;padding:8px 10px;border-radius:10px;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12.5px;font-weight:600;color:#334155;cursor:pointer;text-align:left;transition:background .12s,color .12s;}',
    '.dd-opt:hover{background:#eff6ff;color:#1d4ed8;}',
    '.dd-opt.active{background:#2563eb;color:#ffffff;font-weight:700;}',
    '.dd-sub{font-size:11px;opacity:.8;}',
    '.meta{margin-top:10px;display:flex;flex-wrap:wrap;gap:6px;font-size:11.5px;}',
    '.pill{background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;border-radius:999px;padding:3px 10px;font-weight:700;}',
    '.pill.g{background:#ecfdf5;color:#047857;border-color:#a7f3d0;}',
    '.pill.w{background:#fffbeb;color:#b45309;border-color:#fde68a;}',
    '.err{margin-top:10px;padding:10px 13px;border-radius:12px;background:#fef2f2;border:1px solid #fecaca;color:#b91c1c;font-weight:600;display:none;}',
    '.ok{margin-top:10px;padding:10px 13px;border-radius:12px;background:#ecfdf5;border:1px solid #a7f3d0;color:#047857;font-weight:700;display:none;}',
    '.foot{margin-top:18px;display:flex;justify-content:center;align-items:center;}',
    '.btn-s{border:none;border-radius:999px;padding:11px 28px;font-size:13.5px;font-weight:700;cursor:pointer;background:#2563eb;color:#ffffff;box-shadow:0 8px 20px -6px rgba(37,99,235,.45);transition:background .15s,transform .15s,opacity .15s;}',
    '.btn-s:hover:not(:disabled){background:#1d4ed8;transform:translateY(-1px);}',
    '.btn-s:disabled{opacity:.42;cursor:not-allowed;box-shadow:none;}',
    '</style></head><body>',
    '<p class="sub">รองรับไฟล์ .xlsx จากกลุ่มส่งเสริมและพัฒนาการผลิต (อ่านข้อมูลจากแท็บ <strong>"ทุกอำเภอ"</strong>) เลือกได้หลายไฟล์พร้อมกัน</p>',
    '<div id="drop" class="drop"><div class="drop-ic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg></div>',
    '<strong>คลิกเพื่อเลือกไฟล์ Excel หรือลากไฟล์มาวางที่นี่</strong>',
    '<span>ระบบจะล็อกชนิดพืชตามไฟล์, แยกยอดปลูกรายเดือน (เฉพาะเดือนที่เลือก) และยอดรวมทั้งปีอัตโนมัติ พร้อมเขียนทับข้อมูลเดิมเมื่อตรงพืชและเดือนเดียวกัน</span>',
    '<input id="fileInput" type="file" accept=".xlsx,.xls" multiple style="display:none"></div>',
    '<div id="err" class="err"></div><div id="ok" class="ok"></div>',
    '<div id="list" class="list"></div><div id="ddPortal" class="dd-menu"></div>',
    '<div class="foot"><button id="saveBtn" class="btn-s" disabled onclick="submitImport()">💾 บันทึกเข้า Google Sheets</button></div>',
    '<script>',
    'const CROPS=' + JSON.stringify(cropNames) + ';',
    'const THAI_MONTHS=' + JSON.stringify(THAI_MONTHS) + ';',
    'const SHORT_TO_FULL={"ม.ค.":"มกราคม","ก.พ.":"กุมภาพันธ์","มี.ค.":"มีนาคม","เม.ย.":"เมษายน","พ.ค.":"พฤษภาคม","มิ.ย.":"มิถุนายน","ก.ค.":"กรกฎาคม","ส.ค.":"สิงหาคม","ก.ย.":"กันยายน","ต.ค.":"ตุลาคม","พ.ย.":"พฤศจิกายน","ธ.ค.":"ธันวาคม"};',
    'const ALIASES=[["ข้าวหอมมะลิ","ข้าวขาวดอกมะลิ 105"],["ข้าวขาวดอกมะลิ","ข้าวขาวดอกมะลิ 105"],["ข้าวนาปี","ข้าวขาวดอกมะลิ 105"],["หอมแดง","หอมแดง"],["กระเทียม","กระเทียม"],["พริก","พริก"],["ข้าวโพด","ข้าวโพดเลี้ยงสัตว์"],["มันสำปะหลัง","มันสำปะหลังโรงงาน"],["อ้อย","อ้อยโรงงาน"],["ทุเรียน","ทุเรียน"],["ส้มโอ","ส้มโอ"],["มะพร้าว","มะพร้าว"],["ยางพารา","ยางพารา"],["ปาล์ม","ปาล์มน้ำมัน"]];',
    'const EXISTING_SET=new Set(' + JSON.stringify(safeExisting) + ');',
    'let items=[];',
    'let openDdIdx=-1;',
    'const drop=document.getElementById("drop");',
    'const input=document.getElementById("fileInput");',
    'drop.onclick=()=>input.click();',
    'drop.ondragover=e=>{e.preventDefault();drop.classList.add("drag");};',
    'drop.ondragleave=()=>drop.classList.remove("drag");',
    'drop.ondrop=e=>{e.preventDefault();drop.classList.remove("drag");handleFiles(e.dataTransfer.files);};',
    'input.onchange=e=>{handleFiles(e.target.files);input.value="";};',
    'document.addEventListener("click",e=>{if(openDdIdx!==-1&&!e.target.closest(".dd-wrap")&&!e.target.closest("#ddPortal")){closeDd();}});',
    'window.addEventListener("resize",closeDd);',
    'function showErr(m){const el=document.getElementById("err");el.textContent=m;el.style.display=m?"block":"none";}',
    'function showOk(m){const el=document.getElementById("ok");el.textContent=m;el.style.display=m?"block":"none";}',
    'function toNum(v){if(v===null||v===undefined||v==="")return 0;const n=Number(String(v).replace(/,/g,"").trim());return isNaN(n)?0:n;}',
    'function detectCropStrict(text){const s=String(text||"");for(const c of CROPS){if(s.indexOf(c)!==-1)return c;}for(const [k,v] of ALIASES){if(s.indexOf(k)!==-1)return v;}return null;}',
    'function parseColMonth(label){',
    'const s=String(label||"").trim();',
    'const m=s.match(/(ม\\.ค\\.|ก\\.พ\\.|มี\\.ค\\.|เม\\.ย\\.|พ\\.ค\\.|มิ\\.ย\\.|ก\\.ค\\.|ส\\.ค\\.|ก\\.ย\\.|ต\\.ค\\.|พ\\.ย\\.|ธ\\.ค\\.)\\s*(\\d{2,4})/);',
    'if(!m)return null;',
    'const fullM=SHORT_TO_FULL[m[1]];if(!fullM)return null;',
    'let yr=Number(m[2]);if(yr<100)yr+=2500;else if(yr<2400)yr+=543;',
    'return fullM+" "+yr;',
    '}',
    'const SHORT_MONTHS=["ม.ค.","ก.พ.","มี.ค.","เม.ย.","พ.ค.","มิ.ย.","ก.ค.","ส.ค.","ก.ย.","ต.ค.","พ.ย.","ธ.ค."];',
    'function formatThaiAsOf(str){const s=String(str||"").trim();const m=s.match(new RegExp("^(\\\\d{1,2})/(\\\\d{1,2})/(\\\\d{4})(?:\\\\s+(?:เวลา\\\\s*)?(\\\\d{1,2}:\\\\d{2})(?:\\\\s*น\\\\.?)?)?$"));if(!m)return s;const d=Number(m[1]),mi=Number(m[2])-1;let y=Number(m[3]);if(y<2400)y+=543;const t=m[4]||"";return(mi>=0&&mi<12)?(t?d+" "+SHORT_MONTHS[mi]+" "+y+" เวลา "+t+" น.":d+" "+SHORT_MONTHS[mi]+" "+y):s;}',
    'function parseAsOfFromFileName(fileName){',
    'const m=String(fileName||"").match(/(\\d{2})(\\d{2})(\\d{4})-(\\d{2})(\\d{2})/);',
    'if(!m)return "";',
    'return formatThaiAsOf(m[1]+"/"+m[2]+"/"+m[3]+" "+m[4]+":"+m[5]+" น.");',
    '}',
    'function parseAllDistrictsWorkbook(wb,fileName){',
    'const sheetName=wb.SheetNames.find(n=>n.trim()==="ทุกอำเภอ");',
    'if(!sheetName)throw new Error("ไม่พบแท็บ \\"ทุกอำเภอ\\" ในไฟล์ "+fileName);',
    'const rows=XLSX.utils.sheet_to_json(wb.Sheets[sheetName],{header:1,defval:""});',
    'let asOfDate="";',
    'const summarySheet=wb.SheetNames.find(n=>n.trim()==="รายอำเภอ");',
    'if(summarySheet){',
    'const sRows=XLSX.utils.sheet_to_json(wb.Sheets[summarySheet],{header:1,defval:""});',
    'const sTop=sRows.slice(0,4).map(r=>r.join(" ")).join(" ");',
    'const am=sTop.match(/ข้อมูล\\s*ณ\\s*([0-9\\/\\-\\s:.]+น\\.?|[0-9]{1,2}\\/[0-9]{1,2}\\/[0-9]{4})/);',
    'if(am)asOfDate=formatThaiAsOf(am[1].trim());',
    '}',
    'if(!asOfDate)asOfDate=parseAsOfFromFileName(fileName);',
    'const topText=(rows.slice(0,3).map(r=>r.join(" ")).join(" "))+" "+fileName;',
    'const crop=detectCropStrict(topText);',
    'if(!crop)throw new Error("ไฟล์ "+fileName+" ไม่ตรงกับพืชเศรษฐกิจ 12 ชนิดในระบบ");',
    'const yearM=topText.match(/ปี(?:การผลิต)?\\s*(\\d{4})/);',
    'const cropYear=yearM?yearM[1]:String(new Date().getFullYear()+543);',
    'let hdrIdx=-1;',
    'for(let i=0;i<Math.min(rows.length,12);i++){',
    'const r=rows[i].map(c=>String(c||"").trim());',
    'if(r[0]==="อำเภอ"&&r.some(c=>c==="รายการ")){hdrIdx=i;break;}',
    '}',
    'if(hdrIdx===-1)throw new Error("ไม่พบหัวตาราง อำเภอ / รายการ ในแท็บ ทุกอำเภอ ของไฟล์ "+fileName);',
    'const hdr=rows[hdrIdx].map(c=>String(c||"").trim());',
    'const sumCol=hdr.findIndex(c=>c==="รวม");',
    'const monthOrder=[];const weekColsByMonth={};',
    'for(let c=2;c<hdr.length;c++){',
    'if(c===sumCol)continue;',
    'const mKey=parseColMonth(hdr[c]);',
    'if(!mKey)continue;',
    'if(!weekColsByMonth[mKey]){weekColsByMonth[mKey]=[];monthOrder.push(mKey);}',
    'weekColsByMonth[mKey].push(c);',
    '}',
    'if(monthOrder.length===0)throw new Error("ไม่พบคอลัมน์รายเดือน/รายสัปดาห์ในแท็บ ทุกอำเภอ ของไฟล์ "+fileName);',
    'const distBlocks=[];let curDist="";let curBlock=null;',
    'const skipRe=new RegExp("^(ภาพรวม|รวม|หมายเหตุ|แหล่งข้อมูล|จัดทำโดย)");',
    'const prefRe=new RegExp("^(อำเภอ|อ\\\\.)\\\\s*");',
    'for(let r=hdrIdx+1;r<rows.length;r++){',
    'const row=rows[r]||[];',
    'const dRaw=String(row[0]||"").trim();',
    'if(dRaw){',
    'curDist=dRaw;',
    'if(skipRe.test(curDist)){curBlock=null;}',
    'else{curBlock={name:curDist.replace(prefRe,"").trim(),areaRow:null,farmerRow:null};distBlocks.push(curBlock);}',
    '}',
    'if(!curBlock)continue;',
    'const itemLbl=String(row[1]||"").trim();',
    'if(itemLbl.indexOf("ปลูก")!==-1&&itemLbl.indexOf("ไร่")!==-1)curBlock.areaRow=row;',
    'else if(itemLbl.indexOf("เกษตรกร")!==-1)curBlock.farmerRow=row;',
    '}',
    'const byMonth={};',
    'monthOrder.forEach(mKey=>{',
    'const mCols=weekColsByMonth[mKey]||[];',
    'const districts=[];let totalArea=0,totalCumulativeArea=0,totalFarmers=0;',
    'distBlocks.forEach(b=>{',
    'let area=0;',
    'if(b.areaRow){mCols.forEach(ci=>{area+=toNum(b.areaRow[ci]);});}',
    'area=Number(area.toFixed(2));',
    'let cumulativeArea=area;',
    'if(b.areaRow&&sumCol!==-1){cumulativeArea=Number(toNum(b.areaRow[sumCol]).toFixed(2));}',
    'let farmers=0;',
    'if(b.farmerRow){',
    'let wkF=0;mCols.forEach(ci=>{wkF+=toNum(b.farmerRow[ci]);});',
    'farmers=wkF>0?Math.round(wkF):(sumCol!==-1?Math.round(toNum(b.farmerRow[sumCol])):0);',
    '}',
    'if(area>0||cumulativeArea>0||farmers>0){districts.push({name:b.name,area,cumulativeArea,farmers});totalArea=Number((totalArea+area).toFixed(2));totalCumulativeArea=Number((totalCumulativeArea+cumulativeArea).toFixed(2));totalFarmers+=farmers;}',
    '});',
    'byMonth[mKey]={month:mKey,districts,totalArea,totalCumulativeArea,totalFarmers};',
    '});',
    'const availableMonths=monthOrder.slice().reverse();',
    'return {fileName,crop,cropYear,asOfDate,availableMonths,selectedMonth:availableMonths[0],byMonth};',
    '}',
    'function handleFiles(fileList){',
    'showErr("");showOk("");',
    'if(typeof XLSX==="undefined"){showErr("ไม่สามารถโหลดตัวอ่านไฟล์ Excel (SheetJS) ได้ กรุณาตรวจสอบอินเทอร์เน็ต");return;}',
    'Array.from(fileList).forEach(file=>{',
    'const reader=new FileReader();',
    'reader.onload=ev=>{',
    'try{',
    'const wb=XLSX.read(new Uint8Array(ev.target.result),{type:"array"});',
    'const parsed=parseAllDistrictsWorkbook(wb,file.name);',
    'items.push(parsed);renderList();',
    '}catch(err){showErr(err.message||String(err));}',
    '};',
    'reader.readAsArrayBuffer(file);',
    '});',
    '}',
    'function closeDd(){openDdIdx=-1;const p=document.getElementById("ddPortal");if(p){p.className="dd-menu";p.innerHTML="";}renderList();}',
    'function toggleDd(idx,ev){',
    'ev.stopPropagation();',
    'if(openDdIdx===idx){closeDd();return;}',
    'const rect=ev.currentTarget.getBoundingClientRect();',
    'openDdIdx=idx;renderList();',
    'const it=items[idx];const p=document.getElementById("ddPortal");',
    'if(!it||!p)return;',
    'p.innerHTML=it.availableMonths.map(m=>{',
    'const md=it.byMonth[m]||{totalArea:0};',
    'const act=m===it.selectedMonth?" active":"";',
    'const chk=m===it.selectedMonth?"✓ ":"";',
    'return `<button type="button" class="dd-opt${act}" onclick="selectMonth(${idx},\\x27${m}\\x27,event)"><span>${chk}${m}</span><span class="dd-sub">${md.totalArea.toLocaleString("th-TH",{maximumFractionDigits:2})} ไร่</span></button>`;',
    '}).join("");',
    'p.style.left=rect.left+"px";',
    'p.style.top=(rect.bottom+6)+"px";',
    'p.style.width=rect.width+"px";',
    'p.className="dd-menu open";',
    '}',
    'function selectMonth(idx,mKey,ev){ev.stopPropagation();items[idx].selectedMonth=mKey;closeDd();}',
    'function removeItem(idx){items.splice(idx,1);closeDd();}',
    'function renderList(){',
    'const box=document.getElementById("list");',
    'document.getElementById("saveBtn").disabled=items.length===0;',
    'box.innerHTML=items.map((it,idx)=>{',
    'const cur=it.byMonth[it.selectedMonth]||{districts:[],totalArea:0,totalCumulativeArea:0,totalFarmers:0};',
    'const isOw=EXISTING_SET.has(it.selectedMonth+"||"+it.crop);',
    'const statusBadge=isOw?"<span class=\\"badge-ow\\">จะเขียนทับข้อมูลเดิม</span>":"<span class=\\"badge-new\\">นำเข้าใหม่</span>";',
    'const ddOpen=openDdIdx===idx?" open":"";',
    'return `<div class="card"><div class="row"><div class="fname-wrap"><span class="fname">📄 ${it.fileName}</span>${statusBadge}</div><button type="button" class="rm" onclick="removeItem(${idx})">ลบออก</button></div>`+',
    '`<div class="ctrl"><div><span class="fld-lbl">ชนิดพืช (ล็อกตามไฟล์)</span><div class="locked"><span>${it.crop}</span><span class="locked-yr">ปี ${it.cropYear}</span></div></div>`+',
    '`<div><span class="fld-lbl">รอบเดือน (แท็บ "ทุกอำเภอ")</span><div class="dd-wrap${ddOpen}"><button type="button" class="dd-btn" onclick="toggleDd(${idx},event)"><span>${it.selectedMonth}</span><svg class="dd-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg></button></div></div></div>`+',
    '`<div class="meta"><span class="pill g">${cur.districts.length} อำเภอ</span><span class="pill">รายเดือน: ${cur.totalArea.toLocaleString("th-TH",{maximumFractionDigits:2})} ไร่</span><span class="pill">รวมทั้งปี: ${cur.totalCumulativeArea.toLocaleString("th-TH",{maximumFractionDigits:2})} ไร่</span>`+',
    '`<span class="pill">${cur.totalFarmers.toLocaleString("th-TH")} ครัวเรือน</span>${it.asOfDate?`<span class="pill w">ข้อมูล ณ ${it.asOfDate}</span>`:""}</div></div>`;',
    '}).join("");',
    '}',
    'function submitImport(){',
    'if(items.length===0)return;',
    'const payload=items.map(it=>{',
    'const cur=it.byMonth[it.selectedMonth]||{districts:[]};',
    'return {month:it.selectedMonth,crop:it.crop,cropYear:it.cropYear,asOfDate:it.asOfDate,districts:cur.districts};',
    '});',
    'const btn=document.getElementById("saveBtn");btn.disabled=true;btn.textContent="⏳ กำลังบันทึกข้อมูล...";showErr("");showOk("");',
    'google.script.run.withSuccessHandler(res=>{',
    'payload.forEach(p=>EXISTING_SET.add(p.month+"||"+p.crop));',
    'btn.textContent="💾 บันทึกเข้า Google Sheets";',
    'const parts=[];if(res.overwrittenCount>0)parts.push("เขียนทับเดิม "+res.overwrittenCount+" รายการ");if(res.insertedCount>0)parts.push("เพิ่มใหม่ "+res.insertedCount+" รายการ");',
    'showOk("บันทึกข้อมูลสำรวจการเพาะปลูกสำเร็จ ("+(parts.join(", ")||res.savedCount+" รายการ")+", รวม "+res.totalRows+" แถวอำเภอ) และล้างแคช Dashboard เรียบร้อยแล้ว");',
    'items=[];renderList();',
    '}).withFailureHandler(err=>{',
    'btn.disabled=false;btn.textContent="💾 บันทึกเข้า Google Sheets";',
    'showErr("เกิดข้อผิดพลาด: "+(err&&err.message?err.message:err));',
    '}).savePlantingSurveyImport(payload);',
    '}',
    '</script></body></html>'
  ].join('\n');
}
function openPlantingSurveyImportDialog() {
  const existingKeys = getExistingPlantingSurveyKeys_();
  const htmlContent = buildPlantingSurveyImportHtml_(existingKeys);
  const html = HtmlService.createHtmlOutput(htmlContent).setWidth(640).setHeight(580);
  SpreadsheetApp.getUi().showModalDialog(html, 'นำเข้าข้อมูลสำรวจการเพาะปลูก (Excel)');
}
function getOrCreatePlantingSurveySheet_(ss) {
  const sheetName = CONFIG.PLANTING_SURVEY_SHEET;
  let sheet = ss.getSheetByName(sheetName);
  const headers = ['รอบเดือน', 'ชนิดพืช', 'ปีการผลิต', 'ข้อมูล ณ', 'อำเภอ', 'พื้นที่ปลูกรายเดือน (ไร่)', 'เกษตรกร (ครัวเรือน)', 'อัปเดตเมื่อ', 'พื้นที่ปลูกสะสมรวม (ไร่)'];
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
    sheet.getRange(1, 1, 1, headers.length)
      .setValues([headers])
      .setFontWeight('bold')
      .setBackground('#1d4ed8')
      .setFontColor('#ffffff')
      .setHorizontalAlignment('center');
    sheet.setFrozenRows(1);
  } else if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length)
      .setValues([headers])
      .setFontWeight('bold')
      .setBackground('#1d4ed8')
      .setFontColor('#ffffff')
      .setHorizontalAlignment('center');
    sheet.setFrozenRows(1);
  }
  return sheet;
}
function savePlantingSurveyImport(items, customSpreadsheetId) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('ไม่พบรายการข้อมูลสำหรับนำเข้า');
  }
  const validCropNames = CROPS.map(c => c.name);
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const ss = getSpreadsheet_(customSpreadsheetId);
    if (!ss) throw new Error('ไม่พบสเปรดชีตปลายทาง');
    const sheet = getOrCreatePlantingSurveySheet_(ss);
    const headers = ['รอบเดือน', 'ชนิดพืช', 'ปีการผลิต', 'ข้อมูล ณ', 'อำเภอ', 'พื้นที่ปลูกรายเดือน (ไร่)', 'เกษตรกร (ครัวเรือน)', 'อัปเดตเมื่อ', 'พื้นที่ปลูกสะสมรวม (ไร่)'];
    const lastRow = sheet.getLastRow();
    const existingCols = Math.min(Math.max(sheet.getLastColumn(), 8), headers.length);
    const existingRows = lastRow > 1 ? sheet.getRange(2, 1, lastRow - 1, existingCols).getValues() : [];

    const existingKeyMap = {};
    existingRows.forEach(r => {
      const m = normalizeThaiMonthCell_(r[0]);
      const c = (r[1] || '').toString().trim();
      if (m && c) existingKeyMap[m + '||' + c] = true;
    });

    const replaceKeys = {};
    const nowFormatted = formatThaiDateTime_(new Date());
    const incomingRows = [];
    const summary = [];
    let overwrittenCount = 0;
    let insertedCount = 0;

    items.forEach(item => {
      const month = normalizeThaiMonthCell_(item.month || getCurrentMonthSheetName());
      const crop = (item.crop || '').toString().trim();
      if (!validCropNames.includes(crop)) {
        throw new Error('ไม่พบชนิดพืชในระบบ: ' + crop);
      }
      const cropYear = (item.cropYear || '').toString().trim();
      const asOfDate = formatThaiAsOfDate_(item.asOfDate || '');
      const districts = Array.isArray(item.districts) ? item.districts : [];
      const pairKey = month + '||' + crop;
      if (existingKeyMap[pairKey]) overwrittenCount++;
      else insertedCount++;
      replaceKeys[pairKey] = true;
      let count = 0;
      districts.forEach(d => {
        const dName = (d.name || '').toString().replace(new RegExp('^(อำเภอ|อ\\.)\\s*'), '').trim();
        if (!dName) return;
        const area = parseNum_(d.area);
        const cumulativeArea = (d.cumulativeArea !== undefined && d.cumulativeArea !== null && d.cumulativeArea !== '') ? parseNum_(d.cumulativeArea) : area;
        const farmers = Math.round(parseNum_(d.farmers));
        if (area <= 0 && cumulativeArea <= 0 && farmers <= 0) return;
        incomingRows.push([month, crop, cropYear, asOfDate, dName, area, farmers, nowFormatted, cumulativeArea]);
        count++;
      });
      summary.push({ month, crop, districtsCount: count, overwritten: Boolean(existingKeyMap[pairKey]) });
    });

    const keptRows = [];
    existingRows.forEach(r => {
      const m = normalizeThaiMonthCell_(r[0]);
      const c = (r[1] || '').toString().trim();
      if (!m || !c) return;
      if (replaceKeys[m + '||' + c]) return;
      const areaVal = parseNum_(r[5]);
      const cumVal = (r.length >= 9 && r[8] !== '' && r[8] !== null && r[8] !== undefined) ? parseNum_(r[8]) : areaVal;
      keptRows.push([m, c, (r[2] || '').toString().trim(), formatThaiAsOfDate_(r[3] || ''), (r[4] || '').toString().trim(), areaVal, Math.round(parseNum_(r[6])), (r[7] || '').toString().trim(), cumVal]);
    });

    const finalRows = [headers].concat(keptRows, incomingRows);
    sheet.clearContents();
    if (finalRows.length > 1) {
      sheet.getRange(2, 1, finalRows.length - 1, 1).setNumberFormat('@');
      sheet.getRange(2, 3, finalRows.length - 1, 2).setNumberFormat('@');
      sheet.getRange(2, 8, finalRows.length - 1, 1).setNumberFormat('@');
    }
    sheet.getRange(1, 1, finalRows.length, headers.length).setValues(finalRows);
    sheet.getRange(1, 1, 1, headers.length)
      .setFontWeight('bold')
      .setBackground('#1d4ed8')
      .setFontColor('#ffffff')
      .setHorizontalAlignment('center');
    if (finalRows.length > 1) {
      sheet.getRange(2, 6, finalRows.length - 1, 1).setNumberFormat('#,##0.00');
      sheet.getRange(2, 7, finalRows.length - 1, 1).setNumberFormat('#,##0');
      sheet.getRange(2, 9, finalRows.length - 1, 1).setNumberFormat('#,##0.00');
    }
    SpreadsheetApp.flush();
    clearMonthCache_(getCurrentMonthSheetName(), customSpreadsheetId);
    logEvent_('INFO', 'savePlantingSurveyImport', 'Saved ' + summary.length + ' crop import(s) (overwritten: ' + overwrittenCount + ', inserted: ' + insertedCount + '), ' + incomingRows.length + ' district rows');
    return { status: 'success', savedCount: summary.length, overwrittenCount, insertedCount, totalRows: incomingRows.length, summary };
  } finally {
    lock.releaseLock();
  }
}
function compareThaiMonthDesc_(a, b) {
  const pa = (a || '').trim().split(/\s+/);
  const pb = (b || '').trim().split(/\s+/);
  const yA = Number(pa[1]) || 0;
  const yB = Number(pb[1]) || 0;
  if (yA !== yB) return yB - yA;
  return THAI_MONTHS.indexOf(pb[0]) - THAI_MONTHS.indexOf(pa[0]);
}
function getPlantingSurveyForMonth_(ss, selectedMonth) {
  const output = {};
  if (!ss) return output;
  const sheet = ss.getSheetByName(CONFIG.PLANTING_SURVEY_SHEET);
  if (!sheet) return output;
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return output;
  const colCount = Math.min(Math.max(sheet.getLastColumn(), 8), 9);
  const rows = sheet.getRange(2, 1, lastRow - 1, colCount).getValues();
  const byCrop = {};
  rows.forEach(r => {
    const month = normalizeThaiMonthCell_(r[0]);
    const crop = (r[1] || '').toString().trim();
    const cropYear = (r[2] || '').toString().trim();
    const asOfDate = formatThaiAsOfDate_(r[3] || '');
    const district = (r[4] || '').toString().trim();
    const area = parseNum_(r[5]);
    const farmers = Math.round(parseNum_(r[6]));
    const updatedAt = (r[7] || '').toString().trim();
    const cumulativeArea = (colCount >= 9 && r[8] !== '' && r[8] !== null && r[8] !== undefined) ? parseNum_(r[8]) : area;
    if (!month || !crop || !district) return;
    if (!byCrop[crop]) byCrop[crop] = {};
    if (!byCrop[crop][month]) {
      byCrop[crop][month] = {
        month,
        cropYear,
        asOfDate,
        updatedAt,
        totalArea: 0,
        totalCumulativeArea: 0,
        totalFarmers: 0,
        districts: {}
      };
    }
    const bucket = byCrop[crop][month];
    if (cropYear && !bucket.cropYear) bucket.cropYear = cropYear;
    if (asOfDate && !bucket.asOfDate) bucket.asOfDate = asOfDate;
    if (updatedAt) bucket.updatedAt = updatedAt;
    if (!bucket.districts[district]) {
      bucket.districts[district] = { area: 0, cumulativeArea: 0, farmers: 0 };
    }
    bucket.districts[district].area = Number((bucket.districts[district].area + area).toFixed(2));
    bucket.districts[district].cumulativeArea = Number((bucket.districts[district].cumulativeArea + cumulativeArea).toFixed(2));
    bucket.districts[district].farmers += farmers;
    bucket.totalArea = Number((bucket.totalArea + area).toFixed(2));
    bucket.totalCumulativeArea = Number((bucket.totalCumulativeArea + cumulativeArea).toFixed(2));
    bucket.totalFarmers += farmers;
  });

  Object.keys(byCrop).forEach(crop => {
    const monthMap = byCrop[crop];
    if (selectedMonth && monthMap[selectedMonth]) {
      output[crop] = Object.assign({}, monthMap[selectedMonth], { isFallback: false });
      return;
    }
    const priorMonths = Object.keys(monthMap)
      .filter(m => !selectedMonth || compareThaiMonthDesc_(m, selectedMonth) >= 0)
      .sort(compareThaiMonthDesc_);
    if (priorMonths.length > 0) {
      output[crop] = Object.assign({}, monthMap[priorMonths[0]], { isFallback: true });
    }
  });
  return output;
}
function openDashboardDialog() {
  openUrlDialog_('เปิดหน้าเว็บ Dashboard', CONFIG.DASHBOARD_URL, 'คลิกปุ่มด้านล่างเพื่อเปิดหน้าเว็บ Dashboard ในแท็บใหม่');
}
function openFormDialog() {
  openUrlDialog_('เปิดแบบฟอร์มบันทึกข้อมูล', getFormPublishedUrl(), 'คลิกปุ่มด้านล่างเพื่อเปิดแบบฟอร์ม Google Forms ในแท็บใหม่');
}
function openUrlDialog_(title, url, subtitle) {
  const safeUrl = String(url || '').replace(/"/g, '&quot;');
  const html = HtmlService.createHtmlOutput(
    `<!DOCTYPE html><html lang="th"><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@400;600;700&display=swap" rel="stylesheet"><style>*{box-sizing:border-box;font-family:"Noto Sans Thai",sans-serif;}body{margin:0;padding:20px 18px;background:#ffffff;text-align:center;color:#0f172a;}</style></head><body>
      <p style="color:#475569;font-size:13.5px;margin:0 0 18px;line-height:1.5;">${subtitle}</p>
      <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" onclick="setTimeout(()=>google.script.host.close(),180)"
         style="display:inline-block;background:#059669;color:#ffffff;text-decoration:none;padding:11px 26px;border-radius:999px;font-weight:700;font-size:13.5px;box-shadow:0 8px 20px -6px rgba(5,150,105,.45);">🚀 เปิดลิงก์ในแท็บใหม่</a>
    </body></html>`
  ).setWidth(380).setHeight(145);
  SpreadsheetApp.getUi().showModalDialog(html, title);
}
function doGet(e) {
  const params = (e && e.parameter) ? e.parameter : {};
  const force = params.force === 'true' || params.force === '1';
  const spreadsheetId = params.spreadsheetId || '';
  const data = getDashboardData(params.month || '', force, spreadsheetId);
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    let payload = {};
    if (e && e.postData && e.postData.contents) {
      try { payload = JSON.parse(e.postData.contents); } catch (err) { payload = e.parameter || {}; }
    } else {
      payload = (e && e.parameter) ? e.parameter : {};
    }
    const result = handleDistrictUpdate_(payload);
    return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: err.message })).setMimeType(ContentService.MimeType.JSON);
  }
}

function updateDistrictData(payload) {
  return handleDistrictUpdate_(payload);
}

function handleDistrictUpdate_(payload) {
  const districtName = (payload.district || '').trim();
  const monthName = (payload.month || getCurrentMonthSheetName()).trim();
  const reporterName = (payload.reporterName || '').trim();
  const reporterPhone = (payload.reporterPhone || '').trim();
  const cropsInput = payload.crops || {};
  const customSpreadsheetId = (payload.spreadsheetId || '').trim();

  if (!districtName) throw new Error('ไม่ระบุชื่ออำเภอ');

  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const sheet = createMonthlySheet(monthName, customSpreadsheetId);
    const target = getDistrictRows_(sheet).find(d => d.name === districtName);
    if (!target) throw new Error('ไม่พบข้อมูลอำเภอ: ' + districtName);

    const width = CROPS.length * 2;
    const newValues = [];
    CROPS.forEach(c => {
      const cData = cropsInput[c.name] || {};
      newValues.push(parseNum_(cData.area), parseNum_(cData.hh));
    });

    sheet.getRange(target.row, SHEET.FIRST_CROP_COL, 1, width).setValues([newValues]);

    const nowFormatted = formatThaiDateTime_(new Date());
    const formattedPhone = formatThaiPhone_(reporterPhone);
    sheet.getRange(target.row, SHEET.TIMESTAMP_COL).setValue(nowFormatted);
    sheet.getRange(target.row, SHEET.REPORTER_NAME_COL).setValue(reporterName || '-');
    sheet.getRange(target.row, SHEET.REPORTER_PHONE_COL).setNumberFormat('@').setValue(formattedPhone || '-');
    sheet.getRange(target.row, SHEET.NOTE_COL).setValue('Dashboard');

    enforceStandardFormulas_(sheet);
    SpreadsheetApp.flush();
    clearMonthCache_(monthName, customSpreadsheetId);
    if (monthName === getCurrentMonthSheetName()) {
      syncForm_(monthName, getRemainingDistricts_(sheet));
    }

    return { status: 'success', district: districtName, month: monthName, submittedAt: nowFormatted, scriptVersion: CONFIG.SCRIPT_VERSION };
  } finally {
    lock.releaseLock();
  }
}

function getDistrictRows_(sheet) {
  const lastRow = sheet.getLastRow();
  if (lastRow < SHEET.FIRST_DATA_ROW) return [];
  const abVals = sheet.getRange(SHEET.FIRST_DATA_ROW, 1, lastRow - SHEET.FIRST_DATA_ROW + 1, 2).getValues();
  const exclude = ['รวม', 'รวมทั้งสิ้น', 'รวมทั้งจังหวัด', 'อำเภอ', 'ลำดับ', 'ลำดับที่', 'เฉลี่ย', 'เป้าหมาย'];
  const rows = [];
  for (let i = 0; i < abVals.length; i++) {
    const seq = abVals[i][0];
    const seqStr = (seq !== null && seq !== undefined) ? seq.toString().trim() : '';
    const name = abVals[i][1] ? abVals[i][1].toString().trim() : '';
    if (seqStr && exclude.some(ex => seqStr.startsWith(ex))) continue;
    const hasSeq = seq !== '' && seq !== null && !isNaN(Number(seq));
    if (name && !exclude.some(ex => name.startsWith(ex)) && (hasSeq || rows.length < CONFIG.TOTAL_DISTRICTS)) {
      rows.push({ row: SHEET.FIRST_DATA_ROW + i, name: name });
    }
  }
  return rows;
}
function ensureSheetStructure_(sheet) {
  if (!sheet) return;
  ensureSheetDimensions_(sheet, 35, SHEET.NOTE_COL);
  sheet.getRange(2, 1, 4, 1).setValues([['ลำดับที่'], [''], [''], ['']]);
  sheet.getRange(2, 2, 4, 1).setValues([['อำเภอ'], [''], [''], ['']]);
  sheet.getRange(SHEET.TITLE_ROW, SHEET.FIRST_CROP_COL).setValue('ชนิดพืช');
  let groupStartCol = SHEET.FIRST_CROP_COL;
  for (let i = 0; i < CROPS.length; i++) {
    const col = SHEET.FIRST_CROP_COL + i * 2;
    const cropRange = sheet.getRange(SHEET.CROP_ROW, col, 1, 2);
    if (!cropRange.isPartOfMerge()) cropRange.merge();
    sheet.getRange(SHEET.CROP_ROW, col).setValue(CROPS[i].name);
    sheet.getRange(SHEET.UNIT_ROW, col, 1, 2).setValues([['ไร่', 'ครัวเรือน']]);
    if (i === CROPS.length - 1 || CROPS[i + 1].groupTitle !== CROPS[i].groupTitle) {
      const grpRange = sheet.getRange(SHEET.GROUP_ROW, groupStartCol, 1, (col + 1) - groupStartCol + 1);
      if (!grpRange.isPartOfMerge()) grpRange.merge();
      sheet.getRange(SHEET.GROUP_ROW, groupStartCol).setValue(CROPS[i].groupTitle);
      groupStartCol = col + 2;
    }
  }
  const totHeader = sheet.getRange(SHEET.GROUP_ROW, SHEET.TOTAL_AREA_COL, 2, 2);
  if (!totHeader.isPartOfMerge()) totHeader.merge();
  sheet.getRange(SHEET.GROUP_ROW, SHEET.TOTAL_AREA_COL).setValue('รวมทั้งสิ้น');
  sheet.getRange(SHEET.UNIT_ROW, SHEET.TOTAL_AREA_COL, 1, 2).setValues([['ไร่', 'ครัวเรือน']]);
  const tsHeader = sheet.getRange(SHEET.GROUP_ROW, SHEET.TIMESTAMP_COL, 3, 1);
  if (!tsHeader.isPartOfMerge()) tsHeader.merge();
  sheet.getRange(SHEET.GROUP_ROW, SHEET.TIMESTAMP_COL).setValue('วัน-เวลาที่ส่ง');

  const nameHeader = sheet.getRange(SHEET.GROUP_ROW, SHEET.REPORTER_NAME_COL, 3, 1);
  if (!nameHeader.isPartOfMerge()) nameHeader.merge();
  sheet.getRange(SHEET.GROUP_ROW, SHEET.REPORTER_NAME_COL).setValue('ผู้บันทึกข้อมูล');

  const phoneHeader = sheet.getRange(SHEET.GROUP_ROW, SHEET.REPORTER_PHONE_COL, 3, 1);
  if (!phoneHeader.isPartOfMerge()) phoneHeader.merge();
  sheet.getRange(SHEET.GROUP_ROW, SHEET.REPORTER_PHONE_COL).setValue('เบอร์โทรศัพท์');

  const noteHeader = sheet.getRange(SHEET.GROUP_ROW, SHEET.NOTE_COL, 3, 1);
  if (!noteHeader.isPartOfMerge()) noteHeader.merge();
  sheet.getRange(SHEET.GROUP_ROW, SHEET.NOTE_COL).setValue('หมายเหตุ');
  sheet.getRange(2, 1, 4, SHEET.NOTE_COL).setHorizontalAlignment('center').setVerticalAlignment('middle').setFontWeight('bold');
  enforceStandardFormulas_(sheet);
}
function enforceStandardFormulas_(sheet) {
  const distRows = getDistrictRows_(sheet);
  if (distRows.length === 0) return;
  const firstRow = distRows[0].row;
  const lastRow = distRows[distRows.length - 1].row;
  const totalRow = lastRow + 1;
  ensureSheetDimensions_(sheet, totalRow + 2, SHEET.NOTE_COL);
  const areaCols = ['C', 'E', 'G', 'I', 'K', 'M', 'O', 'Q', 'S', 'U', 'W', 'Y'];
  const hhCols = ['D', 'F', 'H', 'J', 'L', 'N', 'P', 'R', 'T', 'V', 'X', 'Z'];
  const rowFormulas = [];
  for (let r = firstRow; r <= lastRow; r++) {
    rowFormulas.push([
      `=SUM(${areaCols.map(c => c + r).join(',')})`,
      `=SUM(${hhCols.map(c => c + r).join(',')})`
    ]);
  }
  sheet.getRange(firstRow, SHEET.TOTAL_AREA_COL, rowFormulas.length, 2).setFormulas(rowFormulas);
  const totalLabelRange = sheet.getRange(totalRow, 1, 1, 2);
  if (!totalLabelRange.isPartOfMerge()) totalLabelRange.merge();
  sheet.getRange(totalRow, 1).setValue('รวม');
  totalLabelRange.setHorizontalAlignment('center').setVerticalAlignment('middle').setFontWeight('bold');
  const colLetters = ['C','D','E','F','G','H','I','J','K','L','M','N','O','P','Q','R','S','T','U','V','W','X','Y','Z','AA','AB'];
  sheet.getRange(totalRow, SHEET.FIRST_CROP_COL, 1, colLetters.length)
    .setFormulas([colLetters.map(col => `=SUM(${col}${firstRow}:${col}${lastRow})`)])
    .setFontWeight('bold');
}

function isRowReported_(cropRowValues) {
  return cropRowValues.some(val => {
    if (val === '' || val === null || val === undefined) return false;
    const str = val.toString().replace(/,/g, '').trim();
    return str !== '' && !isNaN(Number(str));
  });
}
function getRemainingDistricts_(sheet) {
  const distRows = getDistrictRows_(sheet);
  if (distRows.length === 0) return [];
  const firstRow = distRows[0].row;
  const cropMatrix = sheet.getRange(firstRow, SHEET.FIRST_CROP_COL, distRows[distRows.length - 1].row - firstRow + 1, CROPS.length * 2).getValues();
  return distRows.filter(d => !isRowReported_(cropMatrix[d.row - firstRow])).map(d => d.name);
}
function getTemplateSheet_(ss) {
  return ss.getSheetByName('Template') ||
         ss.getSheetByName('Templates') ||
         ss.getSheetByName('template') ||
         ss.getSheetByName('templates') ||
         ss.getSheets()[0];
}
function createMonthlySheet(sheetName, customSpreadsheetId) {
  const ss = getSpreadsheet_(customSpreadsheetId);
  let sheet = ss.getSheetByName(sheetName);
  if (sheet) {
    ensureSheetDimensions_(sheet, 35, SHEET.NOTE_COL);
    return sheet;
  }
  const template = getTemplateSheet_(ss);
  if (template) ensureSheetDimensions_(template, 35, SHEET.NOTE_COL);
  sheet = template.copyTo(ss).setName(sheetName);
  ensureSheetDimensions_(sheet, 35, SHEET.NOTE_COL);
  const distRows = getDistrictRows_(sheet);
  if (distRows.length > 0) {
    const firstRow = distRows[0].row;
    const count = distRows[distRows.length - 1].row - firstRow + 1;
    if (count > 0) {
      sheet.getRange(firstRow, SHEET.FIRST_CROP_COL, count, CROPS.length * 2).clearContent();
      sheet.getRange(firstRow, SHEET.TIMESTAMP_COL, count, 4).clearContent();
    }
  }
  ensureSheetStructure_(sheet);
  syncForm_(sheetName, getRemainingDistricts_(sheet));
  return sheet;
}
function fillBlankWithZeroForCompletedMonth_(sheet) {
  if (!sheet) return;
  ensureSheetDimensions_(sheet, 35, SHEET.NOTE_COL);
  const distRows = getDistrictRows_(sheet);
  if (distRows.length === 0) return;
  const firstRow = distRows[0].row;
  const count = distRows[distRows.length - 1].row - firstRow + 1;
  if (count <= 0) return;
  const range = sheet.getRange(firstRow, SHEET.FIRST_CROP_COL, count, CROPS.length * 2);
  const matrix = range.getValues();
  let changed = false;
  matrix.forEach(row => {
    if (isRowReported_(row)) {
      row.forEach((val, idx) => {
        if (val === '' || val === null) { row[idx] = 0; changed = true; }
      });
    }
  });
  if (changed) range.setValues(matrix);
}

function isSubmissionCycleOpen_(dateObj) {
  const d = dateObj || new Date();
  const day = Number(Utilities.formatDate(d, 'Asia/Bangkok', 'd'));
  return day >= 1 && day <= 25;
}

function formatContactInfo_() {
  const officer = (CONFIG.CONTACT_NAME || 'นายอนุชิต แสงดี').trim();
  const unit = (CONFIG.CONTACT_UNIT || 'กลุ่มยุทธศาสตร์และสารสนเทศ').trim();
  const phone = (CONFIG.CONTACT_PHONE || '[REDACTED_PHONE]').trim();
  return `${officer} (${unit}) โทร. ${phone}`;
}

function formatDashboardUrl_() {
  const dashUrl = (CONFIG.DASHBOARD_URL || 'https://doae-sisaket-crops.vercel.app/').trim();
  return dashUrl ? `ตรวจสอบและอัปเดตข้อมูลแดชบอร์ด: ${dashUrl}` : '';
}

function buildConfirmationMessage_(monthYear) {
  const office = CONFIG.OFFICE_NAME || 'สำนักงานเกษตรจังหวัดศรีสะเกษ';
  const curMonth = monthYear || getCurrentMonthSheetName();
  const reportTitle = `แบบรายงานข้อมูลสถานการณ์การปลูกพืชเศรษฐกิจ 12 ชนิด ประจำเดือน ${curMonth}`;
  const statusMsg = 'บันทึกข้อมูลเรียบร้อยแล้ว ขอขอบคุณเจ้าหน้าที่ผู้รับผิดชอบระดับอำเภอทุกท่านที่ให้ความอนุเคราะห์ข้อมูล';
  const dashLine = formatDashboardUrl_();
  const contactLine = `ผู้ประสานงาน: ${formatContactInfo_()}`;
  return `${office}\n${reportTitle}\n\n${statusMsg}\n\n${dashLine}\n\n${contactLine}`;
}

function buildClosedMessageBeforeFifth_(monthYear) {
  const office = CONFIG.OFFICE_NAME || 'สำนักงานเกษตรจังหวัดศรีสะเกษ';
  const reportTitle = `แบบรายงานข้อมูลสถานการณ์การปลูกพืชเศรษฐกิจ 12 ชนิด ประจำเดือน ${monthYear}`;
  const statusMsg = `ระบบจะเปิดรับข้อมูลในวันที่ 1 ${monthYear} เวลา 00:00 น.`;
  const dashLine = formatDashboardUrl_();
  const contactLine = `ผู้ประสานงาน: ${formatContactInfo_()}`;
  return `${office}\n${reportTitle}\n\n${statusMsg}\n\n${dashLine}\n\n${contactLine}`;
}

function buildClosedMessageCompletedAll_(monthYear) {
  const office = CONFIG.OFFICE_NAME || 'สำนักงานเกษตรจังหวัดศรีสะเกษ';
  const reportTitle = `แบบรายงานข้อมูลสถานการณ์การปลูกพืชเศรษฐกิจ 12 ชนิด ประจำเดือน ${monthYear}`;
  const nextMonthName = getNextMonthSheetName();
  const statusMsg = `ขณะนี้เจ้าหน้าที่ผู้รับผิดชอบระดับอำเภอ ได้รายงานข้อมูลครบถ้วนทั้ง ${CONFIG.TOTAL_DISTRICTS} อำเภอเรียบร้อยแล้ว ขอขอบคุณทุกท่านครับ`;
  const nextMsg = `ระบบจะเปิดรับข้อมูลรอบถัดไป (ประจำเดือน ${nextMonthName}) ในวันที่ 1 ${nextMonthName} เวลา 00:00 น.`;
  const dashLine = formatDashboardUrl_();
  const contactLine = `ผู้ประสานงาน: ${formatContactInfo_()}`;
  return `${office}\n${reportTitle}\n\n${statusMsg}\n\n${nextMsg}\n\n${dashLine}\n\n${contactLine}`;
}

function buildClosedMessageAfterTwentyFifth_(monthYear) {
  const office = CONFIG.OFFICE_NAME || 'สำนักงานเกษตรจังหวัดศรีสะเกษ';
  const reportTitle = `แบบรายงานข้อมูลสถานการณ์การปลูกพืชเศรษฐกิจ 12 ชนิด ประจำเดือน ${monthYear}`;
  const nextMonthName = getNextMonthSheetName();
  const statusMsg = `สิ้นสุดระยะเวลารับข้อมูลประจำเดือน ${monthYear} แล้ว`;
  const nextMsg = `ระบบจะเปิดรับข้อมูลรอบถัดไป (ประจำเดือน ${nextMonthName}) ในวันที่ 1 ${nextMonthName} เวลา 00:00 น.`;
  const dashLine = formatDashboardUrl_();
  const contactLine = `ผู้ประสานงาน: ${formatContactInfo_()}`;
  return `${office}\n${reportTitle}\n\n${statusMsg}\n\n${nextMsg}\n\n${dashLine}\n\n${contactLine}`;
}

function buildClosedMessage_(monthYear, isBeforeFifth) {
  return isBeforeFifth ? buildClosedMessageBeforeFifth_(monthYear) : buildClosedMessageAfterTwentyFifth_(monthYear);
}

function buildFormDescription_(monthYear) {
  const office = CONFIG.OFFICE_NAME || 'สำนักงานเกษตรจังหวัดศรีสะเกษ';
  const reportTitle = `แบบรายงานข้อมูลสถานการณ์การปลูกพืชเศรษฐกิจ 12 ชนิด ประจำเดือน ${monthYear}`;
  const instruction = 'ขอความอนุเคราะห์เจ้าหน้าที่ผู้รับผิดชอบระดับอำเภอ กรอกข้อมูลจำนวนครัวเรือนและพื้นที่เพาะปลูก (ไร่)';
  const note = '(หมายเหตุ: หากพืชชนิดใดไม่มีการเพาะปลูกในพื้นที่ให้ใส่ 0 และพื้นที่เพาะปลูก (ไร่) สามารถกรอกทศนิยมได้สูงสุด 2 ตำแหน่ง)';
  const cycleLine = 'รอบการรับข้อมูล: วันที่ 1 เวลา 00:00 น. ถึงวันที่ 25 เวลา 23:59 น. ของทุกเดือน';
  const contactLine = `ผู้ประสานงาน: ${formatContactInfo_()}`;
  return `${office}\n${reportTitle}\n${instruction}\n\n${note}\n\n${cycleLine}\n\n${contactLine}`;
}

function setClosedFormState_(form, closedMessage) {
  if (!form) return;
  try {
    form.setCustomClosedFormMessage(closedMessage);
  } catch (err1) {
    try {
      form.setAcceptingResponses(true);
      Utilities.sleep(500);
      form.setCustomClosedFormMessage(closedMessage);
    } catch (err2) {
      logEvent_('WARN', 'setClosedFormState_', 'setCustomClosedFormMessage: ' + err2.message);
    }
  }
  try {
    Utilities.sleep(500);
    form.setAcceptingResponses(false);
  } catch (err3) {
    logEvent_('WARN', 'setClosedFormState_', 'setAcceptingResponses: ' + err3.message);
  }
}

function syncForm_(monthYear, remainingDistricts) {
  const form = getForm_();
  if (!form) return;
  const now = new Date();
  const isOpen = isSubmissionCycleOpen_(now);
  const day = Number(Utilities.formatDate(now, 'Asia/Bangkok', 'd'));

  try {
    const cleanTitle = form.getTitle().replace(/\s*\([^)]*\)\s*$/, '').trim();
    form.setTitle(`${cleanTitle} (${monthYear})`);
  } catch (e) {}
  try { form.setDescription(buildFormDescription_(monthYear)); } catch (e) {}
  try { form.setConfirmationMessage(buildConfirmationMessage_(monthYear)); } catch (e) {}
  try { form.setAllowResponseEdits(false); form.setShowLinkToRespondAgain(false); } catch (e) {}

  if (remainingDistricts && remainingDistricts.length === 0) {
    setClosedFormState_(form, buildClosedMessageCompletedAll_(monthYear));
    return;
  }

  if (!isOpen) {
    const closedMsg = buildClosedMessageAfterTwentyFifth_(monthYear);
    setClosedFormState_(form, closedMsg);
    return;
  }

  try {
    updateFormDistrictChoices(form, remainingDistricts);
  } catch (e) {
    logEvent_('WARN', 'syncForm_', 'updateFormDistrictChoices: ' + e.message);
  }
  try {
    form.setAcceptingResponses(true);
  } catch (e) {
    logEvent_('WARN', 'syncForm_', 'setAcceptingResponses: ' + e.message);
  }
}
function updateFormDistrictChoices(form, districtList) {
  for (let item of form.getItems(FormApp.ItemType.LIST)) {
    if (item.getTitle().indexOf('อำเภอ') !== -1) {
      item.asListItem().setChoiceValues(districtList.length > 0 ? districtList : ['รายงานครบทุกอำเภอแล้ว']);
      break;
    }
  }
}

function onFormSubmit(e) {
  if (!e || !e.namedValues) return;
  if (!isSubmissionCycleOpen_(new Date())) {
    logEvent_('WARN', 'onFormSubmit', 'ได้รับข้อมูลนอกช่วงเวลารับข้อมูล (วันที่ 1-25)');
    return;
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const responses = e.namedValues;
    const distKey = Object.keys(responses).find(k => k.indexOf('อำเภอ') !== -1);
    const districtName = distKey ? responses[distKey][0].toString().trim() : '';
    if (!districtName) return;
    const currentMonthYear = getCurrentMonthSheetName();
    const sheet = createMonthlySheet(currentMonthYear);
    const target = getDistrictRows_(sheet).find(d => d.name === districtName);
    if (!target) { logEvent_('WARN', 'onFormSubmit', 'ไม่พบอำเภอ: ' + districtName); return; }
    const width = CROPS.length * 2;
    const existingRow = sheet.getRange(target.row, SHEET.FIRST_CROP_COL, 1, width).getValues()[0];
    const existingNote = sheet.getRange(target.row, SHEET.NOTE_COL).getValue().toString().trim();
    const hasAdminData = existingNote.indexOf('จนท.') !== -1 || isRowReported_(existingRow);
    const newValues = [];
    CROPS.forEach((crop, idx) => {
      const formArea = extractValueFromResponses(responses, crop.name, 'ไร่');
      const formHH = extractValueFromResponses(responses, crop.name, 'ครัวเรือน');
      const oldArea = Number(existingRow[idx * 2]) || 0;
      const oldHH = Number(existingRow[idx * 2 + 1]) || 0;
      newValues.push(
        (hasAdminData && formArea === 0 && oldArea > 0) ? oldArea : formArea,
        (hasAdminData && formHH === 0 && oldHH > 0) ? oldHH : formHH
      );
    });
    const formReporterName = extractTextFromResponses_(
      responses,
      ['ชื่อ', 'นามสกุล', 'ผู้บันทึก', 'ผู้รายงาน', 'ผู้กรอก', 'ผู้ส่ง'],
      ['อำเภอ', 'พืช', 'ไร่', 'ครัวเรือน', 'โทร', 'เบอร์']
    );
    const formReporterPhone = formatThaiPhone_(
      extractTextFromResponses_(
        responses,
        ['เบอร์', 'โทร', 'มือถือ', 'ติดต่อ', 'phone'],
        ['ไร่', 'ครัวเรือน']
      )
    );
    sheet.getRange(target.row, SHEET.FIRST_CROP_COL, 1, width).setValues([newValues]);
    sheet.getRange(target.row, SHEET.TIMESTAMP_COL).setValue(formatThaiDateTime_(new Date()));
    sheet.getRange(target.row, SHEET.REPORTER_NAME_COL).setValue(formReporterName || '-');
    sheet.getRange(target.row, SHEET.REPORTER_PHONE_COL).setNumberFormat('@').setValue(formReporterPhone || '-');
    sheet.getRange(target.row, SHEET.NOTE_COL).setValue('Google Forms');
    enforceStandardFormulas_(sheet);
    clearMonthCache_(currentMonthYear);
    syncForm_(currentMonthYear, getRemainingDistricts_(sheet));
  } catch (err) {
    logEvent_('ERROR', 'onFormSubmit', err.message);
    throw err;
  } finally {
    lock.releaseLock();
  }
}
function clearOrphanMetadata_(sheet) {
  if (!sheet) return;
  const distRows = getDistrictRows_(sheet);
  if (distRows.length === 0) return;
  const firstRow = distRows[0].row;
  const lastRow = distRows[distRows.length - 1].row;
  const rowCount = lastRow - firstRow + 1;
  const cropMatrix = sheet.getRange(firstRow, SHEET.FIRST_CROP_COL, rowCount, CROPS.length * 2).getValues();
  const metaMatrix = sheet.getRange(firstRow, SHEET.TIMESTAMP_COL, rowCount, 4).getValues();
  let cleared = false;
  distRows.forEach(d => {
    const idx = d.row - firstRow;
    const hasMeta = metaMatrix[idx].some(v => v !== '' && v !== null && v !== undefined && v.toString().trim() !== '');
    if (!isRowReported_(cropMatrix[idx]) && hasMeta) {
      sheet.getRange(d.row, SHEET.TIMESTAMP_COL, 1, 4).clearContent();
      cleared = true;
    }
  });
  if (cleared) SpreadsheetApp.flush();
}
function onSheetEdit(e) {
  if (!e || !e.range) return;
  const sheet = e.range.getSheet();
  const sheetName = sheet.getName().trim();
  if (!isMonthlySheetName_(sheetName)) return;
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return;
  try {
    const distRows = getDistrictRows_(sheet);
    if (distRows.length === 0) return;
    const firstRow = distRows[0].row;
    const lastRow = distRows[distRows.length - 1].row;
    const totalRow = lastRow + 1;
    const rStart = e.range.getRow(), rEnd = rStart + e.range.getNumRows() - 1;
    const cStart = e.range.getColumn(), cEnd = cStart + e.range.getNumColumns() - 1;
    const touchedTotalCols = cEnd >= SHEET.TOTAL_AREA_COL && cStart <= SHEET.TOTAL_HH_COL && rEnd >= firstRow && rStart <= totalRow;
    const touchedTotalRow = rEnd >= totalRow && rStart <= totalRow && cEnd >= SHEET.FIRST_CROP_COL && cStart <= SHEET.TOTAL_HH_COL;
    if (touchedTotalCols || touchedTotalRow) enforceStandardFormulas_(sheet);
    if (!(cEnd >= SHEET.FIRST_CROP_COL && cStart <= SHEET.LAST_CROP_COL && rEnd >= firstRow && rStart <= lastRow)) return;
    const nowStr = formatThaiDateTime_(new Date());
    const contactPhone = formatThaiPhone_(CONFIG.CONTACT_PHONE || '[REDACTED_PHONE]');
    for (let r = Math.max(firstRow, rStart); r <= Math.min(lastRow, rEnd); r++) {
      const rowVals = sheet.getRange(r, SHEET.FIRST_CROP_COL, 1, CROPS.length * 2).getValues()[0];
      if (isRowReported_(rowVals)) {
        sheet.getRange(r, SHEET.TIMESTAMP_COL).setValue(nowStr);
        sheet.getRange(r, SHEET.REPORTER_NAME_COL).setValue('เจ้าหน้าที่เกษตรจังหวัด');
        sheet.getRange(r, SHEET.REPORTER_PHONE_COL).setNumberFormat('@').setValue(contactPhone || '-');
        sheet.getRange(r, SHEET.NOTE_COL).setValue('เจ้าหน้าที่แก้ไขโดยตรง');
      } else {
        sheet.getRange(r, SHEET.TIMESTAMP_COL, 1, 4).clearContent();
      }
    }
    SpreadsheetApp.flush();
    clearMonthCache_(sheetName);
    if (sheetName === getCurrentMonthSheetName()) {
      syncForm_(sheetName, getRemainingDistricts_(sheet));
    }
  } catch (err) {
    logEvent_('ERROR', 'onSheetEdit', err.message);
  } finally {
    lock.releaseLock();
  }
}

function ensureMonthReady() {
  const months = getAvailableMonths();
  const currentMonthYear = getCurrentMonthSheetName();
  const ss = getSpreadsheet_();
  const template = getTemplateSheet_(ss);
  if (template) ensureSheetDimensions_(template, 35, SHEET.NOTE_COL);
  months.forEach(m => {
    const s = ss.getSheetByName(m);
    if (s) {
      ensureSheetDimensions_(s, 35, SHEET.NOTE_COL);
      if (m !== currentMonthYear) fillBlankWithZeroForCompletedMonth_(s);
    }
  });
  const sheet = createMonthlySheet(currentMonthYear);
  ensureSheetDimensions_(sheet, 35, SHEET.NOTE_COL);
  ensureSheetStructure_(sheet);
  clearOrphanMetadata_(sheet);
  SpreadsheetApp.flush();
  syncForm_(currentMonthYear, getRemainingDistricts_(sheet));
  clearMonthCache_(currentMonthYear);
}
function createNewMonthCycle() { ensureMonthReady(); }
function setupForm() { ensureMonthReady(); }
function installAllTriggers() {
  const ss = getSpreadsheet_();
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('onFormSubmit').forSpreadsheet(ss).onFormSubmit().create();
  ScriptApp.newTrigger('onSheetEdit').forSpreadsheet(ss).onEdit().create();
  ScriptApp.newTrigger('ensureMonthReady').timeBased().everyDays(1).atHour(0).create();
}
function setupAndRepairAll() {
  const ss = getSpreadsheet_();
  const template = getTemplateSheet_(ss);
  if (template) {
    ensureSheetDimensions_(template, 35, SHEET.NOTE_COL);
    ensureSheetStructure_(template);
  }
  getAvailableMonths().forEach(m => {
    const s = ss.getSheetByName(m);
    if (s) {
      ensureSheetDimensions_(s, 35, SHEET.NOTE_COL);
      ensureSheetStructure_(s);
    }
  });
  ensureMonthReady();
  installAllTriggers();
}

function getDashboardData(targetMonth, forceRefresh, customSpreadsheetId) {
  const currentMonth = getCurrentMonthSheetName();
  const ss = getSpreadsheet_(customSpreadsheetId);
  if (ss && !ss.getSheetByName(currentMonth)) {
    createMonthlySheet(currentMonth, customSpreadsheetId);
  }
  const months = getAvailableMonths(customSpreadsheetId);
  const selectedMonth = (targetMonth && months.includes(targetMonth)) ? targetMonth : (months[0] || currentMonth);
  const cache = CacheService.getScriptCache();
  const prefix = (customSpreadsheetId || 'def');
  const cacheKey = 'dash_v6_' + prefix + '_' + selectedMonth;
  if (!forceRefresh) {
    const cached = cache.get(cacheKey);
    if (cached) return JSON.parse(cached);
  }
  const sheet = ss.getSheetByName(selectedMonth) || createMonthlySheet(currentMonth, customSpreadsheetId);
  ensureSheetDimensions_(sheet, 35, SHEET.NOTE_COL);
  const parsed = parseMonthlySheetData_(sheet);
  const chronologicalMonths = [...months].reverse();
  const history = [];
  chronologicalMonths.forEach(mName => {
    const mSheet = ss.getSheetByName(mName);
    if (!mSheet) return;
    const mParsed = (mName === sheet.getName()) ? parsed : parseMonthlySheetData_(mSheet);
    if (mParsed.reportedDistricts === 0 && chronologicalMonths.length > 1) return;
    const distMap = {};
    mParsed.districts.forEach(d => {
      distMap[d.name] = {
        area: d.totalArea,
        hh: d.totalHH
      };
    });
    history.push({
      month: mName,
      area: mParsed.totalArea,
      hh: mParsed.totalHH,
      districts: distMap
    });
  });
  const plantingSurvey = getPlantingSurveyForMonth_(ss, selectedMonth);
  const result = {
    scriptVersion: CONFIG.SCRIPT_VERSION,
    months, currentMonth: sheet.getName(), formUrl: getFormPublishedUrl(customSpreadsheetId),
    totalDistricts: parsed.districts.length || CONFIG.TOTAL_DISTRICTS,
    reportedDistricts: parsed.reportedDistricts,
    totalArea: parsed.totalArea, totalHH: parsed.totalHH,
    totalCropsSurveyed: CROPS.length, activeCropsCount: parsed.activeCropsCount,
    districts: parsed.districts, cropTotals: parsed.cropTotals,
    groupTotals: parsed.groupTotals, history, plantingSurvey
  };
  try { cache.put(cacheKey, JSON.stringify(result), 180); } catch (e) {}
  return result;
}
function parseMonthlySheetData_(sheet) {
  const distRows = getDistrictRows_(sheet);
  const cropTotals = CROPS.map(c => ({ name: c.name, group: c.group, totalArea: 0, totalHH: 0 }));
  const districts = [];
  let totalArea = 0, totalHH = 0, reportedCount = 0;
  if (distRows.length > 0) {
    const firstRow = distRows[0].row;
    const rowCount = distRows[distRows.length - 1].row - firstRow + 1;
    const matrix = sheet.getRange(firstRow, SHEET.FIRST_CROP_COL, rowCount, CROPS.length * 2).getValues();
    const metaMatrix = sheet.getRange(firstRow, SHEET.TIMESTAMP_COL, rowCount, 4).getValues();
    const unitRow = sheet.getRange(SHEET.UNIT_ROW, SHEET.FIRST_CROP_COL, 1, 2).getValues()[0];
    let isCol0Area = true;
    if (unitRow[0] && unitRow[0].toString().trim().indexOf('ครัวเรือน') !== -1) {
      isCol0Area = false;
    }
    distRows.forEach(d => {
      const rIdx = d.row - firstRow;
      const row = matrix[rIdx];
      const isReported = isRowReported_(row);
      let dArea = 0, dHH = 0;
      const cropValues = {};
      CROPS.forEach((c, idx) => {
        let val1 = parseNum_(row[idx * 2]);
        let val2 = parseNum_(row[idx * 2 + 1]);
        let area = isCol0Area ? val1 : val2;
        let hh = isCol0Area ? val2 : val1;
        if (hh % 1 !== 0 && area % 1 === 0) {
          const tmp = area;
          area = hh;
          hh = tmp;
        }
        cropValues[c.name] = { hh, area };
        dHH += hh; dArea += area;
        cropTotals[idx].totalHH += hh; cropTotals[idx].totalArea += area;
      });
      if (dHH % 1 !== 0 && dArea % 1 === 0) {
        const tmp = dArea;
        dArea = dHH;
        dHH = tmp;
      }
      if (isReported) reportedCount++;
      totalArea += dArea; totalHH += dHH;

      const rawTs = metaMatrix[rIdx][0];
      const rawName = metaMatrix[rIdx][1];
      const rawPhone = metaMatrix[rIdx][2];
      const rawChannel = metaMatrix[rIdx][3];

      const submittedAt = rawTs ? rawTs.toString().trim() : '';
      const reporterName = rawName ? rawName.toString().trim() : '';
      const reporterPhone = rawPhone ? rawPhone.toString().trim() : '';
      const channel = rawChannel ? rawChannel.toString().trim() : '';

      districts.push({
        name: d.name,
        reported: isReported,
        totalArea: dArea,
        totalHH: dHH,
        crops: cropValues,
        submittedAt: submittedAt,
        reporterName: reporterName,
        reporterPhone: reporterPhone,
        channel: channel,
        note: channel
      });
    });
  }
  const groupTotals = {};
  CROPS.forEach((c, idx) => {
    if (!groupTotals[c.group]) groupTotals[c.group] = { area: 0, hh: 0 };
    groupTotals[c.group].area += cropTotals[idx].totalArea;
    groupTotals[c.group].hh += cropTotals[idx].totalHH;
  });
  const activeCropsCount = cropTotals.filter(c => c.totalArea > 0 || c.totalHH > 0).length;
  return { districts, cropTotals, groupTotals, totalArea, totalHH, reportedDistricts: reportedCount, activeCropsCount };
}

function getCurrentMonthSheetName() {
  const now = new Date();
  return `${THAI_MONTHS[now.getMonth()]} ${now.getFullYear() + 543}`;
}
function getNextMonthSheetName() {
  const now = new Date();
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  return `${THAI_MONTHS[nextMonth.getMonth()]} ${nextMonth.getFullYear() + 543}`;
}
function isMonthlySheetName_(name) {
  const parts = (name || '').trim().split(/\s+/);
  return parts.length === 2 && THAI_MONTHS.includes(parts[0]) && /^\d{4}$/.test(parts[1]);
}
function getAvailableMonths(customSpreadsheetId) {
  const ss = getSpreadsheet_(customSpreadsheetId);
  if (!ss) return [];
  const months = ss.getSheets()
    .map(s => s.getName().trim()).filter(isMonthlySheetName_);
  return months.sort((a, b) => {
    const [mA, yA] = a.split(/\s+/), [mB, yB] = b.split(/\s+/);
    return Number(yA) !== Number(yB) ? Number(yB) - Number(yA) : THAI_MONTHS.indexOf(mB) - THAI_MONTHS.indexOf(mA);
  });
}
function parseNum_(val) {
  if (val === '' || val === null || val === undefined) return 0;
  const num = Number(val.toString().replace(/,/g, '').trim());
  return isNaN(num) ? 0 : num;
}
function extractValueFromResponses(responses, cropKeyword, unitKeyword) {
  for (let key in responses) {
    if (key.indexOf(cropKeyword) !== -1 && key.indexOf(unitKeyword) !== -1) return parseNum_(responses[key][0]);
  }
  return 0;
}
function extractTextFromResponses_(responses, keywords, excludeKeywords) {
  if (!responses || !Array.isArray(keywords)) return '';
  const excludes = Array.isArray(excludeKeywords) ? excludeKeywords : [];
  for (let key in responses) {
    const keyLower = key.toLowerCase();
    const isExcluded = excludes.some(ex => keyLower.indexOf(ex.toLowerCase()) !== -1);
    if (isExcluded) continue;
    const isMatched = keywords.some(kw => keyLower.indexOf(kw.toLowerCase()) !== -1);
    if (isMatched) {
      const rawVal = Array.isArray(responses[key]) ? responses[key][0] : responses[key];
      const cleaned = (rawVal === null || rawVal === undefined) ? '' : rawVal.toString().trim().replace(/\s+/g, ' ');
      if (cleaned) return cleaned;
    }
  }
  return '';
}
function formatThaiPhone_(raw) {
  if (raw === null || raw === undefined) return '';
  const text = raw.toString().trim();
  if (!text || text === '-') return '';
  const digits = text.replace(/\D/g, '');
  if (digits.length === 10 && digits.charAt(0) === '0') {
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
  }
  if (digits.length === 9 && digits.charAt(0) === '0') {
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6, 9)}`;
  }
  return text;
}
function formatThaiDateTime_(dateObj) {
  const d = dateObj || new Date();
  const day = Utilities.formatDate(d, 'Asia/Bangkok', 'd');
  const mm = Utilities.formatDate(d, 'Asia/Bangkok', 'M');
  const thaiMonths = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  const monthStr = thaiMonths[Number(mm) - 1];
  const hhmm = Utilities.formatDate(d, 'Asia/Bangkok', 'HH:mm');
  const yyyy = Number(Utilities.formatDate(d, 'Asia/Bangkok', 'yyyy')) + 543;
  return `${day} ${monthStr} ${yyyy} เวลา ${hhmm} น.`;
}
function getFormPublishedUrl(customSpreadsheetId) {
  try {
    const form = getForm_(customSpreadsheetId);
    if (form) return form.getPublishedUrl();
    if (CONFIG.DEFAULT_FORM_URL) return CONFIG.DEFAULT_FORM_URL;
    const formId = CONFIG.FORM_ID || extractFormIdFromUrl_(CONFIG.DEFAULT_FORM_URL);
    return formId ? `https://docs.google.com/forms/d/${formId}/viewform` : '';
  } catch (e) {
    if (CONFIG.DEFAULT_FORM_URL) return CONFIG.DEFAULT_FORM_URL;
    const formId = CONFIG.FORM_ID || extractFormIdFromUrl_(CONFIG.DEFAULT_FORM_URL);
    return formId ? `https://docs.google.com/forms/d/${formId}/viewform` : '';
  }
}
function clearMonthCache_(monthName, customSpreadsheetId) {
  try {
    const cache = CacheService.getScriptCache();
    const prefix = (customSpreadsheetId || 'def');
    const months = getAvailableMonths(customSpreadsheetId);
    cache.remove('dash_v6_' + prefix + '_' + monthName);
    cache.remove('dash_v5_' + prefix + '_' + monthName);
    months.forEach(m => {
      cache.remove('dash_v6_' + prefix + '_' + m);
      cache.remove('dash_v5_' + prefix + '_' + m);
      cache.remove('dash_v4_' + prefix + '_' + m);
      cache.remove('dash_v2_' + prefix + '_' + m);
    });
  } catch (e) {}
}
function logEvent_(level, source, message) {
  try {
    const ss = getSpreadsheet_();
    if (!ss) return;
    let logSheet = ss.getSheetByName('Log');
    if (!logSheet) {
      logSheet = ss.insertSheet('Log');
      logSheet.appendRow(['วัน-เวลา', 'ระดับ', 'ฟังก์ชัน', 'รายละเอียด']);
      logSheet.hideSheet();
    }
    logSheet.appendRow([formatThaiDateTime_(new Date()), level, source, message]);
  } catch (e) {}
}