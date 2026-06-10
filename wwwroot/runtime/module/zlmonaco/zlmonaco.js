import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsDynamicComponent } from "/runtime/module/zlhrscomponentcore.js?v=[import-ver]";

export class zlMonaco extends zlHrsDynamicComponent { 

    constructor() {
        super();
    }

    #monaco;
    LoadFace() { 
        super.LoadFace();

        this.innerHTML = `<div class="codeEditor" style="height:100%;"></div>`;

        setTimeout(() => {
            this.InitEditor();
        }, 3000)
    }

    InitEditor() {
        DynamicLoad.LoadScript("/lib/monaco-0.52.2/min/vs/loader.js");
        DynamicLoad.LoadStyles("/lib/monaco-0.52.2/min/vs/editor/editor.main.css");


        //处理amd定义冲突问题
        if (window.define) delete define.amd;

        //配置编辑器的使用目录
        require.config({
            baseUrl: window.location.origin + '/lib/monaco-0.52.2/min',
            paths: { 'vs': window.location.origin + '/lib/monaco-0.52.2/min/vs' },
            'vs/nls': {
                availableLanguages: { '*': 'zh-cn' } // 强制使用中文语言包
            }
        });

        require(['vs/editor/editor.main'], () => {
            try {
                delete define.amd;//处理amd定义冲突 

                this.#monaco = monaco.editor.create(this.querySelector('.codeEditor'), {
                    value: "",
                    language: "javascript",
                    readOnly: false, // 是否只读
                    sandbox: false,
                    externalScripts: [],
                    suggest: { showMethods: true },  // 启用方法建议
                    hover: { enabled: true },        // 启用悬停提示
                    quickSuggestions: true,           // 实时建议
                    //theme: codeTheme,
                    minimap: { enabled: false },      // 关闭右侧迷你地图（代码预览）
                    scrollBeyondLastLine: false, // 核心：禁止滚动到代码外的空白区域
                    /*
                    javascriptOptions: {
                        enableJavaScriptLanguageService: true,
                        types: ['node'],
                    }*/
                });

                //*/            
            }
            catch (e) {
                console.error("编辑器初始化异常", e);
            }

            //window.addEventListener('resize', function () {
            //    _monaco.layout();
            //});
        });
    }

    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-monaco', zlMonaco);
    }
}

//zlHtmlElement.zlCustomRegister('zl-monaco', zlMonaco);