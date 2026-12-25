// 把生成的人物图转成用于粒子采样的压缩图（保留明暗层次）
import sharp from 'sharp'

const src = process.env.TEMP + '\\xiaoluo-src.png'
const out = 'D:\\红岩·非遗数字方舟\\web\\src\\assets\\img\\ai-dream\\xiaoluobotou.webp'

await sharp(src)
  .resize({ height: 1100 })
  .webp({ quality: 88 })
  .toFile(out)

const meta = await sharp(out).metadata()
console.log('saved', out, meta.width + 'x' + meta.height, (await import('node:fs')).statSync(out).size, 'bytes')
