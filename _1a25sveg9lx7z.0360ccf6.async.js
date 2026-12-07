(globalThis.utooChunk_antd||(globalThis.utooChunk_antd=[])).push(["object"==typeof document?document.currentScript:void 0,(()=>{"use strict";return[93447,a=>{var b,c=a.i(391398),d=a.i(191788),e=a.i(309999),f=a.i(651476),g=a.i(183504),h=a.i(316489),i=a.i(975278),j=a.i(747319),k=a.i(827830),l=a.i(16175),m=a.i(116432),n=a.i(979021),o=a.i(996791),p=a.i(906491),q=a.i(56206),r=a.i(582225);let s=(0,k.o)(({cssVar:a,token:b,css:c})=>{let{antCls:d,iconCls:e}=b;return{iconItem:c`
      display: inline-flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      margin-inline-start: 0 !important;
      margin-inline-end: 0 !important;
      padding-inline-start: 0 !important;
      padding-inline-end: 0 !important;
      position: relative;
      width: 100%;
      height: 100px;
      overflow: hidden;
      color: #555;
      text-align: center;
      list-style: none;
      background-color: inherit;
      border-radius: ${a.borderRadiusSM};
      cursor: pointer;
      transition: all ${a.motionDurationSlow} ease-in-out;
      ${b.iconCls} {
        margin: ${a.marginXS} 0;
        font-size: 36px;
        transition: transform ${a.motionDurationSlow} ease-in-out;
        will-change: transform;
      }
      &:hover {
        color: ${a.colorWhite};
        background-color: ${a.colorPrimary};
        ${e} {
          transform: scale(1.3);
        }
        ${d}-badge {
          color: ${a.colorWhite};
        }
      }
      &.TwoTone:hover {
        background-color: #8ecafe;
      }
      &.copied:hover {
        color: rgba(255, 255, 255, 0.2);
      }
      &::after {
        content: 'Copied!';
        position: absolute;
        top: 0;
        inset-inline-start: 0;
        width: 100%;
        height: 100%;
        line-height: 100px;
        color: ${a.colorTextLightSolid};
        text-align: center;
        background-color: ${a.colorPrimary};
        opacity: 0;
        transition: all ${a.motionDurationSlow} cubic-bezier(0.18, 0.89, 0.32, 1.28);
      }
      &.copied::after {
        opacity: 1;
      }
    `,newIconVersion:c`
      position: absolute;
      inset-block-start: 0;
      inset-inline-end: 0;
      z-index: 1;
      padding: 0 ${a.paddingXXS};
      color: ${a.colorWhite};
      font-size: ${a.fontSizeSM};
      line-height: ${a.lineHeightSM};
      background-color: ${a.colorSuccess};
      border-start-end-radius: ${a.borderRadiusSM};
      border-end-start-radius: ${a.borderRadiusSM};
    `,anticonCls:c`
      display: block;
      font-family: 'Lucida Console', Consolas, Monaco, 'Andale Mono', 'Ubuntu Mono', monospace;
      white-space: nowrap;
      text-align: center;
      transform: scale(0.8);
      ${d}-badge {
        transition: color ${a.motionDurationSlow} ease-in-out;
      }
    `}}),t={cn:{errMessage:"复制名称失败，请重试"},en:{errMessage:"Copy icon name failed, please try again."}};var u=a=>{let{message:b}=o.f.useApp(),{name:e,isNew:g,newIconVersion:h,justCopied:i,theme:j,onCopied:k}=a,[l]=(0,r.default)(t),{styles:m}=s(),n=e.match(/(Outlined|Filled|TwoTone)$/)?.[0]??j;return(0,c.jsxs)("li",{className:(0,q.clsx)(n,m.iconItem,{copied:i===e}),onClick:()=>(async a=>{await (0,p.f)(a)?k(e,a):b.error(l.errMessage)})(`<${e} />`),style:{cursor:"pointer"},children:[g&&(0,c.jsx)("span",{className:m.newIconVersion,children:h}),d.default.createElement(f[e]),(0,c.jsx)("span",{className:m.anticonCls,children:e})]})};let v=(0,k.l)(({css:a,cssVar:b})=>({anticonsList:a`
    margin: ${b.margin} 0;
    overflow: hidden;
    direction: ltr;
    list-style: none;
    display: grid;
    grid-gap: ${b.margin};
    grid-template-columns: repeat(6, minmax(0, 1fr));
    padding: 0;
  `,copiedCode:a`
    padding: 0 ${b.paddingXXS};
    font-size: ${b.fontSizeSM};
    background-color: ${b.colorBgLayout};
    border-radius: ${b.borderRadiusXS};
  `}));var w=a=>{let{message:b}=o.f.useApp(),{icons:e,title:f,newIcons:g,newIconVersion:h,theme:i}=a,j=(0,m.f)(),[k,l]=d.useState(null),n=d.useRef(null),p=d.useCallback((a,d)=>{b.success((0,c.jsxs)("span",{children:[(0,c.jsx)("code",{className:v.copiedCode,children:d})," copied 🎉"]})),l(a),n.current=setTimeout(()=>{l(null)},2e3)},[b,v.copiedCode]);return d.useEffect(()=>()=>{n.current&&clearTimeout(n.current)},[]),(0,c.jsxs)("div",{children:[(0,c.jsx)("h3",{children:j.formatMessage({id:`app.docs.components.icon.category.${f}`})}),(0,c.jsx)("ul",{className:v.anticonsList,children:e.map(a=>(0,c.jsx)(u,{name:a,theme:i,isNew:g.includes(a),newIconVersion:h,justCopied:k,onCopied:p},a))})]})},x=a.i(108054);let y=Object.keys(x).map(a=>a.replace(/(Outlined|Filled|TwoTone)$/,"")).filter((a,b,c)=>(`${a}Outlined`in x||`${a}Filled`in x||`${a}TwoTone`in x)&&c.indexOf(a)===b),z=["StepBackward","StepForward","FastBackward","FastForward","Shrink","ArrowsAlt","Down","Up","Left","Right","CaretUp","CaretDown","CaretLeft","CaretRight","UpCircle","DownCircle","LeftCircle","RightCircle","DoubleRight","DoubleLeft","VerticalLeft","VerticalRight","VerticalAlignTop","VerticalAlignMiddle","VerticalAlignBottom","Forward","Backward","Rollback","Enter","Retweet","Swap","SwapLeft","SwapRight","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","PlayCircle","UpSquare","DownSquare","LeftSquare","RightSquare","Login","Logout","MenuFold","MenuUnfold","BorderBottom","BorderHorizontal","BorderInner","BorderOuter","BorderLeft","BorderRight","BorderTop","BorderVerticle","PicCenter","PicLeft","PicRight","RadiusBottomleft","RadiusBottomright","RadiusUpleft","RadiusUpright","Fullscreen","FullscreenExit"],A=["Question","QuestionCircle","Plus","PlusCircle","Pause","PauseCircle","Minus","MinusCircle","PlusSquare","MinusSquare","Info","InfoCircle","Exclamation","ExclamationCircle","Close","CloseCircle","CloseSquare","Check","CheckCircle","CheckSquare","ClockCircle","Warning","IssuesClose","Stop"],B=["Edit","Form","Copy","Scissor","Delete","Snippets","Diff","Highlight","AlignCenter","AlignLeft","AlignRight","BgColors","Bold","Italic","Underline","Strikethrough","Redo","Undo","ZoomIn","ZoomOut","FontColors","FontSize","LineHeight","Dash","SmallDash","SortAscending","SortDescending","Drag","OrderedList","UnorderedList","RadiusSetting","ColumnWidth","ColumnHeight"],C=["AreaChart","PieChart","BarChart","DotChart","LineChart","RadarChart","HeatMap","Fall","Rise","Stock","BoxPlot","Fund","Sliders"],D=["Android","Apple","Windows","Ie","IeCircle","IeSquare","Chrome","Github","Aliwangwang","Dingding","WeiboSquare","WeiboCircle","TaobaoCircle","Html5","Weibo","Twitter","TwitterCircle","TwitterSquare","Wechat","WhatsApp","Youtube","AlipayCircle","Taobao","TaobaoSquare","Dingtalk","DingtalkCircle","DingtalkSquare","Skype","Qq","QqCircle","QqSquare","MediumWorkmark","Gitlab","Medium","MediumCircle","MediumSquare","Linkedin","GooglePlus","GooglePlusCircle","GooglePlusSquare","Dropbox","DropboxCircle","DropboxSquare","Facebook","Codepen","CodepenSquare","CodeSandbox","CodeSandboxSquare","CodeSandboxCircle","Amazon","AmazonCircle","AmazonSquare","Google","GoogleCircle","GoogleSquare","CodepenCircle","Alipay","AlipaySquare","AntDesign","AntCloud","Aliyun","Zhihu","ZhihuCircle","ZhihuSquare","Slack","SlackCircle","SlackSquare","Behance","BehanceCircle","BehanceSquare","Dribbble","DribbbleCircle","DribbbleSquare","Instagram","Yuque","Alibaba","Yahoo","Reddit","RedditCircle","RedditSquare","Sketch","SketchCircle","SketchSquare","WechatWork","OpenAI","Anthropic","Claude","Gemini","Mistral","DeepSeek","Qwen","Perplexity","HuggingFace","Ollama","Replicate","ElevenLabs","Telegram","Mastodon","Threads","Snapchat","Discord","X","Bilibili","Pinterest","TikTok","Spotify","Twitch","Linux","Java","JavaScript","Python","Ruby","DotNet","Kubernetes","Docker","Baidu","HarmonyOS"],E=[...z,...A,...B,...C,...D],F={direction:z,suggestion:A,editor:B,data:C,logo:D,other:y.filter(a=>!E.includes(a))},G=["check","done","todo","tick","complete","finish","task","ok","success","confirm","approve","agree","validation","√","✔","✓","勾","对","正确","right"],H=["monetization","marketing","currency","money","payment","finance","cash","bank","transaction","balance","expense","income","budget","investment","savings","profit","cost","wealth","economy","wallet","exchange"],I=["...","。。。","…","more","更多","dots","ellipsis","expand","collapse","menu","dropdown","options","settings","et cetera","etc","loader","loading","progress","pending","throbber","spinner","operator","code","spread","rest","further","extra","overflow"];var J={contributors:["ant-design"],tags:[...H,"ledger"],category:"other"},K={contributors:["ant-design"],tags:[...H],category:"logo"},L={contributors:["ant-design"],tags:G,category:"suggestion"},M={contributors:["ant-design"],tags:[...I,"feedback","discussion","reply","opinion","note"],category:"other"},N={contributors:["ant-design"],tags:[...H],category:"other"},O={contributors:["ant-design"],tags:[...I],category:"editor"},P={contributors:["ant-design"],tags:[...I],category:"other"},Q={contributors:["ant-design"],tags:H,category:"other"},R={contributors:["ant-design"],tags:[...I],category:"other"},S={contributors:["ant-design"],tags:[...G],category:"suggestion"},T={contributors:["ant-design"],tags:[...I,"vertical"],category:"other"},U={contributors:["ant-design"],tags:H,category:"other"},V={contributors:["ant-design"],tags:[...H,"safety","protection","security","shield"],category:"other"},W={contributors:["ant-design"],tags:[...G,"protection","security","shield","safety","privacy"],category:"other"},X={contributors:["ant-design"],tags:[...G,"time","clock","calendar"],category:"other"},Y={contributors:["ant-design"],tags:[...H],category:"other"};let Z=a=>({contributors:["ant-design"],tags:a,category:"logo"}),$={AccountBook:J,Alipay:K,AlipayCircle:K,Bank:{contributors:["ant-design"],tags:H,category:"other"},CarryOut:{contributors:["ant-design"],tags:G,category:"other"},Check:L,CheckCircle:L,CheckSquare:L,ClockSquare:{contributors:["ant-design"],tags:["time","watch","alarm"],category:"suggestion"},Comment:M,Copy:{contributors:["ant-design"],tags:["复制","clone","duplicate"],category:"editor"},CreditCard:N,Dash:O,SmallDash:O,Dollar:{contributors:["ant-design"],tags:H,category:"other"},Ellipsis:P,Euro:Q,EuroCircle:Q,Holder:R,IssuesClose:S,More:T,PayCircle:{contributors:["ant-design"],tags:H,category:"other"},PoundCircle:U,Pound:U,PropertySafety:V,RedEnvelope:{contributors:["ant-design"],tags:H,category:"other"},Robot:{contributors:["ant-design"],tags:["ai"],category:"other"},Safety:W,Schedule:X,Transaction:Y,Telegram:Z(["telegram","social","message"]),Mastodon:Z(["mastodon","social"]),Threads:Z(["threads","social"]),Snapchat:Z(["snapchat","social"]),Anthropic:Z(["anthropic","ai","llm"]),Claude:Z(["claude","anthropic","ai","llm"]),Gemini:Z(["gemini","google","ai","llm"]),Mistral:Z(["mistral","ai","llm"]),DeepSeek:Z(["deepseek","deep seek","deep-seek","ai","llm"]),Qwen:Z(["qwen","tongyi","ai","llm"]),Perplexity:Z(["perplexity","ai","llm","search"]),HuggingFace:Z(["huggingface","hugging face","hugging-face","ai","llm"]),Ollama:Z(["ollama","ai","llm"]),Replicate:Z(["replicate","ai","llm"]),ElevenLabs:Z(["elevenlabs","eleven labs","eleven-labs","ai","voice"])},_=a=>(0,c.jsxs)("svg",{...a,viewBox:"0 0 1024 1024",children:[(0,c.jsx)("title",{children:"Filled Icon"}),(0,c.jsx)("path",{d:"M864 64H160C107 64 64 107 64 160v704c0 53 43 96 96 96h704c53 0 96-43 96-96V160c0-53-43-96-96-96z"})]}),aa=a=>(0,c.jsxs)("svg",{...a,viewBox:"0 0 1024 1024",children:[(0,c.jsx)("title",{children:"Outlined Icon"}),(0,c.jsx)("path",{d:"M864 64H160C107 64 64 107 64 160v704c0 53 43 96 96 96h704c53 0 96-43 96-96V160c0-53-43-96-96-96z m-12 800H172c-6.6 0-12-5.4-12-12V172c0-6.6 5.4-12 12-12h680c6.6 0 12 5.4 12 12v680c0 6.6-5.4 12-12 12z"})]}),ab=a=>(0,c.jsxs)("svg",{...a,viewBox:"0 0 1024 1024",children:[(0,c.jsx)("title",{children:"TwoTone Icon"}),(0,c.jsx)("path",{d:"M16 512c0 273.932 222.066 496 496 496s496-222.068 496-496S785.932 16 512 16 16 238.066 16 512z m496 368V144c203.41 0 368 164.622 368 368 0 203.41-164.622 368-368 368z"})]});var ac=((b={}).All="All",b.Filled="Filled",b.Outlined="Outlined",b.TwoTone="TwoTone",b);let ad=["Outlined","Filled","TwoTone"],ae=(0,k.l)(({css:a,cssVar:b})=>({iconSearchAffix:a`
    display: flex;
    transition: all ${b.motionDurationSlow};
    justify-content: space-between;
  `})),af=["AnthropicFilled","ClaudeFilled","GeminiFilled","MistralFilled","DeepSeekFilled","QwenFilled","PerplexityFilled","HuggingFaceFilled","OllamaFilled","ReplicateFilled","ElevenLabsFilled","TelegramFilled","MastodonFilled","ThreadsFilled","SnapchatFilled"],ag=new Map(af.map((a,b)=>[a,b])),ah={searchKey:"",theme:"All"};a.s(["ThemeType",0,ac,"default",0,()=>{let a=(0,m.f)(),b=(0,k.i)(),o=(0,l.f)(),[p,q]=(0,d.useState)(ah),r=(0,d.useDeferredValue)(p,ah),s=(0,d.useMemo)(()=>(0,n.default)(()=>{let a=document.querySelector("#list-of-icons");a?.scrollIntoView({behavior:o?"instant":"smooth"})},300),[o]);(0,d.useEffect)(()=>()=>{s.cancel()},[s]);let t=(0,d.useCallback)(a=>{q(b=>({...b,theme:a}))},[]),u=(0,d.useMemo)(()=>{var a,b,d,e;let g,{searchKey:i="",theme:j}=r,k=i?.trim();k&&(k=k.replace(/^<([a-z]*)\s\/>$/gi,(a,b)=>b).replace(/(Filled|Outlined|TwoTone)$/,"").toLowerCase());let l=(a=k,b=$,a?Object.keys(b).reduce((c,d)=>{let e=b[d],f=e.category;return e.tags.some(b=>b.toLowerCase().includes(a))&&(c[f]?c[f].icons.push(d):c[f]={category:f,icons:[d]}),c},{}):{}),m=Object.values((d=Object.keys(F).reduce((a,b)=>{let c=F[b];if(k){let a=k;c=c.filter(b=>b.toLowerCase().includes(a))}let d=["CopyrightCircle","DollarCircle"];return c=c.filter(a=>!d.includes(a)),a[b]={category:b,icons:c},a},{}),e=l,g={...d},Object.keys(e).forEach(a=>{g[a]?g[a].icons=Array.from(new Set([...g[a].icons,...e[a].icons])):g[a]=e[a]}),g)).map(a=>{let b=a.icons.flatMap(a=>{var b,c;return b=a,"All"===(c=j)?ad.map(a=>b+a).filter(a=>f[a]):f[b+c]?[b+c]:[]});return a.icons="logo"===a.category?function(a){let b=a.findIndex(a=>ag.has(a));if(-1===b)return a;let c=a.filter(a=>ag.has(a)).sort((a,b)=>ag.get(a)-ag.get(b)),d=a.filter(a=>!ag.has(a));return[...d.slice(0,b),...c,...d.slice(b)]}(b):b,a}).filter(({icons:a})=>!!a.length).map(({category:a,icons:b})=>(0,c.jsx)(w,{title:a,theme:j,icons:b,newIcons:af,newIconVersion:"6.5.0"},a));return m.length?m:(0,c.jsx)(h.f,{style:{margin:"2em 0"}})},[r]),[v,x]=(0,d.useState)(!1),{borderRadius:z,colorBgContainer:A,anchorTop:B}=b,C=d.default.useMemo(()=>[{value:"All",icon:(0,c.jsx)(f.AppstoreOutlined,{}),label:a.formatMessage({id:"app.docs.components.icon.all"})},{value:"Outlined",icon:(0,c.jsx)(e.f,{component:aa}),label:a.formatMessage({id:"app.docs.components.icon.outlined"})},{value:"Filled",icon:(0,c.jsx)(e.f,{component:_}),label:a.formatMessage({id:"app.docs.components.icon.filled"})},{value:"TwoTone",icon:(0,c.jsx)(e.f,{component:ab}),label:a.formatMessage({id:"app.docs.components.icon.two-tone"})}],[a]);return(0,c.jsxs)("div",{className:"markdown",children:[(0,c.jsx)(g.f,{offsetTop:B,onChange:x,children:(0,c.jsxs)("div",{className:ae.iconSearchAffix,style:v?{boxShadow:"rgba(50, 50, 93, 0.25) 0 6px 12px -2px, rgba(0, 0, 0, 0.3) 0 3px 7px -3px",padding:8,margin:-8,borderRadius:z,backgroundColor:A}:{},children:[(0,c.jsx)(j.f,{size:"large",value:p.theme,options:C,onChange:t}),(0,c.jsx)(i.f.Search,{placeholder:a.formatMessage({id:"app.docs.components.icon.search.placeholder"},{total:y.length}),style:{flex:1,marginInlineStart:16},allowClear:!0,autoFocus:!0,size:"large",variant:"filled",value:p.searchKey,onChange:a=>{let b=a.target.value;q(a=>({...a,searchKey:b})),s()}})]})}),u]})}],93447)},183504,a=>{var b=a.i(599761);a.s(["f",()=>b.f])},316489,a=>{var b=a.i(776875);a.s(["f",()=>b.f])},975278,a=>{var b=a.i(897826);a.s(["f",()=>b.f])},747319,a=>{var b=a.i(107162);a.s(["f",()=>b.f])}]})(),647843,(a,b,c)=>{var d=a.r(995217),e=/^\s+/;b.exports=function(a){return a?a.slice(0,d(a)+1).replace(e,""):a}},995217,(a,b,c)=>{var d=/\s/;b.exports=function(a){for(var b=a.length;b--&&d.test(a.charAt(b)););return b}},979021,(a,b,c)=>{var d=a.r(903275),e=a.r(702063),f=a.r(292921),g=Math.max,h=Math.min;b.exports=function(a,b,c){var i,j,k,l,m,n,o=0,p=!1,q=!1,r=!0;if("function"!=typeof a)throw TypeError("Expected a function");function s(b){var c=i,d=j;return i=j=void 0,o=b,l=a.apply(d,c)}function t(a){var c=a-n,d=a-o;return void 0===n||c>=b||c<0||q&&d>=k}function u(){var a,c,d,f=e();if(t(f))return v(f);m=setTimeout(u,(a=f-n,c=f-o,d=b-a,q?h(d,k-c):d))}function v(a){return(m=void 0,r&&i)?s(a):(i=j=void 0,l)}function w(){var a,c=e(),d=t(c);if(i=arguments,j=this,n=c,d){if(void 0===m)return o=a=n,m=setTimeout(u,b),p?s(a):l;if(q)return clearTimeout(m),m=setTimeout(u,b),s(n)}return void 0===m&&(m=setTimeout(u,b)),l}return b=f(b)||0,d(c)&&(p=!!c.leading,k=(q="maxWait"in c)?g(f(c.maxWait)||0,b):k,r="trailing"in c?!!c.trailing:r),w.cancel=function(){void 0!==m&&clearTimeout(m),o=0,i=n=j=m=void 0},w.flush=function(){return void 0===m?l:v(e())},w}},903275,(a,b,c)=>{b.exports=function(a){var b=typeof a;return null!=a&&("object"==b||"function"==b)}},849057,(a,b,c)=>{var d=a.r(912904),e=a.r(432836);b.exports=function(a){return"symbol"==typeof a||e(a)&&"[object Symbol]"==d(a)}},702063,(a,b,c)=>{var d=a.r(247663);b.exports=function(){return d.Date.now()}},292921,(a,b,c)=>{var d=a.r(647843),e=a.r(903275),f=a.r(849057),g=/^[-+]0x[0-9a-f]+$/i,h=/^0b[01]+$/i,i=/^0o[0-7]+$/i,j=parseInt;b.exports=function(a){if("number"==typeof a)return a;if(f(a))return 0/0;if(e(a)){var b="function"==typeof a.valueOf?a.valueOf():a;a=e(b)?b+"":b}if("string"!=typeof a)return 0===a?a:+a;a=d(a);var c=h.test(a);return c||i.test(a)?j(a.slice(2),c?2:8):g.test(a)?0/0:+a}}]);