/**
 * 「小萝卜头·狱中微光」故事页补丁核心（纯函数，dev 中间件与 CLI 共用）
 *
 * 故事页是单文件构建产物，用户会反复重新导出（x 分钟一次），
 * 所以补丁不写死在文件里，而是在 vite dev 分发时即时注入；
 * 生产构建在 closeBundle 里后处理 dist 产物。
 *
 * 两个补丁（均幂等，找不到目标就原样返回）：
 *   1) 滚轮：一次滑动固定推进总程 1/5（20000 → 4000），5 下到底；
 *      350ms 内的连续事件合并为一次，避免触控板一次甩动被算成几十下。
 *   2) 退出：故事页「退出故事 → 退出故事」postMessage 通知外层页面，
 *      由 XiaoluobotouStoryView 跳回「云上研学」；不在 iframe 里时仍退回开场。
 */

const WHEEL_RE =
  /window\.addEventListener\("wheel",B=>\{if\(B\.ctrlKey\)return;B\.preventDefault\(\);let Q=B\.deltaY;B\.deltaMode===1\?Q\*=16:B\.deltaMode===2&&\(Q\*=window\.innerHeight\),([A-Za-z_$][\w$]*)\(Q\)\},\{passive:!1\}\)/

const LEAVE_RE = /([A-Za-z_$][\w$]*)=document\.getElementById\("exitLeave"\)/

export const STEP_UNITS = 4000 // 总程 20000 的 1/5
const GESTURE_GAP_MS = 350

export function patchStoryHtml(src) {
  let html = src
  const applied = []

  if (html.includes('__xlbtStep') || html.includes('__xlbtGate3')) {
    // 旧补丁已打，或新版源码已内置「下滑到达」逻辑 → 跳过 31MB 整文件正则（否则开发服务器要卡十几秒）
    applied.push('wheel:cached')
  } else {
    const m = html.match(WHEEL_RE)
    if (m) {
      const setUnits = m[1]
      const replacement =
        'window.addEventListener("wheel",B=>{if(B.ctrlKey)return;B.preventDefault();let Q=B.deltaY;' +
        'B.deltaMode===1?Q*=16:B.deltaMode===2&&(Q*=window.innerHeight);if(!Q)return;' +
        `let St=window.__xlbtStep||(window.__xlbtStep={t:0,step:${STEP_UNITS}}),nw=performance.now();` +
        `if(nw-St.t<${GESTURE_GAP_MS})return;St.t=nw,${setUnits}(Q>0?St.step:-St.step)},{passive:!1})`
      html = html.replace(WHEEL_RE, replacement)
      applied.push('wheel')
    } else {
      applied.push('wheel:miss')
    }
  }

  if (html.includes('xlbt-exit')) {
    applied.push('exit:cached')
  } else {
    const lm = html.match(LEAVE_RE)
    const leaveVar = lm && lm[1]
    const re = leaveVar && new RegExp(
      leaveVar.replace(/\$/g, '\\$') +
      '\\.addEventListener\\("click",\\(\\)=>\\{([A-Za-z_$][\\w$]*)\\(\\),g\\.goToIntro\\(\\)\\}\\)'
    )
    const nm = re && html.match(re)
    if (nm) {
      html = html.replace(
        re,
        `${leaveVar}.addEventListener("click",()=>{${nm[1]}()` +
        ',window.parent&&window.parent!==window' +
        '?window.parent.postMessage({type:"xlbt-exit"},"*"):g.goToIntro()})'
      )
      applied.push('exit')
    } else {
      applied.push('exit:miss')
    }
  }

  return { html, applied }
}
