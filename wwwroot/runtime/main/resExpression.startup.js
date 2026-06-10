
import { Startup } from "/runtime/utils/programhelper.js?v=[import-ver]";
import { PlatformHelper } from "/runtime/platform/platform.js?v=[import-ver]";
//页面特有模块引用
import { ElementFactory } from "/runtime/module/elementBase.js?v=[import-ver]";
import { ThemeManage } from "/runtime/utils/theme.js?v=[import-ver]";
import "/lib/markdown-it-14.1.0/dist/markdown-it.min.js";

class LanguageHelper {
    static editor;

    static allViews = [];

    static propValuesCache = {};

    static contentHtml = `<div class="response-content">
            <div class="response-img">
            <img src="/imags/hj.png" class="response-img-hj"/>
        </div>
        <div class="response-section">
            <div class="cause-item">
                <div class="loading-placeholder">
                    <div class="loading-spinner"></div> </div>
                    <div class="into-view"><svg t="1771918928497" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="5837" xmlns:xlink="http://www.w3.org/1999/xlink" width="20" height="20"><path d="M512 85.333333a42.666667 42.666667 0 1 1 0 85.333334H213.333333a42.666667 42.666667 0 0 0-42.666666 42.666666v597.333334a42.666667 42.666667 0 0 0 42.666666 42.666666h597.333334a42.666667 42.666667 0 0 0 42.666666-42.666666v-298.666667a42.666667 42.666667 0 1 1 85.333334 0v298.666667a128 128 0 0 1-128 128H213.333333a128 128 0 0 1-128-128V213.333333a128 128 0 0 1 128-128h298.666667z m336-42.496a133.162667 133.162667 0 0 1 94.165333 227.328l-384.554666 384.64a128.085333 128.085333 0 0 1-54.613334 32.298667h0.042667l-122.581333 35.84h-0.042667a64 64 0 0 1-79.36-79.36l35.84-122.581333v-0.042667c5.333333-18.048 14.506667-34.688 26.88-48.725333l5.546667-5.802667 384.512-384.597333 4.778666-4.522667a133.12 133.12 0 0 1 89.386667-34.474667z m0 85.333334c-12.672 0-24.874667 5.034667-33.834667 13.994666l-384.554666 384.64a42.666667 42.666667 0 0 0-10.837334 18.176l-24.917333 85.12 85.248-24.874666 5.034667-1.834667c4.864-2.133333 9.386667-5.162667 13.141333-8.96l384.554667-384.597333 3.157333-3.498667a47.914667 47.914667 0 0 0-36.992-78.165333z" p-id="5838" fill="currentColor"></path></svg></div>
                    <div class="zl-mobile-list-title"></div>
                <zl-container class="container-item" style="display:none;"></zl-container>
            </div>
        </div>
    </div>`;
    
