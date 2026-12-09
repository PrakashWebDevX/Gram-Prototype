window.Charts = {
  bar(items, { height = 240, color = '#0F2A4A', secondaryColor = '#0D9488', showLegend = false, legendLabels = ['Total', 'Resolved'] } = {}) {
    if (!items || !items.length) return '';
    const w = 620, h = height;
    const padL = 42, padR = 16, padT = 20, padB = 42;
    const cw = w - padL - padR;
    const ch = h - padT - padB;
    const maxVal = Math.max(10, ...items.map(d => Math.max(d.value || 0, d.value2 || 0))) * 1.15;
    const hasSecond = items.some(d => d.value2 !== undefined);
    const step = cw / items.length;

    let grid = '';
    for (let i = 0; i <= 4; i++) {
      const y = padT + ch - (ch * i) / 4;
      const val = Math.round((maxVal * i) / 4);
      grid += `<line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="#E2E8F0" stroke-dasharray="3 3"/>`;
      grid += `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="#64748B">${val}</text>`;
    }

    let bars = '';
    items.forEach((d, idx) => {
      const cx = padL + idx * step + step / 2;
      const bw = hasSecond ? Math.min(18, step * 0.34) : Math.min(28, step * 0.56);
      const h1 = ((d.value || 0) / maxVal) * ch;
      const y1 = padT + ch - h1;
      const x1 = hasSecond ? cx - bw - 2 : cx - bw / 2;
      bars += `<rect x="${x1}" y="${y1}" width="${bw}" height="${Math.max(2, h1)}" rx="3" fill="${d.color || color}" class="chart-hover" data-tip="${window.Helpers.esc(d.label)}: ${d.value}" />`;

      if (hasSecond) {
        const h2 = ((d.value2 || 0) / maxVal) * ch;
        const y2 = padT + ch - h2;
        const x2 = cx + 2;
        bars += `<rect x="${x2}" y="${y2}" width="${bw}" height="${Math.max(2, h2)}" rx="3" fill="${secondaryColor}" class="chart-hover" data-tip="${window.Helpers.esc(d.label)} (${window.Helpers.esc(legendLabels[1])}): ${d.value2}" />`;
      }

      const shortLbl = d.shortLabel || d.label;
      bars += `<text x="${cx}" y="${h - 16}" text-anchor="middle" font-size="11" fill="#475569">${window.Helpers.esc(shortLbl)}</text>`;
    });

    const legendHtml = showLegend ? `
      <div style="display:flex;gap:16px;justify-content:flex-end;font-size:12px;margin-bottom:6px;color:#475569;">
        <span style="display:inline-flex;align-items:center;gap:6px;"><span style="width:10px;height:10px;border-radius:2px;background:${color};display:inline-block;"></span>${window.Helpers.esc(legendLabels[0])}</span>
        <span style="display:inline-flex;align-items:center;gap:6px;"><span style="width:10px;height:10px;border-radius:2px;background:${secondaryColor};display:inline-block;"></span>${window.Helpers.esc(legendLabels[1])}</span>
      </div>` : '';

    return `${legendHtml}
      <div class="chart-container">
        <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block;">
          ${grid}
          ${bars}
        </svg>
      </div>`;
  },

  horizontalBars(items, { color = '#0D9488' } = {}) {
    const maxVal = Math.max(1, ...items.map(i => i.value));
    return `<div style="display:flex;flex-direction:column;gap:10px;">
      ${items.map(it => {
        const pct = Math.round((it.value / maxVal) * 100);
        return `<div>
          <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px;">
            <span style="font-weight:600;color:#1E293B;">${window.Helpers.esc(it.label)}</span>
            <span style="font-weight:700;color:#0F2A4A;">${it.value}${it.suffix || ''}</span>
          </div>
          <div style="background:#E2E8F0;height:9px;border-radius:999px;overflow:hidden;">
            <div style="width:${pct}%;height:100%;background:${it.color || color};border-radius:999px;transition:width 0.3s ease;"></div>
          </div>
        </div>`;
      }).join('')}
    </div>`;
  },

  donut(items) {
    const total = Math.max(1, items.reduce((s, i) => s + i.value, 0));
    const palette = ['#0F2A4A', '#0D9488', '#2563EB', '#D97706', '#7C3AED', '#16A34A'];
    const size = 180, cx = 90, cy = 90, r = 64, stroke = 24;
    const circ = 2 * Math.PI * r;
    let offset = 0;

    const slices = items.map((item, idx) => {
      const len = (item.value / total) * circ;
      const col = item.color || palette[idx % palette.length];
      const seg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="transparent" stroke="${col}" stroke-width="${stroke}" stroke-dasharray="${len} ${circ - len}" stroke-dashoffset="${-offset}" transform="rotate(-90 ${cx} ${cy})" class="chart-hover" data-tip="${window.Helpers.esc(item.label)}: ${item.value} (${Math.round((item.value / total) * 100)}%)" />`;
      offset += len;
      return seg;
    }).join('');

    const legend = items.map((item, idx) => {
      const col = item.color || palette[idx % palette.length];
      const pct = Math.round((item.value / total) * 100);
      return `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:13px;padding:3px 0;">
        <span style="display:inline-flex;align-items:center;gap:8px;color:#334155;">
          <span style="width:10px;height:10px;border-radius:3px;background:${col};flex-shrink:0;"></span>
          ${window.Helpers.esc(item.label)}
        </span>
        <span style="font-weight:700;color:#0F2A4A;">${item.value} <span style="font-weight:500;color:#64748B;">(${pct}%)</span></span>
      </div>`;
    }).join('');

    return `<div style="display:flex;align-items:center;gap:24px;flex-wrap:wrap;justify-content:center;">
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="flex-shrink:0;">
        ${slices}
        <text x="${cx}" y="${cy - 2}" text-anchor="middle" font-size="22" font-weight="800" fill="#0F2A4A">${total}</text>
        <text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="11" fill="#64748B">Total</text>
      </svg>
      <div style="flex:1;min-width:200px;">${legend}</div>
    </div>`;
  },

  lineTrend(items, { height = 220 } = {}) {
    const w = 620, h = height;
    const padL = 42, padR = 20, padT = 20, padB = 36;
    const cw = w - padL - padR, ch = h - padT - padB;
    const maxVal = Math.max(10, ...items.map(d => Math.max(d.registered, d.resolved))) * 1.15;

    let grid = '';
    for (let i = 0; i <= 4; i++) {
      const y = padT + ch - (ch * i) / 4;
      const val = Math.round((maxVal * i) / 4);
      grid += `<line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="#E2E8F0" stroke-dasharray="3 3"/>`;
      grid += `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="#64748B">${val}</text>`;
    }

    const pts1 = items.map((d, i) => {
      const x = padL + (i * cw) / Math.max(1, items.length - 1);
      const y = padT + ch - (d.registered / maxVal) * ch;
      return { x, y, val: d.registered, label: d.month };
    });
    const pts2 = items.map((d, i) => {
      const x = padL + (i * cw) / Math.max(1, items.length - 1);
      const y = padT + ch - (d.resolved / maxVal) * ch;
      return { x, y, val: d.resolved, label: d.month };
    });

    const path1 = pts1.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
    const path2 = pts2.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');

    const dots = [
      ...pts1.map(p => `<circle cx="${p.x}" cy="${p.y}" r="4.5" fill="#0F2A4A" stroke="#FFF" stroke-width="1.5" class="chart-hover" data-tip="${p.label} Registered: ${p.val}"/>`),
      ...pts2.map(p => `<circle cx="${p.x}" cy="${p.y}" r="4.5" fill="#0D9488" stroke="#FFF" stroke-width="1.5" class="chart-hover" data-tip="${p.label} Resolved: ${p.val}"/>`)
    ].join('');

    const xLabels = pts1.map(p => `<text x="${p.x}" y="${h - 12}" text-anchor="middle" font-size="11" fill="#475569">${p.label}</text>`).join('');

    return `
      <div style="display:flex;gap:16px;justify-content:flex-end;font-size:12px;margin-bottom:6px;color:#475569;">
        <span style="display:inline-flex;align-items:center;gap:6px;"><span style="width:12px;height:3px;background:#0F2A4A;display:inline-block;"></span>Registered</span>
        <span style="display:inline-flex;align-items:center;gap:6px;"><span style="width:12px;height:3px;background:#0D9488;display:inline-block;"></span>Resolved</span>
      </div>
      <div class="chart-container">
        <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block;">
          ${grid}
          <path d="${path1}" fill="none" stroke="#0F2A4A" stroke-width="2.5" stroke-linecap="round"/>
          <path d="${path2}" fill="none" stroke="#0D9488" stroke-width="2.5" stroke-linecap="round"/>
          ${dots}
          ${xLabels}
        </svg>
      </div>`;
  }
};
