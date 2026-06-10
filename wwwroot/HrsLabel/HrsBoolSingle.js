//@ sourceURL=/HrsLabel/HrsBoolSingle.js;
//单选框样式的是否型
class HrsBoolSingle extends ZLElement {
    #value;
    #ready = false;

    constructor() {
        super();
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
        if ((this.#value ?? null) === (val ?? null)) return;
        this.#f_value(val);

    }

    focus() {
        this.trueinput.focus();
    }

    blur() {
        this.trueinput.blur();
    }

    //文档销毁事件
    disconnectedCallback() {
        //连续两次设置组件的innerHTML属性，需要先清空
        this.#ready = false;
    }

    //元素首次添加到文档时触发
    connectedCallback() {

        if (!this.#ready) {
            //this.innerHTML = "";
            //let vboolsingle = new DocumentFragment();
            let groupid = guid();//当name相同时，才能实现一组radio点击只选中其中一个

            this.innerHTML = `<input class="mr-1" type="radio" name="${groupid}" id="pk${groupid}true" />
                        <label class="mr-1" for="pk${groupid}true" >是</label>
                        <input class="mr-1" type="radio" name="${groupid}" id="pk${groupid}false" />
                        <label class="mx-1" for="pk${groupid}false" >否</label>`;
            let labels = this.querySelectorAll(`label`);
            this.trueinput = this.querySelector(`#pk${groupid}true`);
            this.trueLabel = labels[0];
            this.falseinput = this.querySelector(`#pk${groupid}false`);
            this.falseLabel = labels[1];

            let that = this;
            this.trueinput.onclick = function (e) {
                if (that.#value === true && this.value === "on") {
                    this.checked = false;
                    that.#value = "";
                } else {
                    that.#value = true;
                }
                e.stopPropagation();
                that.E_Change();
            };
            this.trueinput.onchange = function (e) {
                e.stopPropagation();
            };

            this.falseinput.onclick = function (e) {
                if (that.#value === false && this.value === "on") {
                    this.checked = false;
                    that.#value = "";
                } else {
                    that.#value = false;
                }
                e.stopPropagation();
                that.E_Change();
            };
            this.falseinput.onchange = function (e) {
                e.stopPropagation();
            };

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
        else this.#f_value();//未设置缺省值时，两个都不选中
    }


    //监听哪些属性变动
    static get observedAttributes() {
        return ['disabled', 'value', 'required', 'data-truetext', 'data-falsetext'];
    }
    //属性变动触发事件
    attributeChangedCallback(name, oldValue, newValue) {
        if (!this.#ready || oldValue === newValue) return;

        this.#SetAttribute(name, newValue);
    }

    #SetAttribute(name, newValue) {

        switch (name) {
            case "disabled": {
                this.#f_disabled(newValue)
                break;
            }
            case "value": {
                this.#f_value(newValue)
                break;
            }
            case "data-truetext": {
                this.#f_truetext(newValue)
                break;
            }
            case "data-falsetext": {
                this.#f_falsetext(newValue)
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
            this.trueinput.setAttribute("disabled", "disabled");
            this.falseinput.setAttribute("disabled", "disabled");
        }
        else {
            this.trueinput.removeAttribute("disabled");
            this.falseinput.removeAttribute("disabled");
        }
    }



    //默认值
    #f_value(val) {
        if (val && typeof val == "string") {
            if (val == (this.getAttribute("data-truevalue") ?? "True")) val = true;
            else if (val == (this.getAttribute("data-falsevalue") ?? "False")) val = false;
            else val = null;
        }

        try {
            if (val === 'true' || val === true) {
                this.#value = true;
            } else if (val === 'false' || val === false) {
                this.#value = false;
            } else if (val === 'null' || val === null) {
                this.#value = null;
            } else {
                // 不属于 true/false/null 的情况，你可以自定义处理
                this.#value = null;
            }
        } catch (e) {
            this.#value = null;
        }

        if (!this.#ready) return;

        if (this.#value === true) {
            $(this.trueinput).prop("checked", true)
            this.trueinput.setAttribute("checked", "");
            $(this.falseinput).prop("checked", false)
        }
        else if (this.#value === false) {
            $(this.falseinput).prop("checked", true)
            this.falseinput.setAttribute("checked", "");
            $(this.trueinput).prop("checked", false)

        } else {
            $(this.trueinput).prop("checked", false)
            $(this.falseinput).prop("checked", false)
        }

        if (this.#value === true || this.#value === false) {
            this.trueinput.removeAttribute("required");
            this.falseinput.removeAttribute("required");
        } else if (this.getAttribute("required") != null) {
            //单记录模式，切换后需要重新设置值
            this.trueinput.required = true;
            this.falseinput.required = true;
        }
        this.E_CustomerEvent("valuechange");
    }
    //是的文本
    #f_truetext(value) {
        this.trueLabel.innerText = value ?? '是';
    }
    //否的文本
    #f_falsetext(value) {
        this.falseLabel.innerText = value ?? '否';
    }
    //必填
    //先设置每个radio的required属性，点击事件和设置值中再取消
    #f_required(value) {
        this.falseinput.required = value == "required";
        this.trueinput.required = value == "required";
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

    static { customElements.define('hrs-boolsingle', HrsBoolSingle); }
}

