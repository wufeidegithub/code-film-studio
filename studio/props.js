// props.js —— 程序化道具库：晶圆、吸盘载台、机械臂、芯片模组、板卡、掩模版、阀体零件、机柜、工位…
import { THREE, mulberry32, makeCanvas, canvasTex, mesh, box, cyl, tubeBetween, std, phys, emissive, roundedPlate } from './kit.js';

/* ============================================================
 *  晶圆（程序化芯片图案贴图）
 * ============================================================ */
export function waferTexture(kind = 'silicon', size = 2048) {
  const c = makeCanvas(size, size, (g) => {
    const C = size / 2, R = size / 2;
    const rnd = mulberry32(kind === 'sic' ? 712 : 2026);

    if (kind === 'plain') {
      // 镜面抛光：冷银灰径向渐变 + 极淡薄膜色晕
      const bg = g.createLinearGradient(0, 0, size, size);
      bg.addColorStop(0, '#d3dbe3'); bg.addColorStop(0.45, '#b9c4cf'); bg.addColorStop(1, '#9aa6b3');
      g.fillStyle = bg; g.fillRect(0, 0, size, size);
      const rg = g.createRadialGradient(C * 0.8, C * 0.75, 10, C, C, R);
      rg.addColorStop(0, 'rgba(255,255,255,0.30)'); rg.addColorStop(0.5, 'rgba(190,205,230,0.08)'); rg.addColorStop(1, 'rgba(120,130,150,0.22)');
      g.fillStyle = rg; g.fillRect(0, 0, size, size);
      // 极淡的一圈淡蓝刻蚀环
      g.strokeStyle = 'rgba(150,190,235,0.55)'; g.lineWidth = size * 0.004;
      g.beginPath(); g.arc(C, C, R * 0.955, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = 'rgba(240,246,255,0.35)'; g.lineWidth = size * 0.002;
      g.beginPath(); g.arc(C, C, R * 0.945, 0, Math.PI * 2); g.stroke();
      return;
    }

    if (kind === 'photonics') {
      // 8 英寸硅光晶圆：冷银底 + 薄膜干涉青/紫晕 + 6×6 光芯片场（波导束 / 微环 / 光栅耦合器点阵）
      const bg = g.createRadialGradient(C * 0.9, C * 0.82, 10, C, C, R);
      bg.addColorStop(0, '#d0dae5'); bg.addColorStop(0.5, '#b6c5d4'); bg.addColorStop(1, '#93a2b4');
      g.fillStyle = bg; g.fillRect(0, 0, size, size);
      const hues = ['rgba(110,200,215,0.20)', 'rgba(140,130,215,0.16)', 'rgba(90,160,230,0.16)', 'rgba(120,215,190,0.14)'];
      for (let i = 0; i < 16; i++) {
        const x = rnd() * size, y = rnd() * size, r = 260 + rnd() * 420;
        const rg = g.createRadialGradient(x, y, 0, x, y, r);
        rg.addColorStop(0, hues[i % 4]); rg.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = rg; g.fillRect(x - r, y - r, 2 * r, 2 * r);
      }
      g.save(); g.beginPath(); g.arc(C, C, R - 3, 0, Math.PI * 2); g.clip();
      const ND = 6, pitch = size / ND, street = 14;
      const tints = ['#bfd0e0', '#b7ccd6', '#c3c8e0', '#b9d3e2', '#c6d4dc', '#b4c6da'];
      for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) {
        const cx = C + i * pitch, cy = C + j * pitch;
        if (Math.hypot(cx - C, cy - C) > R + pitch * 0.45) continue;
        const x0 = cx - pitch / 2 + street, y0 = cy - pitch / 2 + street, w = pitch - street * 2, h = w;
        g.globalAlpha = 0.6; g.fillStyle = tints[Math.floor(rnd() * tints.length)]; g.fillRect(x0, y0, w, h); g.globalAlpha = 1;
        g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip();
        // 波导束：3 组带 45° 弯的亮线
        g.strokeStyle = 'rgba(240,252,255,0.62)'; g.lineWidth = 2.6; g.lineCap = 'round';
        for (let b = 0; b < 3; b++) {
          const yb = y0 + h * 0.16 + b * h * 0.11;
          const xb = x0 + w * (0.46 + b * 0.04);
          for (let k = 0; k < 4; k++) {
            const yy = yb + k * 7;
            g.beginPath(); g.moveTo(x0 + 6, yy); g.lineTo(xb + k * 7, yy); g.lineTo(xb + k * 7 + 22, yy - 22); g.lineTo(x0 + w - 8, yy - 22); g.stroke();
          }
        }
        // 微环谐振器 3 个
        g.strokeStyle = 'rgba(246,253,255,0.7)'; g.lineWidth = 3;
        for (let r = 0; r < 3; r++) {
          const rr = 11 + r * 5 + rnd() * 4, rx = x0 + w * (0.24 + r * 0.27), ry = y0 + h * (0.66 + (r % 2) * 0.08);
          g.beginPath(); g.arc(rx, ry, rr, 0, Math.PI * 2); g.stroke();
        }
        // 光栅耦合器点阵 ×2
        g.fillStyle = 'rgba(244,252,255,0.85)';
        for (const gx of [x0 + w * 0.12, x0 + w * 0.74]) {
          for (let a = 0; a < 9; a++) for (let b2 = 0; b2 < 6; b2++) {
            g.beginPath(); g.arc(gx + a * 6.5, y0 + h * 0.80 + b2 * 6.5, 1.9, 0, Math.PI * 2); g.fill();
          }
        }
        g.restore();
        g.strokeStyle = 'rgba(250,252,255,0.38)'; g.lineWidth = 2; g.strokeRect(x0, y0, w, h);
        g.strokeStyle = 'rgba(28,34,42,0.85)'; g.lineWidth = 7;
        g.strokeRect(cx - pitch / 2 + street / 2, cy - pitch / 2 + street / 2, pitch - street, pitch - street);
      }
      const edge2 = g.createRadialGradient(C, C, R * 0.9, C, C, R);
      edge2.addColorStop(0, 'rgba(120,130,142,0)'); edge2.addColorStop(0.86, 'rgba(96,106,120,0.30)'); edge2.addColorStop(1, 'rgba(70,78,90,0.85)');
      g.fillStyle = edge2; g.beginPath(); g.arc(C, C, R, 0, Math.PI * 2); g.fill();
      g.restore();
      return;
    }

    if (kind === 'sic') {
      // 深灰近黑 SiC 衬底：低对比芯片格 + 蓝灰镜面反光
      const bg = g.createRadialGradient(C * 0.9, C * 0.85, 10, C, C, R);
      bg.addColorStop(0, '#4a5158'); bg.addColorStop(0.55, '#3a4047'); bg.addColorStop(1, '#2a2f35');
      g.fillStyle = bg; g.fillRect(0, 0, size, size);
      g.save(); g.beginPath(); g.arc(C, C, R - 2, 0, Math.PI * 2); g.clip();
      const ND = 6, pitch = size / ND, street = 12;
      const tints = ['#4e565e', '#444c54', '#555d66', '#3f474f', '#5a616a', '#48505a'];
      for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) {
        const cx = C + i * pitch, cy = C + j * pitch;
        if (Math.hypot(cx - C, cy - C) > R + pitch) continue;
        const x0 = cx - pitch / 2 + street, y0 = cy - pitch / 2 + street, w = pitch - street * 2, h = w;
        g.globalAlpha = 0.55; g.fillStyle = tints[Math.floor(rnd() * tints.length)]; g.fillRect(x0, y0, w, h); g.globalAlpha = 1;
        g.strokeStyle = 'rgba(150,170,190,0.16)'; g.lineWidth = 1.5;
        const n = 4 + Math.floor(rnd() * 4);
        for (let k = 0; k < n; k++) g.strokeRect(x0 + rnd() * w * 0.6, y0 + rnd() * h * 0.6, 16 + rnd() * w * 0.3, 8 + rnd() * h * 0.25);
        g.strokeStyle = 'rgba(180,200,220,0.22)'; g.lineWidth = 2; g.strokeRect(x0, y0, w, h);
        g.strokeStyle = 'rgba(12,14,16,0.85)'; g.lineWidth = 6;
        g.strokeRect(cx - pitch / 2 + street / 2, cy - pitch / 2 + street / 2, pitch - street, pitch - street);
      }
      g.restore();
      return;
    }

    // 硅基成品晶圆：冷银灰底 + 7×7 芯片阵列
    const base = g.createRadialGradient(C * 0.92, C * 0.85, R * 0.05, C, C, R);
    base.addColorStop(0, '#cfd7e0'); base.addColorStop(0.55, '#b9c3cf'); base.addColorStop(1, '#9ba6b3');
    g.fillStyle = base; g.fillRect(0, 0, size, size);
    g.save(); g.beginPath(); g.arc(C, C, R - 3, 0, Math.PI * 2); g.clip();
    const ND = 7, pitch = size / ND, street = 16;
    const tints = ['#c7d0dd', '#bccbdc', '#ccd0df', '#c1d5d7', '#ccd3df', '#bcc6d9', '#d5d8e2', '#c4d5cd'];
    for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
      const cx = C + i * pitch, cy = C + j * pitch;
      if (Math.hypot(cx - C, cy - C) > R + pitch) continue;
      const x0 = cx - pitch / 2 + street, y0 = cy - pitch / 2 + street, w = pitch - street * 2, h = w;
      g.globalAlpha = 0.5; g.fillStyle = tints[Math.floor(rnd() * tints.length)]; g.fillRect(x0, y0, w, h); g.globalAlpha = 1;
      const cols = 2 + Math.floor(rnd() * 2), rows = 2 + Math.floor(rnd() * 2);
      const cw = w / cols, ch = h / rows;
      for (let a = 0; a < cols; a++) for (let b = 0; b < rows; b++) {
        const bx = x0 + a * cw + 8, by = y0 + b * ch + 8, bw = cw - 16, bh = ch - 16;
        const kind2 = rnd();
        if (kind2 < 0.42) {
          g.strokeStyle = 'rgba(232,240,250,0.15)'; g.lineWidth = 2;
          const gap = 6 + Math.floor(rnd() * 3);
          g.beginPath(); for (let yy = by; yy < by + bh; yy += gap) { g.moveTo(bx, yy); g.lineTo(bx + bw, yy); } g.stroke();
        } else if (kind2 < 0.8) {
          g.strokeStyle = 'rgba(226,238,252,0.22)'; g.lineWidth = 1.5;
          const n = 6 + Math.floor(rnd() * 8);
          for (let k = 0; k < n; k++) {
            const rw = 14 + rnd() * bw * 0.55, rh = 10 + rnd() * bh * 0.5;
            g.strokeRect(bx + rnd() * Math.max(0, bw - rw), by + rnd() * Math.max(0, bh - rh), rw, rh);
          }
        } else {
          g.fillStyle = 'rgba(238,244,252,0.28)';
          for (let px = bx; px < bx + bw - 10; px += 18) for (let py = by; py < by + bh - 10; py += 18) { g.beginPath(); g.arc(px + 4, py + 4, 2.6, 0, Math.PI * 2); g.fill(); }
        }
        g.strokeStyle = 'rgba(255,255,255,0.10)'; g.lineWidth = 1; g.strokeRect(bx, by, bw, bh);
      }
      const padN = 22, padStep = w / padN;
      g.fillStyle = 'rgba(240,246,255,0.62)';
      for (let p = 0; p < padN; p++) {
        g.fillRect(x0 + p * padStep + padStep * 0.25, y0, padStep * 0.5, 9);
        g.fillRect(x0 + p * padStep + padStep * 0.25, y0 + h - 9, padStep * 0.5, 9);
        g.fillRect(x0, y0 + p * padStep + padStep * 0.25, 9, padStep * 0.5);
        g.fillRect(x0 + w - 9, y0 + p * padStep + padStep * 0.25, 9, padStep * 0.5);
      }
      g.strokeStyle = 'rgba(250,252,255,0.35)'; g.lineWidth = 2.5; g.strokeRect(x0, y0, w, h);
      g.strokeStyle = 'rgba(28,32,38,0.9)'; g.lineWidth = 8;
      g.strokeRect(cx - pitch / 2 + street / 2, cy - pitch / 2 + street / 2, pitch - street, pitch - street);
    }
    const edge = g.createRadialGradient(C, C, R * 0.9, C, C, R);
    edge.addColorStop(0, 'rgba(120,130,142,0)'); edge.addColorStop(0.86, 'rgba(96,106,120,0.30)'); edge.addColorStop(1, 'rgba(70,78,90,0.85)');
    g.fillStyle = edge; g.beginPath(); g.arc(C, C, R, 0, Math.PI * 2); g.fill();
    g.restore();
  });
  return canvasTex(c, { aniso: 8 });
}

