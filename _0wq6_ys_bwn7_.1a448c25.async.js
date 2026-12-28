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
  `})),h={cn:{MVPPurpose:"MVP 行为目的",extensionPurpose:"拓展行为目的",behaviorMap:"行为模式地图"},en:{MVPPurpose:"MVP behavior purpose",extensionPurpose:"Extension behavior purpose",behaviorMap:"Behavior Map"}};a.s(["default",0,({data:d})=>{let i=(0,c.useRef)(null),[j]=(0,f.default)(h),k=(0,e.T)(),l=k.tabs?.find(a=>"design"===a.key)?.meta.toc,m=(0,c.useMemo)(()=>{let a,b;return(a=[]).push("graph LR"),a.push("classDef baseNode fill:#fff,stroke:none,stroke-width:0px,rx:5,ry:5,font-size:14px"),(b=(c,d)=>{let e=`node_${c.id.replace(/[^a-z0-9]/gi,"_")}`,f=c.label.replace(/"/g,"'");d?"mvp"===c.targetType?f=`<span style="display:inline-block;width:8px;height:8px;background-color:rgb(22, 119, 255);border-radius:50%;margin-inline-end:8px;vertical-align:middle;"></span>${f}`:"extension"===c.targetType&&(f=`<span style="display:inline-block;width:8px;height:8px;background-color:rgb(160, 160, 160);border-radius:50%;margin-inline-end:8px;vertical-align:middle;"></span>${f}`):(a.push(`style ${e} font-size:16px`),f=`**${f}**`),a.push(`${e}["${f}"]:::baseNode`);let g=c.demo&&l?.find(({id:a})=>a.endsWith(`-demo-${c.demo}`));g&&a.push(`click ${e} "#${g.id}"`),d&&a.push(`${d} --> ${e}`),c.children&&c.children.length>0&&c.children.forEach(a=>{b(a,e)})})(d),a.join("\n")},[d,l]),n=(0,c.useRef)(!1);return(0,c.useEffect)(()=>(n.current=!1,(async()=>{if(i.current&&m)try{let[{default:b},{htmlLabels:c}]=await Promise.all([a.A(934788),a.A(366308)]);if(n.current)return;await b.registerPlugins([c]),b.initialize({startOnLoad:!1,theme:"base",securityLevel:"strict",flowchart:{markdownAlwaysOn:!0,curve:"linear",rankSpacing:150,nodeSpacing:10}});let d=`mermaid-${Date.now()}`,{svg:e,bindFunctions:f}=await b.render(d,m);!n.current&&i.current&&(i.current.innerHTML=e,f?.(i.current))}catch{!n.current&&i.current&&(i.current.innerHTML="Render Error")}})(),()=>{n.current=!0}),[m]),(0,b.jsxs)("div",{className:g.container,children:[(0,b.jsx)("div",{className:g.title,children:`${k.frontmatter.title} ${j.behaviorMap}`}),(0,b.jsx)("div",{ref:i,className:g.chartContainer}),(0,b.jsxs)("div",{className:g.tips,children:[(0,b.jsx)("div",{className:g.mvp,children:j.MVPPurpose}),(0,b.jsx)("div",{className:g.extension,children:j.extensionPurpose})]})]})}],238922)},366308,a=>{a.v(b=>Promise.all(["node_modules__mermaid-js_core_dist_185g4bc64gqej.e0da312d.async.js","node_modules__mermaid-js_plugin-html-labels_dist_index_1idi2l4i2lm3e.3239f407.async.js","node_modules__mermaid-js_core_dist_1csj0yz7-k70r.050b37f8.async.js"].map(b=>a.l(b))).then(()=>b(412546)))},934788,a=>{a.v(b=>Promise.all(["node_modules_0eye6taglewl4.01d53636.async.js","node_modules__mermaid-js_core_dist_0jhmwv2_ir5rg.90fb4c77.async.js","node_modules__mermaid-js_1wp1vcawv80wn.44f22564.async.js","node_modules__mermaid-js_core_dist_1-l450t0imdn9.26ffe28c.async.js","node_modules__mermaid-js_06zpleyrsjr-f.7554b48d.async.js","node_modules__mermaid-js_core_dist_layout_layered_15dnejkbqal9t.a583167d.async.js","node_modules__mermaid-js_09xfjqpuj2xuv.861085fe.async.js","node_modules_mermaid_dist_index_1qfdoa2n4hmbx.9bd22689.async.js"].map(b=>a.l(b))).then(()=>b(983245)))}]);