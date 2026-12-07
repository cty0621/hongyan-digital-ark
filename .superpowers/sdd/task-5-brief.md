### Task 5: 原创视觉素材生成

**Files:**
- Create: `web/src/assets/img/relics/r01.webp`…`r08.webp`、`web/src/assets/img/intangible/i01.webp`…`i05.webp`、`web/src/assets/img/works/w01.webp`…`w30.webp`、`web/src/assets/img/home/hero.webp`、`web/src/assets/img/home/place.webp`（占位图）、`web/src/assets/img/activities/a01.webp`…`a06.webp`、`web/src/assets/img/articles/ar01.webp`…`ar06.webp`、`web/src/assets/img/manuscript-bg.webp`（手稿纹理）
- Create: `docs/collab/素材授权清单.md`

**Interfaces:**
- Produces: 图片文件路径（Task 6 数据 JSON 的 `cover` 字段、页面任务直接引用这些相对路径，如 `@/assets/img/relics/r01.webp`）

- [ ] **Step 1: 用 gen-images 技能生成原创插画风素材**

调用 Skill `gen-images`，逐批生成（新中式赛博红插画风格，米白/深红/墨绿/描金配色，禁止出现真实人物肖像照片、禁止仿真实文物照片，全部为「示意图」性质插画）：

1. 文物 8 张：狱中八条手稿、江姐针线包、小萝卜头铅笔、狱中绣红旗、陈然诗稿、白公馆监舍模型、渣滓洞大门、地下电台零件
2. 非遗 5 张：綦江农民版画、红岩剪纸、荣昌夏布织机、重庆竹编、川剧脸谱
3. 作品封面 30 张（对应 Task 6 的 30 条作品主题：红梅、五角星、江姐剪影、小萝卜头、狱中八条、黎明信仰 × 版画/剪纸/夏布/竹编/川剧载体组合）
4. 首页 hero 1 张（方舟意象 + 红岩 + 非遗长卷）、活动 6 张、资讯 6 张、手稿纹理 1 张

保存至对应目录，检查每张：无文字水印、无真实人像。

- [ ] **Step 2: 转 WebP 并压缩（单张 ≤ 200KB，hero ≤ 300KB）**

```bash
cd "D:\红岩·非遗数字方舟\web"
pip install pillow -i https://pypi.tuna.tsinghua.edu.cn/simple
python - <<'EOF'
from pathlib import Path
from PIL import Image
import sys
for p in Path('src/assets/img').rglob('*.png'):
    out = p.with_suffix('.webp')
    im = Image.open(p).convert('RGB')
    im.save(out, 'WEBP', quality=78, method=6)
    if out.stat().st_size > 250_000:
        im2 = im.resize((min(im.width, 1200), min(im.height, 900)))
        im2.save(out, 'WEBP', quality=70, method=6)
    print(out, out.stat().st_size // 1024, 'KB')
    p.unlink()
EOF
```

Expected: 每行输出文件名与 KB 数，全部 ≤ 250KB。

- [ ] **Step 3: 编写素材授权清单**

`docs/collab/素材授权清单.md`：

```markdown
# 素材与授权清单（对应附录 E）

| 素材 | 来源 | 授权方式 |
| --- | --- | --- |
| 全部插图（文物示意/非遗/作品封面/hero/活动/资讯） | AI 生成原创插画（gen-images 技能，2026-12） | 原创生成，无第三方版权；标注「示意图」性质 |
| 纹理与装饰 SVG（夏布/石刻线/红飘带/logo） | 手绘原创 SVG | 原创 |
| 标题字体 Noto Serif SC（子集 woff2） | Google Noto Fonts | SIL OFL 1.1 开源授权 |
| 正文字体（系统字体栈） | 系统自带 | — |
| 重庆地图 GeoJSON | 阿里 DataV（https://datav.aliyun.com） | 公开数据接口，标注来源 |
| 史料文字内容 | 红岩联线/红岩革命历史博物馆/重庆非遗保护中心公开资料 | 学习研究用途，逐条标注出处 |
```

- [ ] **Step 4: 验证与提交（须先向用户确认）**

抽查 3 张图片打开正常、大小合规。截图存档 `docs/collab/screenshots/T5-素材样例.png`。

```bash
git add web/src/assets/img docs/collab/素材授权清单.md && git commit -m "feat: 原创视觉素材与授权清单"
```

