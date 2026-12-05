/* =====================================================================
   FIREBASE REALTIME DATABASE CONFIG (FOR LIVE MULTI-DEVICE SYNC)
   ---------------------------------------------------------------------
   Paste your firebaseConfig values from Firebase Console below.
   - While placeholders remain, the app works offline via localStorage.
   - Once filled in and redeployed to Vercel, orders, OTPs, favourites,
     and stock updates sync LIVE across all phones & laptops!
   ===================================================================== */
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyAySZnvwIkJIxD-Aw3HvKCY2rv11mGrg4I",
  authDomain: "preplate-e7354.firebaseapp.com",
  databaseURL: "https://preplate-e7354-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "preplate-e7354",
  storageBucket: "preplate-e7354.firebasestorage.app",
  messagingSenderId: "60770973123",
  appId: "1:60770973123:web:ef4d0b971278fa14cef976"
};

/* =====================================================================
   0. ACTION-SPECIFIC SOUND EFFECTS ENGINE (Web Audio API)
   - Cheerful sparkle for adding favourites
   - Sad descending sigh for removing favourites
   - Distinct sounds for cart, compare, smart pick, tabs, payment,
     cancellations, errors, stock toggles, and admin kitchen actions
   ===================================================================== */
const SoundFX = (() => {
  let ctx = null;
  let enabled = true;

  function getCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume();
    }
    return ctx;
  }

  function tone(freq, startOffset, duration, type = 'sine', volume = 0.14, endFreq = null) {
    if (!enabled) return;
    const ac = getCtx();
    if (!ac) return;
    const now = ac.currentTime + startOffset;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    isEnabled: () => enabled,
    toggle() {
      enabled = !enabled;
      if (enabled) this.playTab();
      return enabled;
    },

    // Cheerful ascending sparkle chime when adding to Favourites ❤️
    playFavAdd() {
      tone(523.25, 0.00, 0.12, 'triangle', 0.16);
      tone(659.25, 0.07, 0.12, 'triangle', 0.16);
      tone(783.99, 0.14, 0.14, 'triangle', 0.18);
      tone(1046.50, 0.21, 0.24, 'sine', 0.18);
    },

    // Sad descending minor sigh when removing from Favourites 💔
    playFavRemove() {
      tone(392.00, 0.00, 0.16, 'sine', 0.14, 349.23);
      tone(311.13, 0.14, 0.18, 'sine', 0.13, 293.66);
      tone(261.63, 0.28, 0.30, 'triangle', 0.12, 220.00);
    },

    // Bubbly upward pop when adding item to Cart 🛒
    playAddCart() {
      tone(440, 0.00, 0.07, 'sine', 0.14, 660);
      tone(660, 0.06, 0.10, 'triangle', 0.15, 880);
    },

    // Soft downward plop when removing/decrementing from Cart
    playRemoveCart() {
      tone(380, 0.00, 0.09, 'sine', 0.12, 240);
    },

    // Crisp balanced scale ding for adding to Compare ⚖️
    playCompareAdd() {
      tone(587.33, 0.00, 0.09, 'triangle', 0.13);
      tone(880.00, 0.07, 0.14, 'sine', 0.14);
    },

    // Soft drop when removing/clearing Compare
    playCompareRemove() {
      tone(520, 0.00, 0.08, 'sine', 0.11, 340);
    },

    // Magical harp shimmer for Smart Dish Suggestion ✨
    playSmartPick() {
      const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5];
      notes.forEach((n, idx) => {
        tone(n, idx * 0.055, 0.18, 'sine', 0.13);
      });
    },

    // Soft crisp wooden click for switching tabs / filters
    playTab() {
      tone(540, 0.00, 0.045, 'triangle', 0.10, 620);
    },

    // Playful bubble tap for selecting a food category
    playCategory() {
      tone(640, 0.00, 0.05, 'sine', 0.11, 790);
    },

    // Smooth checkout chime when opening Payment screen / UPI modal 💳
    playPaymentOpen() {
      tone(493.88, 0.00, 0.09, 'sine', 0.13);
      tone(739.99, 0.08, 0.15, 'triangle', 0.14);
    },

    // Celebratory fanfare when Order is placed 🎉
    playOrderPlaced() {
      tone(523.25, 0.00, 0.11, 'triangle', 0.16);
      tone(659.25, 0.09, 0.11, 'triangle', 0.16);
      tone(783.99, 0.18, 0.12, 'triangle', 0.16);
      tone(1046.50, 0.27, 0.32, 'sine', 0.18);
    },

    // Sad / solemn drop when Student cancels an order ❌
    playCancel() {
      tone(330, 0.00, 0.14, 'triangle', 0.14, 290);
      tone(246.94, 0.14, 0.24, 'sine', 0.13, 185);
    },

    // Short warning buzz for invalid PRN, compare limit, invalid OTP, etc. ⚠️
    playError() {
      tone(195, 0.00, 0.10, 'sawtooth', 0.10, 170);
      tone(165, 0.12, 0.14, 'sawtooth', 0.10, 135);
    },

    // Warm greeting jingle for Student / Admin login 🚀
    playLogin() {
      tone(440.00, 0.00, 0.09, 'triangle', 0.14);
      tone(554.37, 0.08, 0.09, 'triangle', 0.14);
      tone(659.25, 0.16, 0.18, 'sine', 0.16);
    },

    // Soft swoosh-bloop when switching profile / logging out 🔄
    playLogout() {
      tone(580, 0.00, 0.14, 'sine', 0.11, 280);
    },

    // Admin accepts order: crisp ticket confirmation chime ✅
    playAdminAccept() {
      tone(698.46, 0.00, 0.09, 'triangle', 0.14);
      tone(1046.50, 0.08, 0.16, 'sine', 0.15);
    },

    // Admin starts preparing: energetic double kitchen timer beep 👨‍🍳
    playAdminPrep() {
      tone(587.33, 0.00, 0.08, 'square', 0.07);
      tone(783.99, 0.10, 0.12, 'square', 0.07);
    },

    // Admin marks ready: classic metallic kitchen counter service bell 🔔
    playAdminReady() {
      tone(1318.5, 0.00, 0.45, 'sine', 0.17);
      tone(2637.0, 0.00, 0.30, 'sine', 0.08);
    },

    // Admin verifies OTP & completes handover: cash register cha-ching! 💰
    playAdminComplete() {
      tone(1046.50, 0.00, 0.09, 'triangle', 0.14);
      tone(1318.51, 0.07, 0.09, 'triangle', 0.14);
      tone(2093.00, 0.14, 0.28, 'sine', 0.16);
    },

    // Stock toggle ON (In Stock) 🟢
    playStockIn() {
      tone(420, 0.00, 0.08, 'triangle', 0.13, 680);
    },

    // Stock toggle OFF (Out of Stock) 🔴
    playStockOut() {
      tone(520, 0.00, 0.10, 'triangle', 0.13, 300);
    }
  };
})();

function toggleSound() {
  const isOn = SoundFX.toggle();
  const btn = document.getElementById('sound-toggle-btn');
  if (btn) btn.textContent = isOn ? '🔊' : '🔇';
  showStickerToast(isOn ? '🔊' : '🔇', isOn ? 'Sounds Enabled' : 'Sounds Muted', isOn ? 'Action sound effects are ON!' : 'Sound effects muted.', 'amber');
}

/* =====================================================================
   1. INITIAL CANTEEN MENU DATA (All 18 Categories from PCCOE Canteen Board)
   ===================================================================== */
const CATEGORIES = [
  { id: 'all', name: 'All Items', emoji: '🍽️' },
  { id: 'Veg Sandwiches', name: 'Veg Sandwiches', emoji: '🥪' },
  { id: 'Non-Veg Sandwiches', name: 'Non-Veg Sandwiches', emoji: '🍗' },
  { id: 'Toast', name: 'Toast', emoji: '🍞' },
  { id: 'Veg Burgers', name: 'Veg Burgers', emoji: '🍔' },
  { id: 'Non-Veg Burgers', name: 'Non-Veg Burgers', emoji: '🍖' },
  { id: 'Veg Pizza', name: 'Veg Pizza', emoji: '🍕' },
  { id: 'Non-Veg Pizza', name: 'Non-Veg Pizza', emoji: '🍕' },
  { id: 'Veg Nuggets', name: 'Veg Nuggets', emoji: '🧀' },
  { id: 'Non-Veg Nuggets', name: 'Non-Veg Nuggets', emoji: '🍗' },
  { id: "Momo's", name: "Momo's", emoji: '🥟' },
  { id: 'Egg Products', name: 'Egg Products', emoji: '🍳' },
  { id: 'Indian Food', name: 'Indian Food', emoji: '🥘' },
  { id: 'Maggi', name: 'Maggi', emoji: '🍜' },
  { id: 'Drinks', name: 'Drinks', emoji: '🥤' },
  { id: 'Milk Shakes', name: 'Milk Shakes', emoji: '🥛' },
  { id: 'Hot Products', name: 'Hot Products', emoji: '☕' },
  { id: 'Brownie', name: 'Brownie', emoji: '🍫' },
  { id: 'Special Order On Demand', name: 'Special Order', emoji: '🍛' },
];

// Helper to create menu items cleanly
function mkItem(id, name, category, price, cost, prepTime, review, isVeg, emoji, inStock = true, mealTimes = ['afternoon', 'evening']) {
  return { id, name, category, price, cost, prepTime, review, isVeg, emoji, inStock, mealTimes };
}

