// props_euv.js —— 2027-01-02「High-NA EUV」专场道具（独立模块，保持 props.js 与上游一致）
// 导出：makeFoup / makeHighNaScanner / makeHighNaOptics / makeDramArray
// 依赖：kit.js 基础几何与材质工厂、props.js 的 makeWafer
import { THREE, makeCanvas, canvasTex, mesh, box, cyl, roundedPlate, tubeBetween, std, phys, emissive } from './kit.js';
import { makeWafer } from './props.js';

export function makeFoup() {
  // FOUP：半透明罩壳 + 正面暗窗 + 11 片 12 英寸晶圆薄片（无贴图）
  const g = new THREE.Group();
  const shell = phys(0xa9c0d0, { roughness: 0.14, metalness: 0.05, transparent: true, opacity: 0.30, clearcoat: 1.0, envMapIntensity: 1.1 });
  const paint = std(0xb6bfc8, 0.42, 0.55);
  const dark = std(0x1a2027, 0.5, 0.4);
  const waferM = std(0xd4dde7, 0.22, 0.95, { envMapIntensity: 1.3 });
  g.add(box(0.42, 0.44, 0.44, shell, 0, 0.22, 0));
  g.add(box(0.34, 0.30, 0.012, dark, 0, 0.22, 0.222));
  g.add(box(0.42, 0.03, 0.44, paint, 0, 0.455, 0));
  g.add(box(0.20, 0.03, 0.10, dark, 0, 0.485, 0));
  for (let k = 0; k < 11; k++) g.add(cyl(0.155, 0.155, 0.006, 28, waferM, 0, 0.055 + k * 0.034, 0.01));
  return g;
}

