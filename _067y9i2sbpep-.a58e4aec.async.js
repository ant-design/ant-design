(()=>{"use strict";(globalThis.utooChunk_antd||(globalThis.utooChunk_antd=[])).push(["object"==typeof document?document.currentScript:void 0,342810,a=>{var b=a.i(391398),c=a.i(191788),d=a.i(952169),e=a.i(974398),f=a.i(827830),g=a.i(580372),h=a.i(926602);function i(){return(i=Object.assign.bind()).apply(this,arguments)}function j(a,b){return function(a){if(Array.isArray(a))return a}(a)||function(a,b){var c=null==a?null:"u">typeof Symbol&&a[Symbol.iterator]||a["@@iterator"];if(null!=c){var d,e,f,g,h=[],i=!0,j=!1;try{if(f=(c=c.call(a)).next,0===b){if(Object(c)!==c)return;i=!1}else for(;!(i=(d=f.call(c)).done)&&(h.push(d.value),h.length!==b);i=!0);}catch(a){j=!0,e=a}finally{try{if(!i&&null!=c.return&&(g=c.return(),Object(g)!==g))return}finally{if(j)throw e}}return h}}(a,b)||function(a,b){if(a){if("string"==typeof a)return k(a,b);var c=Object.prototype.toString.call(a).slice(8,-1);if("Object"===c&&a.constructor&&(c=a.constructor.name),"Map"===c||"Set"===c)return Array.from(a);if("Arguments"===c||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(c))return k(a,b)}}(a,b)||function(){throw TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.")}()}function k(a,b){(null==b||b>a.length)&&(b=a.length);for(var c=0,d=Array(b);c<b;c++)d[c]=a[c];return d}var l=function(a){var b=(0,c.useRef)(null),d=j((0,c.useState)(),2),e=d[0],f=d[1],h=j((0,c.useState)(a.initialValue),2),k=h[0],l=h[1];return(0,c.useEffect)(function(){var a,c=null==(a=b.current)?void 0:a.querySelector("pre");if(c){var d=c.querySelector(".line-cell"),e=window.getComputedStyle(c),g={fontSize:e.fontSize,fontFamily:e.fontFamily,lineHeight:e.lineHeight,padding:e.padding,margin:e.margin};d&&(g.paddingLeft=d.offsetLeft),f(g)}else console.warn("[dumi] pre element not found in SourceCode component, the SourceCodeEditor will be disabled, you can report an issue to dumi repository.")},[]),c.default.createElement("div",{className:"dumi-default-source-code-editor",ref:b},c.default.createElement(g.f,i({},a,{textarea:e&&c.default.createElement("textarea",{className:"dumi-default-source-code-editor-textarea",style:e,value:k,onChange:function(b){var c,d;l(b.target.value),null==(c=a.onChange)||c.call(a,b.target.value),null==(d=a.onTranspile)||d.call(a,{err:null,code:b.target.value})},onKeyDown:function(a){if("Tab"===a.key){a.preventDefault();var b=a.currentTarget,c=b.selectionStart,d=b.selectionEnd,e=b.value.substring(0,c),f=b.value.substring(d),g=2+c;l("".concat(e).concat("  ").concat(f)),setTimeout(function(){b.setSelectionRange(g,g)})}},autoComplete:"off",autoCorrect:"off",autoSave:"off",spellCheck:"false"}),extra:e&&a.extra}),k))},m=a.i(125308),n=a.i(38415),o=({error:a})=>{let{token:c}=n.f.useToken();return a?(0,b.jsx)(m.f,{banner:!0,type:"error",message:a.toString(),style:{color:c.colorError}}):null};let p=(0,f.l)(({cssVar:a,css:b})=>({editor:b`
      // override dumi editor styles
      .dumi-default-source-code-editor {
        .dumi-default-source-code {
          background: ${a.colorBgContainer};
          &-scroll-container {
            scrollbar-width: thin;
            scrollbar-gutter: stable;
          }
        }
        .dumi-default-source-code > pre,
        .dumi-default-source-code-scroll-content > pre,
        .dumi-default-source-code-editor-textarea {
          padding: ${a.paddingSM} ${a.padding};
        }

        .dumi-default-source-code > pre,
        .dumi-default-source-code-scroll-content > pre {
          font-size: ${a.fontSize};
          line-height: 2;
          font-family: 'Lucida Console', Consolas, Monaco, 'Andale Mono', 'Ubuntu Mono', monospace;
        }

        // disable dumi default copy button
        .dumi-default-source-code-copy {
          display: none;
        }

        &::after {
          border-radius: 0 !important;
        }

        &:hover:not(:focus-within) {
          &::after {
            box-shadow: 0 0 0 1px ${a.colorPrimaryBorderHover} inset;
          }
        }
      }
    `}));var q=a=>(0,b.jsxs)("div",{className:p.editor,children:[(0,b.jsx)(l,{lang:a.lang,initialValue:a.initialValue,onChange:a.onChange}),(0,b.jsx)(o,{error:a.error})]});let r=(0,f.o)(({cssVar:a,token:b,css:c})=>{let{antCls:d}=b;return{code:c`
      position: relative;
      margin-top: calc(-1 * ${a.margin});

      // 由 CodePreview 自己渲染复制按钮，并移除 dumi 源码块自带的复制按钮与语言标签
      .dumi-default-source-code-copy,
      .dumi-default-source-code-language {
        display: none;
      }
    `,copyButton:c`
      color: ${a.colorIcon};
      position: absolute;
      z-index: 2;
      top: 16px;
      inset-inline-end: ${a.padding};
      width: 32px;
      text-align: center;
      padding: 0;
    `,copyIcon:c`
      ${d}-typography-copy {
        position: relative;
        margin-inline-start: 0;

        // expand clickable area
        &::before {
          content: '';
          display: block;
          position: absolute;
          top: -5px;
          inset-inline-start: -9px;
          bottom: -5px;
          inset-inline-end: -9px;
        }
      }
      ${d}-typography-copy:not(${d}-typography-copy-success) {
        color: ${a.colorIcon};

        &:hover {
          color: ${a.colorIcon};
        }
      }
    `}}),s={tsx:"TypeScript",jsx:"JavaScript",style:"CSS"};a.s(["default",0,a=>{let{sourceCode:f="",jsxCode:i="",styleCode:j="",entryName:k,error:l,onSourceChange:m}=a,{codeType:n,setCodeType:o}=c.default.use(h.f),p=(0,c.useMemo)(()=>{let a={};return f&&(a.tsx=f.trim()),i&&(a.jsx=i.trim()),j&&(a.style=j.trim()),a},[f,i,j]),t=(0,c.useMemo)(()=>{let a=[];return p.tsx&&a.push("tsx"),p.jsx&&a.push("jsx"),p.style&&a.push("style"),a},[p]),{styles:u}=r(),v=(0,c.useMemo)(()=>t.map(a=>({label:s[a],key:a,children:(0,b.jsxs)("div",{className:u.code,children:["tsx"===a?(0,b.jsx)(q,{error:l,lang:a,initialValue:p[a]??"",onChange:a=>{m?.({[k]:a})}}):(0,b.jsx)(g.f,{lang:"style"===a?"css":"jsx",children:p[a]??""}),(0,b.jsx)("div",{className:u.copyButton,children:(0,b.jsx)(e.f.Text,{className:u.copyIcon,copyable:{text:p[a]}})})]})})),[k,l,t,p,u.code,u.copyButton,u.copyIcon]);return t.length?1===t.length?(0,b.jsx)(q,{error:l,lang:t[0],initialValue:p[t[0]]??"",onChange:a=>{m?.({[k]:a})}}):(0,b.jsx)(d.f,{centered:!0,className:"highlight",activeKey:n,onChange:o,items:v}):null}],342810)},952169,a=>{var b=a.i(826170);a.s(["f",()=>b.f])},974398,a=>{var b=a.i(570800);a.s(["f",()=>b.f])},439214,a=>{var b=a.i(191788),c={icon:{tag:"svg",attrs:{viewBox:"64 64 896 896",focusable:"false"},children:[{tag:"path",attrs:{d:"M482 152h60q8 0 8 8v704q0 8-8 8h-60q-8 0-8-8V160q0-8 8-8z"}},{tag:"path",attrs:{d:"M192 474h672q8 0 8 8v60q0 8-8 8H160q-8 0-8-8v-60q0-8 8-8z"}}]},name:"plus",theme:"outlined"},d=a.i(87027);function e(){return(e=Object.assign.bind()).apply(this,arguments)}let f=b.forwardRef((a,f)=>b.createElement(d.f,e({},a,{ref:f,icon:c})));a.s(["f",0,f],439214)}]);})()