// days.js —— 13 天 × 3 条 = 39 条「纯代码建模」分镜：每条都是独立 Scene + 相机时间线
import {
  THREE, setBackdrop, applyEnv, camTrack, makeFloor, addKeyLight, addRimLight, addFillLight,
  std, phys, emissive, mesh, box, cyl, roundedPlate, tubeBetween
} from './kit.js';
import {
  makeWafer, makeStage, addArm, addWorker, buildHall, makeChipModule, makeBallModule, makePartsGroup,
  makeMaskPlate, makeAccelCard, makePowerModule, makeEcuModule, makeServerBoard, makeInstrumentCabinet,
  makeProbeRing, makeOfficeDesk, makeLithoStation, pcbMaterial,
  makeHbmCube, makeThinningStation,
  makeMlccPart, makeMlccStack, makeMlccReel, makeCarrierTape, makeMlccFeeder,
  makePhotonicsStack, makeOpticalModule
} from './props.js';
import { makeEtchTool, makeEtchChamber, makeEtchWafer } from './props_etch.js';
import { patternTexture } from './patterns.js';

const FLOOR = -1.05;

/* ---------- 通用场景底座 ---------- */
function studioScene(renderer, opts = {}) {
  const {
    env = 'cleanroom', envI = 1.0,
    bg = ['#161d26', '#0c1118', '#04060a'], fog = [0x0b1017, 0.03],
    floor = true, floorY = FLOOR, floorColor = 0x0d1218
  } = opts;
  const scene = new THREE.Scene();
  setBackdrop(scene, bg[0], bg[1], bg[2], fog[0], fog[1]);
  applyEnv(renderer, scene, env, envI);
  if (floor) makeFloor(scene, floorY, floorColor, 80);
  return scene;
}

function hallLights(scene) {
  scene.add(new THREE.HemisphereLight(0x93a8bd, 0x161c22, 0.8));
  addKeyLight(scene, 0xeaf2ff, 62, [0.5, 4.0, 2.4], [0, 0.1, 0], 0.72);
  addRimLight(scene, 0xbcd4ff, 26, [-3.0, 2.4, -3.0], [0, 0.1, 0]);
  addFillLight(scene, 0xffffff, 16, [2.5, 1.8, 3.0], [0, 0.1, 0]);
}

/* ---------- 微距剖面镜头：平面贴图 + 微距滑移推进 ---------- */
function macroClip(renderer, pat, dir = 1, opts = {}) {
  const scene = new THREE.Scene();
  setBackdrop(scene, '#0a0e13', '#070a0e', '#030405', 0x05070a, 0.02);
  applyEnv(renderer, scene, 'dim', 1.1);
  renderer.toneMappingExposure = opts.exposure ?? 1.1;

  const tex = patternTexture(pat);
  if (opts.zoom && opts.zoom !== 1) {
    // 缩小贴图采样（repeat>1），让微距视野覆盖更大范围的图形，避免构图抽象
    const z = opts.zoom;
    const c = opts.center || [1024, 1024]; // 贴图逻辑像素中心（2048² 坐标系，y 向下）
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(z, z);
    tex.offset.set(0.5 - (c[0] / 2048) * z, 0.5 - (1 - c[1] / 2048) * z);
  }
  const mat = new THREE.MeshPhysicalMaterial({
    map: tex, roughness: 0.3, metalness: 0.55, clearcoat: 0.5, clearcoatRoughness: 0.18,
    envMapIntensity: 1.2, bumpMap: tex, bumpScale: 0.02
  });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), mat);
  plane.rotation.x = -Math.PI / 2;
  plane.rotation.z = dir * 0.06;
  scene.add(plane);

  addKeyLight(scene, 0xeaf2ff, 26, [0.9, 1.5, 0.9], [0, 0, 0], 0.85);
  addRimLight(scene, 0xbcd4ff, 18, [-1.2, 0.9, -0.8], [0, 0, 0]);
  addFillLight(scene, 0xffffff, 9, [0.2, 1.1, 1.2], [0, 0, 0]);

  const d = dir;
  const keys = [
    { t: 0.0, pos: [0.00, 0.66, 0.98], look: [0.00, 0, 0.00], fov: 29 },
    { t: 3.2, pos: [0.10 * d, 0.44, 0.74], look: [0.02 * d, 0, -0.03], fov: 26 },
    { t: 5.4, pos: [-0.06 * d, 0.34, 0.64], look: [-0.04 * d, 0, -0.14], fov: 24 },
    { t: 8.0, pos: [-0.15 * d, 0.27, 0.45], look: [-0.10 * d, 0, -0.30], fov: 22.5 },
  ];
  return { scene, track: camTrack(keys) };
}

/* ---------- 小额道具（AGV、车体） ---------- */
function addAGV(scene, { x = 0, z0 = -4.6, z1 = -2.4 } = {}) {
  const g = new THREE.Group();
  g.add(box(0.58, 0.16, 0.4, std(0x30363d, 0.5, 0.4), 0, 0.12, 0));
  g.add(box(0.42, 0.1, 0.3, std(0xb0b9c2, 0.4, 0.6), 0, 0.25, 0));
  g.add(mesh(new THREE.SphereGeometry(0.02, 8, 8), emissive(0x9cc2ff, 2.2), 0, 0.18, 0.21));
  g.position.set(x, FLOOR, z0);
  scene.add(g);
  return { g, x, z0, z1 };
}
function smooth(t) { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); }

function addCar(scene, x, z, ry = 0) {
  const g = new THREE.Group();
  const body = std(0xb6c0c9, 0.3, 0.7);
  const glass = std(0x0f151c, 0.08, 0.65);
  g.add(box(2.1, 0.46, 0.95, body, 0, 0.55, 0));
  g.add(box(1.15, 0.4, 0.86, glass, -0.05, 0.94, 0));
  g.add(box(1.25, 0.06, 0.9, body, -0.05, 1.16, 0));
  const wheel = std(0x15181c, 0.85, 0.05);
  for (const sx of [-0.7, 0.7]) for (const sz of [-0.5, 0.5]) {
    const w = cyl(0.26, 0.26, 0.16, 20, wheel, sx, 0.26, sz); w.rotation.x = Math.PI / 2; g.add(w);
  }
  // 前灯 / 尾灯（车头朝 +x）
  const lamp = emissive(0xdce9ff, 2.4), tail = emissive(0xc23a2e, 1.6);
  for (const sz of [-0.32, 0.32]) {
    g.add(box(0.05, 0.09, 0.2, lamp, 1.06, 0.62, sz));
    g.add(box(0.05, 0.07, 0.18, tail, -1.06, 0.62, sz));
  }
  g.position.set(x, FLOOR, z); g.rotation.y = ry;
  scene.add(g); return g;
}

/* ============================================================
 *  DAYS
 * ============================================================ */
