
(function(){
  "use strict";
  function q(id){return document.getElementById(id)}
  function qa(sel,root){return Array.prototype.slice.call((root||document).querySelectorAll(sel))}

  /* ================= 数据 ================= */
  var D=window.APP_DATA,PAL=D.PAL,SCENE=D.SCENE,GEN=D.GEN,COMP_MAP=D.COMP_MAP,OUT_LABEL=D.OUT_LABEL;

  /* ================= 骨架计算 ================= */
  function skel(n){
    var ch = n<=7?1:(n<=11?2:3);
    if(n-(2+ch+1) < ch){ch=Math.max(1,n-3-1)}
    var body = n-(2+ch+1);
    if(body<1){body=1}
    return {ch:ch,body:body};
  }
  function alloc(body,ch){
    var base=Math.floor(body/ch),rem=body%ch,arr=[];
    for(var i=0;i<ch;i++){arr.push(base+(i<rem?1:0))}
    return arr;
  }
  function buildPages(n,sc){
    var s=skel(n), items=sc.body.slice(0,Math.min(s.body,sc.body.length));
    var rest=s.body-items.length, gi=0;
    while(rest>0&&gi<GEN.length){items.push(GEN[gi++]);rest--}
    var k=1;
    while(rest>0){
      items.push({t:"承接展开（"+k+"）",d:"承接上一页的论点，补一组证据或一个案例并标注来源；若仍装不下，请拆成两页，不要压缩字号",c:"图文左右分栏"});
      rest--;k++;
    }
    var a=alloc(items.length,s.ch), idx=0, pages=[];
    pages.push({t:"封面",d:"主标题 + 副标题 + 汇报人 / 单位 + 日期；最外层信息不超过 3 层",c:"封面页 · 允许出血"});
    pages.push({t:"目录",d:"列出三个章节标题，与后文章节页逐字一致，不加页内小标题",c:"目录页 · 序号 + 章节名"});
    for(var i=0;i<s.ch;i++){
      pages.push({t:"0"+(i+1)+" "+sc.chapters[i],d:"章节过渡页：大序号 + 章节名，只做节奏切分，不承载任何正文内容",c:"章节页 · 大序号 120–280px"});
      for(var j=0;j<a[i];j++){
        var it=items[idx++];
        if(it){pages.push({t:it.t,d:it.d,c:it.c})}
      }
    }
    pages.push({t:"封底",d:"一句话结论或致谢 + 联系方式，风格与封面呼应，不引入新信息",c:"封底页 · 允许出血"});
    return pages;
  }

  /* ================= 表单读取 ================= */
  function chips(g){return qa('.chips[data-group="'+g+'"] .chip.on').map(function(b){return b.getAttribute("data-val")})}
  function outs(){return qa('#outTypes .out-card.on').map(function(b){return b.getAttribute("data-val")})}
  function palKey(){
    var el=qa('#palettes .pal-card.on')[0];
    return el?el.getAttribute("data-val"):"blue";
  }
  function nline(){var i=0;return function(){i++;return i+"."}}
  function clean(s){return (s||"").replace(/\s+/g," ").trim()}

  /* ================= 生成 ================= */
  function generate(){
    var topic   = clean(q("topic").value)||"（未填写主题，请补充）";
    var sceneK  = q("scene").value, sc = SCENE[sceneK]||SCENE.general;
    var aud     = chips("audience"), audText = aud.length?aud.join("、"):"评审专家与管理层";
    var pages   = Math.min(25,Math.max(6,parseInt(q("pages").value,10)||16));
    var ask     = clean(q("ask").value)||"（未填写期望判断，请补充：希望听众认可什么、同意什么）";
    var focus   = clean(q("focus").value)||"（未填写内容重点，请补充 3–5 条核心内容）";
    var metrics = clean(q("metrics").value);
    var assets  = q("assets").value;
    var comps   = chips("comp");
    var brand   = clean(q("brand").value);
    var extra   = clean(q("extra").value);
    var deliver = chips("deliver");
    var otypes  = outs();
    var pal     = PAL[palKey()];
    var minutes = Math.max(8,Math.round(pages*1.3));
    var list    = buildPages(pages,sc);
    var s       = skel(pages);
    var L=[];

    /* ---- 标题与开篇 ---- */
    L.push("# 演示文稿生成任务：" + topic);
    L.push("");
    L.push("> 本提示词由「演示文稿提示词生成器」按场景骨架与输出类型自动拼装，可直接整段提交给 WorkBuddy 执行。");
    L.push("> 若信息不足，请一次性提出不超过 3 个关键问题后直接开工，不要边做边问。");
    L.push("");
    L.push("## 一、目标说明");
    L.push("");
    L.push("| 项目 | 内容 |");
    L.push("| --- | --- |");
    L.push("| 汇报主题 | " + topic + " |");
    L.push("| 汇报场景 | " + sc.label + "（" + sc.tone + "） |");
    L.push("| 目标受众 | " + audText + " |");
    L.push("| 页数规模 | " + pages + " 页，预计讲解 " + minutes + " 分钟 |");
    L.push("| 输出类型 | " + otypes.map(function(o){return OUT_LABEL[o]}).join("；") + " |");
    L.push("| 核心判断 | " + ask + " |");
    L.push("");
    L.push("**这份演示文稿只做一件事**：让" + audText + "在看完全部 " + pages + " 页之后，形成上述判断或采取上述行动。所有内容取舍、证据密度与页序安排都以这一条为准，与之无关的材料一律删掉。");
    L.push("");

    /* ---- 页面结构 ---- */
    L.push("## 二、页面结构");
    L.push("");
    L.push("请严格按下列 " + pages + " 页顺序组织，页序不得调换、不得自行增删。骨架算式：封面 1 + 目录 1 + 章节页 " + s.ch + " + 正文 " + s.body + " + 封底 1 = " + pages + " 页。");
    L.push("");
    L.push("| 页码 | 页面主题 | 内容要点 / 演示能力 | 建议版式或组件 |");
    L.push("| --- | --- | --- | --- |");
    list.forEach(function(p,i){
      L.push("| " + (i+1) + " | " + p.t + " | " + p.d + " | " + p.c + " |");
    });
    L.push("");
    L.push("页标题必须是**判断句**，不是板块名。写「使用率三个月翻倍，但教师集中在 12 人」而不是「使用情况分析」。章节页不写正文，只放序号与章节名。");
    L.push("");

    /* ---- 内容要求 ---- */
    var n = nline();
    L.push("## 三、内容要求");
    L.push("");
    L.push(n() + " **核心内容**：" + focus);
    if(metrics){
      L.push(n() + " **关键数据**：" + metrics + "。每个数字都要能回答「时间范围、统计口径、样本、来源」四问；口径不明的一律不写。");
    }
    L.push(n() + " **证据纪律（最高优先级）**：不得编造数据、文献、政策条文、机构名称与统计结论。缺数据处写「【待填：字段名】」并列出需要补充的字段；确需示意时，数字后统一加「（示意）」，并在该页脚注说明。");
    if(assets==="full"){
      L.push(n() + " **素材状态**：已有完整数据与原始表，直接取数并按原口径呈现，禁止二次换算或美化数据。");
    }else if(assets==="part"){
      L.push(n() + " **素材状态**：仅有部分数据，缺项留「【待填】」占位，不推测、不插值填补。");
    }else if(assets==="none"){
      L.push(n() + " **素材状态**：暂无真实数据，先用结构合理的示意数据搭出版面，所有示意值必须标注「（示意）」，交付时另附一张「待填数据清单」。");
    }else{
      L.push(n() + " **素材状态**：提供 Word / PDF 底稿，需先提炼为「一页一观点」再上版，禁止整段搬字，保留原意与关键数字。");
    }
    L.push(n() + " **一页一观点**：每页只推一个判断，先给结论再给依据；单页要点不超过 5 条，正文字数控制在 120 字以内。");
    L.push(n() + " **叙事节奏**：开场 2 页内必须出现「为什么现在要听这件事」，中段每 3 页有一次小结或转折，结尾回到开篇提出的判断。");
    L.push(n() + " **术语与表述**：同一概念全篇用同一个词；面向" + audText + "，专业术语首次出现时给一句白话解释。");
    if(deliver.indexOf("保留演讲备注")>=0){
      L.push(n() + " **演讲备注**：每页配 2–4 句口播备注，含过渡语与可能被追问的应答要点；备注不计入页面正文。");
    }
    if(brand){
      L.push(n() + " **品牌呈现**：「" + brand + "」只出现在封面、封底与页脚，位置与字号全篇固定，不在正文页重复堆叠。");
    }
    L.push("");

    /* ---- 设计规范 ---- */
    L.push("## 四、设计规范");
    L.push("");
    L.push("- **色彩**：" + pal.name + "。主色 `" + pal.main + "` / 辅色 `" + pal.sub + "` / 强调色 `" + pal.strong + "` / 浅色与分隔 `" + pal.light + "`、`" + pal.line + "`。强调色全篇不超过 3 种，正文与底色对比度 ≥ 4.5:1；浅色主色只用于色块与图形，不用于写正文。");
    L.push("- **字体**：中文标题「微软雅黑 Bold」，正文「微软雅黑 Regular」，数字与英文 Arial；全篇字族不超过 2 种，不使用艺术字与描边。");
    L.push("- **字号阶梯（硬约束）**：封面主标 53–75px；页标题 32–37px（判断句，可两行）；段内小标题 27–32px；正文 19–21px，**硬下限 19px**；KPI 数字 43–59px；表格 15–17px；图表标签 13–16px；页脚 14–16px。");
    L.push("- **版面纪律**：内容装不下时按「精简文字 → 调容器 → 换版式 → 拆页」处理，**字号永远不缩小**。满页 12px 的稿子，投影后排一个字也看不见。");
    L.push("- **间距**：组内 16–24px，组间 32px，分区 48–56px；一页横线预算 ≤ 3 条（主标题线、分区线、结论条）。");
    if(comps.length){
      L.push("- **图表与版式能力**（按需启用，未涉及的页保持轻量）：");
      comps.forEach(function(c){if(COMP_MAP[c]){L.push("  - " + c + "：" + COMP_MAP[c])}});
    }else{
      L.push("- **图表与版式**：按内容需要选用，一页最多一个主图形，不用装饰性图表凑版面。");
    }
    L.push("- **动画**：只在需要控制讲解节奏的页面使用「逐条出现」，入场统一为淡入，时长 200–300ms；禁用频闪、旋转、弹跳与跨页运镜。");
    L.push("");

    if(otypes.indexOf("web")>=0){
      L.push("### 4.1 网页版（Slidev）");
      L.push("");
      L.push("- **技术栈**：Slidev（Markdown + `---` 分页）+ Vite + Vue3 + UnoCSS；主题用 default 白底或所选色板自建全局样式，品牌色写进根目录 `style.css`（写在 Markdown 内的 `<style>` 会被作用域化，导致 `:root` 变量失效）。");
      L.push("- **翻页与交互**：左右方向键翻页，与传统 PPT 一致；P 键演讲者备注、O 键页面概览；分步内容用 v-click 逐条出现，由汇报人掌控节奏。");
      L.push("- **全屏控制**：页面右上角常驻「全屏显示 / 退出全屏」两个按钮，调用 Fullscreen API；非全屏时「退出全屏」置灰，全屏后两者状态互换，按 Esc 退出也要同步还原；点击后立即失焦，避免空格键翻页被按钮误触发；按钮用半透明浅底 + 品牌蓝描边，固定在右上角不遮挡正文。请以**幂等注入脚本**写入构建产物并挂到 `npm run build`，确保重新打包后仍保留。");
      L.push("- **离线交付**：现场必须用 `npm run build` 产出的 dist 静态包，用 Chrome 直接打开 `index.html`，严禁使用 dev 预览；再另存一份**单文件 HTML**（内联全部 CSS/JS、零外部依赖、双击即开）作为兜底，做法是抓取渲染后的真实 DOM 逐页快照，而不是试图在 file:// 下跑 SPA 路由。");
      L.push("- **性能**：图表与地图组件只在对应页懒加载，其余页轻量渲染，保证翻页不卡顿。");
      L.push("");
    }
    if(otypes.indexOf("ppt")>=0){
      L.push("### 4.2 PPT（.pptx）");
      L.push("");
      L.push("- **画布**：16:9，1280×720 坐标；安全边距上下左右各 **60px**（硬下限，只能更大）；内容区 1160×600（y 60–660）。");
      L.push("- **页脚**：顶边固定 **y = 670**，底边 ≤ 700，字号 14–16px，全篇不随内容漂移。");
      L.push("- **出血**：仅封面、封底、章节页、高潮页允许出血，正文页一律留足边距。");
      L.push("- **版式池**：KPI 三栏、左右对比、瀑布图、时间轴、三线表、四象限、流程条、结论条；同一版式不连续使用超过 2 页，避免「一页页长得一样」。");
      L.push("- **交付形态**：原生 .pptx，文字、形状、表格均可编辑，不整体转图片；中文文件名（如「" + topic.slice(0,20) + ".pptx」），不用 `deck.pptx` 这类占位名。");
      L.push("");
    }
    if(otypes.indexOf("pdf")>=0){
      L.push("### 4.3 PDF");
      L.push("");
      L.push("- **页面**：13.333 × 7.5 英寸（等同 16:9），与 pptx / 网页版逐页同源，页码、标题、要点一一对应。");
      L.push("- **导出**：以「分步动画终态」导出，避免元素停在半透明或隐藏状态；所有字体嵌入（中文字体必须嵌入，否则换机变宋体）；生成书签目录与页码。");
      L.push("- **导出后自检**：逐页检查文字无截断、图表标签不压线不压点、页脚位置一致、页码连续无跳号。");
      L.push("");
    }
    if(otypes.indexOf("img")>=0){
      L.push("### 4.4 长图 / 信息图");
      L.push("");
      L.push("- **尺寸**：宽 1080px，按 6–8 屏分段，单段高度 ≤ 2400px，段间留 40px 呼吸位，便于微信保存与转发。");
      L.push("- **结构**：顶部一句话结论 + 3–4 个信息块 + 底部行动指引；去掉页码与页脚，改为分段小标题。");
      L.push("- **字号**：手机阅读，正文不小于 28px（1080 宽度下），保证不放大也能看清。");
      L.push("");
    }

    /* ---- 约束条件 ---- */
    var m = nline();
    L.push("## 五、约束条件");
    L.push("");
    L.push(m() + " **事实优先**：数据真实性高于观感。任何无法追溯的数字、案例、引文都不得出现；宁可留空占位，也不许编造。");
    L.push(m() + " **页数纪律**：严格按上表页数交付。内容超出时**拆页**，内容不足时**合并同章页**，禁止靠拉长段落或重复板块把页数凑满。");
    L.push(m() + " **结构纪律**：章节页固定 " + s.ch + " 个（少于 12 页不要切 4 章，每章只剩一两页会让节奏变碎）；章节标题与目录逐字一致。");
    if(otypes.length>1){
      L.push(m() + " **多格式同源**：本次需要 " + otypes.length + " 种输出，必须来自同一份内容源。页序、页标题、每页要点、图表数据完全一致，不得各做一套；交付时给出「页码 — 标题 — 要点」对照表，供逐项核验。");
    }
    if(otypes.indexOf("web")>=0){
      L.push(m() + " **路径规范**：项目目录用英文命名，路径中不得出现中文与空格（例如 `D:\\deck-project`）；图片放 `public/` 并用相对路径引用。");
      L.push(m() + " **修改边界**：只改分页之间的正文，不动文件头部的主题与全局配置；改动前先备份 `slides.md`。");
    }
    if(otypes.indexOf("ppt")>=0){
      L.push(m() + " **编辑边界**：交付后他人要能直接改字改数，因此不使用「整页图片」「文本框套文本框」的伪排版；表格用真表格，图表用可编辑图表或清晰标注的数据图。");
    }
    if(extra){
      L.push(m() + " **补充要求与禁忌**：" + extra);
    }
    L.push("");

    /* ---- 期望输出 ---- */
    L.push("## 六、期望输出");
    L.push("");
    L.push("按以下顺序一次性给出完整交付物，不要只给大纲：");
    L.push("");
    var o = nline();
    L.push(o() + " **内容蓝图**：一句话说明这份稿子的主线判断，再列三个章节的推进逻辑。");
    L.push(o() + " **逐页脚本**：按页码顺序，每页给出「页标题（判断句）+ 3–5 条要点 + 版式说明 + 图表数据说明 + 演讲备注」。");
    if(otypes.indexOf("web")>=0){
      L.push(o() + " **网页版交付**：`slides.md` 全文（含 frontmatter 主题配置，`---` 分页，与逐页脚本一一对应）、目录结构、`style.css` 关键样式、全屏注入脚本。");
      L.push(o() + " **命令清单**（代码块，可直接复制）：");
      L.push("```bash");
      L.push("npm create slidev@latest .");
      L.push("npm run dev");
      L.push("npm run build");
      L.push("npm run export");
      L.push("```");
    }
    if(otypes.indexOf("ppt")>=0){
      L.push(o() + " **PPT 交付**：生成 .pptx 文件并给出路径；附「色值与字号清单」（每个色块的 hex、每级文字的字号字重），便于他人复用时保持一致。");
    }
    if(otypes.indexOf("pdf")>=0){
      L.push(o() + " **PDF 交付**：导出文件与路径，注明导出参数（页面尺寸、字体嵌入、是否含书签）。");
    }
    if(otypes.indexOf("img")>=0){
      L.push(o() + " **长图交付**：分段顺序、每段标题与切图规格（宽 1080px、分段高度），并说明适配的发布渠道。");
    }
    L.push(o() + " **待补清单**：列出所有「【待填】」字段、示意数据位置，以及需要业务方确认的口径问题。");
    if(deliver.indexOf("附自检清单")>=0){
      L.push(o() + " **自检清单**：逐项打勾并说明结果 —— ① 页数与骨架算式一致；② 每页只有一个判断；③ 无编造数据，示意均已标注；④ 正文字号 ≥ 19px；⑤ 页脚位置全篇一致；⑥ 图表标签不压线；⑦ 章节标题与目录一致；⑧ 多格式页码标题对齐；⑨ 术语前后统一；⑩ 末页回扣开篇判断。");
    }
    L.push(o() + " **操作说明**：面向没有技术背景的执行者，写成分步流程（环境准备 → 编辑内容 → 生成交付物 → 现场演示 → 常见问题排查）。");
    L.push("");
    L.push("---");
    L.push("");
    var accept = ["页序与页数严格符合上表，无重复板块、无凑数页", "每页标题是判断句，能独立读出结论", "所有数据可溯源，缺项以「【待填】」标注而非编造", "版式符合画布、边距、页脚与字号硬约束", "非技术人员能按操作说明独立完成修改与交付"];
    if(otypes.length>1){accept.push("各输出格式的页码、标题、要点逐项一致")}
    L.push("**验收标准**：" + accept.join("；") + "。");
    L.push("");
    L.push("现在开始：先给内容蓝图与逐页脚本，我确认后再生成文件。");
    L.push("");

    return L.join("\n");
  }

  /* ================= 状态与渲染 ================= */
  var edited=false, pending=false, lastAuto="";
  function render(force){
    var text=generate();
    lastAuto=text;
    if(force||!edited){
      q("promptOut").value=text;
      edited=false;pending=false;
    }
    syncState();
  }
  function syncState(){
    var ta=q("promptOut");
    var txt=ta.value;
    q("charCount").textContent=txt.length+" 字";
    q("lineCount").textContent=txt.split("\n").length+" 行";
    var pill=q("statePill"), bar=q("editBar");
    if(edited){
      pill.className="pill edited";pill.textContent="已手动编辑";
      bar.classList.add("show");
      q("ebText").textContent = pending
        ? "左侧配置已改动，但当前文本处于手动编辑状态，未被覆盖。"
        : "已进入手动编辑，后续表单改动不会覆盖当前内容。";
    }else{
      pill.className="pill auto";pill.textContent="自动生成";
      bar.classList.remove("show");
    }
  }
  var timer=null;
  function schedule(){
    clearTimeout(timer);
    timer=setTimeout(function(){
      if(edited){pending=true;syncState()}
      else{render()}
    },110);
  }
  function updateSkel(){
    var n=Math.min(25,Math.max(6,parseInt(q("pages").value,10)||16));
    var s=skel(n);
    q("pageNum").textContent=n+" 页";
    q("skelBar").innerHTML =
      '<span>封面 <b>1</b></span><span class="sep">·</span>'+
      '<span>目录 <b>1</b></span><span class="sep">·</span>'+
      '<span>章节 <b>'+s.ch+'</b></span><span class="sep">·</span>'+
      '<span>正文 <b>'+s.body+'</b></span><span class="sep">·</span>'+
      '<span>封底 <b>1</b></span>'+
      '<span class="fml">正文 = 总页数 − 封面 − 目录 − 章节 − 封底</span>';
  }

  /* ================= 色板渲染 ================= */
  function renderPalettes(on){
    var keys=["blue","wine","gray","green","brown","tech","paper"];
    q("palettes").innerHTML = keys.map(function(k){
      var p=PAL[k];
      return '<div class="pal-card'+(k===on?' on':'')+'" data-val="'+k+'" role="radio" tabindex="0" aria-checked="'+(k===on)+'">'+
        '<div class="sw-row">'+
          '<i style="background:'+p.main+'"></i><i style="background:'+p.sub+'"></i>'+
          '<i style="background:'+p.strong+'"></i><i style="background:'+p.light+'"></i>'+
          '<i style="background:'+p.line+'"></i></div>'+
        '<div class="pn">'+p.name+'</div>'+
        '<div class="pd">'+p.desc+'</div>'+
        '<div class="hex">'+p.main+'</div>'+
      '</div>';
    }).join("");
  }

  /* ================= 事件 ================= */
  function bind(){
    qa("input[type=text],textarea,select,input[type=range]").forEach(function(el){
      el.addEventListener("input",schedule);
      el.addEventListener("change",schedule);
    });
    qa(".chip").forEach(function(b){
      b.addEventListener("click",function(){b.classList.toggle("on");schedule()});
    });
    q("pages").addEventListener("input",updateSkel);
    q("pages").addEventListener("change",updateSkel);

    q("palettes").addEventListener("click",function(e){
      var card=e.target.closest(".pal-card");if(!card)return;
      qa('#palettes .pal-card').forEach(function(c){c.classList.remove("on");c.setAttribute("aria-checked","false")});
      card.classList.add("on");card.setAttribute("aria-checked","true");schedule();
    });
    q("palettes").addEventListener("keydown",function(e){
      if(e.key==="Enter"||e.key===" "){e.preventDefault();var c=e.target.closest(".pal-card");if(c)c.click()}
    });

    function toggleOut(card){
      var on=card.classList.contains("on");
      if(on && qa('#outTypes .out-card.on').length===1){toast("至少保留一种输出类型");return}
      card.classList.toggle("on",!on);
      card.setAttribute("aria-checked",String(!on));
      schedule();
    }
    q("outTypes").addEventListener("click",function(e){
      var card=e.target.closest(".out-card");if(card)toggleOut(card);
    });
    q("outTypes").addEventListener("keydown",function(e){
      if(e.key==="Enter"||e.key===" "){e.preventDefault();var c=e.target.closest(".out-card");if(c)toggleOut(c)}
    });

    var ta=q("promptOut");
    ta.addEventListener("input",function(){
      edited = ta.value !== lastAuto;
      if(!edited){pending=false}
      syncState();
    });

    q("btnRegen").addEventListener("click",function(){
      if(edited && !confirm("将用当前左侧配置重新生成，覆盖你手动修改的内容。继续？"))return;
      render(true);toast("已按当前配置重新生成");
    });
    q("btnOverwrite").addEventListener("click",function(){render(true);toast("已用最新配置覆盖")});

    q("btnCopy").addEventListener("click",copy);
    q("btnDownload").addEventListener("click",download);

    q("btnSample").addEventListener("click",function(){apply(SAMPLE);toast("已载入完整示例")});
    q("btnClear").addEventListener("click",function(){
      ["topic","ask","focus","metrics","brand","extra"].forEach(function(id){q(id).value=""});
      qa(".chip").forEach(function(b){b.classList.remove("on")});
      q("pages").value=16;updateSkel();
      renderPalettes("blue");
      qa('#outTypes .out-card').forEach(function(c,i){var on=i<2;c.classList.toggle("on",on);c.setAttribute("aria-checked",String(on))});
      q("scene").value="report";q("assets").value="full";
      edited=false;pending=false;render(true);
      toast("已清空，请填写你的需求");
    });

    qa(".preset").forEach(function(b){
      b.addEventListener("click",function(){
        var k=b.getAttribute("data-preset");
        apply(PRESETS[k]);
        toast("已套用「"+b.textContent+"」预设");
      });
    });

    q("btnJump").addEventListener("click",function(){
      var p=document.querySelector(".preview-panel");
      p.scrollIntoView({behavior:"smooth",block:"start"});
      setTimeout(function(){q("promptOut").focus({preventScroll:true})},420);
    });
  }

  /* ================= 复制 / 下载 ================= */
  function toast(msg){
    var t=q("toast");t.textContent=msg;t.classList.add("show");
    clearTimeout(t._t);t._t=setTimeout(function(){t.classList.remove("show")},1900);
  }
  function copy(){
    var text=q("promptOut").value;
    function done(){
      var b=q("btnCopy");b.classList.add("copied");
      q("copyLabel").textContent="已复制";
      toast("已复制 " + text.length + " 字，可直接粘贴给 WorkBuddy");
      setTimeout(function(){b.classList.remove("copied");q("copyLabel").textContent="一键复制"},2000);
    }
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(done,fallback);
    }else{fallback()}
    function fallback(){
      var ta=document.createElement("textarea");ta.value=text;
      ta.style.position="fixed";ta.style.top="-9999px";document.body.appendChild(ta);
      ta.select();
      try{document.execCommand("copy");done()}catch(e){toast("复制失败，请手动全选复制")}
      document.body.removeChild(ta);
    }
  }
  function download(){
    var name=clean(q("topic").value).replace(/[\\/:*?"<>|\s]+/g,"-").slice(0,40)||"演示文稿提示词";
    var text=q("promptOut").value;
    var blob=new Blob([text],{type:"text/markdown;charset=utf-8"});
    var a=document.createElement("a");
    a.href=URL.createObjectURL(blob);a.download=name+".md";
    document.body.appendChild(a);a.click();
    setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500);
    toast("已下载 "+name+".md");
  }

  /* ================= 全屏 ================= */
  function fsEl(){return document.fullscreenElement||document.webkitFullscreenElement||null}
  function fsSync(){
    var on=!!fsEl();
    q("fsEnter").disabled=on;q("fsExit").disabled=!on;
  }
  q("fsEnter").addEventListener("click",function(){
    this.blur();
    var el=document.documentElement;
    if(el.requestFullscreen)el.requestFullscreen();
    else if(el.webkitRequestFullscreen)el.webkitRequestFullscreen();
  });
  q("fsExit").addEventListener("click",function(){
    this.blur();
    if(document.exitFullscreen)document.exitFullscreen();
    else if(document.webkitExitFullscreen)document.webkitExitFullscreen();
  });
  document.addEventListener("fullscreenchange",fsSync);
  document.addEventListener("webkitfullscreenchange",fsSync);

  /* ================= 预设与示例 ================= */
  var PRESETS={
    report:{
      topic:"智慧教学平台建设进展与下一阶段计划",
      scene:"report",pages:16,
      audience:["校领导 / 管理层","一线教师"],
      ask:"认可平台已完成从「能用」到「常用」的转变，并同意追加下一阶段运维与培训预算",
      focus:"平台使用率与课程覆盖的三个月变化、三类典型教学场景、教师培训成效，以及下一阶段的运维与激励方案",
      metrics:"活跃教师数、月均开课数、课程覆盖率、平均备课时长变化（2026.09–2026.11，全校口径）",
      assets:"part",pal:"blue",
      comp:["KPI 数字卡","柱线组合图","流程图 / 路线图","三线表"],
      deliver:["离线可用","保留演讲备注","附自检清单"],
      outs:["web","ppt"],
      brand:"大连财经学院管理学院（封面落款，校徽左上角，主色 #2E5C8A）",
      extra:"不要圆角卡片堆叠、不要大面积渐变；正文避免大段文字；文件名用中文"
    },
    academic:{
      topic:"基于地理编码与密度聚类的银行网点适老化服务空间覆盖评估",
      scene:"academic",pages:20,
      audience:["评审专家","学术同行"],
      ask:"认可本研究在方法上的边际贡献——把密度聚类与步行可达性结合用于网点适老化评估，并承认结论对分区规划有直接参考价值",
      focus:"研究缺口与边际贡献、聚类分级方法、步行可达覆盖率的分区差异、稳健性检验结果、政策建议",
      metrics:"网点总数、核心/次级/孤立网点数量、平均步行覆盖时长、各分区覆盖率（2025 年大连市区数据）",
      assets:"full",pal:"paper",
      comp:["三线表","柱线组合图","流程图 / 路线图","数学公式","地图 / 空间分布"],
      deliver:["保留演讲备注","中文字体嵌入","他人可继续编辑","附自检清单"],
      outs:["ppt","pdf"],
      brand:"大连财经学院管理学院（封面落款）",
      extra:"三线表、图表下标来源与样本量；不回避局限；第 5 页不放整页表格"
    },
    teaching:{
      topic:"最短路问题：从 Dijkstra 算法到实际路径规划",
      scene:"teaching",pages:16,
      audience:["学生"],
      ask:"能独立手算一个 6 节点网络的最短路，并说清算法为什么不会漏掉最优解",
      focus:"问题从哪里来（导航与物流）、标号法的每一步在做什么、易错点（负权边与松弛顺序）、两个真实应用案例",
      metrics:"示例网络 6 节点 9 条边；例题迭代 4 轮收敛",
      assets:"doc",pal:"green",
      comp:["流程图 / 路线图","三线表","数学公式","时间轴"],
      deliver:["保留演讲备注","附 PDF 备份","附自检清单"],
      outs:["ppt","pdf"],
      brand:"大连财经学院管理学院（页脚统一标注）",
      extra:"后排必须看清，正文不小于 21px；公式不跳步，变量逐个解释；每章末给一道随堂练习"
    },
    proposal:{
      topic:"校园智慧能耗管理方案：一年省下 18% 电费",
      scene:"proposal",pages:16,
      audience:["校领导 / 管理层","客户 / 合作方"],
      ask:"同意先在教学楼与图书馆两栋试点，按节能分成模式签约，三个月后看实测数据再决定是否全校推广",
      focus:"现状能耗浪费点、方案三个模块（计量、策略、运维）、节能量测算与假设、试点路径与双方分工",
      metrics:"两栋楼年用电量、峰谷差、单位面积能耗、预计节能率 18%（含测算假设）",
      assets:"part",pal:"brown",
      comp:["KPI 数字卡","柱线组合图","瀑布 / 归因图","流程图 / 路线图","四象限 / 矩阵"],
      deliver:["保留演讲备注","他人可继续编辑","附 PDF 备份"],
      outs:["ppt","pdf"],
      brand:"（封面落款：方案的提出单位）",
      extra:"每个数字都要能追溯假设；不要堆口号；结尾给明确下一步与时间点"
    }
  };

  var SAMPLE=PRESETS.report;

  function apply(d){
    q("topic").value=d.topic;q("scene").value=d.scene;q("pages").value=d.pages;
    q("ask").value=d.ask;q("focus").value=d.focus;q("metrics").value=d.metrics;
    q("brand").value=d.brand;q("extra").value=d.extra;q("assets").value=d.assets;
    qa(".chip").forEach(function(b){
      var g=b.parentNode.getAttribute("data-group"),v=b.getAttribute("data-val");
      b.classList.toggle("on",(d[g]||[]).indexOf(v)>=0);
    });
    renderPalettes(d.pal);
    qa('#outTypes .out-card').forEach(function(c){
      var on=(d.outs||[]).indexOf(c.getAttribute("data-val"))>=0;
      c.classList.toggle("on",on);c.setAttribute("aria-checked",String(on));
    });
    updateSkel();
    edited=false;pending=false;
    render(true);
  }

  /* ================= 启动 ================= */
  renderPalettes("blue");
  bind();
  fsSync();
  updateSkel();
  apply(SAMPLE);
})();
