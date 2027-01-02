# code-film-studio · 纯代码建模短片工作室

不调用 AI 生图 / 生视频，也不使用任何外部模型、贴图或素材：把分镜提示词改写成可执行的 **Three.js 程序化场景**（几何体、Canvas 程序化贴图、等距柱状环境贴图、关键帧相机时间线），由**无头 Chromium（SwiftShader 软件 WebGL）逐帧渲染**，再用 **ffmpeg** 压成 H.264 MP4。

本仓库从「每日半导体写实信息流」流水线沉淀而来：15 天 × 3 条 = **45 条 8 秒 9:16 分镜**（2026-12-18、12-20 ~ 12-31、2027-01-01 ~ 01-02）全部以代码建模出片，作为可复用的程序化短片模板库与渲染管线。

## 规格

| 项目 | 参数 |
|---|---|
| 画幅 | 9:16 竖屏，720 × 1280（样张 432 × 768） |
| 时长 | 8.0 秒 / 条，24 fps，192 帧 |
| 编码 | H.264 (libx264, CRF 19, yuv420p, +faststart)，轻暗角 `vignette` + 细颗粒 `noise` |
| 风格 | 写实工业 / 洁净室冷白 + 银灰 + 极淡蓝；无字幕、无文字、无品牌、无卡通霓虹 |
| 连续性 | 每天 3 条：① 车间/工位主体登场 → ② 微距剖面/表面图形 → ③ 设备/板卡/产线远景；同一天同一色调、同一材质语言，末帧 → 首帧同向衔接 |

## 技术栈

- **渲染**：Three.js r188（WebGL / `MeshPhysicalMaterial` + PMREM 环境贴图）、Canvas 2D 程序化贴图（9 张 4096² 微距图）
- **出片**：Python 3 + Playwright（驱动无头 Chromium，`--use-angle=swiftshader` 软件光栅）+ ffmpeg（libx264）
- **场景数据**：`days.js` 用声明式配置描述每天 3 条的分镜（机位关键帧 / 灯光曝光 / 物体动画），新增一天只需加一条配置 + 需要的道具

## 目录

```
code-film-studio/
├─ studio/
│  ├─ kit.js            底座：渲染器 / 程序化环境贴图(cleanroom·datacenter·office·dim)+PMREM /
│  │                    几何(box·cyl·tubeBetween·roundedPlate) / 材质(std·phys·emissive) /
│  │                    三点布光 / 相机关键帧 Hermite 插值 camTrack / 地面 / 胶片底片框
│  ├─ props.js          共享道具库：晶圆(硅/SiC)·吸盘·载台·机械臂及夹爪·工人·洁净厅(设备列/机柜列)·
│  │                    芯片模组·植球模组·零件组·掩模版·加速卡·功率模块·ECU·服务器主板·
│  │                    量检测机柜·探针环·办公工位·双屏·光刻机台·HBM4E cube / 减薄工位 / MLCC /
│  │                    硅光(SOI 剖面·光栅耦合器·微环·锗探测器·光模块·光纤带)
│  ├─ props_etch.js     2026-12-31 刻蚀专场道具（独立模块，保持 props.js 与上游一致）：
│  │                    etchWaferTexture / makeEtchWafer / makeEtchTool / makeEtchProfile / makeEtchChamber
│  │                    （6 腔 ICP 集群机台·带孔挤出刻蚀结构·ICP 腔体剖面）
│  ├─ days_wafer.js     2027-01-01「大硅片热」独立日模块（DAY_WAFER，3 条分镜；film.html 合并进 DAYS，
│  │                    避免整文件重推 57KB 的 days.js；内含与 days.js 同源的 studioScene/hallLights/addAGV/smooth 副本）
│  ├─ props_wafer.js    2027-01-01 大硅片专场道具（独立模块）：
│  │                    makeIngot / makeCzFurnace / makeWireSaw / makePolishStation / makeEpiStack / makeWaferCassette
│  │                    （直拉单晶硅棒·CZ 单晶炉剖面·多线切割工位·CMP 抛光台·外延片剖面·晶圆片盒）
│  ├─ days_euv.js       2027-01-02「High-NA EUV」独立日模块（DAY_EUV，3 条分镜；film.html 合并进 DAYS）
│  ├─ props_euv.js      2027-01-02 High-NA EUV 专场道具（独立模块）：
│  │                    makeFoup / makeHighNaScanner / makeHighNaOptics / makeDramArray
│  │                    （FOUP 晶圆盒·High-NA EUV 扫描机整机·0.55 NA 反射式光路剖面·0a DRAM 电容柱阵列）
│  ├─ patterns.js       9 张 4096² 微距贴图（Canvas 程序化绘制）：
│  │                    interconnect / stack / hbm / litho / tsv / sic / valve / mask / eda
│  ├─ days.js           基础 13 天 × 3 条场景配置（12-18、12-20 ~ 12-31）：标题 + 机位关键帧 + 灯光/曝光 + 物体动画
│  ├─ film.html         单页播放器：?day=YYYY-MM-DD&clip=N（合并 days.js + days_wafer.js + days_euv.js 的 DAYS；不加 capture 时浏览器实时循环预览）
│  └─ render_films.py   渲染管线：preview（三帧样张）/ full（逐帧 → ffmpeg）
├─ vendor/              Three.js r188 本地依赖（不入库；首次 npm run vendor 从 node_modules 同步后离线可用）
├─ scripts/
│  └─ sync_vendor.mjs   复制 node_modules/three/build → vendor/
├─ package.json         three ^0.188.0
└─ requirements.txt     playwright
```