const DEFAULT_MENU = [
  // 1. Veg Sandwiches
  mkItem(1, 'Veg Sandwich', 'Veg Sandwiches', 55, 28, 7, 4.5, true, '🥪', true, ['morning', 'afternoon', 'evening']),
  mkItem(2, 'Tadka Sandwich', 'Veg Sandwiches', 55, 30, 8, 4.6, true, '🥪', true, ['afternoon', 'evening']),
  mkItem(3, 'Shezwan Sandwich', 'Veg Sandwiches', 55, 30, 8, 4.7, true, '🌶️', true, ['afternoon', 'evening']),
  mkItem(4, 'Chocolate Sandwich', 'Veg Sandwiches', 60, 32, 7, 4.4, true, '🍫', true, ['evening', 'night']),
  mkItem(5, 'Paneer Sandwich', 'Veg Sandwiches', 75, 42, 10, 4.8, true, '🧀', true, ['afternoon', 'evening']),
  mkItem(6, 'Corn Sandwich', 'Veg Sandwiches', 55, 29, 8, 4.5, true, '🌽', true, ['morning', 'afternoon']),
  mkItem(7, 'Cutlet Sandwich', 'Veg Sandwiches', 70, 38, 10, 4.6, true, '🥪', true, ['afternoon', 'evening']),
  mkItem(8, 'Pizza Sandwich', 'Veg Sandwiches', 75, 42, 11, 4.7, true, '🍕', true, ['afternoon', 'evening', 'night']),

  // 2. Non-Veg Sandwiches
  mkItem(9, 'Chicken Cutlet Sandwich', 'Non-Veg Sandwiches', 90, 52, 12, 4.8, false, '🍗', true, ['afternoon', 'evening']),
  mkItem(10, 'Chicken Shezwan Sandwich', 'Non-Veg Sandwiches', 90, 54, 12, 4.7, false, '🌶️', true, ['afternoon', 'evening']),
  mkItem(11, 'Egg Mayo Sandwich', 'Non-Veg Sandwiches', 70, 38, 9, 4.5, false, '🥚', true, ['morning', 'afternoon']),

  // 3. Toast
  mkItem(12, 'Garlic Toast', 'Toast', 50, 24, 6, 4.6, true, '🧄', true, ['morning', 'evening']),
  mkItem(13, 'Tadka Toast', 'Toast', 50, 25, 7, 4.4, true, '🍞', true, ['morning', 'evening']),
  mkItem(14, 'Bread Butter', 'Toast', 30, 14, 4, 4.3, true, '🧈', true, ['morning']),

  // 4. Veg Burgers
  mkItem(15, 'Aloo Tikki Burger', 'Veg Burgers', 50, 26, 8, 4.6, true, '🍔', true, ['afternoon', 'evening']),
  mkItem(16, 'Herb Chilli Potato Burger', 'Veg Burgers', 60, 32, 9, 4.5, true, '🍔', true, ['afternoon', 'evening']),
  mkItem(17, 'Veg Burger', 'Veg Burgers', 60, 32, 9, 4.4, true, '🍔', true, ['afternoon', 'evening']),
  mkItem(18, 'Shezwan Burger', 'Veg Burgers', 60, 33, 9, 4.7, true, '🌶️', true, ['afternoon', 'evening']),
  mkItem(19, 'Paneer Burger', 'Veg Burgers', 70, 40, 10, 4.8, true, '🧀', true, ['afternoon', 'evening']),

  // 5. Non-Veg Burgers
  mkItem(20, 'Chicken Burger', 'Non-Veg Burgers', 80, 46, 11, 4.7, false, '🍔', true, ['afternoon', 'evening']),
  mkItem(21, 'Chicken Shezwan Burger', 'Non-Veg Burgers', 80, 48, 11, 4.8, false, '🔥', true, ['afternoon', 'evening']),

  // 6. Veg Pizza
  mkItem(22, 'Plain Cheese Pizza', 'Veg Pizza', 90, 48, 14, 4.5, true, '🍕', true, ['afternoon', 'evening', 'night']),
  mkItem(23, 'Veg Cheese Pizza', 'Veg Pizza', 90, 50, 15, 4.7, true, '🍕', true, ['afternoon', 'evening', 'night']),
  mkItem(24, 'Veg Cheese Corn Pizza', 'Veg Pizza', 90, 52, 15, 4.6, true, '🌽', true, ['afternoon', 'evening']),
  mkItem(25, 'Veg Schezwan Cheese Pizza', 'Veg Pizza', 90, 52, 15, 4.7, true, '🍕', true, ['afternoon', 'evening']),
  mkItem(26, 'Veg Paneer Cheese Pizza', 'Veg Pizza', 110, 62, 16, 4.9, true, '🍕', true, ['afternoon', 'evening']),
  mkItem(27, 'Special Creamy Nuts Pizza', 'Veg Pizza', 120, 70, 18, 4.8, true, '🍕', false, ['afternoon', 'evening']),

  // 7. Non-Veg Pizza
  mkItem(28, 'Chicken Cheese Pizza', 'Non-Veg Pizza', 120, 68, 16, 4.8, false, '🍕', true, ['afternoon', 'evening']),
  mkItem(29, 'Chicken Schezwan Pizza', 'Non-Veg Pizza', 130, 74, 17, 4.9, false, '🔥', true, ['afternoon', 'evening']),

  // 8. Veg Nuggets
  mkItem(30, 'Veg Nuggets', 'Veg Nuggets', 60, 32, 8, 4.4, true, '🧆', true, ['evening']),
  mkItem(31, 'Cheese Ball', 'Veg Nuggets', 60, 34, 9, 4.7, true, '🧀', true, ['evening']),
  mkItem(32, 'Veg Cheese Corn Nuggets', 'Veg Nuggets', 60, 34, 9, 4.6, true, '🌽', true, ['evening']),

  // 9. Non-Veg Nuggets
  mkItem(33, 'Chicken Nuggets', 'Non-Veg Nuggets', 80, 46, 10, 4.7, false, '🍗', true, ['evening']),
  mkItem(34, 'Chicken Garlic Fingers', 'Non-Veg Nuggets', 80, 48, 10, 4.6, false, '🍗', true, ['evening']),

  // 10. Momo's
  mkItem(35, "Veg Momo's", "Momo's", 80, 42, 10, 4.8, true, '🥟', true, ['evening', 'night']),
  mkItem(36, "Non-Veg Momo's", "Momo's", 100, 56, 12, 4.9, false, '🥟', true, ['evening', 'night']),

  // 11. Egg Products
  mkItem(37, 'Bread Omelette', 'Egg Products', 60, 32, 8, 4.6, false, '🍳', true, ['morning', 'evening']),
  mkItem(38, 'Bread Bhurji', 'Egg Products', 60, 34, 9, 4.7, false, '🍳', true, ['morning', 'evening']),

  // 12. Indian Food
  mkItem(39, 'Wada Pav', 'Indian Food', 18, 9, 3, 4.9, true, '🍔', true, ['morning', 'afternoon', 'evening']),
  mkItem(40, 'Upama', 'Indian Food', 25, 12, 4, 4.5, true, '🥣', true, ['morning']),
  mkItem(41, 'Sabudana Wada', 'Indian Food', 60, 30, 8, 4.7, true, '🧆', true, ['morning', 'afternoon', 'evening']),
  mkItem(42, 'Idali Sambar', 'Indian Food', 40, 20, 5, 4.8, true, '🥘', true, ['morning', 'afternoon']),
  mkItem(43, 'Udidwada Sambar', 'Indian Food', 40, 21, 6, 4.6, true, '🍩', true, ['morning', 'afternoon']),
  mkItem(44, 'Batata Wada Sambar', 'Indian Food', 40, 20, 5, 4.5, true, '🥘', true, ['morning', 'afternoon']),
  mkItem(45, 'Pohe', 'Indian Food', 25, 11, 4, 4.8, true, '🍚', true, ['morning']),
  mkItem(46, 'Sabudana Khichdi', 'Indian Food', 35, 18, 6, 4.7, true, '🍲', true, ['morning', 'afternoon']),

  // 13. Maggi
  mkItem(47, 'Plain Masala Maggi', 'Maggi', 40, 18, 7, 4.7, true, '🍜', true, ['evening', 'night']),
  mkItem(48, 'Veg Maggi', 'Maggi', 50, 24, 8, 4.6, true, '🍜', true, ['evening', 'night']),
  mkItem(49, 'Peri Peri Maggi', 'Maggi', 60, 28, 8, 4.8, true, '🌶️', true, ['evening', 'night']),
  mkItem(50, 'Tadka Maggi', 'Maggi', 60, 28, 9, 4.7, true, '🍜', true, ['evening', 'night']),
  mkItem(51, 'Corn Maggi', 'Maggi', 50, 25, 8, 4.5, true, '🌽', true, ['evening', 'night']),
  mkItem(52, 'Cheese Maggi', 'Maggi', 60, 32, 9, 4.9, true, '🧀', true, ['evening', 'night']),

  // 14. Drinks
  mkItem(53, 'Limbu Sharbat', 'Drinks', 20, 7, 2, 4.8, true, '🍋', true, ['afternoon', 'evening']),
  mkItem(54, 'Taak', 'Drinks', 20, 8, 2, 4.6, true, '🥛', true, ['afternoon']),
  mkItem(55, 'Solkadi', 'Drinks', 30, 14, 3, 4.7, true, '🥤', false, ['afternoon']),

  // 15. Milk Shakes
  mkItem(56, 'Vanilla Shake', 'Milk Shakes', 60, 30, 5, 4.4, true, '🥛', true, ['afternoon', 'evening']),
  mkItem(57, 'Strawberry Shake', 'Milk Shakes', 65, 34, 5, 4.5, true, '🍓', true, ['afternoon', 'evening']),
  mkItem(58, 'Pista Shake', 'Milk Shakes', 70, 38, 5, 4.6, true, '🍨', true, ['afternoon', 'evening']),
  mkItem(59, 'Butterscotch Shake', 'Milk Shakes', 70, 36, 5, 4.7, true, '🍮', true, ['afternoon', 'evening']),
  mkItem(60, 'Mango Shake', 'Milk Shakes', 65, 34, 5, 4.8, true, '🥭', true, ['afternoon', 'evening']),
  mkItem(61, 'Choco Chips Shake', 'Milk Shakes', 80, 42, 6, 4.9, true, '🍫', true, ['afternoon', 'evening', 'night']),
  mkItem(62, 'Black Currant Shake', 'Milk Shakes', 75, 40, 6, 4.6, true, '🍇', true, ['afternoon', 'evening']),

  // 16. Hot Products
  mkItem(63, 'Tea', 'Hot Products', 15, 6, 3, 4.9, true, '☕', true, ['morning', 'evening']),
  mkItem(64, 'Hot Coffee', 'Hot Products', 25, 10, 4, 4.8, true, '☕', true, ['morning', 'evening', 'night']),
  mkItem(65, 'Hot Milk', 'Hot Products', 25, 12, 3, 4.3, true, '🥛', true, ['morning', 'night']),
  mkItem(66, 'Hot Chocolate', 'Hot Products', 45, 22, 5, 4.8, true, '🍫', true, ['evening', 'night']),
  mkItem(67, 'Hot Bournvita', 'Hot Products', 35, 16, 4, 4.5, true, '☕', true, ['morning', 'night']),
  mkItem(68, 'Black Coffee', 'Hot Products', 20, 8, 3, 4.6, true, '☕', true, ['morning', 'evening']),
  mkItem(69, 'Lemon Tea', 'Hot Products', 20, 7, 3, 4.5, true, '🍋', true, ['morning', 'evening']),

  // 17. Brownie
  mkItem(70, 'Brownie With Topping', 'Brownie', 80, 40, 5, 4.8, true, '🍫', true, ['evening', 'night']),
  mkItem(71, 'Dry Fruit Brownie', 'Brownie', 90, 48, 5, 4.7, true, '🍰', false, ['evening', 'night']),

  // 18. Special Order On Demand
  mkItem(72, 'Bhaji Poli (On Demand)', 'Special Order On Demand', 80, 45, 15, 4.7, true, '🍛', true, ['afternoon']),
  mkItem(73, 'Pavbhaji (On Demand)', 'Special Order On Demand', 90, 48, 15, 4.9, true, '🍲', true, ['afternoon', 'evening']),
  mkItem(74, 'Chicken-Mutton Biryani (On Demand)', 'Special Order On Demand', 150, 90, 20, 4.9, false, '🍗', true, ['afternoon']),
];

/* =====================================================================
   2. LOCALSTORAGE + FIREBASE REALTIME DATABASE LIVE SYNC
   ===================================================================== */
const STORAGE_KEYS = {
  MENU: 'preplate_pccoe_menu_v1',
  ORDERS: 'preplate_pccoe_orders_v1',
  FAVS: 'preplate_pccoe_favs_v1',
  SESSION: 'preplate_pccoe_session_v1',
};

let state = {
  menu: [],
  orders: [],
  favsByPrn: {},
  session: null,        // Per-device only: { role: 'student' | 'admin', id: string }
  activeCategory: 'all',
  studentTab: 'menu',
  adminTab: 'orders',
  adminOrderFilter: 'all',
  summaryPeriod: 'day', // 'day' | 'week' | 'month'
  chartMetric: 'qty',   // 'qty' | 'revenue'
  cart: {},             // { itemId: qty }
  compareIds: [],       // max 4 itemIds
  revealedOtps: {},     // for admin demo eye toggle
};

let fbDb = null;
let fbConnected = false;
let fbInitializedOrders = false;

function isFirebaseConfigured() {
  return Boolean(
    FIREBASE_CONFIG &&
    FIREBASE_CONFIG.apiKey &&
    FIREBASE_CONFIG.databaseURL &&
    !FIREBASE_CONFIG.apiKey.includes('YOUR_') &&
    !FIREBASE_CONFIG.databaseURL.includes('YOUR_')
  );
}

function loadExternalScript(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const s = document.createElement('script');
    s.src = src;
    s.onload = resolve;
    s.onerror = reject;
    document.head.appendChild(s);
  });
}

