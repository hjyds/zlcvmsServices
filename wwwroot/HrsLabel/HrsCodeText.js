/*
 * @Description: 代码文本
 */
//@ sourceURL=/HrsLabel/HrsCodeText.js;
class HrsCodeText extends ZLElement {
    constructor() {
        super();
    }
    get depend() {
        return ["monacoEditor"];
    }

    #value = "";
    #ready = false;
    #expTextEle = null;//表达式文本框html元素
    #defineValue = "[已设置代码]";//默认值"
    #preview = false;//预览模式，默认false
    #disabled = false;//是否禁用
    #monaco = null;//monaco编辑器对象

    disconnectedCallback() {
        this.#ready = false;
    }

    connectedCallback() {
        if (!this.#ready) {

            this.#preview = this.getAttribute("data-code-preview")?.toLowerCase() == "true";
            this.#disabled = this.getAttribute("disabled") != null;

            if (this.#preview) {
                this.innerHTML = `<div class="code codeEditor" style="height:calc(100vh - 100px);"></div>`;
                //预览模式
                DynamicLoad.LoadScript("/lib/monaco-0.52.2/min/vs/loader.js");
                DynamicLoad.LoadStyles("/lib/monaco-0.52.2/min/vs/editor/editor.main.css");

                let setting = {
                    value: this.#value || this.getAttribute("value"),
                    language: this.getAttribute("data-code-language") || "javascript", //默认javascript
                    readOnly: this.#disabled //只读模式
                }
                this.#initMonaco(setting.value, setting.language, setting.readOnly);

            } else {
                this.innerHTML = `<input type="text" class="form-control code-text" readonly ></input>            
                                    <button class="code-edit" type="button">
                                        <svg t="1735288782447" class="icon edit-svg" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="15148" width="18" height="18"><path d="M881.322667 888.021333H142.677333a35.968 35.968 0 1 0 0 71.978667h738.645334a35.968 35.968 0 1 0 0-72.021333zM296.021333 770.005333l235.477334-99.712a33.109333 33.109333 0 0 0 10.24-6.826666l397.141333-397.184a72.234667 72.234667 0 0 0 0.213333-101.973334l-79.274666-79.317333a72.234667 72.234667 0 0 0-102.016 0.213333l-397.226667 397.226667a32 32 0 0 0-6.784 10.154667l-99.797333 235.434666a31.658667 31.658667 0 0 0 6.826666 35.072 31.573333 31.573333 0 0 0 35.2 6.912zM808.661333 136.106667l0.213334-0.213334 79.189333 79.189334-0.213333 0.213333L825.898667 277.333333l-79.189334-79.189333 61.994667-61.994667z m-391.68 391.68l278.784-278.784 79.189334 79.189333-278.784 278.826667-137.386667 58.197333 58.154667-137.386667z" fill="currentColor" p-id="15149"></path></svg>
                                    </button>
                                    <button class="code-see" type="button">
                                        <svg t="1749799677864" class="icon see-svg" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2505" width="18" height="18"><path d="M512 832c-156.448 0-296.021333-98.730667-418.410667-291.605333a52.938667 52.938667 0 0 1 0-56.789334C215.978667 290.730667 355.552 192 512 192c156.448 0 296.021333 98.730667 418.410667 291.605333a52.938667 52.938667 0 0 1 0 56.789334C808.021333 733.269333 668.448 832 512 832z m0-576c-129.514667 0-249.461333 83.850667-360.117333 256C262.538667 684.149333 382.485333 768 512 768c129.514667 0 249.461333-83.850667 360.117333-256C761.461333 339.850667 641.514667 256 512 256z m0 405.333333c-83.210667 0-150.666667-66.858667-150.666667-149.333333S428.789333 362.666667 512 362.666667s150.666667 66.858667 150.666667 149.333333S595.210667 661.333333 512 661.333333z m0-64c47.552 0 86.101333-38.208 86.101333-85.333333S559.552 426.666667 512 426.666667c-47.552 0-86.101333 38.208-86.101333 85.333333s38.549333 85.333333 86.101333 85.333333z" fill="currentColor" p-id="2506"></path></svg>
                                    </button>
                                    `;

                $(this.querySelector(".code-edit")).click(() => {

                    parent.layer.open({
                        title: "代码编辑",
                        btn: ["确定", "取消"],
                        area: ['60vw', '85vh'],//宽高
                        type: 2,
                        content: "/HrsLabelPage/zlCodeEditor/CodeEditor.html",
                        success: (layero, index) => {

                            var iframeWin = parent.window[layero.find('iframe')[0]['name']];
                            //"javascript"
                            //"csharp"
                            let setting = {
                                value: this.#value ?? "",
                                language: this.getAttribute("data-code-language") || "javascript", //默认javascript
                                readOnly: false //只读模式
                            }

                            iframeWin.InitEditor(setting);
                            layer.iframeAuto(index);
                        },
                        yes: (index, layero) => {
                            var iframeWin = parent.window[layero.find('iframe')[0]['name']];
                            let codeData = iframeWin.GetCodeContent();

                            $(this.#expTextEle).val(codeData ? this.#defineValue : "");

                            if (this.#value !== codeData) {
                                this.#value = codeData;
                                this.E_Change();
                            }

                            parent.layer.close(index);
                        },
                        end: () => {
                            // window.parent.$(".layui-layer-btn0").show();
                            // window.parent.$(".layui-layer-btn1").show();
                        }
                    });
                });

                $(this.querySelector(".code-see")).click(() => {

                    parent.layer.open({
                        title: "代码查看",
                        btn: ["取消"],
                        area: ['60vw', '85vh'],//宽高
                        type: 2,
                        content: "/HrsLabelPage/zlCodeEditor/CodeEditor.html",
                        success: (layero, index) => {

                            var iframeWin = parent.window[layero.find('iframe')[0]['name']];
                            //"javascript"
                            //"csharp"
                            let setting = {
                                value: this.#value ?? "",
                                language: this.getAttribute("data-code-language") || "javascript", //默认javascript
                                readOnly: true //只读模式
                            }

                            iframeWin.InitEditor(setting);
                            layer.iframeAuto(index);
                        },
                        yes: (index, layero) => {
                            parent.layer.close(index);
                        },
                        end: () => {
                            // window.parent.$(".layui-layer-btn0").show();
                            // window.parent.$(".layui-layer-btn1").show();
                        }
                    });
                });
            }


            this.#ready = true;
        }



        if (!this.#preview) {
            this.#expTextEle = this.querySelector(".code-text");
            if (this.#value || this.getAttribute("value") != null) {
                this.#f_value(this.#value || this.getAttribute("value"));
            }

            if (this.getAttribute("disabled") != null) {
                $(this.querySelector(".code-edit")).hide();
                $(this.querySelector(".code-see")).show();
            } else {
                $(this.querySelector(".code-see")).hide();
            }
        }

        if (this.getAttribute("required") != null) this.#f_required(this.getAttribute("required"));

    }

    static get observedAttributes() {
        return ["value", "disabled", "required", "data-code-language"];
    }
    attributeChangedCallback(name, oldValue, newValue) {
        if (!this.#ready || oldValue === newValue) return;
        this.#SetAttribute(name, newValue);
    }
    #SetAttribute(name, newValue) {
        switch (name) {
            case "value": {
                this.#f_value(newValue);
                break;
            }
            case "disabled": {
                this.#f_disabled(newValue);
                break;
            }
            case "required": {
                this.#f_required(newValue);
                break;
            }
            case "data-code-language": {
                this.#f_setLanguage(newValue);
                break;
            }
        }
    };

    #f_required(value) {

        //只读不支持required属性
        if (!this.#preview) this.#expTextEle.required = value == "required";
    }

    #f_setLanguage(newLanguage) {
        if (this.#preview && this.#monaco && this.#monaco.getModel()) {
            monaco.editor.setModelLanguage(this.#monaco.getModel(), newLanguage);
        }
    }

    #f_disabled(value) {
        this.#disabled = value != null;
        if (this.#preview) {
            if (!this.#monaco) return;
            this.#monaco.updateOptions({ readOnly: this.#disabled });
        } else {
            if (value != null) {
                $(this.querySelector(".code-edit")).hide();
                $(this.querySelector(".code-see")).show();
            } else {
                $(this.querySelector(".code-edit")).show();
                $(this.querySelector(".code-see")).hide();
            }
        }
    }

    #f_value(val) {
        this.#value = val;
        if (!this.#ready) return;
        if (this.#preview) {
            if (!this.#monaco) return;
            this.#monaco.setValue(val ?? "");
            // 获取内容行数
            const lineCount = this.#monaco.getModel().getLineCount();
            // 每行高度（可根据实际主题调整）
            const lineHeight = this.#monaco.getOption(monaco.editor.EditorOption.lineHeight) || 20;
            // 额外高度（如边距、滚动条等）
            const extraHeight = 20;
            // 计算总高度
            const editorHeight = lineCount * lineHeight + extraHeight;
            // 设置容器高度
            const editorDom = this.querySelector('.codeEditor');
            if (editorDom) {
                editorDom.style.height = `${editorHeight}px`;
                this.#monaco.layout();
            }
        } else {
            $(this.#expTextEle).val(val ? this.#defineValue : "");
        }
        this.E_CustomerEvent("valuechange");
    };

    get value() {
        if (!this.#disabled && this.#preview && this.#monaco) this.#value = this.#monaco.getValue();
        let val = this.#value;

        return val ?? null;
    }
    set value(val) {
        if ((this.#value ?? null) === (val ?? null)) return;
        this.#f_value(val);
    }

    // 获取编辑器实例
    get editorInstance() {
        return this.#monaco;
    }
    /**
     * 检查值是否有效
     * @returns true-有效，false-无效
     */
    CheckValue(curData) {
        let checkResult = true;
        let isRequired = this.getAttribute("required") == "required";
        if (isRequired && !this.#value) {
            checkResult = false;
            this.F_Prompt(this, `输入项“${this.getAttribute("data-showname")}”请设置值！`);
        }
        return checkResult;
    }

    #initMonaco(value, language, readOnly) {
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

                if (language == "javascript") {
                    monaco.languages.typescript.javascriptDefaults.setCompilerOptions({
                        target: monaco.languages.typescript.ScriptTarget.ES6,
                        allowNonTsExtensions: true,
                        //moduleResolution: monaco.languages.typescript.ModuleResolutionKind.NodeJs,
                        module: monaco.languages.typescript.ModuleKind.ES2015,
                        noEmit: true,
                        checkJs: true, // 启用对 JavaScript 文件的类型检查
                        allowJs: true,
                    });
                }

                //_this.#initPageEnv();

                //_this.#initProvider();


                let codeTheme = "";
                if (IsDarkTheme()) codeTheme = "vs-dark";


                this.#monaco = monaco.editor.create(this.querySelector('.codeEditor'), {
                    value: value,
                    language: language,
                    readOnly: this.#disabled, // 是否只读
                    sandbox: false,
                    externalScripts: [],
                    suggest: { showMethods: true },  // 启用方法建议
                    hover: { enabled: true },        // 启用悬停提示
                    quickSuggestions: true,           // 实时建议
                    theme: codeTheme,
                    minimap: { enabled: false },      // 关闭右侧迷你地图（代码预览）
                    scrollBeyondLastLine: false, // 核心：禁止滚动到代码外的空白区域
                    /*
                    javascriptOptions: {
                        enableJavaScriptLanguageService: true,
                        types: ['node'],
                    }*/
                });


                // 添加“折叠当前代码块”菜单项
                this.#monaco.addAction({
                    id: 'fold-current',
                    label: '折叠当前区域',
                    contextMenuGroupId: 'outline',
                    contextMenuOrder: 990,
                    run: function (editor) {
                        editor.trigger('', 'editor.fold');
                    }
                });

                // 添加“展开当前代码块”菜单项
                this.#monaco.addAction({
                    id: 'unfold-current',
                    label: '展开当前区域',
                    contextMenuGroupId: 'outline',
                    contextMenuOrder: 991,
                    run: function (editor) {
                        editor.trigger('', 'editor.unfold');
                    }
                });