export function makeWafer(kind = 'silicon', radius = 1.0, thickness = 0.018) {
  const g = new THREE.Group();
  const topMat = new THREE.MeshPhysicalMaterial({
    map: waferTexture(kind), roughness: 0.4, metalness: kind === 'sic' ? 0.85 : 0.82,
    envMapIntensity: 1.35, clearcoat: 0.65, clearcoatRoughness: 0.05,
    iridescence: kind === 'sic' ? 0.12 : 0.22, iridescenceIOR: 1.8,
    iridescenceThicknessMinimum: 180, iridescenceThicknessMaximum: 520
  });
  const sideCol = kind === 'sic' ? 0x3d444c : 0xb9c2cc;
  const sideMat = new THREE.MeshPhysicalMaterial({ color: sideCol, roughness: 0.25, metalness: 1.0, envMapIntensity: 1.0 });
  const w = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, thickness, 128, 1, false), [sideMat, topMat, sideMat]);
  w.position.y = thickness / 2;
  g.add(w);
  g.userData.radius = radius;
  return g;
}

export function makeChuckTexture(size = 512) {
  const c = makeCanvas(size, size, (g) => {
    g.fillStyle = '#262b31'; g.fillRect(0, 0, size, size);
    const C = size / 2;
    for (let r = 14; r < size / 2; r += 18) {
      g.beginPath(); g.arc(C, C, r, 0, Math.PI * 2);
      g.strokeStyle = 'rgba(10,12,15,0.9)'; g.lineWidth = 3; g.stroke();
      g.beginPath(); g.arc(C, C, r + 3, 0, Math.PI * 2);
      g.strokeStyle = 'rgba(70,80,92,0.35)'; g.lineWidth = 1.2; g.stroke();
    }
  });
  return canvasTex(c);
}

/** 吸盘 + 承载板 + 机座：顶面（晶圆底面）位于 y=0 */
export function makeStage({ chuckR = 1.05, waferKind = 'silicon', wafer = true, scale = 1 } = {}) {
  const g = new THREE.Group();
  const paint = std(0x23272d, 0.52, 0.45);
  const steel = std(0x4a5158, 0.4, 0.9);
  const base = roundedPlate(3.4 * scale, 3.4 * scale, 0.2 * scale, 0.16 * scale, 0.02 * scale, paint); base.position.y = -0.57 * scale; g.add(base);
  const carrier = roundedPlate(2.55 * scale, 2.55 * scale, 0.14 * scale, 0.1 * scale, 0.015 * scale, steel); carrier.position.y = -0.335 * scale; g.add(carrier);
  const ss = std(0x353b43, 0.42, 0.85);
  const top = std(0xffffff, 0.6, 0.65); top.map = makeChuckTexture(512);
  const chuck = new THREE.Mesh(new THREE.CylinderGeometry(chuckR * scale, chuckR * scale, 0.18 * scale, 72), [ss, top, ss]);
  chuck.position.y = -0.09 * scale; // 顶面 y = 0
  g.add(chuck);
  if (wafer) {
    const w = makeWafer(waferKind, chuckR * 0.95 * scale, 0.018);
    w.position.y = 0.001;
    g.add(w);
  }
  return g;
}

/* ============================================================
 *  机械臂（点对点摆位，静态姿态 + 轻微呼吸）
 * ============================================================ */
export function addArm(scene, obj, { side = -1, floorY = -1.05, mat, bx = 1.55 } = {}) {
  const white = mat || std(0xd9dde2, 0.38, 0.55);
  const joint = std(0x2b3036, 0.4, 0.8);
  const g = new THREE.Group();
  const p = obj.position;
  const sx = side;
  const P0 = new THREE.Vector3(sx * bx, floorY + 0.02, p.z - 0.25);
  const P1 = new THREE.Vector3(sx * bx, p.y + 0.55, p.z - 0.25);
  const P2 = new THREE.Vector3(sx * 0.8, p.y + 0.82, p.z - 0.15);
  const P3 = new THREE.Vector3(p.x + sx * 0.08, p.y + 0.40, p.z);
  const P4 = new THREE.Vector3(p.x, p.y + 0.20, p.z);
  // 底座
  g.add(cyl(0.22, 0.26, 0.1, 32, joint, P0.x, floorY + 0.05, P0.z));
  // 关节球
  for (const [pt, r] of [[P1, 0.115], [P2, 0.10], [P3, 0.075]]) {
    g.add(mesh(new THREE.SphereGeometry(r, 20, 16), joint, pt.x, pt.y, pt.z));
  }
  g.add(tubeBetween(P0, P1, 0.085, 0.095, white, 16));
  g.add(tubeBetween(P1, P2, 0.07, 0.08, white, 16));
  g.add(tubeBetween(P2, P3, 0.055, 0.065, white, 16));
  g.add(tubeBetween(P3, P4, 0.04, 0.05, white, 16));
  // 夹爪（两根细指）
  const tip = P4.clone(); tip.y = p.y + 0.06;
  const fingerMat = std(0xcfd5dc, 0.3, 0.9);
  const axis = new THREE.Vector3(0, 0, 1);
  for (const s of [-1, 1]) {
    const a = tip.clone().add(new THREE.Vector3(0, 0, s * 0.05));
    const b = new THREE.Vector3(p.x, p.y + 0.045, p.z + s * (obj.userData.grip || 0.10));
    g.add(tubeBetween(a, b, 0.014, 0.010, fingerMat, 8));
  }
  scene.add(g);
  return g;
}

