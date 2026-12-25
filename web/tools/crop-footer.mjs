import sharp from "sharp"
const p = "D:\\红岩·非遗数字方舟\\docs\\collab\\screenshots\\_footer-full.png"
const m = await sharp(p).metadata()
console.log(m.width, m.height)
const h = 230
await sharp(p).extract({ left: 0, top: m.height - h, width: m.width, height: h }).toFile("D:\\红岩·非遗数字方舟\\docs\\collab\\screenshots\\footer-final-home.png")
console.log("cropped")
