/*
 * @Description: 开关
 */
//@ sourceURL=/HrsLabel/HrsBoolSwitch.js;
class HrsBoolSwitch extends ZLElement {
    constructor() {
        super();
    }

    #ready = false;
    #value;

    //文档销毁事件
    disconnectedCallback() {
        //连续两次设置组件的innerHTML属性，需要先清空
        this.#ready = false;
    }

    //元素首次添加到文档时触发
    connectedCallback() {

        if (!this.#ready) {


            //let vboolswitch = new DocumentFragment();
            let varid = guid();

            // checkbox input 标签创建时默认是关闭状态 checked = false
            this.innerHTML = `<input id="sw_${varid}" class="switch-an" type="checkbox" name="sw_${varid}"/>
                              <label id="lab_${varid}" for="sw_${varid}"></label>`;

            this.switchinput = this.querySelector(`#sw_${varid}`);
            this.switchlab = this.querySelector(`#lab_${varid}`);

            let that = this;
            this.switchinput.onclick = function (e) {
                that.#value = that.switchinput.checked;
                e.stopPropagation();
                that.E_Change();
            }
            this.switchinput.onchange = function (e) {
                e.stopPropagation();
            }

            //this.appendChild(vboolswitch);
            this.#ready = true;
        }
        //增加指定类，用于界面样式宽度控制
        this.classList.add("zl-fixed-pos");
        //遍历所有属性，调用this.#SetAttribute方法来设置属性值
        for (let i = 0; i < this.attributes.length; i++) {
            let attr = this.attributes[i];
            //value属性除外，放到循环之后单独处理
            if (attr.name == "value") continue;

            this.#SetAttribute(attr.name, attr.value);
        }

        if (this.#value != undefined) {
            this.#f_value(this.#value);
        }
        else if (this.getAttribute("value") != null) {
            this.#f_value(eval(this.getAttribute("value").toLowerCase()));
        }
        else this.#f_value(false);
    }

    //监听哪些属性变动
    static get observedAttributes() {
        return ['value', 'disabled', "required"];
    }

    //属性变动触发事件
    attributeChangedCallback(name, oldValue, newValue) {
        if (!this.#ready || oldValue === newValue) return;
        this.#SetAttribute(name, newValue);
    }
    #SetAttribute(name, newValue) {
        switch (name) {
            case "value": {
                //参数转换为布尔值
                if (newValue && typeof newValue == "string") newValue = newValue.toLowerCase();
                this.#f_value(eval(newValue))
                break;
            }
            case "disabled": {
                this.#f_disabled(newValue)

                break;
            }
            case "required": {
                this.#f_required(newValue)
                break;
            }
        }
    }

    //只读
    #f_disabled(value) {
        if (value != null) {
            this.switchinput.setAttribute("disabled", "disabled");
            this.switchlab.setAttribute("disabled", "disabled");
        } else {
            this.switchinput.removeAttribute("disabled");
            this.switchlab.removeAttribute("disabled");
        }
    }

    get value() {
        let val = this.#value;
        if (typeof (val) === "boolean") {
            if (val) {
                val = this.getAttribute("data-truevalue") ?? "True";
            } else {
                val = this.getAttribute("data-falsevalue") ?? "False";
            }
        }
        return val ?? null;
    }
    set value(val) {
        if ((this.#value ?? null) === (val ?? null)) return; //值未变更，不处理
        this.#f_value(val);

    }

    focus() {
        this.switchinput.focus();
    }

    blur() {
        this.switchinput.blur();
    }

    //赋值
    #f_value(val) {
        if (val && typeof val == "string") {
            if (val == (this.getAttribute("data-truevalue") ?? "True")) val = true;
            else if (val == (this.getAttribute("data-falsevalue") ?? "False")) val = false;
            else val = null;
        }

        try {
            this.#value = eval(val);
        } catch (e) {
            this.#value = null;
        }

        if (!this.#ready) return;
        if (this.#value === true)
            this.switchinput.checked = true;
        else
            this.switchinput.checked = false; //空字符是false

        this.E_CustomerEvent("valuechange");
    }

    //必填
    #f_required(value) {
        //无需设置必填，因为缺省是关闭状态，值为false
        //this.switchinput.required = value == "required";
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

    static { customElements.define('hrs-boolswitch', HrsBoolSwitch); }
}