/** 白色无尘服工作人员剪影（远处弱化） */
export function addWorker(scene, x, z, floorY = -1.05, scale = 1, color = 0xdfe4e8) {
  const g = new THREE.Group();
  const suit = std(color, 0.75, 0.05);
  const body = mesh(new THREE.CapsuleGeometry(0.16 * scale, 0.62 * scale, 6, 14), suit, 0, floorY + 0.62 * scale, 0);
  const head = mesh(new THREE.SphereGeometry(0.12 * scale, 16, 12), suit, 0, floorY + 1.12 * scale, 0);
  const mask = mesh(new THREE.SphereGeometry(0.105 * scale, 16, 12), std(0xc7d9e6, 0.6, 0.0), 0, floorY + 1.11 * scale, 0.05 * scale);
  mask.scale.set(0.9, 0.55, 0.6);
  g.add(body, head, mask);
  g.position.set(x, 0, z);
  scene.add(g);
  return g;
}

/* ============================================================
 *  洁净厂房 / 机房机柜阵列
 * ============================================================ */
export function buildHall(scene, { mode = 'equip', floorY = -1.05, zStart = -2.4, rows = 6, spacing = 1.25, spread = 1.65, height = 1.45 } = {}) {
  const g = new THREE.Group();
  const rnd = mulberry32(mode.length * 97 + 13);

  const paintMat = std(mode === 'racks' ? 0x2a3440 : 0x9aa3ad, 0.46, mode === 'racks' ? 0.55 : 0.55);
  const panelMat = std(mode === 'racks' ? 0x1e2732 : 0xb9c2cb, 0.45, 0.55);
  const glassMat = std(0x0c1218, 0.15, 0.6);
  const darkMat = std(0x1b2026, 0.5, 0.4);
  const ledCool = emissive(0xcfe2ff, 2.2);
  const ledBlue = emissive(0x7fa8e6, 1.6);

  // 机柜前面板孔洞纹理（racks）
  let rackFaceMat = null;
  if (mode === 'racks') {
    const c = makeCanvas(128, 256, (gg) => {
      gg.fillStyle = '#1d2833'; gg.fillRect(0, 0, 128, 256);
      gg.fillStyle = '#0b1116';
      for (let y = 6; y < 256; y += 12) for (let x = 6; x < 128; x += 12) { gg.beginPath(); gg.arc(x, y, 3, 0, Math.PI * 2); gg.fill(); }
      gg.strokeStyle = '#33414f'; gg.lineWidth = 3; gg.strokeRect(2, 2, 124, 252);
      // 服务器前面板状态灯小点
      for (let r = 0; r < 6; r++) {
        const yy = 22 + r * 40;
        gg.fillStyle = r % 2 ? '#7fb0ff' : '#9fe0ff';
        gg.fillRect(12, yy, 3, 3); gg.fillRect(19, yy, 3, 3);
      }
    });
    rackFaceMat = new THREE.MeshStandardMaterial({ map: canvasTex(c), roughness: 0.55, metalness: 0.5 });
  }

  for (let i = 0; i < rows; i++) {
    const z = zStart - i * spacing;
    for (const sx of [-1, 1]) {
      for (let col = 0; col < 2; col++) {
        const x = sx * (spread + col * 1.25);
        const h = height * (0.82 + rnd() * 0.35) * (mode === 'racks' ? 1.35 : 1);
        const w = mode === 'racks' ? 0.92 : 1.05;
        const d = 0.62;
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), paintMat);
        m.position.set(x, floorY + h / 2, z);
        g.add(m);
        if (mode === 'racks') {
          const face = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.9, h * 0.92), rackFaceMat);
          face.position.set(x, floorY + h / 2, z + d / 2 + 0.002);
          g.add(face);
          // 机柜顶部指示灯条
          const led = mesh(new THREE.BoxGeometry(w * 0.5, 0.014, 0.006), ledBlue, x, floorY + h - 0.06, z + d / 2 + 0.01);
          g.add(led);
          for (let k = 0; k < 3; k++) {
            const dot = mesh(new THREE.SphereGeometry(0.012, 8, 6), k % 2 ? ledCool : ledBlue, x - w * 0.28 + k * w * 0.1, floorY + h * (0.3 + k * 0.2), z + d / 2 + 0.012);
            g.add(dot);
          }
        } else {
          // 前面板 + 观察窗 + 状态灯
          const panel = mesh(new THREE.PlaneGeometry(w * 0.86, h * 0.8), panelMat, x, floorY + h * 0.52, z + d / 2 + 0.002);
          g.add(panel);
          const win = mesh(new THREE.PlaneGeometry(w * 0.62, h * 0.32), glassMat, x, floorY + h * 0.58, z + d / 2 + 0.004);
          g.add(win);
          const strip = mesh(new THREE.BoxGeometry(w * 0.7, 0.02, 0.008), ledCool, x, floorY + h * 0.2, z + d / 2 + 0.006);
          g.add(strip);
          const dot = mesh(new THREE.SphereGeometry(0.018, 8, 8), ledBlue, x + w * 0.32, floorY + h * 0.86, z + d / 2 + 0.01);
          g.add(dot);
        }
      }
    }
  }
  scene.add(g);
  return g;
}

/* ============================================================
 *  芯片封装模组 / 零件
 * ============================================================ */
export function makeChipModule() {
  // 方形车规/存储芯片模组：深色封装基体 + 四周金色引脚
  const g = new THREE.Group();
  const epoxy = std(0x20242a, 0.58, 0.15);
  const gold = std(0xc8a45c, 0.28, 1.0, { envMapIntensity: 1.25 });
  const body = box(0.52, 0.075, 0.52, epoxy, 0, 0.0375, 0); g.add(body);
  // 顶面拉丝纹理
  const c = makeCanvas(256, 256, (gg) => {
    gg.fillStyle = '#22262c'; gg.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 2) { gg.strokeStyle = 'rgba(255,255,255,0.035)'; gg.beginPath(); gg.moveTo(0, y); gg.lineTo(256, y); gg.stroke(); }
    gg.strokeStyle = 'rgba(200,210,220,0.22)'; gg.lineWidth = 2; gg.strokeRect(10, 10, 236, 236);
    gg.fillStyle = 'rgba(200,210,220,0.5)'; gg.beginPath(); gg.arc(38, 38, 10, 0, Math.PI * 2); gg.fill();
  });
  const top = mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshStandardMaterial({ map: canvasTex(c), roughness: 0.5, metalness: 0.25 }), 0, 0.0762, 0);
  top.rotation.x = -Math.PI / 2; g.add(top);
  // 引脚
  const pinGeo = new THREE.BoxGeometry(0.022, 0.02, 0.075);
  const N = 11, step = 0.44 / (N - 1);
  for (let i = 0; i < N; i++) {
    const t = -0.22 + i * step;
    for (const s of [-1, 1]) {
      const a = new THREE.Mesh(pinGeo, gold); a.position.set(t, 0.012, s * 0.29); g.add(a);
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.02, 0.022), gold); b.position.set(s * 0.29, 0.012, t); g.add(b);
    }
  }
  g.userData.grip = 0.27;
  return g;
}

export function makeBallModule() {
  // 先进封装模组（HBM 实训）：深色基座 + 植球阵列 + 顶层芯片
  const g = new THREE.Group();
  const sub = std(0x182027, 0.5, 0.3);
  const die = std(0x2a3038, 0.25, 0.6);
  const ball = std(0xc9d1da, 0.15, 1.0, { envMapIntensity: 1.3 });
  g.add(box(0.66, 0.06, 0.66, sub, 0, 0.03, 0));
  g.add(box(0.4, 0.035, 0.4, die, 0, 0.077, 0));
  g.add(box(0.28, 0.02, 0.28, std(0x3a424b, 0.3, 0.5), 0, 0.104, 0));
  const bg = new THREE.SphereGeometry(0.018, 10, 8);
  const N = 12, step = 0.58 / (N - 1);
  for (let i = 0; i < N; i++) {
    const t = -0.29 + i * step;
    for (const s of [-1, 1]) {
      const a = new THREE.Mesh(bg, ball); a.position.set(t, -0.004, s * 0.315); g.add(a);
      const b = new THREE.Mesh(bg, ball); b.position.set(s * 0.315, -0.004, t); g.add(b);
    }
  }
  g.userData.grip = 0.34;
  return g;
}

