(()=>{"use strict";(globalThis.utooChunk_antd||(globalThis.utooChunk_antd=[])).push(["object"==typeof document?document.currentScript:void 0,865690,a=>{var b=a.i(391398),c=a.i(191788),d=a.i(231372),e=a.i(183504),f=a.i(876591),g=a.i(789795),h=a.i(122381),i=a.i(844678),j=a.i(360945),k=a.i(504909),l=a.i(975278),m=a.i(69017),n=a.i(290265),o=a.i(974398),p=a.i(827830),q=a.i(56206),r=a.i(116432),s=a.i(64247),t=a.i(38451),u=a.i(979021),v=a.i(635707),w=a.i(921478),x=a.i(171745),y=a.i(558222),z=[{cover:"https://gw.alipayobjects.com/zos/antfincdn/4n5H%24UX%24j/bianzu%2525204.svg",link:"https://procomponents.ant.design/components/layout",subtitle:"高级布局",title:"ProLayout",backgroundImage:"https://gw.alipayobjects.com/zos/antfincdn/OG4ajVYzh/bianzu%2525202.svg"},{cover:"https://gw.alipayobjects.com/zos/antfincdn/mStei5BFC/bianzu%2525207.svg",link:"https://procomponents.ant.design/components/form",subtitle:"高级表单",title:"ProForm",backgroundImage:"https://gw.alipayobjects.com/zos/antfincdn/OG4ajVYzh/bianzu%2525202.svg"},{cover:"https://gw.alipayobjects.com/zos/antfincdn/AwU0Cv%26Ju/bianzu%2525208.svg",link:"https://procomponents.ant.design/components/table",subtitle:"高级表格",title:"ProTable",backgroundImage:"https://gw.alipayobjects.com/zos/antfincdn/OG4ajVYzh/bianzu%2525202.svg"},{cover:"https://gw.alipayobjects.com/zos/antfincdn/H0%26LSYYfh/bianzu%2525209.svg",link:"https://procomponents.ant.design/components/descriptions",subtitle:"高级定义列表",title:"ProDescriptions",backgroundImage:"https://gw.alipayobjects.com/zos/antfincdn/OG4ajVYzh/bianzu%2525202.svg"},{cover:"https://gw.alipayobjects.com/zos/antfincdn/uZUmLtne5/bianzu%2525209.svg",link:"https://procomponents.ant.design/components/list",subtitle:"高级列表",title:"ProList",backgroundImage:"https://gw.alipayobjects.com/zos/antfincdn/OG4ajVYzh/bianzu%2525202.svg"},{cover:"https://gw.alipayobjects.com/zos/antfincdn/N3eU432oA/bianzu%2525209.svg",link:"https://procomponents.ant.design/components/editable-table",subtitle:"可编辑表格",title:"EditableProTable",backgroundImage:"https://gw.alipayobjects.com/zos/antfincdn/OG4ajVYzh/bianzu%2525202.svg"}];let A=(0,p.l)(({cssVar:a,css:b})=>({componentsOverviewGroupTitle:b`
    margin-bottom: ${a.marginLG} !important;
  `,componentsOverviewTitle:b`
    overflow: hidden;
    color: ${a.colorTextHeading};
    text-overflow: ellipsis;
  `,componentsOverviewImg:b`
    display: flex;
    align-items: center;
    justify-content: center;
    height: 152px;
  `,coverDarkImgFallback:b`
    box-sizing: border-box;
    max-width: 100%;
    max-height: 100%;
    padding: ${a.paddingSM};
    background-color: #fff;
    border-radius: ${a.borderRadiusLG};
  `,componentsOverviewCard:b`
    cursor: pointer;
    transition: all 0.5s;
    &:hover {
      box-shadow:
        0 6px 16px -8px #00000014,
        0 9px 28px #0000000d,
        0 12px 48px 16px #00000008;
    }
  `,componentsOverviewAffix:b`
    display: flex;
    transition: all ${a.motionDurationSlow};
    justify-content: space-between;
  `,componentsOverviewSearch:b`
    padding: 0;
    box-shadow: none !important;
    .anticon-search {
      color: ${a.colorTextDisabled};
    }
    &:focus-visible,
    &:has(input:focus-visible) {
      outline: none !important;
    }
  `,componentsOverviewContent:b`
    &:empty:after {
      display: block;
      padding: ${a.padding} 0 calc(${a.paddingMD} * 2);
      color: ${a.colorTextDisabled};
      text-align: center;
      border-bottom: 1px solid ${a.colorSplit};
      content: 'Not Found';
    }
  `})),B=(0,u.default)(a=>{window.gtag?.("event","搜索",{event_category:"组件总览卡片",event_label:a})},2e3),{Title:C}=o.f;var D=(0,c.memo)(()=>{let{isDark:a}=c.default.use(y.f),o=(0,t.G)(),[u,D]=(0,c.useState)(!1),{borderRadius:E,colorBgContainer:F,fontSizeXL:G,anchorTop:H}=(0,p.i)(),{search:I}=(0,s._)(),{locale:J,formatMessage:K}=(0,r.f)(),L=K({id:"app.components.overview.deprecated"}),[M,N]=(0,c.useState)(()=>{let a=new URLSearchParams(I);return a.has("s")&&a.get("s")||""}),O=(0,c.useRef)(null),P=(0,c.useMemo)(()=>o.filter(a=>a?.title).map(a=>({title:a?.title||"",children:a.children.map(a=>({title:a.frontmatter?.title||"",subtitle:a.frontmatter?.subtitle,cover:a.frontmatter?.cover,coverDark:a.frontmatter?.coverDark,tag:a.frontmatter?.tag,link:a.link}))})).concat([{title:"zh-CN"===J?"重型组件":"Others",children:"zh-CN"===J?z:z.map(a=>({...a,subtitle:""}))}]),[o,J]);return(0,b.jsxs)("section",{className:"markdown",ref:O,children:[(0,b.jsx)(j.f,{}),(0,b.jsx)(e.f,{offsetTop:H,onChange:a=>D(!!a),children:(0,b.jsx)("div",{className:A.componentsOverviewAffix,style:u?{boxShadow:"rgba(50, 50, 93, 0.25) 0 6px 12px -2px, rgba(0, 0, 0, 0.3) 0 3px 7px -3px",padding:8,margin:-8,borderRadius:E,backgroundColor:F}:{},children:(0,b.jsx)(l.f,{autoFocus:!0,value:M,placeholder:K({id:"app.components.overview.search"}),className:A.componentsOverviewSearch,onChange:a=>{N(a.target.value),B(a.target.value),O.current&&u&&(0,v.f)(O.current,{scrollMode:"if-needed",block:"start",behavior:a=>a.forEach(({el:a,top:b})=>{a.scrollTop=b-64})})},onKeyDown:a=>{13===a.keyCode&&M.trim().length&&O.current?.querySelector(`.${A.componentsOverviewCard}`)?.click()},variant:"borderless",suffix:(0,b.jsx)(d.f,{}),style:{fontSize:u?G-2:G}})})}),(0,b.jsx)(j.f,{}),(0,b.jsx)("div",{className:A.componentsOverviewContent,children:P.filter(a=>a?.title).map(c=>{let d=c?.children??[],e=M.trim().toLowerCase(),j=e?d.filter(a=>{let b=a?.title?.toLowerCase()??"",c=a?.subtitle?.toLowerCase()??"";return b.includes(e)||c.includes(e)}):d;return j?.length?(0,b.jsxs)("div",{children:[(0,b.jsx)(C,{level:2,className:A.componentsOverviewGroupTitle,children:(0,b.jsxs)(k.f,{gap:"small",align:"center",children:[(0,b.jsx)("span",{style:{fontSize:24},children:c?.title}),(0,b.jsx)(n.f,{style:{display:"block"},children:j.length})]})}),(0,b.jsx)(m.f,{gutter:[24,24],children:j.map(c=>{let d=c.link,e=c.cover,j=d.startsWith("http"),k="BorderBeam"===c.title,l=c.tag?.toUpperCase()==="DEPRECATED",m=c.tag&&null!==w.default.valid(c.tag)&&w.default.gte(c.tag,"6.0.0");j||(d+=I),a&&c.coverDark&&(e=c.coverDark);let n=(0,b.jsx)(h.f,{onClick:()=>{var a;a=d,window.gtag?.("event","点击",{event_category:"组件总览卡片",event_label:a})},styles:{body:{backgroundRepeat:"no-repeat",backgroundPosition:"bottom right",backgroundSize:"32px 32px",backgroundColor:"transparent",backgroundImage:c.backgroundImage?`url(${c.backgroundImage})`:void 0}},size:"small",className:A.componentsOverviewCard,title:(0,b.jsxs)("div",{className:A.componentsOverviewTitle,children:[c.title," ",c.subtitle]}),children:(0,b.jsx)("div",{className:A.componentsOverviewImg,children:e&&(0,b.jsx)("img",{src:e,alt:c.title,title:c.title,draggable:!1,className:(0,q.clsx)({[A.coverDarkImgFallback]:a&&!c.coverDark})})})},c.title);k&&(n=(0,b.jsx)(g.f,{duration:6,lineWidth:2,children:n})),l&&(n=(0,b.jsx)(f.f.Ribbon,{color:"orange",text:L,children:n})),m&&(n=(0,b.jsx)(f.f.Ribbon,{color:"green",text:c.tag,children:n}));let o=j?(0,b.jsx)("a",{href:d,target:"_blank",rel:"noopener noreferrer",children:n},`${c.title}-external-link`):(0,b.jsx)(x.f,{to:d,children:n},`${c.title}-internal-link`);return(0,b.jsx)(i.f,{xs:24,sm:12,lg:8,xl:6,children:o},c.title)})})]},c?.title):null})})]})});a.s(["f",0,D],865690)},171745,a=>{var b=a.i(391398),c=a.i(191788),d=a.i(846205),e=a.i(181509),f=a.i(64247);a.s(["f",0,a=>{let{component:g,children:h,to:i,ref:j,...k}=a,{pathname:l}=(0,f._)(),{preloadRoute:m}=(0,e.Y)(),n=(0,f.f)(),o=(0,c.useMemo)(()=>"object"==typeof i?`${i.pathname||l}${i.search||""}${i.hash||""}`:i,[l,i]);return g?c.default.createElement(g,{...k,ref:j,href:o,onClick:a=>{k.onClick?.(a),o?.startsWith("http")||a.metaKey||a.ctrlKey||a.shiftKey||(a.preventDefault(),n(o))},onMouseEnter:()=>m?.(o)},h):(0,b.jsx)(d.f,{ref:j,...k,to:o,prefetch:!0,children:h})}])},183504,a=>{var b=a.i(599761);a.s(["f",()=>b.f])},789795,a=>{var b=a.i(983492);a.s(["f",()=>b.f])},122381,a=>{var b=a.i(620775);a.s(["f",()=>b.f])},360945,a=>{var b=a.i(415052);a.s(["f",()=>b.f])},975278,a=>{var b=a.i(897826);a.s(["f",()=>b.f])},303450,a=>{var b=a.i(391398);a.i(245420),a.i(795073),a.i(580372),a.i(309930),a.i(80157);var c=a.i(865690),d=a.i(979085),e=a.i(445682),f=a.i(191788),g=a.i(611282);let h=[{value:"antd",paraId:0},{value:" 为 Web 应用提供了丰富的基础 UI 组件，我们还将持续探索企业级应用的最佳 UI 实践。除了官方组件，我们也提供了",paraId:0},{value:"社区精选组件",paraId:1},{value:"作为必要的补充，另外如果您是内网用户，欢迎尝试使用 ",paraId:0},{value:"TechUI",paraId:0},{value:"。",paraId:0}];a.s(["default",0,function(){return(0,b.jsx)(g.f,{children:(0,b.jsx)(f.Suspense,{fallback:(0,b.jsx)(e.f,{}),children:(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)("div",{className:"markdown",children:(0,b.jsxs)("p",{children:[(0,b.jsx)("code",{children:h[0].value}),h[1].value,(0,b.jsx)(d.f,{to:"/docs/react/recommendation",sourceType:"Link",children:h[2].value}),h[3].value,(0,b.jsx)(d.f,{href:"https://techui.alipay.com",sourceType:"a",children:h[4].value}),h[5].value]})}),(0,b.jsx)(c.f,{})]})})})}],303450)},231372,a=>{var b=a.i(690417);a.s(["f",()=>b.f])}]);})()