export function makeHighNaScanner() {
  // High-NA EUV 扫描机：下部装载模块（左右 FOUP 装载口 + 中央装载互锁腔狭缝）+ 上部曝光模块 + 顶部机组 + 机械手托片
  const g = new THREE.Group();
  const paint = std(0x9ba6b1, 0.44, 0.5, { envMapIntensity: 1.05 });
  const paint2 = std(0x8a95a1, 0.46, 0.55, { envMapIntensity: 1.05 });
  const paint3 = std(0xa8b2bc, 0.41, 0.45, { envMapIntensity: 1.05 });
  const dark = std(0x232a32, 0.5, 0.45);
  const panel = std(0x1b222a, 0.42, 0.5);
  const steel = std(0xcfd8e1, 0.24, 1.0, { envMapIntensity: 1.25 });
  const slotGlow = new THREE.MeshStandardMaterial({ color: 0x14121f, emissive: 0xd9ccff, emissiveIntensity: 0.55, roughness: 0.5 });
  const windowGlow = new THREE.MeshStandardMaterial({ color: 0x141620, emissive: 0xcfc4ff, emissiveIntensity: 0.7, roughness: 0.5 });

  // 底座 / 下装载模块 / 上曝光模块 / 顶部机组
  g.add(box(2.44, 0.12, 1.60, std(0x2c333b, 0.5, 0.5), 0, 0.06, 0.04));
  g.add(box(2.16, 0.90, 1.36, paint, 0, 0.57, 0));
  g.add(box(2.10, 1.28, 1.30, paint2, 0, 1.66, -0.02));
  g.add(box(1.56, 0.24, 1.02, std(0x7a8591, 0.46, 0.55), -0.12, 2.42, -0.06));
  g.add(box(0.40, 0.15, 0.40, dark, 0.72, 2.375, -0.12));
  g.add(cyl(0.045, 0.045, 0.34, 16, steel, -0.62, 2.70, -0.34));
  g.add(cyl(0.045, 0.045, 0.34, 16, steel, -0.34, 2.70, -0.34));

  // 下部正面：左右 FOUP 装载口
  const fz = 0.682;
  for (const sx of [-1, 1]) {
    g.add(box(0.56, 0.035, 0.52, steel, sx * 0.70, 0.50, 0.92));
    const f = makeFoup(); f.position.set(sx * 0.70, 0.518, 0.92); g.add(f);
    g.add(box(0.54, 0.10, 0.02, panel, sx * 0.70, 0.40, fz));
  }
  // 中央装载互锁腔舱门：浅色门板 + 门框 + 暗色狭缝 + 淡紫白微光
  g.add(box(0.58, 0.60, 0.02, paint3, 0, 0.60, fz - 0.002));
  g.add(box(0.60, 0.022, 0.03, paint2, 0, 0.915, fz));
  g.add(box(0.60, 0.022, 0.03, paint2, 0, 0.285, fz));
  g.add(box(0.022, 0.65, 0.03, paint2, -0.30, 0.60, fz));
  g.add(box(0.022, 0.65, 0.03, paint2, 0.30, 0.60, fz));
  g.add(box(0.50, 0.085, 0.02, dark, 0, 0.68, fz + 0.006));
  g.add(box(0.42, 0.020, 0.012, slotGlow, 0, 0.68, fz + 0.015));
  g.add(mesh(new THREE.SphereGeometry(0.018, 10, 8), emissive(0xffb24d, 1.2), 0.24, 0.86, fz + 0.016));
  for (const bx of [-0.25, 0.25]) for (const by of [0.36, 0.84]) g.add(cyl(0.012, 0.012, 0.012, 10, steel, bx, by, fz + 0.012));
  g.add(box(0.26, 0.035, 0.012, paint2, -0.05, 0.50, fz + 0.008));

  // 上部正面：双饰板 + 中缝 + 曝光仓细缝 + 百叶 + 检修把手 + 状态灯 + 琥珀灯带
  const uz = 0.628;
  g.add(box(0.94, 1.16, 0.02, paint3, -0.53, 1.665, uz - 0.004));
  g.add(box(0.94, 1.16, 0.02, paint3, 0.53, 1.665, uz - 0.004));
  g.add(box(0.02, 1.16, 0.03, dark, 0, 1.665, uz - 0.002));
  g.add(box(2.02, 0.018, 0.03, dark, 0, 1.50, uz));
  g.add(box(1.10, 0.022, 0.012, windowGlow, -0.10, 1.535, uz + 0.008));
  for (let k = 0; k < 5; k++) g.add(box(0.42, 0.022, 0.02, dark, -0.72, 1.12 + k * 0.048, uz + 0.004));
  g.add(box(0.30, 0.20, 0.02, dark, 0.68, 1.36, uz + 0.006));
  g.add(box(0.22, 0.10, 0.012, emissive(0x8fb6ee, 0.85), 0.68, 1.37, uz + 0.016));
  const lampG = emissive(0x8fe3a8, 1.5), lampA = emissive(0xffb24d, 1.2), lampW = emissive(0xcfe2ff, 1.2);
  g.add(mesh(new THREE.SphereGeometry(0.022, 10, 8), lampG, 0.93, 2.12, uz + 0.012));
  g.add(mesh(new THREE.SphereGeometry(0.022, 10, 8), lampA, 0.93, 2.03, uz + 0.012));
  g.add(mesh(new THREE.SphereGeometry(0.022, 10, 8), lampW, 0.93, 1.94, uz + 0.012));
  g.add(box(1.96, 0.020, 0.016, emissive(0xffb24d, 1.05), 0, 2.265, uz + 0.008));

  // 机械手托片（晶圆 + 薄叉），由场景按时间平移
  const blade = new THREE.Group();
  blade.add(box(0.13, 0.012, 0.34, steel, 0, -0.014, 0.18));
  blade.add(cyl(0.035, 0.035, 0.03, 16, dark, 0, -0.030, 0.34));
  const bw = makeWafer('plain', 0.15, 0.012); bw.position.set(0, 0.0, 0); blade.add(bw);
  blade.position.set(-0.70, 0.68, 0.80);
  g.add(blade);

  g.userData = { blade, slotGlow, windowGlow };
  return g;
}