    static initEditor() {
        let _this = this;

        DynamicLoad.LoadScript("/lib/monaco-0.52.2/min/vs/loader.js");
        DynamicLoad.LoadStyles("/lib/monaco-0.52.2/min/vs/editor/editor.main.css");

        if (window.define) delete define.amd;

        require.config({
            baseUrl: window.location.origin + '/lib/monaco-0.52.2/min',
            paths: { 'vs': window.location.origin + '/lib/monaco-0.52.2/min/vs' },
            'vs/nls': {
                availableLanguages: { '*': 'zh-cn' } // 强制使用中文语言包
            }
        });

        require(['vs/editor/editor.main'], function () {
            const dataDictionary = {
                views: {},
                attributes: {},
                values: {},
                operators: {
                    "等于": { name: "等于", code: "=" },
                    "不等于": { name: "不等于", code: "<>" },
                    "大于": { name: "大于", code: ">" },
                    "小于": { name: "小于", code: "<" },
                    "大于等于": { name: "大于等于", code: "≥" },
                    "小于等于": { name: "小于等于", code: "≤" },
                    "包含": { name: "包含", code: "包含" }
                },
                conjunctions: {
                    "and": { name: "and", code: "AND", desc: "并且" },
                    "or": { name: "or", code: "OR", desc: "或者" }
                }
            };

            const mockApi = {
                getViews: async (inputText = "") => {
                    try {
                        let viewDatas = [];
                        if (LanguageHelper.allViews.length == 0) {
                            let ret = await zlGet('/api/ResourceDetailVector/GetViewAndResourceMatchName?inputText=', "");
                            viewDatas = ret.Data;
                            LanguageHelper.allViews = viewDatas;
                        } else {
                            viewDatas = LanguageHelper.allViews;
                        }
                        let views = viewDatas.map(item => ({
                            name: item["ViewName"],         // 核心：必须映射为 name，供 Monaco 提示框显示和文本插入使用
                            viewId: item["ViewId"],     // 业务属性：ViewId
                            resourceId: item["ResourceId"], // 业务属性：ResourceId
                            udsCode: item["UdsCode"],
                            udsCodeId: item["UdsCodeId"],
                            _original: item          // 如果你想，也可以把整条原始数据塞进来备用
                        }));
                        views.forEach(v => {
                            dataDictionary.views[v.name] = v;
                        });
                        views = views.filter(v => v.name.includes(inputText));
                        return views;
                    } catch (error) {
                        console.error("获取视图数据", error);
                        return [];
                    }
                },
                getAttributes: async (viewName) => {
                    try {
                        const viewObj = dataDictionary.views[viewName];
                        webapi.udsCode = viewObj.udsCode;
                        webapi.udsCodeId = viewObj.udsCodeId;
                        if (!viewObj) {
                            console.warn(`未找到视图 [${viewName}] 的缓存数据，无法查询属性`);
                            return [];
                        }
                        const resId = viewObj.resourceId || "";
                        const viewId = viewObj.viewId || "";

                        let ret = await zlGet(`/api/ResourceDetailVector/GetResourcePropMatchName?inputText=&resId=${resId}&viewId=${viewId}&getFilterColumn=true`, "");

                        if (ret && ret.Success && Array.isArray(ret.Data)) {
                            const attrs = ret.Data.map(item => ({
                                name: item["ResourcePropName"],
                                propId: item["ResourcePropId"],
                                dataType: item["DataUseTypeId"],
                                dataBaseClass: item["DataBaseTypeId"],
                                _original: item
                            }));
                            attrs.forEach(a => {
                                dataDictionary.attributes[`${viewName}-${a.name}`] = a;
                            });
                            return attrs;
                        } else {
                            console.warn(`获取视图 [${viewName}] 的属性无数据或失败`, ret?.Msg);
                            return [];
                        }
                    } catch (error) {
                        console.error("获取属性接口异常:", error);
                        return [];
                    }
                },
                getValues: async (viewName, attrName) => {
                    try {
                        const viewObj = dataDictionary.views[viewName];
                        webapi.udsCode = viewObj.udsCode;
                        const attrObj = dataDictionary.attributes[`${viewName}-${attrName}`];

                        if (!viewObj || !attrObj) return [];

                        // 各种ResourcePropName的 ID
                        const optionClassId = "c863c7d2-85c4-4871-1bf7-73cdf6dcad83"; // 选项
                        const boolClassId = "c0cbab8a-f85a-e02e-332c-359a446c2780";   // 是否
                        const dateClassId = "f1b2189e-9b02-8ae9-9f81-608df49a1e29";   // 日期
                        const currentBaseClass = attrObj.dataBaseClass;

                        //选项 或 是否
                        if (currentBaseClass === optionClassId || currentBaseClass === boolClassId) {
                            const viewId = viewObj.viewId || "";
                            const resPropId = attrObj.propId || "";
                            let cacheKey = `${viewName}-${attrName}`;
                            let dataList = [];
                            if (LanguageHelper.propValuesCache[cacheKey]) {
                                dataList = LanguageHelper.propValuesCache[cacheKey];
                            } else {
                                let ret = await zlGet(`/api/ResourceDetailVector/GetResourcePropOptions?viewId=${viewId}&resPropId=${resPropId}`, "");
                                dataList = Array.isArray(ret) ? ret : (ret?.Data || []);
                                LanguageHelper.propValuesCache[cacheKey] = dataList;
                            }

                            const values = dataList.map(item => ({
                                name: item.Name,
                                valueId: item.Id,
                                _original: item
                            }));

                            values.forEach(v => dataDictionary.values[`${viewName}-${attrName}-${v.name}`] = v);
                            return values;
                        }
                        //日期类型
                        else if (currentBaseClass === dateClassId) {
                            const dateConfigData = [
                                { "resource_detail_id": "98797b7a-e2f2-14a9-1f8c-8b0f7c017144", "dc7a4b20-aeda-dd2e-8bf3-8e04f65b56c4": "time" },
                                { "resource_detail_id": "c225a790-a730-e8bc-3d02-440aabce4971", "dc7a4b20-aeda-dd2e-8bf3-8e04f65b56c4": "week" },
                                { "resource_detail_id": "47159f20-cba3-e3a1-f97a-8f859308139a", "dc7a4b20-aeda-dd2e-8bf3-8e04f65b56c4": "month" },
                                { "resource_detail_id": "3eaf10e6-6466-edaf-97b5-53807abc8a11", "dc7a4b20-aeda-dd2e-8bf3-8e04f65b56c4": "date" },
                                { "resource_detail_id": "c60522ce-ce20-271c-f771-9e0431de6d7d", "dc7a4b20-aeda-dd2e-8bf3-8e04f65b56c4": "datetime-local" }
                            ];

                            const targetConfig = dateConfigData.find(item => item.resource_detail_id === attrObj.dataType);

                            const inputType = targetConfig ? targetConfig["dc7a4b20-aeda-dd2e-8bf3-8e04f65b56c4"] : "date";

                            return [{
                                isDatePicker: true,
                                name: `📅 点击选择时间`,
                                inputType: inputType
                            }];
                        }
                        return [];

                    } catch (error) {
                        console.error("获取属性可选值接口异常:", error);
                        return [];
                    }
                }
            };

            const languageId = 'asyncQueryLang';
            monaco.languages.register({ id: languageId });

            const BASE_CLASS_IDS = {
                TEXT: "b4009c86-e597-099b-f74a-8442749747e5",
                NUMBER: "c76fb98e-3b17-bbb5-85e8-5ec248c8ae56",
                DATE: "f1b2189e-9b02-8ae9-9f81-608df49a1e29",
                OPTION: "c863c7d2-85c4-4871-1bf7-73cdf6dcad83",
                BOOL: "c0cbab8a-f85a-e02e-332c-359a446c2780"
            };

            // 基础高亮
            monaco.languages.setMonarchTokensProvider(languageId, {
                tokenizer: {
                    root: [
                        [/^[^:：]+/, 'token-view'], // 匹配冒号前面的内容为视图
                        [/[:：]/, { token: 'token-colon', next: '@clause' }] // 遇到冒号，切换到条件子句状态 (@clause)
                    ],
                    clause: [
                        [/\s+/, 'white'],
                        [/\band\b|\bor\b/i, 'token-conjunction'], // and/or 保持连接符高亮
                        [/等于|不等于|大于等于|小于等于|大于|小于|包含/, { token: 'token-operator', next: '@value' }],
                        [/[^\s:：]+/, 'token-attribute'] // 这个状态下的其他非空字符，统统算作【属性】
                    ],
                    value: [
                        [/\s+/, 'white'],
                        [/\band\b|\bor\b/i, { token: 'token-conjunction', next: '@clause' }], // 遇到 and/or，切换回属性状态 (@clause)
                        [/[^\s:：]+/, 'token-value'] // 这个状态下的其他非空字符，统统算作【属性值】
                    ]
                }
            });

            monaco.editor.defineTheme('myCustomTheme', {
                base: 'vs', inherit: true,
                rules: [
                    { token: 'token-view', foreground: '0072c6', fontStyle: 'bold' }, // 蓝色
                    { token: 'token-attribute', foreground: 'f09609', fontStyle: 'bold' },//橙色
                    { token: 'token-conjunction', foreground: '888888', fontStyle: 'bold' }, // 灰色
                    { token: 'token-operator', foreground: '666666' }, // 深灰色
                    { token: 'token-colon', foreground: '000000', fontStyle: 'bold' },
                    { token: 'token-value', foreground: '339933' } // 绿色
                ],
                colors: {
                    'editor.background': '#ffffff',
                    'editorCursor.foreground': '0072c6'
                }
            });

            monaco.editor.registerCommand('openDatePickerCommand', (accessor, inputType, viewName, attrName) => {
                let panel = document.getElementById('custom-date-picker-panel');
                if (!panel) {
                    panel = document.createElement('div');
                    panel.id = 'custom-date-picker-panel';
                    panel.style.cssText = `
            position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
            background: var(--PageBackground); padding: 20px; border-radius: 8px; z-index: 9999;
            box-shadow: 0 4px 12px var(--FooterBackground); border: 1px solid var(--DisabledLines);
            display: flex; flex-direction: column; gap: 15px; min-width: 250px;
        `;
                    panel.innerHTML = `
            <div style="font-weight: bold; font-size: 14px; color: var(--BodyText);">请选择时间</div>
            <input type="text" id="custom-date-input" style="padding: 8px; border: 1px solid var(--DisabledLines); border-radius: 4px; font-size: 14px; outline: none;" />
            <div style="display: flex; justify-content: flex-end; gap: 10px;">
                <button id="custom-date-cancel" style="padding: 6px 15px; background: var(--PageBackground); border: 1px solid var(--DisabledLines); border-radius: 4px; cursor: pointer;">取消</button>
            </div>
        `;
                    document.body.appendChild(panel);
                }

                const inputEle = document.getElementById('custom-date-input');
                const cancelBtn = document.getElementById('custom-date-cancel');

                inputEle.type = inputType;
                inputEle.value = '';

                panel.style.display = 'flex';

                // 自动唤起原生选择器
                setTimeout(() => {
                    try { inputEle.showPicker(); } catch (e) { inputEle.focus(); }
                }, 100);

                const cleanup = () => {
                    panel.style.display = 'none';
                    inputEle.onchange = null; // 清理事件
                    cancelBtn.onclick = null;
                };

                cancelBtn.onclick = () => {
                    cleanup();
                    editor.focus();
                };

                inputEle.onchange = () => {
                    let val = inputEle.value;
                    if (!val) return; // 如果清空了则不操作

                    if (inputType === 'datetime-local' && val.includes('T')) {
                        val = val.replace('T', ' ');
                    }

                    const position = editor.getPosition();
                    const insertText = val;

                    editor.executeEdits('date-picker', [{
                        range: new monaco.Range(position.lineNumber, position.column, position.lineNumber, position.column),
                        text: insertText
                    }]);

                    editor.setPosition({
                        lineNumber: position.lineNumber,
                        column: position.column + insertText.length
                    });

                    LanguageHelper.propValuesCache[`${viewName}-${attrName}-${val}`] = {
                        name: val,
                        valueId: val,
                        isDynamicDate: true
                    };

                    cleanup();
                    editor.focus();
                };
            });

            monaco.languages.registerCompletionItemProvider(languageId, {
                triggerCharacters: [':', ' '],//, '\n'

                provideCompletionItems: async function (model, position) {
                    const textUntilPosition = model.getValueInRange({
                        startLineNumber: position.lineNumber, startColumn: 1,
                        endLineNumber: position.lineNumber, endColumn: position.column
                    });

                    const matchWord = textUntilPosition.match(/([^\s:：]+)$/); // 兼容中英文冒号
                    const currentTypingWord = matchWord ? matchWord[1] : '';
                    const textBeforeWord = textUntilPosition.substring(0, textUntilPosition.length - currentTypingWord.length);
                    const range = {
                        startLineNumber: position.lineNumber, endLineNumber: position.lineNumber,
                        startColumn: position.column - currentTypingWord.length, endColumn: position.column
                    };

                    const firstColonIndex = textBeforeWord.search(/[:：]/);

                    let state = 'VIEW';
                    let currentView = '';
                    let currentAttr = '';

                    if (firstColonIndex === -1) {
                        state = 'VIEW';
                    } else {
                        currentView = textBeforeWord.substring(0, firstColonIndex).trim();
                        const conditionText = textBeforeWord.substring(firstColonIndex + 1);
                        const parts = conditionText.split(/(?:\s+and\s+|\s+or\s+)/i);
                        const lastClauseText = parts[parts.length - 1].trim();

                        if (lastClauseText === '') {
                            state = 'ATTR';
                        } else {
                            const clauseTokens = lastClauseText.split(/\s+/).filter(Boolean);
                            if (clauseTokens.length === 1) {
                                state = 'OP';
                                currentAttr = clauseTokens[0];
                            } else if (clauseTokens.length === 2) {
                                state = 'VALUE';
                                currentAttr = clauseTokens[0];
                            } else {
                                state = 'CONJ';
                            }
                        }
                    }

                    let suggestions = [];
                    let isIncomplete = false; 

                    if (state === 'VIEW') {
                        const views = await mockApi.getViews(currentTypingWord);
                        suggestions = views.map(v => ({
                            label: v.name,
                            kind: monaco.languages.CompletionItemKind.Class,
                            insertText: v.name + ':',
                            range: range,
                            filterText: currentTypingWord,
                        }));
                        isIncomplete = true;
                    }
                    else if (state === 'ATTR') {
                        const attrs = await mockApi.getAttributes(currentView);
                        let filterAttrs;

                        if (currentTypingWord) {
                            filterAttrs = attrs.filter(x => x.name.indexOf(currentTypingWord) >= 0);
                        }
                        else {
                            filterAttrs = attrs;
                        }

                        if (filterAttrs.length == 0) {
                            editor.trigger('keyboard', 'hideSuggestWidget', {});
                        } else {
                            suggestions = filterAttrs.map(a => {
                                let ret = {
                                    label: a.name,
                                    kind: monaco.languages.CompletionItemKind.Property,
                                    insertText: a.name,
                                    range: range,
                                }

                                if (currentTypingWord) ret.filterText = currentTypingWord;

                                return ret;
                            });
                        }
                    }
                    else if (state === 'OP') {
                        const attrObj = dataDictionary.attributes[`${currentView}-${currentAttr}`];
                        const baseClass = attrObj?.dataBaseClass;

                        let allowedOpNames = ["等于"]; 
                        if (!baseClass) {
                            allowedOpNames = ["等于"];
                        } else if (baseClass === BASE_CLASS_IDS.TEXT) {
                            allowedOpNames = ["等于", "不等于", "包含"];
                        } else if (baseClass === BASE_CLASS_IDS.NUMBER || baseClass === BASE_CLASS_IDS.DATE) {
                            allowedOpNames = ["等于", "大于", "小于", "大于等于", "小于等于"];
                        } else if (baseClass === BASE_CLASS_IDS.OPTION || baseClass === BASE_CLASS_IDS.BOOL) {
                            allowedOpNames = ["等于", "不等于"];
                        }

                        suggestions = allowedOpNames
                            .map(name => dataDictionary.operators[name])
                            .filter(Boolean) 
                            .map(op => ({
                                label: op.name,
                                kind: monaco.languages.CompletionItemKind.Operator,
                                insertText: op.name,
                                range: range
                            }));
                    }
                    else if (state === 'VALUE') {
                        const values = await mockApi.getValues(currentView, currentAttr);
                        let filterValues;

                        if (currentTypingWord) {
                            filterValues = values.filter(x => x.name.indexOf(currentTypingWord) >= 0);
                        }
                        else {
                            filterValues = values;
                        }

                        suggestions = filterValues.map(v => {
                            let ret;
                            if (v.isDatePicker) {
                                ret = {
                                    label: v.name,
                                    kind: monaco.languages.CompletionItemKind.Event,
                                    insertText: '',
                                    command: {
                                        id: 'openDatePickerCommand',
                                        arguments: [v.inputType, currentView, currentAttr]
                                    }
                                };
                            }
                            else {
                                ret = {
                                    label: v.name,
                                    kind: monaco.languages.CompletionItemKind.Value,
                                    insertText: v.name,
                                    range: range,
                                    filterText: currentTypingWord
                                };
                            }

                            if (currentTypingWord) ret.filterText = currentTypingWord;

                            return ret;
                        });
                    }
                    else if (state === 'CONJ') {
                        const conjs = Object.values(dataDictionary.conjunctions);
                        suggestions = conjs.map(c => ({ label: c.name, kind: monaco.languages.CompletionItemKind.Keyword, insertText: c.name, range: range }));
                    }

                    return { suggestions: suggestions, incomplete: isIncomplete };
                }
            });

            const editor = monaco.editor.create(document.getElementById('res-editor'), {
                value: '', language: languageId, theme: 'myCustomTheme', lineNumbers: 'off',
                fontSize: 16, minimap: { enabled: false }, automaticLayout: true,                
                mobile: {
                    showScreenKeyboardButton: false // 直接隐藏键盘图标
                },
                fixedOverflowWidgets: true,
                suggestFontSize: 20,
                suggestLineHeight:40,
            });

            let isComposing = false;

            function triggerCompletion() {
                setTimeout(function () {
                    const content = editor.getValue();
                    const lines = content.split('\n');
                    const currentLine = lines[lines.length - 1].trim();

                    const parts = currentLine.split(/[:：]/);
                    if (parts.length > 1) {
                        const resourceName = parts[0].trim();
                        const attributePart = parts[1].trim();

                        if (!attributePart) {
                            //取消资源选中后，自动弹出属性提示
                            //editor.trigger('keyboard', 'editor.action.triggerSuggest', {});
                            return;
                        }

                        const attrs = attributePart.split(' ');
                        const lastAttr = attrs[attrs.length - 1];

                        if (!lastAttr) return;
                        if (dataDictionary.operators[lastAttr]) return;

                        // 如果属性部分不为空且包含中文字符，触发智能提示
                        //if (attributePart && /[\u4e00-\u9fa5]/.test(attributePart)) {
                        editor.trigger('keyboard', 'editor.action.triggerSuggest', {});
                        //}
                    }
                }, 100);
            }

            editor.onDidCompositionStart(() => {
                isComposing = true;
            });

            editor.onDidCompositionEnd(() => {
                isComposing = false;
                editor.trigger('keyboard', 'cancelSelection', {});
                editor.trigger('keyboard', 'hideSuggestWidget', {});
                triggerCompletion();
            });

            editor.onDidChangeModelContent(function (e) {
                if (isComposing) return;
                if ((e.eol == "\n" ||  e.eol == "\r\n") && e.changes[0]?.text) {
                    let parse = e.changes[0].text.split(':');
                    if (parse.length > 1) {
                        if (parse[parse.length - 1] !== "") return;
                    }
                    else {
                        return;
                    }
                }

                triggerCompletion();
            });


            document.getElementById('submitBtn').addEventListener('click', async () => {
                const content = editor.getValue();
                const rawText = content.trim();
                if (!rawText) return;

                try {
                    const parsedData = parseToRichJSON(rawText);
                    editor.setValue('');
                    let mainContent = $(".zl-main");
                    if (mainContent.find(`.main-default`).length > 0) {
                        mainContent.find(`.main-default`).remove();
                    }
                    let userName = HrsApp.UserInfo?.staff_name;
                    if (userName) {
                        userName = userName[0];
                    } else {
                        userName = "无";
                    }
                    mainContent.append(`
                        <div class="query-section">
                        <div class="query-title">${content}</div>
                        <div class="request-img">${userName}</div>
                    </div>`);

                    let containerEle = $(LanguageHelper.contentHtml);
                    mainContent.append(containerEle);

                    setTimeout(() => {
                        let scrollTarget = document.querySelector(".content");
                        scrollTarget.scrollTo({ top: scrollTarget.scrollHeight, behavior: "smooth" });
                    }, 50);
                    await LanguageHelper.#LoadQueryResult(containerEle, parsedData);

                    console.log("解析结果:", parsedData);

                } catch (e) {
                }
            });
            function parseToRichJSON(text) {
                const splitIndex = text.search(/[:：]/);
                if (splitIndex === -1) throw new Error("缺少视图声明 (如 '用户:' 或 '用户：')");
                const viewNameStr = text.substring(0, splitIndex).trim();
                const conditionsStr = text.substring(splitIndex + 1).trim();

                const viewObject = dataDictionary.views[viewNameStr] || { name: viewNameStr, warning: "未匹配到系统预设对象" };
                webapi.udsCode = viewObject.udsCode;
                webapi.udsCodeId = viewObject.udsCodeId;
                const result = {
                    view: viewObject,
                    conditions: []
                };

                if (!conditionsStr) return result;

                const tokens = conditionsStr.split(/(?:\s+(and|or)\s+)/i);
                let currentLogicStr = null;

                for (let i = 0; i < tokens.length; i++) {
                    const token = tokens[i].trim();
                    if (token.toLowerCase() === 'and' || token.toLowerCase() === 'or') {
                        currentLogicStr = token;
                    } else if (token) {
                        const conditionParts = token.split(/\s+/);
                        if (conditionParts.length >= 3) {
                            const attrStr = conditionParts[0];
                            const opStr = conditionParts[1];
                            const valStr = conditionParts.slice(2).join(' ');

                            const attrObject = dataDictionary.attributes[`${viewNameStr}-${attrStr}`] || { name: attrStr, type: "custom" };
                            const opObject = dataDictionary.operators[opStr] || { name: opStr };
                            const valObject = dataDictionary.values[`${viewNameStr}-${attrStr}-${valStr}`] || { name: valStr, type: "free_text" };

                            result.conditions.push({
                                logic: result.conditions.length === 0 ? null : (dataDictionary.conjunctions[currentLogicStr] || { name: currentLogicStr }),
                                attribute: attrObject,
                                operator: opObject,
                                value: valObject
                            });
                        }
                    }
                }
                return result;
            }
        });
    }


