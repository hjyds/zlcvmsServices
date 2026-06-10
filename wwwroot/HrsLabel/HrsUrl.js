/* *
 * 医学表达式标签：自定义复合标签
 * 作者：陈欣 *
 * 创建时间：2025-04-09
 */
//@ sourceURL=/HrsLabel/HrsCustomComposite.js;

class HrsUrl extends HrsBaseElementCompositeTags {

    constructor() {
        super();
    }

    //根据复合标签的组成定义，创建标签HTML
    //初始化方法：元素首次添加到文档时触发
    //connectedCallback() {
    //    if (this._ready) return;
    //    this._ready = true;
    //    this._InitElementType();
    //    //获取复合标签的组成定义,当前无缓存，从服务获取
    //    if (this.dataset.compositeproprel) this._compositeproprel = JSON.parse(this.dataset.compositeproprel);
    //    this._elementDefine = this._GetElementDefine(this.getAttribute("data-datausetypeid"));
    //    this._F_InitDom();
    //}

    #showTextElement = null;//显示名称
    #consistIds = { 显示名称: "aafd5ed2-b468-c04d-e3c7-a8b8f9cc9a12", URL地址: "ae526b07-f22a-6664-45f3-2c6f79fe56e0" };
    //初始化DOM
    _F_InitDom() {
        this.innerHTML = "";
        //没有定义元素直接退出
        if (!this._elementDefine) return;
        let id = this.getAttribute("id") ?? guid();
        this._disabled = this.hasAttribute("disabled");

        if (!this._disabled) {
            let html = "";
            this._elementDefine.sort((a, b) => a[this._columnTitle.序号] - b[this._columnTitle.序号]).forEach(define => {
                //创建元素
                html += `<${define[this._columnTitle.标签名称]} id="${id + "_" + define.resource_detail_id}" 
            ${(() => { if (define[this._columnTitle.输入类型]) return `type="${define[this._columnTitle.输入类型]}"`; else return ""; })()} 
            ${(() => {
                        //设置属性，根据组合标签定义的属性设置
                        let attr = "";
                        for (let i = 0; i < this.attributes.length; i++) {
                            //检查哪些属性适合当前子元素使用
                            let attribute = this.attributes[i];
                            //排除value、id、data-id、disabled属性，后续单独处理
                            let excludeProps = ["data-compositeproprel", "value", "id", "data-id", "disabled", "class", "data-viewid", "data-setvalue"];
                            if (excludeProps.includes(attribute.name)) continue;
                            //判断attribute的name是否存在.号
                            if (attribute.name.includes(".")) {
                                let name = attribute.name.split(".")[0];
                                let code = attribute.name.split(".")[1];
                                if (define[this._columnTitle.组成编码] == code) {
                                    attr += `${name}="${attribute.value}" `;
                                }
                            } else {
                                attr += `${attribute.name}="${attribute.value}" `;
                            }
                        }
                        if (define[this._columnTitle.组成性质] == this._compositeNature.常量) {
                            //设置常量value属性和强制只读
                            if (define[this._columnTitle.常量类型] == "固定常量")
                                attr += `value="${define[this._columnTitle.常量值]}" disabled="disabled"`;
                            else
                                attr += ` disabled="disabled"`;
                        } else if (define[this._columnTitle.组成性质] == this._compositeNature.变量) {
                            //设置变量的disabled属性
                            if (this.getAttribute("disabled") != null) attr += "disabled='disabled' ";
                        }
                        return attr;
                    })()} 
            data-id="${define.resource_detail_id}" data-code="${define[this._columnTitle.组成编码]}" ${(() => {
                        //设置模式的文本提示
                        if (define[this._columnTitle.组成编码] == "url_name" && !this.getAttribute("placeholder.url_name")) return `placeholder="输入显示名称"`;
                        else if (define[this._columnTitle.组成编码] == "url" && !this.getAttribute("placeholder.url")) return `placeholder="输入URL绝对路径地址"`;
                        else return "";
                    })()
                    }></${define[this._columnTitle.标签名称]}>`;
            });
            this.innerHTML = html;
            this.classList.add("composite-tags");  //属性都添加完成后再添加属性，避免被映射到所有子元素上
            this._elementDefine.forEach(define => {
                this._childrenElements[define.resource_detail_id] = this.querySelector(`[data-id='${define.resource_detail_id}']`);
                //变量子标签
                if (define[this._columnTitle.组成性质] == this._compositeNature.变量) {
                    this._variableElements[define.resource_detail_id] = this.querySelector(`[data-id='${define.resource_detail_id}']`);
                }
            });

            for (let key in this._variableElements) {
                //绑定change事件
                this._variableElements[key].addEventListener("change", (e) => {
                    e.stopPropagation();
                    // 设置_text值
                    this._SetText();
                    // 设置_value值
                    this._SetValue();
                    if (this._isTriggerValueChange) this.E_Change();
                });
                //绑定valuechange事件
                this._variableElements[key].addEventListener("valuechange", (e) => {
                    e.stopPropagation();
                    // 设置_text值
                    this._SetText();
                    // 设置_value值
                    this._SetValue();
                    if (this._isTriggerValueChange) this.E_CustomerEvent("valuechange");
                });
            }

        } else {
            //只读
            this.innerHTML = `<a class="compositevalue" target="_blank" style="display:none;"></a>`;
            this.classList.add("composite-tags");  //属性都添加完成后再添加属性，避免被映射到所有子元素上
            this.#showTextElement = this.querySelector(".compositevalue");
            this.text = this._text;

        }

        //设置值
        if (this._value) {
            this._isTriggerValueChange = false;
            this._f_value(this._GetSaveValue());
            this._isTriggerValueChange = true;
        }
        else if (this.getAttribute("value") != null) {
            this._isTriggerValueChange = false;
            //只读时才设置默认值，避免表格中没有值时显示出默认值
            this._f_value(JSON.parse(this.getAttribute("value")));
            this._isTriggerValueChange = true;
        }
    }
    //设置_text值
    _SetText() {
        let text = "";
        let isNull = true;

        for (let key in this._variableElements) {
            if (this._variableElements[key].value) isNull = false;
        }
        if (!isNull) {
            for (let key in this._childrenElements) {
                text += "&jg;" + this._childrenElements[key].value;
            }
            text = text.substring(4);
        }
        this._text = text;
    }
    set text(text) {
        this._text = text ?? "";
        if (this._disabled) {
            let showName = this._text.split("&jg;");
            this.#showTextElement.innerHTML = (showName[0] || showName[1]) ?? "";
            this.#showTextElement.setAttribute("href", showName[1] ?? "");
            if (showName[1]) { this.#showTextElement.style.display = "block"; } else {
                this.#showTextElement.style.display = "none";
            }
        }
    }
    /**
     * 检查值是否有效
     * @returns true-有效，false-无效
     */
    CheckValue(curData) {
        let checkResult = true;
        //检查值是否有效
        if (this._disabled) {
            checkResult = true;
        } else {
            //检查值是否有效
            if (this._variableElements[this.#consistIds.显示名称].value && !this._variableElements[this.#consistIds.URL地址].value) {
                checkResult = false;
                this.F_Prompt(this._variableElements[this.#consistIds.URL地址], `请填写URL地址！`);
            }
        }
        let isRequired = this.getAttribute("required") == "required";
        if (isRequired && !this._value) {
            checkResult = false;
            this.F_Prompt(this._variableElements[this.#consistIds.URL地址], `输入项“${this.getAttribute("data-showname")}”请设置值！`);
        }
        return checkResult;
    }
    static { customElements.define('hrs-url', HrsUrl); }
}