function sanitizeFbKey(key) {
  return String(key).replace(/[.#$\[\]\/]/g, '_');
}

function menuArrayToMap(menuArr) {
  const map = {};
  menuArr.forEach(item => {
    map[String(item.id)] = item;
  });
  return map;
}

function menuMapToArray(val) {
  if (!val) return [];
  const arr = Array.isArray(val) ? val.filter(Boolean) : Object.values(val).filter(Boolean);
  return arr.map(item => ({
    ...item,
    mealTimes: Array.isArray(item.mealTimes)
      ? item.mealTimes
      : (item.mealTimes ? Object.values(item.mealTimes) : ['afternoon', 'evening']),
  })).sort((a, b) => a.id - b.id);
}

function ordersArrayToMap(ordersArr) {
  const map = {};
  ordersArr.forEach(o => {
    map[sanitizeFbKey(o.id)] = o;
  });
  return map;
}

function ordersMapToArray(val) {
  if (!val) return [];
  const arr = Array.isArray(val) ? val.filter(Boolean) : Object.values(val).filter(Boolean);
  return arr.map(o => ({
    ...o,
    items: Array.isArray(o.items) ? o.items.filter(Boolean) : (o.items ? Object.values(o.items).filter(Boolean) : []),
    prepTime: o.prepTime ?? null,
    otp: o.otp ?? null,
    completedAt: o.completedAt ?? null,
  })).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

function normalizeFavsMap(val) {
  const result = {};
  if (!val || typeof val !== 'object') return result;
  Object.entries(val).forEach(([prn, list]) => {
    result[prn] = Array.isArray(list) ? list : (list ? Object.values(list) : []);
  });
  return result;
}

function refreshVisibleUI(changedKey) {
  if (!state.session) return;

  renderPortalTabs();

  if (state.session.role === 'student') {
    if (changedKey === 'menu' || changedKey === 'favs') {
      if (state.studentTab === 'menu') renderStudentMenu();
      else if (state.studentTab === 'favourites') renderFavourites();
      else if (state.studentTab === 'compare') renderCompare();
    }
    if (changedKey === 'orders' && state.studentTab === 'track') {
      renderTrackOrders();
    }
  } else {
    if (changedKey === 'menu' && state.adminTab === 'menu') {
      renderAdminMenu();
    }
    if (changedKey === 'orders') {
      if (state.adminTab === 'orders') {
        // Preserve any OTP or Prep input the admin is currently typing
        const activeEl = document.activeElement;
        const preserveId = activeEl && activeEl.id && (activeEl.id.startsWith('otp-input-') || activeEl.id.startsWith('prep-input-'))
          ? activeEl.id
          : null;
        const preserveVal = preserveId ? activeEl.value : null;

        renderAdminOrders();

        if (preserveId) {
          const restored = document.getElementById(preserveId);
          if (restored) {
            restored.value = preserveVal;
            restored.focus();
          }
        }
      } else if (state.adminTab === 'summary') {
        renderAdminSummary();
      }
    }
  }
}

async function initFirebaseSync() {
  if (!isFirebaseConfigured()) return;

  try {
    await loadExternalScript('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
    await loadExternalScript('https://www.gstatic.com/firebasejs/10.12.2/firebase-database-compat.js');

    if (!window.firebase.apps.length) {
      window.firebase.initializeApp(FIREBASE_CONFIG);
    }
    fbDb = window.firebase.database();
    fbConnected = true;

    // 1. Live Menu Listener
    const menuRef = fbDb.ref('preplate/menu');
    menuRef.on('value', (snap) => {
      const val = snap.val();
      if (!val) {
        // Seed Firebase on first run
        menuRef.set(menuArrayToMap(state.menu));
        return;
      }
      const incoming = menuMapToArray(val);
      if (JSON.stringify(incoming) !== JSON.stringify(state.menu)) {
        state.menu = incoming;
        localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(state.menu));
        refreshVisibleUI('menu');
      }
    });

    // 2. Live Orders Listener
    const ordersRef = fbDb.ref('preplate/orders');
    ordersRef.on('value', (snap) => {
      const val = snap.val();
      if (!val) {
        if (!fbInitializedOrders) {
          fbInitializedOrders = true;
          ordersRef.set(ordersArrayToMap(state.orders));
        }
        return;
      }
      const prevOrders = state.orders;
      const incoming = ordersMapToArray(val);
      const changed = JSON.stringify(incoming) !== JSON.stringify(prevOrders);

      if (changed) {
        state.orders = incoming;
        localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(state.orders));

        // Helpful live alerts when another device updates an order
        if (fbInitializedOrders && state.session) {
          if (state.session.role === 'admin') {
            const prevIds = new Set(prevOrders.map(o => o.id));
            const brandNew = incoming.find(o => !prevIds.has(o.id) && o.status === 'Order Request Sent');
            if (brandNew) {
              SoundFX.playAdminAccept();
              showStickerToast('🛎️', `New Order #${brandNew.id}!`, `PRN ${brandNew.prn} placed a ₹${brandNew.total} order.`, 'coral');
            }
          } else if (state.session.role === 'student') {
            incoming.forEach(o => {
              if (o.prn !== state.session.id) return;
              const old = prevOrders.find(p => p.id === o.id);
              if (old && old.status !== o.status) {
                if (o.status === 'Order Prepared') {
                  SoundFX.playAdminReady();
                  showStickerToast('🔔', `Order #${o.id} is Ready!`, `Pickup OTP: ${o.otp} — collect at PCCOE counter!`, 'mint');
                } else if (o.status === 'Preparing Order') {
                  SoundFX.playAdminPrep();
                  showStickerToast('👨‍🍳', `Preparing #${o.id}`, `Estimated time: ~${o.prepTime} mins.`, 'coral');
                } else if (o.status === 'Ordered') {
                  SoundFX.playAdminAccept();
                  showStickerToast('✅', `Order #${o.id} Accepted!`, 'PCCOE Canteen confirmed your order.', 'mint');
                }
              }
            });
          }
        }

        refreshVisibleUI('orders');
      }
      fbInitializedOrders = true;
    });

    // 3. Live Favourites Listener
    const favsRef = fbDb.ref('preplate/favsByPrn');
    favsRef.on('value', (snap) => {
      const val = snap.val();
      if (!val) {
        favsRef.set(state.favsByPrn);
        return;
      }
      const incoming = normalizeFavsMap(val);
      if (JSON.stringify(incoming) !== JSON.stringify(state.favsByPrn)) {
        state.favsByPrn = incoming;
        localStorage.setItem(STORAGE_KEYS.FAVS, JSON.stringify(state.favsByPrn));
        refreshVisibleUI('favs');
      }
    });
  } catch (err) {
    console.error('Firebase sync error (falling back to localStorage):', err);
    fbConnected = false;
  }
}

function generateSeedOrders(menu) {
  const now = Date.now();
  const DAY = 24 * 60 * 60 * 1000;
  const getItem = (id) => menu.find(m => m.id === id);

  const makeCompleted = (orderId, prn, daysAgo, hoursAgo, paymentMethod, pairs) => {
    const items = pairs.map(([id, qty]) => {
      const m = getItem(id);
      return { id: m.id, name: m.name, category: m.category, price: m.price, cost: m.cost, qty, emoji: m.emoji };
    });
    const total = items.reduce((s, i) => s + i.price * i.qty, 0);
    const totalCost = items.reduce((s, i) => s + i.cost * i.qty, 0);
    const ts = now - (daysAgo * DAY) - (hoursAgo * 3600 * 1000);
    return {
      id: orderId,
      prn,
      items,
      total,
      totalCost,
      paymentMethod,
      paymentStatus: 'Paid',
      status: 'Completed',
      prepTime: 10,
      otp: String(Math.floor(1000 + Math.random() * 9000)),
      createdAt: ts,
      completedAt: ts + 600000,
    };
  };

  return [
    // Today's completed orders
    makeCompleted('PP-1041', '126B1B012', 0, 3, 'Online', [[39, 3], [63, 2]]),
    makeCompleted('PP-1042', '126B1B088', 0, 2, 'Cash', [[52, 2], [64, 2]]),
    makeCompleted('PP-1043', '126B1B031', 0, 1, 'Online', [[5, 1], [53, 2], [45, 2]]),
    // Past 7 days (Week)
    makeCompleted('PP-1035', '126B1B019', 2, 4, 'Online', [[26, 2], [61, 2]]),
    makeCompleted('PP-1036', '126B1B055', 3, 2, 'Cash', [[39, 4], [47, 2], [63, 3]]),
    makeCompleted('PP-1037', '126B1B074', 5, 1, 'Online', [[35, 2], [19, 2], [53, 2]]),
    // Past 30 days (Month)
    makeCompleted('PP-1021', '126B1B004', 11, 3, 'Online', [[74, 2], [60, 2]]),
    makeCompleted('PP-1022', '126B1B062', 16, 2, 'Cash', [[39, 5], [42, 3], [63, 4]]),
    makeCompleted('PP-1023', '126B1B091', 22, 5, 'Online', [[28, 2], [52, 3], [70, 2]]),
  ];
}

function loadState() {
  try {
    const savedMenu = localStorage.getItem(STORAGE_KEYS.MENU);
    state.menu = savedMenu ? JSON.parse(savedMenu) : JSON.parse(JSON.stringify(DEFAULT_MENU));
    if (!savedMenu) localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(state.menu));

    const savedOrders = localStorage.getItem(STORAGE_KEYS.ORDERS);
    state.orders = savedOrders ? JSON.parse(savedOrders) : generateSeedOrders(state.menu);
    if (!savedOrders) localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(state.orders));

    const savedFavs = localStorage.getItem(STORAGE_KEYS.FAVS);
    state.favsByPrn = savedFavs ? JSON.parse(savedFavs) : { '126B1B045': [39, 52, 5, 63] };
    if (!savedFavs) localStorage.setItem(STORAGE_KEYS.FAVS, JSON.stringify(state.favsByPrn));

    const savedSession = localStorage.getItem(STORAGE_KEYS.SESSION);
    state.session = savedSession ? JSON.parse(savedSession) : null;
  } catch (err) {
    console.error('Storage load error:', err);
    state.menu = JSON.parse(JSON.stringify(DEFAULT_MENU));
    state.orders = generateSeedOrders(state.menu);
  }
}

function saveMenu(updatedItem = null) {
  localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(state.menu));
  if (fbConnected && fbDb) {
    if (updatedItem) {
      fbDb.ref(`preplate/menu/${updatedItem.id}`).set(updatedItem);
    } else {
      fbDb.ref('preplate/menu').set(menuArrayToMap(state.menu));
    }
  }
}

function saveOrders(updatedOrder = null) {
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(state.orders));
  if (fbConnected && fbDb) {
    if (updatedOrder) {
      fbDb.ref(`preplate/orders/${sanitizeFbKey(updatedOrder.id)}`).set(updatedOrder);
    } else {
      fbDb.ref('preplate/orders').set(ordersArrayToMap(state.orders));
    }
  }
}

function saveFavs(prn = null) {
  localStorage.setItem(STORAGE_KEYS.FAVS, JSON.stringify(state.favsByPrn));
  if (fbConnected && fbDb) {
    if (prn) {
      fbDb.ref(`preplate/favsByPrn/${sanitizeFbKey(prn)}`).set(state.favsByPrn[prn] || []);
    } else {
      fbDb.ref('preplate/favsByPrn').set(state.favsByPrn);
    }
  }
}

function saveSession() {
  if (state.session) localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(state.session));
  else localStorage.removeItem(STORAGE_KEYS.SESSION);
}

/* =====================================================================
   3. CUTE POP-UP STICKER TOASTS & MODAL HELPERS
   ===================================================================== */
function showStickerToast(emoji, title, message, tone = 'coral') {
  const container = document.getElementById('toast-container');
  const toneStyles = {
    coral: 'border-coral bg-white',
    mint: 'border-mint bg-white',
    amber: 'border-amber-400 bg-white',
    rose: 'border-rose-400 bg-white',
  };

  const toast = document.createElement('div');
  toast.className = `pointer-events-auto flex items-center gap-3 p-3.5 rounded-2xl shadow-xl border-2 ${toneStyles[tone] || toneStyles.coral} animate-pop-bounce`;
  toast.innerHTML = `
    <div class="text-3xl sticker-badge animate-wiggle flex-shrink-0">${emoji}</div>
    <div class="min-w-0 flex-1">
      <p class="font-display font-bold text-sm text-cocoa leading-tight">${title}</p>
      <p class="text-xs text-cocoa/75 truncate">${message}</p>
    </div>
  `;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.transition = 'all 0.3s ease';
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(30px)';
    setTimeout(() => toast.remove(), 300);
  }, 2800);
}

function openModal(html) {
  const overlay = document.getElementById('modal-overlay');
  const content = document.getElementById('modal-content');
  content.innerHTML = html;
  overlay.classList.remove('hidden');
  overlay.classList.add('flex');
}

function closeModal(silent = false) {
  if (!silent) SoundFX.playTab();
  const overlay = document.getElementById('modal-overlay');
  overlay.classList.add('hidden');
  overlay.classList.remove('flex');
}

document.getElementById('modal-overlay').addEventListener('click', (e) => {
  if (e.target.id === 'modal-overlay') closeModal();
});

/* =====================================================================
   4. AUTHENTICATION (9-CHAR PRN CONDITION) & PORTAL NAVIGATION
   ===================================================================== */
