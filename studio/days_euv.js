// days_euv.js —— 2027-01-02「High-NA EUV」专场分镜（独立日模块，替代整文件重推 days.js）
// 导出 DAY_EUV = { '2027-01-02': { theme, clips:[3] } }，由 film.html 合并进 DAYS。
// 说明：以下 studioScene / hallLights / smooth 与 days.js 内同名局部辅助函数逐行一致，
//       因 days.js 未导出它们，这里内联副本；道具来自 props.js 与 props_euv.js。
import {
  THREE, setBackdrop, applyEnv, camTrack, makeFloor, addKeyLight, addRimLight, addFillLight,
  std, box, cyl
} from './kit.js';
import { makeWafer, addWorker, buildHall } from './props.js';
import { makeFoup, makeHighNaScanner, makeHighNaOptics, makeDramArray } from './props_euv.js';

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

function smooth(t) { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); }

export const DAY_EUV = {
  '2027-01-02': {
    theme: 'High-NA EUV 首次导入 DRAM 量产：三星 2027 验证 / 2028 首家量产 → High-NA EUV 机台 / 0.55 NA 反射式光路剖面 / 0a DRAM 电容柱阵列',
    clips: [
      {
        title: 'High-NA EUV 机台 · 洁净光刻间里的下一代光刻机',
        build(renderer) {
          renderer.toneMappingExposure = 1.0;
          const scene = studioScene(renderer);
          buildHall(scene, { mode: 'equip', rows: 4, zStart: -4.4, spread: 2.95, spacing: 1.45 });
          const sc = makeHighNaScanner(); sc.position.set(0, FLOOR, 0); scene.add(sc);
          // 天车 OHT（吊着一个 FOUP 沿轨道滑过）
          scene.add(box(8.0, 0.05, 0.08, std(0x44505c, 0.45, 0.55), 0, FLOOR + 3.40, 0.9));
          const oht = new THREE.Group();
          oht.add(box(0.32, 0.12, 0.32, std(0x3a444f, 0.45, 0.55), 0, -0.06, 0));
          oht.add(box(0.05, 0.40, 0.05, std(0x9aa5b0, 0.4, 0.6), 0, -0.30, 0));
          const hf = makeFoup(); hf.position.set(0, -0.46, 0); oht.add(hf);
          oht.position.set(2.6, FLOOR + 3.38, 0.9); scene.add(oht);
          addWorker(scene, 2.05, -1.15, FLOOR, 1);
          addWorker(scene, -2.15, -2.75, FLOOR, 1);
          hallLights(scene);
          addKeyLight(scene, 0xeaf2ff, 30, [2.6, 3.3, 5.4], [0, 0.2, 0], 0.9);
          addKeyLight(scene, 0xdfeaff, 18, [-2.3, 1.9, 4.4], [0, 0.1, 0], 0.85);
          addRimLight(scene, 0xbcd4ff, 22, [-2.4, 2.6, -3.4], [0, 0.2, 0]);
          return {
            scene,
            track: camTrack([
              { t: 0, pos: [3.20, 1.00, 7.60], look: [-0.30, 0.25, 0.0], fov: 36 },
              { t: 3.0, pos: [1.80, 0.40, 4.60], look: [0.0, 0.02, 0.25], fov: 33 },
              { t: 5.6, pos: [1.05, 0.02, 3.35], look: [0.0, -0.26, 0.45], fov: 31 },
              { t: 8, pos: [0.40, -0.16, 3.15], look: [0.0, -0.30, 0.62], fov: 30 },
            ]),
            animate: (t) => {
              const bl = sc.userData.blade;
              const a1 = smooth((t - 0.3) / 1.1);   // 从左侧 FOUP 抽出到正前方
              const a2 = smooth((t - 1.4) / 2.4);   // 平移到中央装载口
              const a3 = smooth((t - 3.8) / 2.4);   // 推入装载互锁腔
              bl.position.x = -0.70 + 0.70 * a2;
              bl.position.z = 0.80 + 0.38 * a1 - 0.58 * a3;
              bl.position.y = 0.68;
              sc.userData.slotGlow.emissiveIntensity = 0.55 + 1.2 * a3 + 0.12 * Math.sin(t * 3.1);
              oht.position.x = 2.7 - 0.55 * t;
            }
          };
        }
      },
      {
        title: '0.55 NA 反射式光路 · 锡滴光源 → 反射掩模 → 六片反射镜 → 晶圆',
        build(renderer) {
          renderer.toneMappingExposure = 1.02;
          const scene = studioScene(renderer, { env: 'dim', bg: ['#0a0e13', '#070a0e', '#030405'], fog: [0x05070a, 0.02], floor: false });
          const op = makeHighNaOptics(); op.position.set(0, FLOOR, 0); scene.add(op);
          const pg = op.userData.path;
          const pl = new THREE.PointLight(0xe6dcff, 2.4, 2.0, 2); pl.position.set(-0.52, 1.16, 0.28); pg.add(pl);
          const wl2 = new THREE.PointLight(0xd8cdff, 1.0, 1.0, 2); wl2.position.set(0.0, 0.40, 0.18); pg.add(wl2);
          scene.add(new THREE.HemisphereLight(0x8ea5bb, 0x121820, 0.5));
          addKeyLight(scene, 0xeaf2ff, 34, [-0.6, 3.2, 4.6], [0, 0.42, 0], 0.9);
          addKeyLight(scene, 0xdfeaff, 18, [1.8, 2.4, 3.4], [0, 0.5, 0], 0.85);
          addKeyLight(scene, 0xd9e6ff, 38, [-2.2, 0.8, 2.0], [0, 0.45, 0], 1.0);
          addKeyLight(scene, 0xe6eeff, 38, [2.4, 1.2, 2.4], [0, 0.45, 0], 1.0);
          addFillLight(scene, 0xffffff, 6, [-0.2, 0.6, 4.4], [0, 0.4, 0]);
          return {
            scene,
            track: camTrack([
              { t: 0, pos: [-0.85, 0.52, 6.05], look: [0.0, 0.40, 0.0], fov: 34 },
              { t: 3.0, pos: [-0.42, 1.18, 4.30], look: [-0.12, 1.12, 0.0], fov: 32 },
              { t: 5.4, pos: [-0.30, 0.02, 3.60], look: [-0.04, -0.28, 0.0], fov: 31 },
              { t: 8, pos: [-0.16, -0.48, 2.60], look: [0.0, -0.70, 0.0], fov: 29 },
            ]),
            animate: (t) => {
              pl.intensity = 2.3 + 0.35 * Math.sin(t * 5.3);
              wl2.intensity = 0.95 + 0.18 * Math.sin(t * 2.7 + 1.0);
            }
          };
        }
      },
      {
        title: '0a DRAM · 电容柱阵列、12 英寸图形晶圆与两台 High-NA EUV 机台',
        build(renderer) {
          renderer.toneMappingExposure = 1.02;
          const scene = studioScene(renderer);
          buildHall(scene, { mode: 'equip', rows: 4, zStart: -8.8, spread: 4.0, spacing: 1.45 });
          // 前景基座 + 0a DRAM 电容柱阵列剖面块
          scene.add(box(1.36, 0.44, 1.02, std(0x2b323a, 0.45, 0.5), 0, FLOOR + 0.22, 0.78));
          scene.add(box(1.40, 0.03, 1.06, std(0x6a747f, 0.35, 0.8), 0, FLOOR + 0.455, 0.78));
          const arr = makeDramArray(); arr.position.set(0, FLOOR + 0.47, 0.78); scene.add(arr);
          // 后方斜立的 12 英寸图形晶圆
          scene.add(cyl(0.34, 0.40, 0.86, 32, std(0x39424d, 0.45, 0.55), 0, FLOOR + 0.43, -1.72));
          scene.add(cyl(0.42, 0.42, 0.03, 32, std(0x6f7a86, 0.35, 0.8), 0, FLOOR + 0.875, -1.72));
          const bigW = makeWafer('silicon', 0.56, 0.02);
          bigW.traverse((o) => {
            if (!o.isMesh || !o.material) return;
            const mats = Array.isArray(o.material) ? o.material : [o.material];
            mats.forEach((m, i) => {
              if (m && m.map) {
                const c = m.clone(); c.color.setHex(0x9aa5b3); c.envMapIntensity = 1.0; c.roughness = 0.5;
                if (Array.isArray(o.material)) o.material[i] = c; else o.material = c;
              }
            });
          });
          bigW.rotation.x = 1.12; bigW.position.set(0, FLOOR + 1.42, -1.64); scene.add(bigW);
          // 两台 High-NA EUV 机台 + 工人
          const s1 = makeHighNaScanner(); s1.position.set(-1.40, FLOOR, -5.2); scene.add(s1);
          const s2 = makeHighNaScanner(); s2.position.set(1.40, FLOOR, -5.2); scene.add(s2);
          addWorker(scene, -0.62, -3.45, FLOOR, 1);
          addWorker(scene, 1.05, -3.05, FLOOR, 1);
          hallLights(scene);
          addKeyLight(scene, 0xeaf2ff, 26, [0.9, 1.6, 2.6], [0, -0.28, 0.7], 0.9);
          addKeyLight(scene, 0xdfeaff, 14, [-1.4, 1.9, 3.2], [0, 0.0, -1.2], 0.9);
          addKeyLight(scene, 0xeaf2ff, 30, [1.2, 2.8, -1.6], [-0.6, 0.3, -4.4], 0.95);
          return {
            scene,
            track: camTrack([
              { t: 0, pos: [0.36, 0.12, 1.70], look: [0.0, -0.16, 0.80], fov: 26 },
              { t: 2.6, pos: [0.92, 0.50, 3.30], look: [0.0, -0.20, 0.78], fov: 31 },
              { t: 5.2, pos: [1.35, 0.98, 4.90], look: [0.0, 0.05, -0.80], fov: 33 },
              { t: 8, pos: [1.55, 1.78, 7.60], look: [-0.05, 0.30, -3.80], fov: 37 },
            ])
          };
        }
      },
    ]
  },
};
