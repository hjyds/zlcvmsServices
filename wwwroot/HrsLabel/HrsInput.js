//@ sourceURL=/HrsLabel/HrsInput.js;
class HrsInput extends ZLElement {
    constructor() {
        super();
    }

    #element;//标签核心元素
    #value;//标签当前值

    #urlText = null;
    #setingValue = false;
    #ready = false;

    //input的日期时间相关类型
    #dateType = ["date", "datetime-local", "month", "week", "datetime", "time"];
    //只读时仍然使用input的相关类型
    #inputType = ["checkbox", "radio", "range", "color", "password"];

    //static方法中有访问，这里也需要定义为static；非static方法中访问时使用HrsInput前缀而不是this
    //HRS有定义的input原生属性：height、width、multiple未使用
    static #inputAttributeDefine = ["value", "autocomplete", "disabled", "max", "maxlength", "min", "placeholder", "required", "step"];
    //标签功能上可能有使用的input原生属性
    static #inputAttributeUsed = ["type", "checked", "name", "pattern", "readonly"];
    //是否触发valuechange事件
    #isTriggerValueChange = true;
    //是否触发value便更
    #isFormattedValue = true;
    //文档销毁事件
    disconnectedCallback() {
        //连续两次设置组件的innerHTML属性，需要先清空
        this.#ready = false;
        this.#value = undefined;
    }

    #isUniqueCheck = false;//是否正在检查唯一性

    //元素首次添加到文档时触发(重绘后也会触发)
    //表格中会重复触发connectedCallback/disconnectedCallback事件
    connectedCallback() {
        if (!this.#ready) {
            if (this.#element) {
                this.#ready = true;
                return;
            }

            //兼容处理：以前只读日期更换了类型存储
            let dateType = this.getAttribute("of-datetime-local");
            if (dateType && this.getAttribute("type") == "text") {
                this.setAttribute("type", dateType);
                this.removeAttribute("of-datetime-local");
            }

            //是否复选的添加指定类，用于界面样式宽度控制
            if (this.getAttribute("type") == "checkbox") {
                this.classList.add("zl-fixed-pos");
            }

            //初始化标签内部元素
            this.#ResetElement(true);//里面this.#ready = true
            this.#isUniqueCheck = this.getAttribute("data-unique")?.toLocaleLowerCase() == "true";
        }

    }

    //重新初始化标签内部元素：在初始挂接以及改变disabled状态时调用
    #ResetElement(init, disabledValue) {
        let inputType = this.getAttribute("type");
        let disabled = init ? this.hasAttribute("disabled") : disabledValue != null;