function updatePrnCharCounter() {
  const input = document.getElementById('student-prn-input');
  const counter = document.getElementById('prn-char-count');
  const helper = document.getElementById('prn-helper-msg');
  if (!input || !counter || !helper) return;

  const val = input.value.trim();
  const len = val.length;
  counter.textContent = `${len}/9`;

  if (len === 9) {
    counter.className = 'text-xs font-bold text-emerald-600';
    helper.className = 'text-xs text-emerald-600 mt-1.5 font-semibold';
    helper.textContent = '✅ Valid 9-character PCCOE PRN!';
  } else {
    counter.className = 'text-xs font-bold text-rose-500';
    helper.className = 'text-xs text-rose-500 mt-1.5 font-medium';
    helper.textContent = `PRN must be exactly 9 characters (${9 - len} more needed).`;
  }
}

function handleStudentLogin(e) {
  e.preventDefault();
  const prn = document.getElementById('student-prn-input').value.trim().toUpperCase();

  if (prn.length !== 9) {
    SoundFX.playError();
    showStickerToast('⚠️', 'Invalid PRN Length!', 'PCCOE PRN must be exactly 9 characters long.', 'rose');
    updatePrnCharCounter();
    return;
  }

  state.session = { role: 'student', id: prn };
  if (!state.favsByPrn[prn]) state.favsByPrn[prn] = [];
  saveFavs(prn);
  saveSession();
  state.studentTab = 'menu';
  renderApp();
  SoundFX.playLogin();
  showStickerToast('🎉', `Welcome, ${prn}!`, 'Hungry at PCCOE? Pre-order & skip the canteen line!', 'coral');
}

function handleAdminLogin(e) {
  e.preventDefault();
  const adminId = document.getElementById('admin-id-input').value.trim().toUpperCase();
  if (!adminId) {
    SoundFX.playError();
    return;
  }
  state.session = { role: 'admin', id: adminId };
  saveSession();
  state.adminTab = 'orders';
  renderApp();
  SoundFX.playLogin();
  showStickerToast('👨‍🍳', `PCCOE Admin ${adminId} Logged In`, 'Kitchen orders & P/L dashboard ready!', 'mint');
}

function logoutUser() {
  SoundFX.playLogout();
  state.session = null;
  state.cart = {};
  saveSession();
  renderApp();
  showStickerToast('🔄', 'Switched Profile', 'Choose PCCOE Student/Staff or Canteen Admin login.', 'amber');
}

function handleLogoClick() {
  if (!state.session) return;
  if (state.session.role === 'student') switchStudentTab('menu');
  else switchAdminTab('orders');
}

function renderApp() {
  const loginView = document.getElementById('login-view');
  const studentPortal = document.getElementById('student-portal');
  const adminPortal = document.getElementById('admin-portal');
  const topNav = document.getElementById('top-nav');

  if (!state.session) {
    loginView.classList.remove('hidden');
    studentPortal.classList.add('hidden');
    adminPortal.classList.add('hidden');
    topNav.classList.add('hidden');
    updatePrnCharCounter();
    return;
  }

  loginView.classList.add('hidden');
  topNav.classList.remove('hidden');
  document.getElementById('nav-user-id').textContent = state.session.id;

  if (state.session.role === 'student') {
    document.getElementById('nav-user-emoji').textContent = '🎒';
    document.getElementById('nav-role-subtitle').textContent = 'PCCOE Student / Staff Portal';
    studentPortal.classList.remove('hidden');
    adminPortal.classList.add('hidden');
    renderPortalTabs();
    switchStudentTab(state.studentTab, true);
  } else {
    document.getElementById('nav-user-emoji').textContent = '👨‍🍳';
    document.getElementById('nav-role-subtitle').textContent = 'PCCOE Canteen Admin Dashboard';
    adminPortal.classList.remove('hidden');
    studentPortal.classList.add('hidden');
    renderPortalTabs();
    switchAdminTab(state.adminTab, true);
  }
}

function getCartCount() {
  return Object.values(state.cart).reduce((sum, q) => sum + q, 0);
}

function renderPortalTabs() {
  const bar = document.getElementById('portal-tabs-bar');
  if (state.session.role === 'student') {
    const favCount = (state.favsByPrn[state.session.id] || []).length;
    const activeOrders = state.orders.filter(o => o.prn === state.session.id && !['Completed', 'Cancelled'].includes(o.status)).length;
    const tabs = [
      { id: 'menu', label: 'Menu', icon: '🍽️' },
      { id: 'favourites', label: `Favourites (${favCount})`, icon: '❤️' },
      { id: 'compare', label: `Compare (${state.compareIds.length}/4)`, icon: '⚖️' },
      { id: 'cart', label: `Cart (${getCartCount()})`, icon: '🛒' },
      { id: 'track', label: `Track Order${activeOrders ? ` (${activeOrders})` : ''}`, icon: '📍' },
    ];
    bar.innerHTML = tabs.map(t => `
      <button onclick="switchStudentTab('${t.id}')" class="px-4 py-2 rounded-2xl text-sm font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
        state.studentTab === t.id
          ? 'bg-coral text-white shadow-md shadow-orange-200'
          : 'bg-cream text-cocoa/80 hover:bg-peach'
      }">
        <span>${t.icon}</span>
        <span>${t.label}</span>
      </button>
    `).join('');
  } else {
    const pendingCount = state.orders.filter(o => !['Completed', 'Cancelled'].includes(o.status)).length;
    const tabs = [
      { id: 'orders', label: `Orders Queue (${pendingCount})`, icon: '📋' },
      { id: 'menu', label: 'Menu & Stock', icon: '🍽️' },
      { id: 'summary', label: 'Sales Summary & P/L', icon: '📊' },
    ];
    bar.innerHTML = tabs.map(t => `
      <button onclick="switchAdminTab('${t.id}')" class="px-4 py-2 rounded-2xl text-sm font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
        state.adminTab === t.id
          ? 'bg-emerald-600 text-white shadow-md shadow-emerald-200'
          : 'bg-cream text-cocoa/80 hover:bg-emerald-50'
      }">
        <span>${t.icon}</span>
        <span>${t.label}</span>
      </button>
    `).join('');
  }
}

function switchStudentTab(tabId, silent = false) {
  if (!silent) SoundFX.playTab();
  state.studentTab = tabId;
  document.querySelectorAll('.student-tab-panel').forEach(el => el.classList.add('hidden'));
  document.getElementById(`student-tab-${tabId}`).classList.remove('hidden');
  renderPortalTabs();

  if (tabId === 'menu') {
    renderCategoryStrip();
    renderStudentMenu();
  } else if (tabId === 'favourites') {
    renderFavourites();
  } else if (tabId === 'compare') {
    renderCompare();
  } else if (tabId === 'cart') {
    document.getElementById('payment-view-container').classList.add('hidden');
    document.getElementById('cart-view-container').classList.remove('hidden');
    renderCart();
  } else if (tabId === 'track') {
    renderTrackOrders();
  }
}

function switchAdminTab(tabId, silent = false) {
  if (!silent) SoundFX.playTab();
  state.adminTab = tabId;
  document.querySelectorAll('.admin-tab-panel').forEach(el => el.classList.add('hidden'));
  document.getElementById(`admin-tab-${tabId}`).classList.remove('hidden');
  renderPortalTabs();

  if (tabId === 'orders') renderAdminOrders();
  else if (tabId === 'menu') {
    populateAdminCatFilter();
    renderAdminMenu();
  } else if (tabId === 'summary') renderAdminSummary();
}

/* =====================================================================
   5. STUDENT MENU, FAVOURITES, COMPARE & SMART SUGGESTION
   ===================================================================== */
function renderCategoryStrip() {
  const strip = document.getElementById('category-strip');
  strip.innerHTML = CATEGORIES.map(cat => {
    const active = state.activeCategory === cat.id;
    return `
      <button onclick="selectCategory('${cat.id.replace(/'/g, "\\'")}')" class="flex items-center gap-2 px-4 py-2.5 rounded-2xl border-2 whitespace-nowrap transition-all font-semibold text-sm ${
        active
          ? 'bg-coral text-white border-coral shadow-md shadow-orange-200 scale-[1.02]'
          : 'bg-white text-cocoa border-orange-100 hover:border-coral/50 hover:bg-peach/40'
      }">
        <span class="text-lg">${cat.emoji}</span>
        <span>${cat.name}</span>
      </button>
    `;
  }).join('');
}

function selectCategory(catId) {
  SoundFX.playCategory();
  state.activeCategory = catId;
  const catObj = CATEGORIES.find(c => c.id === catId);
  document.getElementById('active-category-label').textContent = catObj ? `${catObj.emoji} ${catObj.name}` : '🍽️ All Categories';
  renderCategoryStrip();
  renderStudentMenu();
}

function buildFoodCard(item, isOutOfStock = false) {
  const prnFavs = state.favsByPrn[state.session.id] || [];
  const isFav = prnFavs.includes(item.id);
  const isCompared = state.compareIds.includes(item.id);
  const qty = state.cart[item.id] || 0;

  return `
    <div class="bg-white rounded-3xl p-4 shadow-sm border-2 ${isOutOfStock ? 'border-gray-200 opacity-65 grayscale-[30%]' : 'border-orange-100 hover:border-coral/40 hover:shadow-md'} transition-all flex flex-col justify-between relative">
      ${isOutOfStock ? `<span class="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-gray-800 text-white text-[11px] font-bold">Out of Stock</span>` : ''}

      <div>
        <!-- Top Row: Emoji + Diet Dot + Action Icons -->
        <div class="flex items-start justify-between gap-2 mb-3">
          <div class="flex items-center gap-2.5">
            <div class="w-12 h-12 rounded-2xl bg-cream flex items-center justify-center text-2xl sticker-badge border border-orange-100">
              ${item.emoji}
            </div>
            <div>
              <div class="flex items-center gap-1.5">
                <span class="diet-dot ${item.isVeg ? 'diet-veg' : 'diet-nonveg'}" title="${item.isVeg ? 'Veg' : 'Non-Veg'}"></span>
                <span class="text-[11px] font-bold text-cocoa/55 uppercase tracking-wide">${item.category}</span>
              </div>
              <h3 class="font-display font-bold text-base text-cocoa leading-snug mt-0.5">${item.name}</h3>
            </div>
          </div>

          ${!isOutOfStock ? `
            <div class="flex flex-col gap-1.5">
              <button onclick="toggleFavourite(${item.id})" title="Favourite" class="w-8 h-8 rounded-xl flex items-center justify-center transition-all border ${isFav ? 'bg-rose-50 border-rose-200 scale-110' : 'bg-cream border-orange-100 hover:bg-rose-50'}">
                ${isFav ? '❤️' : '🤍'}
              </button>
              <button onclick="toggleCompare(${item.id})" title="Compare (Max 4)" class="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold transition-all border ${isCompared ? 'bg-amber-100 border-amber-300 text-amber-900 scale-110' : 'bg-cream border-orange-100 hover:bg-amber-50'}">
                ⚖️
              </button>
            </div>
          ` : ''}
        </div>

        <!-- Meta Pills: Prep Time & Review -->
        <div class="flex items-center gap-2 mb-4 text-xs font-semibold">
          <span class="px-2.5 py-1 rounded-xl bg-amber-50 text-amber-800 border border-amber-200">⭐ ${item.review.toFixed(1)}</span>
          <span class="px-2.5 py-1 rounded-xl bg-sky-50 text-sky-800 border border-sky-200">⏱️ ${item.prepTime} min</span>
        </div>
      </div>

      <!-- Bottom Row: Price & Cart Control -->
      <div class="flex items-center justify-between pt-3 border-t border-orange-50">
        <div>
          <span class="text-xs text-cocoa/50 font-semibold block leading-none">Price</span>
          <span class="font-display text-xl font-bold text-cocoa">₹${item.price}</span>
        </div>

        ${isOutOfStock ? `
          <button disabled class="px-4 py-2 rounded-xl bg-gray-200 text-gray-500 text-xs font-bold cursor-not-allowed">Unavailable</button>
        ` : qty === 0 ? `
          <button onclick="updateCart(${item.id}, 1)" class="px-4 py-2 rounded-xl bg-coral hover:bg-coralDark text-white text-sm font-bold shadow-sm transition-all active:scale-95 flex items-center gap-1">
            <span>Add</span>
            <span>+</span>
          </button>
        ` : `
          <div class="flex items-center gap-2 bg-peach rounded-xl p-1 border border-orange-200">
            <button onclick="updateCart(${item.id}, -1)" class="w-7 h-7 rounded-lg bg-white text-coral font-bold hover:bg-coral hover:text-white transition-colors">-</button>
            <span class="font-bold text-sm w-5 text-center">${qty}</span>
            <button onclick="updateCart(${item.id}, 1)" class="w-7 h-7 rounded-lg bg-coral text-white font-bold hover:bg-coralDark transition-colors">+</button>
          </div>
        `}
      </div>
    </div>
  `;
}

