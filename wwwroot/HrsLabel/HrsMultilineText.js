/*
 * @Description: 多行文本
 */
//@ sourceURL=/HrsLabel/HrsMultilineText.js;
class HrsMultilineText extends ZLElement {
    constructor() {
        super();
    }

    //文档销毁事件
    disconnectedCallback() {
        //连续两次设置组件的innerHTML属性，需要先清空
        this.#ready = false;
    }

    //元素首次添加到文档时触发(重绘后也会触发)
    connectedCallback() {
        if (this.#ready) return;
        this.#ready = true;

        this.#f_initDom();

    }

    #value;//当文档未加载完成时，先将值存储到这里，用于取值时返回
    #ready = false;
    #isDisabled = false;//是否禁用
    //是否触发valuechange事件
    #isTriggerValueChange = true;
    //初始化DOM
    #f_initDom() {
        this.innerHTML = "";
        this.#isDisabled = this.hasAttribute("disabled");
        if (!this.#isDisabled) {
            //非只读模式
            this.textarea = document.createElement("textarea"); // 创建textarea标签

            //遍历所有属性，调用this.#SetAttribute方法来设置属性值
            for (let i = 0; i < this.attributes.length; i++) {
                let attr = this.attributes[i];
                //正则表达式、只读属性、value除外，放到循环之后单独处理
                if (attr.name == "data-regexper" || attr.name == "disabled" || attr.name == "value") continue;

                this.#SetAttribute(attr.name, attr.value);
            }

            //绑定正则表达式校验方法
            if (this.getAttribute("data-regexper") && !this.textarea.disabled) this.#f_boundFuncOnBlur(this.#f_regexper_blur);

            this.textarea.addEventListener("change", (e) => {
                e.stopPropagation();
                this.#value = this.textarea.value;
                this.textarea.innerHTML = this.#value.replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\r?\n/g, "<br>");
                this.E_Change();
            });


        } else {
            //检查是否存在 rows属性，如果有rows属性，则不使用div，使用textarea元素
            let rows = this.getAttribute("rows");
            if (rows) {
                this.textarea = document.createElement("textarea"); // 创建textarea标签
                this.textarea.rows = rows;
                this.textarea.disabled = true;
            } else {
                this.textarea = document.createElement("div"); // 只读状态创建div标签;
            }
            this.textarea.classList.add("td-word");//支持多行文本的自动高度
        }
        this.appendChild(this.textarea);

        //先设置默认值，因为#f_disabled中会取值
        //不直接给Textarea赋值而是触发set value事件处理
        if (this.#value) {
            this.#SetValue(this.#value);
        }
        else if (this.getAttribute("value") != null) {
            //只读时才设置默认值，避免表格中没有值时显示出默认值
            this.#SetValue(this.getAttribute("value"));
        }
    }

    //禁用或启用
    #f_disabled(val) {
        //禁用和可编辑实现方式不一样，需要重新初始化标签内容
        this.#f_initDom();
    }
    //校验正则表达式,由失去焦点事件触发改为change事件触发
    #f_boundFuncOnBlur(func) {
        //this.textarea.removeEventListener("change", func);
        this.textarea.addEventListener("change", func);
    }
    #f_regexper_blur(e) {
        let value = this.getAttribute("data-regexper");
        let val = this.#value;
        if (val !== "" && value !== "") {
            let regexp = new RegExp(value);
            if (!regexp.test(val)) {
                this.setAttribute("pattern", value);
                let prompt = this.getAttribute("data-regexper-prompt");
                if (!prompt) prompt = "输入内容不符合要求(通用输入框)!";
                this.setCustomValidity(prompt);
                this.textarea.title = prompt;
                if (this.getAttribute("data-holdfocus")) this.textarea.focus();
            } else {
                //清空提示，不然即使通过验证，仍然会提示
                this.setCustomValidity("");
                this.textarea.title = "";
                this.removeAttribute("pattern");
            }
        } else if (value) {
            this.setCustomValidity("");
            this.textarea.title = "";
            this.removeAttribute("pattern");
        }
    }


    //在下面的方法中通过return this.value会引发递归调用
    set value(val) {
        if ((this.#value ?? null) === (val ?? null)) return;
        this.#SetValue(val);
    }

    get value() {
        return this.#value ?? null;
    }

    //监听哪些属性变动
    static get observedAttributes() {
        return ['value', 'data-holdfocus', 'disabled', 'placeholder', 'rows', 'maxlength'];
    }

    //属性变动触发事件
    attributeChangedCallback(name, oldValue, newValue) {
        //可能html元素还没有加载到dom中，后面的函数中通过document.getElementById访问会出错
        if (!this.#ready || oldValue === newValue) return;

        this.#SetAttribute(name, newValue);

    }
    #SetAttribute(name, newValue) {
        switch (name) {
            case "value": {
                this.#SetValue(newValue);
                break;
            }
            case "disabled": {
                //禁用
                this.#f_disabled(newValue)
                break;
            }
            case "rows": {
                //文本行数
                if (newValue) this.textarea.rows = newValue;
                break;
            }
            case "placeholder": {
                //提示信息
                if (newValue) this.textarea.placeholder = newValue;
                break;
            }
            case "maxlength": {
                //最大输入长度
                if (newValue) this.textarea.maxLength = newValue;
                break;
            }
        }
    }

    #SetValue(val) {
        val = val ?? "";
        this.#value = val;
        if (!this.#ready) return; //文档未加载完成时，先存储值
        let rows = this.getAttribute("rows");
        if ((this.textarea.value ?? "") !== val && (!this.#isDisabled || rows)) {
            this.textarea.value = val;
            this.textarea.innerHTML = val.replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\r?\n/g, "<br>");

        } else if (this.#isDisabled && !rows) {
            let innerHTML = val.replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\r?\n/g, "<br>");
            if (this.textarea.innerHTML != innerHTML) {
                this.textarea.innerHTML = innerHTML;
            }
        }
        this.E_CustomerEvent("valuechange");
    }

    focus() {
        $(this).find('textarea').focus();
    }

    blur() {
        $(this).find('textarea').blur();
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
            this.F_Prompt(this.textarea, `输入项“${this.getAttribute("data-showname")}”请设置值！`);
        }
        return checkResult;
    }
    static { customElements.define('hrs-multilinetext', HrsMultilineText); }
}
