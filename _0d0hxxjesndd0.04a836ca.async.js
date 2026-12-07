(globalThis.utooChunk_antd||(globalThis.utooChunk_antd=[])).push(["object"==typeof document?document.currentScript:void 0,(()=>{"use strict";return[758035,a=>{var b=a.i(391398),c=a.i(191788),d=a.i(218589),e=a.i(831036);let f=(0,a.i(827830).o)(({css:a,cssVar:b,token:c})=>({codeSpan:a`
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
  `}));a.s(["f",0,a=>{let{styles:g,theme:h}=f(),{value:i,children:j,enablePopover:k}=a,l=c.useMemo(()=>new d.FastColor(i).toHexString(),[i]),m=(0,b.jsxs)("span",{className:g.codeSpan,children:[(0,b.jsx)("span",{className:g.dot,style:{backgroundColor:l}}),j??l]});return k&&(m=(0,b.jsx)(e.f,{destroyOnHidden:!0,placement:"left",content:(0,b.jsx)("div",{hidden:!0}),styles:{container:{backgroundColor:l,width:120,height:120,borderRadius:h.borderRadiusLG},root:{"--ant-tooltip-arrow-background-color":l}},children:m})),m}])},632086,750298,a=>{var b=a.i(391398),c=a.i(191788),d=a.i(504595),e=a.i(827830),f=a.i(964473),g=a.i(987058),h=a.i(464745),i=a.i(210336);function j(){var a,b,c=arguments.length>0&&void 0!==arguments[0]?arguments[0]:{},d=(0,f.f)((0,f.f)({},h.default),c.token),e=null!=(a=c.algorithm)?a:g.default,j=Array.isArray(e)?e.reduce(function(a,b){return b(d,a)},void 0):e(d),k=(0,f.f)((0,f.f)((0,f.f)({},j),c.components),{},{override:null!=(b=c.token)?b:{}});return(0,i.default)(k)}a.s(["f",0,j],750298);var k=a.i(582225),l=a.i(183668),m=a.i(504909),n=a.i(788296),o=a.i(974398),p=a.i(973322),q=a.i(38415),r=a=>{let{controls:[d,e,f,g],width:h=180,height:i=h}=a,{token:j}=q.f.useToken(),k=(a,b)=>"x"===b?a*h:i-a*i,l=h/5,m=(0,c.useId)();return(0,b.jsxs)("svg",{width:h,height:i,viewBox:`0 0 ${h} ${i}`,children:[(0,b.jsx)("title",{children:"Cubic Bezier Visualizer"}),(0,b.jsx)("rect",{width:"100%",height:"100%",fill:j.colorBgContainer}),(0,b.jsx)("pattern",{id:m,width:l,height:l,patternUnits:"userSpaceOnUse",children:(0,b.jsx)("path",{d:`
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
  `}));function A(){let[a]=(0,k.default)(y),{styles:c}=z();return[{title:a.token,key:"name",dataIndex:"name"},{title:a.description,key:"desc",dataIndex:"desc"},{title:a.type,key:"type",dataIndex:"type",render:(a,d)=>(0,b.jsx)("span",{className:c.codeSpan,children:d.type})},{title:a.value,key:"value",render:(a,c)=>"string"==typeof c.value&&(c.value.startsWith("#")||c.value.startsWith("rgb"))?(0,b.jsx)(v.f,{value:c.value,enablePopover:!0,children:c.value}):"string"==typeof c.value&&c.value.toLowerCase().trim().startsWith("cubic-bezier")?(0,b.jsx)(u,{value:c.value}):"string"!=typeof c.value?JSON.stringify(c.value):c.value}]}a.s(["U",0,({type:a})=>{let[,e]=(0,k.default)(y),f=A(),g=c.useMemo(()=>Object.entries(w.B.global).filter(([,b])=>b.source===a).map(([a,b])=>({name:a,desc:"cn"===e?b.desc:b.descEn,type:b.type,value:x[a]})),[a,e]);return(0,b.jsx)(d.f,{bordered:!0,rowKey:a=>a.name,dataSource:g,columns:f,pagination:!1})},"Y",0,A],632086)},417546,a=>{var b=a.i(418031),c=a.i(353250);let d=b.default,e=c.default;a.s(["A",0,e,"B",0,d])},831036,a=>{var b=a.i(849764);a.s(["f",()=>b.f])},504595,a=>{var b=a.i(833663);a.s(["f",()=>b.f])},974398,a=>{var b=a.i(570800);a.s(["f",()=>b.f])}]})(),571975,a=>{a.v(b=>Promise.all(["_1frrd_k3cnbh2.331bc83b.async.js","components_10o7cspsz80h-.95950dfb.async.js","components_steps_index_tsx_171tsfoap7040.e64996f8.async.js","components_image_index_tsx_00lvxwt7m-yrq.b92dff45.async.js","components_20levojyw_e--.7665698a.async.js","_0pi9m88hfsfa7.7705e13a.async.js","components_1rn0l4k6mot2l.4ec10336.async.js","components_upload_index_tsx_1nlcep_w4raaa.729f8abd.async.js","components_slider_index_tsx_0bsvldp-02ubj.15bacdb1.async.js","_14356hkgc171l.49efe3e2.async.js","_0mmpx9avu4qjg.04fb9688.async.js","node_modules_04vzgbemoevl-.33fe4aef.async.js","_1wu45i0t_ri9b.fa31c087.async.js","components_result_index_tsx_0zd8tfe47t_0h.0d480cf1.async.js","components_18tajy4i23e5i.9cdeba5f.async.js","_14hrnjm10yrjr.f43b385a.async.js","_1srn4z02l5a-8.4ab36b23.async.js","_009ckytbvmw2q.e7faccbb.async.js","_1t7b_j-3ua5r8.862411c9.async.js"].map(b=>a.l(b))).then(()=>b(130694)))}]);