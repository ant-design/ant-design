(()=>{"use strict";(globalThis.utooChunk_antd||(globalThis.utooChunk_antd=[])).push(["object"==typeof document?document.currentScript:void 0,196033,a=>{var b=a.i(391398),c=a.i(191788),d=a.i(218589),e=a.i(163952),f=a.i(473657),g=a.i(516644),g=g,h=a.i(342458),i=a.i(412353),i=i,j=a.i(371807),k=a.i(770042),l=a.i(265992),m=a.i(34938),m=m,n=a.i(248612),n=n,o=a.i(175128),o=o,p=a.i(534825),q=a.i(883376),r=a.i(177579),s=a.i(231372),t=a.i(435864),t=t,u=a.i(996791),v=a.i(528147),w=a.i(612518),x=a.i(183668),y=a.i(122381),z=a.i(844678),A=a.i(606552),B=a.i(504909),C=a.i(975278),D=a.i(57170),E=a.i(329282),F=a.i(69017),G=a.i(747319),H=a.i(183056),I=a.i(997643),J=a.i(724296),K=a.i(504595),L=a.i(290265),M=a.i(38415),N=a.i(974398),O=a.i(827830),P=a.i(270719),Q=a.i(56206),R=a.i(239090);let{Header:S,Content:T,Sider:U}=D.f,V=(0,O.l)(({cssVar:a,css:b,cx:c})=>{let d=b`
    overflow: hidden;
    background: rgba(240, 242, 245, 0.25);
    backdrop-filter: blur(50px);
    box-shadow: 0 2px 10px 2px rgba(0, 0, 0, 0.1);
    transition: all ${a.motionDurationSlow};
  `;return{demo:d,otherDemo:b`
      &.${c(d)} {
        backdrop-filter: blur(10px);
        background: rgba(247, 247, 247, 0.5);
      }
    `,darkDemo:b`
      &.${c(d)} {
        background: #000;
      }
    `,menu:b`
      margin-inline-start: auto;
    `,header:b`
      display: flex;
      align-items: center;
      border-bottom: 1px solid ${a.colorSplit};
      padding-inline: ${a.paddingLG} !important;
      height: calc(${a.controlHeightLG} * 1.2);
      line-height: calc(${a.controlHeightLG} * 1.2);
    `,headerDark:b`
      border-bottom-color: rgba(255, 255, 255, 0.1);
    `,avatar:b`
      width: 20px;
      height: 20px;
      border-radius: 100%;
      background-repeat: no-repeat;
      background-position: center;
      box-shadow: 0 0 2px rgba(0, 0, 0, 0.2);
    `,avatarDark:b`
      background-color: rgba(200, 200, 200, 0.3);
    `,logo:b`
      display: flex;
      align-items: center;
      column-gap: ${a.padding};

      h1 {
        font-weight: 400;
        font-size: ${a.fontSizeLG};
        line-height: 1.5;
      }
    `,logoImg:b`
      width: 30px;
      height: 30px;
      overflow: hidden;

      img {
        width: 30px;
        height: 30px;
        vertical-align: top;
      }
    `,transBg:b`
      background: transparent !important;
    `,dashboardShell:b`
      width: 100%;
      min-height: 480px;
      overflow: hidden;
      transition: all ${a.motionDurationSlow};

      .ant-card {
        height: 100%;
      }

      .ant-card-body {
        display: flex;
        flex-direction: column;
        height: 100%;
      }
    `,dashboardToolbar:b`
      margin-block-end: ${a.marginMD};
    `,dashboardTabs:b`
      padding: 3px;
      border-radius: 999px;

      .ant-segmented-item {
        min-width: 96px;
        border-radius: 999px;
        font-weight: 600;
      }

      .ant-segmented-thumb {
        border-radius: 999px;
      }
    `,dashboardStatValue:b`
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: ${a.marginSM};
    `,dashboardStatTrend:b`
      margin-inline-start: auto;
      border: 0;
      font-weight: 600;
    `,dashboardPanelTitle:b`
      margin: 0 !important;
    `,dashboardKpiGrid:b`
      margin-block-end: ${a.marginMD};
    `,dashboardTableCard:b`
      margin-block-start: ${a.marginMD};
    `,dashboardTableActions:b`
      margin-block: ${a.marginMD};
    `,dashboardEmployee:b`
      min-width: 0;
    `,dashboardEmployeeMeta:b`
      line-height: 1.3;
    `}}),W=[{key:"Design Values",label:"Design Values"},{key:"Global Styles",label:"Global Styles"},{key:"Themes",label:"Themes"},{key:"DesignPatterns",label:"Design Patterns"}],X=[{key:"Design",label:"Design",icon:(0,b.jsx)(o.f,{}),children:W},{key:"Development",label:"Development",icon:(0,b.jsx)(o.f,{})}],Y=[{title:"Revenue",value:228441,prefix:"US$",trend:3.3,status:"success"},{title:"Expenses",value:25108,prefix:"US$",trend:3.3,status:"error"},{title:"Sales",value:458,prefix:"",trend:3.3,status:"success"},{title:"Profit",value:203133,prefix:"US$",trend:4.1,status:"success"}],Z=[{key:"1",id:"#4586936",avatar:"linear-gradient(135deg, #69c0ff, #9254de)",email:"alex@acme.com",member:"Alex Turner",role:"Product Manager",type:"Employee"},{key:"2",id:"#4586937",avatar:"linear-gradient(135deg, #ffadd2, #eb2f96)",email:"emma@acme.com",member:"Emma Davis",role:"Senior Designer",type:"Employee"},{key:"3",id:"#4586933",avatar:"linear-gradient(135deg, #b5f5ec, #1677ff)",email:"john@acme.com",member:"John Smith",role:"Chief Technology Officer",type:"Employee"},{key:"4",id:"#4586932",avatar:"linear-gradient(135deg, #d3f261, #5cdbd3)",email:"kate@acme.com",member:"Kate Moore",role:"Chief Executive Officer",type:"Employee"}],$=[{title:"Worker ID",dataIndex:"id",width:150,render:a=>(0,b.jsx)(N.f.Text,{strong:!0,children:a})},{title:"Member",dataIndex:"member",render:(a,c)=>(0,b.jsxs)(B.f,{align:"center",gap:"middle",className:V.dashboardEmployee,children:[(0,b.jsx)(v.f,{size:40,style:{background:c.avatar}}),(0,b.jsxs)("div",{className:V.dashboardEmployeeMeta,children:[(0,b.jsx)(N.f.Text,{strong:!0,children:c.member}),(0,b.jsx)("br",{}),(0,b.jsx)(N.f.Text,{type:"secondary",children:c.email})]})]})},{title:"Role",dataIndex:"role"},{title:"Worker Type",dataIndex:"type",width:160},{title:"Actions",key:"actions",width:148,align:"right",render:()=>(0,b.jsxs)(I.f,{size:"small",children:[(0,b.jsx)(x.f,{shape:"circle",icon:(0,b.jsx)(m.f,{})}),(0,b.jsx)(x.f,{shape:"circle",icon:(0,b.jsx)(l.f,{})}),(0,b.jsx)(x.f,{danger:!0,shape:"circle",icon:(0,b.jsx)(j.f,{})})]})}],_=a=>{let{className:j,isDarkTheme:l,style:m,activeTheme:o}=a,{bgImgDark:v,icon:A="",name:O}=o||{},{token:_}=M.f.useToken(),aa=R.Z,ab=l||v,ac=ab?"dark":"light",ad=c.useMemo(()=>{let a=(0,P.L)(_.colorPrimary).toHsb();return a.b=Math.min(a.b,.7),(0,P.L)(a).toHexString()},[_.colorPrimary]);return(0,b.jsx)(u.f,{style:{width:"100%"},children:(0,b.jsx)("div",{className:(0,Q.clsx)(V.demo,j,{[V.otherDemo]:!ab&&aa!==R.Z&&V.otherDemo,[V.darkDemo]:ab}),style:m,children:(0,b.jsxs)(D.f,{children:[(0,b.jsxs)(S,{className:(0,Q.clsx)(V.header,ab&&V.headerDark),children:[(0,b.jsxs)("div",{className:V.logo,children:[(0,b.jsx)("div",{className:V.logoImg,children:(0,b.jsx)("img",{draggable:!1,src:"https://gw.alipayobjects.com/zos/rmsportal/KDpgvguMpGfqaHPjicRK.svg",style:{filter:aa===R.Z?void 0:function(a){let{r:b,g:c,b:e}=new d.FastColor(a).toRgb(),f=1e4*Math.max(b/255,c/255,e/255),g=(180*Math.atan2(Math.sqrt(3)*(c/255-e/255),b/255*2-c/255-e/255)/Math.PI+360)%360;return`invert(${b/255*100}%) sepia(100%) saturate(${f}%) hue-rotate(${g}deg)`}(ad)},alt:"antd logo"})}),(0,b.jsx)("h1",{children:"Ant Design"})]}),(0,b.jsxs)(B.f,{className:V.menu,gap:"middle",children:[(0,b.jsx)(g.f,{}),(0,b.jsx)(q.f,{}),"string"==typeof A?(0,b.jsx)("img",{className:V.avatar,src:A,alt:O,title:O,draggable:!1}):(0,b.jsx)(A,{className:V.avatar})]})]}),(0,b.jsxs)(D.f,{hasSider:!0,children:[(0,b.jsx)(U,{theme:ac,width:200,children:(0,b.jsx)(E.f,{mode:"inline",theme:ac,selectedKeys:["Themes"],openKeys:["Design"],style:{height:"100%",borderInlineEnd:0},items:X,expandIcon:!1})}),(0,b.jsxs)(D.f,{style:{padding:"0 24px 24px"},children:[(0,b.jsx)(w.f,{style:{margin:"16px 0"},items:[{title:(0,b.jsx)(p.f,{})},{title:"Design",menu:{items:W}},{title:"Themes"}]}),(0,b.jsx)(T,{children:(0,b.jsxs)("div",{className:V.dashboardShell,children:[(0,b.jsxs)(B.f,{className:V.dashboardToolbar,justify:"space-between",align:"center",wrap:!0,gap:"middle",children:[(0,b.jsx)(G.f,{className:V.dashboardTabs,defaultValue:"Overview",options:["Overview","Sales","Expenses"]}),(0,b.jsxs)(I.f,{children:[(0,b.jsx)(x.f,{shape:"circle",icon:(0,b.jsx)(r.f,{})}),(0,b.jsx)(H.f,{value:"monthly",style:{width:144},options:[{value:"monthly",label:(0,b.jsxs)(I.f,{size:6,children:[(0,b.jsx)(h.f,{}),"Monthly"]})}]}),(0,b.jsx)(x.f,{type:"primary",icon:(0,b.jsx)(k.f,{}),children:"Download"})]})]}),(0,b.jsx)(F.f,{gutter:[16,16],className:V.dashboardKpiGrid,children:Y.map(a=>(0,b.jsx)(z.f,{xs:24,sm:12,lg:6,children:(0,b.jsxs)(y.f,{children:[(0,b.jsx)(N.f.Text,{type:"secondary",children:a.title}),(0,b.jsxs)("div",{className:V.dashboardStatValue,children:[(0,b.jsx)(J.f,{value:a.value,formatter:b=>`${a.prefix??""}${Number(b).toLocaleString("en-US")}`}),(0,b.jsxs)(L.f,{className:V.dashboardStatTrend,color:a.status,icon:"success"===a.status?(0,b.jsx)(f.f,{}):(0,b.jsx)(e.f,{}),children:[a.trend,"%"]})]})]})},a.title))}),(0,b.jsxs)(y.f,{className:V.dashboardTableCard,title:(0,b.jsxs)(I.f,{children:[(0,b.jsx)(N.f.Title,{level:4,className:V.dashboardPanelTitle,children:"All Employees"}),(0,b.jsx)(L.f,{children:"32"})]}),extra:(0,b.jsx)(C.f,{prefix:(0,b.jsx)(s.f,{}),placeholder:"Search..."}),children:[(0,b.jsx)(B.f,{className:V.dashboardTableActions,justify:"space-between",align:"center",wrap:!0,gap:"middle",children:(0,b.jsxs)(I.f,{wrap:!0,children:[(0,b.jsx)(x.f,{icon:(0,b.jsx)(n.f,{}),children:"Filter"}),(0,b.jsx)(x.f,{icon:(0,b.jsx)(t.f,{}),children:"Sort"}),(0,b.jsx)(x.f,{icon:(0,b.jsx)(i.f,{}),children:"Columns"})]})}),(0,b.jsx)(K.f,{columns:$,dataSource:Z,pagination:!1,size:"middle",scroll:{x:900,y:220}})]})]})})]})]})]})})})},aa=a=>{let{className:d,config:e,style:f,activeTheme:g}=a,h=c.useMemo(()=>(function(a){if(!a)return{theme:{algorithm:M.f.defaultAlgorithm,inherit:!1}};let{theme:b,...c}=a;return{...c,theme:{...b,inherit:!1}}})(e),[e]),i=c.useMemo(()=>{let a=e?.theme?.algorithm;return(Array.isArray(a)?a:a?[a]:[]).includes(M.f.darkAlgorithm)},[e]);return(0,b.jsx)(A.f,{...h,children:(0,b.jsx)(_,{className:d,activeTheme:g,isDarkTheme:i,style:f})})};a.s(["ThemeDashboard",0,aa,"default",0,aa],196033)},612518,a=>{var b=a.i(409855);a.s(["f",()=>b.f])},57170,a=>{var b=a.i(149753);a.s(["f",()=>b.f])},329282,a=>{var b=a.i(95108);a.s(["f",()=>b.f])},724296,a=>{var b=a.i(891989);a.s(["f",()=>b.f])},504595,a=>{var b=a.i(833663);a.s(["f",()=>b.f])},163952,a=>{var b=a.i(549357);a.s(["f",()=>b.f])},473657,a=>{var b=a.i(654930);a.s(["f",()=>b.f])},342458,a=>{var b=a.i(65949);a.s(["f",()=>b.f])},371807,a=>{var b=a.i(193973);a.s(["f",()=>b.f])},770042,a=>{var b=a.i(198968);a.s(["f",()=>b.f])},534825,a=>{var b=a.i(962520);a.s(["f",()=>b.f])},883376,a=>{var b=a.i(513875);a.s(["f",()=>b.f])},177579,a=>{var b=a.i(545029);a.s(["f",()=>b.f])},231372,a=>{var b=a.i(690417);a.s(["f",()=>b.f])}]);})()