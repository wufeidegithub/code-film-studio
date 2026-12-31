// props_etch.js —— 2026-12-31 刻蚀专场道具：刻蚀图形晶圆贴图 / 6 腔 ICP 集群刻蚀机台 / 刻蚀腔体剖面
// 说明：为保持 props.js（12-30 版）与上游一致，12-31 新增道具单独成模块；更新可叠加的道具（如 waferTexture('etch')）
// 在本地以独立函数 etchWaferTexture / makeEtchWafer 提供。
import { THREE, mulberry32, makeCanvas, canvasTex, mesh, box, cyl, tubeBetween, std, phys, emissive } from './kit.js';
import { makeWafer } from './props.js';

/* ============================================================
 *  12 英寸刻蚀图形晶圆贴图（6×6 die：fin 光栅线束 / 接触孔阵列 / 长沟槽列）
 * ============================================================ */
export function etchWaferTexture(size = 2048) {
  const c = makeCanvas(size, size, (g) => {
    const C = size / 2, R = size / 2;
    const rnd = mulberry32(2026);
    // 12 英寸刻蚀图形晶圆：冷银底 + 6×6 die，每个 die 有 fin 光栅线束 / 接触孔阵列 / 深沟槽列
    const bg = g.createRadialGradient(C * 0.9, C * 0.82, 10, C, C, R);
    bg.addColorStop(0, '#d3dde7'); bg.addColorStop(0.5, '#b8c6d5'); bg.addColorStop(1, '#95a4b6');
    g.fillStyle = bg; g.fillRect(0, 0, size, size);
    const hues = ['rgba(120,170,225,0.14)', 'rgba(150,140,215,0.10)', 'rgba(110,200,220,0.10)'];
    for (let i = 0; i < 10; i++) {
      const x = rnd() * size, y = rnd() * size, r = 260 + rnd() * 420;
      const rg = g.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, hues[i % 3]); rg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = rg; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    g.save(); g.beginPath(); g.arc(C, C, R - 3, 0, Math.PI * 2); g.clip();
    const ND = 6, pitch = size / ND, street = 14;
    const tints = ['#c4d2e0', '#bccbd9', '#c9d3e2', '#b9cfdc', '#c7d2de', '#bcc7d8'];
    for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) {
      const cx = C + i * pitch, cy = C + j * pitch;
      if (Math.hypot(cx - C, cy - C) > R + pitch * 0.45) continue;
      const x0 = cx - pitch / 2 + street, y0 = cy - pitch / 2 + street, w = pitch - street * 2, h = w;
      g.globalAlpha = 0.6; g.fillStyle = tints[Math.floor(rnd() * tints.length)]; g.fillRect(x0, y0, w, h); g.globalAlpha = 1;
      g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip();
      // 左上：fin 光栅线束（密排竖线 ×3 组）
      g.strokeStyle = 'rgba(240,248,255,0.62)'; g.lineWidth = 1.8;
      for (let b = 0; b < 3; b++) {
        const gy = y0 + h * (0.08 + b * 0.12);
        for (let k = 0; k < 16; k++) { const gx = x0 + w * 0.06 + k * 9; g.beginPath(); g.moveTo(gx, gy); g.lineTo(gx, gy + h * 0.085); g.stroke(); }
      }
      // 右上：接触孔阵列（深色小孔）
      g.fillStyle = 'rgba(24,32,42,0.72)';
      for (let a = 0; a < 12; a++) for (let b2 = 0; b2 < 8; b2++) { g.beginPath(); g.arc(x0 + w * 0.60 + a * 12, y0 + h * 0.10 + b2 * 12, 3.0, 0, Math.PI * 2); g.fill(); }
      // 下半：长沟槽列（深色竖条）
      g.fillStyle = 'rgba(26,36,48,0.66)';
      for (let a = 0; a < 18; a++) g.fillRect(x0 + w * 0.05 + a * 17, y0 + h * 0.60, 6, h * 0.30);
      g.strokeStyle = 'rgba(244,250,255,0.45)'; g.lineWidth = 1.4;
      for (let a = 0; a < 18; a++) g.strokeRect(x0 + w * 0.05 + a * 17, y0 + h * 0.60, 6, h * 0.30);
      g.restore();
      g.strokeStyle = 'rgba(250,252,255,0.40)'; g.lineWidth = 2; g.strokeRect(x0, y0, w, h);
      g.strokeStyle = 'rgba(28,34,42,0.85)'; g.lineWidth = 7;
      g.strokeRect(cx - pitch / 2 + street / 2, cy - pitch / 2 + street / 2, pitch - street, pitch - street);
    }
    const edge2 = g.createRadialGradient(C, C, R * 0.9, C, C, R);
    edge2.addColorStop(0, 'rgba(120,130,142,0)'); edge2.addColorStop(0.86, 'rgba(96,106,120,0.30)'); edge2.addColorStop(1, 'rgba(70,78,90,0.85)');
    g.fillStyle = edge2; g.beginPath(); g.arc(C, C, R, 0, Math.PI * 2); g.fill();
    g.restore();
  });
  return canvasTex(c, { aniso: 8 });
}

