import sharp from "sharp"
const p = "D:\\红岩·非遗数字方舟\\docs\\collab\\screenshots\\footer-home.png"
const m = await sharp(p).metadata()
await sharp(p).extract({ left: 0, top: m.height - 118, width: m.width, height: 118 }).resize({ width: 1400 }).png().toFile("D:\\红岩·非遗数字方舟\\docs\\collab\\screenshots\\footer-final-home.png")
console.log("cropped", m.width, m.height)
