(globalThis.utooChunk_antd||(globalThis.utooChunk_antd=[])).push(["object"==typeof document?document.currentScript:void 0,(()=>{"use strict";return[905817,564062,a=>{var b=a.i(191788);a.s(["f",0,(a=768)=>{let c=b.default.useMemo(()=>null===a?null:window.matchMedia(`not all and (min-width: ${a}px)`),[a]),d=b.default.useCallback(a=>(c?.addEventListener("change",a),()=>{c?.removeEventListener("change",a)}),[c]),e=b.default.useCallback(()=>c?.matches??!1,[c]),f=b.default.useCallback(()=>!1,[]);return b.default.useSyncExternalStore(d,e,f)}],905817),a.s(["f",0,(...a)=>{let[c,d]=(0,b.useState)(...a);return[c,(...a)=>{(0,b.startTransition)(()=>{d(...a)})}]}],564062)},758035,a=>{var b=a.i(391398),c=a.i(191788),d=a.i(218589),e=a.i(831036);let f=(0,a.i(827830).o)(({css:a,cssVar:b,token:c})=>({codeSpan:a`
    padding: 0.2em 0.4em;
    font-size: 0.9em;
    background: ${c.siteMarkdownCodeBg};
    border-radius: ${b.borderRadius};
    font-family: monospace;
  `,dot:a`
    display: inline-block;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    margin-inline-end: ${b.marginXXS};
    border: ${b.lineWidth} ${b.lineType} ${b.colorSplit};
  `}));a.s(["f",0,a=>{let{styles:g,theme:h}=f(),{value:i,children:j,enablePopover:k}=a,l=c.useMemo(()=>new d.FastColor(i).toHexString(),[i]),m=(0,b.jsxs)("span",{className:g.codeSpan,children:[(0,b.jsx)("span",{className:g.dot,style:{backgroundColor:l}}),j??l]});return k&&(m=(0,b.jsx)(e.f,{destroyOnHidden:!0,placement:"left",content:(0,b.jsx)("div",{hidden:!0}),styles:{container:{backgroundColor:l,width:120,height:120,borderRadius:h.borderRadiusLG},root:{"--ant-tooltip-arrow-background-color":l}},children:m})),m}])},742754,a=>{var b=a.i(391398),c=a.i(191788),d=a.i(48750),e=a.i(883376),f=a.i(686111),g=a.i(606552),h=a.i(504909),i=a.i(831036),j=a.i(504595),k=a.i(974398),l=a.i(827830),m=a.i(750298),n=a.i(470318);a.i(56925);var o=a.i(582225),p=a.i(632086),q=a.i(417546);let r=(a,b)=>{let c=a.toLowerCase().includes("color"),d=b.toLowerCase().includes("color");return c&&!d?-1:!c&&d?1:a<b?-1:1},s=(0,m.f)(),t={cn:{token:"Token 名称",description:"描述",type:"类型",value:"默认值",componentToken:"组件 Token",globalToken:"全局 Token",componentComment:"这里是你的组件 token",globalComment:"这里是你的全局 token",help:"如何定制？",customizeTokenLink:"/docs/react/customize-theme-cn#customize-design-token",customizeComponentTokenLink:"/docs/react/customize-theme-cn#customize-component-token"},en:{token:"Token Name",description:"Description",type:"Type",value:"Default Value",componentToken:"Component Token",globalToken:"Global Token",componentComment:"here are your component tokens",globalComment:"here are your global tokens",help:"How to use?",customizeTokenLink:"/docs/react/customize-theme#customize-design-token",customizeComponentTokenLink:"/docs/react/customize-theme#customize-component-token"}},u=(0,l.o)(({cssVar:a})=>({tableTitle:l.m`
    cursor: pointer;
    position: relative;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    user-select: none;
    margin-bottom: ${a.margin};
    gap: ${a.marginXS};
  `,arrowIcon:l.m`
    font-size: ${a.fontSizeLG};
    & svg {
      transition: all ${a.motionDurationSlow};
    }
  `,help:l.m`
    font-size: ${a.fontSizeSM};
    font-weight: normal;
    color: #999;
    a {
      color: #999;
    }
  `,tokenTitle:l.m`
    font-size: ${a.fontSizeLG};
    font-weight: bold;
  `})),v=a=>{let{defaultOpen:m=!0,tokens:v,title:w,helpText:x,helpLink:y,component:z,comment:A}=a,[,B]=(0,o.default)(t),C=(0,l.i)(),D=(0,p.Y)(),[E,F]=(0,c.useState)(m),{styles:G}=u(),H=(0,c.useMemo)(()=>{let a=z?`<ConfigProvider
  theme={{
    components: {
      ${z}: {
        /* ${A?.componentComment} */
      },
    },
  }}
>
  ...
</ConfigProvider>`:`<ConfigProvider
  theme={{
    token: {
      /* ${A?.globalComment} */
    },
  }}
>
  ...
</ConfigProvider>`;return n.default.highlight(a,n.default.languages.jsx||n.default.languages.javascript,"jsx")},[z,A]);if(!v.length)return null;let I=v.sort(z?void 0:r).map(a=>{let b=z?q.B.components[z].find(b=>b.token===a):q.B.global[a];return b?{name:a,desc:"cn"===B?b.desc:b.descEn,type:b.type,value:z?q.A[z]?.component[a]:s[a]}:null}).filter(a=>null!=a);return(0,b.jsxs)(b.Fragment,{children:[(0,b.jsxs)("div",{className:G.tableTitle,onClick:()=>F(a=>!a),children:[(0,b.jsx)(f.f,{className:G.arrowIcon,rotate:90*!!E}),(0,b.jsxs)(h.f,{className:G.tokenTitle,gap:"small",justify:"flex-start",align:"center",children:[w,(0,b.jsx)("span",{onClick:a=>a.stopPropagation(),children:(0,b.jsx)(i.f,{title:null,destroyOnHidden:!0,styles:{root:{width:400}},content:(0,b.jsxs)(k.f,{children:[(0,b.jsx)("pre",{dir:"ltr",style:{fontSize:12},children:(0,b.jsx)("code",{dir:"ltr",dangerouslySetInnerHTML:{__html:H}})}),(0,b.jsxs)("a",{href:y,target:"_blank",rel:"noopener noreferrer",children:[(0,b.jsx)(d.f,{style:{marginInlineEnd:4}}),x]})]}),children:(0,b.jsxs)("span",{className:G.help,children:[(0,b.jsx)(e.f,{style:{marginInlineEnd:4}}),x]})})})]})]}),E&&(0,b.jsx)(g.f,{theme:{token:{borderRadius:0}},children:(0,b.jsx)(j.f,{size:"middle",columns:D,bordered:!0,dataSource:I,style:{marginBottom:C.margin},pagination:!1,rowKey:a=>a.name})})]})};var w=c.default.memo(({component:a})=>{let[d]=(0,o.default)(t),e=(0,c.useMemo)(()=>{let{componentComment:a,globalComment:b}=d;return{componentComment:a,globalComment:b}},[d]),f=(0,c.useMemo)(()=>{let b=new Set;return a.split(",").forEach(a=>{let{global:c=[]}=q.A[a]||{};c.forEach(a=>{b.add(a)})}),Array.from(b)},[a]);return(0,b.jsxs)(b.Fragment,{children:[q.B.components[a]?.length>0&&(0,b.jsx)(v,{defaultOpen:!0,title:d.componentToken,helpText:d.help,helpLink:d.customizeTokenLink,tokens:q.B.components[a].map(a=>a.token),component:a,comment:e}),f.length>0&&(0,b.jsx)(v,{defaultOpen:!0,title:d.globalToken,helpText:d.help,helpLink:d.customizeComponentTokenLink,tokens:f,comment:e})]})});a.s(["f",0,w])},720637,a=>{var b=a.i(391398),c=a.i(191788),d=a.i(91595),e=a.i(771229),f=a.i(707065),g=a.i(183668),h=a.i(504909),i=a.i(788296),j=a.i(624057),k=a.i(927298),l=a.i(687800),m=a.i(905817),n=a.i(564062),o=a.i(926602),p=a.i(741214);let q=(0,a.i(827830).l)(({css:a,cssVar:b})=>({skeletonWrapper:a`
    width: 100% !important;
    height: 250px;
    margin-bottom: ${b.margin};
    border-radius: ${b.borderRadiusLG};
  `}));var r=()=>(0,b.jsx)(p.f.Node,{active:!0,className:q.skeletonWrapper,style:{width:"100%",height:"100%"},children:" "});a.s(["f",0,({items:a})=>{let{showDebug:p,setShowDebug:q}=c.default.use(o.f),{frontmatter:s}=(0,l.T)(),t=s.demo?.cols||1,u=(0,m.f)(t>1?1025:null),v=c.default.useDeferredValue(u)?1:t,[w,x]=(0,n.f)(!1),y=c.default.useMemo(()=>a.reduce((a,b)=>{let{previewerProps:c}=b,{debug:d}=c;return d&&!p?a:a.concat({...b,previewerProps:{...c,expand:w,debug:!1,originDebug:d}})},[]),[w,a,p]),z=c.default.useMemo(()=>(0,b.jsx)(h.f,{"data-dumi-demo-grid":!0,style:{columnGap:16},children:Array.from({length:Math.min(v,y.length)},(a,d)=>(0,b.jsx)("section",{style:{flex:1,minWidth:0},children:y.map((a,e)=>e%v===d?(0,b.jsx)("div",{style:{order:e},children:(0,b.jsx)(c.Suspense,{fallback:(0,b.jsx)(r,{}),children:(0,b.jsx)(j.f,{...a})})},a.demo.id):null)},d))}),[v,y]);return(0,b.jsxs)("div",{className:"demo-wrapper",children:[(0,b.jsx)(f.B,{styles:f.m`
          :root {
            --antd-site-api-deprecated-display: ${p?"table-row":"none"};
          }

          /* Keep the same visual order and anchor positions before hydration. */
          @media not all and (min-width: ${1025}px) {
            [data-dumi-demo-grid] {
              flex-direction: column;
            }

            [data-dumi-demo-grid] > section {
              display: contents;
            }
          }
        `}),(0,b.jsxs)("span",{className:"all-code-box-controls",children:[(0,b.jsx)(i.f,{title:(0,b.jsx)(k.f,{id:`app.component.examples.${w?"collapse":"expand"}`}),children:(0,b.jsx)(g.f,{type:"text",size:"small",icon:(0,b.jsx)(e.f,{}),onClick:()=>{x(!w)},className:w?"icon-enabled":""})}),(0,b.jsx)(i.f,{title:(0,b.jsx)(k.f,{id:`app.component.examples.${p?"hide":"visible"}`}),children:(0,b.jsx)(g.f,{type:"text",size:"small",icon:(0,b.jsx)(d.f,{}),onClick:()=>{q?.(!p)},className:p?"icon-enabled":""})})]}),z]})}],720637)},632086,750298,a=>{var b=a.i(391398),c=a.i(191788),d=a.i(504595),e=a.i(827830),f=a.i(964473),g=a.i(987058),h=a.i(464745),i=a.i(210336);function j(){var a,b,c=arguments.length>0&&void 0!==arguments[0]?arguments[0]:{},d=(0,f.f)((0,f.f)({},h.default),c.token),e=null!=(a=c.algorithm)?a:g.default,j=Array.isArray(e)?e.reduce(function(a,b){return b(d,a)},void 0):e(d),k=(0,f.f)((0,f.f)((0,f.f)({},j),c.components),{},{override:null!=(b=c.token)?b:{}});return(0,i.default)(k)}a.s(["f",0,j],750298);var k=a.i(582225),l=a.i(183668),m=a.i(504909),n=a.i(788296),o=a.i(974398),p=a.i(973322),q=a.i(38415),r=a=>{let{controls:[d,e,f,g],width:h=180,height:i=h}=a,{token:j}=q.f.useToken(),k=(a,b)=>"x"===b?a*h:i-a*i,l=h/5,m=(0,c.useId)();return(0,b.jsxs)("svg",{width:h,height:i,viewBox:`0 0 ${h} ${i}`,children:[(0,b.jsx)("title",{children:"Cubic Bezier Visualizer"}),(0,b.jsx)("rect",{width:"100%",height:"100%",fill:j.colorBgContainer}),(0,b.jsx)("pattern",{id:m,width:l,height:l,patternUnits:"userSpaceOnUse",children:(0,b.jsx)("path",{d:`
          M 0 0 H ${l}
          M 0 0 V ${l}
          M ${l} 0 V ${l}
          M 0 ${l} H ${l}
        `,stroke:j.colorBorderSecondary,strokeWidth:j.controlOutlineWidth,shapeRendering:"crispEdges"})}),(0,b.jsx)("rect",{width:"100%",height:"100%",fill:`url(#${m})`}),(0,b.jsx)("path",{d:`
          M 0 ${i}
          C ${k(d,"x")} ${k(e,"y")},
            ${k(f,"x")} ${k(g,"y")},
            ${h} 0
        `,fill:"none",stroke:j.colorPrimary,strokeWidth:2*j.controlOutlineWidth}),(0,b.jsx)("path",{d:`
          M 0 ${i}
          L ${k(d,"x")} ${k(e,"y")}
          L ${k(f,"x")} ${k(g,"y")}
          L ${h} 0
        `,fill:"none",stroke:j.colorPrimaryActive,strokeDasharray:"4 2",strokeWidth:j.controlOutlineWidth}),(0,b.jsx)("circle",{cx:k(d,"x"),cy:k(e,"y"),r:"5",fill:j["red-6"]}),(0,b.jsx)("circle",{cx:k(f,"x"),cy:k(g,"y"),r:"5",fill:j["green-6"]})]})};let s=/^cubic-bezier\((.*)\)$/,t={cn:{open:"在 cubic-bezier.com 中打开"},en:{open:"Open in cubic-bezier.com"}};var u=a=>{let{value:d}=a,[e]=(0,k.default)(t),f=(0,c.useMemo)(()=>{let a=s.exec(d.toLowerCase().trim());return a?a[1].split(",").map(a=>Number.parseFloat(a.trim())):null},[d]);return f?(0,b.jsxs)(m.f,{vertical:!0,gap:"small",children:[(0,b.jsx)(r,{controls:f}),(0,b.jsxs)(m.f,{align:"center",children:[(0,b.jsx)(o.f.Text,{children:d}),(0,b.jsx)(n.f,{title:e.open,children:(0,b.jsx)(l.f,{type:"link",href:`https://cubic-bezier.com/#${f.join(",")}`,target:"_blank",icon:(0,b.jsx)(p.f,{})})})]})]}):null},v=a.i(758035),w=a.i(417546);let x=j(),y={cn:{token:"Token 名称",description:"描述",type:"类型",value:"默认值"},en:{token:"Token Name",description:"Description",type:"Type",value:"Default Value"}},z=(0,e.o)(({css:a,cssVar:b,token:c})=>({codeSpan:a`
    margin: 0 1px;
    padding: 0.2em 0.4em;
    font-size: 0.9em;
    background: ${c.siteMarkdownCodeBg};
    border: ${b.lineWidth} ${b.lineType} ${b.colorSplit};
    border-radius: ${b.borderRadiusSM};
    font-family: monospace;
  `}));function A(){let[a]=(0,k.default)(y),{styles:c}=z();return[{title:a.token,key:"name",dataIndex:"name"},{title:a.description,key:"desc",dataIndex:"desc"},{title:a.type,key:"type",dataIndex:"type",render:(a,d)=>(0,b.jsx)("span",{className:c.codeSpan,children:d.type})},{title:a.value,key:"value",render:(a,c)=>"string"==typeof c.value&&(c.value.startsWith("#")||c.value.startsWith("rgb"))?(0,b.jsx)(v.f,{value:c.value,enablePopover:!0,children:c.value}):"string"==typeof c.value&&c.value.toLowerCase().trim().startsWith("cubic-bezier")?(0,b.jsx)(u,{value:c.value}):"string"!=typeof c.value?JSON.stringify(c.value):c.value}]}a.s(["U",0,({type:a})=>{let[,e]=(0,k.default)(y),f=A(),g=c.useMemo(()=>Object.entries(w.B.global).filter(([,b])=>b.source===a).map(([a,b])=>({name:a,desc:"cn"===e?b.desc:b.descEn,type:b.type,value:x[a]})),[a,e]);return(0,b.jsx)(d.f,{bordered:!0,rowKey:a=>a.name,dataSource:g,columns:f,pagination:!1})},"Y",0,A],632086)},417546,a=>{var b=a.i(418031),c=a.i(353250);let d=b.default,e=c.default;a.s(["A",0,e,"B",0,d])},504595,a=>{var b=a.i(833663);a.s(["f",()=>b.f])},48750,a=>{var b=a.i(251062);a.s(["f",()=>b.f])},883376,a=>{var b=a.i(513875);a.s(["f",()=>b.f])},686111,a=>{var b=a.i(571246);a.s(["f",()=>b.f])}]})(),908287,a=>{a.v(b=>Promise.all(["_05hvlaa5uwu9h.1c58dd2f.async.js","_1vi3_xg5quth6.a9316bee.async.js","_0n2k8d64wfdo-.78163f4a.async.js","components_steps_index_tsx_171tsfoap7040.1dda95e2.async.js","components_slider_index_tsx_0bsvldp-02ubj.37cc9e08.async.js","components_10o7cspsz80h-.86ffbdf2.async.js","_1mg35l6oeao9a.4a7f3a92.async.js","components_upload_index_tsx_1nlcep_w4raaa.8618348a.async.js","_0pi9m88hfsfa7.f828363f.async.js","components_18tajy4i23e5i.33ac2798.async.js","components_1rn0l4k6mot2l.afff474d.async.js","_009ckytbvmw2q.e509e2f4.async.js","components_image_index_tsx_00lvxwt7m-yrq.0ed2b721.async.js","node_modules_1qv28ha_tzgnk.9de0c58b.async.js","_0be3rjs99avis.3d16492b.async.js","_065bnozg4mbfg.5b0d0190.async.js","components_20levojyw_e--.3c07cac3.async.js","components_result_index_tsx_0zd8tfe47t_0h.0d480cf1.async.js","components_0lx67svxgamut.87d50f37.async.js","node_modules_1m7bgati6swu3.093b67f7.async.js","node_modules__dnd-kit_core_dist_core_esm_1qp-b9snh14sw.6e40a0f8.async.js","node_modules_0d919vv6a9u5h.5b34a59c.async.js","_14hrnjm10yrjr.f43b385a.async.js","node_modules__ant-design_icons_es_index_041zy7bfa7wdx.9eb1eb02.async.js","node_modules__ant-design_icons_es_1zy-kyj8o7nlj.d6830d21.async.js","_1vs6rd9a83q90.5ff9434d.async.js","node_modules_1uyzyy32s-566.d145f468.async.js","_14356hkgc171l.05d0255c.async.js","d4b1c_modules_motion-dom_dist_es_projection_node_HTMLProjectionNode_mjs_1m2w7ly_cjh-8.8143762f.async.js","_1srn4z02l5a-8.940a2b74.async.js"].map(b=>a.l(b))).then(()=>b(608092)))}]);