export const DAYS = {

  /* ------------------------------------------------------------------ 12-18 */
  '2026-12-18': {
    theme: 'AI 算力浪潮下的存储芯片与先进晶圆制造',
    clips: [
      {
        title: '洁净车间 · 一片晶圆登场',
        build(renderer) {
          const scene = studioScene(renderer);
          buildHall(scene, { mode: 'equip', rows: 5, zStart: -2.8 });
          scene.add(makeStage({ wafer: false, chuckR: 1.0, scale: 0.92 }));
          const wafer = makeWafer('plain', 0.95, 0.018);
          wafer.position.set(0, 0.001, 0);
          scene.add(wafer);
          addWorker(scene, -1.2, -2.6, FLOOR, 1);
          hallLights(scene);
          return {
            scene,
            track: camTrack([
              { t: 0, pos: [0.05, 1.85, 5.6], look: [0, 0.05, 0], fov: 34 },
              { t: 3.5, pos: [0.8, 1.2, 3.3], look: [0, 0.1, 0], fov: 33 },
              { t: 8, pos: [0.3, 0.62, 1.62], look: [0, 0.12, 0], fov: 30 },
            ]),
            animate: (t) => { wafer.rotation.y = t * 0.05; }
          };
        }
      },
      { title: '晶圆微观 · 电路走线与金属互连', build(renderer) { return macroClip(renderer, 'interconnect', 1); } },
      {
        title: '芯片模组 · 堆叠封装与算力远景',
        build(renderer) {
          const scene = studioScene(renderer, { env: 'datacenter', bg: ['#131a22', '#090d12', '#030507'], fog: [0x070a0e, 0.03] });
          renderer.toneMappingExposure = 1.28;
          buildHall(scene, { mode: 'racks', rows: 5, zStart: -2.8, spread: 1.5 });
          // 工作台 + 浅绿电路板
          scene.add(box(2.3, 0.09, 1.5, std(0x2a3037, 0.45, 0.5), 0, -0.045, 0));
          scene.add(box(1.05, 0.022, 0.74, pcbMaterial(0x21453c), 0, 0.011, 0));
          const mods = [];
          for (const [x, z] of [[0, 0.02], [-0.3, -0.22], [0.28, -0.2]]) {
            const m = makeChipModule(); m.scale.setScalar(0.62); m.position.set(x, 0.022, z); scene.add(m); mods.push(m);
          }
          for (let k = 0; k < 6; k++) scene.add(cyl(0.02, 0.02, 0.04, 12, std(0x9aa3ae, 0.35, 0.8), -0.38 + k * 0.07, 0.042, 0.3));
          scene.add(box(0.12, 0.05, 0.06, std(0x15191d, 0.5, 0.3), 0.4, 0.045, 0.28));
          addKeyLight(scene, 0xeaf2ff, 66, [0.5, 2.6, 1.6], [0, 0.05, 0], 0.8);
          addRimLight(scene, 0xbcd4ff, 30, [-2.2, 1.4, 1.8], [0, 0.05, 0]);
          addFillLight(scene, 0xffffff, 16, [1.6, 1.1, 1.6], [0, 0.05, 0]);
          return {
            scene,
            track: camTrack([
              { t: 0, pos: [0.06, 0.5, 1.04], look: [0, 0.07, 0], fov: 28 },
              { t: 3.5, pos: [0.45, 1.0, 2.2], look: [0, 0.1, 0], fov: 30 },
              { t: 8, pos: [0.15, 1.2, 3.7], look: [0, 0.32, -1.2], fov: 34 },
            ]),
            animate: (t) => { mods.forEach((m, i) => { m.rotation.y = Math.sin(t * 0.25 + i) * 0.05; }); }
          };
        }
      },
    ]
  },

  /* ------------------------------------------------------------------ 12-20 */
  '2026-12-20': {
    theme: '汽车智能驾驶芯片：车规模组 → 封装堆叠 → 上车算力场景',
    clips: [
      {
        title: '车规芯片模组 · 车间产出',
        build(renderer) {
          const scene = studioScene(renderer);
          buildHall(scene, { mode: 'equip', rows: 5, zStart: -2.8 });
          const carrier = roundedPlate(1.7, 1.7, 0.08, 0.1, 0.015, std(0x49515a, 0.4, 0.9));
          carrier.position.y = -0.095; scene.add(carrier);
          const mod = makeChipModule(); mod.position.set(0, 0.13, 0); scene.add(mod);
          addArm(scene, mod, { side: -1, floorY: FLOOR, bx: 1.7 });
          addWorker(scene, 1.2, -2.5, FLOOR, 1);
          hallLights(scene);
          return {
            scene,
            track: camTrack([
              { t: 0, pos: [0.0, 1.65, 4.4], look: [0, 0.15, 0], fov: 34 },
              { t: 3.6, pos: [0.55, 1.05, 2.7], look: [0, 0.12, 0], fov: 32 },
              { t: 8, pos: [0.3, 0.5, 1.32], look: [0, 0.12, 0], fov: 29 },
            ]),
            animate: (t) => { mod.rotation.y = 0.04 * Math.sin(t * 0.9); }
          };
        }
      },
      { title: '封装内部 · 多层堆叠与键合互连', build(renderer) { return macroClip(renderer, 'stack', -1, { zoom: 2.0 }); } },
      {
        title: '芯片上车 · 智能驾驶算力远景',
        build(renderer) {
          const scene = studioScene(renderer);
          renderer.toneMappingExposure = 1.16;
          buildHall(scene, { mode: 'equip', rows: 4, zStart: -3.4 });
          addCar(scene, 0.0, -4.55, -Math.PI / 2); addCar(scene, 0.06, -7.1, -Math.PI / 2);
          // 装配工位台 + ECU（偏左，让出右侧通道看车）
          scene.add(box(1.5, 0.55, 1.0, std(0x2b3138, 0.5, 0.4), -0.7, 0.275, 0));
          const ecu = makeEcuModule(); ecu.position.set(-0.7, 0.55, 0.02); scene.add(ecu);
          hallLights(scene);
          return {
            scene,
            track: camTrack([
              { t: 0, pos: [-0.3, 0.72, 1.08], look: [-0.48, 0.62, 0.02], fov: 28 },
              { t: 4, pos: [0.05, 1.15, 2.55], look: [-0.25, 0.5, -0.6], fov: 30 },
              { t: 8, pos: [0.55, 1.4, 4.2], look: [0.05, 0.24, -2.8], fov: 34 },
            ]),
            animate: (t) => { }
          };
        }
      },
    ]
  },

  /* ------------------------------------------------------------------ 12-21 */
  '2026-12-21': {
    theme: '先进封装与 HBM 堆叠：产线模组 → 剖面互连 → AI 算力集群远景',
    clips: [
      {
        title: '封装车间 · 先进模组产线产出',
        build(renderer) {
          const scene = studioScene(renderer);
          buildHall(scene, { mode: 'equip', rows: 5, zStart: -2.8 });
          const carrier = roundedPlate(1.75, 1.75, 0.08, 0.1, 0.015, std(0x49515a, 0.4, 0.9));
          carrier.position.y = -0.095; scene.add(carrier);
          const mod = makeBallModule(); mod.position.set(0, 0.15, 0); scene.add(mod);
          addArm(scene, mod, { side: -1, floorY: FLOOR, bx: 1.7 });
          addWorker(scene, -1.15, -2.5, FLOOR, 1);
          hallLights(scene);
          return {
            scene,
            track: camTrack([
              { t: 0, pos: [0.0, 1.65, 4.6], look: [0, 0.15, 0], fov: 34 },
              { t: 3.6, pos: [0.55, 1.05, 2.75], look: [0, 0.12, 0], fov: 32 },
              { t: 8, pos: [0.3, 0.52, 1.38], look: [0, 0.12, 0], fov: 29 },
            ]),
            animate: (t) => { mod.rotation.y = 0.03 * Math.sin(t * 0.8); }
          };
        }
      },
      { title: '封装剖面 · HBM 多层堆叠与互连', build(renderer) { return macroClip(renderer, 'hbm', 1); } },
      {
        title: '模组上机 · AI 算力集群远景',
        build(renderer) {
          const scene = studioScene(renderer, { env: 'datacenter', bg: ['#131a22', '#090d12', '#030507'], fog: [0x070a0e, 0.03] });
          renderer.toneMappingExposure = 1.28;
          buildHall(scene, { mode: 'racks', rows: 6, zStart: -2.4, spread: 1.5 });
          scene.add(box(2.4, 0.09, 1.2, std(0x282e35, 0.45, 0.5), 0, -0.045, 0));
          const board = makeServerBoard(); board.position.set(0, 0.002, 0); scene.add(board);
          addKeyLight(scene, 0xeaf2ff, 66, [0.5, 2.6, 1.6], [0, 0.05, 0], 0.8);
          addRimLight(scene, 0xbcd4ff, 30, [-2.2, 1.4, 1.8], [0, 0.05, 0]);
          addFillLight(scene, 0xffffff, 16, [1.6, 1.1, 1.6], [0, 0.05, 0]);
          return {
            scene,
            track: camTrack([
              { t: 0, pos: [0.05, 0.64, 1.3], look: [0, 0.05, 0], fov: 28 },
              { t: 3.6, pos: [0.35, 1.0, 2.3], look: [0, 0.12, 0], fov: 30 },
              { t: 8, pos: [0.05, 1.16, 4.2], look: [0, 0.32, -1.2], fov: 34 },
            ]),
            animate: (t) => { }
          };
        }
      },
    ]
  },

  /* ------------------------------------------------------------------ 12-22 */
  '2026-12-22': {
    theme: '晶圆制造与工艺设备：机台晶圆登场 → 表面图形薄膜 → 量产产线阵列',
    clips: [
      {
        title: '洁净厂房 · 工艺机台与晶圆登场',
        build(renderer) {
          const scene = studioScene(renderer);
          buildHall(scene, { mode: 'equip', rows: 5, zStart: -3.2 });
          // 机台正面（装载舱门）
          scene.add(box(2.6, 1.5, 0.5, std(0xacb5be, 0.42, 0.55), 0, FLOOR + 0.75, -2.2));
          scene.add(box(1.3, 0.8, 0.03, std(0x0e1318, 0.15, 0.6), 0, FLOOR + 0.78, -1.94));
          scene.add(box(1.5, 0.04, 0.06, emissive(0xcfe2ff, 1.8), 0, FLOOR + 1.44, -1.95));
          scene.add(makeStage({ wafer: 'silicon', chuckR: 1.0, scale: 0.92 }));
          addWorker(scene, -1.3, -3.0, FLOOR, 1);
          hallLights(scene);
          return {
            scene,
            track: camTrack([
              { t: 0, pos: [0.05, 1.8, 5.3], look: [0, 0.05, 0], fov: 34 },
              { t: 3.5, pos: [0.7, 1.15, 3.2], look: [0, 0.08, 0], fov: 33 },
              { t: 8, pos: [0.28, 0.6, 1.66], look: [0, 0.1, 0], fov: 30 },
            ]),
            animate: (t) => { }
          };
        }
      },
      { title: '腔体微距 · 晶圆表面图形与薄膜结构', build(renderer) { return macroClip(renderer, 'litho', -1, { exposure: 0.7 }); } },
      {
        title: '量产产线 · 设备阵列与厂房纵深远景',
        build(renderer) {
          const scene = studioScene(renderer);
          renderer.toneMappingExposure = 1.22;
          buildHall(scene, { mode: 'equip', rows: 8, zStart: -1.7, spacing: 1.15, spread: 1.2 });
          const agv = addAGV(scene, { x: 0, z0: -6.2, z1: -2.6 });
          hallLights(scene);
          return {
            scene,
            track: camTrack([
              { t: 0, pos: [0.0, 0.55, 1.5], look: [0, 0.02, -1.6], fov: 30 },
              { t: 4, pos: [0.15, 0.85, 2.9], look: [0, 0.08, -1.5], fov: 32 },
              { t: 8, pos: [0.0, 1.3, 4.8], look: [0, 0.12, -1.5], fov: 34 },
            ]),
            animate: (t) => { agv.g.position.z = agv.z0 + (agv.z1 - agv.z0) * smooth(t / 8); }
          };
        }
      },
    ]
  },

  /* ------------------------------------------------------------------ 12-23 */
  '2026-12-23': {
    theme: '存储芯片与高带宽存储：颗粒阵列登场 → 层叠互连剖面 → AI 加速卡远景',
    clips: [
      {
        title: '检测工位 · 存储颗粒阵列登场',
        build(renderer) {
          const scene = studioScene(renderer);
          buildHall(scene, { mode: 'equip', rows: 5, zStart: -2.8 });
          const carrier = roundedPlate(1.85, 1.85, 0.08, 0.1, 0.015, std(0x49515a, 0.4, 0.9));
          carrier.position.y = -0.095; scene.add(carrier);
          // 颗粒阵列（5×5）
          const tray = new THREE.Group();
          const pkg = std(0x20252b, 0.55, 0.2);
          const topM = std(0x343b43, 0.35, 0.5);
          const dot = std(0xd5dbe2, 0.2, 0.9);
          const N = 5, step = 0.185;
          for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
            const x = (i - (N - 1) / 2) * step, z = (j - (N - 1) / 2) * step;
            tray.add(box(0.16, 0.05, 0.16, pkg, x, 0.025, z));
            tray.add(box(0.11, 0.006, 0.11, topM, x, 0.053, z));
            tray.add(mesh(new THREE.SphereGeometry(0.008, 6, 6), dot, x + 0.058, 0.02, z + 0.058));
          }
          tray.position.set(0, 0.14, 0); tray.userData.grip = 0.5;
          scene.add(tray);
          addArm(scene, tray, { side: -1, floorY: FLOOR, bx: 1.75 });
          addWorker(scene, 1.2, -2.5, FLOOR, 1);
          hallLights(scene);
          return {
            scene,
            track: camTrack([
              { t: 0, pos: [0.0, 1.6, 4.4], look: [0, 0.13, 0], fov: 34 },
              { t: 3.6, pos: [0.55, 1.0, 2.65], look: [0, 0.12, 0], fov: 32 },
              { t: 8, pos: [0.28, 0.52, 1.35], look: [0, 0.12, 0], fov: 29 },
            ]),
            animate: (t) => { tray.rotation.y = 0.03 * Math.sin(t * 0.7); }
          };
        }
      },
      { title: '剖面微距 · 存储芯片层叠与互连', build(renderer) { return macroClip(renderer, 'tsv', 1, { zoom: 2.0 }); } },
      {
        title: '板卡装配 · AI 加速卡与测试工位远景',
        build(renderer) {
          const scene = studioScene(renderer);
          buildHall(scene, { mode: 'equip', rows: 5, zStart: -2.8 });
          scene.add(box(2.3, 0.09, 1.4, std(0x2a3037, 0.45, 0.5), 0, -0.045, 0));
          const card = makeAccelCard(); card.position.set(0, 0.002, 0.02); scene.add(card);
          hallLights(scene);
          return {
            scene,
            track: camTrack([
              { t: 0, pos: [0.05, 0.62, 1.34], look: [0, 0.06, 0], fov: 28 },
              { t: 3.6, pos: [0.4, 1.0, 2.5], look: [0, 0.12, 0], fov: 30 },
              { t: 8, pos: [0.25, 1.2, 3.9], look: [0, 0.3, -1.2], fov: 34 },
            ]),
            animate: (t) => { }
          };
        }
      },
    ]
  },

  /* ------------------------------------------------------------------ 12-24 */
  '2026-12-24': {
    theme: '第三代半导体 SiC：衬底晶圆登场 → 外延器件剖面 → 功率模块电源远景',
    clips: [
      {
        title: '外延工序 · 200mm SiC 衬底晶圆登场',
        build(renderer) {
          const scene = studioScene(renderer);
          buildHall(scene, { mode: 'equip', rows: 5, zStart: -3.2 });
          scene.add(box(2.6, 1.5, 0.5, std(0xacb5be, 0.42, 0.55), 0, FLOOR + 0.75, -2.2));
          scene.add(box(1.3, 0.8, 0.03, std(0x0e1318, 0.15, 0.6), 0, FLOOR + 0.78, -1.94));
          scene.add(makeStage({ waferKind: 'sic', chuckR: 1.0, scale: 0.92 }));
          addWorker(scene, 1.25, -3.0, FLOOR, 1);
          hallLights(scene);
          return {
            scene,
            track: camTrack([
              { t: 0, pos: [0.05, 1.8, 5.3], look: [0, 0.05, 0], fov: 34 },
              { t: 3.5, pos: [0.7, 1.15, 3.2], look: [0, 0.08, 0], fov: 33 },
              { t: 8, pos: [0.28, 0.62, 1.66], look: [0, 0.1, 0], fov: 30 },
            ]),
            animate: (t) => { }
          };
        }
      },
      { title: '剖面微距 · SiC 外延层与器件电极结构', build(renderer) { return macroClip(renderer, 'sic', -1, { exposure: 0.85 }); } },
      {
        title: '模块装配 · SiC 功率模块与电源设备远景',
        build(renderer) {
          const scene = studioScene(renderer);
          buildHall(scene, { mode: 'equip', rows: 5, zStart: -2.8, height: 1.5 });
          // 机壳台座 + 功率模块
          scene.add(box(1.15, 0.42, 0.85, std(0x3a4149, 0.45, 0.55), 0, 0.21, 0));
          const pm = makePowerModule(); pm.position.set(0, 0.42, 0); scene.add(pm);
          hallLights(scene);
          return {
            scene,
            track: camTrack([
              { t: 0, pos: [0.06, 0.72, 1.15], look: [0, 0.5, 0], fov: 28 },
              { t: 3.6, pos: [0.4, 1.0, 2.3], look: [0, 0.45, 0], fov: 30 },
              { t: 8, pos: [0.25, 1.3, 4.1], look: [0, 0.3, -1.3], fov: 34 },
            ]),
            animate: (t) => { }
          };
        }
      },
    ]
  },

  /* ------------------------------------------------------------------ 12-25 */
  '2026-12-25': {
    theme: '设备零部件与量检测：零件供料登场 → 阀体内部剖面 → 机柜整机集成远景',
    clips: [
      {
        title: '装配工位 · 精密零部件供料登场',
        build(renderer) {
          const scene = studioScene(renderer);
          buildHall(scene, { mode: 'equip', rows: 5, zStart: -2.8 });
          const carrier = roundedPlate(1.8, 1.5, 0.08, 0.1, 0.015, std(0x49515a, 0.4, 0.9));
          carrier.position.y = -0.095; scene.add(carrier);
          const parts = makePartsGroup(); parts.position.set(0, 0.15, 0); scene.add(parts);
          addArm(scene, parts, { side: -1, floorY: FLOOR, bx: 1.75 });
          addWorker(scene, -1.2, -2.5, FLOOR, 1);
          hallLights(scene);
          return {
            scene,
            track: camTrack([
              { t: 0, pos: [0.0, 1.55, 4.1], look: [0, 0.12, 0], fov: 33 },
              { t: 3.6, pos: [0.5, 0.95, 2.4], look: [0, 0.12, 0], fov: 31 },
              { t: 8, pos: [0.25, 0.48, 1.22], look: [-0.04, 0.14, 0.05], fov: 28 },
            ]),
            animate: (t) => { }
          };
        }
      },
      { title: '剖面微距 · 阀体内部通道与传感组件', build(renderer) { return macroClip(renderer, 'valve', 1, { zoom: 2.4, center: [1024, 870], exposure: 0.92 }); } },
      {
        title: '设备集成 · 量检测设备机柜与厂房远景',
        build(renderer) {
          const scene = studioScene(renderer);
          renderer.toneMappingExposure = 1.18;
          buildHall(scene, { mode: 'equip', rows: 6, zStart: -2.6, spacing: 1.3, spread: 1.65 });
          const cab = makeInstrumentCabinet(FLOOR); cab.position.set(0, 0, 0.3); scene.add(cab);
          const agv = addAGV(scene, { x: -0.2, z0: -6.3, z1: -2.8 });
          hallLights(scene);
          return {
            scene,
            track: camTrack([
              { t: 0, pos: [0.35, 0.05, 2.15], look: [0, -0.1, 0.4], fov: 30 },
              { t: 4, pos: [0.55, 0.35, 3.2], look: [0, -0.05, 0.1], fov: 32 },
              { t: 8, pos: [0.2, 0.85, 4.9], look: [0, 0.0, -1.3], fov: 34 },
            ]),
            animate: (t) => { agv.g.position.z = agv.z0 + (agv.z1 - agv.z0) * smooth(t / 8); }
          };
        }
      },
    ]
  },

  /* ------------------------------------------------------------------ 12-26 */
  '2026-12-26': {
    theme: '半导体材料光掩模：掩模版素材登场 → 铬层线条剖面 → 光刻工位产线远景',
    clips: [
      {
        title: '掩模车间 · 成品掩模版素材登场',
        build(renderer) {
          const scene = studioScene(renderer);
          buildHall(scene, { mode: 'equip', rows: 5, zStart: -2.8 });
          scene.add(box(2.2, 0.09, 1.3, std(0x30363d, 0.45, 0.5), 0, -0.045, 0));
          // 掩模存储架
          const rack = new THREE.Group();
          rack.add(box(0.08, 0.5, 0.5, std(0x8a939c, 0.4, 0.8), 0.55, 0.25, -0.55));
          rack.add(box(0.08, 0.5, 0.5, std(0x8a939c, 0.4, 0.8), -0.55, 0.25, -0.55));
          for (let k = 0; k < 3; k++) rack.add(box(1.18, 0.02, 0.5, std(0x6d7680, 0.4, 0.8), 0, 0.08 + k * 0.16, -0.55));
          scene.add(rack);
          const specs = [[-0.42, 0.16, true, 0.2], [0.05, -0.12, true, -0.1], [0.5, 0.16, false, 0.3], [-0.05, 0.36, false, -0.25]];
          for (const [x, z, pat, ry] of specs) {
            const m = makeMaskPlate(pat, 0.55); m.position.set(x, 0.001, z); m.rotation.y = ry; scene.add(m);
          }
          addWorker(scene, -1.25, -2.5, FLOOR, 1);
          hallLights(scene);
          return {
            scene,
            track: camTrack([
              { t: 0, pos: [0.0, 1.65, 4.3], look: [0, 0.08, 0], fov: 34 },
              { t: 3.6, pos: [0.55, 0.95, 2.55], look: [0, 0.08, 0], fov: 32 },
              { t: 8, pos: [0.22, 0.45, 1.25], look: [0.02, 0.06, 0.06], fov: 28 },
            ]),
            animate: (t) => { }
          };
        }
      },
      { title: '剖面微距 · 掩模铬层电路线条与对位标记', build(renderer) { return macroClip(renderer, 'mask', 1); } },
      {
        title: '光刻工位 · 掩模上机与晶圆产线远景',
        build(renderer) {
          const scene = studioScene(renderer);
          buildHall(scene, { mode: 'equip', rows: 6, zStart: -2.6, spacing: 1.3, spread: 1.6 });
          const litho = makeLithoStation();
          litho.position.set(0, FLOOR + 0.05, 0);
          litho.scale.setScalar(0.95);
          scene.add(litho);
          hallLights(scene);
          return {
            scene,
            track: camTrack([
              { t: 0, pos: [0.22, 0.1, 2.35], look: [0.0, -0.08, 0.32], fov: 31 },
              { t: 4, pos: [0.5, 0.3, 3.1], look: [0.0, -0.12, 0.2], fov: 32 },
              { t: 8, pos: [0.2, 0.8, 5.0], look: [0.0, -0.22, -1.2], fov: 34 },
            ]),
            animate: (t) => { }
          };
        }
      },
    ]
  },

  /* ------------------------------------------------------------------ 12-27 */
  '2026-12-27': {
    theme: '芯片设计 EDA 与版图：设计工位登场 → 版图线网微距 → 测试工位产线远景',
    clips: [
      {
        title: '芯片设计室 · 工位与版图屏幕登场',
        build(renderer) {
          const scene = studioScene(renderer, { env: 'office', bg: ['#1a212b', '#0d1218', '#05070a'], fog: [0x0c1016, 0.025], floorY: -0.72 });
          makeOfficeDesk(scene);
          // 远处工位（弱化）
          for (const sx of [-1, 1]) {
            const d = new THREE.Group();
            d.add(box(1.6, 0.04, 0.8, std(0x9aa2ab, 0.5, 0.2), 0, -0.02, 0));
            d.add(box(0.6, 0.36, 0.025, std(0x15191d, 0.4, 0.4), 0, 0.3, -0.25));
            const scr = mesh(new THREE.PlaneGeometry(0.56, 0.31), new THREE.MeshStandardMaterial({ color: 0x16242f, emissive: 0x3a5d7d, emissiveIntensity: 0.9, roughness: 0.4 }), 0, 0.3, -0.235);
            d.add(scr);
            d.position.set(sx * 1.6, -1.0, -2.6); d.rotation.y = sx * -0.15;
            scene.add(d);
          }
          addWorker(scene, -1.05, -2.2, -0.72 - 0.22, 0.98, 0x3a4149);
          addKeyLight(scene, 0xedf2ff, 30, [0.3, 2.6, 2.2], [0, 0.2, 0], 0.9);
          addRimLight(scene, 0xbfd6ff, 14, [-2.2, 1.6, -0.6], [0, 0.3, -0.2]);
          addFillLight(scene, 0xffffff, 9, [1.4, 1.2, 1.8], [0, 0.3, -0.1]);
          return {
            scene,
            track: camTrack([
              { t: 0, pos: [0.0, 0.82, 4.3], look: [0, 0.22, -0.1], fov: 34 },
              { t: 4, pos: [0.18, 0.52, 2.35], look: [0, 0.3, -0.2], fov: 31 },
              { t: 8, pos: [0.3, 0.4, 1.2], look: [0.3, 0.36, -0.2], fov: 29 },
            ]),
            animate: (t) => { }
          };
        }
      },
      { title: '版图微距 · 走线网格与过孔节点图形', build(renderer) { return macroClip(renderer, 'eda', -1); } },
      {
        title: '设计落地 · 晶圆测试工位与产线远景',
        build(renderer) {
          const scene = studioScene(renderer);
          buildHall(scene, { mode: 'equip', rows: 6, zStart: -2.5, spacing: 1.3, spread: 1.6 });
          scene.add(makeStage({ waferKind: 'silicon', chuckR: 0.95, scale: 0.9 }));
          scene.add(makeProbeRing(0.64));
          const agv = addAGV(scene, { x: 0.15, z0: -6.4, z1: -2.9 });
          hallLights(scene);
          return {
            scene,
            track: camTrack([
              { t: 0, pos: [0.22, 0.34, 1.12], look: [0, 0.05, 0], fov: 28 },
              { t: 4, pos: [0.35, 0.95, 2.9], look: [0, 0.1, 0], fov: 32 },
              { t: 8, pos: [0.1, 1.9, 5.4], look: [0, 0.12, -1.0], fov: 34 },
            ]),
            animate: (t) => { agv.g.position.z = agv.z0 + (agv.z1 - agv.z0) * smooth(t / 8); }
          };
        }
      },
    ]
  },

  /* ------------------------------------------------------------------ 12-28 */
  '2026-12-28': {
    theme: 'HBM4E 提前量产：晶圆减薄 → 8 层堆叠 MR-MUF → AI 加速模组上板',
    clips: [
      {
        title: '减薄工序 · 晶圆背磨与超薄晶圆登场',
        build(renderer) {
          const scene = studioScene(renderer);
          buildHall(scene, { mode: 'equip', rows: 5, zStart: -2.6 });
          const st = makeThinningStation(); st.position.set(0, FLOOR, 0); scene.add(st);
          addWorker(scene, 1.28, -2.4, FLOOR, 1);
          hallLights(scene);
          return {
            scene,
            track: camTrack([
              { t: 0, pos: [0.05, 1.78, 5.0], look: [0, -0.3, 0], fov: 34 },
              { t: 3.6, pos: [0.7, 1.02, 2.9], look: [0, -0.28, 0], fov: 32 },
              { t: 8, pos: [0.48, 0.5, 1.9], look: [0, -0.18, 0.02], fov: 29 },
            ]),
            animate: (t) => { st.userData.spin.rotation.y = t * 2.2; st.userData.wafer.rotation.y = -t * 0.15; }
          };
        }
      },
      {
        title: '堆叠剖面 · HBM4E 8 层 DRAM 与 MR-MUF 填充',
        build(renderer) {
          const scene = studioScene(renderer, { env: 'dim', bg: ['#0a0e13', '#070a0e', '#030405'], fog: [0x05070a, 0.02], floor: false });
          renderer.toneMappingExposure = 1.06;
          scene.add(cyl(1.05, 1.05, 0.04, 64, std(0x1a2027, 0.4, 0.5), 0, -0.02, 0));
          const cube = makeHbmCube(1.5); cube.position.set(0, 0, 0); cube.rotation.y = -0.22; scene.add(cube);
          addKeyLight(scene, 0xeaf2ff, 30, [0.9, 1.3, 1.2], [0, 0.42, 0], 0.85);
          addRimLight(scene, 0xbcd4ff, 24, [-1.2, 0.9, -0.8], [0, 0.42, 0]);
          addFillLight(scene, 0xffffff, 11, [0.2, 1.0, 1.2], [0, 0.42, 0]);
          return {
            scene,
            track: camTrack([
              { t: 0, pos: [1.35, 0.86, 2.0], look: [0, 0.4, 0], fov: 27 },
              { t: 3.2, pos: [0.75, 0.62, 1.56], look: [0, 0.42, 0], fov: 25 },
              { t: 5.6, pos: [0.3, 0.46, 1.3], look: [0, 0.42, 0.02], fov: 23 },
              { t: 8, pos: [0.3, 0.3, 1.06], look: [0.02, 0.36, 0.08], fov: 22 },
            ]),
            animate: (t) => { cube.rotation.y = -0.22 + Math.sin(t * 0.2) * 0.04; }
          };
        }
      },
      {
        title: '模组上板 · GPU 与 6 颗 HBM4E 的 AI 加速模组',
        build(renderer) {
          const scene = studioScene(renderer);
          renderer.toneMappingExposure = 1.2;
          buildHall(scene, { mode: 'equip', rows: 5, zStart: -2.8 });
          scene.add(box(2.4, 0.09, 1.6, std(0x2a3037, 0.45, 0.5), 0, -0.045, 0));
          scene.add(box(1.56, 0.03, 1.08, pcbMaterial(0x1e3a33), 0, 0.015, 0));
          scene.add(box(1.16, 0.02, 0.84, std(0x3a4a60, 0.3, 0.6), 0, 0.04, 0));
          scene.add(box(0.56, 0.01, 0.56, std(0xc5ced8, 0.25, 0.9), 0, 0.044, 0));
          scene.add(box(0.54, 0.012, 0.54, std(0x1b232d, 0.35, 0.5), 0, 0.052, 0));
          scene.add(box(0.5, 0.055, 0.5, std(0x2c384b, 0.25, 0.65), 0, 0.078, 0));
          for (const sx of [-1, 1]) for (const z of [-0.3, 0, 0.3]) {
            const c = makeHbmCube(0.27, false); c.position.set(sx * 0.46, 0.05, z); scene.add(c);
          }
          for (let k = 0; k < 8; k++) {
            scene.add(cyl(0.016, 0.016, 0.05, 12, std(0x9aa3ae, 0.35, 0.8), -0.64 + (k % 4) * 0.06, 0.035, 0.42 + Math.floor(k / 4) * 0.06));
          }
          for (let k = 0; k < 6; k++) scene.add(box(0.05, 0.035, 0.07, std(0x2b3138, 0.5, 0.3), -0.07 + (k % 3) * 0.07, 0.05, -0.47));
          for (let k = 0; k < 14; k++) scene.add(box(0.04, 0.02, 0.012, std(0xc8a45c, 0.28, 1.0), -0.66 + k * 0.1, 0.032, 0.545));
          hallLights(scene);
          addKeyLight(scene, 0xeaf2ff, 34, [0.4, 1.8, 1.2], [0, 0.1, 0], 0.9);
          return {
            scene,
            track: camTrack([
              { t: 0, pos: [0.05, 0.95, 2.25], look: [0, 0.12, 0], fov: 30 },
              { t: 4, pos: [0.46, 1.4, 3.9], look: [0, 0.12, -0.1], fov: 32 },
              { t: 8, pos: [0.2, 1.7, 6.2], look: [0, 0.26, -1.6], fov: 34 },
            ]),
            animate: (t) => { }
          };
        }
      },
    ]
  },

  /* ------------------------------------------------------------------ 12-29 */
  '2026-12-29': {
    theme: 'AI 服务器把 MLCC 吃成硬通货：编带供料 → 千层叠层剖面 → GPU 电容墙',
    clips: [
      {
        title: '编带供料 · MLCC 贴片料盘与吸嘴拾取登场',
        build(renderer) {
          const scene = studioScene(renderer);
          buildHall(scene, { mode: 'equip', rows: 5, zStart: -2.7 });
          // 工作台
          scene.add(box(2.6, 0.09, 1.7, std(0x2a3037, 0.5, 0.45), 0, -0.045, 0));
          // 卷盘支架 + 卷盘（轴沿 z）
          scene.add(box(0.07, 1.02, 0.07, std(0xb2bbc4, 0.42, 0.55), -0.78, 0.51, -0.02));
          scene.add(box(0.05, 0.05, 0.16, std(0x8f99a3, 0.35, 0.85), -0.78, 0.80, 0.04));
          const reel = makeMlccReel(0.36, 0.17);
          reel.position.set(-0.78, 0.80, 0.18);
          scene.add(reel);
          // 垂落带段（卷盘下切点 → 台面载带）
          const strip = box(0.014, 0.46, 0.17, std(0xd2d9df, 0.45, 0.12), -0.665, 0.25, 0.18);
          strip.rotation.z = 0.545; scene.add(strip);
          // 台面载带（12 袋，第 6 袋的料被吸嘴提起）
          const tape = makeCarrierTape(1.5, 12, 0.125);
          tape.position.set(-0.55, 0.012, 0.18);
          tape.userData.parts[5].visible = false;
          scene.add(tape);
          // 台面后侧供料器（背景设备）
          const feeder = makeMlccFeeder(); feeder.position.set(0.66, 0.0, -0.56); feeder.rotation.y = 0.2; scene.add(feeder);
          // 吸嘴 + 轴 + 横臂 + 立柱（立柱/横臂静止，吸嘴组上下提拉）
          const paint = std(0xb2bbc4, 0.42, 0.55);
          const steel = std(0xcfd8e1, 0.22, 1.0);
          scene.add(box(0.10, 1.16, 0.12, paint, 1.02, 0.58, 0.18));
          scene.add(box(0.95, 0.075, 0.09, paint, 0.60, 1.15, 0.18));
          const nz = new THREE.Group();
          nz.add(cyl(0.022, 0.055, 0.10, 16, steel, 0, 0.05, 0));
          nz.add(cyl(0.024, 0.024, 0.95, 14, steel, 0, 0.575, 0));
          nz.add(cyl(0.042, 0.042, 0.06, 14, std(0x39414a, 0.45, 0.5), 0, 0.86, 0));
          const part = makeMlccPart(0.095); part.position.set(0, -0.026, 0); nz.add(part);
          const NZ0 = 0.20;
          nz.position.set(0.169, NZ0, 0.18); scene.add(nz);
          addWorker(scene, 1.25, -2.6, FLOOR, 1);
          hallLights(scene);
          addKeyLight(scene, 0xeaf2ff, 30, [0.3, 2.0, 1.6], [0.1, 0.3, 0.1], 0.9);
          return {
            scene,
            track: camTrack([
              { t: 0, pos: [0.1, 1.52, 4.35], look: [-0.16, 0.42, 0.0], fov: 36 },
              { t: 3.2, pos: [0.2, 1.0, 2.5], look: [0.02, 0.34, 0.1], fov: 33 },
              { t: 5.6, pos: [0.22, 0.56, 1.42], look: [0.169, 0.30, 0.17], fov: 28 },
              { t: 8, pos: [0.19, 0.37, 0.86], look: [0.169, 0.30, 0.18], fov: 26 },
            ]),
            animate: (t) => {
              reel.rotation.z = -t * 0.42;
              feeder.userData.sprocket.rotation.y = t * 0.8;
              nz.position.y = NZ0 + 0.13 * smooth((t - 1.4) / 3.2);
            }
          };
        }
      },
      {
        title: '叠层剖面 · 千层陶瓷介质与镍内电极交错',
        build(renderer) {
          const scene = studioScene(renderer, { env: 'dim', bg: ['#0a0e13', '#070a0e', '#030405'], fog: [0x05070a, 0.02], floor: false });
          renderer.toneMappingExposure = 1.0;
          scene.add(cyl(1.05, 1.05, 0.04, 64, std(0x1a2027, 0.4, 0.5), 0, -0.292, 0));
          const st = makeMlccStack(0.85); st.position.set(0, 0.0, 0); st.rotation.y = -0.2; scene.add(st);
          addKeyLight(scene, 0xeaf2ff, 21, [0.9, 1.3, 1.2], [0, 0, 0], 0.85);
          addRimLight(scene, 0xbcd4ff, 16, [-1.2, 0.9, -0.8], [0, 0, 0]);
          addFillLight(scene, 0xffffff, 8, [0.2, 1.0, 1.2], [0, 0, 0]);
          return {
            scene,
            track: camTrack([
              { t: 0, pos: [1.25, 0.5, 2.75], look: [0.02, 0.0, 0], fov: 26 },
              { t: 3.2, pos: [0.42, 0.24, 1.5], look: [0.06, 0.0, 0.08], fov: 23 },
              { t: 5.6, pos: [0.15, 0.10, 1.14], look: [0.17, 0.0, 0.24], fov: 21 },
              { t: 8, pos: [0.25, 0.05, 1.04], look: [0.26, 0.0, 0.30], fov: 21 },
            ]),
            animate: (t) => { st.rotation.y = -0.2 + Math.sin(t * 0.2) * 0.025; }
          };
        }
      },
      {
        title: '电容墙 · GPU 周围的 MLCC 阵列与 AI 加速卡',
        build(renderer) {
          const scene = studioScene(renderer);
          renderer.toneMappingExposure = 1.15;
          buildHall(scene, { mode: 'equip', rows: 5, zStart: -2.9 });
          scene.add(box(2.7, 0.09, 1.8, std(0x2a3037, 0.45, 0.5), 0, -0.045, 0));
          scene.add(box(2.0, 0.03, 1.28, pcbMaterial(0x1e3a33), 0, 0.015, 0));
          // GPU 封装
          scene.add(box(0.68, 0.02, 0.68, std(0x1e3a33, 0.5, 0.3), 0, 0.04, 0));
          scene.add(box(0.58, 0.012, 0.58, std(0xc5ced8, 0.25, 0.9), 0, 0.057, 0));
          scene.add(box(0.56, 0.012, 0.56, std(0x1b232d, 0.35, 0.5), 0, 0.066, 0));
          scene.add(box(0.46, 0.032, 0.46, std(0x2c384b, 0.25, 0.65), 0, 0.09, 0));
          // 两侧 2 颗 HBM4E
          for (const sx of [-1, 1]) {
            const c = makeHbmCube(0.32, false); c.position.set(sx * 0.47, 0.045, 0); scene.add(c);
          }
          // MLCC 电容墙：GPU 上下各两排 + 左右各一列
          const cer = [0xa8865c, 0x9c7c55, 0xb08e64];
          let cnt = 0;
          const put = (x, z, ry = 0, s = 0.095) => {
            const p = makeMlccPart(s, cer[cnt % 3]); p.position.set(x, 0.06, z); p.rotation.y = ry; scene.add(p); cnt++;
          };
          for (const z of [-0.40, -0.285, 0.285, 0.40]) for (let k = 0; k < 14; k++) put(-0.6825 + k * 0.105, z);
          for (const sx of [-1, 1]) for (let k = 0; k < 6; k++) put(sx * 0.80, -0.2625 + k * 0.105, Math.PI / 2);
          // 前缘金手指 + 后缘电感/电容小件
          for (let k = 0; k < 16; k++) scene.add(box(0.05, 0.02, 0.012, std(0xc8a45c, 0.28, 1.0), -0.7125 + k * 0.095, 0.032, 0.60));
          for (let k = 0; k < 6; k++) scene.add(box(0.06, 0.04, 0.05, std(0x2b3138, 0.5, 0.3), -0.15 + k * 0.06 - 0.02, 0.05, -0.555));
          hallLights(scene);
          addKeyLight(scene, 0xeaf2ff, 30, [0.4, 1.8, 1.2], [0, 0.1, 0], 0.9);
          return {
            scene,
            track: camTrack([
              { t: 0, pos: [0.0, 1.0, 2.2], look: [0, 0.1, -0.04], fov: 30 },
              { t: 4, pos: [0.36, 1.5, 3.75], look: [0, 0.1, -0.1], fov: 32 },
              { t: 8, pos: [0.2, 1.8, 6.0], look: [0, 0.25, -1.5], fov: 34 },
            ]),
            animate: (t) => { }
          };
        }
      },
    ]
  },

  /* ------------------------------------------------------------------ 12-30 */
  '2026-12-30': {
    theme: '国内首条 8 英寸硅光量产线通线：硅光晶圆 → 光栅/波导/锗探测器剖面 → 1.6T 光模块',
    clips: [
      {
        title: '硅光晶圆 · 8 英寸光芯片晶圆与光纤探针登场',
        build(renderer) {
          renderer.toneMappingExposure = 0.97;
          const scene = studioScene(renderer);
          buildHall(scene, { mode: 'equip', rows: 5, zStart: -2.8 });
          // 底座 + 8 英寸硅光晶圆（stage 0.86 / chuckR 0.82）
          scene.add(box(2.1, 0.44, 2.1, std(0x262d34, 0.5, 0.5), 0, -0.80, 0));
          scene.add(makeStage({ wafer: false, chuckR: 0.82, scale: 0.86 }));
          const wafer = makeWafer('photonics', 0.82 * 0.95 * 0.86, 0.018);
          wafer.position.set(0, 0.001, 0); scene.add(wafer);
          const paint = std(0xb2bbc4, 0.42, 0.55), steel = std(0xcfd8e1, 0.22, 1.0);
          // 检测头门架：立柱（右后）+ 横臂 + 检测头（镜筒 / 物镜 / 环形光源 / 升降轴 / 滑块）
          scene.add(box(0.10, 1.28, 0.11, paint, 1.04, 0.60, -0.22));
          scene.add(box(0.86, 0.075, 0.09, paint, 0.61, 1.20, -0.22));
          const head = new THREE.Group();
          head.add(cyl(0.060, 0.060, 0.24, 22, paint, 0, 0.26, 0));
          head.add(cyl(0.052, 0.036, 0.16, 22, steel, 0, 0.08, 0));
          head.add(cyl(0.036, 0.036, 0.006, 20, emissive(0xcfe6ff, 1.0), 0, 0.002, 0));
          const ringM = emissive(0xe6f2ff, 1.4);
          const ringL = mesh(new THREE.TorusGeometry(0.078, 0.012, 10, 36), ringM, 0, 0.022, 0);
          ringL.rotation.x = Math.PI / 2; head.add(ringL);
          head.add(cyl(0.028, 0.028, 0.50, 14, steel, 0, 0.64, 0));
          head.add(box(0.17, 0.11, 0.16, paint, 0, 0.88, 0));
          head.position.set(0.30, 0.32, -0.20); scene.add(head);
          // 左侧光纤探针：位移台 + 玻璃光纤阵列块 + 4 根探针纤 + 尾纤
          scene.add(box(0.26, 0.16, 0.22, paint, -1.02, 0.08, 0.10));
          scene.add(box(0.13, 0.07, 0.13, steel, -0.86, 0.085, 0.10));
          scene.add(box(0.15, 0.045, 0.14, phys(0xcfe2ec, { roughness: 0.1, metalness: 0.05, transparent: true, opacity: 0.6, clearcoat: 1.0 }), -0.74, 0.082, 0.10));
          const aqua = std(0x86cbd4, 0.42, 0.12);
          for (let k = 0; k < 4; k++) {
            const fb = cyl(0.0062, 0.0062, 0.19, 10, aqua, -0.575, 0.082, 0.055 + k * 0.03);
            fb.rotation.z = Math.PI / 2; scene.add(fb);
            scene.add(mesh(new THREE.SphereGeometry(0.008, 10, 8), emissive(0xbfe4ff, 1.2), -0.482, 0.082, 0.055 + k * 0.03));
          }
          scene.add(tubeBetween(new THREE.Vector3(-0.80, 0.11, 0.16), new THREE.Vector3(-1.32, 0.34, 0.36), 0.030, 0.030, aqua, 12));
          scene.add(tubeBetween(new THREE.Vector3(-0.80, 0.08, 0.19), new THREE.Vector3(-1.30, 0.30, 0.52), 0.020, 0.020, std(0x9aa3ae, 0.5, 0.3), 10));
          addWorker(scene, 1.35, -2.6, FLOOR, 1);
          addWorker(scene, -1.35, -2.7, FLOOR, 1);
          hallLights(scene);
          addKeyLight(scene, 0xeaf2ff, 30, [0.25, 2.0, 1.7], [0.08, 0.25, 0.0], 0.9);
          return {
            scene,
            track: camTrack([
              { t: 0, pos: [0.2, 1.85, 5.1], look: [0.0, 0.25, -0.03], fov: 36 },
              { t: 3.2, pos: [0.55, 1.15, 2.85], look: [-0.02, 0.14, 0.0], fov: 32 },
              { t: 5.6, pos: [0.42, 0.74, 1.52], look: [0.24, 0.08, 0.08], fov: 28 },
              { t: 8, pos: [0.30, 0.40, 0.98], look: [0.20, 0.03, 0.10], fov: 26 },
            ]),
            animate: (t) => {
              wafer.rotation.y = t * 0.07;
              ringM.emissiveIntensity = 1.4 + 0.45 * Math.sin(t * 1.7);
            }
          };
        }
      },
      {
        title: '光子剖面 · 光栅耦合器 · 硅波导 · 微环 · 锗探测器',
        build(renderer) {
          const scene = studioScene(renderer, { env: 'dim', bg: ['#0a0e13', '#070a0e', '#030405'], fog: [0x05070a, 0.02], floor: false });
          renderer.toneMappingExposure = 1.15;
          scene.add(box(2.16, 0.05, 0.98, std(0x1a2027, 0.4, 0.5), 0, -0.545, -0.06));
          const st = makePhotonicsStack(); scene.add(st);
          addKeyLight(scene, 0xeaf2ff, 26, [0.8, 1.6, 1.6], [0, 0.05, 0], 0.85);
          addRimLight(scene, 0xbcd4ff, 18, [-1.2, 1.0, -0.8], [0, 0.05, 0]);
          addFillLight(scene, 0xffffff, 11, [0.2, 1.05, 1.3], [0, 0.05, 0]);
          return {
            scene,
            track: camTrack([
              { t: 0, pos: [0.90, 1.38, 3.15], look: [-0.12, -0.14, 0.02], fov: 30 },
              { t: 3.0, pos: [-0.02, 0.72, 2.05], look: [-0.50, 0.10, 0.12], fov: 24 },
              { t: 5.2, pos: [0.05, 1.02, 1.98], look: [-0.10, 0.08, -0.02], fov: 23 },
              { t: 8, pos: [0.55, 0.40, 2.05], look: [0.47, -0.02, 0.12], fov: 23 },
            ]),
            animate: (t) => {
              st.rotation.y = Math.sin(t * 0.2) * 0.02;
              const gl = st.userData.glow; if (gl) gl.emissiveIntensity = 1.35 + 0.22 * Math.sin(t * 1.9);
            }
          };
        }
      },
      {
        title: '1.6T 光模块 · 硅光引擎、光纤阵列与交换面板',
        build(renderer) {
          const scene = studioScene(renderer, { env: 'datacenter', bg: ['#131a22', '#090d12', '#030507'], fog: [0x070a0e, 0.03] });
          renderer.toneMappingExposure = 1.12;
          buildHall(scene, { mode: 'racks', rows: 5, zStart: -2.9, spread: 1.5 });
          scene.add(box(2.75, 0.09, 1.9, std(0x2a3037, 0.45, 0.5), 0, -0.045, 0));
          scene.add(box(2.2, 0.03, 1.1, pcbMaterial(0x1e3a33), 0, 0.015, -0.02));
          // 1U 交换面板 + 8 个笼子（状态灯 + 3 个已插模块）
          scene.add(box(2.2, 0.26, 0.42, std(0x2f353c, 0.45, 0.45), 0, 0.16, -0.52));
          const cage = std(0xb6c0ca, 0.3, 0.88);
          for (let k = 0; k < 8; k++) {
            const cx = -0.77 + k * 0.22;
            scene.add(box(0.19, 0.10, 0.03, cage, cx, 0.16, -0.30));
            scene.add(box(0.155, 0.062, 0.012, std(0x0b0f14, 0.6, 0.2), cx, 0.16, -0.283));
            scene.add(mesh(new THREE.SphereGeometry(0.011, 8, 8), emissive(0x8fd0ff, 1.6), cx + 0.075, 0.215, -0.292));
            if (k === 1 || k === 4 || k === 6) {
              scene.add(box(0.172, 0.085, 0.10, std(0xb4bec9, 0.34, 0.75), cx, 0.16, -0.225));
              scene.add(box(0.03, 0.05, 0.02, std(0x2e6fa3, 0.42, 0.2), cx, 0.16, -0.170));
            }
          }
          // 台面上的 1.6T 光模块（剖开顶盖：PIC / 激光器 / 光纤阵列 / MPO + 光纤带）
          const mod = makeOpticalModule();
          mod.position.set(-0.30, 0.030, 0.10);
          scene.add(mod);
          addWorker(scene, 1.5, -2.4, FLOOR, 1);
          hallLights(scene);
          addKeyLight(scene, 0xeaf2ff, 28, [0.3, 2.0, 1.4], [-0.1, 0.08, 0.1], 0.92);
          return {
            scene,
            track: camTrack([
              { t: 0, pos: [0.05, 0.70, 1.05], look: [-0.10, 0.06, 0.08], fov: 28 },
              { t: 3.2, pos: [0.25, 0.92, 1.85], look: [-0.20, 0.07, 0.04], fov: 30 },
              { t: 5.6, pos: [0.42, 1.32, 3.15], look: [-0.10, 0.08, -0.15], fov: 32 },
              { t: 8, pos: [0.22, 1.80, 5.9], look: [0.0, 0.25, -1.4], fov: 34 },
            ]),
            animate: (t) => {
              const gl = mod.userData.glow;
              if (gl) gl.emissiveIntensity = 0.60 + 0.15 * Math.sin(t * 2.1);
            }
          };
        }
      },
    ]
  },

  /* ------------------------------------------------------------------ 12-31 */
  '2026-12-31': {
    theme: '国产刻蚀设备里程碑：中微 6 腔 ICP 刻蚀集群机台 → 腔体剖面（3D 线圈/等离子体/多区静电吸盘） → 刻蚀产线纵深',
    clips: [
      {
        title: '刻蚀机台 · 6 腔 ICP 刻蚀集群机台与 FOUP 晶圆盒登场',
        build(renderer) {
          renderer.toneMappingExposure = 1.0;
          const scene = studioScene(renderer);
          buildHall(scene, { mode: 'equip', rows: 5, zStart: -3.3, spread: 2.0 });
          const tool = makeEtchTool();
          tool.position.set(0, FLOOR, 0);
          scene.add(tool);
          addWorker(scene, 2.05, -1.35, FLOOR, 1);
          addWorker(scene, -1.95, -2.05, FLOOR, 1);
          hallLights(scene);
          addKeyLight(scene, 0xeaf2ff, 34, [1.2, 2.4, 3.4], [0, 0.05, 0.3], 0.9);
          return {
            scene,
            track: camTrack([
              { t: 0, pos: [4.20, 2.90, 8.00], look: [-0.05, -0.25, 0.10], fov: 36 },
              { t: 3.1, pos: [2.75, 1.45, 4.35], look: [0.10, 0.10, -0.05], fov: 34 },
              { t: 5.3, pos: [1.62, 0.52, 3.05], look: [0.92, 0.08, 0.78], fov: 30 },
              { t: 8, pos: [1.55, 0.42, 2.72], look: [0.92, 0.18, 0.80], fov: 31 },
            ]),
            animate: (t) => {
              tool.userData.glow.emissiveIntensity = 0.95 + 0.22 * Math.sin(t * 1.8);
            }
          };
        }
      },
      {
        title: 'ICP 腔体剖面 · 3D 线圈 · 等离子体 · 多区静电吸盘 · 高深宽比刻蚀',
        build(renderer) {
          const scene = studioScene(renderer, { env: 'dim', bg: ['#0a0e13', '#070a0e', '#030405'], fog: [0x05070a, 0.02], floor: false });
          renderer.toneMappingExposure = 1.12;
          scene.add(box(2.36, 0.06, 1.0, std(0x1a2027, 0.4, 0.5), 0, -0.60, 0));
          const ch = makeEtchChamber(); scene.add(ch);
          addKeyLight(scene, 0xeaf2ff, 26, [0.6, 1.7, 2.1], [0, 0.62, 0], 0.95);
          addRimLight(scene, 0xbcd4ff, 18, [-1.3, 1.1, -0.9], [0, 0.55, 0]);
          addFillLight(scene, 0xffffff, 13, [0.3, 0.55, 1.9], [0.02, 0.1, 0.1]);
          return {
            scene,
            track: camTrack([
              { t: 0, pos: [0.55, 0.66, 6.9], look: [0.02, 0.44, 0.05], fov: 31 },
              { t: 2.9, pos: [0.55, 1.45, 3.30], look: [0.05, 1.08, 0.0], fov: 30 },
              { t: 5.2, pos: [0.38, 0.82, 3.35], look: [0.02, -0.02, 0.10], fov: 27 },
              { t: 8, pos: [0.21, 0.80, 1.36], look: [0.03, 0.02, 0.165], fov: 27 },
            ]),
            animate: (t) => {
              ch.userData.glow.emissiveIntensity = 1.15 + 0.25 * Math.sin(t * 1.8);
              ch.userData.plasmaMat.opacity = 0.30 + 0.05 * Math.sin(t * 1.5);
            }
          };
        }
      },
      {
        title: '刻蚀产线 · 12 英寸刻蚀晶圆、成排刻蚀机台与晶圆厂纵深',
        build(renderer) {
          const scene = studioScene(renderer);
          renderer.toneMappingExposure = 1.04;
          buildHall(scene, { mode: 'equip', rows: 5, zStart: -11.4, spread: 3.75, spacing: 1.3 });
          const toolZ = [1.55, -1.05, -3.65, -6.25, -8.85];
          const tools = toolZ.map((zc) => {
            const t = makeEtchTool(); t.position.set(-1.85, FLOOR, zc); t.rotation.y = Math.PI / 2; scene.add(t); return t;
          });
          // 前景晶圆台：12 英寸刻蚀图形晶圆
          scene.add(cyl(0.46, 0.53, 0.86, 36, std(0x3c444d, 0.45, 0.6), 0.35, FLOOR + 0.43, 3.55));
          scene.add(cyl(0.50, 0.50, 0.03, 36, std(0x69737e, 0.35, 0.8), 0.35, FLOOR + 0.875, 3.55));
          const wafer = makeEtchWafer(0.42, 0.018);
          wafer.position.set(0.35, FLOOR + 0.89, 3.55); scene.add(wafer);
          const agv = addAGV(scene, { x: 0.78, z0: 2.3, z1: -4.9 });
          addWorker(scene, -0.02, 0.85, FLOOR, 1);
          addWorker(scene, 0.52, -5.3, FLOOR, 1);
          hallLights(scene);
          addKeyLight(scene, 0xeaf2ff, 34, [0.9, 2.3, 4.4], [0.25, -0.12, 3.2], 0.9);
          addKeyLight(scene, 0xeaf2ff, 40, [1.4, 2.6, 2.2], [-1.3, 0.15, 0.2], 0.95);
          return {
            scene,
            track: camTrack([
              { t: 0, pos: [0.56, 0.10, 4.15], look: [0.30, -0.17, 3.56], fov: 28 },
              { t: 3.0, pos: [0.92, 0.50, 5.62], look: [0.28, -0.10, 2.7], fov: 31 },
              { t: 5.5, pos: [1.30, 1.10, 6.6], look: [-0.92, 0.0, 0.3], fov: 33 },
              { t: 8, pos: [1.80, 1.72, 8.55], look: [-1.10, 0.16, -3.3], fov: 35 },
            ]),
            animate: (t) => {
              agv.g.position.z = agv.z0 + (agv.z1 - agv.z0) * smooth(t / 8);
              tools.forEach((tt, i) => { tt.userData.glow.emissiveIntensity = 0.7 + 0.22 * Math.sin(t * 1.6 + i * 1.1); });
            }
          };
        }
      },
    ]
  },
};

export const DAY_KEYS = Object.keys(DAYS);