## 快速开始

环境要求：Node.js ≥ 18、Python 3.10+、ffmpeg/ffprobe；Chromium（Playwright 自带，或用环境变量 `CHROME_PATH` 指定已有 Chromium/Chrome）。

```bash
# 1) 安装依赖
npm install
npm run vendor                  # 把 three r188 构建产物复制到 vendor/
pip install -r requirements.txt
python3 -m playwright install chromium   # 如本机已有 Chromium 可跳过，改用 CHROME_PATH=...

# 2) 关键帧样张（0 / 4 / 8 s 三帧 → studio/out/preview/）
python3 studio/render_films.py preview                 # 45 条全部（13 基础天 + days_wafer.js + days_euv.js），约 6.5 分钟
python3 studio/render_films.py preview 2026-12-24 1    # 指定某天某条，约 12–15 秒

# 3) 正式成片（→ films/YYYY-MM-DD/clipN.mp4，已存在且 >100KB 自动跳过，--force 重渲）
python3 studio/render_films.py full                    # 单进程全部，约 80–90 分钟（2 核 SwiftShader）
python3 studio/render_films.py full 2026-12-18 1       # 单条，约 3 分钟

# 4) 双进程分片（两片交替分配 hall / macro 镜头平衡耗时）
FILM_JOBS="2026-12-18:1,2026-12-21:2" python3 studio/render_films.py full > studio/out/render_a.log 2>&1 &
```

浏览器实时预览（ES Module 必须走 HTTP，服务根为仓库根目录）：

```bash
python3 -m http.server 8000
# http://127.0.0.1:8000/studio/film.html?day=2026-12-29&clip=3
```

成片目录约定：`films/YYYY-MM-DD/clip{1,2,3}.mp4`，每条旁附 `clipN.json` 元信息（day / clip / title / theme）。

## 15 天 × 45 条场景对照

