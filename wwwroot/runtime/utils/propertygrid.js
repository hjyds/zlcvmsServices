import { EventHelper } from "/runtime/utils/corehelper.js?v=[import-ver]";
import { MsgNotify } from "/runtime/utils/msgnotify.js?v=[import-ver]";
export class PropertiesGrid {

    #propObj;
    #propContainer;
    constructor(propContainer) {
        this.#propContainer = propContainer;

        //注册消息订阅
        MsgNotify.MsgIns.RegSubscribe({
            msgPath: "property-sync-display",
            subKey: "properties-grid",
            callback: (data, msgPath) => {
                if ("property-sync-display" !== msgPath) return;
                
                if (data === this.#propObj) {
                    this.SettingProperty();
                }
            }
        });
    }

    get PropObj() {
        return this.#propObj;
    }

    set PropObj(property) {
        if (this.#propObj == property) return;

        this.#propObj = property;

        //配置属性显示
        this.SettingProperty();
    }


    SettingProperty() {
        let _this = this;

        //清理属性容器内容
        this.#propContainer.querySelectorAll("*").forEach(element => {
            EventHelper.UnBind(element);
        });
        this.#propContainer.innerHTML = "";

        let propInfos = this.#propObj.Info;

        if (propInfos.length == 0) {
            return;
        }

        //属性排序
        propInfos.sort(function (a, b) {
            return (a.order ?? 999999999) - (b.order ?? 999999999);
        })

        
        let groupNames = ["基本", "数据", "样式", "附加", "操作", "其他"];
        for (let groupName of groupNames) {
            let groupPropInfos = propInfos.filter(x => x.group == groupName);

            let lastProp = [];
            for (let propInfo of groupPropInfos) {
                //判断属性是否需要隐藏
                if (typeof propInfo.hide == "function") {
                    if (propInfo.hide(_this.#propObj)) continue;
                }
                else {
                    if (propInfo.hide) continue;
                }

                if (propInfo.order == -1) {
                    lastProp.push(propInfo);
                    continue;
                }

                let name = propInfo.name;
                if (!name) name = propInfo.alias;

                this.#addEditor(propInfo);
            }

            //读取需要最后显示的属性
            for (let propInfo of lastProp) {
                let name = propInfo.name;
                if (!name) name = propInfo.alias;

                this.#addEditor(propInfo);
            }
        }

        $(".editor").change(function (e) {
            let eventHandle = {};
            if ($(this).hasClass('bootstrap-select')) {
                return;
            }
            eventHandle.propertyName = $(this).attr("name");
            eventHandle.propertyField = $(this).attr("field");

            eventHandle.value = $(this).val();
            if ($(this).attr("type") == "radio") {
                if (eventHandle.value == "1") {
                    eventHandle.value = true;
                }
                else {
                    eventHandle.value = false;
                }
            }
            if ($(this).attr("type") == "checkbox") {
                if ($(this).is(':checked')) {
                    eventHandle.value = true;
                }
                else {
                    eventHandle.value = false;
                }
            }

            // 宽度和高度的特殊处理
            if ($(this).parent().hasClass('col-input-select')) {
                eventHandle.propertyName = $(this).parent().attr("name");
                eventHandle.propertyField = $(this).parent().attr("field");
                let childNodes = $(this).parent().children()
                if (childNodes.eq(0).val()) {
                    eventHandle.value = childNodes.eq(0).val() + childNodes.eq(1).val()
                } else {
                    eventHandle.value = ''
                }
            }
            eventHandle.groupName = $(this).parents(".group").attr("name");
            eventHandle.groupId = $(this).parents(".group").attr("id");
            //$(this).trigger("contentChanged", [eventHandle]);

            if (typeof ($(this)[0].prop?.valid) == "function") {
                let result = $(this)[0].prop.valid(SelctedItem, eventHandle.value);
                if (result) {
                    layer.msg(result);
                    $(this).focus();

                    return;
                }
            }

            _this.#propObj.SetValue(eventHandle.propertyName, eventHandle.value);
            _this.SettingProperty();
        })
    }

    /**
    * 获取或者添加属性分组，当分组不存在时则添加
    * @param {any} groupName
    */
    #getOrAddGroup(groupName) {
        let groupContent = this.#propContainer.querySelector(`*[name="${groupName}"]`);  //$(`*[name="${groupName}"]`);
        if (groupContent) return groupContent;

        let group = document.createElement("div");
        group.classList.add("row-content", "group");

        let groupTitle = document.createElement("div");
        groupTitle.classList.add("row-content-col");
        groupTitle.innerHTML = `<div class="row-content-title">${groupName}</div>`;

        groupContent = document.createElement("div");
        groupContent.classList.add("row-content-col", "group-content");

        group.appendChild(groupTitle);
        group.appendChild(groupContent);

        groupContent.setAttribute("name", groupName);
        this.#propContainer.appendChild(group);

        return groupContent;
    }

