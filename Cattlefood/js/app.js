(function () {
  const products = window.PRODUCTS || [];
  const config = window.STORE_CONFIG || {
    shopName: "CattleKart",
    phone: "+91 98765 43210",
    whatsappNumber: "919876543210",
    address: "Plot 42, Agro Mandi Road",
    freeDeliveryAbove: 2000,
    deliveryFee: 120
  };

  const state = {
    category: "all",
    search: "",
    priceRange: "all",
    packWeights: [],
    minRating: 0,
    inStockOnly: false,
    wishlistOnly: false,
    sort: "popular",
    selectedVariantByProduct: {},
    cart: loadStorage("cf_cart", []),
    wishlist: loadStorage("cf_wishlist", []),
    orders: loadStorage("cf_orders", [])
  };

  products.forEach((p) => {
    state.selectedVariantByProduct[p.id] = 0;
  });

  // DOM References
  const productGrid = document.getElementById("productGrid");
  const emptyState = document.getElementById("emptyState");
  const resultsSummary = document.getElementById("resultsSummary");
  const categoryStrip = document.getElementById("categoryStrip");
  const headerSearchForm = document.getElementById("headerSearchForm");
  const searchInput = document.getElementById("searchInput");
  const sortTabs = document.getElementById("sortTabs");
  const filtersSidebar = document.getElementById("filtersSidebar");
  const mobileFilterBtn = document.getElementById("mobileFilterBtn");
  const clearAllFiltersBtn = document.getElementById("clearAllFiltersBtn");
  const resetFromEmptyBtn = document.getElementById("resetFromEmptyBtn");
  const inStockOnlyCheck = document.getElementById("inStockOnlyCheck");
  const wishlistOnlyCheck = document.getElementById("wishlistOnlyCheck");

  const cartCountBadge = document.getElementById("cartCountBadge");
  const drawerCartCount = document.getElementById("drawerCartCount");
  const openCartBtn = document.getElementById("openCartBtn");
  const closeCartBtn = document.getElementById("closeCartBtn");
  const cartDrawer = document.getElementById("cartDrawer");
  const cartBackdrop = document.getElementById("cartBackdrop");
  const cartItemsContainer = document.getElementById("cartItemsContainer");
  const cartFooter = document.getElementById("cartFooter");
  const freeDeliveryBanner = document.getElementById("freeDeliveryBanner");
  const summaryMrp = document.getElementById("summaryMrp");
  const summaryDiscount = document.getElementById("summaryDiscount");
  const summaryDelivery = document.getElementById("summaryDelivery");
  const summaryTotal = document.getElementById("summaryTotal");
  const proceedCheckoutBtn = document.getElementById("proceedCheckoutBtn");

  const productModal = document.getElementById("productModal");
  const productModalBody = document.getElementById("productModalBody");
  const closeProductModalBtn = document.getElementById("closeProductModalBtn");

  const checkoutModal = document.getElementById("checkoutModal");
  const checkoutBody = document.getElementById("checkoutBody");
  const closeCheckoutBtn = document.getElementById("closeCheckoutBtn");

  const ordersModal = document.getElementById("ordersModal");
  const ordersListBody = document.getElementById("ordersListBody");
  const openOrdersBtn = document.getElementById("openOrdersBtn");
  const closeOrdersBtn = document.getElementById("closeOrdersBtn");
  const ordersCountBadge = document.getElementById("ordersCountBadge");

  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function loadStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage failures
    }
  }

  function formatINR(amount) {
    return "₹" + Number(amount).toLocaleString("en-IN");
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  }

  function getActiveVariant(product) {
    const idx = state.selectedVariantByProduct[product.id] || 0;
    return product.variants[idx] || product.variants[0];
  }

  function getDiscountPct(price, mrp) {
    if (!mrp || mrp <= price) return 0;
    return Math.round(((mrp - price) / mrp) * 100);
  }

  function renderBagSvg(product, weightLabel) {
    const color = product.accentColor || "#1B4332";
    return `
      <svg width="112" height="118" viewBox="0 0 112 118" fill="none" aria-hidden="true">
        <path d="M24 20 L88 20 L95 34 L95 100 C95 106 90 110 84 110 L28 110 C22 110 17 106 17 100 L17 34 Z" fill="#FFFFFF" stroke="${color}" stroke-width="2.5"/>
        <path d="M24 20 L88 20 L84 12 L28 12 Z" fill="${color}" />
        <rect x="26" y="40" width="60" height="44" rx="6" fill="${color}" fill-opacity="0.1" />
        <text x="56" y="59" text-anchor="middle" fill="${color}" font-family="Inter, sans-serif" font-size="13" font-weight="800">${escapeHtml(weightLabel)}</text>
        <text x="56" y="75" text-anchor="middle" fill="#4b5563" font-family="Inter, sans-serif" font-size="9" font-weight="700">${escapeHtml(product.protein)} CP</text>
      </svg>
    `;
  }

  function normalizeImageUrl(rawUrl) {
    const url = String(rawUrl || "").trim();
    if (!url) return "";

    const driveFileMatch = url.match(/drive\.google\.com\/file\/d\/([^/]+)/i);
    if (driveFileMatch) {
      return `https://lh3.googleusercontent.com/d/${driveFileMatch[1]}`;
    }

    const driveOpenMatch = url.match(/drive\.google\.com\/open\?id=([^&]+)/i);
    if (driveOpenMatch) {
      return `https://lh3.googleusercontent.com/d/${driveOpenMatch[1]}`;
    }

    return url;
  }

  function renderProductVisual(product, weightLabel) {
    const imgSrc = normalizeImageUrl(product.image);
    if (!imgSrc) {
      return renderBagSvg(product, weightLabel);
    }
    return `
      <img
        class="product-photo"
        src="${escapeHtml(imgSrc)}"
        alt="${escapeHtml(product.name)}"
        loading="lazy"
        onerror="this.style.display='none'; this.nextElementSibling.style.display='block';"
      />
      <span style="display:none;">${renderBagSvg(product, weightLabel)}</span>
    `;
  }

  function getFilteredProducts() {
    const q = state.search.trim().toLowerCase();

    const list = products.filter((p) => {
      const variant = getActiveVariant(p);

      if (state.category !== "all" && p.category !== state.category) return false;

      if (q) {
        const hay = `${p.name} ${p.brand} ${p.categoryLabel} ${p.sku} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (state.priceRange === "under-800" && variant.price >= 800) return false;
      if (state.priceRange === "800-1500" && (variant.price < 800 || variant.price > 1500)) return false;
      if (state.priceRange === "above-1500" && variant.price <= 1500) return false;

      if (state.packWeights.length > 0) {
        const hasWeight = p.variants.some((v) => state.packWeights.includes(v.weight));
        if (!hasWeight) return false;
      }

      if (p.rating < state.minRating) return false;

      if (state.inStockOnly && variant.stock <= 0) return false;
      if (state.wishlistOnly && !state.wishlist.includes(p.id)) return false;

      return true;
    });

    list.sort((a, b) => {
      const va = getActiveVariant(a);
      const vb = getActiveVariant(b);
      switch (state.sort) {
        case "price-asc":
          return va.price - vb.price;
        case "price-desc":
          return vb.price - va.price;
        case "discount-desc":
          return getDiscountPct(vb.price, vb.mrp) - getDiscountPct(va.price, va.mrp);
        case "popular":
        default:
          return b.reviews - a.reviews;
      }
    });

    return list;
  }

  function renderProducts() {
    const items = getFilteredProducts();
    resultsSummary.textContent = `Showing ${items.length} of ${products.length} items available in shop`;

    if (items.length === 0) {
      productGrid.innerHTML = "";
      emptyState.hidden = false;
      return;
    }

    emptyState.hidden = true;
    productGrid.innerHTML = items
      .map((p) => {
        const activeIdx = state.selectedVariantByProduct[p.id] || 0;
        const variant = getActiveVariant(p);
        const discount = getDiscountPct(variant.price, variant.mrp);
        const isSaved = state.wishlist.includes(p.id);
        const outOfStock = variant.stock <= 0;
        const lowStock = variant.stock > 0 && variant.stock <= 5;

        let stockLabel = `In Stock (${variant.stock} bags available)`;
        let stockClass = "stock-ok";
        if (outOfStock) {
          stockLabel = "Currently Out of Stock";
          stockClass = "stock-out";
        } else if (lowStock) {
          stockLabel = `Hurry! Only ${variant.stock} left in shop`;
          stockClass = "stock-low";
        }

        return `
          <article class="product-card" data-product-id="${escapeHtml(p.id)}">
            <div class="card-media" data-open-detail="${escapeHtml(p.id)}">
              ${p.bestseller ? '<span class="bestseller-tag">BESTSELLER</span>' : ""}
              <button
                type="button"
                class="wishlist-btn ${isSaved ? "saved" : ""}"
                data-wishlist="${escapeHtml(p.id)}"
                aria-label="Save to wishlist"
                title="Save to wishlist"
              >
                ${isSaved ? "♥" : "♡"}
              </button>
              ${renderProductVisual(p, variant.weight)}
            </div>

            <div class="card-content">
              <div class="card-brand">${escapeHtml(p.brand)} &bull; ${escapeHtml(p.categoryLabel)}</div>
              <h3 class="card-title" data-open-detail="${escapeHtml(p.id)}">${escapeHtml(p.name)}</h3>

              <div class="rating-row">
                <span class="rating-pill">${p.rating.toFixed(1)} ★</span>
                <span class="review-count">(${p.reviews} buyers)</span>
              </div>

              <div class="variant-chips" role="group" aria-label="Pack Weight">
                ${p.variants
                  .map(
                    (v, idx) => `
                  <button
                    type="button"
                    class="variant-chip ${idx === activeIdx ? "active" : ""}"
                    data-variant-product="${escapeHtml(p.id)}"
                    data-variant-idx="${idx}"
                  >
                    ${escapeHtml(v.weight)}
                  </button>
                `
                  )
                  .join("")}
              </div>

              <div class="price-row-card">
                <span class="selling-price">${formatINR(variant.price)}</span>
                <span class="mrp-price">${formatINR(variant.mrp)}</span>
                ${discount > 0 ? `<span class="discount-pct">${discount}% off</span>` : ""}
              </div>

              <div class="stock-text ${stockClass}">${stockLabel}</div>

              <div class="card-buttons">
                <button
                  type="button"
                  class="btn btn-cart"
                  data-add-cart="${escapeHtml(p.id)}"
                  ${outOfStock ? "disabled" : ""}
                >
                  ADD TO CART
                </button>
                <button
                  type="button"
                  class="btn btn-buy"
                  data-buy-now="${escapeHtml(p.id)}"
                  ${outOfStock ? "disabled" : ""}
                >
                  BUY NOW
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function addToCart(productId, variantIdx, qty = 1, openCartAfter = false) {
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    const vIdx = typeof variantIdx === "number" ? variantIdx : state.selectedVariantByProduct[productId] || 0;
    const variant = product.variants[vIdx] || product.variants[0];
    if (variant.stock <= 0) {
      showToast("This item is currently out of stock.");
      return;
    }

    const existing = state.cart.find((c) => c.productId === productId && c.weight === variant.weight);
    if (existing) {
      const nextQty = Math.min(variant.stock, existing.qty + qty);
      existing.qty = nextQty;
    } else {
      state.cart.push({
        productId: product.id,
        weight: variant.weight,
        qty: Math.min(variant.stock, qty)
      });
    }

    saveStorage("cf_cart", state.cart);
    updateCartUI();
    showToast(`${product.name} (${variant.weight}) added to cart`);

    if (openCartAfter) {
      openCartDrawer();
    }
  }

  function calculateTotals(deliveryMode = "Home / Farm Delivery") {
    let totalMrp = 0;
    let subtotal = 0;
    let totalItems = 0;

    const lineItems = state.cart
      .map((entry) => {
        const product = products.find((p) => p.id === entry.productId);
        if (!product) return null;
        const variant = product.variants.find((v) => v.weight === entry.weight) || product.variants[0];
        totalMrp += variant.mrp * entry.qty;
        subtotal += variant.price * entry.qty;
        totalItems += entry.qty;
        return { product, variant, qty: entry.qty };
      })
      .filter(Boolean);

    const discount = Math.max(0, totalMrp - subtotal);
    const isSelfPickup = deliveryMode.includes("Self Pickup");
    const deliveryFee =
      subtotal === 0 || isSelfPickup || subtotal >= config.freeDeliveryAbove ? 0 : config.deliveryFee;

    return {
      lineItems,
      totalItems,
      totalMrp,
      subtotal,
      discount,
      deliveryFee,
      grandTotal: subtotal + deliveryFee
    };
  }

  function updateCartUI() {
    const totals = calculateTotals();
    cartCountBadge.textContent = String(totals.totalItems);
    drawerCartCount.textContent = String(totals.totalItems);

    if (totals.lineItems.length === 0) {
      freeDeliveryBanner.textContent = `Add items worth ${formatINR(config.freeDeliveryAbove)} or more for FREE local delivery.`;
      cartItemsContainer.innerHTML = `
        <div style="text-align:center; padding: 2.5rem 0.5rem; color: var(--text-muted);">
          <p><strong>Your cart is empty!</strong></p>
          <p style="font-size: 0.86rem;">Add cattle feed bags, oilcakes, or mineral supplements from the store.</p>
        </div>
      `;
      cartFooter.hidden = true;
      return;
    }

    cartFooter.hidden = false;
    if (totals.subtotal >= config.freeDeliveryAbove) {
      freeDeliveryBanner.textContent = "🎉 Eligible for FREE local shop delivery!";
    } else {
      const remaining = config.freeDeliveryAbove - totals.subtotal;
      freeDeliveryBanner.textContent = `Add ${formatINR(remaining)} more for FREE delivery (or choose Self Pickup).`;
    }

    cartItemsContainer.innerHTML = totals.lineItems
      .map(({ product, variant, qty }) => {
        return `
          <div class="cart-item">
            <div class="cart-item-info">
              <strong>${escapeHtml(product.name)}</strong>
              <div class="cart-item-meta">${escapeHtml(variant.weight)} &bull; ${formatINR(variant.price)} each</div>
              <div class="qty-stepper">
                <button type="button" data-cart-dec="${escapeHtml(product.id)}" data-weight="${escapeHtml(variant.weight)}" aria-label="Decrease quantity">−</button>
                <span>${qty}</span>
                <button type="button" data-cart-inc="${escapeHtml(product.id)}" data-weight="${escapeHtml(variant.weight)}" aria-label="Increase quantity">+</button>
              </div>
            </div>
            <div class="cart-item-right">
              <strong>${formatINR(variant.price * qty)}</strong>
              <button type="button" class="remove-item-btn" data-cart-remove="${escapeHtml(product.id)}" data-weight="${escapeHtml(variant.weight)}">Remove</button>
            </div>
          </div>
        `;
      })
      .join("");

    summaryMrp.textContent = formatINR(totals.totalMrp);
    summaryDiscount.textContent = `-${formatINR(totals.discount)}`;
    summaryDelivery.textContent = totals.deliveryFee === 0 ? "FREE" : formatINR(totals.deliveryFee);
    summaryTotal.textContent = formatINR(totals.grandTotal);
  }

  function openCartDrawer() {
    updateCartUI();
    cartDrawer.hidden = false;
    cartBackdrop.hidden = false;
  }

  function closeCartDrawer() {
    cartDrawer.hidden = true;
    cartBackdrop.hidden = true;
  }

  function openProductDetail(productId) {
    const p = products.find((item) => item.id === productId);
    if (!p) return;
    const activeIdx = state.selectedVariantByProduct[p.id] || 0;
    const variant = getActiveVariant(p);
    const discount = getDiscountPct(variant.price, variant.mrp);
    const outOfStock = variant.stock <= 0;

    productModalBody.innerHTML = `
      <div class="detail-grid">
        <div class="detail-visual">
          ${renderProductVisual(p, variant.weight)}
        </div>
        <div>
          <div class="card-brand">${escapeHtml(p.brand)} &bull; SKU: ${escapeHtml(p.sku)}</div>
          <h2 id="modalTitle" style="margin:0.25rem 0 0.5rem; font-size:1.25rem;">${escapeHtml(p.name)}</h2>
          <div class="rating-row">
            <span class="rating-pill">${p.rating.toFixed(1)} ★</span>
            <span class="review-count">${p.reviews} verified dairy buyers</span>
          </div>

          <div class="price-row-card" style="margin:0.75rem 0;">
            <span class="selling-price" style="font-size:1.45rem;">${formatINR(variant.price)}</span>
            <span class="mrp-price">${formatINR(variant.mrp)}</span>
            ${discount > 0 ? `<span class="discount-pct">${discount}% off</span>` : ""}
          </div>

          <div style="margin-bottom:0.85rem;">
            <div style="font-size:0.8rem; font-weight:700; margin-bottom:0.35rem;">Select Pack Size:</div>
            <div class="variant-chips">
              ${p.variants
                .map(
                  (v, idx) => `
                <button
                  type="button"
                  class="variant-chip ${idx === activeIdx ? "active" : ""}"
                  data-modal-variant="${idx}"
                  data-product="${escapeHtml(p.id)}"
                >
                  ${escapeHtml(v.weight)} (${formatINR(v.price)})
                </button>
              `
                )
                .join("")}
            </div>
          </div>

          <p style="font-size:0.88rem; color:var(--text-muted); margin-bottom:0.75rem;">${escapeHtml(p.description)}</p>

          <table class="specs-table">
            <tr><th>Form</th><td>${escapeHtml(p.form)}</td></tr>
            <tr><th>Crude Protein</th><td>${escapeHtml(p.protein)}</td></tr>
            <tr><th>Crude Fat / Fiber</th><td>${escapeHtml(p.fat)} / ${escapeHtml(p.fiber)}</td></tr>
            <tr><th>Feeding Guide</th><td>${escapeHtml(p.feedingGuide)}</td></tr>
          </table>

          <div class="card-buttons" style="margin-top:1rem;">
            <button type="button" class="btn btn-cart" data-modal-add="${escapeHtml(p.id)}" ${outOfStock ? "disabled" : ""}>
              ADD TO CART
            </button>
            <button type="button" class="btn btn-buy" data-modal-buy="${escapeHtml(p.id)}" ${outOfStock ? "disabled" : ""}>
              BUY NOW
            </button>
          </div>
        </div>
      </div>
    `;
    productModal.hidden = false;
  }

  function renderCheckoutForm() {
    checkoutBody.innerHTML = `
      <h2 id="checkoutTitle" style="margin-top:0;">Checkout — Delivery &amp; Payment</h2>
      <form id="checkoutForm" class="checkout-form">
        <div class="form-grid">
          <label>
            Customer / Dairy Name *
            <input type="text" id="chkName" required placeholder="e.g., Ramesh Dairy Farm" />
          </label>
          <label>
            Mobile Number *
            <input type="tel" id="chkPhone" required placeholder="10-digit mobile number" />
          </label>
        </div>
        <label>
          Delivery Address / Village / Landmark *
          <textarea id="chkAddress" rows="2" required placeholder="House/Farm No., Village/Street, Pin Code"></textarea>
        </label>

        <div class="form-grid">
          <label>
            Delivery Option
            <select id="chkDeliveryMode">
              <option value="Home / Farm Delivery">Home / Farm Delivery</option>
              <option value="Self Pickup from Shop">Self Pickup from Shop (Free)</option>
            </select>
          </label>
          <label>
            Payment Method
            <select id="chkPaymentMode">
              <option value="Cash on Delivery">Cash on Delivery (COD)</option>
              <option value="UPI on Delivery">UPI / PhonePe / GPay on Delivery</option>
              <option value="Pay at Shop">Pay at Shop Counter</option>
            </select>
          </label>
        </div>

        <div class="checkout-summary-box" id="checkoutSummaryBox"></div>

        <button type="submit" class="btn btn-buy full-width" id="confirmOrderBtn">CONFIRM ORDER</button>
      </form>
    `;

    const deliverySelect = document.getElementById("chkDeliveryMode");
    const summaryBox = document.getElementById("checkoutSummaryBox");
    const form = document.getElementById("checkoutForm");
    const confirmBtn = document.getElementById("confirmOrderBtn");

    function updateSummary() {
      const totals = calculateTotals(deliverySelect.value);
      summaryBox.innerHTML = `
        <strong>Order Summary (${totals.totalItems} items)</strong>
        <div style="margin:0.45rem 0; color:var(--text-muted);">
          ${totals.lineItems
            .map((li) => `<div>${li.qty} × ${escapeHtml(li.product.name)} (${escapeHtml(li.variant.weight)}) — ${formatINR(li.variant.price * li.qty)}</div>`)
            .join("")}
        </div>
        <div>Delivery Fee: <strong>${totals.deliveryFee === 0 ? "FREE" : formatINR(totals.deliveryFee)}</strong></div>
        <div style="font-size:1rem; margin-top:0.35rem;">Payable Total: <strong>${formatINR(totals.grandTotal)}</strong></div>
      `;
    }

    updateSummary();
    deliverySelect.addEventListener("change", updateSummary);

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const name = document.getElementById("chkName").value.trim();
      const phone = document.getElementById("chkPhone").value.trim();
      const address = document.getElementById("chkAddress").value.trim();
      const deliveryMode = deliverySelect.value;
      const paymentMode = document.getElementById("chkPaymentMode").value;
      const totals = calculateTotals(deliveryMode);

      const orderId = "CF-" + Math.floor(100000 + Math.random() * 900000);
      const newOrder = {
        orderId,
        date: new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }),
        customerName: name,
        phone,
        address,
        deliveryMode,
        paymentMode,
        total: totals.grandTotal,
        items: totals.lineItems.map((li) => ({
          productId: li.product.id,
          name: li.product.name,
          weight: li.variant.weight,
          qty: li.qty,
          price: li.variant.price * li.qty
        }))
      };

      confirmBtn.disabled = true;
      confirmBtn.textContent = "PLACING ORDER...";

      let sheetStatusHtml = "";
      const webhookUrl = (config.googleSheetWebhookUrl || "").trim();

      if (webhookUrl) {
        try {
          const response = await fetch(webhookUrl, {
            method: "POST",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify(newOrder)
          });
          if (!response.ok) {
            throw new Error("Sheet request failed");
          }
          sheetStatusHtml = `<p style="color:var(--fk-green); font-size:0.82rem; font-weight:600;">Order received by shop database.</p>`;
        } catch {
          sheetStatusHtml = `<p style="color:#d97706; font-size:0.82rem; font-weight:600;">Could not sync to online sheet — please click WhatsApp below to send your order.</p>`;
        }
      } else {
        sheetStatusHtml = `<p style="color:var(--text-muted); font-size:0.8rem;">Tip: Add your Google Apps Script URL in <code>js/products.js</code> to save orders directly to Google Sheets.</p>`;
      }

      state.orders.unshift(newOrder);
      saveStorage("cf_orders", state.orders);
      state.cart = [];
      saveStorage("cf_cart", state.cart);
      updateCartUI();
      updateOrdersBadge();

      const waLines = [
        `*New Order: ${orderId}*`,
        `Customer: ${name} (${phone})`,
        `Delivery: ${deliveryMode}`,
        `Address: ${address}`,
        `Payment: ${paymentMode}`,
        ``,
        ...newOrder.items.map((i) => `- ${i.qty} x ${i.name} (${i.weight}) = ${formatINR(i.price)}`),
        `*Total Payable: ${formatINR(newOrder.total)}*`
      ].join("\n");

      const waUrl = `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(waLines)}`;

      checkoutBody.innerHTML = `
        <div class="order-success-card">
          <div class="success-badge">✓</div>
          <h2>Order Placed Successfully!</h2>
          <p>Order ID: <strong>${orderId}</strong></p>
          <p style="color:var(--text-muted); font-size:0.9rem;">
            Thank you, <strong>${escapeHtml(name)}</strong>! Your order of <strong>${formatINR(newOrder.total)}</strong> (${escapeHtml(paymentMode)}) is confirmed.
          </p>
          ${sheetStatusHtml}
          <div style="display:flex; flex-direction:column; gap:0.6rem; margin-top:1.25rem;">
            <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-cart full-width">
              Send Order Copy on WhatsApp
            </a>
            <button type="button" class="btn btn-primary full-width" id="continueShoppingBtn">
              Continue Shopping
            </button>
          </div>
        </div>
      `;

      document.getElementById("continueShoppingBtn").addEventListener("click", () => {
        checkoutModal.hidden = true;
      });
    });
  }

  function openCheckoutModal() {
    if (state.cart.length === 0) {
      showToast("Your cart is empty.");
      return;
    }
    closeCartDrawer();
    renderCheckoutForm();
    checkoutModal.hidden = false;
  }

  function updateOrdersBadge() {
    if (state.orders.length > 0) {
      ordersCountBadge.textContent = String(state.orders.length);
      ordersCountBadge.hidden = false;
    } else {
      ordersCountBadge.hidden = true;
    }
  }

  function openOrdersModal() {
    if (state.orders.length === 0) {
      ordersListBody.innerHTML = `
        <p style="color:var(--text-muted);">You haven't placed any orders yet.</p>
      `;
    } else {
      ordersListBody.innerHTML = state.orders
        .map(
          (ord) => `
        <div class="order-history-card">
          <div class="order-history-head">
            <span>${escapeHtml(ord.orderId)}</span>
            <span style="color:var(--fk-green);">${formatINR(ord.total)}</span>
          </div>
          <div style="color:var(--text-muted); font-size:0.78rem; margin-bottom:0.4rem;">
            ${escapeHtml(ord.date)} &bull; ${escapeHtml(ord.deliveryMode)} &bull; ${escapeHtml(ord.paymentMode)}
          </div>
          <div>
            ${ord.items.map((i) => `<div>${i.qty} × ${escapeHtml(i.name)} (${escapeHtml(i.weight)})</div>`).join("")}
          </div>
        </div>
      `
        )
        .join("");
    }
    ordersModal.hidden = false;
  }

  function clearAllFilters() {
    state.category = "all";
    state.search = "";
    state.priceRange = "all";
    state.packWeights = [];
    state.minRating = 0;
    state.inStockOnly = false;
    state.wishlistOnly = false;
    state.sort = "popular";

    searchInput.value = "";
    inStockOnlyCheck.checked = false;
    wishlistOnlyCheck.checked = false;
    document.querySelector('input[name="priceRange"][value="all"]').checked = true;
    document.querySelector('input[name="minRating"][value="0"]').checked = true;
    document.querySelectorAll(".pack-filter").forEach((el) => (el.checked = false));

    categoryStrip.querySelectorAll(".strip-item").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.category === "all");
    });
    sortTabs.querySelectorAll(".sort-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.sort === "popular");
    });

    renderProducts();
  }

  // Event Listeners
  categoryStrip.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-category]");
    if (!btn) return;
    state.category = btn.dataset.category;
    categoryStrip.querySelectorAll(".strip-item").forEach((item) => {
      item.classList.toggle("active", item === btn);
    });
    renderProducts();
  });

  headerSearchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    state.search = searchInput.value;
    renderProducts();
  });

  searchInput.addEventListener("input", () => {
    state.search = searchInput.value;
    renderProducts();
  });

  sortTabs.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-sort]");
    if (!btn) return;
    state.sort = btn.dataset.sort;
    sortTabs.querySelectorAll(".sort-tab").forEach((t) => t.classList.toggle("active", t === btn));
    renderProducts();
  });

  document.querySelectorAll('input[name="priceRange"]').forEach((radio) => {
    radio.addEventListener("change", (e) => {
      state.priceRange = e.target.value;
      renderProducts();
    });
  });

  document.querySelectorAll('input[name="minRating"]').forEach((radio) => {
    radio.addEventListener("change", (e) => {
      state.minRating = Number(e.target.value);
      renderProducts();
    });
  });

  document.querySelectorAll(".pack-filter").forEach((cb) => {
    cb.addEventListener("change", () => {
      state.packWeights = Array.from(document.querySelectorAll(".pack-filter:checked")).map((el) => el.value);
      renderProducts();
    });
  });

  inStockOnlyCheck.addEventListener("change", (e) => {
    state.inStockOnly = e.target.checked;
    renderProducts();
  });

  wishlistOnlyCheck.addEventListener("change", (e) => {
    state.wishlistOnly = e.target.checked;
    renderProducts();
  });

  clearAllFiltersBtn.addEventListener("click", clearAllFilters);
  resetFromEmptyBtn.addEventListener("click", clearAllFilters);

  mobileFilterBtn.addEventListener("click", () => {
    filtersSidebar.classList.toggle("open");
  });

  productGrid.addEventListener("click", (event) => {
    const wishlistBtn = event.target.closest("[data-wishlist]");
    if (wishlistBtn) {
      const id = wishlistBtn.dataset.wishlist;
      const idx = state.wishlist.indexOf(id);
      if (idx === -1) {
        state.wishlist.push(id);
        showToast("Saved to wishlist");
      } else {
        state.wishlist.splice(idx, 1);
      }
      saveStorage("cf_wishlist", state.wishlist);
      renderProducts();
      return;
    }

    const variantBtn = event.target.closest("[data-variant-product]");
    if (variantBtn) {
      const id = variantBtn.dataset.variantProduct;
      state.selectedVariantByProduct[id] = Number(variantBtn.dataset.variantIdx);
      renderProducts();
      return;
    }

    const addBtn = event.target.closest("[data-add-cart]");
    if (addBtn) {
      addToCart(addBtn.dataset.addCart);
      return;
    }

    const buyBtn = event.target.closest("[data-buy-now]");
    if (buyBtn) {
      addToCart(buyBtn.dataset.buyNow, undefined, 1, false);
      openCheckoutModal();
      return;
    }

    const detailTrigger = event.target.closest("[data-open-detail]");
    if (detailTrigger) {
      openProductDetail(detailTrigger.dataset.openDetail);
    }
  });

  productModalBody.addEventListener("click", (event) => {
    const varBtn = event.target.closest("[data-modal-variant]");
    if (varBtn) {
      const id = varBtn.dataset.product;
      state.selectedVariantByProduct[id] = Number(varBtn.dataset.modalVariant);
      openProductDetail(id);
      renderProducts();
      return;
    }

    const addBtn = event.target.closest("[data-modal-add]");
    if (addBtn) {
      addToCart(addBtn.dataset.modalAdd);
      return;
    }

    const buyBtn = event.target.closest("[data-modal-buy]");
    if (buyBtn) {
      productModal.hidden = true;
      addToCart(buyBtn.dataset.modalBuy, undefined, 1, false);
      openCheckoutModal();
    }
  });

  cartItemsContainer.addEventListener("click", (event) => {
    const dec = event.target.closest("[data-cart-dec]");
    const inc = event.target.closest("[data-cart-inc]");
    const rem = event.target.closest("[data-cart-remove]");

    if (dec) {
      const item = state.cart.find((c) => c.productId === dec.dataset.cartDec && c.weight === dec.dataset.weight);
      if (item) {
        item.qty -= 1;
        if (item.qty <= 0) {
          state.cart = state.cart.filter((c) => c !== item);
        }
        saveStorage("cf_cart", state.cart);
        updateCartUI();
      }
    } else if (inc) {
      const product = products.find((p) => p.id === inc.dataset.cartInc);
      const item = state.cart.find((c) => c.productId === inc.dataset.cartInc && c.weight === inc.dataset.weight);
      if (product && item) {
        const variant = product.variants.find((v) => v.weight === item.weight) || product.variants[0];
        if (item.qty < variant.stock) {
          item.qty += 1;
          saveStorage("cf_cart", state.cart);
          updateCartUI();
        } else {
          showToast(`Maximum available shop stock is ${variant.stock} bags.`);
        }
      }
    } else if (rem) {
      state.cart = state.cart.filter((c) => !(c.productId === rem.dataset.cartRemove && c.weight === rem.dataset.weight));
      saveStorage("cf_cart", state.cart);
      updateCartUI();
    }
  });

  openCartBtn.addEventListener("click", openCartDrawer);
  closeCartBtn.addEventListener("click", closeCartDrawer);
  cartBackdrop.addEventListener("click", closeCartDrawer);
  proceedCheckoutBtn.addEventListener("click", openCheckoutModal);

  closeProductModalBtn.addEventListener("click", () => (productModal.hidden = true));
  productModal.addEventListener("click", (e) => {
    if (e.target === productModal) productModal.hidden = true;
  });

  closeCheckoutBtn.addEventListener("click", () => (checkoutModal.hidden = true));
  checkoutModal.addEventListener("click", (e) => {
    if (e.target === checkoutModal) checkoutModal.hidden = true;
  });

  openOrdersBtn.addEventListener("click", openOrdersModal);
  closeOrdersBtn.addEventListener("click", () => (ordersModal.hidden = true));
  ordersModal.addEventListener("click", (e) => {
    if (e.target === ordersModal) ordersModal.hidden = true;
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      productModal.hidden = true;
      checkoutModal.hidden = true;
      ordersModal.hidden = true;
      closeCartDrawer();
    }
  });

  // Sync shop config text
  document.getElementById("shopTitle").textContent = config.shopName;
  document.getElementById("shopAddressText").textContent = config.address;
  document.getElementById("shopPhoneText").textContent = config.phone;
  document.getElementById("footerPhone").textContent = config.phone;

  function resolveCategorySlug(categoryLabel) {
    const label = String(categoryLabel || "").trim().toLowerCase();
    if (label.includes("dairy") || label === "dairy") return "dairy";
    if (label.includes("calf") || label.includes("heifer") || label === "calf") return "calf";
    if (label.includes("khal") || label.includes("choker") || label.includes("oilcake") || label === "oilcake") return "oilcake";
    if (label.includes("fatten") || label.includes("beef") || label === "beef") return "beef";
    if (label.includes("mineral") || label.includes("supplement") || label === "supplements") return "supplements";
    if (label.includes("block") || label.includes("lick") || label === "blocks") return "blocks";
    return "dairy";
  }

  async function syncLiveInventoryFromSheet() {
    const webhookUrl = (config.googleSheetWebhookUrl || "").trim();
    if (!webhookUrl) return;

    try {
      const separator = webhookUrl.includes("?") ? "&" : "?";
      const response = await fetch(`${webhookUrl}${separator}t=${Date.now()}`);
      if (!response.ok) return;
      const data = await response.json();
      if (!data || !Array.isArray(data.inventory) || data.inventory.length === 0) return;

      const existingMap = new Map(products.map((p) => [p.id, p]));
      const grouped = new Map();

      data.inventory.forEach((row) => {
        const id = String(row.productId || "").trim();
        if (!id) return;

        if (!grouped.has(id)) {
          const base = existingMap.get(id);
          const categoryLabel = row.categoryLabel || (base && base.categoryLabel) || "Dairy Pellets";
          grouped.set(id, {
            id,
            sku: (base && base.sku) || id.toUpperCase(),
            brand: row.brand || (base && base.brand) || config.shopName,
            name: row.name || (base && base.name) || id,
            image: row.image || (base && base.image) || "",
            category: resolveCategorySlug(categoryLabel),
            categoryLabel,
            rating: (base && base.rating) || 4.6,
            reviews: (base && base.reviews) || 25,
            bestseller: base ? base.bestseller : false,
            accentColor: (base && base.accentColor) || "#1B4332",
            form: (base && base.form) || "Feed Bag",
            protein: row.protein || (base && base.protein) || "Balanced",
            fat: (base && base.fat) || "4.0%",
            fiber: (base && base.fiber) || "9.0%",
            description: row.description || (base && base.description) || "Fresh cattle feed available at CattleKart.",
            feedingGuide: row.feedingGuide || (base && base.feedingGuide) || "Feed daily with clean water and fodder.",
            variants: []
          });
        }

        const item = grouped.get(id);
        const weight = String(row.weight || "50 kg").trim();
        const price = Number(row.price || 0);
        const mrp = Number(row.mrp || price);
        const stock = Math.max(0, Number(row.stock || 0));

        if (price > 0) {
          item.variants.push({ weight, price, mrp: mrp >= price ? mrp : price, stock });
        }
      });

      const merged = Array.from(grouped.values()).filter((p) => p.variants.length > 0);
      if (merged.length > 0) {
        products.splice(0, products.length, ...merged);
        products.forEach((p) => {
          const curIdx = state.selectedVariantByProduct[p.id] || 0;
          if (curIdx >= p.variants.length) {
            state.selectedVariantByProduct[p.id] = 0;
          }
        });
        renderProducts();
        updateCartUI();
      }
    } catch {
      // Keep local fallback inventory if offline
    }
  }

  // Initial render
  updateOrdersBadge();
  updateCartUI();
  renderProducts();
  syncLiveInventoryFromSheet();
})();
