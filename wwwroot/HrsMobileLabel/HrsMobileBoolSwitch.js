//=====================================
//创 建 人：吴瑞强
//创建时间：2025-12-25
//功能说明：开关标签
//=====================================
class HrsMobileSwitch extends HrsMobileBase {
    constructor() {
        super();
    }

    #property = {
        value: null,
        required: false,
        disabled: false
    }

    #isLoaded = false;

    /**
     * 元素被插入DOM时的处理
     */
    connectedCallback() {
        this.#isLoaded = true;
        this.#Render();
    }

    /**
     * 元素被移除DOM时的处理
     */
    disconnectedCallback() {
    }

    /**
     * 元素被移动到新文档时的处理
     */
    adoptedCallback() {
    }

    //允许监测变化的属性列表
    static get observedAttributes() {
        return ['disabled', 'value', 'required'];
    }

    #Render() {
        this.Container = document.createElement("input");
        this.Container.setAttribute("aria-labelledby", "cb_txt");
        this.Container.className = "weui-switch";
        this.Container.type = "checkbox";
        this.Input = this.Container;
        this.Input.addEventListener("change", (e) => {
            e.stopPropagation();
        })
        this.Input.addEventListener("touchstart", (e) => {
            this.#property.value = e.target.checked;
            this.change();
        });
        for (let i = 0; i < this.attributes.length; i++) {
            let attr = this.attributes[i];
            this.#SetAttribute(attr.name, attr.value);
        }
        this.append(this.Container);
    }

    get value() {
        let val = this.#property.value;
        if (typeof val === "boolean") {
            if (val === true) {
                val = this.getAttribute("data-truevalue") ?? "True";
            } else {
                val = this.getAttribute("data-falsevalue") ?? "False";
            }
        }
        return val ?? null;
    }

    focus() {
        this.Input.focus();
    }

    blur() {
        this.Input.blur();
    }

    set value(val) {
        if ((this.#property.value ?? null) === (val ?? null)) return;
        this.#value(val);
        this.valueChange();
    }

    #value(val) {
        if (val && typeof val == "string") {
            if (val == (this.getAttribute("data-truevalue") ?? "True")) val = true;
            else if (val == (this.getAttribute("data-falsevalue") ?? "False")) val = false;
            else val = null;
        }
        this.#property.value = val;
        if (!this.#isLoaded) return;
        if (val === true) {
            this.Input.checked = true;
        } else if (val === false) {
            this.Input.checked = false;
        } else {
            this.Input.checked = false;
        }
        if (val !== null) {
            this.Input.required = false;
        } else if (this.#property.required) {
            this.Input.required = true;
            this.falseinput.required = true;
        }
    }

    #SetAttribute(name, newValue) {
        switch (name) {
            case "disabled": {
                this.#disabled(newValue);
                break;
            }
            case "value": {
                this.value = newValue;
                break;
            }
            case "required": {
                this.#required(newValue)
                break;
            }
        }
    }


    set disabled(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.removeAttribute("disabled");
        } else {
            this.setAttribute("disabled", true);
        }
    }

    get disabled() {
        return this.#property.disabled;
    }


    #disabled(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.#property.disabled = false;
        } else {
            this.#property.disabled = true;
        }
        if (!this.#isLoaded) return;
        const disabled = this.#property.disabled;
        if (disabled) {
            this.Input.disabled = true;
        } else {
            this.Input.disabled = false;
        }
    }

    set required(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.removeAttribute("required");
        } else {
            this.setAttribute("required", true);
        }
    }

    get required() {
        return this.#property.required;
    }

    #required(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.#property.required = false;
        } else {
            this.#property.required = true;
        }
        if (!this.#isLoaded) return;
        const required = this.#property.required;
        if (required) {
            this.Input.required = true;
        } else {
            this.Input.required = false;
        }
    }

    /**
     * 属性变化时的处理
     */
    attributeChangedCallback(name, oldValue, newValue) {
        this.#SetAttribute(name, newValue);
    }

    static {
        customElements.define('hrs-mobile-boolswitch', HrsMobileSwitch);
    }
}