export function makePartsGroup() {
  // 半导体设备零部件：金属阀体 + 陶瓷基座 + 传感器外壳 + 密封环
  const g = new THREE.Group();
  const steel = std(0xc3ccd5, 0.22, 1.0, { envMapIntensity: 1.2 });
  const steelDark = std(0x6c757e, 0.35, 1.0);
  const ceramic = std(0xd3d6d6, 0.45, 0.08);
  const rubber = std(0x24272b, 0.85, 0.05);
  // 阀体（圆柱，横放）
  const valve = new THREE.Group();
  valve.add(cyl(0.155, 0.155, 0.42, 40, steel, 0, 0, 0));
  valve.children[0].rotation.z = Math.PI / 2;
  // 两端端面 + 内孔
  for (const s of [-1, 1]) {
    const cap = cyl(0.13, 0.13, 0.015, 32, steelDark, s * 0.215, 0, 0); cap.rotation.z = Math.PI / 2; valve.add(cap);
    const bore = cyl(0.062, 0.062, 0.02, 24, std(0x0a0c0e, 0.7, 0.2), s * 0.222, 0, 0); bore.rotation.z = Math.PI / 2; valve.add(bore);
  }
  // 中间加工环槽
  for (const x of [-0.08, 0, 0.08]) {
    const ring = mesh(new THREE.TorusGeometry(0.157, 0.004, 8, 40), steelDark, x, 0, 0);
    ring.rotation.y = Math.PI / 2; valve.add(ring);
  }
  valve.position.set(-0.12, 0.156, 0.05); g.add(valve);
  // 陶瓷基座
  const cb = box(0.34, 0.055, 0.3, ceramic, 0.32, 0.028, 0.12); g.add(cb);
  const cbTop = box(0.24, 0.008, 0.2, std(0xb7bbbd, 0.3, 0.3), 0.32, 0.06, 0.12); g.add(cbTop);
  // 传感器外壳
  g.add(box(0.16, 0.13, 0.2, std(0x2a3038, 0.5, 0.4), 0.3, 0.066, -0.16));
  const probe = cyl(0.022, 0.022, 0.12, 16, steel, 0.3, 0.19, -0.16); g.add(probe);
  // 密封环
  const seal = mesh(new THREE.TorusGeometry(0.11, 0.022, 12, 40), rubber, -0.16, 0.022, -0.26);
  seal.rotation.x = Math.PI / 2; g.add(seal);
  g.userData.grip = 0.3;
  return g;
}

export function makeMaskPlate(patterned = true, w = 0.55) {
  const g = new THREE.Group();
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xc9d4dc, roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.52, clearcoat: 0.8, envMapIntensity: 1.2 });
  const slab = box(w, 0.014, w, glass, 0, 0.007, 0); g.add(slab);
  if (patterned) {
    const c = makeCanvas(1024, 1024, (gg) => {
      gg.fillStyle = '#c6d0d8'; gg.fillRect(0, 0, 1024, 1024);
      gg.fillStyle = '#181b1f';
      gg.fillRect(0, 0, 1024, 24); gg.fillRect(0, 1000, 1024, 24); gg.fillRect(0, 0, 24, 1024); gg.fillRect(1000, 0, 24, 1024);
      const rnd = mulberry32(88);
      for (let k = 0; k < 26; k++) {
        const y = 80 + Math.floor(rnd() * 820);
        gg.fillRect(80 + rnd() * 200, y, 500 + rnd() * 340, 5 + Math.floor(rnd() * 5));
      }
      for (let k = 0; k < 18; k++) {
        const x = 90 + Math.floor(rnd() * 800);
        gg.fillRect(x, 70 + rnd() * 200, 4 + Math.floor(rnd() * 4), 500 + rnd() * 360);
      }
      gg.fillStyle = '#181b1f';
      for (const [x, y] of [[70, 70], [924, 70], [70, 924], [924, 924]]) gg.fillRect(x, y, 36, 36);
    });
    const tex = canvasTex(c, { aniso: 8 });
    const layer = mesh(new THREE.PlaneGeometry(w * 0.94, w * 0.94), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35, metalness: 0.45 }), 0, 0.0146, 0);
    layer.rotation.x = -Math.PI / 2; g.add(layer);
  }
  // 金属包边
  const frameMat = std(0x9aa3ab, 0.3, 1.0);
  for (const s of [-1, 1]) {
    g.add(box(w + 0.03, 0.02, 0.022, frameMat, 0, 0.01, s * (w / 2 + 0.002)));
    g.add(box(0.022, 0.02, w + 0.03, frameMat, s * (w / 2 + 0.002), 0.01, 0));
  }
  g.userData.grip = w * 0.45;
  return g;
}

/* ============================================================
 *  板卡类
 * ============================================================ */
export function pcbMaterial(color = 0x1e3a36) {
  const c = makeCanvas(512, 512, (g) => {
    g.fillStyle = '#' + color.toString(16).padStart(6, '0'); g.fillRect(0, 0, 512, 512);
    g.strokeStyle = 'rgba(120,190,170,0.16)'; g.lineWidth = 1.5;
    const rnd = mulberry32(5);
    for (let i = 0; i < 90; i++) {
      const x = rnd() * 512, y = rnd() * 512, l = 20 + rnd() * 90;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() > 0.5 ? l : 0), y + (rnd() > 0.5 ? 0 : l)); g.stroke();
    }
    g.fillStyle = 'rgba(200,215,200,0.28)';
    for (let i = 0; i < 120; i++) { g.beginPath(); g.arc(rnd() * 512, rnd() * 512, 2, 0, Math.PI * 2); g.fill(); }
  });
  return new THREE.MeshStandardMaterial({ map: canvasTex(c), roughness: 0.45, metalness: 0.3 });
}

export function makeAccelCard() {
  // AI 加速卡：深绿 PCB + 存储颗粒 + 鳍片散热器 + 金手指
  const g = new THREE.Group();
  const pcbMat = pcbMaterial(0x1c3b36);
  const board = box(0.98, 0.022, 0.56, pcbMat, 0, 0.011, 0); g.add(board);
  const chip = std(0x23282e, 0.5, 0.3);
  const chipTop = std(0x3a4048, 0.3, 0.6);
  for (let i = 0; i < 4; i++) {
    const x = -0.31 + i * 0.205;
    g.add(box(0.16, 0.022, 0.16, chip, x, 0.033, 0.14));
    g.add(box(0.12, 0.004, 0.12, chipTop, x, 0.046, 0.14));
  }
  // 散热器
  const finMat = std(0xb9c2cc, 0.3, 1.0, { envMapIntensity: 1.2 });
  g.add(box(0.46, 0.02, 0.42, finMat, 0.02, 0.032, -0.06));
  for (let k = 0; k < 14; k++) {
    const f = box(0.012, 0.14, 0.42, finMat, -0.20 + k * 0.032, 0.112, -0.06); g.add(f);
  }
  // 金手指
  g.add(box(0.3, 0.022, 0.03, std(0xc8a45c, 0.3, 1.0), -0.15, 0.011, 0.292));
  // 电容 / 连接器
  for (let k = 0; k < 8; k++) g.add(cyl(0.016, 0.016, 0.03, 12, std(0x8b93a0, 0.4, 0.8), -0.42 + k * 0.045, 0.036, -0.23));
  g.add(box(0.09, 0.05, 0.05, std(0x14181c, 0.5, 0.3), 0.42, 0.045, 0.23));
  // 金属挡板
  g.add(box(0.02, 0.2, 0.56, std(0xc3ccd4, 0.3, 1.0), -0.505, 0.11, 0));
  g.userData.grip = 0.4;
  return g;
}

export function makePowerModule() {
  // SiC 功率模块：陶瓷覆铜基板 + 深灰 SiC 芯片 + 金属端子
  const g = new THREE.Group();
  const dcb = std(0xd0d2cd, 0.4, 0.15);
  g.add(box(0.74, 0.036, 0.5, dcb, 0, 0.018, 0));
  g.add(box(0.7, 0.006, 0.46, std(0xb9bbb4, 0.3, 0.5), 0, 0.039, 0));
  const chip = std(0x272c31, 0.35, 0.5);
  const elec = std(0xd7dee6, 0.18, 1.0, { envMapIntensity: 1.3 });
  for (let i = 0; i < 3; i++) {
    const x = -0.22 + i * 0.22;
    g.add(box(0.17, 0.026, 0.28, chip, x, 0.055, 0.0));
    g.add(box(0.11, 0.006, 0.3, elec, x, 0.07, 0.0));
  }
  // 端子
  for (let i = 0; i < 6; i++) {
    const x = -0.25 + i * 0.1;
    g.add(box(0.022, 0.12, 0.03, elec, x, 0.1, 0.25));
  }
  // 塑料围框
  const frame = std(0x1c2025, 0.55, 0.2);
  g.add(box(0.78, 0.045, 0.05, frame, 0, 0.025, -0.275));
  g.add(box(0.78, 0.045, 0.05, frame, 0, 0.025, 0.275));
  g.userData.grip = 0.38;
  return g;
}

export function makeEcuModule() {
  // 车规 ECU：金属壳体 + 内部板卡 + 连接器
  const g = new THREE.Group();
  const shell = std(0x9ba4ad, 0.4, 0.75);
  g.add(box(0.95, 0.035, 0.7, shell, 0, 0.018, 0));               // 底壳
  g.add(box(0.95, 0.1, 0.03, shell, 0, 0.06, -0.335));            // 后壁
  g.add(box(0.03, 0.1, 0.7, shell, -0.46, 0.06, 0));              // 左壁
  g.add(box(0.03, 0.1, 0.7, shell, 0.46, 0.06, 0));               // 右壁
  const pcb = box(0.86, 0.02, 0.6, pcbMaterial(0x1f3f39), 0, 0.045, 0); g.add(pcb);
  g.add(box(0.24, 0.035, 0.24, std(0x22272d, 0.4, 0.3), -0.18, 0.075, 0.02));  // 主控芯片
  g.add(box(0.2, 0.02, 0.2, std(0xc0c8d1, 0.25, 0.9), -0.18, 0.1, 0.02));      // 散热盖
  for (let k = 0; k < 5; k++) g.add(box(0.06, 0.04, 0.05, std(0x171b1f, 0.5, 0.3), 0.12 + k * 0.085, 0.07, -0.16));
  for (let k = 0; k < 4; k++) g.add(cyl(0.022, 0.022, 0.05, 12, std(0x8a93a0, 0.35, 0.7), 0.1 + k * 0.08, 0.075, 0.17));
  // 连接器（车规大插头）
  g.add(box(0.3, 0.11, 0.12, std(0x272c31, 0.55, 0.2), -0.18, 0.09, 0.33));
  g.userData.grip = 0.42;
  return g;
}

