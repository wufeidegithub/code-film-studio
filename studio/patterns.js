// patterns.js —— 九个「微距剖面 / 表面图形」程序化 Canvas 贴图（2048×2048）
import { mulberry32, makeCanvas, canvasTex } from './kit.js';

const S = 2048;

function speckle(g, rnd, n, minA = 0.03, maxA = 0.09, col = '220,225,235') {
  for (let i = 0; i < n; i++) {
    g.fillStyle = `rgba(${col},${minA + rnd() * (maxA - minA)})`;
    const x = rnd() * S, y = rnd() * S, r = 1 + rnd() * 3.5;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
}

/* 1. interconnect —— 12-18：晶圆微观电路走线与金属互连 */
function interconnect(g) {
  const rnd = mulberry32(1818);
  const bg = g.createLinearGradient(0, 0, S, S);
  bg.addColorStop(0, '#1c2638'); bg.addColorStop(0.5, '#243049'); bg.addColorStop(1, '#1a2334');
  g.fillStyle = bg; g.fillRect(0, 0, S, S);
  // 氧化膜薄膜干涉色晕
  for (let i = 0; i < 26; i++) {
    const x = rnd() * S, y = rnd() * S, r = 200 + rnd() * 480;
    const col = ['rgba(120,90,190,0.20)', 'rgba(80,150,210,0.16)', 'rgba(170,90,160,0.14)', 'rgba(90,190,200,0.12)'][Math.floor(rnd() * 4)];
    const rg = g.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, col); rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg; g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  // 底层细网格
  g.strokeStyle = 'rgba(110,140,190,0.20)'; g.lineWidth = 2;
  for (let x = 0; x <= S; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, S); g.stroke(); }
  for (let y = 0; y <= S; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(S, y); g.stroke(); }

  // 晶体管阵列区块（细密小方块）
  function arrayBlock(bx, by, bw, bh, cw, ch) {
    g.save(); g.beginPath(); g.rect(bx, by, bw, bh); g.clip();
    g.fillStyle = 'rgba(25,35,55,0.75)'; g.fillRect(bx, by, bw, bh);
    for (let y = by; y < by + bh; y += ch) for (let x = bx; x < bx + bw; x += cw) {
      g.fillStyle = `rgba(${90 + Math.floor(rnd() * 60)},${120 + Math.floor(rnd() * 60)},${170 + Math.floor(rnd() * 60)},0.55)`;
      g.fillRect(x + 2, y + 2, cw - 4, ch - 4);
    }
    g.restore();
    g.strokeStyle = 'rgba(180,205,235,0.5)'; g.lineWidth = 3; g.strokeRect(bx, by, bw, bh);
  }
  arrayBlock(150, 180, 560, 420, 22, 26);
  arrayBlock(1420, 1560, 520, 340, 20, 22);
  arrayBlock(1680, 240, 280, 560, 18, 24);

  // 金属走线（银 / 金）
  function line(x1, y1, x2, y2, w, col) {
    const grd = col === 'gold'
      ? g.createLinearGradient(x1, y1, x2, y2)
      : g.createLinearGradient(x1, y1, x2, y2);
    if (col === 'gold') { grd.addColorStop(0, '#8c6a35'); grd.addColorStop(0.45, '#f2d8a2'); grd.addColorStop(0.6, '#d4ae6a'); grd.addColorStop(1, '#8c6a35'); }
    else { grd.addColorStop(0, '#6e7a88'); grd.addColorStop(0.45, '#eaf1f8'); grd.addColorStop(0.6, '#b8c4d0'); grd.addColorStop(1, '#6e7a88'); }
    g.save();
    g.strokeStyle = grd; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round';
    g.shadowColor = col === 'gold' ? 'rgba(255,210,130,0.55)' : 'rgba(180,215,255,0.45)';
    g.shadowBlur = 10;
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    g.restore();
  }
  const cols = ['silver', 'silver', 'gold'];
  for (let i = 0; i < 12; i++) {
    // 横线
    const y = 120 + i * 158 + (rnd() - 0.5) * 50;
    line(0, y, S, y, 14 + rnd() * 16, cols[i % 3]);
  }
  for (let i = 0; i < 9; i++) {
    const x = 150 + i * 210 + (rnd() - 0.5) * 60;
    line(x, 0, x, S, 12 + rnd() * 14, cols[(i + 1) % 3]);
  }
  // 局部折线走线
  for (let i = 0; i < 14; i++) {
    let x = rnd() * S, y = rnd() * S;
    g.save(); g.strokeStyle = 'rgba(225,236,248,0.9)'; g.lineWidth = 8 + rnd() * 6; g.lineJoin = 'round';
    g.shadowColor = 'rgba(180,215,255,0.5)'; g.shadowBlur = 8;
    g.beginPath(); g.moveTo(x, y);
    for (let s = 0; s < 3; s++) { if (rnd() > 0.5) x += (rnd() - 0.5) * 700; else y += (rnd() - 0.5) * 500; g.lineTo(x, y); }
    g.stroke(); g.restore();
  }
  // 过孔
  for (let i = 0; i < 220; i++) {
    const x = rnd() * S, y = rnd() * S;
    g.fillStyle = 'rgba(240,246,255,0.92)'; g.beginPath(); g.arc(x, y, 9 + rnd() * 5, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(40,55,80,0.9)'; g.beginPath(); g.arc(x, y, 4, 0, Math.PI * 2); g.fill();
  }
  // 高光扫过
  const gl = g.createLinearGradient(0, 0, S, S);
  gl.addColorStop(0.4, 'rgba(255,255,255,0)'); gl.addColorStop(0.5, 'rgba(255,255,255,0.09)'); gl.addColorStop(0.6, 'rgba(255,255,255,0)');
  g.fillStyle = gl; g.fillRect(0, 0, S, S);
}

/* 2. stack —— 12-20：多层硅芯片堆叠 + 金属凸点 + 金色键合线（剖面） */
function drawStack(g, opts) {
  const { layers, wireBonds = true, tsv = false, seed = 7, interposer = false } = opts;
  const rnd = mulberry32(seed);
  // 塑封料底
  g.fillStyle = '#191d23'; g.fillRect(0, 0, S, S);
  speckle(g, rnd, 2600, 0.03, 0.12, '190,195,205');
  // 塑封料上细微玻璃纤维纹理
  g.strokeStyle = 'rgba(120,128,140,0.10)'; g.lineWidth = 2;
  for (let i = 0; i < 360; i++) { const x = rnd() * S, y = rnd() * S; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 160, y + (rnd() - 0.5) * 26); g.stroke(); }

  // 基板 / 引线框架
  const subY = 1710, subH = 240;
  const subG = g.createLinearGradient(0, subY, 0, subY + subH);
  subG.addColorStop(0, '#2a3a34'); subG.addColorStop(0.5, '#1c2b27'); subG.addColorStop(1, '#14201d');
  g.fillStyle = subG; g.fillRect(120, subY, S - 240, subH);
  // 基板铜走线
  g.fillStyle = 'rgba(200,160,90,0.75)';
  for (let k = 0; k < 30; k++) {
    const x = 180 + k * 60 + rnd() * 12;
    g.fillRect(x, subY + 22, 26, 70);
  }
  g.strokeStyle = 'rgba(150,170,160,0.35)'; g.lineWidth = 3;
  for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(160, subY + 120 + k * 20); g.lineTo(S - 160, subY + 120 + k * 20); g.stroke(); }
  // 基板焊盘
  for (let k = 0; k < 44; k++) { g.fillStyle = 'rgba(226,196,128,0.9)'; g.fillRect(170 + k * 40, subY - 14, 22, 14); }

  // 底部凸点
  function bumpsRow(x0, x1, y, r = 16) {
    for (let x = x0; x <= x1; x += 56) {
      const bg = g.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r);
      bg.addColorStop(0, '#f2f6fb'); bg.addColorStop(0.6, '#aeb9c6'); bg.addColorStop(1, '#5c6672');
      g.fillStyle = bg; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(30,40,50,0.5)'; g.lineWidth = 2; g.stroke();
    }
  }

  // 各层 die（自下而上）
  let prevTop = subY;
  for (let i = 0; i < layers.length; i++) {
    const L = layers[i];
    const y0 = L.y, h = L.h, x0 = S / 2 - L.w / 2;
    // 凸点
    bumpsRow(x0 + 26, x0 + L.w - 26, y0 + h + 10);
    // 硅片
    const sg = g.createLinearGradient(0, y0, 0, y0 + h);
    sg.addColorStop(0, '#7c8ea6'); sg.addColorStop(0.18, '#56677e'); sg.addColorStop(0.6, '#33415a'); sg.addColorStop(1, '#212c40');
    g.fillStyle = sg; g.fillRect(x0, y0, L.w, h);
    // 硅片表面金属层纹理
    g.fillStyle = 'rgba(200,215,235,0.18)';
    for (let x = x0 + 20; x < x0 + L.w - 20; x += 44) g.fillRect(x, y0 + 8, 20, h - 16);
    // 边缘高光
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x0, y0, L.w, 5);
    g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(x0, y0 + h - 6, L.w, 6);
    g.strokeStyle = 'rgba(10,15,20,0.8)'; g.lineWidth = 4; g.strokeRect(x0, y0, L.w, h);

    // 键合线：由上一层（或基板）连到本层上表面
    if (wireBonds) {
      for (const s of [-1, 1]) {
        for (let k = 0; k < 5; k++) {
          const sx = S / 2 + s * (L.w / 2 - 40 - k * 46);
          const ex = S / 2 + s * (L.w / 2 - 20 + k * 50 + (i === 0 ? 120 : 0));
          const ey = (i === 0 ? subY - 16 : layers[i - 1].y - 12);
          const peak = Math.min(sy(y0), ey) - 90 - k * 8;
          g.save();
          g.strokeStyle = '#d6b06a'; g.lineWidth = 11; g.lineCap = 'round';
          g.shadowColor = 'rgba(255,215,140,0.6)'; g.shadowBlur = 12;
          g.beginPath(); g.moveTo(sx, y0 + 8); g.quadraticCurveTo(sx + s * 26, peak, ex, ey); g.stroke();
          g.restore();
          // 焊点小球
          g.fillStyle = '#e8cf98'; g.beginPath(); g.arc(sx, y0 + 8, 16, 0, Math.PI * 2); g.fill();
          g.beginPath(); g.arc(ex, ey, 16, 0, Math.PI * 2); g.fill();
        }
      }
    }
    // TSV 硅通孔
    if (tsv) {
      for (let k = 0; k < L.w / 90; k++) {
        const x = x0 + 70 + k * 90;
        const tg = g.createLinearGradient(x - 10, 0, x + 10, 0);
        tg.addColorStop(0, '#7d8792'); tg.addColorStop(0.45, '#f0f4f9'); tg.addColorStop(1, '#6a7480');
        g.fillStyle = tg; g.fillRect(x - 9, y0 + 3, 18, h - 6);
        g.fillStyle = 'rgba(230,200,150,0.85)'; g.fillRect(x - 14, y0, 28, 12);
        g.fillRect(x - 14, y0 + h - 12, 28, 12);
      }
    }
    prevTop = y0;
  }

  // 顶部钝化层 / 塑封帽
  g.fillStyle = 'rgba(60,70,86,0.55)';
  g.fillRect(140, 60, S - 280, 58);
  g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(140, 60, S - 280, 8);
  // 引线框架（两侧）
  const lg = g.createLinearGradient(0, 0, 120, 0);
  lg.addColorStop(0, '#6e7783'); lg.addColorStop(0.5, '#d7dee6'); lg.addColorStop(1, '#6e7783');
  g.fillStyle = lg; g.fillRect(40, 1000, 110, 760);
  g.fillStyle = lg; g.fillRect(S - 150, 1000, 110, 760);

  if (interposer) {
    // 底部硅中介层 + RDL
    g.fillStyle = '#2b3b57'; g.fillRect(140, subY - 70, S - 280, 70);
    g.fillStyle = 'rgba(220,230,245,0.55)';
    for (let k = 0; k < 34; k++) g.fillRect(200 + k * 52, subY - 46, 30, 10);
    g.fillStyle = '#d5b277';
    for (let k = 0; k < 34; k++) g.fillRect(200 + k * 52, subY - 68, 30, 8);
  }
}
function sy(y) { return y; }

