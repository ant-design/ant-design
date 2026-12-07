(globalThis.utooChunk_antd||(globalThis.utooChunk_antd=[])).push(["object"==typeof document?document.currentScript:void 0,340928,a=>{"use strict";var b=a.i(391398),c=a.i(191788),d=a.i(38415),e=a.i(827830),f=a.i(582225),g=a.i(467312),h=a.i(558222),i=a.i(175072),j=a.i(151304),k=a.i(125308),l=a.i(876591),m=a.i(624618),n=a.i(504909),o=a.i(741214),p=a.i(974398),q=a.i(56206),r=a.i(358144);let s=(0,e.o)(({cssVar:a,css:b,cx:c})=>{let{carousel:d}=(0,r.b)(),e=b`
    display: flex;
    flex: 1 1 0;
    flex-direction: column;
    align-items: stretch;
    text-decoration: none;
    background: ${a.colorBgContainer};
    background: color-mix(in srgb, ${a.colorBgContainer} 30%, transparent);
    backdrop-filter: blur(8px);
    border: ${a.lineWidth} solid ${a.colorBorderSecondary};
    border-radius: ${a.borderRadiusLG};
    transition: all ${a.motionDurationSlow};
    padding-block: ${a.paddingMD};
    padding-inline: ${a.paddingLG};
    box-sizing: border-box;
    position: relative;

    &:before {
      content: '';
      inset: calc(${a.lineWidth} * -1);
      position: absolute;

      background: radial-gradient(
        circle 150px at var(--mouse-x, 0) var(--mouse-y, 0),
        ${a.colorPrimaryBorderHover},
        ${a.colorBorderSecondary}
      );
      opacity: 0;
      transition: all ${a.motionDurationSlow} ease;
      mask:
        linear-gradient(#fff 0 0) content-box,
        linear-gradient(#fff 0 0);

      mask-composite: subtract;
      -webkit-mask-composite: xor;
      padding: 1px;
      border-radius: inherit;
    }

    &:hover {
      backdrop-filter: blur(0px);
      background: color-mix(in srgb, ${a.colorBgContainer} 90%, transparent);

      &:before {
        opacity: 1;
      }
    }
  `;return{itemBase:e,ribbon:b`
      & > .${c(e)} {
        height: 100%;
      }
    `,sliderItem:b`
      margin: 0 ${a.margin};
      text-align: start;
    `,container:b`
      display: flex;
      width: 100%;
      max-width: 100%;
      margin-inline: auto;
      box-sizing: border-box;
      column-gap: calc(${a.paddingMD} * 2);
      align-items: stretch;
      text-align: start;
      min-height: 178px;
      > * {
        width: calc((100% - calc(${a.marginXXL} * 2)) / 3);
      }
    `,carousel:d,bannerBg:b`
      height: ${a.fontSize};
    `}}),t=a=>{let{extra:d,index:e,icons:f,className:g}=a,h=c.default.useRef(null),{styles:i}=s(),[k,m]=c.default.useState([0,0]),[r,t]=c.default.useState([0,0]);if(c.default.useEffect(()=>{let[a,b]=k,[c,d]=r;if(.5>Math.abs(a-c)&&.5>Math.abs(b-d))return;let e=(0,j.raf)(()=>{t(c=>{let[d,e]=c;return[d+(a-d)*.1,e+(b-e)*.1]})});return()=>j.raf.cancel(e)},[k,r]),!d)return(0,b.jsx)(o.f,{},e);let u=f?.find(a=>a.name===d.source),v=(0,b.jsxs)("a",{ref:h,href:d.href,target:"_blank",className:(0,q.clsx)(i.itemBase,g),style:{"--mouse-x":`${r[0]}px`,"--mouse-y":`${r[1]}px`},rel:"noopener noreferrer",onMouseMove:a=>{if(!h.current)return;let b=h.current.getBoundingClientRect();m([a.clientX-b.left,a.clientY-b.top])},children:[(0,b.jsx)(p.f.Title,{level:5,children:d?.title}),(0,b.jsx)(p.f.Paragraph,{type:"secondary",style:{flex:"auto"},children:d.description}),(0,b.jsxs)(n.f,{justify:"space-between",align:"center",children:[(0,b.jsx)(p.f.Text,{children:d.date}),u?.href&&(0,b.jsx)("img",{src:u.href,draggable:!1,className:i.bannerBg,alt:"banner"})]})]},d?.title);return 0===e?(0,b.jsx)(l.f.Ribbon,{text:"HOT",color:"red",rootClassName:i.ribbon,children:v}):v},u=()=>{let{isMobile:a}=c.default.use(h.f),{styles:d}=s(),e=Array.from({length:3});return a?(0,b.jsx)(m.f,{className:d.carousel,children:e.map((a,c)=>(0,b.jsx)("div",{className:d.itemBase,children:(0,b.jsx)(o.f,{active:!0,style:{padding:"0 24px"}})},`mobile-${c}`))}):(0,b.jsx)("div",{className:d.container,children:e.map((a,c)=>(0,b.jsx)("div",{className:d.itemBase,children:(0,b.jsx)(o.f,{active:!0})},`desktop-${c}`))})};var v=()=>{let{styles:a}=s(),[,d]=(0,f.default)(),{isMobile:e}=c.default.use(h.f),{data:g,error:i,isLoading:j}=(0,r.A)();if(j)return(0,b.jsx)(u,{});if(i)return(0,b.jsx)(k.f,{showIcon:!0,type:"error",title:i.message,description:void 0});let l=g?.extras?.[d],n=l&&l.length?l.slice(0,3):Array.from({length:3});return e?(0,b.jsx)(m.f,{className:a.carousel,children:n.map((c,d)=>(0,b.jsx)("div",{children:(0,b.jsx)(t,{extra:c,index:d,icons:g?.icons,className:a.sliderItem})},`mobile-${d}`))}):(0,b.jsx)("div",{className:a.container,children:n.map((a,c)=>(0,b.jsx)(t,{extra:a,index:c,icons:g?.icons},`desktop-${c}`))})};let w=(0,e.l)(({css:a})=>({siteMask:a`
    z-index: 1;
    position: relative;
  `}));var x=a=>{let{children:c,className:d,style:e,onMouseMove:f,onMouseEnter:g,onMouseLeave:h}=a;return(0,b.jsx)("div",{style:e,className:(0,q.clsx)(d,w.siteMask),onMouseMove:f,onMouseEnter:g,onMouseLeave:h,children:c})};let y=(0,e.l)(({css:a,cssVar:b})=>({box:a`
    position: relative;
    transition: all ${b.motionDurationSlow};
    background-size: cover;
    background-position: 50% 0%;
    background-repeat: no-repeat;
  `,container:a`
    position: absolute;
    inset: 0;
    overflow: hidden;
  `,typographyWrapper:a`
    text-align: center;
  `,marginStyle:a`
    max-width: 1208px;
    margin-inline: auto;
    box-sizing: border-box;
    padding-inline: ${b.marginXXL};
  `,withoutChildren:a`
    min-height: 300px;
    border-radius: ${b.borderRadiusLG};
    background-color: '#e9e9e9';
  `}));var z=a=>{let{id:d,title:f,titleColor:g,description:i,children:j,decoration:k,background:l,collapse:m,extra:n}=a,o=(0,e.i)(),{isMobile:r}=c.use(h.f);return(0,b.jsxs)("div",{style:l?.startsWith("https")||l?.startsWith("linear-gradient")?{backgroundImage:l?.startsWith("linear-gradient")?l:`url(${l})`}:{backgroundColor:l},className:y.box,children:[(0,b.jsx)("div",{className:y.container,children:k}),(0,b.jsxs)(x,{style:{paddingBlock:o.marginFarSM},children:[(0,b.jsxs)("div",{className:y.typographyWrapper,children:[(0,b.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"center",gap:o.paddingXS},children:[(0,b.jsx)(p.f.Title,{id:d,level:1,style:{fontWeight:900,color:g,margin:0,fontSize:r?o.fontSizeHeading2:o.fontSizeHeading1},children:f}),n]}),(0,b.jsx)(p.f.Paragraph,{style:{color:g,marginBottom:r?o.marginXXL:o.marginFarXS,marginTop:o.marginSM},children:i})]}),(0,b.jsx)("div",{className:(0,q.clsx)({[y.marginStyle]:!m}),children:j?(0,b.jsx)("div",{children:j}):(0,b.jsx)("div",{className:y.withoutChildren})})]})]})},A=a.i(64247),B=a.i(183668),C=a.i(171745),D=a=>(0,b.jsx)(C.f,{component:B.f,...a}),E=a.i(729946),F=a.i(831036),G=a.i(711412),H=a.i(475685);let I=(0,e.o)(({cssVar:a,css:b})=>({wrap:b`
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0;
    padding-top: 20px;
    border-top: ${a.lineWidth} ${a.lineType} ${a.colorBorderSecondary};
    position: relative;
    z-index: 1;
    width: 100%;
    max-width: 1200px;
    margin: 0 auto;
  `,label:b`
    font-size: 11px;
    color: ${a.colorTextQuaternary};
    margin-inline-end: 16px;
    white-space: nowrap;
    letter-spacing: 0.5px;
    text-transform: uppercase;
  `,sponsorItem:b`
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 14px;
    border-radius: 8px;
    text-decoration: none;
    color: ${a.colorTextSecondary};
    transition: background-color ${a.motionDurationFast};

    &:hover {
      background: ${a.colorFillSecondary};
    }
  `,sponsorLogo:b`
    width: 22px;
    height: 22px;
    border-radius: 50%;
    object-fit: contain;
    background: ${a.colorBgContainer};
    border: ${a.lineWidth} ${a.lineType} ${a.colorBorderSecondary};
  `,sponsorName:b`
    font-size: 13px;
    font-weight: 500;
    color: ${a.colorTextSecondary};
  `,divider:b`
    width: 1px;
    height: 16px;
    background: ${a.colorBorderSecondary};
    margin: 0 4px;
  `}));var J=()=>{let{styles:a}=I(),[,d]=(0,f.default)(),{isMobile:e}=c.default.use(h.f);return(0,b.jsxs)("div",{className:a.wrap,children:[!e&&(0,b.jsx)("span",{className:a.label,children:"Sponsors"}),H.I.map((f,g)=>(0,b.jsxs)(c.default.Fragment,{children:[g>0&&(0,b.jsx)("div",{className:a.divider}),(0,b.jsx)(F.f,{content:(0,b.jsx)(G.f,{sponsor:f,lang:d}),trigger:["hover","focus"],placement:"top",arrow:{pointAtCenter:!0},destroyOnHidden:!0,children:(0,b.jsxs)("a",{href:(0,H.n)(f.url,d),target:"_blank",rel:"noopener noreferrer",className:a.sponsorItem,children:[(0,b.jsx)("img",{src:f.logo,alt:f.name,className:a.sponsorLogo}),!e&&(0,b.jsx)("span",{className:a.sponsorName,children:f.name})]})})]},f.name))]})};let K=({size:a,left:d,top:e,color:f,offsetXMultiple:g=1,offsetYMultiple:h=1,defaultOpacity:k=.1})=>{let[l,m]=(0,c.useState)([0,0]),[n,o]=(0,c.useState)(k),[p,q]=(0,c.useState)(1),r=c.default.use(i.f),s=(0,j.useEvent)(()=>{m([(Math.random()-.5)*200*2*g,(Math.random()-.5)*200*2*h]),o(r?.1+.2*Math.random():.1+.05*Math.random()),q(1+ +Math.random())});return(0,c.useEffect)(()=>{s()},[]),(0,c.useEffect)(()=>{let a=setTimeout(s,2e3*Math.random()+3e3);return()=>clearTimeout(a)},[l]),(0,b.jsx)("div",{"aria-hidden":"true","data-desc":"luminous-bubble",style:{opacity:n,width:a,height:a,borderRadius:"50%",background:f,filter:"blur(100px)",left:d,top:e,transform:`translate(-50%, -50%) translate(${l[0]}px, ${l[1]}px) scale(${p})`,transition:"all 5s ease-in-out",position:"absolute"}})},L=(0,e.o)(({css:a,cssVar:b})=>({container:a`
    position: absolute;
    inset: 0;
    overflow: hidden;
    background: ${b.colorBgContainer};
  `}));function M({className:a}){let{styles:c,cx:d}=L();return(0,b.jsxs)("div",{className:d(c.container,a),children:[(0,b.jsx)(K,{size:300,color:"#ee35f1",left:"0vw",top:"0vh",offsetXMultiple:2,defaultOpacity:.2}),(0,b.jsx)(K,{size:300,color:"#5939dc",left:"30vw",top:"80vh",defaultOpacity:.1}),(0,b.jsx)(K,{size:300,color:"#00D6FF",left:"100vw",top:"50vh",offsetYMultiple:2,defaultOpacity:.2})]})}let N={cn:{slogan:"AI 友好的「设计系统」，让美与智能并进，让工作充满「灵感」与「快乐」。",start:"开始使用",designLanguage:"设计语言"},en:{slogan:"AI friendly design system that combines beauty and intelligence, making work full of inspiration and joy.",start:"Getting Started",designLanguage:"Design Language"}},O=(0,e.o)(({cssVar:a,css:b,cx:c})=>{let d=`0 0 4px ${a.colorBgContainer}`,e=c(b`
    position: absolute;
    inset-inline-end: -60px;
    top: -24px;
    transition: all 1s cubic-bezier(0.03, 0.98, 0.52, 0.99);
  `);return{holder:b`
      height: 640px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      position: relative;
      overflow: hidden;
      perspective: 800px;
      /* fix safari bug by removing blur style */
      transform: translateZ(1000px);
      row-gap: ${a.marginXL};

      &:hover {
        .${e} {
          transform: scale(0.96);
        }
      }
    `,typography:b`
      text-align: center;
      position: relative;
      z-index: 1;
      padding-inline: ${a.paddingXL};
      text-shadow: ${Array.from({length:5},()=>d).join(", ")};
      h1 {
        font-weight: 900 !important;
        font-size: calc(${a.fontSizeHeading1} * 2) !important;
        line-height: ${a.lineHeightHeading1} !important;
      }

      p {
        font-size: calc(${a.fontSizeLG} * 1.5) !important;
        font-weight: 400 !important;
        margin-bottom: 0;
        color: ${a.colorTextTertiary} !important;
      }
    `,block:e,child:b`
      position: relative;
      width: 100%;
      max-width: 1200px;
      margin: 0 auto;
      z-index: 1;
    `,btnWrap:b`
      margin-bottom: ${a.marginXL};
    `}});var P=a=>{let{children:d}=a,[e]=(0,f.default)(N),{styles:g}=O((0,c.use)(h.f)),{pathname:i,search:j}=(0,A._)(),k=E.z(i);return(0,b.jsx)(x,{children:(0,b.jsxs)("div",{className:g.holder,children:[(0,b.jsx)(c.Suspense,{fallback:null,children:(0,b.jsx)(M,{})}),(0,b.jsxs)(p.f,{className:g.typography,children:[(0,b.jsx)("h1",{children:"Ant Design"}),(0,b.jsx)("p",{children:e.slogan})]}),(0,b.jsxs)(n.f,{gap:"middle",className:g.btnWrap,children:[(0,b.jsx)(D,{size:"large",type:"primary",to:E.V("/components/overview/",k,j),children:e.start}),(0,b.jsx)(D,{size:"large",to:E.V("/docs/spec/introduce/",k,j),children:e.designLanguage})]}),(0,b.jsx)("div",{className:g.child,children:d}),(0,b.jsx)(J,{})]})})},Q=a.i(256047),R=a.i(802240),S=a.i(996791),T=a.i(606552),U=a.i(747319),V=a.i(788296),W=a.i(906491),X=a.i(846205),Y=a.i(207113),Z=a.i(65590),Z=Z,$=a.i(954942),_=a.i(854049),aa=a.i(978317),aa=aa,ab=a.i(977892),ac=a.i(622726),ad=a.i(739561),ae=a.i(930634),af=a.i(720836),ag=a.i(528147),ah=a.i(789795),ai=a.i(122381),aj=a.i(373271),ak=a.i(820244),al=a.i(439363),am=a.i(360945),an=a.i(747985),ao=a.i(975278),ap=a.i(222424),aq=a.i(265934),ar=a.i(112914),as=a.i(58795),at=a.i(469323),au=a.i(606365),av=a.i(376752),aw=a.i(183056),ax=a.i(997643),ay=a.i(158095),az=a.i(294997),aA=a.i(706439),aB=a.i(290265),aC=a.i(287874);let{Title:aD,Text:aE}=p.f,{_InternalPanelDoNotUseOrYouWillBeFired:aF}=ar.f,{_InternalPanelDoNotUseOrYouWillBeFired:aG}=aq.f,{_InternalPanelDoNotUseOrYouWillBeFired:aH}=ap.f,aI=(0,e.o)(({css:a,token:b})=>({container:a({backgroundColor:"transparent",padding:0,border:"none",boxShadow:"none",width:"100%"}),layoutRow:a({display:"flex",gap:12,alignItems:"flex-start",justifyContent:"center",margin:"0 auto"}),colLeft:a({flex:1,display:"flex",flexDirection:"column",gap:b.paddingLG,"@media (max-width: 768px)":{display:"none"}}),colCenter:a({flex:1,display:"flex",flexDirection:"column",gap:b.paddingLG}),colRight:a({width:320,display:"flex",flexDirection:"column",gap:b.paddingLG,"@media (max-width: 1200px)":{display:"none"}}),mainCard:a({justifyContent:"center",padding:32,borderRadius:16,backgroundSize:"cover",backgroundPosition:"center"}),avatarGroup:a({marginBlockEnd:16}),selectInput:a({flex:"0 0 300px"}),colorPickerFixed:a({flex:"none"}),datePickerGrow:a({flex:1}),controlsRow:a({marginBlockStart:16,paddingInline:4}),stepsWrapper:a({marginBlockStart:16}),progressWrapper:a({marginBlockStart:8}),flexRow12:a({padding:0,display:"flex",gap:12}),blockCardQr:a({flex:"0 0 auto"}),blockCardQrBody:a({padding:6}),blockCardExtraPad:a({justifyContent:"center",marginBlockEnd:8}),blockCardExtraPadBody:a({padding:6}),flexCol1:a({flex:1}),rateStyle:a({marginBlockEnd:20}),popconfirmFull:a({width:"100%",margin:0}),blockCardSegmentedBody:a({padding:8}),avatarSection:a({textAlign:"center",position:"relative"}),avatarExtra:a({backgroundColor:"#fff",color:"#666"}),otpWrapper:a({marginBlock:16}),dangerBtn:a({".ant-btn":{background:"#fff2f0",border:"none"}}),profileInfo:a({flex:1}),profileTitle:a({margin:0}),profileHandle:a({fontSize:13}),profileDesc:a({marginBlock:8,fontSize:14}),profileStats:a({fontSize:13}),signupCard:a({textAlign:"center"}),signupCardBody:a({padding:"32px 24px"}),signupAvatar:a({marginBlockEnd:16}),signupText:a({display:"block",marginBlockEnd:24,fontSize:14}),signupBtn:a({marginBlockEnd:16}),signupDivider:a({color:b.colorTextSecondary,fontSize:12})})),aJ=[{value:"apple",label:"Apple"},{value:"banana",label:"Banana"},{value:"orange",label:"Orange"},{value:"watermelon",label:"Watermelon"}],aK=Array.from({length:5}).map((a,b)=>({key:`opt${b}`,label:`Option ${b}`})),aL=[{label:"Apple",value:"Apple"},{label:"Pear",value:"Pear"}],aM=[{label:"Apple",value:"Apple"},{label:"Pear",value:"Pear"}],aN=[{status:"success",text:"Success"},{status:"error",text:"Error"},{status:"default",text:"Default"},{status:"processing",text:"Processing"},{status:"warning",text:"Warning"}],aO=[{icon:(0,b.jsx)(ae.f,{}),color:"#55acee",content:"Twitter"},{icon:(0,b.jsx)(af.f,{}),color:"#cd201f",content:"Youtube"},{icon:(0,b.jsx)(_.f,{}),color:"#3b5999",content:"Facebook"}],aP=[{type:"primary",children:"Primary button"},{danger:!0,children:"Danger button"},{type:"dashed",variant:"outlined",shape:"round",children:"Outlined button"},{danger:!0,shape:"round",children:"Round button"}],aQ=[{title:"Finished"},{title:"In Process"},{title:"Waiting"}],aR=["ant-design-bot","github-actions","github-actions[bot]","copilot","renovate","renovate[bot]","dependabot","dependabot[bot]","gemini-code-assist[bot]","dependabot-preview","dependabot-preview[bot]","depfu[bot]"],aS=["https://avatars.githubusercontent.com/u/507615?v=4","https://avatars.githubusercontent.com/u/5378891?v=4","https://avatars.githubusercontent.com/u/49217418?v=4","https://avatars.githubusercontent.com/u/117748716?v=4","https://avatars.githubusercontent.com/u/59312002?v=4","https://avatars.githubusercontent.com/u/82765353?v=4"],aT=async(...a)=>{let b=await fetch(...a);if(!b.ok)throw Error(`Failed to fetch contributors: ${b.status}`);return await b.json()},aU={dedupingInterval:432e5,revalidateOnFocus:!1,revalidateOnReconnect:!1,errorRetryCount:3};var aV=a=>{let{config:d,className:e,containerClassName:f,inherit:g=!1,isDark:h=!1,isDarkTheme:i=!1}=a,{styles:j}=aI(),{data:k,error:m,isLoading:p}=(0,aC.f)(["https://api.github.com/repos/ant-design/ant-design/contributors?per_page=100"],aT,aU),r=(0,c.useMemo)(()=>m?aS.map(a=>({src:a,name:"Ant Design contributor"})):!p&&Array.isArray(k)&&k?.length?k.filter(a=>{let{login:b,type:c}=a,d=b.toLowerCase();return"Bot"!==c&&!aR.some(a=>d.includes(a))}).sort(()=>Math.random()-.5).slice(0,6).map(a=>({src:a.avatar_url,name:a.login})):[],[k,m,p]),{theme:s,...t}=d||{},u=(0,c.useMemo)(()=>({...s,inherit:g}),[s,g]),v=(0,c.useMemo)(()=>i?"lab(14% 0 0)":h&&!i?"#f5f5f5":"transparent",[h,i]);return(0,b.jsx)(T.f,{...t,theme:u,children:(0,b.jsx)("div",{className:(0,q.clsx)(f,j.container),children:(0,b.jsx)(S.f,{style:{width:"100%"},children:(0,b.jsx)(ah.f,{lineWidth:2,children:(0,b.jsx)(ai.f,{styles:{root:{backgroundColor:v,backdropFilter:"blur(12px)",boxShadow:"0 4px 12px rgba(0,0,0,.08), 0 12px 32px rgba(0,0,0,.08)"},body:{padding:0}},className:(0,q.clsx)(e,j.mainCard),children:(0,b.jsxs)("div",{className:j.layoutRow,children:[(0,b.jsxs)("div",{className:j.colLeft,children:[(0,b.jsx)("div",{children:(0,b.jsxs)(n.f,{vertical:!0,gap:"middle",children:[(0,b.jsxs)(n.f,{gap:"middle",children:[(0,b.jsx)(ao.f,{placeholder:"hi@example.com"}),(0,b.jsx)(aw.f,{placeholder:"Select one",className:j.selectInput,mode:"multiple",maxTagCount:"responsive",defaultValue:["apple","banana"],options:aJ})]}),(0,b.jsxs)(n.f,{gap:"middle",children:[(0,b.jsx)(ak.f,{showText:!0,defaultValue:"#1677ff",className:j.colorPickerFixed}),(0,b.jsxs)(ax.f.Compact,{children:[(0,b.jsx)(B.f,{children:"Dropdown"}),(0,b.jsx)(an.f,{menu:{items:aK},children:(0,b.jsx)(B.f,{icon:(0,b.jsx)($.f,{})})})]}),(0,b.jsx)(al.f,{className:j.datePickerGrow,placeholder:"Select Date"})]}),(0,b.jsxs)(n.f,{align:"center",justify:"space-between",className:j.controlsRow,children:[(0,b.jsx)(aj.f.Group,{options:aL,defaultValue:["Apple"]}),(0,b.jsx)(au.f.Group,{block:!0,options:aM,defaultValue:"Apple"}),(0,b.jsx)(aA.f,{defaultChecked:!0}),(0,b.jsx)(as.f,{type:"circle",percent:25,size:20,showInfo:!1})]}),(0,b.jsx)("div",{className:j.stepsWrapper,children:(0,b.jsx)(az.f,{current:1,status:"error",items:aQ})})]})}),(0,b.jsx)("div",{className:j.progressWrapper,children:(0,b.jsxs)(n.f,{gap:"middle",vertical:!0,children:[(0,b.jsx)(as.f,{percent:50,status:"active"}),(0,b.jsx)(as.f,{percent:70,status:"exception"})]})}),(0,b.jsx)("div",{children:(0,b.jsx)(n.f,{justify:"space-between",align:"center",gap:"small",children:aN.map((a,c)=>(0,b.jsx)(l.f,{...a},`item-${c}`))})}),(0,b.jsxs)("div",{className:j.flexRow12,children:[(0,b.jsx)(ai.f,{variant:"borderless",className:j.blockCardQr,classNames:{body:j.blockCardQrBody},children:(0,b.jsx)(at.f,{errorLevel:"H",value:"https://ant.design/",icon:"https://gw.alipayobjects.com/zos/rmsportal/KDpgvguMpGfqaHPjicRK.svg"})}),(0,b.jsxs)("div",{className:j.flexCol1,children:[(0,b.jsxs)(n.f,{justify:"space-around",children:[(0,b.jsx)(ay.f,{indicator:(0,b.jsx)(ab.f,{spin:!0}),size:"middle"}),(0,b.jsx)(ay.f,{size:"middle"}),(0,b.jsx)(av.f,{size:"middle",value:3,className:j.rateStyle})]}),(0,b.jsx)(ai.f,{variant:"borderless",className:j.blockCardExtraPad,classNames:{body:j.blockCardExtraPadBody},children:(0,b.jsx)(n.f,{gap:"small",align:"center",children:aO.map(a=>{let{content:c,...d}=a;return(0,b.jsx)(aB.f,{...d,children:c},`item-${c}`)})})}),(0,b.jsx)(aF,{title:"Are you OK?",placement:"topRight",className:j.popconfirmFull})]})]}),(0,b.jsxs)(ai.f,{variant:"borderless",classNames:{body:j.blockCardSegmentedBody},children:[(0,b.jsx)(U.f,{block:!0,options:["1D","7D","1M","1Y","All"]}),(0,b.jsx)(U.f,{styles:{root:{marginBlockStart:8}},block:!0,options:[{label:"Chats",value:"Chats",icon:(0,b.jsx)(ad.f,{})},{label:"Emails",value:"Emails",icon:(0,b.jsx)(ac.f,{})}]})]})]}),(0,b.jsxs)("div",{className:j.colCenter,children:[(0,b.jsxs)("div",{className:j.avatarSection,children:[(0,b.jsxs)(ag.f.Group,{className:j.avatarGroup,children:[p&&!m?Array.from({length:6},(a,c)=>(0,b.jsx)(o.f.Avatar,{active:!0,size:46},`skeleton-${c}`)):r.map(({src:a,name:c})=>(0,b.jsx)(ag.f,{size:46,src:a,draggable:!1,alt:`Contributor: ${c}`,"aria-label":`Contributor: ${c}`},a)),(0,b.jsx)(ag.f,{size:46,draggable:!1,className:j.avatarExtra,children:"+5"})]}),(0,b.jsx)(aD,{level:5,children:"Verify account"}),(0,b.jsx)(aE,{type:"secondary",children:"We've sent a code to a****@gmail.com"}),(0,b.jsx)("div",{className:j.otpWrapper,children:(0,b.jsx)(ao.f.OTP,{size:"large",length:6,defaultValue:"4320",variant:"filled"})}),(0,b.jsxs)(aE,{type:"secondary",children:["Didn't receive a code? ",(0,b.jsx)("a",{children:"Resend"})]})]}),(0,b.jsxs)(n.f,{gap:"large",vertical:!0,children:[(0,b.jsx)(n.f,{gap:"middle",justify:"center",children:aP.slice(0,2).map((a,c)=>{let{children:d,...e}=a;return(0,b.jsx)(B.f,{...e,children:d},`item-${c}`)})}),(0,b.jsx)(n.f,{gap:"middle",justify:"center",children:aP.slice(-2).map((a,c)=>{let{children:d,...e}=a;return(0,b.jsx)(B.f,{...e,children:d},`item-${c}`)})})]}),(0,b.jsx)(ai.f,{variant:"borderless",children:(0,b.jsxs)(n.f,{align:"flex-start",gap:"middle",children:[(0,b.jsx)(ag.f,{shape:"square",size:60,src:"https://gw.alipayobjects.com/zos/rmsportal/KDpgvguMpGfqaHPjicRK.svg",draggable:!1}),(0,b.jsxs)("div",{className:j.profileInfo,children:[(0,b.jsx)(aD,{level:5,className:j.profileTitle,children:"Ant Design"}),(0,b.jsx)(aE,{type:"secondary",className:j.profileHandle,children:"@ant-design"}),(0,b.jsx)("p",{className:j.profileDesc,children:"Building the future of UI for web & mobile."})]})]})}),(0,b.jsx)(aG,{styles:{root:{width:"100%"}},title:"Ant Design",description:"An enterprise-class design system for building modern, intelligent, and delightful user experiences.",type:"success"})]}),(0,b.jsxs)("div",{className:j.colRight,children:[(0,b.jsxs)(ai.f,{variant:"borderless",className:j.signupCard,classNames:{body:j.signupCardBody},children:[(0,b.jsx)(ag.f,{size:50,src:"https://github.com/ant-design.png?size=50",className:j.signupAvatar,draggable:!1}),(0,b.jsx)(aD,{level:4,children:"Create an account"}),(0,b.jsx)(aE,{type:"secondary",className:j.signupText,children:"Start your free 7-day trial. No credit card required."}),(0,b.jsx)(B.f,{type:"primary",block:!0,size:"large",className:j.signupBtn,children:"Get Started"}),(0,b.jsx)(am.f,{className:j.signupDivider,children:"OR"}),(0,b.jsxs)(n.f,{vertical:!0,gap:"small",children:[(0,b.jsx)(B.f,{block:!0,size:"large",icon:(0,b.jsx)(aa.f,{}),children:"Continue with Google"}),(0,b.jsx)(B.f,{block:!0,size:"large",icon:(0,b.jsx)(Z.f,{}),children:"Continue with Apple"})]})]}),(0,b.jsx)(aH,{title:"Ant Design",children:(0,b.jsx)("div",{children:"Ant Design use CSS-in-JS technology to provide dynamic & mix theme ability."})})]})]})})})})})})},aW=a.i(239090),aX=a.i(726344);let aY=c.lazy(()=>a.A(599708).then(a=>({default:a.ThemeDashboard}))),aZ={cn:{themeTitle:"定制主题，随心所欲",themeDesc:"开放样式算法与语义化结构，让你与 AI 一起轻松定制主题",aiGenerate:"AI 主题生成",aiGenerateDesc:"用一句话描述你想要的风格",copyTheme:"复制主题代码",copySuccess:"已复制",exploreThemes:"探索主题",editTheme:"主题编辑",contribution:"贡献"},en:{themeTitle:"Flexible theme customization",themeDesc:"Open style algorithms and semantic structures make it easy for you and AI to customize themes",aiGenerate:"AI Theme Generator",aiGenerateDesc:"Describe your desired style",copyTheme:"Copy theme code",copySuccess:"Copied",exploreThemes:"Explore Themes",editTheme:"Theme Editor",contribution:"Contribution"}},a$=(0,e.o)(({css:a,cssVar:b})=>({container:a({width:"100%",flexDirection:"column",alignItems:"center"}),wrapper:a({width:"100%",maxWidth:1320,flexDirection:"column",alignItems:"stretch"}),componentsBlockContainer:a({display:"flex",justifyContent:"center",alignItems:"center",width:"100%"}),componentsBlock:a({width:"100%",maxWidth:1320,margin:"0 auto"}),dashboardBlock:a({width:"100%",maxWidth:1320,minHeight:600,margin:"0 auto"}),previewTabs:a({padding:3,borderRadius:100,background:b.colorFillQuaternary,".ant-segmented-group":{gap:2},".ant-segmented-thumb":{borderRadius:100,background:b.colorBgElevated,boxShadow:"0 2px 8px rgba(0,0,0,0.08)"},"@media (max-width: 768px)":{width:"60%"}}),tabsDark:a({backgroundColor:"rgba(255, 255, 255, 0.14)",backdropFilter:"blur(18px)",boxShadow:"inset 0 0 0 1px rgba(255, 255, 255, 0.16)",".ant-segmented-thumb":{backgroundColor:"rgba(255, 255, 255, 0.96)",boxShadow:"0 8px 18px rgba(0,0,0,0.24)"}}),tabsItem:a({minWidth:112,borderRadius:100,color:b.colorTextTertiary,"&.ant-segmented-item-selected":{color:b.colorText},"@media (max-width: 768px)":{flex:1,minWidth:0,paddingInline:12,fontSize:16}}),tabsItemDark:a({color:"rgba(255, 255, 255, 0.78)","&:not(.ant-segmented-item-selected):not(.ant-segmented-item-disabled):hover":{color:"#fff",background:"rgba(255, 255, 255, 0.08)"},"&.ant-segmented-item-selected":{color:b.colorText}}),previewTabsLabel:a({minHeight:30,lineHeight:"30px"}),themeBlock:a({height:20,width:20,fontSize:20,borderRadius:"100%",overflow:"hidden",cursor:"pointer",boxShadow:"0 4px 8px rgba(0, 0, 0, 0.15)",backgroundPosition:"center",backgroundRepeat:"no-repeat",outline:`2px solid ${b.colorBgLayout}`,backgroundColor:b.colorBgLayout,transition:["background-color","transform","opacity"].map(a=>`${a} ${b.motionDurationFast}`).join(", "),"&:hover, &:focus-within":{outline:`2px solid ${b.colorPrimaryBorder}`,transform:"scale(1.1)"},"> img":{fontSize:0,display:"block",width:"100%",height:"100%",borderRadius:"100%"}}),active:a({outline:`2px solid ${b.colorPrimaryBorder}`}),switch:a({alignItems:"center",gap:16,"@media (max-width: 1200px)":{justifyContent:"center",flexDirection:"column"}}),buttonBlock:a({height:28,width:28,borderRadius:"50%",fontSize:15,color:b.colorPrimaryBorder,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer","&:hover":{backgroundColor:b.colorBgLayout},"@media (max-width: 1200px)":{display:"none"}})})),a_=[{label:"Components",value:"components"},{label:"Dashboard",value:"dashboard"}],a0=a=>a.key??a.name,a1=a=>{let{onOpenPromptDrawer:d}=a,{pathname:e,search:g}=(0,A._)(),h=E.z(e),[j]=(0,f.default)(aZ),{styles:k}=a$(),l=c.use(i.f),{message:m}=S.f.useApp(),o=(0,aW.U)(),[p,r]=c.useState("light"),[s,t]=c.useState("components"),u=c.useRef(null),v=c.useRef(new Set);c.useEffect(()=>{r(l?"dark":"light")},[l]);let w=c.useRef(null),x=o.find(a=>a0(a)===p)??o[0],y=a=>{!a||a===x.bgImg||v.current.has(a)||(v.current.add(a),new Image().src=a)};c.useEffect(()=>()=>{u.current&&clearTimeout(u.current)},[]);let B=E.V("/theme-editor-cn",h,g),C=x?.bgImg?x.bgImg:"linear-gradient(180deg, #ffffff 0%, #F5F8FF 100%)",D=!!x?.bgImgDark;return(0,b.jsx)(z,{title:j.themeTitle,description:j.themeDesc,collapse:!0,titleColor:D?"#fff":void 0,background:C,children:(0,b.jsx)(n.f,{className:k.container,children:(0,b.jsxs)(n.f,{className:k.wrapper,gap:16,children:[(0,b.jsxs)(n.f,{className:k.switch,justify:"space-between",children:[(0,b.jsx)(U.f,{classNames:{label:(0,q.clsx)(k.previewTabsLabel),root:(0,q.clsx)(k.previewTabs,{[k.tabsDark]:D}),item:(0,q.clsx)(k.tabsItem,{[k.tabsItemDark]:D})},options:a_,value:s,onChange:t}),(0,b.jsxs)(n.f,{align:"center",gap:12,ref:w,onKeyDown:a=>{let b;if(!(a.target instanceof HTMLElement)||!a.target.hasAttribute("data-theme-key"))return;let c=o.map(a0),d=c.indexOf(p);if(-1===d)return;if("ArrowRight"===a.key)a.preventDefault(),b=(d+1)%c.length;else{if("ArrowLeft"!==a.key)return;a.preventDefault(),b=(d-1+c.length)%c.length}let e=c[b];r(e);let f=w.current?.querySelector(`[data-theme-key="${e}"]`);f?.focus()},children:[o.map(a=>{let{name:c,icon:d}=a,e=a0(a),f=p===e;return(0,b.jsx)(V.f,{placement:"top",title:c,children:(0,b.jsx)("div",{role:"tab",className:(0,q.clsx)(k.themeBlock,{[k.active]:f}),tabIndex:f?0:-1,"aria-selected":f,"data-theme-key":e,onClick:()=>r(e),onPointerEnter:()=>y(a.bgImg),onFocus:()=>y(a.bgImg),children:"string"==typeof d?(0,b.jsx)("img",{src:d,alt:c,title:c,draggable:!1,loading:"lazy"}):(0,b.jsx)(d,{})})},`item-${e}`)}),(0,b.jsx)(V.f,{placement:"top",title:j.copyTheme,children:(0,b.jsx)("div",{className:k.buttonBlock,onClick:async a=>{a.stopPropagation();let b=(0,aX.S)({themeConfig:x?.props?.theme,copyCode:x?.copyCode});await (0,W.f)(b)&&(u.current&&clearTimeout(u.current),m.success(j.copySuccess))},children:(0,b.jsx)(R.f,{})})}),(0,b.jsx)(V.f,{placement:"top",title:j.editTheme,children:(0,b.jsx)(X.f,{to:B,target:"_blank",rel:"noreferrer",title:"editTheme",children:(0,b.jsx)("div",{className:k.buttonBlock,children:(0,b.jsx)(Q.f,{})})})}),(0,b.jsx)(V.f,{placement:"top",title:j.aiGenerate,children:(0,b.jsx)("div",{className:k.buttonBlock,onClick:d,children:(0,b.jsx)(Y.f,{})})})]})]}),"components"===s?(0,b.jsx)(aV,{isDark:l,isDarkTheme:D,config:x?.props,className:k.componentsBlock,containerClassName:k.componentsBlockContainer},p):(0,b.jsx)(c.Suspense,{fallback:(0,b.jsx)("div",{className:k.dashboardBlock,"aria-busy":"true"}),children:(0,b.jsx)(aY,{className:k.dashboardBlock,config:x?.props,activeTheme:x,style:{borderRadius:16}},p)})]})})})};var a2=a=>{let e=c.useMemo(()=>({algorithm:d.f.defaultAlgorithm}),[]);return(0,b.jsx)(T.f,{theme:e,children:(0,b.jsx)(S.f,{children:(0,b.jsx)(a1,{...a})})})};let a3=c.default.lazy(()=>a.A(827219)),a4=c.default.lazy(()=>a.A(288570)),a5=(0,e.l)(({css:a})=>({image:a`
    position: absolute;
    inset-inline-start: 0;
    top: -50px;
    height: 160px;
  `})),a6={cn:{assetsTitle:"组件丰富，选用自如",assetsDesc:"大量实用组件满足你的需求，灵活定制与拓展",designTitle:"设计语言与研发框架",designDesc:"配套生态，让你快速搭建网站应用"},en:{assetsTitle:"Rich components",assetsDesc:"Practical components to meet your needs, flexible customization and expansion",designTitle:"Design and framework",designDesc:"Supporting ecology, allowing you to quickly build website applications"}};a.s(["default",0,()=>{let[a]=(0,f.default)(a6),{token:e}=d.f.useToken(),j=c.default.use(i.f),[k,l]=(0,c.useState)(!1),m=c.default.use(h.f);return(0,b.jsxs)("section",{children:[(0,b.jsx)(P,{children:(0,b.jsx)(v,{})}),(0,b.jsx)(a2,{onOpenPromptDrawer:()=>l(!0)}),(0,b.jsx)(g.f,{open:k,onClose:()=>l(!1),onThemeChange:a=>{m?.updateSiteConfig&&m.updateSiteConfig({dynamicTheme:a})}}),(0,b.jsx)(z,{background:e.colorBgElevated,collapse:!0,title:a.assetsTitle,description:a.assetsDesc,id:"design",children:(0,b.jsx)(c.Suspense,{fallback:null,children:(0,b.jsx)(a3,{})})}),(0,b.jsx)(z,{title:a.designTitle,description:a.designDesc,background:j?"#393F4A":"#F5F8FF",decoration:(0,b.jsx)("img",{draggable:!1,className:a5.image,src:"https://gw.alipayobjects.com/zos/bmw-prod/ba37a413-28e6-4be4-b1c5-01be1a0ebb1c.svg",alt:"bg"}),children:(0,b.jsx)(c.Suspense,{fallback:null,children:(0,b.jsx)(a4,{})})})]})}],340928)}]);