function euvMirrorDisc(r, matFace, matRim) {
  // 多层膜反射镜：外圈金属环 + 球冠凹面（碟口在 y≈0，法线 +y 指向光束侧）
  const g = new THREE.Group();
  g.add(cyl(r + 0.018, r + 0.018, 0.036, 40, matRim, 0, -0.010, 0));
  const d = r * 0.16;
  const th = 0.42, c = Math.cos(th);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 10, 0, Math.PI * 2, Math.PI - th, th), matFace);
  cap.scale.set(r / Math.sin(th), d / (1 - c), r / Math.sin(th));
  cap.position.y = c * d / (1 - c);
  g.add(cap);
  return g;
}

function euvReticle() {
  // 反射式掩模：深色多层膜底板 + 4×2 掩模场图形面 + 边框
  const g = new THREE.Group();
  const base = std(0x1c2433, 0.3, 0.75, { envMapIntensity: 1.35 });
  const plate = roundedPlate(0.58, 0.42, 0.030, 0.022, 0.004, base);
  g.add(plate);
  const c = makeCanvas(512, 384, (gg) => {
    gg.fillStyle = '#232c3d'; gg.fillRect(0, 0, 512, 384);
    for (let ix = 0; ix < 4; ix++) for (let iy = 0; iy < 2; iy++) {
      const x = 16 + ix * 123, y = 14 + iy * 180;
      gg.fillStyle = '#2f3b52'; gg.fillRect(x, y, 113, 168);
      gg.strokeStyle = '#0e141d'; gg.lineWidth = 4; gg.strokeRect(x, y, 113, 168);
      gg.fillStyle = '#93a6c4';
      for (let k = 0; k < 9; k++) gg.fillRect(x + 9, y + 12 + k * 16, 94 * (0.5 + 0.5 * Math.abs(Math.sin(k * 1.7 + ix * 0.9))), 3);
      for (let k = 0; k < 6; k++) gg.fillRect(x + 10 + k * 17, y + 8, 2, 152);
    }
    gg.strokeStyle = '#0b1016'; gg.lineWidth = 7; gg.strokeRect(4, 4, 504, 376);
  });
  const face = mesh(new THREE.PlaneGeometry(0.52, 0.37), new THREE.MeshStandardMaterial({ map: canvasTex(c, { aniso: 8 }), roughness: 0.3, metalness: 0.55, envMapIntensity: 1.25 }), 0, 0.0365, 0);
  face.rotation.x = -Math.PI / 2;
  g.add(face);
  return g;
}