/* 3. hbm —— 12-21：HBM 多层堆叠 + TSV + 硅桥互连 */
function hbm(g) {
  const layers = [
    { y: 1500, h: 130, w: 1560 },
    { y: 1310, h: 110, w: 1280 },
    { y: 1140, h: 110, w: 1280 },
    { y: 970, h: 110, w: 1280 },
    { y: 800, h: 110, w: 1280 },
    { y: 630, h: 110, w: 1280 },
    { y: 460, h: 110, w: 1280 },
    { y: 290, h: 110, w: 1280 },
  ];
  drawStack(g, { layers, wireBonds: false, tsv: true, seed: 2121, interposer: true });
  // 额外：硅桥互连（两个小矩形块）
  const g2 = g.createLinearGradient(0, 1400, 0, 1500);
  g2.addColorStop(0, '#cfd7e2'); g2.addColorStop(1, '#798592');
  g.fillStyle = g2; g.fillRect(170, 1418, 210, 70); g.fillRect(S - 380, 1418, 210, 70);
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(170, 1480, 210, 6); g.fillRect(S - 380, 1480, 210, 6);
  // RDL 重布线层
  g.fillStyle = 'rgba(205,170,105,0.9)';
  for (let k = 0; k < 18; k++) { g.fillRect(220 + k * 96, 1640, 56, 12); }
  g.fillStyle = 'rgba(190,205,225,0.45)';
  for (let k = 0; k < 18; k++) { g.fillRect(260 + k * 96, 1660, 30, 10); }
}

