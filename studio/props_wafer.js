// props_wafer.js —— 2027-01-01「12 英寸大硅片」专场道具（独立模块，保持 props.js 与上游一致）
// 导出：makeIngot / makeCzFurnace / makeWireSaw / makePolishStation / makeEpiStack / makeWaferCassette
// 依赖：kit.js 基础几何与材质工厂、props.js 的 makeWafer（片盒内晶圆复用同一片贴图）
import { THREE, makeCanvas, canvasTex, mesh, box, cyl, tubeBetween, std, phys, emissive } from './kit.js';
import { makeWafer } from './props.js';

/* ============================================================
 *  2027-01-01  12 英寸大硅片：单晶硅棒 / 直拉单晶炉剖面 / 多线切割 / 抛光 / 外延片剖面 / 晶圆片盒
 * ============================================================ */
function siMirrorMat() {
  return new THREE.MeshPhysicalMaterial({ color: 0xe2e9f0, roughness: 0.17, metalness: 0.78, clearcoat: 0.6, clearcoatRoughness: 0.08, envMapIntensity: 1.9 });
}

/** 12 英寸单晶硅棒（竖直，尾锥底在 y=0，向上：尾锥 0.20 + 等径 1.20 + 放肩 0.24 + 细颈 0.22，总高 1.86，半径 0.30） */
export function makeIngot() {
  const g = new THREE.Group();
  const si = siMirrorMat();
  g.add(cyl(0.30, 0.07, 0.20, 48, si, 0, 0.10, 0));     // 尾锥
  g.add(cyl(0.30, 0.30, 1.20, 48, si, 0, 0.80, 0));     // 等径段
  g.add(cyl(0.075, 0.30, 0.24, 48, si, 0, 1.52, 0));    // 放肩
  g.add(cyl(0.042, 0.075, 0.22, 24, si, 0, 1.75, 0));   // 细颈
  g.userData.height = 1.86;
  g.userData.radius = 0.30;
  return g;
}

