// SỔ CHI TIÊU v3.0 - ĐA VÍ, KẾ HOẠCH ƯU TIÊN, CHO BẠN MƯỢN & ĐỒNG BỘ GOOGLE DRIVE

const STORAGE_KEY = "SO_CHI_TIEU_MULTI_WALLET_V2";
const THEME_KEY = "SO_CHI_TIEU_THEME";
const PRESET_KEY = "SO_CHI_TIEU_PRESET";
const HIDE_BAL_KEY = "SO_CHI_TIEU_HIDE_BAL";
const DRIVE_SYNC_KEY = "SO_CHI_TIEU_DRIVE_SYNC";
const APP_VERSION = "3.1.0";
const VERSION_CHECK_URL = "https://ltai6961-cloud.github.io/so-chi-tieu/version.json";
const SKIP_VERSION_KEY = "SO_CHI_TIEU_SKIP_VER";
const AUTO_SYNC_INTERVAL_MS = 48 * 60 * 60 * 1000; // 2 ngày
const CAT_LEND = "Cho mượn";
const CAT_REPAY_FRIEND = "Bạn trả nợ";
const CAT_BORROW_NEW = "Vay mượn";
const IDB_NAME = "SoChiTieuNativeDB";
const IDB_STORE = "app_state";

let hideBalance = localStorage.getItem(HIDE_BAL_KEY) === "1";

function maskOrFormat(amount, prefix = "") {
  if (hideBalance) return "*** *** ₫";
  return prefix + formatCurrency(amount);
}

function getTodayStr(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

const SVG_ICONS = {
  cash: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/></svg>`,
  bank: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11M8 14v3M12 14v3M16 14v3"/></svg>`,
  phone: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/></svg>`,
  card: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>`,
  wallet: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5"/><path d="M17 13h.01"/></svg>`,
  coin: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v10M9.5 9.5a2.5 2.5 0 0 1 5 0c0 1.5-5 1.5-5 3a2.5 2.5 0 0 0 5 0"/></svg>`,
  bill: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M8 8h8M8 12h8M8 16h4"/></svg>`,
  user: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>`,
  alert: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"/><path d="M12 9v4M12 17h.01"/></svg>`,
  target: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>`,
  plane: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>`,
  printer: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>`,
  laptop: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/></svg>`,
  gift: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 4.8 0 0 1 12 8a4.8 4.8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/></svg>`,
  tool: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
  transfer: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>`,
  eye: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`,
  eyeOff: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c6.5 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3.5 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/></svg>`
};

function renderIconHtml(iconVal, extraClass = "") {
  if (iconVal && String(iconVal).startsWith("svg:")) {
    const key = String(iconVal).slice(4);
    const svg = SVG_ICONS[key] || SVG_ICONS.wallet;
    return `<span class="svg-icon-wrap ${extraClass}">${svg}</span>`;
  }
  return `<span>${escapeHtml(iconVal || "💵")}</span>`;
}

function hydrateSvgPickers() {
  document.querySelectorAll('.icon-opt[data-icon^="svg:"]').forEach(btn => {
    const key = btn.dataset.icon.slice(4);
    btn.innerHTML = SVG_ICONS[key] || SVG_ICONS.wallet;
  });
}

const DEFAULT_DATA = {
  wallets: [
    { id: "w_cash", name: "Tiền mặt", icon: "svg:cash", color: "#10b981", initialBalance: 500000 },
    { id: "w_momo", name: "MoMo", icon: "svg:phone", color: "#ec4899", initialBalance: 300000 },
    { id: "w_vcb", name: "Vietcombank", icon: "svg:bank", color: "#3b82f6", initialBalance: 2200000 },
    { id: "w_mb", name: "MB Bank", icon: "svg:card", color: "#8b5cf6", initialBalance: 800000 }
  ],
  debts: [
    { id: "d_momo", name: "Ví Trả Sau MoMo", amount: 1500000, originalAmount: 2000000, note: "Hạn ngày 10 hàng tháng", icon: "svg:phone" },
    { id: "d_anh", name: "Nợ Anh", amount: 1000000, originalAmount: 1000000, note: "Mượn tiền sửa xe", icon: "svg:user" }
  ],
  receivables: [],
  goals: [
    { id: "g_travel", name: "Du lịch cuối kỳ", targetAmount: 1000000, currentAmount: 250000, savedFromWallets: 250000, icon: "svg:plane", color: "#3b82f6", deadline: "", note: "Mỗi tuần để dành 100k" },
    { id: "g_printer", name: "Mua máy in", targetAmount: 3000000, currentAmount: 500000, savedFromWallets: 500000, icon: "svg:printer", color: "#8b5cf6", deadline: "", note: "Phục vụ học tập & đồ án" }
  ],
  priorityOrder: ["debt:d_momo", "debt:d_anh", "goal:g_travel", "goal:g_printer"],
  monthlyBudget: 3000000,
  lastWalletId: "w_cash",
  categories: {
    EXPENSE: [
      { name: "Ăn uống", icon: "🍜" },
      { name: "Phòng trọ & Điện nước", icon: "🏠" },
      { name: "Xăng & Xe", icon: "⛽" },
      { name: "5G & Internet", icon: "📱" },
      { name: "Hẹn hò", icon: "💞" },
      { name: "Mua sắm", icon: "🛒" },
      { name: "Cho mượn", icon: "🤝" },
      { name: "Chi phí khác", icon: "📦" }
    ],
    INCOME: [
      { name: "Lương / Làm thêm", icon: "💼" },
      { name: "Gia đình chu cấp", icon: "🏠" },
      { name: "Thưởng / Dự án", icon: "🎁" },
      { name: "Bạn trả nợ", icon: "🤝" },
      { name: "Vay mượn", icon: "💸" },
      { name: "Thu nhập khác", icon: "💵" }
    ]
  },
  transactions: [
    {
      id: "tx_init_1",
      type: "INCOME",
      amount: 500000,
      walletId: "w_vcb",
      category: "Lương / Làm thêm",
      categoryIcon: "💼",
      date: getTodayStr(0),
      note: "Tiền làm thêm tuần này",
      createdAt: Date.now() - 3600000
    },
    {
      id: "tx_init_2",
      type: "EXPENSE",
      amount: 45000,
      walletId: "w_cash",
      category: "Ăn uống",
      categoryIcon: "🍜",
      date: getTodayStr(0),
      note: "Cơm trưa căn tin",
      createdAt: Date.now() - 1800000
    }
  ]
};

let state = {
  wallets: [],
  debts: [],
  receivables: [],
  goals: [],
  priorityOrder: [],
  monthlyBudget: 0,
  lastWalletId: "w_cash",
  categories: {},
  transactions: [],
  currentTab: "tab-dashboard",
  previousTab: "tab-dashboard",
  planFilter: "ALL",
  catSettingsType: "EXPENSE",
  reportDate: new Date(),
  quarterYear: new Date().getFullYear()
};

// ==========================================
// INDEXEDDB & STORAGE HELPERS
// ==========================================
function openAppIDB() {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) return reject(new Error("No IndexedDB"));
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = e => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = e => resolve(e.target.result);
    req.onerror = e => reject(e.target.error);
  });
}

async function saveToIDB(dataObj) {
  try {
    const db = await openAppIDB();
    const tx = db.transaction(IDB_STORE, "readwrite");
    tx.objectStore(IDB_STORE).put(dataObj, STORAGE_KEY);
  } catch (err) {
    console.warn("IndexedDB backup skipped:", err);
  }
}

async function loadFromIDB() {
  try {
    const db = await openAppIDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, "readonly");
      const req = tx.objectStore(IDB_STORE).get(STORAGE_KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    return null;
  }
}

async function clearIDB() {
  try {
    const db = await openAppIDB();
    const tx = db.transaction(IDB_STORE, "readwrite");
    tx.objectStore(IDB_STORE).delete(STORAGE_KEY);
  } catch (err) {
    console.warn("IndexedDB clear skipped:", err);
  }
}

if (navigator.storage && navigator.storage.persist) {
  navigator.storage.persist().catch(() => {});
}

function cloneDefault(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function normalizeState(parsed) {
  state.wallets = Array.isArray(parsed.wallets) && parsed.wallets.length > 0
    ? parsed.wallets
    : cloneDefault(DEFAULT_DATA.wallets);

  state.debts = Array.isArray(parsed.debts)
    ? parsed.debts.map(d => {
        const amt = Math.max(0, Number(d.amount || 0));
        const orig = Math.max(amt, Number(d.originalAmount || amt));
        return { ...d, amount: amt, originalAmount: orig };
      })
    : cloneDefault(DEFAULT_DATA.debts);

  state.goals = Array.isArray(parsed.goals)
    ? parsed.goals.map(g => ({
        ...g,
        targetAmount: Math.max(0, Number(g.targetAmount || 0)),
        currentAmount: Math.max(0, Number(g.currentAmount || 0)),
        savedFromWallets: Math.max(0, Number(g.savedFromWallets || 0)),
        includeInNetWorth: Boolean(g.includeInNetWorth)
      }))
    : [];

  state.receivables = Array.isArray(parsed.receivables)
    ? parsed.receivables.map(r => {
        const amt = Math.max(0, Number(r.amount || 0));
        const orig = Math.max(amt, Number(r.originalAmount || amt));
        return { ...r, icon: r.icon || "svg:user", amount: amt, originalAmount: orig };
      })
    : [];

  state.monthlyBudget = Math.max(0, Number(parsed.monthlyBudget || 0));
  state.lastWalletId = parsed.lastWalletId || state.wallets[0].id;

  const defCats = cloneDefault(DEFAULT_DATA.categories);
  state.categories = {
    EXPENSE: (parsed.categories && Array.isArray(parsed.categories.EXPENSE) && parsed.categories.EXPENSE.length > 0)
      ? [...parsed.categories.EXPENSE]
      : defCats.EXPENSE,
    INCOME: (parsed.categories && Array.isArray(parsed.categories.INCOME) && parsed.categories.INCOME.length > 0)
      ? [...parsed.categories.INCOME]
      : defCats.INCOME
  };

  // Đảm bảo luôn có danh mục Cho mượn & Bạn trả nợ cho người dùng cũ
  if (!state.categories.EXPENSE.some(c => c.name === CAT_LEND)) {
    state.categories.EXPENSE.push({ name: CAT_LEND, icon: "🤝" });
  }
  if (!state.categories.INCOME.some(c => c.name === CAT_REPAY_FRIEND)) {
    state.categories.INCOME.push({ name: CAT_REPAY_FRIEND, icon: "🤝" });
  }
  if (!state.categories.INCOME.some(c => c.name === CAT_BORROW_NEW)) {
    state.categories.INCOME.push({ name: CAT_BORROW_NEW, icon: "💸" });
  }

  state.transactions = Array.isArray(parsed.transactions) ? parsed.transactions : [];
  state.priorityOrder = Array.isArray(parsed.priorityOrder) ? parsed.priorityOrder : [];
  syncPriorityOrder();
}

function syncPriorityOrder() {
  const validKeys = new Set([
    ...state.debts.map(d => `debt:${d.id}`),
    ...state.receivables.map(r => `rec:${r.id}`),
    ...state.goals.map(g => `goal:${g.id}`)
  ]);
  const nextOrder = state.priorityOrder.filter(k => validKeys.has(k));
  const existing = new Set(nextOrder);

  // New debts default ahead of goals
  state.debts.forEach(d => {
    const key = `debt:${d.id}`;
    if (!existing.has(key)) {
      const firstGoalIdx = nextOrder.findIndex(k => k.startsWith("goal:"));
      if (firstGoalIdx >= 0) nextOrder.splice(firstGoalIdx, 0, key);
      else nextOrder.push(key);
      existing.add(key);
    }
  });

  state.receivables.forEach(r => {
    const key = `rec:${r.id}`;
    if (!existing.has(key)) {
      const firstGoalIdx = nextOrder.findIndex(k => k.startsWith("goal:"));
      if (firstGoalIdx >= 0) nextOrder.splice(firstGoalIdx, 0, key);
      else nextOrder.push(key);
      existing.add(key);
    }
  });

  state.goals.forEach(g => {
    const key = `goal:${g.id}`;
    if (!existing.has(key)) {
      nextOrder.push(key);
      existing.add(key);
    }
  });

  state.priorityOrder = nextOrder;
}

function loadState() {
  try {
    let raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem("SO_CHI_TIEU_MULTI_WALLET_V1");
    if (raw) {
      normalizeState(JSON.parse(raw));
      saveState();
    } else {
      normalizeState(cloneDefault(DEFAULT_DATA));
      loadFromIDB().then(idbData => {
        if (idbData && idbData.wallets && idbData.transactions) {
          normalizeState(idbData);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(getPersistPayload()));
          renderAll();
        } else {
          saveState();
        }
      });
    }
  } catch (err) {
    console.error("Lỗi đọc dữ liệu:", err);
    normalizeState(cloneDefault(DEFAULT_DATA));
  }
}

function getPersistPayload() {
  return {
    wallets: state.wallets,
    debts: state.debts,
    receivables: state.receivables,
    goals: state.goals,
    priorityOrder: state.priorityOrder,
    monthlyBudget: state.monthlyBudget,
    lastWalletId: state.lastWalletId,
    categories: state.categories,
    transactions: state.transactions
  };
}