/* 4. litho —— 12-22：晶圆表面光刻图形阵列与薄膜层次 */
function litho(g) {
  const rnd = mulberry32(2222);
  const bg = g.createLinearGradient(0, 0, S, S);
  bg.addColorStop(0, '#b9c5d1'); bg.addColorStop(0.5, '#a7b4c2'); bg.addColorStop(1, '#8d9aa9');
  g.fillStyle = bg; g.fillRect(0, 0, S, S);
  const n = 6, pitch = S / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const x = i * pitch + 20, y = j * pitch + 20, w = pitch - 40;
    // 薄膜干涉底色
    const tints = [['#c6d7e6', '#b6cfe0'], ['#cfc6df', '#c0b5d6'], ['#c2d8cf', '#b0cec3'], ['#d8cfbc', '#c9bfa9'], ['#c4cfe2', '#b3c0d8']];
    const t = tints[Math.floor(rnd() * tints.length)];
    const cg = g.createLinearGradient(x, y, x + w, y + w);
    cg.addColorStop(0, t[0]); cg.addColorStop(1, t[1]);
    g.fillStyle = cg; g.fillRect(x, y, w, w);
    // 单元格内分区
    const cols = 2 + Math.floor(rnd() * 2), rows = 2 + Math.floor(rnd() * 2);
    const cw = w / cols, ch = w / rows;
    for (let a = 0; a < cols; a++) for (let b = 0; b < rows; b++) {
      const bx = x + a * cw + 10, by = y + b * ch + 10, bw = cw - 20, bh = ch - 20;
      // 沟槽 / 阵列
      if (rnd() < 0.5) {
        g.fillStyle = 'rgba(60,80,105,0.28)';
        for (let yy = by; yy < by + bh; yy += 14) g.fillRect(bx, yy, bw, 6);
      } else {
        g.fillStyle = 'rgba(70,90,115,0.25)';
        for (let xx = bx; xx < bx + bw; xx += 14) g.fillRect(xx, by, 6, bh);
      }
      // 台阶高光
      g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(bx, by, bw, 4);
      g.fillStyle = 'rgba(15,25,35,0.4)'; g.fillRect(bx, by + bh - 5, bw, 5);
      g.strokeStyle = 'rgba(30,45,60,0.55)'; g.lineWidth = 3; g.strokeRect(bx, by, bw, bh);
    }
    g.strokeStyle = 'rgba(20,30,42,0.8)'; g.lineWidth = 8; g.strokeRect(x, y, w, w);
    g.strokeStyle = 'rgba(240,248,255,0.5)'; g.lineWidth = 2; g.strokeRect(x + 5, y + 5, w - 10, w - 10);
  }
  // 划线槽
  g.strokeStyle = 'rgba(20,28,38,0.95)'; g.lineWidth = 40;
  for (let i = 0; i <= n; i++) { const p = i * pitch; g.beginPath(); g.moveTo(p, 0); g.lineTo(p, S); g.moveTo(0, p); g.lineTo(S, p); g.stroke(); }
  // 光刻胶反光
  const gl = g.createLinearGradient(0, 0, S, S * 1.2);
  gl.addColorStop(0.35, 'rgba(255,255,255,0)'); gl.addColorStop(0.5, 'rgba(255,255,255,0.14)'); gl.addColorStop(0.65, 'rgba(255,255,255,0)');
  g.fillStyle = gl; g.fillRect(0, 0, S, S);
}