    /**
     * 加载查询结果 (异步化)
     */
    static async #LoadQueryResult(containerEle, data) {
        const container = containerEle.find(".container-item");
        const placeholder = containerEle.find(".loading-placeholder");
        const editBtn = containerEle.find(".into-view"); // 获取编辑按钮
        if (!data.view) return;
        try {
            let url = `/api/FormalResourceDetail/GetResourceDetailAndViewByCondition`;
            let matchs = $.map(data.conditions, match => {
                return {
                    "compare": match.operator.code,
                    "relId": match.attribute.propId,
                    "val": match.value.valueId ?? match.value.name
                }
            });
            let isOr = data.conditions.length > 1 ? data.conditions[1].logic?.code === "OR" : false;
            let result = zlPost(url, JSON.stringify({
                "viewId": data.view.viewId,
                "resTypeId": data.view.resourceId,
                "isOr": isOr,
                "matching": matchs
            }), '', {
                udsCode: data.view.udsCode
            });
            let view = result.Data.View;
            let retData = result.Data.Data ?? [];
            let showData = view.ViewShows[0];
            containerEle.find(".zl-mobile-list-title").html(showData.ViewShowName);
            if (view?.Opers.length == 0) {
                editBtn.hide();
            } else {
                // 防止重复绑定 + 防止连续点击
                editBtn.off('click');
                let isOpening = false;

                editBtn.on('click', () => {
                    if (isOpening) return;
                    isOpening = true;
                    layer.open({
                        type: 1,
                        title: "视图编辑",
                        area: ['100%', 'calc(100% - 61px)'],
                        offset: ["61px"],
                        anim: 2,
                        zIndex:10,
                        isOutAnim: false,
                        shadeClose: true, // 点击遮罩区域，关闭弹层
                        scrollbar: false,
                        content: `<div style="padding:10px; height:100%; box-sizing:border-box;">
                            <zl-mobiledatainfo id="edit-info-comp" style="width:100%;height:100%"></zl-mobiledatainfo>
                          </div>`,
                        success: (layero, index) => {
                            // 初始化自定义部件
                            const infoComp = layero.find('#edit-info-comp')[0];
                            if (infoComp) {
                                infoComp.option = {
                                    resource_type_id: data.view.resourceId,
                                    view_id: data.view.viewId,
                                    view_display_id: showData.ViewShowId,
                                    data: retData,
                                    udsCode: "" // 根据业务需求填充，或留空
                                };
                            }
                        },
                        end: async (index) => {
                            isOpening = false;
                            // 点击确认后的逻辑
                            layer.close(index);

                            let containerEleNew = $(LanguageHelper.contentHtml);
                            let mainContent = $(".zl-main");
                            mainContent.append(containerEleNew);

                            setTimeout(() => {
                                let scrollTarget = document.querySelector(".content");
                                scrollTarget.scrollTo({ top: scrollTarget.scrollHeight, behavior: "smooth" });
                            }, 50);

                            // 重新执行一次查询加载逻辑
                            await LanguageHelper.#LoadQueryResult(containerEleNew, data);
                            layer.msg('更新成功', { icon: 1 });
                        }
                    });
                });
            }

            if (showData.ViewShowType === "zl-form") {
                editBtn.hide();
                let opRetData = [];
                //单记录需要特殊处理
                layer.open({
                    type: 1,
                    title: false,
                    area: ['100%', 'calc(100% - 61px)'],
                    offset: ["61px"],
                    anim: 2,
                    zIndex: 10,
                    isOutAnim: false,
                    shadeClose: true, // 点击遮罩区域，关闭弹层
                    scrollbar: false,
                    content: `<div style="padding:10px; height:100%; box-sizing:border-box;">
                            <zl-mobiledatainfo id="edit-info-comp" style="width:100%;height:100%"></zl-mobiledatainfo>
                          </div>`,
                    success: (layero, index) => {
                        // 初始化自定义部件
                        const infoComp = layero.find('#edit-info-comp')[0];
                        if (infoComp) {
                            infoComp.option = {
                                resource_type_id: data.view.resourceId,
                                view_id: data.view.viewId,
                                view_display_id: showData.ViewShowId,
                                detailId: "",
                                udsCode: "", // 根据业务需求填充，或留空
                                TriggerAction: async (action, params) => {
                                    let formEle = $(infoComp).find(".zl-mobiledatainfo-content")[0].firstElementChild;
                                    opRetData = formEle.GetCurrentData();
                                    layer.close(index);
                                }
                            };
                        }
                    },
                    end: async (index) => {
                        if (opRetData) {
                            //验证数据库数据是否存在
                            let verifyResult = zlPost(`/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId`, JSON.stringify({
                                "resTypeId": data.view.resourceId,
                                "viewId": data.view.viewId,
                                "row": 0,
                                "source": "资源类型",
                                "matching": [
                                    {
                                        "relId": "resource_detail_id",
                                        "compare": "=",
                                        "val": opRetData?.resource_detail_id
                                    }
                                ]
                            }), '');
                            if (verifyResult.Data?.length == 1) {
                                opRetData = verifyResult.Data[0]
                            } else {
                                opRetData = null;
                            }
                        }
                        view.Opers = [];
                        view.is_read_only = "True";
                        let option = {
                            view: view,
                            viewShow: showData,
                            prop: showData.Prop,
                            useAsComponent: false,   //是否以部件形式使用，作为部件使用时，不显示新增列按钮，不能粘贴数据的列表
                            data: opRetData ?? [],
                            showName: "",
                            showAllBtn: false,//作为部件使用时，显示“全部查看”按钮
                            showToolBtn: false,//是否显示自定义操作
                            isMobile: true, //是否是移动端表单
                        };
                        container[0].option = option;

                        placeholder.remove();
                        container.show();

                        setTimeout(() => {
                            let scrollTarget = document.querySelector(".content");
                            scrollTarget.scrollTo({ top: scrollTarget.scrollHeight, behavior: "smooth" });
                        }, 50);
                    }
                });
            } else {
                if (retData.length === 0) {
                    placeholder.remove();
                    container.parent().append(`<div style="padding: 20px; color: #999; text-align: center;">当前查询无数据</div>`);
                    editBtn.hide();
                    return;
                }
                //正常加载展现
                retData.forEach(oneData => {
                    if (!oneData.resource_detail_id) {
                        oneData.resource_detail_id = uuid();
                    }
                });
                view.Opers = [];
                view.is_read_only = "True";
                let option = {
                    view: view,
                    viewShow: showData,
                    prop: showData.Prop,
                    useAsComponent: false,   //是否以部件形式使用，作为部件使用时，不显示新增列按钮，不能粘贴数据的列表
                    data: retData ?? [],
                    showName: "",
                    showAllBtn: false,//作为部件使用时，显示“全部查看”按钮
                    showToolBtn: false,//是否显示自定义操作
                    isMobile: true, //是否是移动端表单
                };
                container[0].option = option;

                placeholder.remove();
                container.show();

                setTimeout(() => {
                    let scrollTarget = document.querySelector(".content");
                    scrollTarget.scrollTo({ top: scrollTarget.scrollHeight, behavior: "smooth" });
                }, 50);
            }

        } catch (error) {
            placeholder.html("未找到对应展现!");
        }
    }
}


