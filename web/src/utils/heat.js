// 热度公式：浏览量 × 0.3 + 点赞 × 0.7（四舍五入）
export function heat(viewCount = 0, likeCount = 0) {
  return Math.round(Number(viewCount) * 0.3 + Number(likeCount) * 0.7)
}