/** 用标准晶圆几何 + 刻蚀图形贴图替换顶面材质贴图 */
export function makeEtchWafer(radius = 0.295, thickness = 0.016) {
  const wafer = makeWafer('silicon', radius, thickness);
  const topMat = wafer.children[0].material[1];
  topMat.map = etchWaferTexture();
  topMat.needsUpdate = true;
  return wafer;
}

/* ============================================================
 *  ICP 刻蚀专场（2026-12-31）：6 腔集群刻蚀机台 / ICP 腔体剖面 / 高深宽比刻蚀结构
 * ============================================================ */
export function makeEtchTool() {
  // 12 英寸 6 腔 ICP 刻蚀集群机台：前端双 FOUP 装载柜 + 双 load lock + 六边形真空传输腔 + 6 个工艺腔（陶瓷穹顶 + 3D 铜线圈 + 观察窗）
  const g = new THREE.Group();
  const paint = std(0xb6bfc8, 0.42, 0.55, { envMapIntensity: 1.05 });
  const paintDark = std(0x7e8893, 0.46, 0.6);
  const dark = std(0x262c33, 0.5, 0.45);
  const steel = std(0xcfd8e1, 0.24, 1.0, { envMapIntensity: 1.25 });
  const copper = std(0xc07c4e, 0.3, 1.0, { envMapIntensity: 1.3 });
  const ceramic = std(0xe7e1d1, 0.34, 0.06, { envMapIntensity: 1.05 });
  const shell = phys(0xa9c0d0, { roughness: 0.12, metalness: 0.05, transparent: true, opacity: 0.30, clearcoat: 1.0, envMapIntensity: 1.1 });
  const waferM = std(0xd4dde7, 0.22, 0.95, { envMapIntensity: 1.3 });
  // 观察窗内等离子体：径向渐变贴图（中心淡紫白 → 边缘深紫），做 emissiveMap
  const vpTex = canvasTex(makeCanvas(128, 128, (c) => {
    const rg = c.createRadialGradient(64, 64, 2, 64, 64, 64);
    rg.addColorStop(0, '#f0eaff'); rg.addColorStop(0.32, '#c6b6ff'); rg.addColorStop(0.68, '#8169d8'); rg.addColorStop(1, '#231c3f');
    c.fillStyle = rg; c.fillRect(0, 0, 128, 128);
  }));
  const glow = new THREE.MeshStandardMaterial({ color: 0x14121f, emissive: 0xffffff, emissiveMap: vpTex, emissiveIntensity: 0.95, roughness: 0.5, metalness: 0.2 });

  // 底座
  g.add(box(2.52, 0.12, 2.62, std(0x2c333b, 0.5, 0.5), 0, 0.06, 0.22));
  // 前端装载柜（y 0.12..0.74，z 1.05..1.55）
  g.add(box(2.44, 0.62, 0.50, paint, 0, 0.43, 1.30));
  for (const sx of [-1, 1]) {
    g.add(box(0.52, 0.30, 0.012, phys(0x1a2733, { roughness: 0.08, metalness: 0.3, clearcoat: 1.0 }), sx * 0.62, 0.42, 1.555));
    g.add(box(0.44, 0.02, 0.02, dark, sx * 0.62, 0.615, 1.558));
    g.add(mesh(new THREE.SphereGeometry(0.018, 10, 8), std(0xd8a04a, 0.4, 0.4), sx * 0.95, 0.60, 1.558));
  }
  g.add(box(0.72, 0.028, 0.015, emissive(0xcfe2ff, 1.5), 0, 0.685, 1.556));
  // 双 FOUP 装载口（FOUP 内 11 片 12 英寸晶圆）
  for (const sx of [-1, 1]) {
    g.add(box(0.50, 0.03, 0.50, steel, sx * 0.62, 0.755, 1.30));
    const foup = new THREE.Group();
    foup.add(box(0.42, 0.46, 0.44, shell, 0, 0.25, 0));
    foup.add(box(0.36, 0.36, 0.02, dark, 0, 0.24, 0.222));
    for (let k = 0; k < 11; k++) foup.add(cyl(0.155, 0.155, 0.006, 36, waferM, 0, 0.075 + k * 0.036, 0));
    foup.add(box(0.42, 0.025, 0.44, paint, 0, 0.482, 0));
    foup.add(box(0.22, 0.03, 0.12, dark, 0, 0.505, 0));
    foup.position.set(sx * 0.62, 0.77, 1.30);
    g.add(foup);
  }
  // 中央下部柜体 + 双 load lock（装载互锁腔）
  g.add(box(1.28, 0.62, 1.30, paintDark, 0, 0.43, 0.05));
  for (const sx of [-1, 1]) {
    g.add(box(0.42, 0.42, 0.36, paint, sx * 0.42, 0.97, 0.80));
    g.add(box(0.26, 0.028, 0.012, dark, sx * 0.42, 0.97, 0.985));
    g.add(box(0.46, 0.03, 0.40, paintDark, sx * 0.42, 1.195, 0.80));
  }
  // 六边形真空传输腔（VTM）+ 顶盖
  const vtm = cyl(0.52, 0.52, 0.50, 6, paint, 0, 0.98, 0); vtm.rotation.y = Math.PI / 6; g.add(vtm);
  const lid = cyl(0.40, 0.40, 0.05, 6, paintDark, 0, 1.25, 0); lid.rotation.y = Math.PI / 6; g.add(lid);
  g.add(cyl(0.15, 0.15, 0.06, 24, steel, 0, 1.30, 0));
  // 6 个工艺腔：左右各 3 个（z -0.72 / 0 / 0.72）
  for (const sx of [-1, 1]) for (const zc of [-0.72, 0.0, 0.72]) {
    const cx = sx * 0.92;
    g.add(box(0.56, 0.60, 0.58, paintDark, cx, 0.42, zc));
    g.add(box(0.56, 0.56, 0.58, paint, cx, 1.00, zc));
    g.add(box(0.40, 0.03, 0.42, steel, cx, 1.295, zc));
    // 陶瓷穹顶 + 半球顶
    g.add(cyl(0.185, 0.185, 0.22, 28, ceramic, cx, 1.39, zc));
    g.add(mesh(new THREE.SphereGeometry(0.185, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), ceramic, cx, 1.50, zc));
    // 3D 铜线圈（4 圈由大到小盘绕穹顶）+ 铜引线
    for (const [r, y] of [[0.225, 1.34], [0.205, 1.45], [0.160, 1.56], [0.095, 1.645]]) {
      const t = mesh(new THREE.TorusGeometry(r, 0.016, 8, 28), copper, cx, y, zc);
      t.rotation.x = Math.PI / 2; g.add(t);
    }
    g.add(cyl(0.016, 0.016, 0.10, 8, copper, cx + sx * 0.205, 1.30, zc));
    // 观察窗（+z 面：深色法兰环 + 淡紫白等离子体微光）
    const bez = cyl(0.10, 0.10, 0.03, 24, dark, cx, 0.98, zc + 0.295); bez.rotation.x = Math.PI / 2; g.add(bez);
    const gl = cyl(0.076, 0.076, 0.012, 20, glow, cx, 0.98, zc + 0.307); gl.rotation.x = Math.PI / 2; g.add(gl);
  }
  g.userData.glow = glow;
  return g;
}