| 日期 | 主线 | clip1（登场） | clip2（微距剖面） | clip3（远景） |
|---|---|---|---|---|
| 12-18 | 存储芯片与先进晶圆制造 | 洁净车间吸盘上 300mm 晶圆，机械厅纵深推近 | `interconnect` 金属互连层：金/银走线 + 过孔阵列微距滑移 | 绿 PCB 上 3 颗封装模组 + 数据中心机柜列，拉远到冷通道 |
| 12-20 | 车规芯片 | 机械臂夹持车规模组，四周镀金引脚，产线背景 | `stack` 多层芯片堆叠 + 键合线 + 焊球阵列（zoom 2.0） | 装配工位 ECU 偏左，通道里两台车（亮灯光）+ 设备列 |
| 12-21 | 先进封装 HBM | 机械臂 + 植球模组（底部焊球阵列），封装车间 | `hbm` 8 层 DRAM 堆叠 + TSV + 微凸块 + 底部焊球 | 服务器主板（CPU + 12 根内存条）→ AI 机柜冷通道远景 |
| 12-22 | 晶圆制造与工艺设备 | 光刻机台舱门前吸盘晶圆（die 网格） | `litho` 晶圆表面图形：存储块 / 逻辑块 / 划片槽（曝光 0.7） | 8 排 × 2 列设备列的产线，AGV 沿通道行进 |
| 12-23 | 存储芯片 | 检测台面 4×3 存储颗粒阵列，机械臂探针点测 | `tsv` DRAM 阵列剖面：层叠字线 + TSV 通孔（zoom 2.0） | 绿色 PCB 上 AI 加速卡（鳍片散热 + 金手指 + 8pin 供电） |
| 12-24 | SiC 第三代半导体 | 深灰 SiC 衬底晶圆（die 台阶）+ 外延机台视窗 | `sic` 外延层 / 器件槽 / 条状电极剖面（曝光 0.85） | 白色底板 SiC 功率模块（3 组端子 + 铜排）→ 电源设备列 |
| 12-25 | 零部件与量检测 | 机械臂取放不锈钢阀体零件组 + 白色密封块 | `valve` 阀体剖面：流道 / 阀芯 / 磷青铜弹簧 / 橙色密封圈 / 传感元件（zoom 2.4） | 量检测机柜（观察窗内滑轨组件 + 状态灯）→ 厂房远景 + AGV |
| 12-26 | 光掩模 | 掩模车间台面 4 块掩模版（铬层图形 + 边框）+ 存储架 | `mask` 铬层线条 + 对位标记（石英底）微距 | 光刻机台：分体外壳留腔、透明玻璃内掩模 + 晶圆 + 光路柱 → 拉远 |
| 12-27 | 芯片设计 EDA 与版图 | 设计室工位双屏（蓝色版图线网）+ 键盘鼠标，推近右屏 | `eda` 版图：走线网格 / 斜角布线 / 过孔焊盘微距 | 晶圆探针台（探针环 + 环形 PCB + 探针）→ 产线远景 + AGV |
| 12-28 | HBM4E 提前量产（8 层 32GB / 12nm base die / MR-MUF） | 晶圆减薄（背磨）工位：门架 + 主轴箱 + 杯形砂轮贴住 die 网格超薄晶圆，冷却液喷嘴 | HBM4E cube 立体剖面：基板 + 12nm base die + 8 层 DRAM die + 层间 MR-MUF 填充 + 金色微凸块排 + 切面 TSV 立柱 | 2.5D AI 加速模组：中央大 GPU + 两侧 6 颗 HBM4E cube + 金色边缘触点 → 封装车间远景 |
| 12-29 | AI 服务器 MLCC 涨价潮 | SMT 编带供料工位：转动的编带卷盘 + 台面载带（12 袋贴片）+ 不锈钢吸嘴提起一颗贴片 | MLCC 立体剖面：两端 U 形银端头 + 12 层镍内电极与 13 层陶瓷介质交替叠层，末段贴到电极尖端 | 2.5D AI 加速卡：中央 GPU + 两侧 2 颗 HBM4E + GPU 四周 68 颗 MLCC 电容墙 + 金手指 |
| 12-30 | 国内首条 8 英寸硅光量产线通线（90nm / 氮化硅波导 / 锗外延） | 检测工位：8 英寸硅光晶圆（6×6 光芯片场区：波导束 / 微环 / 光栅点阵）+ 检测头门架（环形光源）+ 光纤探针台 + 洁净室设备列 | SOI 硅光三维剖面：Si 衬底 / BOX / Si 器件层 / SiN 波导条 + 10 齿光栅耦合器 + 倾斜光纤 + 脊形波导 + 微环（金加热电极）+ 锗探测器（双电极 + 金焊盘） | 1.6T 硅光光模块（剖开顶盖：PIC + CW 激光器 + 玻璃 FAU + 8 芯光纤带 + 蓝色 MPO）+ 1U 交换面板 8 笼子 → 数据中心机柜通道远景 |
| 12-31 | 中微 Primo Nanova 12 英寸 ICP 刻蚀设备全球出货破 2000 腔（国产刻蚀设备里程碑） | 洁净室 6 腔 ICP 刻蚀集群机台：双 FOUP（各 11 片 12 英寸晶圆）+ 六边形真空传输腔 + 左右各 3 个工艺腔（象牙白陶瓷穹顶 + 三圈紫铜 3D 线圈 + 观察窗等离子体微光）→ 推到右前反应腔「穹顶 + 铜线圈 + 观察窗」 | ICP 腔体剖面：铝合金腔壁 + 后壁排气口 + 透明釉面陶瓷穹顶内等离子体 + 6 圈紫铜 3D 线圈 + RF 匹配盒 + 进气铜管 + 匀气喷淋盘（30 孔）+ 多区温控静电吸盘（三区环带 + 8 铜点）+ 12 英寸刻蚀晶圆 + 立体刻蚀结构（4 对叠层 + 硬掩模 + 12 圆孔 + 2 长沟槽） | 前景 12 英寸刻蚀图形晶圆（6×6 die：fin 光栅 / 接触孔 / 深沟槽）→ 后拉升高：5 台 6 腔刻蚀机台（30 只穹顶 + 铜线圈）成排纵深 + AGV + 操作员 + 洁净厂房远景 |
| 2027-01-01 | 大硅片热：TCL 中环 82 亿投建合肥 12 英寸大硅片基地 | 直拉单晶炉（CZ）剖面：炉体正面 80° 开口 + 保温内胆 + 透明石英坩埚 + 1420℃ 硅熔体（径向渐变自发光）+ 提拉中的 12 英寸单晶硅棒（尾锥 / 等径 / 放肩 / 细颈，缓慢上升旋转）+ 上部提拉室 + 侧面控制柜与真空泵 | 三段工序横移：多线切割工位（左右导轮 + 9 根金刚线 + 横卧硅锭后端整锭 / 前段 8 片薄片）→ 化学机械抛光（抛光垫转盘 + 三道沟槽 + 修整盘 + 抛光头压片旋转）→ 12 英寸外延片剖面放大块（Si 衬底 + 埋层 + 外延层 + 器件层表面周期线条） | 前景台面 12 英寸镜面抛光片 → 后拉升高：6 台台车上的开放式晶圆舟（各 11 片竖插抛光片）成排纵深 + AGV + 2 名操作员 + 5 排设备列洁净厂房 |
| 2027-01-02 | High-NA EUV 首次导入 DRAM 量产（三星 2027 验证 / 2028 首家量产） | High-NA EUV 扫描机整机：下部装载模块（左右 FOUP 装载口 + 中央装载互锁腔狭缝发光）+ 上部曝光模块 + 顶部机组 + 机械手托片；洁净光刻间 4 排设备列 + 天车 OHT 吊 FOUP 滑过 + 2 名工人 | 0.55 NA 反射式光路剖面：锡滴光源 → 反射掩模 → 六片多层膜反射镜折返光路 → 晶圆（暗环境 + 淡紫点光沿光路脉动） | 前景基座上的 0a DRAM 电容柱阵列剖面块（InstancedMesh 高深宽比电容柱）→ 后拉升高：斜立 12 英寸图形晶圆 + 两台 High-NA EUV 机台 + 2 名工人 + 洁净厂房纵深 |