                // 折叠所有代码块
                this.#monaco.addAction({
                    id: 'fold-all',
                    label: '折叠所有',
                    contextMenuGroupId: 'outline',
                    contextMenuOrder: 992,
                    run: function (editor) {
                        editor.trigger('', 'editor.foldAll');
                    }
                });

                // 展开所有代码块
                this.#monaco.addAction({
                    id: 'unfold-all',
                    label: '展开所有',
                    contextMenuGroupId: 'outline',
                    contextMenuOrder: 993,
                    run: function (editor) {
                        editor.trigger('', 'editor.unfoldAll');
                    }
                });

                //是异步加载的，如果#value有值，则设置编辑器内容
                if (this.#ready && this.#value) {
                    this.#f_value(this.#value);
                }

                /*
                // 设置 TypeScript 编译选项
                monaco.languages.typescript.typescriptDefaults.setCompilerOptions({
                    target: monaco.languages.typescript.ScriptTarget.ES2015,
                    module: monaco.languages.typescript.ModuleKind.ES2015,
                    allowNonTsExtensions: true,
                });
                */

                //*/            
            }
            catch (e) {
                console.error("编辑器初始化异常", e);
            }

            //window.addEventListener('resize', function () {
            //    _monaco.layout();
            //});
        });
    };
    static { customElements.define('hrs-codetext', HrsCodeText); }
}