let toastTimer = null;
function showToast(message, type = "info") {
  const el = document.getElementById("iosToast");
  if (!el) return;
  el.textContent = message;
  el.className = `ios-toast ${type}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add("hidden"), 2300);
}

function showConfirm(title, message, okText = "Xác nhận", isDanger = true) {
  return new Promise(resolve => {
    const overlay = document.getElementById("iosConfirmOverlay");
    const titleEl = document.getElementById("iosConfirmTitle");
    const msgEl = document.getElementById("iosConfirmMsg");
    const cancelBtn = document.getElementById("iosConfirmCancelBtn");
    const okBtn = document.getElementById("iosConfirmOkBtn");
    if (!overlay) return resolve(false);

    titleEl.textContent = title || "Xác nhận";
    msgEl.textContent = message || "";
    okBtn.textContent = okText;
    okBtn.className = `ios-dialog-btn ${isDanger ? "danger" : ""}`;
    overlay.classList.remove("hidden");

    const cleanup = (result) => {
      overlay.classList.add("hidden");
      cancelBtn.removeEventListener("click", onCancel);
      okBtn.removeEventListener("click", onOk);
      overlay.removeEventListener("click", onBackdrop);
      resolve(result);
    };
    const onCancel = () => cleanup(false);
    const onOk = () => cleanup(true);
    const onBackdrop = (e) => { if (e.target === overlay) cleanup(false); };

    cancelBtn.addEventListener("click", onCancel);
    okBtn.addEventListener("click", onOk);
    overlay.addEventListener("click", onBackdrop);
  });
}

function saveState() {
  try {
    const data = getPersistPayload();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    saveToIDB(data);
  } catch (err) {
    console.error("Lỗi khi lưu dữ liệu:", err);
    showToast("Bộ nhớ đầy hoặc không thể lưu dữ liệu!", "error");
  }
}

// ==========================================
// SMART AMOUNT & FORMATTING
// ==========================================
let currentUnitMode = "k";

function parseSmartAmount(input, unitMode = currentUnitMode) {
  if (!input) return 0;
  const raw = String(input).trim().toLowerCase();

  if (raw.endsWith("k")) {
    const val = parseFloat(raw.replace(/k/g, "").replace(/,/g, "."));
    return isNaN(val) ? 0 : Math.round(val * 1000);
  }
  if (raw.endsWith("tr") || raw.endsWith("m")) {
    const val = parseFloat(raw.replace(/tr|m/g, "").replace(/,/g, "."));
    return isNaN(val) ? 0 : Math.round(val * 1000000);
  }

  const cleanStr = raw.replace(/[,\.]/g, "");
  const num = parseInt(cleanStr, 10);
  if (isNaN(num) || num <= 0) return 0;

  if (unitMode === "vnd") return num;
  if (cleanStr.length >= 5 && cleanStr.endsWith("000")) return num;
  return num * 1000;
}

function setUnitMode(mode) {
  currentUnitMode = mode;
  document.querySelectorAll("#txUnitToggle .unit-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.unit === mode);
  });
  const tag = document.getElementById("txCurrencyTag");
  if (tag) tag.textContent = mode === "k" ? "k" : "₫";

  const txAmountInput = document.getElementById("txAmount");
  if (txAmountInput) {
    const parsed = parseSmartAmount(txAmountInput.value, currentUnitMode);
    document.getElementById("previewAmountText").textContent = `${formatCurrency(parsed)} ${readMoneyVietnamese(parsed)}`.trim();
  }
}

function readMoneyVietnamese(n) {
  if (!n || n <= 0) return "";
  if (n >= 1000000000) {
    const ty = (n / 1000000000).toFixed(n % 1000000000 === 0 ? 0 : 2);
    return `(${ty} tỷ)`;
  }
  if (n >= 1000000) {
    const tr = (n / 1000000).toFixed(n % 1000000 === 0 ? 0 : 2);
    return `(${tr} triệu)`;
  }
  if (n >= 1000) {
    return `(${Math.round(n / 1000)}k)`;
  }
  return `(${n} đồng)`;
}

function formatCurrency(amount) {
  if (isNaN(amount)) return "0 ₫";
  const isNeg = amount < 0;
  const absFormatted = new Intl.NumberFormat("vi-VN").format(Math.abs(Math.round(amount))) + " ₫";
  return isNeg ? "-" + absFormatted : absFormatted;
}

function formatDateDisplay(dateStr) {
  if (!dateStr) return "";
  const parts = dateStr.split("-");
  if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
  return dateStr;
}

function formatDateGroupHeader(dateStr) {
  const today = getTodayStr(0);
  const yesterday = getTodayStr(-1);
  const parts = (dateStr || "").split("-");
  const shortDate = parts.length === 3 ? `${parts[2]}/${parts[1]}` : dateStr;
  if (dateStr === today) return `Hôm nay • ${shortDate}`;
  if (dateStr === yesterday) return `Hôm qua • ${shortDate}`;
  return formatDateDisplay(dateStr);
}

function escapeHtml(str) {
  if (!str) return "";
  return String(str).replace(/[&<>'"]/g, tag => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "'": "&#39;",
    '"': "&quot;"
  }[tag] || tag));
}

// ==========================================
// FINANCIAL CALCULATIONS
// ==========================================
function getWalletBalance(walletId) {
  const wallet = state.wallets.find(w => w.id === walletId);
  if (!wallet) return 0;
  let bal = Number(wallet.initialBalance || 0);

  state.transactions.forEach(tx => {
    const amt = Number(tx.amount || 0);
    if (tx.type === "INCOME" && tx.walletId === walletId) {
      bal += amt;
    } else if (tx.type === "EXPENSE" && tx.walletId === walletId) {
      bal -= amt;
    } else if (tx.type === "TRANSFER") {
      if (tx.fromWalletId === walletId) bal -= amt;
      if (tx.toWalletId === walletId) bal += amt;
    } else if (tx.type === "PAY_DEBT" && tx.walletId === walletId) {
      bal -= amt;
    } else if (tx.type === "BORROW" && tx.walletId === walletId) {
      bal += amt;
    } else if (tx.type === "GOAL_CONTRIBUTE" && tx.deductWallet !== false && tx.walletId === walletId) {
      bal -= amt;
    } else if (tx.type === "GOAL_WITHDRAW" && tx.returnToWallet !== false && tx.walletId === walletId) {
      bal += amt;
    }
  });

  return bal;
}

function getTotalWalletAssets() {
  return state.wallets.reduce((sum, w) => sum + getWalletBalance(w.id), 0);
}

function getTotalGoalSavedFromWallets() {
  return state.goals.reduce((sum, g) => sum + Number(g.currentAmount || 0), 0);
}

function getTotalGoalsIncludedInNetWorth() {
  return state.goals.reduce((sum, g) => sum + (g.includeInNetWorth ? Number(g.currentAmount || 0) : 0), 0);
}

function getTotalDebts() {
  return state.debts.reduce((sum, d) => sum + Number(d.amount || 0), 0);
}

function getTotalReceivables() {
  return state.receivables.reduce((sum, r) => sum + Number(r.amount || 0), 0);
}

function getTotalNetWorth() {
  return getTotalWalletAssets() + getTotalGoalsIncludedInNetWorth() - getTotalDebts();
}

function getMonthlyTotals(year, month) {
  let income = 0;
  let expense = 0;
  state.transactions.forEach(tx => {
    if (!tx.date) return;
    const [y, m] = tx.date.split("-").map(Number);
    if (y === year && m === month) {
      const amt = Number(tx.amount || 0);
      if (tx.type === "INCOME" && !tx.isLoanRepay && tx.category !== CAT_REPAY_FRIEND && !tx.isBorrowIncome && tx.category !== CAT_BORROW_NEW) income += amt;
      if (tx.type === "EXPENSE" && !tx.isLoanOut && tx.category !== CAT_LEND) expense += amt;
    }
  });
  return { income, expense };
}

function getDebtProgress(debt) {
  const orig = Math.max(Number(debt.originalAmount || debt.amount || 0), Number(debt.amount || 0));
  if (orig <= 0) return { paid: 0, orig: 0, pct: 100 };
  const paid = Math.max(0, orig - Number(debt.amount || 0));
  const pct = Math.min(100, Math.round((paid / orig) * 100));
  return { paid, orig, pct };
}

function getReceivableProgress(rec) {
  const orig = Math.max(Number(rec.originalAmount || rec.amount || 0), Number(rec.amount || 0));
  if (orig <= 0) return { collected: 0, orig: 0, pct: 100 };
  const collected = Math.max(0, orig - Number(rec.amount || 0));
  const pct = Math.min(100, Math.round((collected / orig) * 100));
  return { collected, orig, pct };
}

function getGoalProgress(goal) {
  const target = Math.max(0, Number(goal.targetAmount || 0));
  const current = Math.max(0, Number(goal.currentAmount || 0));
  if (target <= 0) return { current, target, pct: 0 };
  const pct = Math.min(100, Math.round((current / target) * 100));
  return { current, target, pct };
}

function getOrderedPlanItems() {
  syncPriorityOrder();
  const active = [];
  const completed = [];

  state.priorityOrder.forEach(key => {
    if (key.startsWith("debt:")) {
      const id = key.slice(5);
      const debt = state.debts.find(d => d.id === id);
      if (!debt) return;
      const item = { kind: "DEBT", key, id: debt.id, data: debt };
      if (debt.amount <= 0) completed.push(item);
      else active.push(item);
    } else if (key.startsWith("rec:")) {
      const id = key.slice(4);
      const rec = state.receivables.find(r => r.id === id);
      if (!rec) return;
      const item = { kind: "RECEIVABLE", key, id: rec.id, data: rec };
      if (rec.amount <= 0) completed.push(item);
      else active.push(item);
    } else if (key.startsWith("goal:")) {
      const id = key.slice(5);
      const goal = state.goals.find(g => g.id === id);
      if (!goal) return;
      const item = { kind: "GOAL", key, id: goal.id, data: goal };
      if (goal.targetAmount > 0 && goal.currentAmount >= goal.targetAmount) completed.push(item);
      else active.push(item);
    }
  });

  return { active, completed };
}

function movePriorityItem(key, direction, filter = "ALL") {
  const { active } = getOrderedPlanItems();
  const visible = active.filter(item => filter === "ALL" || item.kind === filter);
  const idx = visible.findIndex(item => item.key === key);
  if (idx < 0) return;

  const targetIdx = direction === "up" ? idx - 1 : idx + 1;
  if (targetIdx < 0 || targetIdx >= visible.length) return;

  const otherKey = visible[targetIdx].key;
  const orderIdxA = state.priorityOrder.indexOf(key);
  const orderIdxB = state.priorityOrder.indexOf(otherKey);
  if (orderIdxA < 0 || orderIdxB < 0) return;

  [state.priorityOrder[orderIdxA], state.priorityOrder[orderIdxB]] = [
    state.priorityOrder[orderIdxB],
    state.priorityOrder[orderIdxA]
  ];
  saveState();
  renderAll();
}

// ==========================================
// RENDERING
// ==========================================
function renderAll() {
  updateHeaderMonth();
  renderDashboard();
  renderWalletsGrid();
  renderDashboardPriority();
  renderRecentTransactions();
  renderAllTransactions();
  renderPlanTab();
  renderReports();
  renderSettingsBudget();
  renderSettingsCategories();
  renderSettingsWallets();
  renderSettingsDebts();
  renderSettingsReceivables();
  populateDropdowns();
  updateDriveSyncUI();
}

function updateHeaderMonth() {
  const now = new Date();
  const el = document.getElementById("currentMonthLabel");
  if (el) el.textContent = `T${now.getMonth() + 1}/${now.getFullYear()}`;
}

function renderDashboard() {
  const netWorth = getTotalNetWorth();
  const totalAssets = getTotalWalletAssets();
  const totalGoalSaved = getTotalGoalSavedFromWallets();
  const totalDebts = getTotalDebts();

  const netWorthEl = document.getElementById("totalNetWorth");
  const cardContainer = document.getElementById("balanceCardContainer");
  const warningBanner = document.getElementById("negativeWarningBanner");

  if (netWorthEl) {
    netWorthEl.textContent = maskOrFormat(netWorth);
    if (netWorth < 0 && !hideBalance) {
      netWorthEl.className = "balance-amount negative";
      cardContainer.classList.add("negative-net-worth");
      warningBanner.classList.remove("hidden");
    } else {
      netWorthEl.className = "balance-amount";
      cardContainer.classList.remove("negative-net-worth");
      warningBanner.classList.add("hidden");
    }
  }

  document.getElementById("totalWalletAssets").textContent = maskOrFormat(totalAssets);
  document.getElementById("totalGoalSaved").textContent = maskOrFormat(totalGoalSaved);
  const recEl = document.getElementById("totalReceivables");
  if (recEl) recEl.textContent = maskOrFormat(getTotalReceivables());
  document.getElementById("totalDebts").textContent = maskOrFormat(totalDebts);

  const now = new Date();
  const { income, expense } = getMonthlyTotals(now.getFullYear(), now.getMonth() + 1);
  document.getElementById("monthIncome").textContent = maskOrFormat(income, "+");
  document.getElementById("monthExpense").textContent = maskOrFormat(expense, "-");

  const eyeBtn = document.getElementById("toggleBalanceVisBtn");
  if (eyeBtn) eyeBtn.innerHTML = hideBalance ? SVG_ICONS.eyeOff : SVG_ICONS.eye;

  // Budget strip
  const budgetText = document.getElementById("budgetRatioText");
  const budgetBar = document.getElementById("dashboardBudgetBar");
  if (state.monthlyBudget > 0) {
    const pct = Math.round((expense / state.monthlyBudget) * 100);
    const barWidth = Math.min(100, pct);
    budgetText.textContent = `${formatCurrency(expense)} / ${formatCurrency(state.monthlyBudget)} (${pct}%)`;
    budgetBar.style.width = `${barWidth}%`;
    budgetBar.className = "progress-fill " + (pct >= 100 ? "danger" : pct >= 75 ? "warn" : "safe");
  } else {
    budgetText.textContent = "Chưa đặt • Bấm để cài";
    budgetBar.style.width = "0%";
    budgetBar.className = "progress-fill safe";
  }
}

function renderWalletsGrid() {
  const container = document.getElementById("walletsContainer");
  if (!container) return;
  container.innerHTML = "";

  state.wallets.forEach(w => {
    const bal = getWalletBalance(w.id);
    const row = document.createElement("div");
    row.className = "grouped-row";
    row.innerHTML = `
      <div class="grouped-row-left">
        ${renderIconHtml(w.icon || "svg:cash")}
        <span class="grouped-row-title" title="${escapeHtml(w.name)}">${escapeHtml(w.name)}</span>
      </div>
      <div class="grouped-row-right">
        <span class="grouped-row-val ${bal < 0 && !hideBalance ? "text-danger" : ""}">${maskOrFormat(bal)}</span>
        <span class="row-chevron">›</span>
      </div>
    `;
    row.addEventListener("click", () => {
      document.getElementById("filterWallet").value = w.id;
      switchTab("tab-transactions");
      renderAllTransactions();
    });
    container.appendChild(row);
  });
}

function createPriorityCardElement(item, rank, options = {}) {
  const { showReorder = false, isFirst = false, isLast = false } = options;
  const card = document.createElement("div");

  if (item.kind === "DEBT") {
    const d = item.data;
    const { paid, orig, pct } = getDebtProgress(d);
    card.className = "priority-card is-debt";
    card.innerHTML = `
      <div class="priority-card-top">
        <div class="priority-left">
          <span class="priority-rank">#${rank}</span>
          ${renderIconHtml(d.icon || "svg:bill", "is-debt")}
          <div class="priority-title-wrap">
            <div class="priority-name">${escapeHtml(d.name)}</div>
            <div class="priority-sub">
              <span class="type-badge debt">Trả nợ</span>
              <span>${d.note ? escapeHtml(d.note) : "Ưu tiên thanh toán"}</span>
            </div>
          </div>
        </div>
        <div class="priority-right">
          <span class="priority-pct debt">${pct}%</span>
        </div>
      </div>
      <div class="priority-progress-row">
        <div class="progress-track">
          <div class="progress-fill ${pct >= 100 ? "safe" : "danger"}" style="width: ${pct}%;"></div>
        </div>
        <div class="priority-amounts">
          <span>Đã trả: <strong>${formatCurrency(paid)}</strong></span>
          <span>Còn nợ: <strong class="text-danger">${formatCurrency(d.amount)}</strong> / ${formatCurrency(orig)}</span>
        </div>
      </div>
      <div class="priority-actions">
        <div class="priority-btn-group">
          <button type="button" class="btn-chip-action pay">Trả nợ</button>
          <button type="button" class="btn-chip-action borrow">+ Vay thêm</button>
          ${showReorder ? `<button type="button" class="btn-chip-action edit">Sửa</button>` : ""}
        </div>
        ${showReorder ? `
          <div class="reorder-group">
            <button type="button" class="btn-order btn-up" ${isFirst ? "disabled" : ""} title="Tăng ưu tiên">↑</button>
            <button type="button" class="btn-order btn-down" ${isLast ? "disabled" : ""} title="Giảm ưu tiên">↓</button>
          </div>
        ` : ""}
      </div>
    `;

    card.querySelector(".btn-chip-action.pay").addEventListener("click", () => openTxModal("PAY_DEBT", { debtId: d.id }));
    card.querySelector(".btn-chip-action.borrow").addEventListener("click", () => openBorrowModal(d.id));
    if (showReorder) {
      card.querySelector(".btn-chip-action.edit").addEventListener("click", () => openEditDebtModal(d.id));
      card.querySelector(".btn-up").addEventListener("click", () => movePriorityItem(item.key, "up", state.planFilter));
      card.querySelector(".btn-down").addEventListener("click", () => movePriorityItem(item.key, "down", state.planFilter));
    }
  } else if (item.kind === "RECEIVABLE") {
    const r = item.data;
    const { collected, orig, pct } = getReceivableProgress(r);
    card.className = "priority-card is-receivable";
    card.innerHTML = `
      <div class="priority-card-top">
        <div class="priority-left">
          <span class="priority-rank">#${rank}</span>
          ${renderIconHtml(r.icon || "svg:user")}
          <div class="priority-title-wrap">
            <div class="priority-name">${escapeHtml(r.name)}</div>
            <div class="priority-sub">
              <span class="type-badge receivable">Bạn thiếu</span>
              <span>${r.note ? escapeHtml(r.note) : "Đang cho mượn"}</span>
            </div>
          </div>
        </div>
        <div class="priority-right">
          <span class="priority-pct receivable">${pct}%</span>
        </div>
      </div>
      <div class="priority-progress-row">
        <div class="progress-track">
          <div class="progress-fill amber" style="width: ${pct}%;"></div>
        </div>
        <div class="priority-amounts">
          <span>Đã thu: <strong>${formatCurrency(collected)}</strong></span>
          <span>Còn thiếu: <strong class="text-amber">${formatCurrency(r.amount)}</strong> / ${formatCurrency(orig)}</span>
        </div>
      </div>
      <div class="priority-actions">
        <div class="priority-btn-group">
          <button type="button" class="btn-chip-action collect">Thu hồi</button>
          ${showReorder ? `<button type="button" class="btn-chip-action edit">Sửa</button>` : ""}
        </div>
        ${showReorder ? `
          <div class="reorder-group">
            <button type="button" class="btn-order btn-up" ${isFirst ? "disabled" : ""} title="Tăng ưu tiên">↑</button>
            <button type="button" class="btn-order btn-down" ${isLast ? "disabled" : ""} title="Giảm ưu tiên">↓</button>
          </div>
        ` : ""}
      </div>
    `;

    card.querySelector(".btn-chip-action.collect").addEventListener("click", () => {
      openTxModal("INCOME", { category: CAT_REPAY_FRIEND, receivableId: r.id });
    });
    if (showReorder) {
      card.querySelector(".btn-chip-action.edit").addEventListener("click", () => openEditReceivableModal(r.id));
      card.querySelector(".btn-up").addEventListener("click", () => movePriorityItem(item.key, "up", state.planFilter));
      card.querySelector(".btn-down").addEventListener("click", () => movePriorityItem(item.key, "down", state.planFilter));
    }
  } else {
    const g = item.data;
    const { current, target, pct } = getGoalProgress(g);
    card.className = "priority-card is-goal";
    card.innerHTML = `
      <div class="priority-card-top">
        <div class="priority-left">
          <span class="priority-rank">#${rank}</span>
          ${renderIconHtml(g.icon || "svg:target")}
          <div class="priority-title-wrap">
            <div class="priority-name">${escapeHtml(g.name)}</div>
            <div class="priority-sub">
              <span class="type-badge goal">${g.includeInNetWorth ? "Mục tiêu • Chung" : "Mục tiêu • Riêng"}</span>
              <span>${g.deadline ? `Hạn ${formatDateDisplay(g.deadline)}` : (g.note ? escapeHtml(g.note) : "Tích lũy")}</span>
            </div>
          </div>
        </div>
        <div class="priority-right">
          <span class="priority-pct goal">${pct}%</span>
        </div>
      </div>
      <div class="priority-progress-row">
        <div class="progress-track">
          <div class="progress-fill blue" style="width: ${pct}%;"></div>
        </div>
        <div class="priority-amounts">
          <span>Đã tích: <strong>${formatCurrency(current)}</strong></span>
          <span>Mục tiêu: <strong>${formatCurrency(target)}</strong></span>
        </div>
      </div>
      <div class="priority-actions">
        <div class="priority-btn-group">
          <button type="button" class="btn-chip-action deposit">+ Nạp / Rút</button>
          ${showReorder ? `<button type="button" class="btn-chip-action edit">Sửa</button>` : ""}
        </div>
        ${showReorder ? `
          <div class="reorder-group">
            <button type="button" class="btn-order btn-up" ${isFirst ? "disabled" : ""} title="Tăng ưu tiên">↑</button>
            <button type="button" class="btn-order btn-down" ${isLast ? "disabled" : ""} title="Giảm ưu tiên">↓</button>
          </div>
        ` : ""}
      </div>
    `;

    card.querySelector(".btn-chip-action.deposit").addEventListener("click", () => openGoalActionModal(g.id));
    if (showReorder) {
      card.querySelector(".btn-chip-action.edit").addEventListener("click", () => openEditGoalModal(g.id));
      card.querySelector(".btn-up").addEventListener("click", () => movePriorityItem(item.key, "up", state.planFilter));
      card.querySelector(".btn-down").addEventListener("click", () => movePriorityItem(item.key, "down", state.planFilter));
    }
  }

  return card;
}

function renderDashboardPriority() {
  const container = document.getElementById("dashboardPriorityList");
  const badge = document.getElementById("planActiveBadge");
  if (!container) return;
  container.innerHTML = "";

  const { active } = getOrderedPlanItems();
  if (badge) badge.textContent = active.length;

  if (active.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div>Không có khoản nợ hay mục tiêu đang chạy.</div>
      </div>
    `;
    return;
  }

  active.slice(0, 3).forEach((item, idx) => {
    const isDebt = item.kind === "DEBT";
    const isRec = item.kind === "RECEIVABLE";
    const pct = isDebt
      ? getDebtProgress(item.data).pct
      : isRec
        ? getReceivableProgress(item.data).pct
        : getGoalProgress(item.data).pct;
    const tagText = isDebt ? "Nợ" : isRec ? "Bạn thiếu" : "Mục tiêu";
    const pctClass = isDebt ? "text-danger" : isRec ? "text-amber" : "";
    const fillClass = isDebt ? "danger" : isRec ? "amber" : "";

    const row = document.createElement("div");
    row.className = "priority-mini-row";
    row.innerHTML = `
      <div class="priority-mini-top">
        <div class="priority-mini-left">
          <span class="priority-rank">#${idx + 1}</span>
          <span class="priority-mini-name">${escapeHtml(item.data.name)}</span>
          <span class="priority-mini-tag">• ${tagText}</span>
        </div>
        <span class="priority-mini-pct ${pctClass}">${pct}%</span>
      </div>
      <div class="progress-track micro">
        <div class="progress-fill ${fillClass}" style="width: ${pct}%;"></div>
      </div>
    `;
    row.addEventListener("click", () => switchTab("tab-plan"));
    container.appendChild(row);
  });
}

