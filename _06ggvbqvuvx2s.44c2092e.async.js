(globalThis.utooChunk_antd||(globalThis.utooChunk_antd=[])).push(["object"==typeof document?document.currentScript:void 0,238922,a=>{"use strict";var b=a.i(391398),c=a.i(191788),d=a.i(827830),e=a.i(687800),f=a.i(582225);let g=(0,d.l)(({css:a,cssVar:b})=>({container:a`
    width: 100%;
    min-height: 600px;
    height: fit-content;
    background-color: ${b.colorBgLayout};
    border: 1px solid #e8e8e8;
    border-radius: ${b.borderRadiusLG};
    overflow: hidden;
    position: relative;
    display: flex;
    justify-content: center;
    align-items: center;
  `,chartContainer:a`
    width: 100%;
    height: 100%;
    overflow: auto;
    display: flex;
    > svg {
      margin: auto;
    }
  `,title:a`
    position: absolute;
    top: 20px;
    inset-inline-start: 20px;
    font-size: ${b.fontSizeLG};
    z-index: 10;
  `,tips:a`
    display: flex;
    position: absolute;
    bottom: 20px;
    inset-inline-end: 20px;
    z-index: 10;
    border-radius: 4px;
    font-size: ${b.fontSize};
  `,mvp:a`
    margin-inline-end: ${b.marginMD};
    display: flex;
    align-items: center;
    &::before {
      display: block;
      width: 8px;
      height: 8px;
      margin-inline-end: ${b.marginXS};
      background-color: rgb(22, 119, 255);
      border-radius: 50%;
      content: '';
    }
  `,extension:a`
    display: flex;
    align-items: center;
    &::before {
      display: block;
      width: 8px;
      height: 8px;
      margin-inline-end: ${b.marginXS};
      background-color: rgb(160, 160, 160);
      border-radius: 50%;
      content: '';
    }
  `})),h={cn:{MVPPurpose:"MVP 行为目的",extensionPurpose:"拓展行为目的",behaviorMap:"行为模式地图"},en:{MVPPurpose:"MVP behavior purpose",extensionPurpose:"Extension behavior purpose",behaviorMap:"Behavior Map"}};a.s(["default",0,({data:d})=>{let i=(0,c.useRef)(null),[j]=(0,f.default)(h),k=(0,e.T)(),l=(0,c.useMemo)(()=>{let a,b;return(a=[]).push("graph LR"),a.push("classDef baseNode fill:#fff,stroke:none,stroke-width:0px,rx:5,ry:5,font-size:14px"),(b=(c,d)=>{let e=`node_${c.id.replace(/[^a-z0-9]/gi,"_")}`,f=c.label.replace(/"/g,"'");d?"mvp"===c.targetType?f=`<span style="display:inline-block;width:8px;height:8px;background-color:rgb(22, 119, 255);border-radius:50%;margin-inline-end:8px;vertical-align:middle;"></span>${f}`:"extension"===c.targetType&&(f=`<span style="display:inline-block;width:8px;height:8px;background-color:rgb(160, 160, 160);border-radius:50%;margin-inline-end:8px;vertical-align:middle;"></span>${f}`):(a.push(`style ${e} font-size:16px`),f=`**${f}**`),a.push(`${e}["${f}"]:::baseNode`),c.link&&a.push(`click ${e} "#${c.link}"`),d&&a.push(`${d} --> ${e}`),c.children&&c.children.length>0&&c.children.forEach(a=>{b(a,e)})})(d),a.join("\n")},[d]),m=(0,c.useRef)(!1);return(0,c.useEffect)(()=>(m.current=!1,(async()=>{if(i.current&&l)try{let b=(await a.A(692041)).default;if(m.current)return;b.initialize({startOnLoad:!1,theme:"base",securityLevel:"strict",flowchart:{htmlLabels:!0,curve:"linear",rankSpacing:150,nodeSpacing:10}});let c=`mermaid-${Date.now()}`,{svg:d}=await b.render(c,l);!m.current&&i.current&&(i.current.innerHTML=d)}catch{!m.current&&i.current&&(i.current.innerHTML="Render Error")}})(),()=>{m.current=!0}),[l]),(0,b.jsxs)("div",{className:g.container,children:[(0,b.jsx)("div",{className:g.title,children:`${k.frontmatter.title} ${j.behaviorMap}`}),(0,b.jsx)("div",{ref:i,className:g.chartContainer}),(0,b.jsxs)("div",{className:g.tips,children:[(0,b.jsx)("div",{className:g.mvp,children:j.MVPPurpose}),(0,b.jsx)("div",{className:g.extension,children:j.extensionPurpose})]})]})}],238922)},692041,a=>{a.v(b=>Promise.all(["node_modules_1wmuxy4-vkvfy.d5db732c.async.js","node_modules_roughjs_bundled_rough_esm_06-_tlaza_un-.9d05450b.async.js","node_modules_mermaid_dist_chunks_mermaid_core_chunk-HPSUCWAI_mjs_0wwxr8gr0ianc.df81025f.async.js","node_modules_1icztruttma71.b33605bb.async.js","node_modules_mermaid_dist_mermaid_core_mjs_0oe8k_h_rcm66.fa8dcd08.async.js","node_modules_mermaid_dist_chunks_mermaid_core_chunk-MDAHDJXZ_mjs_1q8xcw2sq89fb.101c0a07.async.js","node_modules_mermaid_dist_chunks_mermaid_core_chunk-QDWOWVBQ_mjs_1lszpok1d1lpk.017eb357.async.js","node_modules_mermaid_dist_chunks_mermaid_core_chunk-GZTWQ64R_mjs_075gnudapsnof.de3fc16e.async.js","node_modules_mermaid_dist_chunks_mermaid_core_1s13hft-junf4.ce99269d.async.js","node_modules_mermaid_dist_chunks_mermaid_core_chunk-ND7LMLKX_mjs_19b1cd6evxfkw.5b8e1608.async.js"].map(b=>a.l(b))).then(()=>b(139691)))}]);