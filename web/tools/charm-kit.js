// 非遗挂件 · 3D 造型库（Three.js 程序化几何，无外部模型）
// 运行环境需要提供以下别名（克隆页打包文件内已存在同名混淆变量，预览页从 three 引入后同样命名）：
//   W=Vector3, U=Vector2, Tn=Group, Nn=Scene, Xr=Mesh, na=MeshStandardMaterial,
//   Ui=SphereGeometry, pi=CylinderGeometry, Wi=TorusGeometry, Gi=TubeGeometry,
//   Ci=CatmullRomCurve3, fi=BoxGeometry, Vi=LatheGeometry
// 坐标约定：原点 = 串珠（node 0）中心，+y 为「向下、垂挂」方向，+z 朝镜头。
function __makeCharms(){
  function M(c,r,m){ return new na({color:c, roughness:r===undefined?0.55:r, metalness:m===undefined?0.05:m}); }
  var mat = {
    gold:M(0xd9a94f,0.28,0.85), gold2:M(0xf0d08a,0.34,0.62),
    red:M(0xb23a2a,0.55,0.06), deep:M(0x8f2b22,0.5,0.12),
    cyan:M(0x2e6f8e,0.6,0.06), pink:M(0xc48fae,0.72,0.03), green:M(0x2f6b4f,0.6,0.05),
    cream:M(0xf2e7d2,0.85,0.02), ink:M(0x2a2521,0.55,0.12),
    clay:M(0xa64e2b,0.6,0.03), clayD:M(0x7c3a22,0.66,0.03),
    indigo:M(0x254663,0.6,0.06), ochre:M(0xd8a23e,0.5,0.2)
  };
  function A(g,geo,mt,x,y,z){ var m=new Xr(geo,mt); m.position.set(x||0,y||0,z||0); g.add(m); return m; }
  function S(g,mt,r,x,y,z,sx,sy,sz){
    var q=new Ui(r,20,14);
    if(sx!==undefined||sy!==undefined||sz!==undefined) q.scale(sx===undefined?1:sx, sy===undefined?1:sy, sz===undefined?1:sz);
    return A(g,q,mt,x,y,z);
  }
  function C(g,mt,rt,rb,h,x,y,z,seg){ return A(g,new pi(rt,rb,h,seg||16),mt,x,y,z); }
  function T(g,mt,R,t,x,y,z,rx){ var q=new Wi(R,t,10,36); if(rx) q.rotateX(rx); return A(g,q,mt,x,y,z); }
  function B(g,mt,w,h,d,x,y,z){ return A(g,new fi(w,h,d),mt,x,y,z); }

  var root = new Tn(), gs = [];
  function G(){ var g=new Tn(); root.add(g); gs.push(g); g.visible=false; return g; }

  /* 0 蜀绣香囊 —— 藕荷缎面囊身、石青滚边、松绿五瓣绣花、金线心、底穗 */
  (function(){
    var g=G();
    C(g,mat.gold,.009,.009,.09, 0,.245,0, 8);              // 挂绳 .20-.29
    S(g,mat.cyan,.03, 0,.30,0, 1,.8,.9);                  // 顶扣
    S(g,mat.pink,.15, 0,.405,0, 1,1.06,.58);              // 囊身 藕荷
    T(g,mat.cyan,.146,.012, 0,.405,0);                    // 石青滚边
    T(g,mat.gold,.108,.006, 0,.405,0);                    // 金线内圈
    for(var i=0;i<5;i++){                                  // 松绿五瓣花
      var a=i*Math.PI*2/5-Math.PI/2;
      S(g,mat.green,.024, Math.cos(a)*.04,.395+Math.sin(a)*.04,.083, 1.1,1.1,.36);
    }
    S(g,mat.gold,.02, 0,.395,.095, 1,1,.45);              // 金花心
    S(g,mat.green,.034, -.088,.45,.05, .5,.92,.3).rotation.z=.6;
    S(g,mat.green,.034, .088,.45,.05, .5,.92,.3).rotation.z=-.6;
    S(g,mat.gold,.022, 0,.565,0, 1,1,1);                  // 束口金珠
    C(g,mat.cyan,.007,.012,.085, -.024,.625,0, 6);        // 底穗
    C(g,mat.cyan,.007,.012,.095, 0,.63,0, 6);
    C(g,mat.cyan,.007,.012,.085, .024,.625,0, 6);
  })();

  /* 1 荣昌陶铃 —— 陶土赭红铃身、束腰弦纹、金口沿与刻花、铃舌 */
  (function(){
    var g=G();
    C(g,mat.gold,.009,.009,.075, 0,.2325,0, 8);           // 挂绳 .19-.27
    T(g,mat.gold,.026,.008, 0,.283,0);                    // 挂环
    S(g,mat.clay,.072, 0,.305,0, 1,.62,1);                // 顶盖
    A(g,new pi(.075,.13,.185,20), mat.clay, 0,.40,0);     // 铃身
    T(g,mat.gold2,.131,.013, 0,.492,0, Math.PI/2);        // 口沿
    T(g,mat.gold,.105,.009, 0,.415,0, Math.PI/2);         // 束腰
    T(g,mat.clayD,.094,.007, 0,.355,0, Math.PI/2);        // 弦纹
    for(var i=0;i<8;i++){                                  // 刻花金点
      var a=i*Math.PI/4;
      S(g,mat.gold2,.012, Math.cos(a)*.1,.372,Math.sin(a)*.1);
    }
    C(g,mat.gold,.006,.006,.05, 0,.5,0, 6);               // 铃舌
    S(g,mat.gold,.032, 0,.53,0);
  })();

  /* 2 梁平年画牌 —— 套色粗线方牌：朱红边框、靛蓝侧块、赭黄横条、朱红圆日、金点 */
  (function(){
    var g=G();
    C(g,mat.gold,.009,.009,.115, 0,.2525,0, 8);           // 挂绳 .19-.31
    T(g,mat.red,.024,.008, 0,.32,0);
    B(g,mat.cream,.20,.19,.026, 0,.415,0);                // 画牌
    B(g,mat.deep,.212,.024,.034, 0,.51,0);                // 上下框
    B(g,mat.deep,.212,.024,.034, 0,.32,0);
    B(g,mat.deep,.024,.19,.034, -.094,.415,0);            // 左右框
    B(g,mat.deep,.024,.19,.034, .094,.415,0);
    B(g,mat.indigo,.036,.118,.014, -.058,.415,.015);      // 靛蓝侧块
    B(g,mat.indigo,.036,.118,.014, .058,.415,.015);
    A(g,new pi(.05,.05,.012,24).rotateX(Math.PI/2), mat.red, 0,.415,.02);   // 朱红圆日
    S(g,mat.gold,.016, 0,.415,.03, 1,1,.4);
    B(g,mat.ochre,.052,.016,.012, 0,.342,.016);           // 赭黄横条
    B(g,mat.ochre,.052,.016,.012, 0,.488,.016);
    S(g,mat.gold,.013, -.077,.492,.016, 1,1,.4);          // 四角金点
    S(g,mat.gold,.013, .077,.492,.016, 1,1,.4);
    S(g,mat.gold,.013, -.077,.338,.016, 1,1,.4);
    S(g,mat.gold,.013, .077,.338,.016, 1,1,.4);
    S(g,mat.gold,.02, 0,.527,0);                          // 束口
    C(g,mat.red,.009,.014,.06, 0,.568,0, 8);              // 底穗
  })();

  /* 3 川剧脸谱 —— 米白脸膛、朱红蛾眉额纹、墨色眼窝与嘴、金鼻 */
  (function(){
    var g=G();
    C(g,mat.gold,.009,.009,.08, 0,.235,0, 8);             // 挂绳
    S(g,mat.cream,.135, 0,.395,0, .82,1.04,.42);          // 脸膛
    S(g,mat.red,.018, 0,.302,.042, 1,1.3,.3);             // 额心朱纹
    S(g,mat.gold,.011, 0,.272,.028, 1,1,.3);              // 额心金点
    S(g,mat.red,.03, -.052,.352,.05, 1.3,.32,.25);        // 蛾眉
    S(g,mat.red,.03, .052,.352,.05, 1.3,.32,.25);
    S(g,mat.ink,.03, -.048,.372,.052, 1.2,.62,.22);       // 眼窝
    S(g,mat.ink,.03, .048,.372,.052, 1.2,.62,.22);
    S(g,mat.gold,.016, 0,.40,.064, .7,1.2,.3);            // 鼻
    S(g,mat.ink,.03, 0,.448,.046, 1.2,.33,.25);           // 嘴
    S(g,mat.red,.022, 0,.462,.042, 1.1,.3,.22);
    S(g,mat.gold,.018, -.105,.30,0);                      // 侧饰
    S(g,mat.gold,.018, .105,.30,0);
    T(g,mat.red,.022,.008, -.115,.275,0);
    T(g,mat.red,.022,.008, .115,.275,0);
  })();

  /* 4 中国结 —— 朱红盘长结四瓣 + 金心 + 双穗 */
  (function(){
    var g=G();
    C(g,mat.gold,.009,.009,.06, 0,.225,0, 8);             // 挂绳 .19-.26
    T(g,mat.red,.03,.011, 0,.28,0);                       // 顶环
    T(g,mat.red,.045,.012, -.052,.375,0);                 // 四瓣
    T(g,mat.red,.045,.012, .052,.375,0);
    T(g,mat.red,.045,.012, 0,.325,0);
    T(g,mat.red,.045,.012, 0,.425,0);
    T(g,mat.gold,.016,.008, 0,.375,0);                    // 金心
    S(g,mat.gold,.02, -.03,.48,0);                        // 双穗
    S(g,mat.gold,.02, .03,.48,0);
    C(g,mat.red,.011,.015,.095, -.03,.54,0, 8);
    C(g,mat.red,.011,.015,.095, .03,.54,0, 8);
  })();

  /* 5 剪纸团花 —— 朱砂圆片、金边、八瓣镂空、金心、底穗 */
  (function(){
    var g=G();
    C(g,mat.gold,.009,.009,.075, 0,.2325,0, 8);           // 挂绳
    T(g,mat.gold,.026,.007, 0,.283,0);                    // 挂环
    A(g,new pi(.115,.115,.012,28).rotateX(Math.PI/2), mat.red, 0,.395,0);  // 团花圆片
    T(g,mat.gold2,.115,.008, 0,.395,.005);
    for(var i=0;i<8;i++){                                  // 八瓣镂空
      var a=i*Math.PI/4;
      S(g,mat.cream,.021, Math.cos(a)*.072,.395+Math.sin(a)*.072,.008, 1.15,1.15,.2);
    }
    S(g,mat.gold,.025, 0,.395,.011, 1,1,.25);              // 金心
    C(g,mat.red,.008,.008,.052, 0,.46,0, 6);               // 连接
    S(g,mat.gold,.018, 0,.5,0);
    C(g,mat.red,.01,.014,.07, 0,.56,0, 8);                 // 底穗
  })();

  return { root:root, groups:gs };
}