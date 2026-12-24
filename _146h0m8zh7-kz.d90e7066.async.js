(()=>{"use strict";(globalThis.utooChunk_antd||(globalThis.utooChunk_antd=[])).push(["object"==typeof document?document.currentScript:void 0,997643,a=>{var b=a.i(640440);a.s(["f",()=>b.f])},172740,a=>{var b=a.i(391398),c=a.i(706439),d=a.i(582225),e=a.i(37271);let f={cn:{root:"根元素，包含最小宽度、高度、行高、垂直对齐、背景色、边框、圆角、光标样式、过渡动画、用户选择等开关容器的基础样式",content:"内容元素，包含块级显示、溢出隐藏、圆角、高度、内边距、过渡动画等开关内容区域的布局和样式",indicator:"指示器元素,包含绝对定位、宽度、高度、背景色、圆角、阴影、过渡动画等开关把手的样式和交互效果"},en:{root:"Root element with min-width, height, line-height, vertical alignment, background color, border, border radius, cursor style, transition animations, user selection and other basic switch container styles",content:"Content element with block display, overflow hidden, border radius, height, padding, transition animations and other switch content area layout and styles",indicator:"Indicator element with absolute positioning, width, height, background color, border radius, shadow, transition animations and other switch handle styles and interactive effects"}};a.s(["default",0,()=>{let[a]=(0,d.default)(f);return(0,b.jsx)(e.default,{componentName:"Switch",motion:!0,semantics:[{name:"root",desc:a.root,version:"6.0.0"},{name:"content",desc:a.content,version:"6.0.0"},{name:"indicator",desc:a.indicator,version:"6.3.0"}],children:(0,b.jsx)(c.f,{checkedChildren:"ON",unCheckedChildren:"OFF",defaultChecked:!0})})}])},142162,a=>{var b=a.i(391398),c=a.i(706439);let d=a=>{console.log(`switch to ${a}`)};a.s(["default",0,()=>(0,b.jsx)(c.f,{defaultChecked:!0,onChange:d})])},872331,a=>{var b=a.i(391398),c=a.i(606552),d=a.i(997643),e=a.i(706439);a.s(["default",0,()=>(0,b.jsx)(c.f,{theme:{components:{Switch:{trackHeight:14,trackMinWidth:32,colorPrimary:"rgb(25, 118, 210, 0.5)",trackPadding:-3,handleSize:20,handleBg:"rgb(25, 118, 210)",handleShadow:"rgba(0, 0, 0, 0.2) 0px 2px 1px -1px, rgba(0, 0, 0, 0.14) 0px 1px 1px 0px, rgba(0, 0, 0, 0.12) 0px 1px 3px 0px"}}},children:(0,b.jsx)(d.f,{children:(0,b.jsx)(e.f,{defaultChecked:!0})})})])},911182,a=>{var b=a.i(391398),c=a.i(191788),d=a.i(183668),e=a.i(997643),f=a.i(706439);a.s(["default",0,()=>{let[a,g]=(0,c.useState)(!0);return(0,b.jsxs)(e.f,{vertical:!0,children:[(0,b.jsx)(f.f,{disabled:a,defaultChecked:!0}),(0,b.jsx)(d.f,{type:"primary",onClick:()=>{g(!a)},children:"Toggle disabled"})]})}])},547651,a=>{var b=a.i(391398),c=a.i(706439);a.s(["default",0,()=>(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)(c.f,{loading:!0,defaultChecked:!0}),(0,b.jsx)("br",{}),(0,b.jsx)(c.f,{size:"small",loading:!0})]})])},530364,a=>{var b=a.i(391398),c=a.i(706439);a.s(["default",0,()=>(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)(c.f,{defaultChecked:!0}),(0,b.jsx)("br",{}),(0,b.jsx)(c.f,{size:"small",defaultChecked:!0})]})])},819823,a=>{var b=a.i(391398),c=a.i(504909),d=a.i(706439);let e=(0,a.i(827830).o)(a=>{let{cssVar:b,prefixCls:c,css:d}=a;return{root:d`
      width: 40px;
      background-color: ${b.colorPrimary};
    `,muiRoot:d`
      min-width: 32px;
      height: 14px;
      line-height: 14px;
      &&.${c}-switch-checked {
        background-color: rgba(25, 118, 210, 0.5);
        .${c}-switch-handle {
          inset-inline-start: calc(100% - 17px);
        }
      }
    `,muiIndicator:d`
      top: -3px;
      width: 20px;
      height: 20px;
      &&& {
        inset-inline-start: -3px;
      }
      &&&::before {
        background-color: rgb(25, 118, 210);
        border-radius: 999px;
        box-shadow:
          rgba(0, 0, 0, 0.2) 0 2px 1px -1px,
          rgba(0, 0, 0, 0.14) 0 1px 1px 0,
          rgba(0, 0, 0, 0.12) 0 1px 4px 0;
      }
    `}}),f={root:{backgroundColor:"#F5D2D2"}},g=a=>"medium"===a.props.size?{root:{backgroundColor:"#BDE3C3"}}:{};a.s(["default",0,()=>{let{styles:a}=e();return(0,b.jsxs)(c.f,{vertical:!0,align:"flex-start",justify:"flex-start",gap:"medium",children:[(0,b.jsx)(d.f,{size:"small",checkedChildren:"on",unCheckedChildren:"off",styles:f,classNames:{root:a.root}}),(0,b.jsx)(d.f,{size:"medium",checkedChildren:"on",unCheckedChildren:"off",styles:g,classNames:a}),(0,b.jsx)(d.f,{defaultChecked:!0,classNames:{root:a.muiRoot,indicator:a.muiIndicator}})]})}])},73118,a=>{var b=a.i(391398),c=a.i(228021),d=a.i(717718),e=a.i(95619),f=a.i(587834),g=a.i(504909),h=a.i(706439);a.s(["default",0,()=>(0,b.jsxs)(g.f,{gap:"medium",align:"flex-start",justify:"flex-start",vertical:!0,children:[(0,b.jsx)(h.f,{checkedChildren:"On",unCheckedChildren:"Off",defaultChecked:!0}),(0,b.jsx)(h.f,{checkedChildren:1,unCheckedChildren:0,defaultChecked:!0}),(0,b.jsx)(h.f,{defaultChecked:!0,checkedChildren:(0,b.jsx)(c.f,{}),unCheckedChildren:(0,b.jsx)(d.f,{})}),(0,b.jsx)(h.f,{defaultChecked:!0,checkedChildren:(0,b.jsxs)(g.f,{gap:4,justify:"flex-start",align:"center",children:[(0,b.jsx)(f.f,{}),"Happy"]}),unCheckedChildren:(0,b.jsxs)(g.f,{gap:4,justify:"flex-start",align:"center",children:[(0,b.jsx)(e.f,{}),"Sad"]})})]})])},706439,a=>{var b=a.i(248158);a.s(["f",()=>b.f])},717718,a=>{var b=a.i(449995);a.s(["f",()=>b.f])},95619,a=>{var b=a.i(192099);a.s(["f",()=>b.f])},587834,a=>{var b=a.i(800791);a.s(["f",()=>b.f])}]);})()