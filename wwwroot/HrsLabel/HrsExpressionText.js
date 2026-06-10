/*
 * @Description:弹出表达式
 *
 */
//@ sourceURL=/HrsLabel/HrsExpressionText.js;
class HrsExpressionText extends ZLElement {
    constructor() {
        super();
    }
    get depend() {
        return ["monacoEditor"];
    }

    #value = "";
    #ready = false;
    #expTextEle = null;//表达式文本框html元素
    #environmentData = null;//允许调用者传入环境数据
    #expSetting = {};//表达式配置
    #extension = null;//扩展配置

    disconnectedCallback() {
        this.#ready = false;
    }

    connectedCallback() {
        if (!this.#ready) {
            this.innerHTML = `
            <input type="text" class="form-control expression-text" readonly data-express=""></input>            
            <button class="px-2 expression-edit" type="button"><svg t="1735288782447" class="icon edit-svg" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="15148" width="18" height="18"><path d="M881.322667 888.021333H142.677333a35.968 35.968 0 1 0 0 71.978667h738.645334a35.968 35.968 0 1 0 0-72.021333zM296.021333 770.005333l235.477334-99.712a33.109333 33.109333 0 0 0 10.24-6.826666l397.141333-397.184a72.234667 72.234667 0 0 0 0.213333-101.973334l-79.274666-79.317333a72.234667 72.234667 0 0 0-102.016 0.213333l-397.226667 397.226667a32 32 0 0 0-6.784 10.154667l-99.797333 235.434666a31.658667 31.658667 0 0 0 6.826666 35.072 31.573333 31.573333 0 0 0 35.2 6.912zM808.661333 136.106667l0.213334-0.213334 79.189333 79.189334-0.213333 0.213333L825.898667 277.333333l-79.189334-79.189333 61.994667-61.994667z m-391.68 391.68l278.784-278.784 79.189334 79.189333-278.784 278.826667-137.386667 58.197333 58.154667-137.386667z" fill="currentColor" p-id="15149"></path></svg></button>
            `;

            $(this.querySelector(".expression-edit")).click(() => {
                let expressData = $(this.#expTextEle).attr("data-express");
                if (expressData) {
                    expressData = JSON.parse(decodeURIComponent(expressData));
                }

                let resource = this.#f_GetResource();
                let expSetting = this.#f_GEtexpSetting();
                let extension = this.#f_Getextension();

                parent.layer.open({
                    title: expSetting.title ?? (this.getAttribute("data-expression-language") == "html" ? "HTML表达式编辑" : "表达式编辑"),
                    btn: ["确定", "取消"],
                    area: ['60vw', '85vh'],//宽高
                    type: 2,
                    content: "/zlExpressEditor/ExpressEditor.html?g_needLoadzlExpressEditor=true",
                    success: (layero, index) => {
                        // window.parent.$(".layui-layer-btn0").hide();
                        // window.parent.$(".layui-layer-btn1").hide();
                        var iframeWin = parent.window[layero.find('iframe')[0]['name']];

                        let expressionConsists = this.getAttribute("data-environment-component");
                        if (this.getAttribute("data-resourcetypeid")) {
                            if (!expressionConsists.split(",").includes("fd4cc534-0a2e-4dc4-877f-ee10aae023b5")) {
                                expressionConsists += ",fd4cc534-0a2e-4dc4-877f-ee10aae023b5"; //添加资源属性
                            }
                        }

                        let setting = {
                            showParameterResource: expSetting.showParameterResource ?? false,
                            showFunctionResource: false,
                            returnType: expSetting.returnType ?? "string",
                            resource: resource,
                            value: expressData?.code,
                            partResourceTabName: expSetting.partResourceTabName ?? "资源及属性",
                            useCommonFunctions: true,
                            //extenjson: extension,
                            optionViewId: this.getAttribute("data-optionviewid"),
                            optionViewDataSourceId: this.getAttribute("data-optionviewdatasourceid"),
                            viewId: !this.getAttribute("data-resourcetypeid") ? this.getAttribute("data-viewid") : null,
                            resourceTypeId: this.getAttribute("data-resourcetypeid"),
                            expressionConsists: expressionConsists,
                            udsCode: webapi.sysSwitchUds ?? webapi.udsCode,
                            matchings: this.getAttribute("data-matchings") ? JSON.parse(this.getAttribute("data-matchings")) : null,
                            language: this.getAttribute("data-expression-language"),
                            udsCodeId: this.getAttribute("data-udscodeid")
                        }
                        //extension: GetScriptEnviornment(null, true), 此方法要在老v3版本中查看
                        iframeWin.InitEditor(setting);
                        layer.iframeAuto(index);
                    },
                    yes: (index, layero) => {
                        var iframeWin = parent.window[layero.find('iframe')[0]['name']];
                        expressData = iframeWin.GetFullJsCode();
                        let editorValue = expressData.display;
                        // 检查是否包含单引号
                        if (editorValue && editorValue.includes("'")) {
                            // 检测哪些行含有单引号
                            let linesWithSingleQuote = [];
                            let lines = editorValue.split('\n');
                            lines.forEach((line, index) => {
                                if (line.includes("'")) {
                                    linesWithSingleQuote.push(index + 1); // 行号从1开始
                                }
                            });
                            // 构建提示信息
                            let message = '检测到表达式中包含单引号，可能会导致执行异常，是否继续保存？\n';
                            message += '含有单引号的行号【' + linesWithSingleQuote.join(', ') + "】";
                            parent.layer.confirm(message, {
                                title: '提示',
                                btn: ['继续', '取消']
                            }, function (i, e) {
                                // 继续执行后续流程
                                $(this.#expTextEle).val(editorValue);
                                let data_express = editorValue ? encodeURIComponent(JSON.stringify(expressData)) : "";
                                if ($(this.#expTextEle).attr("data-express") !== data_express) {
                                    $(this.#expTextEle).attr("data-express", data_express);
                                    this.#value = data_express;
                                    this.E_Change();
                                }
                                parent.layer.close(i)
                                parent.layer.close(index);
                            }.bind(this), function () {
                                // 取消执行后续流程
                            });
                        } else {
                            // 不包含单引号，直接执行后续流程
                            $(this.#expTextEle).val(editorValue);
                            let data_express = editorValue ? encodeURIComponent(JSON.stringify(expressData)) : "";
                            if ($(this.#expTextEle).attr("data-express") !== data_express) {
                                $(this.#expTextEle).attr("data-express", data_express);
                                this.#value = data_express;
                                this.E_Change();
                            }
                            parent.layer.close(index);
                        }
                    },
                    end: () => {
                        // window.parent.$(".layui-layer-btn0").show();
                        // window.parent.$(".layui-layer-btn1").show();
                    }
                });
            });

            this.#ready = true;
        }

        this.#expTextEle = this.querySelector(".expression-text");
        if (this.#value || this.getAttribute("value") != null) {
            this.#f_value(this.#value || this.getAttribute("value"));
        }

        if (this.getAttribute("disabled") != null) {
            $(this.querySelector(".expression-edit")).hide();
        }
        if (this.getAttribute("required") != null) this.#f_required(this.getAttribute("required"));
        if (this.getAttribute("placeholder")) this.#f_placeholder(this.getAttribute("placeholder"));

    }

    static get observedAttributes() {
        return ["value", "disabled", "required", "placeholder"];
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
                if (newValue != null) {
                    $(this.querySelector(".expression-edit")).hide();
                } else {
                    $(this.querySelector(".expression-edit")).show();
                }
                break;
            }
            case "required": {
                this.#f_required(newValue);
                break;
            }
            case "placeholder": {
                this.#f_placeholder(newValue);
                break;
            }
        }
    };

    #f_required(value) {
        //只读不支持required属性
        this.#expTextEle.removeAttribute("readonly");
        this.#expTextEle.style.pointerEvents = "none";
        this.#expTextEle.style.backgroundColor = "#d8e7e5";

        this.#expTextEle.required = value == "required";
    }

    #f_value(val) {
        this.#value = val;
        if (!this.#ready) return;

        $(this.#expTextEle).attr("data-express", val);

        if (val) val = JSON.parse(decodeURIComponent(val)).display;
        $(this.#expTextEle).val(val);
        this.E_CustomerEvent("valuechange");
    };

    get value() {
        let val = $(this.#expTextEle).attr("data-express");

        return val ?? null;
    }
    set value(val) {
        if ((this.#value ?? null) === (val ?? null)) return;

        this.#f_value(val);

    }

    //设置环境数据,val为json格式数组
    set SetEnvironmentData(val) {
        this.#environmentData = val;
    }
    //设置表达式配置
    set SetExpSetting(val) {
        this.#expSetting = val;
    }
    //设置扩展配置
    set SetExtension(val) {
        this.#extension = val;
    }

    //提示文本
    #f_placeholder(value) {
        if (this.getAttribute("disabled") == null) this.#expTextEle.setAttribute("placeholder", value ?? "");
    }

    #f_GetResource() {
        //如果#environmentData是数组

        if (this.#environmentData instanceof Array) {
            return this.#environmentData;
        }

        let resource = [];
        //如果是单记录，则根据父节点的数据来获取资源
        //let partId = $(this).parents(".zl-container").attr("data-id");
        //let partData = this.closest("zl-form") ?? this.closest("zl-qmlist");

        //if (partData && partData.View) {
        //    resource = [{
        //        "id": "组件资源",
        //        "name": "组件资源",
        //        "unformattedId": true,
        //        "nodetype": "path",
        //        "nodes": [
        //            {
        //                "id": "字段",
        //                "unformattedId": true,
        //                "name": "字段",
        //                "nodetype": "path",
        //                "nodes": partData.View.view_columns.map(m => {
        //                    return {
        //                        "id": m.column_id.replaceAll("-", "_"),
        //                        "unformattedId": true,
        //                        "name": m.column_display_name,
        //                        "nodetype": "property",
        //                        "note": "any",
        //                        "description": {
        //                            "value": null,
        //                            "type": "any"
        //                        }
        //                    };
        //                })
        //            },
        //            {
        //                "id": "属性",
        //                "unformattedId": true,
        //                "name": "属性",
        //                "nodetype": "path",
        //                "nodes": [
        //                    {
        //                        "id": "view_type_id",
        //                        "unformattedId": true,
        //                        "name": "资源类型Id",
        //                        "nodetype": "property",
        //                        "note": "any",
        //                        "description": {
        //                            "value": null,
        //                            "type": "any"
        //                        }
        //                    },
        //                    {
        //                        "id": "view_id",
        //                        "unformattedId": true,
        //                        "name": "视图Id",
        //                        "nodetype": "property",
        //                        "note": "any",
        //                        "description": {
        //                            "value": null,
        //                            "type": "any"
        //                        }
        //                    }
        //                ]
        //            },
        //            {
        //                "id": "方法",
        //                "unformattedId": true,
        //                "name": "方法",
        //                "nodetype": "group",
        //                "nodes": [
        //                    {
        //                        "id": "当前行明细",
        //                        "unformattedId": true,
        //                        "name": "当前行明细",
        //                        "nodetype": "method",
        //                        "note": "any",
        //                        "description": {
        //                            "value": null,
        //                            "type": "any"
        //                        }
        //                    }
        //                ]
        //            }
        //        ]
        //    }];
        //}

        return resource;
    }
    #f_GEtexpSetting() {
        let expSetting = {};
        if (this.#expSetting instanceof Object) {
            expSetting = this.#expSetting;
        }
        return expSetting;
    }
    #f_Getextension() {
        if (this.getAttribute("data-environment-component")) return null;

        if (this.#extension instanceof Array) {
            return this.#extension;
        }
        let extension = [
            {
                "id": "HrsDate",
                "name": "HrsDate",
                "children": [
                    {
                        "id": "当前日期",
                        "name": "当前日期",
                        "title": "static get 当前日期() ",
                        "_path": "HrsDate.当前日期",
                        "iconSkin": "property_icon",
                        "nodetype": "property"
                    },
                    {
                        "id": "当前日期时间",
                        "name": "当前日期时间",
                        "title": "static get 当前日期时间() ",
                        "_path": "HrsDate.当前日期时间",
                        "iconSkin": "property_icon",
                        "nodetype": "property"
                    },
                    {
                        "id": "分加减",
                        "name": "分加减",
                        "title": "static get 分加减() ",
                        "_path": "HrsDate.分加减",
                        "iconSkin": "method_icon",
                        "nodetype": "method"
                    },
                    {
                        "id": "时加减",
                        "name": "时加减",
                        "title": "static get 时加减() ",
                        "_path": "HrsDate.时加减",
                        "iconSkin": "method_icon",
                        "nodetype": "method"
                    },
                    {
                        "id": "天加减",
                        "name": "天加减",
                        "title": "static get 天加减() ",
                        "_path": "HrsDate.天加减",
                        "iconSkin": "method_icon",
                        "nodetype": "method"
                    },
                    {
                        "id": "月加减",
                        "name": "月加减",
                        "title": "static get 月加减() ",
                        "_path": "HrsDate.月加减",
                        "iconSkin": "method_icon",
                        "nodetype": "method"
                    }
                ],
                "iconSkin": "class_icon",
                "nodetype": "class"
            },
            {
                "id": "HrsExt",
                "name": "HrsExt",
                "children": [
                    {
                        "id": "Guid",
                        "name": "Guid",
                        "title": "static get Guid()",
                        "_path": "HrsExt.Guid",
                        "iconSkin": "property_icon",
                        "nodetype": "property"
                    }
                ],
                "iconSkin": "class_icon",
                "nodetype": "class"
            },
            {
                "id": "HrsUser",
                "name": "HrsUser",
                "children": [
                    {
                        "id": "当前操作员ID",
                        "name": "当前操作员ID",
                        "title": "static 当前操作员ID() ",
                        "_path": "HrsUser.当前操作员ID",
                        "iconSkin": "property_icon",
                        "nodetype": "property"
                    }
                ],
                "iconSkin": "class_icon",
                "nodetype": "class"
            }
        ];
        return extension;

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

    static { customElements.define('hrs-expressiontext', HrsExpressionText); }
}
