/*
 * @Description: 复合标签基类
 */
//@ sourceURL=/HrsLabel/HrsBaseElementCompositeTags.js;
class HrsBaseElementCompositeTags extends ZLElement {
    constructor() {
        super();

    }
    //使用类型
    _elementType;
    //单一使用类型
    _singeElementType
    //标签组成定义
    _elementDefine;
    //是否已经初始化
    _ready = false;;
    //文本显示值
    _text;
    //缓存值,当文档未加载完成时，先将值存储到这里，用于取值时返回
    _value;
    //所有子标签集合
    _childrenElements = {};
    //变量子标签集合
    _variableElements = {};
    //列名称说明
    _columnTitle = {
        "标签名称": "b6b7221d-6370-34d0-197e-3ea4160c9a1a",
        "序号": "a84a867c-7d7c-9a2b-5eed-d56eb67b1e38",
        "使用类型": "fb49f0b4-a148-d9de-12fd-b4f9f391050f",
        "组成性质": "dcba9ece-a74f-ad94-f076-09803c80dec9",
        "输入类型": "dc7a4b20-aeda-dd2e-8bf3-8e04f65b56c4",
        "常量值": "bac01d9d-d13c-915d-2cca-46b0f3beabd7",
        "组成编码": "ad574670-580f-78a3-c777-32e4159f5859",
        "所属数据类型": "c7dcc487-3c2e-4d25-8b62-37f2d07d1b62",
        "常量类型": "e3ddefa5-01cf-ec31-65ee-465062eed8ef",
        "组成名称": "b51d4a82-ba7a-8085-73b1-7ff4d4b49379"
    };
    //组成性质值域
    _compositeNature = {
        "变量": "变量",
        "常量": "常量",
    };
    //组成标签对应属性关系
    _compositeproprel = null;
    //只读状态
    _disabled = false;
    //是否触发值变化事件
    _isTriggerValueChange = true;
    //文档销毁事件
    disconnectedCallback() {
        //连续两次设置组件的innerHTML属性，需要先清空
        this._ready = false;
    }

    //根据复合标签的组成定义，创建标签HTML
    //初始化方法：元素首次添加到文档时触发
    connectedCallback() {
        if (this._ready) return;
        this._ready = true;
        this._InitElementType();
        //获取复合标签的组成定义,当前无缓存，从服务获取
        if (this.dataset.compositeproprel) this._compositeproprel = JSON.parse(this.dataset.compositeproprel);
        this._elementDefine = this._GetElementDefine(this._elementType.GetDetailId(this.tagName.toLowerCase()));
        this._F_InitDom();
    }

    //在下面的方法中通过return this.value会引发递归调用
    set value(val) {
        if (!val) val = null;
        if (typeof val === "string") {
            try {
                val = JSON.parse(val);
            } catch (e) {
                console.error("Invalid JSON string:", val);
                return;
            }
        }
        if (typeof val == "object") {
            if (JSON.stringify(this._value ?? null) === JSON.stringify(val ?? null)) return;
            this._f_value(val);

        }
    }

    _f_value(val) {
        //JSON对象入参才进行处理

        if (val) {
            this._value = this._GetElementValue(val);
            this._text = this._GetElementText(val);
        }
        //赋值时还没有放在dom上，内置进行初始化,只把value进行缓存
        if (!this._ready || this.innerHTML == "") return;

        //如果有映射关系，则将值映射到对应的子元素上
        if (!this._disabled) {
            if (val) {
                let value = this._GetElementValue(val);
                for (var key in value) {
                    if (this._variableElements[key]) {
                        this._variableElements[key].value = value[key];
                    }
                }
            } else {
                //传的空值，清空所有子元素的值
                for (var key in this._variableElements) {
                    this._variableElements[key].value = null;
                }
            }
            this._SetText();
            this._SetValue();

        } else {
            //只读
            this.text = this._GetElementText(val);
        }
        this.E_CustomerEvent("valuechange");
    }

    _GetElementValue(val) {
        let value = {};
        if (!this._compositeproprel && this.dataset.compositeproprel) this._compositeproprel = JSON.parse(this.dataset.compositeproprel);
        if (this._compositeproprel) {
            for (var key in this._compositeproprel) {
                value[key] = val[this._compositeproprel[key]];
            }
        } else {
            value = val;
        }
        return value;
    }

    _GetElementText(val) {
        let value = val?.[this.dataset.id];
        if (!value) { value = val?.[this.dataset.id.split("_")[1]]; } //选项属性特性处理
        return value ?? "";
    }

    _GetSaveValue() {
        let value = {};

        if (this._compositeproprel) {
            //如果有映射关系，则返回映射后的值
            for (var key in this._compositeproprel) {
                value[this._compositeproprel[key]] = this._value[key];
            }
        } else {
            value = this._value;
        }
        value[this.dataset.id] = this._text;
        return value;
    }

    get value() {
        let value = null;
        if (!this._disabled) {
            if (!this._value) this._SetValue();
            if (this._value) {
                value = this._GetSaveValue();
            }
        } else {
            value = this._value;
        }
        return value ?? null;
    }

    get text() {
        if (!this._text && !this._disabled) this._SetText();
        return this._text;
    }

    set text(text) {
        this._text = text ?? "";
        if (this._disabled) {
            this.querySelector(".compositevalue").innerHTML = this._text;
        }
    }

    //监听哪些属性变动
    static get observedAttributes() {
        return ['value', 'required', 'disabled'];
    }

