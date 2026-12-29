// kit.js —— 纯代码建模共用底座：渲染器、程序化环境光、几何辅助、相机时间线
import * as THREE from '../vendor/three.module.js';

export const DUR = 8.0;
export { THREE };

/* ---------- 确定性随机 ---------- */
export function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/* ---------- Canvas 贴图 ---------- */
export function canvasTex(canvas, { srgb = true, repeat = null, aniso = 4 } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  t.anisotropy = aniso;
  return t;
}

export function makeCanvas(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  return c;
}

/* ---------- 渲染器 ---------- */
export function createRenderer(canvas, W, H, { anchors = 0.02 } = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1);
  r.setSize(W, H, false);
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = anchors ? 1.08 : 1.0;
  r.outputColorSpace = THREE.SRGBColorSpace;
  return r;
}

/* ---------- 背景渐变 + 雾 ---------- */
export function setBackdrop(scene, top = '#161d26', mid = '#0c1118', bottom = '#04060a', fogColor = 0x0b1017, fogDensity = 0.03) {
  const c = makeCanvas(64, 512, (g) => {
    const grd = g.createLinearGradient(0, 0, 0, 512);
    grd.addColorStop(0.0, top);
    grd.addColorStop(0.5, mid);
    grd.addColorStop(1.0, bottom);
    g.fillStyle = grd; g.fillRect(0, 0, 64, 512);
  });
  const t = canvasTex(c);
  scene.background = t;
  scene.fog = new THREE.FogExp2(fogColor, fogDensity);
  return t;
}

/* ---------- 程序化等距柱状环境光（PMREM） ---------- */
const ENV_PRESETS = {
  cleanroom: { stops: ['#5d6b7a', '#8796a6', '#4a5663', '#1c232b', '#080a0d'], panels: [[120, 60, 760, 96, '#ffffff', 16, 1], [1080, 40, 640, 110, '#f4f8ff', 18, 1], [640, 190, 460, 40, '#ffffff', 12, 0.85], [60, 250, 300, 46, '#dbe8ff', 16, 0.7], [1650, 235, 320, 44, '#e8f0ff', 16, 0.65], [260, 352, 900, 26, '#eef4ff', 18, 0.75]] },
  datacenter: { stops: ['#2a333f', '#4c5b6d', '#2b3440', '#121820', '#06080b'], panels: [[200, 90, 520, 56, '#dfe9ff', 18, 0.9], [1200, 70, 560, 70, '#e9f1ff', 18, 0.85], [700, 250, 340, 26, '#cfe0ff', 14, 0.6], [180, 340, 520, 20, '#a9c4ff', 16, 0.5]] },
  office: { stops: ['#7b8694', '#aeb9c6', '#6a7480', '#2a3038', '#101216'], panels: [[150, 70, 700, 90, '#ffffff', 18, 1], [1050, 60, 700, 100, '#fff8ef', 18, 0.95], [500, 220, 500, 50, '#ffffff', 16, 0.8], [80, 280, 320, 50, '#eef2ff', 18, 0.7], [1650, 280, 320, 50, '#f2f5ff', 18, 0.7]] },
  dim: { stops: ['#2f3944', '#556273', '#2e3742', '#131920', '#06080a'], panels: [[180, 110, 560, 56, '#eaf1ff', 16, 0.95], [1150, 90, 600, 70, '#e6efff', 18, 0.9], [640, 240, 420, 30, '#ffffff', 14, 0.7], [1650, 300, 280, 30, '#dbe8ff', 16, 0.55]] },
};

export function applyEnv(renderer, scene, preset = 'cleanroom', intensity = 1.0) {
  const p = ENV_PRESETS[preset] || ENV_PRESETS.cleanroom;
  const c = makeCanvas(2048, 1024, (g) => {
    const grd = g.createLinearGradient(0, 0, 0, 1024);
    grd.addColorStop(0.00, p.stops[0]);
    grd.addColorStop(0.32, p.stops[1]);
    grd.addColorStop(0.47, p.stops[2]);
    grd.addColorStop(0.60, p.stops[3]);
    grd.addColorStop(1.00, p.stops[4]);
    g.fillStyle = grd; g.fillRect(0, 0, 2048, 1024);
    for (const [x, y, w, h, col, blur, a] of p.panels) {
      g.save(); g.globalAlpha = a; g.filter = `blur(${blur}px)`; g.fillStyle = col; g.fillRect(x, y, w, h); g.restore();
    }
  });
  const tex = new THREE.CanvasTexture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const rt = pmrem.fromEquirectangular(tex);
  scene.environment = rt.texture;
  scene.environmentIntensity = intensity;
  return rt.texture;
}

/* ---------- 基础几何辅助 ---------- */
export function mesh(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
}
export function box(w, h, d, mat, x = 0, y = 0, z = 0) {
  return mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z);
}
export function cyl(rt, rb, h, seg, mat, x = 0, y = 0, z = 0) {
  return mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z);
}
export function tubeBetween(a, b, rTop, rBottom, mat, seg = 12) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const g = new THREE.CylinderGeometry(rTop, rBottom, len, seg);
  const m = new THREE.Mesh(g, mat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  return m;
}

