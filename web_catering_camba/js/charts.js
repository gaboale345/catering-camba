/* ==========================================================================
   CHARTS.JS — Gráficos HTML5 Canvas HiDPI sin dependencias externas (100% offline)
   ========================================================================== */

window.CambaCharts = (function () {
  const C = {
    green: "#143D2B",
    greenMid: "#1E6B4B",
    terra: "#C45A28",
    terraSoft: "#E07A47",
    gold: "#D99B26",
    blue: "#20638E",
    amber: "#C47A19",
    red: "#B33A2B",
    text: "#1E2421",
    muted: "#5A6560",
    grid: "#EAE3D7"
  };

  function setupCanvas(canvas) {
    if (!canvas) return null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(rect.width || canvas.width || 480, 260);
    const h = Math.max(rect.height || canvas.height || 260, 180);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.font = "12px 'Segoe UI', system-ui, sans-serif";
    return { ctx, w, h };
  }

  function drawCashflow(canvas, months) {
    const s = setupCanvas(canvas);
    if (!s) return;
    const { ctx, w, h } = s;
    const pad = { l: 50, r: 52, t: 28, b: 36 };
    const pw = w - pad.l - pad.r;
    const ph = h - pad.t - pad.b;

    const maxBar = Math.max(...months.map((m) => m.net)) * 1.25 || 55000;
    const maxLine = Math.max(...months.map((m) => m.cum)) * 1.12 || 400000;

    // Grid
    ctx.strokeStyle = C.grid;
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = pad.t + ph - (ph * i) / 4;
      ctx.beginPath();
      ctx.moveTo(pad.l, y);
      ctx.lineTo(w - pad.r, y);
      ctx.stroke();

      ctx.fillStyle = C.muted;
      ctx.font = "10px 'Segoe UI', sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(Math.round((maxBar * i) / 4 / 1000) + "k", pad.l - 6, y + 3);
      ctx.textAlign = "left";
      ctx.fillText(Math.round((maxLine * i) / 4 / 1000) + "k", w - pad.r + 6, y + 3);
    }

    const step = pw / months.length;
    const bw = Math.min(26, step * 0.56);

    // Bars (Net monthly)
    months.forEach((m, i) => {
      const x = pad.l + step * i + (step - bw) / 2;
      const bh = Math.max(0, (m.net / maxBar) * ph);
      const y = pad.t + ph - bh;
      ctx.fillStyle = m.w >= 0.1 ? C.green : C.greenMid;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(x, y, bw, bh, [4, 4, 0, 0]) : ctx.rect(x, y, bw, bh);
      ctx.fill();

      ctx.fillStyle = C.muted;
      ctx.font = "10px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(m.short, pad.l + step * i + step / 2, h - 14);
    });

    // Cumulative line
    ctx.strokeStyle = C.terra;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    months.forEach((m, i) => {
      const cx = pad.l + step * i + step / 2;
      const cy = pad.t + ph - (m.cum / maxLine) * ph;
      if (i === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    });
    ctx.stroke();

    months.forEach((m, i) => {
      const cx = pad.l + step * i + step / 2;
      const cy = pad.t + ph - (m.cum / maxLine) * ph;
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = C.terra;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Legend
    ctx.font = "10.5px 'Segoe UI', sans-serif";
    ctx.textAlign = "left";
    ctx.fillStyle = C.green;
    ctx.fillRect(pad.l, 8, 12, 9);
    ctx.fillStyle = C.text;
    ctx.fillText("Flujo neto mensual (Bs)", pad.l + 17, 16);

    ctx.strokeStyle = C.terra;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(pad.l + 165, 12.5);
    ctx.lineTo(pad.l + 183, 12.5);
    ctx.stroke();
    ctx.fillStyle = C.text;
    ctx.fillText("Acumulado (Bs)", pad.l + 188, 16);
  }

  function drawDonut(canvas, slices, centerTop, centerSub) {
    const s = setupCanvas(canvas);
    if (!s) return;
    const { ctx, w, h } = s;
    const total = slices.reduce((a, b) => a + b.value, 0) || 1;
    const radius = Math.min(w * 0.28, h * 0.40);
    const cx = Math.min(w * 0.30, radius + 28);
    const cy = h / 2;
    let angle = -Math.PI / 2;

    slices.forEach((sl) => {
      const span = (sl.value / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, angle, angle + span);
      ctx.arc(cx, cy, radius * 0.58, angle + span, angle, true);
      ctx.closePath();
      ctx.fillStyle = sl.color;
      ctx.fill();
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 2;
      ctx.stroke();
      angle += span;
    });

    ctx.fillStyle = C.green;
    ctx.font = "bold 17px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(centerTop, cx, cy + 3);
    ctx.fillStyle = C.muted;
    ctx.font = "10.5px 'Segoe UI', sans-serif";
    ctx.fillText(centerSub, cx, cy + 19);

    // Legend on right
    const lx = cx + radius + 26;
    let ly = cy - (slices.length * 24) / 2 + 12;
    ctx.textAlign = "left";
    slices.forEach((sl) => {
      const pct = ((sl.value / total) * 100).toFixed(1).replace(".", ",");
      ctx.fillStyle = sl.color;
      ctx.fillRect(lx, ly - 9, 11, 11);
      ctx.fillStyle = C.text;
      ctx.font = "bold 11.5px 'Segoe UI', sans-serif";
      ctx.fillText(sl.label, lx + 17, ly);
      ctx.fillStyle = C.muted;
      ctx.font = "10.5px 'Segoe UI', sans-serif";
      ctx.fillText(`${sl.display || sl.value} (${pct}%)`, lx + 17, ly + 13);
      ly += 30;
    });
  }

  function drawSwotBars(canvas, counts) {
    const s = setupCanvas(canvas);
    if (!s) return;
    const { ctx, w, h } = s;
    const pad = { l: 38, r: 18, t: 30, b: 40 };
    const pw = w - pad.l - pad.r;
    const ph = h - pad.t - pad.b;
    const maxV = Math.max(...counts.map((c) => c.total), 12) + 1;

    ctx.strokeStyle = C.grid;
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = pad.t + ph - (ph * i) / 4;
      ctx.beginPath();
      ctx.moveTo(pad.l, y);
      ctx.lineTo(w - pad.r, y);
      ctx.stroke();
      ctx.fillStyle = C.muted;
      ctx.font = "10px 'Segoe UI', sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(Math.round((maxV * i) / 4), pad.l - 6, y + 3);
    }

    const step = pw / counts.length;
    const bw = Math.min(26, step * 0.28);
    counts.forEach((c, i) => {
      const cx = pad.l + step * i + step / 2;
      const th = (c.total / maxV) * ph;
      const ah = (c.high / maxV) * ph;

      ctx.fillStyle = c.color;
      ctx.fillRect(cx - bw - 2, pad.t + ph - th, bw, th);
      ctx.fillStyle = C.green;
      ctx.globalAlpha = 0.72;
      ctx.fillRect(cx + 2, pad.t + ph - ah, bw, ah);
      ctx.globalAlpha = 1;

      ctx.fillStyle = C.text;
      ctx.font = "bold 11px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(c.total, cx - bw / 2 - 2, pad.t + ph - th - 5);
      ctx.fillText(c.high, cx + bw / 2 + 2, pad.t + ph - ah - 5);

      ctx.fillStyle = C.text;
      ctx.font = "bold 10.5px 'Segoe UI', sans-serif";
      ctx.fillText(c.label, cx, h - 18);
    });

    // Legend
    ctx.textAlign = "left";
    ctx.font = "10.5px 'Segoe UI', sans-serif";
    ctx.fillStyle = C.terra;
    ctx.fillRect(pad.l, 8, 11, 9);
    ctx.fillStyle = C.text;
    ctx.fillText("Total hallazgos", pad.l + 16, 16);
    ctx.fillStyle = C.green;
    ctx.fillRect(pad.l + 115, 8, 11, 9);
    ctx.fillStyle = C.text;
    ctx.fillText("Impacto Alto", pad.l + 131, 16);
  }

  function drawWaterfall(canvas, fin) {
    const s = setupCanvas(canvas);
    if (!s) return;
    const { ctx, w, h } = s;
    const pad = { l: 48, r: 16, t: 28, b: 42 };
    const pw = w - pad.l - pad.r;
    const ph = h - pad.t - pad.b;

    const rev = fin.revenue;
    const food = fin.food;
    const op = fin.opVar;
    const fix = fin.fixed;
    const net = rev - food - op - fix;
    const maxV = rev * 1.15;

    const bars = [
      { label: "Ventas", base: 0, val: rev, color: C.green, txt: formatK(rev) },
      { label: "Comida", base: rev - food, val: food, color: C.terra, txt: "-" + formatK(food) },
      { label: "Operat.", base: rev - food - op, val: op, color: C.terraSoft, txt: "-" + formatK(op) },
      { label: "Fijos", base: net, val: fix, color: C.amber, txt: "-" + formatK(fix) },
      { label: "Utilidad", base: 0, val: Math.max(0, net), color: C.greenMid, txt: formatK(net) }
    ];

    ctx.strokeStyle = C.grid;
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = pad.t + ph - (ph * i) / 4;
      ctx.beginPath();
      ctx.moveTo(pad.l, y);
      ctx.lineTo(w - pad.r, y);
      ctx.stroke();
      ctx.fillStyle = C.muted;
      ctx.font = "10px 'Segoe UI', sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(Math.round((maxV * i) / 4 / 1000) + "k", pad.l - 6, y + 3);
    }

    const step = pw / bars.length;
    const bw = Math.min(48, step * 0.62);

    bars.forEach((b, i) => {
      const x = pad.l + step * i + (step - bw) / 2;
      const topY = pad.t + ph - ((b.base + b.val) / maxV) * ph;
      const bh = Math.max(2, (b.val / maxV) * ph);
      ctx.fillStyle = b.color;
      ctx.fillRect(x, topY, bw, bh);

      ctx.fillStyle = C.text;
      ctx.font = "bold 10.5px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(b.txt, x + bw / 2, topY - 6);

      ctx.fillStyle = C.muted;
      ctx.font = "bold 10.5px 'Segoe UI', sans-serif";
      ctx.fillText(b.label, x + bw / 2, h - 18);

      if (i < bars.length - 1) {
        const lineVal = i === 0 ? rev : b.base;
        const ly = pad.t + ph - (lineVal / maxV) * ph;
        ctx.save();
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = "#A0ABA5";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x + bw, ly);
        ctx.lineTo(x + step, ly);
        ctx.stroke();
        ctx.restore();
      }
    });
  }

  function formatK(v) {
    return "Bs " + (v / 1000).toFixed(0) + "k";
  }

  return { drawCashflow, drawDonut, drawSwotBars, drawWaterfall };
})();