## 实现要点

- **纯程序化贴图**：`kit.js` 的 `canvasTex` + `patterns.js` 的 9 个 DRAW 函数（4096²，逻辑坐标系 2048² 放大 2 倍绘制）；`MeshPhysicalMaterial` 带 `bumpMap`（同贴图）与 clearcoat，让剖面图在斜光下有轻微浮雕感。
- **High-NA EUV 专场（2027-01-02）**：分镜放在独立日模块 `days_euv.js`（`DAY_EUV['2027-01-02']`，由 `film.html` 合并进 `DAYS`），道具放在 `props_euv.js`（独立模块，含 `makeFoup / makeHighNaScanner / makeHighNaOptics / makeDramArray`）：`makeHighNaScanner()` 用多层箱体叠出装载模块 + 曝光模块 + 顶部机组，`userData.blade` 机械手按 `smooth()` 三段位移从左侧 FOUP 抽片推入中央装载口，`userData.slotGlow` 随推入增亮；`makeHighNaOptics()` 用 `userData.path` 光路组承载多枚 `euvMirrorDisc` 反射镜与 `euvReticle` 反射掩模，clip2 用两盏 `PointLight` 做光路脉动；`makeDramArray()` 用 `InstancedMesh` 批量绘制高深宽比电容柱（imPad / imPil / imCap 三组实例）。
- **大硅片专场（2027-01-01）**：分镜放在独立日模块 `days_wafer.js`（`DAY_WAFER['2027-01-01']`，由 `film.html` 合并进 `DAYS`），道具放在 `props_wafer.js`（独立模块，含 `makeIngot / makeCzFurnace / makeWireSaw / makePolishStation / makeEpiStack / makeWaferCassette`）：`makeCzFurnace()` 用 `CylinderGeometry` 开口（thetaStart 0.70、thetaLength 2π−1.40）做 80° 剖视炉体 + `makeCanvas` 径向渐变熔体液面（emissiveMap）；`makeWaferCassette()` 只生成 1 片 `makeWafer` 其余 `clone()`，避免重复生成 2048² 贴图拖慢渲染。
- **刻蚀专场（12-31）**：新增 `props_etch.js`（独立模块，保持 `props.js` 与上游一致；含 `etchWaferTexture / makeEtchWafer`）：`makeEtchTool()`（6 腔集群机台：底座 + 前端装载柜 + 双 FOUP + 双 load lock + 六边形 VTM + 左右各 3 个工艺腔）、`makeEtchProfile()`（真实开孔：`THREE.Shape` + holes + `ExtrudeGeometry` 逐层挤出，4 对氧化硅/氮化硅叠层 + 硬掩模，12 圆孔 + 2 长圆沟槽）与 `makeEtchChamber()`（腔体剖面：腔壁 + 透明釉面陶瓷穹顶 + 等离子体发光体 + 6 圈铜线圈 + RF 匹配盒 + 匀气喷淋盘 30 孔 + 多区静电吸盘 + 12 英寸 `etch` 晶圆）；clip1 末帧 d≈2.0 让「穹顶 + 铜线圈 + 观察窗」同框，clip2 全程 d≥1.4，clip3 复用 5 台机台旋转 90° 成排 + 前景晶圆台 + AGV + 2 名工人。
- **硅光专场（12-30）**：`waferTexture('photonics')` 新增 8 英寸硅光晶圆贴图（6×6 场区、波导束 45° 弯、微环、光栅点阵、划片槽）；`props.js` 新增 `makePhotonicsStack()`（SOI 剖面：衬底 / BOX / 器件层 / 光栅耦合器 / 脊形波导 / 微环 / 锗探测器 / 倾斜光纤）与 `makeOpticalModule()`（1.6T OSFP 风格：后段全高壳 + 鳍片顶盖，前段剖开露 PIC / 激光器 / 玻璃 FAU / 8 芯光纤 / MPO）；clip2 为三维剖面近摄（机位距离 ≥1.95m、fov 23~24 保证四层结构可读），clip3 从模块内部特写后拉到机柜通道。
- **微距取景参数**：`macroClip(renderer, pat, dir, { zoom, center, exposure })` —— `zoom>1` 时贴图 RepeatWrapping 并重设 `repeat/offset`，让 9:16 窄视野覆盖更大比例图形（stack 2.0 / tsv 2.0 / valve 2.4 并居中到 `center:[1024,870]`）；`exposure` 单独压高光（litho 0.7、sic 0.85、valve 0.92）。
- **大厅镜头**：`buildHall({mode:'equip'|'racks'})` 生成两列设备 / 机柜；`hallLights` = 半球环境光 + 主聚光 + 侧逆光 + 补光。机柜（racks）有打孔面板 Canvas 贴图 + 顶部蓝色灯条 + 3 颗状态灯点；设备（equip）有前面板 / 观察窗 / 冷白灯带 / 状态灯点。
- **立体剖面道具**：12-28 的 `makeHbmCube(scale)`（8 层 die + MUF 填充 + 凸块 + TSV 真实几何堆叠）与 `makeThinningStation()`（减薄工位，`userData.spin` 磨轮自转）；12-29 的 `makeMlccPart / makeMlccStack / makeMlccReel / makeCarrierTape / makeMlccFeeder`（陶瓷体 + 银端头 + 镍阻挡层；12 层镍电极 0x666d76 / 13 层陶瓷交替，奇左偶右交错）。
- **工业细节**：晶圆贴图区分 silicon / sic / plain；吸盘同心沟槽；黄金引脚、焊球、镀金手指、散热鳍片、铜排、橙色密封圈等颜色锚点统一在银灰冷白体系内。
- **运镜**：`camTrack(keys)` 对位置 / 注视点 / FOV 做非均匀 Hermite 插值，字段 `{t,pos,look,fov}`，t∈[0,8] 秒；一般模式：远景推近（c1）→ 微距低角度滑移（c2）→ 由近拉远展现纵深（c3）。
- **渲染**：`film.html?capture=1` 暴露 `__renderAt(t)` / `__grab()` / `__meta`；`render_films.py` 用 Playwright 驱动本机 Chromium 逐帧调 `__renderAt(i/24)` 并取 JPEG（0.96），再 `ffmpeg -framerate 24 -vf "vignette=angle=PI/6,noise=alls=3:allf=t" -crf 19`。720×1280 单帧约 0.7–1.0 秒（单进程），192 帧 + 编码约 3–4 分钟/条；双 worker 并跑约 1.7 秒/帧。

## 新增一天的分镜

1. 在 `props.js` 补齐缺少的道具（纯几何 + Canvas 贴图，不引外部素材）；专题道具也可单独成模块（如 `props_etch.js`、`props_wafer.js`、`props_euv.js`）。
2. 在 `days.js` 的 `DAYS` 里加一条：`theme` + `clips: [{title, build(renderer){...}}, ...]`，每条 `build` 返回 `{scene, track(camera,t), animate?}`；新日期也可写成独立日模块（参考 `days_wafer.js` / `days_euv.js`：导出同结构对象，在 `film.html` 里 `...DAY_XXX` 合并进 `DAYS`）。
3. 在 `render_films.py` 的 `days` 列表里加上新日期，先 `preview` 看 0/4/8 s 三帧，再 `full` 出片。

## 已知取舍

- 全部为几何体 + 程序化贴图的「写实工业风三维示意」，冷白 / 银灰 / 淡蓝调性统一；微距剖面（clip2）部分为**平面图形贴图 + 斜光浮雕**，属于工艺示意而非显微摄影。
- 人物为抽象工位人形（白/灰连体服剪影），只作比例参照，不出现在主体镜头。
- 无音轨、无字幕、无文字水印。

## License

MIT
