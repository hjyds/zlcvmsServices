
//=====================================
//创 建 人：CQS
//创建时间：2025-12-26 10:10:01
//功能说明：文本输入标签，支持设置各种输入类型，包括：text, tel, password, number, email, color
//=====================================
class HrsMobileInput extends HrsMobileBase {
    constructor() {
        super();
    }

    #isRendered = false;
    #property = {
        type: "text",
    };

    /**
     * 输入类型
     */
    set type(value) {
        this.setAttribute("type", value);
    }
    get type() {
        return this.#property.type;
    }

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
            this.setAttribute("disabled", true);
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
            this.setAttribute("required", true);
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
     * 最小输入值
     */
    set min(value) {
        this.setAttribute("min", value);
    }
    get min() {
        return this.#property.min;
    }

    /**
     * 最大输入值
     */
    set max(value) {
        this.setAttribute("max", value);
    }
    get max() {
        return this.#property.max;
    }

    /**
     * 小数精度
     */
    set precision(value) {
        this.setAttribute("data-precision", value);
    }
    get precision() {
        return this.#property.precision;
    }

    /**
     * 千分位分隔符
     */
    set thousandth(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.removeAttribute("data-thousandth");
        } else {
            this.setAttribute("data-thousandth", true);
        }
    }
    get thousandth() {
        return this.#property.thousandth;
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
                if (this.#property.regexperPrompt) {
                    weui.topTips(this.#property.regexperPrompt);
                } else {
                    weui.topTips(`请正确填写【${this.getAttribute('data-showname')}】`);
                }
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
        return ["type", "value", "disabled", "required", "placeholder", "maxlength", "data-regexper", "data-regexper-prompt", "min", "max", "data-thousandth", "data-precision"];
    }

    /**
     * 属性变化时的处理
     */
    attributeChangedCallback(name, oldValue, newValue) {
        switch (name) {
            case "type": {
                if (["color", "email", "text", "tel", "password", "number"].includes(newValue)) {
                    this.#property.type = newValue;
                    if (this.#isRendered) this.#Render();   //修改类型需要重新渲染
                }
                break;
            }
            case "value": {
                this.#property.value = newValue ?? "";
                if (this.#isRendered) this.#Value();
                this.valueChange();
                break;
            }
            case "disabled": {
                if (newValue === null || newValue === false || newValue.toString().toLowerCase() === "false") {
                    this.#property.disabled = false;
                } else {
                    this.#property.disabled = true;
                }
                if (this.#isRendered) {
                    this.#Render();
                }
                break;
            }
            case "required": {
                if (newValue === null || newValue === false || newValue.toString().toLowerCase() === "false") {
                    this.#property.required = false;
                } else {
                    this.#property.required = true;
                }
                if (this.#isRendered && !this.#property.disabled) this.input.required = this.#property.required;
                break;
            }
            case "placeholder": {
                this.#property.placeholder = newValue ?? "";
                if (this.#isRendered && !this.#property.disabled) this.input.placeholder = this.#property.placeholder;
                break;
            }
            case "maxlength": {
                this.#property.maxLength = newValue ?? "";
                if (this.#isRendered && !this.#property.disabled) this.input.maxLength = this.#property.maxLength;
                break;
            }
            case "data-regexper": {
                this.#property.regexper = newValue ?? "";
                if (this.#isRendered && this.#property.type !== "email" && !this.#property.disabled) this.input.pattern = this.#property.regexper;
                break;
            }
            case "data-regexper-prompt": {
                this.#property.regexperPrompt = newValue ?? "";
                break;
            }
            case "min": {
                this.#property.min = newValue ?? "";
                if (this.#isRendered && !this.#property.disabled) this.input.min = this.#property.min;
                break;
            }
            case "max": {
                this.#property.max = newValue ?? "";
                if (this.#isRendered && !this.#property.disabled) this.input.max = this.#property.max;
                break;
            }
            case "data-thousandth": {
                if (newValue === null || newValue === false || newValue.toString().toLowerCase() === "false") {
                    this.#property.thousandth = false;
                } else {
                    this.#property.thousandth = true;
                }
                if (this.#isRendered) this.#Render();
                break;
            }
            case "data-precision": {
                this.#property.precision = newValue ?? "";
                if (this.#isRendered && this.#property.type === "number") {
                    this.input.value = this.#TruncateDecimal(this.input.value, Number(this.#property.precision));
                }
                break;
            }
        }
    }

    #Render() {
        const _this = this;
        this.innerHTML = "";
        if (this.#property.disabled) {
            if (this.#property.type === "password" || this.#property.type === "color") {
                this.input = document.createElement('input');
                this.input.type = this.#property.type;
                this.input.disabled = true;
            } else {
                this.input = document.createElement('div');
            }
        } else {
            this.input = document.createElement('input');
            this.input.type = this.#property.type;
            if (this.#property.placeholder) {
                this.input.placeholder = this.#property.placeholder;
            }
            if (this.#property.maxLength) {
                this.input.maxLength = this.#property.maxLength;
            }
            if (this.#property.type === "number") {
                if (this.#property.min) {
                    this.input.min = this.#property.min;
                }
                if (this.#property.max) {
                    this.input.max = this.#property.max;
                }
            }
            if (this.#property.required) {
                this.input.required = true;
            }
            if (this.#property.regexper && this.#property.type !== "email") {
                this.input.pattern = this.#property.regexper;
            }
        }
        this.input.classList.add("weui-input");
        this.#Value();

        this.appendChild(this.input);
        switch (this.type) {
            case "email":
                if (!this.#property.disabled) this.input.setCustomValidity("");
                break;
        }

        this.input.addEventListener("input", (e) => {
            e.stopPropagation();
            //只能输入指定精度的小数
            if (_this.#property.precision) {
                _this.input.value = _this.#TruncateDecimal(_this.input.value, Number(_this.#property.precision));
            }
        });

        //触发值改变事件
        this.input.addEventListener("change", (e) => {
            e.stopPropagation();
            //数字类型且设置了最大值和最小值时，最大值和最小值限制
            if (_this.#property.type === "number") {
                if (_this.#property.max && Number(_this.input.value) > Number(_this.#property.max)) {
                    _this.input.value = _this.#property.max;
                }
                if (_this.#property.min && Number(_this.input.value) < Number(_this.#property.min)) {
                    _this.input.value = _this.#property.min;
                }
            }
            if (_this.#property.precision) {
                _this.input.value = _this.#TruncateDecimal(_this.input.value, Number(_this.#property.precision));
            }
            _this.#property.value = _this.input.value;
            _this.change();
        });
    }

    /**
     * 设置输入框的值
     */
    #Value() {
        let value = this.#property.value;
        if (this.#property.value || this.#property.value === "0" || this.#property.value === 0) {
            if (this.#property.type === "number") {
                if (this.#property.precision) {
                    value = Number(this.#property.value).toFixed(Number(this.#property.precision));
                }
                if (this.#property.thousandth) {
                    value = this.#GetThousandthVal(value);
                }
            }
        }
        if (this.#property.disabled) {
            if (this.#property.type === "password" || this.#property.type === "color") {
                this.input.value = value;
            } else {
                this.input.textContent = value;
            }
        } else {
            this.input.value = value;
        }
    }

    /**
     * 处理千分位和精度
     * @param {*} val 
     * @returns 
     */
    #GetThousandthVal(val) {
        var newVal = val;

        //先把非数字的都替换掉，除了数字和.
        if (newVal) {
            newVal = newVal.toString().replace(/[^\d.-]/g, "").
                //只允许一个小数点 
                replace(/^\./g, "").replace(/\.{2,}/g, ".");
            // 动态根据 data-precision 设置小数位数限制
            let prec = parseInt(this.getAttribute("data-precision"));
            if (isNaN(prec)) {
                // 没有精度时，不保留小数部分
                prec = 0;
            }

            // 保留第一个小数点，其余小数点移除，然后根据精度裁剪小数位
            if (prec > 0) {
                // 先只保留第一个小数点
                newVal = newVal.replace(".", "$#$").replace(/\./g, "").replace("$#$", ".");
                // 构造正则限制小数位为 prec 位
                let re = new RegExp("^(\\-)*(\\d+)\\.(\\d{" + prec + "}).*$");
                newVal = newVal.replace(re, '$1$2.$3');
            } else {
                // prec === 0 时移除小数部分
                newVal = newVal.replace(".", "$#$").replace(/\./g, "").replace("$#$", ".");
                newVal = newVal.replace(/^(\-)*(\d+)\..*$/, '$1$2');
            }
        }

        //添加分隔符
        if (newVal) {
            let num = newVal;
            //判断是否有小数点 
            if (num.indexOf(".") == -1) {
                //是整数 
                newVal = (num || 0).toString().replace(/(\d)(?=(?:\d{3})+$)/g, '$1,');
            } else {
                var arr = num.split(".");
                newVal = (arr[0] || 0).toString().replace(/(\d)(?=(?:\d{3})+$)/g, '$1,') + "." + arr[1];
            }
        }

        return newVal;
    }

    /**
     * 截取小数位数
     */
    #TruncateDecimal(val, precision) {
        if (precision <= 0) {
            return Math.floor(val);
        }
        let factor = Math.pow(10, precision);
        return Math.floor(val * factor) / factor;
    }

    static { customElements.define('hrs-mobile-input', HrsMobileInput); }
}