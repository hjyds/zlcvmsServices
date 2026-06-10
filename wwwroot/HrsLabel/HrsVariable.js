//@ sourceURL=/HrsLabel/HrsVariable.js;
class HrsVariable extends ZLElement {
    #element;
    #value;
    #text;
    #ready = false;

    static #attributes = [
        "data-variable-type",
        'value', 'disabled', "required", "placeholder", 'data-holdfocus',
        'min', 'max', 'data-regexper', 'data-precision', 'data-thousandth', 'data-wheel',
        "type", "checked", "name", "pattern", "readonly", "autocomplete", "maxlength", "step",
        'data-truetext', 'data-falsetext', 'rows', "text", "multiple",
        "data-option-style", "data-option-code-list", "data-option-text-list", "data-option-view"
    ];

    constructor() {
        super();
    }

    get depend() {
        //子标签是独立的非继承于HrsVariable
        return [];
    }

    disconnectedCallback() {
        this.#ready = false;
    }

    connectedCallback() {
        if (!this.#ready) {
            if (this.#element) {
                this.#ready = true;
                return;
            }

            this.#ResetElement();
        }

    }

    #ResetElement() {
        this.innerHTML = "";

        let dataType = this.getAttribute("data-variable-type");
        if (dataType) {
            this.#element = document.createElement(dataType);
            //优先处理type,disabled
            if (this.hasAttribute("type")) {
                this.#element.setAttribute("type", this.getAttribute("type"));
            }
            if (this.hasAttribute("disabled")) {
                this.#element.setAttribute("disabled", this.getAttribute("disabled"));
            }
            this.appendChild(this.#element);
            this.#ready = true;

            //遍历并设置属性
            for (let i = 0; i < this.attributes.length; i++) {
                let attr = this.attributes[i];

                if (!["data-variable-type", "type", "disabled"].includes(attr.name) && HrsVariable.#attributes.includes(attr.name)) {
                    this.#element.setAttribute(attr.name, attr.value);
                }
            }

            //已有的值
            let tempText = this.#text;
            if (this.#value) this.#element.value = this.#value;
            if (tempText) this.#element.text = tempText;
        }
    }

    //只注册时全局触发一次
    static get observedAttributes() {
        return HrsVariable.#attributes;
    }

    attributeChangedCallback(name, oldValue, newValue) {
        if (!this.#ready || oldValue === newValue) return;

        if (name == "data-variable-type") {
            //变更类型时，清除原有标签值
            this.removeAttribute("value");
            this.#element.removeAttribute("value");
            this.#element.value = null;
            //切换标签类型
            this.#ResetElement();
        } else {
            if (newValue == null) {
                this.#element.removeAttribute(name);
            } else {
                this.#element.setAttribute(name, newValue);
            }
        }

    }

    set value(val) {
        if (this.#ready) {
            this.#element.value = val;
        } else {
            this.#value = val;
        }
    }

    get value() {
        if (this.#ready) {
            return this.#element.value ?? null;
        } else {
            return this.#value ?? null;
        }
    }

    set text(val) {
        if (this.#ready) {
            this.#element.text = val;
        } else {
            this.#text = val;
        }
    }
    get text() {
        if (this.#ready) {
            return this.#element.text;
        } else {
            return this.#text;
        }
    }

    set checked(val) {
        if (this.#ready) {
            this.#element.checked = val;
        } else {
            this.#value = val;
        }
    }

    get checked() {
        if (this.#ready) {
            return this.#element.checked;
        } else {
            return this.#value;
        }
    }

    set SetEnvironmentData(val) {
        if (!this.#ready) return;
        this.#element.SetEnvironmentData = val;
    }

    set SetExpSetting(val) {
        if (!this.#ready) return;
        this.#element.SetExpSetting = val;
    }

    url_text(val) {
        if (!this.#ready) return;
        this.#element.url_text(val);
    }

    option_value(val, loadData) {
        if (!this.#ready) return;
        this.#element.option_value(val, loadData);
    }

    GetAllItem() {
        if (!this.#ready) return;
        return this.#element.GetAllItem();
    }

    GetSelectItem() {
        if (!this.#ready) return;
        return this.#element.GetSelectItem();
    }

    focus() {
        if (!this.#ready) return;
        this.#element.focus();
    }

    blur() {
        if (!this.#ready) return;
        this.#element.blur();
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

    static { //注册标签
        customElements.define("hrs-variable", HrsVariable);
    }
}