/* 5. tsv —— 12-23：存储芯片层叠 + TSV 通孔阵列 */
function tsv(g) {
  const layers = [
    { y: 1560, h: 150, w: 1600 },
    { y: 1350, h: 130, w: 1400 },
    { y: 1150, h: 130, w: 1400 },
    { y: 950, h: 130, w: 1400 },
    { y: 750, h: 130, w: 1400 },
    { y: 550, h: 130, w: 1400 },
    { y: 350, h: 130, w: 1400 },
  ];
  drawStack(g, { layers, wireBonds: false, tsv: true, seed: 2323 });
  // 顶部焊盘 + 侧边引线框架细节
  g.fillStyle = '#d5b277';
  for (let k = 0; k < 12; k++) g.fillRect(360 + k * 116, 320, 44, 16);
}

/* 6. sic —— 12-24：SiC 衬底 / 外延层 / 器件单元与金属电极 */
function sic(g) {
  const rnd = mulberry32(2424);
  // 深灰 SiC 衬底
  const bg = g.createLinearGradient(0, 0, S, S);
  bg.addColorStop(0, '#3b4046'); bg.addColorStop(0.5, '#33383e'); bg.addColorStop(1, '#282c31');
  g.fillStyle = bg; g.fillRect(0, 0, S, S);
  // 外延层（浅灰半透明）铺在器件区
  g.fillStyle = 'rgba(168,178,182,0.9)';
  g.fillRect(0, 260, S, 300);
  g.fillStyle = 'rgba(200,208,212,0.5)'; g.fillRect(0, 260, S, 60);
  g.fillStyle = 'rgba(90,100,105,0.5)'; g.fillRect(0, 540, S, 30);
  // 器件单元阵列
  const n = 4, pitchX = 512, pitchY = 400;
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) {
    const x = i * pitchX + 40, y = 640 + j * pitchY, w = pitchX - 80, h = 320;
    // 外延台面
    const eg = g.createLinearGradient(0, y, 0, y + h);
    eg.addColorStop(0, '#98a3a8'); eg.addColorStop(0.4, '#7c878d'); eg.addColorStop(1, '#4d575d');
    g.fillStyle = eg; g.fillRect(x, y, w, h);
    // 沟槽边缘
    g.strokeStyle = 'rgba(18,22,26,0.9)'; g.lineWidth = 14; g.strokeRect(x, y, w, h);
    g.strokeStyle = 'rgba(230,238,242,0.45)'; g.lineWidth = 4; g.strokeRect(x + 10, y + 10, w - 20, h - 20);
    // 顶面金属电极条
    for (let k = 0; k < 5; k++) {
      const ex = x + 30 + k * ((w - 60) / 5), ew = (w - 60) / 5 - 18;
      const mg = g.createLinearGradient(ex, 0, ex + ew, 0);
      mg.addColorStop(0, '#8b97a3'); mg.addColorStop(0.4, '#f4f8fc'); mg.addColorStop(0.7, '#c2ccd6'); mg.addColorStop(1, '#7c8894');
      g.fillStyle = mg; g.fillRect(ex, y + 40, ew, h - 80);
      g.fillStyle = 'rgba(20,26,32,0.55)'; g.fillRect(ex, y + h - 44, ew, 8);
    }
    // 小栅极焊盘
    g.fillStyle = '#2f363c';
    for (let k = 0; k < 6; k++) g.fillRect(x + 24 + k * 74, y + 14, 40, 16);
  }
  // 切削剖面（底部）
  g.fillStyle = '#20252a'; g.fillRect(0, 1830, S, 218);
  g.fillStyle = '#8f9a9f'; g.fillRect(0, 1830, S, 34);
  g.fillStyle = 'rgba(210,220,225,0.5)'; g.fillRect(0, 1830, S, 10);
  g.fillStyle = '#15191d';
  for (let k = 0; k < 40; k++) g.fillRect(40 + k * 50, 1890, 20, 80);
}