export function makeServerBoard() {
  const g = new THREE.Group();
  const board = box(1.2, 0.025, 0.78, pcbMaterial(0x16352f), 0, 0.0125, 0); g.add(board);
  // CPU 插槽
  g.add(box(0.3, 0.02, 0.3, std(0x2a3036, 0.45, 0.4), -0.2, 0.035, -0.05));
  g.add(box(0.24, 0.03, 0.24, std(0xc3ccd6, 0.25, 0.95), -0.2, 0.06, -0.05));
  // 内存插槽
  for (let i = 0; i < 6; i++) g.add(box(0.035, 0.04, 0.5, std(0x1a1f24, 0.5, 0.3), 0.02 + i * 0.06, 0.04, 0.05));
  // 供电电容排
  for (let i = 0; i < 8; i++) g.add(cyl(0.025, 0.025, 0.05, 12, std(0x9aa3ae, 0.35, 0.8), -0.52 - 0 + i * 0.045, 0.05, -0.31));
  // 接口 / 芯片
  for (let i = 0; i < 4; i++) g.add(box(0.1, 0.034, 0.1, std(0x24292f, 0.4, 0.3), 0.36, 0.042, -0.25 + i * 0.14));
  g.add(box(0.26, 0.08, 0.1, std(0x1b2026, 0.5, 0.3), -0.25, 0.07, 0.33)); // 供电接口
  g.userData.grip = 0.5;
  return g;
}

/* ============================================================
 *  设备机柜 / 光刻机台 / 探针台 / 办公工位
 * ============================================================ */
export function makeInstrumentCabinet(floorY = -1.05) {
  const g = new THREE.Group();
  const paint = std(0xa8b1ba, 0.45, 0.55);
  const dark = std(0x1d2329, 0.5, 0.4);
  const H = 1.9, W = 1.1, D = 0.75;
  g.add(box(W, H, D, paint, 0, floorY + H / 2, 0));
  // 玻璃观察窗（内凹区）
  const win = box(W * 0.8, H * 0.45, 0.01, std(0x11161c, 0.1, 0.7), 0, floorY + H * 0.62, D / 2 + 0.002); g.add(win);
  // 窗内层板与部件
  for (let k = 0; k < 3; k++) g.add(box(W * 0.72, 0.015, 0.05, std(0x7f8891, 0.4, 0.7), 0, floorY + H * 0.52 + k * 0.17, D / 2 + 0.012));
  for (let k = 0; k < 4; k++) g.add(cyl(0.02, 0.02, 0.12, 12, std(0xc0c9d3, 0.25, 1.0), -0.32 + k * 0.21, floorY + H * 0.59, D / 2 + 0.04));
  // 下部面板 + 状态灯
  g.add(box(W * 0.8, H * 0.16, 0.012, std(0x8b949d, 0.4, 0.6), 0, floorY + H * 0.25, D / 2 + 0.004));
  g.add(mesh(new THREE.SphereGeometry(0.02, 10, 8), emissive(0x9cc0ff, 2.0), W * 0.34, floorY + H * 0.86, D / 2 + 0.015));
  // 管路
  const pipe = std(0x7d8892, 0.35, 0.9);
  g.add(tubeBetween(new THREE.Vector3(-W * 0.42, floorY + H * 0.95, D / 2 + 0.03), new THREE.Vector3(-W * 0.42, floorY + 0.1, D / 2 + 0.03), 0.03, 0.03, pipe, 12));
  g.add(tubeBetween(new THREE.Vector3(W * 0.44, floorY + 0.05, -D / 2 - 0.02), new THREE.Vector3(W * 0.44, floorY + H * 0.8, -D / 2 - 0.02), 0.025, 0.025, pipe, 12));
  return g;
}

export function makeProbeRing(radius = 0.64) {
  const g = new THREE.Group();
  const steel = std(0xc2cad3, 0.22, 1.0, { envMapIntensity: 1.2 });
  const pcb = std(0x18232c, 0.5, 0.35, { side: THREE.DoubleSide });
  const gold = std(0xc8a76a, 0.3, 1.0);
  const ring = mesh(new THREE.TorusGeometry(radius, 0.014, 12, 96), steel, 0, 0.40, 0);
  ring.rotation.x = Math.PI / 2; g.add(ring);
  const disk = mesh(new THREE.RingGeometry(0.3 * radius / 0.64, 0.6 * radius / 0.64, 72), pcb, 0, 0.42, 0);
  disk.rotation.x = -Math.PI / 2; g.add(disk);
  const gr = mesh(new THREE.TorusGeometry(0.325 * radius / 0.64, 0.006, 10, 72), gold, 0, 0.422, 0);
  gr.rotation.x = Math.PI / 2; g.add(gr);
  const nMat = std(0xd4dbe3, 0.18, 1.0, { envMapIntensity: 1.3 });
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4 + 0.07;
    const top = new THREE.Vector3(0.565 * Math.cos(a), 0.415, 0.565 * Math.sin(a));
    const tip = new THREE.Vector3(0.475 * Math.cos(a), 0.018, 0.475 * Math.sin(a));
    g.add(tubeBetween(top, tip, 0.0032, 0.001, nMat, 8));
  }
  post: {
    g.add(cyl(0.022, 0.022, 1.4, 16, steel, 0.64, 1.12, 0));
  }
  return g;
}

export function makeMonitorScreenTexture(kind = 'eda') {
  // 屏幕图形：版图线网 / 数据曲线（无文字、无菜单）
  const c = makeCanvas(1024, 576, (g) => {
    g.fillStyle = kind === 'office' ? '#101a24' : '#0d1722'; g.fillRect(0, 0, 1024, 576);
    const rnd = mulberry32(kind === 'eda' ? 42 : 9);
    if (kind === 'eda') {
      // 两个并排线网面板
      for (const ox of [30, 530]) {
        g.strokeStyle = 'rgba(120,170,225,0.25)'; g.lineWidth = 1;
        for (let x = ox; x < ox + 460; x += 40) { g.beginPath(); g.moveTo(x, 40); g.lineTo(x, 540); g.stroke(); }
        for (let y = 40; y < 540; y += 40) { g.beginPath(); g.moveTo(ox, y); g.lineTo(ox + 460, y); g.stroke(); }
        // 模块块
        for (let k = 0; k < 8; k++) {
          const w = 60 + rnd() * 120, h = 50 + rnd() * 110;
          const x = ox + 15 + rnd() * (430 - w), y = 55 + rnd() * (460 - h);
          g.strokeStyle = 'rgba(185,220,255,0.75)'; g.lineWidth = 2; g.strokeRect(x, y, w, h);
          g.fillStyle = 'rgba(70,110,160,0.18)'; g.fillRect(x, y, w, h);
        }
        // 走线
        g.strokeStyle = 'rgba(215,235,255,0.85)'; g.lineWidth = 2.4;
        for (let k = 0; k < 26; k++) {
          let x = ox + 20 + rnd() * 420, y = 50 + rnd() * 480;
          g.beginPath(); g.moveTo(x, y);
          for (let s = 0; s < 3; s++) {
            if (rnd() > 0.5) x += (rnd() - 0.5) * 220; else y += (rnd() - 0.5) * 180;
            g.lineTo(x, y);
          }
          g.stroke();
        }
        // 过孔
        g.fillStyle = 'rgba(230,245,255,0.95)';
        for (let k = 0; k < 40; k++) { g.beginPath(); g.arc(ox + 20 + rnd() * 430, 50 + rnd() * 480, 2.6, 0, Math.PI * 2); g.fill(); }
      }
    } else {
      g.strokeStyle = 'rgba(140,200,255,0.8)'; g.lineWidth = 2;
      g.beginPath(); for (let x = 0; x < 1024; x += 16) { const y = 300 + Math.sin(x / 60) * 60 + Math.sin(x / 17) * 12; g.lineTo(x, y); } g.stroke();
    }
  });
  return canvasTex(c, { aniso: 8 });
}

