# CattleKart — Online Cattle Feed Store

A Flipkart-style e-commerce web app built with plain **HTML, CSS, and JavaScript** so customers can browse cattle feed available in your shop, filter by pack size/price/category, add items to cart, and place orders online. Ready to deploy on **GitHub Pages** with **Google Sheets** as your free order database.

---

## How to Update Products Yourself

All products, prices, images, bag weights, and stock counts live in a single file: **[js/products.js](js/products.js)**.

Each product inside `window.PRODUCTS` looks like this:

```js
{
  id: "lactomax-22",
  sku: "CF-D22",
  brand: "CattleKart Gold",
  name: "LactoMax Pro 22% High-Yield Dairy Pellet",
  image: "images/lactomax.jpg",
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
  description: "Bypass-protein enriched dairy pellet...",
  feedingGuide: "Feed 400g–450g per liter of milk...",
  variants: [
    { weight: "25 kg", price: 760, mrp: 860, stock: 18 },
    { weight: "50 kg", price: 1450, mrp: 1650, stock: 24 }
  ]
}
```

### 1. Update Product Image
- **Option A (Recommended — Local Photo):**
  1. Put your product photo (`.jpg`, `.png`, or `.webp`) inside the `images/` folder (e.g., `images/lactomax.jpg`).
  2. Set `image: "images/lactomax.jpg"` for that product in `js/products.js`.
- **Option B (Image Link):**
  - Paste any public HTTPS image URL: `image: "https://example.com/bag.jpg"`.
- Leave `image: ""` to keep the built-in feed bag illustration.

### 2. Update Product Name & Brand
- Change the `name` field (e.g., `name: "Super Milk 20% Dairy Feed"`) and `brand` field in `js/products.js`.

### 3. Update Bag Weight, Price & MRP
- Inside the `variants` array of each product:
  - `weight`: Bag weight label shown on the selector button (e.g., `"25 kg"`, `"50 kg"`, `"10 kg"`).
  - `price`: Your selling price in ₹ (no comma, e.g., `1450`).
  - `mrp`: Original MRP in ₹ (the discount `% off` is calculated automatically).
  - You can add or remove pack sizes by adding/removing `{ weight: "...", price: ..., mrp: ..., stock: ... }` lines.

### 4. Update Available Stock Quantity
- Change `stock` inside each variant:
  - `stock: 20` → shows **In Stock (20 bags available)**
  - `stock: 3` → shows **Hurry! Only 3 left in shop**
  - `stock: 0` → shows **Currently Out of Stock** and disables the Cart/Buy buttons automatically.

> **Important:** After editing `js/products.js` or adding images in `images/`, push your changes to GitHub (`git add . && git commit -m "Update products" && git push`) so your live GitHub Pages site updates within 1–2 minutes.

---

## Connect Your Google Sheet Order Database & Auto-Stock Sync

1. Open [Google Sheets](https://sheets.google.com) and create a blank spreadsheet (e.g., `CattleKart Orders`).
2. Click **Extensions → Apps Script**, delete the default code, and paste [google-apps-script/Code.gs](google-apps-script/Code.gs).
3. Click **Deploy → New deployment → Web app**:
   - **Execute as**: `Me`
   - **Who has access**: `Anyone`
4. Copy the Web App URL (`/exec`) and paste it into `googleSheetWebhookUrl` inside `window.STORE_CONFIG` in [js/products.js](js/products.js).

### How to Update Photo, Price, Weight, Name & Stock Directly from Google Sheets
Once connected, the **`Inventory`** tab in your Google Sheet controls your live store—you don't need to edit code or push to GitHub:

| Column | What it controls | Example |
|---|---|---|
| **Product ID** | Groups bag sizes into one product card | `lactomax-22` |
| **Product Name** | Title shown on CattleKart | `LactoMax Pro 22% Dairy Pellet` |
| **Brand** | Brand label on the card | `CattleKart Gold` |
| **Category** | Filter category (`Dairy Pellets`, `Calf Starter`, `Khal & Choker`, `Fattening Feed`, `Mineral Mix`, `Lick Blocks`) | `Dairy Pellets` |
| **Weight** | Bag weight button (`25 kg`, `50 kg`, `30 kg`, etc.) | `50 kg` |
| **Available Stock** | Quantity in shop (auto-deducted on `Delivered`) | `24` |
| **Price (INR)** | Selling price shown on CattleKart | `1450` |
| **MRP (INR)** | Original MRP (discount % auto-calculated) | `1650` |
| **Image URL** | Product photo (`https://...`, `images/bag.jpg`, or a Google Drive share link set to "Anyone with the link") | `https://drive.google.com/file/d/.../view` |

- **Add a new bag weight** to an existing product: Insert a new row with the **same `Product ID`** and a different **`Weight`** and **`Price (INR)`**.
- **Add a brand-new product**: Insert a new row with a **new `Product ID`** (e.g., `mustard-cake-special`).
- *(Note: If you deployed an earlier 7-column version of `Inventory`, delete the old `Inventory` sheet tab once and reload your Web App URL so the new 13-column `Inventory` tab is generated automatically.)*

### How Automatic Quantity Deduction Works
1. In the **`Orders`** tab, column **J (`Status`)** has a dropdown (`New`, `Confirmed`, `Out for Delivery`, `Delivered`, `Cancelled`).
2. Whenever you change an order's **Status** to **`Delivered`**, the built-in `onEdit` trigger in `Code.gs` **automatically subtracts** each delivered bag quantity from the **`Inventory`** tab and marks **`Stock Updated = Yes`** (preventing double-deduction).
3. Whenever any customer opens **CattleKart**, the storefront fetches live products, photos, weights, prices, and stock directly from your **`Inventory`** tab.

## Deploy on GitHub Pages

1. Push the folder to GitHub:
   ```bash
   git init
   git add .
   git commit -m "CattleKart online store"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
2. On GitHub, open **Settings → Pages**.
3. Set **Source** to **Deploy from a branch**, select **`main`** and **`/ (root)`**, and click **Save**.