    /**
    * 添加属性编辑行
    * @param {any} item
    * @param {any} groupName
    */
    #addEditor(propInfo) {
        let group = this.#getOrAddGroup(propInfo.group);

        let content = document.createElement("div");
        content.classList.add("row-content-item");

        let key = document.createElement("label");
        key.classList.add("col-key");
        key.textContent = propInfo.alias;

        let value = document.createElement("div");
        value.classList.add("col-value");

        //tips处理
        if (propInfo.tips) {
            key.setAttribute("data-tips", propInfo.tips);
            key.classList.add("cur-p");
            key.innerHTML = `${propInfo.alias}<i class="ml-1 fa fa-info-circle" aria-hidden="true"></i>`
        }

        content.appendChild(key);
        content.appendChild(value);

        let editor = this.#getEditor(propInfo);
        value.appendChild(editor);
        group.appendChild(content);

        return editor;
    }

    /**
    * 获取对应类型的编辑控件
    * @param {any} item
    */
    #getEditor(propInfo) {
        let _this = this;
        let editor = null;
        let name = propInfo.fieldName;
        if (!name) {
            name = propInfo.name;
        }

        //配置属性值
        let propValue = _this.#propObj.GetValue(name);
        if (propValue == undefined || propValue == null) {
            //没有值时候，使用默认值
            if (typeof propInfo.defaultValue == "function") {
                propValue = propInfo.defaultValue(_this.#propObj);
            }
            else {
                propValue = propInfo.defaultValue;
            }
        }
        if (!propValue) propValue = "";

        try {
            switch (propInfo.editType.name) {
                case "文本":
                    editor = document.createElement("input"); //  $(`<input type="text" autocomplete="off" class="col-value-input editor editbox" />`);
                    editor.classList.add("col-value-input", "editor", "editbox");

                    editor.setAttribute("type", "text");
                    editor.setAttribute("autocomplete", "off");
                    editor.setAttribute("name", name);

                    editor.value = propValue;
                    

                    break;
                case "多行文本":
                    editor = document.createElement("textarea"); // $(`<textarea type="text" rows="5" autocomplete="off" class="col-value-input editor editbox" />`);
                    editor.classList.add("col-value-input", "editor", "editbox");
                    editor.setAttribute("rows", "5");
                    editor.setAttribute("autocomplete", "off");
                    editor.setAttribute("type", "text");
                    editor.setAttribute("name", name);

                    editor.value = propValue;               

                    break;
                case "HTML文本":
                    let txt = document.createElement("textarea");//  $(`<textarea rows="10"  class="col-value-input editor editbox"></textarea>`);
                    txt.classList.add("col-value-input", "editor", "editbox");
                    txt.setAttribute("rows", "10");
                    txt.setAttribute("name", name);

                    let btn = document.createElement("button");//  $(`<button class="fa fa-pencil" style="width:100%;height:22px;">HTML编辑</button>`);
                    btn.classList.add("fa", "fa-pencil");
                    btn.setAttribute("style", "width:100%;height:22px;");
                    btn.textContent = "HTML编辑";

                    editor = document.createElement("div");// $(`<div class='htmlEditor'></div>`);
                    editor.classList.add("htmlEditor");

                    editor.appendChild(txt);
                    editor.appendChild(btn);

                    txt.value = propValue;
                    

                    EventHelper.Bind(btn, 'click', () => {
                        layer.open({
                            type: 2,
                            title: 'HTML编辑',
                            shade: 0.3,
                            area: ['90%', '90%'], //宽高
                            content: "/module/design/htmlEditor.html",
                            btn: ["确定", "取消"],
                            success: function (layero, index) {
                                let iframeWin = layero.find('iframe')[0].contentWindow;
                                iframeWin.SetHtml($txt.val());
                            },
                            yes: function (idx, layero) {
                                let iframeWin = layero.find('iframe')[0].contentWindow;
                                $txt.val(iframeWin.GetHtml());

                                $txt.change();

                                layer.close(idx);
                            }
                        });
                    });

                    break;
                case "颜色":
                    editor = document.createElement("input");// $(`<input type="color" autocomplete="off" class="col-value-input editor editbox"/>`);
                    editor.classList.add("col-value-input", "editor", "editbox");
                    editor.setAttribute("type", "color");
                    editor.setAttribute("autocomplete", "off");
                    editor.setAttribute("name", name);

                    editor.value = propValue;

                    EventHelper.Bind(editor, "input", function (e) {
                        _this.#propObj.SetValue(name, this.value);
                    })

                    break;
                case "宽度": {
                    editor = document.createElement("div");// $(`<div class="col-input-select"><input type="number" class="col-value-input editor editbox" /><select class="col-value-select col-value-input-right editor editbox unit"><option>px</option><option>%</option></select></div>`);//<option>vw</option>
                    editor.classList.add("col-input-select");
                    editor.innerHTML = `<input type="number" class="col-value-input editor editbox" /><select class="col-value-select col-value-input-right editor editbox unit"><option>px</option><option>%</option></select>`;
                    editor.setAttribute("name", name);

                    if (propValue) {
                        editor.children[0].value = parseFloat(propValue);

                        if ((propValue + '').includes('%')) {
                            editor.children[1].value = '%';
                        }
                        else if ((propValue + '').includes('vw')) {
                            editor.children[1].value = 'v2';
                        }
                        else {
                            editor.children[1].value = 'px';
                        }
                    }

                    break;
                }
                case "高度":
                    editor = document.createElement("div");// $(`<div class="col-input-select"><input type="number" class="col-value-input editor editbox" /><select class="col-value-select col-value-input-right editor editbox unit"><option>px</option><option>%</option><option>vh</option></select></div>`)
                    editor.classList.add("col-input-select");
                    editor.innerHTML = `<input type="number" class="col-value-input editor editbox" /><select class="col-value-select col-value-input-right editor editbox unit"><option>px</option><option>%</option><option>vh</option></select>`;
                    editor.setAttribute("name", name);

                    if (propValue) {
                        editor.children[0].value = parseFloat(propValue);

                        if ((propValue + '').includes('%')) {
                            editor.children[1].value = '%';
                        }
                        else if ((propValue + '').includes('vh')) {
                            editor.children[1].value = 'vh';
                        }
                        else {
                            editor.children[1].value = 'px';
                        }
                    }

                    break;
                case "数字":
                    editor = document.createElement("input");// $(`<input type="number" class="col-value-input editor editbox" />`);
                    editor.classList.add("col-value-input", "editor", "editbox");
                    editor.setAttribute("type", "number");
                    editor.setAttribute("name", name);
                    const minValue = propInfo.editType.minValue;
                    if (minValue !== undefined) {
                        EventHelper.Bind(editor, "change", function (e) {
                            if (editor.value && Number(editor.value) < Number(minValue)) {
                                layer.tips(`最小自动刷修时间为${minValue}秒`, editor, {
                                    tips: [3, 'var(--ContentAccent1)'],
                                    tipsMore: false,
                                    area: 'auto'
                                });
                                editor.value = minValue;
                            }
                        });
                    }
                    editor.value = propValue;                    

                    break;
                case "选项":
                    editor = document.createElement("select");
                    editor.classList.add("col-value-input", "editor", "editbox");
                    editor.setAttribute("name", name);

                    let optDatas = [];
                    if (typeof propInfo.editType.data == "function") {
                        optDatas = propInfo.editType.data(this.#propObj);
                    }
                    else {
                        optDatas = propInfo.editType.data;
                    }

                    //加载选项
                    for (let i = 0; i < optDatas.length; i++) {
                        let item = optDatas[i];
                        let opt = document.createElement("option");
                        opt.value = item[propInfo.editType.valueExpr];
                        opt.text = item[propInfo.editType.displayExpr];
                        if (opt.value == propValue) {
                            opt.selected = true;
                        }
                        editor.appendChild(opt);
                    }

                    break
                case "布尔":
                    editor = document.createElement("input");// `<input type="checkbox" autocomplete="off" class="editor editbox" ${propInfo.value ? 'checked' : ''} name="${name}" />`;
                    editor.classList.add("editor", "editbox");
                    editor.setAttribute("type", "checkbox");
                    editor.setAttribute("autocomplete", "off");
                    editor.setAttribute("name", name);

                    if (propValue) {
                        editor.setAttribute("checked", "checked");
                    }

                    break;
                case "按钮": {
                    let btnName = propInfo.editType.btnName ?? propInfo.name
                    editor = document.createElement("button");//  $(`<button class="btn btn-success btn-set-radius"></button >`)
                    editor.classList.add("zl-btn", "zl--primary", "btn-set-radius");
                    editor.setAttribute("name", name);

                    //editor.textContent(btnName);
                    editor.textContent = btnName;

                    EventHelper.Bind(editor, "click", function (e) {
                        typeof propInfo.editType.click == "function" && propInfo.editType.click.bind(_this.#propObj)();
                    });

                    break;
                }
            }
        }
        catch (err) {
            zlHint.Error(`${propInfo.editType.name}属性 [${name}] 配置错误`, err);
        }

        if (propInfo.readonly) {
            editor.setAttribute("readonly", "readonly");
            editor.classList.add("prop_readonly");
        }

        if (editor) editor.prop = propInfo;

        return editor;
    }

}