    //属性变动触发事件
    attributeChangedCallback(name, oldValue, newValue) {
        //可能html元素还没有加载到dom中，后面的函数中通过document.getElementById访问会出错
        if (!this._ready || oldValue === newValue) return;
        this._SetAttribute(name, newValue);
    }
    _SetAttribute(name, newValue) {
        switch (name) {
            case "value": {
                this._f_value(JSON.parse(newValue));
                break;
            }
            case "disabled": {
                //禁用
                this._f_disabled(newValue);
                break;
            }
            case "required": {
                this._f_required(newValue);
                break;
            }
        }
    }

    focus() {
        //第一个可编辑子元素获取焦点
        this._variableElements[Object.keys(this._variableElements)[0]].focus();
    }

    blur() {
        //最后一个可编辑子元素失去焦点
        this._variableElements[Object.keys(this._variableElements).pop()].blur();
    }

    //初始化使用类型
    _InitElementType() {
        this._elementType = window._elementType;

        this._singeElementType = window._singeElementType;
    }
    /** 
    * 获取元素定义信息
    * @param {string} detailId 元素明细id
    */
    _GetElementDefine(detailId) {
        let data = webapi.GetCompositeLabelConsist().filter(m => m[this._columnTitle.所属数据类型] == detailId);
        data.forEach(n => {
            n[this._columnTitle.标签名称] = this._singeElementType.find(m => m.resource_detail_id == n[this._columnTitle.使用类型])[this._columnTitle.标签名称];
            n[this._columnTitle.输入类型] = this._singeElementType.find(m => m.resource_detail_id == n[this._columnTitle.使用类型])[this._columnTitle.输入类型];
        });


        return data;
    }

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
                            let excludeProps = ["data-compositeproprel", "value", "id", "data-id", "disabled", "class", "data-viewid", "data-setvalue" , "data-showname"];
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
            data-id="${define.resource_detail_id}" data-code="${define[this._columnTitle.组成编码]}" data-showname="${define[this._columnTitle.组成名称]}"></${define[this._columnTitle.标签名称]}>`;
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
            this.innerHTML = `<div class="compositevalue"></div>`;
            this.classList.add("composite-tags");  //属性都添加完成后再添加属性，避免被映射到所有子元素上
            this.text = this._text;
        }

        //设置值
        if (this._value) {
            this._isTriggerValueChange = false;
            this._f_value(this._GetSaveValue());
            this._isTriggerValueChange = true;
        }
        else if (this.getAttribute("value") ?? "" != "") {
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
                text += this._childrenElements[key].value;
            }
        }
        this._text = text;
    }
    //设置_value值
    _SetValue() {
        let value = {};
        for (let key in this._variableElements) {
            if (this._variableElements[key].value) value[key] = this._variableElements[key].value;
        }
        if (Object.keys(value).length === 0)
            this._value = null;
        else
            this._value = value;
    }

    //只读
    _f_disabled(value) {
        this._F_InitDom();
        //if (value != null) {
        //    for (let key in this._variableElements) {
        //        this._variableElements[key].setAttribute("disabled", "disabled");
        //    }
        //}
        //else {
        //    for (let key in this._variableElements) {
        //        this._variableElements[key].removeAttribute("disabled");
        //    }
        //}
    }

    //必填
    _f_required(value) {
        if (value) {
            for (let key in this._variableElements) {
                this._variableElements[key].setAttribute("required", value);
            }
        }
    }

    /**
     * 检查值是否有效
     * @returns true-有效，false-无效
     */
    CheckValue(curData) {
        let checkResult = true;
        let isRequired = this.getAttribute("required") == "required";
        if (isRequired && !this._value) {
            checkResult = false;
            this.F_Prompt(this.input ?? this, `输入项“${this.getAttribute("data-showname")}”请设置值！`);
        }
        return checkResult;
    }

    static {


        const _columnTitle = {
            "标签名称": "b6b7221d-6370-34d0-197e-3ea4160c9a1a",
            "数据基类": "ba0d9bf3-4a5c-9e6f-f166-956db165d2c7",
        };

        const _columnTitleValue = {
            "数据基类": {
                "复合": "755de9e3-d5cc-4c7b-b081-b82143d2bfc5",
            }
        }

        //获取复合标签的使用类型,后续可以考虑缓存
        let res = webapi.GetLabelDataType();

        window._elementType = {
            data: res.filter(m => m[_columnTitle.数据基类] == _columnTitleValue.数据基类.复合),
            GetDetailId: function (name) { return this.data.find(n => n[_columnTitle.标签名称] == name)?.resource_detail_id }
        };

        window._singeElementType = res.filter(m => m[_columnTitle.数据基类] != _columnTitleValue.数据基类.复合);



        //排除不需要批量注册的标签
        const excludedTags = ["hrs-menstrualhistory", "hrs-url", "hrs-timersettings"];

        window._elementType.data.forEach(n => {
            if (n[_columnTitle.标签名称] && !excludedTags.includes(n[_columnTitle.标签名称])) {
                // 动态创建新的类，继承自 HrsBaseElementCompositeTags
                const className = `Hrs${n[_columnTitle.标签名称].split('-')[1]}`;
                const classObj = new Function('superClass', `
                return class ${className} extends superClass {
                    constructor() {
                        super();
                    }
                }
            `)(HrsBaseElementCompositeTags);
                // 注册新的类
                customElements.define(n[_columnTitle.标签名称], classObj);
            }
        });

    }
}
//customElements.define('hrs-weekday', HrsWeekDay);

