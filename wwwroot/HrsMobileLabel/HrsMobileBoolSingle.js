//=====================================
//创 建 人：吴瑞强
//创建时间：2025-12-25
//功能说明：单选标签（复选框形式）
//=====================================
class HrsMobileSingle extends HrsMobileBase {
    constructor() {
        super();
    }

    #property = {
        value: false,
        text: "",
        showText: true,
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
        return ['disabled', 'value', 'required', 'data-text', 'data-showtext', 'data-unique'];
    }

    #Render() {
        let checkboxId = guid();
        this.Container = document.createElement("div");
        this.Container.className = "weui-cells_checkbox";

        const label = document.createElement("label");
        label.className = "weui-cell weui-cell_active weui-check__label";
        label.setAttribute("for", `pk_${checkboxId}`);

        const cellHd = document.createElement("div");
        cellHd.className = "weui-cell__hd";

        this.Checkbox = document.createElement("input");
        this.Checkbox.type = "checkbox";
        this.Checkbox.className = "weui-check";
        this.Checkbox.id = `pk_${checkboxId}`;

        const icon = document.createElement("i");
        icon.className = "weui-icon-checked";

        cellHd.appendChild(this.Checkbox);
        cellHd.appendChild(icon);
        label.appendChild(cellHd);

        // 文本区域
        this.CellBd = document.createElement("div");
        this.CellBd.className = "weui-cell__bd";

        this.TextLabel = document.createElement("p");
        this.TextLabel.textContent = "";
        this.CellBd.appendChild(this.TextLabel);
        label.appendChild(this.CellBd);

        this.Container.appendChild(label);

        // 绑定事件
        this.Checkbox.addEventListener("change", (e) => {
            e.stopPropagation();
            this.#property.value = this.Checkbox.checked;
            this.change();
        });

        // 初始化属性
        for (let i = 0; i < this.attributes.length; i++) {
            let attr = this.attributes[i];
            this.#SetAttribute(attr.name, attr.value);
        }
        this.append(this.Container);
    }

    focus() {
        this.Checkbox.focus();
    }

    blur() {
        this.Checkbox.blur();
    }

    get value() {
        if (this.#property.value === true) {
            return this.getAttribute("data-truevalue") ?? "True";
        } else {
            return this.getAttribute("data-falsevalue") ?? "False";
        }
    }

    set value(val) {
        const newValue = this.#parseValue(val);
        if (this.#property.value === newValue) return;
        this.#value(newValue);
        this.valueChange();
    }

    #parseValue(val) {
        if (typeof val === "boolean") {
            return val;
        }
        if (typeof val === "string") {
            const trueValue = this.getAttribute("data-truevalue") ?? "True";
            const falseValue = this.getAttribute("data-falsevalue") ?? "False";
            if (val === trueValue || val === "true" || val === "1") {
                return true;
            } else if (val === falseValue || val === "false" || val === "0") {
                return false;
            }
        }
        return false;
    }

    #value(val) {
        this.#property.value = val;
        if (!this.#isLoaded) return;

        this.Checkbox.checked = val;

        // 更新必填验证
        if (this.#property.required && !val) {
            this.Checkbox.required = true;
        } else {
            this.Checkbox.required = false;
        }
    }

    get disabled() {
        return this.#property.disabled;
    }

    set disabled(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.removeAttribute("disabled");
        } else {
            this.setAttribute("disabled", value);
        }
    }

    #disabled(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.#property.disabled = false;
        } else {
            this.#property.disabled = true;
        }
        if (!this.#isLoaded) return;

        if (this.#property.disabled) {
            this.Checkbox.disabled = true;
            this.Container.querySelector('label').classList.add('weui-cell_disabled');
        } else {
            this.Checkbox.disabled = false;
            this.Container.querySelector('label').classList.remove('weui-cell_disabled');
        }
    }

    get required() {
        return this.#property.required;
    }

    set required(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.removeAttribute("required");
        } else {
            this.setAttribute("required", value);
        }
    }

    #required(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.#property.required = false;
        } else {
            this.#property.required = true;
        }
        if (!this.#isLoaded) return;

        // 更新必填状态
        if (this.#property.required && !this.#property.value) {
            this.Checkbox.required = true;
        } else {
            this.Checkbox.required = false;
        }
    }

    get text() {
        return this.#property.text;
    }

    set text(value) {
        this.setAttribute("data-text", value);
    }

    #text(value) {
        this.#property.text = value;
        if (!this.#isLoaded) return;

        if (this.TextLabel) {
            this.TextLabel.textContent = value;
        }
    }

    get showText() {
        return this.#property.showText;
    }

    set showText(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
             this.removeAttribute("data-showtext");
        } else {
            this.setAttribute("data-showtext", true);
        }
    }

    #showText(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.#property.showText = false;
        } else {
            this.#property.showText = true;
        }
        if (!this.#isLoaded) return;

        if (this.CellBd) {
            if (this.#property.showText) {
                this.CellBd.style.display = "";
            } else {
                this.CellBd.style.display = "none";
            }
        }
    }

    #SetAttribute(name, newValue) {
        switch (name) {
            case "disabled": {
                this.#disabled(newValue);
                break;
            }
            case "value": {
                this.#value(this.#parseValue(newValue));
                break;
            }
            case "required": {
                this.#required(newValue);
                break;
            }
            case "data-text": {
                this.#text(newValue);
                break;
            }
            case "data-showtext": {
                this.#showText(newValue);
                break;
            }
        }
    }


    /**
     * 属性变化时的处理
     */
    attributeChangedCallback(name, oldValue, newValue) {
        this.#SetAttribute(name, newValue);
    }

    static {
        customElements.define('hrs-mobile-boolsingle', HrsMobileSingle);
    }
}


