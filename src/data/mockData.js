// Mock Data: Recipes, Slate OCR templates, Udhaar Ledger, and Personal Finance

export const RECIPE_DATABASE = [
  {
    id: 'fried-rice',
    title: 'Veg Fried Rice',
    hindiTitle: 'वेज फ्राइड राइस',
    description: 'Classic Indo-Chinese fried rice with fresh veggies & garlic',
    servings: 3,
    prepTime: '20 mins',
    items: [
      { id: 'item-1', name: 'Basmati Rice (cooked/grain)', quantity: '500g', price: 60, inPantry: false, category: 'Grains' },
      { id: 'item-2', name: 'Dark Soya Sauce', quantity: '1 bottle (200ml)', price: 45, inPantry: false, category: 'Sauces' },
      { id: 'item-3', name: 'Spring Onions (Scallions)', quantity: '1 bunch', price: 25, inPantry: false, category: 'Veggies' },
      { id: 'item-4', name: 'Green Capsicum & Carrots', quantity: '250g mix', price: 40, inPantry: false, category: 'Veggies' },
      { id: 'item-5', name: 'Fresh Garlic & Green Chilli', quantity: '100g', price: 20, inPantry: false, category: 'Spices' },
      { id: 'item-6', name: 'Cooking Oil', quantity: '200ml pouch', price: 30, inPantry: true, category: 'Essentials' },
    ],
    substitution: {
      missingItem: 'Spring Onions',
      replacementItem: 'Finely Chopped Red Onion + Fresh Coriander',
      savings: 15,
      reason: 'Spring onions often run out at local kirana stores; red onions + coriander provide the same aromatic crunch.'
    }
  },
  {
    id: 'paneer-butter-masala',
    title: 'Paneer Butter Masala',
    hindiTitle: 'पनीर बटर मसाला',
    description: 'Rich, creamy tomato gravy with soft paneer cubes',
    servings: 4,
    prepTime: '30 mins',
    items: [
      { id: 'pbm-1', name: 'Fresh Malai Paneer', quantity: '250g pack', price: 95, inPantry: false, category: 'Dairy' },
      { id: 'pbm-2', name: 'Amul Butter', quantity: '100g pack', price: 58, inPantry: false, category: 'Dairy' },
      { id: 'pbm-3', name: 'Fresh Tomatoes', quantity: '500g', price: 25, inPantry: false, category: 'Veggies' },
      { id: 'pbm-4', name: 'Fresh Cream / Malai', quantity: '100ml pack', price: 40, inPantry: false, category: 'Dairy' },
      { id: 'pbm-5', name: 'Kasuri Methi & Garam Masala', quantity: '50g sachet', price: 20, inPantry: false, category: 'Spices' },
      { id: 'pbm-6', name: 'Ginger & Garlic Paste', quantity: '100g pouch', price: 25, inPantry: false, category: 'Spices' },
    ],
    substitution: {
      missingItem: 'Fresh Cream',
      replacementItem: 'Boiled Cashew Paste or Milk Whisked with Butter',
      savings: 20,
      reason: 'If cream is unavailable, whisked milk and butter mimics the rich velvety gravy.'
    }
  },
  {
    id: 'chai-nashta',
    title: 'Kadak Chai & Samosa Nashta',
    hindiTitle: 'कड़क चाय और नाश्ता',
    description: 'Evening tea time snacks combo for 3 people',
    servings: 3,
    prepTime: '10 mins',
    items: [
      { id: 'cn-1', name: 'Full Cream Milk', quantity: '500ml pouch', price: 33, inPantry: false, category: 'Dairy' },
      { id: 'cn-2', name: 'Wagh Bakri / Red Label Tea', quantity: '250g pack', price: 75, inPantry: true, category: 'Pantry' },
      { id: 'cn-3', name: 'Fresh Hot Samosas (3 pcs)', quantity: '3 pcs', price: 45, inPantry: false, category: 'Snacks' },
      { id: 'cn-4', name: 'Adrak & Elaichi (Ginger/Cardamom)', quantity: '50g mix', price: 15, inPantry: false, category: 'Spices' },
      { id: 'cn-5', name: 'Sugar (Cheeni)', quantity: '500g pack', price: 24, inPantry: true, category: 'Pantry' },
    ],
    substitution: {
      missingItem: 'Green Cardamom (Elaichi)',
      replacementItem: 'Extra Crushed Ginger (Adrak) + Black Pepper',
      savings: 10,
      reason: 'Spicy adrak chai is a beloved alternative when cardamom is out of stock.'
    }
  }
];