function renderStudentMenu() {
  const search = (document.getElementById('menu-search-input')?.value || '').trim().toLowerCase();
  const sort = document.getElementById('menu-sort-select')?.value || 'default';

  let filtered = state.menu.filter(item => {
    const matchesCat = state.activeCategory === 'all' || item.category === state.activeCategory;
    const matchesSearch = !search || item.name.toLowerCase().includes(search) || item.category.toLowerCase().includes(search);
    return matchesCat && matchesSearch;
  });

  if (sort === 'price-asc') filtered.sort((a, b) => a.price - b.price);
  else if (sort === 'price-desc') filtered.sort((a, b) => b.price - a.price);
  else if (sort === 'review-desc') filtered.sort((a, b) => b.review - a.review);

  const inStock = filtered.filter(i => i.inStock);
  const outStock = filtered.filter(i => !i.inStock);

  document.getElementById('in-stock-count').textContent = inStock.length;
  document.getElementById('out-stock-count').textContent = outStock.length;

  const inGrid = document.getElementById('in-stock-grid');
  inGrid.innerHTML = inStock.length
    ? inStock.map(item => buildFoodCard(item, false)).join('')
    : `<div class="col-span-full bg-white rounded-3xl p-8 text-center border border-orange-100"><p class="text-3xl mb-2">🔍</p><p class="font-display font-bold text-cocoa">No in-stock dishes match your search.</p></div>`;

  const outSection = document.getElementById('out-of-stock-section');
  const outGrid = document.getElementById('out-of-stock-grid');
  if (outStock.length) {
    outSection.classList.remove('hidden');
    outGrid.innerHTML = outStock.map(item => buildFoodCard(item, true)).join('');
  } else {
    outSection.classList.add('hidden');
  }
}

function toggleFavourite(itemId) {
  const prn = state.session.id;
  if (!state.favsByPrn[prn]) state.favsByPrn[prn] = [];
  const idx = state.favsByPrn[prn].indexOf(itemId);
  const item = state.menu.find(m => m.id === itemId);

  if (idx === -1) {
    state.favsByPrn[prn].push(itemId);
    SoundFX.playFavAdd();
    showStickerToast('💖', 'Added to Favourites!', `${item.emoji} ${item.name} saved to your heart list.`, 'rose');
  } else {
    state.favsByPrn[prn].splice(idx, 1);
    SoundFX.playFavRemove();
    showStickerToast('💔', 'Removed Favourite', `${item.name} removed from favourites.`, 'amber');
  }

  saveFavs(prn);
  renderPortalTabs();
  if (state.studentTab === 'menu') renderStudentMenu();
  if (state.studentTab === 'favourites') renderFavourites();
}

function renderFavourites() {
  const prnFavs = state.favsByPrn[state.session.id] || [];
  const items = state.menu.filter(m => prnFavs.includes(m.id));
  const grid = document.getElementById('favourites-grid');

  if (!items.length) {
    grid.innerHTML = `
      <div class="col-span-full bg-white rounded-3xl p-10 text-center border-2 border-dashed border-orange-200">
        <div class="text-5xl mb-3">🤍</div>
        <h3 class="font-display text-xl font-bold text-cocoa mb-1">No Favourites Yet!</h3>
        <p class="text-sm text-cocoa/70 mb-4">Tap the heart icon on any dish in the menu to save it here.</p>
        <button onclick="switchStudentTab('menu')" class="px-5 py-2.5 rounded-2xl bg-coral text-white font-bold text-sm">Browse Menu 🍽️</button>
      </div>
    `;
    return;
  }

  grid.innerHTML = items.map(item => buildFoodCard(item, !item.inStock)).join('');
}

function toggleCompare(itemId) {
  const item = state.menu.find(m => m.id === itemId);
  const idx = state.compareIds.indexOf(itemId);

  if (idx !== -1) {
    state.compareIds.splice(idx, 1);
    SoundFX.playCompareRemove();
    showStickerToast('⚖️', 'Removed from Compare', `${item.name} removed.`, 'amber');
  } else {
    if (state.compareIds.length >= 4) {
      SoundFX.playError();
      showStickerToast('⚠️', 'Compare Limit Reached!', 'You can compare a maximum of 4 dishes at once.', 'rose');
      return;
    }
    state.compareIds.push(itemId);
    SoundFX.playCompareAdd();
    showStickerToast('⚖️', 'Added to Compare!', `${item.emoji} ${item.name} (${state.compareIds.length}/4)`, 'mint');
  }

  renderPortalTabs();
  if (state.studentTab === 'menu') renderStudentMenu();
  if (state.studentTab === 'compare') renderCompare();
}

function clearCompare() {
  SoundFX.playCompareRemove();
  state.compareIds = [];
  renderPortalTabs();
  renderCompare();
  showStickerToast('🧹', 'Compare Cleared', 'Ready to pick new dishes to compare.', 'amber');
}

function renderCompare() {
  const container = document.getElementById('compare-container');
  const items = state.compareIds.map(id => state.menu.find(m => m.id === id)).filter(Boolean);

  if (!items.length) {
    container.innerHTML = `
      <div class="bg-white rounded-3xl p-10 text-center border-2 border-dashed border-orange-200">
        <div class="text-5xl mb-3">⚖️</div>
        <h3 class="font-display text-xl font-bold text-cocoa mb-1">No Dishes Selected for Comparison</h3>
        <p class="text-sm text-cocoa/70 mb-4">Tap the ⚖️ button on up to 4 dishes in the menu to compare them side-by-side.</p>
        <button onclick="switchStudentTab('menu')" class="px-5 py-2.5 rounded-2xl bg-coral text-white font-bold text-sm">Go to Menu 🍽️</button>
      </div>
    `;
    return;
  }

  const minPrice = Math.min(...items.map(i => i.price));
  const maxReview = Math.max(...items.map(i => i.review));

  container.innerHTML = `
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-${Math.min(items.length, 4)} gap-4">
      ${items.map(item => `
        <div class="bg-white rounded-3xl p-5 shadow-md border-2 border-orange-100 flex flex-col justify-between relative">
          <button onclick="toggleCompare(${item.id})" class="absolute top-3 right-3 w-7 h-7 rounded-full bg-orange-50 hover:bg-rose-100 text-xs font-bold text-cocoa">✕</button>
          <div>
            <div class="text-4xl mb-2 sticker-badge">${item.emoji}</div>
            <div class="flex flex-wrap gap-1.5 mb-2">
              ${item.price === minPrice ? `<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">💰 Best Price</span>` : ''}
              ${item.review === maxReview ? `<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">🏆 Top Rated</span>` : ''}
            </div>
            <h3 class="font-display text-lg font-bold text-cocoa mb-3">${item.name}</h3>
            <div class="space-y-2 text-sm border-t border-orange-50 pt-3">
              <div class="flex justify-between"><span class="text-cocoa/60">Price</span><span class="font-bold text-cocoa">₹${item.price}</span></div>
              <div class="flex justify-between"><span class="text-cocoa/60">Review</span><span class="font-bold text-amber-700">⭐ ${item.review.toFixed(1)} / 5</span></div>
              <div class="flex justify-between"><span class="text-cocoa/60">Prep Time</span><span class="font-bold text-sky-700">⏱️ ${item.prepTime} mins</span></div>
              <div class="flex justify-between"><span class="text-cocoa/60">Type</span><span class="font-bold ${item.isVeg ? 'text-emerald-600' : 'text-red-600'}">${item.isVeg ? '🟢 Veg' : '🔴 Non-Veg'}</span></div>
              <div class="flex justify-between"><span class="text-cocoa/60">Category</span><span class="font-semibold text-xs text-cocoa/80">${item.category}</span></div>
            </div>
          </div>
          <button onclick="updateCart(${item.id}, 1)" class="mt-4 w-full py-2.5 rounded-xl bg-coral hover:bg-coralDark text-white font-bold text-sm transition-all">
            Add to Cart 🛒
          </button>
        </div>
      `).join('')}
    </div>
  `;
}

function showSmartSuggestion() {
  const hour = new Date().getHours() + new Date().getMinutes() / 60;
  let slot = 'evening';
  let slotLabel = 'Evening Snack Time 🌇';
  if (hour >= 6 && hour < 11.5) { slot = 'morning'; slotLabel = 'Morning Breakfast Time ☀️'; }
  else if (hour >= 11.5 && hour < 16) { slot = 'afternoon'; slotLabel = 'Afternoon Lunch Time 🌤️'; }
  else if (hour >= 16 && hour < 20) { slot = 'evening'; slotLabel = 'Evening Cravings Time 🌇'; }
  else { slot = 'night'; slotLabel = 'Late Night Comfort Time 🌙'; }

  const inStock = state.menu.filter(i => i.inStock);
  if (!inStock.length) {
    SoundFX.playError();
    showStickerToast('😢', 'No Items In Stock', 'Please check back later!', 'rose');
    return;
  }

  SoundFX.playSmartPick();

  const scored = inStock.map(item => {
    const timeBonus = item.mealTimes.includes(slot) ? 35 : 0;
    const reviewScore = (item.review / 5) * 40;
    const affordScore = Math.max(0, (150 - item.price) / 150) * 25;
    return { item, score: Math.round(timeBonus + reviewScore + affordScore) };
  }).sort((a, b) => b.score - a.score);

  const best = scored[0].item;
  const runnerUp = scored[1]?.item;

  openModal(`
    <div class="text-center">
      <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold mb-3">
        <span>✨ Smart Pick for ${slotLabel}</span>
      </div>
      <div class="text-6xl my-2 sticker-badge animate-wiggle inline-block">${best.emoji}</div>
      <h3 class="font-display text-2xl font-bold text-cocoa">${best.name}</h3>
      <p class="text-sm text-cocoa/70 mt-1 mb-4">
        Best match right now with a <strong>⭐ ${best.review.toFixed(1)} rating</strong>, super affordable at <strong>₹${best.price}</strong>, and ready in just <strong>${best.prepTime} mins</strong>!
      </p>
      <div class="bg-cream rounded-2xl p-3 border border-orange-200 mb-5 flex items-center justify-around text-xs font-bold">
        <span>💰 ₹${best.price}</span>
        <span>⭐ ${best.review.toFixed(1)}</span>
        <span>⏱️ ${best.prepTime} min</span>
        <span class="text-emerald-700">🎯 ${scored[0].score}% Match</span>
      </div>
      ${runnerUp ? `<p class="text-xs text-cocoa/60 mb-4">Also great right now: <strong>${runnerUp.emoji} ${runnerUp.name} (₹${runnerUp.price})</strong></p>` : ''}
      <div class="flex gap-2.5">
        <button onclick="closeModal()" class="flex-1 py-3 rounded-2xl bg-orange-50 text-cocoa font-bold text-sm hover:bg-orange-100">Maybe Later</button>
        <button onclick="updateCart(${best.id}, 1); closeModal(true);" class="flex-1 py-3 rounded-2xl bg-coral hover:bg-coralDark text-white font-bold text-sm shadow-md">Add to Cart 🛒</button>
      </div>
    </div>
  `);
}

/* =====================================================================
   6. CART, PAYMENT FLOW (ONLINE UPI & CASH) & ORDER CREATION
   ===================================================================== */
function updateCart(itemId, delta) {
  const item = state.menu.find(m => m.id === itemId);
  if (!item || !item.inStock) return;

  const next = (state.cart[itemId] || 0) + delta;
  if (next <= 0) {
    delete state.cart[itemId];
    SoundFX.playRemoveCart();
  } else {
    state.cart[itemId] = next;
    if (delta > 0) {
      SoundFX.playAddCart();
      showStickerToast(item.emoji, 'Yum! Added to Cart', `${item.name} × ${next} (₹${item.price * next})`, 'coral');
    } else {
      SoundFX.playRemoveCart();
    }
  }

  renderPortalTabs();
  if (state.studentTab === 'menu') renderStudentMenu();
  if (state.studentTab === 'favourites') renderFavourites();
  if (state.studentTab === 'cart') renderCart();
}