class ResMobileSetting {
    Init() {
        if (document.querySelector('.lay_layout_mobile') === null) return;
        this.Render();
        this.Event();
    }

    #currentThemeData = "";

    changeTheme() {
        const checkTheme = () => {
            const check = document.createElement('div');
            check.className = 'check-icon';
            check.innerHTML = '✓';
            return check;
        }

        const themeContainer = document.createElement('div');
        themeContainer.className = 'theme-container';
        themeContainer.innerHTML = `<div class="chart-container" data-name="沉浸">
                <div class="pie-chart">
                    <div class="half left-half" style="background-color: rgba(20,186,217,1);"></div>
                    <div class="half right-half-top" style="background-color: rgba(255,255,255,1);"></div>
                    <div class="half right-half-bottom" style="background-color: rgba(0,0,0,1);"></div>
                </div>
            </div>
            <div class="chart-container" data-name="城市">
                <div class="pie-chart">
                    <div class="half left-half" style="background-color: rgba(242,43,176,1);"></div>
                    <div class="half right-half-top" style="background-color: rgba(216,216,216,1);"></div>
                    <div class="half right-half-bottom" style="background-color: rgba(0,0,0,1);"></div>
                </div>
            </div>
            <div class="chart-container" data-name="橙灰">
                <div class="pie-chart">
                    <div class="half left-half" style="background-color: rgba(240,114,0,1);"></div>
                    <div class="half right-half-top" style="background-color: rgba(74,46,38,1);"></div>
                    <div class="half right-half-bottom" style="background-color: rgba(240,238,211,1);"></div>
                </div>
            </div>
            <div class="chart-container" data-name="橙色">
                <div class="pie-chart">
                    <div class="half left-half" style="background-color: rgba(240,150,9,1);"></div>
                    <div class="half right-half-top" style="background-color: rgba(68,68,68,1);"></div>
                    <div class="half right-half-bottom" style="background-color: rgba(255,255,255,1);"></div>
                </div>
            </div>
            <div class="chart-container" data-name="轨道">
                <div class="pie-chart">
                    <div class="half left-half" style="background-color: rgba(11,98,74,1);"></div>
                    <div class="half right-half-top" style="background-color: rgba(255,255,255,1);"></div>
                    <div class="half right-half-bottom" style="background-color: rgba(0,0,0,1);"></div>
                </div>
            </div>
            <div class="chart-container" data-name="红黑">
                <div class="pie-chart">
                    <div class="half left-half" style="background-color: rgba(229,20,0,1);"></div>
                    <div class="half right-half-top" style="background-color: rgba(248,248,248,1);"></div>
                    <div class="half right-half-bottom" style="background-color: rgba(0,0,0,1);"></div>
                </div>
            </div>
            <div class="chart-container" data-name="花蕾">
                <div class="pie-chart">
                    <div class="half left-half" style="background-color: rgba(214,94,133,1);"></div>
                    <div class="half right-half-top" style="background-color: rgba(59,29,30,1);"></div>
                    <div class="half right-half-bottom" style="background-color: rgba(255,255,255,1);"></div>
                </div>
            </div>
            <div class="chart-container" data-name="灰色">
                <div class="pie-chart">
                    <div class="half left-half" style="background-color: rgba(6,6,6,1);"></div>
                    <div class="half right-half-top" style="background-color: rgba(68,68,68,1);"></div>
                    <div class="half right-half-bottom" style="background-color: rgba(252,252,252,1);"></div>
                </div>
            </div>
            <div class="chart-container" data-name="绿黑">
                <div class="pie-chart">
                    <div class="half left-half" style="background-color: rgba(140,191,38,1);"></div>
                    <div class="half right-half-top" style="background-color: rgba(238,238,238,1);"></div>
                    <div class="half right-half-bottom" style="background-color: rgba(0,0,0,1);"></div>
                </div>
            </div>
            <div class="chart-container" data-name="绿色">
                <div class="pie-chart">
                    <div class="half left-half" style="background-color: rgba(51,153,51,1);"></div>
                    <div class="half right-half-top" style="background-color: rgba(68,68,68,1);"></div>
                    <div class="half right-half-bottom" style="background-color: rgba(255,255,255,1);"></div>
                </div>
            </div>
            <div class="chart-container" data-name="蓝色">
                <div class="pie-chart">
                    <div class="half left-half" style="background-color: rgba(0,114,198,1);"></div>
                    <div class="half right-half-top" style="background-color: rgba(68,68,68,1);"></div>
                    <div class="half right-half-bottom" style="background-color: rgba(255,255,255,1);"></div>
                </div>
            </div>
            <div class="chart-container" data-name="木材">
                <div class="pie-chart">
                    <div class="half left-half" style="background-color: rgba(177,179,41,1);"></div>
                    <div class="half right-half-top" style="background-color: rgba(255,255,255,1);"></div>
                    <div class="half right-half-bottom" style="background-color: rgba(0,0,0,1);"></div>
                </div>
            </div>
            <div class="chart-container" data-name="微风">
                <div class="pie-chart">
                    <div class="half left-half" style="background-color: rgba(46,160,230,1);"></div>
                    <div class="half right-half-top" style="background-color: rgba(28,66,105,1);"></div>
                    <div class="half right-half-bottom" style="background-color: rgba(255,255,255,1);"></div>
                </div>
            </div>
            <div class="chart-container" data-name="紫黑">
                <div class="pie-chart">
                    <div class="half left-half" style="background-color: rgba(186,68,253,1);"></div>
                    <div class="half right-half-top" style="background-color: rgba(238,238,238,1);"></div>
                    <div class="half right-half-bottom" style="background-color: rgba(0,0,0,1);"></div>
                </div>
            </div>
            <div class="chart-container" data-name="紫灰">
                <div class="pie-chart">
                    <div class="half left-half" style="background-color: rgba(236,0,140,1);"></div>
                    <div class="half right-half-top" style="background-color: rgba(48,48,48,1);"></div>
                    <div class="half right-half-bottom" style="background-color: rgba(236,236,236,1);"></div>
                </div>
            </div>
            <div class="chart-container" data-name="字符">
                <div class="pie-chart">
                    <div class="half left-half" style="background-color: rgba(37,100,178,1);"></div>
                    <div class="half right-half-top" style="background-color: rgba(37,100,178,1);"></div>
                    <div class="half right-half-bottom" style="background-color: rgba(236,236,236,1);"></div>
                </div>
            </div>
            <div class="chart-container" data-name="自然">
                <div class="pie-chart">
                    <div class="half left-half" style="background-color: rgba(44,91,3,1);"></div>
                    <div class="half right-half-top" style="background-color: rgba(22,42,3,1);"></div>
                    <div class="half right-half-bottom" style="background-color: rgba(202,227,121,1);"></div>
                </div>
            </div>
            <div class="chart-container" data-name="住院产品">
                <div class="pie-chart">
                    <div class="half left-half" style="background-color: rgba(44,115,115,1);"></div>
                    <div class="half right-half-top" style="background-color: rgba(33,37,41,1);"></div>
                    <div class="half right-half-bottom" style="background-color: rgba(255,255,255,1);"></div>
                </div>
            </div>
            <div class="chart-container" data-name="护理产品">
                <div class="pie-chart">
                    <div class="half left-half" style="background-color: rgba(247,139,217,1);"></div>
                    <div class="half right-half-top" style="background-color: rgba(59,29,30,1);"></div>
                    <div class="half right-half-bottom" style="background-color: rgba(255,255,255,1);"></div>
                </div>
            </div>`;
        this.#currentThemeData = UIStateCache.getTheme();
        const currentThemeElement = themeContainer.querySelector(`.chart-container[data-name="${this.#currentThemeData}"]`);
        currentThemeElement && currentThemeElement.prepend(checkTheme());

        themeContainer.addEventListener('touchstart', (e) => {
            if (e.target.closest('.chart-container')) {
                const ele = e.target.closest('.chart-container');
                const v = ele.getAttribute('data-name');
                if (v == this.#currentThemeData) return;
                ThemeManage.DownloadTheme(v, () => {
                    UIStateCache.saveTheme(v);
                });
                this.#currentThemeData = v;
                this.container.querySelector('.check-icon')?.remove();
                const check = checkTheme();
                ele.prepend(check);
            }
        });
        return themeContainer;
    }

    changeFont() {
        const fontContainer = document.createElement('div');
        fontContainer.className = 'font-container';
        fontContainer.innerHTML = `<div class="weui-cells_radio"><label class="weui-cell weui-cell_active weui-check__label"><div class="weui-cell__bd"><p>正常</p></div><div class="weui-cell__ft"><input checked class="weui-check" data-value="1" type="radio" name="91vnztrro4a"><span class="weui-icon-checked"></span></div></label><label class="weui-cell weui-cell_active weui-check__label"><div class="weui-cell__bd"><p>偏大</p></div><div class="weui-cell__ft"><input class="weui-check" data-value="2" type="radio" name="91vnztrro4a"><span class="weui-icon-checked"></span></div></label></div>`;
        const curSize = localStorage.getItem("fontsize");
        if (curSize) {
            const radioInput = fontContainer.querySelector(`input[data-value="${curSize}"]`);
            radioInput.checked = true;
        }
        fontContainer.addEventListener('change', (e) => {
            const target = e.target;
            const fontSize = target.getAttribute('data-value');
            const htmlEl = document.documentElement;
            if (fontSize === '1') {
                htmlEl.style.fontSize = '16px';
            } else if (fontSize === '2') {
                htmlEl.style.fontSize = '20px';
            }
            localStorage.setItem("fontsize", fontSize)
        });
        return fontContainer;
    }

    Render() {
        this.fab = document.createElement('div');
        this.fab.id = 'settings-panel';
        this.fab.innerHTML = `<div class="setting-panel-close">
            <svg t="1769152346034" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2689" width="20" height="20"><path d="M622.8992 512l256.192-256.192c19.2576-19.264 22.5472-47.2128 7.3472-62.4064l-55.8592-55.8592c-15.2-15.2-43.1104-11.8656-62.4064 7.3856L512.0064 401.1136 255.8208 144.9344c-19.264-19.2832-47.2128-22.592-62.4128-7.3728l-55.8592 55.8656c-15.1936 15.1744-11.904 43.1232 7.3856 62.3872l256.192 256.1856-256.192 256.2048c-19.2576 19.2512-22.592 47.1808-7.3856 62.3808l55.8592 55.8656c15.2 15.2 43.1488 11.904 62.4128-7.3536l256.1984-256.2048 256.16 256.1664c19.296 19.3024 47.2064 22.592 62.4064 7.392l55.8592-55.8656c15.1936-15.2 11.904-43.1296-7.3472-62.4064L622.8992 512 622.8992 512zM622.8992 512" fill="currentColor" p-id="2690"></path></svg>
        </div><h2>换肤</h2>`;
        this.fab.appendChild(this.changeTheme());
        this.closeBtn = this.fab.querySelector('.setting-panel-close');

        this.mask = document.createElement('div');
        this.mask.id = 'settings-panel-mask';
        this.mask.style.cssText = `
            position: fixed;
            inset: 0;
            background: rgba(0,0,0,0.2);
            z-index: 999;
            display: none;
        `;

        this.container = document.querySelector('.lay_layout_mobile');
        this.container.prepend(this.mask);
        this.container.prepend(this.fab);

        if (!window.zl_mobile_view) {
            document.querySelectorAll(".shell-special-setting").forEach(ele => {
                ele.style.display = "none";
            })
        }
    }

    events = {
        start: null,
        move: null,
        end: null
    }

    Event() {
        const menu = this.fab;
        const themeBtn = document.querySelector('.set-theme');

        themeBtn.addEventListener('touchstart', () => {
            showMenu();
        }, { passive: true })
        function showMenu() {
            $(".zl-ai-setting-info").css("display", "none");
            menu.classList.add('open');
        }

        function hideMenu() {
            menu.classList.remove('open');
        }

        this.closeBtn.addEventListener('touchstart', () => {
            hideMenu();
        }, { passive: true })

        if (window.zl_mobile_view) {
            const setPage = document.querySelector('.set-refresh-page');
            setPage.addEventListener('click', async () => {
                const result = await window.zl_mobile_view.refreshPage();
            });
            const setClaer = document.querySelector('.set-clear-cache');
            setClaer.addEventListener('click', async () => {
                const result = await window.zl_mobile_view.clearCache();
                layer.msg(result);
            });
            const setUpate = document.querySelector('.set-check-update');
            setUpate.addEventListener('click', async () => {
                const result = await window.zl_mobile_view.checkUpdate();
                layer.msg(result);
            });
            const setShell = document.querySelector('.set-shell-seting');
            setShell.addEventListener('click', async () => {
                const result = await window.zl_mobile_view.openSettings();
            });
        }
    
    }
}



class AiApi {
    static cachedContent = {}
    static GetAppsettingValue = () => {
        if (AiApi.cachedContent["VectorAIUrl"] === undefined) {
            const ret = hrsGet("/api/BaseManage/GetAppsettingValue?key=VectorAIUrl");
            const url = ret.Data;
            AiApi.cachedContent["VectorAIUrl"] = url;
        }
        return AiApi.cachedContent["VectorAIUrl"];
    }
    static GetAllTheme = () => {
        const ret = hrsPost("/api/FormalResourceDetail/GetAllSystemResourceDetailByResIdAndViewId", JSON.stringify({
            "resTypeId": "c336f505-3338-4113-88f8-e243f2f43d04",
            "row": 0,
            "source": "资源类型",
            "matching": []
        }));
        return ret.Data.sort((a, b) => { return a["45c98823-0e71-4c4f-b7d3-ce7e78f0f764"] - b["45c98823-0e71-4c4f-b7d3-ce7e78f0f764"] });;
    }
    static async GetChatReader({ userMsg, sessionId, themeid, file, prompt, udsCode }) {
        const reqData = new FormData();
        reqData.append("sessionId", sessionId);
        reqData.append("themeid", themeid);
        if (userMsg) {
            reqData.append("userMsg", userMsg);
        }
        if (file) {
            file.forEach(f => {
                reqData.append("file", f);
            })
        }
        if (prompt) {
            reqData.append("prompt", prompt);
        }
        try {
            const ip = AiApi.GetAppsettingValue();
            var url = ip + "/api/Chat/ChatWithAIStream";
            //var url = "http://192.168.34.21:5128/api/Chat/ChatWithAIStream";
            //var url = "http://192.168.32.57:5128/api/Chat/ChatWithAIStream";
            //var url = "https://aims.zlsoft.cn:5128/api/Chat/ChatWithAIStream";
            const userInfo = HrsApp.UserInfo;
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    authorization: HrsSecurity.GetTokenKey(),
                    uds_code: JSON.stringify({ "UdsCode": udsCode, "DataUdsCode": "" }),
                    staff_id: userInfo.staff_id,
                    staff_name: encodeURIComponent(userInfo.staff_name)
                },
                body: reqData
            });
            if (response.status !== 200) {
                throw new Error("出现错误，请稍后重试！");
            }
            const reader = response.body.getReader();
            return reader;
        } catch (ex) {
            throw new Error("出现错误，请稍后重试！");
        }
    }
}

