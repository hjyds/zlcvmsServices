/*
 * @Author: cx
 * @LastEditTime:  2025-06-12 18:58:00
 * @Description: 图标选择
 */

import { Startup } from "/runtime/utils/programhelper.js?v=[import-ver]"

import { ThemeManage } from "/runtime/utils/theme.js?v=[import-ver]";


export class CodeEditorPage extends Startup {
    static _instance;

    static {
        if (!CodeEditorPage._instance) {
            CodeEditorPage._instance = new CodeEditorPage();
        }

        CodeEditorPage._instance.Start();
    }

    Start() {
        super.Start();

        let _monaco;

        window.InitEditor = function (setting) {
            // csharp
            // javascript

            initMonaco(setting.value, setting.language, setting.readOnly ?? false, setting.minimap ?? true, setting.onLoaded);
        }

        function initMonaco(value, language, readOnly, minimap, onLoaded) {
            //配置编辑器的使用目录
            require.config({
                baseUrl: window.location.origin + '/lib/monaco-0.52.2/min',
                paths: { 'vs': window.location.origin + '/lib/monaco-0.52.2/min/vs' },
                'vs/nls': {
                    availableLanguages: { '*': 'zh-cn' } // 强制使用中文语言包
                }
            });

            require(['vs/editor/editor.main'], function () {
                try {
                    if (language == "javascript") {
                        monaco.languages.typescript.javascriptDefaults.setCompilerOptions({
                            target: monaco.languages.typescript.ScriptTarget.ES6,
                            allowNonTsExtensions: true,
                            //moduleResolution: monaco.languages.typescript.ModuleResolutionKind.NodeJs,
                            module: monaco.languages.typescript.ModuleKind.ES2015,
                            noEmit: true,
                            checkJs: true, // 启用对 JavaScript 文件的类型检查
                            allowJs: true
                        });
                    }

                    //_this.#initPageEnv();

                    //_this.#initProvider();


                    let codeTheme = "";
                    if (ThemeManage.IsDarkTheme()) codeTheme = "vs-dark";


                    _monaco = monaco.editor.create(document.getElementById('codeEditor'), {
                        value: value,
                        language: language,
                        readOnly: readOnly, // 是否只读
                        sandbox: false,
                        externalScripts: [],
                        suggest: { showMethods: true },  // 启用方法建议
                        hover: { enabled: true },        // 启用悬停提示
                        quickSuggestions: true,           // 实时建议
                        theme: codeTheme,
                        maxTokenizationLineLength: 100000,
                        minimap: {
                            enabled: false, // 禁用缩略图
                        },
                        scrollBeyondLastLine: false, // 核心：禁止滚动到代码外的空白区域
                        /*
                        javascriptOptions: {
                            enableJavaScriptLanguageService: true,
                            types: ['node'],
                        }*/
                    });

                    // 添加“折叠当前代码块”菜单项
                    _monaco.addAction({
                        id: 'fold-current',
                        label: '折叠当前区域',
                        contextMenuGroupId: 'outline',
                        contextMenuOrder: 990,
                        run: function (editor) {
                            editor.trigger('', 'editor.fold');
                        }
                    });

                    // 添加“展开当前代码块”菜单项
                    _monaco.addAction({
                        id: 'unfold-current',
                        label: '展开当前区域',
                        contextMenuGroupId: 'outline',
                        contextMenuOrder: 991,
                        run: function (editor) {
                            editor.trigger('', 'editor.unfold');
                        }
                    });

                    // 折叠所有代码块
                    _monaco.addAction({
                        id: 'fold-all',
                        label: '折叠所有',
                        contextMenuGroupId: 'outline',
                        contextMenuOrder: 992,
                        run: function (editor) {
                            editor.trigger('', 'editor.foldAll');
                        }
                    });

                    // 展开所有代码块
                    _monaco.addAction({
                        id: 'unfold-all',
                        label: '展开所有',
                        contextMenuGroupId: 'outline',
                        contextMenuOrder: 993,
                        run: function (editor) {
                            editor.trigger('', 'editor.unfoldAll');
                        }
                    });

                    /*
                    // 设置 TypeScript 编译选项
                    monaco.languages.typescript.typescriptDefaults.setCompilerOptions({
                        target: monaco.languages.typescript.ScriptTarget.ES2015,
                        module: monaco.languages.typescript.ModuleKind.ES2015,
                        allowNonTsExtensions: true,
                    });
                    */

                    //*/    
                    typeof onLoaded === 'function' && onLoaded(_monaco, monaco);
                }
                catch (e) {
                    console.error("编辑器初始化异常", e);
                }

                //window.addEventListener('resize', function () {
                //    _monaco.layout();
                //});
            });
        };

        window.GetCodeContent = function () {
            if (_monaco) {
                return _monaco.getValue();
            }
            return "";
        };

    }
}