export function makeHighNaOptics() {
  // High-NA EUV 反射式投影光路剖面：正面切开的竖直腔体（宽 2.0 / 高 2.95），内部光路平面绕 y 轴转 -0.46 rad 以 3/4 视角呈现
  // 路径：锡滴等离子体源 → 收集镜 → 照明镜 I0 → I1 → 反射式掩模（顶）→ M1..M6 六片多层膜反射镜 → 晶圆光斑
  const g = new THREE.Group();
  const shellMat = std(0x232b35, 0.5, 0.5);
  const innerMat = std(0x2c3641, 0.5, 0.45);
  const frameMat = std(0x8792a0, 0.4, 0.62, { envMapIntensity: 1.1 });
  const dark = std(0x161c23, 0.55, 0.45);
  const rimMat = std(0x39424d, 0.42, 0.7);
  const mirrorMat = new THREE.MeshPhysicalMaterial({
    color: 0xe8edf3, metalness: 0.45, roughness: 0.22, iridescence: 0.55, iridescenceIOR: 1.8,
    iridescenceThicknessMinimum: 190, iridescenceThicknessMaximum: 470, envMapIntensity: 2.2, clearcoat: 0.6, side: THREE.DoubleSide
  });
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xd9d0ff, transparent: true, opacity: 0.95 });
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xf5f1ff });
  const coneMat = new THREE.MeshBasicMaterial({ color: 0xcfc4ff, transparent: true, opacity: 0.10, depthWrite: false, side: THREE.DoubleSide });

  // 背板 / 内衬 / 外框（深 0.62，容纳倾斜光路）
  g.add(box(1.92, 2.92, 0.12, shellMat, 0, 1.46, -0.36));
  g.add(box(1.64, 2.66, 0.03, innerMat, 0, 1.45, -0.295));
  for (const sx of [-1, 1]) g.add(box(0.085, 2.96, 0.62, frameMat, sx * 0.955, 1.47, -0.06));
  g.add(box(1.995, 0.085, 0.62, frameMat, 0, 2.905, -0.06));
  g.add(box(1.995, 0.13, 0.66, frameMat, 0, 0.065, -0.04));

  // 光路平面（绕 y 轴转 -0.46 rad）
  const pg = new THREE.Group(); pg.rotation.y = -0.46; pg.position.z = -0.06; g.add(pg);

  const V = (x, y) => new THREE.Vector3(x, y, 0);
  const S = V(-0.52, 1.16), I0 = V(0.56, 1.42), I1 = V(0.12, 1.72), R = V(-0.05, 2.42);
  const M1 = V(-0.22, 1.98), M2 = V(0.42, 1.78), M3 = V(-0.02, 1.44), M4 = V(0.36, 1.10), M5 = V(-0.10, 0.78), M6 = V(0.22, 0.50);
  const W = V(0.0, 0.340);

  // 收集镜（左，开口朝 +x）
  const col = euvMirrorDisc(0.30, mirrorMat, rimMat);
  col.rotation.z = -Math.PI / 2; col.position.set(-0.70, 1.16, 0); pg.add(col);

  // 锡滴等离子体源：喷嘴 + 锡滴 + 等离子体亮点与薄晕
  pg.add(cyl(0.020, 0.020, 0.14, 12, dark, -0.52, 1.31, 0));
  pg.add(mesh(new THREE.SphereGeometry(0.013, 12, 10), glintMat, -0.52, 1.225, 0));
  pg.add(mesh(new THREE.SphereGeometry(0.030, 16, 12), glintMat, -0.52, 1.16, 0));
  pg.add(mesh(new THREE.SphereGeometry(0.075, 16, 12), new THREE.MeshBasicMaterial({ color: 0xcfc4ff, transparent: true, opacity: 0.18, depthWrite: false }), -0.52, 1.16, 0));

  // 反射镜（含照明镜）
  const up = new THREE.Vector3(0, 1, 0);
  const placeMirror = (p, prev, next, r) => {
    const m = euvMirrorDisc(r, mirrorMat, rimMat);
    const n = new THREE.Vector3().subVectors(prev, p).normalize().add(new THREE.Vector3().subVectors(next, p).normalize()).normalize();
    m.quaternion.setFromUnitVectors(up, n);
    m.position.copy(p);
    pg.add(m); return m;
  };
  placeMirror(I0, S, I1, 0.15);
  placeMirror(I1, I0, R, 0.13);
  placeMirror(M1, R, M2, 0.21);
  placeMirror(M2, M1, M3, 0.19);
  placeMirror(M3, M2, M4, 0.175);
  placeMirror(M4, M3, M5, 0.16);
  placeMirror(M5, M4, M6, 0.145);
  placeMirror(M6, M5, W, 0.13);

  // 反射式掩模 + 掩模台
  const rt = euvReticle();
  const rn = new THREE.Vector3().subVectors(I1, R).normalize().add(new THREE.Vector3().subVectors(M1, R).normalize()).normalize();
  rt.quaternion.setFromUnitVectors(up, rn);
  rt.position.set(R.x, R.y + 0.03, 0);
  pg.add(rt);
  pg.add(box(0.78, 0.05, 0.52, frameMat, R.x, 2.52, -0.02));
  for (const sx of [-1, 1]) pg.add(box(0.035, 0.07, 0.08, dark, R.x + sx * 0.30, 2.48, 0.18));

  // 曝光台 + 吸盘 + 12 英寸晶圆 + 光斑
  pg.add(box(0.95, 0.10, 0.74, std(0x313943, 0.45, 0.55), 0, 0.19, 0.04));
  pg.add(box(0.44, 0.05, 0.44, dark, 0, 0.265, 0.02));
  pg.add(cyl(0.34, 0.34, 0.035, 48, std(0x8e99a5, 0.3, 0.85), 0, 0.3075, 0));
  const wafer = makeWafer('silicon', 0.30, 0.012); wafer.position.set(0, 0.325, 0); pg.add(wafer);
  const spot = mesh(new THREE.CircleGeometry(0.034, 24), glintMat, W.x, 0.3405, 0);
  spot.rotation.x = -Math.PI / 2; pg.add(spot);
  const spotHalo = mesh(new THREE.CircleGeometry(0.075, 24), new THREE.MeshBasicMaterial({ color: 0xcfc4ff, transparent: true, opacity: 0.22, depthWrite: false }), W.x, 0.3412, 0);
  spotHalo.rotation.x = -Math.PI / 2; pg.add(spotHalo);

  // 光束：细管 + 镜面反光点 + 汇聚锥
  const chain = [S, I0, I1, R, M1, M2, M3, M4, M5, M6, W];
  for (let i = 0; i < chain.length - 1; i++) {
    const a = chain[i], b = chain[i + 1];
    pg.add(tubeBetween(a.clone().setZ(0.02), b.clone().setZ(0.02), 0.0105, 0.0105, beamMat, 8));
    if (i < chain.length - 2) pg.add(mesh(new THREE.SphereGeometry(0.020, 10, 8), glintMat, b.x, b.y, 0.02));
  }
  const cone = tubeBetween(M6.clone().setZ(0.02), W.clone().setZ(0.02), 0.009, 0.105, coneMat, 28);
  pg.add(cone);

  g.userData = { spot, spotHalo, path: pg };
  return g;
}

