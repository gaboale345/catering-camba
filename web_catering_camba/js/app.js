/* ==========================================================================
   APP.JS — Lógica completa Cliente + Carrito + Checkout + Panel Administrador
   Persistencia local con localStorage (sin backend requerido).
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "camba_catering_state_v1";
  const STATUS_FLOW = [
    "Pendiente",
    "Anticipo verificado",
    "En preparación",
    "En ruta GPS",
    "Entregado",
    "Menaje retornado"
  ];

  // ------------------------------------------------------------------------
  // STATE & PERSISTENCE
  // ------------------------------------------------------------------------
  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.packages) && Array.isArray(parsed.orders)) {
          return parsed;
        }
      }
    } catch (e) { /* ignore */ }
    return {
      settings: clone(window.CAMBA_DATA.defaultSettings),
      packages: clone(window.CAMBA_DATA.packages),
      opCosts: clone(window.CAMBA_DATA.operationalCosts),
      strategies: clone(window.CAMBA_DATA.strategies),
      roadmap: clone(window.CAMBA_DATA.roadmap),
      orders: clone(window.CAMBA_DATA.demoOrders),
      cart: [],
      cartPromo: "",
      cartPayFull: false,
      adminLoggedIn: false
    };
  }

  let state = loadState();
  let activePkgFilter = "todos";
  let activeDocTab = "resumen";
  let activeAdminSec = "dashboard";
  let checkoutState = null;

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) { /* ignore quota */ }
  }

  // ------------------------------------------------------------------------
  // FORMAT HELPERS
  // ------------------------------------------------------------------------
  function fmtBs(val) {
    const num = Number(val || 0);
    const parts = num.toFixed(2).split(".");
    const intPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return `Bs ${intPart},${parts[1]}`;
  }
  function fmtNum(val) {
    return Number(val || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }
  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function toast(msg, type = "ok") {
    const box = document.getElementById("toastBox");
    if (!box) return;
    const el = document.createElement("div");
    el.className = "toast" + (type === "error" ? " error" : "");
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => el.remove(), 3400);
  }
  function getOpCostPerEvent(dieselOverride) {
    const dPrice = dieselOverride !== undefined ? Number(dieselOverride) : Number(state.settings.dieselPrice);
    const liters = Number(state.settings.dieselLitersPerEvent || 25);
    return state.opCosts.reduce((sum, item) => {
      if (item.isDiesel) return sum + dPrice * liters;
      return sum + Number(item.amount || 0);
    }, 0);
  }
  function computeAnnualFinancials(dieselOverride) {
    const base = window.CAMBA_DATA.financialSummary;
    const opPerEvent = getOpCostPerEvent(dieselOverride);
    const opVarTotal = opPerEvent * base.annualEvents;
    const totalPurchases = base.foodPurchases + opVarTotal;
    const totalOutflows = totalPurchases + base.fixedExpenses;
    const profit = base.annualRevenue - totalOutflows;
    const bc = totalOutflows > 0 ? base.annualRevenue / totalOutflows : 0;

    // 12-month cash flow reconciled exact
    const months = [];
    let cum = 0;
    let sumRev = 0, sumVar = 0, sumFix = 0;
    base.monthlyWeights.forEach((m, idx) => {
      const isLast = idx === 11;
      const rev = isLast ? +(base.annualRevenue - sumRev).toFixed(2) : +(base.annualRevenue * m.w).toFixed(2);
      const varC = isLast ? +(totalPurchases - sumVar).toFixed(2) : +(totalPurchases * m.w).toFixed(2);
      const fixC = isLast ? +(base.fixedExpenses - sumFix).toFixed(2) : +(base.fixedExpenses / 12).toFixed(2);
      sumRev += rev; sumVar += varC; sumFix += fixC;
      const net = +(rev - varC - fixC).toFixed(2);
      cum = +(cum + net).toFixed(2);
      months.push({ month: m.month, short: m.short, w: m.w, rev, varC, fixC, net, cum });
    });

    return {
      revenue: base.annualRevenue,
      food: base.foodPurchases,
      opPerEvent,
      opVar: opVarTotal,
      totalPurchases,
      fixed: base.fixedExpenses,
      outflows: totalOutflows,
      profit,
      marginPct: (profit / base.annualRevenue) * 100,
      bc,
      months
    };
  }
  function statusPillClass(st) {
    switch (st) {
      case "Pendiente": return "pill-amber";
      case "Anticipo verificado": return "pill-blue";
      case "En preparación": return "pill-gold";
      case "En ruta GPS": return "pill-terra";
      case "Entregado": return "pill-green";
      case "Menaje retornado": return "pill-dark";
      default: return "pill-amber";
    }
  }
  function countEventsInSlot(date, slot) {
    if (!date || !slot) return 0;
    return state.orders.filter((o) => o.event.date === date && o.event.slot === slot && o.status !== "Cancelado").length;
  }

  // ------------------------------------------------------------------------
  // MODAL HELPERS
  // ------------------------------------------------------------------------
  function openModal(title, bodyHtml, footHtml = "", sizeClass = "") {
    const ov = document.getElementById("modalOverlay");
    const box = document.getElementById("modalBox");
    box.className = "modal" + (sizeClass ? " " + sizeClass : "");
    document.getElementById("modalTitle").textContent = title;
    document.getElementById("modalBody").innerHTML = bodyHtml;
    const foot = document.getElementById("modalFoot");
    if (footHtml) {
      foot.innerHTML = footHtml;
      foot.classList.remove("hidden");
    } else {
      foot.innerHTML = "";
      foot.classList.add("hidden");
    }
    ov.classList.remove("hidden");
  }
  window.closeModal = function () {
    document.getElementById("modalOverlay").classList.add("hidden");
  };

  // ------------------------------------------------------------------------
  // INITIAL RENDER (VISTA CLIENTE)
  // ------------------------------------------------------------------------
  function syncSettingsUI() {
    document.getElementById("topWhatsapp").textContent = state.settings.whatsappNumber;
    document.getElementById("heroDepositPct").textContent = state.settings.depositPercent + "%";
    document.getElementById("heroMaxEvents").textContent = state.settings.maxEventsPerSlot;
    document.getElementById("calcDepPct").textContent = state.settings.depositPercent + "%";
    document.getElementById("calcOpRef").textContent = getOpCostPerEvent().toFixed(2).replace(".", ",");
    document.getElementById("footerContact").innerHTML = `
      <li>📍 ${esc(state.settings.address)}</li>
      <li>📲 ${esc(state.settings.whatsappNumber)}</li>
      <li>✉️ ${esc(state.settings.email)}</li>
      <li>🏛️ NIT: ${esc(state.settings.bankNit)}</li>
    `;
  }

  function renderPackages() {
    const grid = document.getElementById("pkgGrid");
    const q = (document.getElementById("pkgSearch").value || "").toLowerCase().trim();
    const list = state.packages.filter((p) => {
      if (!p.available) return false;
      const catOk = activePkgFilter === "todos" || p.category === activePkgFilter;
      const qOk = !q || (p.name + " " + p.fullDesc + " " + p.choices.join(" ")).toLowerCase().includes(q);
      return catOk && qOk;
    });

    if (!list.length) {
      grid.innerHTML = `<div class="card" style="grid-column:1/-1;text-align:center;color:var(--muted)">No se encontraron paquetes con ese filtro.</div>`;
      return;
    }

    grid.innerHTML = list.map((p) => {
      const catLabel = p.category === "desayuno" ? "Pack Desayuno" : p.category === "almuerzo" ? "Pack Almuerzo-Bufet" : "Adicional por Evento";
      const quickBtns = p.category === "adicional"
        ? [1, 2]
        : [60, 70, 100];
      return `
        <article class="pkg-card">
          <div class="pkg-banner" style="background:linear-gradient(135deg, ${p.accent}, #143D2B)">
            <div class="pkg-meta">
              <small>${catLabel} · ${esc(p.tier)}</small>
              <h3>${esc(p.name)}</h3>
            </div>
            <div class="pkg-icon">${p.icon || "🍽️"}</div>
          </div>
          <div class="pkg-body">
            <p class="pkg-desc">${esc(p.shortDesc)}</p>
            <div style="display:flex;gap:5px;flex-wrap:wrap">
              ${(p.tags || []).map((t) => `<span class="pill pill-green">${esc(t)}</span>`).join("")}
            </div>
            <div class="pkg-price-row">
              <div class="pkg-price">${fmtBs(p.unitPrice)} <small>/ ${esc(p.unitLabel)}</small></div>
              <button class="btn btn-ghost btn-sm" onclick="showPkgDetail('${p.id}')">Ver detalle</button>
            </div>
            <div class="pkg-controls">
              <div>
                <label>Variante / Plato a elección</label>
                <select class="form-control" id="choice-${p.id}">
                  ${p.choices.map((c) => `<option>${esc(c)}</option>`).join("")}
                </select>
              </div>
              <div>
                <label>Cantidad (${p.category === "adicional" ? "eventos" : "invitados / porciones"})</label>
                <div class="qty-row">
                  <input type="number" class="form-control" id="qty-${p.id}" min="${p.minQty}" value="${p.defaultQty}" style="max-width:100px" />
                  ${quickBtns.map((b) => `<button type="button" class="qty-quick" onclick="document.getElementById('qty-${p.id}').value=${b}">${b}</button>`).join("")}
                </div>
              </div>
              <div class="pkg-actions">
                <button class="btn btn-primary btn-block" onclick="addPkgToCart('${p.id}')">🛒 Agregar al carrito</button>
              </div>
            </div>
          </div>
        </article>
      `;
    }).join("");
  }

  window.showPkgDetail = function (id) {
    const p = state.packages.find((x) => x.id === id);
    if (!p) return;
    const html = `
      <p style="font-size:14px;color:var(--text);margin-bottom:14px">${esc(p.fullDesc)}</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px">
        <span class="pill pill-dark">${esc(p.code)}</span>
        <span class="pill pill-gold">${esc(p.tier)}</span>
        <span class="pill pill-green">Precio: ${fmtBs(p.unitPrice)} / ${esc(p.unitLabel)}</span>
        <span class="pill pill-blue">Mínimo: ${p.minQty} ${esc(p.unitLabel)}${p.minQty > 1 ? "es" : ""}</span>
      </div>
      <h4 style="font-size:13.5px;color:var(--green);margin-bottom:8px">Opciones disponibles:</h4>
      <ul style="padding-left:20px;margin-bottom:16px;font-size:13px;color:var(--muted)">
        ${p.choices.map((c) => `<li>${esc(c)}</li>`).join("")}
      </ul>
      <h4 style="font-size:13.5px;color:var(--green);margin-bottom:8px">Desglose referencial de componentes / insumos:</h4>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Componente</th><th class="num">Costo ref. (Bs)</th></tr></thead>
          <tbody>
            ${p.breakdown.map((b) => `<tr><td>${esc(b.item)}</td><td class="num">${fmtBs(b.cost)}</td></tr>`).join("")}
            <tr class="total-row"><td>Subtotal referencial</td><td class="num">${fmtBs(p.breakdown.reduce((a, b) => a + b.cost, 0))}</td></tr>
          </tbody>
        </table>
      </div>
      <p style="font-size:11.8px;color:var(--muted);margin-top:10px">
        ✓ Incluye transporte en furgón isotérmico, control de temperatura (&gt;30 °C), planificación GPS y facturación legal.
      </p>
    `;
    openModal(p.name, html, `<button class="btn btn-outline" onclick="closeModal()">Cerrar</button><button class="btn btn-terra" onclick="closeModal();addPkgToCart('${p.id}')">🛒 Agregar al carrito</button>`);
  };

  // ------------------------------------------------------------------------
  // COTIZADOR RÁPIDO
  // ------------------------------------------------------------------------
  function initCalculator() {
    const sel = document.getElementById("calcPkg");
    const mainPkgs = state.packages.filter((p) => p.category !== "adicional" && p.available);
    sel.innerHTML = mainPkgs.map((p) => `<option value="${p.id}" ${p.id === "alm-2" ? "selected" : ""}>${esc(p.name)} (${fmtBs(p.unitPrice)} / pers.)</option>`).join("");
    ["calcPkg", "calcGuests", "calcMenaje", "calcPersonal", "calcPromo", "calcEventType"].forEach((id) => {
      const el = document.getElementById(id);
      el.addEventListener("input", updateCalculator);
      el.addEventListener("change", updateCalculator);
    });
    updateCalculator();
  }

  function updateCalculator() {
    const pkgId = document.getElementById("calcPkg").value;
    const pkg = state.packages.find((p) => p.id === pkgId) || state.packages[4];
    const guests = Math.max(20, parseInt(document.getElementById("calcGuests").value, 10) || 60);
    const hasMenaje = document.getElementById("calcMenaje").checked;
    const hasPersonal = document.getElementById("calcPersonal").checked;
    const promo = (document.getElementById("calcPromo").value || "").trim().toUpperCase();

    const menajePkg = state.packages.find((p) => p.id === "add-menaje");
    const persPkg = state.packages.find((p) => p.id === "add-personal");
    const foodTotal = pkg.unitPrice * guests;
    const addTotal = (hasMenaje && menajePkg ? menajePkg.unitPrice : 0) + (hasPersonal && persPkg ? persPkg.unitPrice : 0);
    const subtotal = foodTotal + addTotal;
    const disc = promo === state.settings.promoCode.toUpperCase() ? subtotal * (state.settings.promoDiscountPct / 100) : 0;
    const total = subtotal - disc;
    const dep = total * (state.settings.depositPercent / 100);
    const varEst = pkg.unitCost * guests + getOpCostPerEvent();

    document.getElementById("calcTitle").textContent = pkg.name;
    document.getElementById("calcQtyLbl").textContent = guests;
    document.getElementById("calcFoodTotal").textContent = fmtBs(foodTotal);
    document.getElementById("calcAddTotal").textContent = fmtBs(addTotal);
    document.getElementById("calcDiscTotal").textContent = disc > 0 ? "-" + fmtBs(disc) : "Bs 0,00";
    document.getElementById("calcDepAmt").textContent = fmtBs(dep);
    document.getElementById("calcGrandTotal").textContent = fmtBs(total);
    document.getElementById("calcVarEst").textContent = fmtBs(varEst);
  }

  window.addQuoteToCart = function () {
    const pkgId = document.getElementById("calcPkg").value;
    const pkg = state.packages.find((p) => p.id === pkgId);
    const guests = Math.max(20, parseInt(document.getElementById("calcGuests").value, 10) || 60);
    if (pkg) pushToCart(pkg, pkg.choices[0], guests);
    if (document.getElementById("calcMenaje").checked) {
      const m = state.packages.find((p) => p.id === "add-menaje");
      if (m) pushToCart(m, m.choices[0], 1);
    }
    if (document.getElementById("calcPersonal").checked) {
      const pe = state.packages.find((p) => p.id === "add-personal");
      if (pe) pushToCart(pe, pe.choices[0], 1);
    }
    const promo = (document.getElementById("calcPromo").value || "").trim().toUpperCase();
    if (promo === state.settings.promoCode.toUpperCase()) state.cartPromo = promo;
    saveState();
    updateCartBadge();
    openCart();
    toast("Cotización cargada en el carrito");
  };

  // ------------------------------------------------------------------------
  // CARRITO DE COMPRAS
  // ------------------------------------------------------------------------
  function pushToCart(pkg, choice, qty) {
    const existing = state.cart.find((i) => i.id === pkg.id && i.choice === choice);
    if (existing) existing.qty += qty;
    else state.cart.push({ id: pkg.id, name: pkg.name, choice, qty, unitPrice: pkg.unitPrice, unitCost: pkg.unitCost, unitLabel: pkg.unitLabel, category: pkg.category });
  }

  window.addPkgToCart = function (id) {
    const p = state.packages.find((x) => x.id === id);
    if (!p) return;
    const choiceEl = document.getElementById(`choice-${id}`);
    const qtyEl = document.getElementById(`qty-${id}`);
    const choice = choiceEl ? choiceEl.value : p.choices[0];
    const qty = Math.max(p.minQty, parseInt(qtyEl ? qtyEl.value : p.defaultQty, 10) || p.defaultQty);
    pushToCart(p, choice, qty);
    saveState();
    updateCartBadge();
    toast(`Agregado: ${p.name} (${qty} ${p.unitLabel}${qty > 1 ? "s" : ""})`);
  };

  function updateCartBadge() {
    document.getElementById("cartBadge").textContent = state.cart.length;
  }

  function getCartTotals() {
    const subtotal = state.cart.reduce((s, i) => s + i.unitPrice * i.qty, 0);
    const hasPromo = state.cartPromo && state.cartPromo.toUpperCase() === state.settings.promoCode.toUpperCase();
    const discount = hasPromo ? subtotal * (state.settings.promoDiscountPct / 100) : 0;
    const total = subtotal - discount;
    const depositPct = state.cartPayFull ? 100 : state.settings.depositPercent;
    const toPayNow = total * (depositPct / 100);
    return { subtotal, discount, hasPromo, total, depositPct, toPayNow };
  }

  window.openCart = function () {
    renderCart();
    document.getElementById("cartOverlay").classList.remove("hidden");
  };
  window.closeCart = function () {
    document.getElementById("cartOverlay").classList.add("hidden");
  };

  function renderCart() {
    const body = document.getElementById("cartBody");
    const foot = document.getElementById("cartFoot");
    if (!state.cart.length) {
      body.innerHTML = `
        <div style="text-align:center;padding:40px 16px;color:var(--muted)">
          <div style="font-size:46px;margin-bottom:10px">🛒</div>
          <h4 style="color:var(--green);margin-bottom:6px">Tu carrito está vacío</h4>
          <p style="font-size:13px">Agrega paquetes de desayuno, almuerzo-bufet o servicios adicionales.</p>
          <button class="btn btn-primary btn-sm" style="margin-top:14px" onclick="closeCart();location.hash='#paquetes'">Explorar paquetes</button>
        </div>
      `;
      foot.innerHTML = "";
      return;
    }

    body.innerHTML = state.cart.map((it, idx) => `
      <div class="cart-item">
        <div class="cart-item-top">
          <div>
            <h4>${esc(it.name)}</h4>
            <small>${esc(it.choice)} · ${fmtBs(it.unitPrice)} / ${esc(it.unitLabel)}</small>
          </div>
          <button class="btn btn-ghost btn-sm" onclick="removeCartItem(${idx})" title="Quitar">🗑</button>
        </div>
        <div class="cart-item-bot">
          <div class="qty-stepper">
            <button onclick="stepCartQty(${idx}, ${it.category === "adicional" ? -1 : -10})">−</button>
            <input type="number" value="${it.qty}" min="1" onchange="setCartQty(${idx}, this.value)" />
            <button onclick="stepCartQty(${idx}, ${it.category === "adicional" ? 1 : 10})">+</button>
          </div>
          <strong style="color:var(--green)">${fmtBs(it.unitPrice * it.qty)}</strong>
        </div>
      </div>
    `).join("") + `
      <div class="card card-flat" style="padding:12px;background:var(--bg)">
        <label style="font-size:11.5px;font-weight:700;color:var(--green);display:block;margin-bottom:5px">Cupón promocional (prueba: ${esc(state.settings.promoCode)})</label>
        <div style="display:flex;gap:6px">
          <input type="text" id="cartPromoInput" class="form-control" value="${esc(state.cartPromo)}" placeholder="Código..." />
          <button class="btn btn-outline btn-sm" onclick="applyCartPromo()">Aplicar</button>
        </div>
      </div>
      <div class="card card-flat" style="padding:12px;background:var(--gold-soft);border-color:var(--gold)">
        <label style="display:flex;align-items:center;gap:8px;font-size:12.5px;font-weight:700;color:var(--green-dark);cursor:pointer">
          <input type="checkbox" ${state.cartPayFull ? "checked" : ""} onchange="togglePayFull(this.checked)" />
          Pagar 100% ahora (desmarcado = anticipo ${state.settings.depositPercent}%)
        </label>
      </div>
    `;

    const t = getCartTotals();
    foot.innerHTML = `
      <div style="display:grid;gap:5px;font-size:13px;margin-bottom:12px">
        <div style="display:flex;justify-content:space-between"><span>Subtotal</span><strong>${fmtBs(t.subtotal)}</strong></div>
        ${t.discount > 0 ? `<div style="display:flex;justify-content:space-between;color:var(--green-mid)"><span>Descuento (${esc(state.settings.promoCode)})</span><strong>-${fmtBs(t.discount)}</strong></div>` : ""}
        <div style="display:flex;justify-content:space-between;font-size:16px;font-weight:800;color:var(--green);border-top:1px solid var(--border);padding-top:6px">
          <span>Total del evento</span><span>${fmtBs(t.total)}</span>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:13.5px;color:var(--terra);font-weight:800">
          <span>A pagar ahora (${t.depositPct}%)</span><span>${fmtBs(t.toPayNow)}</span>
        </div>
      </div>
      <button class="btn btn-terra btn-block btn-lg" onclick="startCheckout()">Proceder al Pago →</button>
      <button class="btn btn-ghost btn-sm btn-block" style="margin-top:6px" onclick="clearCart()">Vaciar carrito</button>
    `;
  }

  window.removeCartItem = function (idx) {
    state.cart.splice(idx, 1);
    saveState(); updateCartBadge(); renderCart();
  };
  window.stepCartQty = function (idx, delta) {
    const it = state.cart[idx];
    if (!it) return;
    it.qty = Math.max(1, it.qty + delta);
    saveState(); renderCart();
  };
  window.setCartQty = function (idx, val) {
    const it = state.cart[idx];
    if (!it) return;
    it.qty = Math.max(1, parseInt(val, 10) || 1);
    saveState(); renderCart();
  };
  window.applyCartPromo = function () {
    const code = (document.getElementById("cartPromoInput").value || "").trim().toUpperCase();
    state.cartPromo = code;
    saveState(); renderCart();
    if (code === state.settings.promoCode.toUpperCase()) toast(`¡Cupón ${code} aplicado (${state.settings.promoDiscountPct}% dcto.)!`);
    else if (code) toast("Cupón no válido. Usa " + state.settings.promoCode, "error");
  };
  window.togglePayFull = function (checked) {
    state.cartPayFull = checked;
    saveState(); renderCart();
  };
  window.clearCart = function () {
    state.cart = []; state.cartPromo = ""; saveState(); updateCartBadge(); renderCart();
  };

  // ------------------------------------------------------------------------
  // CHECKOUT MULTI-PASO (Datos → Pago → Comprobante)
  // ------------------------------------------------------------------------
  window.startCheckout = function () {
    if (!state.cart.length) return;
    closeCart();
    const minDate = new Date();
    minDate.setDate(minDate.getDate() + 3);
    checkoutState = {
      step: 1,
      customer: { name: "", phone: "", email: "", nit: "", needsInvoice: true, company: "" },
      event: { type: "Boda", date: minDate.toISOString().slice(0, 10), slot: "Almuerzo (11:30–14:30)", address: "", notes: "" },
      paymentMethod: "QR Simple",
      paymentRef: "",
      cardNumber: "",
      cardName: "",
      cardExp: "",
      cardCvv: ""
    };
    renderCheckoutModal();
  };

  function renderCheckoutModal() {
    const st = checkoutState;
    const t = getCartTotals();
    const stepBar = `
      <div class="steps-bar">
        <div class="step-pill ${st.step === 1 ? "active" : "done"}">1. Datos y Evento</div>
        <div class="step-pill ${st.step === 2 ? "active" : st.step > 2 ? "done" : ""}">2. Método de Pago</div>
        <div class="step-pill ${st.step === 3 ? "active" : ""}">3. Comprobante</div>
      </div>
    `;

    if (st.step === 1) {
      const slotUsed = countEventsInSlot(st.event.date, st.event.slot);
      const slotFull = slotUsed >= state.settings.maxEventsPerSlot;
      const body = `
        ${stepBar}
        <div class="form-grid">
          <div class="form-group"><label>Nombre completo / Contacto *</label><input id="ckName" class="form-control" value="${esc(st.customer.name)}" placeholder="Ej. Ana María Rojas" /></div>
          <div class="form-group"><label>Teléfono / WhatsApp *</label><input id="ckPhone" class="form-control" value="${esc(st.customer.phone)}" placeholder="Ej. 76543210" /></div>
          <div class="form-group"><label>Correo electrónico *</label><input id="ckEmail" type="email" class="form-control" value="${esc(st.customer.email)}" placeholder="correo@ejemplo.bo" /></div>
          <div class="form-group"><label>Empresa / Evento (opcional)</label><input id="ckCompany" class="form-control" value="${esc(st.customer.company)}" placeholder="Ej. Familia Rojas / Empresa SRL" /></div>
          <div class="form-group"><label>Tipo de evento</label>
            <select id="ckType" class="form-control">
              ${["Boda", "Graduación", "Corporativo", "Familiar"].map((e) => `<option ${st.event.type === e ? "selected" : ""}>${e}</option>`).join("")}
            </select>
          </div>
          <div class="form-group"><label>Fecha del evento *</label><input id="ckDate" type="date" class="form-control" value="${esc(st.event.date)}" onchange="updateCkSlotInfo()" /></div>
          <div class="form-group"><label>Franja horaria *</label>
            <select id="ckSlot" class="form-control" onchange="updateCkSlotInfo()">
              ${["Mañana (07:30–10:30)", "Almuerzo (11:30–14:30)", "Cena (19:00–22:30)"].map((sl) => `<option ${st.event.slot === sl ? "selected" : ""}>${sl}</option>`).join("")}
            </select>
          </div>
          <div class="form-group" style="justify-content:center">
            <div id="ckSlotBadge" class="pill ${slotFull ? "pill-red" : "pill-green"}" style="padding:8px 12px;font-size:12px">
              ${slotFull ? `⚠ Franja llena (${slotUsed}/${state.settings.maxEventsPerSlot})` : `✓ Disponible (${slotUsed}/${state.settings.maxEventsPerSlot} eventos)`}
            </div>
          </div>
          <div class="form-group full"><label>Dirección / Anillo / Salón en Santa Cruz *</label><input id="ckAddr" class="form-control" value="${esc(st.event.address)}" placeholder="Ej. Salón Los Tajibos, 4to Anillo Norte" /></div>
          <div class="form-group"><label><input type="checkbox" id="ckInv" ${st.customer.needsInvoice ? "checked" : ""} /> Requiero factura fiscal legal</label></div>
          <div class="form-group"><label>CI / NIT para factura</label><input id="ckNit" class="form-control" value="${esc(st.customer.nit)}" placeholder="Ej. 4589632014" /></div>
          <div class="form-group full"><label>Observaciones o detalles de logística</label><textarea id="ckNotes" class="form-control" rows="2" placeholder="Hora sugerida de montaje, acceso vehicular, restricciones...">${esc(st.event.notes)}</textarea></div>
        </div>
      `;
      const foot = `
        <div><strong>Total: ${fmtBs(t.total)}</strong> <small style="color:var(--muted)">(A pagar hoy: ${fmtBs(t.toPayNow)})</small></div>
        <div style="display:flex;gap:8px">
          <button class="btn btn-outline" onclick="closeModal()">Cancelar</button>
          <button class="btn btn-terra" onclick="checkoutNextFrom1()">Continuar a Pago →</button>
        </div>
      `;
      openModal("Confirmar Reserva y Datos del Evento", body, foot, "modal-lg");
    } else if (st.step === 2) {
      const methods = [
        { key: "QR Simple", ico: "📱", sub: "Cualquier banco o billetera móvil en Bolivia" },
        { key: "Transferencia Bancaria", ico: "🏦", sub: state.settings.bankName + " (Bs)" },
        { key: "Tarjeta Visa/Mastercard", ico: "💳", sub: "Débito o crédito con validación local" },
        { key: "Efectivo / Contra Entrega", ico: "💵", sub: "Reserva en sucursal y saldo contra entrega" }
      ];
      let detailHtml = "";
      if (st.paymentMethod === "QR Simple") {
        detailHtml = `
          <div class="qr-layout">
            <div class="qr-canvas-box">
              <canvas id="qrPayCanvas" width="160" height="160"></canvas>
              <small style="display:block;color:var(--muted);margin-top:4px;font-weight:700">QR Simple · Demo</small>
            </div>
            <div>
              <h4 style="color:var(--green);margin-bottom:6px">Escanea y paga ${fmtBs(t.toPayNow)}</h4>
              <p style="font-size:12.8px;color:var(--muted);margin-bottom:10px">Abre la app de tu banco (Banco Unión, BNB, Mercantil, BCP, Bisa, Tigo Money) y escanea el código QR Simple.</p>
              <div class="form-group">
                <label>N.º de comprobante / referencia QR</label>
                <input id="payRefInput" class="form-control" value="${esc(st.paymentRef || "QRS-" + Math.floor(1000000 + Math.random() * 8999999))}" />
              </div>
            </div>
          </div>
        `;
      } else if (st.paymentMethod === "Transferencia Bancaria") {
        detailHtml = `
          <div style="display:grid;gap:8px;font-size:13px;margin-bottom:12px">
            <div><strong>Banco:</strong> ${esc(state.settings.bankName)}</div>
            <div><strong>Cuenta:</strong> ${esc(state.settings.bankAccount)} <button class="btn btn-outline btn-sm" onclick="copyText('${esc(state.settings.bankAccount)}')">Copiar</button></div>
            <div><strong>Titular:</strong> ${esc(state.settings.bankHolder)}</div>
            <div><strong>NIT:</strong> ${esc(state.settings.bankNit)}</div>
            <div><strong>Monto a transferir:</strong> <span style="color:var(--terra);font-weight:800">${fmtBs(t.toPayNow)}</span></div>
          </div>
          <div class="form-group">
            <label>N.º de transacción / comprobante bancario *</label>
            <input id="payRefInput" class="form-control" value="${esc(st.paymentRef)}" placeholder="Ej. BUN-884512" />
          </div>
        `;
      } else if (st.paymentMethod === "Tarjeta Visa/Mastercard") {
        detailHtml = `
          <div class="cc-preview">
            <div style="display:flex;justify-content:space-between;font-size:12px"><span>CATERING CAMBA PAY</span><span>VISA / MC</span></div>
            <div class="cc-num" id="ccPrevNum">${esc(st.cardNumber || "•••• •••• •••• ••••")}</div>
            <div class="cc-bot"><span id="ccPrevName">${esc(st.cardName || "TITULAR DE LA TARJETA")}</span><span id="ccPrevExp">${esc(st.cardExp || "MM/AA")}</span></div>
          </div>
          <div class="form-grid">
            <div class="form-group full"><label>Número de tarjeta</label><input id="ccNum" class="form-control" maxlength="19" placeholder="4532 1234 5678 9010" value="${esc(st.cardNumber)}" oninput="fmtCard(this)" /></div>
            <div class="form-group full"><label>Nombre en la tarjeta</label><input id="ccName" class="form-control" placeholder="Nombre y apellido" value="${esc(st.cardName)}" oninput="document.getElementById('ccPrevName').textContent=this.value||'TITULAR DE LA TARJETA'" /></div>
            <div class="form-group"><label>Vencimiento (MM/AA)</label><input id="ccExp" class="form-control" maxlength="5" placeholder="12/28" value="${esc(st.cardExp)}" oninput="document.getElementById('ccPrevExp').textContent=this.value||'MM/AA'" /></div>
            <div class="form-group"><label>CVV</label><input id="ccCvv" type="password" class="form-control" maxlength="4" placeholder="123" value="${esc(st.cardCvv)}" /></div>
          </div>
          <small style="color:var(--muted);display:block;margin-top:8px">🔒 Transacción simulada de demostración (no se realiza ningún cobro real).</small>
        `;
      } else {
        detailHtml = `
          <p style="font-size:13.2px;color:var(--text);margin-bottom:10px">
            Para bloquear fecha y franja horaria, puedes abonar el anticipo de <strong>${fmtBs(t.toPayNow)}</strong> en nuestra oficina
            (${esc(state.settings.address)}) o coordinar cobro con recibo oficial vía WhatsApp (${esc(state.settings.whatsappNumber)}).
          </p>
          <div class="form-group">
            <label>Nota de coordinación (opcional)</label>
            <input id="payRefInput" class="form-control" value="${esc(st.paymentRef || "Coordinar anticipo en oficina")}" />
          </div>
        `;
      }

      const body = `
        ${stepBar}
        <div class="pay-methods">
          ${methods.map((m) => `
            <div class="pay-opt ${st.paymentMethod === m.key ? "active" : ""}" onclick="selectPayMethod('${m.key}')">
              <div class="ico">${m.ico}</div>
              <div><strong>${m.key}</strong><small>${esc(m.sub)}</small></div>
            </div>
          `).join("")}
        </div>
        <div class="pay-box">${detailHtml}</div>
      `;
      const foot = `
        <button class="btn btn-outline" onclick="checkoutStateBack()">← Volver</button>
        <button class="btn btn-terra btn-lg" onclick="finalizeCheckout()">✔ Confirmar y Pagar ${fmtBs(t.toPayNow)}</button>
      `;
      openModal("Método de Pago", body, foot, "modal-lg");
      if (st.paymentMethod === "QR Simple") setTimeout(() => drawDemoQR("qrPayCanvas", t.toPayNow), 40);
    } else if (st.step === 3 && st.createdOrder) {
      const o = st.createdOrder;
      const body = `
        ${stepBar}
        <div class="receipt printable">
          <div class="receipt-head">
            <div>
              <h3 style="color:var(--green);font-size:19px">Catering Tradicional Camba</h3>
              <p style="font-size:12px;color:var(--muted)">${esc(state.settings.address)} · NIT: ${esc(state.settings.bankNit)}</p>
              <p style="font-size:12px;color:var(--green-mid);font-weight:700">✓ Registro SENASAG / Alcaldía · Comprobante de Reserva</p>
            </div>
            <div style="text-align:right">
              <span class="pill pill-dark" style="font-size:12.5px">${esc(o.id)}</span>
              <p style="font-size:11.5px;color:var(--muted);margin-top:4px">${new Date(o.createdAt).toLocaleString("es-BO")}</p>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;font-size:12.8px;margin-bottom:14px">
            <div><strong>Cliente:</strong> ${esc(o.customer.name)}<br/><strong>Tel:</strong> ${esc(o.customer.phone)}<br/><strong>Factura:</strong> ${o.customer.needsInvoice ? "Sí (NIT/CI " + esc(o.customer.nit || "S/N") + ")" : "No"}</div>
            <div><strong>Evento:</strong> ${esc(o.event.type)} · ${esc(o.event.date)}<br/><strong>Franja:</strong> ${esc(o.event.slot)}<br/><strong>Lugar:</strong> ${esc(o.event.address)}</div>
          </div>
          <div class="table-wrap" style="margin-bottom:12px">
            <table>
              <thead><tr><th>Paquete / Servicio</th><th>Cant.</th><th class="num">P/U</th><th class="num">Subtotal</th></tr></thead>
              <tbody>
                ${o.items.map((i) => `<tr><td>${esc(i.name)}<br/><small style="color:var(--muted)">${esc(i.choice)}</small></td><td>${i.qty}</td><td class="num">${fmtBs(i.unitPrice)}</td><td class="num">${fmtBs(i.unitPrice * i.qty)}</td></tr>`).join("")}
                ${o.discount > 0 ? `<tr><td colspan="3">Descuento (${esc(o.promoCode)})</td><td class="num">-${fmtBs(o.discount)}</td></tr>` : ""}
                <tr class="total-row"><td colspan="3">TOTAL DEL EVENTO</td><td class="num">${fmtBs(o.total)}</td></tr>
              </tbody>
            </table>
          </div>
          <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;font-size:12.8px;background:var(--green-soft);padding:10px 14px;border-radius:9px">
            <span><strong>Pago:</strong> ${esc(o.paymentMethod)} (${esc(o.paymentRef)})</span>
            <span><strong>Abonado:</strong> ${fmtBs(o.paidAmount)} · <strong>Saldo:</strong> ${fmtBs(o.total - o.paidAmount)}</span>
          </div>
        </div>
      `;
      const foot = `
        <button class="btn btn-outline" onclick="window.print()">🖨️ Imprimir / Guardar PDF</button>
        <div style="display:flex;gap:8px">
          <button class="btn btn-primary" onclick="closeModal();openTrackModal('${o.id}')">🔎 Ver seguimiento</button>
          <button class="btn btn-terra" onclick="closeModal()">Listo</button>
        </div>
      `;
      openModal("¡Reserva Confirmada con Éxito!", body, foot, "modal-lg");
    }
  }

  window.updateCkSlotInfo = function () {
    const d = document.getElementById("ckDate").value;
    const s = document.getElementById("ckSlot").value;
    const used = countEventsInSlot(d, s);
    const full = used >= state.settings.maxEventsPerSlot;
    const el = document.getElementById("ckSlotBadge");
    if (el) {
      el.className = "pill " + (full ? "pill-red" : "pill-green");
      el.textContent = full ? `⚠ Franja llena (${used}/${state.settings.maxEventsPerSlot})` : `✓ Disponible (${used}/${state.settings.maxEventsPerSlot} eventos)`;
    }
  };
  window.checkoutNextFrom1 = function () {
    const name = document.getElementById("ckName").value.trim();
    const phone = document.getElementById("ckPhone").value.trim();
    const email = document.getElementById("ckEmail").value.trim();
    const date = document.getElementById("ckDate").value;
    const slot = document.getElementById("ckSlot").value;
    const addr = document.getElementById("ckAddr").value.trim();
    if (!name || !phone || !date || !addr) {
      toast("Completa los campos obligatorios (*)", "error");
      return;
    }
    if (countEventsInSlot(date, slot) >= state.settings.maxEventsPerSlot) {
      toast(`Franja llena: máximo ${state.settings.maxEventsPerSlot} eventos simultáneos (estrategia DO4). Elige otra fecha o franja.`, "error");
      return;
    }
    checkoutState.customer = {
      name, phone, email,
      company: document.getElementById("ckCompany").value.trim(),
      needsInvoice: document.getElementById("ckInv").checked,
      nit: document.getElementById("ckNit").value.trim()
    };
    checkoutState.event = {
      type: document.getElementById("ckType").value,
      date, slot, address: addr,
      notes: document.getElementById("ckNotes").value.trim()
    };
    checkoutState.step = 2;
    renderCheckoutModal();
  };
  window.checkoutStateBack = function () { checkoutState.step = 1; renderCheckoutModal(); };
  window.selectPayMethod = function (m) { checkoutState.paymentMethod = m; renderCheckoutModal(); };
  window.fmtCard = function (el) {
    const v = el.value.replace(/\D/g, "").slice(0, 16);
    el.value = v.replace(/(\d{4})(?=\d)/g, "$1 ");
    const prev = document.getElementById("ccPrevNum");
    if (prev) prev.textContent = el.value || "•••• •••• •••• ••••";
  };
  window.copyText = function (txt) {
    navigator.clipboard?.writeText(txt).then(() => toast("Copiado al portapapeles")).catch(() => toast("Copia manualmente: " + txt));
  };
  window.finalizeCheckout = function () {
    const st = checkoutState;
    const t = getCartTotals();
    let ref = "";
    if (st.paymentMethod === "Tarjeta Visa/Mastercard") {
      const ccNum = (document.getElementById("ccNum")?.value || "").replace(/\s/g, "");
      if (ccNum.length < 13) { toast("Ingresa un número de tarjeta válido (mín. 13 dígitos)", "error"); return; }
      ref = "CARD-••••" + ccNum.slice(-4);
    } else {
      ref = (document.getElementById("payRefInput")?.value || "").trim() || "REF-PENDIENTE";
    }
    const newId = "CC-2026-" + (1001 + state.orders.length + Math.floor(Math.random() * 89));
    const paid = st.paymentMethod === "Efectivo / Contra Entrega" ? 0 : +t.toPayNow.toFixed(2);
    const status = st.paymentMethod === "QR Simple" || st.paymentMethod === "Tarjeta Visa/Mastercard" ? "Anticipo verificado" : "Pendiente";
    const order = {
      id: newId,
      createdAt: new Date().toISOString(),
      customer: clone(st.customer),
      event: clone(st.event),
      items: clone(state.cart),
      subtotal: +t.subtotal.toFixed(2),
      discount: +t.discount.toFixed(2),
      promoCode: t.hasPromo ? state.cartPromo.toUpperCase() : "",
      total: +t.total.toFixed(2),
      depositPct: state.settings.depositPercent,
      depositAmount: +(t.total * state.settings.depositPercent / 100).toFixed(2),
      paidAmount: paid,
      paymentMethod: st.paymentMethod,
      paymentRef: ref,
      status
    };
    state.orders.unshift(order);
    state.cart = [];
    state.cartPromo = "";
    state.cartPayFull = false;
    saveState();
    updateCartBadge();
    st.createdOrder = order;
    st.step = 3;
    renderCheckoutModal();
    toast(`¡Pedido ${order.id} registrado y enviado al Panel Admin!`);
  };

  function drawDemoQR(canvasId, amount) {
    const c = document.getElementById(canvasId);
    if (!c) return;
    const ctx = c.getContext("2d");
    const size = 160;
    const cells = 21;
    const step = size / cells;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = "#143D2B";
    const seed = Math.floor(amount * 100) + 137;
    function finder(ox, oy) {
      for (let r = 0; r < 7; r++) for (let col = 0; col < 7; col++) {
        const edge = r === 0 || r === 6 || col === 0 || col === 6;
        const mid = r >= 2 && r <= 4 && col >= 2 && col <= 4;
        if (edge || mid) ctx.fillRect((ox + col) * step, (oy + r) * step, step, step);
      }
    }
    finder(0, 0); finder(14, 0); finder(0, 14);
    for (let r = 0; r < cells; r++) for (let col = 0; col < cells; col++) {
      if ((r < 8 && col < 8) || (r < 8 && col > 12) || (r > 12 && col < 8)) continue;
      const hash = Math.abs(Math.sin((r * 31 + col * 17 + seed) * 12.9898) * 43758.5453) % 1;
      if (hash > 0.48) ctx.fillRect(col * step, r * step, step, step);
    }
  }

  // ------------------------------------------------------------------------
  // SEGUIMIENTO DE PEDIDOS (MIS PEDIDOS)
  // ------------------------------------------------------------------------
  window.openTrackModal = function (prefillId = "") {
    const recent = state.orders.slice(0, 4).map((o) => `<button class="qty-quick" onclick="document.getElementById('trackInput').value='${o.id}';renderTrackResult()">${o.id}</button>`).join(" ");
    const body = `
      <p style="font-size:13.2px;color:var(--muted);margin-bottom:10px">Ingresa el código de tu reserva para ver el estado en tiempo real, ruta GPS y comprobante.</p>
      <div style="display:flex;gap:8px;margin-bottom:10px">
        <input id="trackInput" class="form-control" placeholder="Ej. CC-2026-1002" value="${esc(prefillId)}" />
        <button class="btn btn-primary" onclick="renderTrackResult()">Buscar</button>
      </div>
      <div style="font-size:11.8px;color:var(--muted);margin-bottom:16px">Ejemplos recientes: ${recent}</div>
      <div id="trackResult"></div>
    `;
    openModal("🔎 Seguimiento de Mis Pedidos", body, `<button class="btn btn-outline" onclick="closeModal()">Cerrar</button>`, "modal-lg");
    if (prefillId) setTimeout(window.renderTrackResult, 20);
  };

  window.renderTrackResult = function () {
    const q = (document.getElementById("trackInput")?.value || "").trim().toUpperCase();
    const out = document.getElementById("trackResult");
    if (!out) return;
    const o = state.orders.find((x) => x.id.toUpperCase() === q || (x.customer.phone && x.customer.phone.includes(q) && q.length >= 6));
    if (!o) {
      out.innerHTML = `<div class="card card-flat" style="text-align:center;color:var(--muted)">No se encontró un pedido con ese código o teléfono.</div>`;
      return;
    }
    const idx = STATUS_FLOW.indexOf(o.status);
    out.innerHTML = `
      <div class="card card-flat">
        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px">
          <div><h4 style="color:var(--green)">${esc(o.id)} — ${esc(o.customer.name)}</h4><small style="color:var(--muted)">${esc(o.event.type)} · ${esc(o.event.date)} · ${esc(o.event.slot)} · ${esc(o.event.address)}</small></div>
          <span class="pill ${statusPillClass(o.status)}">${esc(o.status)}</span>
        </div>
        <div class="timeline">
          ${STATUS_FLOW.map((s, i) => `
            <div class="tl-step ${i < idx ? "done" : i === idx ? "active" : ""}">
              <div class="tl-dot">${i < idx ? "✓" : i + 1}</div>
              <span>${s}</span>
            </div>
          `).join("")}
        </div>
        <div style="display:flex;justify-content:space-between;font-size:13px;border-top:1px solid var(--border);padding-top:10px;flex-wrap:wrap;gap:6px">
          <span><strong>Total:</strong> ${fmtBs(o.total)} · <strong>Abonado:</strong> ${fmtBs(o.paidAmount)} (${esc(o.paymentMethod)})</span>
          <button class="btn btn-outline btn-sm" onclick="viewOrderDetail('${o.id}')">Ver comprobante</button>
        </div>
      </div>
    `;
  };

  window.viewOrderDetail = function (id) {
    const o = state.orders.find((x) => x.id === id);
    if (!o) return;
    const html = `
      <div class="receipt printable">
        <div class="receipt-head">
          <div><h3 style="color:var(--green)">${esc(o.id)}</h3><small style="color:var(--muted)">${new Date(o.createdAt).toLocaleString("es-BO")}</small></div>
          <span class="pill ${statusPillClass(o.status)}">${esc(o.status)}</span>
        </div>
        <p style="font-size:13px;margin-bottom:10px">
          <strong>Cliente:</strong> ${esc(o.customer.name)} (${esc(o.customer.phone)})<br/>
          <strong>Evento:</strong> ${esc(o.event.type)} · ${esc(o.event.date)} · ${esc(o.event.slot)}<br/>
          <strong>Dirección:</strong> ${esc(o.event.address)}<br/>
          <strong>Factura:</strong> ${o.customer.needsInvoice ? "Sí · NIT/CI: " + esc(o.customer.nit || "S/N") : "No solicitada"}<br/>
          ${o.event.notes ? `<strong>Notas:</strong> ${esc(o.event.notes)}` : ""}
        </p>
        <div class="table-wrap" style="margin-bottom:12px">
          <table>
            <thead><tr><th>Ítem</th><th>Cant.</th><th class="num">P/U</th><th class="num">Subtotal</th></tr></thead>
            <tbody>
              ${o.items.map((i) => `<tr><td>${esc(i.name)}<br/><small style="color:var(--muted)">${esc(i.choice)}</small></td><td>${i.qty}</td><td class="num">${fmtBs(i.unitPrice)}</td><td class="num">${fmtBs(i.unitPrice * i.qty)}</td></tr>`).join("")}
              ${o.discount > 0 ? `<tr><td colspan="3">Descuento (${esc(o.promoCode)})</td><td class="num">-${fmtBs(o.discount)}</td></tr>` : ""}
              <tr class="total-row"><td colspan="3">TOTAL</td><td class="num">${fmtBs(o.total)}</td></tr>
            </tbody>
          </table>
        </div>
        <p style="font-size:12.8px"><strong>Método de pago:</strong> ${esc(o.paymentMethod)} (${esc(o.paymentRef)}) · <strong>Pagado:</strong> ${fmtBs(o.paidAmount)} · <strong>Saldo:</strong> ${fmtBs(o.total - o.paidAmount)}</p>
      </div>
    `;
    openModal(`Comprobante ${o.id}`, html, `<button class="btn btn-outline" onclick="window.print()">🖨️ Imprimir</button><button class="btn btn-primary" onclick="closeModal()">Cerrar</button>`, "modal-lg");
  };

  // ------------------------------------------------------------------------
  // DOCUMENTACIÓN COMPLETA (TABS PÚBLICOS)
  // ------------------------------------------------------------------------
  function renderDocTab(tab) {
    activeDocTab = tab;
    document.querySelectorAll("#docTabs .tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
    const el = document.getElementById("docTabContent");
    const D = window.CAMBA_DATA;

    if (tab === "resumen") {
      el.innerHTML = `
        <div class="docs-grid">
          ${D.project.documents.map((d) => `
            <div class="doc-card">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <span class="pill pill-terra">${esc(d.badge)}</span>
                <small style="color:var(--muted);font-weight:700">${esc(d.type)}</small>
              </div>
              <h4>${esc(d.title)}</h4>
              <p>${esc(d.desc)}</p>
              <a class="btn btn-outline btn-sm" href="${esc(d.href)}" target="_blank" rel="noopener">📄 Abrir / Descargar</a>
            </div>
          `).join("")}
        </div>
      `;
    } else if (tab === "canvas") {
      el.innerHTML = `
        <div class="card" style="margin-bottom:20px;padding:14px">
          <img src="assets/bmc_canvas.jpeg" alt="Infografía Business Model Canvas Catering Camba" style="border-radius:10px;width:100%" />
        </div>
        <div class="canvas-grid">
          ${D.canvasBlocks.map((b) => `
            <div class="canvas-block">
              <div class="canvas-block-head" style="background:${b.color}">${b.num}. ${esc(b.title)}</div>
              <ul>${b.bullets.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
            </div>
          `).join("")}
        </div>
        <div style="margin-top:14px;padding:12px 16px;background:var(--gold-soft);border-radius:10px;font-size:12.5px;color:var(--green-dark)">
          <strong>Nota de consistencia documental:</strong> El documento <em>Modelo Canvas</em> cita un anticipo del 50%, mientras que el <em>Informe FODA</em> propone 30%. Desde el Panel Administrador puedes unificar la política activa (actualmente: <strong>${state.settings.depositPercent}%</strong>).
        </div>
      `;
    } else if (tab === "pesta") {
      const pesta = [
        { dim: "Político-Legal", codes: "A3, A8", cls: "pill-red", text: "SENASAG y Alcaldía exigen registro sanitario vigente y manuales de higiene; ordenanzas municipales restringen el plastoformo y exigen menaje reutilizable o biodegradable." },
        { dim: "Económico", codes: "A1, A2, A10", cls: "pill-red", text: "Desaceleración proyectada (PIB cercano a -1,18% hacia 2027); incremento del diésel encarece 20%–25% los fletes; inflación agropecuaria en arroz, yuca, queso y carnes." },
        { dim: "Social", codes: "O4, O5", cls: "pill-green", text: "Revalorización cultural de la comida típica cruceña en eventos formales; picos estacionales de hasta 45% en septiembre, graduaciones y temporada alta de bodas." },
        { dim: "Tecnológico", codes: "O6, O7", cls: "pill-blue", text: "Más del 75% de las cotizaciones llegan vía WhatsApp Business, Instagram y web; geolocalización y rutas GPS reducen retrasos en horas pico." },
        { dim: "Ambiental", codes: "A9", cls: "pill-terra", text: "Temperaturas superiores a 30 °C gran parte del año elevan el riesgo de descomposición de refrescos típicos y carnes sin cadena de frío." }
      ];
      const porter = [
        { f: "Rivalidad entre competidores", c: "A11, O17", lvl: "Alta", cls: "pill-red", txt: "Alta rivalidad frente a churrasquerías móviles, catering convencional e informales; oportunidad en especialización formal camba con retorno de menaje." },
        { f: "Amenaza de nuevos entrantes", c: "A12", lvl: "Media-Alta", cls: "pill-amber", txt: "Bajas barreras para emprendimientos caseros sin licencia de funcionamiento ni registro sanitario." },
        { f: "Poder de proveedores", c: "A13, O14", lvl: "Alta", cls: "pill-red", txt: "Fuerte poder en carne, queso criollo y almidón de yuca ante clima o bloqueos; estabilidad en marcas industriales (Victoria, Lazzaroni, Famosa, Té Windsor)." },
        { f: "Poder de clientes", c: "A15, O18", lvl: "Alta", cls: "pill-red", txt: "Organizadores comparan 3 a 5 cotizaciones; crece la preferencia corporativa y familiar por factura y respaldo legal." },
        { f: "Amenaza de sustitutos", c: "A16", lvl: "Media", cls: "pill-amber", txt: "Buffets internacionales, comida rápida gourmet, food trucks y estaciones de picadas frías." }
      ];
      el.innerHTML = `
        <h3 style="color:var(--green);margin-bottom:12px">Análisis Macroentorno PESTA (10 hallazgos)</h3>
        <div class="table-wrap" style="margin-bottom:24px">
          <table>
            <thead><tr><th>Dimensión</th><th>Códigos</th><th>Síntesis de hallazgos</th></tr></thead>
            <tbody>${pesta.map((p) => `<tr><td><strong>${p.dim}</strong></td><td><span class="pill ${p.cls}">${p.codes}</span></td><td>${p.text}</td></tr>`).join("")}</tbody>
          </table>
        </div>
        <h3 style="color:var(--green);margin-bottom:12px">5 Fuerzas Competitivas de Porter (8 hallazgos)</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Fuerza competitiva</th><th>Códigos</th><th>Intensidad</th><th>Síntesis</th></tr></thead>
            <tbody>${porter.map((p) => `<tr><td><strong>${p.f}</strong></td><td>${p.c}</td><td><span class="pill ${p.cls}">${p.lvl}</span></td><td>${p.txt}</td></tr>`).join("")}</tbody>
          </table>
        </div>
      `;
    } else if (tab === "hallazgos") {
      el.innerHTML = `
        <div class="filter-bar">
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <select id="hfFoda" class="form-control" style="width:auto" onchange="filterFindings()">
              <option value="ALL">FODA: Todos</option><option value="F">Fortalezas (8)</option><option value="O">Oportunidades (7)</option><option value="D">Debilidades (4)</option><option value="A">Amenazas (11)</option>
            </select>
            <select id="hfTool" class="form-control" style="width:auto" onchange="filterFindings()">
              <option value="ALL">Herramienta: Todas</option><option value="Pesta">PESTA (10)</option><option value="5F. Porter">5F. Porter (8)</option><option value="Ca. Va">Cadena de Valor (12)</option>
            </select>
            <select id="hfImp" class="form-control" style="width:auto" onchange="filterFindings()">
              <option value="ALL">Impacto: Todos</option><option value="Alto">Alto (21)</option><option value="Medio">Medio (8)</option><option value="Bajo">Bajo (1)</option>
            </select>
          </div>
          <input id="hfSearch" class="search-input" placeholder="Buscar hallazgo..." oninput="filterFindings()" />
        </div>
        <div class="charts-2" style="margin-bottom:18px">
          <div class="chart-card"><h4>Distribución de los 30 Hallazgos por FODA</h4><div class="chart-wrap"><canvas id="docSwotChart"></canvas></div></div>
          <div class="chart-card"><h4>Nivel de Impacto (30 Hallazgos)</h4><div class="chart-wrap"><canvas id="docImpactChart"></canvas></div></div>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>#</th><th>Descubrimiento / Hallazgo estratégico</th><th>Análisis</th><th>Herramienta</th><th>Impacto</th><th>FODA</th></tr></thead>
            <tbody id="findingsTbody"></tbody>
          </table>
        </div>
      `;
      filterFindings();
      setTimeout(() => drawSwotCharts("docSwotChart", "docImpactChart"), 30);
    } else if (tab === "foda") {
      const fList = D.findings.filter((x) => x.foda === "F");
      const oList = D.findings.filter((x) => x.foda === "O");
      const dList = D.findings.filter((x) => x.foda === "D");
      const aList = D.findings.filter((x) => x.foda === "A");
      const renderBox = (title, bg, items) => `
        <div class="foda-box">
          <div class="foda-head" style="background:${bg}"><span>${title}</span><span>${items.length} factores</span></div>
          <div class="foda-list">
            ${items.map((x) => `<div class="foda-item" style="border-left-color:${bg}"><strong>${x.foda}${x.n} (${x.impact}):</strong> ${esc(x.text)}</div>`).join("")}
          </div>
        </div>
      `;
      el.innerHTML = `
        <div class="foda-grid" style="margin-bottom:26px">
          ${renderBox("F — FORTALEZAS (Interno · Cadena de Valor)", "#1E6B4B", fList)}
          ${renderBox("O — OPORTUNIDADES (Externo · PESTA y Porter)", "#20638E", oList)}
          ${renderBox("D — DEBILIDADES (Interno · Cadena de Valor)", "#C47A19", dList)}
          ${renderBox("A — AMENAZAS (Externo · PESTA y Porter)", "#B33A2B", aList)}
        </div>
        <h3 style="color:var(--green);margin-bottom:14px">19 Estrategias Cruzadas (FO, FA, DO, DA)</h3>
        <div class="strat-grid">
          ${state.strategies.map((s) => `
            <div class="strat-card ${s.group}">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <span class="pill ${s.group === "FO" ? "pill-green" : s.group === "FA" ? "pill-blue" : s.group === "DO" ? "pill-amber" : "pill-red"}">${s.code} · ${s.label}</span>
                <small style="color:var(--muted);font-weight:700">${esc(s.cross)}</small>
              </div>
              <h4>${esc(s.name)}</h4>
              <p>${esc(s.action)}</p>
            </div>
          `).join("")}
        </div>
      `;
    } else if (tab === "roadmap") {
      el.innerHTML = `
        <div class="roadmap-grid">
          ${state.roadmap.map((p) => `
            <div class="rm-card">
              <div class="rm-head" style="background:${p.color}"><h4>${esc(p.phase)}</h4><small>${esc(p.dates)}</small></div>
              <div class="rm-list">
                ${p.tasks.map((t) => `<div class="rm-item ${t.done ? "done" : ""}"><span>${t.done ? "✅" : "⬜"}</span><span>${esc(t.text)}</span></div>`).join("")}
              </div>
            </div>
          `).join("")}
        </div>
      `;
    }
  }

  window.filterFindings = function () {
    const f = document.getElementById("hfFoda")?.value || "ALL";
    const t = document.getElementById("hfTool")?.value || "ALL";
    const im = document.getElementById("hfImp")?.value || "ALL";
    const q = (document.getElementById("hfSearch")?.value || "").toLowerCase().trim();
    const list = window.CAMBA_DATA.findings.filter((x) => {
      if (f !== "ALL" && x.foda !== f) return false;
      if (t !== "ALL" && x.tool !== t) return false;
      if (im !== "ALL" && x.impact !== im) return false;
      if (q && !x.text.toLowerCase().includes(q)) return false;
      return true;
    });
    const tb = document.getElementById("findingsTbody");
    if (!tb) return;
    tb.innerHTML = list.map((x) => `
      <tr>
        <td><strong>${x.n}</strong></td>
        <td>${esc(x.text)}</td>
        <td>${x.type}</td>
        <td>${x.tool}</td>
        <td><span class="pill ${x.impact === "Alto" ? "pill-red" : x.impact === "Medio" ? "pill-amber" : "pill-green"}">${x.impact}</span></td>
        <td><span class="pill ${x.foda === "F" ? "pill-green" : x.foda === "O" ? "pill-blue" : x.foda === "D" ? "pill-amber" : "pill-red"}">${x.foda}</span></td>
      </tr>
    `).join("") || `<tr><td colspan="6" style="text-align:center;color:var(--muted)">Sin resultados.</td></tr>`;
  };

  function drawSwotCharts(barId, donutId) {
    const f = window.CAMBA_DATA.findings;
    const count = (k) => ({ total: f.filter((x) => x.foda === k).length, high: f.filter((x) => x.foda === k && x.impact === "Alto").length });
    const barEl = document.getElementById(barId);
    if (barEl) window.CambaCharts.drawSwotBars(barEl, [
      { label: "Fortalezas", ...count("F"), color: "#1E6B4B" },
      { label: "Oportun.", ...count("O"), color: "#20638E" },
      { label: "Debilid.", ...count("D"), color: "#C47A19" },
      { label: "Amenazas", ...count("A"), color: "#B33A2B" }
    ]);
    const dnEl = document.getElementById(donutId);
    if (dnEl) window.CambaCharts.drawDonut(dnEl, [
      { label: "Impacto Alto", value: f.filter((x) => x.impact === "Alto").length, color: "#B33A2B", display: "21 factores" },
      { label: "Impacto Medio", value: f.filter((x) => x.impact === "Medio").length, color: "#D99B26", display: "8 factores" },
      { label: "Impacto Bajo", value: f.filter((x) => x.impact === "Bajo").length, color: "#8C9B94", display: "1 factor" }
    ], "30", "hallazgos");
  }

  function renderPublicFinances() {
    const fin = computeAnnualFinancials();
    setTimeout(() => {
      window.CambaCharts.drawCashflow(document.getElementById("pubCashflowChart"), fin.months);
      window.CambaCharts.drawWaterfall(document.getElementById("pubWaterfallChart"), fin);
    }, 30);

    document.getElementById("pubFinTables").innerHTML = `
      <div class="charts-2">
        <div class="card">
          <h4 style="color:var(--green);margin-bottom:10px">Presupuesto General Anual y B/C</h4>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Rubro</th><th class="num">Monto (Bs)</th><th class="num">%</th></tr></thead>
              <tbody>
                <tr><td>Ventas (Ingresos totales)</td><td class="num">${fmtBs(fin.revenue)}</td><td class="num">100,0%</td></tr>
                <tr><td>Compras (Insumos ${fmtBs(fin.food)} + Op. ${fmtBs(fin.opVar)})</td><td class="num">${fmtBs(fin.totalPurchases)}</td><td class="num">${((fin.totalPurchases/fin.revenue)*100).toFixed(1).replace(".",",")}%</td></tr>
                <tr><td>Gastos fijos operativos</td><td class="num">${fmtBs(fin.fixed)}</td><td class="num">${((fin.fixed/fin.revenue)*100).toFixed(1).replace(".",",")}%</td></tr>
                <tr class="total-row"><td>Utilidad Neta Operativa</td><td class="num">${fmtBs(fin.profit)}</td><td class="num">${fin.marginPct.toFixed(1).replace(".",",")}%</td></tr>
                <tr><td><strong>Relación Beneficio / Costo (B/C)</strong></td><td class="num"><strong>${fin.bc.toFixed(2).replace(".",",")}</strong></td><td class="num"><span class="pill ${fin.bc > 1 ? "pill-green" : "pill-red"}">${fin.bc > 1 ? "Rentable ✓" : "Revisar"}</span></td></tr>
              </tbody>
            </table>
          </div>
        </div>
        <div class="card">
          <h4 style="color:var(--green);margin-bottom:10px">Costos Variables Operativos por Evento (60–70 pers.)</h4>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Concepto</th><th>Cant.</th><th class="num">Monto (Bs)</th></tr></thead>
              <tbody>
                ${state.opCosts.map((c) => {
                  const amt = c.isDiesel ? state.settings.dieselPrice * state.settings.dieselLitersPerEvent : c.amount;
                  return `<tr><td>${esc(c.label)}</td><td>${esc(c.qty)}</td><td class="num">${fmtBs(amt)}</td></tr>`;
                }).join("")}
                <tr class="total-row"><td colspan="2">TOTAL OPERATIVO / EVENTO</td><td class="num">${fmtBs(fin.opPerEvent)}</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  function renderTeam() {
    document.getElementById("teamGrid").innerHTML = window.CAMBA_DATA.project.team.map((name, i) => `
      <div class="card card-flat" style="display:flex;align-items:center;gap:12px;padding:14px 16px">
        <div style="width:38px;height:38px;border-radius:999px;background:var(--green);color:var(--gold);display:grid;place-items:center;font-weight:800;font-size:13px;flex-shrink:0">${name.split(" ").map((w) => w[0]).slice(0, 2).join("")}</div>
        <div><strong style="font-size:13.5px;color:var(--green);display:block">${esc(name)}</strong><small style="color:var(--muted)">Integrante ${i + 1} · UPDS</small></div>
      </div>
    `).join("");
  }

  // ------------------------------------------------------------------------
  // LOGIN & PANEL ADMINISTRADOR
  // ------------------------------------------------------------------------
  window.openAdminLogin = function () {
    if (state.adminLoggedIn) {
      enterAdminView();
      return;
    }
    const body = `
      <p style="font-size:13px;color:var(--muted);margin-bottom:14px">Accede al panel ejecutivo para gestionar pedidos, clientes, catálogo de precios, costos de diésel, flujo de caja y estrategias FODA.</p>
      <div class="form-group" style="margin-bottom:12px">
        <label>Usuario / Correo administrador</label>
        <input id="admEmail" class="form-control" value="admin@cateringcamba.bo" />
      </div>
      <div class="form-group" style="margin-bottom:14px">
        <label>Contraseña</label>
        <input id="admPass" type="password" class="form-control" placeholder="••••••••" onkeydown="if(event.key==='Enter') doAdminLogin()" />
      </div>
      <div style="padding:10px 12px;background:var(--gold-soft);border-radius:9px;font-size:12px;color:var(--green-dark)">
        <strong>Credenciales demo:</strong> <code>admin@cateringcamba.bo</code> / <code>Camba2026!</code>
        <button class="btn btn-outline btn-sm" style="margin-left:8px" onclick="document.getElementById('admPass').value='Camba2026!'">Autocompletar</button>
      </div>
    `;
    const foot = `
      <button class="btn btn-outline" onclick="closeModal()">Cancelar</button>
      <button class="btn btn-primary" onclick="doAdminLogin()">Ingresar al Panel →</button>
    `;
    openModal("🔒 Acceso Administrador", body, foot, "modal-sm");
  };

  window.doAdminLogin = function () {
    const email = (document.getElementById("admEmail")?.value || "").trim();
    const pass = (document.getElementById("admPass")?.value || "").trim();
    if (email === "admin@cateringcamba.bo" && pass === "Camba2026!") {
      state.adminLoggedIn = true;
      saveState();
      closeModal();
      enterAdminView();
      toast("Bienvenido al Panel Ejecutivo");
    } else {
      toast("Credenciales incorrectas (usa admin@cateringcamba.bo / Camba2026!)", "error");
    }
  };

  function enterAdminView() {
    document.getElementById("clientView").classList.add("hidden");
    document.getElementById("adminView").classList.remove("hidden");
    renderAdminSection(activeAdminSec);
  }
  window.exitAdminToClient = function () {
    document.getElementById("adminView").classList.add("hidden");
    document.getElementById("clientView").classList.remove("hidden");
    syncSettingsUI(); renderPackages(); updateCalculator(); renderPublicFinances();
  };
  window.logoutAdmin = function () {
    state.adminLoggedIn = false;
    saveState();
    exitAdminToClient();
    toast("Sesión de administrador cerrada");
  };

  function renderAdminSection(sec) {
    activeAdminSec = sec;
    document.querySelectorAll("#adminNav button").forEach((b) => b.classList.toggle("active", b.dataset.sec === sec));
    const titles = {
      dashboard: "Dashboard Ejecutivo",
      orders: "Gestión de Pedidos y Agenda",
      customers: "Clientes y CRM",
      catalog: "Catálogo de Paquetes y Precios",
      costs: "Costos Variables y Sensibilidad al Diésel",
      finance: "Finanzas, Flujo de Caja e Inversión",
      foda: "Diagnóstico FODA & 19 Estrategias",
      canvas: "Business Model Canvas & Hoja de Ruta",
      settings: "Configuración del Sistema"
    };
    document.getElementById("adminTitle").textContent = titles[sec] || "Panel Admin";
    const c = document.getElementById("adminContent");
    const fin = computeAnnualFinancials();

    const realOrdersTotal = state.orders.reduce((s, o) => s + o.total, 0);
    const realPaidTotal = state.orders.reduce((s, o) => s + o.paidAmount, 0);
    const pendingCount = state.orders.filter((o) => o.status === "Pendiente").length;

    if (sec === "dashboard") {
      const doneStrats = state.strategies.filter((s) => s.done).length;
      c.innerHTML = `
        <div class="kpi-grid">
          <div class="kpi-card"><small>Ventas Reales Registradas</small><strong>${fmtBs(realOrdersTotal)}</strong><span>${state.orders.length} pedidos · Cobrado: ${fmtBs(realPaidTotal)}</span></div>
          <div class="kpi-card terra"><small>Proyección Anual Ventas</small><strong>${fmtBs(fin.revenue)}</strong><span>12.000 porciones + 84 adicionales</span></div>
          <div class="kpi-card gold"><small>Utilidad Operativa Proy.</small><strong>${fmtBs(fin.profit)}</strong><span>Margen operativo: ${fin.marginPct.toFixed(1).replace(".",",")}%</span></div>
          <div class="kpi-card blue"><small>Relación B/C Actual</small><strong>${fin.bc.toFixed(2).replace(".",",")} ${fin.bc > 1 ? "✓" : "⚠"}</strong><span>Pendientes por verificar: ${pendingCount}</span></div>
        </div>
        <div class="charts-2">
          <div class="chart-card"><h4>Flujo de Caja Operativo Mensual (Año 1)</h4><div class="chart-wrap"><canvas id="admCfChart"></canvas></div></div>
          <div class="chart-card"><h4>Mix de Ingresos Anuales Proyectados</h4><div class="chart-wrap"><canvas id="admMixChart"></canvas></div></div>
        </div>
        <div class="charts-2">
          <div class="chart-card"><h4>Pedidos en Vivo por Estado</h4><div class="chart-wrap"><canvas id="admStChart"></canvas></div></div>
          <div class="chart-card">
            <h4>Alertas y Progreso Estratégico</h4>
            <div style="display:grid;gap:10px;font-size:13px">
              <div style="padding:10px 12px;background:var(--green-soft);border-radius:9px"><strong>Estrategias FODA ejecutadas:</strong> ${doneStrats} / ${state.strategies.length} (${Math.round(doneStrats/state.strategies.length*100)}%)</div>
              <div style="padding:10px 12px;background:var(--gold-soft);border-radius:9px"><strong>Política de anticipo activa:</strong> ${state.settings.depositPercent}% · Tope franja: ${state.settings.maxEventsPerSlot} eventos</div>
              <div style="padding:10px 12px;background:${state.settings.dieselPrice > 3.72 ? "var(--red-soft)" : "var(--blue-soft)"};border-radius:9px"><strong>Tarifa diésel configurada:</strong> ${fmtBs(state.settings.dieselPrice)} / L · Costo op./evento: ${fmtBs(fin.opPerEvent)}</div>
              <div style="padding:10px 12px;background:var(--terra-soft);border-radius:9px"><strong>Pedidos con saldo pendiente:</strong> ${state.orders.filter((o) => o.total > o.paidAmount).length} pedidos · Merma meta: ≤${state.settings.wasteTolerancePct}%</div>
            </div>
          </div>
        </div>
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><h4 style="color:var(--green)">Últimos Pedidos Recibidos</h4><button class="btn btn-outline btn-sm" onclick="adminGo('orders')">Ver todos →</button></div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Código</th><th>Cliente</th><th>Fecha / Franja</th><th>Pago</th><th class="num">Total</th><th>Estado</th></tr></thead>
              <tbody>
                ${state.orders.slice(0, 6).map((o) => `
                  <tr>
                    <td><strong>${esc(o.id)}</strong></td>
                    <td>${esc(o.customer.name)}</td>
                    <td>${esc(o.event.date)} · ${esc(o.event.slot)}</td>
                    <td>${esc(o.paymentMethod)}</td>
                    <td class="num">${fmtBs(o.total)}</td>
                    <td><span class="pill ${statusPillClass(o.status)}">${esc(o.status)}</span></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      `;
      setTimeout(() => {
        window.CambaCharts.drawCashflow(document.getElementById("admCfChart"), fin.months);
        window.CambaCharts.drawDonut(document.getElementById("admMixChart"), [
          { label: "Almuerzos-Bufet", value: 737727, color: "#143D2B", display: "Bs 737.727" },
          { label: "Adicionales", value: 182400, color: "#20638E", display: "Bs 182.400" },
          { label: "Desayunos", value: 65300, color: "#D99B26", display: "Bs 65.300" }
        ], "985k", "Bs / año");
        const stColors = { "Pendiente": "#C47A19", "Anticipo verificado": "#20638E", "En preparación": "#D99B26", "En ruta GPS": "#C45A28", "Entregado": "#1E6B4B", "Menaje retornado": "#143D2B" };
        const stSlices = STATUS_FLOW.map((s) => ({ label: s, value: state.orders.filter((o) => o.status === s).length, color: stColors[s], display: state.orders.filter((o) => o.status === s).length + " ped." })).filter((x) => x.value > 0);
        window.CambaCharts.drawDonut(document.getElementById("admStChart"), stSlices.length ? stSlices : [{ label: "Sin pedidos", value: 1, color: "#ccc" }], String(state.orders.length), "pedidos");
      }, 30);
    } else if (sec === "orders") {
      c.innerHTML = `
        <div class="card">
          <div class="filter-bar" style="margin-bottom:14px">
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <select id="admOrderFilter" class="form-control" style="width:auto" onchange="renderAdminOrdersRows()">
                <option value="ALL">Todos los estados</option>
                ${STATUS_FLOW.map((s) => `<option>${s}</option>`).join("")}
              </select>
              <input id="admOrderSearch" class="search-input" placeholder="Buscar código, cliente, lugar..." oninput="renderAdminOrdersRows()" />
            </div>
            <span class="pill pill-gold">Tope agenda: ${state.settings.maxEventsPerSlot} eventos / franja</span>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Código</th><th>Cliente</th><th>Evento &amp; Lugar</th><th>Método Pago</th><th class="num">Total</th><th class="num">Saldo</th><th>Estado (editable)</th><th>Acciones</th></tr></thead>
              <tbody id="admOrdersTbody"></tbody>
            </table>
          </div>
        </div>
      `;
      renderAdminOrdersRows();
    } else if (sec === "customers") {
      const map = new Map();
      state.orders.forEach((o) => {
        const key = o.customer.phone || o.customer.name;
        if (!map.has(key)) map.set(key, { ...o.customer, orders: 0, spent: 0, paid: 0, types: new Set() });
        const rec = map.get(key);
        rec.orders += 1; rec.spent += o.total; rec.paid += o.paidAmount; rec.types.add(o.event.type);
      });
      const list = Array.from(map.values());
      c.innerHTML = `
        <div class="kpi-grid">
          <div class="kpi-card"><small>Clientes Únicos</small><strong>${list.length}</strong><span>Base CRM activa</span></div>
          <div class="kpi-card terra"><small>Con Facturación / NIT</small><strong>${list.filter((x) => x.needsInvoice).length}</strong><span>Segmento formal</span></div>
          <div class="kpi-card gold"><small>Ticket Promedio</small><strong>${fmtBs(list.length ? realOrdersTotal / state.orders.length : 0)}</strong><span>Por evento contratado</span></div>
        </div>
        <div class="card">
          <h4 style="color:var(--green);margin-bottom:12px">Directorio de Clientes</h4>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Cliente</th><th>Teléfono</th><th>Empresa / Evento</th><th>Factura / NIT</th><th>Tipos</th><th class="num">Pedidos</th><th class="num">Total Gastado</th></tr></thead>
              <tbody>
                ${list.map((cu) => `
                  <tr>
                    <td><strong>${esc(cu.name)}</strong><br/><small style="color:var(--muted)">${esc(cu.email)}</small></td>
                    <td>${esc(cu.phone)}</td>
                    <td>${esc(cu.company || "—")}</td>
                    <td>${cu.needsInvoice ? `<span class="pill pill-green">Sí · ${esc(cu.nit || "S/N")}</span>` : `<span class="pill pill-amber">No</span>`}</td>
                    <td>${Array.from(cu.types).join(", ")}</td>
                    <td class="num">${cu.orders}</td>
                    <td class="num"><strong>${fmtBs(cu.spent)}</strong></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else if (sec === "catalog") {
      c.innerHTML = `
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;flex-wrap:wrap;gap:10px">
            <div><h4 style="color:var(--green)">Paquetes Comerciales (cambios reflejados en vivo al cliente)</h4><small style="color:var(--muted)">Edita precios, costos unitarios, márgenes o disponibilidad.</small></div>
            <button class="btn btn-primary btn-sm" onclick="openPkgEditModal()">+ Nuevo Paquete</button>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Código</th><th>Nombre</th><th>Categoría</th><th class="num">Costo Unit.</th><th class="num">Precio Venta</th><th class="num">Margen Bruto</th><th>Estado</th><th>Acciones</th></tr></thead>
              <tbody>
                ${state.packages.map((p) => {
                  const mg = p.unitPrice > 0 ? ((p.unitPrice - p.unitCost) / p.unitPrice * 100) : 0;
                  return `
                    <tr>
                      <td><strong>${esc(p.code)}</strong></td>
                      <td>${p.icon || "🍽️"} ${esc(p.name)}</td>
                      <td>${esc(p.category)}</td>
                      <td class="num">${fmtBs(p.unitCost)}</td>
                      <td class="num"><strong>${fmtBs(p.unitPrice)}</strong></td>
                      <td class="num"><span class="pill pill-green">${mg.toFixed(1).replace(".",",")}%</span></td>
                      <td><span class="pill ${p.available ? "pill-green" : "pill-red"}">${p.available ? "Activo" : "Oculto"}</span></td>
                      <td>
                        <button class="btn btn-outline btn-sm" onclick="openPkgEditModal('${p.id}')">Editar</button>
                        <button class="btn btn-ghost btn-sm" onclick="togglePkgAvail('${p.id}')">${p.available ? "Ocultar" : "Activar"}</button>
                      </td>
                    </tr>
                  `;
                }).join("")}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else if (sec === "costs") {
      c.innerHTML = `
        <div class="card">
          <h4 style="color:var(--green);margin-bottom:8px">Simulador de Sensibilidad al Precio del Diésel (Amenaza A2: +20% a +25%)</h4>
          <p style="font-size:13px;color:var(--muted);margin-bottom:14px">Desliza el precio del diésel (Bs/L) para observar en vivo el impacto en el costo por evento, la utilidad operativa anual y la relación B/C.</p>
          <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;margin-bottom:16px">
            <input type="range" id="dieselSlider" min="3.72" max="6.50" step="0.05" value="${state.settings.dieselPrice}" style="flex:1;min-width:220px;accent-color:var(--terra)" oninput="updateDieselSim(this.value)" />
            <strong id="dieselSliderVal" style="font-size:20px;color:var(--terra)">${fmtBs(state.settings.dieselPrice)} / L</strong>
            <button class="btn btn-outline btn-sm" onclick="setDieselPreset(3.72)">Base (3,72)</button>
            <button class="btn btn-outline btn-sm" onclick="setDieselPreset(4.46)">+20% (4,46)</button>
            <button class="btn btn-outline btn-sm" onclick="setDieselPreset(4.65)">+25% (4,65)</button>
            <button class="btn btn-primary btn-sm" onclick="saveDieselPrice()">Guardar tarifa</button>
          </div>
          <div class="kpi-grid" id="dieselSimKpis"></div>
        </div>
        <div class="card">
          <h4 style="color:var(--green);margin-bottom:12px">Desglose de Costos Variables por Escala (60 / 70 / 100 / 150 personas)</h4>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Paquete</th><th class="num">Unit. (Bs)</th><th class="num">60 pers. (+op.)</th><th class="num">70 pers. (+op.)</th><th class="num">100 pers. (+op.)</th><th class="num">150 pers. (+op.)</th></tr></thead>
              <tbody>
                ${state.packages.filter((p) => p.category !== "adicional").map((p) => `
                  <tr>
                    <td><strong>${esc(p.name)}</strong></td>
                    <td class="num">${fmtBs(p.unitCost)}</td>
                    <td class="num">${fmtBs(p.unitCost * 60 + fin.opPerEvent)}</td>
                    <td class="num">${fmtBs(p.unitCost * 70 + fin.opPerEvent)}</td>
                    <td class="num">${fmtBs(p.unitCost * 100 + fin.opPerEvent)}</td>
                    <td class="num">${fmtBs(p.unitCost * 150 + fin.opPerEvent)}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      `;
      updateDieselSim(state.settings.dieselPrice);
    } else if (sec === "finance") {
      c.innerHTML = `
        <div class="kpi-grid">
          <div class="kpi-card"><small>Ventas Anuales</small><strong>${fmtBs(fin.revenue)}</strong><span>6 paquetes + 2 adicionales</span></div>
          <div class="kpi-card terra"><small>Egresos Totales (C + G)</small><strong>${fmtBs(fin.outflows)}</strong><span>Var: ${fmtBs(fin.totalPurchases)} · Fijos: ${fmtBs(fin.fixed)}</span></div>
          <div class="kpi-card gold"><small>Utilidad Operativa</small><strong>${fmtBs(fin.profit)}</strong><span>Margen: ${fin.marginPct.toFixed(1).replace(".",",")}%</span></div>
          <div class="kpi-card blue"><small>Relación B/C</small><strong>${fin.bc.toFixed(2).replace(".",",")}</strong><span>${fin.bc > 1 ? "Proyecto rentable (>1)" : "No rentable"}</span></div>
        </div>
        <div class="charts-2">
          <div class="chart-card"><h4>Flujo de Caja Mensual Año 1</h4><div class="chart-wrap"><canvas id="admFinCf"></canvas></div></div>
          <div class="chart-card"><h4>Cascada Financiera Anual</h4><div class="chart-wrap"><canvas id="admFinWf"></canvas></div></div>
        </div>
        <div class="card">
          <h4 style="color:var(--green);margin-bottom:8px">Simulador de Inversión Inicial (Año 0 — Debilidad D28)</h4>
          <p style="font-size:12.6px;color:var(--muted);margin-bottom:12px">Los documentos fuente no cuantifican el monto de inversión inicial. Ingresa un estimado en Bs para proyectar el periodo de recuperación (Payback) usando el flujo operativo mensual.</p>
          <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:12px">
            <label style="font-size:12.5px;font-weight:700">Inversión inicial estimada (Bs):</label>
            <input id="invInput" type="number" class="form-control" style="max-width:200px" value="180000" oninput="calcPayback()" />
            <div id="invResult" style="font-size:13.5px;font-weight:700;color:var(--green)"></div>
          </div>
        </div>
        <div class="card">
          <h4 style="color:var(--green);margin-bottom:12px">Tabla Completa: Flujo de Caja Operativo Mensual (Año 1)</h4>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Mes</th><th class="num">Peso</th><th class="num">Ingresos</th><th class="num">Costos Var.</th><th class="num">Gastos Fijos</th><th class="num">Flujo Neto</th><th class="num">Acumulado</th></tr></thead>
              <tbody>
                ${fin.months.map((m) => `<tr><td><strong>${m.month}</strong></td><td class="num">${(m.w*100).toFixed(1).replace(".",",")}%</td><td class="num">${fmtBs(m.rev)}</td><td class="num">${fmtBs(m.varC)}</td><td class="num">${fmtBs(m.fixC)}</td><td class="num">${fmtBs(m.net)}</td><td class="num"><strong>${fmtBs(m.cum)}</strong></td></tr>`).join("")}
                <tr class="total-row"><td>TOTAL ANUAL</td><td class="num">100,0%</td><td class="num">${fmtBs(fin.revenue)}</td><td class="num">${fmtBs(fin.totalPurchases)}</td><td class="num">${fmtBs(fin.fixed)}</td><td class="num">${fmtBs(fin.profit)}</td><td class="num">${fmtBs(fin.profit)}</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      `;
      calcPayback();
      setTimeout(() => {
        window.CambaCharts.drawCashflow(document.getElementById("admFinCf"), fin.months);
        window.CambaCharts.drawWaterfall(document.getElementById("admFinWf"), fin);
      }, 30);
    } else if (sec === "foda") {
      const done = state.strategies.filter((s) => s.done).length;
      const pct = Math.round((done / state.strategies.length) * 100);
      c.innerHTML = `
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:8px">
            <h4 style="color:var(--green)">Seguimiento de las 19 Estrategias Cruzadas FODA</h4>
            <span class="pill pill-green">${done} / ${state.strategies.length} completadas (${pct}%)</span>
          </div>
          <div style="height:10px;background:var(--surface-alt);border-radius:999px;overflow:hidden;margin-bottom:16px">
            <div style="height:100%;width:${pct}%;background:linear-gradient(90deg,var(--green),var(--gold));transition:width 0.3s"></div>
          </div>
          <div class="strat-grid">
            ${state.strategies.map((s, idx) => `
              <div class="strat-card ${s.group}" style="opacity:${s.done ? 0.85 : 1}">
                <div style="display:flex;justify-content:space-between;align-items:center">
                  <label style="display:flex;align-items:center;gap:7px;cursor:pointer;font-weight:800;font-size:12.5px">
                    <input type="checkbox" ${s.done ? "checked" : ""} onchange="toggleStrategy(${idx})" style="accent-color:var(--green)" />
                    ${s.code} · ${s.label}
                  </label>
                  <small style="color:var(--muted)">${esc(s.cross)}</small>
                </div>
                <h4>${esc(s.name)}</h4>
                <p>${esc(s.action)}</p>
              </div>
            `).join("")}
          </div>
        </div>
        <div class="card">
          <h4 style="color:var(--green);margin-bottom:12px">Tabla Maestra Completa: 30 Hallazgos</h4>
          <div class="table-wrap">
            <table>
              <thead><tr><th>#</th><th>Hallazgo estratégico</th><th>Análisis</th><th>Herramienta</th><th>Impacto</th><th>FODA</th></tr></thead>
              <tbody>
                ${window.CAMBA_DATA.findings.map((x) => `
                  <tr>
                    <td><strong>${x.n}</strong></td><td>${esc(x.text)}</td><td>${x.type}</td><td>${x.tool}</td>
                    <td><span class="pill ${x.impact === "Alto" ? "pill-red" : x.impact === "Medio" ? "pill-amber" : "pill-green"}">${x.impact}</span></td>
                    <td><span class="pill ${x.foda === "F" ? "pill-green" : x.foda === "O" ? "pill-blue" : x.foda === "D" ? "pill-amber" : "pill-red"}">${x.foda}</span></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else if (sec === "canvas") {
      c.innerHTML = `
        <div class="card" style="padding:14px">
          <img src="assets/bmc_canvas.jpeg" alt="Business Model Canvas" style="border-radius:10px;width:100%" />
        </div>
        <h4 style="color:var(--green)">Hoja de Ruta Interactiva (12 Meses — marca hitos completados)</h4>
        <div class="roadmap-grid">
          ${state.roadmap.map((p, pi) => `
            <div class="rm-card">
              <div class="rm-head" style="background:${p.color}"><h4>${esc(p.phase)}</h4><small>${esc(p.dates)}</small></div>
              <div class="rm-list">
                ${p.tasks.map((t, ti) => `
                  <label class="rm-item ${t.done ? "done" : ""}" style="cursor:pointer">
                    <input type="checkbox" ${t.done ? "checked" : ""} onchange="toggleRoadmap(${pi},${ti})" />
                    <span>${esc(t.text)}</span>
                  </label>
                `).join("")}
              </div>
            </div>
          `).join("")}
        </div>
      `;
    } else if (sec === "settings") {
      const s = state.settings;
      c.innerHTML = `
        <div class="card">
          <h4 style="color:var(--green);margin-bottom:14px">Configuración General del Negocio</h4>
          <div class="form-grid">
            <div class="form-group"><label>Política de anticipo de reserva (%) — FODA: 30% | Canvas: 50%</label><input id="setDep" type="number" min="10" max="100" class="form-control" value="${s.depositPercent}" /></div>
            <div class="form-group"><label>Tope eventos simultáneos por franja (DO4 / DA2)</label><input id="setMaxEv" type="number" min="1" max="10" class="form-control" value="${s.maxEventsPerSlot}" /></div>
            <div class="form-group"><label>Precio base diésel (Bs/L)</label><input id="setDiesel" type="number" step="0.01" class="form-control" value="${s.dieselPrice}" /></div>
            <div class="form-group"><label>Tolerancia máxima merma (%) (DA4)</label><input id="setWaste" type="number" min="1" max="15" class="form-control" value="${s.wasteTolerancePct}" /></div>
            <div class="form-group"><label>Banco para transferencias</label><input id="setBank" class="form-control" value="${esc(s.bankName)}" /></div>
            <div class="form-group"><label>Cuenta bancaria (Bs)</label><input id="setAcc" class="form-control" value="${esc(s.bankAccount)}" /></div>
            <div class="form-group"><label>Titular</label><input id="setHolder" class="form-control" value="${esc(s.bankHolder)}" /></div>
            <div class="form-group"><label>NIT</label><input id="setNit" class="form-control" value="${esc(s.bankNit)}" /></div>
            <div class="form-group"><label>Cupón promocional activo</label><input id="setPromo" class="form-control" value="${esc(s.promoCode)}" /></div>
            <div class="form-group"><label>Descuento cupón (%)</label><input id="setPromoPct" type="number" min="0" max="50" class="form-control" value="${s.promoDiscountPct}" /></div>
            <div class="form-group full"><label>WhatsApp comercial</label><input id="setWa" class="form-control" value="${esc(s.whatsappNumber)}" /></div>
          </div>
          <div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap">
            <button class="btn btn-primary" onclick="saveSettings()">💾 Guardar Configuración</button>
            <button class="btn btn-outline" onclick="exportBackupJSON()">⬇ Respaldo Completo JSON</button>
            <button class="btn btn-danger" onclick="resetAllData()">↺ Restablecer Datos Demo</button>
          </div>
        </div>
      `;
    }
  }

  window.adminGo = (sec) => renderAdminSection(sec);

  window.renderAdminOrdersRows = function () {
    const f = document.getElementById("admOrderFilter")?.value || "ALL";
    const q = (document.getElementById("admOrderSearch")?.value || "").toLowerCase().trim();
    const list = state.orders.filter((o) => {
      if (f !== "ALL" && o.status !== f) return false;
      if (q && !(o.id + " " + o.customer.name + " " + o.event.address + " " + o.event.type).toLowerCase().includes(q)) return false;
      return true;
    });
    const tb = document.getElementById("admOrdersTbody");
    if (!tb) return;
    tb.innerHTML = list.map((o) => `
      <tr>
        <td><strong>${esc(o.id)}</strong><br/><small style="color:var(--muted)">${o.createdAt.slice(0, 10)}</small></td>
        <td><strong>${esc(o.customer.name)}</strong><br/><small style="color:var(--muted)">${esc(o.customer.phone)}${o.customer.needsInvoice ? " · Fact." : ""}</small></td>
        <td>${esc(o.event.type)} · ${esc(o.event.date)}<br/><small style="color:var(--muted)">${esc(o.event.slot)} · ${esc(o.event.address)}</small></td>
        <td>${esc(o.paymentMethod)}<br/><small style="color:var(--muted)">${esc(o.paymentRef)}</small></td>
        <td class="num"><strong>${fmtBs(o.total)}</strong></td>
        <td class="num">${o.total - o.paidAmount > 0.01 ? `<span style="color:var(--red);font-weight:700">${fmtBs(o.total - o.paidAmount)}</span>` : `<span class="pill pill-green">Pagado</span>`}</td>
        <td>
          <select class="form-control" style="padding:5px 8px;font-size:12px" onchange="changeOrderStatus('${o.id}', this.value)">
            ${STATUS_FLOW.map((s) => `<option ${o.status === s ? "selected" : ""}>${s}</option>`).join("")}
          </select>
        </td>
        <td style="white-space:nowrap">
          <button class="btn btn-outline btn-sm" onclick="viewOrderDetail('${o.id}')">👁</button>
          <button class="btn btn-danger btn-sm" onclick="deleteOrder('${o.id}')">🗑</button>
        </td>
      </tr>
    `).join("") || `<tr><td colspan="8" style="text-align:center;color:var(--muted)">No hay pedidos que coincidan.</td></tr>`;
  };

  window.changeOrderStatus = function (id, newSt) {
    const o = state.orders.find((x) => x.id === id);
    if (!o) return;
    o.status = newSt;
    if (newSt === "Anticipo verificado" && o.paidAmount === 0) o.paidAmount = o.depositAmount;
    if (newSt === "Entregado" || newSt === "Menaje retornado") o.paidAmount = o.total;
    saveState();
    toast(`Estado de ${id} actualizado a "${newSt}"`);
    renderAdminOrdersRows();
  };
  window.deleteOrder = function (id) {
    if (!confirm(`¿Eliminar definitivamente el pedido ${id}?`)) return;
    state.orders = state.orders.filter((x) => x.id !== id);
    saveState(); renderAdminOrdersRows(); toast(`Pedido ${id} eliminado`);
  };

  window.openNewOrderModal = function () {
    const mainPkgs = state.packages.filter((p) => p.category !== "adicional");
    const body = `
      <div class="form-grid">
        <div class="form-group"><label>Cliente *</label><input id="moName" class="form-control" /></div>
        <div class="form-group"><label>Teléfono *</label><input id="moPhone" class="form-control" /></div>
        <div class="form-group"><label>Fecha *</label><input id="moDate" type="date" class="form-control" value="2027-01-16" /></div>
        <div class="form-group"><label>Franja</label><select id="moSlot" class="form-control"><option>Mañana (07:30–10:30)</option><option selected>Almuerzo (11:30–14:30)</option><option>Cena (19:00–22:30)</option></select></div>
        <div class="form-group"><label>Tipo</label><select id="moType" class="form-control"><option>Boda</option><option>Graduación</option><option>Corporativo</option><option>Familiar</option></select></div>
        <div class="form-group"><label>Lugar *</label><input id="moAddr" class="form-control" placeholder="Salón / Anillo" /></div>
        <div class="form-group"><label>Paquete</label><select id="moPkg" class="form-control">${mainPkgs.map((p) => `<option value="${p.id}">${esc(p.name)} (${fmtBs(p.unitPrice)})</option>`).join("")}</select></div>
        <div class="form-group"><label>Invitados</label><input id="moQty" type="number" class="form-control" value="70" min="10" /></div>
      </div>
    `;
    openModal("+ Nuevo Pedido Manual", body, `<button class="btn btn-outline" onclick="closeModal()">Cancelar</button><button class="btn btn-primary" onclick="saveManualOrder()">Registrar Pedido</button>`);
  };
  window.saveManualOrder = function () {
    const name = document.getElementById("moName").value.trim();
    const phone = document.getElementById("moPhone").value.trim();
    const addr = document.getElementById("moAddr").value.trim();
    if (!name || !phone || !addr) { toast("Completa nombre, teléfono y lugar", "error"); return; }
    const pkg = state.packages.find((p) => p.id === document.getElementById("moPkg").value);
    const qty = Math.max(10, parseInt(document.getElementById("moQty").value, 10) || 60);
    const total = +(pkg.unitPrice * qty).toFixed(2);
    const o = {
      id: "CC-2026-" + (1010 + state.orders.length + Math.floor(Math.random() * 80)),
      createdAt: new Date().toISOString(),
      customer: { name, phone, email: "", nit: "", needsInvoice: true, company: "Registro Manual" },
      event: { type: document.getElementById("moType").value, date: document.getElementById("moDate").value, slot: document.getElementById("moSlot").value, address: addr, notes: "" },
      items: [{ id: pkg.id, name: pkg.name, choice: pkg.choices[0], qty, unitPrice: pkg.unitPrice, unitCost: pkg.unitCost }],
      subtotal: total, discount: 0, total,
      depositPct: state.settings.depositPercent, depositAmount: +(total * state.settings.depositPercent / 100).toFixed(2),
      paidAmount: 0, paymentMethod: "Transferencia Bancaria", paymentRef: "MANUAL", status: "Pendiente"
    };
    state.orders.unshift(o); saveState(); closeModal(); renderAdminSection("orders"); toast(`Pedido ${o.id} creado`);
  };

  window.openPkgEditModal = function (id = "") {
    const p = id ? state.packages.find((x) => x.id === id) : { id: "", code: "NEW-01", name: "", category: "almuerzo", tier: "Especial", unitPrice: 70, unitCost: 28, shortDesc: "", available: true, unitLabel: "porción", minQty: 30, defaultQty: 60, choices: ["Opción estándar"], breakdown: [] };
    const body = `
      <div class="form-grid">
        <div class="form-group"><label>Código</label><input id="peCode" class="form-control" value="${esc(p.code)}" /></div>
        <div class="form-group"><label>Categoría</label><select id="peCat" class="form-control"><option value="desayuno" ${p.category==="desayuno"?"selected":""}>Desayuno</option><option value="almuerzo" ${p.category==="almuerzo"?"selected":""}>Almuerzo-Bufet</option><option value="adicional" ${p.category==="adicional"?"selected":""}>Adicional</option></select></div>
        <div class="form-group full"><label>Nombre del paquete *</label><input id="peName" class="form-control" value="${esc(p.name)}" /></div>
        <div class="form-group"><label>Precio de venta (Bs)</label><input id="pePrice" type="number" step="0.01" class="form-control" value="${p.unitPrice}" /></div>
        <div class="form-group"><label>Costo variable unitario (Bs)</label><input id="peCost" type="number" step="0.01" class="form-control" value="${p.unitCost}" /></div>
        <div class="form-group full"><label>Descripción corta</label><input id="peDesc" class="form-control" value="${esc(p.shortDesc)}" /></div>
      </div>
    `;
    openModal(id ? "Editar Paquete" : "Nuevo Paquete", body, `<button class="btn btn-outline" onclick="closeModal()">Cancelar</button><button class="btn btn-primary" onclick="savePkgEdit('${id}')">Guardar</button>`);
  };
  window.savePkgEdit = function (id) {
    const name = document.getElementById("peName").value.trim();
    if (!name) { toast("Ingresa un nombre", "error"); return; }
    const data = {
      code: document.getElementById("peCode").value.trim(),
      category: document.getElementById("peCat").value,
      name,
      unitPrice: parseFloat(document.getElementById("pePrice").value) || 0,
      unitCost: parseFloat(document.getElementById("peCost").value) || 0,
      shortDesc: document.getElementById("peDesc").value.trim()
    };
    if (id) {
      const target = state.packages.find((x) => x.id === id);
      if (target) Object.assign(target, data);
    } else {
      state.packages.push({ id: "pkg-" + Date.now(), ...data, tier: "Especial", fullDesc: data.shortDesc, annualQty: 0, unitLabel: data.category === "adicional" ? "evento" : "porción", minQty: data.category === "adicional" ? 1 : 20, defaultQty: data.category === "adicional" ? 1 : 60, choices: ["Opción estándar"], breakdown: [{ item: "Insumos estimados", cost: data.unitCost }], tags: ["Nuevo"], available: true, icon: "🍽️", accent: "#143D2B" });
    }
    saveState(); closeModal(); renderAdminSection("catalog"); toast("Catálogo actualizado");
  };
  window.togglePkgAvail = function (id) {
    const p = state.packages.find((x) => x.id === id);
    if (p) { p.available = !p.available; saveState(); renderAdminSection("catalog"); toast(`${p.name}: ${p.available ? "Activo" : "Oculto"}`); }
  };

  window.updateDieselSim = function (val) {
    const price = parseFloat(val) || 3.72;
    const lbl = document.getElementById("dieselSliderVal");
    if (lbl) lbl.textContent = fmtBs(price) + " / L";
    const fin = computeAnnualFinancials(price);
    const box = document.getElementById("dieselSimKpis");
    if (box) box.innerHTML = `
      <div class="kpi-card terra"><small>Costo Operativo / Evento</small><strong>${fmtBs(fin.opPerEvent)}</strong><span>Diésel: ${fmtBs(price * state.settings.dieselLitersPerEvent)} (25 L)</span></div>
      <div class="kpi-card"><small>Gasto Variable Anual (120 ev.)</small><strong>${fmtBs(fin.opVar)}</strong><span>Comida + Op.: ${fmtBs(fin.totalPurchases)}</span></div>
      <div class="kpi-card gold"><small>Utilidad Operativa Resultante</small><strong>${fmtBs(fin.profit)}</strong><span>Margen: ${fin.marginPct.toFixed(1).replace(".",",")}%</span></div>
      <div class="kpi-card blue"><small>Relación B/C Simulada</small><strong>${fin.bc.toFixed(2).replace(".",",")}</strong><span>${fin.bc > 1 ? "Rentable ✓" : "Riesgo ⚠"}</span></div>
    `;
  };
  window.setDieselPreset = function (v) {
    const el = document.getElementById("dieselSlider");
    if (el) { el.value = v; updateDieselSim(v); }
  };
  window.saveDieselPrice = function () {
    const v = parseFloat(document.getElementById("dieselSlider").value);
    state.settings.dieselPrice = v;
    saveState(); toast(`Tarifa de diésel guardada en ${fmtBs(v)} / L`); renderAdminSection("costs");
  };

  window.calcPayback = function () {
    const inv = parseFloat(document.getElementById("invInput")?.value) || 0;
    const el = document.getElementById("invResult");
    if (!el) return;
    const fin = computeAnnualFinancials();
    const hit = fin.months.findIndex((m) => m.cum >= inv);
    if (inv <= 0) el.textContent = "Ingresa un monto positivo.";
    else if (hit >= 0) el.innerHTML = `✅ Payback estimado: <strong>${hit + 1} meses</strong> (${fin.months[hit].month}) · ROI Año 1: <strong>${(((fin.profit - inv) / inv) * 100).toFixed(1).replace(".",",")}%</strong>`;
    else el.innerHTML = `⏳ Supera 12 meses (Año 1 recupera <strong>${((fin.profit / inv) * 100).toFixed(1).replace(".",",")}%</strong> de la inversión).`;
  };

  window.toggleStrategy = function (idx) {
    state.strategies[idx].done = !state.strategies[idx].done;
    saveState(); renderAdminSection("foda");
  };
  window.toggleRoadmap = function (pi, ti) {
    state.roadmap[pi].tasks[ti].done = !state.roadmap[pi].tasks[ti].done;
    saveState(); renderAdminSection("canvas");
  };

  window.saveSettings = function () {
    const s = state.settings;
    s.depositPercent = Math.min(100, Math.max(10, parseInt(document.getElementById("setDep").value, 10) || 30));
    s.maxEventsPerSlot = Math.max(1, parseInt(document.getElementById("setMaxEv").value, 10) || 2);
    s.dieselPrice = Math.max(1, parseFloat(document.getElementById("setDiesel").value) || 3.72);
    s.wasteTolerancePct = Math.max(1, parseInt(document.getElementById("setWaste").value, 10) || 3);
    s.bankName = document.getElementById("setBank").value.trim();
    s.bankAccount = document.getElementById("setAcc").value.trim();
    s.bankHolder = document.getElementById("setHolder").value.trim();
    s.bankNit = document.getElementById("setNit").value.trim();
    s.promoCode = document.getElementById("setPromo").value.trim().toUpperCase();
    s.promoDiscountPct = Math.max(0, parseInt(document.getElementById("setPromoPct").value, 10) || 0);
    s.whatsappNumber = document.getElementById("setWa").value.trim();
    saveState(); toast("Configuración guardada y aplicada a toda la tienda");
  };

  window.exportOrdersCSV = function () {
    const headers = ["Codigo", "FechaRegistro", "Cliente", "Telefono", "NIT", "TipoEvento", "FechaEvento", "Franja", "Direccion", "MetodoPago", "RefPago", "TotalBs", "PagadoBs", "Estado"];
    const rows = state.orders.map((o) => [o.id, o.createdAt, o.customer.name, o.customer.phone, o.customer.nit, o.event.type, o.event.date, o.event.slot, o.event.address, o.paymentMethod, o.paymentRef, o.total, o.paidAmount, o.status].map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","));
    downloadBlob([headers.join(","), ...rows].join("\n"), "pedidos_catering_camba.csv", "text/csv;charset=utf-8");
    toast("CSV de pedidos exportado");
  };
  window.exportBackupJSON = function () {
    downloadBlob(JSON.stringify(state, null, 2), "respaldo_catering_camba.json", "application/json");
    toast("Respaldo JSON descargado");
  };
  function downloadBlob(content, filename, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  window.resetAllData = function () {
    if (!confirm("¿Restablecer todos los pedidos, precios y configuraciones a los valores originales?")) return;
    localStorage.removeItem(STORAGE_KEY);
    state = loadState();
    state.adminLoggedIn = true;
    saveState();
    renderAdminSection("dashboard");
    toast("Datos restablecidos");
  };

  // ------------------------------------------------------------------------
  // BOOTSTRAP & LISTENERS
  // ------------------------------------------------------------------------
  document.addEventListener("DOMContentLoaded", () => {
    syncSettingsUI();
    renderPackages();
    initCalculator();
    updateCartBadge();
    renderDocTab("resumen");
    renderPublicFinances();
    renderTeam();

    document.querySelectorAll("#pkgFilters .chip").forEach((ch) => {
      ch.addEventListener("click", () => {
        document.querySelectorAll("#pkgFilters .chip").forEach((x) => x.classList.remove("active"));
        ch.classList.add("active");
        activePkgFilter = ch.dataset.cat;
        renderPackages();
      });
    });
    document.getElementById("pkgSearch").addEventListener("input", renderPackages);

    document.querySelectorAll("#docTabs .tab-btn").forEach((b) => {
      b.addEventListener("click", () => renderDocTab(b.dataset.tab));
    });

    document.querySelectorAll("#adminNav button").forEach((b) => {
      b.addEventListener("click", () => renderAdminSection(b.dataset.sec));
    });

    let rTimer;
    window.addEventListener("resize", () => {
      clearTimeout(rTimer);
      rTimer = setTimeout(() => {
        if (!document.getElementById("adminView").classList.contains("hidden")) {
          if (activeAdminSec === "dashboard" || activeAdminSec === "finance") renderAdminSection(activeAdminSec);
        } else {
          renderPublicFinances();
          if (activeDocTab === "hallazgos") drawSwotCharts("docSwotChart", "docImpactChart");
        }
      }, 180);
    });
  });
})();
