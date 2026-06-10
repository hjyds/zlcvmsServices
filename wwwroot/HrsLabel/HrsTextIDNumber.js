//@ sourceURL=/HrsLabel/HrsTextIDNumber.js;

class HrsTextIDNumber extends ZLElement {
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
            this.body.setAttribute("autocomplete", "off");
            this.body.setAttribute("maxlength", "18");

            this.appendChild(this.body);

            //改变内容时调用change验证事件,离开焦点时用blur事件，区别是内容不变会多次校验
            this.body.onblur = function (event) {
                let val = event.target.value;
                $(_this).attr("value", val)//会触发attributeChangedCallback，用于attr("value")方式

                let result = _this.#checkID(val);
                if (result != "无需验证" && result != "验证通过") {
                    let msgText = result + ",请检查身份证号的格式!";
                    _this.F_Prompt(this, msgText);

                    if (_this.getAttribute("data-holdfocus")) {
                        event.stopPropagation();
                        event.target.focus();
                    }
                }
            };

            //限制前17位只能输入数字，最后一位仅数字和X(input事件比keyup事件先触发，所以#value中还是旧的值)
            this.body.oninput = function (event) {
                if (!this.value) return;

                //+匹配1-n次，优先匹配n次，相当于{1,}
                //?匹配0次或1次，优先匹配1次，相当于{0,1}
                var p = /^[0-9]+[Xx]?$/;
                if (!p.test(this.value)) {
                    this.value = _this.#value ?? "";
                }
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


    //来源：https://cloud.tencent.com/developer/article/1114323
    //地址码以2013版的行政区划代码【GB/T2260】为标准。由于区划代码的历史演变，使得地址码后四位校验变得不太可能,因此只做前两位省级地址码的校验
    //省级地址码校验
    #checkAddress(val) {
        var pattern = /^[1-9][0-9]/;
        var provs = { 11: "北京", 12: "天津", 13: "河北", 14: "山西", 15: "内蒙古", 21: "辽宁", 22: "吉林", 23: "黑龙江 ", 31: "上海", 32: "江苏", 33: "浙江", 34: "安徽", 35: "福建", 36: "江西", 37: "山东", 41: "河南", 42: "湖北 ", 43: "湖南", 44: "广东", 45: "广西", 46: "海南", 50: "重庆", 51: "四川", 52: "贵州", 53: "云南", 54: "西藏 ", 61: "陕西", 62: "甘肃", 63: "青海", 64: "宁夏", 65: "新疆", 71: "中国台湾", 81: "中国香港", 82: "中国澳门" };
        if (pattern.test(val)) {
            if (provs[val]) {
                return true;
            }
        }
        return false;
    }

    //校验码验证
    #checkCode(val) {
        var p = /^[1-9]\d{5}(18|19|20)\d{2}((0[1-9])|(1[0-2]))(([0-2][1-9])|10|20|30|31)\d{3}[0-9Xx]$/;
        var factor = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
        var parity = [1, 0, 'X', 9, 8, 7, 6, 5, 4, 3, 2];
        var code = val.substring(17);
        if (p.test(val)) {
            var sum = 0;
            for (var i = 0; i < 17; i++) {
                sum += val[i] * factor[i];
            }
            if (parity[sum % 11] == code.toUpperCase()) {
                return true;
            }
        }
        return false;
    }

    //出生日期验证
    #checkDate(val) {
        var pattern = /^(18|19|20)\d{2}((0[1-9])|(1[0-2]))(([0-2][1-9])|10|20|30|31)$/;
        if (pattern.test(val)) {
            var year = val.substring(0, 4);
            var month = val.substring(4, 6);
            var date = val.substring(6, 8);
            var date2 = new Date(year + "-" + month + "-" + date);
            if (date2 && date2.getMonth() == (parseInt(month) - 1)) {
                return true;
            }
        }
        return false;
    }

    //身份证号整体验证
    #checkID(val) {
        if (!val) return "无需验证";

        if (this.#checkCode(val)) {
            var date = val.substring(6, 14);
            if (this.#checkDate(date)) {
                if (this.#checkAddress(val.substring(0, 2))) {
                    return "验证通过";
                }
                return "省级地址验证失败";
            }
            return "出生日期验证失败";
        }
        return "校验码验证失败";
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

    static { customElements.define('hrs-textidnumber', HrsTextIDNumber); }

}
