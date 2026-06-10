/*
 * @Description: 多行文本
 */
//@ sourceURL=/HrsLabel/HrsMultilineText.js;
class HrsRatio extends ZLElement {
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

    //初始化DOM
    #f_initDom() {
        this.innerHTML = "";
        this.#isDisabled = this.hasAttribute("disabled");
        if (!this.#isDisabled) {
            //非只读模式
            this.innerHTML = `<div><input type="number" /><span></span></div>`;
            this.ratio = this.querySelector("input"); // 创建ratio标签
            this.unit = this.querySelector("span"); // 创建单位标签

            this.#SetValueUnit(); // 设置单位

            let skipProp = ["disabled", "value"];
            //遍历所有属性，调用this.#SetAttribute方法来设置属性值
            for (let i = 0; i < this.attributes.length; i++) {
                let attr = this.attributes[i];
                //只读属性、value除外，放到循环之后单独处理
                if (skipProp.includes(attr.name)) continue;

                this.#SetAttribute(attr.name, attr.value);
            }

            this.ratio.addEventListener("change", (e) => {
                e.stopPropagation();
                this.#value = this.ratio.value;
                this.E_Change();
            });

            //监听焦点离开事件
            this.ratio.addEventListener("change", () => {
                let val = this.ratio.value;
                if (val) {

                    let precision = this.getAttribute("data-precision");
                    if (precision) {
                        val = Number(val.replace(/[^\d.-]/g, "")).toFixed(precision);
                        this.ratio.value = val;
                        this.#value = val; // 更新#value
                    }

                    let max = this.getAttribute("max");
                    let min = this.getAttribute("min");
                    if (max && val > Number(max)) {
                        val = max;
                        this.ratio.value = val;
                        this.#value = val; // 更新#value
                    } else if (min && val < Number(min)) {
                        val = min;
                        this.ratio.value = val;
                        this.#value = val; // 更新#value
                    }

                    if (!this.#f_regexper_blur()) {
                        this.F_Prompt(this.ratio, this.ratio.title);
                    }
                }
            });


        } else {
            this.ratio = document.createElement("div"); // 只读状态创建div标签;
            this.ratio.classList.add("td-word");//支持多行文本的自动高度
            this.appendChild(this.ratio);
        }


        //先设置默认值，因为#f_disabled中会取值
        //不直接给Textarea赋值而是触发set value事件处理
        if (this.#value) {
            this.#SetValue(this.value);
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

    #f_regexper_blur(e) {
        let value = this.getAttribute("data-regexper");
        let val = this.#value;
        if (val && value) {
            let regexp = new RegExp(value);
            if (!regexp.test(val)) {
                this.setAttribute("pattern", value);
                let prompt = this.getAttribute("data-regexper-prompt");
                if (!prompt) prompt = "输入内容不符合要求!";
                this.ratio.setCustomValidity(prompt);
                this.ratio.title = prompt;
                if (this.getAttribute("data-holdfocus")) this.ratio.focus();
                return false;
            } else {
                //清空提示，不然即使通过验证，仍然会提示
                this.ratio.setCustomValidity("");
                this.ratio.title = "";
                this.removeAttribute("pattern");
                return true;
            }
        } else if (value) {
            this.ratio.setCustomValidity("");
            this.ratio.title = "";
            this.removeAttribute("pattern");
            return true;
        }
        return true;
    }


    //在下面的方法中通过return this.value会引发递归调用
    set value(val) {
        if ((this.#value ?? null) === (val ?? null)) return;
        this.#SetValue(val);
    }

    get value() {
        let value = this.#value;
        let type = this.getAttribute("data-ratiotype");
        if (value) {
            //有值，转换会number类型
            value = parseFloat(value);
            if (type == "百分比") value = (value / 100);
            else if (type == "千分比") value = (value / 1000);
        }
        return value ?? null;
    }

    //监听哪些属性变动
    static get observedAttributes() {
        return ['value', 'max', 'disabled', 'placeholder', 'min', 'data-regexper'];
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
            case "placeholder": {
                //提示信息
                if (newValue) this.ratio.placeholder = newValue;
                break;
            }
            case "max": {
                //最大输入长度
                if (newValue) this.ratio.max = newValue;
                break;
            }
            case "min": {
                //最大输入长度
                if (newValue) this.ratio.min = newValue;
                break;
            }
            case "data-regexper": {
                //正则表达式
                if (newValue) {
                    this.ratio.setAttribute("pattern", newValue);
                } else {
                    this.ratio.removeAttribute("pattern");
                }
                break;
            }
        }
    }

    #SetValue(val) {
        val = val ?? "";
        let type = this.getAttribute("data-ratiotype");
        let unit = "%";
        if (val) {
            //设置值时，转换为百分比或千分比显示
            val = parseFloat(val);
            if (type == "百分比") { val = (val * 100); }
            else if (type == "千分比") {
                val = (val * 1000);
                unit = "‰";
            }
            let precision = this.getAttribute("data-precision");
            if (precision) {
                val = Number(val.toString().replace(/[^\d.-]/g, "")).toFixed(precision);
            }
        }

        this.#value = val;
        if (!this.#ready) return; //文档未加载完成时，先存储值

        if ((this.ratio.value ?? "") !== val && !this.#isDisabled) {
            this.ratio.value = val;
            this.unit.innerHTML = "%";
        } else if (this.#isDisabled) {
            this.ratio.innerHTML = val + unit;
        }
        this.E_CustomerEvent("valuechange");
    }

    #SetValueUnit() {
        let type = this.getAttribute("data-ratiotype");
        if (type == "百分比") {
            this.unit.innerHTML = "%";
        } else if (type == "千分比") {
            this.unit.innerHTML = "‰";
        }
    }

    focus() {
        $(this.ratio).focus();
    }

    blur() {
        $(this.ratio).blur();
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
            this.F_Prompt(this.ratio, `输入项“${this.getAttribute("data-showname")}”请设置值！`);
        }

        if (checkResult) {
            //通过必输项验证后，再验证正则表达式
            if (!this.#f_regexper_blur()) {
                checkResult = false;
                this.F_Prompt(this.ratio, this.ratio.title);
            }
        }

        return checkResult;
    }

    static { customElements.define('hrs-ratio', HrsRatio); }
}