function getCartItemsArray() {
  return Object.entries(state.cart).map(([id, qty]) => {
    const item = state.menu.find(m => m.id === Number(id));
    return item ? { ...item, qty } : null;
  }).filter(Boolean);
}

function renderCart() {
  const container = document.getElementById('cart-view-container');
  const items = getCartItemsArray();

  if (!items.length) {
    container.innerHTML = `
      <div class="bg-white rounded-3xl p-10 text-center border-2 border-dashed border-orange-200">
        <div class="text-6xl mb-3">🛒</div>
        <h3 class="font-display text-2xl font-bold text-cocoa mb-1">Your Cart is Empty!</h3>
        <p class="text-sm text-cocoa/70 mb-5">Add some tasty snacks or drinks from the PCCOE canteen menu.</p>
        <button onclick="switchStudentTab('menu')" class="px-6 py-3 rounded-2xl bg-coral text-white font-bold shadow-md">Explore Menu 🍽️</button>
      </div>
    `;
    return;
  }

  const total = items.reduce((s, i) => s + i.price * i.qty, 0);

  container.innerHTML = `
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2 bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-orange-100 space-y-4">
        <h2 class="font-display text-2xl font-bold text-cocoa">Your Order Cart 🛒</h2>
        <div class="divide-y divide-orange-100">
          ${items.map(item => `
            <div class="py-3.5 flex items-center justify-between gap-3">
              <div class="flex items-center gap-3 min-w-0">
                <span class="text-3xl">${item.emoji}</span>
                <div class="min-w-0">
                  <p class="font-bold text-cocoa truncate">${item.name}</p>
                  <p class="text-xs text-cocoa/60">₹${item.price} each • ⏱️ ${item.prepTime} min</p>
                </div>
              </div>
              <div class="flex items-center gap-3">
                <div class="flex items-center gap-2 bg-peach rounded-xl p-1 border border-orange-200">
                  <button onclick="updateCart(${item.id}, -1)" class="w-7 h-7 rounded-lg bg-white text-coral font-bold">-</button>
                  <span class="font-bold text-sm w-5 text-center">${item.qty}</span>
                  <button onclick="updateCart(${item.id}, 1)" class="w-7 h-7 rounded-lg bg-coral text-white font-bold">+</button>
                </div>
                <span class="font-display font-bold text-cocoa w-16 text-right">₹${item.price * item.qty}</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="bg-white rounded-3xl p-6 shadow-md border-2 border-orange-100 h-fit space-y-4">
        <h3 class="font-display text-xl font-bold text-cocoa">Bill Summary</h3>
        <div class="space-y-2 text-sm border-b border-orange-100 pb-4">
          <div class="flex justify-between"><span class="text-cocoa/70">Items (${getCartCount()})</span><span class="font-semibold">₹${total}</span></div>
          <div class="flex justify-between"><span class="text-cocoa/70">PCCOE Canteen Convenience Fee</span><span class="font-semibold text-emerald-600">FREE 🎉</span></div>
        </div>
        <div class="flex justify-between items-center font-display text-2xl font-bold text-cocoa">
          <span>Total Payable</span>
          <span class="text-coral">₹${total}</span>
        </div>
        <button onclick="openPaymentView()" class="w-full py-3.5 rounded-2xl bg-gradient-to-r from-coral to-orange-500 hover:from-coralDark hover:to-orange-600 text-white font-bold shadow-lg shadow-orange-200 transition-all active:scale-95">
          Proceed to Payment 💳
        </button>
      </div>
    </div>
  `;
}

function openPaymentView() {
  SoundFX.playPaymentOpen();
  const items = getCartItemsArray();
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);

  document.getElementById('cart-view-container').classList.add('hidden');
  const payContainer = document.getElementById('payment-view-container');
  payContainer.classList.remove('hidden');

  payContainer.innerHTML = `
    <div class="max-w-2xl mx-auto bg-white rounded-3xl p-6 sm:p-8 shadow-xl border-2 border-orange-100 space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="font-display text-2xl font-bold text-cocoa">Choose Payment Method 💳</h2>
          <p class="text-sm text-cocoa/70">Total Bill: <strong class="text-coral text-base">₹${total}</strong></p>
        </div>
        <button onclick="SoundFX.playTab(); renderCart(); document.getElementById('payment-view-container').classList.add('hidden'); document.getElementById('cart-view-container').classList.remove('hidden');" class="text-sm font-bold text-cocoa/60 hover:text-coral">
          ← Back to Cart
        </button>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <!-- Option (i): Pay Online -->
        <div class="rounded-3xl p-5 border-2 border-emerald-200 bg-emerald-50/40 flex flex-col justify-between space-y-4">
          <div>
            <div class="text-4xl mb-2">📱</div>
            <h3 class="font-display text-lg font-bold text-cocoa">Pay Online (UPI App)</h3>
            <p class="text-xs text-cocoa/70 mt-1">Instant payment via GPay, PhonePe, or Paytm. Faster PCCOE counter pickup!</p>
          </div>
          <button onclick="openUpiAppModal(${total})" class="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md transition-all">
            Open UPI Payment App →
          </button>
        </div>

        <!-- Option (ii): Cash -->
        <div class="rounded-3xl p-5 border-2 border-amber-200 bg-amber-50/40 flex flex-col justify-between space-y-4">
          <div>
            <div class="text-4xl mb-2">💵</div>
            <h3 class="font-display text-lg font-bold text-cocoa">Pay Cash at Counter</h3>
            <p class="text-xs text-cocoa/70 mt-1">Pay ₹${total} in cash directly when you collect your prepared order.</p>
          </div>
          <button onclick="finalizeOrder('Cash')" class="w-full py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm shadow-md transition-all">
            Confirm Cash Order ✅
          </button>
        </div>
      </div>
    </div>
  `;
}

function openUpiAppModal(total) {
  SoundFX.playPaymentOpen();
  openModal(`
    <div class="text-center space-y-4">
      <div class="flex items-center justify-between border-b border-orange-100 pb-3">
        <span class="font-display font-bold text-cocoa text-lg">PCCOE UPI Payment Gateway 🔐</span>
        <button onclick="closeModal()" class="text-cocoa/50 hover:text-cocoa font-bold">✕</button>
      </div>

      <div class="flex justify-center gap-2">
        <span class="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200">GPay</span>
        <span class="px-3 py-1.5 rounded-xl bg-purple-50 text-purple-700 text-xs font-bold border border-purple-200">PhonePe</span>
        <span class="px-3 py-1.5 rounded-xl bg-sky-50 text-sky-700 text-xs font-bold border border-sky-200">Paytm</span>
      </div>

      <!-- Clean SVG QR Code Visual -->
      <div class="mx-auto w-40 h-40 bg-white p-3 rounded-2xl border-2 border-orange-200 shadow-inner flex items-center justify-center">
        <svg viewBox="0 0 100 100" class="w-full h-full text-cocoa">
          <rect x="4" y="4" width="28" height="28" rx="4" fill="none" stroke="currentColor" stroke-width="6"/>
          <rect x="12" y="12" width="12" height="12" rx="2" fill="currentColor"/>
          <rect x="68" y="4" width="28" height="28" rx="4" fill="none" stroke="currentColor" stroke-width="6"/>
          <rect x="76" y="12" width="12" height="12" rx="2" fill="currentColor"/>
          <rect x="4" y="68" width="28" height="28" rx="4" fill="none" stroke="currentColor" stroke-width="6"/>
          <rect x="12" y="76" width="12" height="12" rx="2" fill="currentColor"/>
          <rect x="42" y="10" width="8" height="8" fill="currentColor"/>
          <rect x="42" y="26" width="8" height="16" fill="currentColor"/>
          <rect x="10" y="44" width="18" height="8" fill="currentColor"/>
          <rect x="36" y="44" width="28" height="12" rx="2" fill="#FF6B4A"/>
          <rect x="72" y="44" width="18" height="8" fill="currentColor"/>
          <rect x="44" y="64" width="12" height="12" fill="currentColor"/>
          <rect x="64" y="64" width="12" height="26" fill="currentColor"/>
          <rect x="82" y="74" width="12" height="16" fill="currentColor"/>
          <rect x="44" y="84" width="14" height="10" fill="currentColor"/>
        </svg>
      </div>

      <div class="bg-cream rounded-2xl p-3 border border-orange-200">
        <p class="text-xs text-cocoa/60 font-semibold">Paying to PCCOE Canteen UPI ID</p>
        <p class="font-mono font-bold text-sm text-cocoa">preplate.pccoe@okaxis</p>
        <p class="font-display text-2xl font-bold text-emerald-600 mt-1">₹${total}</p>
      </div>

      <button id="upi-pay-btn" onclick="processUpiPayment()" class="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-bold shadow-lg transition-all">
        Pay ₹${total} Now ✅
      </button>
    </div>
  `);
}

function processUpiPayment() {
  SoundFX.playTab();
  const btn = document.getElementById('upi-pay-btn');
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Processing Payment... ⏳';
  }
  setTimeout(() => {
    closeModal(true);
    finalizeOrder('Online');
  }, 750);
}

function finalizeOrder(paymentMethod) {
  const items = getCartItemsArray();
  if (!items.length) return;

  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  const totalCost = items.reduce((s, i) => s + i.cost * i.qty, 0);
  const orderId = 'PP-' + Math.floor(1000 + Math.random() * 9000);

  const newOrder = {
    id: orderId,
    prn: state.session.id,
    items: items.map(i => ({ id: i.id, name: i.name, category: i.category, price: i.price, cost: i.cost, qty: i.qty, emoji: i.emoji })),
    total,
    totalCost,
    paymentMethod,
    paymentStatus: paymentMethod === 'Online' ? 'Paid' : 'Pending',
    status: 'Order Request Sent',
    prepTime: null,
    otp: null,
    createdAt: Date.now(),
    completedAt: null,
  };

  state.orders.unshift(newOrder);
  saveOrders(newOrder);
  state.cart = {};
  renderPortalTabs();

  SoundFX.playOrderPlaced();
  showStickerToast('🎉', `Order #${orderId} Placed!`, paymentMethod === 'Online' ? 'Paid Online! Waiting for PCCOE kitchen.' : 'Cash at counter selected.', 'mint');
  switchStudentTab('track', true);
}

/* =====================================================================
   7. STUDENT TRACK ORDER (4 STAGES + CANCEL + UNIQUE 4-DIGIT OTP)
   ===================================================================== */
function cancelStudentOrder(orderId) {
  const order = state.orders.find(o => o.id === orderId);
  if (!order) return;

  if (order.status === 'Preparing Order' || order.status === 'Order Prepared') {
    SoundFX.playError();
    showStickerToast('🚫', 'Cannot Cancel', 'Order is already being prepared by the kitchen!', 'rose');
    return;
  }

  order.status = 'Cancelled';
  saveOrders(order);
  renderPortalTabs();
  renderTrackOrders();
  SoundFX.playCancel();
  showStickerToast('❌', `Order #${orderId} Cancelled`, 'Your order has been cancelled.', 'amber');
}

