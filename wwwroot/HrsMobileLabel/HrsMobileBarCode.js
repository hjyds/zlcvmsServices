//=====================================
//创 建 人：CQS
//创建时间：2025-12-26 11:17:06
//功能说明：条码标签
//=====================================
class HrsMobileBarCode extends HrsMobileBase {
    constructor() {
        super();
    }
    get depend() {
        return ['/lib/JsBarcode-3.11.5/JsBarcode.all.js'];
    }

    #isRendered = false;
    #property = {};

    /**
     * 输入值
     */
    set value(value) {
        this.setAttribute("value", value ?? "");
    }
    get value() {
        return this.#property.value;
    }

    /**
     * 是否禁用
     */
    set disabled(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.removeAttribute("disabled");
        } else {
            this.setAttribute("disabled", value);
        }
    }
    get disabled() {
        return this.#property.disabled;
    }

    /**
     * 必填
     */
    set required(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.removeAttribute("required");
        } else {
            this.setAttribute("required", value);
        }
    }
    get required() {
        return this.#property.required;
    }

    /**
     * 输入提示信息
     */
    set placeholder(value) {
        this.setAttribute("placeholder", value);
    }
    get placeholder() {
        return this.#property.placeholder;
    }

    /**
     * 最大输入长度
     */
    set maxLength(value) {
        this.setAttribute("maxlength", value);
    }
    get maxLength() {
        return this.#property.maxLength;
    }

    /**
     * 正则表达式校验
     */
    set regexper(value) {
        this.setAttribute("data-regexper", value);
    }
    get regexper() {
        return this.#property.regexper;
    }

    /**
     * 正则表达式校验提示信息
     */
    set regexperPrompt(value) {
        this.setAttribute("data-regexper-prompt", value);
    }
    get regexperPrompt() {
        return this.#property.regexperPrompt;
    }

    /**
     * 是否显示条码文本
     */
    set displayValue(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.removeAttribute("data-displayvalue");
        } else {
            this.setAttribute("data-displayvalue", value);
        }

    }
    get displayValue() {
        return this.#property.displayValue;
    }

    /**
     * 校验输入值是否有效
     * @returns {boolean} 是否有效
     */
    CheckValue() {
        //如果是只读，则不进行校验，直接返回true
        //如果设置了必填，且值为空，则校验失败
        //如果值不为空，且设置了正则表达式，则校验正则表达式
        //如果没有设置必填，且值为空，则校验通过
        if (this.#property.disabled) return true;
        if (this.#property.required && !this.#property.value) {//如果设置了必填，且值为空，则校验失败
            weui.topTips(`请填写【${this.getAttribute('data-showname')}】`);
            return false;
        } else if (this.#property.value && this.#property.regexper) {//如果值不为空，且设置了正则表达式，则校验正则表达式) {
            const pass = this.input.checkValidity();
            if (!pass) {
                weui.topTips(`请正确填写【${this.getAttribute('data-showname')}】`);
            }
            return pass;
        }
        return true;
    }

    /**
     * 元素被插入DOM时的处理
     */
    connectedCallback() {
        this.#Render();
        this.#isRendered = true;
    }

    /**
     * 元素被移除DOM时的处理
     */
    disconnectedCallback() {
        this.#isRendered = false;
    }

    /**
     * 元素被移动到新文档时的处理
     */
    adoptedCallback() {
    }

    //允许监测变化的属性列表
    static get observedAttributes() {
        return ["value", "disabled", "required", "placeholder", "maxlength", "data-regexper", "data-regexper-prompt", "data-displayvalue"];
    }

    /**
     * 属性变化时的处理
     */
    attributeChangedCallback(name, oldValue, newValue) {
        switch (name) {
            case "value": {
                this.#property.value = newValue ?? "";
                if (this.#isRendered) {
                    if (this.#property.disabled) {
                        this.input.textContent = this.#property.value;
                    } else {
                        this.input.value = this.#property.value;
                    }
                }
                this.valueChange();
                break;
            }
            case "disabled": {
                if (newValue === null || newValue === false || newValue.toString().toLowerCase() === "false") {
                    this.#property.disabled = false;
                } else {
                    this.#property.disabled = true;
                }
                if (this.#isRendered) this.#Render();
                break;
            }
            case "required": {
                if (newValue === null || newValue === false || newValue.toString().toLowerCase() === "false") {
                    this.#property.required = false;
                } else {
                    this.#property.required = true;
                }
                if (this.#isRendered) this.input.required = this.#property.required;
                break;
            }
            case "placeholder": {
                this.#property.placeholder = newValue ?? "";
                if (this.#isRendered) this.input.placeholder = this.#property.placeholder;
                break;
            }
            case "maxlength": {
                this.#property.maxLength = newValue ?? "";
                if (this.#isRendered) this.input.maxLength = this.#property.maxLength;
                break;
            }
            case "data-regexper": {
                this.#property.regexper = newValue ?? "";
                if (this.#isRendered) this.input.pattern = this.#property.regexper;
                break;
            }
            case "data-regexper-prompt": {
                this.#property.regexperPrompt = newValue ?? "";
                break;
            }
            case "data-displayvalue": {
                if (newValue === null || newValue === false || newValue.toString().toLowerCase() === "false") {
                    this.#property.displayValue = false;
                } else {
                    this.#property.displayValue = true;
                }
                if (this.#isRendered) this.#Render();
                break;
            }
        }
    }

    /**
     * 渲染元素
     */
    #Render() {
        const _this = this;
        this.innerHTML = "";
        //只读时创建div
        if (this.#property.disabled) {
            this.input = document.createElement('canvas');
            // this.input.classList.add("weui-textarea");
            if (this.#property.value) {
                this.#CreateImgBarCode();
                // this.input.textContent = this.#property.value;
            }
        } else {
            //非只读时才创建文本框
            this.input = document.createElement('input');
            this.input.classList.add("weui-input");
            if (this.#property.value) {
                this.input.value = this.#property.value;
            }
            if (this.#property.placeholder) {
                this.input.placeholder = this.#property.placeholder;
            }
            if (this.#property.maxLength) {
                this.input.maxLength = this.#property.maxLength;
            }
            if (this.#property.required) {
                this.input.required = true;
            }
            if (this.#property.regexper) {
                this.input.pattern = this.#property.regexper;
            }
            //触发值改变事件
            this.input.addEventListener("change", (e) => {
                e.stopPropagation();
                _this.#property.value = _this.input.value;
                _this.change();
            });
        }
        this.appendChild(this.input);
    }

    /**
     * 创建条码图片
     */
    #CreateImgBarCode() {
        JsBarcode(this.input, this.#property.value, {
            format: "CODE128",
            displayValue: this.#property.displayValue,
            width: 1,
            height: 30,
            margin: 0
        });
    }

    static { customElements.define('hrs-mobile-barcode', HrsMobileBarCode); }
}