class AiSearch {
    constructor() {
        this.InitTheme();

        this.#eles.aiSearchContainer.querySelector('.text-btn').addEventListener('click', async () => {
            if (this.isAi !== true) return;
            if (this.#eles.content.querySelector('.main-default')) {
                this.#eles.content.querySelector('.main-default').remove();
            }
            const userMsg = this.#eles.aiSearchContainer.querySelector('textarea').value.trim();
            if (!userMsg) return;
            this.#eles.aiSearchContainer.querySelector('textarea').value = "";
            this.createQue(userMsg);
            const themeid = this.themeId;
            const prompt = this.prompt;
            const udsCode = this.udsCode;
            const ansTemp = this.createAnsTemplate();
            this.scrollToBottom();
            try {
                const reader = await AiApi.GetChatReader({ userMsg, sessionId: this.sessionId, themeid, prompt, udsCode });
                await this.createAns(ansTemp, reader);
            } catch {
                ansTemp.querySelector('.cause-item-content').innerText = "出现错误，请稍后重试！";
            }
      
        })

        var viewport = document.querySelector('meta[name="viewport"]');
        // 保存原始设置
        var originalSetting = viewport.getAttribute('content');

        function preventZoom() {
            // 聚焦时，禁止缩放
            viewport.setAttribute('content', originalSetting + ', maximum-scale=1.0, user-scalable=no');
        }
        function allowZoom() {
            // 失焦时，恢复原始设置
            viewport.setAttribute('content', originalSetting);
        }

        var inputElements = document.querySelectorAll('textarea');
        inputElements.forEach(function (el) {
            el.addEventListener('focus', preventZoom);
            el.addEventListener('blur', allowZoom);
        });
    }

    get udsCode() {
        return this.#eles.themeContainer.getAttribute("data-udscode") ?? "";
    }

    #eles = {
        isAi: document.querySelector('#zlAiSwitch'),
        themeContainer: document.querySelector('.zl-ai-switch-input'),
        content: document.querySelector('.zl-main'),
        aiSearchContainer: document.querySelector('.zl-ai-switch-textarea'),
        container: document.querySelector('.content')
    }

    get themeId() {
        return this.#eles.themeContainer.getAttribute("data-themeid") ?? null;
    }

    #sessionId = uuid();

    get sessionId() {
        return this.#sessionId;
    }

    #prompt = "";
    get prompt() {
        const prompt = this.#prompt;
        if (this.#prompt) {
            this.#prompt = "";
        }
        return prompt;
    }

    InitTheme() {
        const theme = AiApi.GetAllTheme();
        const container = this.#eles.themeContainer;
        if (theme.length === 0) {
            container.innerText = "未找到主题";
        } else {
            const defaultTheme = theme[0];
            const defaultId = defaultTheme.resource_detail_id;
            const defaultName = defaultTheme.detail_name;
            const udsCode = defaultTheme["udsCode"] ?? "";
            container.setAttribute("data-themeid", defaultId);
            container.setAttribute("data-udscode", udsCode);
            container.innerText = defaultName;
            this.#prompt = defaultTheme["d896c0fb-a91b-45ec-bbcb-66170de4a7c9"];
        }
        container.addEventListener('click', () => {
            weui.picker(theme.map(t => ({ label: t.detail_name, value: t.resource_detail_id })), {
                defaultValue: [this.themeId],
                onConfirm: (result) => {
                    container.setAttribute("data-themeid", result[0].value);
                    container.setAttribute("data-udscode", theme.find(t => t.resource_detail_id === result[0].value)?.["udsCode"] ?? "");
                    container.innerText = result[0].label;
                    this.#prompt = theme.find(t => t.resource_detail_id === result[0].value)?.["d896c0fb-a91b-45ec-bbcb-66170de4a7c9"] ?? "";
                },
                id: 'singlePicker'
            });
        });

    }

    get isAi() {
        return this.#eles.isAi.checked;
    }

    /**创建问题 */
    createQue(que) {
        const div = document.createElement('div');
        div.className = "query-section";
        div.innerHTML = `<div class="query-title">${que}</div><div class="request-img">${HrsApp.UserInfo?.staff_name?.[0] ?? "无"}</div>`;
        this.#eles.content.appendChild(div);
        return div;
    }

    /**创建回答 */
    createAnsTemplate() {
        const div = document.createElement('div');
        div.className = "response-content";
        div.innerHTML = `<div class="response-img">
            <img src="/imags/hj.png" class="response-img-hj"/>
        </div>
        <div class="response-section">
            <div class="cause-item">
                  <div class="cause-item-content">
                      思考中<span class="cursor-base"></span>
                  </div>
            </div>
        </div>
        `;
        this.#eles.content.appendChild(div);
        return div;
    }

    async createAns(temp, reader) {
        const itemElE = temp.querySelector('.cause-item-content');
        const decoder = new TextDecoder();
        let text = "";
        let buffer = "";
        let index = 0;
        while (true) {
            const { done, value } = await reader.read();
            if (done) {
                this.scrollToBottom();
                break;
            }
            buffer += decoder.decode(value, { stream: true });
            const events = buffer.split("\n\n");
            buffer = events.pop() || ""; // 最后一部分可能是残缺的，保留在 buffer 中等待下一次数据到来时继续拼接
            for (let i = 0; i < events.length; i++) {
                const line = events[i].trim();
                if (!line.startsWith("data:")) continue;

                const payload = line.slice(5).trim();
                if (!payload) continue;
                if (payload === "[DONE]") {
                    continue;
                }
                try {
                    const eventData = JSON.parse(payload);
                    if (eventData.type === 'message') {
                        text += eventData.content || '';
                        const html = ResMarkdownItHelper.getHtml(text);
                        itemElE.innerHTML = html;
                    }
                }
                catch (ex) {
                    console.error('SSE 事件解析失败:', ex, payload);
                    throw new Error("数据解析失败，请稍后重试！");
                }
            }
            // 防止页面卡顿，每8条数据滚动一次
            if (++index % 8 === 0) {
                this.scrollToBottom();
            }
        }
        buffer += decoder.decode();
    }

    scrollToBottom() {
        this.#eles.container.scrollTo({
            top: this.#eles.container.scrollHeight,
            behavior: 'smooth' // 启用平滑滚动，提升用户体验
        })
    }
}

