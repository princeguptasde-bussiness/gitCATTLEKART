/**
 * Google Apps Script — CattleKart Master Catalog, Orders & Auto-Inventory Sync
 *
 * Manage everything directly from Google Sheets (no code edits needed):
 * - Edit Product Name, Brand, Category, Weight, Available Stock, Price, MRP,
 *   Image URL, Protein, Description, and Feeding Guide in the "Inventory" tab.
 * - Add a new row with a new Product ID to add a new product to CattleKart.
 * - Add multiple rows with the same Product ID and different Weights (e.g. 25 kg, 50 kg)
 *   to offer multiple bag sizes.
 * - When an order's Status in the "Orders" tab is changed to "Delivered",
 *   onEdit() automatically deducts the delivered quantity from "Inventory".
 */

const ORDERS_SHEET = "Orders";
const INVENTORY_SHEET = "Inventory";
function getAdminPin() {
  return PropertiesService.getScriptProperties().getProperty("ADMIN_PIN") || "";
}

const INVENTORY_HEADERS = [
  "Product ID",
  "Product Name",
  "Brand",
  "Category",
  "Weight",
  "Available Stock",
  "Price (INR)",
  "MRP (INR)",
  "Image URL",
  "Protein",
  "Description",
  "Feeding Guide",
  "Last Updated"
];

const DEFAULT_INVENTORY = [
  ["lactomax-22", "LactoMax Pro 22% High-Yield Dairy Pellet", "CattleKart Gold", "Dairy Pellets", "25 kg", 18, 760, 860, "", "22%", "Bypass-protein enriched dairy pellet for high-yielding cows and buffaloes (15–25+ L/day).", "Feed 400g–450g per liter of milk produced daily with green and dry fodder."],
  ["lactomax-22", "LactoMax Pro 22% High-Yield Dairy Pellet", "CattleKart Gold", "Dairy Pellets", "50 kg", 24, 1450, 1650, "", "22%", "Bypass-protein enriched dairy pellet for high-yielding cows and buffaloes (15–25+ L/day).", "Feed 400g–450g per liter of milk produced daily with green and dry fodder."],
  ["dairy-care-18", "DairyCare 18% Balanced Cow & Buffalo Feed", "KisanChoice", "Dairy Pellets", "25 kg", 12, 660, 750, "", "18%", "Everyday balanced concentrate feed for mid-lactation dairy cattle. Easy to digest with added rumen buffers.", "Feed 1.5 kg maintenance + 400g per liter of milk daily."],
  ["dairy-care-18", "DairyCare 18% Balanced Cow & Buffalo Feed", "KisanChoice", "Dairy Pellets", "50 kg", 30, 1280, 1460, "", "18%", "Everyday balanced concentrate feed for mid-lactation dairy cattle. Easy to digest with added rumen buffers.", "Feed 1.5 kg maintenance + 400g per liter of milk daily."],
  ["sarson-khal-pure", "Pure Mustard Oilcake (Sarson Khal) Grade-A", "Mandi Fresh", "Khal & Choker", "25 kg", 14, 850, 950, "", "36%", "Cold-pressed pure mustard oilcake (khal) with rich natural oil content to boost milk fat and winter energy.", "Soak 1.0–1.5 kg in water for 3–4 hours before mixing with choker and fodder."],
  ["sarson-khal-pure", "Pure Mustard Oilcake (Sarson Khal) Grade-A", "Mandi Fresh", "Khal & Choker", "50 kg", 9, 1640, 1850, "", "36%", "Cold-pressed pure mustard oilcake (khal) with rich natural oil content to boost milk fat and winter energy.", "Soak 1.0–1.5 kg in water for 3–4 hours before mixing with choker and fodder."],
  ["binola-khal", "Cottonseed Oilcake (Binola Khal) Premium", "Mandi Fresh", "Khal & Choker", "25 kg", 4, 920, 1050, "", "25%", "Natural cottonseed cake rich in bypass protein and healthy fats—ideal for buffalo milk fat enhancement.", "Soak 1–2 kg in clean water and feed with daily concentrate ration."],
  ["binola-khal", "Cottonseed Oilcake (Binola Khal) Premium", "Mandi Fresh", "Khal & Choker", "50 kg", 11, 1790, 2050, "", "25%", "Natural cottonseed cake rich in bypass protein and healthy fats—ideal for buffalo milk fat enhancement.", "Soak 1–2 kg in clean water and feed with daily concentrate ration."],
  ["wheat-choker-fine", "Fresh Wheat Bran (Gehu Choker) Clean Pack", "AgroMill", "Khal & Choker", "25 kg", 22, 590, 680, "", "14%", "Dust-free, fresh milled wheat choker providing digestible fiber, phosphorus, and palatability for all cattle.", "Mix 1–2 kg daily with soaked khal or dry fodder."],
  ["wheat-choker-fine", "Fresh Wheat Bran (Gehu Choker) Clean Pack", "AgroMill", "Khal & Choker", "50 kg", 16, 1140, 1320, "", "14%", "Dust-free, fresh milled wheat choker providing digestible fiber, phosphorus, and palatability for all cattle.", "Mix 1–2 kg daily with soaked khal or dry fodder."],
  ["calf-start-20", "CalfStart Gold 20% Mini Starter Pellet", "CattleKart Gold", "Calf Starter", "25 kg", 15, 890, 990, "", "20.5%", "Sweet, milk-solid enriched starter feed for calves (Week 1 to 12) for rapid rumen development.", "Offer free-choice from day 7 onwards in a clean feeder."],
  ["heifer-grower-17", "HeiferGrow 17% Frame Builder Feed", "KisanChoice", "Calf Starter", "50 kg", 8, 1320, 1490, "", "17%", "Fortified grower ration for 3–18 month heifers to support skeletal growth and timely first conception.", "Feed 1.5–2.5 kg per heifer daily based on body weight."],
  ["prime-finisher-14", "PrimeFinish 14% High-Energy Fattening Ration", "CattleKart Gold", "Fattening Feed", "50 kg", 0, 1390, 1580, "", "14.5%", "High-TDN maize & barley based fattening ration formulated for fast daily weight gain.", "Feed 1.5%–2.0% of body weight daily alongside dry roughage."],
  ["vitamin-chelate-5", "VitaMin Chelate Plus Mineral & Vitamin Mixture", "VetNutri", "Mineral Mix", "5 kg", 35, 495, 620, "", "Premix", "Chelated Zinc, Copper, Calcium, Phosphorus & Vitamins A, D3, E for better fertility and immunity.", "Mix 50g–75g per animal daily into feed."],
  ["vitamin-chelate-5", "VitaMin Chelate Plus Mineral & Vitamin Mixture", "VetNutri", "Mineral Mix", "25 kg", 10, 2150, 2600, "", "Premix", "Chelated Zinc, Copper, Calcium, Phosphorus & Vitamins A, D3, E for better fertility and immunity.", "Mix 50g–75g per animal daily into feed."],
  ["molasses-lick-10", "Urea-Molasses Mineral Lick Block (10 kg)", "VetNutri", "Lick Blocks", "10 kg", 26, 420, 500, "", "24% Eq.", "Slow-release energy and mineral lick block that improves dry straw digestion.", "Keep 1 block per 8–10 cattle in a covered manger with water nearby."]
];

function getOrCreateOrdersSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(ORDERS_SHEET);
  if (!sheet) {
    sheet = ss.insertSheet(ORDERS_SHEET);
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      "Order ID",
      "Date & Time",
      "Customer Name",
      "Phone",
      "Address",
      "Delivery Mode",
      "Payment Mode",
      "Items",
      "Total Amount (INR)",
      "Status",
      "Stock Updated",
      "Items JSON"
    ]);
    sheet.getRange(1, 1, 1, 12).setFontWeight("bold");
    sheet.setFrozenRows(1);

    const statusRule = SpreadsheetApp.newDataValidation()
      .requireValueInList(["New", "Confirmed", "Out for Delivery", "Delivered", "Cancelled"], true)
      .setAllowInvalid(false)
      .build();
    sheet.getRange("J2:J1000").setDataValidation(statusRule);
  }

  return sheet;
}

function getOrCreateInventorySheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(INVENTORY_SHEET);
  if (!sheet) {
    sheet = ss.insertSheet(INVENTORY_SHEET);
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(INVENTORY_HEADERS);
    sheet.getRange(1, 1, 1, INVENTORY_HEADERS.length).setFontWeight("bold");
    sheet.setFrozenRows(1);

    const catRule = SpreadsheetApp.newDataValidation()
      .requireValueInList(["Dairy Pellets", "Calf Starter", "Khal & Choker", "Fattening Feed", "Mineral Mix", "Lick Blocks"], true)
      .setAllowInvalid(true)
      .build();
    sheet.getRange("D2:D500").setDataValidation(catRule);

    const now = new Date().toLocaleString("en-IN");
    const rows = DEFAULT_INVENTORY.map((r) => [...r, now]);
    sheet.getRange(2, 1, rows.length, INVENTORY_HEADERS.length).setValues(rows);
  }

  return sheet;
}