function renderTrackOrders() {
  const container = document.getElementById('track-orders-container');
  const myOrders = state.orders.filter(o => o.prn === state.session.id);

  if (!myOrders.length) {
    container.innerHTML = `
      <div class="bg-white rounded-3xl p-10 text-center border-2 border-dashed border-orange-200">
        <div class="text-6xl mb-3">🛎️</div>
        <h3 class="font-display text-xl font-bold text-cocoa mb-1">No Orders Yet</h3>
        <p class="text-sm text-cocoa/70 mb-4">Place your first PCCOE canteen pre-order to track it live here!</p>
        <button onclick="switchStudentTab('menu')" class="px-5 py-2.5 rounded-2xl bg-coral text-white font-bold text-sm">Order Food 🍔</button>
      </div>
    `;
    return;
  }

  const stages = ['Order Request Sent', 'Ordered', 'Preparing Order', 'Order Prepared'];

  container.innerHTML = myOrders.map(order => {
    const isCancelled = order.status === 'Cancelled';
    const isCompleted = order.status === 'Completed';
    const stageIdx = isCompleted ? 4 : stages.indexOf(order.status);

    return `
      <div class="bg-white rounded-3xl p-5 sm:p-6 shadow-md border-2 ${order.status === 'Order Prepared' ? 'border-emerald-400 ring-4 ring-emerald-100' : 'border-orange-100'} space-y-4">
        <!-- Header -->
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-orange-50 pb-3">
          <div>
            <span class="font-display text-lg font-bold text-cocoa">Order #${order.id}</span>
            <span class="text-xs text-cocoa/55 ml-2">${new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
          <div class="flex items-center gap-2">
            <span class="px-3 py-1 rounded-full text-xs font-bold ${order.paymentMethod === 'Online' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
              ${order.paymentMethod === 'Online' ? '✅ Paid Online' : '💵 Cash at Counter'}
            </span>
            <span class="px-3 py-1 rounded-full text-xs font-bold ${
              isCancelled ? 'bg-rose-100 text-rose-700' :
              isCompleted ? 'bg-emerald-600 text-white' :
              order.status === 'Order Prepared' ? 'bg-emerald-500 text-white animate-pulse' :
              'bg-orange-100 text-coralDark'
            }">${order.status}</span>
          </div>
        </div>

        <!-- 4-Stage Progress Bar -->
        ${!isCancelled ? `
          <div class="grid grid-cols-4 gap-2 text-center pt-1">
            ${stages.map((st, idx) => {
              const done = stageIdx >= idx;
              const icons = ['📨', '✅', '👨‍🍳', '🔔'];
              return `
                <div class="flex flex-col items-center">
                  <div class="w-9 h-9 rounded-2xl flex items-center justify-center text-base font-bold mb-1 transition-all ${done ? 'bg-coral text-white shadow-sm' : 'bg-cream text-cocoa/35'}">
                    ${icons[idx]}
                  </div>
                  <span class="text-[11px] font-bold leading-tight ${done ? 'text-cocoa' : 'text-cocoa/40'}">${st}</span>
                </div>
              `;
            }).join('')}
          </div>
        ` : ''}

        <!-- Stage-Specific Status Banner -->
        ${order.status === 'Order Request Sent' ? `
          <div class="bg-amber-50 rounded-2xl p-4 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p class="text-sm font-medium text-amber-900">📨 <strong>Order request sent!</strong> Waiting for the PCCOE canteen admin to accept your order.</p>
            <button onclick="cancelStudentOrder('${order.id}')" class="px-4 py-2 rounded-xl bg-white hover:bg-rose-500 hover:text-white text-rose-600 border border-rose-200 font-bold text-xs transition-all">Cancel Order</button>
          </div>
        ` : ''}

        ${order.status === 'Ordered' ? `
          <div class="bg-sky-50 rounded-2xl p-4 border border-sky-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p class="text-sm font-medium text-sky-900">✅ <strong>Ordered!</strong> Order ID <strong>#${order.id}</strong> is confirmed. You can still cancel before preparation starts.</p>
            <button onclick="cancelStudentOrder('${order.id}')" class="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs shadow-sm transition-all">Cancel Order ✕</button>
          </div>
        ` : ''}

        ${order.status === 'Preparing Order' ? `
          <div class="bg-orange-50 rounded-2xl p-4 border border-orange-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p class="text-sm font-bold text-cocoa">👨‍🍳 Kitchen is preparing your food!</p>
              <p class="text-xs text-cocoa/70 mt-0.5">🔒 Order is being prepared and can no longer be cancelled.</p>
            </div>
            <div class="px-4 py-2 rounded-2xl bg-coral text-white font-display font-bold text-base shadow-sm whitespace-nowrap">
              ⏱️ Ready in ~${order.prepTime} mins
            </div>
          </div>
        ` : ''}

        ${order.status === 'Order Prepared' ? `
          <div class="bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl p-5 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p class="font-display text-xl font-bold">🎉 You can come and collect the order at the counter!</p>
              <p class="text-xs text-emerald-50 mt-1">Show Order ID <strong>#${order.id}</strong> and the 4-digit OTP below. ${order.paymentMethod === 'Cash' ? `Please keep <strong>₹${order.total} cash</strong> ready.` : 'Payment already completed online.'}</p>
            </div>
            <div class="bg-white text-cocoa rounded-2xl px-5 py-3 text-center shadow-md flex-shrink-0">
              <span class="block text-[10px] font-bold uppercase tracking-widest text-cocoa/60">Pickup OTP</span>
              <span class="font-mono text-3xl font-extrabold tracking-widest text-emerald-600">${order.otp}</span>
            </div>
          </div>
        ` : ''}

        <!-- Items List -->
        <div class="flex flex-wrap items-center justify-between gap-2 pt-2 text-sm">
          <div class="flex flex-wrap gap-2">
            ${order.items.map(i => `<span class="px-2.5 py-1 rounded-xl bg-cream border border-orange-100 text-xs font-semibold">${i.emoji} ${i.name} × ${i.qty}</span>`).join('')}
          </div>
          <span class="font-display font-bold text-lg text-cocoa">Total: ₹${order.total}</span>
        </div>
      </div>
    `;
  }).join('');
}

/* =====================================================================
   8. CANTEEN ADMIN: ORDERS QUEUE, OTP VERIFICATION & STOCK CONTROL
   ===================================================================== */
function setAdminOrderFilter(f) {
  SoundFX.playTab();
  state.adminOrderFilter = f;
  renderAdminOrders();
}

function adminAcceptOrder(orderId) {
  const o = state.orders.find(x => x.id === orderId);
  if (!o) return;
  o.status = 'Ordered';
  saveOrders(o);
  renderPortalTabs();
  renderAdminOrders();
  SoundFX.playAdminAccept();
  showStickerToast('✅', `Order #${orderId} Accepted`, 'Student notified. Ready to start preparation!', 'mint');
}

function adminStartPreparing(orderId) {
  const o = state.orders.find(x => x.id === orderId);
  const input = document.getElementById(`prep-input-${orderId}`);
  const mins = Math.max(1, parseInt(input?.value || '10', 10));
  if (!o) return;
  o.prepTime = mins;
  o.status = 'Preparing Order';
  saveOrders(o);
  renderPortalTabs();
  renderAdminOrders();
  SoundFX.playAdminPrep();
  showStickerToast('👨‍🍳', `Preparing #${orderId}`, `Estimated time set to ${mins} mins.`, 'coral');
}

function adminMarkReady(orderId) {
  const o = state.orders.find(x => x.id === orderId);
  if (!o) return;
  // Generate a fresh unique 4-digit OTP every time
  let newOtp;
  do {
    newOtp = String(Math.floor(1000 + Math.random() * 9000));
  } while (newOtp === o.otp);
  o.otp = newOtp;
  o.status = 'Order Prepared';
  saveOrders(o);
  renderPortalTabs();
  renderAdminOrders();
  SoundFX.playAdminReady();
  showStickerToast('🔔', `Order #${orderId} Ready!`, 'Fresh 4-digit OTP sent to student for pickup.', 'mint');
}

function toggleRevealOtp(orderId) {
  SoundFX.playTab();
  state.revealedOtps[orderId] = !state.revealedOtps[orderId];
  renderAdminOrders();
}

function adminVerifyOtpAndComplete(orderId) {
  const o = state.orders.find(x => x.id === orderId);
  if (!o) return;
  const enteredOtp = (document.getElementById(`otp-input-${orderId}`)?.value || '').trim();

  if (enteredOtp !== o.otp) {
    SoundFX.playError();
    showStickerToast('❌', 'Invalid OTP!', 'Please ask the student for the exact 4-digit OTP.', 'rose');
    return;
  }

  if (o.paymentMethod === 'Cash') {
    const cashCheck = document.getElementById(`cash-check-${orderId}`);
    if (!cashCheck || !cashCheck.checked) {
      SoundFX.playError();
      showStickerToast('💵', 'Collect Cash First!', `Please confirm ₹${o.total} cash collected before handover.`, 'amber');
      return;
    }
  }

  o.paymentStatus = 'Paid';
  o.status = 'Completed';
  o.completedAt = Date.now();
  saveOrders(o);
  renderPortalTabs();
  renderAdminOrders();
  SoundFX.playAdminComplete();
  showStickerToast('🥳', `Order #${orderId} Handed Over!`, `₹${o.total} added to today's PCCOE sales summary.`, 'mint');
}

function renderAdminOrders() {
  const filters = ['all', 'Order Request Sent', 'Ordered', 'Preparing Order', 'Order Prepared', 'Completed'];
  document.getElementById('admin-order-filters').innerHTML = filters.map(f => `
    <button onclick="setAdminOrderFilter('${f}')" class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
      state.adminOrderFilter === f ? 'bg-emerald-600 text-white' : 'bg-cream text-cocoa/75 hover:bg-emerald-50'
    }">${f === 'all' ? 'All Orders' : f}</button>
  `).join('');

  const list = document.getElementById('admin-orders-list');
  const filtered = state.orders.filter(o => state.adminOrderFilter === 'all' || o.status === state.adminOrderFilter);

  if (!filtered.length) {
    list.innerHTML = `<div class="col-span-full bg-white rounded-3xl p-10 text-center border border-orange-100"><p class="text-4xl mb-2">📋</p><p class="font-display font-bold text-cocoa">No orders in this category.</p></div>`;
    return;
  }

  list.innerHTML = filtered.map(o => {
    const defaultPrep = Math.max(...o.items.map(i => (state.menu.find(m => m.id === i.id)?.prepTime || 10)));
    return `
      <div class="bg-white rounded-3xl p-5 shadow-sm border-2 ${o.status === 'Order Request Sent' ? 'border-coral' : 'border-orange-100'} flex flex-col justify-between gap-4">
        <div class="space-y-3">
          <div class="flex items-start justify-between gap-2">
            <div>
              <span class="font-display text-lg font-bold text-cocoa">#${o.id}</span>
              <span class="ml-2 px-2.5 py-0.5 rounded-full bg-peach text-cocoa text-xs font-bold">PRN: ${o.prn}</span>
              <p class="text-xs text-cocoa/55 mt-0.5">${new Date(o.createdAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</p>
            </div>
            <span class="px-3 py-1 rounded-full text-xs font-bold ${
              o.status === 'Completed' ? 'bg-emerald-100 text-emerald-800' :
              o.status === 'Cancelled' ? 'bg-rose-100 text-rose-700' :
              'bg-orange-100 text-coralDark'
            }">${o.status}</span>
          </div>

          <!-- Payment Status Banner -->
          <div class="px-3.5 py-2 rounded-xl text-xs font-bold flex items-center justify-between ${
            o.paymentMethod === 'Online' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-amber-50 text-amber-900 border border-amber-200'
          }">
            <span>${o.paymentMethod === 'Online' ? '✅ Paid Online (Verified)' : `💵 Cash — Collect ₹${o.total} at Counter`}</span>
            <span class="font-display text-sm">₹${o.total}</span>
          </div>

          <!-- Ordered Items -->
          <div class="flex flex-wrap gap-1.5">
            ${o.items.map(i => `<span class="px-2.5 py-1 rounded-xl bg-cream border border-orange-100 text-xs font-semibold">${i.emoji} ${i.name} × ${i.qty}</span>`).join('')}
          </div>
        </div>

        <!-- Admin Action Controls -->
        <div class="pt-3 border-t border-orange-50">
          ${o.status === 'Order Request Sent' ? `
            <button onclick="adminAcceptOrder('${o.id}')" class="w-full py-2.5 rounded-xl bg-coral hover:bg-coralDark text-white font-bold text-sm shadow-sm transition-all">
              ✅ Accept Order
            </button>
          ` : ''}

          ${o.status === 'Ordered' ? `
            <div class="flex items-center gap-2">
              <div class="flex items-center gap-1.5 bg-cream px-3 py-2 rounded-xl border border-orange-200">
                <span class="text-xs font-bold text-cocoa/70">Prep (mins):</span>
                <input id="prep-input-${o.id}" type="number" min="1" max="60" value="${defaultPrep}" class="w-14 bg-white rounded-lg px-2 py-1 text-sm font-bold text-center border border-orange-200" />
              </div>
              <button onclick="adminStartPreparing('${o.id}')" class="flex-1 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm shadow-sm transition-all">
                👨‍🍳 Start Preparing
              </button>
            </div>
          ` : ''}

          ${o.status === 'Preparing Order' ? `
            <div class="flex items-center justify-between gap-3">
              <span class="text-xs font-bold text-cocoa/70">⏱️ Est. Prep: ${o.prepTime} mins</span>
              <button onclick="adminMarkReady('${o.id}')" class="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm transition-all">
                🔔 Mark Order Ready
              </button>
            </div>
          ` : ''}

          ${o.status === 'Order Prepared' ? `
            <div class="space-y-2.5 bg-emerald-50/60 p-3.5 rounded-2xl border border-emerald-200">
              <div class="flex items-center justify-between text-xs">
                <span class="font-bold text-emerald-900">🔐 Ask Student for 4-Digit OTP</span>
                <button onclick="toggleRevealOtp('${o.id}')" class="text-emerald-700 underline font-semibold">
                  ${state.revealedOtps[o.id] ? `OTP: ${o.otp} (Hide)` : '👁️ Peek OTP (Demo)'}
                </button>
              </div>
              ${o.paymentMethod === 'Cash' ? `
                <label class="flex items-center gap-2 text-xs font-bold text-amber-900 bg-amber-100/70 p-2 rounded-xl cursor-pointer">
                  <input id="cash-check-${o.id}" type="checkbox" onchange="SoundFX.playTab()" class="w-4 h-4 accent-emerald-600" />
                  <span>Confirm ₹${o.total} cash collected from student</span>
                </label>
              ` : `
                <p class="text-xs font-semibold text-emerald-700">✅ Payment already verified online.</p>
              `}
              <div class="flex gap-2">
                <input id="otp-input-${o.id}" type="text" maxlength="4" placeholder="Enter 4-digit OTP" class="flex-1 px-3 py-2 rounded-xl border border-emerald-300 bg-white font-mono font-bold text-center tracking-widest text-sm" />
                <button onclick="adminVerifyOtpAndComplete('${o.id}')" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm">
                  Verify &amp; Hand Over
                </button>
              </div>
            </div>
          ` : ''}

          ${o.status === 'Completed' ? `<p class="text-xs font-bold text-emerald-700">✅ Order completed &amp; recorded in sales analytics.</p>` : ''}
          ${o.status === 'Cancelled' ? `<p class="text-xs font-bold text-rose-600">✕ Cancelled by student.</p>` : ''}
        </div>
      </div>
    `;
  }).join('');
}