/* 7. valve —— 12-25：阀体剖面（通道 / 阀芯 / 弹簧 / 感应元件） */
function valve(g) {
  const rnd = mulberry32(2525);
  // 机加工不锈钢外壁
  const bg = g.createLinearGradient(0, 0, S, 0);
  bg.addColorStop(0, '#454f59'); bg.addColorStop(0.25, '#87939e'); bg.addColorStop(0.55, '#59646f'); bg.addColorStop(0.8, '#919da8'); bg.addColorStop(1, '#3e474f');
  g.fillStyle = bg; g.fillRect(0, 0, S, S);
  // 加工刀纹
  for (let i = 0; i < 180; i++) {
    g.strokeStyle = `rgba(255,255,255,${0.03 + rnd() * 0.05})`; g.lineWidth = 1.5;
    const y = rnd() * S; g.beginPath(); g.moveTo(0, y); g.lineTo(S, y); g.stroke();
  }
  // 剖切面 45° 剖面线（金属剖面惯例）
  g.strokeStyle = 'rgba(10,15,20,0.24)'; g.lineWidth = 3;
  for (let k = -S; k < S * 2; k += 32) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + S, S); g.stroke(); }
  // 外轮廓圆角矩形（阀体）
  function cutout(pathFn, fillStyle) { g.save(); g.beginPath(); pathFn(); g.fillStyle = fillStyle; g.fill(); g.restore(); }

  // 主通道（横向空腔）
  const chan = g.createLinearGradient(0, 900, 0, 1250);
  chan.addColorStop(0, '#0d1218'); chan.addColorStop(0.5, '#1c252f'); chan.addColorStop(1, '#0b1015');
  cutout(() => { g.roundRect(120, 900, S - 240, 350, 40); }, chan);
  g.strokeStyle = '#080c10'; g.lineWidth = 14; g.beginPath(); g.roundRect(120, 900, S - 240, 350, 40); g.stroke();
  // 通道内壁反光
  g.strokeStyle = 'rgba(210,225,240,0.25)'; g.lineWidth = 8; g.beginPath(); g.moveTo(160, 930); g.lineTo(S - 160, 930); g.stroke();

  // 左侧入口 + 上方出口通道
  cutout(() => { g.roundRect(80, 990, 160, 170, 12); }, '#0c1116');
  cutout(() => { g.roundRect(760, 300, 220, 620, 20); }, '#10161d');
  cutout(() => { g.roundRect(760, 120, 220, 200, 16); }, '#0c1116');

  // 阀芯（可移动，位于通道中）
  const spoolG = g.createLinearGradient(0, 950, 0, 1200);
  spoolG.addColorStop(0, '#f4f8fb'); spoolG.addColorStop(0.3, '#bcc7d1'); spoolG.addColorStop(0.55, '#e8eef3'); spoolG.addColorStop(1, '#8a95a0');
  cutout(() => { g.roundRect(560, 950, 640, 250, 26); }, spoolG);
  g.strokeStyle = '#080c10'; g.lineWidth = 12; g.beginPath(); g.roundRect(560, 950, 640, 250, 26); g.stroke();
  // 阀芯台阶
  cutout(() => { g.roundRect(560, 950, 110, 250, 20); }, '#98a3ae');
  cutout(() => { g.roundRect(1090, 950, 110, 250, 20); }, '#98a3ae');
  // 密封圈
  for (const x of [600, 1080]) {
    g.fillStyle = '#b0602c'; g.fillRect(x, 936, 34, 26); g.fillRect(x, 1188, 34, 26);
    g.fillStyle = 'rgba(255,235,210,0.45)'; g.fillRect(x + 4, 940, 26, 5);
  }
  // 弹簧（左侧腔体，磷青铜色）
  g.strokeStyle = '#e0b055'; g.lineWidth = 18; g.lineCap = 'round';
  for (let k = 0; k < 5; k++) {
    const x = 250 + k * 56;
    g.beginPath(); g.moveTo(x, 980); g.bezierCurveTo(x + 46, 1010, x + 46, 1140, x, 1180); g.stroke();
  }
  g.strokeStyle = 'rgba(20,26,32,0.6)'; g.lineWidth = 4;
  for (let k = 0; k < 5; k++) { const x = 250 + k * 56; g.beginPath(); g.moveTo(x, 980); g.bezierCurveTo(x + 46, 1010, x + 46, 1140, x, 1180); g.stroke(); }

  // 感应元件（陶瓷基 + 金属引线）
  cutout(() => { g.roundRect(1300, 420, 420, 300, 24); }, '#b9bfc2');
  cutout(() => { g.roundRect(1330, 450, 360, 240, 18); }, '#d6dbdb');
  g.fillStyle = '#9aa4ad';
  g.fillRect(1440, 490, 120, 160);
  g.fillStyle = '#c33';
  g.fillStyle = '#2a323a'; g.fillRect(1420, 380, 30, 60); g.fillRect(1550, 380, 30, 60);
  g.fillStyle = '#c9a25c'; g.fillRect(1414, 320, 42, 70); g.fillRect(1544, 320, 42, 70);
  // 感应探头伸入通道
  cutout(() => { g.roundRect(1300, 880, 70, 360, 10); }, '#8c97a3');
  g.fillStyle = '#d4dbdf'; g.fillRect(1300, 1170, 70, 70);

  // 加工台阶 / 倒角高光
  g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 4;
  g.beginPath(); g.roundRect(120, 900, S - 240, 350, 40); g.stroke();
  g.strokeStyle = 'rgba(15,20,25,0.6)'; g.lineWidth = 8;
  g.beginPath(); g.roundRect(116, 896, S - 232, 358, 44); g.stroke();
  // 螺纹孔（右上）
  for (let k = 0; k < 6; k++) { g.strokeStyle = 'rgba(30,38,46,0.7)'; g.lineWidth = 6; g.beginPath(); g.moveTo(1560 + k * 34, 140); g.lineTo(1580 + k * 34, 280); g.stroke(); }
}