export function makeOfficeDesk(scene) {
  // 芯片设计室工位：桌面 + 双屏 + 键盘鼠标 + 图纸册
  const g = new THREE.Group();
  const topY = 0;
  const deskMat = std(0xb9bfc6, 0.5, 0.25);
  g.add(box(1.9, 0.05, 0.95, deskMat, 0, -0.025, 0));
  const leg = std(0x3a4046, 0.4, 0.6);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(box(0.06, 0.72, 0.06, leg, sx * 0.88, -0.36, sz * 0.42));

  const dark = std(0x22272d, 0.45, 0.3);
  const bezel = std(0x15191d, 0.4, 0.4);
  // 双屏显示器
  const screens = [];
  for (const sx of [-1, 1]) {
    const cx = sx * 0.36, cz = -0.30;
    g.add(box(0.18, 0.02, 0.12, dark, cx, 0.01 + topY, cz));       // 底座
    g.add(box(0.04, 0.22, 0.04, dark, cx, 0.12, cz));              // 支架
    const mon = new THREE.Group();
    mon.position.set(cx, 0.42, cz + 0.05);
    mon.add(box(0.62, 0.38, 0.025, bezel, 0, 0, 0));
    const tex = makeMonitorScreenTexture('eda');
    const scr = mesh(new THREE.PlaneGeometry(0.585, 0.335),
      new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 1.05, roughness: 0.3, metalness: 0.0 }),
      0, 0, 0.0135);
    mon.add(scr);
    mon.rotation.y = sx * -0.12;
    g.add(mon);
    screens.push(scr);
  }
  // 键盘 + 鼠标
  g.add(box(0.46, 0.018, 0.16, dark, -0.02, 0.01, 0.20));
  const kc = makeCanvas(256, 96, (gg) => {
    gg.fillStyle = '#2a3037'; gg.fillRect(0, 0, 256, 96);
    gg.fillStyle = '#3d444c';
    for (let r = 0; r < 4; r++) for (let c = 0; c < 14; c++) gg.fillRect(6 + c * 17.6, 6 + r * 21.5, 14, 17);
  });
  const kb = mesh(new THREE.PlaneGeometry(0.44, 0.145), new THREE.MeshStandardMaterial({ map: canvasTex(kc), roughness: 0.6, metalness: 0.1 }), -0.02, 0.0195, 0.20);
  kb.rotation.x = -Math.PI / 2; g.add(kb);
  const mouse = mesh(new THREE.SphereGeometry(0.032, 16, 12), dark, 0.32, 0.018, 0.2);
  mouse.scale.set(0.8, 0.45, 1.3); g.add(mouse);
  // 图纸册
  g.add(box(0.3, 0.012, 0.4, std(0xe2e4e2, 0.8, 0.05), -0.62, 0.008, 0.16));
  g.add(box(0.3, 0.004, 0.4, std(0xf4f4f0, 0.85, 0.0), -0.62, 0.016, 0.16));
  // 桌上笔
  g.add(box(0.012, 0.012, 0.16, std(0x2c3238, 0.5, 0.4), -0.45, 0.01, 0.22));
  scene.add(g);
  return g;
}

export function makeLithoStation() {
  // 光刻机台：分体外壳（留出腔体观察窗）+ 内部承载台（掩模版 + 晶圆）+ 透明玻璃 + 光路柱
  const g = new THREE.Group();
  const paint = std(0xb2bbc4, 0.42, 0.55);
  const dark = std(0x1b2128, 0.4, 0.5);
  const W = 2.2, D = 0.9;
  g.add(box(W, 0.6, D, paint, 0, 1.55, 0));      // 顶带
  g.add(box(W, 0.6, D, paint, 0, 0.25, 0));      // 底带
  g.add(box(0.25, 0.7, D, paint, -0.975, 0.9, 0)); // 左立柱
  g.add(box(0.25, 0.7, D, paint, 0.975, 0.9, 0));  // 右立柱
  g.add(box(1.7, 0.7, 0.12, dark, 0, 0.9, -0.38)); // 腔体背板
  // 腔体内部：承载台 + 掩模 + 晶圆 + 光路柱
  g.add(box(1.5, 0.05, 0.5, std(0x30363d, 0.45, 0.6), 0, 0.575, 0.05));
  const mask = makeMaskPlate(true, 0.3); mask.position.set(-0.28, 0.60, 0.08); g.add(mask);
  const wafer = makeWafer('silicon', 0.19, 0.008); wafer.position.set(0.32, 0.60, 0.08); g.add(wafer);
  g.add(cyl(0.07, 0.07, 0.42, 20, std(0xc0c9d2, 0.25, 1.0), -0.28, 1.04, 0.08));
  // 状态灯 / 顶部光条
  g.add(mesh(new THREE.SphereGeometry(0.022, 10, 8), emissive(0x9cc2ff, 2.2), 0.98, 1.32, 0.47));
  g.add(box(1.2, 0.03, 0.02, emissive(0xcfe2ff, 1.6), 0, 1.72, 0.46));
  // 半透明玻璃观察窗
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xbfd6e6, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.12, clearcoat: 1.0, envMapIntensity: 1.0 });
  g.add(box(1.7, 0.7, 0.01, glass, 0, 0.9, 0.44));
  return g;
}

/* ============================================================
 *  HBM4E 8 层堆叠模组（MR-MUF 包封）+ 晶圆减薄（背磨）工位
 * ============================================================ */
export function makeHbmCube(scale = 1, detail = true) {
  // HBM4E cube：基板 + 12nm base die + 8 层 32Gb DRAM die + 层间 MR-MUF 填充 + 前/右切面 TSV
  const g = new THREE.Group();
  const sub = std(0x1b2a25, 0.5, 0.35);
  const si = std(0x62748d, 0.3, 0.55);
  const si2 = std(0x3c4a62, 0.28, 0.6);
  const muf = std(0x151a21, 0.5, 0.2);
  const mold = std(0x252a31, 0.55, 0.25);
  const gold = std(0xc8a45c, 0.28, 1.0, { envMapIntensity: 1.25 });
  const metal = std(0xd2dbe4, 0.2, 1.0);
  g.add(box(0.74, 0.03, 0.74, sub, 0, 0.015, 0));
  g.add(box(0.64, 0.055, 0.64, si2, 0, 0.0575, 0));
  const y0 = 0.085, dh = 0.036, gap = 0.016;
  for (let i = 0; i < 8; i++) {
    const yc = y0 + i * (dh + gap) + dh / 2;
    g.add(box(0.58, dh, 0.58, i % 2 ? si : si2, 0, yc, 0));
    if (i < 7) {
      const yg = yc + dh / 2 + gap / 2;
      g.add(box(0.585, gap - 0.002, 0.585, muf, 0, yg, 0));
      if (detail) {
        for (let k = 0; k < 9; k++) {
          g.add(box(0.03, gap - 0.004, 0.012, gold, -0.22 + k * 0.055, yg, 0.291));
          g.add(box(0.012, gap - 0.004, 0.03, gold, 0.291, yg, -0.22 + k * 0.055));
        }
      } else {
        g.add(box(0.58, gap - 0.004, 0.012, gold, 0, yg, 0.291));
        g.add(box(0.012, gap - 0.004, 0.58, gold, 0.291, yg, 0));
      }
    }
    if (detail) for (let k = 0; k < 6; k++) g.add(cyl(0.006, 0.006, dh - 0.004, 6, metal, -0.2 + k * 0.08, yc, 0.2915));
  }
  g.add(box(0.58, 0.05, 0.58, mold, 0, y0 + 8 * (dh + gap) + 0.02, 0));
  g.scale.setScalar(scale);
  return g;
}

export function makeThinningStation() {
  // 晶圆减薄（背磨）工位：机座 + 吸盘 + 超薄晶圆 + 门架 + 磨轮主轴 + 冷却液喷嘴
  const g = new THREE.Group();
  const paint = std(0xb2bbc4, 0.42, 0.55);
  const dark = std(0x22282f, 0.45, 0.5);
  const steel = std(0xcfd8e1, 0.22, 1.0);
  g.add(box(1.8, 0.56, 1.2, paint, 0, 0.28, 0));
  g.add(box(1.2, 0.1, 0.5, dark, 0, 0.6, 0.34));
  g.add(cyl(0.24, 0.3, 0.16, 24, dark, 0, 0.64, 0));
  g.add(cyl(0.62, 0.62, 0.05, 48, std(0x3a4149, 0.35, 0.7), 0, 0.745, 0));
  const wafer = makeWafer('silicon', 0.56, 0.012); wafer.position.set(0, 0.776, 0); g.add(wafer);
  g.add(box(0.24, 1.15, 0.24, paint, -0.8, 1.12, -0.46));
  g.add(box(1.9, 0.18, 0.28, paint, -0.02, 1.72, -0.46));
  g.add(box(0.34, 0.42, 0.44, paint, 0.18, 1.42, -0.2));
  g.add(box(0.26, 0.2, 0.5, paint, 0.18, 1.36, -0.12));
  const wheel = new THREE.Group();
  wheel.add(cyl(0.3, 0.3, 0.1, 36, steel, 0, 0, 0));
  wheel.add(cyl(0.305, 0.29, 0.03, 36, std(0x8f99a3, 0.6, 0.8), 0, -0.065, 0));
  for (let k = 0; k < 12; k++) {
    const a = k / 12 * Math.PI * 2;
    const m = box(0.2, 0.012, 0.012, dark, Math.cos(a) * 0.16, -0.083, Math.sin(a) * 0.16);
    m.rotation.y = -a; wheel.add(m);
  }
  wheel.position.set(0.18, 0.88, 0.02);
  g.add(wheel);
  g.add(cyl(0.085, 0.085, 0.32, 20, steel, 0.18, 1.09, 0.02));
  for (const sx of [-1, 1]) {
    const noz = cyl(0.014, 0.014, 0.42, 10, steel, sx * 0.36, 0.93, 0.22);
    noz.rotation.z = sx * 0.5; noz.rotation.x = -0.35; g.add(noz);
    g.add(box(0.05, 0.05, 0.05, dark, sx * 0.44, 0.86, 0.05));
  }
  g.add(mesh(new THREE.SphereGeometry(0.024, 10, 8), emissive(0x9cc2ff, 2.2), 0.9, 1.78, -0.36));
  g.userData.spin = wheel;
  g.userData.wafer = wafer;
  return g;
}