function getHeaderMap(sheet) {
  const lastCol = sheet.getLastColumn();
  if (lastCol === 0) return {};
  const headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  const map = {};
  headers.forEach((h, idx) => {
    const key = String(h || "").trim().toLowerCase();
    if (key) map[key] = idx;
  });
  return map;
}

/**
 * Automatically runs when Status (Col J) in "Orders" is changed to "Delivered".
 */
function onEdit(e) {
  if (!e || !e.range) return;
  const sheet = e.range.getSheet();
  if (sheet.getName() !== ORDERS_SHEET) return;

  const row = e.range.getRow();
  const col = e.range.getColumn();
  if (row <= 1 || col !== 10) return; // Column 10 = Status

  const newStatus = String(e.range.getValue() || "").trim().toLowerCase();
  if (newStatus !== "delivered") return;

  const stockUpdatedCell = sheet.getRange(row, 11);
  const alreadyUpdated = String(stockUpdatedCell.getValue() || "").trim().toLowerCase();
  if (alreadyUpdated === "yes") return;

  const itemsJsonRaw = String(sheet.getRange(row, 12).getValue() || "").trim();
  if (!itemsJsonRaw) return;

  let items = [];
  try {
    items = JSON.parse(itemsJsonRaw);
  } catch (err) {
    return;
  }

  if (!Array.isArray(items) || items.length === 0) return;

  deductInventoryItems(items);
  stockUpdatedCell.setValue("Yes");
}