/* 8. mask —— 12-26：掩模版铬层电路线条 + 对位标记 */
function mask(g) {
  const rnd = mulberry32(2626);
  // 石英玻璃基材
  const bg = g.createLinearGradient(0, 0, S, S);
  bg.addColorStop(0, '#d7e0e6'); bg.addColorStop(0.5, '#c4d0d8'); bg.addColorStop(1, '#aab7c1');
  g.fillStyle = bg; g.fillRect(0, 0, S, S);
  // 光学透明区微纹
  g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 2;
  for (let i = 0; i < 60; i++) { const y = rnd() * S; g.beginPath(); g.moveTo(0, y); g.lineTo(S, y + (rnd() - 0.5) * 40); g.stroke(); }

  const chrome = '#14171b';
  // 主芯片版图区块
  function region(ox, oy, w, h) {
    g.fillStyle = 'rgba(20,24,28,0.08)'; g.fillRect(ox, oy, w, h);
    g.strokeStyle = chrome; g.lineWidth = 10; g.strokeRect(ox, oy, w, h);
    // 密集直线
    for (let k = 0; k < 16; k++) {
      const y = oy + 30 + k * (h - 60) / 15;
      const x0 = ox + 20 + rnd() * 120, x1 = ox + w - 20 - rnd() * 120;
      g.lineWidth = 4 + rnd() * 6;
      g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke();
      // 弯折段
      if (rnd() > 0.5) { const bx = x0 + (x1 - x0) * (0.3 + rnd() * 0.4); g.beginPath(); g.moveTo(bx, y); g.lineTo(bx, y + (rnd() > 0.5 ? 24 : -24)); g.lineTo(bx + 60, y + (rnd() > 0.5 ? 24 : -24)); g.stroke(); }
    }
    for (let k = 0; k < 10; k++) {
      const x = ox + 30 + k * (w - 60) / 9;
      g.lineWidth = 3 + rnd() * 5;
      g.beginPath(); g.moveTo(x, oy + 30 + rnd() * 60); g.lineTo(x, oy + h - 30 - rnd() * 60); g.stroke();
    }
  }
  region(160, 420, 760, 1220);
  region(1010, 420, 880, 640);
  region(1010, 1140, 880, 500);

  // 对位标记
  function alignMark(cx, cy, s = 60) {
    g.strokeStyle = chrome; g.lineWidth = 8;
    g.strokeRect(cx - s, cy - s, 2 * s, 2 * s);
    g.strokeRect(cx - s * 0.45, cy - s * 0.45, s * 0.9, s * 0.9);
    g.beginPath(); g.moveTo(cx - s, cy); g.lineTo(cx + s, cy); g.moveTo(cx, cy - s); g.lineTo(cx, cy + s); g.stroke();
    g.fillStyle = chrome; g.fillRect(cx - 12, cy - 12, 24, 24);
  }
  alignMark(150, 150, 60); alignMark(S - 150, 150, 60); alignMark(150, S - 150, 60); alignMark(S - 150, S - 150, 60);
  alignMark(960, 741, 44);
  // 边缘边框
  g.strokeStyle = chrome; g.lineWidth = 26; g.strokeRect(40, 40, S - 80, S - 80);
  // 铬层反光
  const gl = g.createLinearGradient(0, 0, S, S);
  gl.addColorStop(0.38, 'rgba(255,255,255,0)'); gl.addColorStop(0.5, 'rgba(255,255,255,0.10)'); gl.addColorStop(0.62, 'rgba(255,255,255,0)');
  g.fillStyle = gl; g.fillRect(0, 0, S, S);
}