/* ---------- 相机关键帧插值（非均匀 Hermite） ---------- */
export function camTrack(keys) {
  const asVec = k => new THREE.Vector3(k.pos[0], k.pos[1], k.pos[2]);
  const asLook = k => new THREE.Vector3(k.look[0], k.look[1], k.look[2]);
  function sample(t, getter) {
    const n = keys.length;
    if (t <= keys[0].t) return getter(keys[0]);
    if (t >= keys[n - 1].t) return getter(keys[n - 1]);
    let i = 0; while (i < n - 2 && t > keys[i + 1].t) i++;
    const k0 = keys[i], k1 = keys[i + 1];
    const h = k1.t - k0.t, u = (t - k0.t) / h;
    const kp = keys[i - 1] || k0, kn = keys[i + 2] || k1;
    const v0 = getter(k0), v1 = getter(k1), vp = getter(kp), vn = getter(kn);
    const tp = kp === k0 ? k0.t : kp.t, tn = kn === k1 ? k1.t : kn.t;
    const m0 = v1.clone().sub(vp).multiplyScalar(1 / (k1.t - tp));
    const m1 = vn.clone().sub(v0).multiplyScalar(1 / (tn - k0.t));
    const u2 = u * u, u3 = u2 * u;
    const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
    return new THREE.Vector3()
      .addScaledVector(v0, h00).addScaledVector(m0, h10 * h)
      .addScaledVector(v1, h01).addScaledVector(m1, h11 * h);
  }
  function fovAt(t) {
    const n = keys.length;
    if (t <= keys[0].t) return keys[0].fov ?? 36;
    if (t >= keys[n - 1].t) return keys[n - 1].fov ?? 36;
    let i = 0; while (i < n - 2 && t > keys[i + 1].t) i++;
    const k0 = keys[i], k1 = keys[i + 1];
    const u = (t - k0.t) / (k1.t - k0.t);
    const s = u * u * (3 - 2 * u);
    return (k0.fov ?? 36) + ((k1.fov ?? 36) - (k0.fov ?? 36)) * s;
  }
  return function apply(camera, t) {
    camera.position.copy(sample(t, asVec));
    camera.lookAt(sample(t, asLook));
    camera.fov = fovAt(t);
    camera.updateProjectionMatrix();
  };
}

/* ---------- 常用材质 ---------- */
export function std(color, roughness = 0.5, metalness = 0.4, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
}
export function phys(color, opts = {}) {
  return new THREE.MeshPhysicalMaterial({ color, roughness: 0.35, metalness: 0.5, ...opts });
}
export function emissive(color, intensity = 1.5) {
  return new THREE.MeshStandardMaterial({ color: 0x111111, emissive: color, emissiveIntensity: intensity, roughness: 0.6 });
}

/* ---------- 灯光 ---------- */
export function addKeyLight(scene, color = 0xeaf2ff, intensity = 42, pos = [0.4, 3.6, 1.6], target = [0, 0, 0], angle = 0.65) {
  const s = new THREE.SpotLight(color, intensity, 40, angle, 0.95, 1.6);
  s.position.set(...pos); s.target.position.set(...target);
  scene.add(s); scene.add(s.target);
  return s;
}
export function addRimLight(scene, color = 0xbcd4ff, intensity = 20, pos = [-3.0, 2.0, -3.0], target = [0, 0, 0]) {
  const s = new THREE.SpotLight(color, intensity, 40, 0.8, 1.0, 1.6);
  s.position.set(...pos); s.target.position.set(...target);
  scene.add(s); scene.add(s.target);
  return s;
}
export function addFillLight(scene, color = 0xffffff, intensity = 10, pos = [2.4, 1.5, 3.0], target = [0, 0, 0]) {
  const s = new THREE.SpotLight(color, intensity, 40, 0.9, 1.0, 1.6);
  s.position.set(...pos); s.target.position.set(...target);
  scene.add(s); scene.add(s.target);
  return s;
}

/* ---------- 地面 ---------- */
export function makeFloor(scene, y = 0, color = 0x0c0f13, size = 60) {
  const f = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.32 }));
  f.rotation.x = -Math.PI / 2; f.position.y = y;
  scene.add(f); return f;
}

/* ---------- 圆角挤出板 ---------- */
function roundedRectShape(w, d, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -d / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
export function roundedPlate(w, d, thick, radius, bevel, mat) {
  const geo = new THREE.ExtrudeGeometry(roundedRectShape(w, d, radius), {
    depth: thick, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 16
  });
  geo.rotateX(-Math.PI / 2);
  return new THREE.Mesh(geo, mat);
}

/* ---------- 结果：timeline builder ---------- */
export function makeFilm(scene, camera, track, animate) {
  return {
    scene, camera,
    renderAt(t) {
      track(camera, t);
      if (animate) animate(t);
    }
  };
}
