// days_wafer.js —— 2027-01-01「大硅片热」专场分镜（独立日模块，替代整文件重推 days.js）
// 导出 DAY_WAFER = { '2027-01-01': { theme, clips:[3] } }，由 film.html 合并进 DAYS。
// 说明：以下 studioScene / hallLights / addAGV / smooth 与 days.js 内同名局部辅助函数逐行一致，
//       因 days.js 未导出它们，这里内联副本；道具来自 props.js 与 props_wafer.js。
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
import { makeIngot, makeCzFurnace, makeWireSaw, makePolishStation, makeEpiStack, makeWaferCassette } from './props_wafer.js';

const FLOOR = -1.05;

/* ---------- 通用场景底座（与 days.js 同源） ---------- */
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

export const DAY_WAFER = {
  '2027-01-01': {
    theme: '大硅片热：TCL 中环 82 亿投建合肥 12 英寸大硅片基地 → 单晶炉拉晶 / 多线切割·抛光·外延片 / 成排片盒的大硅片产线',
    clips: [
      {
        title: '单晶炉 · 12 英寸单晶硅棒从 1420℃ 硅熔体里提拉成型',
        build(renderer) {
          renderer.toneMappingExposure = 1.0;
          const scene = studioScene(renderer);
          buildHall(scene, { mode: 'equip', rows: 5, zStart: -3.4, spread: 2.15 });
          const fur = makeCzFurnace();
          fur.position.set(0, FLOOR, 0);
          scene.add(fur);
          const warm = new THREE.PointLight(0xff9440, 7, 4.4, 2);
          warm.position.set(0, FLOOR + 1.05, 0.40); scene.add(warm);
          addWorker(scene, 2.15, -1.45, FLOOR, 1);
          addWorker(scene, -2.05, -2.3, FLOOR, 1);
          hallLights(scene);
          addKeyLight(scene, 0xeaf2ff, 30, [1.8, 2.7, 3.8], [0, 0.45, 0], 0.9);
          addKeyLight(scene, 0xffd9b0, 16, [-1.4, 1.4, 2.4], [0, 0.1, 0], 0.8);
          return {
            scene,
            track: camTrack([
              { t: 0, pos: [3.20, 1.50, 5.60], look: [0.0, 0.50, 0.0], fov: 35 },
              { t: 3.1, pos: [1.55, 0.72, 3.20], look: [0.0, 0.16, 0.02], fov: 32 },
              { t: 5.4, pos: [0.94, 0.50, 2.55], look: [0.0, 0.05, 0.02], fov: 30 },
              { t: 8, pos: [0.62, 0.40, 2.02], look: [0.0, 0.02, 0.02], fov: 28 },
            ]),
            animate: (t) => {
              const ing = fur.userData.ingot;
              ing.rotation.y = t * 0.42;
              ing.position.y = 0.858 + t * 0.040;
              fur.userData.melt.emissiveIntensity = 0.90 + 0.12 * Math.sin(t * 1.9);
              fur.userData.surf.emissiveIntensity = 1.03 + 0.10 * Math.sin(t * 1.6);
              warm.intensity = 6.4 + 0.9 * Math.sin(t * 1.6);
            }
          };
        }
      },
      {
        title: '硅片工序 · 多线切割 → 化学机械抛光 → 12 英寸外延片剖面',
        build(renderer) {
          renderer.toneMappingExposure = 1.04;
          const scene = studioScene(renderer);
          buildHall(scene, { mode: 'equip', rows: 4, zStart: -3.2, spread: 2.7, spacing: 1.35 });
          const saw = makeWireSaw(); saw.position.set(-1.75, FLOOR, 0.15); scene.add(saw);
          const pol = makePolishStation(); pol.position.set(0, FLOOR, 0); scene.add(pol);
          scene.add(box(1.16, 0.50, 0.72, std(0x232930, 0.45, 0.5), 1.75, FLOOR + 0.25, 0));
          const epi = makeEpiStack(); epi.position.set(1.75, FLOOR + 0.50, 0); scene.add(epi);
          hallLights(scene);
          addKeyLight(scene, 0xeaf2ff, 30, [-1.4, 1.5, 3.0], [-1.75, -0.30, 0], 0.9);
          addKeyLight(scene, 0xeaf2ff, 30, [0.4, 1.8, 3.2], [0.0, -0.55, 0], 0.9);
          addKeyLight(scene, 0xeaf2ff, 28, [1.9, 1.3, 3.0], [1.75, -0.32, 0], 0.9);
          addRimLight(scene, 0xbcd4ff, 22, [-1.8, 1.2, -2.2], [0, -0.4, 0]);
          return {
            scene,
            track: camTrack([
              { t: 0, pos: [-1.05, 0.18, 4.10], look: [-1.68, -0.28, 0.15], fov: 32 },
              { t: 2.3, pos: [-0.85, 0.28, 4.15], look: [-1.62, -0.28, 0.15], fov: 32 },
              { t: 4.3, pos: [0.10, 0.95, 4.10], look: [0.0, -0.50, 0.0], fov: 31 },
              { t: 6.1, pos: [1.00, 0.30, 3.80], look: [1.70, -0.35, 0.0], fov: 30 },
              { t: 8, pos: [1.70, 0.10, 3.55], look: [1.75, -0.32, 0.02], fov: 29 },
            ]),
            animate: (t) => {
              pol.userData.head.rotation.y = t * 2.4;
              pol.userData.platen.rotation.y = -t * 1.6;
              pol.userData.pad.rotation.y = -t * 1.6;
            }
          };
        }
      },
      {
        title: '大硅片产线 · 12 英寸抛光片片盒、成排片盒与洁净厂房纵深',
        build(renderer) {
          renderer.toneMappingExposure = 1.03;
          const scene = studioScene(renderer);
          buildHall(scene, { mode: 'equip', rows: 5, zStart: -11.0, spread: 3.6, spacing: 1.3 });
          // 前景圆台 + 单片 12 英寸镜面抛光片
          scene.add(cyl(0.46, 0.53, 0.86, 36, std(0x3c444d, 0.45, 0.6), 0.42, FLOOR + 0.43, 3.55));
          scene.add(cyl(0.50, 0.50, 0.03, 36, std(0x69737e, 0.35, 0.8), 0.42, FLOOR + 0.875, 3.55));
          const wafer = makeWafer('plain', 0.42, 0.018);
          wafer.position.set(0.42, FLOOR + 0.89, 3.55); scene.add(wafer);
          // 成排片盒（台车 + 开放式晶圆舟，竖插 12 英寸抛光片）
          const cz = [2.45, -0.15, -2.75, -5.35, -7.95, -10.55];
          cz.forEach((z, i) => {
            const x = -1.05 - (i % 2) * 0.06;
            scene.add(box(1.06, 0.58, 0.62, std(0x97a1ab, 0.42, 0.55), x, FLOOR + 0.33, z));
            scene.add(box(1.10, 0.045, 0.66, std(0x2b3239, 0.45, 0.5), x, FLOOR + 0.645, z));
            const cs = makeWaferCassette({ n: 11, r: 0.37, pitch: 0.048 });
            cs.rotation.y = Math.PI / 2; cs.position.set(x, FLOOR + 0.67, z); scene.add(cs);
          });
          const agv = addAGV(scene, { x: 0.80, z0: 2.2, z1: -4.8 });
          addWorker(scene, 0.52, -2.6, FLOOR, 1);
          addWorker(scene, 0.50, -7.6, FLOOR, 1);
          hallLights(scene);
          addKeyLight(scene, 0xeaf2ff, 34, [0.9, 2.3, 4.4], [0.25, -0.12, 3.2], 0.9);
          addKeyLight(scene, 0xeaf2ff, 42, [0.9, 2.6, 2.2], [-1.0, 0.05, 0.4], 0.95);
          return {
            scene,
            track: camTrack([
              { t: 0, pos: [0.72, 0.66, 5.85], look: [0.42, -0.20, 3.52], fov: 30 },
              { t: 3.0, pos: [0.96, 0.92, 6.42], look: [-0.42, -0.18, 1.75], fov: 32 },
              { t: 5.5, pos: [1.30, 1.15, 6.85], look: [-1.0, 0.0, 0.0], fov: 33 },
              { t: 8, pos: [1.85, 1.75, 8.50], look: [-1.10, 0.16, -3.6], fov: 35 },
            ]),
            animate: (t) => {
              agv.g.position.z = agv.z0 + (agv.z1 - agv.z0) * smooth(t / 8);
              wafer.rotation.y = t * 0.08;
            }
          };
        }
      },
    ]
  },
};