// Presets for the 1-Second Chalkboard / Slate OCR Feature
export const SLATE_OCR_PRESETS = [
  {
    storeName: 'Gupta Kirana & General Store',
    location: 'Indiranagar 12th Main, Bengaluru',
    slateImagePreview: 'Chalkboard: Aloo ₹28/kg, Pyaaz ₹32/kg, Tamatar ₹30/kg, Basmati ₹55/500g, Soya Sauce ₹40',
    extractedRates: [
      { name: 'Basmati Rice', detectedPrice: 55, originalPrice: 60, status: 'synced' },
      { name: 'Dark Soya Sauce', detectedPrice: 40, originalPrice: 45, status: 'synced' },
      { name: 'Spring Onions', detectedPrice: 20, originalPrice: 25, status: 'synced' },
      { name: 'Green Capsicum & Carrots', detectedPrice: 35, originalPrice: 40, status: 'synced' },
      { name: 'Fresh Garlic & Green Chilli', detectedPrice: 18, originalPrice: 20, status: 'synced' },
    ]
  },
  {
    storeName: 'Shree Krishna Veggies & Provisions',
    location: 'HSR Layout Sector 4, Bengaluru',
    slateImagePreview: 'Chalkboard: Malai Paneer ₹90, Amul Butter ₹56, Tamatar ₹22, Cream ₹35',
    extractedRates: [
      { name: 'Fresh Malai Paneer', detectedPrice: 90, originalPrice: 95, status: 'synced' },
      { name: 'Amul Butter', detectedPrice: 56, originalPrice: 58, status: 'synced' },
      { name: 'Fresh Tomatoes', detectedPrice: 22, originalPrice: 25, status: 'synced' },
      { name: 'Fresh Cream / Malai', detectedPrice: 35, originalPrice: 40, status: 'synced' },
    ]
  }
];

// Merchant AwazKhata (Udhaar / Credit Ledger) - Connected with Real Test Contacts
export const MERCHANT_LEDGER = [
  {
    id: 'k-1',
    customerName: 'Mani',
    phone: '+919790786845',
    pendingAmount: 340,
    lastPurchase: '2 days ago (Groceries & Milk)',
    whatsappMessage: 'Namaste Mani ji! Srinivasa Kamath Stores se aapka ₹340 ka udhaar bill pending hai. Kripya is link par pay karein: upi://pay?pa=srinivasakamath1705@okhdfcbank&am=340'
  },
  {
    id: 'k-2',
    customerName: 'Muv',
    phone: '+917559444571',
    pendingAmount: 520,
    lastPurchase: 'Yesterday (Vegetables & Snacks)',
    whatsappMessage: 'Namaste Muv ji! Srinivasa Kamath Stores se aapka ₹520 ka udhaar bill pending hai. Kripya is link par pay karein: upi://pay?pa=srinivasakamath1705@okhdfcbank&am=520'
  },
  {
    id: 'k-3',
    customerName: 'Ramesh Sharma',
    phone: '+919845012345',
    pendingAmount: 180,
    lastPurchase: '3 days ago (Snacks & Tea)',
    whatsappMessage: 'Namaste Ramesh ji! Srinivasa Kamath Stores se aapka ₹180 ka udhaar bill pending hai. Kripya is link par pay karein: upi://pay?pa=srinivasakamath1705@okhdfcbank&am=180'
  }
];

// Merchant Sales Today
export const MERCHANT_DAILY_STATS = {
  totalCollection: 4850,
  upiCollection: 3950,
  cashCollection: 900,
  transactionCount: 24,
  topItems: ['Masala Chai (38 cups)', 'Samosa (26 pcs)', 'Basmati Rice (12 kg)']
};

// PocketCFO Personal Budget Data
export const POCKET_CFO_DATA = {
  monthlyBudget: 25000,
  spentSoFar: 18450,
  remainingBudget: 6550,
  daysRemainingInMonth: 6,
  categories: [
    { name: 'Food & Dining', spent: 7800, limit: 8000, color: 'text-amber-400', bg: 'bg-amber-400' },
    { name: 'Grocery & Kirana', spent: 4650, limit: 6000, color: 'text-emerald-400', bg: 'bg-emerald-400' },
    { name: 'Transport & Cab', spent: 3200, limit: 4000, color: 'text-cyan-400', bg: 'bg-cyan-400' },
    { name: 'Shopping & Misc', spent: 2800, limit: 7000, color: 'text-purple-400', bg: 'bg-purple-400' },
  ],
  recentExpenses: [
    { id: 'exp-1', title: 'Auto Ride to Metro', category: 'Transport', amount: 80, time: '2 hours ago' },
    { id: 'exp-2', title: 'Gupta Kirana Groceries', category: 'Grocery', amount: 210, time: 'Yesterday' },
    { id: 'exp-3', title: 'Cafe Coffee Day Coffee', category: 'Food & Dining', amount: 280, time: '2 days ago' },
    { id: 'exp-4', title: 'Zomato Biryani', category: 'Food & Dining', amount: 450, time: '3 days ago' },
  ]
};