function renderPlanTab() {
  const listEl = document.getElementById("planPriorityList");
  const completedListEl = document.getElementById("completedPlanList");
  const completedCountEl = document.getElementById("completedCount");
  if (!listEl) return;

  listEl.innerHTML = "";
  completedListEl.innerHTML = "";

  const { active, completed } = getOrderedPlanItems();
  const filteredActive = active.filter(item => state.planFilter === "ALL" || item.kind === state.planFilter);

  if (filteredActive.length === 0) {
    listEl.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🎯</div>
        <div>Chưa có mục nào trong bộ lọc này. Hãy bấm <strong>+ Nợ</strong> hoặc <strong>+ Mục tiêu</strong> ở trên!</div>
      </div>
    `;
  } else {
    filteredActive.forEach((item, idx) => {
      listEl.appendChild(createPriorityCardElement(item, idx + 1, {
        showReorder: true,
        isFirst: idx === 0,
        isLast: idx === filteredActive.length - 1
      }));
    });
  }

  const filteredCompleted = completed.filter(item => state.planFilter === "ALL" || item.kind === state.planFilter);
  if (completedCountEl) completedCountEl.textContent = filteredCompleted.length;

  if (filteredCompleted.length === 0) {
    completedListEl.innerHTML = `<div style="font-size:12px; color:var(--text-secondary); padding:4px 0;">Chưa có khoản nào hoàn thành 100%.</div>`;
  } else {
    filteredCompleted.forEach(item => {
      const row = document.createElement("div");
      row.className = "completed-item";
      if (item.kind === "DEBT") {
        const d = item.data;
        row.innerHTML = `
          <div style="display:flex; align-items:center; gap:10px;">
            ${renderIconHtml(d.icon || "svg:bill", "is-debt")}
            <div>
              <strong>${escapeHtml(d.name)}</strong>
              <div style="font-size:11px; color:var(--accent-green);">Đã trả xong 100% (${formatCurrency(d.originalAmount)})</div>
            </div>
          </div>
          <button type="button" class="btn-icon-danger" title="Xóa khỏi lịch sử">🗑️</button>
        `;
        row.querySelector("button").addEventListener("click", () => deleteDebt(d.id));
      } else if (item.kind === "RECEIVABLE") {
        const r = item.data;
        row.innerHTML = `
          <div style="display:flex; align-items:center; gap:10px;">
            ${renderIconHtml(r.icon || "svg:user")}
            <div>
              <strong>${escapeHtml(r.name)}</strong>
              <div style="font-size:11px; color:var(--accent-green);">Đã thu đủ 100% (${formatCurrency(r.originalAmount)})</div>
            </div>
          </div>
          <button type="button" class="btn-icon-danger" title="Xóa khỏi lịch sử">🗑️</button>
        `;
        row.querySelector("button").addEventListener("click", () => deleteReceivable(r.id));
      } else {
        const g = item.data;
        row.innerHTML = `
          <div style="display:flex; align-items:center; gap:10px;">
            ${renderIconHtml(g.icon || "svg:target")}
            <div>
              <strong>${escapeHtml(g.name)}</strong>
              <div style="font-size:11px; color:var(--accent-green);">Đạt 100% (${formatCurrency(g.currentAmount)} / ${formatCurrency(g.targetAmount)})</div>
            </div>
          </div>
          <div style="display:flex; gap:6px;">
            <button type="button" class="btn-subtle btn-goal-act">Rút / Dùng</button>
            <button type="button" class="btn-icon-danger btn-goal-del" title="Xóa mục tiêu">🗑️</button>
          </div>
        `;
        row.querySelector(".btn-goal-act").addEventListener("click", () => openGoalActionModal(g.id, "WITHDRAW"));
        row.querySelector(".btn-goal-del").addEventListener("click", () => deleteGoal(g.id));
      }
      completedListEl.appendChild(row);
    });
  }
}

function renderRecentTransactions() {
  const container = document.getElementById("recentTransList");
  if (!container) return;
  container.innerHTML = "";

  const sorted = [...state.transactions].sort((a, b) => (b.date || "").localeCompare(a.date || "") || (b.createdAt || 0) - (a.createdAt || 0));
  const recent = sorted.slice(0, 6);

  if (recent.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📝</div>
        <div>Chưa có giao dịch nào. Bấm nút <strong>+</strong> bên dưới để ghi nhanh!</div>
      </div>
    `;
    return;
  }

  recent.forEach(tx => container.appendChild(createTxCardElement(tx)));
}