        //添加核心input元素
        this.innerHTML = "";//第一次时清除内容以避免外部整体加载
        if (!disabled) {
            this.#element = document.createElement("input");
        } else {
            if (this.#inputType.includes(inputType)) {
                this.#element = document.createElement("input");
            }
            else if (inputType == "url") {
                this.#element = document.createElement("a");
                this.#element.target = "_blank";
            }
            else {
                this.#element = document.createElement("div");
            }
        }
        this.appendChild(this.#element);
        this.#ready = true;

        //取标签通过属性初始的原始值
        if (init) {
            //标签上取不到值则保留this.#value可能的已有值
            if ((inputType == "checkbox" || inputType == "radio") && this.hasAttribute("checked")) {
                this.#value = true;
            } else if (this.hasAttribute("value") && this.getAttribute("value") != "") {//只有属性名与值为""一样
                this.#value = this.getAttribute("value");
            }
            //范围型缺省为中值，改为最小值
            if (inputType == "range" && (this.#value == undefined || this.#value == null || this.#value == "")) {
                this.#value = this.getAttribute("min") || 0;
            }
        } else {
            //保持现有this.#value不变
        }

        //遍历并设置属性
        let inputAttributes = [...HrsInput.#inputAttributeDefine, ...HrsInput.#inputAttributeUsed];
        for (let i = 0; i < this.attributes.length; i++) {
            let attr = this.attributes[i];

            //复制设置input原生属性：包括了disabled属性设置
            if (this.#element.tagName == "INPUT") {
                if (inputAttributes.includes(attr.name)) {
                    this.#element.setAttribute(attr.name, attr.value);
                }
            }

            //设置各种属性
            if (!["value", "disabled"].includes(attr.name)) {//排开特定属性处理
                this.#SetAttribute(attr.name, attr.value);
            }
        }

        //日期类型的一些处理
        if (this.#element.tagName == "INPUT" && this.#dateType.includes(inputType)) {
            //在输入年份的6个数字才自动跳转到月份，加上最大值限制，控制在输入4位年份后跳到月份输入框
            //如果 max 属性的值不是遵循 YYYY-MM-DDThh:mm 格式的有效字符串，则该元素没有最大值。
            if (!this.#element.getAttribute("max")) {
                if (inputType == "datetime-local")
                    this.#element.setAttribute("max", "3000-01-01T00:00");
                else if (inputType == "date")
                    this.#element.setAttribute("max", "3000-01-01");
            }

            //解决表单保存时弹出验证的问题(不含秒)
            if (inputType == "datetime-local" || inputType == "datetime") {
                this.#element.setAttribute("step", "60");
            }
        }

        //正则表达式检查事件处理(及其他input支持的原生属性检查)
        if (!disabled) {
            //1、只要setCustomValidity设置了自定义提示，checkValidity会固定为false；只有置空checkValidity才能正确检查。
            //2、在已经reportValidity出提示的情况下，光标未离开过的情况下，在继续输入过程中，即使没有再调用reportValidity，如果输入不合法，也会一直提示，输入合法后才消失。如果光标离开过的则不会在继续输入过程中再提示。
            //输入生效后检查
            $(this.#element).off("change.init");
            $(this.#element).on("change.init", (e) => {
                //缓存当前值
                this.#value = this.#element.value;

                //因为进度条没有显示值的地方，将值显示到进度条上
                //if (this.getAttribute("type") == "range") {
                //    this.#element.title = this.#element.value;
                //    const value = this.#element.value;
                //    const max = this.#element.max;
                //    this.#element.style.setProperty('--progress', `${(value / max) * 100}%`);
                //}

                //正则表达式检查
                if (this.#value) {
                    let valid = this.#element.reportValidity();
                    if (!valid) {
                        if (this.#element.getAttribute("pattern")) {
                            //这里可以后设置提示
                            let prompt = this.getAttribute("data-regexper-prompt");
                            if (!prompt) prompt = "输入内容不符合要求，请检查!";
                            this.#element.setCustomValidity(prompt);
                        }
                    }
                    //数据唯一性检查
                    else if (this.#isUniqueCheck) {
                        this.F_UniqueCheck(e.target.value, e.target);
                    }
                }

                //将change事件在标签上触发
                e.stopPropagation();
                const event = new Event('change', {
                    bubbles: true,//事件是否冒泡
                    cancelable: true,//事件能否被取消
                    composed: true//事件是否会在影子DOM 根节点之外触发侦听器
                });
                this.dispatchEvent(event)
            });

            //已检查之后的处理
            $(this.#element).off("input.init");
            $(this.#element).on("input.init", (e) => {//屏蔽函数内调用者this
                //在输入过程中可能应为只读表达式变成只读态，元素便更成DIV，导致this.#element不再是INPUT元素，缺少checkValidity()方法导致错误
                if (this.#element.tagName != "INPUT") return;
                this.#element.setCustomValidity("");
                let valid = this.#element.checkValidity();
                if (!valid) {
                    if (this.#element.getAttribute("pattern")) {
                        //设置的目的是为了不使用缺省的提示
                        let prompt = this.getAttribute("data-regexper-prompt");
                        if (!prompt) prompt = "输入内容不符合要求，请检查!";
                        this.#element.setCustomValidity(prompt);
                    }
                }

                //因为进度条没有显示值的地方，将值显示到进度条上
                if (this.getAttribute("type") == "range") {
                    this.#element.title = this.#element.value;
                    const value = this.#element.value;
                    const max = this.#element.max;
                    this.#element.style.setProperty('--progress', `${(value / max) * 100}%`);
                }

            });

            //强制焦点处理
            $(this.#element).off("blur.init");
            $(this.#element).on("blur.init", (e) => {
                //在输入过程中可能应为只读表达式变成只读态，元素便更成DIV，导致this.#element不再是INPUT元素，缺少checkValidity()方法导致错误
                if (this.#element.tagName != "INPUT") return;

                //离开焦点时，先检查是否需要手工触发change，
                if (this.#isThousandthChange) {
                    this.#element.dispatchEvent(new Event('change'));
                    this.#isThousandthChange = false;
                }

                let valid = this.#element.checkValidity();
                if (!valid && this.getAttribute("data-holdfocus") == "true") {
                    this.#element.focus();
                }
            });

            //设置输入提示
            if (this.#element.getAttribute("pattern")) {
                let prompt = this.getAttribute("data-regexper-prompt");
                if (prompt) this.#element.title = prompt;
            }

            //限制输入e+
            if (inputType == "number") {
                $(this.#element).off("keypress.init");
                $(this.#element).on("keypress.init", KeypressPureNumber);
            };

        }

        //设置标签值：强制执行set value
        let value = this.#value;
        this.#value = undefined;
        this.value = value;//执行时会触发对this.#value赋值

        //设置一下缺省对齐
        this.#SetAlign();
    }

    //根据原始日期值，返回日期格式显示值
    //value：数据库保存的值，可直接对日期input赋值的值
    //dateType：具体的日期类型
    //dateformat：日期格式化串
    #GetDateShowValue(value, dateType, dateformat) {
        //日期input.value读写格式值
        //''：空值
        //date：2024-12-13
        //datetime-local：2024-12-09T15:47 或 2024-12-09T15:47:35
        //month：2024-06
        //week：2024-W49
        //time：15:50 或 15:50:21

        let dateValue = "";

        if (value) {
            if (dateType == "week") {
                //第几周特殊格式化
                let arrVal = value.split("-W");
                if (arrVal.length > 1) dateValue = arrVal[0] + "年第" + arrVal[1] + "周";
            } else if (dateType == "month") {
                //月份固定格式化
                dateValue = new Date(value).Format("yyyy年MM月");
            } else if (dateformat) {
                if (dateType == "time") {
                    //完整时间格式则进行格式化，否则取原样值
                    if (value.includes(" ") || value.includes("T")) {
                        dateValue = new Date(value).Format(dateformat);
                    } else {
                        dateValue = value;
                    }
                } else {
                    //其他日期按格式串格式化
                    dateValue = new Date(value).Format(dateformat);
                    //时间部分补充格式化出来是08:00:00
                    if (dateValue.includes(" 08") && !value.includes(" 08") && !value.includes("T08")) {
                        dateValue = dateValue.replace(" 08", " 00");
                    }
                }
            } else {
                dateValue = value.replace("T", " ");
            }
        }

        return dateValue;
    }

    //在下面的方法中通过return this.value会引发递归调用
    //checkbox的赋值特殊处理: xxx.val(null)
    set value(val) {
        if (this.#setingValue) return;
        if ((this.#value ?? null) === (val ?? null)) return;
        //可编辑表格/卡片部件在设置值时，标签还未挂载，先记录值
        this.#value = val;
        if (!this.#ready) return;
        if (this.#isFormattedValue) val = this.#SetValueFormat(val);
        this.#value = val;

        let inputType = this.getAttribute("type");

        //选择框
        if (inputType == "checkbox" || inputType == "radio") {
            if (val && typeof val == "string") {
                if (val == (this.getAttribute("data-truevalue") ?? "True")) val = true;
                else if (val == (this.getAttribute("data-falsevalue") ?? "False")) val = false;
                else val = null;
            }

            this.#element.checked = val ?? false;
        }
        //日期
        else if (this.#dateType.includes(inputType)) {
            //datetime-local：yyyy-MM-dd HH:mm:ss
            //date：yyyy-MM-dd
            //time：HH:mm:ss
            //month：yyyy-MM
            //week：无
            let dataFormat = "";
            if (inputType == "datetime-local") {
                dataFormat = "yyyy-MM-dd HH:mm:ss";
            } else if (inputType == "date") {
                dataFormat = "yyyy-MM-dd";
            } else if (inputType == "time") {
                dataFormat = "HH:mm:ss";
            } else if (inputType == "month") {
                dataFormat = "yyyy-MM";
            }

            if (inputType == "week") {
                //要求赋值格式：2024-W49，无法格式化，用原格式赋值
            }
            else if (inputType == "time") {
                //要求赋值格式：带日期或不带日期，带秒或不带秒；不带日期时无法格式化，用原格式赋值
                if (val) {
                    if (val.includes(" ") || val.includes("T")) {
                        val = new Date(val).Format(dataFormat);
                    }
                }
            }
            else if (inputType == "month") {
                //要求赋值格式：yyyy-MM，固定格式化
                if (val) val = new Date(val).Format(dataFormat);
            }
            else if (dataFormat && val) {
                let newVal = new Date(val).Format(dataFormat);

                //时间部分补充格式化出来是08:00:00
                if (newVal.includes(" 08") && !val.includes(" 08") && !val.includes("T08")) {
                    newVal = newVal.replace(" 08", " 00");
                }

                //datetime-local类型赋值需要带T，否则移动设备上可能会导致日期值无法显示
                if (this.#element.tagName == "INPUT" && inputType == "datetime-local") {
                    newVal = newVal.toString().replace(" ", "T");
                }

                val = newVal;
            }

            if (this.#element.tagName == "INPUT") {
                this.#element.value = val ?? "";
                this.#element.title = this.#GetDateShowValue(val, inputType, dataFormat);
            } else {
                this.#element.innerText = this.#GetDateShowValue(val, inputType, dataFormat);
                this.#element.title = this.#element.innerText;
            }
        }
        //数字
        else if (inputType == "number") {
            //小数精度
            if (this.getAttribute("data-precision") && (val || val === 0)) {
                if (typeof val !== "string") val = val.toString();
                val = Number(val.replace(/[^\d.-]/g, "")).toFixed(this.getAttribute("data-precision"));
                this.#value = val;
            }

            //千分位
            if (this.getAttribute("data-thousandth")?.toLowerCase() == "true") {
                val = this.#GetThousandthVal(val);
            }

            if (this.#element.tagName == "INPUT") {
                this.#element.value = val ?? "";
            } else {
                this.#element.innerText = val ?? "";
            }
            this.#element.title = val ?? "";
        }
        //URL
        else if (inputType == "url") {
            if (this.#element.tagName == "A") {
                //如果val没有带前缀http或https，那么就加上//，域名会自动加上http或https
                if (val && !val.startsWith("http") && !val.startsWith("/")) {
                    this.#element.href = "//" + val;
                } else {
                    this.#element.href = val;
                }

                if (!this.#element.innerHTML) {
                    this.#element.innerHTML = this.#urlText ?? (val ?? "");
                }
                this.#element.title = this.#element.innerHTML;
            } else {
                this.#element.value = val ?? "";
                this.#element.title = this.#element.value;
            }
        }
        else {
            //如果颜色值不是#开头，那么就转换为16进制
            if (inputType == "color") {
                if (val && val[0] != "#") val = this.#ConvertColorToHex(val);
            }
            //guid
            else if (inputType == "text") {
                if (val == "guid") val = createGuid();
            }
            //范围型缺省为中值，设置为最小值：重新取值会按新值
            else if (inputType == "range" && (val == undefined || val == null || val == "")) {
                val = this.getAttribute("min") || 0;
            }

            if (this.#element.tagName == "INPUT") {
                this.#element.value = val ?? "";
            } else {
                this.#element.innerText = val ?? "";
            }

            //对进度条：因为进度条没有显示值的地方，将值显示到进度条上
            this.#element.title = val ?? "";
            //因为进度条没有显示值的地方，将值显示到进度条上
            if (inputType == "range") {
                const value = this.#element.value;
                const max = this.#element.max;
                this.#element.style.setProperty('--progress', `${(value / max) * 100}%`);
            }
        }

        //给属性赋值，以便支持网页打印，值不会显示到html的value属性中
        if (this.#element.tagName == "INPUT") {
            this.#setingValue = true;
            if (inputType == "checkbox" || inputType == "radio") {
                if (val) {
                    this.#element.setAttribute("checked", "");
                } else {
                    this.#element.removeAttribute("checked");
                }
            }
            else {
                this.#element.setAttribute("value", val);
            }
            this.#setingValue = false;
        }

        //触发valuechange事件：不管是否input或只读
        this.dispatchEvent(new Event('valuechange', { bubbles: true, cancelable: true }));
    }

    //对url类型的input设置链接显示文本
    url_text(val) {
        if (val == undefined) {
            val = this.#value ?? "";
        }

        //如果dom元素还没有加载完成，那么就先存储到#urlText中
        if (this.#element && this.#element.tagName == "A") {
            this.#element.innerHTML = val;
        } else {
            this.#urlText = val;
        }
    }

    //获取用于数据存储的值(不是显示值)
    get value() {
        if (!this.#ready) return this.#GetValueFormat(this.#value);

        let inputType = this.getAttribute("type");

        if (inputType == "checkbox" || inputType == "radio") {
            let val = this.#element.checked;
            if (val) {
                val = this.getAttribute("data-truevalue") ?? "True";
            } else {
                val = this.getAttribute("data-falsevalue") ?? "False";
            }
            return val;
        } else if (inputType == "color") {
            //固定返回16进制字符串
            return this.#element.value;
        } else {
            let val;
            if (this.#element.tagName == "INPUT") {
                val = this.#element.value;
            } else {
                val = this.#value;
            }

            if ((inputType == "number" || inputType == "text") && this.getAttribute("data-thousandth") == "true") {
                //text：兼容以前的设计界面已保存为text类型

                //把非数字的都替换掉，除了数字和. 
                if (val) val = val.toString().replace(/[^\d.-]/g, "");

                val = (val == undefined || val == null || val == "") ? "" : Number(val);
            } else if (this.#dateType.includes(inputType)) {
                if (val) val = val.toString().replace("T", " ");

                //判断如果日期中没有秒，那么就补上秒，因为step设置导致丢失了秒
                //因为格式问题，不能使用长度判断，通过类型判断，强制格式化
                if (val && inputType == "datetime-local") val = new Date(val).Format("yyyy-MM-dd HH:mm:ss");
            }

            return this.#GetValueFormat(val) ?? null;
        }

    }

    //兼容可能的使用
    set checked(val) {
        this.value = val;
    }

    //兼容HRS部件读取：自定义标签本身没有checked属性
    get checked() {
        if (!this.#ready) return !!this.#value;

        let inputType = this.getAttribute("type");
        if (inputType == "checkbox" || inputType == "radio") {
            let val = this.#element.checked;
            if (val) {
                val = this.getAttribute("data-truevalue");
            } else {
                val = this.getAttribute("data-falsevalue");
            }
            return val;
        } else {
            return false;
        }
    }

    //监听哪些属性变动
    static get observedAttributes() {
        //CSS样式属性暂时分离不直接支持：todo
        let cssAttributes = [
            'data-align',
            'data-fontsize', 'data-fontweight', 'data-fontitalic',
            'data-color', 'data-backgroundcolor',
            'data-border', 'data-bordercolor', 'data-borderwidth', 'data-shape'
        ];

        let attributes = [
            'value', 'disabled', 'min', 'max',
            'data-regexper', 'data-precision', 'data-thousandth',
            'data-holdfocus', 'data-wheel', 'data-unique'
        ];

        //其他附加的input原生属性用于设置时复制给input(初始设置或过程中设置)
        attributes = [...new Set([...attributes, ...this.#inputAttributeDefine, ...this.#inputAttributeUsed])]
        return attributes;
    }

    //属性变动触发事件
    attributeChangedCallback(name, oldValue, newValue) {
        //可能html元素还没有加载到dom中，后面的函数中通过document.getElementById访问会出错
        if (!this.#ready || oldValue === newValue) return;

        //复制设置input原生属性
        if (this.#element.tagName == "INPUT") {
            let inputAttributes = [...HrsInput.#inputAttributeDefine, ...HrsInput.#inputAttributeUsed];
            if (inputAttributes.includes(name)) {
                this.#element.setAttribute(name, newValue);
            }
        }

        //属性的其他处理
        this.#SetAttribute(name, newValue);
    }

    #SetAttribute(name, newValue) {
        switch (name) {
            case "value": {
                //不直接给input赋值而是触发set value事件处理
                this.value = newValue;
                break;
            }
            case "disabled": {
                this.#isFormattedValue = false;
                this.#ResetElement(false, newValue);
                this.#isFormattedValue = true;
                break;
            }
            case "max": {
                this.#SetMax(newValue)
                break;
            }
            case "min": {
                this.#SetMin(newValue)
                break;
            }
            case "data-regexper": {
                if (newValue) {
                    this.#element.setAttribute("pattern", newValue);
                } else {
                    this.#element.removeAttribute("pattern");
                }
                break;
            }
            case "data-wheel": {
                this.#SetWheel(newValue);
                break;
            }
            case "data-align": {
                this.#SetAlign(newValue)
                break;
            }
            case "data-precision": {
                this.#SetPrecision(newValue)
                break;
            }
            case "data-thousandth": {
                this.#SetThousandth(newValue)
                break;
            }
            case "data-fontsize": {
                if (newValue) {
                    if (isNaN(Number(newValue))) {
                        this.#element.style.fontSize = newValue;
                    } else {
                        this.#element.style.fontSize = newValue + "px";
                    }
                }
                break;
            }
            case "data-fontweight": {
                //是否加粗
                if (newValue) {
                    this.#element.style.fontWeight = newValue == "true" ? "bold" : "normal";
                }
                break;
            }
            case "data-fontitalic": {
                //是否斜体
                if (newValue) {
                    this.#element.style.fontStyle = newValue == "true" ? "italic" : "normal";
                }
                break;
            }
            //文字颜色
            case "data-color": {
                if (newValue) {
                    this.#element.style.color = newValue;
                }
                break;
            }
            //背景色
            case "data-backgroundcolor": {
                if (newValue && this.#element.tagName != "A") {
                    this.#element.style.backgroundColor = newValue;
                }
                break;
            }
            //边框颜色
            case "data-bordercolor": {
                if (newValue && this.#element.tagName != "A") {
                    this.#element.style.borderColor = newValue;
                }
                break;
            }
            //边框宽度
            case "data-borderwidth": {
                if (newValue && this.#element.tagName != "A") {
                    this.#element.style.borderWidth = newValue + "px";
                }
                break;
            }
            //只读时是否显示边框
            case "data-border": {
                this.#SetBorder(newValue);
                break;
            }
            //填充形状
            case "data-shape": {
                if (newValue) this.#SetShape(newValue);
                break;
            }
            //唯一性检查
            case "data-unique": {
                this.#isUniqueCheck = newValue?.toLocaleLowerCase() == "true";
                break;
            }
        }
    }

    //设置边框
    #SetBorder(value) {
        //只管只读时的边框(可编辑时都有边框)
        if (this.hasAttribute("disabled")) {
            if (value != "true") {
                this.#element.style.border = "none";
            } else if (this.#element.tagName == "INPUT") {
                //即使已经为""，设置之后也会清除掉边框颜色
                if (this.#element.style.border != "") {
                    this.#element.style.border = "";
                }
            } else if (this.#element.tagName == "DIV") {
                //borderStyle=solid缺省是2px边框，且元素级高优先
                if (this.#element.style.border != "") {
                    this.#element.style.border = "";
                }
            } else if (this.#element.tagName == "A") {
                //链接文本固定不显示边框
            }
        }
    }

    //最大值
    #SetMax(value) {
        if (this.hasAttribute("disabled")) return;

        if (value || value == 0) {
            //用jQuery的on/off绑定事件是因为removeEventListener的函数参数需要与addEventListener的完全一样，但bind产生新的
            //on/off可使用命名空间区分不同事件范围
            $(this.#element).off("blur.max");
            $(this.#element).on("blur.max", (e) => {
                let callFunc = this.#InputBlur.bind(this);
                callFunc(e, value, "max");
            });
        }
    }
    //最小值
    #SetMin(value) {
        if (this.hasAttribute("disabled")) return;

        if (value || value == 0) {
            $(this.#element).off("blur.min");
            $(this.#element).on("blur.min", (e) => {
                let callFunc = this.#InputBlur.bind(this);
                callFunc(e, value, "min");
            });
        }
    }

    //失去焦点的事件处理
    #InputBlur(e, value, func) {
        let val = e ? e.target.value : this.#element.value;
        if (val == "") return;

        //不直接给input赋值而是触发set value事件处理
        if (func == "max") {
            if (Number(val) > Number(value)) {
                if (e.target == this.#element) {
                    this.value = value;
                } else {
                    e.target.value = value;
                }
            }
        } else if (func == "min") {
            if (Number(val) < Number(value)) {
                if (e.target == this.#element) {
                    this.value = value;
                } else {
                    e.target.value = value;
                }
            }

        } else if (func == "precision") {
            //target.value得到的是字符串，toFixed后得到的也是字符串
            let v = e.target.value;//这个不触发get value
            if (v) {
                this.value = Number(v.replace(/[^\d.-]/g, "")).toFixed(value);
            }
        }
    }

    //设置填充形状
    #SetShape(value) {
        let disabled = this.hasAttribute("disabled");
        let shape = [{ "圆形": "shape-circle" }, { "圆环": "shape-ring" }, { "正方形": "shape-square" }, { "左三角": "shape-triangle-left" }, { "右三角": "shape-triangle-right" }]
        //根据newvalue的值，从shape中找到对应的class，然后添加到input中
        for (let i = 0; i < shape.length; i++) {
            if (Object.keys(shape[i])[0] == value) {
                if (disabled || true)
                    this.#element.classList.add(shape[i][value]);
                else
                    this.#element.classList.remove(shape[i][value]);

                break;
            }
        }
    }

    //允许或禁用数值输入框的滚轮事件
    #SetWheel(value) {
        //只有数值类型的输入框才能处理滚轮事件
        if (this.#element && this.#element.tagName == "INPUT" && this.getAttribute("type") == "number") {
            if (value == "true") {
                this.onwheel = null;
            } else {
                this.onwheel = function (e) {
                    e.preventDefault();
                };
            }
        }
    }

    //精度
    #SetPrecision(value) {
        if (this.hasAttribute("disabled")) return;

        if (value == "0") {
            this.#element.removeAttribute("step")
        } else {
            if (this.getAttribute("type") == "range") {
                this.#element.setAttribute("step", Number(value));
            } else {
                if (value == "1") {
                    this.#element.setAttribute("step", "0.1");
                } else {
                    this.#element.setAttribute("step", "0." + '0'.repeat(Number(value) - 1) + "1");
                }
            }
        }

        $(this.#element).off("blur.precision");
        $(this.#element).on("blur.precision", (e) => {
            //如果有千分位属性，则不处理精度
            if (this.getAttribute("data-thousandth")?.toLocaleLowerCase() == "true") return;
            let callFunc = this.#InputBlur.bind(this);
            callFunc(e, value, "precision");
        });
    }

    //对齐方式
    #SetAlign(value) {
        let inputType = this.getAttribute("type");
        if (inputType == "checkbox") {
            if (!value) value = "center";//缺省中间对齐

            //检查是否存在兄弟元素(只处理有2个兄弟元素的情况)
            if ($(this).siblings().length == 2) {
                //设置父容器的对齐方式，影响所有子元素
                if (value == "left") {
                    $(this).parent().css("justify-content", "flex-start");
                } else if (value == "right") {
                    $(this).parent().css("justify-content", "flex-end");
                } else {
                    $(this).parent().css("justify-content", "space-between");
                }
            } else {
                $(this).parent().css("text-align", value);
            }
        } else {
            //如果没有设置对齐方式，缺省靠左对齐
            if (!value) value = "left";

            if (this.#element.tagName == "INPUT") {
                $(this.#element).css("text-align", value);
            } else if (this.#element.tagName == "DIV") {
                $(this.#element).css("text-align", value);
            } else if (this.#element.tagName == "A") {
                //链接缺省是inline
                $(this.#element).css({ "display": "block", "text-align": value });
            }
        }
    }

    //千分位change标志
    #isThousandthChange = false;

    //设置千分位属性
    #SetThousandth(value) {
        if (this.#element.tagName == "INPUT") {
            if (value == "true") {
                if (this.#element.getAttribute("type") != "text") {
                    this.#element.setAttribute("type", "text");//因为要显示千分位的逗号，所以转换为文本型
                }
                $(this.#element).off("keyup.thousandth");
                $(this.#element).on("keyup.thousandth", () => {
                    if (!this.getAttribute("data-thousandth") || this.getAttribute("data-thousandth") === "false" || !this.#element.value) return;

                    //响应鼠标事件，允许左右方向键移动 
                    let event = window.event;
                    if (event) {
                        if (event.keyCode == 37 | event.keyCode == 39) return;
                    }
                });
                $(this.#element).off("input.thousandth");
                $(this.#element).on("input.thousandth", () => {
                    //如果是number类型，且有千分位属性，编辑的时候将input类型变更为number
                    if (this.#element.type == "number") { this.#isThousandthChange = false; return; }
                    const el = this.#element;
                    const oldVal = el.value || "";

                    // 保存光标位置
                    let selStart = null;
                    try { selStart = el.selectionStart; } catch (e) { selStart = null; }

                    // 计算光标在去除非数字字符后的偏移
                    const prefix = oldVal.substring(0, selStart ?? oldVal.length);
                    const prefixFiltered = prefix.replace(/[^\d.-]/g, "");

                    // 去除非数字字符
                    let newVal = oldVal ? oldVal.toString().replace(/[^\d.-]/g, "") : oldVal;
                    if (this.#value != newVal) {
                        //标志值变动以便在blur事件中触发change事件, 使用input.value = xxx 进行赋值后，浏览器不会在自动触发 change事件了，所以只能在这里手动标志一下，等到blur事件时再触发change事件
                        this.#isThousandthChange = true;
                    }
                    // 更新输入值
                    el.value = newVal;

                    // 尝试恢复光标位置（尽量恢复到原来逻辑位置）
                    try {
                        const pos = prefixFiltered.length;
                        if (typeof el.setSelectionRange === "function") {
                            el.setSelectionRange(pos, pos);
                        }
                    } catch (ex) {
                        // 浏览器在 number 类型时可能不支持 selection 操作，忽略错误
                    }

                    // 保持原有行为：切换为 number 以便移动设备显示数字键盘（尽量在最后做）
                    try {
                        el.type = "number";
                    } catch (ex) {
                        // 部分环境不允许修改 type，忽略
                    }
                });
                $(this.#element).off("blur.thousandth");
                $(this.#element).on("blur.thousandth", () => {
                    this.#element.type = "text";
                    //转换为千分位格式
                    var val = this.#GetThousandthVal(this.#element.value);

                    //不直接给input赋值而是触发set value事件处理
                    this.value = val;
                });
            } else {
                $(this.#element).off("keyup.thousandth");
                $(this.#element).off("input.thousandth");
                $(this.#element).off("blur.thousandth");
            }
        }
    }


    //将数字字符串转换为千分位格式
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

    //将十进制数值颜色转换为16进制字符格式
    #ConvertColorToHex(colorValue) {
        // 提取红、绿、蓝色分量(注意vb中是按蓝、绿、红的顺序存储的)
        var blue = (colorValue & 0xFF0000) >> 16;
        var green = (colorValue & 0x00FF00) >> 8;
        var red = colorValue & 0x0000FF;

        // 构造十六进制格式的字符串
        var strColor = "#" + ((1 << 24) + (red << 16) + (green << 8) + blue).toString(16).slice(1).toUpperCase();
        return strColor;
    }

    focus() {
        $(this).find('input').focus();
    }

    blur() {
        $(this).find('input').blur();
    }
    /**
     * 检查值是否有效
     * @returns true-有效，false-无效
     */
    CheckValue(curData) {
        let checkResult = true;
        if (this.#value) {
            if (this.#isUniqueCheck) {
                checkResult = this.F_UniqueCheck(this.#value, this.querySelector('input'));
            };
        }
        let isRequired = this.hasAttribute("required");
        if (isRequired && (!this.#value && this.getAttribute("type") != "number" || !this.#value && this.#value !== 0 && this.getAttribute("type") == "number")) {
            checkResult = false;
            this.F_Prompt(this.querySelector('input'), `输入项“${this.getAttribute("data-showname")}”请设置值！`);
        }
        return checkResult;
    }
    /**
     * 获取值时将值转换为特定格式
     */
    #GetValueFormat(value) {
        if (!value) return value; // 如果值为空，直接返回
        let type = this.getAttribute("type");

        if (type === "month" && value) {
            // 将 '2025-03' 转换为 '2025-03-01'
            return `${value}-01`;
        } else if (type === "week" && value) {
            // 将 '2025-W18' 转换为当周第一天日期，使用星期一作为每周第一天
            const [year, week] = value.split("-W");
            const firstDayOfYear = new Date(year, 0, 1);
            const dayOfWeek = firstDayOfYear.getDay(); // 获取第一天是星期几
            const offset = (dayOfWeek === 0 ? 6 : dayOfWeek - 1); // 计算第一天到最近的星期一的偏移量
            const daysToAdd = (week - 1) * 7 - offset; // 计算到目标周的天数
            const firstDayOfWeek = new Date(firstDayOfYear.setDate(firstDayOfYear.getDate() + daysToAdd));
            return firstDayOfWeek.Format("yyyy-MM-dd"); // 返回日期部分
        } else if (type === "time" && value) {
            // 将 '11:36' 转换为 '1900-01-01 11:36'
            return `1900-01-01 ${value}`;
        } else if (type == "number") {
            // 如果是数字类型，确保返回的是数字格式
            if (value === "") return null; // 空字符串转换为null
            return Number(value); // 转换为数字类型
        }

        return value;
    }

    /**
 * 设置值时将值转换为特定格式
 */
    #SetValueFormat(value) {
        if (!value) return value; // 如果值为空，直接返回
        let type = this.getAttribute("type");

        if (type === "month" && value) {
            // 将 '2025-03-01' 转换为 '2025-03'
            return value.slice(0, 7);
        } else if (type === "week" && value) {
            // 将 '2025-12-29' 转换为 '2026-W01'（处理跨年情况）
            const date = new Date(value);
            const year = date.getFullYear();
            const firstDayOfYear = new Date(year, 0, 1);
            const dayOfWeek = firstDayOfYear.getDay(); // 获取第一天是星期几
            const offset = (dayOfWeek === 0 ? 6 : dayOfWeek - 1); // 计算第一天到最近的星期一的偏移量
            const dayOfYear = Math.floor((date - firstDayOfYear) / (24 * 60 * 60 * 1000)) + 1;
            let week = Math.ceil((dayOfYear + offset) / 7);

            // 重新计算 totalWeeks，确保准确
            const lastDayOfYear = new Date(year, 11, 31); // 当年的最后一天
            const lastDayOfWeek = (lastDayOfYear.getDay() === 0 ? 7 : lastDayOfYear.getDay()); // 最后一天是星期几
            const totalDaysInYear = Math.floor((lastDayOfYear - firstDayOfYear) / (24 * 60 * 60 * 1000)) + 1;
            const totalWeeks = Math.ceil((totalDaysInYear + offset - lastDayOfWeek) / 7);

            if (week > totalWeeks) {
                // 如果当前周数超过当年的总周数，则属于下一年的第 1 周
                week = 1;
                return `${year + 1}-W${week.toString().padStart(2, "0")}`;
            } else if (week === 0) {
                // 如果当前周数为 0，则属于上一年的最后一周
                const prevYear = year - 1;
                const prevYearLastDay = new Date(prevYear, 11, 31);
                const prevYearFirstDay = new Date(prevYear, 0, 1);
                const prevYearOffset = (prevYearFirstDay.getDay() === 0 ? 6 : prevYearFirstDay.getDay() - 1);
                const prevYearTotalDays = Math.floor((prevYearLastDay - prevYearFirstDay) / (24 * 60 * 60 * 1000)) + 1;
                const prevYearTotalWeeks = Math.ceil((prevYearTotalDays + prevYearOffset - lastDayOfWeek) / 7);
                return `${prevYear}-W${prevYearTotalWeeks.toString().padStart(2, "0")}`;
            }

            return `${year}-W${week.toString().padStart(2, "0")}`;
        } else if (type === "time" && value) {
            // 将 '1900-01-01 11:36' 转换为 '11:36'
            value = value.replaceAll("T", " ");
            return value.split(" ")[1];
        }

        return value;
    }

    static { //注册标签
        customElements.define("hrs-input", HrsInput);
    }
}

