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
        `}),(0,b.jsxs)("span",{className:"all-code-box-controls",children:[(0,b.jsx)(i.f,{title:(0,b.jsx)(k.f,{id:`app.component.examples.${w?"collapse":"expand"}`}),children:(0,b.jsx)(g.f,{type:"text",size:"small",icon:(0,b.jsx)(e.f,{}),onClick:()=>{x(!w)},className:w?"icon-enabled":""})}),(0,b.jsx)(i.f,{title:(0,b.jsx)(k.f,{id:`app.component.examples.${p?"hide":"visible"}`}),children:(0,b.jsx)(g.f,{type:"text",size:"small",icon:(0,b.jsx)(d.f,{}),onClick:()=>{q?.(!p)},className:p?"icon-enabled":""})})]}),z]})}],720637)},34131,a=>{var b=a.i(391398),c=a.i(191788),d=a.i(741214),e=a.i(827830);let f=c.default.lazy(()=>a.A(939120)),g=(0,e.l)(({css:a,cssVar:b})=>({searchWrapper:a`
    display: flex;
    gap: ${b.padding};
    > *:first-child {
      flex: 0 0 328px;
    }
    > *:last-child {
      flex: 1;
    }
  `,fallbackWrapper:a`
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    > * {
      flex: 0 0 15%;
      margin: ${b.marginXXS} 0;
    }
  `,skeletonWrapper:a`
    text-align: center;

    > * {
      width: 100% !important;
    }
  `})),h=()=>(0,b.jsxs)(b.Fragment,{children:[(0,b.jsxs)("div",{className:g.searchWrapper,children:[(0,b.jsx)(d.f.Button,{active:!0,style:{width:"100%",height:40}}),(0,b.jsx)(d.f.Input,{active:!0,style:{width:"100%",height:40}})]}),(0,b.jsx)(d.f.Button,{active:!0,style:{margin:"28px 0 10px",width:100}}),(0,b.jsx)("div",{className:g.fallbackWrapper,children:Array.from({length:24}).map((a,c)=>(0,b.jsx)("div",{className:g.skeletonWrapper,children:(0,b.jsx)(d.f.Node,{active:!0,style:{height:110,width:"100%"},children:" "})},c))})]});a.s(["f",0,()=>(0,b.jsx)(c.Suspense,{fallback:(0,b.jsx)(h,{}),children:(0,b.jsx)(f,{})})])},455955,a=>{var b=a.i(391398),c=a.i(606552),d=a.i(952169),e=a.i(580372),f=a.i(827830),g=a.i(56206);let h=(0,f.l)(({css:a})=>({iconWrap:a`
    display: inline-flex;
    align-items: center;
    line-height: 0;
    text-align: center;
    vertical-align: -0.125em;
  `}));var i=a=>{let{className:c,style:d}=a;return(0,b.jsx)("span",{className:(0,g.clsx)(h.iconWrap,c),style:d,children:(0,b.jsxs)("svg",{id:"Bun",xmlns:"http://www.w3.org/2000/svg",viewBox:"0 0 80 70",width:"1em",height:"1em",children:[(0,b.jsx)("title",{children:"Bun Logo"}),(0,b.jsx)("path",{id:"Shadow",d:"M71.09,20.74c-.16-.17-.33-.34-.5-.5s-.33-.34-.5-.5-.33-.34-.5-.5-.33-.34-.5-.5-.33-.34-.5-.5-.33-.34-.5-.5-.33-.34-.5-.5A26.46,26.46,0,0,1,75.5,35.7c0,16.57-16.82,30.05-37.5,30.05-11.58,0-21.94-4.23-28.83-10.86l.5.5.5.5.5.5.5.5.5.5.5.5.5.5C19.55,65.3,30.14,69.75,42,69.75c20.68,0,37.5-13.48,37.5-30C79.5,32.69,76.46,26,71.09,20.74Z"}),(0,b.jsxs)("g",{id:"Body",children:[(0,b.jsx)("path",{id:"Background",d:"M73,35.7c0,15.21-15.67,27.54-35,27.54S3,50.91,3,35.7C3,26.27,9,17.94,18.22,13S33.18,3,38,3s8.94,4.13,19.78,10C67,17.94,73,26.27,73,35.7Z",style:{fill:"#fbf0df"}}),(0,b.jsx)("path",{id:"Bottom_Shadow","data-name":"Bottom Shadow",d:"M73,35.7a21.67,21.67,0,0,0-.8-5.78c-2.73,33.3-43.35,34.9-59.32,24.94A40,40,0,0,0,38,63.24C57.3,63.24,73,50.89,73,35.7Z",style:{fill:"#f6dece"}}),(0,b.jsx)("path",{id:"Light_Shine","data-name":"Light Shine",d:"M24.53,11.17C29,8.49,34.94,3.46,40.78,3.45A9.29,9.29,0,0,0,38,3c-2.42,0-5,1.25-8.25,3.13-1.13.66-2.3,1.39-3.54,2.15-2.33,1.44-5,3.07-8,4.7C8.69,18.13,3,26.62,3,35.7c0,.4,0,.8,0,1.19C9.06,15.48,20.07,13.85,24.53,11.17Z",style:{fill:"#fffefc"}}),(0,b.jsx)("path",{id:"Top",d:"M35.12,5.53A16.41,16.41,0,0,1,29.49,18c-.28.25-.06.73.3.59,3.37-1.31,7.92-5.23,6-13.14C35.71,5,35.12,5.12,35.12,5.53Zm2.27,0A16.24,16.24,0,0,1,39,19c-.12.35.31.65.55.36C41.74,16.56,43.65,11,37.93,5,37.64,4.74,37.19,5.14,37.39,5.49Zm2.76-.17A16.42,16.42,0,0,1,47,17.12a.33.33,0,0,0,.65.11c.92-3.49.4-9.44-7.17-12.53C40.08,4.54,39.82,5.08,40.15,5.32ZM21.69,15.76a16.94,16.94,0,0,0,10.47-9c.18-.36.75-.22.66.18-1.73,8-7.52,9.67-11.12,9.45C21.32,16.4,21.33,15.87,21.69,15.76Z",style:{fill:"#ccbea7",fillRule:"evenodd"}}),(0,b.jsx)("path",{id:"Outline",d:"M38,65.75C17.32,65.75.5,52.27.5,35.7c0-10,6.18-19.33,16.53-24.92,3-1.6,5.57-3.21,7.86-4.62,1.26-.78,2.45-1.51,3.6-2.19C32,1.89,35,.5,38,.5s5.62,1.2,8.9,3.14c1,.57,2,1.19,3.07,1.87,2.49,1.54,5.3,3.28,9,5.27C69.32,16.37,75.5,25.69,75.5,35.7,75.5,52.27,58.68,65.75,38,65.75ZM38,3c-2.42,0-5,1.25-8.25,3.13-1.13.66-2.3,1.39-3.54,2.15-2.33,1.44-5,3.07-8,4.7C8.69,18.13,3,26.62,3,35.7,3,50.89,18.7,63.25,38,63.25S73,50.89,73,35.7C73,26.62,67.31,18.13,57.78,13,54,11,51.05,9.12,48.66,7.64c-1.09-.67-2.09-1.29-3-1.84C42.63,4,40.42,3,38,3Z"})]}),(0,b.jsxs)("g",{id:"Mouth",children:[(0,b.jsx)("g",{id:"Background-2","data-name":"Background",children:(0,b.jsx)("path",{d:"M45.05,43a8.93,8.93,0,0,1-2.92,4.71,6.81,6.81,0,0,1-4,1.88A6.84,6.84,0,0,1,34,47.71,8.93,8.93,0,0,1,31.12,43a.72.72,0,0,1,.8-.81H44.26A.72.72,0,0,1,45.05,43Z",style:{fill:"#b71422"}})}),(0,b.jsxs)("g",{id:"Tongue",children:[(0,b.jsx)("path",{id:"Background-3","data-name":"Background",d:"M34,47.79a6.91,6.91,0,0,0,4.12,1.9,6.91,6.91,0,0,0,4.11-1.9,10.63,10.63,0,0,0,1-1.07,6.83,6.83,0,0,0-4.9-2.31,6.15,6.15,0,0,0-5,2.78C33.56,47.4,33.76,47.6,34,47.79Z",style:{fill:"#ff6164"}}),(0,b.jsx)("path",{id:"Outline-2","data-name":"Outline",d:"M34.16,47a5.36,5.36,0,0,1,4.19-2.08,6,6,0,0,1,4,1.69c.23-.25.45-.51.66-.77a7,7,0,0,0-4.71-1.93,6.36,6.36,0,0,0-4.89,2.36A9.53,9.53,0,0,0,34.16,47Z"})]}),(0,b.jsx)("path",{id:"Outline-3","data-name":"Outline",d:"M38.09,50.19a7.42,7.42,0,0,1-4.45-2,9.52,9.52,0,0,1-3.11-5.05,1.2,1.2,0,0,1,.26-1,1.41,1.41,0,0,1,1.13-.51H44.26a1.44,1.44,0,0,1,1.13.51,1.19,1.19,0,0,1,.25,1h0a9.52,9.52,0,0,1-3.11,5.05A7.42,7.42,0,0,1,38.09,50.19Zm-6.17-7.4c-.16,0-.2.07-.21.09a8.29,8.29,0,0,0,2.73,4.37A6.23,6.23,0,0,0,38.09,49a6.28,6.28,0,0,0,3.65-1.73,8.3,8.3,0,0,0,2.72-4.37.21.21,0,0,0-.2-.09Z"})]}),(0,b.jsxs)("g",{id:"Face",children:[(0,b.jsx)("ellipse",{id:"Right_Blush","data-name":"Right Blush",cx:"53.22",cy:"40.18",rx:"5.85",ry:"3.44",style:{fill:"#febbd0"}}),(0,b.jsx)("ellipse",{id:"Left_Bluch","data-name":"Left Bluch",cx:"22.95",cy:"40.18",rx:"5.85",ry:"3.44",style:{fill:"#febbd0"}}),(0,b.jsx)("path",{id:"Eyes",d:"M25.7,38.8a5.51,5.51,0,1,0-5.5-5.51A5.51,5.51,0,0,0,25.7,38.8Zm24.77,0A5.51,5.51,0,1,0,45,33.29,5.5,5.5,0,0,0,50.47,38.8Z",style:{fillRule:"evenodd"}}),(0,b.jsx)("path",{id:"Iris",d:"M24,33.64a2.07,2.07,0,1,0-2.06-2.07A2.07,2.07,0,0,0,24,33.64Zm24.77,0a2.07,2.07,0,1,0-2.06-2.07A2.07,2.07,0,0,0,48.75,33.64Z",style:{fill:"#fff",fillRule:"evenodd"}})]})]})})};let j=(0,f.l)(({css:a})=>({iconWrap:a`
    display: inline-flex;
    align-items: center;
    line-height: 0;
    text-align: center;
    vertical-align: -0.125em;
  `}));var k=a=>{let{className:c,style:d}=a;return(0,b.jsx)("span",{className:(0,g.clsx)(j.iconWrap,c),style:d,children:(0,b.jsxs)("svg",{fill:"#E53E3E",focusable:"false",height:"1em",stroke:"#E53E3E",strokeWidth:"0",viewBox:"0 0 16 16",width:"1em",children:[(0,b.jsx)("title",{children:"npm icon"}),(0,b.jsx)("path",{d:"M0 0v16h16v-16h-16zM13 13h-2v-8h-3v8h-5v-10h10v10z"})]})})};let l=(0,f.l)(({css:a})=>({iconWrap:a`
    display: inline-flex;
    align-items: center;
    line-height: 0;
    text-align: center;
    vertical-align: -0.125em;
  `}));var m=a=>{let{className:c,style:d}=a;return(0,b.jsx)("span",{className:(0,g.clsx)(l.iconWrap,c),style:d,children:(0,b.jsxs)("svg",{"aria-hidden":"true",fill:"#F69220",focusable:"false",height:"1em",role:"img",stroke:"#F69220",strokeWidth:"0",viewBox:"0 0 24 24",width:"1em",children:[(0,b.jsx)("title",{children:"pnpm icon"}),(0,b.jsx)("path",{d:"M0 0v7.5h7.5V0zm8.25 0v7.5h7.498V0zm8.25 0v7.5H24V0zM8.25 8.25v7.5h7.498v-7.5zm8.25 0v7.5H24v-7.5zM0 16.5V24h7.5v-7.5zm8.25 0V24h7.498v-7.5zm8.25 0V24H24v-7.5z"})]})})};let n=(0,f.l)(({css:a})=>({iconWrap:a`
    display: inline-flex;
    align-items: center;
    line-height: 0;
    text-align: center;
    vertical-align: -0.125em;
  `}));var o=a=>{let{className:c,style:d}=a;return(0,b.jsx)("span",{className:(0,g.clsx)(n.iconWrap,c),style:d,children:(0,b.jsxs)("svg",{"aria-hidden":"true",fill:"#2C8EBB",focusable:"false",height:"1em",stroke:"#2C8EBB",strokeWidth:"0",viewBox:"0 0 496 512",width:"1em",children:[(0,b.jsx)("title",{children:"yarn icon"}),(0,b.jsx)("path",{d:"M393.9 345.2c-39 9.3-48.4 32.1-104 47.4 0 0-2.7 4-10.4 5.8-13.4 3.3-63.9 6-68.5 6.1-12.4.1-19.9-3.2-22-8.2-6.4-15.3 9.2-22 9.2-22-8.1-5-9-9.9-9.8-8.1-2.4 5.8-3.6 20.1-10.1 26.5-8.8 8.9-25.5 5.9-35.3.8-10.8-5.7.8-19.2.8-19.2s-5.8 3.4-10.5-3.6c-6-9.3-17.1-37.3 11.5-62-1.3-10.1-4.6-53.7 40.6-85.6 0 0-20.6-22.8-12.9-43.3 5-13.4 7-13.3 8.6-13.9 5.7-2.2 11.3-4.6 15.4-9.1 20.6-22.2 46.8-18 46.8-18s12.4-37.8 23.9-30.4c3.5 2.3 16.3 30.6 16.3 30.6s13.6-7.9 15.1-5c8.2 16 9.2 46.5 5.6 65.1-6.1 30.6-21.4 47.1-27.6 57.5-1.4 2.4 16.5 10 27.8 41.3 10.4 28.6 1.1 52.7 2.8 55.3.8 1.4 13.7.8 36.4-13.2 12.8-7.9 28.1-16.9 45.4-17 16.7-.5 17.6 19.2 4.9 22.2zM496 256c0 136.9-111.1 248-248 248S0 392.9 0 256 111.1 8 248 8s248 111.1 248 248zm-79.3 75.2c-1.7-13.6-13.2-23-28-22.8-22 .3-40.5 11.7-52.8 19.2-4.8 3-8.9 5.2-12.4 6.8 3.1-44.5-22.5-73.1-28.7-79.4 7.8-11.3 18.4-27.8 23.4-53.2 4.3-21.7 3-55.5-6.9-74.5-1.6-3.1-7.4-11.2-21-7.4-9.7-20-13-22.1-15.6-23.8-1.1-.7-23.6-16.4-41.4 28-12.2.9-31.3 5.3-47.5 22.8-2 2.2-5.9 3.8-10.1 5.4h.1c-8.4 3-12.3 9.9-16.9 22.3-6.5 17.4.2 34.6 6.8 45.7-17.8 15.9-37 39.8-35.7 82.5-34 36-11.8 73-5.6 79.6-1.6 11.1 3.7 19.4 12 23.8 12.6 6.7 30.3 9.6 43.9 2.8 4.9 5.2 13.8 10.1 30 10.1 6.8 0 58-2.9 72.6-6.5 6.8-1.6 11.5-4.5 14.6-7.1 9.8-3.1 36.8-12.3 62.2-28.7 18-11.7 24.2-14.2 37.6-17.4 12.9-3.2 21-15.1 19.4-28.2z"})]})})};a.s(["f",0,a=>{let{npm:f,yarn:g,pnpm:h,bun:j}=a,l=[{key:"npm",label:"npm",children:f?(0,b.jsx)(e.f,{lang:"bash",children:f}):null,icon:(0,b.jsx)(k,{})},{key:"yarn",label:"yarn",children:g?(0,b.jsx)(e.f,{lang:"bash",children:g}):null,icon:(0,b.jsx)(o,{})},{key:"pnpm",label:"pnpm",children:h?(0,b.jsx)(e.f,{lang:"bash",children:h}):null,icon:(0,b.jsx)(m,{})},{key:"bun",label:"Bun",children:j?(0,b.jsx)(e.f,{lang:"bash",children:j}):null,icon:(0,b.jsx)(i,{})}].filter(a=>a.children);return(0,b.jsx)(c.f,{theme:{components:{Tabs:{horizontalMargin:"0"}}},children:(0,b.jsx)(d.f,{className:"markdown",size:"small",defaultActiveKey:"npm",items:l})})}],455955)},632086,750298,a=>{var b=a.i(391398),c=a.i(191788),d=a.i(504595),e=a.i(827830),f=a.i(964473),g=a.i(987058),h=a.i(464745),i=a.i(210336);function j(){var a,b,c=arguments.length>0&&void 0!==arguments[0]?arguments[0]:{},d=(0,f.f)((0,f.f)({},h.default),c.token),e=null!=(a=c.algorithm)?a:g.default,j=Array.isArray(e)?e.reduce(function(a,b){return b(d,a)},void 0):e(d),k=(0,f.f)((0,f.f)((0,f.f)({},j),c.components),{},{override:null!=(b=c.token)?b:{}});return(0,i.default)(k)}a.s(["f",0,j],750298);var k=a.i(582225),l=a.i(183668),m=a.i(504909),n=a.i(788296),o=a.i(974398),p=a.i(973322),q=a.i(38415),r=a=>{let{controls:[d,e,f,g],width:h=180,height:i=h}=a,{token:j}=q.f.useToken(),k=(a,b)=>"x"===b?a*h:i-a*i,l=h/5,m=(0,c.useId)();return(0,b.jsxs)("svg",{width:h,height:i,viewBox:`0 0 ${h} ${i}`,children:[(0,b.jsx)("title",{children:"Cubic Bezier Visualizer"}),(0,b.jsx)("rect",{width:"100%",height:"100%",fill:j.colorBgContainer}),(0,b.jsx)("pattern",{id:m,width:l,height:l,patternUnits:"userSpaceOnUse",children:(0,b.jsx)("path",{d:`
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
  `}));function A(){let[a]=(0,k.default)(y),{styles:c}=z();return[{title:a.token,key:"name",dataIndex:"name"},{title:a.description,key:"desc",dataIndex:"desc"},{title:a.type,key:"type",dataIndex:"type",render:(a,d)=>(0,b.jsx)("span",{className:c.codeSpan,children:d.type})},{title:a.value,key:"value",render:(a,c)=>"string"==typeof c.value&&(c.value.startsWith("#")||c.value.startsWith("rgb"))?(0,b.jsx)(v.f,{value:c.value,enablePopover:!0,children:c.value}):"string"==typeof c.value&&c.value.toLowerCase().trim().startsWith("cubic-bezier")?(0,b.jsx)(u,{value:c.value}):"string"!=typeof c.value?JSON.stringify(c.value):c.value}]}a.s(["U",0,({type:a})=>{let[,e]=(0,k.default)(y),f=A(),g=c.useMemo(()=>Object.entries(w.B.global).filter(([,b])=>b.source===a).map(([a,b])=>({name:a,desc:"cn"===e?b.desc:b.descEn,type:b.type,value:x[a]})),[a,e]);return(0,b.jsx)(d.f,{bordered:!0,rowKey:a=>a.name,dataSource:g,columns:f,pagination:!1})},"Y",0,A],632086)},417546,a=>{var b=a.i(418031),c=a.i(353250);let d=b.default,e=c.default;a.s(["A",0,e,"B",0,d])},504595,a=>{var b=a.i(833663);a.s(["f",()=>b.f])},48750,a=>{var b=a.i(251062);a.s(["f",()=>b.f])},883376,a=>{var b=a.i(513875);a.s(["f",()=>b.f])},686111,a=>{var b=a.i(571246);a.s(["f",()=>b.f])}]})(),939120,a=>{a.v(b=>Promise.all(["_1a25sveg9lx7z.0360ccf6.async.js","_08aq4avl45c10.ab94e4d7.async.js","_0wqey4o9d3eie.db10af2c.async.js","node_modules__ant-design_icons_es_index_041zy7bfa7wdx.9eb1eb02.async.js"].map(b=>a.l(b))).then(()=>b(93447)))},527242,a=>{a.v(b=>Promise.all(["_0mink-x4lni6e.11dd762e.async.js","components_10o7cspsz80h-.86ffbdf2.async.js","components_slider_index_tsx_0bsvldp-02ubj.37cc9e08.async.js","components_upload_index_tsx_1nlcep_w4raaa.8618348a.async.js","_1vi3_xg5quth6.a9316bee.async.js","components_steps_index_tsx_171tsfoap7040.1dda95e2.async.js","components_0lx67svxgamut.87d50f37.async.js","_1srn4z02l5a-8.940a2b74.async.js","components_1rn0l4k6mot2l.afff474d.async.js","components_image_index_tsx_00lvxwt7m-yrq.0ed2b721.async.js","_065bnozg4mbfg.5b0d0190.async.js","components_20levojyw_e--.3c07cac3.async.js","_0pi9m88hfsfa7.f828363f.async.js","node_modules_0d919vv6a9u5h.5b34a59c.async.js","components_18tajy4i23e5i.33ac2798.async.js","node_modules__ant-design_icons_es_index_041zy7bfa7wdx.9eb1eb02.async.js","_14hrnjm10yrjr.f43b385a.async.js","_14356hkgc171l.05d0255c.async.js","_009ckytbvmw2q.e509e2f4.async.js","node_modules__ant-design_icons_es_0phyrc1lfk359.fd10cbd4.async.js","components_result_index_tsx_0zd8tfe47t_0h.0d480cf1.async.js"].map(b=>a.l(b))).then(()=>b(967185)))}]);