function renderAllTransactions() {
  const container = document.getElementById("allTransList");
  if (!container) return;
  container.innerHTML = "";

  const searchKeyword = (document.getElementById("searchInput").value || "").toLowerCase().trim();
  const filterWalletId = document.getElementById("filterWallet").value;
  const filterType = document.getElementById("filterType").value;

  const sorted = [...state.transactions].sort((a, b) => (b.date || "").localeCompare(a.date || "") || (b.createdAt || 0) - (a.createdAt || 0));

  const filtered = sorted.filter(tx => {
    if (searchKeyword) {
      const matchNote = (tx.note || "").toLowerCase().includes(searchKeyword);
      const matchCat = (tx.category || "").toLowerCase().includes(searchKeyword);
      const matchFriend = (tx.friendName || tx.borrowerName || "").toLowerCase().includes(searchKeyword);
      if (!matchNote && !matchCat && !matchFriend) return false;
    }
    if (filterType === "LOAN_OUT") {
      if (!tx.isLoanOut && tx.category !== CAT_LEND) return false;
    } else if (filterType === "LOAN_REPAY") {
      if (!tx.isLoanRepay && tx.category !== CAT_REPAY_FRIEND) return false;
    } else if (filterType === "BORROW") {
      if (tx.type !== "BORROW" && !tx.isBorrowIncome && tx.category !== CAT_BORROW_NEW) return false;
    } else if (filterType !== "ALL" && tx.type !== filterType) {
      return false;
    }
    if (filterWalletId !== "ALL") {
      if (tx.type === "TRANSFER") {
        if (tx.fromWalletId !== filterWalletId && tx.toWalletId !== filterWalletId) return false;
      } else {
        if (tx.walletId !== filterWalletId) return false;
      }
    }
    return true;
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🔍</div>
        <div>Không tìm thấy giao dịch nào phù hợp.</div>
      </div>
    `;
    return;
  }

  // Group by date
  const groups = new Map();
  filtered.forEach(tx => {
    const key = tx.date || "Không rõ ngày";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(tx);
  });

  groups.forEach((txs, dateKey) => {
    let dayInc = 0;
    let dayExp = 0;
    txs.forEach(tx => {
      if (tx.type === "INCOME") dayInc += Number(tx.amount || 0);
      if (tx.type === "EXPENSE") dayExp += Number(tx.amount || 0);
    });

    const header = document.createElement("div");
    header.className = "date-group-header";
    header.innerHTML = `
      <span>${formatDateGroupHeader(dateKey)}</span>
      <span class="date-group-totals">
        ${dayInc > 0 ? `<span class="text-success">+${formatCurrency(dayInc)}</span>` : ""}
        ${dayExp > 0 ? `<span class="text-danger">-${formatCurrency(dayExp)}</span>` : ""}
      </span>
    `;
    container.appendChild(header);
    txs.forEach(tx => container.appendChild(createTxCardElement(tx)));
  });
}

function createTxCardElement(tx) {
  const card = document.createElement("div");
  card.className = "tx-card";

  let icon = "📝";
  let title = tx.category || "Giao dịch";
  let metaWallet = "";
  let amtClass = "expense";
  let amtPrefix = "-";

  if (tx.type === "EXPENSE") {
    icon = tx.categoryIcon || "🔻";
    amtClass = "expense";
    amtPrefix = "-";
    const w = state.wallets.find(item => item.id === tx.walletId);
    metaWallet = w ? w.name : "Ví";
    if ((tx.isLoanOut || tx.category === CAT_LEND) && tx.friendName) {
      title = `Cho ${tx.friendName} mượn`;
    }
  } else if (tx.type === "INCOME") {
    icon = tx.categoryIcon || "🟢";
    amtClass = "income";
    amtPrefix = "+";
    const w = state.wallets.find(item => item.id === tx.walletId);
    metaWallet = w ? w.name : "Ví";
    if ((tx.isLoanRepay || tx.category === CAT_REPAY_FRIEND) && tx.friendName) {
      title = `${tx.friendName} trả nợ`;
    } else if ((tx.isBorrowIncome || tx.category === CAT_BORROW_NEW) && tx.borrowerName) {
      title = `Vay: ${tx.borrowerName}`;
    }
  } else if (tx.type === "TRANSFER") {
    icon = SVG_ICONS.transfer;
    amtClass = "transfer";
    amtPrefix = "";
    const wFrom = state.wallets.find(item => item.id === tx.fromWalletId);
    const wTo = state.wallets.find(item => item.id === tx.toWalletId);
    title = `Chuyển: ${wFrom ? wFrom.name : "Ví"} ➔ ${wTo ? wTo.name : "Ví"}`;
    metaWallet = "Chuyển ví";
  } else if (tx.type === "PAY_DEBT") {
    icon = SVG_ICONS.card;
    amtClass = "pay_debt";
    amtPrefix = "-";
    const d = state.debts.find(item => item.id === tx.debtId);
    const w = state.wallets.find(item => item.id === tx.walletId);
    title = `Trả nợ: ${d ? d.name : "Khoản nợ"}`;
    metaWallet = w ? w.name : "Đã trả";
  } else if (tx.type === "BORROW") {
    icon = SVG_ICONS.alert;
    amtClass = "borrow";
    amtPrefix = "+";
    const d = state.debts.find(item => item.id === tx.debtId);
    const w = state.wallets.find(item => item.id === tx.walletId);
    title = `Vay thêm: ${d ? d.name : "Khoản nợ"}`;
    metaWallet = w ? `Vào ${w.name}` : "Nợ tăng";
  } else if (tx.type === "GOAL_CONTRIBUTE") {
    icon = SVG_ICONS.target;
    amtClass = "goal_contribute";
    amtPrefix = tx.deductWallet !== false ? "-" : "+";
    const g = state.goals.find(item => item.id === tx.goalId);
    const w = state.wallets.find(item => item.id === tx.walletId);
    title = `Nạp mục tiêu: ${g ? g.name : "Mục tiêu"}`;
    metaWallet = tx.deductWallet !== false && w ? `Từ ${w.name}` : "Độc lập";
  } else if (tx.type === "GOAL_WITHDRAW") {
    icon = SVG_ICONS.cash;
    amtClass = "goal_withdraw";
    amtPrefix = "+";
    const g = state.goals.find(item => item.id === tx.goalId);
    const w = state.wallets.find(item => item.id === tx.walletId);
    title = `Rút mục tiêu: ${g ? g.name : "Mục tiêu"}`;
    metaWallet = tx.returnToWallet !== false && w ? `Về ${w.name}` : "Độc lập";
  }

  card.innerHTML = `
    <div class="tx-left">
      <div class="tx-icon-box">${icon}</div>
      <div class="tx-details">
        <div class="tx-title">${escapeHtml(title)}</div>
        <div class="tx-meta">
          <span class="tx-wallet-tag">${escapeHtml(metaWallet)}</span>
          ${tx.note ? `<span>• ${escapeHtml(tx.note)}</span>` : ""}
        </div>
      </div>
    </div>
    <div class="tx-right">
      <div class="tx-amount ${amtClass}">${amtPrefix}${formatCurrency(tx.amount)}</div>
      <div class="tx-time">${formatDateDisplay(tx.date)}</div>
    </div>
  `;

  card.addEventListener("click", () => openEditTxModal(tx));
  return card;
}

// ==========================================
// REPORTS & DONUT CHART
// ==========================================
function renderReports() {
  const rYear = state.reportDate.getFullYear();
  const rMonth = state.reportDate.getMonth() + 1;
  document.getElementById("reportPeriodText").textContent = `Tháng ${rMonth}/${rYear}`;

  let totalInc = 0;
  let totalExp = 0;
  const catExpenses = {};
  const walletExpenses = {};

  state.transactions.forEach(tx => {
    if (!tx.date) return;
    const [y, m] = tx.date.split("-").map(Number);
    if (y === rYear && m === rMonth) {
      const amt = Number(tx.amount || 0);
      if (tx.type === "INCOME" && !tx.isLoanRepay && tx.category !== CAT_REPAY_FRIEND && !tx.isBorrowIncome && tx.category !== CAT_BORROW_NEW) {
        totalInc += amt;
      } else if (tx.type === "EXPENSE" && !tx.isLoanOut && tx.category !== CAT_LEND) {
        totalExp += amt;
        const cName = tx.category || "Khác";
        catExpenses[cName] = (catExpenses[cName] || 0) + amt;
        walletExpenses[tx.walletId] = (walletExpenses[tx.walletId] || 0) + amt;
      }
    }
  });

  document.getElementById("reportTotalIncome").textContent = "+" + formatCurrency(totalInc);
  document.getElementById("reportTotalExpense").textContent = "-" + formatCurrency(totalExp);
  const diff = totalInc - totalExp;
  const diffEl = document.getElementById("reportDifference");
  diffEl.textContent = (diff >= 0 ? "+" : "") + formatCurrency(diff);
  diffEl.className = diff >= 0 ? "text-success" : "text-danger";

  drawDonutChart(catExpenses, totalExp);
  renderWalletExpenseBreakdown(walletExpenses, totalExp);
  drawQuarterlyBarChart();
}

function drawQuarterlyBarChart() {
  const canvas = document.getElementById("quarterlyBarChart");
  const listEl = document.getElementById("quarterSummaryList");
  const yearLabel = document.getElementById("quarterYearLabel");
  if (!canvas || !listEl) return;

  const year = state.quarterYear || new Date().getFullYear();
  if (yearLabel) yearLabel.textContent = String(year);

  const quarters = [
    { label: "Quý 1", sub: "T1–T3", inc: 0, exp: 0 },
    { label: "Quý 2", sub: "T4–T6", inc: 0, exp: 0 },
    { label: "Quý 3", sub: "T7–T9", inc: 0, exp: 0 },
    { label: "Quý 4", sub: "T10–T12", inc: 0, exp: 0 }
  ];

  state.transactions.forEach(tx => {
    if (!tx.date) return;
    const [y, m] = tx.date.split("-").map(Number);
    if (y !== year || m < 1 || m > 12) return;
    const qIdx = Math.floor((m - 1) / 3);
    const amt = Number(tx.amount || 0);
    if (tx.type === "INCOME" && !tx.isLoanRepay && tx.category !== CAT_REPAY_FRIEND && !tx.isBorrowIncome && tx.category !== CAT_BORROW_NEW) {
      quarters[qIdx].inc += amt;
    } else if (tx.type === "EXPENSE" && !tx.isLoanOut && tx.category !== CAT_LEND) {
      quarters[qIdx].exp += amt;
    }
  });

  const w = Math.min(340, (canvas.parentElement?.clientWidth || 340) - 8);
  const h = 185;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;

  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const isDark = document.body.getAttribute("data-theme") === "dark";
  const maxVal = Math.max(100000, ...quarters.flatMap(q => [q.inc, q.exp]));
  const padTop = 18;
  const padBottom = 26;
  const padLeft = 10;
  const padRight = 10;
  const chartH = h - padTop - padBottom;
  const slotW = (w - padLeft - padRight) / 4;

  // Gridlines
  ctx.strokeStyle = isDark ? "rgba(148,163,184,0.14)" : "rgba(15,23,42,0.07)";
  ctx.lineWidth = 1;
  for (let i = 0; i <= 3; i++) {
    const gy = padTop + (chartH / 3) * i;
    ctx.beginPath();
    ctx.moveTo(padLeft, gy);
    ctx.lineTo(w - padRight, gy);
    ctx.stroke();
  }

  const barW = Math.min(18, Math.max(10, slotW * 0.24));
  const gap = 5;

  const drawBar = (x, y, bw, bh, color) => {
    if (bh <= 0) return;
    ctx.fillStyle = color;
    const r = Math.min(4, bw / 2, bh);
    if (ctx.roundRect) {
      ctx.beginPath();
      ctx.roundRect(x, y, bw, bh, [r, r, 0, 0]);
      ctx.fill();
    } else {
      ctx.fillRect(x, y, bw, bh);
    }
  };

  quarters.forEach((q, idx) => {
    const cx = padLeft + slotW * idx + slotW / 2;
    const incH = (q.inc / maxVal) * chartH;
    const expH = (q.exp / maxVal) * chartH;

    drawBar(cx - barW - gap / 2, padTop + chartH - incH, barW, incH, isDark ? "#34d399" : "#10b981");
    drawBar(cx + gap / 2, padTop + chartH - expH, barW, expH, isDark ? "#fb7185" : "#ef4444");

    ctx.fillStyle = isDark ? "#cbd5e1" : "#475569";
    ctx.font = "700 11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`Q${idx + 1}`, cx, h - 7);
  });

  listEl.innerHTML = "";
  quarters.forEach(q => {
    const row = document.createElement("div");
    row.className = "quarter-row";
    row.innerHTML = `
      <span class="quarter-row-name">${q.label} <small style="font-weight:500; color:var(--text-secondary);">(${q.sub})</small></span>
      <span class="quarter-row-vals">
        <span class="text-success">+${formatCurrency(q.inc)}</span>
        <span class="text-danger">-${formatCurrency(q.exp)}</span>
      </span>
    `;
    listEl.appendChild(row);
  });
}

function drawDonutChart(catExpenses, totalExp) {
  const canvas = document.getElementById("categoryPieChart");
  const legend = document.getElementById("categoryLegend");
  if (!canvas || !legend) return;

  const size = 240;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = size * dpr;
  canvas.height = size * dpr;
  canvas.style.width = `${size}px`;
  canvas.style.height = `${size}px`;

  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, size, size);
  legend.innerHTML = "";

  const entries = Object.entries(catExpenses).sort((a, b) => b[1] - a[1]);
  if (totalExp === 0 || entries.length === 0) {
    legend.innerHTML = `<div class="empty-state">Chưa có chi tiêu trong tháng này.</div>`;
    return;
  }

  const colors = ["#ef4444", "#f59e0b", "#10b981", "#3b82f6", "#8b5cf6", "#ec4899", "#06b6d4", "#84cc16", "#64748b"];
  const cx = size / 2;
  const cy = size / 2;
  const outerR = size / 2 - 10;
  const innerR = outerR * 0.6;
  let startAngle = -0.5 * Math.PI;

  entries.forEach(([name, amt], idx) => {
    const sliceAngle = (amt / totalExp) * 2 * Math.PI;
    const color = colors[idx % colors.length];

    ctx.beginPath();
    ctx.arc(cx, cy, outerR, startAngle, startAngle + sliceAngle);
    ctx.arc(cx, cy, innerR, startAngle + sliceAngle, startAngle, true);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    startAngle += sliceAngle;

    const pct = ((amt / totalExp) * 100).toFixed(1);
    const item = document.createElement("div");
    item.className = "legend-item";
    item.innerHTML = `
      <div class="legend-row">
        <div class="legend-left">
          <span class="legend-dot" style="background:${color};"></span>
          <span>${escapeHtml(name)}</span>
        </div>
        <div><strong>${formatCurrency(amt)}</strong> (${pct}%)</div>
      </div>
      <div class="progress-track slim">
        <div class="progress-fill" style="width:${pct}%; background:${color};"></div>
      </div>
    `;
    legend.appendChild(item);
  });

  // Center label
  const isDark = document.body.getAttribute("data-theme") === "dark";
  ctx.fillStyle = isDark ? "#94a3b8" : "#64748b";
  ctx.font = "600 11px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Tổng chi", cx, cy - 6);
  ctx.fillStyle = isDark ? "#f8fafc" : "#0f172a";
  ctx.font = "800 14px sans-serif";
  ctx.fillText(formatCurrency(totalExp), cx, cy + 14);
}

function renderWalletExpenseBreakdown(walletExpenses, totalExp) {
  const container = document.getElementById("walletExpenseList");
  if (!container) return;
  container.innerHTML = "";

  const entries = Object.entries(walletExpenses).sort((a, b) => b[1] - a[1]);
  if (totalExp === 0 || entries.length === 0) {
    container.innerHTML = `<div class="empty-state">Không có dữ liệu chi tiêu.</div>`;
    return;
  }

  entries.forEach(([wId, amt]) => {
    const w = state.wallets.find(item => item.id === wId);
    const wName = w ? w.name : "Ví khác";
    const pct = ((amt / totalExp) * 100).toFixed(1);
    const item = document.createElement("div");
    item.className = "legend-item";
    item.innerHTML = `
      <div class="legend-row">
        <span>${escapeHtml(wName)}</span>
        <div><strong class="text-danger">-${formatCurrency(amt)}</strong> (${pct}%)</div>
      </div>
      <div class="progress-track slim">
        <div class="progress-fill danger" style="width:${pct}%;"></div>
      </div>
    `;
    container.appendChild(item);
  });
}

// ==========================================
// SETTINGS RENDERING
// ==========================================
function renderSettingsBudget() {
  const el = document.getElementById("settingsBudgetDisplay");
  if (!el) return;
  el.textContent = state.monthlyBudget > 0
    ? `Đang đặt hạn mức: ${formatCurrency(state.monthlyBudget)} / tháng`
    : "Chưa đặt hạn mức chi tiêu hàng tháng.";
}

function renderSettingsCategories() {
  const container = document.getElementById("categoriesManagementList");
  if (!container) return;
  container.innerHTML = "";
  const list = state.categories[state.catSettingsType] || [];

  list.forEach((cat, idx) => {
    const isProtected = cat.name === CAT_LEND || cat.name === CAT_REPAY_FRIEND || cat.name === CAT_BORROW_NEW;
    const item = document.createElement("div");
    item.className = "settings-item";
    item.innerHTML = `
      <div><strong>${cat.icon} ${escapeHtml(cat.name)}</strong></div>
      <div class="settings-item-actions">
        ${isProtected ? `<span style="font-size:11px; color:var(--text-muted);">Mặc định</span>` : `
          <button type="button" class="btn-subtle btn-edit-cat">Sửa</button>
          <button type="button" class="btn-icon-danger btn-del-cat" title="Xóa danh mục">🗑️</button>
        `}
      </div>
    `;
    if (!isProtected) {
      item.querySelector(".btn-edit-cat").addEventListener("click", () => openEditCategoryModal(state.catSettingsType, idx));
      item.querySelector(".btn-del-cat").addEventListener("click", async () => {
        if (list.length <= 1) {
          showToast("Cần giữ lại ít nhất 1 danh mục!", "error");
          return;
        }
        if (await showConfirm("Xóa danh mục", `Bạn có chắc muốn xóa danh mục "${cat.name}"?`, "Xóa", true)) {
          list.splice(idx, 1);
          saveState();
          renderAll();
          showToast("Đã xóa danh mục", "success");
        }
      });
    }
    container.appendChild(item);
  });
}

function renderSettingsReceivables() {
  const container = document.getElementById("receivablesManagementList");
  if (!container) return;
  container.innerHTML = "";

  if (state.receivables.length === 0) {
    container.innerHTML = `<div style="font-size:12px; color:var(--text-secondary);">Chưa có ai đang thiếu tiền.</div>`;
    return;
  }

  state.receivables.forEach(r => {
    const item = document.createElement("div");
    item.className = "settings-item";
    item.innerHTML = `
      <div style="display:flex; align-items:center; gap:10px;">
        ${renderIconHtml(r.icon || "svg:user")}
        <div>
          <strong style="color:var(--accent-amber);">${escapeHtml(r.name)}</strong>
          <div style="font-size:12px; color:var(--text-secondary);">Còn thiếu: ${formatCurrency(r.amount)} / ${formatCurrency(r.originalAmount)}</div>
        </div>
      </div>
      <div class="settings-item-actions">
        <button type="button" class="btn-subtle btn-edit-rec">Sửa</button>
        <button type="button" class="btn-icon-danger btn-del-rec">🗑️</button>
      </div>
    `;
    item.querySelector(".btn-edit-rec").addEventListener("click", () => openEditReceivableModal(r.id));
    item.querySelector(".btn-del-rec").addEventListener("click", () => deleteReceivable(r.id));
    container.appendChild(item);
  });
}

function renderSettingsWallets() {
  const container = document.getElementById("walletsManagementList");
  if (!container) return;
  container.innerHTML = "";

  state.wallets.forEach(w => {
    const bal = getWalletBalance(w.id);
    const item = document.createElement("div");
    item.className = "settings-item";
    item.innerHTML = `
      <div style="display:flex; align-items:center; gap:10px;">
        ${renderIconHtml(w.icon || "svg:cash")}
        <div>
          <strong>${escapeHtml(w.name)}</strong>
          <div style="font-size:12px; color:var(--text-secondary);">Số dư: ${formatCurrency(bal)}</div>
        </div>
      </div>
      <div class="settings-item-actions">
        <button type="button" class="btn-subtle btn-edit-wallet">Sửa</button>
        <button type="button" class="btn-icon-danger btn-del-wallet">🗑️</button>
      </div>
    `;
    item.querySelector(".btn-edit-wallet").addEventListener("click", () => openEditWalletModal(w.id));
    item.querySelector(".btn-del-wallet").addEventListener("click", () => deleteWallet(w.id));
    container.appendChild(item);
  });
}

function renderSettingsDebts() {
  const container = document.getElementById("debtsManagementList");
  if (!container) return;
  container.innerHTML = "";

  if (state.debts.length === 0) {
    container.innerHTML = `<div style="font-size:12px; color:var(--text-secondary);">Không có khoản nợ nào.</div>`;
    return;
  }

  state.debts.forEach(d => {
    const item = document.createElement("div");
    item.className = "settings-item";
    item.innerHTML = `
      <div style="display:flex; align-items:center; gap:10px;">
        ${renderIconHtml(d.icon || "svg:bill", "is-debt")}
        <div>
          <strong style="color:var(--accent-red);">${escapeHtml(d.name)}</strong>
          <div style="font-size:12px; color:var(--text-secondary);">Còn nợ: ${formatCurrency(d.amount)} / Gốc: ${formatCurrency(d.originalAmount)}</div>
        </div>
      </div>
      <div class="settings-item-actions">
        <button type="button" class="btn-subtle btn-edit-debt">Sửa</button>
        <button type="button" class="btn-icon-danger btn-del-debt">🗑️</button>
      </div>
    `;
    item.querySelector(".btn-edit-debt").addEventListener("click", () => openEditDebtModal(d.id));
    item.querySelector(".btn-del-debt").addEventListener("click", () => deleteDebt(d.id));
    container.appendChild(item);
  });
}

// ==========================================
// NAVIGATION & DROPDOWNS
// ==========================================
function switchTab(tabId) {
  if (tabId !== "tab-settings") {
    state.previousTab = tabId;
  } else if (!history.state || history.state.tab !== "tab-settings") {
    history.pushState({ tab: "tab-settings" }, "");
  }
  state.currentTab = tabId;
  document.querySelectorAll(".tab-pane").forEach(pane => pane.classList.remove("active"));
  const target = document.getElementById(tabId);
  if (target) target.classList.add("active");

  document.querySelectorAll(".nav-item").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.tab === tabId);
  });

  if (tabId === "tab-reports") renderReports();
}

function populateDropdowns() {
  const ids = ["filterWallet", "txFromWallet", "txToWallet", "txDebtSourceWallet", "borrowReceiveWallet", "goalActionWallet"];
  const selects = ids.map(id => document.getElementById(id));

  selects.forEach((sel, idx) => {
    if (!sel) return;
    const prev = sel.value;
    sel.innerHTML = idx === 0 ? `<option value="ALL">Tất cả ví</option>` : "";
    state.wallets.forEach(w => {
      const opt = document.createElement("option");
      opt.value = w.id;
      opt.textContent = `${w.name} (${formatCurrency(getWalletBalance(w.id))})`;
      sel.appendChild(opt);
    });
    if (prev && [...sel.options].some(o => o.value === prev)) {
      sel.value = prev;
    }
  });

  const txDebtTarget = document.getElementById("txDebtTarget");
  if (txDebtTarget) {
    txDebtTarget.innerHTML = "";
    state.debts.forEach(d => {
      const opt = document.createElement("option");
      opt.value = d.id;
      opt.textContent = `${d.name} (Còn: ${formatCurrency(d.amount)})`;
      txDebtTarget.appendChild(opt);
    });
  }
}

// ==========================================
// QUICK 3-TAP TRANSACTION MODAL
// ==========================================
let currentTxType = "EXPENSE";

function renderTxWalletChips(selectedId) {
  const container = document.getElementById("txWalletChips");
  const hiddenInput = document.getElementById("txWallet");
  if (!container || !hiddenInput) return;
  container.innerHTML = "";

  const fallbackId = state.wallets.some(w => w.id === selectedId)
    ? selectedId
    : (state.wallets.some(w => w.id === state.lastWalletId) ? state.lastWalletId : state.wallets[0]?.id || "");
  hiddenInput.value = fallbackId;

  state.wallets.forEach(w => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "wallet-chip" + (w.id === fallbackId ? " active" : "");
    chip.innerHTML = `${renderIconHtml(w.icon || "svg:cash")}<span>${escapeHtml(w.name)}</span>`;
    chip.addEventListener("click", () => {
      hiddenInput.value = w.id;
      container.querySelectorAll(".wallet-chip").forEach(c => c.classList.remove("active"));
      chip.classList.add("active");
    });
    container.appendChild(chip);
  });
}

function renderTxNoteChips(type, catName) {
  const container = document.getElementById("txNoteChips");
  const noteInput = document.getElementById("txNote");
  if (!container || !noteInput) return;
  container.innerHTML = "";

  if (type !== "EXPENSE" && type !== "INCOME") {
    container.classList.add("hidden");
    return;
  }

  const freq = new Map();
  state.transactions.forEach(t => {
    if (t.type === type && t.category === catName && t.note && t.note.trim()) {
      const n = t.note.trim();
      const prev = freq.get(n) || { count: 0, latest: 0 };
      freq.set(n, { count: prev.count + 1, latest: Math.max(prev.latest, t.createdAt || 0) });
    }
  });

  const topNotes = [...freq.entries()]
    .sort((a, b) => b[1].count - a[1].count || b[1].latest - a[1].latest)
    .slice(0, 6)
    .map(e => e[0]);

  if (topNotes.length === 0) {
    container.classList.add("hidden");
    return;
  }

  container.classList.remove("hidden");
  topNotes.forEach(text => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "quick-chip-pill";
    chip.textContent = text;
    chip.addEventListener("click", () => {
      noteInput.value = text;
      container.querySelectorAll(".quick-chip-pill").forEach(c => c.classList.remove("active"));
      chip.classList.add("active");
    });
    container.appendChild(chip);
  });
}

function renderTxFriendSection(type, catName, preselectReceivableId = null) {
  const groupLend = document.getElementById("groupLendFriend");
  const groupRepay = document.getElementById("groupFriendRepay");
  const groupBorrow = document.getElementById("groupBorrowSource");
  const friendChips = document.getElementById("txFriendChips");
  const friendInput = document.getElementById("txFriendName");
  const borrowChips = document.getElementById("txBorrowChips");
  const borrowInput = document.getElementById("txBorrowName");
  const repaySelect = document.getElementById("txRepayTarget");

  if (groupLend) groupLend.classList.add("hidden");
  if (groupRepay) groupRepay.classList.add("hidden");
  if (groupBorrow) groupBorrow.classList.add("hidden");

  if (type === "EXPENSE" && catName === CAT_LEND && groupLend) {
    groupLend.classList.remove("hidden");
    if (friendChips && friendInput) {
      friendChips.innerHTML = "";
      const names = [...new Set([
        ...state.receivables.map(r => r.name),
        ...state.transactions.filter(t => t.friendName).map(t => t.friendName)
      ])].slice(0, 6);
      names.forEach(name => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "quick-chip-pill";
        chip.textContent = name;
        chip.addEventListener("click", () => {
          friendInput.value = name;
          friendChips.querySelectorAll(".quick-chip-pill").forEach(c => c.classList.remove("active"));
          chip.classList.add("active");
        });
        friendChips.appendChild(chip);
      });
    }
  } else if (type === "INCOME" && catName === CAT_REPAY_FRIEND && groupRepay && repaySelect) {
    groupRepay.classList.remove("hidden");
    repaySelect.innerHTML = "";
    const activeRecs = state.receivables.filter(r => r.amount > 0);
    if (activeRecs.length === 0) {
      repaySelect.innerHTML = `<option value="">-- Chưa có ai đang thiếu --</option>`;
    } else {
      activeRecs.forEach(r => {
        const opt = document.createElement("option");
        opt.value = r.id;
        opt.textContent = `${r.name} (còn ${formatCurrency(r.amount)})`;
        repaySelect.appendChild(opt);
      });
      if (preselectReceivableId) {
        repaySelect.value = preselectReceivableId;
      }
    }
  } else if (type === "INCOME" && catName === CAT_BORROW_NEW && groupBorrow) {
    groupBorrow.classList.remove("hidden");
    if (borrowChips && borrowInput) {
      borrowChips.innerHTML = "";
      const debtNames = [...new Set(state.debts.filter(d => d.amount > 0).map(d => d.name))].slice(0, 6);
      debtNames.forEach(name => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "quick-chip-pill";
        chip.textContent = name;
        chip.addEventListener("click", () => {
          borrowInput.value = name;
          borrowChips.querySelectorAll(".quick-chip-pill").forEach(c => c.classList.remove("active"));
          chip.classList.add("active");
        });
        borrowChips.appendChild(chip);
      });
    }
  }
}

function renderTxCategoryGrid(type, selectedCatName, preselectReceivableId = null) {
  const container = document.getElementById("txCategoryGrid");
  const hiddenInput = document.getElementById("txCategory");
  if (!container || !hiddenInput) return;
  container.innerHTML = "";

  const cats = type === "INCOME" ? state.categories.INCOME : state.categories.EXPENSE;
  const activeName = cats.some(c => c.name === selectedCatName) ? selectedCatName : (cats[0]?.name || "");
  hiddenInput.value = activeName;

  cats.forEach(cat => {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "cat-tile" + (cat.name === activeName ? " active" : "");
    tile.innerHTML = `
      <span class="cat-tile-icon">${cat.icon}</span>
      <span class="cat-tile-name">${escapeHtml(cat.name)}</span>
    `;
    tile.addEventListener("click", () => {
      hiddenInput.value = cat.name;
      container.querySelectorAll(".cat-tile").forEach(t => t.classList.remove("active"));
      tile.classList.add("active");
      renderTxNoteChips(type, cat.name);
      renderTxFriendSection(type, cat.name);
    });
    container.appendChild(tile);
  });

  renderTxNoteChips(type, activeName);
  renderTxFriendSection(type, activeName, preselectReceivableId);
}

function syncDatePills(dateVal) {
  const today = getTodayStr(0);
  const yesterday = getTodayStr(-1);
  document.querySelectorAll(".date-quick-pills .date-pill").forEach(btn => {
    const offset = Number(btn.dataset.offset);
    btn.classList.toggle("active", (offset === 0 && dateVal === today) || (offset === -1 && dateVal === yesterday));
  });
}

function updateTxFormForType(type, selectedWalletId = null, selectedCat = null, preselectReceivableId = null) {
  const groupSingle = document.getElementById("groupWalletSingle");
  const groupTransfer = document.getElementById("groupWalletTransfer");
  const groupPayDebt = document.getElementById("groupPayDebt");
  const groupCategory = document.getElementById("groupCategory");
  const groupLend = document.getElementById("groupLendFriend");
  const groupRepay = document.getElementById("groupFriendRepay");
  const groupBorrow = document.getElementById("groupBorrowSource");
  const noteChips = document.getElementById("txNoteChips");
  const labelSingle = document.getElementById("labelWalletSingle");

  groupSingle.classList.add("hidden");
  groupTransfer.classList.add("hidden");
  groupPayDebt.classList.add("hidden");
  groupCategory.classList.add("hidden");
  if (groupLend) groupLend.classList.add("hidden");
  if (groupRepay) groupRepay.classList.add("hidden");
  if (groupBorrow) groupBorrow.classList.add("hidden");
  if (noteChips) noteChips.classList.add("hidden");

  if (type === "TRANSFER") {
    groupTransfer.classList.remove("hidden");
  } else if (type === "PAY_DEBT") {
    groupPayDebt.classList.remove("hidden");
  } else {
    groupSingle.classList.remove("hidden");
    groupCategory.classList.remove("hidden");
    labelSingle.textContent = type === "EXPENSE" ? "Trừ từ ví" : "Nhận vào ví";
    renderTxWalletChips(selectedWalletId);
    renderTxCategoryGrid(type, selectedCat, preselectReceivableId);
  }
}

function openTxModal(type = "EXPENSE", initialData = {}) {
  currentTxType = type;
  document.getElementById("txEditId").value = "";
  document.getElementById("txModalTitle").textContent = "Ghi Giao Dịch";
  document.getElementById("saveTxBtn").textContent = "Lưu Giao Dịch";
  document.getElementById("deleteTxBtn").classList.add("hidden");

  document.getElementById("txForm").reset();
  setUnitMode("k");
  const today = getTodayStr(0);
  document.getElementById("txDate").value = today;
  syncDatePills(today);
  document.getElementById("txAmount").value = "";
  document.getElementById("previewAmountText").textContent = "0 ₫";

  document.querySelectorAll(".tx-type-toggle .type-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.type === type);
    btn.disabled = false;
  });

  populateDropdowns();
  updateTxFormForType(type, null, initialData.category || null, initialData.receivableId || null);

  if (type === "PAY_DEBT" && initialData.debtId) {
    document.getElementById("txDebtTarget").value = initialData.debtId;
  }

  document.getElementById("txModal").classList.remove("hidden");
  setTimeout(() => document.getElementById("txAmount").focus(), 140);
}

async function openEditTxModal(tx) {
  const isSpecial = tx.type === "GOAL_CONTRIBUTE" || tx.type === "GOAL_WITHDRAW" || tx.type === "BORROW";
  if (isSpecial) {
    if (await showConfirm("Xóa giao dịch", `Xóa "${tx.note || tx.type}" (${formatCurrency(tx.amount)}) và hoàn tác số liệu?`, "Xóa", true)) {
      deleteTransactionWithRollback(tx.id);
      showToast("Đã xóa và hoàn tác", "success");
    }
    return;
  }

  currentTxType = tx.type;
  document.getElementById("txEditId").value = tx.id;
  document.getElementById("txModalTitle").textContent = "Chỉnh Sửa Giao Dịch";
  document.getElementById("saveTxBtn").textContent = "Lưu Thay Đổi";
  document.getElementById("deleteTxBtn").classList.remove("hidden");

  document.querySelectorAll(".tx-type-toggle .type-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.type === tx.type);
    btn.disabled = false;
  });

  populateDropdowns();
  updateTxFormForType(tx.type, tx.walletId, tx.category, tx.receivableId || null);

  if (tx.isLoanOut || tx.category === CAT_LEND) {
    const fInput = document.getElementById("txFriendName");
    if (fInput) fInput.value = tx.friendName || "";
  } else if (tx.isBorrowIncome || tx.category === CAT_BORROW_NEW) {
    const bInput = document.getElementById("txBorrowName");
    if (bInput) bInput.value = tx.borrowerName || "";
  }

  if (tx.amount % 1000 === 0) {
    setUnitMode("k");
    document.getElementById("txAmount").value = tx.amount / 1000;
  } else {
    setUnitMode("vnd");
    document.getElementById("txAmount").value = tx.amount;
  }
  document.getElementById("previewAmountText").textContent = `${formatCurrency(tx.amount)} ${readMoneyVietnamese(tx.amount)}`.trim();

  if (tx.type === "TRANSFER") {
    if (tx.fromWalletId) document.getElementById("txFromWallet").value = tx.fromWalletId;
    if (tx.toWalletId) document.getElementById("txToWallet").value = tx.toWalletId;
  } else if (tx.type === "PAY_DEBT") {
    if (tx.debtId) document.getElementById("txDebtTarget").value = tx.debtId;
    if (tx.walletId) document.getElementById("txDebtSourceWallet").value = tx.walletId;
  }

  document.getElementById("txDate").value = tx.date;
  syncDatePills(tx.date);
  document.getElementById("txNote").value = tx.note || "";
  document.getElementById("txModal").classList.remove("hidden");
}

function deleteTransactionWithRollback(txId) {
  const tx = state.transactions.find(t => t.id === txId);
  if (!tx) return;

  if (tx.type === "PAY_DEBT") {
    const d = state.debts.find(item => item.id === tx.debtId);
    if (d) d.amount += tx.amount;
  } else if (tx.type === "BORROW") {
    const d = state.debts.find(item => item.id === tx.debtId);
    if (d) {
      d.amount = Math.max(0, d.amount - tx.amount);
      d.originalAmount = Math.max(d.amount, (d.originalAmount || 0) - tx.amount);
    }
  } else if (tx.type === "GOAL_CONTRIBUTE") {
    const g = state.goals.find(item => item.id === tx.goalId);
    if (g) {
      g.currentAmount = Math.max(0, g.currentAmount - tx.amount);
      if (tx.deductWallet !== false) g.savedFromWallets = Math.max(0, g.savedFromWallets - tx.amount);
    }
  } else if (tx.type === "GOAL_WITHDRAW") {
    const g = state.goals.find(item => item.id === tx.goalId);
    if (g) {
      g.currentAmount += tx.amount;
      if (tx.returnToWallet !== false) g.savedFromWallets += tx.amount;
    }
  } else if (tx.isLoanOut && tx.receivableId) {
    const r = state.receivables.find(item => item.id === tx.receivableId);
    if (r) {
      r.amount = Math.max(0, r.amount - tx.amount);
      r.originalAmount = Math.max(r.amount, (r.originalAmount || 0) - tx.amount);
    }
  } else if (tx.isLoanRepay && tx.receivableId) {
    const r = state.receivables.find(item => item.id === tx.receivableId);
    if (r) {
      r.amount += tx.amount;
    }
  } else if (tx.isBorrowIncome && tx.debtId) {
    const d = state.debts.find(item => item.id === tx.debtId);
    if (d) {
      d.amount = Math.max(0, d.amount - tx.amount);
      d.originalAmount = Math.max(d.amount, (d.originalAmount || 0) - tx.amount);
    }
  }

  state.transactions = state.transactions.filter(t => t.id !== txId);
  saveState();
  renderAll();
}

// ==========================================
// WALLET, DEBT, GOAL, BUDGET, CATEGORY MODALS
// ==========================================
function toSmartInputValue(vndAmount) {
  const num = Number(vndAmount || 0);
  if (num <= 0) return "0";
  if (num % 1000 === 0) return String(num / 1000);
  return String(num);
}

function openEditWalletModal(walletId) {
  const w = state.wallets.find(item => item.id === walletId);
  if (!w) return;
  document.getElementById("walletModalTitle").textContent = "Sửa Nguồn Tiền";
  document.getElementById("walletEditId").value = w.id;
  document.getElementById("walletName").value = w.name;
  document.getElementById("walletInitialBalance").value = toSmartInputValue(w.initialBalance);
  document.getElementById("walletSelectedIcon").value = w.icon;
  document.getElementById("walletSelectedColor").value = w.color;
  document.getElementById("walletBalPreview").querySelector("strong").textContent = formatCurrency(w.initialBalance);

  document.querySelectorAll("#walletIconPicker .icon-opt").forEach(opt => opt.classList.toggle("active", opt.dataset.icon === w.icon));
  document.querySelectorAll("#walletColorPicker .color-opt").forEach(opt => opt.classList.toggle("active", opt.dataset.color === w.color));
  document.getElementById("walletModal").classList.remove("hidden");
}

async function deleteWallet(walletId) {
  if (state.wallets.length <= 1) {
    showToast("Bạn phải giữ lại ít nhất 1 nguồn tiền!", "error");
    return;
  }
  const w = state.wallets.find(item => item.id === walletId);
  if (await showConfirm("Xóa nguồn tiền", `Bạn có chắc muốn xóa ví "${w ? w.name : ""}"?`, "Xóa", true)) {
    state.wallets = state.wallets.filter(item => item.id !== walletId);
    if (state.lastWalletId === walletId) state.lastWalletId = state.wallets[0].id;
    saveState();
    renderAll();
    showToast("Đã xóa ví", "success");
  }
}

function openBorrowModal(debtId) {
  const d = state.debts.find(item => item.id === debtId);
  if (!d) return;
  document.getElementById("borrowDebtId").value = d.id;
  document.getElementById("borrowDebtNameDisplay").textContent = `${d.name} (Còn: ${formatCurrency(d.amount)})`;
  document.getElementById("borrowForm").reset();
  document.getElementById("borrowAmountPreview").querySelector("strong").textContent = "0 ₫";
  populateDropdowns();
  document.getElementById("borrowModal").classList.remove("hidden");
}

function openEditDebtModal(debtId) {
  const d = state.debts.find(item => item.id === debtId);
  if (!d) return;
  document.getElementById("debtModalTitle").textContent = "Sửa Khoản Nợ";
  document.getElementById("debtEditId").value = d.id;
  document.getElementById("debtName").value = d.name;
  document.getElementById("debtAmount").value = toSmartInputValue(d.amount);
  document.getElementById("debtOriginalAmount").value = toSmartInputValue(d.originalAmount || d.amount);
  document.getElementById("debtOriginalGroup").classList.remove("hidden");
  document.getElementById("debtSelectedIcon").value = d.icon || "📱";
  document.getElementById("debtNote").value = d.note || "";
  document.getElementById("debtAmountPreview").querySelector("strong").textContent = formatCurrency(d.amount);
  document.getElementById("debtOriginalPreview").querySelector("strong").textContent = formatCurrency(d.originalAmount || d.amount);
  document.querySelectorAll("#debtIconPicker .icon-opt").forEach(opt => opt.classList.toggle("active", opt.dataset.icon === d.icon));
  document.getElementById("debtModal").classList.remove("hidden");
}

async function deleteDebt(debtId) {
  const d = state.debts.find(item => item.id === debtId);
  if (await showConfirm("Xóa khoản nợ", `Bạn có chắc muốn xóa khoản nợ "${d ? d.name : ""}"?`, "Xóa", true)) {
    state.debts = state.debts.filter(item => item.id !== debtId);
    state.priorityOrder = state.priorityOrder.filter(k => k !== `debt:${debtId}`);
    saveState();
    renderAll();
    showToast("Đã xóa khoản nợ", "success");
  }
}

function openNewReceivableModal() {
  document.getElementById("receivableModalTitle").textContent = "Thêm Khoản Cho Mượn Cũ";
  document.getElementById("receivableEditId").value = "";
  document.getElementById("receivableForm").reset();
  document.getElementById("receivableOriginalGroup").classList.add("hidden");
  document.getElementById("deleteReceivableBtn").classList.add("hidden");
  document.getElementById("receivableAmountPreview").querySelector("strong").textContent = "0 ₫";
  document.getElementById("receivableModal").classList.remove("hidden");
}

function openEditReceivableModal(recId) {
  const r = state.receivables.find(item => item.id === recId);
  if (!r) return;
  document.getElementById("receivableModalTitle").textContent = "Sửa Khoản Cho Mượn";
  document.getElementById("receivableEditId").value = r.id;
  document.getElementById("receivableName").value = r.name;
  document.getElementById("receivableAmount").value = toSmartInputValue(r.amount);
  document.getElementById("receivableOriginalAmount").value = toSmartInputValue(r.originalAmount || r.amount);
  document.getElementById("receivableOriginalGroup").classList.remove("hidden");
  document.getElementById("deleteReceivableBtn").classList.remove("hidden");
  document.getElementById("receivableNote").value = r.note || "";
  document.getElementById("receivableAmountPreview").querySelector("strong").textContent = formatCurrency(r.amount);
  document.getElementById("receivableOriginalPreview").querySelector("strong").textContent = formatCurrency(r.originalAmount || r.amount);
  document.getElementById("receivableModal").classList.remove("hidden");
}

async function deleteReceivable(recId) {
  const r = state.receivables.find(item => item.id === recId);
  if (await showConfirm("Xóa khoản cho mượn", `Bạn có chắc muốn xóa khoản "${r ? r.name : ""}"?`, "Xóa", true)) {
    state.receivables = state.receivables.filter(item => item.id !== recId);
    state.priorityOrder = state.priorityOrder.filter(k => k !== `rec:${recId}`);
    saveState();
    renderAll();
    document.getElementById("receivableModal").classList.add("hidden");
    showToast("Đã xóa khoản cho mượn", "success");
  }
}

function openEditCategoryModal(catType, idx) {
  const cat = (state.categories[catType] || [])[idx];
  if (!cat) return;
  document.getElementById("catModalTitle").textContent = "Sửa Danh Mục";
  document.getElementById("catEditIndex").value = String(idx);
  document.getElementById("catEditOldType").value = catType;
  document.getElementById("catTypeSelect").value = catType;
  document.getElementById("catTypeSelect").disabled = true;
  document.getElementById("catNameInput").value = cat.name;
  document.getElementById("catSelectedIcon").value = cat.icon || "📦";
  document.querySelectorAll("#catIconPicker .icon-opt").forEach(o => {
    o.classList.toggle("active", o.dataset.icon === cat.icon);
  });
  document.getElementById("categoryModal").classList.remove("hidden");
}

function openNewGoalModal() {
  document.getElementById("goalModalTitle").textContent = "Thêm Mục Tiêu Tích Lũy";
  document.getElementById("goalEditId").value = "";
  document.getElementById("goalForm").reset();
  document.getElementById("goalCurrentGroup").classList.remove("hidden");
  document.getElementById("goalCurrentAmount").value = "0";
  document.getElementById("goalCurrentPreview").querySelector("strong").textContent = "0 ₫";
  const netWorthCb = document.getElementById("goalIncludeNetWorth");
  if (netWorthCb) {
    netWorthCb.checked = false;
    netWorthCb.disabled = false;
  }
  document.getElementById("deleteGoalBtn").classList.add("hidden");
  document.getElementById("goalSelectedIcon").value = "svg:target";
  document.getElementById("goalSelectedColor").value = "#3b82f6";
  document.getElementById("goalTargetPreview").querySelector("strong").textContent = "0 ₫";
  document.querySelectorAll("#goalIconPicker .icon-opt").forEach((o, i) => o.classList.toggle("active", i === 0));
  document.querySelectorAll("#goalColorPicker .color-opt").forEach((o, i) => o.classList.toggle("active", i === 0));
  document.getElementById("goalModal").classList.remove("hidden");
}

function openEditGoalModal(goalId) {
  const g = state.goals.find(item => item.id === goalId);
  if (!g) return;
  document.getElementById("goalModalTitle").textContent = "Sửa Mục Tiêu";
  document.getElementById("goalEditId").value = g.id;
  document.getElementById("goalName").value = g.name;
  document.getElementById("goalTargetAmount").value = toSmartInputValue(g.targetAmount);
  document.getElementById("goalTargetPreview").querySelector("strong").textContent = formatCurrency(g.targetAmount);
  document.getElementById("goalCurrentGroup").classList.remove("hidden");
  document.getElementById("deleteGoalBtn").classList.remove("hidden");
  document.getElementById("goalCurrentAmount").value = toSmartInputValue(g.currentAmount);
  document.getElementById("goalCurrentPreview").querySelector("strong").textContent = formatCurrency(g.currentAmount);
  const netWorthCb = document.getElementById("goalIncludeNetWorth");
  if (netWorthCb) {
    netWorthCb.checked = Boolean(g.includeInNetWorth);
    netWorthCb.disabled = true;
  }
  document.getElementById("goalSelectedIcon").value = g.icon || "🎯";
  document.getElementById("goalSelectedColor").value = g.color || "#3b82f6";
  document.getElementById("goalDeadline").value = g.deadline || "";
  document.getElementById("goalNote").value = g.note || "";
  document.querySelectorAll("#goalIconPicker .icon-opt").forEach(o => o.classList.toggle("active", o.dataset.icon === g.icon));
  document.querySelectorAll("#goalColorPicker .color-opt").forEach(o => o.classList.toggle("active", o.dataset.color === g.color));
  document.getElementById("goalModal").classList.remove("hidden");
}

async function deleteGoal(goalId) {
  const g = state.goals.find(item => item.id === goalId);
  if (await showConfirm("Xóa mục tiêu", `Bạn có chắc muốn xóa mục tiêu "${g ? g.name : ""}"?`, "Xóa", true)) {
    state.goals = state.goals.filter(item => item.id !== goalId);
    state.priorityOrder = state.priorityOrder.filter(k => k !== `goal:${goalId}`);
    saveState();
    renderAll();
    showToast("Đã xóa mục tiêu", "success");
  }
}

function updateGoalActionLabels(actionType) {
  document.getElementById("goalActionType").value = actionType;
  document.querySelectorAll("#goalActionTypeSegment .seg-btn").forEach(b => {
    b.classList.toggle("active", b.dataset.action === actionType);
  });
  const isDeposit = actionType === "CONTRIBUTE";
  document.getElementById("goalActionTitle").textContent = isDeposit ? "Nạp Tiền Mục Tiêu" : "Rút Tiền Mục Tiêu";
  document.getElementById("goalModeWalletTitle").textContent = isDeposit ? "Trích từ ví thật" : "Hoàn tiền về ví";
  document.getElementById("goalModeWalletDesc").textContent = isDeposit
    ? "Chuyển từ ví sang quỹ mục tiêu riêng (giảm ví & Tài sản thực tế)"
    : "Hoàn tiền từ quỹ riêng về lại ví đã chọn";
  document.getElementById("goalModeIndepTitle").textContent = "Ghi nhận độc lập";
  document.getElementById("goalModeIndepDesc").textContent = "Chỉ cập nhật tiến độ mục tiêu, không đổi số dư ví";
  document.getElementById("goalActionWalletLabel").textContent = isDeposit ? "Trích từ ví" : "Nhận về ví";
}

function openGoalActionModal(goalId, initialAction = "CONTRIBUTE") {
  const g = state.goals.find(item => item.id === goalId);
  if (!g) return;
  document.getElementById("goalActionId").value = g.id;
  document.getElementById("goalActionForm").reset();
  document.getElementById("goalActionPreview").querySelector("strong").textContent = "0 ₫";
  document.getElementById("goalActionSummary").textContent = `${g.name}: ${formatCurrency(g.currentAmount)} / ${formatCurrency(g.targetAmount)}`;
  updateGoalActionLabels(initialAction);

  const isShared = Boolean(g.includeInNetWorth);
  const walletCard = document.getElementById("goalModeWalletCard");
  const sharedHint = document.getElementById("goalSharedModeHint");
  if (walletCard) walletCard.classList.toggle("hidden", isShared);
  if (sharedHint) sharedHint.classList.toggle("hidden", !isShared);

  if (isShared) {
    document.querySelector('input[name="goalWalletMode"][value="independent"]').checked = true;
    document.getElementById("goalActionWalletGroup").classList.add("hidden");
  } else {
    document.querySelector('input[name="goalWalletMode"][value="wallet"]').checked = true;
    document.getElementById("goalActionWalletGroup").classList.remove("hidden");
  }
  populateDropdowns();
  document.getElementById("goalActionModal").classList.remove("hidden");
}

function openBudgetModal() {
  document.getElementById("budgetInput").value = state.monthlyBudget > 0 ? toSmartInputValue(state.monthlyBudget) : "";
  document.getElementById("budgetPreview").querySelector("strong").textContent = formatCurrency(state.monthlyBudget);
  document.getElementById("budgetModal").classList.remove("hidden");
}

// ==========================================
// EVENT LISTENERS
// ==========================================
function bindSmartPreview(inputId, previewId) {
  const inputEl = document.getElementById(inputId);
  const prevEl = document.getElementById(previewId);
  if (!inputEl || !prevEl) return;
  inputEl.addEventListener("input", () => {
    const val = parseSmartAmount(inputEl.value, "k");
    const target = prevEl.querySelector("strong") || prevEl;
    target.textContent = `${formatCurrency(val)} ${readMoneyVietnamese(val)}`.trim();
  });
}

function initEventListeners() {
  // Navigation
  document.querySelectorAll(".bottom-nav .nav-item").forEach(item => {
    item.addEventListener("click", () => switchTab(item.dataset.tab));
  });
  document.getElementById("openSettingsBtn").addEventListener("click", () => switchTab("tab-settings"));
  document.getElementById("closeSettingsBtn").addEventListener("click", () => switchTab(state.previousTab || "tab-dashboard"));

  document.getElementById("fabAddBtn").addEventListener("click", () => openTxModal("EXPENSE"));
  document.getElementById("toggleBalanceVisBtn").addEventListener("click", () => {
    hideBalance = !hideBalance;
    localStorage.setItem(HIDE_BAL_KEY, hideBalance ? "1" : "0");
    renderDashboard();
    renderWalletsGrid();
  });
  document.getElementById("quickTransferBtn").addEventListener("click", () => openTxModal("TRANSFER"));
  document.getElementById("viewAllTransBtn").addEventListener("click", () => switchTab("tab-transactions"));
  document.getElementById("viewPlanBtn").addEventListener("click", () => switchTab("tab-plan"));
  document.getElementById("dashboardBudgetStrip").addEventListener("click", openBudgetModal);
  document.getElementById("btnOpenBudgetModal").addEventListener("click", openBudgetModal);

  // Tx Type Toggle
  document.querySelectorAll(".tx-type-toggle .type-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tx-type-toggle .type-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentTxType = btn.dataset.type;
      updateTxFormForType(currentTxType);
    });
  });

  const walletChipsEl = document.getElementById("txWalletChips");
  if (walletChipsEl) {
    walletChipsEl.addEventListener("wheel", e => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        walletChipsEl.scrollLeft += e.deltaY;
      }
    }, { passive: false });
  }

  // Tx Amount Preview & Unit Mode
  const txAmountInput = document.getElementById("txAmount");
  const previewAmountText = document.getElementById("previewAmountText");
  txAmountInput.addEventListener("input", () => {
    const parsed = parseSmartAmount(txAmountInput.value, currentUnitMode);
    previewAmountText.textContent = `${formatCurrency(parsed)} ${readMoneyVietnamese(parsed)}`.trim();
  });
  document.querySelectorAll("#txUnitToggle .unit-btn").forEach(btn => {
    btn.addEventListener("click", () => setUnitMode(btn.dataset.unit));
  });
  document.querySelectorAll(".quick-amt-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      txAmountInput.value = btn.dataset.val;
      const parsed = parseSmartAmount(btn.dataset.val, currentUnitMode);
      previewAmountText.textContent = `${formatCurrency(parsed)} ${readMoneyVietnamese(parsed)}`.trim();
    });
  });

  // Date quick pills
  document.querySelectorAll(".date-quick-pills .date-pill").forEach(btn => {
    btn.addEventListener("click", () => {
      const targetDate = getTodayStr(Number(btn.dataset.offset));
      document.getElementById("txDate").value = targetDate;
      syncDatePills(targetDate);
    });
  });
  document.getElementById("txDate").addEventListener("change", e => syncDatePills(e.target.value));

  // Smart previews for other modals
  bindSmartPreview("walletInitialBalance", "walletBalPreview");
  bindSmartPreview("debtAmount", "debtAmountPreview");
  bindSmartPreview("debtOriginalAmount", "debtOriginalPreview");
  bindSmartPreview("borrowAmount", "borrowAmountPreview");
  bindSmartPreview("goalTargetAmount", "goalTargetPreview");
  bindSmartPreview("goalCurrentAmount", "goalCurrentPreview");
  bindSmartPreview("goalActionAmount", "goalActionPreview");
  bindSmartPreview("budgetInput", "budgetPreview");

  // Tx Modal Close & Delete
  document.getElementById("closeTxModalBtn").addEventListener("click", () => document.getElementById("txModal").classList.add("hidden"));
  document.getElementById("cancelTxBtn").addEventListener("click", () => document.getElementById("txModal").classList.add("hidden"));
  document.getElementById("deleteTxBtn").addEventListener("click", async () => {
    const editId = document.getElementById("txEditId").value;
    if (!editId) return;
    if (await showConfirm("Xóa giao dịch", "Bạn có chắc muốn xóa giao dịch này?", "Xóa", true)) {
      deleteTransactionWithRollback(editId);
      document.getElementById("txModal").classList.add("hidden");
      showToast("Đã xóa giao dịch", "success");
    }
  });

  // Save Tx Form
  document.getElementById("txForm").addEventListener("submit", e => {
    e.preventDefault();
    const editId = document.getElementById("txEditId").value;
    const amount = parseSmartAmount(document.getElementById("txAmount").value, currentUnitMode);
    const date = document.getElementById("txDate").value;
    const note = document.getElementById("txNote").value.trim();

    if (!amount || amount <= 0) {
      showToast("Vui lòng nhập số tiền hợp lệ!", "error");
      return;
    }

    if (editId) {
      const existingTx = state.transactions.find(t => t.id === editId);
      if (!existingTx) return;

      if (existingTx.type === "PAY_DEBT") {
        const oldDebt = state.debts.find(d => d.id === existingTx.debtId);
        if (oldDebt) oldDebt.amount += existingTx.amount;
      } else if (existingTx.isLoanOut && existingTx.receivableId) {
        const oldRec = state.receivables.find(r => r.id === existingTx.receivableId);
        if (oldRec) {
          oldRec.amount = Math.max(0, oldRec.amount - existingTx.amount);
          oldRec.originalAmount = Math.max(oldRec.amount, (oldRec.originalAmount || 0) - existingTx.amount);
        }
      } else if (existingTx.isLoanRepay && existingTx.receivableId) {
        const oldRec = state.receivables.find(r => r.id === existingTx.receivableId);
        if (oldRec) oldRec.amount += existingTx.amount;
      } else if (existingTx.isBorrowIncome && existingTx.debtId) {
        const oldDebt = state.debts.find(d => d.id === existingTx.debtId);
        if (oldDebt) {
          oldDebt.amount = Math.max(0, oldDebt.amount - existingTx.amount);
          oldDebt.originalAmount = Math.max(oldDebt.amount, (oldDebt.originalAmount || 0) - existingTx.amount);
        }
      }

      delete existingTx.isLoanOut;
      delete existingTx.isLoanRepay;
      delete existingTx.isBorrowIncome;
      delete existingTx.friendName;
      delete existingTx.borrowerName;
      delete existingTx.receivableId;
      delete existingTx.debtId;

      existingTx.type = currentTxType;
      existingTx.amount = amount;
      existingTx.date = date;
      existingTx.note = note;

      if (currentTxType === "TRANSFER") {
        const fromId = document.getElementById("txFromWallet").value;
        const toId = document.getElementById("txToWallet").value;
        if (fromId === toId) { showToast("Ví nguồn và ví đích không được trùng nhau!", "error"); return; }
        existingTx.fromWalletId = fromId;
        existingTx.toWalletId = toId;
        delete existingTx.walletId;
        delete existingTx.category;
        delete existingTx.categoryIcon;
      } else if (currentTxType === "PAY_DEBT") {
        const debtId = document.getElementById("txDebtTarget").value;
        const walletId = document.getElementById("txDebtSourceWallet").value;
        const debt = state.debts.find(d => d.id === debtId);
        if (!debt) { showToast("Khoản nợ không hợp lệ!", "error"); return; }
        existingTx.debtId = debtId;
        existingTx.walletId = walletId;
        debt.amount = Math.max(0, debt.amount - amount);
      } else {
        const walletId = document.getElementById("txWallet").value;
        const catName = document.getElementById("txCategory").value;
        const catList = currentTxType === "INCOME" ? state.categories.INCOME : state.categories.EXPENSE;
        const catObj = catList.find(c => c.name === catName);

        if (currentTxType === "EXPENSE" && catName === CAT_LEND) {
          const friendName = (document.getElementById("txFriendName")?.value || "").trim();
          if (!friendName) { showToast("Vui lòng nhập tên người bạn cho mượn!", "error"); return; }
          let rec = state.receivables.find(r => r.name.toLowerCase() === friendName.toLowerCase() && r.amount > 0);
          if (!rec) {
            rec = {
              id: "rec_" + Date.now(),
              name: friendName,
              amount: 0,
              originalAmount: 0,
              note: note || "",
              icon: "svg:user",
              createdAt: Date.now()
            };
            state.receivables.push(rec);
          }
          rec.amount += amount;
          rec.originalAmount = Math.max(rec.amount, (rec.originalAmount || 0) + amount);
          existingTx.isLoanOut = true;
          existingTx.friendName = rec.name;
          existingTx.receivableId = rec.id;
        } else if (currentTxType === "INCOME" && catName === CAT_REPAY_FRIEND) {
          const recId = document.getElementById("txRepayTarget")?.value;
          const rec = state.receivables.find(r => r.id === recId);
          if (!rec) { showToast("Vui lòng chọn người bạn trả tiền!", "error"); return; }
          rec.amount = Math.max(0, rec.amount - amount);
          existingTx.isLoanRepay = true;
          existingTx.friendName = rec.name;
          existingTx.receivableId = rec.id;
        } else if (currentTxType === "INCOME" && catName === CAT_BORROW_NEW) {
          const rawName = (document.getElementById("txBorrowName")?.value || "").trim();
          const debtName = rawName || note || "Khoản vay mới";
          let debt = state.debts.find(d => d.name.toLowerCase() === debtName.toLowerCase() && d.amount > 0);
          if (!debt) {
            debt = {
              id: "d_" + Date.now(),
              name: debtName,
              amount: 0,
              originalAmount: 0,
              note: note || "",
              icon: "svg:user"
            };
            state.debts.push(debt);
          }
          debt.amount += amount;
          debt.originalAmount = Math.max(debt.amount, (debt.originalAmount || 0) + amount);
          existingTx.isBorrowIncome = true;
          existingTx.borrowerName = debt.name;
          existingTx.debtId = debt.id;
          syncPriorityOrder();
        }

        existingTx.walletId = walletId;
        existingTx.category = catName || "Khác";
        existingTx.categoryIcon = catObj ? catObj.icon : "📝";
        state.lastWalletId = walletId;
      }
    } else {
      const newTx = {
        id: "tx_" + Date.now(),
        type: currentTxType,
        amount,
        date,
        note,
        createdAt: Date.now()
      };

      if (currentTxType === "TRANSFER") {
        const fromId = document.getElementById("txFromWallet").value;
        const toId = document.getElementById("txToWallet").value;
        if (fromId === toId) { showToast("Ví nguồn và ví đích không được trùng nhau!", "error"); return; }
        newTx.fromWalletId = fromId;
        newTx.toWalletId = toId;
      } else if (currentTxType === "PAY_DEBT") {
        const debtId = document.getElementById("txDebtTarget").value;
        const walletId = document.getElementById("txDebtSourceWallet").value;
        const debt = state.debts.find(d => d.id === debtId);
        if (!debt) { showToast("Khoản nợ không hợp lệ!", "error"); return; }
        newTx.debtId = debtId;
        newTx.walletId = walletId;
        debt.amount = Math.max(0, debt.amount - amount);
      } else {
        const walletId = document.getElementById("txWallet").value;
        const catName = document.getElementById("txCategory").value;
        const catList = currentTxType === "INCOME" ? state.categories.INCOME : state.categories.EXPENSE;
        const catObj = catList.find(c => c.name === catName);

        if (currentTxType === "EXPENSE" && catName === CAT_LEND) {
          const friendName = (document.getElementById("txFriendName")?.value || "").trim();
          if (!friendName) { showToast("Vui lòng nhập tên người bạn cho mượn!", "error"); return; }
          let rec = state.receivables.find(r => r.name.toLowerCase() === friendName.toLowerCase() && r.amount > 0);
          if (!rec) {
            rec = {
              id: "rec_" + Date.now(),
              name: friendName,
              amount: 0,
              originalAmount: 0,
              note: note || "",
              icon: "svg:user",
              createdAt: Date.now()
            };
            state.receivables.push(rec);
          }
          rec.amount += amount;
          rec.originalAmount = Math.max(rec.amount, (rec.originalAmount || 0) + amount);
          newTx.isLoanOut = true;
          newTx.friendName = rec.name;
          newTx.receivableId = rec.id;
        } else if (currentTxType === "INCOME" && catName === CAT_REPAY_FRIEND) {
          const recId = document.getElementById("txRepayTarget")?.value;
          const rec = state.receivables.find(r => r.id === recId);
          if (!rec) { showToast("Vui lòng chọn người bạn trả tiền!", "error"); return; }
          rec.amount = Math.max(0, rec.amount - amount);
          newTx.isLoanRepay = true;
          newTx.friendName = rec.name;
          newTx.receivableId = rec.id;
        } else if (currentTxType === "INCOME" && catName === CAT_BORROW_NEW) {
          const rawName = (document.getElementById("txBorrowName")?.value || "").trim();
          const debtName = rawName || note || "Khoản vay mới";
          let debt = state.debts.find(d => d.name.toLowerCase() === debtName.toLowerCase() && d.amount > 0);
          if (!debt) {
            debt = {
              id: "d_" + Date.now(),
              name: debtName,
              amount: 0,
              originalAmount: 0,
              note: note || "",
              icon: "svg:user"
            };
            state.debts.push(debt);
          }
          debt.amount += amount;
          debt.originalAmount = Math.max(debt.amount, (debt.originalAmount || 0) + amount);
          newTx.isBorrowIncome = true;
          newTx.borrowerName = debt.name;
          newTx.debtId = debt.id;
          syncPriorityOrder();
        }

        newTx.walletId = walletId;
        newTx.category = catName || "Khác";
        newTx.categoryIcon = catObj ? catObj.icon : "📝";
        state.lastWalletId = walletId;
      }

      state.transactions.unshift(newTx);
    }

    saveState();
    renderAll();
    document.getElementById("txModal").classList.add("hidden");
  });

  // Wallet Modal
  const openNewWalletModal = () => {
    document.getElementById("walletModalTitle").textContent = "Thêm Nguồn Tiền";
    document.getElementById("walletEditId").value = "";
    document.getElementById("walletForm").reset();
    document.getElementById("walletSelectedIcon").value = "svg:cash";
    document.getElementById("walletSelectedColor").value = "#10b981";
    document.getElementById("walletBalPreview").querySelector("strong").textContent = "0 ₫";
    document.querySelectorAll("#walletIconPicker .icon-opt").forEach((o, i) => o.classList.toggle("active", i === 0));
    document.querySelectorAll("#walletColorPicker .color-opt").forEach((o, i) => o.classList.toggle("active", i === 0));
    document.getElementById("walletModal").classList.remove("hidden");
  };
  document.getElementById("addWalletBtn").addEventListener("click", openNewWalletModal);
  document.getElementById("btnManageAddWallet").addEventListener("click", openNewWalletModal);
  document.getElementById("closeWalletModalBtn").addEventListener("click", () => document.getElementById("walletModal").classList.add("hidden"));
  document.getElementById("cancelWalletBtn").addEventListener("click", () => document.getElementById("walletModal").classList.add("hidden"));

  document.querySelectorAll("#walletIconPicker .icon-opt").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#walletIconPicker .icon-opt").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById("walletSelectedIcon").value = btn.dataset.icon;
    });
  });
  document.querySelectorAll("#walletColorPicker .color-opt").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#walletColorPicker .color-opt").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById("walletSelectedColor").value = btn.dataset.color;
    });
  });

  document.getElementById("walletForm").addEventListener("submit", e => {
    e.preventDefault();
    const editId = document.getElementById("walletEditId").value;
    const name = document.getElementById("walletName").value.trim();
    const initialBal = parseSmartAmount(document.getElementById("walletInitialBalance").value, "k");
    const icon = document.getElementById("walletSelectedIcon").value || "💵";
    const color = document.getElementById("walletSelectedColor").value || "#10b981";
    if (!name) return;

    if (editId) {
      const w = state.wallets.find(item => item.id === editId);
      if (w) { w.name = name; w.initialBalance = initialBal; w.icon = icon; w.color = color; }
    } else {
      state.wallets.push({ id: "w_" + Date.now(), name, initialBalance: initialBal, icon, color });
    }
    saveState();
    renderAll();
    document.getElementById("walletModal").classList.add("hidden");
  });

  // Debt Modal
  const openNewDebtModal = () => {
    document.getElementById("debtModalTitle").textContent = "Thêm Khoản Nợ";
    document.getElementById("debtEditId").value = "";
    document.getElementById("debtForm").reset();
    document.getElementById("debtOriginalGroup").classList.add("hidden");
    document.getElementById("debtSelectedIcon").value = "svg:bill";
    document.getElementById("debtAmountPreview").querySelector("strong").textContent = "0 ₫";
    document.querySelectorAll("#debtIconPicker .icon-opt").forEach((o, i) => o.classList.toggle("active", i === 0));
    document.getElementById("debtModal").classList.remove("hidden");
  };
  document.getElementById("addDebtBtn").addEventListener("click", openNewDebtModal);
  document.getElementById("btnManageAddDebt").addEventListener("click", openNewDebtModal);
  document.getElementById("closeDebtModalBtn").addEventListener("click", () => document.getElementById("debtModal").classList.add("hidden"));
  document.getElementById("cancelDebtBtn").addEventListener("click", () => document.getElementById("debtModal").classList.add("hidden"));

  document.querySelectorAll("#debtIconPicker .icon-opt").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#debtIconPicker .icon-opt").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById("debtSelectedIcon").value = btn.dataset.icon;
    });
  });

  document.getElementById("debtForm").addEventListener("submit", e => {
    e.preventDefault();
    const editId = document.getElementById("debtEditId").value;
    const name = document.getElementById("debtName").value.trim();
    const amount = parseSmartAmount(document.getElementById("debtAmount").value, "k");
    const icon = document.getElementById("debtSelectedIcon").value || "📱";
    const note = document.getElementById("debtNote").value.trim();

    if (!name || amount <= 0) {
      showToast("Vui lòng nhập tên và số tiền nợ hợp lệ!", "error");
      return;
    }

    if (editId) {
      const d = state.debts.find(item => item.id === editId);
      const origInput = parseSmartAmount(document.getElementById("debtOriginalAmount").value, "k");
      if (d) {
        d.name = name;
        d.amount = amount;
        d.originalAmount = Math.max(amount, origInput || amount);
        d.icon = icon;
        d.note = note;
      }
    } else {
      const newDebt = { id: "d_" + Date.now(), name, amount, originalAmount: amount, icon, note };
      state.debts.push(newDebt);
      syncPriorityOrder();
    }

    saveState();
    renderAll();
    document.getElementById("debtModal").classList.add("hidden");
  });

  // Borrow Modal
  document.getElementById("closeBorrowModalBtn").addEventListener("click", () => document.getElementById("borrowModal").classList.add("hidden"));
  document.getElementById("cancelBorrowBtn").addEventListener("click", () => document.getElementById("borrowModal").classList.add("hidden"));
  document.getElementById("borrowForm").addEventListener("submit", e => {
    e.preventDefault();
    const debtId = document.getElementById("borrowDebtId").value;
    const amount = parseSmartAmount(document.getElementById("borrowAmount").value, "k");
    const walletId = document.getElementById("borrowReceiveWallet").value;
    const note = document.getElementById("borrowNote").value.trim();
    if (!amount || amount <= 0) { showToast("Vui lòng nhập số tiền hợp lệ!", "error"); return; }

    const debt = state.debts.find(d => d.id === debtId);
    if (!debt) return;
    debt.amount += amount;
    debt.originalAmount = Math.max(debt.amount, Number(debt.originalAmount || 0) + amount);

    state.transactions.unshift({
      id: "tx_" + Date.now(),
      type: "BORROW",
      amount,
      debtId,
      walletId,
      date: getTodayStr(0),
      note: note || `Vay thêm ${debt.name}`,
      createdAt: Date.now()
    });
    saveState();
    renderAll();
    document.getElementById("borrowModal").classList.add("hidden");
  });

  // Goal Modal
  document.getElementById("addGoalBtn").addEventListener("click", openNewGoalModal);
  document.getElementById("closeGoalModalBtn").addEventListener("click", () => document.getElementById("goalModal").classList.add("hidden"));
  document.getElementById("cancelGoalBtn").addEventListener("click", () => document.getElementById("goalModal").classList.add("hidden"));
  document.getElementById("deleteGoalBtn").addEventListener("click", async () => {
    const editId = document.getElementById("goalEditId").value;
    if (!editId) return;
    const g = state.goals.find(item => item.id === editId);
    if (await showConfirm("Xóa mục tiêu", `Bạn có chắc muốn xóa mục tiêu "${g ? g.name : ""}"?`, "Xóa", true)) {
      state.goals = state.goals.filter(item => item.id !== editId);
      state.priorityOrder = state.priorityOrder.filter(k => k !== `goal:${editId}`);
      saveState();
      renderAll();
      document.getElementById("goalModal").classList.add("hidden");
      showToast("Đã xóa mục tiêu", "success");
    }
  });

  document.querySelectorAll("#goalIconPicker .icon-opt").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#goalIconPicker .icon-opt").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById("goalSelectedIcon").value = btn.dataset.icon;
    });
  });
  document.querySelectorAll("#goalColorPicker .color-opt").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#goalColorPicker .color-opt").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById("goalSelectedColor").value = btn.dataset.color;
    });
  });

  document.getElementById("goalForm").addEventListener("submit", e => {
    e.preventDefault();
    const editId = document.getElementById("goalEditId").value;
    const name = document.getElementById("goalName").value.trim();
    const targetAmount = parseSmartAmount(document.getElementById("goalTargetAmount").value, "k");
    const icon = document.getElementById("goalSelectedIcon").value || "🎯";
    const color = document.getElementById("goalSelectedColor").value || "#3b82f6";
    const deadline = document.getElementById("goalDeadline").value;
    const note = document.getElementById("goalNote").value.trim();

    if (!name || targetAmount <= 0) {
      showToast("Vui lòng nhập tên và số tiền mục tiêu hợp lệ!", "error");
      return;
    }

    if (editId) {
      const g = state.goals.find(item => item.id === editId);
      const currentAmt = parseSmartAmount(document.getElementById("goalCurrentAmount").value, "k");
      if (g) {
        g.name = name;
        g.targetAmount = targetAmount;
        g.currentAmount = Math.max(0, currentAmt);
        g.savedFromWallets = Math.min(g.savedFromWallets || 0, g.currentAmount);
        g.icon = icon;
        g.color = color;
        g.deadline = deadline;
        g.note = note;
      }
    } else {
      const initialSaved = Math.max(0, parseSmartAmount(document.getElementById("goalCurrentAmount").value, "k") || 0);
      const includeInNetWorth = Boolean(document.getElementById("goalIncludeNetWorth")?.checked);
      state.goals.push({
        id: "g_" + Date.now(),
        name,
        targetAmount,
        currentAmount: initialSaved,
        savedFromWallets: 0,
        includeInNetWorth,
        icon,
        color,
        deadline,
        note
      });
      syncPriorityOrder();
    }

    saveState();
    renderAll();
    document.getElementById("goalModal").classList.add("hidden");
  });

  // Goal Action Modal (Deposit / Withdraw)
  document.getElementById("closeGoalActionBtn").addEventListener("click", () => document.getElementById("goalActionModal").classList.add("hidden"));
  document.getElementById("cancelGoalActionBtn").addEventListener("click", () => document.getElementById("goalActionModal").classList.add("hidden"));

  document.querySelectorAll("#goalActionTypeSegment .seg-btn").forEach(btn => {
    btn.addEventListener("click", () => updateGoalActionLabels(btn.dataset.action));
  });

  document.querySelectorAll('input[name="goalWalletMode"]').forEach(radio => {
    radio.addEventListener("change", () => {
      document.getElementById("goalActionWalletGroup").classList.toggle("hidden", radio.value === "independent");
    });
  });

  document.querySelectorAll(".quick-goal-amt").forEach(btn => {
    btn.addEventListener("click", () => {
      const input = document.getElementById("goalActionAmount");
      input.value = btn.dataset.val;
      const parsed = parseSmartAmount(btn.dataset.val, "k");
      document.getElementById("goalActionPreview").querySelector("strong").textContent = `${formatCurrency(parsed)} ${readMoneyVietnamese(parsed)}`.trim();
    });
  });

  document.getElementById("goalActionForm").addEventListener("submit", e => {
    e.preventDefault();
    const goalId = document.getElementById("goalActionId").value;
    const actionType = document.getElementById("goalActionType").value;
    const amount = parseSmartAmount(document.getElementById("goalActionAmount").value, "k");
    const mode = document.querySelector('input[name="goalWalletMode"]:checked').value;
    const walletId = document.getElementById("goalActionWallet").value;
    const note = document.getElementById("goalActionNote").value.trim();

    if (!amount || amount <= 0) { showToast("Vui lòng nhập số tiền hợp lệ!", "error"); return; }
    const g = state.goals.find(item => item.id === goalId);
    if (!g) return;

    const useWallet = mode === "wallet";
    if (actionType === "CONTRIBUTE") {
      g.currentAmount += amount;
      if (useWallet) g.savedFromWallets += amount;
      state.transactions.unshift({
        id: "tx_" + Date.now(),
        type: "GOAL_CONTRIBUTE",
        amount,
        goalId,
        walletId: useWallet ? walletId : null,
        deductWallet: useWallet,
        date: getTodayStr(0),
        note: note || `Nạp mục tiêu ${g.name}`,
        createdAt: Date.now()
      });
    } else {
      if (amount > g.currentAmount) {
        showToast(`Số tiền rút vượt quá số hiện có (${formatCurrency(g.currentAmount)})!`, "error");
        return;
      }
      g.currentAmount -= amount;
      if (useWallet) {
        g.savedFromWallets = Math.max(0, g.savedFromWallets - amount);
      }
      state.transactions.unshift({
        id: "tx_" + Date.now(),
        type: "GOAL_WITHDRAW",
        amount,
        goalId,
        walletId: useWallet ? walletId : null,
        returnToWallet: useWallet,
        date: getTodayStr(0),
        note: note || `Rút từ mục tiêu ${g.name}`,
        createdAt: Date.now()
      });
    }

    saveState();
    renderAll();
    document.getElementById("goalActionModal").classList.add("hidden");
  });

  // Plan Filter & Completed Toggle
  document.querySelectorAll("#planFilterSegment .seg-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#planFilterSegment .seg-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      state.planFilter = btn.dataset.filter;
      renderPlanTab();
    });
  });

  document.getElementById("completedToggleBtn").addEventListener("click", () => {
    const list = document.getElementById("completedPlanList");
    const chevron = document.getElementById("completedChevron");
    list.classList.toggle("hidden");
    chevron.textContent = list.classList.contains("hidden") ? "▾" : "▴";
  });

  // Budget Modal
  document.getElementById("closeBudgetModalBtn").addEventListener("click", () => document.getElementById("budgetModal").classList.add("hidden"));
  document.getElementById("cancelBudgetBtn").addEventListener("click", () => document.getElementById("budgetModal").classList.add("hidden"));
  document.querySelectorAll(".quick-budget-amt").forEach(btn => {
    btn.addEventListener("click", () => {
      const val = btn.dataset.val;
      document.getElementById("budgetInput").value = val;
      const parsed = val === "0" ? 0 : parseSmartAmount(val, "k");
      document.getElementById("budgetPreview").querySelector("strong").textContent = formatCurrency(parsed);
    });
  });
  document.getElementById("budgetForm").addEventListener("submit", e => {
    e.preventDefault();
    const raw = document.getElementById("budgetInput").value.trim();
    state.monthlyBudget = raw === "0" ? 0 : parseSmartAmount(raw, "k");
    saveState();
    renderAll();
    document.getElementById("budgetModal").classList.add("hidden");
  });

  // Category Settings & Modal
  document.querySelectorAll("#catSettingsSegment .seg-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#catSettingsSegment .seg-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      state.catSettingsType = btn.dataset.cattype;
      renderSettingsCategories();
    });
  });
  document.getElementById("btnAddCategory").addEventListener("click", () => {
    document.getElementById("catModalTitle").textContent = "Thêm Danh Mục Mới";
    document.getElementById("catEditIndex").value = "";
    document.getElementById("catEditOldType").value = "";
    document.getElementById("categoryForm").reset();
    document.getElementById("catTypeSelect").disabled = false;
    document.getElementById("catTypeSelect").value = state.catSettingsType;
    document.getElementById("catSelectedIcon").value = "☕";
    document.querySelectorAll("#catIconPicker .icon-opt").forEach((o, i) => o.classList.toggle("active", i === 0));
    document.getElementById("categoryModal").classList.remove("hidden");
  });
  document.getElementById("closeCatModalBtn").addEventListener("click", () => document.getElementById("categoryModal").classList.add("hidden"));
  document.getElementById("cancelCatBtn").addEventListener("click", () => document.getElementById("categoryModal").classList.add("hidden"));
  document.querySelectorAll("#catIconPicker .icon-opt").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#catIconPicker .icon-opt").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById("catSelectedIcon").value = btn.dataset.icon;
    });
  });
  document.getElementById("categoryForm").addEventListener("submit", e => {
    e.preventDefault();
    const editIdxRaw = document.getElementById("catEditIndex").value;
    const oldType = document.getElementById("catEditOldType").value;
    const cType = editIdxRaw !== "" ? oldType : document.getElementById("catTypeSelect").value;
    const name = document.getElementById("catNameInput").value.trim();
    const icon = document.getElementById("catSelectedIcon").value || "📦";
    if (!name) return;

    const list = state.categories[cType];
    if (editIdxRaw !== "") {
      const idx = Number(editIdxRaw);
      const duplicate = list.some((c, i) => i !== idx && c.name.toLowerCase() === name.toLowerCase());
      if (duplicate) {
        showToast("Tên danh mục này đã tồn tại!", "error");
        return;
      }
      const oldName = list[idx]?.name;
      list[idx] = { name, icon };
      if (oldName) {
        state.transactions.forEach(t => {
          if (t.type === cType && t.category === oldName) {
            t.category = name;
            t.categoryIcon = icon;
          }
        });
      }
      showToast("Đã cập nhật danh mục", "success");
    } else {
      if (list.some(c => c.name.toLowerCase() === name.toLowerCase())) {
        showToast("Danh mục này đã tồn tại!", "error");
        return;
      }
      list.push({ name, icon });
      showToast("Đã thêm danh mục", "success");
    }
    saveState();
    renderAll();
    document.getElementById("categoryModal").classList.add("hidden");
  });

  // Receivable Modal & 1-Tap Pay Full
  document.getElementById("addReceivableBtn").addEventListener("click", openNewReceivableModal);
  document.getElementById("btnManageAddReceivable").addEventListener("click", openNewReceivableModal);
  document.getElementById("closeReceivableModalBtn").addEventListener("click", () => document.getElementById("receivableModal").classList.add("hidden"));
  document.getElementById("cancelReceivableBtn").addEventListener("click", () => document.getElementById("receivableModal").classList.add("hidden"));
  document.getElementById("deleteReceivableBtn").addEventListener("click", () => {
    const recId = document.getElementById("receivableEditId").value;
    if (recId) deleteReceivable(recId);
  });
  bindSmartPreview("receivableAmount", "receivableAmountPreview");
  bindSmartPreview("receivableOriginalAmount", "receivableOriginalPreview");
  document.getElementById("receivableForm").addEventListener("submit", e => {
    e.preventDefault();
    const editId = document.getElementById("receivableEditId").value;
    const name = document.getElementById("receivableName").value.trim();
    const amount = parseSmartAmount(document.getElementById("receivableAmount").value, "k");
    const note = document.getElementById("receivableNote").value.trim();
    if (!name) return;

    if (editId) {
      const r = state.receivables.find(item => item.id === editId);
      if (r) {
        r.name = name;
        r.amount = amount;
        const origInput = parseSmartAmount(document.getElementById("receivableOriginalAmount").value, "k");
        r.originalAmount = Math.max(amount, origInput || r.originalAmount || amount);
        r.note = note;
      }
    } else {
      state.receivables.push({
        id: "rec_" + Date.now(),
        name,
        amount,
        originalAmount: amount,
        note,
        icon: "svg:user",
        createdAt: Date.now()
      });
    }
    saveState();
    renderAll();
    document.getElementById("receivableModal").classList.add("hidden");
    showToast("Đã lưu khoản cho mượn", "success");
  });

  const payFullBtn = document.getElementById("btnFriendPayFull");
  if (payFullBtn) {
    payFullBtn.addEventListener("click", () => {
      const recId = document.getElementById("txRepayTarget")?.value;
      const rec = state.receivables.find(r => r.id === recId);
      if (!rec || rec.amount <= 0) {
        showToast("Chưa có khoản thiếu hợp lệ!", "error");
        return;
      }
      if (rec.amount % 1000 === 0) {
        setUnitMode("k");
        document.getElementById("txAmount").value = rec.amount / 1000;
      } else {
        setUnitMode("vnd");
        document.getElementById("txAmount").value = rec.amount;
      }
      document.getElementById("previewAmountText").textContent = `${formatCurrency(rec.amount)} ${readMoneyVietnamese(rec.amount)}`.trim();
    });
  }

  // Settings Accordion
  document.querySelectorAll(".acc-trigger").forEach(btn => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".acc-item");
      const willOpen = !item.classList.contains("open");
      document.querySelectorAll(".acc-item").forEach(el => {
        el.classList.remove("open");
        el.querySelector(".acc-trigger")?.setAttribute("aria-expanded", "false");
      });
      if (willOpen) {
        item.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  // Filters & Reports
  document.getElementById("searchInput").addEventListener("input", renderAllTransactions);
  document.getElementById("filterWallet").addEventListener("change", renderAllTransactions);
  document.getElementById("filterType").addEventListener("change", renderAllTransactions);
  document.getElementById("prevMonthBtn").addEventListener("click", () => {
    state.reportDate.setMonth(state.reportDate.getMonth() - 1);
    renderReports();
  });
  document.getElementById("nextMonthBtn").addEventListener("click", () => {
    state.reportDate.setMonth(state.reportDate.getMonth() + 1);
    renderReports();
  });
  document.getElementById("prevQuarterYearBtn").addEventListener("click", () => {
    state.quarterYear -= 1;
    drawQuarterlyBarChart();
  });
  document.getElementById("nextQuarterYearBtn").addEventListener("click", () => {
    state.quarterYear += 1;
    drawQuarterlyBarChart();
  });

  // Theme & Preset Manager (in Settings)
  const themeBtn = document.getElementById("themeToggleBtn");
  const PRESET_LABELS = {
    "mb-emerald": "MB Xanh Ngọc",
    "mb-blue": "MB Xanh Dương",
    "minimal-light": "Tối Giản Sáng",
    "dark-oled": "Dark Galaxy"
  };
  const applyThemeUI = (theme, preset) => {
    document.body.setAttribute("data-theme", theme);
    document.body.setAttribute("data-preset", preset);
    localStorage.setItem(THEME_KEY, theme);
    localStorage.setItem(PRESET_KEY, preset);
    if (themeBtn) themeBtn.textContent = theme === "light" ? "🌙 Chế độ tối" : "☀️ Chế độ sáng";
    const themeSub = document.getElementById("accThemeSub");
    if (themeSub) themeSub.textContent = PRESET_LABELS[preset] || "MB Xanh Ngọc";
    document.querySelectorAll("#themePresetGrid .theme-option").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.preset === preset);
    });
    if (state.currentTab === "tab-reports") renderReports();
  };

  const savedTheme = localStorage.getItem(THEME_KEY) || "light";
  const savedPreset = localStorage.getItem(PRESET_KEY) || "mb-emerald";
  applyThemeUI(savedTheme, savedPreset);

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const cur = document.body.getAttribute("data-theme");
      const next = cur === "light" ? "dark" : "light";
      const curPreset = document.body.getAttribute("data-preset") || "mb-emerald";
      const nextPreset = next === "dark" ? "dark-oled" : (curPreset === "dark-oled" ? "mb-emerald" : curPreset);
      applyThemeUI(next, nextPreset);
    });
  }

  document.querySelectorAll("#themePresetGrid .theme-option").forEach(btn => {
    btn.addEventListener("click", () => {
      const preset = btn.dataset.preset;
      const theme = preset === "dark-oled" ? "dark" : "light";
      applyThemeUI(theme, preset);
    });
  });

  // Backup / Export
  document.getElementById("exportJsonBtn").addEventListener("click", exportJsonData);
  document.getElementById("importJsonInput").addEventListener("change", importJsonData);
  document.getElementById("exportCsvBtn").addEventListener("click", exportCsvData);
  document.getElementById("resetDataBtn").addEventListener("click", resetAllData);

  // Google Drive Sync listeners
  initDriveSyncListeners();

  // Net Worth (?) tooltip popover
  const infoBtn = document.getElementById("netWorthInfoBtn");
  const infoPop = document.getElementById("netWorthPopover");
  if (infoBtn && infoPop) {
    infoBtn.addEventListener("click", e => {
      e.stopPropagation();
      infoPop.classList.toggle("hidden");
    });
    document.addEventListener("click", e => {
      if (!infoPop.classList.contains("hidden") && !infoPop.contains(e.target) && e.target !== infoBtn) {
        infoPop.classList.add("hidden");
      }
    });
  }

  // Backdrop click & Android/Browser Back button closes open modals
  initModalDismissHandlers();
}

function initModalDismissHandlers() {
  const overlays = Array.from(document.querySelectorAll(".modal-overlay"));
  let suppressPop = false;
  let closingViaPop = false;

  overlays.forEach(overlay => {
    overlay.addEventListener("click", e => {
      if (e.target === overlay) {
        overlay.classList.add("hidden");
      }
    });

    const observer = new MutationObserver(() => {
      const isOpen = !overlay.classList.contains("hidden");
      if (isOpen) {
        if (!history.state || history.state.modalId !== overlay.id) {
          history.pushState({ modalId: overlay.id }, "");
        }
      } else if (!closingViaPop && history.state && history.state.modalId === overlay.id) {
        suppressPop = true;
        history.back();
      }
    });
    observer.observe(overlay, { attributes: true, attributeFilter: ["class"] });
  });

  window.addEventListener("popstate", () => {
    if (suppressPop) {
      suppressPop = false;
      return;
    }
    const openOverlays = overlays.filter(o => !o.classList.contains("hidden"));
    if (openOverlays.length > 0) {
      closingViaPop = true;
      openOverlays[openOverlays.length - 1].classList.add("hidden");
      closingViaPop = false;
      return;
    }
    if (state.currentTab === "tab-settings") {
      switchTab(state.previousTab || "tab-dashboard");
    }
  });

  // Hide bottom nav & FAB when mobile virtual keyboard opens (fixes Android WebView overlap)
  const isTextInput = el => el && (el.tagName === "TEXTAREA" || (el.tagName === "INPUT" && !["checkbox", "radio", "file", "date"].includes(el.type)));
  document.addEventListener("focusin", e => {
    if (isTextInput(e.target)) document.body.classList.add("keyboard-open");
  });
  document.addEventListener("focusout", () => {
    setTimeout(() => {
      if (!isTextInput(document.activeElement)) {
        document.body.classList.remove("keyboard-open");
      }
    }, 120);
  });
}

// ==========================================
// EXPORT / IMPORT / RESET
// ==========================================
async function shareOrDownloadFile(contentStr, fileName, mimeType) {
  const blob = new Blob([contentStr], { type: mimeType });
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  if (isMobile && navigator.canShare && typeof File !== "undefined") {
    try {
      const file = new File([blob], fileName, { type: mimeType });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({ title: fileName, text: "Sao lưu Sổ Chi Tiêu", files: [file] });
        return;
      }
    } catch (err) {
      if (err && err.name === "AbortError") return;
    }
  }
  const url = URL.createObjectURL(blob);
  const dl = document.createElement("a");
  dl.href = url;
  dl.download = fileName;
  document.body.appendChild(dl);
  dl.click();
  document.body.removeChild(dl);
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

function exportJsonData() {
  const payload = { version: "2.0.0", exportDate: new Date().toISOString(), ...getPersistPayload() };
  shareOrDownloadFile(JSON.stringify(payload, null, 2), `SoChiTieu_Backup_${getTodayStr(0)}.json`, "application/json;charset=utf-8");
}

function importJsonData(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = event => {
    try {
      const parsed = JSON.parse(event.target.result);
      if (parsed.wallets && parsed.transactions) {
        normalizeState(parsed);
        saveState();
        renderAll();
        showToast("Khôi phục dữ liệu thành công!", "success");
      } else {
        showToast("File JSON không đúng định dạng Sổ Chi Tiêu!", "error");
      }
    } catch (err) {
      showToast("Lỗi đọc file JSON: " + err.message, "error");
    }
  };
  reader.readAsText(file);
}

function exportCsvData() {
  if (state.transactions.length === 0) {
    showToast("Chưa có giao dịch nào để xuất!", "error");
    return;
  }
  let csv = "\uFEFFNgày,Loại,Danh mục/Nội dung,Ví/Khoản mục,Số tiền (VNĐ),Ghi chú\n";
  state.transactions.forEach(tx => {
    let typeName = tx.type;
    let detail = tx.category || "";
    let walletInfo = "";
    if (tx.type === "EXPENSE") {
      typeName = "Chi tiêu";
      walletInfo = state.wallets.find(w => w.id === tx.walletId)?.name || "";
    } else if (tx.type === "INCOME") {
      typeName = "Thu nhập";
      walletInfo = state.wallets.find(w => w.id === tx.walletId)?.name || "";
    } else if (tx.type === "TRANSFER") {
      typeName = "Chuyển ví";
      const from = state.wallets.find(w => w.id === tx.fromWalletId)?.name || "";
      const to = state.wallets.find(w => w.id === tx.toWalletId)?.name || "";
      walletInfo = `${from} -> ${to}`;
    } else if (tx.type === "PAY_DEBT") {
      typeName = "Trả nợ";
      detail = state.debts.find(d => d.id === tx.debtId)?.name || "Trả nợ";
      walletInfo = state.wallets.find(w => w.id === tx.walletId)?.name || "";
    } else if (tx.type === "BORROW") {
      typeName = "Vay thêm";
      detail = state.debts.find(d => d.id === tx.debtId)?.name || "Vay thêm";
      walletInfo = state.wallets.find(w => w.id === tx.walletId)?.name || "";
    } else if (tx.type === "GOAL_CONTRIBUTE") {
      typeName = "Nạp mục tiêu";
      detail = state.goals.find(g => g.id === tx.goalId)?.name || "Mục tiêu";
      walletInfo = tx.deductWallet !== false ? (state.wallets.find(w => w.id === tx.walletId)?.name || "") : "Độc lập";
    } else if (tx.type === "GOAL_WITHDRAW") {
      typeName = "Rút mục tiêu";
      detail = state.goals.find(g => g.id === tx.goalId)?.name || "Mục tiêu";
      walletInfo = tx.returnToWallet !== false ? (state.wallets.find(w => w.id === tx.walletId)?.name || "") : "Độc lập";
    }
    const note = (tx.note || "").replace(/"/g, '""');
    csv += `"${tx.date}","${typeName}","${detail}","${walletInfo}","${tx.amount}","${note}"\n`;
  });
  shareOrDownloadFile(csv, `SoChiTieu_BaoCao_${getTodayStr(0)}.csv`, "text/csv;charset=utf-8");
}

async function resetAllData() {
  if (await showConfirm("Đặt lại dữ liệu", "Xóa toàn bộ giao dịch, mục tiêu, nợ và đặt lại mặc định?", "Đặt lại", true)) {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem("SO_CHI_TIEU_MULTI_WALLET_V1");
    clearIDB().then(() => {
      loadState();
      renderAll();
      showToast("Đã đặt lại dữ liệu mặc định", "success");
    });
  }
}

// ==========================================
// GOOGLE DRIVE SYNC (2 NGÀY/LẦN QUA APPS SCRIPT)
// ==========================================
const GAS_TEMPLATE_CODE = `const SECRET_PIN = "1234";
const BACKUP_FOLDER_NAME = "SoChiTieu_Backups";
const MAX_BACKUPS_TO_KEEP = 5;

function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : "{}";
    const req = JSON.parse(raw);
    if (!req || String(req.pin || "") !== String(SECRET_PIN)) {
      return jsonResponse({ ok: false, error: "Sai mã PIN bảo mật!" });
    }
    const folder = getOrCreateBackupFolder();
    const action = req.action || "backup";
    if (action === "backup") {
      const now = new Date();
      const stamp = Utilities.formatDate(now, "Asia/Ho_Chi_Minh", "yyyyMMdd_HHmmss");
      const fileName = "so_chi_tieu_backup_" + stamp + ".json";
      const file = folder.createFile(fileName, JSON.stringify(req.payload, null, 2), MimeType.PLAIN_TEXT);
      pruneOldBackups(folder, MAX_BACKUPS_TO_KEEP);
      return jsonResponse({ ok: true, fileId: file.getId(), fileName: fileName, syncedAt: now.getTime() });
    }
    if (action === "list") {
      return jsonResponse({ ok: true, files: listBackupFiles(folder) });
    }
    if (action === "restore") {
      const file = DriveApp.getFileById(String(req.fileId || ""));
      return jsonResponse({ ok: true, fileName: file.getName(), payload: JSON.parse(file.getBlob().getDataAsString("UTF-8")) });
    }
    return jsonResponse({ ok: false, error: "Hành động không hợp lệ." });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}
function getOrCreateBackupFolder() {
  const folders = DriveApp.getFoldersByName(BACKUP_FOLDER_NAME);
  return folders.hasNext() ? folders.next() : DriveApp.createFolder(BACKUP_FOLDER_NAME);
}
function listBackupFiles(folder) {
  const iter = folder.getFiles(), list = [];
  while (iter.hasNext()) {
    const f = iter.next();
    if (!f.isTrashed() && f.getName().endsWith(".json")) {
      list.push({ id: f.getId(), name: f.getName(), updatedAt: f.getLastUpdated().getTime(), size: f.getSize() });
    }
  }
  return list.sort((a, b) => b.updatedAt - a.updatedAt).slice(0, MAX_BACKUPS_TO_KEEP);
}
function pruneOldBackups(folder, maxKeep) {
  const iter = folder.getFiles(), list = [];
  while (iter.hasNext()) {
    const f = iter.next();
    if (!f.isTrashed() && f.getName().endsWith(".json")) list.push({ file: f, updatedAt: f.getLastUpdated().getTime() });
  }
  list.sort((a, b) => b.updatedAt - a.updatedAt);
  for (let i = maxKeep; i < list.length; i++) list[i].file.setTrashed(true);
}
function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}`;

function loadDriveConfig() {
  try {
    const raw = localStorage.getItem(DRIVE_SYNC_KEY);
    if (raw) return { enabled: false, scriptUrl: "", pin: "", lastSyncAt: 0, ...JSON.parse(raw) };
  } catch (e) {}
  return { enabled: false, scriptUrl: "", pin: "", lastSyncAt: 0 };
}

function saveDriveConfig(cfg) {
  localStorage.setItem(DRIVE_SYNC_KEY, JSON.stringify(cfg));
  updateDriveSyncUI();
}

function formatSyncTime(ts) {
  if (!ts) return "Chưa sao lưu";
  const d = new Date(ts);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const mi = String(d.getMinutes()).padStart(2, "0");
  return `${dd}/${mm} ${hh}:${mi}`;
}

function updateDriveSyncUI() {
  const cfg = loadDriveConfig();
  const toggleEl = document.getElementById("driveAutoSyncToggle");
  const urlEl = document.getElementById("driveScriptUrl");
  const pinEl = document.getElementById("driveScriptPin");
  const summaryEl = document.getElementById("settingsSyncSummary");
  const accSubEl = document.getElementById("accDriveSub");

  if (toggleEl) toggleEl.checked = !!cfg.enabled;
  if (urlEl && document.activeElement !== urlEl) urlEl.value = cfg.scriptUrl || "";
  if (pinEl && document.activeElement !== pinEl) pinEl.value = cfg.pin || "";

  const statusText = cfg.enabled && cfg.scriptUrl
    ? `Drive: Bật (${formatSyncTime(cfg.lastSyncAt)})`
    : "Drive: Chưa bật";
  if (summaryEl) summaryEl.textContent = `Offline trên máy • ${statusText}`;
  if (accSubEl) accSubEl.textContent = cfg.lastSyncAt
    ? `Lần cuối: ${formatSyncTime(cfg.lastSyncAt)} • Giữ 5 bản`
    : "Tự sao lưu 2 ngày/lần • Giữ 5 bản";
}

async function callDriveScript(bodyObj) {
  const cfg = loadDriveConfig();
  if (!cfg.scriptUrl) throw new Error("Chưa nhập Link Web App Google Apps Script!");
  const res = await fetch(cfg.scriptUrl, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ ...bodyObj, pin: cfg.pin || "" })
  });
  const data = await res.json();
  if (!data || !data.ok) {
    throw new Error((data && data.error) || "Lỗi kết nối Google Drive");
  }
  return data;
}

async function syncToDrive(silent = false) {
  const cfg = loadDriveConfig();
  if (!cfg.scriptUrl) {
    if (!silent) showToast("Vui lòng nhập Link Web App và lưu cấu hình trước!", "error");
    return false;
  }
  if (!navigator.onLine) {
    if (!silent) showToast("Thiết bị đang offline, sẽ đồng bộ khi có mạng.", "info");
    return false;
  }
  try {
    if (!silent) showToast("Đang sao lưu lên Google Drive...", "info");
    const res = await callDriveScript({ action: "backup", payload: getPersistPayload() });
    cfg.lastSyncAt = res.syncedAt || Date.now();
    saveDriveConfig(cfg);
    if (!silent) showToast("Đã sao lưu lên Google Drive!", "success");
    return true;
  } catch (err) {
    if (!silent) showToast(err.message || "Không thể đồng bộ Google Drive", "error");
    return false;
  }
}

async function openDriveRestoreModal() {
  const cfg = loadDriveConfig();
  if (!cfg.scriptUrl) {
    showToast("Vui lòng nhập Link Web App trước!", "error");
    return;
  }
  const modal = document.getElementById("driveRestoreModal");
  const listEl = document.getElementById("driveBackupsList");
  listEl.innerHTML = `<div style="font-size:13px; color:var(--text-secondary); padding:8px 0;">Đang tải danh sách bản sao lưu từ Drive...</div>`;
  modal.classList.remove("hidden");

  try {
    const res = await callDriveScript({ action: "list" });
    const files = res.files || [];
    if (files.length === 0) {
      listEl.innerHTML = `<div style="font-size:13px; color:var(--text-secondary);">Chưa có bản sao lưu nào trên Google Drive.</div>`;
      return;
    }
    listEl.innerHTML = "";
    files.forEach(f => {
      const kb = Math.max(1, Math.round((f.size || 0) / 1024));
      const row = document.createElement("div");
      row.className = "settings-item";
      row.innerHTML = `
        <div>
          <strong>${escapeHtml(f.name)}</strong>
          <div style="font-size:12px; color:var(--text-secondary);">${formatSyncTime(f.updatedAt)} • ${kb} KB</div>
        </div>
        <button type="button" class="btn-primary-sm">Khôi phục</button>
      `;
      row.querySelector("button").addEventListener("click", async () => {
        if (await showConfirm("Khôi phục từ Drive", `Khôi phục dữ liệu từ "${f.name}"? Dữ liệu hiện tại trên máy sẽ được thay thế.`, "Khôi phục", true)) {
          try {
            showToast("Đang tải bản sao lưu...", "info");
            const r = await callDriveScript({ action: "restore", fileId: f.id });
            if (r.payload && r.payload.wallets) {
              normalizeState(r.payload);
              saveState();
              renderAll();
              modal.classList.add("hidden");
              showToast("Đã khôi phục dữ liệu từ Drive!", "success");
            } else {
              showToast("File sao lưu không hợp lệ!", "error");
            }
          } catch (err) {
            showToast(err.message || "Lỗi khôi phục từ Drive", "error");
          }
        }
      });
      listEl.appendChild(row);
    });
  } catch (err) {
    listEl.innerHTML = `<div style="font-size:13px; color:var(--accent-red);">${escapeHtml(err.message || "Không thể kết nối Drive")}</div>`;
  }
}

function maybeAutoDriveSync() {
  const cfg = loadDriveConfig();
  if (!cfg.enabled || !cfg.scriptUrl || !navigator.onLine) return;
  if (Date.now() - (cfg.lastSyncAt || 0) >= AUTO_SYNC_INTERVAL_MS) {
    syncToDrive(true);
  }
}

function initDriveSyncListeners() {
  updateDriveSyncUI();

  const saveBtn = document.getElementById("saveDriveConfigBtn");
  const syncNowBtn = document.getElementById("syncDriveNowBtn");
  const restoreBtn = document.getElementById("openDriveRestoreBtn");
  const toggleEl = document.getElementById("driveAutoSyncToggle");
  const copyBtn = document.getElementById("copyGasScriptBtn");

  if (saveBtn) {
    saveBtn.addEventListener("click", () => {
      const cfg = loadDriveConfig();
      cfg.enabled = !!toggleEl?.checked;
      cfg.scriptUrl = (document.getElementById("driveScriptUrl")?.value || "").trim();
      cfg.pin = (document.getElementById("driveScriptPin")?.value || "").trim();
      saveDriveConfig(cfg);
      showToast("Đã lưu cấu hình Google Drive", "success");
    });
  }

  if (toggleEl) {
    toggleEl.addEventListener("change", () => {
      const cfg = loadDriveConfig();
      cfg.enabled = toggleEl.checked;
      cfg.scriptUrl = (document.getElementById("driveScriptUrl")?.value || "").trim();
      cfg.pin = (document.getElementById("driveScriptPin")?.value || "").trim();
      saveDriveConfig(cfg);
    });
  }

  if (syncNowBtn) syncNowBtn.addEventListener("click", () => syncToDrive(false));
  if (restoreBtn) restoreBtn.addEventListener("click", openDriveRestoreModal);

  const closeRestore = () => document.getElementById("driveRestoreModal")?.classList.add("hidden");
  document.getElementById("closeDriveRestoreBtn")?.addEventListener("click", closeRestore);
  document.getElementById("cancelDriveRestoreBtn")?.addEventListener("click", closeRestore);

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(GAS_TEMPLATE_CODE);
        } else {
          const ta = document.createElement("textarea");
          ta.value = GAS_TEMPLATE_CODE;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          ta.remove();
        }
        showToast("Đã copy mã Google Apps Script!", "success");
      } catch (e) {
        showToast("Không thể tự copy, hãy lấy từ file google_drive_sync_script.gs", "error");
      }
    });
  }

  window.addEventListener("online", () => maybeAutoDriveSync());

  const checkUpdBtn = document.getElementById("checkAppUpdateBtn");
  if (checkUpdBtn) {
    checkUpdBtn.addEventListener("click", () => checkAppUpdate(true));
  }
}

function compareVersions(a, b) {
  const pa = String(a || "0").split(".").map(n => parseInt(n, 10) || 0);
  const pb = String(b || "0").split(".").map(n => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const diff = (pa[i] || 0) - (pb[i] || 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

async function checkAppUpdate(manual = false) {
  if (!navigator.onLine) {
    if (manual) showToast("Thiết bị đang offline, không thể kiểm tra bản mới.", "info");
    return;
  }
  try {
    if (manual) showToast("Đang kiểm tra phiên bản mới...", "info");
    const res = await fetch(`${VERSION_CHECK_URL}?t=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const info = await res.json();
    if (!info || !info.version) throw new Error("Dữ liệu phiên bản không hợp lệ");

    if (compareVersions(info.version, APP_VERSION) > 0) {
      if (!manual && localStorage.getItem(SKIP_VERSION_KEY) === info.version) return;
      const msg = `Phiên bản mới v${info.version} đã sẵn sàng (bạn đang dùng v${APP_VERSION}).\n${info.notes || ""}`;
      if (await showConfirm("Có bản cập nhật mới", msg, "Tải cập nhật", false)) {
        const targetUrl = info.apkUrl || "https://github.com/ltai6961-cloud/PakePlus-Android/releases";
        window.open(targetUrl, "_blank", "noopener");
      } else if (!manual) {
        localStorage.setItem(SKIP_VERSION_KEY, info.version);
      }
    } else if (manual) {
      showToast(`Bạn đang dùng bản mới nhất (v${APP_VERSION})`, "success");
    }
  } catch (err) {
    if (manual) showToast("Chưa kiểm tra được bản cập nhật lúc này.", "error");
  }
}

if ("serviceWorker" in navigator && /^https?:$/i.test(window.location.protocol) && !window.location.hostname.includes("tauri")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

document.addEventListener("DOMContentLoaded", () => {
  hydrateSvgPickers();
  loadState();
  initEventListeners();
  renderAll();
  setTimeout(maybeAutoDriveSync, 2500);
  if (!/^https?:$/i.test(window.location.protocol)) {
    setTimeout(() => checkAppUpdate(false), 4000);
  }
});
