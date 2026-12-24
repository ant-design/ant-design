(globalThis.utooChunk_antd||(globalThis.utooChunk_antd=[])).push(["object"==typeof document?document.currentScript:void 0,213275,a=>{"use strict";var b,c=a.i(391398),d=a.i(56206),e=a.i(494834);a.i(465038);var f=a.i(191788),g=a.i(606552),h=a.i(38415),i=a.i(385712),j=a.i(342824),k=a.i(64247),l=a.i(554054),m=a.i(898210),n=a.i(582225),o=a.i(270587),p=a.i(707065),q=a.i(827830);let r={1:"#fff",2:"#fafafa",3:"#f5f5f5",4:"#f0f0f0",5:"#d9d9d9",6:"#bfbfbf",7:"#8c8c8c",8:"#595959",9:"#434343",10:"#262626",11:"#1f1f1f",12:"#141414",13:"#000"};var s=()=>{let a=(0,q.i)(),b=(c,d=1)=>d<=10?`
.palette-${c}-${d} {
  background: ${a[`${c}-${d}`]};
}
${b(c,d+1)}
    `:"",d=(a=1)=>a<=13?`
.palette-gray-${a} {
  background: ${r[a]};
}
${d(a+1)}
    `:"";return(0,c.jsx)(p.B,{styles:p.m`
        .color-palettes {
          margin: 0 1%;

          &-dark {
            margin: 0;
            padding: 0 28px;
            background-color: #141414;

            .color-title {
              color: rgba(255, 255, 255, 0.85);
            }

            .color-description {
              color: rgba(255, 255, 255, 0.45);
            }

            .color-palette {
              margin: 45px 3.5% 45px 0;

              &:nth-of-type(3n) {
                margin-inline-end: 0;
              }

              .main-color-item {
                margin-inline-end: 0;

                &:hover {
                  margin-inline-end: -${a.paddingXS}px;
                }
              }
            }
          }
        }

        .color-palette {
          display: inline-block;
          width: 31%;
          margin: 45px 1%;

          &-pick {
            margin: 0 0 ${a.marginMD}px;
            font-size: ${a.fontSizeXL}px;
            text-align: center;
          }

          &-picker {
            margin: ${a.marginLG}px 0;

            &-value {
              position: relative;
              top: -3px;
              margin-inline-start: ${a.margin}px;
              font-size: ${a.fontSize}px;
              font-family: Consolas, sans-serif;
              .ant-row-rtl & {
                margin-inline-end: ${a.margin}px;
                margin-inline-start: 0;
              }
            }

            &-validation {
              position: relative;
              top: -3px;
              margin-inline-start: ${a.margin}px;
              color: ${a.colorError};
              font-size: ${a.fontSize}px;

              .ant-row-rtl & {
                margin-inline-end: ${a.margin}px;
                margin-inline-start: 0;
              }

              &-dark {
                margin-inline-start: 0;
              }
            }
          }
        }

        .main-color {
          ${b("blue")}
          ${b("purple")}
          ${b("cyan")}
          ${b("green")}
          ${b("magenta")}
          ${b("red")}
          ${b("volcano")}
          ${b("orange")}
          ${b("gold")}
          ${b("yellow")}
          ${b("lime")}
          ${b("geekblue")}
          ${d()}

  text-align: start;

          &-item {
            position: relative;
            height: 44px;
            margin-inline-end: ${a.marginXXS}px;
            padding: 0 ${a.paddingSM}px;
            font-size: ${a.fontSize}px;
            font-family: Consolas, sans-serif;
            line-height: 44px;
            cursor: pointer;
            transition: all ${a.motionDurationMid};

            &:first-child {
              border-radius: ${a.borderRadiusSM}px ${a.borderRadiusSM}px 0 0;
            }

            &:last-child {
              border-radius: 0 0 ${a.borderRadiusSM}px ${a.borderRadiusSM}px;
            }

            &:hover {
              margin-inline-end: -${a.marginXS}px;
              border-radius: 0 ${a.borderRadiusSM}px ${a.borderRadiusSM}px 0;
            }
          }

          &-item &-text {
            float: inline-start;
            transition: all ${a.motionDurationSlow};
          }

          &-item &-value {
            position: relative;
            inset-inline-start: ${a.marginXXS}px;
            float: inline-end;
            transform: scale(0.85);
            transform-origin: 100% 50%;
            opacity: 0;
            transition: all ${a.motionDurationSlow};
          }
        }

        .color-title {
          margin: 0 0 ${a.marginLG}px;
          color: #5c6b77;
          font-weight: 500;
          font-size: 22px;
          text-align: center;
          text-transform: capitalize;
        }

        .color-description {
          display: block;
          color: #777;
          font-weight: lighter;
          font-size: ${a.fontSize}px;
        }

        .main-color:hover {
          .main-color-value {
            inset-inline-start: 0;
            opacity: 0.7;
          }
        }

        .color-palette-horizontal {
          box-sizing: border-box;
          width: 100%;

          &-dark {
            height: 303px;
            padding: ${a.paddingXL}px ${a.paddingXL-4}px;
            background-color: #141414;

            .color-palette-picker {
              margin-bottom: 0;
            }

            .color-palette-pick {
              color: rgba(255, 255, 255, 0.65);
              text-align: start;

              &-hex {
                color: rgba(255, 255, 255, 0.65);
              }

              .ant-row-rtl & {
                direction: rtl;
              }
            }
          }

          .main-color {
            display: flex;

            &-item {
              position: relative;
              flex: 1;
              box-sizing: border-box;
              height: 86px;
              margin-inline-end: 0;
              padding: 37px 0 0;
              line-height: normal;
              text-align: center;
              border-radius: 0;

              .main-color-text {
                float: none;
              }

              &:hover {
                height: 96px;
                margin-top: -10px;
                border-radius: ${a.borderRadiusSM}px ${a.borderRadiusSM}px 0 0;
              }
            }

            &-value {
              position: absolute;
              bottom: 0;
              inset-inline-start: 0;
              width: 100%;
              text-align: center;
              transform-origin: unset;
            }

            &:hover {
              .main-color-item {
                padding-top: ${a.paddingXS}px;
              }

              .main-color-value {
                bottom: 8px;
                opacity: 0.7;
              }
            }
          }
        }
      `})},t=a.i(758776),u=()=>{let a=(0,q.i)(),{antCls:b,iconCls:d}=a;return(0,c.jsx)(p.B,{styles:p.m`
        .code-boxes-col-1-1 {
          width: 100%;
        }

        .code-boxes-col-2-1 {
          display: inline-block;
          vertical-align: top;
        }

        .code-box {
          position: relative;
          display: inline-block;
          width: calc(100% - ${2*a.lineWidth}px);
          margin: 0 0 ${a.margin}px;
          background-color: ${a.colorBgContainer};
          border: ${a.lineWidth}px ${a.lineType} ${a.colorSplit};
          border-radius: ${a.borderRadiusLG}px;
          transition: all ${a.motionDurationMid};
          box-sizing: content-box;

          &.code-box-simplify {
            border-radius: 0;
            margin-bottom: 0;

            .code-box-demo {
              padding: 0;
              border-bottom: 0;
            }
          }

          .code-box-title {
            &,
            a {
              color: ${a.colorText} !important;
              background: ${a.colorBgContainer};
            }
          }

          .code-box-demo {
            background-color: ${a.colorBgContainer};
            border-radius: ${a.borderRadiusLG}px ${a.borderRadiusLG}px 0 0;
            > .demo {
              overflow: auto;
            }
          }

          .markdown {
            pre {
              margin: 0.5em 0;
              padding: 6px 12px;
            }

            pre code {
              margin: 0;
              background: #f5f5f5;
            }
          }

          &:target {
            border: 1px solid ${a.colorPrimary};
          }

          &-title {
            position: absolute;
            top: -14px;
            padding: 1px 8px;
            color: #777;
            background: ${a.colorBgContainer};
            border-radius: ${a.borderRadius}px ${a.borderRadius}px 0 0;
            transition: background-color 0.4s;
            margin-inline-start: ${a.margin}px;

            a,
            a:hover {
              color: ${a.colorText};
              font-weight: 500;
              font-size: ${a.fontSize}px;
            }
          }

          &-description {
            padding: 18px 24px 12px;
          }

          a.edit-button {
            position: absolute;
            top: 7px;
            inset-inline-end: -16px;
            font-size: ${a.fontSizeSM}px;
            text-decoration: none;
            background: inherit;
            transform: scale(0.9);
            padding-inline-end: ${a.paddingXXS}px;

            ${d} {
              color: ${a.colorTextSecondary};
              transition: all ${a.motionDurationSlow};

              &:hover {
                color: ${a.colorText};
              }
            }

            ${b}-row${b}-row-rtl & {
              inset-inline-end: auto;
              inset-inline-start: -22px;
            }
          }

          &-demo {
            padding: 42px 24px 50px;
            color: ${a.colorText};
            border-bottom: 1px solid ${a.colorSplit};
          }

          iframe {
            width: 100%;
            border: 0;
          }

          &-meta {
            &.markdown {
              position: relative;
              width: 100%;
              font-size: ${a.fontSize}px;
              border-radius: 0 0 ${a.borderRadius}px ${a.borderRadius}px;
              transition: background-color 0.4s;
            }

            blockquote {
              line-height: 1.5;
            }

            h4,
            section& p {
              margin: 0;
            }

            > p {
              width: 100%;
              margin: 0.5em 0;
              font-size: ${a.fontSizeSM}px;
              word-break: break-word;
              padding-inline-end: 25px;
            }
          }

          &.expand &-meta {
            border-bottom: ${a.lineWidth}px dashed ${a.colorSplit};
            border-radius: 0;
          }

          .code-expand-icon {
            position: relative;
            width: 16px;
            height: 16px;
            cursor: pointer;
          }

          .highlight-wrapper {
            display: none;
            border-radius: 0 0 ${a.borderRadius}px ${a.borderRadius}px;

            &-expand {
              display: block;
            }
          }

          .highlight {
            position: relative;

            pre {
              margin: 0;
              padding: 0;
              background: ${a.colorBgContainer};
            }

            &:not(:first-child) {
              border-top: ${a.lineWidth}px dashed ${a.colorSplit};
            }
          }

          &-actions {
            display: flex;
            justify-content: center;
            padding: ${a.paddingSM}px 0;
            border-top: ${a.lineWidth}px dashed ${a.colorSplit};
            opacity: 0.7;
            transition: opacity ${a.motionDurationSlow};

            &:hover {
              opacity: 1;
            }
          }

          &-actions &-code-action {
            position: relative;
            display: flex;
            align-items: center;
            width: 16px;
            height: 16px;
            color: ${a.colorTextSecondary};
            cursor: pointer;
            transition: all 0.24s;

            &:hover {
              color: ${a.colorText};
            }

            ${d} {
              display: block;
            }
          }

          &-code-copy {
            width: 14px;
            height: 14px;
            font-size: ${a.fontSize}px;
            text-align: center;
            background: ${a.colorBgContainer};
            cursor: pointer;
            transition: transform 0.24s;

            &${d}-check {
              color: ${a.green6} !important;
              font-weight: bold;
            }
          }

          &-codepen {
            width: 14px;
            height: 14px;
            overflow: hidden;
            border: 0;
            cursor: pointer;
          }

          &-codeblock {
            width: 16px;
            height: 16px;
            overflow: hidden;
            border: 0;
            cursor: pointer;
            max-width: 100% !important;
          }

          &-codesandbox {
            width: 16px;
            height: 16px;
            overflow: hidden;
            border: 0;
            cursor: pointer;

            &:hover {
              opacity: 1;
            }
          }

          .highlight-wrapper:hover &-code-copy,
          .highlight-wrapper:hover &-codepen,
          .highlight-wrapper:hover &-codesandbox,
          .highlight-wrapper:hover &-riddle {
            opacity: 1;
          }

          pre {
            width: auto;
            margin: 0;

            code {
              background: ${a.colorBgContainer};
              border: none;
              box-shadow: unset;
              padding: ${a.paddingSM}px ${a.padding}px;
              font-size: ${a.fontSize}px;
            }
          }

          &-debug {
            border-color: ${a.purple3};
          }

          &-debug &-title a {
            color: ${a.purple6};
          }
        }

        .demo-wrapper {
          position: relative;
        }

        .all-code-box-controls {
          position: absolute;
          top: -32px;
          inset-inline-end: 0;
          display: flex;
          align-items: center;
          column-gap: ${a.marginXS}px;
        }

        ${b}-btn {
          &.icon-enabled {
            background-color: ${a.colorFillSecondary};
            opacity: 1;
            ${d} {
              color: ${a.colorTextBase};
              font-weight: bold;
            }
          }
        }

        ${b}-row-rtl {
          #tooltip-demo-placement,
          #popover-demo-placement,
          #popconfirm-demo-placement {
            .code-box-demo {
              direction: ltr;
            }
          }
        }
      `})},v=()=>{let a=(0,q.i)();return(0,c.jsx)(p.B,{styles:p.m`
        h1,
        h2,
        h3,
        h4,
        h5,
        h6 {
          > a[aria-hidden]:first-child {
            float: inline-start;
            width: 20px;
            padding-inline-end: ${a.paddingXXS}px;
            font-size: 0;
            line-height: inherit;
            text-align: end;
            padding-inline-end: ${a.paddingXXS}px;
            margin-inline-start: -${a.marginLG}px;

            [data-direction='rtl'] & {
              float: inline-end;
            }

            &:hover {
              border: 0;
            }

            > .icon-link::before {
              font-size: ${a.fontSizeXL}px;
              content: '#';
              color: ${a.colorTextSecondary};
              font-family: ${a.codeFamily};
            }
          }

          &:not(:hover) > a[aria-hidden]:first-child > .icon-link {
            visibility: hidden;
          }
        }
      `})},w=()=>{let a=(0,q.i)();return(0,c.jsx)(p.B,{styles:p.m`
        /**
* prism.js default theme for JavaScript, CSS and HTML
* Based on dabblet (http://dabblet.com)
* @author Lea Verou
*/

        pre code {
          display: block;
          padding: ${a.padding}px ${a.paddingXL}px;
          color: ${a.colorText};
          font-size: ${a.fontSize}px;
          font-family: 'Lucida Console', Consolas, Monaco, 'Andale Mono', 'Ubuntu Mono', monospace;
          line-height: 2;
          white-space: pre;
          background: ${a.colorBgContainer};
          border: 1px solid ${a.colorBorderSecondary};
          border-radius: ${a.borderRadius}px;
        }

        code[class*='language-'],
        pre[class*='language-'] {
          color: ${a.colorText};
          font-family: 'Lucida Console', Consolas, Monaco, 'Andale Mono', 'Ubuntu Mono', monospace;
          line-height: ${a.lineHeightLG};
          direction: ltr;
          white-space: pre;
          text-align: start;
          word-wrap: normal;
          word-break: normal;
          word-spacing: normal;
          tab-size: 4;
          hyphens: none;
          background: none;
        }

        code[class*='css'] {
          direction: ltr;
        }

        pre[class*='language-'] ::selection,
        code[class*='language-'] ::selection {
          text-shadow: none;
          background: #b3d4fc;
        }

        @media print {
          code[class*='language-'],
          pre[class*='language-'] {
            text-shadow: none;
          }
        }

        /* Code blocks */
        pre[class*='language-'] {
          margin: ${a.margin}px 0;
          padding: ${a.paddingSM}px ${a.paddingMD}px;
          overflow: auto;
        }

        :not(pre) > code[class*='language-'],
        pre[class*='language-'] {
          background: ${a.colorBgLayout};
        }

        /* Inline code */
        :not(pre) > code[class*='language-'] {
          padding: 0.1em;
          white-space: normal;
          border-radius: 0.3em;
        }

        .token.comment,
        .token.prolog,
        .token.doctype,
        .token.cdata {
          color: slategray;
        }

        .token.punctuation {
          color: #999;
        }

        .namespace {
          opacity: 0.7;
        }
      `})},x=a.i(218589),y=()=>{let a=(0,q.i)(),{antCls:b}=a,d=a.colorPrimary;return(0,c.jsx)(p.B,{styles:p.m`
        .markdown {
          color: ${a.colorText};
          font-size: ${a.fontSize}px;
          line-height: 2;
        }

        .highlight {
          line-height: 1.5;
        }

        .markdown img {
          max-width: calc(100% - 32px);
          max-height: 100%;
          display: inline;
        }

        .markdown > a > img,
        .markdown > img {
          display: block;
          margin: 0 auto;
        }

        .markdown p > img,
        .markdown li > img {
          margin: 34px auto;
          box-shadow: 0 8px 20px rgba(143, 168, 191, 0.35);
          display: block;
        }

        .markdown p > img.markdown-inline-image {
          margin: 0;
          box-shadow: none;
        }

        .markdown h1 {
          margin-top: ${a.marginXS}px;
          margin-bottom: ${a.marginMD}px;
          color: ${a.colorTextHeading};
          font-weight: 500;
          font-size: 30px;
          font-family: Avenir, ${a.fontFamily}, sans-serif;
          line-height: 38px;

          .subtitle {
            margin-inline-start: ${a.marginSM}px;
          }
        }

        .markdown h2 {
          font-size: 24px;
          line-height: 32px;
        }

        .markdown h2,
        .markdown h3,
        .markdown h4,
        .markdown h5,
        .markdown h6 {
          clear: both;
          margin: 1.6em 0 0.6em;
          color: ${a.colorTextHeading};
          font-weight: 500;
          font-family: Avenir, ${a.fontFamily}, sans-serif;
        }

        .markdown h3 {
          font-size: 18px;
        }

        .markdown h4 {
          font-size: ${a.fontSizeLG}px;
        }

        .markdown h5 {
          font-size: ${a.fontSize}px;
        }

        .markdown h6 {
          font-size: ${a.fontSizeSM}px;
        }

        .markdown hr {
          clear: both;
          height: 1px;
          margin: ${a.marginLG}px 0;
          background: ${a.colorSplit};
          border: 0;
        }

        .markdown p,
        .markdown pre {
          margin: 1em 0;
          text-align: start;
          ${b}-row-rtl & {
            direction: rtl;
          }
        }

        .markdown ul > li,
        .markdown ol > li {
          padding-inline-start: ${a.paddingXXS}px;
          margin-inline-start: ${a.marginMD}px;
          > p {
            margin: 0.2em 0;
          }
          &:empty {
            display: none;
          }
        }

        .markdown ul > li {
          list-style-type: circle;
        }

        .markdown ol > li {
          list-style-type: decimal;
        }

        .markdown code {
          margin: 0 1px;
          padding: 0.2em 0.4em;
          font-size: 0.9em;
          background: ${a.siteMarkdownCodeBg};
          border: 1px solid ${a.colorSplit};
          border-radius: ${a.borderRadiusSM}px;
        }

        .markdown pre {
          font-family: ${a.codeFamily};
          background: ${a.siteMarkdownCodeBg};
          border-radius: ${a.borderRadius}px;
        }

        .markdown pre code {
          margin: 0;
          padding: 0;
          overflow: auto;
          color: ${a.colorText};
          font-size: ${Math.max(a.fontSize-1,12)}px;
          direction: ltr;
          text-align: start;
          background-color: ${a.colorBgLayout};
          border: none;
        }

        .markdown strong,
        .markdown b {
          font-weight: 500;
        }

        .markdown .dumi-default-source-code {
          margin: 1em 0;
          background-color: ${a.siteMarkdownCodeBg};
          border-radius: ${a.borderRadius}px;
          > pre.prism-code {
            scrollbar-width: thin;
            scrollbar-gutter: stable;
            padding: ${a.paddingSM}px ${a.paddingMD}px;
            font-size: ${a.fontSize}px;
            line-height: 2;
          }
        }

        [data-prefers-color='dark'] {
          .markdown .dumi-default-source-code {
            background-color: ${a.siteMarkdownCodeBgDark};
          }
        }

        .pic-plus {
          & > * {
            display: inline-block !important;
            vertical-align: middle;
          }
          span {
            margin: 0 ${a.marginMD}px;
            color: #aaa;
            font-size: 30px;
            user-select: none;
          }
        }

        .markdown table td > a:not(:last-child) {
          margin-inline-end: 0 !important;

          &::after {
            position: relative !important;
          }
        }

        .markdown blockquote {
          margin: 1em 0;
          padding-inline-start: 0.8em;
          color: ${a.colorTextSecondary};
          font-size: 90%;
          border-inline-start: 4px solid ${a.colorSplit};

          .rtl & {
            padding-inline-end: 0.8em;
            padding-inline-start: 0;
            border-inline-end: 4px solid ${a.colorSplit};
            border-inline-start: none;
          }
        }

        .markdown blockquote p {
          margin: 0;
        }

        .markdown .anchor {
          margin-inline-start: ${a.marginXS}px;
          opacity: 0;
          transition: opacity ${a.motionDurationSlow};

          .rtl & {
            margin-inline-end: ${a.marginXS}px;
            margin-inline-start: 0;
          }
        }

        .markdown .waiting {
          color: #ccc;
          cursor: not-allowed;
        }

        .markdown a.edit-button {
          display: inline-block;
          margin-inline-start: ${a.marginXS}px;
          text-decoration: none;

          .rtl & {
            margin-inline-end: ${a.marginXS}px;
            margin-inline-start: 0;
            transform: rotateY(180deg);
          }

          ${b}icon {
            display: block;
            color: ${a.colorTextSecondary};
            font-size: ${a.fontSizeLG}px;
            transition: all ${a.motionDurationSlow};

            &:hover {
              color: ${a.colorText};
            }
          }
        }

        .markdown h1:hover .anchor,
        .markdown h2:hover .anchor,
        .markdown h3:hover .anchor,
        .markdown h4:hover .anchor,
        .markdown h5:hover .anchor,
        .markdown h6:hover .anchor {
          display: inline-block;
          opacity: 1;
        }

        .markdown > br,
        .markdown > p > br {
          clear: both;
        }

        .markdown .dumi-default-table {
          &-content {
            scrollbar-width: thin;
            scrollbar-gutter: stable;
          }
          table {
            margin: 0;
            overflow-x: auto;
            overflow-y: hidden;
            direction: ltr;
            empty-cells: show;
            border: 1px solid ${a.colorSplit};
            border-collapse: collapse;
            border-spacing: 0;

            th,
            td {
              padding: ${a.paddingSM}px ${a.paddingLG}px;
              text-align: start;
              border: 1px solid ${a.colorSplit};

              &:first-child {
                border-inline-start: 1px solid ${a.colorSplit};
              }

              &:last-child {
                border-inline-end: 1px solid ${a.colorSplit};
              }

              img {
                max-width: unset;
              }
            }

            th {
              color: #5c6b77;
              font-weight: 500;
              white-space: nowrap;
              background: rgba(0, 0, 0, 0.02);
              border-width: 1px 1px 2px;
            }

            tbody tr {
              transition: all ${a.motionDurationSlow};

              &:hover {
                background: rgba(60, 90, 100, 0.04);
              }
            }
          }

          table.component-api-table {
            margin: 0;
            overflow-x: auto;
            overflow-y: hidden;
            font-size: ${Math.max(a.fontSize-1,12)}px;
            font-family: ${a.codeFamily};
            line-height: ${a.lineHeight};
            border: 1px solid ${a.colorSplit};
            border-width: 0 1px;

            th {
              border-width: 1px 0 2px;
            }

            td {
              border-width: 1px 0;
              &:first-child {
                width: 18%;
                min-width: 58px;
                color: ${a.colorText};
                font-weight: ${a.fontWeightStrong};
                white-space: nowrap;
              }

              &:nth-child(2) {
                min-width: 160px;
              }

              &:nth-child(3) {
                width: 22%;
                color: ${a.magenta7};
                font-size: ${Math.max(a.fontSize-1,12)}px;
              }

              &:nth-child(4) {
                width: 15%;
                font-size: ${Math.max(a.fontSize-1,12)}px;
              }

              &:nth-child(5) {
                width: 8%;
                font-size: ${Math.max(a.fontSize-1,12)}px;
              }

              &:nth-last-child(3):first-child {
                width: 38%;
              }

              &:nth-last-child(3):first-child ~ td:nth-last-child(2) {
                width: 70%;
              }
            }
          }

          /*
              Api 表中某些属性用 del 标记，表示已废弃（但仍期望给开发者一个过渡期)用 css 标记出来。仅此而已。
              有更多看法？移步讨论区: https://github.com/ant-design/ant-design/discussions/51298
            */
          tr:has(td:first-child > del) {
            color: ${a.colorWarning} !important;
            background-color: ${a.colorWarningBg} !important;
            display: var(--antd-site-api-deprecated-display, none);

            del {
              color: ${a.colorWarning};
            }

            &:hover del {
              text-decoration: none;
            }
          }
        }

        .grid-demo,
        [id^='grid-demo-'] {
          ${b}-row > div,
            .code-box-demo ${b}-row > div {
            min-height: 30px;
            margin-top: ${a.marginXS}px;
            margin-bottom: ${a.marginXS}px;
            color: #fff;
            text-align: center;
            border-radius: 0;
          }

          .code-box-demo ${b}-row > div:not(.gutter-row) {
            padding: ${a.padding}px 0;
            background: ${d};

            &:nth-child(2n + 1) {
              background: ${new x.FastColor(d).setA(.75).toHexString()};
            }
          }

          ${b}-row .demo-col,
            .code-box-demo ${b}-row .demo-col {
            margin-top: 0;
            margin-bottom: 0;
            padding: 30px 0;
            color: ${a.colorWhite};
            font-size: 18px;
            text-align: center;
            border: none;
          }

          ${b}-row .demo-col-1 {
            background: ${new x.FastColor(d).setA(.75).toHexString()};
          }

          ${b}-row .demo-col-2,
            .code-box-demo ${b}-row .demo-col-2 {
            background: ${new x.FastColor(d).setA(.75).toHexString()};
          }

          ${b}-row .demo-col-3,
            .code-box-demo ${b}-row .demo-col-3 {
            color: #999;
            background: rgba(255, 255, 255, 0.2);
          }

          ${b}-row .demo-col-4,
            .code-box-demo ${b}-row .demo-col-4 {
            background: ${new x.FastColor(d).setA(.6).toHexString()};
          }

          ${b}-row .demo-col-5,
            .code-box-demo ${b}-row .demo-col-5 {
            color: #999;
            background: rgba(255, 255, 255, 0.2);
          }

          .code-box-demo .height-100 {
            height: 100px;
            line-height: 100px;
          }

          .code-box-demo .height-50 {
            height: 50px;
            line-height: 50px;
          }

          .code-box-demo .height-120 {
            height: 120px;
            line-height: 120px;
          }

          .code-box-demo .height-80 {
            height: 80px;
            line-height: 80px;
          }
        }

        [id='grid-demo-playground'],
        [id='grid-demo-gutter'] {
          > .code-box-demo ${b}-row > div {
            margin-top: 0;
            margin-bottom: 0;
          }
        }
      `})},z=()=>{let a=(0,q.i)();return(0,c.jsx)(p.B,{styles:p.m`
        #nprogress {
          .bar {
            background: ${a.colorPrimary};
          }

          .peg {
            box-shadow:
              0 0 10px ${a.colorPrimary},
              0 0 5px ${a.colorPrimary};
          }

          .spinner-icon {
            border-top-color: ${a.colorPrimary};
            border-inline-start-color: ${a.colorPrimary};
          }
        }
      `})},A=()=>{let a=(0,q.i)();return(0,c.jsx)(p.B,{styles:p.m`
        .preview-image-boxes {
          display: flex;
          float: inline-end;
          clear: both;
          width: 496px;
          margin: 0 0 70px 64px;

          &-with-carousel {
            width: 420px;

            .preview-image-box img {
              padding: 0;
            }
          }

          .ant-row-rtl & {
            float: inline-start;
            margin: 0 64px 70px 0;
          }
        }

        .preview-image-boxes + .preview-image-boxes {
          margin-top: -35px;
        }

        .preview-image-box {
          float: inline-start;
          width: 100%;
        }

        .preview-image-box + .preview-image-box {
          margin-inline-start: ${a.marginLG}px;

          .ant-row-rtl & {
            margin-inline-end: ${a.marginLG}px;
            margin-inline-start: 0;
          }
        }

        .preview-image-wrapper {
          position: relative;
          display: inline-block;
          width: 100%;
          padding: ${a.padding}px;
          text-align: center;
          background: #f2f4f5;
          box-sizing: border-box;
        }

        .preview-image-wrapper.video {
          display: block;
          padding: 0;
          background: 0;
        }

        .preview-image-wrapper video {
          display: block;
          width: 100%;

          + svg {
            position: absolute;
            top: 0;
            inset-inline-start: 0;
          }
        }

        .preview-image-wrapper.good::after {
          position: absolute;
          bottom: 0;
          inset-inline-start: 0;
          display: block;
          width: 100%;
          height: 3px;
          background: ${a.colorPrimary};
          content: '';
        }

        .preview-image-wrapper.bad::after {
          position: absolute;
          bottom: 0;
          inset-inline-start: 0;
          display: block;
          width: 100%;
          height: 3px;
          background: ${a.colorError};
          content: '';
        }

        .preview-image-title {
          margin-top: ${a.marginMD}px;
          color: ${a.colorText};
          font-size: ${a.fontSizeSM}px;
        }

        .preview-image-description {
          margin-top: 2px;
          color: ${a.colorTextSecondary};
          font-size: ${a.fontSizeSM}px;
          line-height: 1.5;
        }

        .preview-image-description hr {
          margin: 2px 0;
          background: none;
          border: 0;
        }

        .preview-image-box img {
          box-sizing: border-box;
          max-width: 100%;
          padding: ${a.paddingSM}px;
          background: ${a.colorBgContainer};
          border-radius: ${a.borderRadius}px;
          cursor: pointer;
          transition: all ${a.motionDurationSlow};

          &.no-padding {
            padding: 0;
            background: none;
          }
        }

        .preview-image-boxes.preview-image-boxes-with-carousel img {
          padding: 0;
          box-shadow:
            0 1px 0 0 #ddd,
            0 3px 0 0 ${a.colorBgContainer},
            0 4px 0 0 #ddd,
            0 6px 0 0 ${a.colorBgContainer},
            0 7px 0 0 #ddd;
        }

        .preview-image-box img:hover {
          box-shadow: 1px 1px 6px rgba(0, 0, 0, 0.3);
        }

        .transition-video-player,
        .motion-video-min {
          float: inline-end;
          width: 600px;
          padding: 0 0 70px 20px;

          .preview-image-wrapper {
            padding: 0;
          }

          .ant-row-rtl & {
            float: inline-start;
          }
        }

        .motion-video-min {
          width: 390px;
        }

        .motion-principle-wrapper {
          width: 100%;
          max-width: 900px;
          margin: ${a.marginXXL}px 0 ${a.marginLG}px;
        }

        .principle-wrapper {
          width: 100%;

          .principle {
            display: inline-block;
            box-sizing: border-box;
            width: 100%;
            min-height: 180px;
            margin-inline-end: 12.5%;
            margin-bottom: ${a.marginLG}px;
            padding: ${a.paddingLG}px;
            font-size: 24px;
            text-align: center;
            border: 1px solid #e8e8e8;
            border-radius: ${a.borderRadiusSM}px;

            &:last-child {
              margin-inline-end: 0;
            }

            h4 {
              margin: ${a.margin}px 0 ${a.marginXS}px;
            }

            p {
              font-size: ${a.fontSizeSM}px;
              line-height: 24px;
            }
          }
        }
      `})},B=()=>{let a=(0,q.i)();return(0,c.jsx)(p.B,{styles:p.m`
        html {
          direction: initial;

          &.rtl {
            direction: rtl;
          }
        }

        body {
          overflow-x: hidden;
          scrollbar-width: thin;
          color: ${a.colorText};
          font-size: ${a.fontSize}px;
          font-family: ${a.fontFamily};
          line-height: ${a.lineHeight};
          background: ${a.colorBgContainer};
          transition: background-color 1s cubic-bezier(0.075, 0.82, 0.165, 1);
        }
      `})},C=()=>{let a=(0,q.i)();return(0,c.jsx)(p.B,{styles:p.m`
        .nav-phone-icon {
          position: absolute;
          bottom: 17px;
          inset-inline-end: 30px;
          z-index: 1;
          display: none;
          width: 16px;
          height: 22px;
          cursor: pointer;
        }

        @media only screen and (max-width: ${a.screenLG}px) {
          .code-boxes-col-2-1,
          .code-boxes-col-1-1 {
            float: none;
            width: 100%;
            max-width: unset;
          }

          .code-box-demo,
          ${a.antCls}-table-content {
            overflow-x: auto;
          }
        }

        @media only screen and (max-width: 767.99px) {
          .preview-image-boxes {
            float: none;
            width: 100%;
            margin: 0 !important;
          }

          .preview-image-box {
            width: 100%;
            margin: 10px 0;
            padding: 0;
          }

          .image-wrapper {
            display: none;
          }

          div.version {
            display: block;
            margin: 29px auto 16px;
          }

          .toc {
            display: none;
          }

          .nav-phone-icon {
            display: block;
          }

          .main {
            height: calc(100% - 86px);
          }

          .aside-container {
            float: none;
            width: auto;
            padding-bottom: 30px;
            border-inline-end: 0;
          }

          .ant-row-rtl {
            margin-inline-end: 0;
            margin-inline-start: 0;
            padding-inline-end: ${a.padding}px;
            padding-inline-start: ${a.padding}px;

            > .markdown > * {
              width: 100% !important;
            }
          }

          .main-wrapper {
            width: 100%;
            margin: 0;
            border-radius: 0;
          }

          .prev-next-nav {
            width: calc(100% - 32px);
            margin-inline-start: ${a.margin}px;
            .ant-row-rtl & {
              margin-inline-end: ${a.margin}px;
              margin-inline-start: 64px;
            }
          }

          .drawer {
            .ant-menu-inline .ant-menu-item::after,
            .ant-menu-vertical .ant-menu-item::after {
              inset-inline-end: auto;
              inset-inline-start: 0;
            }
          }

          /** home 区块 **/
          .home-page-wrapper {
            .page {
              h2 {
                margin: 80px auto 64px;
              }
            }

            .parallax-bg {
              display: none;
            }
          }

          .banner {
            display: block;
            height: 632px;

            &-bg-wrapper {
              display: none;
            }

            .img-wrapper,
            .text-wrapper {
              display: inline-block;
              width: 100%;
              min-width: unset;
              max-width: unset;
              margin: auto;
              text-align: center;
            }

            .img-wrapper {
              position: initial;
              margin-top: ${a.marginMD}px;
              text-align: center;

              svg {
                width: 100%;
                max-width: 260px;
                height: auto;
                margin: 0 auto;
              }
            }

            .text-wrapper {
              min-height: 200px;
              margin-top: ${a.marginXL}px;
              padding: 0;

              h1 {
                display: none;
              }

              p {
                color: #314659;
                font-size: ${a.fontSize}px;
                line-height: 28px;
              }

              .banner-btns {
                display: block;
                min-width: 100%;
                white-space: nowrap;
                text-align: center;

                .banner-btn {
                  padding: 0 ${a.paddingMD}px;
                  font-size: ${a.fontSize}px;
                }
              }

              .banner-promote {
                min-width: 100%;
                margin-top: ${a.marginXL}px;

                .ant-divider {
                  display: none;
                }

                a {
                  font-size: ${a.fontSize}px;
                  white-space: nowrap;

                  img {
                    width: 20px;
                  }
                }
              }
            }
          }

          .page1 {
            min-height: 1300px;

            .ant-row {
              margin: 24px auto 64px;
              > div {
                margin-bottom: 48px;
              }
            }
          }

          .page2 {
            min-height: 840px;
            background: ${a.colorBgContainer};

            &-content {
              box-shadow: none;
            }

            &-components {
              display: none;
            }

            &-product {
              min-height: auto;
              padding: 0 ${a.padding}px;

              .product-block {
                margin-bottom: 34px;
                padding-bottom: 35px;
                border-bottom: 1px solid ${a.colorSplit};

                &:last-child {
                  margin-bottom: ${a.marginXL}px;
                  border-bottom: none;

                  .block-text-wrapper {
                    height: auto;
                  }
                }

                .block-image-wrapper {
                  height: 88px;

                  img {
                    height: 100%;
                  }
                }

                .block-text-wrapper {
                  padding-bottom: 0;
                  border-bottom: none;

                  h4 {
                    margin-bottom: ${a.marginXXS}px;
                    font-size: 18px;
                    line-height: 24px;
                  }

                  p {
                    margin-bottom: ${a.marginXS}px;
                    font-size: ${a.fontSizeSM}px;
                    line-height: 20px;
                  }

                  a {
                    line-height: 20px;
                  }

                  .components-button-wrapper {
                    margin-top: ${a.margin}px;
                    font-size: ${a.fontSizeSM}px;

                    a {
                      display: block;
                    }
                  }

                  a.more-mobile-react,
                  a.more-mobile-angular {
                    margin-top: 0;
                    color: ${a.colorLink};
                  }

                  a.more-mobile-react:hover,
                  a.more-mobile-angular:hover {
                    color: #40a9ff;
                  }
                }
              }
            }
          }

          .page3 {
            min-height: 688px;
            background-image: url('https://gw.alipayobjects.com/zos/rmsportal/qICoJIqqQRMeRGhPHBBS.svg');
            background-repeat: no-repeat;
            background-size: cover;
            .ant-row {
              margin: 0 ${a.marginXS}px;
            }

            .page3-block {
              margin-bottom: ${a.marginXL}px;
              padding: ${a.paddingLG}px;
              background: ${a.colorBgContainer};
              border-radius: ${a.borderRadiusSM}px;
              box-shadow: 0 8px 16px rgba(174, 185, 193, 0.3);

              &:nth-child(2) {
                .page3-img-wrapper img {
                  display: block;
                  width: 70%;
                  margin: auto;
                }
              }

              p {
                font-size: ${a.fontSizeSM}px;
              }

              .page3-img-wrapper {
                width: 20%;

                img {
                  width: 100%;
                }
              }

              .page3-text-wrapper {
                width: 80%;
                max-width: initial;
                margin: 0;
                padding-inline-start: ${a.padding}px;
              }
            }
          }
        }
      `})};let D="dumi-default-";var E=()=>{let a=(0,q.i)();return(0,c.jsx)(p.B,{styles:p.m`
        html {
          .${D}search-bar {
            &-input {
              color: ${a.colorText};
              background: ${a.colorBgContainer};
              &:focus {
                background: ${a.colorBgContainer};
              }
              &::placeholder {
                color: ${a.colorTextPlaceholder} !important;
              }
            }
          }
          .${D}search-popover {
            background-color: ${a.colorBgElevated} !important;
            &::before {
              border-bottom-color: ${a.colorBgElevated} !important;
            }
          }
          .${D}search-result {
            dl {
              dt {
                background-color: ${a.controlItemBgActive} !important;
              }
              dd {
                a {
                  &:hover {
                    background-color: ${a.controlItemBgHover};
                    h4,
                    p {
                      color: ${a.colorText} !important;
                    }
                    svg {
                      fill: ${a.colorText} !important;
                    }
                  }
                }
              }
            }
          }
        }
      `})},F=()=>{let a=(0,q.i)();return(0,c.jsx)(p.B,{styles:p.m`
        .design-inline-cards {
          display: flex;
          margin: 0 -${a.marginMD}px;
        }
        .design-inline-cards > * {
          flex: 10%;
          margin: 0 ${a.marginMD}px;
        }
        .design-inline-cards img {
          width: 100%;
          max-width: 100%;
        }
        .design-inline-cards h4 {
          margin-bottom: 0;
        }
      `})},G=()=>(0,c.jsxs)(c.Fragment,{children:[(0,c.jsx)(B,{}),(0,c.jsx)(t.f,{}),(0,c.jsx)(y,{}),(0,c.jsx)(w,{}),(0,c.jsx)(u,{}),(0,c.jsx)(C,{}),(0,c.jsx)(z,{}),(0,c.jsx)(A,{}),(0,c.jsx)(F,{}),(0,c.jsx)(s,{}),(0,c.jsx)(v,{}),(0,c.jsx)(E,{})]}),H=a.i(183668),I=a.i(504909),J=a.i(222424),K=a.i(340242),L=a.i(729946);let M=f.default.lazy(()=>a.A(902780)),[N]=K.f.split("."),O=`antd${N}-version-upgrade-notify`,P=new Date("2026/02/01").getTime(),Q={cn:{title:"Ant Design 6.0 现已发布  🎉",releasePost:"发布公告 🚀",fullChangelog:"完整更新日志 📝"},en:{title:"Ant Design 6.0 has been released  🎉",releasePost:"Release Post 🚀",fullChangelog:"Full Changelog 📝"}};var R=()=>{let[a,b]=(0,n.default)(Q),{pathname:d}=(0,k._)(),[e,g]=f.default.useState(!1),h="cn"===b||L.z(d);function i(){localStorage.setItem(O,Date.now().toString()),g(!1)}f.default.useEffect(()=>{let a=localStorage.getItem(O);if(!(Date.now()>P)&&!a){let a=setTimeout(()=>{g(!0)},1e3);return()=>{clearTimeout(a)}}},[]);let j=L.V("/changelog",h).pathname,l=`https://github.com/ant-design/ant-design/issues/${h?"55805":"55804"}`;return(0,c.jsx)(J.f,{title:a.title,open:e,width:"min(90vw, 800px)",centered:!0,onCancel:i,styles:{body:{padding:0}},footer:()=>(0,c.jsxs)(I.f,{align:"center",gap:"middle",justify:"flex-end",children:[(0,c.jsx)(H.f,{href:j,onClick:i,children:a.fullChangelog}),(0,c.jsx)(H.f,{color:"primary",variant:"solid",href:l,target:"_blank",onClick:i,children:a.releasePost})]}),children:e&&(0,c.jsx)(f.default.Suspense,{fallback:null,children:(0,c.jsx)(M,{})})})},S=a.i(575796),S=S,T=a.i(774678),T=T,U=a.i(125308),V=a.i(844678),W=a.i(831036),X=a.i(69017),Y=a.i(183056),Z=a.i(788296),$=Object.defineProperty,_=Object.getOwnPropertySymbols,aa=Object.prototype.hasOwnProperty,ab=Object.prototype.propertyIsEnumerable,ac=(a,b,c)=>b in a?$(a,b,{enumerable:!0,configurable:!0,writable:!0,value:c}):a[b]=c;let ad=a=>f.createElement("svg",((a,b)=>{for(var c in b||(b={}))aa.call(b,c)&&ac(a,c,b[c]);if(_)for(var c of _(b))ab.call(b,c)&&ac(a,c,b[c]);return a})({viewBox:"64 64 896 896"},a),f.createElement("path",{d:"M862 465.3h-81c-4.6 0-9 2-12.1 5.5L550 723.1V160c0-4.4-3.6-8-8-8h-60c-4.4 0-8 3.6-8 8v563.1L255.1 470.8c-3-3.5-7.4-5.5-12.1-5.5h-81c-6.8 0-10.5 8.1-6 13.2L487.9 861a31.96 31.96 0 0 0 48.3 0L868 478.5c4.5-5.2.8-13.2-6-13.2z"}));var ae=Object.defineProperty,af=Object.getOwnPropertySymbols,ag=Object.prototype.hasOwnProperty,ah=Object.prototype.propertyIsEnumerable,ai=(a,b,c)=>b in a?ae(a,b,{enumerable:!0,configurable:!0,writable:!0,value:c}):a[b]=c;let aj=a=>f.createElement("svg",((a,b)=>{for(var c in b||(b={}))ag.call(b,c)&&ai(a,c,b[c]);if(af)for(var c of af(b))ah.call(b,c)&&ai(a,c,b[c]);return a})({viewBox:"64 64 896 896"},a),f.createElement("path",{d:"M868 545.5 536.1 163a31.96 31.96 0 0 0-48.3 0L156 545.5a7.97 7.97 0 0 0 6 13.2h81c4.6 0 9-2 12.1-5.5L474 300.9V864c0 4.4 3.6 8 8 8h60c4.4 0 8-3.6 8-8V300.9l218.9 252.3c3 3.5 7.4 5.5 12.1 5.5h81c6.8 0 10.5-8 6-13.2z"}));var ak=Object.defineProperty,al=Object.getOwnPropertySymbols,am=Object.prototype.hasOwnProperty,an=Object.prototype.propertyIsEnumerable,ao=(a,b,c)=>b in a?ak(a,b,{enumerable:!0,configurable:!0,writable:!0,value:c}):a[b]=c;let ap=a=>f.createElement("svg",((a,b)=>{for(var c in b||(b={}))am.call(b,c)&&ao(a,c,b[c]);if(al)for(var c of al(b))an.call(b,c)&&ao(a,c,b[c]);return a})({viewBox:"64 64 896 896"},a),f.createElement("path",{d:"M909.6 854.5 649.9 594.8C690.2 542.7 712 479 712 412c0-80.2-31.3-155.4-87.9-212.1-56.6-56.7-132-87.9-212.1-87.9s-155.5 31.3-212.1 87.9C143.2 256.5 112 331.8 112 412c0 80.1 31.3 155.5 87.9 212.1C256.5 680.8 331.8 712 412 712c67 0 130.6-21.8 182.7-62l259.7 259.6a8.2 8.2 0 0 0 11.6 0l43.6-43.5a8.2 8.2 0 0 0 0-11.6zM570.4 570.4C528 612.7 471.8 636 412 636s-116-23.3-158.4-65.6C211.3 528 188 471.8 188 412s23.3-116.1 65.6-158.4C296 211.3 352.2 188 412 188s116.1 23.2 158.4 65.6S636 352.2 636 412s-23.3 116.1-65.6 158.4z"}));var aq=a.i(429792),ar=Object.defineProperty,as=Object.getOwnPropertySymbols,at=Object.prototype.hasOwnProperty,au=Object.prototype.propertyIsEnumerable,av=(a,b,c)=>b in a?ar(a,b,{enumerable:!0,configurable:!0,writable:!0,value:c}):a[b]=c;let aw=a=>f.createElement("svg",((a,b)=>{for(var c in b||(b={}))at.call(b,c)&&av(a,c,b[c]);if(as)for(var c of as(b))au.call(b,c)&&av(a,c,b[c]);return a})({viewBox:"0 0 1024 1024"},a),f.createElement("path",{d:"m885.2 446.3-.2-.8-112.2-285.1c-5-16.1-19.9-27.2-36.8-27.2H281.2c-17 0-32.1 11.3-36.9 27.6L139.4 443l-.3.7-.2.8c-1.3 4.9-1.7 9.9-1 14.8-.1 1.6-.2 3.2-.2 4.8V830a60.9 60.9 0 0 0 60.8 60.8h627.2c33.5 0 60.8-27.3 60.9-60.8V464.1c0-1.3 0-2.6-.1-3.7.4-4.9 0-9.6-1.3-14.1zm-295.8-43-.3 15.7c-.8 44.9-31.8 75.1-77.1 75.1-22.1 0-41.1-7.1-54.8-20.6S436 441.2 435.6 419l-.3-15.7H229.5L309 210h399.2l81.7 193.3H589.4zm-375 76.8h157.3c24.3 57.1 76 90.8 140.4 90.8 33.7 0 65-9.4 90.3-27.2 22.2-15.6 39.5-37.4 50.7-63.6h156.5V814H214.4V480.1z"}));function ax(a){let b=0,c=0,d=a;do b+=d.offsetTop||0,c+=d.offsetLeft||0,d=d.offsetParent;while(d)return{top:b,left:c}}class ay{constructor(a){this.element=a}getHorizontalScroll(){return this.element.scrollLeft}getVerticalScroll(){return this.element.scrollTop}getMaxHorizontalScroll(){return this.element.scrollWidth-this.element.clientWidth}getMaxVerticalScroll(){return this.element.scrollHeight-this.element.clientHeight}getHorizontalElementScrollOffset(a,b){return ax(a).left-ax(b).left}getVerticalElementScrollOffset(a,b){return ax(a).top-ax(b).top}scrollTo(a,b){this.element.scrollLeft=a,this.element.scrollTop=b}}class az{constructor(){this.element=window}getHorizontalScroll(){return window.scrollX||document.documentElement.scrollLeft}getVerticalScroll(){return window.scrollY||document.documentElement.scrollTop}getMaxHorizontalScroll(){return Math.max(document.body.scrollWidth,document.documentElement.scrollWidth,document.body.offsetWidth,document.documentElement.offsetWidth,document.body.clientWidth,document.documentElement.clientWidth)-window.innerWidth}getMaxVerticalScroll(){return Math.max(document.body.scrollHeight,document.documentElement.scrollHeight,document.body.offsetHeight,document.documentElement.offsetHeight,document.body.clientHeight,document.documentElement.clientHeight)-window.innerHeight}getHorizontalElementScrollOffset(a){return(window.scrollX||document.documentElement.scrollLeft)+a.getBoundingClientRect().left}getVerticalElementScrollOffset(a){return(window.scrollY||document.documentElement.scrollTop)+a.getBoundingClientRect().top}scrollTo(a,b){window.scrollTo(a,b)}}let aA={elements:[],cancelMethods:[],add:(a,b)=>{aA.elements.push(a),aA.cancelMethods.push(b)},remove:(a,b)=>{let c=aA.elements.indexOf(a);c>-1&&(b&&aA.cancelMethods[c](),aA.elements.splice(c,1),aA.cancelMethods.splice(c,1))}},aB="u">typeof window,aC={cancelOnUserAction:!0,easing:a=>--a*a*a+1,elementToScroll:aB?window:null,horizontalOffset:0,maxDuration:3e3,minDuration:250,speed:500,verticalOffset:0};var aD=function(a){var b,c,d,e;return b=this,c=arguments,d=void 0,e=function*(a,b={}){let c,d;if(!aB)return new Promise(a=>{a(!1)});if(!window.Promise)throw"Browser doesn't support Promises, and animated-scroll-to depends on it, please provide a polyfill.";let e=Object.assign(Object.assign({},aC),b),f=e.elementToScroll===window,g=!!e.elementToScroll.nodeName;if(!f&&!g)throw"Element to scroll needs to be either window or DOM element.";let h=f?document.documentElement:e.elementToScroll,i=getComputedStyle(h);[{property:"scroll-behavior",value:"smooth"},{property:"scroll-snap-type",value:"mandatory"}].forEach(({property:a,value:b})=>{let c=i.getPropertyValue(a);c.includes(b)&&console.warn(`${h.tagName} has "${a}: ${c}" which can break animated-scroll-to's animations`)});let j=f?new az:new ay(e.elementToScroll);if(a instanceof Element){if(g&&(!e.elementToScroll.contains(a)||e.elementToScroll.isSameNode(a)))throw"options.elementToScroll has to be a parent of scrollToElement";c=j.getHorizontalElementScrollOffset(a,e.elementToScroll),d=j.getVerticalElementScrollOffset(a,e.elementToScroll)}else if("number"==typeof a)c=j.getHorizontalScroll(),d=a;else if(Array.isArray(a)&&2===a.length)c=null===a[0]?j.getHorizontalScroll():a[0],d=null===a[1]?j.getVerticalScroll():a[1];else throw"Wrong function signature. Check documentation.\nAvailable method signatures are:\n  animateScrollTo(y:number, options)\n  animateScrollTo([x:number | null, y:number | null], options)\n  animateScrollTo(scrollToElement:Element, options)";c+=e.horizontalOffset,d+=e.verticalOffset;let k=j.getMaxHorizontalScroll(),l=j.getHorizontalScroll();c>k&&(c=k);let m=c-l,n=j.getMaxVerticalScroll(),o=j.getVerticalScroll();d>n&&(d=n);let p=d-o,q=Math.abs(Math.round(m/1e3*e.speed)),r=Math.abs(Math.round(p/1e3*e.speed)),s=q>r?q:r;return s<e.minDuration?s=e.minDuration:s>e.maxDuration&&(s=e.maxDuration),new Promise((a,b)=>{let f;0===m&&0===p&&a(!0),aA.remove(j.element,!0);let g=()=>{n(),cancelAnimationFrame(f),a(!1)};aA.add(j.element,g);let h=e.cancelOnUserAction?g:a=>a.preventDefault(),i=e.cancelOnUserAction?{passive:!0}:{passive:!1},k=["wheel","touchstart","keydown","mousedown"],n=()=>{k.forEach(a=>{j.element.removeEventListener(a,h,i)})};k.forEach(a=>{j.element.addEventListener(a,h,i)});let q=Date.now(),r=()=>{var b=Date.now()-q,g=b/s;let h=Math.round(l+m*e.easing(g)),i=Math.round(o+p*e.easing(g));b<s&&(h!==c||i!==d)?(j.scrollTo(h,i),f=requestAnimationFrame(r)):(j.scrollTo(c,d),cancelAnimationFrame(f),n(),aA.remove(j.element,!1),a(!0))};f=requestAnimationFrame(r)})},new(d||(d=Promise))(function(a,f){function g(a){try{i(e.next(a))}catch(a){f(a)}}function h(a){try{i(e.throw(a))}catch(a){f(a)}}function i(b){var c;b.done?a(b.value):((c=b.value)instanceof d?c:new d(function(a){a(c)})).then(g,h)}i((e=e.apply(b,c||[])).next())})},aE=a.i(927298),aF=a.i(850921),aG=a.i(846205);function aH(a,b){return function(a){if(Array.isArray(a))return a}(a)||function(a,b){var c=null==a?null:"u">typeof Symbol&&a[Symbol.iterator]||a["@@iterator"];if(null!=c){var d,e,f,g,h=[],i=!0,j=!1;try{if(f=(c=c.call(a)).next,0===b){if(Object(c)!==c)return;i=!1}else for(;!(i=(d=f.call(c)).done)&&(h.push(d.value),h.length!==b);i=!0);}catch(a){j=!0,e=a}finally{try{if(!i&&null!=c.return&&(g=c.return(),Object(g)!==g))return}finally{if(j)throw e}}return h}}(a,b)||function(a,b){if(a){if("string"==typeof a)return aI(a,b);var c=Object.prototype.toString.call(a).slice(8,-1);if("Object"===c&&a.constructor&&(c=a.constructor.name),"Map"===c||"Set"===c)return Array.from(a);if("Arguments"===c||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(c))return aI(a,b)}}(a,b)||function(){throw TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.")}()}function aI(a,b){(null==b||b>a.length)&&(b=a.length);for(var c=0,d=Array(b);c<b;c++)d[c]=a[c];return d}var aJ={title:function(){return f.default.createElement("svg",{viewBox:"0 0 32 32",xmlns:"http://www.w3.org/2000/svg"},f.default.createElement("path",{d:"M5.333 10.667h21.334c.889 0 1.333.444 1.333 1.333s-.444 1.333-1.333 1.333H5.333C4.444 13.333 4 12.89 4 12s.444-1.333 1.333-1.333Z"}),f.default.createElement("path",{d:"M13.207 2.667h.126a1.206 1.206 0 0 1 1.2 1.326l-2.413 24.14a1.333 1.333 0 0 1-1.327 1.2h-.126a1.206 1.206 0 0 1-1.2-1.326l2.413-24.14c.068-.682.642-1.2 1.327-1.2Zm8 0h.126a1.206 1.206 0 0 1 1.2 1.326l-2.413 24.14a1.333 1.333 0 0 1-1.327 1.2h-.126a1.206 1.206 0 0 1-1.2-1.326l2.413-24.14c.068-.682.642-1.2 1.327-1.2Z"}),f.default.createElement("path",{d:"M5.333 18.667h21.334c.889 0 1.333.444 1.333 1.333s-.444 1.333-1.333 1.333H5.333C4.444 21.333 4 20.89 4 20s.444-1.333 1.333-1.333Z"}))},page:function(){return f.default.createElement("svg",{viewBox:"0 0 32 32",xmlns:"http://www.w3.org/2000/svg"},f.default.createElement("path",{d:"M9.402 0h14.78L30 6.16V24.5c0 1.933-1.71 3.5-3.589 3.5H9.401C7.524 28 6 26.433 6 24.5v-21C6 1.567 7.523 0 9.402 0ZM23 2v4.183c0 .451.366.817.817.817H28l-5-5Zm3.333 24c.92 0 1.667-.768 1.667-1.714V8.857h-5c-.92 0-1.667-.767-1.667-1.714V2H9.667C8.747 2 8 2.768 8 3.714v20.572C8 25.232 8.746 26 9.667 26h16.666Z"}))},content:function(){return f.default.createElement("svg",{viewBox:"0 0 32 32",xmlns:"http://www.w3.org/2000/svg"},f.default.createElement("path",{d:"M6.12 14.589h6.628l1.52 4.004h2.485l-5.938-15.19H8.053L2.115 18.732H4.6l1.52-4.143ZM8.88 6.855c.139-.414.277-.828.415-1.38h.138c0 .138.138.414.414 1.104 0 .138.138.276.138.276 0 .138.829 2.072 2.21 5.938H6.672c1.519-3.866 2.21-5.8 2.21-5.938Zm8.148 2.348h12.705v1.933H17.029V9.203ZM2.115 20.665h27.619v1.933H2.114v-1.933Zm14.914-5.662h12.705v1.933H17.029v-1.933ZM2.115 26.327h27.619v1.933H2.114v-1.933ZM17.029 3.54h12.705v1.934H17.029V3.54Z"}))},demo:function(){return f.default.createElement("svg",{viewBox:"0 0 32 32",xmlns:"http://www.w3.org/2000/svg"},f.default.createElement("path",{d:"M28 6h-5a5 5 0 0 0-10 0H8a2 2 0 0 0-2 2v5a5 5 0 0 0 0 10v5a2 2 0 0 0 2 2h7v-2a3 3 0 0 1 6 0v2h7a2 2 0 0 0 2-2v-7h-2a3 3 0 0 1 0-6h2V8a2 2 0 0 0-2-2Zm-5 12a5 5 0 0 0 5 5v5h-5a5 5 0 0 0-10 0H8v-7H6a3 3 0 0 1 0-6h2V8h7V6a3 3 0 0 1 6 0v2h7v5a5 5 0 0 0-5 5Z"}))}},aK=function(a){return f.default.createElement(f.default.Fragment,null,a.texts.map(function(a,b){return f.default.createElement(f.Fragment,{key:b},a.highlighted?f.default.createElement("mark",null,a.text):a.text)}))},aL=function(a){var b=(0,f.useCallback)(function(){var b=0,c=[];return a.forEach(function(a){a.title&&c.push({type:"title",value:{title:a.title}}),a.hints.forEach(function(a){c.push({type:"hint",activeIndex:b++,value:a})})}),[c,b]},[a]),c=aH((0,f.useState)(b),2),d=c[0],e=c[1];return(0,f.useEffect)(function(){e(b)},[a]),d},aM=function(a){var b=aH(aL(a.data),2),c=b[0],d=b[1],e=aH((0,f.useState)(-1),2),g=e[0],h=e[1],i=(0,k._)().pathname,j=function(b){null==(c=a.onItemSelect)||c.call(a,b);var c,d=new URL(null==b?void 0:b.link,location.origin);(null==d?void 0:d.pathname)!==i||d.hash||setTimeout(function(){aD(0,{maxDuration:300})},1)};(0,f.useEffect)(function(){var a=function(a){if("ArrowDown"===a.key)h((g+1)%d);else if("ArrowUp"===a.key)h((g+d-1)%d);else if("Enter"===a.key&&g>=0){var b=c.find(function(a){return"hint"===a.type&&a.activeIndex===g}).value;aF.c.push(b.link),null==j||j(b),document.activeElement.blur()}["Escape","Enter"].includes(a.key)&&h(-1)};return document.addEventListener("keydown",a),function(){return document.removeEventListener("keydown",a)}});var l=null;return l=a.loading?f.default.createElement("div",{className:"dumi-default-search-empty"},f.default.createElement(aw,null),f.default.createElement(aE.f,{id:"search.loading"})):a.data.length?f.default.createElement("dl",null,c.map(function(a,b){return"title"===a.type?f.default.createElement("dt",{key:String(b)},a.value.title):f.default.createElement("dd",{key:String(b)},f.default.createElement(aG.f,{to:a.value.link,"data-active":g===a.activeIndex||void 0,onClick:function(){return null==j?void 0:j(a.value)}},f.default.createElement(aJ[a.value.type]),f.default.createElement("h4",null,f.default.createElement(aK,{texts:a.value.highlightTitleTexts})),f.default.createElement("p",null,f.default.createElement(aK,{texts:a.value.highlightTexts}))))})):f.default.createElement("div",{className:"dumi-default-search-empty"},f.default.createElement(aw,null),f.default.createElement(aE.f,{id:"search.not.found"})),f.default.createElement("div",{className:"dumi-default-search-result",onMouseEnter:function(){return h(-1)},onMouseDownCapture:function(a){return a.preventDefault()},onMouseUpCapture:function(){document.activeElement.blur()}},l)},aN=a.i(116432),aO=(0,f.forwardRef)(function(a,b){var c=(0,aN.f)(),d=(0,f.useRef)(!1),e=(0,f.useRef)(null);return(0,f.useImperativeHandle)(b,function(){return e.current}),f.default.createElement("input",{className:"dumi-default-search-bar-input",onCompositionStart:function(){return d.current=!0},onCompositionEnd:function(b){d.current=!1,a.onChange(b.currentTarget.value)},onFocus:a.onFocus,onBlur:a.onBlur,onMouseEnter:a.onMouseEnter,onKeyDown:function(a){["ArrowDown","ArrowUp"].includes(a.key)&&a.preventDefault(),"Escape"!==a.key||d.current||a.currentTarget.blur()},onChange:function(b){var c=b.target.value;setTimeout(function(){d.current||a.onChange(c)},1)},placeholder:c.formatMessage({id:"header.search.placeholder"}),ref:e})}),aP=function(a){return(0,f.useEffect)(function(){if(a.visible)document.body.style.overflow="hidden";else if(document.body.style.overflow){var b;document.body.style.overflow="",null==(b=a.onClose)||b.call(a)}},[a.visible]),a.visible?f.default.createElement("div",{className:"dumi-default-search-modal"},f.default.createElement("div",{className:"dumi-default-search-modal-mask",onClick:a.onMaskClick}),f.default.createElement("div",{className:"dumi-default-search-modal-content"},a.children)):null};function aQ(a,b){return function(a){if(Array.isArray(a))return a}(a)||function(a,b){var c=null==a?null:"u">typeof Symbol&&a[Symbol.iterator]||a["@@iterator"];if(null!=c){var d,e,f,g,h=[],i=!0,j=!1;try{if(f=(c=c.call(a)).next,0===b){if(Object(c)!==c)return;i=!1}else for(;!(i=(d=f.call(c)).done)&&(h.push(d.value),h.length!==b);i=!0);}catch(a){j=!0,e=a}finally{try{if(!i&&null!=c.return&&(g=c.return(),Object(g)!==g))return}finally{if(j)throw e}}return h}}(a,b)||function(a,b){if(a){if("string"==typeof a)return aR(a,b);var c=Object.prototype.toString.call(a).slice(8,-1);if("Object"===c&&a.constructor&&(c=a.constructor.name),"Map"===c||"Set"===c)return Array.from(a);if("Arguments"===c||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(c))return aR(a,b)}}(a,b)||function(){throw TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.")}()}function aR(a,b){(null==b||b>a.length)&&(b=a.length);for(var c=0,d=Array(b);c<b;c++)d[c]=a[c];return d}var aS=/(mac|iphone|ipod|ipad)/i.test("u">typeof navigator?null==(b=navigator)?void 0:b.platform:""),aT=function(){var a=aQ((0,f.useState)(!1),2),b=a[0],c=a[1],d=(0,f.useRef)(null),e=(0,f.useRef)(null),g=aQ((0,f.useState)("⌘"),2),h=g[0],i=g[1],j=(0,aq.f)(),k=j.keywords,l=j.setKeywords,m=j.result,n=j.loading,o=j.load,p=aQ((0,f.useState)(!1),2),q=p[0],r=p[1];return(0,f.useEffect)(function(){aS||i("Ctrl");var a=function(a){var b;if(((aS?a.metaKey:a.ctrlKey)&&"k"===a.key||"/"===a.key&&!(["TEXTAREA","INPUT"].includes((b=a.target).tagName)||"true"===b.contentEditable))&&(a.preventDefault(),d.current)){var c=d.current.getBoundingClientRect(),f=c.top,g=c.bottom,h=c.left,i=c.right;f>=0&&h>=0&&g<=window.innerHeight&&i<=window.innerWidth?d.current.focus():(l(""),r(!0),setTimeout(function(){var a;null==(a=e.current)||a.focus()}))}"Escape"===a.key&&(a.preventDefault(),r(!1))};return document.addEventListener("keydown",a),function(){return document.removeEventListener("keydown",a)}},[]),f.default.createElement("div",{className:"dumi-default-search-bar"},f.default.createElement(ap,{className:"dumi-default-search-bar-svg",title:"Search"}),f.default.createElement(aO,{onFocus:function(){c(!0),o()},onMouseEnter:function(){o()},onBlur:function(){setTimeout(function(){c(!1)},1)},onChange:function(a){return l(a)},ref:d}),f.default.createElement("span",{className:"dumi-default-search-shortcut"},h," K"),k.trim()&&b&&!q&&f.default.createElement("div",{className:"dumi-default-search-popover"},f.default.createElement("section",null,f.default.createElement(aM,{data:m,loading:n}))),f.default.createElement(aP,{visible:q,onMaskClick:function(){r(!1)},onClose:function(){return l("")}},f.default.createElement("div",{style:{position:"relative"}},f.default.createElement(ap,{className:"dumi-default-search-bar-svg"}),f.default.createElement(aO,{onFocus:function(){return c(!0)},onBlur:function(){setTimeout(function(){c(!1)},1)},onChange:function(a){return l(a)},ref:e})),f.default.createElement(aM,{data:m,loading:n,onItemSelect:function(){r(!1)}}),f.default.createElement("footer",null,f.default.createElement("ul",{className:"dumi-default-search-modal-commands"},f.default.createElement("li",{className:"dumi-default-search-modal-commands-arrow"},f.default.createElement("span",{className:"dumi-default-search-modal-shortcut"},f.default.createElement(aj,{width:"10px",height:"10px",fill:"rgba(0, 0, 0, 0.45)"})),f.default.createElement("span",{className:"dumi-default-search-modal-shortcut"},f.default.createElement(ad,{width:"10px",height:"10px",fill:"rgba(0, 0, 0, 0.45)"})),f.default.createElement("span",{className:"dumi-default-search-modal-commands-text"},"to navigate")),f.default.createElement("li",null,f.default.createElement("span",{className:"dumi-default-search-modal-shortcut"},"esc"),f.default.createElement("span",{className:"dumi-default-search-modal-commands-text"},"to close"))))))},aU=a.i(287874),aV=a.i(45024),aW=a.i(917231),aX=a.i(358144),aY=a.i(256047),aZ=a.i(48750),a$=a.i(412590),a_=a.i(587834),a0=a.i(658605),a1=a.i(582209),a2=a.i(876591),a3=a.i(747985),a4=function(a){return f.createElement("svg",Object.assign({width:"1em",height:"1em",viewBox:"0 0 17 16",xmlns:"http://www.w3.org/2000/svg",xmlnsXlink:"http://www.w3.org/1999/xlink"},a,{style:Object.assign({verticalAlign:"-0.125em"},a.style),className:["nanqu-token-panel-icon",a.className].filter(Boolean).join(" ")}),f.createElement("g",{id:"Compact-页面-1",stroke:"none",strokeWidth:1,fill:"none",fillRule:"evenodd"},f.createElement("g",{id:"Compact-默认",transform:"translate(-9.000000, -82.500000)",fill:"currentColor",fillRule:"nonzero"},f.createElement("g",{id:"Compact-选项一",transform:"translate(9.268811, 79.500000)"},f.createElement("g",{id:"Compact-smaller",transform:"translate(0.000000, 3.000000)"},f.createElement("rect",{id:"Compact-矩形",opacity:0,x:0,y:0,width:16,height:16}),f.createElement("path",{d:"M10,14 L10,12 C10,10.8666667 10.8666667,10 12,10 L14,10 C14.4,10 14.6666667,10.2666667 14.6666667,10.6666667 C14.6666667,11.0666667 14.4,11.3333333 14,11.3333333 L12,11.3333333 C11.6,11.3333333 11.3333333,11.6 11.3333333,12 L11.3333333,14 C11.3333333,14.4 11.0666667,14.6666667 10.6666667,14.6666667 C10.2666667,14.6666667 10,14.4 10,14 L10,14 Z M4.66666667,14 L4.66666667,12 C4.66666667,11.6 4.4,11.3333333 4,11.3333333 L2,11.3333333 C1.6,11.3333333 1.33333333,11.0666667 1.33333333,10.6666667 C1.33333333,10.2666667 1.6,10 2,10 L4,10 C5.13333333,10 6,10.8666667 6,12 L6,14 C6,14.4 5.73333333,14.6666667 5.33333333,14.6666667 C4.93333333,14.6666667 4.66666666,14.4 4.66666667,14 L4.66666667,14 Z M12,6 C10.8666667,6 10,5.13333333 10,4 L10,2 C10,1.6 10.2666667,1.33333333 10.6666667,1.33333333 C11.0666667,1.33333333 11.3333333,1.6 11.3333333,2 L11.3333333,4 C11.3333333,4.4 11.6,4.66666667 12,4.66666667 L14,4.66666667 C14.4,4.66666667 14.6666667,4.93333334 14.6666667,5.33333333 C14.6666667,5.73333331 14.4,6 14,6 L12,6 L12,6 Z M2,6 C1.6,6 1.33333333,5.73333333 1.33333333,5.33333333 C1.33333333,4.93333333 1.6,4.66666666 2,4.66666667 L4,4.66666667 C4.4,4.66666667 4.66666667,4.4 4.66666667,4 L4.66666667,2 C4.66666667,1.6 4.93333334,1.33333333 5.33333333,1.33333333 C5.73333331,1.33333333 6,1.6 6,2 L6,4 C6,5.13333333 5.13333333,6 4,6 L2,6 Z",id:"Compact-形状"}))))))},a5=function(a){return f.createElement("svg",Object.assign({width:"1em",height:"1em",viewBox:"0 0 17 17",xmlns:"http://www.w3.org/2000/svg",xmlnsXlink:"http://www.w3.org/1999/xlink"},a,{style:Object.assign({verticalAlign:"-0.125em"},a.style),className:["nanqu-token-panel-icon",a.className].filter(Boolean).join(" ")}),f.createElement("g",{id:"Dark-页面-1",stroke:"none",strokeWidth:1,fill:"none",fillRule:"evenodd"},f.createElement("g",{id:"Dark-默认",transform:"translate(-9.000000, -49.500000)",fill:"currentColor",fillRule:"nonzero"},f.createElement("g",{id:"Dark-编组-17",transform:"translate(0.000000, 42.500000)"},f.createElement("g",{id:"Dark-moon",transform:"translate(9.268811, 7.500000)"},f.createElement("rect",{id:"Dark-矩形",opacity:0,x:0,y:0,width:16,height:16}),f.createElement("path",{d:"M8,1.33333333 C8.14933333,1.33333333 8.29688889,1.33844444 8.44266667,1.34866666 C8.14755556,1.98422221 8,2.64577777 8,3.33333333 C8,3.96533333 8.12333333,4.56955555 8.37,5.146 C8.61666667,5.72244445 8.94822222,6.21888889 9.36466667,6.63533333 C9.78111112,7.05177777 10.2775556,7.38333332 10.854,7.63 C11.4304444,7.87666668 12.0346667,8.00000001 12.6666667,8 C13.3542222,8 14.0157778,7.85244444 14.6513333,7.55733333 C14.6615556,7.70311111 14.6666667,7.85066667 14.6666667,8 C14.6666667,8.604 14.5868889,9.19422222 14.4273333,9.77066667 C14.2677778,10.3471111 14.0446667,10.8793333 13.758,11.3673333 C13.4713333,11.8553333 13.1233333,12.3042222 12.714,12.714 C12.3046667,13.1237778 11.8557778,13.4717778 11.3673333,13.758 C10.8788889,14.0442222 10.3466667,14.2673333 9.77066667,14.4273333 C9.19466667,14.5873333 8.60444445,14.6671111 8,14.6666685 C7.39555555,14.6662222 6.80533333,14.5864444 6.22933333,14.4273333 C5.65333333,14.2682222 5.1211111,14.0451111 4.63266666,13.758 C4.14422221,13.4708889 3.69533332,13.1228889 3.28599998,12.714 C2.87666665,12.3051111 2.52866665,11.8562222 2.24199998,11.3673333 C1.95533332,10.8784444 1.73222221,10.3462222 1.57266666,9.77066667 C1.4131111,9.19511112 1.33333333,8.6048889 1.33333333,8 C1.33333333,7.3951111 1.4131111,6.80488888 1.57266666,6.22933333 C1.73222221,5.65377778 1.95533332,5.12155555 2.24199998,4.63266666 C2.52866665,4.14377776 2.87666665,3.69488887 3.28599998,3.28599998 C3.69533332,2.8771111 4.14422221,2.5291111 4.63266666,2.24199998 C5.1211111,1.95488887 5.65333333,1.73177776 6.22933333,1.57266666 C6.80533333,1.41355555 7.39555555,1.33377778 8,1.33333333 Z M6.68733333,2.828 C6.11444444,2.97377778 5.58066667,3.20977778 5.086,3.536 C4.59133333,3.86222222 4.166,4.24933333 3.81,4.69733333 C3.454,5.14533333 3.17444444,5.65488889 2.97133333,6.226 C2.76822221,6.79711111 2.66666666,7.38822222 2.66666666,7.99933333 C2.66666666,8.72155555 2.80733332,9.41155555 3.08866666,10.0693333 C3.36999999,10.7271111 3.74933332,11.2948889 4.22666666,11.7726667 C4.70399999,12.2504444 5.27177777,12.6297778 5.92999998,12.9106667 C6.5882222,13.1915556 7.2782222,13.3322222 7.99999998,13.3326667 C8.6111111,13.3326667 9.20222221,13.2311111 9.77333331,13.028 C10.3444444,12.8248889 10.854,12.5453333 11.302,12.1893333 C11.75,11.8333333 12.1371111,11.408 12.4633333,10.9133333 C12.7895555,10.4186666 13.0255555,9.88488887 13.1713333,9.31199998 C13.022,9.32577777 12.8535555,9.33266666 12.666,9.33266666 C11.8535555,9.33266666 11.0775555,9.17377777 10.338,8.85599998 C9.59844443,8.5382222 8.96044443,8.11111109 8.42399998,7.57466666 C7.88755554,7.03822222 7.46044443,6.40022222 7.14266666,5.66066666 C6.82488889,4.92111109 6.66599999,4.14511109 6.66599998,3.33266666 C6.66599998,3.1451111 6.67288888,2.97666666 6.68666666,2.82733333 L6.68733333,2.828 Z",id:"Dark-形状"}))))))},a6=a.i(343081),a7=a.i(151304),a8=a.i(16175),a9=a.i(33920);let ba=`
@keyframes keepAlive {100% { z-index: -1 }}

::view-transition-old(root),
::view-transition-new(root) {
  animation: keepAlive 0.5s linear;
  animation-fill-mode: forwards;
  mix-blend-mode: normal;
}

.dark::view-transition-old(root) {
  z-index: 1;
}

.dark::view-transition-new(root) {
  z-index: 999;
}

::view-transition-old(root) {
  z-index: 999;
}

::view-transition-new(root) {
  z-index: 1;
}
`;var bb=a.i(558222),bc=a.i(171745),bd=a.i(467312),be=a.i(207113),bf=()=>{let a,b,d,{pathname:e,search:g}=(0,k._)(),{theme:h,updateSiteConfig:i,dynamicTheme:j,isDark:l=!1}=(0,f.use)(bb.f),m=(a=(0,a8.f)(),b=(0,f.useRef)(null),d=(0,f.useRef)(null),(0,f.useInsertionEffect)(()=>{"function"==typeof document.startViewTransition&&(0,a7.updateCSS)(ba,"view-transition-style")},[]),(0,f.useEffect)(()=>{let a=b.current;a&&a.isDark===l&&(b.current=null,a.resolve())},[l]),(0,f.useEffect)(()=>()=>{d.current?.skipTransition(),d.current=null,b.current?.resolve(),b.current=null,(0,a7.removeCSS)("disable-transition")},[]),(c,e)=>{if(!c||!(0,a9.U)(document.startViewTransition)||a)return void e();let f=Date.now(),g=c.clientX,h=c.clientY,i=Math.hypot(Math.max(g,innerWidth-g),Math.max(h,innerHeight-h)),j=document.startViewTransition(()=>d.current!==j?void e():new Promise(a=>{b.current?.resolve(),b.current={isDark:!l,resolve:a},(0,a7.updateCSS)("* { transition: none !important; }","disable-transition");let c=document.documentElement;c.classList.remove(l?"dark":"light"),c.classList.add(l?"light":"dark"),e()}));d.current=j,j.ready.then(()=>{var a;console.log(`Theme transition finished in ${Date.now()-f}ms`),a=[`circle(0px at ${g}px ${h}px)`,`circle(${i}px at ${g}px ${h}px)`],document.documentElement.animate({clipPath:l?[...a].reverse():a},{duration:500,easing:"ease-in",pseudoElement:l?"::view-transition-old(root)":"::view-transition-new(root)"})});let k=()=>{d.current===j&&(d.current=null,(0,a7.removeCSS)("disable-transition"))};j.finished.then(k,k)}),n=(0,f.useRef)(h.includes("dark")?"dark":"light"),[o,p]=(0,f.useState)(!1),[,q]=(0,aW.f)(a6.Q,{initialValue:void 0}),r=(0,c.jsx)(a2.f,{color:"blue",style:{marginTop:-1}}),s=[{id:"app.theme.switch.auto",icon:(0,c.jsx)(a1.f,{}),key:"auto",showBadge:()=>h.includes("auto")},{id:"app.theme.switch.light",icon:(0,c.jsx)(a0.f,{}),key:"light",showBadge:()=>h.includes("light")},{id:"app.theme.switch.dark",icon:(0,c.jsx)(a5,{}),key:"dark",showBadge:()=>h.includes("dark")},{type:"divider"},{id:"app.theme.switch.compact",icon:(0,c.jsx)(a4,{}),key:"compact",showBadge:()=>h.includes("compact")},{type:"divider"},{id:"app.theme.switch.happy-work",icon:(0,c.jsx)(a_.f,{}),key:"happy-work",showBadge:()=>h.includes("happy-work")},{type:"divider"},{id:"app.theme.switch.market",icon:(0,c.jsx)(a$.f,{}),key:"market",showBadge:()=>!!j},{id:"app.footer.theme",icon:(0,c.jsx)(aY.f,{}),key:"theme-editor",extra:(0,c.jsx)(aZ.f,{}),isLink:!0,linkPath:"/theme-editor"}],t=s.map((a,b)=>{if("divider"===a.type)return{type:"divider",key:`divider-${b}`};let{id:d,icon:f,key:h,showBadge:i,extra:j,isLink:k,linkPath:l}=a;return{label:k?(0,c.jsx)(bc.f,{to:(0,L.V)(l,(0,L.z)(e),g),children:(0,c.jsx)(aE.f,{id:d})}):(0,c.jsx)(aE.f,{id:d}),icon:f,key:h||b,extra:i?i()?r:null:j}});return(0,c.jsxs)(c.Fragment,{children:[(0,c.jsx)(a3.f,{menu:{items:t,onClick:({key:a,domEvent:b})=>{((a,b)=>{let c=s.find(b=>b.key===a);if(!c?.isLink){if("market"===a)return j?i({dynamicTheme:void 0}):p(!0);if(["light","dark","auto"].includes(a)){if(h.includes(a))return;let c=[...h.filter(a=>!["light","dark","auto"].includes(a)),a],d=()=>{q(a),i({theme:c})};["light","dark"].includes(a)&&"dark"===a!==l?(n.current=a,m(b,d)):d()}else i({theme:h.includes(a)?h.filter(b=>b!==a):[...h,a]})}})(a,b)}},arrow:{pointAtCenter:!0},placement:"bottomRight",children:(0,c.jsx)(H.f,{type:"text",icon:(0,c.jsx)(be.f,{}),style:{fontSize:16}})}),(0,c.jsx)(bd.f,{open:o,onClose:()=>p(!1),onThemeChange:a=>{let b={dynamicTheme:a};a?.algorithm&&(b.theme=[...h.filter(a=>!["light","dark","auto"].includes(a)),a.algorithm],q(a.algorithm)),i(b)}})]})},bg=a.i(309999);let bh=({direction:a})=>(0,c.jsxs)("svg",{viewBox:"0 0 20 20",width:"20",height:"20",fill:"currentColor",style:{transform:`scaleX(${"ltr"===a?"1":"-1"})`},children:[(0,c.jsx)("title",{children:"Direction Icon"}),(0,c.jsx)("path",{d:"m14.6961816 11.6470802.0841184.0726198 2 2c.2662727.2662727.2904793.682876.0726198.9764816l-.0726198.0841184-2 2c-.2929.2929-.7677.2929-1.0606 0-.2662727-.2662727-.2904793-.682876-.0726198-.9764816l.0726198-.0841184.7196-.7197h-10.6893c-.41421 0-.75-.3358-.75-.75 0-.3796833.28215688-.6934889.64823019-.7431531l.10176981-.0068469h10.6893l-.7196-.7197c-.2929-.2929-.2929-.7677 0-1.0606.2662727-.2662727.682876-.2904793.9764816-.0726198zm-8.1961616-8.6470802c.30667 0 .58246.18671.69635.47146l3.00003 7.50004c.1538.3845-.0333.821-.41784.9749-.38459.1538-.82107-.0333-.9749-.4179l-.81142-2.0285h-2.98445l-.81142 2.0285c-.15383.3846-.59031.5717-.9749.4179-.38458-.1539-.57165-.5904-.41781-.9749l3-7.50004c.1139-.28475.38968-.47146.69636-.47146zm8.1961616 1.14705264.0841184.07261736 2 2c.2662727.26626364.2904793.68293223.0726198.97654222l-.0726198.08411778-2 2c-.2929.29289-.7677.29289-1.0606 0-.2662727-.26626364-.2904793-.68293223-.0726198-.97654222l.0726198-.08411778.7196-.7196675h-3.6893c-.4142 0-.75-.3357925-.75-.7500025 0-.3796925.2821653-.69348832.6482323-.74315087l.1017677-.00684663h3.6893l-.7196-.7196725c-.2929-.29289-.2929-.76777 0-1.06066.2662727-.26626364.682876-.29046942.9764816-.07261736zm-8.1961616 1.62238736-.89223 2.23056h1.78445z"})]});var bi=a=>{let{ref:b,direction:d,...e}=a;return(0,c.jsx)(bg.f,{component:()=>(0,c.jsx)(bh,{direction:d}),ref:b,...e})},bj=a.i(369381);let bk=(0,q.o)(({cssVar:a,token:b,css:c})=>{let{headerHeight:d,mobileMaxWidth:e}=b,{colorTextHeading:f}=a;return{logo:c`
      height: ${d}px;
      padding-inline-start: 40px;
      overflow: hidden;
      color: ${f};
      font-weight: bold;
      font-size: 18px;
      font-family: Avenir, ${a.fontFamily}, sans-serif;
      line-height: ${d}px;
      letter-spacing: -0.18px;
      white-space: nowrap;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      column-gap: ${a.marginSM};

      &:hover {
        color: ${f};
      }

      img {
        width: 32px;
        height: 32px;
        display: inline-block;
        vertical-align: middle;
      }

      @media only screen and (max-width: ${e}px) {
        padding-inline-start: 0;
        padding-inline-end: 0;
      }
    `,title:c`
      line-height: 32px;
    `}});var bl=({isZhCN:a})=>{let{search:b}=(0,k._)(),{styles:d}=bk();return(0,c.jsx)("h1",{children:(0,c.jsxs)(bc.f,{to:L.V("/",a,b),className:d.logo,children:[(0,c.jsx)("img",{src:"https://gw.alipayobjects.com/zos/rmsportal/KDpgvguMpGfqaHPjicRK.svg",draggable:!1,alt:"logo"}),(0,c.jsx)("span",{className:d.title,children:"Ant Design"})]})})},T=T,bm=a.i(329282),bn=a.i(38451);let bo={cn:{design:"设计",development:"研发",components:"组件",resources:"资源",blog:"博客"},en:{design:"Design",development:"Development",components:"Components",resources:"Resources",blog:"Blog"}},bp=(0,q.o)(({cssVar:a,token:b,css:c})=>({nav:c`
      height: 100%;
      font-size: ${a.fontSize};
      font-family: Avenir, ${a.fontFamily}, sans-serif;
      border: 0 !important;

      &${b.antCls}-menu-horizontal {
        border-bottom: none;

        & > ${b.antCls}-menu-item, & > ${b.antCls}-menu-submenu {
          min-width: ${56}px;
          height: ${b.headerHeight}px;
          padding-inline-end: 8px;
          padding-inline-start: 8px;
          line-height: ${b.headerHeight}px;
        }

        & ${b.antCls}-menu-submenu-title ${b.iconCls} {
          margin: 0;
        }

        & > ${b.antCls}-menu-item-selected {
          a {
            color: ${a.colorPrimary};
          }
        }
      }

      & > ${b.antCls}-menu-item, & > ${b.antCls}-menu-submenu {
        text-align: center;
      }
    `}));var bq=a=>{let{isZhCN:b,isMobile:d,responsive:e,directionText:f,onLangChange:h,onDirectionChange:i}=a,{pathname:j,search:l}=(0,k._)(),[m]=(0,n.default)(bo),o=(0,bn.o)(),p=o["/docs/blog"]?.[0]?.children||[],{styles:q}=bp(),r=j.split("/").filter(Boolean).slice(0,-1).join("/")||"home";j.startsWith("/changelog")?r="docs/react":j.startsWith("/docs/resources")&&(r="docs/resources");let s=[],t=[{label:(0,c.jsx)("a",{href:"https://github.com/ant-design/ant-design",target:"_blank",rel:"noopener noreferrer",children:"GitHub"}),key:"github"},{label:(0,c.jsx)(aE.f,{id:"app.header.lang"}),onClick:h,key:"switch-lang"},{label:f,onClick:i,key:"switch-direction"}];d?s=t:"crowded"===e&&(s=[{label:(0,c.jsx)(T.f,{}),key:"additional",children:[...t]}]);let u=[{label:(0,c.jsx)(bc.f,{to:L.V("/docs/spec/introduce",b,l),children:m.design}),key:"docs/spec"},{label:(0,c.jsx)(bc.f,{to:L.V("/docs/react/introduce",b,l),children:m.development}),key:"docs/react"},{label:(0,c.jsx)(bc.f,{to:L.V("/components/overview/",b,l),children:m.components}),key:"components"},p.length?{label:(0,c.jsx)(bc.f,{to:L.V(p.sort((a,b)=>a.frontmatter?.date>b.frontmatter?.date?-1:1)[0].link,b,l),children:m.blog}),key:"docs/blog"}:null,{label:(0,c.jsx)(bc.f,{to:L.V("/docs/resources",b,l),children:m.resources}),key:"docs/resources"},b?{key:"mirror",label:(0,c.jsx)("a",{href:"https://ant-design.antgroup.com",target:"_blank",rel:"noopener noreferrer",children:"国内镜像"})}:null,...s??[]].filter(Boolean);return(0,c.jsx)(g.f,{theme:{token:{colorBgContainer:"transparent"}},children:(0,c.jsx)(bm.f,{mode:d?"inline":"horizontal",selectedKeys:[r],className:q.nav,disabledOverflow:!0,items:u})})},br=a.i(711412),bs=a.i(475685);let bt=(0,q.o)(({cssVar:a,css:b})=>({wrap:b`
    display: flex;
    align-items: center;
    margin-inline-start: 8px;
    margin-inline-end: 12px;
  `,avatarLink:b`
    display: block;
    border-radius: 50%;
    margin-inline-start: -6px;
    border: 2px solid ${a.colorBgLayout};
    position: relative;
    z-index: 0;

    &:first-child {
      margin-inline-start: 0;
    }

    &:hover,
    &:focus-within {
      z-index: 1;

      img {
        transform: translateY(-2px);
        opacity: 1;
      }
    }
  `,avatar:b`
    display: block;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    object-fit: contain;
    background: ${a.colorBgContainer};
    opacity: 0.5;
    transition:
      transform ${a.motionDurationFast},
      opacity ${a.motionDurationSlow};
  `}));var bu=()=>{let{styles:a}=bt(),[,b]=(0,n.default)();return(0,c.jsx)("div",{className:a.wrap,"aria-label":"Sponsors",children:bs.I.map(d=>(0,c.jsx)(W.f,{content:(0,c.jsx)(br.f,{sponsor:d,lang:b}),trigger:["hover","focus"],placement:"bottomRight",arrow:{pointAtCenter:!0},destroyOnHidden:!0,children:(0,c.jsx)("a",{href:(0,bs.n)(d.url,b),target:"_blank",rel:"noopener noreferrer",className:a.avatarLink,children:(0,c.jsx)("img",{src:d.logo,alt:d.name,className:a.avatar,draggable:!1})})},d.name))})};let bv="1.2em",bw=(0,q.l)(({cssVar:a,css:b})=>({btn:b`
      width: ${a.controlHeight};
      .btn-inner {
        transition: all ${a.motionDurationMid};
        display: flex;
      }
      img {
        width: ${bv};
        height: ${bv};
      }
    `,innerDiv:b`
      position: relative;
      width: ${bv};
      height: ${bv};
    `,labelStyle:b`
      position: absolute;
      font-size: ${bv};
      line-height: 1;
      border: 1px solid ${a.colorText};
      color: ${a.colorText};
    `,label1Style:b`
      inset-inline-start: -5%;
      top: 0;
      z-index: 1;
      background-color: ${a.colorText};
      color: ${a.colorBgContainer};
      transform: scale(0.7);
      transform-origin: 0 0;
    `,label2Style:b`
      inset-inline-end: -5%;
      bottom: 0;
      z-index: 0;
      transform: scale(0.5);
      transform-origin: 100% 100%;
    `}));var bx=a=>{let{label1:b,label2:e,tooltip1:f,tooltip2:g,value:h,pure:i,onClick:j,...k}=a,{btn:l,innerDiv:m,labelStyle:n,label1Style:o,label2Style:p}=bw,q=(0,c.jsx)(H.f,{type:"text",onClick:j,className:l,...(0,a7.omit)(k,["className"]),children:(0,c.jsxs)("div",{className:"btn-inner",children:[i&&(1===h?b:e),!i&&(0,c.jsxs)("div",{className:m,children:[(0,c.jsx)("span",{className:(0,d.clsx)(n,1===h?o:p),children:b}),(0,c.jsx)("span",{className:(0,d.clsx)(n,1===h?p:o),children:e})]})]})},"lang-button");return f||g?(0,c.jsx)(Z.f,{title:1===h?f:g,children:q}):q};let by=(0,q.o)(({cssVar:a,token:b,css:c})=>{let d="#ced4d9";return{header:c`
      position: sticky;
      top: 0;
      z-index: 1000;
      max-width: 100%;
      background: ${a.colorBgContainer};
      box-shadow: ${a.boxShadowTertiary};
      backdrop-filter: blur(8px);

      @media only screen and (max-width: ${b.mobileMaxWidth}px) {
        text-align: center;
        border: none;
      }

      .dumi-default-search-bar {
        display: inline-flex;
        align-items: center;
        flex: auto;
        max-width: 220px;
        height: 32px;
        margin: 0;
        margin-inline-end: 16px !important;
        background: ${a.colorBgContainer};
        border-radius: ${a.borderRadiusSM};
        transition: background ${a.motionDurationSlow};

        > svg {
          width: 14px;
          fill: ${d};
          flex-shrink: 0;
          margin-inline-start: -6px;
        }

        > input {
          flex: 1;
          min-width: 0;
          height: 100%;
          border: 0;
          background: transparent;
          padding-inline-start: 32px;

          &:focus {
            box-shadow: none;
            background: transparent;
          }

          &::placeholder {
            color: ${d};
          }
        }

        &:hover,
        &:focus-within {
          background: ${a.colorFillSecondary};
        }

        .dumi-default-search-shortcut {
          display: none;
        }

        .dumi-default-search-popover {
          inset-inline-start: ${a.paddingSM};
          inset-inline-end: unset;
          z-index: 1;
          &::before {
            inset-inline-start: 100px;
            inset-inline-end: unset;
          }
          & > section {
            scrollbar-width: thin;
            scrollbar-gutter: stable;
          }
        }
      }
    `,menuRow:c`
      display: flex;
      align-items: center;
      justify-content: flex-end;
      margin: 0;
      column-gap: 2px;
      padding-inline-end: ${a.paddingMD};

      > * {
        flex: none;
        margin: 0;
      }

      .ant-btn {
        font-family: sans-serif;
      }
    `,dataDirectionIcon:c`
      width: 20px;
    `,popoverMenu:{width:300,[`${b.antCls}-popover-inner-content`]:{padding:0}},banner:c`
      width: 100%;
      text-align: center;
      word-break: keep-all;
      user-select: none;
    `,link:c`
      margin-inline-start: 10px;
      @media only screen and (max-width: ${b.mobileMaxWidth}px) {
        margin-inline-start: 0;
      }
    `,versionSelect:c`
      width: 88px;
      min-width: 88px; // 这个宽度需要和 Empty 状态的宽度保持一致
      margin-inline-end: 6px;
      input {
        scroll-margin-top: 0;
      }
      .rc-virtual-list {
        .rc-virtual-list-holder {
          scrollbar-width: thin;
          scrollbar-gutter: stable;
        }
      }
    `}}),bz=(...a)=>fetch(...a).then(a=>a.json());var bA=()=>{let[,a]=(0,n.default)(),{pkg:b}=(0,m.v)(),h=void 0!==window.location&&window.location.hostname.includes(".antgroup.com"),{data:i=[],isLoading:j}=(0,aU.f)(`${window.location.origin}/versions.json`,bz,{fallbackData:aV.default,errorRetryCount:3}),l=(0,f.useMemo)(()=>j?[]:i.map(a=>{let c=a.version.startsWith(b.version[0])?b.version:a.version;return{value:h&&a.chineseMirrorUrl?a.chineseMirrorUrl:a.url,label:c}}),[i,j,b.version,h]),[o,p]=(0,f.useState)({menuVisible:!1,windowWidth:1400,searching:!1}),{direction:q,isMobile:r,bannerVisible:s,updateSiteConfig:t}=f.default.use(bb.f),u=(0,f.useRef)(null),v=(0,k._)(),{pathname:w,search:x}=v,{styles:y}=by(),[,z]=(0,aW.f)(bj.ANT_DESIGN_NOT_SHOW_BANNER,{initialValue:void 0}),[,A]=(0,aW.f)("ANT_LOCAL_TYPE_KEY",{initialValue:void 0}),B=(0,f.useCallback)(()=>{p(a=>({...a,menuVisible:!1}))},[]),C=(0,f.useCallback)(()=>{p(a=>({...a,windowWidth:window.innerWidth}))},[]),D=(0,f.useCallback)(a=>{p(b=>({...b,menuVisible:a}))},[]),E=()=>{t({direction:"rtl"!==q?"rtl":"ltr"})};(0,f.useEffect)(()=>{B()},[B,v]),(0,f.useEffect)(()=>(C(),window.addEventListener("resize",C),()=>{window.removeEventListener("resize",C),u.current&&clearTimeout(u.current)}),[C]);let F=(0,f.useCallback)(a=>{let b=window.location.href,c=window.location.pathname;if(/overview/.test(c)&&/0?[1-39][0-3]?x/.test(a)){window.location.href=b.replace(window.location.origin,a).replace(/\/components\/overview/,`/docs${/0(9|10)x/.test(a)?"":"/react"}/introduce`).replace(/\/$/,"");return}let d=new URL(b.replace(window.location.origin,a));d.host.includes("antgroup")?(d.pathname=`${d.pathname.replace(/\/$/,"")}/`,window.location.href=d.toString()):window.location.href=d.href.replace(/\/$/,"")},[]),G=(0,f.useCallback)(()=>{let a=`${window.location.protocol}//`,b=window.location.href.slice(a.length);A(L.z(w)?"en-US":"zh-CN"),window.location.href=a+b.replace(window.location.pathname,L.V(w,!L.z(w),x).pathname)},[w,x,A]),I=(0,f.useMemo)(()=>"rtl"!==q?"RTL":"LTR",[q]),J=(0,f.useMemo)(()=>"rtl"===q?{direction:"ltr",textAlign:"end"}:{},[q]),{menuVisible:K,windowWidth:M,searching:N}=o,O=["","index","index-cn"].includes(w),P="cn"===a,Q="rtl"===q,R=(0,aX.l)(),$=R?.title||"",_=R?.href||"",aa=null;M<1120?aa="crowded":M<1200&&(aa="narrow");let ab=(0,d.clsx)(y.header,"clearfix",{"home-header":O}),ac={isZhCN:P,isRTL:Q},ad=(0,c.jsx)(bq,{...ac,responsive:aa,isMobile:r,directionText:I,onLangChange:G,onDirectionChange:E},"nav"),ae=[ad,(0,c.jsx)(bu,{},"sponsors"),(0,c.jsx)(Y.f,{size:"small",variant:"filled",loading:j,className:y.versionSelect,defaultValue:b.version,onChange:F,styles:{popup:{root:J}},popupMatchSelectWidth:!1,getPopupContainer:a=>a.parentNode,options:l},"version"),(0,c.jsx)(bx,{onClick:G,value:L.z(w)?1:2,label1:"中",label2:"En",tooltip1:"中文 / English",tooltip2:"English / 中文"},"lang"),(0,c.jsx)(bx,{onClick:E,value:"rtl"===q?2:1,label1:(0,c.jsx)(bi,{className:y.dataDirectionIcon,direction:"ltr"}),tooltip1:"LTR",label2:(0,c.jsx)(bi,{className:y.dataDirectionIcon,direction:"rtl"}),tooltip2:"RTL",pure:!0,"aria-label":"RTL Switch Button"},"direction"),(0,c.jsx)(bf,{},"theme"),(0,c.jsx)("a",{href:"https://github.com/ant-design/ant-design",target:"_blank",rel:"noopener noreferrer",children:(0,c.jsx)(Z.f,{title:"GitHub",destroyOnHidden:!0,children:(0,c.jsx)(H.f,{type:"text",icon:(0,c.jsx)(S.f,{}),style:{fontSize:16}})})},"github")];M<1120?ae=N?[]:[ad]:M<1200&&(ae=N?[]:ae);let af=O?[{flex:"none"},{flex:"auto"}]:[{xxl:4,xl:5,lg:6,md:6,sm:24,xs:24},{xxl:20,xl:19,lg:18,md:18,sm:0,xs:0}];return(0,c.jsxs)("header",{className:ab,children:[r&&(0,c.jsx)(W.f,{classNames:{root:y.popoverMenu},placement:"bottomRight",content:ae,trigger:"click",open:K,arrow:{pointAtCenter:!0},onOpenChange:D,children:(0,c.jsx)(T.f,{className:"nav-phone-icon"})}),P&&s&&$&&_&&(0,c.jsx)(g.f,{theme:{token:{colorInfoBg:"linear-gradient(90deg, #84fab0, #8fd3f4)",colorTextBase:"#000"}},children:(0,c.jsx)(U.f,{className:y.banner,title:$&&_?(0,c.jsxs)(c.Fragment,{children:[(0,c.jsx)("span",{children:$}),(0,c.jsx)("a",{className:y.link,href:_,target:"_blank",rel:"noopener noreferrer",onClick:()=>{window.gtag?.("event","点击",{event_category:"top_banner",event_label:_})},children:"前往了解"})]}):null,type:"info",banner:!0,showIcon:!1,closable:{closeIcon:!0,onClose:()=>{t({bannerVisible:!1}),z((0,e.default)().toISOString())}}})}),(0,c.jsxs)(X.f,{style:{flexFlow:"nowrap",height:64},children:[(0,c.jsx)(V.f,{...af[0],children:(0,c.jsx)(bl,{...ac,location:v})}),(0,c.jsx)(V.f,{...af[1],children:(0,c.jsxs)("div",{className:y.menuRow,children:[(0,c.jsx)(aT,{}),!r&&ae]})})]})]})},bB=a.i(537755),bC=a.i(91595),S=S,bD=a.i(71780),bD=bD,bE=a.i(709238),bE=bE,bF=a.i(750636),bF=bF,bG=a.i(739561),bH=a.i(883376),bI=a.i(600321),bI=bI,bJ=a.i(207744),bJ=bJ,bK=a.i(930634),bL=a.i(65940),bL=bL,bM=a.i(516160),bN=a.i(964473),bO=a.i(987250),bP=a.i(845186),bQ=a.i(272043),bR=function(a){var b=a.prefixCls,c=a.icon,d=a.title,e=a.items,g=a.style,h=a.className;return f.default.createElement("div",{className:(0,bQ.default)("".concat(b,"-column"),h),style:g},(d||c)&&f.default.createElement("h2",null,c&&f.default.createElement("span",{className:"".concat(b,"-column-icon")},c),d),(void 0===e?[]:e).map(function(a,c){var d=a.LinkComponent||"a";return f.default.createElement("div",{className:(0,bQ.default)("".concat(b,"-item"),a.className),style:a.style,key:c},f.default.createElement(d,{href:a.url,to:"string"!=typeof d?a.url:void 0,target:a.openExternal?"_blank":void 0,rel:a.openExternal?"noopener noreferrer":void 0},a.icon&&f.default.createElement("span",{className:"".concat(b,"-item-icon")},a.icon),a.title),a.description&&f.default.createElement(f.default.Fragment,null,f.default.createElement("span",{className:"".concat(b,"-item-separator")},"-"),f.default.createElement("span",{className:"".concat(b,"-item-description")},a.description)))}))},bS=["prefixCls","className","style","bottom","columns","maxColumnsPerRow","backgroundColor","columnLayout","theme"],bT=function(a){var b=a.prefixCls,c=void 0===b?"rc-footer":b,d=a.className,e=a.style,g=a.bottom,h=a.columns,i=a.maxColumnsPerRow,j=a.backgroundColor,k=a.columnLayout,l=a.theme,m=void 0===l?"dark":l,n=(0,bP.f)(a,bS),o=(0,bQ.default)("".concat(c),d,(0,bO.f)({},"".concat(c,"-").concat(m),!!m)),p="number"==typeof i&&i>0;return f.default.createElement("footer",(0,bN.f)((0,bN.f)({},n),{},{className:o,style:(0,bN.f)((0,bN.f)({},e),{},{backgroundColor:j})}),f.default.createElement("section",{className:"".concat(c,"-container")},h&&h.length>0&&f.default.createElement("section",{className:"".concat(c,"-columns"),style:{justifyContent:k,flexWrap:p?"wrap":void 0}},h.map(function(a,b){var d=a.title,e=a.icon,g=a.style,h=a.className,j=a.items,k=(0,bN.f)({},g);return p&&(k.flex="0 0 ".concat(100/(i+1)+.1,"%")),f.default.createElement(bR,{key:b,prefixCls:c,title:d,icon:e,items:void 0===j?[]:j,style:k,className:h})}))),g&&f.default.createElement("section",{className:"".concat(c,"-bottom")},f.default.createElement("div",{className:"".concat(c,"-bottom-container")},g)))};let bU="ant-where-checker",bV={cn:{whereNotSupport:"你的浏览器不支持现代 CSS Selector，请使用现代浏览器（如 Chrome、Firefox 等等）查看官网。如果需要对旧版浏览器进行样式支持，欢迎查阅配置文档：",whereDocTitle:"兼容性调整（请使用现代浏览器访问）",whereDocUrl:"/docs/react/customize-theme-cn#兼容性调整"},en:{whereNotSupport:"Your browser not support modern CSS Selector. Please use modern browser to view (e.g. Chrome, Firefox, etc). If you want to compatible style with legacy browser, please refer to the configuration document:",whereDocTitle:"Compatible adjustment (Please use modern browser to visit)",whereDocUrl:"/docs/react/customize-theme#compatible-adjustment"}},bW=(0,q.l)(({css:a,cssVar:b})=>({container:a`
    position: fixed;
    inset-inline-start: 0;
    inset-inline-end: 0;
    top: 0;
    bottom: 0;
    z-index: 99999999;
    background-color: ${b.colorTextSecondary};
    display: flex;
    justify-content: center;
    align-items: center;
  `,alertBox:a`
    border: 1px solid ${b.colorWarningBorder};
    background-color: ${b.colorWarningBg};
    color: ${b.colorTextHeading};
    padding: ${b.paddingXS} ${b.paddingSM};
    border-radius: ${b.borderRadiusLG};
    z-index: 9999999999;
    line-height: 22px;
    width: 520px;
    a {
      color: ${b.colorPrimary};
      text-decoration-line: none;
    }
  `}));var bX=()=>{let[a]=(0,n.default)(bV),[b,d]=f.useState(!0);return(f.useEffect(()=>{let a=document.createElement("p");a.className=bU,a.style.position="fixed",a.style.pointerEvents="none",a.style.visibility="hidden",a.style.width="0",document.body.appendChild(a),(0,a7.updateCSS)(`
:where(.${bU}) {
  content: "__CHECK__";
}
    `,bU);let{content:b}=getComputedStyle(a);d(String(b).includes("CHECK")),document.body.removeChild(a),(0,a7.removeCSS)(bU)},[]),b)?null:(0,c.jsx)("div",{className:bW.container,children:(0,c.jsxs)("div",{className:bW.alertBox,children:[a.whereNotSupport," ",(0,c.jsx)("a",{href:a.whereDocUrl,children:a.whereDocTitle})]})})};let bY={cn:{owner:"蚂蚁集团和 Ant Design 开源社区"},en:{owner:"Ant Group and Ant Design Community"}},bZ=(0,q.o)(({cssVar:a,token:b,css:c},d)=>{let e=new x.FastColor((0,bM.default)("#f0f3fa","#fff")).onBackground(b.colorBgContainer).toHexString();return{holder:c`
      background: ${e};
    `,footer:c`
      background: ${e};
      color: ${a.colorTextSecondary};
      box-shadow: inset 0 106px 36px -116px rgba(0, 0, 0, 0.14);

      * {
        box-sizing: border-box;
      }

      h2,
      a {
        color: ${a.colorText};
      }
      .rc-footer-column {
        margin-bottom: ${60*!!d}px;
        :last-child {
          margin-bottom: ${20*!!d}px;
        }
      }
      .rc-footer-item-icon {
        top: -1.5px;
      }
      .rc-footer-container {
        max-width: 1208px;
        margin-inline: auto;
        padding-inline: ${a.marginXXL};
      }
      .rc-footer-bottom {
        box-shadow: inset 0 106px 36px -116px rgba(0, 0, 0, 0.14);
        .rc-footer-bottom-container {
          font-size: ${a.fontSize};
        }
      }
    `}});var b$=()=>{let a=(0,o.f)(),[b,d]=(0,n.default)(bY),{isMobile:e}=f.default.use(bb.f),{styles:g}=bZ(e),{getLink:h}=a,i=f.default.useMemo(()=>{let a="cn"===d,b={title:(0,c.jsx)(aE.f,{id:"app.footer.resources"}),items:[{title:"Ant Design X",url:a?"https://ant-design-x.antgroup.com":"https://x.ant.design",openExternal:!0},{title:"Ant Design Charts",url:a?"https://ant-design-charts.antgroup.com":"https://charts.ant.design",openExternal:!0},{title:"Ant Design Pro",url:"https://pro.ant.design",openExternal:!0},{title:"Pro Components",url:a?"https://pro-components.antdigital.dev":"https://procomponents.ant.design",openExternal:!0},{title:"Ant Design Mobile",url:a?"https://ant-design-mobile.antgroup.com/zh":"https://mobile.ant.design",openExternal:!0},{title:"Ant Design Mini",url:a?"https://ant-design-mini.antgroup.com/":"https://mini.ant.design",openExternal:!0},{title:"Ant Design Web3",url:a?"https://web3.antdigital.dev":"https://web3.ant.design",openExternal:!0},{title:"Ant Design Landing",description:(0,c.jsx)(aE.f,{id:"app.footer.landing"}),url:"https://landing.ant.design",openExternal:!0},{title:"Scaffolds",description:(0,c.jsx)(aE.f,{id:"app.footer.scaffolds"}),url:"https://scaffold.ant.design",openExternal:!0},{title:"Umi",description:(0,c.jsx)(aE.f,{id:"app.footer.umi"}),url:"https://umijs.org",openExternal:!0},{title:"dumi",description:(0,c.jsx)(aE.f,{id:"app.footer.dumi"}),url:"https://d.umijs.org",openExternal:!0},{title:"qiankun",description:(0,c.jsx)(aE.f,{id:"app.footer.qiankun"}),url:"https://qiankun.umijs.org",openExternal:!0},{title:"Ant Motion",description:(0,c.jsx)(aE.f,{id:"app.footer.motion"}),url:"https://motion.ant.design",openExternal:!0},{title:(0,c.jsx)(aE.f,{id:"app.footer.chinamirror"}),url:"https://ant-design.antgroup.com"}]},e={title:(0,c.jsx)(aE.f,{id:"app.footer.community"}),items:[{icon:(0,c.jsx)(bB.f,{}),title:(0,c.jsx)(aE.f,{id:"app.footer.awesome"}),url:"https://github.com/websemantics/awesome-ant-design",openExternal:!0},{icon:(0,c.jsx)(bF.f,{}),title:"Medium",url:"http://medium.com/ant-design/",openExternal:!0},{icon:(0,c.jsx)(bK.f,{}),title:"X",url:"http://x.com/antdesignui",openExternal:!0},{icon:(0,c.jsx)("img",{draggable:!1,src:"https://gw.alipayobjects.com/zos/rmsportal/XuVpGqBFxXplzvLjJBZB.svg",width:16,height:16,alt:"yuque logo"}),title:(0,c.jsx)(aE.f,{id:"app.footer.yuque.repo"}),url:"https://yuque.com/ant-design/ant-design",openExternal:!0},{icon:(0,c.jsx)(bL.f,{style:{color:"#056de8"}}),title:(0,c.jsx)(aE.f,{id:"app.footer.zhihu"}),url:"https://www.zhihu.com/column/c_1564262000561106944",openExternal:!0},{icon:(0,c.jsx)(bL.f,{style:{color:"#056de8"}}),title:(0,c.jsx)(aE.f,{id:"app.footer.zhihu.xtech"}),url:"https://www.zhihu.com/column/c_1543658574504751104",openExternal:!0},{icon:(0,c.jsx)("img",{draggable:!1,src:"https://gw.alipayobjects.com/zos/rmsportal/mZBWtboYbnMkTBaRIuWQ.png",width:16,height:16,alt:"seeconf logo"}),title:"SEE Conf",description:(0,c.jsx)(aE.f,{id:"app.footer.seeconf"}),url:"https://seeconf.antfin.com/",openExternal:!0}]};return a&&e.items.push({icon:(0,c.jsx)(bJ.f,{}),title:(0,c.jsx)(aE.f,{id:"app.footer.work_with_us"}),url:h("/docs/resources",{cn:"加入我们",en:"JoinUs"}),LinkComponent:aG.f}),[b,e,{title:(0,c.jsx)(aE.f,{id:"app.footer.help"}),items:[{icon:(0,c.jsx)(S.f,{}),title:"GitHub",url:"https://github.com/ant-design/ant-design",openExternal:!0},{icon:(0,c.jsx)(bD.f,{}),title:(0,c.jsx)(aE.f,{id:"app.footer.change-log"}),url:h("/changelog"),LinkComponent:aG.f},{icon:(0,c.jsx)(bH.f,{}),title:(0,c.jsx)(aE.f,{id:"app.footer.faq"}),url:h("/docs/react/faq"),LinkComponent:aG.f},{icon:(0,c.jsx)(bI.f,{}),title:"For Agents",url:a?"https://ant.design/docs/react/for-agents-cn.md":"https://ant.design/docs/react/for-agents.md",openExternal:!0},{icon:(0,c.jsx)(bC.f,{}),title:(0,c.jsx)(aE.f,{id:"app.footer.bug-report"}),url:"https://new-issue.ant.design/",openExternal:!0},{icon:(0,c.jsx)(bE.f,{}),title:(0,c.jsx)(aE.f,{id:"app.footer.issues"}),url:"https://github.com/ant-design/ant-design/issues",openExternal:!0},{icon:(0,c.jsx)(bG.f,{}),title:(0,c.jsx)(aE.f,{id:"app.footer.discussions"}),url:"https://github.com/ant-design/ant-design/discussions",openExternal:!0},{icon:(0,c.jsx)(bH.f,{}),title:(0,c.jsx)(aE.f,{id:"app.footer.stackoverflow"}),url:"http://stackoverflow.com/questions/tagged/antd",openExternal:!0},{icon:(0,c.jsx)(bH.f,{}),title:(0,c.jsx)(aE.f,{id:"app.footer.segmentfault"}),url:"https://segmentfault.com/t/antd",openExternal:!0}]},{icon:(0,c.jsx)("img",{draggable:!1,src:"https://gw.alipayobjects.com/zos/rmsportal/nBVXkrFdWHxbZlmMbsaH.svg",width:22,height:22,alt:"Ant XTech logo"}),title:(0,c.jsx)(aE.f,{id:"app.footer.more-product"}),items:[{icon:(0,c.jsx)("img",{draggable:!1,src:"https://gw.alipayobjects.com/zos/rmsportal/XuVpGqBFxXplzvLjJBZB.svg",width:16,height:16,alt:"yuque logo"}),title:(0,c.jsx)(aE.f,{id:"app.footer.yuque"}),url:"https://yuque.com",description:(0,c.jsx)(aE.f,{id:"app.footer.yuque.slogan"}),openExternal:!0},{icon:(0,c.jsx)("img",{draggable:!1,src:"https://gw.alipayobjects.com/zos/antfincdn/nc7Fc0XBg5/8a6844f5-a6ed-4630-9177-4fa5d0b7dd47.png",width:16,height:16,alt:"AntV logo"}),title:"AntV",url:"https://antv.antgroup.com",description:(0,c.jsx)(aE.f,{id:"app.footer.antv.slogan"}),openExternal:!0},{icon:(0,c.jsx)("img",{draggable:!1,src:"https://www.eggjs.org/logo.svg",alt:"Egg logo",width:16,height:16}),title:"Egg",url:"https://eggjs.org",description:(0,c.jsx)(aE.f,{id:"app.footer.egg.slogan"}),openExternal:!0},{icon:(0,c.jsx)("img",{draggable:!1,src:"https://gw.alipayobjects.com/zos/rmsportal/DMDOlAUhmktLyEODCMBR.ico",width:16,height:16,alt:"Kitchen logo"}),title:"Kitchen",description:(0,c.jsx)(aE.f,{id:"app.footer.kitchen"}),url:"https://kitchen.alipay.com",openExternal:!0},{icon:(0,c.jsx)("img",{draggable:!1,src:"https://mdn.alipayobjects.com/huamei_j9rjmc/afts/img/A*3ittT5OEo2gAAAAAAAAAAAAADvGmAQ/original",width:16,height:16,alt:"Galacean logo"}),title:(0,c.jsx)(aE.f,{id:"app.footer.galacean"}),description:(0,c.jsx)(aE.f,{id:"app.footer.galacean.slogan"}),url:"https://galacean.antgroup.com/",openExternal:!0},{icon:(0,c.jsx)("img",{draggable:!1,src:"https://mdn.alipayobjects.com/huamei_4qpv3u/afts/img/iH6wQKX4WCYAAAAAAAAAAAAAeocTAQFr/original",width:16,height:16,alt:"WeaveFox logo"}),title:(0,c.jsx)(aE.f,{id:"app.footer.weavefox"}),description:(0,c.jsx)(aE.f,{id:"app.footer.weavefox.slogan"}),url:"https://weavefox.cn/",openExternal:!0},{icon:(0,c.jsx)("img",{draggable:!1,src:"https://gw.alipayobjects.com/zos/rmsportal/nBVXkrFdWHxbZlmMbsaH.svg",width:16,height:16,alt:"xtech logo"}),title:(0,c.jsx)(aE.f,{id:"app.footer.xtech"}),url:"https://xtech.antfin.com/",openExternal:!0},{icon:(0,c.jsx)(aY.f,{}),title:(0,c.jsx)(aE.f,{id:"app.footer.theme"}),url:h("/theme-editor"),LinkComponent:aG.f}]}]},[h,d]);return(0,c.jsxs)(c.Fragment,{children:[(0,c.jsx)(bT,{columns:i,className:g.footer,bottom:(0,c.jsxs)(c.Fragment,{children:[(0,c.jsxs)("div",{style:{opacity:"0.4"},children:["Made with ",(0,c.jsx)("span",{style:{color:"#fff"},children:"❤"})," by"]}),(0,c.jsx)("div",{children:b.owner})]})}),(0,c.jsx)(bX,{})]})},b_=a=>{let{children:b,title:d,desc:e}=a;return(0,c.jsxs)(c.Fragment,{children:[(0,c.jsxs)(j.l,{children:[(0,c.jsx)("title",{children:d}),(0,c.jsx)("meta",{property:"og:title",content:d}),e&&(0,c.jsx)("meta",{name:"description",content:e})]}),(0,c.jsx)("div",{style:{minHeight:"100vh"},children:b}),(0,c.jsx)(b$,{})]})},b0=a.i(57170),b1=a.i(974398),b2=a.i(687800),b3=()=>{let a=(0,b2.T)(),[b,d]=f.default.useMemo(()=>[a.frontmatter.subtitle||a.frontmatter.title?`${a.frontmatter.subtitle||""} ${a.frontmatter?.title||""} - Ant Design`:"404 Not Found - Ant Design",a.frontmatter.description||""],[a]);return(0,c.jsxs)(j.l,{children:[(0,c.jsx)("title",{children:b}),(0,c.jsx)("meta",{property:"og:title",content:b}),d&&(0,c.jsx)("meta",{name:"description",content:d})]})},b4=a.i(6924),b5=a.i(175072),b6=a.i(952169),b7=a.i(469146),b8=a.i(131254);let b9=["scroll","resize"],ca=(0,q.o)(({cssVar:a,token:b,css:c})=>{let{antCls:d}=b,{boxShadowSecondary:e}=a;return{affixTabs:c`
      position: fixed;
      top: 0;
      inset-inline-end: 0;
      inset-inline-start: 0;
      z-index: 1001;
      padding: 0 40px;
      background: #fff;
      box-shadow: ${e};
      transform: translate3d(0, -100%, 0);
      opacity: 0;
      transition:
        opacity ${a.motionDurationSlow},
        transform ${a.motionDurationSlow};

      ${d}-tabs {
        max-width: 1208px;
        margin: 0 auto;

        ${d}-tabs-nav {
          margin: 0;

          &::before {
            border-bottom-color: transparent;
          }

          ${d}-tabs-tab {
            padding: 21px 0;
          }
        }
      }
    `,affixTabsFixed:c`
      transform: translate3d(0, 0, 0);
      opacity: 1;
    `,span:c`
      text-transform: capitalize;
    `}});var cb=()=>{let a=(0,a8.f)(),b=f.useRef(null),e=f.useRef([]),[g,h]=f.useState(!1),[i,j]=f.useState(void 0),{styles:{affixTabs:k,affixTabsFixed:l,span:m}}=ca(),n=c=>{let d=document.getElementById(c);if(d){let c=d.offsetTop-b.current.offsetHeight-32;(0,b7.f)(c,{duration:a?0:void 0})}};f.useEffect(()=>{e.current=Array.from(document.querySelectorAll("h2[id]")).map(({id:a})=>a),h(!0)},[]),f.useEffect(()=>{let a=decodeURIComponent((location.hash||"").slice(1));a&&n(a)},[g]);let o=f.useMemo(()=>(0,b8.default)(function(){let{scrollY:a}=window,c=b.current.offsetHeight;for(let b=e.current.length-1;b>=0;b-=1){let d=e.current[b];if(document.getElementById(d).offsetTop-c-32<=a)return void j(d)}j(void 0)}),[]);return f.useEffect(()=>(b9.forEach(a=>{window.addEventListener(a,o)}),o(),()=>{b9.forEach(a=>{window.removeEventListener(a,o)})}),[o]),(0,c.jsx)("div",{className:(0,d.clsx)(k,i&&l),ref:b,children:(0,c.jsx)(b6.f,{activeKey:i,centered:!0,size:"large",onChange:n,items:e.current.map(a=>({key:a,label:(0,c.jsx)("span",{className:m,children:a.replace(/-/g," ")})}))})})};let cc=(0,q.o)(({cssVar:a,token:b,css:c},d)=>({resourcePage:c`
      footer {
        margin-top: 176px;
        .rc-footer-container {
          max-width: ${1208}px;
          margin: 0 auto;
          padding-inline-end: 0;
          padding-inline-start: 0;
        }
      }
    `,resourceContent:c`
      padding: 0 ${40}px;
      max-width: ${1208}px;
      margin: 0 auto;
      box-sizing: content-box;
      min-height: 100vh;

      @media only screen and (max-width: 767.99px) {
        & {
          article {
            padding: 0 ${24}px;
          }
          ${b.antCls}-col {
            padding-top: ${a.padding} !important;
            padding-bottom: ${a.padding} !important;
          }
        }
      }
    `,banner:c`
      padding: 0 ${40}px;
      overflow: hidden;
      ${d?"":"background: url('https://gw.alipayobjects.com/mdn/rms_08e378/afts/img/A*y_r7RogIG1wAAAAAAAAAAABkARQnAQ');"}
      background-size: cover;

      h1 {
        box-sizing: content-box;
        max-width: ${1208}px;
        margin: 56px auto 16px;
      }

      section {
        max-width: ${1208}px;
        margin: 0 auto 56px;
        font-weight: 200;
        font-size: ${a.fontSizeLG};
        line-height: 24px;
      }

      @media only screen and (max-width: 767.99px) {
        & {
          margin: 0 -${24}px;
          padding: 0 ${24}px;
        }
      }
    `}));var cd=({children:a})=>{let b=f.default.use(b5.f),{styles:d}=cc(b),e=(0,b2.T)(),h=(0,c.jsxs)(b0.f,{children:[(0,c.jsx)(b3,{}),(0,c.jsxs)("div",{id:"resources-page",className:d.resourcePage,children:[(0,c.jsx)(cb,{}),(0,c.jsxs)("div",{className:d.banner,children:[(0,c.jsxs)(b1.f.Title,{style:{fontSize:30},children:[e.frontmatter?.title,(0,c.jsx)(b4.f,{title:(0,c.jsx)(aE.f,{id:"app.content.edit-page"}),filename:e.frontmatter.filename})]}),(0,c.jsx)("section",{children:e.frontmatter.description})]}),(0,c.jsx)("div",{className:d.resourceContent,children:a}),(0,c.jsx)(b$,{})]})]});return b?h:(0,c.jsx)(g.f,{theme:{token:{colorBgLayout:"#fff"}},children:h})},ce=a.i(897283),cf=a.i(741214),cg=a.i(997643),ch=a.i(564062),ci=a.i(596766),ci=ci,cj=a.i(265992),ck=a.i(418037),S=S,bD=bD,bE=bE,cl=a.i(977892),cm=a.i(208745),cn=a.i(360945),co=a.i(906491),cp=a.i(809952),cq=a.i(921478);let cr=async a=>{let b,c=await fetch(a,{headers:{Accept:"application/vnd.github+json"}}),d=await c.json();return"number"!=typeof(b=d?.total_count)||Number.isNaN(b)?0:d.total_count},cs={revalidateOnReconnect:!0,dedupingInterval:6e4,shouldRetryOnError:!0,errorRetryCount:3};var ct=a.i(767372),cu=a.i(290265),cv=a.i(768215);let cw={cn:()=>a.A(634553).then(a=>a.default),en:()=>a.A(628139).then(a=>a.default)},cx=(0,q.o)(({cssVar:a,token:b,css:c})=>({listWrap:c`
    > li {
      line-height: 2;
    }
  `,linkRef:c`
    margin-inline-start: ${a.marginXS};
  `,bug:c`
    font-size: ${a.fontSize};
    color: #aaa;
    margin-inline-start: ${a.marginXS};
    display: inline-block;
    vertical-align: inherit;
    cursor: pointer;
    &:hover {
      color: #333;
    }
  `,bugReasonTitle:c`
    padding: ${a.paddingXXS} ${a.paddingXS};
  `,bugReasonList:c`
    width: 100%;
    max-width: 100%;
    li {
      padding: ${a.paddingXXS} ${a.paddingXS};
      a {
        display: flex;
        align-items: center;
        gap: ${a.marginXXS};
      }
    }
  `,extraLink:c`
    font-size: ${a.fontSize};
  `,drawerContent:{position:"relative",[`> ${b.antCls}-drawer-body`]:{scrollbarWidth:"thin",scrollbarGutter:"stable"}},versionWrap:c`
    margin-bottom: 1em;
  `,versionTitle:c`
    height: 28px;
    line-height: 28px;
    font-weight: 600;
    font-size: 20px;
    margin: 0 !important;
    padding: 0;
  `,versionTag:c`
    user-select: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    &:last-child {
      margin-inline-end: 0;
    }
  `})),cy={cn:{full:"查看完整日志",changelog:"更新日志",loading:"加载中...",empty:"暂无更新",bugList:"Bug 版本"},en:{full:"Full Changelog",changelog:"Changelog",loading:"loading...",empty:"Nothing update",bugList:"Bug Versions"}},cz=a=>{let{changelog:b=""}=a,d=f.default.useMemo(()=>{let a=[],d=!1,e=!1,f="";for(let g=0;g<b.length;g+=1){let h=b[g],i="*"===h&&"*"===b[g+1];if("`"===h||i){let b=f;d?b=(0,c.jsx)("code",{children:b},`code-${g}`):e&&(b=(0,c.jsx)("strong",{children:b},`strong-${g}`)),a.push(b),f="","`"===h?d=!d:i&&(e=!e,g+=1)}else f+=h}return a.push(f),a},[b]);return(0,c.jsx)("span",{children:d})},cA=({refs:a,contributors:b})=>{let{styles:d}=cx();return(0,c.jsxs)(c.Fragment,{children:[a?.map(a=>(0,c.jsx)(f.default.Fragment,{children:(0,c.jsxs)("a",{className:d.linkRef,href:a,target:"_blank",rel:"noopener noreferrer",children:["#",a.match(/[^/]+$/)?.[0]]},a)},a)),b?.map(a=>(0,c.jsx)(f.default.Fragment,{children:(0,c.jsxs)("a",{className:d.linkRef,href:`https://github.com/${a}`,target:"_blank",rel:"noopener noreferrer",children:["@",a]},a)},a))]})},cB=({changelogList:a})=>{let b=[],{styles:d}=cx(),e=a.length;for(let d=0;d<e;d+=1){let{refs:f,changelog:g,contributors:h}=a[d],i=a[d+1]?.changelog||"";if(d+1<e&&i.trim().startsWith("<img")){let a=new DOMParser().parseFromString(i,"text/html").querySelector("img");b.push((0,c.jsxs)("li",{children:[(0,c.jsx)(cz,{changelog:g}),(0,c.jsx)(cA,{refs:f,contributors:h}),(0,c.jsx)("br",{}),(0,c.jsx)("img",{draggable:!1,src:a?.getAttribute("src")||"",alt:a?.getAttribute("alt")||"",width:a?.getAttribute("width")||""})]},`img-${d}`)),d+=1}else b.push((0,c.jsxs)("li",{children:[(0,c.jsx)(cz,{changelog:g}),(0,c.jsx)(cA,{refs:f,contributors:h})]},`changelog-${d}`))}return(0,c.jsx)("ul",{className:d.listWrap,children:b})};var cC=a=>{let{children:b}=a,[d,e]=(0,n.default)(cy),[g,h]=f.default.useState(!1),{pathname:i}=(0,o.f)(),{styles:j}=cx(),k=((a,b)=>{let{data:c,error:d,isLoading:e}=(0,aU.f)(b?`component-changelog-${b}`:null,cw[b]);if(d||e||!c)return[];let f=a.replace(/-/g,""),g=Object.keys(c).find(a=>a.toLowerCase()===f.toLowerCase());return g&&c?.[g]||[]})(i.match(/\/components\/([^/]+)/)?.[1]||"",e),l=f.default.useMemo(()=>{let a={};return k?.forEach(b=>{a[b.version]=a[b.version]||[],a[b.version].push(b)}),Object.keys(a).map(b=>{let f=a[b],g=(0,L.L)(b);return{children:(0,c.jsxs)(b1.f,{children:[(0,c.jsxs)(I.f,{className:j.versionWrap,justify:"flex-start",align:"center",gap:"middle",children:[(0,c.jsxs)(H.f,{color:"default",className:j.versionTitle,variant:"link",href:`/changelog${"cn"===e?"-cn":""}/#${b.replace(/\./g,"").replace(/\s.*/g,"-")}`,children:[b,g.match&&(0,c.jsx)(W.f,{destroyOnHidden:!0,placement:"right",title:(0,c.jsx)("span",{className:j.bugReasonTitle,children:d.bugList}),content:(0,c.jsx)("ul",{className:j.bugReasonList,children:g.reason.map((a,b)=>(0,c.jsx)("li",{children:(0,c.jsxs)("a",{target:"_blank",rel:"noopener noreferrer",href:a,children:[(0,c.jsx)(bC.f,{}),a?.replace(/#.*$/,"")?.replace(/^https:\/\/github\.com\/ant-design\/ant-design\/(issues|pull)\//,"#")]})},`reason-${b}`))}),children:(0,c.jsx)(bC.f,{className:j.bug})})]}),(0,c.jsx)(cu.f,{className:j.versionTag,variant:"filled",color:"blue",children:f[0]?.releaseDate})]}),(0,c.jsx)(cB,{changelogList:f})]})}})},[e,k,d.bugList,j.bug,j.bugReasonList,j.bugReasonTitle,j.versionTag,j.versionTitle,j.versionWrap]);return i.startsWith("/components/")&&k&&k.length?(0,c.jsxs)(c.Fragment,{children:[(0,f.isValidElement)(b)&&(0,f.cloneElement)(b,{onClick:()=>h(!0)}),(0,c.jsx)(ct.f,{destroyOnHidden:!0,className:j.drawerContent,title:d.changelog,extra:(0,c.jsx)(bc.f,{className:j.extraLink,to:`/changelog${"cn"===e?"-cn":""}`,children:d.full}),open:g,size:"large",onClose:()=>h(!1),children:(0,c.jsx)(cv.f,{items:l})})]}):null},cD=({children:a})=>(0,c.jsx)(f.default.Suspense,{fallback:"...",children:(0,c.jsx)(cC,{children:a})});let cE={cn:{import:"使用",copy:"复制",copied:"已复制",source:"反馈",docs:"文档",edit:"编辑此页",changelog:"更新日志",design:"设计指南",version:"版本",issueNew:"提交问题",issueOpen:"待解决",copyError:"复制失败"},en:{import:"Import",copy:"Copy",copied:"Copied",source:"GitHub",docs:"Docs",edit:"Edit this page",changelog:"Changelog",design:"Design",version:"Version",issueNew:"Issue",issueOpen:"Open issues",copyError:"Copy failed"}},cF=(0,q.o)(({cssVar:a,token:b})=>({code:q.m`
    cursor: pointer;
    position: relative;
    display: inline-flex;
    align-items: center;
    column-gap: ${a.paddingXXS};
    border-radius: ${a.borderRadiusSM};
    padding-inline: ${a.paddingXXS} !important;
    transition: all ${a.motionDurationSlow} !important;
    font-family: ${b.codeFamily};
    color: ${a.colorTextSecondary} !important;
    &:hover {
      background: ${a.controlItemBgHover};
    }
    a&:hover {
      text-decoration: underline !important;
    }
  `,icon:q.m`
    margin-inline-end: ${a.marginXXS};
  `}));var cG=a=>{let{component:b,source:d,filename:e,llmsPath:g,version:i,designUrl:j,searchTitleKeywords:k,repo:l,showImport:m=!0,showEdit:o=!0,showChangelog:p=!0}=a,{token:q}=h.f.useToken(),[r,s]=(0,n.default)(cE),t="cn"===s,{styles:u}=cF(),[v,w,x]=f.default.useMemo(()=>{if("true"===String(d)&&b){let a=(0,cp.default)(b);return[`https://github.com/${l}/blob/master/components/${a}`,`components/${a}`,`/components/${a}${t?"-cn":""}.md`]}return"string"!=typeof d?[null,null,null]:[d,d,null]},[b,l,d,t]),y=g??x,z=o&&e||j||y||p,{issueCount:A,issueCountLoading:B,issueNewUrl:C,issueSearchUrl:D}=(a=>{let{repo:b,enabled:c=!0,proxyEndpoint:d,titleKeywords:e}=a,g=(0,f.useMemo)(()=>{let a=(e||[]).filter(Boolean).map(encodeURIComponent),c=a.length>0?a.join("%20OR%20"):"",d=c?`in:title+(${c})`:"in:title",f=`repo:${b}+is:issue+is:open+${d}`;return`https://api.github.com/search/issues?q=${f}`},[b,e]),{data:h,error:i,isLoading:j}=(0,aU.f)((c?d||g:null)||null,cr,cs);return{issueCount:h,issueCountError:i,issueCountLoading:j,issueNewUrl:`https://github.com/${b}/issues/new/choose`,issueSearchUrl:(0,f.useMemo)(()=>{let a=(e||[]).filter(Boolean).map(String),c=a.length>0?`(${a.map(a=>`is:issue in:title ${a}`).join(" OR ")})`:"",d=`is:open ${c}`.trim();return`https://github.com/${b}/issues?q=${encodeURIComponent(d)}`},[b,e])}})({repo:l,enabled:!!v,titleKeywords:k}),[E,F]=f.default.useState(!1),G="Icon"===b?"import { AntDesignOutlined } from '@ant-design/icons';":b?`import { ${"Notification"===b||"Message"===b?b.toLowerCase():b} } from 'antd';`:"";return(0,c.jsxs)(c.Fragment,{children:[(0,c.jsx)(cm.f,{size:"small",colon:!1,column:1,style:{marginTop:q.margin},styles:{label:{paddingInlineEnd:q.padding,width:56}},items:[m&&b&&{label:r.import,children:(0,c.jsx)(Z.f,{placement:"right",title:E?r.copied:r.copy,onOpenChange:a=>{a&&F(!1)},children:(0,c.jsx)(b1.f.Text,{className:u.code,style:{cursor:"pointer"},onClick:async()=>{await (0,co.f)(G),F(!0)},children:G})})},v&&{label:r.source,children:(0,c.jsxs)(I.f,{justify:"flex-start",align:"center",gap:"small",children:[(0,c.jsxs)(b1.f.Link,{className:u.code,href:v,target:"_blank",children:[(0,c.jsx)(S.f,{className:u.icon}),(0,c.jsx)("span",{children:w})]}),(0,c.jsxs)(b1.f.Link,{className:u.code,href:C,target:"_blank",children:[(0,c.jsx)(bC.f,{className:u.icon}),(0,c.jsx)("span",{children:r.issueNew})]}),(0,c.jsxs)(b1.f.Link,{className:u.code,href:D,target:"_blank",children:[(0,c.jsx)(bE.f,{className:u.icon}),(0,c.jsxs)("span",{children:[r.issueOpen," ",B?(0,c.jsx)(cl.f,{}):A]})]})]})},z&&{label:r.docs,children:(0,c.jsxs)(I.f,{justify:"flex-start",align:"center",gap:"small",children:[o&&e&&(0,c.jsxs)(b1.f.Link,{className:u.code,href:`https://github.com/${l}/edit/master/${e}`,target:"_blank",children:[(0,c.jsx)(cj.f,{className:u.icon}),(0,c.jsx)("span",{children:r.edit})]}),j&&(0,c.jsxs)(bc.f,{className:u.code,to:j,children:[(0,c.jsx)(ci.f,{className:u.icon}),(0,c.jsx)("span",{children:r.design})]}),y&&(0,c.jsxs)(b1.f.Link,{className:u.code,href:y,target:"_blank",rel:"noopener noreferrer",children:[(0,c.jsx)(ck.f,{className:u.icon}),(0,c.jsx)("span",{children:"LLMs.md"})]}),p&&(0,c.jsx)(cD,{children:(0,c.jsxs)(b1.f.Link,{className:u.code,children:[(0,c.jsx)(bD.f,{className:u.icon}),(0,c.jsx)("span",{children:r.changelog})]})})]})},!!cq.default.valid(i)&&{label:r.version,children:(0,c.jsx)(b1.f.Text,{className:u.code,children:t?`自 ${i} 起支持`:`supported since ${i}`})}].filter(Boolean)}),(0,c.jsx)(cn.f,{})]})},cH=a.i(632311),cI=a.i(686111);let cJ={cn:{deprecated:"废弃",updated:"更新",new:"新增"},en:{deprecated:"DEPRECATED",updated:"UPDATED",new:"NEW"}},cK=(0,q.l)(({css:a,cssVar:b})=>({link:a`
    display: flex;
    align-items: center;
    justify-content: space-between;
  `,tag:a`
    margin-inline-end: 0;
  `,subtitle:a`
    font-weight: normal;
    font-size: ${b.fontSizeSM};
    opacity: 0.8;
    margin-inline-start: ${b.marginSM};
  `})),cL=a=>{let{before:b,after:e,link:f,title:g,subtitle:h,search:i,tag:j,className:k}=a,[l]=(0,n.default)(cJ);if(!b&&!e){let a;return(0,c.jsxs)(bc.f,{to:`${f}${i}`,className:(0,d.clsx)(k,{[cK.link]:j}),children:[(0,c.jsxs)(I.f,{justify:"flex-start",align:"center",children:[g&&(0,c.jsx)("span",{children:g}),h&&(0,c.jsx)("span",{className:cK.subtitle,children:h})]}),j&&(0,c.jsx)(cu.f,{variant:"filled",className:(0,d.clsx)(cK.tag),color:(a=>{switch(a?.toUpperCase()){case"UPDATED":return"processing";case"DEPRECATED":return"red";default:return"success"}})(j),children:l[(a=j.replace(/VERSION/i,K.f)).toLowerCase()]??a})]})}return(0,c.jsxs)(bc.f,{to:`${f}${i}`,className:k,children:[b,g,h&&(0,c.jsx)("span",{className:cK.subtitle,children:h}),e]})};var cM=(a={})=>{let b=(0,bn.o)(),{pathname:d,search:e}=(0,o.f)(),g=(0,bn.G)(),{before:h,after:i}=a;return[(0,f.useMemo)(()=>{let a=[...g??[]];if(d.startsWith("/docs/spec")){let b=a.splice(0,1);a.push(...b)}if(d.startsWith("/docs/react")){let c=Object.entries(b).find(([a])=>a.startsWith("/changelog"))?.[1];c&&a.splice(1,0,c[0])}if(d.startsWith("/changelog")){let c=Object.entries(b).find(([a])=>a.startsWith("/docs/react"))?.[1];c&&(a.unshift(c[0]),a.push(...c.slice(1)))}return a?.reduce((a,b)=>{if(b?.title)if(d.startsWith("/docs/spec")){let d=b.children.reduce((a,b)=>{let c=b.frontmatter?.type??"default";return a[c]||(a[c]=[]),a[c].push(b),a},{}),f=[];f.push(...d.default?.map(a=>({label:(0,c.jsxs)(bc.f,{to:`${a.link}${e}`,children:[h,a?.title,i]}),key:a.link.replace(/(-cn$)/g,"")}))??[]),Object.entries(d).forEach(([a,b])=>{"default"!==a&&f.push({type:"group",label:a,key:a,children:b?.map(a=>({label:(0,c.jsxs)(bc.f,{to:`${a.link}${e}`,children:[h,a?.title,i]}),key:a.link.replace(/(-cn$)/g,"")}))})}),a.push({label:b?.title,key:b?.title,children:f})}else a.push({type:"group",label:b?.title,key:b?.title,children:b.children?.map(a=>({label:(0,c.jsx)(cL,{before:h,after:i,link:a.link,title:a?.title,subtitle:a.frontmatter?.subtitle,search:e,tag:a.frontmatter?.tag}),key:a.link.replace(/(-cn$)/g,"")}))});else{let d=b.children||[];d.every(a=>a?.frontmatter?.date)&&d.sort((a,b)=>a.frontmatter?.date>b.frontmatter?.date?-1:1),a.push(...d.map(a=>({label:(0,c.jsx)(cL,{before:h,after:i,link:a.link,title:a?.title,search:e,tag:a.frontmatter?.tag}),key:a.link.replace(/(-cn$)/g,"")})))}return a},[])??[]},[g,d,b,e,h,i]),d]};let cN=(0,q.o)(({cssVar:a,token:b,css:c})=>{let{iconCls:d}=b,{colorSplit:e,fontSizeIcon:f}=a;return{prevNextNav:c`
      width: calc(100% - 234px);
      margin-inline-end: 170px;
      margin-inline-start: 64px;
      overflow: hidden;
      font-size: ${a.fontSize};
      border-top: ${a.lineWidth} ${a.lineType} ${e};
      display: flex;
    `,pageNav:c`
      flex: 1;
      height: 72px;
      line-height: 72px;
      text-decoration: none;

      ${d} {
        color: #999;
        font-size: ${f};
        transition: all ${a.motionDurationSlow};
      }

      .chinese {
        margin-inline-start: ${a.marginXXS};
      }
    `,prevNav:c`
      text-align: start;
      display: flex;
      justify-content: flex-start;
      align-items: center;

      .footer-nav-icon-after {
        display: none;
      }

      .footer-nav-icon-before {
        position: relative;
        line-height: 0;
        vertical-align: middle;
        transition: inset-inline-end ${a.motionDurationSlow};
        margin-inline-end: 1em;
        inset-inline-end: 0;
      }

      &:hover .footer-nav-icon-before {
        inset-inline-end: 0.2em;
      }
    `,nextNav:c`
      text-align: end;
      display: flex;
      justify-content: flex-end;
      align-items: center;

      .footer-nav-icon-before {
        display: none;
      }

      .footer-nav-icon-after {
        position: relative;
        margin-bottom: 1px;
        line-height: 0;
        vertical-align: middle;
        transition: inset-inline-start ${a.motionDurationSlow};
        margin-inline-start: 1em;
        inset-inline-start: 0;
      }

      &:hover .footer-nav-icon-after {
        inset-inline-start: 0.2em;
      }
    `}}),cO=a=>Array.isArray(a)?a.reduce((a,b)=>b?"children"in b&&b.children?a.concat(cO(b.children)??[]):a.concat(b):a,[]):null;var cP=({rtl:a})=>{let{styles:b}=cN(),e={className:"footer-nav-icon-before"},g={className:"footer-nav-icon-after"},[h,i]=cM({before:a?(0,c.jsx)(cI.f,{...e}):(0,c.jsx)(cH.f,{...e}),after:a?(0,c.jsx)(cH.f,{...g}):(0,c.jsx)(cI.f,{...g})}),{isMobile:j}=f.default.use(bb.f),[k,l]=(0,f.useMemo)(()=>{let a=cO(h);if(!a)return[null,null];let b=-1;return a.forEach((a,c)=>{a&&a.key===i&&(b=c)}),[a[b-1],a[b+1]]},[h,i]);return j?null:(0,c.jsxs)("section",{className:b.prevNextNav,children:[k&&f.default.cloneElement(k.label,{className:(0,d.clsx)(b.pageNav,b.prevNav,k.className)}),l&&f.default.cloneElement(l.label,{className:(0,d.clsx)(b.pageNav,b.nextNav,l.className)})]})},cQ=a.i(926602),cR=a.i(58997),cR=cR,bL=bL,cS=a.i(122381),cT=a=>(0,c.jsxs)("svg",{width:"36",height:"28",viewBox:"0 0 36 28",fill:"currentColor",...a,children:[(0,c.jsx)("title",{children:"Juejin logo"}),(0,c.jsx)("path",{fillRule:"evenodd",clipRule:"evenodd",d:"M17.5875 6.77268L21.8232 3.40505L17.5875 0.00748237L17.5837 0L13.3555 3.39757L17.5837 6.76894L17.5875 6.77268ZM17.5863 17.3955H17.59L28.5161 8.77432L25.5526 6.39453L17.59 12.6808H17.5863L17.5825 12.6845L9.61993 6.40201L6.66016 8.78181L17.5825 17.3992L17.5863 17.3955ZM17.5828 23.2891L17.5865 23.2854L32.2133 11.7456L35.1768 14.1254L28.5238 19.3752L17.5865 28L0.284376 14.3574L0 14.1291L2.95977 11.7531L17.5828 23.2891Z",fill:"currentColor"})]});let cU="https://picx.zhimg.com/v2-3b2bca09c2771e7a82a81562e806be4d.jpg?source=d16d100b",cV=(0,q.l)(({cssVar:a,css:b})=>({card:b`
    width: 100%;
    margin: calc(${a.marginMD} * 2) 0;
    transition: all ${a.motionDurationMid};
    background-color: ${a.colorFillQuaternary};
  `,bigTitle:b`
    color: #121212;
    font-size: ${a.fontSizeLG};
    margin-bottom: ${a.marginLG};
    font-weight: ${a.fontWeightStrong};
  `,cardBody:b`
    display: flex;
    justify-content: space-between;
    align-items: center;
  `,leftCard:b`
    display: flex;
    justify-content: flex-start;
    align-items: center;
    img {
      width: 200px;
      overflow: hidden;
      margin-inline-end: ${a.marginLG};
      border-radius: ${a.borderRadiusLG};
    }
  `,title:b`
    color: #444;
    font-size: ${a.fontSizeLG};
    font-weight: ${a.fontWeightStrong};
    user-select: none;
  `,subTitle:b`
    display: flex;
    justify-content: flex-start;
    align-items: center;
    color: #646464;
    font-size: ${a.fontSize};
    font-weight: 400;
    margin-top: ${a.marginXS};
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  `,logo:b`
    width: 24px;
    height: 24px;
    font-size: 24px;
    &.zhihu-logo {
      color: #056de8;
    }
    &.yuque-logo {
      color: #00b96b;
    }
    &.juejin-logo {
      color: #1e80ff;
    }
  `,arrowIcon:b`
    color: #8a8f8d;
    margin: 0 ${a.marginXS};
    font-size: ${a.fontSizeSM};
  `,zlBtn:b`
    padding: 0;
    color: #646464;
  `,discussLogo:b`
    width: 16px;
    height: 16px;
    font-size: 16px;
  `})),cW={cn:{bigTitle:"文章被以下专栏收录：",zhiHu:"一个 UI 设计体系",yuQue:"Ant Design 官方专栏",junjin:"Ant Design 开源专栏",buttonText:"我有想法，去参与讨论"},en:{bigTitle:"Articles are included in the column:",zhiHu:"A UI design system",yuQue:"Ant Design official column",junjin:"Ant Design Open Source Column",buttonText:"Go to discuss"}};var cX=({zhihuLink:a,yuqueLink:b,juejinLink:e})=>{let[f]=(0,n.default)(cW),{card:g,bigTitle:h,cardBody:i,leftCard:j,title:k,subTitle:l,logo:m,arrowIcon:o,zlBtn:p,discussLogo:q}=cV;return a||b||e?(0,c.jsxs)(cS.f,{className:g,variant:"borderless",children:[(0,c.jsx)("h3",{className:h,children:f.bigTitle}),a&&(0,c.jsxs)(c.Fragment,{children:[(0,c.jsx)(cn.f,{}),(0,c.jsxs)("div",{className:i,children:[(0,c.jsxs)("div",{className:j,children:[(0,c.jsx)("img",{draggable:!1,src:cU,alt:"antd"}),(0,c.jsxs)("div",{children:[(0,c.jsx)("p",{className:k,children:"Ant Design"}),(0,c.jsxs)("div",{className:l,children:[(0,c.jsx)(bL.f,{className:(0,d.clsx)(m,"zhihu-logo")}),(0,c.jsx)(cI.f,{className:o}),(0,c.jsx)(H.f,{target:"_blank",href:"https://www.zhihu.com/column/c_1564262000561106944",className:p,type:"link",children:f.zhiHu})]})]})]}),(0,c.jsx)(H.f,{ghost:!0,type:"primary",icon:(0,c.jsx)(bL.f,{className:q}),target:"_blank",href:a,children:f.buttonText})]})]}),b&&(0,c.jsxs)(c.Fragment,{children:[(0,c.jsx)(cn.f,{}),(0,c.jsxs)("div",{className:i,children:[(0,c.jsxs)("div",{className:j,children:[(0,c.jsx)("img",{draggable:!1,src:cU,alt:"antd"}),(0,c.jsxs)("div",{children:[(0,c.jsx)("p",{className:k,children:"Ant Design"}),(0,c.jsxs)("div",{className:l,children:[(0,c.jsx)(cR.f,{className:(0,d.clsx)(m,"yuque-logo")}),(0,c.jsx)(cI.f,{className:o}),(0,c.jsx)(H.f,{target:"_blank",href:"https://www.yuque.com/ant-design/ant-design",className:p,type:"link",children:f.yuQue})]})]})]}),(0,c.jsx)(H.f,{ghost:!0,type:"primary",icon:(0,c.jsx)(cR.f,{className:q}),target:"_blank",href:b,children:f.buttonText})]})]}),e&&(0,c.jsxs)(c.Fragment,{children:[(0,c.jsx)(cn.f,{}),(0,c.jsxs)("div",{className:i,children:[(0,c.jsxs)("div",{className:j,children:[(0,c.jsx)("img",{draggable:!1,src:cU,alt:"antd"}),(0,c.jsxs)("div",{children:[(0,c.jsx)("p",{className:k,children:"Ant Design"}),(0,c.jsxs)("div",{className:l,children:[(0,c.jsx)(cT,{className:(0,d.clsx)(m,"juejin-logo")}),(0,c.jsx)(cI.f,{className:o}),(0,c.jsx)(H.f,{target:"_blank",href:"https://juejin.cn/column/7247354308258054200",className:p,type:"link",children:f.junjin})]})]})]}),(0,c.jsx)(H.f,{ghost:!0,type:"primary",icon:(0,c.jsx)(cT,{className:q}),target:"_blank",href:e,children:f.buttonText})]})]})]}):null},cY=a.i(528147);let cZ=a=>(window.addEventListener("popstate",a),window.addEventListener("pageshow",a),()=>{window.removeEventListener("popstate",a),window.removeEventListener("pageshow",a)}),c$=()=>{let{hostname:a}=window.location;return/^(?:\d+-)?preview-\d+-ant-design\.surge\.sh$/.test(a)||/\.ant-design\.pages\.dev$/.test(a)},c_=()=>!0,c0=(0,q.o)(({cssVar:a,css:b})=>({anchor:b`
      display: flex;
      align-items: center;
      justify-content: flex-start;
      gap: ${a.marginXS};
      color: ${a.colorTextSecondary};
      text-decoration: none;
      &:hover,
      &:active {
        color: ${a.colorTextSecondary};
        text-decoration: underline;
      }
    `,username:b`
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    `}));var c1=a=>{let{item:{username:b,url:d}={}}=a,{styles:e}=c0();return b&&d?(0,c.jsx)("li",{children:(0,c.jsxs)("a",{className:e.anchor,href:`https://github.com/${b}`,target:"_blank",rel:"noopener noreferrer",children:[(0,c.jsx)(cY.f,{size:"small",src:d,alt:b}),(0,c.jsx)("span",{className:e.username,title:b,children:b})]})}):null};let c2=(0,q.l)(({cssVar:a,css:b})=>({listMobile:b`
    margin: 1em 0 !important;
  `,title:b`
    font-size: ${a.fontSizeSM};
    opacity: 0.5;
    margin-bottom: ${a.marginXS};
  `,list:b`
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 180px), 1fr));
    gap: ${a.marginSM};
    margin: 0;
    padding: 0;
    list-style: none;
    .ant-avatar {
      flex-shrink: 0;
    }
  `,moreButton:b`
    margin: 0;
    padding-inline: ${a.paddingXS};
  `})),c3=[[/^components\/([^/]+)\/index\.(zh-CN|en-US)\.md$/,"components"],[/^docs\/blog\/(.+)\.(zh-CN|en-US)\.md$/,"blog"],[/^docs\/react\/(.+)\.(zh-CN|en-US)\.md$/,"react"],[/^docs\/spec\/(.+)\.(zh-CN|en-US)\.md$/,"spec"]],c4=async(...a)=>{let b=await fetch(...a);if(404===b.status)return[];if(!b.ok)throw Error(`Failed to fetch contributors: ${b.status}`);return b.json()},c5={errorRetryCount:3},c6=a=>{let{filename:b}=a,{formatMessage:e}=(0,aN.f)(),{isMobile:g}=f.default.use(bb.f),[h,i]=(0,f.useState)(!1),j=(a=>{for(let[b,c]of c3){let d=a?.match(b);if(d){let[,a]=d;return`${c}/${encodeURIComponent(a)}`}}return null})(b),k=f.default.useSyncExternalStore(cZ,c$,c_),{data:l,error:m,isLoading:n}=(0,aU.f)(!k&&j?[`/contributors/${j}.json`]:null,c4,c5);if(m)return console.error("Failed to fetch contributors data:",m),null;if(!l||!l?.length||n)return null;let o=l.map(a=>({username:a,url:`https://github.com/${a}.png?size=24`})),p=e({id:"app.content.contributors"}),q=`${p} (${o.length})`,r=Math.max(0,o.length-5);return(0,c.jsxs)("div",{className:(0,d.clsx)({[c2.listMobile]:g}),children:[(0,c.jsx)("div",{className:c2.title,children:p}),(0,c.jsxs)(I.f,{gap:4,justify:"flex-start",align:"center",children:[(0,c.jsx)(cY.f.Group,{size:"small",children:o.slice(0,5).map(({username:a,url:b})=>(0,c.jsx)(cY.f,{src:b,alt:a,children:a},a))}),(0,c.jsx)(H.f,{type:"text",className:c2.moreButton,"aria-label":q,"aria-haspopup":"dialog",onClick:()=>i(!0),children:r>0?`+${r}`:e({id:"app.content.contributors.all"})})]}),(0,c.jsx)(J.f,{destroyOnHidden:!0,title:q,open:h,onCancel:()=>i(!1),footer:null,width:640,centered:!0,styles:{body:{maxHeight:"60vh",overflowY:"auto"}},children:(0,c.jsx)("ul",{className:c2.list,children:o.map(a=>(0,c.jsx)(c1,{item:a},a.username))})})]})};var c7=a=>(0,c.jsx)(f.Suspense,{fallback:null,children:(0,c.jsx)(c6,{...a})}),c8=a.i(398829),c9=a.i(628309);let da=(0,q.o)(({cssVar:a,token:b,css:c})=>{let{antCls:d}=b;return{anchorToc:c`
      scrollbar-width: thin;
      scrollbar-gutter: stable;
      ${d}-anchor {
        ${d}-anchor-link-title {
          font-size: ${a.fontSizeSM};
        }
      }
    `,tocWrapper:c`
      position: fixed;
      top: calc(${b.headerHeight}px + ${a.marginXL} - 4px);
      inset-inline-end: 0;
      width: 148px;
      padding: 0;
      border-radius: ${a.borderRadius};
      box-sizing: border-box;
      margin-inline-end: calc(8px - 100vw + 100%);
      z-index: 10;
      .toc-debug {
        color: ${a.purple6};
        &:hover {
          color: ${a.purple5};
        }
      }
      > div {
        box-sizing: border-box;
        width: 100%;
        max-height: calc(100vh - ${b.headerHeight}px - ${a.marginXL} - 24px) !important;
        margin: auto;
        overflow: auto;
        padding: ${a.paddingXXS};
        backdrop-filter: blur(8px);
      }

      @media only screen and (max-width: ${b.screenLG}px) {
        display: none;
      }
    `,articleWrapper:c`
      padding-inline: 48px 164px;
      padding-block: 0 32px;

      @media only screen and (max-width: ${b.screenLG}px) {
        & {
          padding: 0 calc(${a.paddingLG} * 2);
        }
      }
    `}});var db=({showDebug:a,debugDemos:b=[]})=>{let{styles:e}=da(),g=(0,q.i)(),h=(0,b2.T)(),i=(0,c9.U)(),j=f.default.useMemo(()=>(i?.toc||h.toc).reduce((a,b)=>{if(2===b.depth)a.push({...b});else if(3===b.depth){let c=a[a.length-1];c&&(c.children=c.children||[],c.children.push({...b}))}return a},[]),[i?.toc,h.toc]);return h.frontmatter.toc?(0,c.jsx)("section",{className:e.tocWrapper,children:(0,c.jsx)(c8.f,{affix:!1,className:e.anchorToc,targetOffset:g.anchorTop,showInkInFixed:!0,items:j.map(e=>({href:`#${e.id}`,title:e.title,key:e.id,children:e.children?.filter(c=>a||!b.includes(c.id)).map(a=>({key:a.id,href:`#${a.id}`,title:(0,c.jsx)("span",{className:(0,d.clsx)({"toc-debug":b.includes(a.id)}),children:a?.title})}))}))})}):null},dc=a.i(342458);let dd=({name:a,avatar:b})=>{let[d,e]=(0,f.useState)(!0),[g,h]=(0,f.useState)(!1);return((0,f.useLayoutEffect)(()=>{let a=new Image;a.src=b,a.onload=()=>e(!1),a.onerror=()=>h(!0)},[b]),g)?null:d?(0,c.jsx)(cf.f.Avatar,{size:"small",active:!0}):(0,c.jsx)(cY.f,{size:"small",src:b,alt:a,children:a})};var de=()=>{let a=(0,b2.T)(),{author:b}=a.frontmatter,d=(0,f.useMemo)(()=>b?"string"==typeof b?b.split(",").map(a=>({name:a,avatar:`https://github.com/${a}.png`})):Array.isArray(b)?b:[]:[],[b]);return a.frontmatter.date||a.frontmatter.author?(0,c.jsx)(b1.f.Paragraph,{children:(0,c.jsxs)(I.f,{gap:"small",children:[a.frontmatter.date&&(0,c.jsxs)("span",{style:{opacity:.65},children:[(0,c.jsx)(dc.f,{})," ",(0,e.default)(a.frontmatter.date).format("YYYY-MM-DD")]}),d.map(a=>(0,c.jsx)("a",{href:`https://github.com/${a.name}`,target:"_blank",rel:"noopener noreferrer",children:(0,c.jsxs)(I.f,{gap:4,children:[(0,c.jsx)(dd,{name:a.name,avatar:a.avatar}),(0,c.jsxs)("span",{style:{opacity:.65},children:["@",a.name]})]})},a.name))]})}):null};let df=({num:a=6})=>Array.from({length:a}).map((a,b)=>(0,c.jsx)(cf.f.Avatar,{size:"small",active:!0,style:{marginInlineStart:0===b?0:-8}},b));var dg=({children:a,className:b})=>{let e=(0,b2.T)(),g=(0,k._)(),{pathname:h,hash:i}=(0,o.f)(),{direction:j}=f.default.use(bb.f),{styles:l}=da(),[m,n]=(0,ch.f)(!1),[p,q]=(0,f.useState)("tsx"),r=(0,f.useMemo)(()=>e.toc?.filter(a=>a._debug_demo).map(a=>a.id)||[],[e]),s=r.includes(i.slice(1));(0,f.useLayoutEffect)(()=>{n(s)},[s]);let t=(0,f.useMemo)(()=>({showDebug:m,setShowDebug:n,codeType:p,setCodeType:q}),[m,p]),u="rtl"===j,v=!h.startsWith("/components/")&&e.frontmatter?.filename?`${g.pathname.replace(/\/$/,"")||"/index"}.md`:void 0,w="Components"===e.frontmatter.category&&"false"!==String(e.frontmatter.showImport),x="Components"!==e.frontmatter.category&&v,y=!h.startsWith("/components/overview")&&!w&&!x;return(0,c.jsx)(cQ.f,{value:t,children:(0,c.jsxs)(V.f,{xxl:20,xl:19,lg:18,md:18,sm:24,xs:24,className:b,children:[(0,c.jsx)(db,{showDebug:m,debugDemos:r}),(0,c.jsxs)("article",{className:(0,d.clsx)(l.articleWrapper,{rtl:u}),children:[e.frontmatter?.title?(0,c.jsx)(I.f,{justify:"space-between",children:(0,c.jsx)(b1.f.Title,{style:{fontSize:32,position:"relative"},children:(0,c.jsxs)(cg.f,{children:[(0,c.jsx)("span",{children:e.frontmatter?.title}),(0,c.jsx)("span",{children:e.frontmatter?.subtitle}),y&&(0,c.jsx)(b4.f,{title:(0,c.jsx)(aE.f,{id:"app.content.edit-page"}),filename:e.frontmatter.filename})]})})}):null,(0,c.jsx)(de,{}),!e.frontmatter.__autoDescription&&e.frontmatter.description,w&&(0,c.jsx)(cG,{source:!0,component:e.frontmatter.title,filename:e.frontmatter.filename,version:e.frontmatter.tag,designUrl:e.frontmatter.designUrl,searchTitleKeywords:[e.frontmatter.title,e.frontmatter.subtitle].filter(Boolean),repo:"ant-design/ant-design"}),x&&(0,c.jsx)(cG,{filename:e.frontmatter.filename,llmsPath:v,repo:"ant-design/ant-design",showChangelog:!1,showImport:!1}),(0,c.jsxs)("div",{style:{minHeight:"calc(100vh - 64px)"},children:[a,(0,c.jsx)(ce.f.BackTop,{showProgress:!0})]}),(0,c.jsx)(cX,{zhihuLink:e.frontmatter.zhihu_url,yuqueLink:e.frontmatter.yuque_url,juejinLink:e.frontmatter.juejin_url}),(0,c.jsx)("div",{style:{marginTop:120},children:(0,c.jsx)(f.Suspense,{fallback:(0,c.jsx)(df,{}),children:(0,c.jsx)(c7,{filename:e.frontmatter.filename})})})]}),(0,c.jsx)(cP,{rtl:u}),(0,c.jsx)(b$,{})]})})},dh=a.i(11523);let di=(0,q.o)(({cssVar:a,token:b,css:c})=>({asideContainer:c`
      min-height: 100%;
      padding-top: 0;
      padding-bottom: ${a.marginXXL} !important;
      font-family: Avenir, ${a.fontFamily}, sans-serif;
      padding-inline: ${a.paddingXXS};

      &${b.antCls}-menu-inline {
        ${b.antCls}-menu-submenu-title h4,
        > ${b.antCls}-menu-item,
        ${b.antCls}-menu-item a {
          overflow: hidden;
          font-size: ${a.fontSize};
          text-overflow: ellipsis;
        }

        > ${b.antCls}-menu-item-group > ${b.antCls}-menu-item-group-title {
          margin-top: ${a.margin};
          margin-bottom: ${a.margin};
          font-size: ${a.fontSize};

          &::after {
            position: relative;
            top: 12px;
            display: block;
            width: calc(100% - 20px);
            height: 1px;
            background: ${a.colorSplit};
            content: '';
          }
        }

        > ${b.antCls}-menu-item,
          > ${b.antCls}-menu-submenu
          > ${b.antCls}-menu-submenu-title,
          > ${b.antCls}-menu-item-group
          > ${b.antCls}-menu-item-group-title,
          > ${b.antCls}-menu-item-group
          > ${b.antCls}-menu-item-group-list
          > ${b.antCls}-menu-item,
          &${b.antCls}-menu-inline
          > ${b.antCls}-menu-item-group
          > ${b.antCls}-menu-item-group-list
          > ${b.antCls}-menu-item {
          padding-inline: 36px 12px !important;
        }

        // Nest Category > Type > Article
        &${b.antCls}-menu-inline {
          ${b.antCls}-menu-item-group-title {
            margin-inline-start: ${a.marginXXS};
            padding-inline-start: 60px;

            ${b.antCls}-row-rtl & {
              padding-inline-end: 60px;
              padding-inline-start: ${a.padding};
            }
          }

          ${b.antCls}-menu-item-group-list > ${b.antCls}-menu-item {
            padding-inline-start: 80px !important;

            ${b.antCls}-row-rtl & {
              padding-inline-end: 80px !important;
              padding-inline-start: ${a.padding} !important;
            }
          }
        }

        ${b.antCls}-menu-item-group:first-child {
          ${b.antCls}-menu-item-group-title {
            margin-top: 0;
          }
        }
      }

      a[disabled] {
        color: #ccc;
      }
    `,mainMenu:c`
      z-index: 1;
      position: sticky;
      top: ${b.headerHeight}px;
      width: 100%;
      max-height: calc(100vh - ${b.headerHeight}px);
      overflow: hidden;
      scrollbar-width: thin;
      scrollbar-gutter: stable;

      &:hover {
        overflow-y: auto;
      }
    `}));var dj=()=>{let a=(0,bn.G)(),{isMobile:b,isDark:d}=f.default.use(bb.f),{styles:e}=di(),[h,i]=cM(),{colorBgContainer:j}=(0,q.i)(),k=a?.map(({title:a})=>a).filter(Boolean)||[],[l,m]=f.default.useState(k);(0,f.useEffect)(()=>{l.join(",")!==k.join(",")&&m(k)},[k.join(",")]);let n=(0,c.jsx)(g.f,{theme:{components:{Menu:{itemBg:j,darkItemBg:j}}},children:(0,c.jsx)(bm.f,{items:h,inlineIndent:30,className:e.asideContainer,mode:"inline",theme:d?"dark":"light",selectedKeys:[i],openKeys:l,onOpenChange:m})});return b?(0,c.jsx)(dh.f,{children:n},"Mobile-menu"):(0,c.jsx)(V.f,{xxl:4,xl:5,lg:6,md:6,sm:24,xs:24,className:e.mainMenu,children:n})};let dk=(0,q.l)(({css:a,cssVar:b})=>({main:a`
    display: flex;
    margin-top: ${b.marginXL};
  `}));var dl=({children:a})=>{let[b]=(0,l.t)(),d="false"===b.get("layout");return(0,c.jsxs)("main",{className:dk.main,children:[(0,c.jsx)(b3,{}),!d&&(0,c.jsx)(dj,{}),(0,c.jsx)(dg,{children:a})]})};let dm={cn:{title:"Ant Design - 一套企业级 UI 设计语言和 React 组件库",description:"基于 Ant Design 设计体系的 React UI 组件库，用于研发企业级中后台产品。"},en:{title:"Ant Design - The world's second most popular React UI framework",description:"An enterprise-class UI design language and React UI library with a set of high-quality React components, one of best React UI library for enterprises"}};a.s(["default",0,()=>{let a=(0,k.$)(),{pathname:b,search:p,hash:q}=(0,o.f)(),[r,s]=(0,n.default)(dm),t=(0,f.useRef)(null),{direction:u}=f.default.use(bb.f),{loading:v}=(0,m.v)(),{token:w}=h.f.useToken(),[x]=(0,l.t)(),y="false"===x.get("layout");(0,f.useLayoutEffect)(()=>{"cn"===s?e.default.locale("zh-cn"):e.default.locale("en")},[s]),(0,f.useEffect)(()=>{let a=document.getElementById("nprogress-style");return t.current=setTimeout(()=>{a?.remove()},0),()=>clearTimeout(t.current)},[]),(0,f.useEffect)(()=>{let a=q.replace("#","");a&&document.getElementById(decodeURIComponent(a))?.scrollIntoView()},[v,q]),(0,f.useEffect)(()=>{void 0!==window.ga&&window.ga("send","pageview",b+p)},[b,p]);let z=f.default.useMemo(()=>["","/"].includes(b)||["/index"].some(a=>b.startsWith(a))?(0,c.jsx)(b_,{title:r.title,desc:r.description,children:a}):b.startsWith("/docs/resource")?(0,c.jsx)(cd,{children:a}):b.startsWith("/theme-editor")||b.startsWith("/theme-market")?a:(0,c.jsx)(dl,{children:a}),[b,a,r.title,r.description]);return(0,c.jsxs)(c.Fragment,{children:[(0,c.jsxs)(j.l,{encodeSpecialCharacters:!1,children:[(0,c.jsx)("html",{lang:"cn"===s?"zh-CN":s,"data-direction":u,className:(0,d.clsx)({rtl:"rtl"===u})}),(0,c.jsx)("link",{rel:"icon",sizes:"144x144",href:"https://gw.alipayobjects.com/zos/antfincdn/UmVnt3t4T0/antd.png"}),(0,c.jsx)("meta",{property:"og:description",content:r.description}),(0,c.jsx)("meta",{property:"og:type",content:"website"}),(0,c.jsx)("meta",{property:"og:image",content:"https://gw.alipayobjects.com/zos/rmsportal/rlpTLlbMzTNYuZGGCVYM.png"})]}),(0,c.jsxs)(g.f,{direction:u,locale:"cn"===s?i.default:void 0,theme:{token:{fontFamily:`AlibabaSans, ${w.fontFamily}`}},children:[(0,c.jsx)(G,{}),!y&&(0,c.jsx)(bA,{}),(0,c.jsx)(R,{}),z]})]})}],213275)},429892,(a,b,c)=>{b.exports=function(a,b,c,d){var e=-1,f=null==a?0:a.length;for(d&&f&&(c=a[++e]);++e<f;)c=b(c,a[e],e,a);return c}},447850,(a,b,c)=>{var d=/[^\x00-\x2f\x3a-\x40\x5b-\x60\x7b-\x7f]+/g;b.exports=function(a){return a.match(d)||[]}},406882,(a,b,c)=>{b.exports=function(a){return function(b){return null==a?void 0:a[b]}}},422471,(a,b,c)=>{var d=a.r(429892),e=a.r(640928),f=a.r(327708),g=RegExp("['’]","g");b.exports=function(a){return function(b){return d(f(e(b).replace(g,"")),a,"")}}},640195,(a,b,c)=>{b.exports=a.r(406882)({À:"A",Á:"A",Â:"A",Ã:"A",Ä:"A",Å:"A",à:"a",á:"a",â:"a",ã:"a",ä:"a",å:"a",Ç:"C",ç:"c",Ð:"D",ð:"d",È:"E",É:"E",Ê:"E",Ë:"E",è:"e",é:"e",ê:"e",ë:"e",Ì:"I",Í:"I",Î:"I",Ï:"I",ì:"i",í:"i",î:"i",ï:"i",Ñ:"N",ñ:"n",Ò:"O",Ó:"O",Ô:"O",Õ:"O",Ö:"O",Ø:"O",ò:"o",ó:"o",ô:"o",õ:"o",ö:"o",ø:"o",Ù:"U",Ú:"U",Û:"U",Ü:"U",ù:"u",ú:"u",û:"u",ü:"u",Ý:"Y",ý:"y",ÿ:"y",Æ:"Ae",æ:"ae",Þ:"Th",þ:"th",ß:"ss",Ā:"A",Ă:"A",Ą:"A",ā:"a",ă:"a",ą:"a",Ć:"C",Ĉ:"C",Ċ:"C",Č:"C",ć:"c",ĉ:"c",ċ:"c",č:"c",Ď:"D",Đ:"D",ď:"d",đ:"d",Ē:"E",Ĕ:"E",Ė:"E",Ę:"E",Ě:"E",ē:"e",ĕ:"e",ė:"e",ę:"e",ě:"e",Ĝ:"G",Ğ:"G",Ġ:"G",Ģ:"G",ĝ:"g",ğ:"g",ġ:"g",ģ:"g",Ĥ:"H",Ħ:"H",ĥ:"h",ħ:"h",Ĩ:"I",Ī:"I",Ĭ:"I",Į:"I",İ:"I",ĩ:"i",ī:"i",ĭ:"i",į:"i",ı:"i",Ĵ:"J",ĵ:"j",Ķ:"K",ķ:"k",ĸ:"k",Ĺ:"L",Ļ:"L",Ľ:"L",Ŀ:"L",Ł:"L",ĺ:"l",ļ:"l",ľ:"l",ŀ:"l",ł:"l",Ń:"N",Ņ:"N",Ň:"N",Ŋ:"N",ń:"n",ņ:"n",ň:"n",ŋ:"n",Ō:"O",Ŏ:"O",Ő:"O",ō:"o",ŏ:"o",ő:"o",Ŕ:"R",Ŗ:"R",Ř:"R",ŕ:"r",ŗ:"r",ř:"r",Ś:"S",Ŝ:"S",Ş:"S",Š:"S",ś:"s",ŝ:"s",ş:"s",š:"s",Ţ:"T",Ť:"T",Ŧ:"T",ţ:"t",ť:"t",ŧ:"t",Ũ:"U",Ū:"U",Ŭ:"U",Ů:"U",Ű:"U",Ų:"U",ũ:"u",ū:"u",ŭ:"u",ů:"u",ű:"u",ų:"u",Ŵ:"W",ŵ:"w",Ŷ:"Y",ŷ:"y",Ÿ:"Y",Ź:"Z",Ż:"Z",Ž:"Z",ź:"z",ż:"z",ž:"z",Ĳ:"IJ",ĳ:"ij",Œ:"Oe",œ:"oe",ŉ:"'n",ſ:"s"})},313716,(a,b,c)=>{var d=/[a-z][A-Z]|[A-Z]{2}[a-z]|[0-9][a-zA-Z]|[a-zA-Z][0-9]|[^a-zA-Z0-9 ]/;b.exports=function(a){return d.test(a)}},370541,(a,b,c)=>{var d="\\ud800-\\udfff",e="\\u2700-\\u27bf",f="a-z\\xdf-\\xf6\\xf8-\\xff",g="A-Z\\xc0-\\xd6\\xd8-\\xde",h="\\xac\\xb1\\xd7\\xf7\\x00-\\x2f\\x3a-\\x40\\x5b-\\x60\\x7b-\\xbf\\u2000-\\u206f \\t\\x0b\\f\\xa0\\ufeff\\n\\r\\u2028\\u2029\\u1680\\u180e\\u2000\\u2001\\u2002\\u2003\\u2004\\u2005\\u2006\\u2007\\u2008\\u2009\\u200a\\u202f\\u205f\\u3000",i="['’]",j="["+h+"]",k="["+f+"]",l="[^"+d+h+"\\d+"+e+f+g+"]",m="(?:\\ud83c[\\udde6-\\uddff]){2}",n="[\\ud800-\\udbff][\\udc00-\\udfff]",o="["+g+"]",p="(?:"+k+"|"+l+")",q="(?:"+o+"|"+l+")",r="(?:"+i+"(?:d|ll|m|re|s|t|ve))?",s="(?:"+i+"(?:D|LL|M|RE|S|T|VE))?",t="(?:[\\u0300-\\u036f\\ufe20-\\ufe2f\\u20d0-\\u20ff]|\\ud83c[\\udffb-\\udfff])?",u="[\\ufe0e\\ufe0f]?",v="(?:\\u200d(?:"+["[^"+d+"]",m,n].join("|")+")"+u+t+")*",w="(?:"+["["+e+"]",m,n].join("|")+")"+(u+t+v),x=RegExp([o+"?"+k+"+"+r+"(?="+[j,o,"$"].join("|")+")",q+"+"+s+"(?="+[j,o+p,"$"].join("|")+")",o+"?"+p+"+"+r,o+"+"+s,"\\d*(?:1ST|2ND|3RD|(?![123])\\dTH)(?=\\b|[a-z_])|\\d*(?:1st|2nd|3rd|(?![123])\\dth)(?=\\b|[A-Z_])|\\d+",w].join("|"),"g");b.exports=function(a){return a.match(x)||[]}},640928,(a,b,c)=>{var d=a.r(640195),e=a.r(782346),f=/[\xc0-\xd6\xd8-\xf6\xf8-\xff\u0100-\u017f]/g,g=RegExp("[\\u0300-\\u036f\\ufe20-\\ufe2f\\u20d0-\\u20ff]","g");b.exports=function(a){return(a=e(a))&&a.replace(f,d).replace(g,"")}},809952,(a,b,c)=>{b.exports=a.r(422471)(function(a,b,c){return a+(c?"-":"")+b.toLowerCase()})},131254,(a,b,c)=>{var d=a.r(979021),e=a.r(903275);b.exports=function(a,b,c){var f=!0,g=!0;if("function"!=typeof a)throw TypeError("Expected a function");return e(c)&&(f="leading"in c?!!c.leading:f,g="trailing"in c?!!c.trailing:g),d(a,b,{leading:f,maxWait:b,trailing:g})}},327708,(a,b,c)=>{var d=a.r(447850),e=a.r(313716),f=a.r(782346),g=a.r(370541);b.exports=function(a,b,c){return(a=f(a),void 0===(b=c?void 0:b))?e(a)?g(a):d(a):a.match(b)||[]}},45024,(a,b,c)=>{b.exports=[{version:"6.x",url:"https://ant.design",chineseMirrorUrl:"https://ant-design.antgroup.com"},{version:"5.x",url:"https://5x.ant.design",chineseMirrorUrl:"https://5x-ant-design.antgroup.com"},{version:"4.x",url:"https://4x.ant.design",chineseMirrorUrl:"https://4x-ant-design.antgroup.com"},{version:"3.x",url:"https://3x.ant.design"},{version:"2.x",url:"https://2x.ant.design"},{version:"1.x",url:"https://1x.ant.design"},{version:"0.12.x",url:"https://012x.ant.design"},{version:"0.11.x",url:"https://011x.ant.design"},{version:"0.10.x",url:"https://010x.ant.design"},{version:"0.9.x",url:"https://09x.ant.design"}]}]);