class ResMarkdownItHelper {
    static markdownInstance = markdownit();

    static getHtml(text) {
        const html = ResMarkdownItHelper.markdownInstance.render(text);
        return ResMarkdownItHelper.replaceWithDivInHtml(html);
    }

    static replaceWithDivInHtml(str) {
        // 先处理掉HTML实体
        str = str.replace(/&lt;/g, '<').replace(/&gt;/g, '>');
        const regex = /<\|ref\|>(.*?)<\|\/ref\|>((?:<\|det\|>\[\[\d+\]\]<\|\/det\|>)+)/g;

        // 使用示例
        const convertedString = str.replace(regex, (match, text, detSequence) => {
            const numbers = detSequence.match(/\d+/g) || []; // 提取所有数字
            return ``;
        });
        return convertedString
    }
}

export class ResDashboardPage extends Startup {
    static _instance;

    static {
        if (!ResDashboardPage._instance) {
            ResDashboardPage._instance = new ResDashboardPage();
        }

        ResDashboardPage._instance.Start();
    }

    applyCachedUIState() {
        try {
            const savedTheme = UIStateCache.getTheme();
            ThemeManage.DownloadTheme(savedTheme, () => { });

            const savedFlowLayout = UIStateCache.getFlowLayout();
            $("#_a1773386896023").prop("checked", savedFlowLayout);
            if (savedFlowLayout) {
                $(".zl-main").addClass("flow-layout");
            } else {
                $(".zl-main").removeClass("flow-layout");
            }

            const savedShowAvatar = UIStateCache.getShowAvatar();
            $("#_a1773386896024").prop("checked", savedShowAvatar);
            if (savedShowAvatar) {
                $(".zl-main").removeClass("hide-request-img");
            } else {
                $(".zl-main").addClass("hide-request-img");
            }
        } catch (e) {
            console.warn("恢复 UI 状态失败:", e);
        }
    }