/** 直拉法（CZ）单晶炉剖面（炉底局部 y=0 在地面，正面 +z 开口 80°）：外壳 / 保温层 / 石英坩埚 / 硅熔体 / 提拉中的 12 英寸硅棒 / 上部提拉室 */
export function makeCzFurnace() {
  const g = new THREE.Group();
  const steel = std(0x9ca7b2, 0.34, 0.78), shell = std(0x8e99a4, 0.36, 0.72, { side: THREE.DoubleSide });
  const inner = std(0x4f5965, 0.5, 0.6, { side: THREE.DoubleSide });
  const dark = std(0x2b3239, 0.45, 0.55);
  // 机座 + 下法兰
  g.add(box(2.30, 0.30, 2.05, dark, 0, 0.15, 0));
  g.add(cyl(0.98, 0.98, 0.06, 48, steel, 0, 0.33, 0));
  // 炉体（正面开口 80°）
  const TH0 = 0.70, THL = Math.PI * 2 - 1.40;
  const wallG = new THREE.CylinderGeometry(0.86, 0.86, 1.55, 48, 1, true, TH0, THL);
  g.add(mesh(wallG, shell, 0, 0.36 + 0.775, 0));
  const innerG = new THREE.CylinderGeometry(0.78, 0.78, 1.50, 48, 1, true, TH0, THL);
  g.add(mesh(innerG, inner, 0, 0.36 + 0.75, 0));
  // 顶环 + 侧立柱（封边）
  const rim = mesh(new THREE.TorusGeometry(0.84, 0.045, 10, 52), steel, 0, 1.90, 0); rim.rotation.x = Math.PI / 2; g.add(rim);
  for (const sx of [-0.86, 0.86]) {
    g.add(box(0.05, 1.55, 0.05, steel, sx * Math.sin(0.70) * 1.0, 1.135, 0.86 * Math.cos(0.70) * 1.0));
  }
  // 底座托盘 + 石英坩埚 + 硅熔体
  g.add(cyl(0.56, 0.62, 0.20, 36, dark, 0, 0.45, 0));
  const quartz = phys(0xdde3e8, { roughness: 0.28, metalness: 0.0, transparent: true, opacity: 0.58, clearcoat: 0.6, side: THREE.DoubleSide });
  g.add(mesh(new THREE.CylinderGeometry(0.48, 0.40, 0.42, 40, 1, true), quartz, 0, 0.55 + 0.21, 0));
  g.add(cyl(0.40, 0.40, 0.03, 36, quartz, 0, 0.555, 0));
  const meltMat = new THREE.MeshStandardMaterial({ color: 0x3a1a08, emissive: 0xff6416, emissiveIntensity: 0.92, roughness: 0.34, metalness: 0.05 });
  g.add(cyl(0.440, 0.365, 0.30, 36, meltMat, 0, 0.70, 0));
  const mc = makeCanvas(256, 256, (gg) => {
    const rg = gg.createRadialGradient(118, 110, 8, 128, 128, 128);
    rg.addColorStop(0.0, '#ffeec0'); rg.addColorStop(0.30, '#ffab3d'); rg.addColorStop(0.60, '#f4721a'); rg.addColorStop(0.86, '#c84c0c'); rg.addColorStop(1.0, '#8a2f06');
    gg.fillStyle = rg; gg.fillRect(0, 0, 256, 256);
  });
  const meltTex = canvasTex(mc);
  const surfMat = new THREE.MeshStandardMaterial({ color: 0x2a1206, emissive: 0xffffff, emissiveMap: meltTex, emissiveIntensity: 1.05, roughness: 0.38, metalness: 0.05 });
  g.add(cyl(0.443, 0.443, 0.014, 40, surfMat, 0, 0.852, 0));
  const rimGlow = mesh(new THREE.TorusGeometry(0.415, 0.012, 8, 44), emissive(0xff9a3a, 1.5), 0, 0.860, 0); rimGlow.rotation.x = Math.PI / 2; g.add(rimGlow);
  // 提拉中的 12 英寸硅棒（尾锥底 = 熔体液面 y0.858；随动画缓慢上升 + 旋转）
  const ingot = makeIngot();
  ingot.position.set(0, 0.858, 0);
  g.add(ingot);
  const men = mesh(new THREE.TorusGeometry(0.302, 0.016, 8, 44), emissive(0xffc070, 2.1), 0, 0.864, 0); men.rotation.x = Math.PI / 2; g.add(men);
  // 上部提拉室（副室，开口与炉体一致）+ 提拉杆 + 籽晶夹
  g.add(mesh(new THREE.CylinderGeometry(0.46, 0.46, 1.05, 36, 1, true, TH0 + 0.18, THL - 0.36), std(0xa8b3be, 0.32, 0.8, { side: THREE.DoubleSide }), 0, 1.90 + 0.525, 0));
  const topR = mesh(new THREE.TorusGeometry(0.46, 0.03, 8, 40), steel, 0, 2.95, 0); topR.rotation.x = Math.PI / 2; g.add(topR);
  g.add(cyl(0.032, 0.032, 0.55, 16, steel, 0, 3.18, 0));
  g.add(cyl(0.075, 0.06, 0.14, 20, steel, 0, 2.93, 0));
  // 侧面：控制柜（带小屏）+ 真空泵箱
  g.add(box(0.55, 0.95, 0.50, std(0x9aa4ae, 0.42, 0.55), 1.42, 0.78, 0.10));
  g.add(box(0.36, 0.20, 0.012, std(0x0e141a, 0.2, 0.5), 1.42, 1.02, 0.36));
  g.add(box(0.30, 0.02, 0.01, emissive(0x9cc4ff, 1.5), 1.42, 1.10, 0.368));
  g.add(cyl(0.20, 0.20, 0.62, 24, std(0x7b8590, 0.4, 0.7), -1.35, 0.52, 0.15));
  g.userData.ingot = ingot;
  g.userData.melt = meltMat;
  g.userData.surf = surfMat;
  return g;
}