export function makeEtchProfile() {
  // 高深宽比刻蚀结构：Si 衬底 + 4 对氧化硅/氮化硅交替叠层 + 硬掩模；12 个圆孔 + 2 条长沟槽用带孔挤出几何真实开孔
  const g = new THREE.Group();
  const W = 0.56, D = 0.34;
  const cHoles = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) cHoles.push([-0.215 + i * 0.060, -0.105 + j * 0.105, 0.023]);
  const slots = [[0.085, -0.105, 0.19, 0.030], [0.085, 0.0, 0.19, 0.030]];
  // 底部 Si 衬底 + 孔底暗面
  g.add(box(W, 0.03, D, std(0x8e9aa7, 0.34, 0.88, { envMapIntensity: 1.15 }), 0, 0.015, 0));
  g.add(box(W - 0.02, 0.002, D - 0.02, std(0x0b0f14, 0.85, 0.1), 0, 0.0305, 0));
  const makePlate = (thick, mat, y0) => {
    const s = new THREE.Shape();
    s.moveTo(-W / 2, -D / 2); s.lineTo(W / 2, -D / 2); s.lineTo(W / 2, D / 2); s.lineTo(-W / 2, D / 2); s.closePath();
    for (const [hx, hz, hr] of cHoles) { const p = new THREE.Path(); p.absarc(hx, -hz, hr, 0, Math.PI * 2, true); s.holes.push(p); }
    for (const [sx, sz, len, wid] of slots) {
      const p = new THREE.Path(); const hx = len / 2 - wid / 2, hh = wid / 2, cy = -sz;
      p.moveTo(sx - hx, cy + hh); p.lineTo(sx + hx, cy + hh);
      p.absarc(sx + hx, cy, hh, Math.PI / 2, -Math.PI / 2, true);
      p.lineTo(sx - hx, cy - hh);
      p.absarc(sx - hx, cy, hh, -Math.PI / 2, -Math.PI * 1.5, true);
      p.closePath(); s.holes.push(p);
    }
    const geo = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false, curveSegments: 10 });
    geo.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(geo, mat); m.position.y = y0; return m;
  };
  const ox = std(0xc4d0db, 0.30, 0.55, { envMapIntensity: 1.2 });   // 氧化硅
  const ni = std(0x93a4b5, 0.32, 0.60, { envMapIntensity: 1.15 }); // 氮化硅
  const mask = std(0x2f353d, 0.42, 0.45);
  let y = 0.032;
  for (let p = 0; p < 4; p++) { g.add(makePlate(0.034, ox, y)); y += 0.034; g.add(makePlate(0.024, ni, y)); y += 0.024; }
  g.add(makePlate(0.022, mask, y));
  return g;
}