function populateAdminCatFilter() {
  const sel = document.getElementById('admin-menu-cat-filter');
  if (sel.options.length > 0) return;
  sel.innerHTML = CATEGORIES.map(c => `<option value="${c.id}">${c.emoji} ${c.name}</option>`).join('');
}

function toggleStockStatus(itemId) {
  const item = state.menu.find(m => m.id === itemId);
  if (!item) return;
  item.inStock = !item.inStock;
  saveMenu(item);
  renderAdminMenu();

  if (item.inStock) SoundFX.playStockIn();
  else SoundFX.playStockOut();

  showStickerToast(
    item.inStock ? '🟢' : '🔴',
    item.inStock ? 'Marked In Stock' : 'Marked Out of Stock',
    `${item.emoji} ${item.name} updated for all PCCOE students.`,
    item.inStock ? 'mint' : 'rose'
  );
}

function renderAdminMenu() {
  const search = (document.getElementById('admin-menu-search')?.value || '').trim().toLowerCase();
  const cat = document.getElementById('admin-menu-cat-filter')?.value || 'all';

  const filtered = state.menu.filter(i => (cat === 'all' || i.category === cat) && (!search || i.name.toLowerCase().includes(search)));

  document.getElementById('admin-menu-list').innerHTML = filtered.map(item => `
    <div class="bg-white rounded-2xl p-4 shadow-sm border-2 ${item.inStock ? 'border-orange-100' : 'border-rose-200 bg-rose-50/30'} flex items-center justify-between gap-3">
      <div class="flex items-center gap-3 min-w-0">
        <span class="text-2xl">${item.emoji}</span>
        <div class="min-w-0">
          <p class="font-bold text-sm text-cocoa truncate">${item.name}</p>
          <p class="text-xs text-cocoa/60">Sell: ₹${item.price} • Cost: ₹${item.cost}</p>
        </div>
      </div>
      <button onclick="toggleStockStatus(${item.id})" class="px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
        item.inStock
          ? 'bg-rose-100 hover:bg-rose-500 hover:text-white text-rose-700'
          : 'bg-emerald-100 hover:bg-emerald-600 hover:text-white text-emerald-800'
      }">
        ${item.inStock ? 'Mark Out of Stock' : 'Mark In Stock'}
      </button>
    </div>
  `).join('');
}

/* =====================================================================
   9. CANTEEN ADMIN: DAY/WEEK/MONTH SUMMARY, P&L & SVG BAR CHART
   ===================================================================== */
function setSummaryPeriod(period) {
  SoundFX.playTab();
  state.summaryPeriod = period;
  renderAdminSummary();
}

function setChartMetric(metric) {
  SoundFX.playTab();
  state.chartMetric = metric;
  renderAdminSummary();
}

function renderAdminSummary() {
  // Update Period Buttons
  ['day', 'week', 'month'].forEach(p => {
    const btn = document.getElementById(`period-btn-${p}`);
    if (p === state.summaryPeriod) {
      btn.className = 'px-4 py-2 rounded-xl text-sm font-bold bg-emerald-600 text-white shadow-sm transition-all';
    } else {
      btn.className = 'px-4 py-2 rounded-xl text-sm font-bold text-cocoa/70 hover:text-cocoa transition-all';
    }
  });

  // Update Chart Metric Buttons
  ['qty', 'revenue'].forEach(m => {
    const btn = document.getElementById(`chart-metric-${m}`);
    btn.className = m === state.chartMetric
      ? 'px-3 py-1.5 rounded-lg bg-coral text-white transition-all'
      : 'px-3 py-1.5 rounded-lg text-cocoa/70 hover:text-cocoa transition-all';
  });

  const now = Date.now();
  const DAY = 24 * 60 * 60 * 1000;
  const cutoff = state.summaryPeriod === 'day' ? now - DAY : state.summaryPeriod === 'week' ? now - 7 * DAY : now - 30 * DAY;

  const completed = state.orders.filter(o => o.status === 'Completed' && (o.completedAt || o.createdAt) >= cutoff);

  let totalOrders = completed.length;
  let totalUnits = 0;
  let totalRevenue = 0;
  let totalCost = 0;
  const productMap = {};

  completed.forEach(o => {
    o.items.forEach(i => {
      totalUnits += i.qty;
      const rev = i.price * i.qty;
      const cst = i.cost * i.qty;
      totalRevenue += rev;
      totalCost += cst;

      if (!productMap[i.name]) {
        productMap[i.name] = { name: i.name, category: i.category, emoji: i.emoji, qty: 0, revenue: 0, cost: 0, profit: 0 };
      }
      productMap[i.name].qty += i.qty;
      productMap[i.name].revenue += rev;
      productMap[i.name].cost += cst;
      productMap[i.name].profit += (rev - cst);
    });
  });

  const netProfit = totalRevenue - totalCost;
  const margin = totalRevenue > 0 ? Math.round((netProfit / totalRevenue) * 100) : 0;

  // Render KPI Cards
  document.getElementById('summary-kpi-grid').innerHTML = `
    <div class="bg-white rounded-3xl p-4 shadow-sm border border-orange-100">
      <p class="text-xs font-bold text-cocoa/60">Total Orders</p>
      <p class="font-display text-2xl font-bold text-cocoa mt-1">${totalOrders}</p>
    </div>
    <div class="bg-white rounded-3xl p-4 shadow-sm border border-orange-100">
      <p class="text-xs font-bold text-cocoa/60">Items Sold</p>
      <p class="font-display text-2xl font-bold text-coral mt-1">${totalUnits}</p>
    </div>
    <div class="bg-white rounded-3xl p-4 shadow-sm border border-orange-100">
      <p class="text-xs font-bold text-cocoa/60">Total Revenue</p>
      <p class="font-display text-2xl font-bold text-sky-700 mt-1">₹${totalRevenue}</p>
    </div>
    <div class="bg-white rounded-3xl p-4 shadow-sm border border-orange-100">
      <p class="text-xs font-bold text-cocoa/60">Making Cost</p>
      <p class="font-display text-2xl font-bold text-amber-700 mt-1">₹${totalCost}</p>
    </div>
    <div class="col-span-2 lg:col-span-1 bg-gradient-to-br ${netProfit >= 0 ? 'from-emerald-500 to-teal-600' : 'from-rose-500 to-red-600'} rounded-3xl p-4 shadow-md text-white">
      <p class="text-xs font-bold opacity-90">Net ${netProfit >= 0 ? 'Profit' : 'Loss'} (${margin}%)</p>
      <p class="font-display text-2xl font-bold mt-1">₹${netProfit}</p>
    </div>
  `;

  // Render Bar Chart (Top 8 products)
  const products = Object.values(productMap);
  const chartData = [...products].sort((a, b) => b[state.chartMetric] - a[state.chartMetric]).slice(0, 8);
  renderSvgBarChart(chartData);

  // Render Table
  const sortKey = document.getElementById('summary-table-sort')?.value || 'qty';
  products.sort((a, b) => b[sortKey] - a[sortKey]);

  const tbody = document.getElementById('summary-table-body');
  tbody.innerHTML = products.length ? products.map(p => `
    <tr class="hover:bg-cream/60 transition-colors">
      <td class="py-3 px-3 font-bold text-cocoa">${p.emoji} ${p.name}</td>
      <td class="py-3 px-3 text-xs text-cocoa/70">${p.category}</td>
      <td class="py-3 px-3 text-right font-bold">${p.qty}</td>
      <td class="py-3 px-3 text-right font-semibold text-sky-700">₹${p.revenue}</td>
      <td class="py-3 px-3 text-right text-amber-700">₹${p.cost}</td>
      <td class="py-3 px-3 text-right font-bold ${p.profit >= 0 ? 'text-emerald-600' : 'text-rose-600'}">₹${p.profit}</td>
    </tr>
  `).join('') : `<tr><td colspan="6" class="py-8 text-center text-cocoa/60 font-semibold">No completed sales in this period yet.</td></tr>`;
}

function renderSvgBarChart(data) {
  const container = document.getElementById('summary-chart-container');
  if (!data.length) {
    container.innerHTML = `<div class="py-10 text-center text-cocoa/60 font-semibold">No sales data to chart yet.</div>`;
    return;
  }

  const maxVal = Math.max(...data.map(d => d[state.chartMetric]), 1);
  const barWidth = 64;
  const gap = 24;
  const chartHeight = 200;
  const svgWidth = Math.max(560, data.length * (barWidth + gap) + 40);

  const bars = data.map((d, i) => {
    const val = d[state.chartMetric];
    const h = Math.max(12, (val / maxVal) * (chartHeight - 40));
    const x = 24 + i * (barWidth + gap);
    const y = chartHeight - h;
    const shortName = d.name.length > 10 ? d.name.slice(0, 9) + '...' : d.name;
    const label = state.chartMetric === 'revenue' ? `₹${val}` : `${val}`;

    return `
      <g class="group cursor-pointer">
        <title>${d.name}: ${d.qty} sold | Revenue ₹${d.revenue} | Profit ₹${d.profit}</title>
        <rect x="${x}" y="${y}" width="${barWidth}" height="${h}" rx="12" fill="url(#barGrad)" class="transition-all duration-300 group-hover:opacity-85" />
        <text x="${x + barWidth / 2}" y="${y - 8}" text-anchor="middle" fill="#3B2314" font-size="12" font-weight="700">${label}</text>
        <text x="${x + barWidth / 2}" y="${chartHeight + 18}" text-anchor="middle" fill="#3B2314" font-size="11" font-weight="600">${shortName}</text>
      </g>
    `;
  }).join('');

  container.innerHTML = `
    <svg viewBox="0 0 ${svgWidth} ${chartHeight + 32}" class="w-full min-w-[520px] h-auto">
      <defs>
        <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FF6B4A" />
          <stop offset="100%" stop-color="#F59E0B" />
        </linearGradient>
      </defs>
      <line x1="12" y1="${chartHeight}" x2="${svgWidth - 12}" y2="${chartHeight}" stroke="#FFEDD5" stroke-width="2" />
      ${bars}
    </svg>
  `;
}

/* =====================================================================
   10. INITIALIZE APPLICATION
   ===================================================================== */
window.addEventListener('DOMContentLoaded', () => {
  loadState();
  renderApp();
  initFirebaseSync();
});