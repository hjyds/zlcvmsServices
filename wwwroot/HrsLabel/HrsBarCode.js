/* *
 * 自定义标签：条码
 * 作者：陈欣 *
 * 创建时间：2024-12-27
 */
//@ sourceURL=/HrsLabel/HrsBarCode.js;

class HrsBarCode extends ZLElement {

    constructor() {
        super();
    }
    get depend() {
        return ['/lib/JsBarcode-3.11.5/JsBarcode.all.js'];
    }

    #isunque = false; //唯一性校验标志

    //通过val()方法获取和设置组件的值(通过attr("value")获取和设置值是放到属性中处理的)
    get value() {
        return this.#value ?? null;
    }
    set value(val) {
        if ((this.#value ?? null) === (val ?? null)) return;
        this.#f_value(val);
    }

    //设置值
    #f_value(val) {
        this.#value = val;
        if (!this.#ready) return;

        this.body.value = val;
        this.#f_disabled(this.getAttribute("disabled"));
        this.E_CustomerEvent("valuechange");
    }

    //文档销毁事件
    disconnectedCallback() {
        //连续两次设置组件的innerHTML属性，需要先清空
        this.#ready = false;
    }

    //在表格formatter处理时,先设置属性再加载html元素，会先触发attributeChangedCallback事件，再触发connectedCallback事件
    //初始化方法：元素首次添加到文档时触发
    connectedCallback() {
        if (!this.#ready) {
            this.innerHTML = `<input type="text" autocomplete="off" />`;
            this.body = this.firstElementChild;
            this.#isunque = this.getAttribute("data-unique")?.toLocaleLowerCase() == "true"; //唯一性校验标志

            //添加change事件
            this.body.addEventListener("change", (e) => {
                e.stopPropagation();
                this.#f_disabled(this.getAttribute("disabled"));
                e.currentTarget.value = e.currentTarget.value.replace(/[^a-zA-Z0-9]/g, ''); //清楚非字母和数字的值
                this.#value = e.currentTarget.value;
                this.E_Change();
            });

            this.#ready = true;
        }

        //单记录中的缺省值,或表格中设置当前值        
        if (this.#value || this.#value === 0) {
            this.#f_value(this.#value);
        }
        else if (this.getAttribute("value") != null) {
            this.#value = null;
            this.#f_value(this.getAttribute("value"));
        }

        //遍历所有属性，调用this.#SetAttribute方法来设置属性值
        for (let i = 0; i < this.attributes.length; i++) {
            let attr = this.attributes[i];
            //value属性除外，放到循环之后单独处理
            if (attr.name == "value" || attr.name == "disabled") continue;

            this.#SetAttribute(attr.name, attr.value);
        }

        this.#f_disabled(this.getAttribute("disabled"));

        //校验正则表达式
        if (this.getAttribute("data-regexper") && !$(this).is(":disabled")) this.#f_regexper(this.getAttribute("data-regexper"));

        //唯一性校验注册
        if (this.#isunque && !this.hasAttribute("disabled")) {
            this.body.addEventListener("change", (e) => {
                this.F_UniqueCheck(e.target.value, e.target);
            });

        }
    }
    #ready = false;
    #value;

    //监听哪些属性变动
    static get observedAttributes() {
        return ["value", "disabled", "required", "placeholder", "maxlength", "data-regexper", "data-unique"];
    }
    //data-holdfocus:true-校验失败后保持焦点


    //属性变动触发事件
    attributeChangedCallback(name, oldValue, newValue) {
        //在表格formatter处理时,先设置属性再加载html元素，会先触发attributeChangedCallback事件，再触发connectedCallback事件        
        //可能html元素还没有加载到dom中，后面的函数中通过document.getElementById访问会出错        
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
                this.#f_disabled(newValue);
                break;
            }
            case "placeholder": {
                this.#f_placeholder(newValue);
                break;
            }
            case "required": {
                this.#f_required(newValue);
                break;
            }
            case "maxlength": {
                //最大输入长度
                this.#f_maxlength(newValue);
                break;
            }
            case "data-regexper": {
                this.#f_regexper(newValue);
                break;
            }
            case "data-unique": {
                this.#isunque = newValue?.toLocaleLowerCase() == "true"; //唯一性校验标志
                break;
            }
        }
    }

    //设置焦点
    focus() {
        this.body.focus();
    }
    //失去焦点
    blur() {
        this.body.blur();
    }

    //只读
    #f_disabled(value) {
        if (value != null) {
            this.body.style.display = "none";
            this.#f_displayBarCode(this.body.value);
            this.body.removeAttribute("placeholder");
        }
        else {
            this.body.style.display = "";
            if (this.getAttribute("data-preview") == "true") this.#f_displayBarCode(this.body.value);
            else {
                let barcode = this.querySelector("img");
                if (barcode) barcode.style.display = "none";
            }
        }
    }

    #f_displayBarCode(value) {
        //创建一个img子元素，用于显示条码
        let codeEle;
        if (this.body.nextSibling == null) {
            let eleType = this.getAttribute("data-imageType") ? this.getAttribute("data-imageType") : "img";
            codeEle = document.createElement(eleType); //支持img,svg,canvas

            codeEle.setAttribute("class", "mt-1");
            this.appendChild(codeEle);
        } else {
            codeEle = this.body.nextSibling;
            codeEle.src = "";
        }
        if (value) {
            let height = this.getAttribute("height") ? this.getAttribute("height") : 30;
            let width = this.getAttribute("width") ? this.getAttribute("width") : 1;
            let codeName = this.getAttribute("data-codename") ? this.getAttribute("data-codename") : "CODE128";
            let displayValue = this.getAttribute("data-displayvalue") ? this.getAttribute("data-displayvalue") : true;

            $(codeEle).JsBarcode(value, {
                format: codeName,
                displayValue: displayValue,
                width: width,
                height: height,
                margin: 0
            });
        }
    }

    //提示文本
    #f_placeholder(value) {
        if (this.getAttribute("disabled") == null) this.body.setAttribute("placeholder", value ?? "");
    }
    //必填
    #f_required(value) {
        if (value) {
            this.body.required = value == "required";
        }
    }
    //最大长度设置
    #f_maxlength(value) {
        if (value) {
            this.body.maxLength = value;
        }
    }

    #f_regexper(value) {
        let _this = this;
        this.onblur = function (event) {
            let val = event.target.value;
            if (val != "" && value) {
                let regexp = new RegExp(value);
                if (!regexp.test(val)) {
                    this.body.setAttribute("pattern", value);
                    let prompt = this.getAttribute("data-regexper-prompt");
                    if (!prompt) prompt = "条码输入内容不符合要求!";
                    this.body.setCustomValidity(prompt);

                    event.stopPropagation();
                    if (this.getAttribute("data-holdfocus")) event.target.focus();
                } else {
                    //清空提示，不然即使通过验证，仍然会提示
                    this.body.setCustomValidity("");
                }
            }
        };
    }

    /**
     * 检查值是否有效
     * @returns true-有效，false-无效
     */
    CheckValue(curData) {
        let checkResult = true;
        if (this.#value) {
            if (this.#isunque) {
                checkResult = this.F_UniqueCheck(this.#value, this.body);
            };
        }

        let isRequired = this.getAttribute("required") == "required";
        if (isRequired && !this.#value) {
            checkResult = false;
            this.F_Prompt(this.body ?? this, `输入项“${this.getAttribute("data-showname")}”请设置值！`);
        }

        return checkResult;
    }

    static { customElements.define('hrs-barcode', HrsBarCode); }
}