function deductInventoryItems(items) {
  const invSheet = getOrCreateInventorySheet();
  const lastRow = invSheet.getLastRow();
  const lastCol = invSheet.getLastColumn();
  if (lastRow < 2 || lastCol < 1) return;

  const colMap = getHeaderMap(invSheet);
  const idIdx = colMap["product id"] ?? 0;
  const weightIdx = colMap["weight"] ?? 4;
  const stockIdx = colMap["available stock"] ?? 5;
  const updatedIdx = colMap["last updated"];

  const range = invSheet.getRange(2, 1, lastRow - 1, lastCol);
  const values = range.getValues();
  const now = new Date().toLocaleString("en-IN");
  let changed = false;

  items.forEach((orderItem) => {
    const targetId = String(orderItem.productId || "").trim();
    const targetWeight = String(orderItem.weight || "").trim();
    const qty = Number(orderItem.qty || 0);
    if (!targetId || !targetWeight || qty <= 0) return;

    for (let i = 0; i < values.length; i++) {
      const rowId = String(values[i][idIdx] || "").trim();
      const rowWeight = String(values[i][weightIdx] || "").trim();
      if (rowId === targetId && rowWeight === targetWeight) {
        const currentStock = Number(values[i][stockIdx] || 0);
        values[i][stockIdx] = Math.max(0, currentStock - qty);
        if (typeof updatedIdx === "number") {
          values[i][updatedIdx] = now;
        }
        changed = true;
        break;
      }
    }
  });

  if (changed) {
    range.setValues(values);
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const raw = e && e.postData && e.postData.contents ? e.postData.contents : "{}";
    const data = JSON.parse(raw);

    if (data.action === "updateStatus") {
      if (String(data.pin || "").trim() !== getAdminPin()) {
        return ContentService
          .createTextOutput(JSON.stringify({ ok: false, error: "Invalid Shop PIN" }))
          .setMimeType(ContentService.MimeType.JSON);
      }

      const ordersSheet = getOrCreateOrdersSheet();
      const lastRow = ordersSheet.getLastRow();
      if (lastRow < 2) {
        return ContentService
          .createTextOutput(JSON.stringify({ ok: false, error: "Order not found" }))
          .setMimeType(ContentService.MimeType.JSON);
      }

      const range = ordersSheet.getRange(2, 1, lastRow - 1, 12);
      const rows = range.getValues();
      const targetOrderId = String(data.orderId || "").trim();
      const nextStatus = String(data.status || "").trim();
      let found = false;

      for (let i = 0; i < rows.length; i++) {
        if (String(rows[i][0] || "").trim() === targetOrderId) {
          rows[i][9] = nextStatus;
          if (nextStatus.toLowerCase() === "delivered" && String(rows[i][10] || "").trim().toLowerCase() !== "yes") {
            let parsedItems = [];
            try {
              parsedItems = JSON.parse(String(rows[i][11] || "[]"));
            } catch (err) {
              parsedItems = [];
            }
            if (Array.isArray(parsedItems) && parsedItems.length > 0) {
              deductInventoryItems(parsedItems);
              rows[i][10] = "Yes";
            }
          }
          found = true;
          break;
        }
      }

      if (found) {
        range.setValues(rows);
      }

      return ContentService
        .createTextOutput(JSON.stringify({ ok: found, orderId: targetOrderId, status: nextStatus }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    const ordersSheet = getOrCreateOrdersSheet();
    getOrCreateInventorySheet();

    const rawItems = Array.isArray(data.items) ? data.items : [];
    const itemsText = rawItems
      .map((i) => `${i.qty} x ${i.name} (${i.weight}) - ₹${i.price}`)
      .join("\n");

    const compactItems = rawItems.map((i) => ({
      productId: i.productId || "",
      weight: i.weight || "",
      qty: Number(i.qty || 0)
    }));

    ordersSheet.appendRow([
      data.orderId || "",
      data.date || new Date().toLocaleString("en-IN"),
      data.customerName || "",
      data.phone || "",
      data.address || "",
      data.deliveryMode || "",
      data.paymentMode || "",
      itemsText,
      data.total || 0,
      "New",
      "No",
      JSON.stringify(compactItems)
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, orderId: data.orderId || "" }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  const action = e && e.parameter ? String(e.parameter.action || "").trim() : "";

  if (action === "orders") {
    const pin = e && e.parameter ? String(e.parameter.pin || "").trim() : "";
    if (pin !== getAdminPin()) {
      return ContentService
        .createTextOutput(JSON.stringify({ ok: false, error: "Invalid Shop PIN" }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    const ordersSheet = getOrCreateOrdersSheet();
    const lastRow = ordersSheet.getLastRow();
    const orders = [];

    if (lastRow >= 2) {
      const values = ordersSheet.getRange(2, 1, lastRow - 1, 11).getValues();
      for (let i = values.length - 1; i >= 0; i--) {
        const row = values[i];
        if (!row[0]) continue;
        orders.push({
          orderId: String(row[0] || "").trim(),
          date: String(row[1] || "").trim(),
          customerName: String(row[2] || "").trim(),
          phone: String(row[3] || "").trim(),
          address: String(row[4] || "").trim(),
          deliveryMode: String(row[5] || "").trim(),
          paymentMode: String(row[6] || "").trim(),
          itemsText: String(row[7] || "").trim(),
          total: Number(row[8] || 0),
          status: String(row[9] || "New").trim(),
          stockUpdated: String(row[10] || "No").trim()
        });
      }
    }

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, orders }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  const invSheet = getOrCreateInventorySheet();
  const lastRow = invSheet.getLastRow();
  const lastCol = invSheet.getLastColumn();
  const inventory = [];

  if (lastRow >= 2 && lastCol >= 1) {
    const colMap = getHeaderMap(invSheet);
    const values = invSheet.getRange(2, 1, lastRow - 1, lastCol).getValues();

    const getVal = (row, name, fallbackIdx) => {
      const idx = typeof colMap[name] === "number" ? colMap[name] : fallbackIdx;
      return typeof idx === "number" ? row[idx] : "";
    };

    values.forEach((row) => {
      const productId = String(getVal(row, "product id", 0) || "").trim();
      if (!productId) return;

      inventory.push({
        productId,
        name: String(getVal(row, "product name", 1) || "").trim(),
        brand: String(getVal(row, "brand", 2) || "").trim(),
        categoryLabel: String(getVal(row, "category", 3) || "").trim(),
        weight: String(getVal(row, "weight", 4) || "").trim(),
        stock: Number(getVal(row, "available stock", 5) || 0),
        price: Number(getVal(row, "price (inr)", 6) || 0),
        mrp: Number(getVal(row, "mrp (inr)", 7) || 0),
        image: String(getVal(row, "image url", 8) || "").trim(),
        protein: String(getVal(row, "protein", 9) || "").trim(),
        description: String(getVal(row, "description", 10) || "").trim(),
        feedingGuide: String(getVal(row, "feeding guide", 11) || "").trim()
      });
    });
  }

  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, inventory }))
    .setMimeType(ContentService.MimeType.JSON);
}