/* ---------------- MLCC（多层陶瓷电容）道具组：12-29 新主线 ---------------- */
export function makeMlccPart(scale = 1, ceramic = 0xa8865c, capColor = 0xbcc4cc) {
  // 单颗 MLCC 贴片：中间米褐陶瓷体，两端银白端头；单位长 1.0 / 宽 0.5 / 高 0.5
  const g = new THREE.Group();
  const body = std(ceramic, 0.55, 0.1);
  const cap = std(capColor, 0.27, 0.95, { envMapIntensity: 1.2 });
  g.add(box(0.70, 0.44, 0.44, body, 0, 0, 0));
  for (const sx of [-1, 1]) {
    g.add(box(0.16, 0.5, 0.5, cap, sx * 0.42, 0, 0));
    g.add(box(0.05, 0.455, 0.455, std(0x9aa2ab, 0.4, 0.8), sx * 0.335, 0, 0));
  }
  g.scale.setScalar(scale);
  return g;
}

export function makeMlccStack(scale = 1) {
  // MLCC 立体剖面：陶瓷介质层 + 镍内电极交替叠层（奇左偶右，交错梳齿），两端 U 形银端头
  const g = new THREE.Group();
  const cerA = std(0xb08e60, 0.55, 0.06);
  const cerB = std(0x987751, 0.58, 0.06);
  const cover = std(0xb89668, 0.5, 0.06);
  const ni = std(0x666d76, 0.3, 0.9, { envMapIntensity: 1.2 });
  const capM = std(0xbcc4cc, 0.28, 0.95, { envMapIntensity: 1.25 });
  const capNi = std(0x8b939b, 0.36, 0.85);

  const Lb = 1.26, W = 0.86, H = 0.64;
  const covT = 0.047, ct = 0.030, et = 0.013, nE = 12;
  const active = (nE + 1) * ct + nE * et;               // 15 陶瓷 + 14 电极
  let y = H / 2 - covT;                                  // 自上而下叠层
  g.add(box(Lb, covT, W, cover, 0, H / 2 - covT / 2, 0));   // 上盖层
  g.add(box(Lb, covT, W, cover, 0, -H / 2 + covT / 2, 0));  // 下盖层
  y = H / 2 - covT;
  let ei = 0;
  for (let i = 0; i < nE + 1; i++) {
    // 陶瓷介质层
    y -= ct / 2;
    g.add(box(Lb, ct, W, i % 2 ? cerB : cerA, 0, y, 0));
    y -= ct / 2;
    if (i < nE) {
      // 镍内电极：偶数层伸向左端，奇数层伸向右端（交错）
      const left = ei % 2 === 0;
      const len = 0.95;
      const cx = left ? -0.155 : 0.155;
      y -= et / 2;
      g.add(box(len, et, W - 0.08, ni, cx, y, 0));
      y -= et / 2;
      ei++;
    }
  }
  // 两端 U 形端头电极（端面 + 上下翻边），内衬一圈镍阻挡层
  for (const sx of [-1, 1]) {
    g.add(box(0.16, H + 0.022, W + 0.022, capM, sx * (Lb / 2 + 0.08), 0, 0));
    g.add(box(0.05, H + 0.026, W + 0.026, capNi, sx * (Lb / 2 + 0.025), 0, 0));
    for (const sy of [-1, 1]) {
      g.add(box(0.30, 0.034, W + 0.022, capM, sx * (Lb / 2 - 0.07), sy * (H / 2 + 0.017), 0));
      g.add(box(0.05, 0.038, W + 0.026, capNi, sx * (Lb / 2 + 0.025), sy * (H / 2 + 0.019), 0));
    }
  }
  g.scale.setScalar(scale);
  return g;
}

export function makeMlccReel(radius = 0.36, width = 0.17) {
  // SMT 编带卷盘：两片法兰盘 + 轴毂 + 缠绕的编带层
  const g = new THREE.Group();
  const flange = std(0xcdd5dc, 0.42, 0.25);
  const wound = std(0x9aa4ad, 0.5, 0.2);
  const hub = std(0x39414a, 0.5, 0.3);
  for (const sz of [-1, 1]) {
    const f = cyl(radius, radius, 0.016, 40, flange, 0, 0, sz * width / 2);
    f.rotation.x = Math.PI / 2; g.add(f);
    const hubD = cyl(0.10, 0.10, 0.03, 20, hub, 0, 0, sz * (width / 2 + 0.012));
    hubD.rotation.x = Math.PI / 2; g.add(hubD);
  }
  const w = cyl(radius - 0.035, radius - 0.035, width - 0.03, 36, wound, 0, 0, 0);
  w.rotation.x = Math.PI / 2; g.add(w);
  for (let k = 0; k < 5; k++) {                        // 缠绕层纹理
    const ring = cyl(radius - 0.02 - k * 0.008, radius - 0.02 - k * 0.008, 0.006, 36, std(0x77818a, 0.5, 0.25), 0, 0, -width / 2 + 0.05 + k * 0.018);
    ring.rotation.x = Math.PI / 2; g.add(ring);
  }
  // 法兰上三根辐条（透出卷盘转动）
  for (const sz of [-1, 1]) for (let k = 0; k < 3; k++) {
    const a = k / 3 * Math.PI * 2;
    const s = box(radius * 0.72, 0.03, 0.012, std(0x8e98a2, 0.45, 0.3), Math.cos(a) * radius * 0.36, Math.sin(a) * radius * 0.36, sz * (width / 2 + 0.012));
    s.rotation.z = a; g.add(s);
  }
  return g;
}

export function makeCarrierTape(len = 1.5, n = 12, pitch = 0.125) {
  // 载带：浅灰带 + 下凹口袋 + 每袋一颗 MLCC + 一侧链轮孔；局部坐标从 x=0 起沿 +x
  const g = new THREE.Group();
  const tape = std(0xd2d9df, 0.45, 0.12);
  const pocket = std(0x2b3239, 0.55, 0.15);
  const hole = std(0x0d1116, 0.7, 0.1);
  g.add(box(len, 0.008, 0.17, tape, len / 2, 0.004, 0));
  g.userData.parts = [];
  for (let i = 0; i < n; i++) {
    const cx = pitch * 0.75 + i * pitch;
    g.add(box(pitch * 0.74, 0.006, 0.105, pocket, cx, 0.009, 0.012));
    const p = makeMlccPart(0.095); p.position.set(cx, 0.026, 0.012); g.add(p); g.userData.parts.push(p);
    g.add(cyl(0.013, 0.013, 0.006, 10, hole, cx, 0.009, -0.062));
  }
  return g;
}

export function makeMlccFeeder() {
  // 台面供料器：底座 + 两侧导轨 + 链轮齿轮 + 剥离盖带小卷
  const g = new THREE.Group();
  const paint = std(0xaeb8c1, 0.42, 0.55);
  const dark = std(0x22282f, 0.45, 0.5);
  const steel = std(0xcfd8e1, 0.22, 1.0);
  g.add(box(0.52, 0.12, 0.32, paint, 0, 0.06, 0));
  for (const sz of [-1, 1]) g.add(box(0.56, 0.05, 0.03, dark, 0, 0.135, sz * 0.105));
  const sprocket = new THREE.Group();
  sprocket.add(cyl(0.055, 0.055, 0.028, 18, steel, 0, 0, 0));
  for (let k = 0; k < 10; k++) {
    const a = k / 10 * Math.PI * 2;
    const t = box(0.02, 0.02, 0.024, steel, Math.cos(a) * 0.062, Math.sin(a) * 0.062, 0);
    t.rotation.z = a; sprocket.add(t);
  }
  sprocket.rotation.x = Math.PI / 2; sprocket.position.set(0.2, 0.165, -0.062);
  g.add(sprocket); g.userData.sprocket = sprocket;
  const roll = cyl(0.07, 0.07, 0.14, 20, std(0x8f99a3, 0.5, 0.4), -0.16, 0.22, 0.06);
  roll.rotation.x = Math.PI / 2; g.add(roll);
  g.add(box(0.05, 0.22, 0.05, paint, -0.16, 0.11, 0.06));
  g.add(mesh(new THREE.SphereGeometry(0.016, 8, 8), emissive(0x9cc2ff, 2.2), 0.21, 0.09, 0.17));
  return g;
}

