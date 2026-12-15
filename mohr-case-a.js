// Three-panel case (a): Mohr circle, principal element, maximum-shear element.
// Hero: none, a 2D plane-stress schematic drawn with vector primitives.
// Stress state: sx = 80 MPa, sy = 0, txy = -30 MPa (plane stress, z out of plane).
export const figure = { width: 183, height: 78, name: 'mohr-case-a', mode: 'describe', format: 'journal' };

const D2R = Math.PI / 180;
const num = (v, d = 2) => {
  const s = v.toFixed(d).replace(/\.?0+$/, '');
  return s.replace('-', '−');
};

// Map local physical coordinates (u along `orient`, v +90° CCW) to screen points.
function P(cx, cy, orient, u, v) {
  const a = orient * D2R;
  return [cx + u * Math.cos(a) - v * Math.sin(a), cy - (u * Math.sin(a) + v * Math.cos(a))];
}

export default function draw(F, L) {
  const C = L.STYLE.color;
  const blue = C.blue, orange = C.vermillion, green = C.green;
  const ink = C.ink, mid = C.mid, light = C.light;
  const tintBlue = C.tintBlue, tintOrange = C.tintOrange;

  // --- data: compute everything from the given stress state --------------------------------
  const sx = 80, sy = 0, txy = -30;
  const avg = (sx + sy) / 2;
  const R = Math.hypot((sx - sy) / 2, txy);
  const pmax = avg + R, pmin = avg - R, out = 0;
  const vals = [pmax, pmin, out].sort((a, b) => b - a);
  const [s1, s2, s3] = vals;
  const a1 = 0.5 * Math.atan2(-2 * txy, sx - sy) / D2R; // deg, CCW from x to s1
  const a3 = a1 + 90;
  const tauMax = (s1 - s3) / 2;
  const sigmaN = (s1 + s3) / 2;
  const theta1 = a1 - 45, theta2 = theta1 + 90;
  const thetaX = Math.atan2(txy, sx - avg) / D2R; // point X on the Mohr circle
  const sweep2a = -thetaX;                        // signed 2*a1

  const W = 183, H = 78;
  const cols = [
    { x: 3, title: '莫尔圆 / MPa' },
    { x: 64, title: '主应力与主方向' },
    { x: 125, title: '最大切应力面' },
  ];
  const panelW = 55, panelH = 74;
  const panels = cols.map(({ x }, i) => F.panel('abc'[i], { x, y: 2, w: panelW, h: panelH }));

  // --- shared header ---------------------------------------------------------------
  panels.forEach((p, i) => {
    L.rect(p, 0, 11, p.w, 23, { r: 2.6, fill: tintBlue, stroke: 'none', part: 'card-head' });
    L.text(p, p.w / 2, 22.5, cols[i].title, {
      anchor: 'middle', valign: 'middle', size: 7.2, weight: 'bold', color: '#174A6E', role: 'title',
    });
  });

  // === A. Mohr circle ================================================================
  {
    const p = panels[0];
    const xmin = -20, xmax = 100, ymin = -60, ymax = 60;
    const sc = 0.9; // pt per MPa; equal in x and y
    const X0 = 22, Y0 = 44;
    const mapX = (s) => X0 + (s - xmin) * sc;
    const mapY = (t) => Y0 + (ymax - t) * sc;
    const cx = mapX(avg), cy = mapY(0), r = R * sc;

    // axes
    L.arrow(p, [mapX(xmin), cy], [mapX(xmax) + 2, cy], { stroke: mid, width: 0.5, head: 3.4, headWidth: 1.6 });
    L.arrow(p, [mapX(0), mapY(ymin)], [mapX(0), mapY(ymax) - 2], { stroke: mid, width: 0.5, head: 3.4, headWidth: 1.6 });
    L.text(p, mapX(xmax) + 4, cy, 'σ', { anchor: 'start', valign: 'middle', size: 6.5, math: true });
    L.text(p, mapX(0) - 5, mapY(ymax) - 3, 'τ', { anchor: 'end', valign: 'bottom', size: 6.5, math: true });

    // circle, diameter XY, centre
    L.line(p, [mapX(sx), mapY(txy)], [mapX(sy), mapY(-txy)], { stroke: blue, width: 0.45, opacity: 0.55, dash: '2 1.4' });
    L.circle(p, cx, cy, r, { fill: 'none', stroke: blue, width: 1.15 });
    L.circle(p, cx, cy, 1.5, { fill: ink });

    // points X and Y
    const Xp = [mapX(sx), mapY(txy)], Yp = [mapX(sy), mapY(-txy)];
    for (const q of [Xp, Yp]) L.circle(p, q[0], q[1], 1.8, { fill: blue });
    L.text(p, Xp[0] + 5, Xp[1] + 7, 'X', { size: 6 });
    L.text(p, Yp[0] - 4, Yp[1] - 4, 'Y', { anchor: 'end', size: 6 });

    // principal-stress points A, B and centre C
    const Ap = [mapX(pmax), cy], Bp = [mapX(pmin), cy];
    for (const q of [Ap, Bp]) {
      L.line(p, [q[0], q[1] - 2.2], [q[0], q[1] + 2.2], { stroke: ink, width: 0.6 });
    }
    L.text(p, Ap[0], cy - 5, 'A', { anchor: 'middle', size: 6.2, halo: true });
    L.text(p, Bp[0], cy - 5, 'B', { anchor: 'middle', size: 6.2, halo: true });
    L.text(p, cx, cy + 10, 'C', { anchor: 'middle', size: 6 });

    // maximum shear radius and label
    L.line(p, [cx, cy], [cx, mapY(R)], { stroke: orange, width: 0.8, dash: '2.2 1.6' });
    L.circle(p, cx, mapY(R), 1.4, { fill: orange });
    L.text(p, cx + 4, mapY(R) - 5, 'τ_{max} = 50 MPa', { color: orange, size: 5.8 });

    // 2 alpha_1 arc from X to A
    const ar = 0.6 * r;
    const arc = [];
    const nArc = 24;
    for (let i = 0; i <= nArc; i++) {
      const th = (thetaX + sweep2a * i / nArc) * D2R;
      arc.push([cx + ar * Math.cos(th), cy - ar * Math.sin(th)]);
    }
    L.polyline(p, arc, { stroke: green, width: 0.9, fill: 'none' });
    const e = arc[arc.length - 1], b = arc[arc.length - 2];
    L.arrow(p, b, e, { stroke: green, width: 0.9, head: 3.2, headWidth: 1.5 });
    const midTh = (thetaX + sweep2a / 2) * D2R;
    L.text(p, cx + 1.22 * ar * Math.cos(midTh), cy - 1.22 * ar * Math.sin(midTh) + 2, '2α_{1}', {
      color: green, size: 5.8, anchor: 'start',
    });

    // data lines
    L.text(p, p.w / 2, 173, `X(80, −30)\u2003Y(0, 30)`, { anchor: 'middle', size: 5.8 });
    L.text(p, p.w / 2, 184, `C(40, 0)\u2003R = 50 MPa`, { anchor: 'middle', size: 5.8 });
  }

  // === B. principal element =========================================================
  {
    const p = panels[1];
    const cx = p.w / 2, cy = 99, h = 30;
    const corners = [[h, h], [-h, h], [-h, -h], [h, -h]].map(([u, v]) => P(cx, cy, a1, u, v));
    L.polygon(p, corners, { fill: tintBlue, stroke: '#2F6CA8', width: 0.75 });

    // dashed original x axis
    L.line(p, [cx - 43, cy], [cx + 43, cy], { stroke: mid, width: 0.45, dash: '2 1.5' });
    L.text(p, cx + 45, cy - 4, 'x', { size: 5.8 });

    // tension s1, compression s3
    L.arrow(p, P(cx, cy, a1, h + 3, 0), P(cx, cy, a1, h + 20, 0), { stroke: blue, width: 0.9, head: 4.2, headWidth: 1.9 });
    L.arrow(p, P(cx, cy, a1, -h - 3, 0), P(cx, cy, a1, -h - 20, 0), { stroke: blue, width: 0.9, head: 4.2, headWidth: 1.9 });
    L.arrow(p, P(cx, cy, a1, 0, h + 20), P(cx, cy, a1, 0, h + 3), { stroke: blue, width: 0.9, head: 4.2, headWidth: 1.9 });
    L.arrow(p, P(cx, cy, a1, 0, -h - 20), P(cx, cy, a1, 0, -h - 3), { stroke: blue, width: 0.9, head: 4.2, headWidth: 1.9 });

    const lp1 = P(cx, cy, a1, h + 24, 0), lp3 = P(cx, cy, a1, 0, h + 24);
    L.text(p, lp1[0] + 1, lp1[1], 'σ_{1}', { size: 6.2, valign: 'middle', anchor: 'start', color: blue });
    L.text(p, lp3[0], lp3[1] - 1, 'σ_{3}', { size: 6.2, valign: 'bottom', anchor: 'middle', color: blue });

    // angle alpha1 from x to sigma1
    const ra = 17, arc2 = [];
    for (let i = 0; i <= 18; i++) {
      const th = a1 * i / 18;
      arc2.push([cx + ra * Math.cos(th * D2R), cy - ra * Math.sin(th * D2R)]);
    }
    L.polyline(p, arc2, { stroke: green, width: 0.8, fill: 'none' });
    L.text(p, cx + 24 * Math.cos(a1 / 2 * D2R), cy - 24 * Math.sin(a1 / 2 * D2R) - 1, 'α_{1}', {
      color: green, size: 6.0, anchor: 'start', valign: 'bottom', halo: true,
    });

    // computed values
    L.text(p, p.w / 2, 165, `σ_{1} = 90 MPa\u2003σ_{3} = −10 MPa`, { anchor: 'middle', size: 5.8 });
    L.text(p, p.w / 2, 177, `σ_{2} = 0（沿 z 方向）`, { anchor: 'middle', size: 5.8 });
    L.text(p, p.w / 2, 189, `α_{1} = 18.43°\u2003α_{3} = 108.43°`, { anchor: 'middle', size: 5.8 });
  }

  // === C. maximum-shear element ====================================================
  {
    const p = panels[2];
    const cx = p.w / 2, cy = 99, h = 27, th = theta1;
    const corners = [[h, h], [-h, h], [-h, -h], [h, -h]].map(([u, v]) => P(cx, cy, th, u, v));
    L.polygon(p, corners, { fill: tintOrange, stroke: '#B76A22', width: 0.75 });

    // sigma_n tension arrows on the n faces
    L.arrow(p, P(cx, cy, th, h + 3, 0), P(cx, cy, th, h + 18, 0), { stroke: blue, width: 0.9, head: 4.2, headWidth: 1.9 });
    L.arrow(p, P(cx, cy, th, -h - 3, 0), P(cx, cy, th, -h - 18, 0), { stroke: blue, width: 0.9, head: 4.2, headWidth: 1.9 });

    // shear arrows around the faces (consistent couple)
    const shear = [
      [[h + 4, -0.35 * h], [h + 4, -h - 6]],
      [[-h - 4, 0.35 * h], [-h - 4, h + 6]],
      [[0.35 * h, h + 4], [-h - 6, h + 4]],
      [[-0.35 * h, -h - 4], [h + 6, -h - 4]],
    ];
    for (const [a, b] of shear) {
      L.arrow(p, P(cx, cy, th, a[0], a[1]), P(cx, cy, th, b[0], b[1]), {
        stroke: orange, width: 0.9, head: 3.8, headWidth: 1.8,
      });
    }
    const ln = P(cx, cy, th, h + 22, 0), lt = P(cx, cy, th, h + 7, -0.72 * h);
    L.text(p, ln[0] + 1, ln[1], 'σ_{n}', { size: 6, valign: 'middle', anchor: 'start', color: blue });
    L.text(p, lt[0] + 2, lt[1] + 5, 'τ_{max}', { size: 5.8, valign: 'top', anchor: 'start', color: orange });

    // n1 direction (sigma1) as a dashed reference line, and its 45 degree angle to n
    const n1tip = P(cx, cy, th, 34 * Math.cos(45 * D2R), 34 * Math.sin(45 * D2R));
    L.arrow(p, [cx, cy], n1tip, { stroke: mid, width: 0.45, head: 3.1, headWidth: 1.5, dash: '2 1.5' });
    L.text(p, n1tip[0] + 2, n1tip[1] - 2, 'n_{1}', { size: 5.8, color: mid, anchor: 'start', valign: 'bottom' });

    const ra = 17, angArc = [];
    for (let i = 0; i <= 12; i++) {
      const ph = 45 * i / 12;
      angArc.push(P(cx, cy, th, ra * Math.cos(ph * D2R), ra * Math.sin(ph * D2R)));
    }
    L.polyline(p, angArc, { stroke: green, width: 0.8, fill: 'none' });
    const mp = P(cx, cy, th, 22 * Math.cos(22.5 * D2R), 22 * Math.sin(22.5 * D2R));
    L.text(p, mp[0] + 1, mp[1], '45°', { color: green, size: 6.0, anchor: 'start', valign: 'middle', halo: true });

    // computed values
    L.text(p, p.w / 2, 165, `{#0072B2|σ_{n} = 40 MPa}\u2003{#D55E00|τ_{max} = 50 MPa}`, { anchor: 'middle', size: 5.8 });
    L.text(p, p.w / 2, 177, `法向与 σ_{1} 方向成 45°`, { anchor: 'middle', size: 5.8 });
    L.text(p, p.w / 2, 189, `θ = −26.57°、63.43°（xy 平面内）`, { anchor: 'middle', size: 5.8 });
  }
}
