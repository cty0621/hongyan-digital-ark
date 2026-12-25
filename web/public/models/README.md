# 展厅模型放这里

漫游页 `/intangible/hall-3d` 会自动读取本目录下的 `hall.glb`；没有这个文件时页面退化为程序化示例空间。

## 当前模型

| 项目 | 数值 |
| --- | --- |
| 文件 | `hall.glb`（38.0 MB） |
| 来源 | 用户用 SketchUp 导出 GLB，再经 gltf-transform 瘦身 |
| 原始导出 | 114.7 MB / 637 mesh / 2 630 862 顶点 / 1 625 716 三角面 / 45 张 JPEG |
| 现状 | 1 168 829 上传顶点，约 630 mesh，贴图 1024px WebP |
| 扩展 | `KHR_mesh_quantization`、`EXT_texture_webp`（three.js GLTFLoader 原生支持，无需额外解码器） |

## 从 SketchUp 重新导出

1. SketchUp 2024 或更新版本打开 `展厅.skp`
2. `文件 → 导出 → 3D 模型`，文件类型选 `GLTF Binary File (*.glb)`
3. 存成 `hall.glb`，放到本目录
4. 刷新 `/intangible/hall-3d`

SketchUp 2023 及更早版本没有内置 glTF 导出，需装 Khronos 的 glTF Exporter 插件。

## 导出后压缩（本次实际用的命令）

```bash
# 1. 合并重复资源
npx gltf-transform dedup 展厅.glb a.glb
# 2. 焊接顶点（114MB→62MB，最大一笔收益）
npx gltf-transform weld a.glb b.glb
# 3. 清理无用节点
npx gltf-transform prune b.glb c.glb
# 4. 顶点量化：位置 ushort、法线 byte（62MB→51MB）
npx gltf-transform quantize c.glb d.glb
# 5. 贴图缩到 1024 + 转 WebP（51MB→40MB）
npx gltf-transform resize d.glb e.glb --width 1024 --height 1024
npx gltf-transform webp e.glb hall.glb --quality 80
```

注意：

- 不要用 `gltf-transform join` 合并 mesh——对本模型会把焊接好的顶点重新拆开，体积反涨到 99MB。
- 需要更低体积再加 `npx gltf-transform draco ...`，但浏览器端要额外加载 Draco 解码器（`three/examples/jsm/libs/draco`）。

目标区间：PC 端 30–60MB；手机端建议 20MB 以内（贴图 512、必要时 `simplify` 减面）。

## 页面侧配套

- 漫游引擎：`web/src/three/spaceWalk.js`（真实位移、贴地跟随、墙体碰撞、点击展品环绕）
- 页面：`web/src/views/intangible/SpaceWalkView.jsx`
- 样式：`web/src/styles/space-walk.css`

## 往墙上加画 / 加文字牌（不用碰模型）

展厅模型只负责“房子”，展品挂在单独的配置里，改配置不用重新导出 glb。

1. 打开 `http://localhost:5173/intangible/hall-3d?edit=1`（页面底部 `⊞` 也是入口），进入布展模式。
2. **点一下墙面**取位置：系统只取墙面的 X / Z 和朝向，“挂高”在右侧面板里填（默认画心离地 1.7m）。
3. 选一张图（面板里 8 个缩略图都是现成资源），填宽度、标题、介绍，点 **挂上去**。
4. 不满意：列表里 `↑ ↓` 微调 10cm，`🗑` 删掉，点名字把位置读回面板重挂。
5. 全部满意后点 **导出 JSON**，把下载到的 `hall-exhibits.json` 覆盖到 `web/public/models/hall-exhibits.json`，刷新页面所有人可见。
   （只想自己先看看就点 **保存草稿**，草稿存在浏览器 localStorage，刷新不丢，别人看不到。）

配置项（`hall-exhibits.json` 是数组）：

| 字段 | 说明 |
| --- | --- |
| `id` | 唯一标识，随便起 |
| `type` | `image` 画作 / `text` 文字牌（预留 `model` 独立 3D 小件） |
| `url` | 图片地址，放 `web/public/assets/img/exhibits/` 下用 `/assets/img/exhibits/xxx.jpg` |
| `width` / `height` | 米；`height: 0` 表示按原图比例自动算 |
| `position` | `[x, y, z]`，y 是画心离地高度 |
| `rotationY` | 面板取点时自动写入，不用手改 |
| `title` / `desc` | 铭牌文字 + 点开后的详情卡内容 |
| `frame` | 是否加金框，默认 true |

图片规格建议：长边 800–1000px、单张 100–300KB（JPEG 或 WebP）。太大了首屏会卡，`web/public/assets/img/exhibits/` 里现有的 8 张就是按这个标准压的（合计 816KB）。

## 想加真正立体的物件

两种做法：

- **少量小件**：在 SketchUp / Blender 里单独做好，导出成小的 `xxx.glb` 放进 `web/public/models/`，配置里用 `type: "model"` + `url` + `position`（`scale` 可选）。引擎已预留这一类型。
- **大量改动、动结构**：回 SketchUp 改完重新导出，再走上面的压缩流程。注意重新导出后坐标可能整体变化，已挂的画要重新对位置。
