import sharp from "sharp"
const src = "C:\\Users\\cty\\AppData\\Local\\Doubao\\User Data\\ClipboardTemp\\acf66ab8-c62e-4048-92f1-9bd75a4b25e2.png"
const m = await sharp(src).metadata()
console.log("size", m.width, m.height)
const out = "D:\\红岩·非遗数字方舟\\docs\\collab\\screenshots\\_tmp-footer.png"
await sharp(src).resize({ width: 1200 }).png({ compressionLevel: 9 }).toFile(out)
console.log("ok")
