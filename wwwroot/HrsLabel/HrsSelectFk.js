//@ sourceURL=/HrsLabel/HrsSelectFk.js;

class HrsSelectFk extends ZLElement {
    //类中的私有变量
    #value;//input输入框的当前值

    constructor() {
        super();
    }

    //通过val()方法获取和设置组件的值(通过attr("value")获取和设置值是放到属性中处理的)
    get value() {
        return this.#value ?? null;
    }
    set value(val) {
        if ((this.#value ?? null) === (val ?? null)) return;
        this.#f_value(val);
        //$(this).attr("value", val);//会触发attributeChangedCallback,用于attr("value")方式
        //this.body.setAttribute("value", "val");//不会触发attributeChangedCallback事件
    }

    //文档销毁事件
    disconnectedCallback() {
        //连续两次设置组件的innerHTML属性，需要先清空
        this.#ready = false;
        this.#value = undefined;
    }

    //在表格formatter处理时,先设置属性再加载html元素，会先触发attributeChangedCallback事件，再触发connectedCallback事件
    //初始化方法：元素首次添加到文档时触发
    connectedCallback() {
        if (!this.#ready) {
            let _this = this;
            this.innerHTML = "";

            this.body = document.createElement("input");
            this.body.setAttribute("type", "text");

            this.appendChild(this.body);

            //改变内容时调用change验证事件,离开焦点时用blur事件，区别是内容不变会多次校验
            this.body.onblur = function (event) {
                let val = event.target.value;
                $(_this).attr("value", val)//会触发attributeChangedCallback，用于attr("value")方式
            };

            //由于表格的input事件先触发，导致blur事件中设置的值取不到，所以要用keyup事件设置值
            this.body.onkeyup = function (event) {
                let val = event.target.value;

                $(_this).attr("value", val)//会触发attributeChangedCallback，用于attr("value")方式
            };

            //获得焦点时全选当前文本
            this.body.onfocus = function (event) {
                if (event.target.value.length > 0) event.target.select();
            };

            this.#ready = true;
        }


        //遍历所有属性，调用this.#SetAttribute方法来设置属性值
        for (let i = 0; i < this.attributes.length; i++) {
            let attr = this.attributes[i];
            //value属性除外，放到循环之后单独处理
            if (attr.name == "value") continue;

            this.#SetAttribute(attr.name, attr.value);
        }
        if (this.#value || this.getAttribute("value") != null) this.#f_value(this.#value || this.getAttribute("value"));
    }

    #ready = false;

    //监听哪些属性变动
    static get observedAttributes() {
        return ['value', 'disabled', "required", "placeholder", "data-holdfocus"];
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
            //通过attr("value")设置当前值
            case "value": {
                this.#f_value(newValue);
                break;
            }
            case "disabled": {
                this.#f_disabled(newValue)
                break;
            }
            case "placeholder": {
                this.#f_placeholder(newValue)
                break;
            }
            case "required": {
                this.#f_required(newValue)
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
            this.body.setAttribute("disabled", true);
            this.body.removeAttribute("placeholder");
        }
        else {
            this.body.removeAttribute("disabled");
        }
    }
    //提示文本
    #f_placeholder(value) {
        if (this.getAttribute("disabled") == null) this.body.setAttribute("placeholder", value ? value : "");
    }
    //必填
    #f_required(value) {
        if (value) {
            this.body.required = value == "required";
        }
    }
    //设置值
    #f_value(val) {
        
        this.#value = val;
        if (!this.#ready) return;

        this.body.value = val;
        this.body.setAttribute("value", val);
        this.E_CustomerEvent("valuechange");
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

    static { customElements.define('hrs-select-fk', HrsSelectFk); }

}
