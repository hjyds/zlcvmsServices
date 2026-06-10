/* *
 * 医学表达式标签：月经史
 * 作者：陈欣 *
 * 创建时间：2025-01-07
 */
//@ sourceURL=/HrsLabel/HrsMenstrualHistory.js;

class HrsMenstrualHistory extends HrsBaseElementCompositeTags {

    constructor() {
        super();
    }
    //只读模式
    #isDisabled = false;
    //列标题
    #columnTitle = {
        月经史不详: "ab8be948-7b0c-7d88-47ce-2df72cb4e25f",
        绝经不详: "a5742f9b-1365-b172-acba-0e3179c12201",
        绝经年龄: "fbd09a52-948f-b210-a42c-f3a5cd00b16e",
        末次月经日期: "cc991411-c5c6-8c4a-685e-421a34cd0c77",
        月经不详: "bb46b23b-d617-7dc6-59a2-1dcf3a3eaf77",
        初潮年龄: "facbfd34-0553-1f03-0366-e934ccbf27d3",
        月经持续天数下限: "abab0510-67bd-bcc0-8cae-09d717615cf1",
        月经持续天数上限: "b6233c1f-66b9-db43-1678-f26b52c25a0d",
        月经间隔天数下限: "fdf0ae13-f276-e6a5-3e76-6ab562219ccc",
        月经间隔天数上限: "bfedfa84-8e2d-49aa-f0ff-52ce0f42fe2d"
    }

    _F_InitDom() {
        this.#isDisabled = this.hasAttribute("disabled");
        let id = this.getAttribute("id") ?? guid();
        if (!this.#isDisabled) {
            //编辑模式
            this.innerHTML = `<div  style="line-height: normal; width: 452px; height: 70px; position: relative;">
                                <span  style="height: 24px;position: absolute;top: 33px;">
                                    <hrs-select-code data-code="menarche_unknown" style="display:flex;flex-direction: column; align-items: stretch;line-height: 2;" value="年龄"></hrs-select-code>
                                </span>
                                <span  style="width: 180px;height: 70px;background: url(/imags/HrsMedicalExpression/月经史.png);left: 22px;position: absolute;display: flex;flex-direction: column;" class="menarche_age">
                                    <span class="continue"  style="margin-top: 8px;margin-left: 50px; display: flex;height: 24px;">
                                        <hrs-input data-code="lower_menstrual_days"  value="4"></hrs-input>&nbsp;~&nbsp;<hrs-input  data-code="upper_menstrual_days"  value="5"></hrs-input>
                                    </span>
                                    <span class="age"  style="margin-left: 3px;">
                                        <hrs-input data-code="menarche_age"  value="14"></hrs-input>
                                    </span>
                                    <span class="cycle"  style="margin-left: 50px; display: flex;">
                                        <hrs-input data-code="lower_menstrual_between"  value="26"></hrs-input>&nbsp;~&nbsp;<hrs-input  data-code="upper_menstrual_between"  value="28"></hrs-input>
                                    </span>
                                </span>
                                <span  style="position: absolute;top: 7px;left: 193px;">
                                    <hrs-select-code data-code="menopausal_unknown" style="display:flex;flex-direction: column; align-items: stretch;" value="年龄"></hrs-select-code>
                                </span>
                                <span  style="display: flex;height: 63px;position: absolute;left: 218px;flex-wrap: wrap;">   
                                    <span  style="display: flex;width: 180px;height: 24px;flex-wrap: nowrap;align-items: center;padding-top: 7px;margin-top: 1px;">
                                        <hrs-input data-code="menopausal_age" style="width:40px;" value="50"></hrs-input>
                                        <hrs-input data-code="menopausal_age_unit"></hrs-input>
                                    </span>
                                    <span  style="display: flex;">
                                        <hrs-input data-code="menopausal_date" disabled></hrs-input>
                                    </span>
                                </span>
                                <span  style="display: flex;align-items: center;right: 0; position: absolute; top: 33px;">
                                    <hrs-input data-code="henstrual_history_unknown" style="display: flex;"></hrs-input>
                                    <span style="position: relative;left: -10px;">月经史不详</span>
                                </span>
                            </div>`;
        } else {
            //只读模式
            this.#SetReadonlyInnerHTML();
        }
        if (!this._elementDefine) return;
        //配置处理子标签属性和值
        this._elementDefine.forEach(define => {
            let datacode = define[this._columnTitle.组成编码];
            let element = this.querySelector(`[data-code='${datacode}']`);

            //如果没有找到对应的子标签，则跳过当前循环
            if (!element) return;

            element.setAttribute("id", id + "_" + define.resource_detail_id);
            element.setAttribute("data-id", define.resource_detail_id);
            this["_" + datacode] = element;
            //所有子标签
            this._childrenElements[define.resource_detail_id] = element;
            //变量子标签
            if (define[this._columnTitle.组成性质] == this._compositeNature.变量) {
                this._variableElements[define.resource_detail_id] = element;
            }

            if (define[this._columnTitle.输入类型]) element.setAttribute("type", define[this._columnTitle.输入类型]);

            //对每个子标签进行属性赋值
            for (let i = 0; i < this.attributes.length; i++) {
                //检查哪些属性适合当前子元素使用
                let attribute = this.attributes[i];
                //排除value、id、data-id、disabled属性，后续单独处理
                if (attribute.name == "value" || attribute.name == "id" || attribute.name == "data-id" || attribute.name == "disabled" || attribute.name == "class") continue;
                //判断attribute的name是否存在.号
                if (attribute.name.includes(".")) {
                    let name = attribute.name.split(".")[0];
                    let code = attribute.name.split(".")[1];
                    if (datacode == code) {
                        element.setAttribute(name, attribute.value);
                        //单选标签设置option_value
                        if (name == "data-option-text-list") element.option_value(JSON.parse(attribute.value));
                    }
                } else {
                    element.setAttribute(attribute.name, attribute.value);
                }


            }
            if (define[this._columnTitle.组成性质] == this._compositeNature.常量) {
                //设置常量value属性和强制只读
                element.value = define[this._columnTitle.常量值];
                element.setAttribute("disabled", "disabled");
            } else if (define[this._columnTitle.组成性质] == this._compositeNature.变量) {
                //设置变量的disabled属性
                if (this.getAttribute("disabled") != null) element.setAttribute("disabled", "disabled");
            }

        });

        this.classList.add("composite-tags");

        this.#BindEvent();

        //设置值
        if (this._value) {
            this.value = this._value;
        }
        else if (this.getAttribute("value") != null) {
            //只读时才设置默认值，避免表格中没有值时显示出默认值
            this.value = JSON.parse(this.getAttribute("value"));
        }

    }

    //设置_text值
    _SetText() {
        let text = "";
        if (this._variableElements[this.#columnTitle.月经史不详]?.value) {
            //月经史不详
            text = "月经史不详";
        } else {
            switch (this._variableElements[this.#columnTitle.月经不详]?.value) {
                case "不详":
                    text += "初潮不详";
                    break;
                default:
                    text += "初潮年龄：" + this._variableElements[this.#columnTitle.初潮年龄]?.value + "岁";
            }
            text += "，月经持续天数：" + this._variableElements[this.#columnTitle.月经持续天数下限].value + "～" + this._variableElements[this.#columnTitle.月经持续天数上限].value + "天";
            text += "，月经间隔天数：" + this._variableElements[this.#columnTitle.月经间隔天数下限].value + "～" + this._variableElements[this.#columnTitle.月经间隔天数上限].value + "天";

            switch (this._variableElements[this.#columnTitle.绝经不详]?.value) {
                case "不详":
                    text += "，末次月经不详";
                    break;
                case "年龄":
                    text += "，绝经年龄：" + this._variableElements[this.#columnTitle.绝经年龄].value + "岁";
                    break;
                case "日期":
                    text += "，末次月经日期：" + this._variableElements[this.#columnTitle.末次月经日期].value;
            }
        }
        this._text = text;
    }
    //只读
    _f_disabled(value) {
        //取消当前元素的 change和 valuechange事件监听
        this.removeEventListener("change", this._handleChange);
        this.removeEventListener("valuechange", this._handleValueChange);
        this._F_InitDom();
    }

    //必填
    _f_required(value) {
        //重写必填，需要逻辑控制必填，通过基础配置不能处理
    }
    //根据value设置只读状态下的innerHTML
    #SetReadonlyInnerHTML() {
        if (!this._value) {
            this.innerHTML = `<div style="display:flex;">
                                <span class="age menarche_age" style="display: flex;align-items: center;">
                                        <hrs-input data-code="menarche_age" disabled ></hrs-input><span style="margin-left: 3px;">岁</span>
                                </span>
                                <span style="width: 148px;display: flex;flex-direction: column;margin-left: 4px;" class="menarche_age">
                                    <span style="height: 29px;width:143px;display: flex;border-bottom:1px solid black;margin-bottom: 5px;padding-left: 4px;">
                                        <hrs-input data-code="lower_menstrual_days"  disablde></hrs-input>&nbsp;~&nbsp;<hrs-input  data-code="upper_menstrual_days"  disabled></hrs-input><span style="margin-left: 3px;">天</span>
                                    </span>
                                    <span style="height: 24px;width:143px;display: flex;padding-left: 4px;">
                                        <hrs-input data-code="lower_menstrual_between"  disabled></hrs-input>&nbsp;~&nbsp;<hrs-input  data-code="upper_menstrual_between" disablde></hrs-input><span style="margin-left: 3px;">天</span>
                                    </span>
                                </span>
                                <span  style="display: flex;flex-wrap: wrap;align-items: center;">
                                    <hrs-input data-code="menopausal_age" disabled"></hrs-input>
                                    <hrs-input data-code="menopausal_age_unit" disabled></hrs-input>
                                </span>
                              </div>`
        }
        else if (this._value[this.#columnTitle.月经史不详]) {
            this.innerHTML = `<div>月经史不详</div>`;
        } else {
            this.innerHTML = `<div style="display:flex;">
                                <span class="age menarche_age" style="display: flex;align-items: center;">         
                                        ${(() => {
                    let text = "";
                    if (this._value[this.#columnTitle.月经不详] == "不详") {
                        text = `<zl-singleoptionflat data-code="menarche_unknown" disabled></zl-singleoptionflat>`;
                    } else {
                        text = `<hrs-input data-code="menarche_age" disabled ></hrs-input><span style="margin-left: 3px;">岁</span>`;
                    }
                    return text;
                })()}
                                </span>
                                <span style="width: 148px;display: flex;flex-direction: column;margin-left: 4px;" class="menarche_age">
                                    <span style="height: 29px;width:143px;display: flex;border-bottom:1px solid black;margin-bottom: 5px;padding-left: 4px;">
                                        <hrs-input data-code="lower_menstrual_days"  disablde></hrs-input>&nbsp;~&nbsp;<hrs-input  data-code="upper_menstrual_days"  disabled></hrs-input><span style="margin-left: 3px;">天</span>
                                    </span>
                                    <span style="height: 24px;width:143px;display: flex;padding-left: 4px;">
                                        <hrs-input data-code="lower_menstrual_between"  disabled></hrs-input>&nbsp;~&nbsp;<hrs-input  data-code="upper_menstrual_between" disablde></hrs-input><span style="margin-left: 3px;">天</span>
                                    </span>
                                </span>
                                <span  style="display: flex;flex-wrap: wrap;align-items: center;">
                                    
                                     ${(() => {
                    let text = "";
                    if (this._value[this.#columnTitle.绝经不详] == "不详") {
                        text = `<zl-singleoptionflat data-code="menopausal_unknown"></zl-singleoptionflat>`;
                    } else if (this._value[this.#columnTitle.绝经不详] == "年龄") {
                        text = `<hrs-input data-code="menopausal_age" disabled"></hrs-input>
                                    <hrs-input data-code="menopausal_age_unit" disabled></hrs-input>`;
                    } else if (this._value[this.#columnTitle.绝经不详] == "日期") {
                        text = `<hrs-input data-code="menopausal_date" disabled></hrs-input>`;
                    }
                    return text;

                })()}
                                </span>
                              </div>`;
        }

    }
    //事件处理函数
    _handleChange = (e) => {
        e.stopPropagation();
        //设置_text值
        this._SetText();
        //设置_value值
        this._SetValue();
        this.E_Change();
    }

    _handleValueChange = (e) => {
        e.stopPropagation();
        //设置_text值
        this._SetText();
        //设置_value值
        this._SetValue();
    }
    //绑定事件
    #BindEvent() {
        //绑定新的事件监听器
        this.addEventListener("change", this._handleChange);
        this.addEventListener("valuechange", this._handleValueChange);

        //月经史不详值变化事件
        const _that = this;
        if (this._henstrual_history_unknown) this._henstrual_history_unknown.onchange = function (e) {
            //月经史不详值为是时，其他值清空且设置为只读
            _that.#HenstrualHistoryUnkonwnChange(this.value);
        };
        //初潮不详值变化事件
        if (this._menarche_unknown) this._menarche_unknown.onchange = function (e) {
            //初潮不详值为是时，其他值清空且设置为只读
            if (!this.value) this.value = "不详";
            _that.#MenarcheUnkonwnChange(this.value, _that._henstrual_history_unknown.value);
            if (_that._henstrual_history_unknown.value) {
                _that._henstrual_history_unknown.value = null;
                _that.#MenopausalUnkonwnChange("年龄");
                _that._menopausal_unknown.value = "年龄";
            }
        };
        //绝经不详值变化事件
        if (this._menopausal_unknown) this._menopausal_unknown.onchange = function (e) {
            //初潮不详值为是时，其他值清空且设置为只读
            if (!this.value) this.value = "不详";
            _that.#MenopausalUnkonwnChange(this.value);
            if (_that._henstrual_history_unknown.value) {
                _that._henstrual_history_unknown.value = null;
                _that.#MenarcheUnkonwnChange("年龄", true);
                _that._menarche_unknown.value = "年龄";
            }
        };
    }
    /**
     * 初潮不详值变化处理
     * @param {string} value 初潮不详值
     * @param {boolean} isAll 是否清空所有值
     */
    #MenarcheUnkonwnChange(value, isAll = false) {
        if (value == "不详") {
            //选择不详时，初潮年龄、持续时间、间隔时间不可编辑
            this._menarche_age.setAttribute("disabled", "disabled");
            this._menarche_age.value = '';
            if (isAll) {
                this._lower_menstrual_days.setAttribute("disabled", "disabled");
                this._upper_menstrual_days.setAttribute("disabled", "disabled");
                this._lower_menstrual_between.setAttribute("disabled", "disabled");
                this._upper_menstrual_between.setAttribute("disabled", "disabled");
                this._lower_menstrual_days.value = '';
                this._upper_menstrual_days.value = '';
                this._lower_menstrual_between.value = '';
                this._upper_menstrual_between.value = '';
            }
        } else {
            //选择年龄或为空时，初潮年龄、持续时间、间隔时间可编辑
            this._menarche_age.removeAttribute("disabled");
            if (this._menarche_age.getAttribute("value")) this._menarche_age.value = this._menarche_age.getAttribute("value");
            if (isAll) {
                this._lower_menstrual_days.removeAttribute("disabled");
                this._upper_menstrual_days.removeAttribute("disabled");
                this._lower_menstrual_between.removeAttribute("disabled");
                this._upper_menstrual_between.removeAttribute("disabled");
                if (this._lower_menstrual_days.getAttribute("value")) this._lower_menstrual_days.value = this._lower_menstrual_days.getAttribute("value");
                if (this._upper_menstrual_days.getAttribute("value")) this._upper_menstrual_days.value = this._upper_menstrual_days.getAttribute("value");
                if (this._lower_menstrual_between.getAttribute("value")) this._lower_menstrual_between.value = this._lower_menstrual_between.getAttribute("value");
                if (this._upper_menstrual_between.getAttribute("value")) this._upper_menstrual_between.value = this._upper_menstrual_between.getAttribute("value");
            }
        }
    }
    //绝经不详值变化处理
    #MenopausalUnkonwnChange(value) {
        if (value == "不详") {
            //选择不详时，绝经年龄、绝经日期不可编辑
            this._menopausal_age.setAttribute("disabled", "disabled");
            this._menopausal_date.setAttribute("disabled", "disabled");
            this._menopausal_age.value = '';
            this._menopausal_date.value = '';
        } else if (value == "年龄") {
            //选择年龄或为空时，绝经年龄、绝经日期可编辑
            this._menopausal_age.removeAttribute("disabled");
            this._menopausal_date.setAttribute("disabled", "disabled");
            if (this._menopausal_age.getAttribute("value")) this._menopausal_age.value = this._menopausal_age.getAttribute("value");
            this._menopausal_date.value = '';
        } else if (value == "日期") {
            //选择年龄或为空时，绝经年龄、绝经日期可编辑
            this._menopausal_age.setAttribute("disabled", "disabled");
            this._menopausal_date.removeAttribute("disabled");
            this._menopausal_age.value = '';
            if (this._menopausal_date.getAttribute("value")) this._menopausal_date.value = this._menopausal_date.getAttribute("value");
        }

    }
    //月经史不详值变化处理
    #HenstrualHistoryUnkonwnChange(value) {
        if (value) {
            this.#MenarcheUnkonwnChange("不详", true);
            this._menarche_unknown.value = "";
            this.#MenopausalUnkonwnChange("不详");
            this._menopausal_unknown.value = "";
        } else {
            this.#MenarcheUnkonwnChange("年龄", true);
            this._menarche_unknown.value = "年龄";
            this.#MenopausalUnkonwnChange("年龄");
            this._menopausal_unknown.value = "年龄";
        }
    }
    /**
     * 检查值是否有效
     * @returns true-有效，false-无效
     */
    CheckValue(curData) {
        let checkResult = true;
        let isRequired = this.getAttribute("required") == "required";
        if (isRequired && !this._value) {
            checkResult = false;
            this.F_Prompt(this, `输入项“${this.getAttribute("data-showname")}”请设置值！`);
        }
        return checkResult;
    }

    static { customElements.define('hrs-menstrualhistory', HrsMenstrualHistory); }
}
