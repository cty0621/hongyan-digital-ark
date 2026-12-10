// 答题纯函数：抽题与判定（无 React 依赖，可独立测试）

// Fisher-Yates 洗牌
function shuffle(list) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// 从点位题库中随机抽取 count 道题（不重复，不改原数组）
export function pickQuestions(site, count = 2) {
  const questions = site?.questions || []
  return shuffle(questions).slice(0, Math.min(count, questions.length))
}

// 判定：pickedAnswers 为「所选选项 === 正确选项」结果的布尔数组，全对通过
export function isPassed(pickedAnswers) {
  return Array.isArray(pickedAnswers) && pickedAnswers.length > 0 && pickedAnswers.every(a => a === true)
}
