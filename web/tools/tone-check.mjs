import sharp from "sharp"
const A = "C:\\Users\\cty\\AppData\\Local\\Doubao\\User Data\\ClipboardTemp\\92c93f0c-b733-4702-9ace-9a9f1de2650c.png"
const B = "D:\\红岩·非遗数字方舟\\docs\\collab\\screenshots\\gal-iframe-person.png"
for (const [tag, p] of [["user", A], ["mine", B]]) {
  const m = await sharp(p).metadata()
  console.log(tag, m.width, m.height, "density", m.density)
  // 取样标题区域（按比例缩放）
  const reg = tag === "user"
    ? { left: Math.round(m.width * 0.49), top: Math.round(m.height * 0.06), width: Math.round(m.width * 0.13), height: Math.round(m.height * 0.05) }
    : { left: 700, top: 95, width: 200, height: 55 }
  const { data, info } = await sharp(p).extract(reg).greyscale().raw().toBuffer({ resolveWithObject: true })
  let min = 255, sum = 0, n = 0, hist = {}
  for (const v of data) { if (v < min) min = v; sum += v; n++ ; hist[Math.round(v/16)] = (hist[Math.round(v/16)]||0)+1 }
  console.log(tag, "title region min=", min, "mean=", (sum/n).toFixed(1), "hist=", JSON.stringify(hist))
  // 取页面背景（右侧空白处）
  const bg = await sharp(p).extract(tag === "user" ? { left: Math.round(m.width*0.9), top: Math.round(m.height*0.4), width: 40, height: 40 } : { left: 1350, top: 600, width: 40, height: 40 }).greyscale().toBuffer({ resolveWithObject: true })
  let bmin = 255, bsum = 0
  for (const v of bg.data) { if (v < bmin) bmin = v; bsum += v }
  console.log(tag, "bg min=", bmin, "mean=", (bsum/bg.data.length).toFixed(1))
}