    #showSetting = function () {
        $(".zl-ai-setting-info").css("display", "block");
    };

    #hideSetting = function () {
        $(".zl-ai-setting-info").css("display", "none");
    };

    Start() {
        sessionStorage.setItem("lastUrl", window.top.location.href);
        let body = document.querySelector("body");
        body.classList.add("pc-container");
        super.Start();
        let _this = this;
        window.onload = async function () {
            //提前请求视图
            (async ()=>{
                let ret = await asyncHrsGet('/api/ResourceDetailVector/GetViewAndResourceMatchName?inputText=', "");
                let viewDatas = ret.Data;
                LanguageHelper.allViews = viewDatas;
            })();

            await PlatformHelper.WaitPlatformLoad();
            //配置依赖模块读取
            let modules = [
                "zl-container",//容器部件
                "zl-mobiledatainfo"
            ];
            const circleTreeAsync = [];
            circleTreeAsync.push(ElementFactory.LoadCustomElement(modules));

            //加载页面所需元素和数据
            await Promise.all(circleTreeAsync);

            LanguageHelper.initEditor();

            //兼容移动端，处理IOS输入法遮挡问题
            if (window.visualViewport) {
                window.visualViewport.addEventListener('resize', () => {
                    if (aiSearch.isAi) {
                        document.body.style.height = `100dvh`;
                        return;
                    }
                    const viewportHeight = window.visualViewport.height;
                    document.documentElement.style.height = `${viewportHeight}px`;
                    document.body.style.height = `${viewportHeight}px`;
                });
            }

            $(".zl-ai-setting").click(function (e) {
                e.stopPropagation();
                if ($(".zl-ai-setting-info").css("display") == "none") {
                    _this.#showSetting();
                } else {
                    _this.#hideSetting();
                }
            });

            $("#_a1773386896023").change(function () {
                let isChecked = $(this).prop("checked");
                UIStateCache.saveFlowLayout(isChecked);

                if (isChecked) {
                    $(".zl-main").addClass("flow-layout");
                } else {
                    $(".zl-main").removeClass("flow-layout");
                }
            });

            $("#_a1773386896024").change(function () {
                let isChecked = $(this).prop("checked");
                UIStateCache.saveShowAvatar(isChecked);

                if (isChecked) {
                    $(".zl-main").removeClass("hide-request-img");
                } else {
                    $(".zl-main").addClass("hide-request-img");
                }
            });

            $(".zl-ai-sign-out").click(function () {
                const index = layer.confirm("是否继续注销登录？", {
                    title: '提示',
                    btn: ['继续', '取消']
                }, function (i, e) {
                    // 继续执行后续流程
                    location.href = "/?unauthorized=1";
                    layer.close(index);
                });
            })

            document.addEventListener("pointerdown", function (e) {
                const target = e.target;

                // 点了设置按钮，不在这里处理
                if (target.closest(".zl-ai-setting")) return;

                // 点了设置弹层内部，不关闭
                if (target.closest(".zl-ai-setting-info")) return;

                _this.#hideSetting();
            }, true);

            const resEditor = document.getElementById("res-editor");
            if (resEditor) {
                resEditor.addEventListener("pointerdown", function () {
                    _this.#hideSetting();
                }, true);

                resEditor.addEventListener("click", function () {
                    _this.#hideSetting();
                }, true);

                resEditor.addEventListener("touchstart", function () {
                    _this.#hideSetting();
                }, { passive: true, capture: true });
            }

            const setting = new ResMobileSetting();
            setting.Init();

            const aiSearch = new AiSearch();

            document.querySelector('#zlAiSwitch').addEventListener('change', () => {
                const isHide = aiSearch.isAi;
                if (isHide) {
                    document.querySelector('.zl-ai-switch-textarea').style.display = "block";
                    document.querySelector('.input-box').style.display = "none";
                } else {
                    document.querySelector('.zl-ai-switch-textarea').style.display = "none";
                    document.querySelector('.input-box').style.display = "block";
                }
            });

            _this.applyCachedUIState();
        }
    }
}