export function makeEtchChamber() {
  // 12 英寸 ICP 刻蚀腔剖面：铝合金腔壁 + 透明釉面陶瓷穹顶 + 6 圈 3D 铜线圈 + RF 匹配盒 + 匀气喷淋盘 +
  // 穹顶内淡紫白等离子体 + 多区细分温控静电吸盘（3 区环带 + 温控铜点）+ 12 英寸刻蚀晶圆 + 晶圆上的高深宽比刻蚀结构
  const g = new THREE.Group();
  const alu = std(0x9aa5b0, 0.40, 0.82, { envMapIntensity: 1.1 });
  const aluDark = std(0x565f69, 0.46, 0.82);
  const steel = std(0xcbd4dd, 0.25, 1.0, { envMapIntensity: 1.2 });
  const copper = std(0xc07c4e, 0.3, 1.0, { envMapIntensity: 1.3 });
  const ceramic = phys(0xece6d6, { roughness: 0.26, metalness: 0.04, transparent: true, opacity: 0.44, clearcoat: 0.6, clearcoatRoughness: 0.25, envMapIntensity: 1.15 });
  const holeM = std(0x1b2026, 0.7, 0.2);

  // 腔壁：底板 / 左右壁（含外法兰）/ 顶板（+ 两侧法兰，中间给穹顶留空）
  g.add(box(1.96, 0.07, 0.60, aluDark, 0, -0.375, 0));
  for (const sx of [-1, 1]) {
    g.add(box(0.09, 1.28, 0.60, alu, sx * 0.935, 0.30, 0));
    g.add(box(0.035, 1.34, 0.64, aluDark, sx * 0.995, 0.30, 0));
  }
  g.add(box(1.96, 0.06, 0.60, alu, 0, 0.97, 0));
  for (const sx of [-1, 1]) g.add(box(0.55, 0.03, 0.64, aluDark, sx * 0.70, 1.015, 0));
  // 后壁（腔体背板：深灰铝板，给剖面内部一个受光的金属背景，避免黑底空洞）
  g.add(box(1.96, 1.28, 0.035, std(0x3a424c, 0.5, 0.7), 0, 0.30, -0.315));
  g.add(box(1.90, 0.016, 0.012, std(0x2c333c, 0.55, 0.6), 0, 0.74, -0.294));
  const exPort = cyl(0.10, 0.10, 0.02, 20, std(0x232930, 0.55, 0.6), 0.72, 0.42, -0.290); exPort.rotation.x = Math.PI / 2; g.add(exPort);
  g.add(mesh(new THREE.TorusGeometry(0.105, 0.016, 8, 24), alu, 0.72, 0.42, -0.292));
  // 陶瓷穹顶（透明釉面，可透出内部等离子体微光）+ 钢颈环
  g.add(cyl(0.34, 0.34, 0.24, 40, ceramic, 0, 1.12, 0));
  g.add(mesh(new THREE.SphereGeometry(0.34, 40, 18, 0, Math.PI * 2, 0, Math.PI / 2), ceramic, 0, 1.24, 0));
  const collar = mesh(new THREE.TorusGeometry(0.355, 0.028, 8, 40), steel, 0, 1.005, 0); collar.rotation.x = Math.PI / 2; g.add(collar);
  // 等离子体（穹顶内淡紫白微光 + 底部亮环）
  const plasmaMat = new THREE.MeshBasicMaterial({ color: 0xc9bcff, transparent: true, opacity: 0.32, depthWrite: false });
  g.add(mesh(new THREE.CylinderGeometry(0.295, 0.295, 0.26, 32, 1, true), plasmaMat, 0, 1.13, 0));
  g.add(mesh(new THREE.SphereGeometry(0.295, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2), plasmaMat, 0, 1.26, 0));
  const glow = emissive(0xcfc2ff, 1.1);
  const pRing = mesh(new THREE.TorusGeometry(0.285, 0.011, 8, 40), glow, 0, 1.008, 0); pRing.rotation.x = Math.PI / 2; g.add(pRing);
  // 3D 铜线圈（6 圈由大到小盘绕穹顶）
  for (const [r, y] of [[0.405, 1.045], [0.385, 1.16], [0.345, 1.28], [0.285, 1.39], [0.205, 1.48], [0.115, 1.545]]) {
    const t = mesh(new THREE.TorusGeometry(r, 0.021, 8, 40), copper, 0, y, 0); t.rotation.x = Math.PI / 2; g.add(t);
  }
  // RF 匹配盒（右）+ 双铜柱 + 铜引线
  g.add(box(0.26, 0.26, 0.34, std(0x7e8893, 0.42, 0.72), 0.75, 1.13, 0));
  g.add(cyl(0.03, 0.03, 0.09, 10, copper, 0.69, 1.30, 0));
  g.add(cyl(0.03, 0.03, 0.09, 10, copper, 0.81, 1.30, 0));
  g.add(tubeBetween(new THREE.Vector3(0.405, 1.045, 0.0), new THREE.Vector3(0.62, 1.10, 0.0), 0.018, 0.018, copper, 8));
  // 进气：顶部钢柱 + 侧方进气盒 + 铜管
  g.add(cyl(0.045, 0.045, 0.10, 14, steel, 0, 1.62, 0));
  g.add(box(0.22, 0.14, 0.24, std(0x8b95a0, 0.42, 0.7), -0.78, 1.10, 0));
  g.add(tubeBetween(new THREE.Vector3(-0.78, 1.17, 0), new THREE.Vector3(-0.05, 1.665, 0), 0.024, 0.024, copper, 8));
  // 匀气喷淋盘（下表面 30 个出气小孔）
  g.add(cyl(0.30, 0.30, 0.04, 36, std(0x5c6570, 0.4, 0.8), 0, 0.925, 0));
  for (const [rr, cnt] of [[0.10, 6], [0.19, 10], [0.27, 14]]) for (let k = 0; k < cnt; k++) {
    const a = (k / cnt) * Math.PI * 2 + rr;
    g.add(cyl(0.012, 0.012, 0.012, 6, holeM, Math.cos(a) * rr, 0.902, Math.sin(a) * rr));
  }
  // 多区细分温控静电吸盘：基座 + 多区环带 + 分区细缝 + 8 个温控铜点
  g.add(cyl(0.30, 0.35, 0.22, 36, aluDark, 0, -0.23, 0));
  g.add(cyl(0.40, 0.40, 0.055, 48, std(0x4b545e, 0.44, 0.65), 0, -0.0975, 0));
  const mkRing = (ri, ro, y, mat) => { const r = mesh(new THREE.RingGeometry(ri, ro, 48, 1), mat, 0, y, 0); r.rotation.x = -Math.PI / 2; return r; };
  g.add(mkRing(0.300, 0.400, -0.0685, std(0x66717e, 0.38, 0.6)));
  g.add(mkRing(0.322, 0.330, -0.0676, holeM));
  g.add(mkRing(0.362, 0.370, -0.0676, holeM));
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 + 0.2; g.add(cyl(0.009, 0.009, 0.006, 8, copper, Math.cos(a) * 0.346, -0.066, Math.sin(a) * 0.346)); }
  // 12 英寸刻蚀晶圆 + 晶圆上的高深宽比刻蚀结构（立体放大块）
  const wafer = makeEtchWafer(0.295, 0.016); wafer.position.set(0, -0.070, 0); g.add(wafer);
  const prof = makeEtchProfile(); prof.scale.setScalar(0.42); prof.position.set(0.02, -0.054, 0.155); g.add(prof);
  // 排气口（底部左）
  g.add(cyl(0.075, 0.075, 0.16, 16, aluDark, -0.55, -0.47, 0));
  g.add(cyl(0.11, 0.11, 0.03, 20, steel, -0.55, -0.39, 0));
  g.userData.glow = glow;
  g.userData.plasmaMat = plasmaMat;
  return g;
}
