
export class ComponentThirdLibInfos {
    static libs = [
        {
            //popper2
            name: "popper",
            des: "",
            ver: "2.0.0",
            files: {
                js: [
                    "/lib/popper-2.0.0/popper.min.js"
                ],
            },
        },
        {
            name: "ztree",
            des: "ztree的树型组件",
            ver: "3.5.40",
            files: {
                js: [
                    "/lib/ztree-3.5.40/js/jquery.ztree.core.min.js",
                    "/lib/ztree-3.5.40/js/jquery.ztree.exhide.js",
                    "/lib/ztree-3.5.40/js/fuzzysearch.js",
                    "/lib/ztree-3.5.40/js/jquery.ztree.excheck.js",
                ],
                css: ["/lib/ztree-3.5.40/css/zTreeStyle/zTreeStyle.css"],
            },
        },
        {
            name: "echarts",
            des: "基于echarts的相关统计图表支持",
            ver: "",
            files: {
                js: [
                    "/lib/eCharts-6.0.0/echarts.js",
                ],
                css: [
                ],
            },
        },
        {
            name: "devexpress",
            ver: "22.2.4",
            des: "devexpress相关的前端控件支持，如表格，html编辑框，下拉等",
            files: {
                js: [
                    {
                        url: "/lib/devexpress-22.2.4/js/dx-quill.min.js",
                        async:true,
                    },
                    "/lib/devexpress-22.2.4/js/dx.all.js",
                    "/lib/devexpress-22.2.4/js/localization/dx.messages.zh.js"
                ],
                css: [
                    {
                        url: "/lib/devexpress-22.2.4/css/dx.light.css",
                        loadType: "outside",
                    }
                ],
            },
        },
        {
            name: "devdiagram",
            ver: "22.2.4",
            des: "devexpress相关的前端控件支持，如表格，html编辑框，下拉等",
            files: {
                js: [
                    {
                        url: "/lib/devexpress-22.2.4/js/dx-diagram.min.js",
                        async:true,
                    },
                    {
                        url: "/lib/devexpress-22.2.4/js/dx-quill.min.js",
                        async:true,
                    },
                    "/lib/devexpress-22.2.4/js/dx.all.js",
                    "/lib/devexpress-22.2.4/js/localization/dx.messages.zh.js"
                ],
                css: [
                    {
                        url: "/lib/devexpress-22.2.4/css/dx-diagram.min.css",
                        loadType: "outside",
                    },
                    {
                        url: "/lib/devexpress-22.2.4/css/dx.light.css",
                        loadType: "outside",
                    }
                ],
            },
        },
        {
            name: "monacoEditor",
            ver: "0.34.1",
            des: "代码编辑器，用于zlExpressEditor部件的配套使用",
            files: {
                js: [
                    "/zlExpressEditor/monaco-editor/min/vs/loader.min.js"
                ]
            },
        },
        {
            //dx表格转excel
            name: "dxtoexcel",
            des: "devexpress表格组件导出到excel的支持",
            files: {
                js: [
                    {
                        url: "/lib/dxtoExcel-1.0.0/exceljs.min.js",
                        async:true,
                    },
                    {
                        url: "/lib/filesaver-1.0.0/FileSaver.min.js",
                        async:true,
                    }
                ],
            },
        },
        {
            //html转docx文档
            name: "htmltodocx",
            des: "将指定的html元素转换为docx文档",
            files: {
                js: [
                    {
                        url: "/lib/htmltodocx-1.0.0/htmltodocx.min.js",
                        async:true,
                    },
                    {
                        url: "/lib/filesaver-1.0.0/FileSaver.min.js",
                        async:true,
                    },
                ],
            },
        },
        {
            name: "rightkeymenu",
            des: "右键菜单绑定支持",
            files: {
                js: [
                    "/lib/rightkeymenu-2.0.0/jquery.contextmenu.r2.js",
                ],
                css: [
                    "/lib/rightkeymenu-2.0.0/page_style.css"
                ],
            },
        },
        {
            //JQueryUI
            name: "jqueryui",
            des: "jquery相关的前端ui组件",
            ver: "1.13",
            files: {
                js: [
                    "/lib/jqueryUI-1.13.2/jquery-ui.min.js",
                ],
                css: [
                    "/lib/jqueryUI-1.13.2/jquery-ui.min.css"
                ],
            },
        },
        {
            //font-awesome
            name: "font-awesome",
            des: "字体图表",
            ver: "4.7.0",
            files: {
                js: [],
                css: [
                    "/lib/font-awesome-4.7.0/css/font-awesome.css"
                ],
            },
        },
        {
            //layer
            name: "layer",
            des: "前端弹窗支持",
            ver: "3.1.1",
            files: {
                js: ["/lib/layer-3.1.1/layer.js"],
                css: [],
            },
        },
        {
            //signalr
            name: "signalr",
            des: "基于websocket的通信支持",
            ver: "",
            files: {
                js: [
                    "/lib/signalr-4.2.2/signalr.min.js",
                    "/lib/signalr-client-1.0.0/signalrclient.js",
                ],
                css: [],
            },
        },
        {
            name: "json-view",
            des: "json格式化显示支持",
            files: {
                js: ["/lib/json-viewer-1.0.0/js/jquery.json-viewer.js"],
                css: ["/lib/json-viewer-1.0.0/css/jquery.json-viewer.css"],
            },
        },
        {
            name: "ueditor",
            des: "html编辑器",
            files: {
                js: ["/lib/ueditor-2.0.0/ueditor.config.js", "/lib/ueditor-2.0.0/ueditor.all.js", "/lib/ueditor-2.0.0/lang/zh-cn/zh-cn.js"],
                css: [],
            },
        },
        {
            name: "highlightjs",
            des: "代码高亮",
            files: {
                js: [
                    "/lib/highlightjs-11.10.0/highlight.min.js"
                ],
                css: [
                    "/lib/highlightjs-11.10.0/styles/atom-one-light.min.css"
                ],
            }
        },
        {
            name: "markdownit",
            des: "markdown处理",
            files: {
                js: [
                    "/lib/markdown-it-14.1.0/dist/markdown-it.min.js"
                ],
                css: [
                ],
            }
        },
        {
            name: "jstree",
            des: "js树",
            files: {
                js: [
                    "/lib/jstree-3.3.16/jstree.min.js"
                ],
                css: [
                    "/lib/jstree-3.3.16/themes/default/style.min.css"
                ],
            }
        },
        {
            name: "ckeditor5",
            des: "ckeditor5编辑器",
            files: {
                js: [
                    "/lib/ckeditor-31.1.0/cheditor.js"
                ],
                css: [
                ],
            }
        },
        {
            name: "ckeditor4",
            des: "ckeditor4编辑器",
            files: {
                js: [
                    "/lib/ckeditor-4.16.1/cheditor.js"
                ],
                css: [
                    "/lib/ckeditor-4.16.1/content.css"
                ],
            }
        }

    ];

    static get ThirdLibs() {
        return ComponentThirdLibInfos.libs;
    }

    static find(cb) {
        return ComponentThirdLibInfos.libs.find(cb);
    }
}