export function makeDramArray() {
  // 0a DRAM 单元阵列剖面块：Si 衬底 + 氧化层 + 埋入式字线（沿 x）+ 位线（沿 z）+ 焊盘 + 电容柱（InstancedMesh）+ 顶盖
  const g = new THREE.Group();
  const si = std(0x39424e, 0.42, 0.5, { envMapIntensity: 1.05 });
  const oxide = std(0x8892a0, 0.4, 0.35);
  const wl = std(0x1b222a, 0.5, 0.4);
  const bl = std(0x9aa7b8, 0.25, 0.95, { envMapIntensity: 1.35 });
  const padM = std(0xc4a86a, 0.3, 1.0, { envMapIntensity: 1.25 });
  const pilM = std(0x55606d, 0.34, 0.75, { envMapIntensity: 1.3 });
  const capM = std(0x8d99a8, 0.3, 0.8, { envMapIntensity: 1.35 });

  g.add(box(1.12, 0.14, 0.84, si, 0, 0.07, 0));
  g.add(box(1.10, 0.03, 0.82, oxide, 0, 0.155, 0));
  for (let i = 0; i < 6; i++) g.add(box(1.08, 0.016, 0.050, wl, 0, 0.178, -0.35 + i * 0.14));
  for (let i = 0; i < 9; i++) g.add(box(0.036, 0.034, 0.80, bl, -0.44 + i * 0.11, 0.203, 0));

  // 电容柱网格：8 条位线间通道 × 14 排
  const lanes = []; for (let i = 0; i < 8; i++) lanes.push(-0.385 + i * 0.11);
  const rows = []; for (let j = 0; j < 14; j++) rows.push(-0.377 + j * 0.058);
  const N = lanes.length * rows.length;
  const dummy = new THREE.Object3D();
  const imPad = new THREE.InstancedMesh(new THREE.BoxGeometry(0.050, 0.014, 0.046), padM, N);
  const imPil = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.019, 0.021, 0.30, 14), pilM, N);
  const imCap = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.025, 0.025, 0.016, 14), capM, N);
  let k = 0;
  for (const x of lanes) for (const z of rows) {
    dummy.position.set(x, 0.222, z); dummy.updateMatrix(); imPad.setMatrixAt(k, dummy.matrix);
    dummy.position.set(x, 0.227 + 0.15, z); dummy.updateMatrix(); imPil.setMatrixAt(k, dummy.matrix);
    dummy.position.set(x, 0.527 + 0.008, z); dummy.updateMatrix(); imCap.setMatrixAt(k, dummy.matrix);
    k++;
  }
  for (const im of [imPad, imPil, imCap]) { im.instanceMatrix.needsUpdate = true; g.add(im); }
  return g;
}