/* ---------------- 硅光芯片道具组：12-30 新主线 ---------------- */
export function makePhotonicsStack() {
  // SOI 硅光剖面：Si 衬底 / BOX 埋氧 / Si 器件层（光栅耦合器 + 渐窄波导 + 微环 + 锗探测器）/ SiN 波导层 / 金属电极 + 对准光栅的光纤
  const g = new THREE.Group();
  const siSub = std(0x707b88, 0.4, 0.85);
  const boxOx = phys(0x17323f, { roughness: 0.16, metalness: 0.3, clearcoat: 0.85, clearcoatRoughness: 0.1, envMapIntensity: 1.1 });
  const siDev = std(0xa9b6c4, 0.26, 0.88, { envMapIntensity: 1.25 });
  const groove = std(0x27323e, 0.45, 0.4);
  const sinM = std(0x8fa9c4, 0.28, 0.75, { envMapIntensity: 1.2 });
  const geM = std(0x5d6874, 0.28, 0.8, { envMapIntensity: 1.15 });
  const al = std(0xd3dae2, 0.22, 0.98, { envMapIntensity: 1.3 });
  const gold = std(0xc8a45c, 0.3, 1.0, { envMapIntensity: 1.2 });
  const glow = emissive(0xa6d8ff, 1.4);

  // 1) Si 衬底 / 2) BOX 埋氧层 / 3) Si 器件层 slab（前切面 z=0.30，纵深 0.72，中心 z=-0.06）
  g.add(box(1.9, 0.34, 0.72, siSub, 0, -0.35, -0.06));
  g.add(box(1.9, 0.18, 0.72, boxOx, 0, -0.09, -0.06));
  g.add(box(1.9, 0.055, 0.72, siDev, 0, 0.0275, -0.06));

  // 4) 光栅耦合器：宽衬底台（x -0.90..-0.54，z 0..0.24）+ 10 条刻蚀沟槽
  g.add(box(0.36, 0.035, 0.24, siDev, -0.72, 0.0725, 0.12));
  for (let k = 0; k < 10; k++) g.add(box(0.013, 0.011, 0.24, groove, -0.876 + k * 0.032, 0.0885, 0.12));

  // 5) 两级锥形过渡 → 脊形波导（x -0.34..0.32，z 0.0925..0.1475）
  g.add(box(0.12, 0.075, 0.17, siDev, -0.50, 0.0925, 0.12));
  g.add(box(0.10, 0.075, 0.11, siDev, -0.39, 0.0925, 0.12));
  g.add(box(0.66, 0.075, 0.055, siDev, -0.01, 0.0925, 0.12));

  // 6) 微环谐振器（贴着总线波导 -z 侧）+ 两根金属微加热电极条
  const ring = mesh(new THREE.TorusGeometry(0.10, 0.018, 12, 72), siDev, -0.08, 0.100, -0.028);
  ring.rotation.x = Math.PI / 2; g.add(ring);
  g.add(box(0.055, 0.010, 0.045, gold, -0.16, 0.137, -0.10));
  g.add(box(0.055, 0.010, 0.045, gold, 0.00, 0.137, -0.10));

  // 7) SiN 氮化硅波导层（低损耗，另一层布线，位于主通道后侧）
  g.add(box(1.50, 0.05, 0.06, sinM, -0.10, 0.20, -0.20));
  g.add(box(0.90, 0.05, 0.06, sinM, 0.02, 0.20, -0.31));

  // 8) 锗光电探测器（外延在 Si 上，x 0.30..0.56）+ 顶部两块金属电极 + 引线 + 金焊盘
  g.add(box(0.26, 0.19, 0.20, geM, 0.43, 0.15, 0.12));
  g.add(box(0.26, 0.010, 0.20, std(0x8a95a3, 0.25, 0.85), 0.43, 0.245, 0.12));
  g.add(box(0.06, 0.02, 0.15, al, 0.355, 0.255, 0.12));
  g.add(box(0.06, 0.02, 0.15, al, 0.505, 0.255, 0.12));
  g.add(box(0.17, 0.018, 0.045, al, 0.615, 0.256, 0.12));
  g.add(box(0.10, 0.012, 0.11, gold, 0.70, 0.270, 0.12));

  // 9) 波导里的一线光（沿脊形波导顶面，读作“光被导进探测器”）
  g.add(box(0.90, 0.006, 0.012, glow, -0.16, 0.132, 0.12));

  // 10) 倾斜光纤（对准光栅）+ 金属夹持环 + 极淡的光束锥
  const fiber = new THREE.Group();
  const clad = phys(0xd8e6ef, { roughness: 0.1, metalness: 0.0, transparent: true, opacity: 0.45, clearcoat: 1.0, clearcoatRoughness: 0.05, envMapIntensity: 1.3 });
  const coreM = emissive(0xbfe3ff, 0.8);
  const FL = 0.62;
  fiber.add(cyl(0.048, 0.048, FL, 24, clad, 0, FL / 2, 0));
  fiber.add(cyl(0.013, 0.013, FL + 0.006, 12, coreM, 0, FL / 2, 0));
  fiber.add(cyl(0.016, 0.016, 0.006, 12, emissive(0xd9f0ff, 2.2), 0, 0.003, 0));
  fiber.add(cyl(0.058, 0.058, 0.07, 20, std(0xc7d0da, 0.25, 0.95), 0, 0.20, 0));
  fiber.position.set(-0.72, 0.17, 0.12); fiber.rotation.z = -0.24; g.add(fiber);
  const beam = mesh(new THREE.ConeGeometry(0.052, 0.085, 20, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.15, side: THREE.DoubleSide, depthWrite: false }), -0.72, 0.131, 0.12);
  g.add(beam);

  g.userData.glow = glow;
  g.userData.coreMat = coreM;
  return g;
}

export function makeOpticalModule() {
  // 1.6T 硅光光模块（OSFP 风格）：金属壳 + 后段鳍片顶盖 + 前段剖开（硅光 PIC / CW 激光器 / 玻璃光纤阵列）+ MPO 插头 + 8 芯光纤带
  const g = new THREE.Group();
  const shell = std(0xb4bec9, 0.34, 0.75, { envMapIntensity: 1.2 });
  const dark = std(0x1d2329, 0.5, 0.4);
  const steel = std(0xcfd8e1, 0.22, 1.0);
  const aqua = std(0x7fc6d0, 0.42, 0.12);
  const glass = phys(0xcfe2ec, { roughness: 0.1, metalness: 0.05, transparent: true, opacity: 0.55, clearcoat: 1.0 });
  const gold = std(0xc8a45c, 0.3, 1.0);
  const glow = emissive(0x7fc0e8, 0.62);
  const L = 1.0, W = 0.36, H = 0.15;
  // 底壳 + 侧壁 + 前面板
  g.add(box(L, 0.022, W, shell, 0, 0.011, 0));
  // 侧壁：后段全高，前段剖开只留矮唇边（露出内部 PIC / 光纤阵列）
  for (const sz of [-1, 1]) {
    g.add(box(0.46, H, 0.018, shell, -0.27, H / 2, sz * (W / 2 - 0.009)));
    g.add(box(0.54, 0.030, 0.018, shell, 0.23, 0.015, sz * (W / 2 - 0.009)));
  }
  g.add(box(0.02, H, W, shell, L / 2, H / 2, 0));
  // 后段顶盖（+ 散热鳍片）；前段剖开露内部
  g.add(box(0.46, 0.018, W, shell, -0.27, H + 0.004, 0));
  for (let k = 0; k < 9; k++) g.add(box(0.44, 0.038, 0.012, steel, -0.27, H + 0.028, -0.14 + k * 0.035));
  // 内部载板
  g.add(box(0.46, 0.012, 0.30, pcbMaterial(0x1c3a33), 0.24, 0.028, 0));
  // 硅光 PIC（深色 die + 4 条发光线 = 波导里的光）
  g.add(box(0.24, 0.02, 0.21, std(0x27313d, 0.22, 0.6), 0.19, 0.046, 0));
  for (let k = 0; k < 4; k++) g.add(box(0.20, 0.003, 0.005, glow, 0.19, 0.058, -0.06 + k * 0.04));
  // CW 激光器 die + 金电极
  g.add(box(0.12, 0.05, 0.09, std(0x394652, 0.3, 0.7), 0.02, 0.060, -0.01));
  g.add(box(0.10, 0.008, 0.05, gold, 0.02, 0.089, -0.01));
  // 玻璃光纤阵列块（FAU）+ 8 芯光纤 + 光纤带护套 + MPO 插头
  g.add(box(0.12, 0.05, 0.21, glass, 0.37, 0.050, 0));
  const fibM = std(0x5fb9c6, 0.45, 0.05);
  for (let k = 0; k < 8; k++) {
    const z = -0.0665 + k * 0.019;
    const fb = cyl(0.0046, 0.0046, 0.66, 8, fibM, 0.77, 0.076, z);
    fb.rotation.z = Math.PI / 2; g.add(fb);
  }
  g.add(box(0.60, 0.004, 0.155, std(0x6dbbc6, 0.42, 0.1), 0.78, 0.0645, 0));
  g.add(box(0.12, 0.092, 0.19, std(0x2e6fa3, 0.42, 0.2), 0.555, 0.060, 0));
  g.add(box(0.05, 0.060, 0.15, std(0x9fd3e0, 0.4, 0.15), 0.635, 0.060, 0));
  // 前面板 MPO 口（黑）
  g.add(box(0.012, 0.07, 0.16, dark, L / 2 + 0.008, H / 2, 0));
  g.userData.glow = glow;
  return g;
}