/* 9. eda —— 12-27：版图走线网格 + 过孔节点 + 模块边界 */
function eda(g) {
  const rnd = mulberry32(2727);
  const bg = g.createLinearGradient(0, 0, S, S);
  bg.addColorStop(0, '#d3dae1'); bg.addColorStop(0.5, '#c8d0d8'); bg.addColorStop(1, '#b6c0ca');
  g.fillStyle = bg; g.fillRect(0, 0, S, S);
  // 规则布线网格
  g.strokeStyle = 'rgba(120,136,152,0.35)'; g.lineWidth = 2;
  for (let i = 0; i <= S; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, S); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(S, i); g.stroke(); }
  // 功能模块边界
  function boundary(x, y, w, h) {
    g.fillStyle = 'rgba(120,150,180,0.10)'; g.fillRect(x, y, w, h);
    g.strokeStyle = 'rgba(50,70,92,0.75)'; g.lineWidth = 5; g.setLineDash([26, 14]); g.strokeRect(x, y, w, h); g.setLineDash([]);
  }
  boundary(140, 160, 720, 540); boundary(1040, 260, 760, 760); boundary(260, 980, 900, 760); boundary(1320, 1180, 520, 420);

  // 走线（曼哈顿，深灰冷亮）
  function trace(pts, w) {
    g.save();
    g.strokeStyle = '#2f3a45'; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round';
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.stroke();
    g.strokeStyle = 'rgba(150,175,200,0.55)'; g.lineWidth = Math.max(2, w * 0.3);
    g.stroke();
    g.restore();
  }
  for (let i = 0; i < 26; i++) {
    let x = 100 + rnd() * 1700, y = 100 + rnd() * 300;
    const pts = [[x, y]];
    for (let s = 0; s < 4; s++) {
      if (s % 2 === 0) x += (rnd() > 0.5 ? 1 : -1) * (200 + rnd() * 500);
      else y += (rnd() > 0.5 ? 1 : -1) * (120 + rnd() * 400);
      x = Math.max(80, Math.min(S - 80, x)); y = Math.max(80, Math.min(S - 80, y));
      pts.push([x, y]);
    }
    trace(pts, 10 + rnd() * 14);
  }
  // 粗总线
  for (const y of [380, 760, 1150, 1520]) { trace([[80, y], [S - 80, y]], 26); }
  for (const x of [480, 980, 1460]) trace([[x, 120], [x, S - 120]], 24);

  // 过孔节点
  for (let i = 0; i < 260; i++) {
    const x = rnd() * S, y = rnd() * S, r = 9 + rnd() * 9;
    g.fillStyle = '#e8eef4'; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#2a3540'; g.beginPath(); g.arc(x, y, r * 0.42, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(60,80,100,0.8)'; g.lineWidth = 2; g.stroke();
  }
  // 焊盘排
  for (let k = 0; k < 26; k++) {
    g.fillStyle = '#3a4652'; g.fillRect(180 + k * 26, 1880, 16, 46);
    g.fillStyle = '#e2e9f0'; g.fillRect(180 + k * 26, 1880, 16, 8);
  }
  // 斜向高光
  const gl = g.createLinearGradient(0, 0, S, S);
  gl.addColorStop(0.35, 'rgba(255,255,255,0)'); gl.addColorStop(0.5, 'rgba(255,255,255,0.12)'); gl.addColorStop(0.65, 'rgba(255,255,255,0)');
  g.fillStyle = gl; g.fillRect(0, 0, S, S);
}

/* 统一导出：绘制到 2048² canvas 并返回 CanvasTexture */
const DRAW = { interconnect, stack: (g) => drawStack(g, { layers: [{ y: 1360, h: 300, w: 1560 }, { y: 1020, h: 280, w: 1240 }, { y: 680, h: 280, w: 940 }], wireBonds: true, seed: 2020 }), hbm, litho, tsv, sic, valve, mask, eda };

export function patternTexture(name) {
  // 以 2 倍像素密度绘制（坐标仍按 2048 逻辑坐标），得到 4096×4096 细节
  const c = makeCanvas(S * 2, S * 2, (g) => { g.scale(2, 2); DRAW[name](g); });
  return canvasTex(c, { aniso: 8 });
}

export function patternNames() { return Object.keys(DRAW); }
