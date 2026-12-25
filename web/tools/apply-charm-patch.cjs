// 为克隆页（盘串·禅意）追加「非遗挂件」：rail 按钮 + 3D 造型 + 每帧挂载 + 流苏互斥
// 用法：node tools/apply-charm-patch.cjs
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const htmlPath = path.join(root, 'public/clone-beads/index.html');
const jsPath = path.join(root, 'public/clone-beads/assets/index-1PgeUWsn.js');
const kit = fs.readFileSync(path.join(__dirname, 'charm-kit.js'), 'utf8');

let changed = 0;
function mustReplace(s, a, b) {
  if (s.includes(b)) return s;             // 已打过
  if (!s.includes(a)) throw new Error('anchor not found: ' + a.slice(0, 60));
  changed++;
  return s.replace(a, b);
}

/* ---------- 1. index.html：底部部件按钮追加「挂件」 ---------- */
let html = fs.readFileSync(htmlPath, 'utf8');
html = mustReplace(
  html,
  '</svg>流苏</button>',
  '</svg>流苏</button><i></i><button data-part="charm" aria-label="挂件" aria-controls="samples"><svg viewBox="0 0 28 28"><path d="M14 3v5"/><path d="M14 8 8 14l6 11 6-11-6-6Z"/><path d="M10 14h8"/></svg>挂件</button>'
);
fs.writeFileSync(htmlPath, html);
if (changed) console.log('html patched');

/* ---------- 2. bundle ---------- */
let js = fs.readFileSync(jsPath, 'utf8');
const before = changed;

// 2.1 状态默认值：新增 charm（默认 6 = 无挂件）
js = mustReplace(js, 'Q={kind:0,accent:1,silk:0,partsVersion:3,', 'Q={kind:0,accent:1,silk:0,charm:6,partsVersion:3,');

// 2.2 每帧挂载
js = mustReplace(
  js,
  'let o=_d($.nodes[0],Q.silk,$.sway+$.rock*2.5+$.fringe,Q.accent,e,$.trail,$.tip);',
  'let o=_d($.nodes[0],Q.silk,$.sway+$.rock*2.5+$.fringe,Q.accent,e,$.trail,$.tip);__fycTick($.nodes[0],Q.charm,$.sway+$.rock*2.5+$.fringe);'
);

// 2.3 选中流苏时把挂件复位为「无挂件」（挂在同一珠位，互斥）
js = mustReplace(
  js,
  '(r[s]=Number(t.value),u(),i(s))',
  '(r[s]=Number(t.value),s===\u0060silk\u0060&&(r.charm=6),u(),i(s))'
);

// 2.4 注入造型库 + 挂载/初始化
const inject = [
  '\n/* ---- 非遗挂件（蜀绣香囊 / 荣昌陶铃 / 梁平年画牌 / 川剧脸谱 / 中国结 / 剪纸团花） ---- */\n',
  kit,
  '\n',
  'var __fycRoot=null,__fycG=null;\n',
  'function __fycTick(node,idx,sway){\n',
  '  var on=idx>=0&&idx<__fycG.length;\n',
  '  hd.visible=!on;\n',
  '  __fycRoot.visible=on;\n',
  '  if(!on)return;\n',
  '  for(var i=0;i<__fycG.length;i++)__fycG[i].visible=i===idx;\n',
  '  __fycRoot.position.copy(node.p);\n',
  '  __fycRoot.rotation.set(sway*.05,0,Math.atan2(node.p.y,node.p.x)-Math.PI/2+sway*.14);\n',
  '  __fycRoot.scale.setScalar(Dt.lerp(1.12,1.04,$.close));\n',
  '}\n',
  '(function(){\n',
  '  var names=["蜀绣香囊","荣昌陶铃","梁平年画牌","川剧脸谱","中国结","剪纸团花"];\n',
  '  var built=__makeCharms();\n',
  '  __fycRoot=built.root;__fycG=built.groups;__fycRoot.visible=false;ld.add(__fycRoot);\n',
  '  var rail=Z("#rail");\n',
  '  for(var i=0;i<names.length;i++){var b=document.createElement("button");b.dataset.group="charm";b.value=i;b.title=names[i];b.setAttribute("aria-label",names[i]);b.innerHTML="<img alt=\\"\\" src=\\"./assets/charm-"+i+".png\\">";b.hidden=true;rail.appendChild(b);}\n',
  '  var bn=document.createElement("button");bn.dataset.group="charm";bn.value=names.length;bn.title="无挂件";bn.setAttribute("aria-label","无挂件");bn.innerHTML="<svg viewBox=\\"0 0 28 28\\"><circle cx=\\"14\\" cy=\\"14\\" r=\\"10\\"/><path d=\\"M7 21 21 7\\"/></svg>";bn.hidden=true;rail.appendChild(bn);\n',
  '})();\n'
].join('');

if (js.includes('var __fycRoot,__fycG;')) { // noop guard (never true with current names)
  console.log('bundle already patched');
} else {
  js = mustReplace(js, 'var Ed=Td();', 'var Ed=Td();' + inject);
}

fs.writeFileSync(jsPath, js);
console.log(changed > before ? 'bundle patched' : 'nothing changed');