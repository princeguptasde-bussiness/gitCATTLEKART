// ============================================================================
// CattleKart Shop Configuration & Product Inventory
// Edit this file to update shop details, product names, images, prices,
// bag weights, and available stock quantities.
// ============================================================================

window.STORE_CONFIG = {
  shopName: "CattleKart",
  phone: "+91 98765 43210",
  whatsappNumber: "919876543210", // Country code + 10-digit number (no '+' or spaces)
  address: "Plot 42, Agro Mandi Road, Highway 9",
  freeDeliveryAbove: 2000,
  deliveryFee: 120,
  googleSheetWebhookUrl: "" // Paste your Google Apps Script Web App URL here
};

window.PRODUCTS = [
  {
    id: "lactomax-22",
    sku: "CF-D22",
    brand: "CattleKart Gold",
    name: "LactoMax Pro 22% High-Yield Dairy Pellet",
    // Put a photo in images/ (e.g. "images/lactomax.jpg") or paste an https:// image URL.
    // Leave "" to show the built-in feed bag graphic.
    image: "",
    category: "dairy",
    categoryLabel: "Dairy Pellets",
    rating: 4.7,
    reviews: 214,
    bestseller: true,
    accentColor: "#1B4332",
    form: "8mm Steam Pellet",
    protein: "22%",
    fat: "4.5%",
    fiber: "8.5%",
    description: "Bypass-protein enriched dairy pellet for high-yielding cows and buffaloes (15–25+ L/day). Improves milk yield, SNF, and fat percentage.",
    feedingGuide: "Feed 400g–450g per liter of milk produced daily with green and dry fodder.",
    variants: [
      { weight: "25 kg", price: 760, mrp: 860, stock: 18 },
      { weight: "50 kg", price: 1450, mrp: 1650, stock: 24 }
    ]
  },
  {
    id: "dairy-care-18",
    sku: "CF-D18",
    brand: "KisanChoice",
    name: "DairyCare 18% Balanced Cow & Buffalo Feed",
    image: "",
    category: "dairy",
    categoryLabel: "Dairy Pellets",
    rating: 4.5,
    reviews: 168,
    bestseller: true,
    accentColor: "#2D6A4F",
    form: "Coarse Pellet",
    protein: "18%",
    fat: "3.8%",
    fiber: "10.5%",
    description: "Everyday balanced concentrate feed for mid-lactation dairy cattle. Easy to digest with added rumen buffers and yeast.",
    feedingGuide: "Feed 1.5 kg maintenance + 400g per liter of milk daily.",
    variants: [
      { weight: "25 kg", price: 660, mrp: 750, stock: 12 },
      { weight: "50 kg", price: 1280, mrp: 1460, stock: 30 }
    ]
  },
  {
    id: "sarson-khal-pure",
    sku: "CF-OK01",
    brand: "Mandi Fresh",
    name: "Pure Mustard Oilcake (Sarson Khal) Grade-A",
    image: "",
    category: "oilcake",
    categoryLabel: "Khal & Choker",
    rating: 4.6,
    reviews: 312,
    bestseller: true,
    accentColor: "#B45309",
    form: "Expeller Flakes",
    protein: "36%",
    fat: "7.5%",
    fiber: "9.0%",
    description: "Cold-pressed pure mustard oilcake (khal) with rich natural oil content to boost milk fat and winter energy.",
    feedingGuide: "Soak 1.0–1.5 kg in water for 3–4 hours before mixing with choker and fodder.",
    variants: [
      { weight: "25 kg", price: 850, mrp: 950, stock: 14 },
      { weight: "50 kg", price: 1640, mrp: 1850, stock: 9 }
    ]
  },
  {
    id: "binola-khal",
    sku: "CF-OK02",
    brand: "Mandi Fresh",
    name: "Cottonseed Oilcake (Binola Khal) Premium",
    image: "",
    category: "oilcake",
    categoryLabel: "Khal & Choker",
    rating: 4.4,
    reviews: 143,
    bestseller: false,
    accentColor: "#78350F",
    form: "Crushed Cake",
    protein: "25%",
    fat: "6.5%",
    fiber: "18.0%",
    description: "Natural cottonseed cake rich in bypass protein and healthy fats—ideal for buffalo milk fat enhancement.",
    feedingGuide: "Soak 1–2 kg in clean water and feed with daily concentrate ration.",
    variants: [
      { weight: "25 kg", price: 920, mrp: 1050, stock: 4 },
      { weight: "50 kg", price: 1790, mrp: 2050, stock: 11 }
    ]
  },
  {
    id: "wheat-choker-fine",
    sku: "CF-OK03",
    brand: "AgroMill",
    name: "Fresh Wheat Bran (Gehu Choker) Clean Pack",
    image: "",
    category: "oilcake",
    categoryLabel: "Khal & Choker",
    rating: 4.3,
    reviews: 95,
    bestseller: false,
    accentColor: "#A16207",
    form: "Flaky Bran",
    protein: "14%",
    fat: "3.2%",
    fiber: "11.0%",
    description: "Dust-free, fresh milled wheat choker providing digestible fiber, phosphorus, and palatability for all cattle.",
    feedingGuide: "Mix 1–2 kg daily with soaked khal or dry fodder.",
    variants: [
      { weight: "25 kg", price: 590, mrp: 680, stock: 22 },
      { weight: "50 kg", price: 1140, mrp: 1320, stock: 16 }
    ]
  },
  {
    id: "calf-start-20",
    sku: "CF-C20",
    brand: "CattleKart Gold",
    name: "CalfStart Gold 20% Mini Starter Pellet",
    image: "",
    category: "calf",
    categoryLabel: "Calf Starter",
    rating: 4.8,
    reviews: 89,
    bestseller: true,
    accentColor: "#D97706",
    form: "4mm Mini Pellet",
    protein: "20.5%",
    fat: "4.2%",
    fiber: "6.5%",
    description: "Sweet, milk-solid enriched starter feed for calves (Week 1 to 12) for rapid rumen development and healthy weight gain.",
    feedingGuide: "Offer free-choice from day 7 onwards in a clean feeder.",
    variants: [
      { weight: "25 kg", price: 890, mrp: 990, stock: 15 }
    ]
  },
  {
    id: "heifer-grower-17",
    sku: "CF-C17",
    brand: "KisanChoice",
    name: "HeiferGrow 17% Frame Builder Feed",
    image: "",
    category: "calf",
    categoryLabel: "Calf Starter",
    rating: 4.4,
    reviews: 54,
    bestseller: false,
    accentColor: "#92400E",
    form: "6mm Pellet",
    protein: "17%",
    fat: "3.5%",
    fiber: "10.0%",
    description: "Fortified grower ration for 3–18 month heifers to support skeletal growth and timely first conception.",
    feedingGuide: "Feed 1.5–2.5 kg per heifer daily based on body weight.",
    variants: [
      { weight: "50 kg", price: 1320, mrp: 1490, stock: 8 }
    ]
  },
  {
    id: "prime-finisher-14",
    sku: "CF-B14",
    brand: "CattleKart Gold",
    name: "PrimeFinish 14% High-Energy Fattening Ration",
    image: "",
    category: "beef",
    categoryLabel: "Fattening Feed",
    rating: 4.5,
    reviews: 67,
    bestseller: false,
    accentColor: "#7C2D12",
    form: "Coarse Pellet",
    protein: "14.5%",
    fat: "4.8%",
    fiber: "9.0%",
    description: "High-TDN maize & barley based fattening ration formulated for fast daily weight gain and meat finish.",
    feedingGuide: "Feed 1.5%–2.0% of body weight daily alongside dry roughage.",
    variants: [
      { weight: "50 kg", price: 1390, mrp: 1580, stock: 0 }
    ]
  },
  {
    id: "vitamin-chelate-5",
    sku: "CF-M01",
    brand: "VetNutri",
    name: "VitaMin Chelate Plus Mineral & Vitamin Mixture",
    image: "",
    category: "supplements",
    categoryLabel: "Mineral Mix",
    rating: 4.8,
    reviews: 276,
    bestseller: true,
    accentColor: "#0F766E",
    form: "Fine Premix",
    protein: "Premix",
    fat: "0.5%",
    fiber: "1.0%",
    description: "Chelated Zinc, Copper, Calcium, Phosphorus & Vitamins A, D3, E for better fertility, immunity, and strong hooves.",
    feedingGuide: "Mix 50g–75g per animal daily into feed.",
    variants: [
      { weight: "5 kg", price: 495, mrp: 620, stock: 35 },
      { weight: "25 kg", price: 2150, mrp: 2600, stock: 10 }
    ]
  },
  {
    id: "molasses-lick-10",
    sku: "CF-L10",
    brand: "VetNutri",
    name: "Urea-Molasses Mineral Lick Block (10 kg)",
    image: "",
    category: "blocks",
    categoryLabel: "Lick Blocks",
    rating: 4.6,
    reviews: 118,
    bestseller: false,
    accentColor: "#155E75",
    form: "Solid Lick Block",
    protein: "24% Eq.",
    fat: "1.0%",
    fiber: "2.0%",
    description: "Slow-release energy and mineral lick block that improves dry straw digestion and prevents mineral deficiency.",
    feedingGuide: "Keep 1 block per 8–10 cattle in a covered manger with water nearby.",
    variants: [
      { weight: "10 kg", price: 420, mrp: 500, stock: 26 }
    ]
  }
];