/** 多线切割工位（局部 y=0 在地面）：左右导轮 + 9 根张紧金刚线 + 沿 z 轴横卧的 12 英寸硅锭（后端整锭 + 前段 8 片薄片） */
export function makeWireSaw() {
  const g = new THREE.Group();
  const si = siMirrorMat();
  const steel = std(0xc3ccd6, 0.24, 0.92), dark = std(0x2b3239, 0.45, 0.55), paint = std(0x9aa4ae, 0.42, 0.55);
  g.add(box(1.95, 0.30, 1.85, dark, 0, 0.15, -0.05));
  g.add(box(1.85, 0.06, 1.75, paint, 0, 0.33, -0.05));
  const cy = 0.86, R = 0.27;
  // V 型托架 ×2
  for (const sz of [-0.42, 0.42]) {
    g.add(box(0.74, 0.22, 0.14, paint, 0, 0.47, sz));
    for (const sx of [-1, 1]) { const c = box(0.34, 0.05, 0.14, std(0x1c2126, 0.8, 0.1), sx * 0.17, 0.60, sz); c.rotation.z = -sx * 0.62; g.add(c); }
  }
  // 硅锭沿 z 轴：后端未切整锭 + 前段 8 片薄片（间隙 0.135）
  const stub = mesh(new THREE.CylinderGeometry(R, R, 0.62, 48), si, 0, cy, -0.78); stub.rotation.x = Math.PI / 2; g.add(stub);
  for (let i = 0; i < 8; i++) {
    const z = -0.335 + i * 0.135;
    const slab = mesh(new THREE.CylinderGeometry(R, R, 0.050, 48), si, 0, cy, z); slab.rotation.x = Math.PI / 2; g.add(slab);
  }
  // 左右导轮（沿 z）+ 9 根金刚线（沿 x，位于每道切缝）
  for (const sx of [-0.82, 0.82]) {
    const roll = mesh(new THREE.CylinderGeometry(0.105, 0.105, 1.62, 28), steel, sx, cy, -0.05); roll.rotation.x = Math.PI / 2; g.add(roll);
    g.add(box(0.16, 0.52, 0.20, paint, sx, 0.60, -0.05));
  }
  for (let i = 0; i < 9; i++) {
    const z = -0.4025 + i * 0.135;
    const w = mesh(new THREE.CylinderGeometry(0.0075, 0.0075, 1.64, 8), emissive(0xdde8f3, 0.85));
    w.rotation.z = Math.PI / 2; w.position.set(0, cy, z); g.add(w);
  }
  // 冷却液喷管（蓝）
  for (const sx of [-1, 1]) {
    g.add(tubeBetween(new THREE.Vector3(sx * 0.95, 0.38, 0.30), new THREE.Vector3(sx * 0.92, 1.16, 0.30), 0.024, 0.024, std(0x5c8fb0, 0.4, 0.3), 12));
    g.add(tubeBetween(new THREE.Vector3(sx * 0.92, 1.16, 0.30), new THREE.Vector3(sx * 0.55, 1.10, 0.30), 0.022, 0.022, std(0x5c8fb0, 0.4, 0.3), 12));
  }
  return g;
}

/** 化学机械抛光工位（局部 y=0 在地面）：抛光垫转盘 + 抛光垫沟槽 + 12 英寸抛光片 + 抛光头 + 浆料管 */
export function makePolishStation() {
  const g = new THREE.Group();
  const dark = std(0x2b3239, 0.45, 0.55), steel = std(0xc3ccd6, 0.24, 0.92), paint = std(0x9aa4ae, 0.42, 0.55);
  g.add(box(1.35, 0.30, 1.30, dark, 0, 0.15, 0));
  g.add(cyl(0.50, 0.54, 0.10, 48, std(0x3d434b, 0.5, 0.6), 0, 0.35, 0));
  const platen = cyl(0.45, 0.45, 0.06, 48, std(0x39444f, 0.55, 0.45), 0, 0.43, 0);
  g.add(platen);
  const pad = cyl(0.43, 0.43, 0.014, 48, std(0x8a7c68, 0.88, 0.06), 0, 0.467, 0); g.add(pad);
  for (const rr of [0.16, 0.26, 0.35]) { const t = mesh(new THREE.TorusGeometry(rr, 0.006, 6, 48), std(0x5a5040, 0.8, 0.1), 0, 0.476, 0); t.rotation.x = Math.PI / 2; g.add(t); }
  // 修整盘（conditioner）：小钢盘 + 摆臂
  g.add(cyl(0.085, 0.085, 0.020, 24, std(0xb8c2cc, 0.35, 0.9), 0.295, 0.487, 0.165));
  g.add(tubeBetween(new THREE.Vector3(0.30, 0.50, 0.165), new THREE.Vector3(0.62, 0.66, 0.34), 0.022, 0.022, paint, 12));
  g.add(box(0.10, 0.16, 0.10, dark, 0.62, 0.60, 0.34));
  // 抛光头（压着一片 12 英寸抛光片）
  const head = new THREE.Group();
  const wf = makeWafer('plain', 0.235, 0.010); wf.position.y = 0.010; head.add(wf);
  head.add(cyl(0.245, 0.245, 0.13, 44, steel, 0, 0.085, 0));
  const ring = mesh(new THREE.TorusGeometry(0.245, 0.020, 8, 44), std(0x7d8792, 0.4, 0.8), 0, 0.030, 0); ring.rotation.x = Math.PI / 2; head.add(ring);
  head.add(cyl(0.05, 0.05, 0.50, 18, steel, 0, 0.40, 0));
  head.add(box(0.24, 0.09, 0.24, paint, 0, 0.68, 0));
  head.add(cyl(0.075, 0.075, 0.06, 20, std(0x2b3239, 0.5, 0.6), 0, 0.745, 0));
  head.position.set(0.02, 0.478, 0.0); g.add(head);
  // 浆料管 + 滴落浆料
  g.add(tubeBetween(new THREE.Vector3(-0.62, 0.55, -0.42), new THREE.Vector3(-0.30, 0.66, -0.22), 0.028, 0.028, std(0x9aa4ae, 0.4, 0.7), 12));
  g.add(tubeBetween(new THREE.Vector3(-0.30, 0.66, -0.22), new THREE.Vector3(-0.18, 0.62, -0.16), 0.018, 0.018, std(0x9aa4ae, 0.4, 0.7), 10));
  const slurry = phys(0xd9e9f4, { roughness: 0.15, metalness: 0.0, transparent: true, opacity: 0.72, clearcoat: 0.8 });
  g.add(cyl(0.016, 0.012, 0.13, 10, slurry, -0.18, 0.545, -0.16));
  g.add(cyl(0.085, 0.105, 0.006, 24, slurry, -0.16, 0.478, -0.13));
  g.userData.head = head; g.userData.platen = platen; g.userData.pad = pad;
  return g;
}

