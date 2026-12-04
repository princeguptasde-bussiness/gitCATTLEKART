(function () {
  const config = window.STORE_CONFIG || {};
  const webhookUrl = (config.googleSheetWebhookUrl || "").trim();

  const pinCard = document.getElementById("pinCard");
  const pinForm = document.getElementById("pinForm");
  const adminPinInput = document.getElementById("adminPinInput");
  const unlockBtn = document.getElementById("unlockBtn");
  const pinError = document.getElementById("pinError");

  const dashboardSection = document.getElementById("dashboardSection");
  const adminStatsGrid = document.getElementById("adminStatsGrid");
  const adminOrdersList = document.getElementById("adminOrdersList");
  const adminStatusTabs = document.getElementById("adminStatusTabs");
  const refreshOrdersBtn = document.getElementById("refreshOrdersBtn");
  const lockBtn = document.getElementById("lockBtn");
  const toastEl = document.getElementById("toast");

  let activePin = sessionStorage.getItem("ck_admin_pin") || "";
  let orders = [];
  let statusFilter = "all";
  let toastTimer = null;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatINR(amount) {
    return "₹" + Number(amount || 0).toLocaleString("en-IN");
  }

  function getStatusClass(status) {
    const s = String(status || "").toLowerCase();
    if (s === "delivered") return "status-delivered";
    if (s === "out for delivery") return "status-transit";
    if (s === "confirmed") return "status-confirmed";
    if (s === "cancelled") return "status-cancelled";
    return "status-new";
  }

  async function fetchOrders(pin) {
    if (!webhookUrl) {
      pinError.textContent = "Google Sheet URL is not set yet. Paste your Apps Script URL into googleSheetWebhookUrl in js/products.js.";
      return false;
    }

    const sep = webhookUrl.includes("?") ? "&" : "?";
    const url = `${webhookUrl}${sep}action=orders&pin=${encodeURIComponent(pin)}&t=${Date.now()}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Network error");
    const data = await res.json();

    if (!data.ok) {
      pinError.textContent = data.error || "Invalid PIN or script error.";
      return false;
    }

    orders = Array.isArray(data.orders) ? data.orders : [];
    activePin = pin;
    sessionStorage.setItem("ck_admin_pin", pin);
    pinError.textContent = "";
    pinCard.hidden = true;
    dashboardSection.hidden = false;
    renderDashboard();
    return true;
  }

  function renderDashboard() {
    const totalOrders = orders.length;
    const newCount = orders.filter((o) => o.status === "New").length;
    const deliveredCount = orders.filter((o) => o.status === "Delivered").length;
    const totalSales = orders
      .filter((o) => o.status !== "Cancelled")
      .reduce((sum, o) => sum + Number(o.total || 0), 0);

    adminStatsGrid.innerHTML = `
      <div class="admin-stat-box"><span>Total Orders</span><strong>${totalOrders}</strong></div>
      <div class="admin-stat-box"><span>New Orders</span><strong style="color:var(--fk-blue);">${newCount}</strong></div>
      <div class="admin-stat-box"><span>Delivered</span><strong style="color:var(--fk-green);">${deliveredCount}</strong></div>
      <div class="admin-stat-box"><span>Order Value</span><strong>${formatINR(totalSales)}</strong></div>
    `;

    const filtered = statusFilter === "all" ? orders : orders.filter((o) => o.status === statusFilter);

    if (filtered.length === 0) {
      adminOrdersList.innerHTML = `<p style="color:var(--text-muted); padding:1rem 0;">No orders found for this filter.</p>`;
      return;
    }

    const statuses = ["New", "Confirmed", "Out for Delivery", "Delivered", "Cancelled"];

    adminOrdersList.innerHTML = filtered
      .map(
        (ord) => `
      <div class="admin-order-row">
        <div class="admin-order-main">
          <div class="admin-order-top">
            <strong>${escapeHtml(ord.orderId)}</strong>
            <span class="status-pill ${getStatusClass(ord.status)}">${escapeHtml(ord.status)}</span>
            <span style="font-size:0.8rem; color:var(--text-muted);">${escapeHtml(ord.date)}</span>
          </div>
          <div style="margin:0.35rem 0; font-size:0.9rem;">
            <strong>${escapeHtml(ord.customerName)}</strong> &bull;
            <a href="tel:${escapeHtml(ord.phone)}" style="color:var(--fk-blue); font-weight:600;">${escapeHtml(ord.phone)}</a>
          </div>
          <div style="font-size:0.84rem; color:var(--text-muted); margin-bottom:0.45rem;">
            ${escapeHtml(ord.address)} &bull; ${escapeHtml(ord.deliveryMode)} &bull; ${escapeHtml(ord.paymentMode)}
          </div>
          <pre class="admin-items-pre">${escapeHtml(ord.itemsText)}</pre>
        </div>

        <div class="admin-order-actions">
          <div class="admin-order-total">${formatINR(ord.total)}</div>
          <label style="font-size:0.78rem; font-weight:600; color:var(--text-muted);">
            Update Status
            <select class="status-select" data-order-id="${escapeHtml(ord.orderId)}">
              ${statuses
                .map((s) => `<option value="${s}" ${s === ord.status ? "selected" : ""}>${s}</option>`)
                .join("")}
            </select>
          </label>
          <div style="font-size:0.75rem; color:var(--text-muted);">
            Stock Deducted: <strong>${escapeHtml(ord.stockUpdated || "No")}</strong>
          </div>
        </div>
      </div>
    `
      )
      .join("");
  }

  pinForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const pin = adminPinInput.value.trim();
    unlockBtn.disabled = true;
    unlockBtn.textContent = "CHECKING...";
    try {
      await fetchOrders(pin);
    } catch {
      pinError.textContent = "Could not connect to Google Sheet Web App. Check your URL and internet.";
    } finally {
      unlockBtn.disabled = false;
      unlockBtn.textContent = "VIEW ORDERS";
    }
  });

  adminStatusTabs.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-status]");
    if (!btn) return;
    statusFilter = btn.dataset.status;
    adminStatusTabs.querySelectorAll(".sort-tab").forEach((t) => t.classList.toggle("active", t === btn));
    renderDashboard();
  });

  refreshOrdersBtn.addEventListener("click", async () => {
    refreshOrdersBtn.disabled = true;
    try {
      await fetchOrders(activePin);
      showToast("Orders refreshed");
    } catch {
      showToast("Failed to refresh orders");
    } finally {
      refreshOrdersBtn.disabled = false;
    }
  });

  lockBtn.addEventListener("click", () => {
    activePin = "";
    sessionStorage.removeItem("ck_admin_pin");
    adminPinInput.value = "";
    dashboardSection.hidden = true;
    pinCard.hidden = false;
  });

  adminOrdersList.addEventListener("change", async (e) => {
    const select = e.target.closest(".status-select");
    if (!select) return;

    const orderId = select.dataset.orderId;
    const newStatus = select.value;
    select.disabled = true;

    try {
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "updateStatus",
          pin: activePin,
          orderId,
          status: newStatus
        })
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Update failed");

      showToast(
        newStatus === "Delivered"
          ? `${orderId} marked Delivered — shop stock updated automatically!`
          : `${orderId} updated to ${newStatus}`
      );
      await fetchOrders(activePin);
    } catch {
      showToast("Could not update order status.");
      select.disabled = false;
    }
  });

  if (activePin) {
    fetchOrders(activePin).catch(() => {
      sessionStorage.removeItem("ck_admin_pin");
      activePin = "";
    });
  }
})();
