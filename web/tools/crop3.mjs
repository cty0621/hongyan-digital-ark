import sharp from "sharp"
for (const n of ["footer-home2", "footer-plaza2"]) {
  const p = `D:\\红岩·非遗数字方舟\\docs\\collab\\screenshots\\${n}.png`
  const m = await sharp(p).metadata()
  await sharp(p).extract({ left: 0, top: m.height - 116, width: m.width, height: 116 }).png().toFile(`D:\\红岩·非遗数字方舟\\docs\\collab\\screenshots\\${n}-strip.png`)
  console.log("ok", n)
}