/** 12 英寸外延片剖面放大块（底边 y=0）：Si 衬底 + 埋层 + 外延层 + 器件层（表面周期性线条） */
export function makeEpiStack() {
  const g = new THREE.Group();
  const W = 0.96, D = 0.52;
  const si = siMirrorMat();
  // 背面氧化层 + Si 衬底
  const sub = new THREE.MeshStandardMaterial({ color: 0x6f8092, metalness: 0.75, roughness: 0.28, envMapIntensity: 1.1 });
  g.add(box(W, 0.014, D, std(0x6f7a86, 0.4, 0.6), 0, 0.007, 0));
  g.add(box(W, 0.30, D, sub, 0, 0.014 + 0.15, 0));
  // 埋层（buffer）
  g.add(box(W, 0.036, D, std(0x35495c, 0.34, 0.65), 0, 0.332, 0));
  // 外延层（淡青灰、镜面感）
  const epiMat = new THREE.MeshPhysicalMaterial({ color: 0xc2dbe6, roughness: 0.18, metalness: 0.36, clearcoat: 0.65, clearcoatRoughness: 0.1, envMapIntensity: 1.4 });
  g.add(box(W, 0.072, D, epiMat, 0, 0.386, 0));
  g.add(box(W + 0.004, 0.005, D + 0.004, std(0x7f97a8, 0.3, 0.6), 0, 0.372, 0));
  g.add(box(W + 0.004, 0.004, D + 0.004, std(0xd2e4ec, 0.25, 0.5), 0, 0.408, 0));
  // 顶层器件层（深色硬掩模 / 图形层）+ 表面周期线条
  g.add(box(W, 0.026, D, std(0x222c37, 0.42, 0.5), 0, 0.443, 0));
  for (let k = 0; k < 12; k++) {
    const x = -0.44 + k * 0.08;
    g.add(box(0.042, 0.022, 0.008, std(0x9fb4c4, 0.3, 0.7), x, 0.444, D / 2 + 0.002));
    g.add(box(0.032, 0.005, D * 0.90, std(0xbfd3e0, 0.3, 0.6), x, 0.458, 0));
  }
  return g;
}

/** 12 英寸晶圆片盒（开放式晶圆舟，13 片竖插镜面抛光片；底 y=0） */
export function makeWaferCassette({ n = 13, r = 0.40, pitch = 0.036, kind = 'plain' } = {}) {
  const g = new THREE.Group();
  const paint = std(0xb4bec7, 0.4, 0.6), dark = std(0x232930, 0.5, 0.45), steel = std(0xcfd8e1, 0.24, 0.95);
  const len = (n - 1) * pitch;
  g.add(box(0.94, 0.05, len + 0.20, paint, 0, 0.025, 0));
  g.add(box(0.90, 0.02, len + 0.14, dark, 0, 0.058, 0));
  for (const sx of [-0.45, 0.45]) for (const sz of [-1, 1]) {
    g.add(box(0.045, 0.44, 0.045, paint, sx, 0.25, sz * (len / 2 + 0.075)));
  }
  for (const sz of [-1, 1]) g.add(box(0.94, 0.035, 0.05, paint, 0, 0.485, sz * (len / 2 + 0.075)));
  const bar = mesh(new THREE.CylinderGeometry(0.020, 0.020, len + 0.22, 14), steel, 0, 0.515, 0); bar.rotation.x = Math.PI / 2; g.add(bar);
  // 只生成一片晶圆（贴图/几何复用），其余 clone，避免重复生成 2048² 贴图拖慢渲染
  const proto = makeWafer(kind, r, 0.008);
  for (let i = 0; i < n; i++) {
    const w = i === 0 ? proto : proto.clone();
    w.rotation.x = Math.PI / 2;
    w.position.set(0, 0.066 + r, (i - (n - 1) / 2) * pitch);
    g.add(w);
  }
  return g;
}