class BrowserStorageManager {
    static KEYS = {
        THEME: "zl-ui-theme",
        SHOW_AVATAR: "zl-ui-show-avatar",
        FLOW_LAYOUT: "zl-ui-flow-layout"
    };

    static set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (e) {
            console.warn("localStorage set 失败:", key, e);
        }
    }

    static get(key, defaultValue = null) {
        try {
            const raw = localStorage.getItem(key);
            if (raw === null || raw === undefined) return defaultValue;
            return JSON.parse(raw);
        } catch (e) {
            console.warn("localStorage get 失败:", key, e);
            return defaultValue;
        }
    }

    static remove(key) {
        try {
            localStorage.removeItem(key);
        } catch (e) {
            console.warn("localStorage remove 失败:", key, e);
        }
    }
}

class UIStateCache {
    static saveTheme(themeName) {
        BrowserStorageManager.set(BrowserStorageManager.KEYS.THEME, themeName);
    }

    static getTheme() {
        return BrowserStorageManager.get(BrowserStorageManager.KEYS.THEME, "蓝色");
    }

    static saveShowAvatar(show) {
        BrowserStorageManager.set(BrowserStorageManager.KEYS.SHOW_AVATAR, !!show);
    }

    static getShowAvatar() {
        return BrowserStorageManager.get(BrowserStorageManager.KEYS.SHOW_AVATAR, false);
    }

    static saveFlowLayout(enable) {
        BrowserStorageManager.set(BrowserStorageManager.KEYS.FLOW_LAYOUT, !!enable);
    }

    static getFlowLayout() {
        return BrowserStorageManager.get(BrowserStorageManager.KEYS.FLOW_LAYOUT, false);
    }
}
