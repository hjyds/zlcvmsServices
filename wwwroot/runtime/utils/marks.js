//=====================================
//创 建 人：CQS
//创建时间：2025-05-28 17:26:08
//功能说明：数据标签相关
//=====================================
import { Expression } from "/runtime/utils/expression.js?v=[import-ver]"
import { OperationExec } from "/runtime/operation/operation.js?v=[import-ver]"
import { publicConstVar } from "/runtime/utils/resconstvar.js?v=[import-ver]"
import { FileApi } from "/runtime/api/doctreeapi.js?v=[import-ver]"

class Marks {
    constructor(option) {
        this.#option = { ...this.#option, ...option }
        if (option) {
            this.component = this.#option.component; //在标签里面获取部件对象，执行表达式时需要使用
            this.#AddColumnsToData();
            this.#CreateMark();
        }
    }

    #option = {
        column: undefined,  //【必须】需要创建标签的列信息
        view: undefined,    //【必须】视图信息
        data: {},    //【可选】标签的数据，如果不指定，也可以调用data属性传入
        component: undefined,//【必须】组件对象，在执行表达式时需要使用
        allowSwitchDomain: false,//【可选】是否允许跨圈
        disabled: true,//【可选】没有在视图、列、自定义表达式上调整只读属性时的默认是否只读
        getSelectOption: true,//【可选】选项标签是否请求下拉选项值
        columnsCustomAttribute: undefined,//【可选】表达式中配置的列自定义属性,注意是当前视图的所有自定义属性，不是当前列的自定义属性
        container: undefined,//【可选】放标签容器，如果不传，则需要通过类的mark属性获取标签，如果传入，则会自动加入到容器中,注意是js对象
        upLoadFile: true,//【可选】文件类型是否在文件发生变化时自动上传文件，单记录需要保存时才上传
        completionData: true,//[可选]是否自动根据视图补充数据，同一条数据只需要补充一次，比如表格的tr
        onChange: undefined,//【可选】手动触发标签值改变时的回调函数
        onValueChange: undefined,//【可选】被动触发标签值改变时的回调函数
    }
    #mark = undefined; //标签
    #cacheSelectValueAndName = {};// //缓存下拉选项值和名称,如果值没有改变，则不改变数据中的_Name

    /**
     * 获取标签对象
     */
    get mark() {
        return this.#mark;
    }

    /**
     * 设置标签数据
     * @param {object} value 标签数据
     */
    set data(value) {
        this.#option.data = value;
        this.#SetValue();
    }

    /**
     * 获取标签数据
     */
    get data() {
        return this.#option.data;
    }

    /**
     * 补全数据结构，可能会有列相互依赖设置默认值的情况，比如A列的默认值是基于B列的值来计算，而B列的值也是表达式
     */
    #AddColumnsToData() {
        if (this.#option.completionData === false || this.#option.view.hasCustomValue === false) {
            //缓存选项的值和名称
            if (this.#option.column?.data_use_type_id == publicConstVar.数据类型.视图选项 || this.#option.column?.data_use_type_id == publicConstVar.数据类型.明细简单选项 || this.#option.column?.data_use_type_id == publicConstVar.数据类型.弹出选项) {
                this.#cacheSelectValueAndName[this.#option.column.owner_resource_type_rel_id] = {
                    value: this.#option.data[this.#option.column.owner_resource_type_rel_id],
                    name: this.#option.data[this.#option.column.owner_resource_type_rel_id + "_Name"],
                };
            }
            return
        };
        let hasCustomValue = false;//在视图上打标，是否有自定义值，如果没有则不需要补充数据
        this.#option.view.view_columns.forEach(column => {
            let columnCustomAttributeValue;
            let columnCustomAttribute;
            //自定义属性中的值
            if (this.#option.columnsCustomAttribute && this.#option.columnsCustomAttribute.length > 0) {
                columnCustomAttribute = this.#option.columnsCustomAttribute.find(m => m.属性ID == column.owner_resource_type_rel_id);
                if (columnCustomAttribute) {
                    if (columnCustomAttribute.hasOwnProperty("值")) {
                        hasCustomValue = true;//在视图上打标，是否有自定义值，如果没有则不需要补充数据
                        columnCustomAttributeValue = columnCustomAttribute.值;
                    }
                }
            }

            if (columnCustomAttributeValue !== undefined) {
                this.#option.data[column.owner_resource_type_rel_id] = columnCustomAttributeValue;
            } else {
                //赋值表达式中的值
                let defaultValueTiming = "";
                let defaultValueExpression = "";
                if (column.column_label_html.indexOf("data-setvalue-timing") > -1) {
                    if (column.defaultValueTiming) {
                        defaultValueTiming = column.defaultValueTiming;
                    } else {
                        defaultValueTiming = column.column_label_html.match(/data-setvalue-timing='([^']*)'/);
                        if (defaultValueTiming && defaultValueTiming.length > 0) {
                            defaultValueTiming = defaultValueTiming[1];
                            //缓存到是视图置信息上，避免反复取，因为正则表达式很慢
                            column.defaultValueTiming = defaultValueTiming;
                        }
                    }
                }
                if (column.column_label_html.indexOf("data-setvalue") > -1) {
                    if (column.defaultValueExpression) {
                        defaultValueExpression = column.defaultValueExpression;
                    } else {
                        defaultValueExpression = column.column_label_html.match(/data-setvalue='([^']*)'/);
                        if (defaultValueExpression && defaultValueExpression.length > 0) {
                            defaultValueExpression = defaultValueExpression[1];
                            //缓存到是视图置信息上，避免反复取，因为正则表达式很慢
                            column.defaultValueExpression = defaultValueExpression;
                        }
                    }
                }
                if (defaultValueTiming && defaultValueExpression) {
                    hasCustomValue = true;//在视图上打标，是否有自定义值，如果没有则不需要补充数据
                    if ((this.#option.data.save_sign == 0 && defaultValueTiming == "数据新增时") || defaultValueTiming == "加载时") {
                        let defaultValue;
                        //复合类型中的表达式解析，复合类型表达式是json格式，且key中的值为每个组成元素的赋值表达式，所以需要逐节点解析
                        if (column.data_base_type_id === publicConstVar.数据基类.复合) {
                            let expInfo = JSON.parse(defaultValueExpression);
                            for (let key in expInfo) {
                                const subValue = OperationExec.Expression(expInfo[key], this.#option.component, this.#option.data);
                                expInfo[key] = subValue;
                            }
                            defaultValue = expInfo;
                        } else {
                            defaultValue = OperationExec.Expression(defaultValueExpression, this.#option.component, this.#option.data);
                        }
                        this.#option.data[column.owner_resource_type_rel_id] = defaultValue;
                    }
                }
            }

            //缓存选项的值和名称
            if (column.data_use_type_id == publicConstVar.数据类型.视图选项 || column.data_use_type_id == publicConstVar.数据类型.明细简单选项 || column.data_use_type_id == publicConstVar.数据类型.弹出选项) {
                this.#cacheSelectValueAndName[column.owner_resource_type_rel_id] = {
                    value: this.#option.data[column.owner_resource_type_rel_id],
                    name: this.#option.data[column.owner_resource_type_rel_id + "_Name"],
                };
            }

        });
        this.#option.view.hasCustomValue = hasCustomValue;//在视图上打标，是否有自定义值，如果没有则不需要补充数据
    }

    /**
     * 创建标签
     */
    #CreateMark() {
        const _this = this;
        if (!this.#option.column) return;
        //创建标签
        let container;
        container = document.createElement("div");
        container.innerHTML = this.#option.column.column_label_html;
        this.#mark = container.firstElementChild;
        this.#mark.classObj = this;

        //显示名称
        if (this.#option.column.column_display_name_exp) {
            const column_display_name = Expression.ExecuteViewColumnExpression(this.#option.column.column_display_name_exp, this.#option.view, this.#option.column.owner_resource_type_rel_id);
            this.#mark.setAttribute("data-showname", column_display_name);
        }

        //给复合属性打标，以便后续识别
        if (this.#option.column.data_base_type_id == publicConstVar.数据基类.复合) {
            this.#mark.setAttribute("data-combined", true);
        }


        //将标签加入容器，写在事件注册之前，避免标签加载到dom树时触发valuechange事件
        if (this.#option.container) {
            this.#option.container.appendChild(this.#mark);
        }


        //修改值时更新到数据中
        this.#mark.addEventListener("change", function (e) {
            if (e.target.getAttribute("data-combined") == "true") {
                const combinedValue = e.target.value;
                if (combinedValue) {
                    for (let key in combinedValue) {
                        if (key === _this.#option.column.owner_resource_type_rel_id) {
                            _this.#option.data[key] = combinedValue;
                        } else {
                            _this.#option.data[key] = combinedValue[key];
                        }
                    }
                } else {
                    _this.#option.data[_this.#option.column.owner_resource_type_rel_id] = "";
                }
            } else {
                if (_this.#option.column?.data_base_type_id == publicConstVar.数据基类.文件 && _this.#option.upLoadFile == true) {    //文件类型特殊处理
                    _this.#option.data[_this.#option.column.owner_resource_type_rel_id] = _this.UpdateFile(_this.#option.data[_this.#option.column.owner_resource_type_rel_id], e.target.value);
                } else {
                    if (_this.#option.column?.data_use_type_id == publicConstVar.数据类型.明细简单选项) {
                        //明细简单选项的value取出来是一个json字符串，需要拆解
                        let value = e.target.value;
                        if (value) {
                            value = JSON.parse(value);
                            for (let key in value) {
                                _this.#option.data[_this.#option.column.owner_resource_type_rel_id] = key;
                            }
                        }
                    } else {
                        _this.#option.data[_this.#option.column.owner_resource_type_rel_id] = e.target.value;
                    }
                }
            }
            if (_this.#option.column?.data_use_type_id == publicConstVar.数据类型.视图选项 || _this.#option.column?.data_use_type_id == publicConstVar.数据类型.明细简单选项 || _this.#option.column?.data_use_type_id == publicConstVar.数据类型.弹出选项) {
                //补救措施：因为赋值之前会清空之前的值，在标签中清空值会同时清空text,此时触发事件，会清空text，所以只读下不清空text
                const disabled = e.target.hasAttribute("disabled") || e.target.hasAttribute("disabled");
                if (!disabled) {
                    _this.#option.data[_this.#option.column.owner_resource_type_rel_id + "_Name"] = e.target.text;
                }
            }

            if (_this.#option.onChange) {
                _this.#option.onChange(e);
            }
        })

        //处理标签默认值，将默认值设置到表格数据中
        this.#mark.addEventListener(
            "valuechange",
            (e) => {
                if (e.target.getAttribute("data-combined") == "true") {
                    const combinedValue = e.target.value;
                    if (combinedValue) {
                        for (let key in combinedValue) {
                            if (key === _this.#option.column.owner_resource_type_rel_id) {
                                _this.#option.data[key] = combinedValue;
                            } else {
                                _this.#option.data[key] = combinedValue[key];
                            }
                        }
                    } else {
                        _this.#option.data[_this.#option.column.owner_resource_type_rel_id] = "";
                    }
                } else {
                    if (_this.#option.column?.data_use_type_id == publicConstVar.数据类型.明细简单选项) {
                        //明细简单选项的value取出来是一个json字符串，需要拆解
                        let value = e.target.value;
                        if (value) {
                            value = JSON.parse(value);
                            for (let key in value) {
                                _this.#option.data[_this.#option.column.owner_resource_type_rel_id] = key;
                            }
                        }
                    } else {
                        _this.#option.data[_this.#option.column.owner_resource_type_rel_id] = e.target.value;
                    }
                }
                if (_this.#option.column?.data_use_type_id == publicConstVar.数据类型.视图选项 || _this.#option.column?.data_use_type_id == publicConstVar.数据类型.明细简单选项 || _this.#option.column?.data_use_type_id == publicConstVar.数据类型.弹出选项) {
                    //补救措施：因为赋值之前会清空之前的值，在标签中清空值会同时清空text,此时触发事件，会清空text，所以只读下不清空text
                    const disabled = e.target.hasAttribute("disabled") || e.target.hasAttribute("disabled");
                    if (!disabled) {
                        if (this.#cacheSelectValueAndName[_this.#option.column.owner_resource_type_rel_id].value === _this.#option.data[_this.#option.column.owner_resource_type_rel_id]) {
                            _this.#option.data[_this.#option.column.owner_resource_type_rel_id + "_Name"] = _this.#cacheSelectValueAndName[_this.#option.column.owner_resource_type_rel_id].name;
                        } else {
                            _this.#option.data[_this.#option.column.owner_resource_type_rel_id + "_Name"] = e.target.text;
                        }
                    }
                }
                if (_this.#option.onValueChange) {
                    _this.#option.onValueChange(e);
                }
            },
            false,
        );

        this.#ChangeMarkState();
    }

    /**
     * 处理标签的禁用状态和只读状态以及赋值等，因为标签有可能时在创建之后再赋值，此时标签的表达式需要根据新的值来进行计算
     */
    #ChangeMarkState() {
        let disabled = this.#option.disabled;

        //视图属性上设置的只读
        if (this.mark.hasAttribute("disabled")) {
            disabled = true;
        }

        //标签上的只读表达式
        const readonlyExp = this.#mark.getAttribute("data-readonly-exp");
        if (readonlyExp && this.#option.disabled != true) {
            disabled = OperationExec.Expression(readonlyExp, this.#option.component, this.#option.data);
        }

        let filter = "";
        let blnGetOptionValue = false;
        if (this.#option.column.data_use_type_id === publicConstVar.数据类型.视图选项 || this.#option.column.data_use_type_id === publicConstVar.数据类型.明细简单选项 || this.#option.column.data_use_type_id === publicConstVar.数据类型.弹出选项) {
            if (!disabled && this.#option.getSelectOption != false) { //只有视图选项才会去查询数据库，其他选项会将选项值设置到属性上，标签内部自动处理
                blnGetOptionValue = true;
            }

            //OpIcon_Id有值，标识是视图选项中的选项明细有图标，并且不管是否是只读都要从明细选项中获取图标，所以需要获取选项值
            if (this.#option.column.OpIcon_Id) {
                blnGetOptionValue = true;
            }

            //只有值，没有文本的需要去查询单条明细值，比如选项设置了表达式赋值时，时无法设置_Name属性的，所以要去查询_Name
            if (this.#option.data[this.#option.column.owner_resource_type_rel_id] && !this.#option.data[this.#option.column.owner_resource_type_rel_id + "_Name"]) {
                blnGetOptionValue = true;
                if (disabled && this.#option.data[this.#option.column.owner_resource_type_rel_id]) {
                    filter = ` || resource_detail_id=${this.#option.data[this.#option.column.owner_resource_type_rel_id]}`;
                }
            }
        }


        //操作中的自定义特性
        let columnCustomAttribute;
        if (this.#option.columnsCustomAttribute && this.#option.columnsCustomAttribute.length > 0) {
            columnCustomAttribute = this.#option.columnsCustomAttribute.find(m => m.属性ID == this.#option.column.owner_resource_type_rel_id);
            if (columnCustomAttribute) {
                if (columnCustomAttribute.hasOwnProperty("是否只读")) {
                    if (columnCustomAttribute.是否只读) blnGetOptionValue = false;
                    disabled = columnCustomAttribute.是否只读;
                }
                if (columnCustomAttribute.hasOwnProperty("是否显示")) {
                    if (columnCustomAttribute.是否显示 != true) blnGetOptionValue = false;
                }
                if (columnCustomAttribute.hasOwnProperty("选项范围")) {
                    const customOptions = columnCustomAttribute.选项范围;
                    customOptions.forEach(customOption => {
                        if (customOption) {
                            filter += ` || resource_detail_id=${customOption}`; //如果设置了选项范围，则忽略查单挑明细的过滤条件
                        }
                    });
                }
                if (columnCustomAttribute.hasOwnProperty("是否必填")) {
                    if (columnCustomAttribute.是否必填 == true) {
                        this.#mark.setAttribute("required", "true");

                    } else {
                        this.#mark.removeAttribute("required");
                    }
                }
            }
        }

        if (blnGetOptionValue && (this.#option.column.data_use_type_id === publicConstVar.数据类型.视图选项 || this.#option.column.data_use_type_id === publicConstVar.数据类型.明细简单选项)) {//选项类型基类ID
            //#region 选项过滤表达式
            // 获取选项匹配过滤结构表达式
            let matchFilter = this.#mark.getAttribute("data-option-filter");
            let initOption = true;
            let blnOnlyResourceDetailId = false;
            if (matchFilter) {
                try {
                    // 获取结构表达式
                    let code = JSON.parse(decodeURIComponent(matchFilter)).code;
                    // 处理UUID_转换为-
                    code = code.replace(/([0-9a-f]{8}(?:_[0-9a-f]{4}){3}_[0-9a-f]{12})/gi, (match) => {
                        return match.replace(/_/g, '-');
                    });
                    // 处理特殊结构
                    code = code.replaceAll("环境变量.d5edfbb5-5697-424b-aa2f-e8f07837691b", HrsSecurity.User().staff_id); //(操作人员)
                    code = code.replaceAll("环境变量.fbaa9166-cf33-446e-840c-6a626fb7148a", new Date().Format("yyyy-MM-dd hh:mm:ss")); //(当前时间)

                    //resource_detail_id 也要排除
                    if (code.indexOf("resource_detail_id") !== -1) {
                        initOption = false;
                        blnOnlyResourceDetailId = true;
                        code = code.replaceAll("组件资源.资源变量.resource_detail_id", this.#option.data.resource_detail_id);
                    };

                    // 替代结构表达式
                    for (let column of this.#option.view.view_columns) {
                        if (code.indexOf("组件资源.资源字段." + column.owner_resource_type_rel_id) !== -1 || code.indexOf("组件资源.资源变量." + column.owner_resource_type_rel_id) !== -1 || code.indexOf("组件资源.资源视图列." + column.owner_resource_type_rel_id) !== -1 || code.indexOf("组件资源.字段." + column.owner_resource_type_rel_id) !== -1) {   //如果选项过滤条件是从视图中来的，那么联动那边会请求选项，这里不再重复请求
                            initOption = false;
                            blnOnlyResourceDetailId = false;
                            break;
                        }
                    }
                    filter = filter + " || " + code;
                } catch {
                    console.error("选项下拉初始化异常:表达式解析错误");
                    filter = "";
                }
            }
            //#endregion

            //简单明细选项需要添加matching
            const matching = [];
            if (this.#option.column.data_use_type_id === publicConstVar.数据类型.明细简单选项) {
                matching.push(
                    {
                        "relId": publicConstVar.其他.明细依赖资源,
                        "compare": "=",
                        "val": this.#option.column.resource_id
                    }
                );
            }

            //初始化选项数据
            if (filter) {
                filter = filter.substring(4);
            }
            if (initOption || blnOnlyResourceDetailId) {
                this.#InitOptionDataNew(this.#option.column, this.#mark, filter, matching, this.#option.allowSwitchDomain);
            }
        }

        //获取视图选项的视图明细信息,需要传递给选项标签
        if ((this.#option.column.data_use_type_id == publicConstVar.数据类型.视图选项 || this.#option.column.data_use_type_id == publicConstVar.数据类型.明细简单选项) && !disabled) {
            this.GetSelectMarkView();
        }

        //当只有resource_detail_id 时，需要初始化选项，当有其他条件时，不请求选项，由属性联动去触发
        if (this.#option.data.resource_detail_id) {
            this.#mark.resource_detail_id = this.#option.data.resource_detail_id;
        }

        if (this.#option.data.hasOwnProperty(this.#option.column.owner_resource_type_rel_id)) {
            //先更新text，再更新value，因为在value赋值时会触发valuechange事件，此事件中会去获取标签的text，如果text更新在value之后，则会获取到之前的text。
            // 非只读时，不更新text，因为标签内部会去更新text，如果非只读去更新了text，那么当value是通过表达得到的，会出现value和text不匹配的问题，因为text不能从表达式来，text还是之前数据中的值。
            const value = this.#option.data[this.#option.column.owner_resource_type_rel_id];
            const text = this.#option.data[this.#option.column.owner_resource_type_rel_id + "_Name"];
            if (disabled && (this.#option.column.data_use_type_id === publicConstVar.数据类型.视图选项 || this.#option.column.data_use_type_id === publicConstVar.数据类型.明细简单选项 || this.#option.column.data_use_type_id === publicConstVar.数据类型.弹出选项)) {
                if (this.#mark.getAttribute("data-combined") !== "true") {//复合标签不用传text
                    this.#mark.text = "";
                }
                if (value || value === 0 || value === false) {
                    if (this.#mark.getAttribute("data-combined") !== "true") {//复合标签不用传text
                        this.#mark.text = text;
                    }
                }
            } else if (this.#option.column.data_use_type_id === publicConstVar.数据类型.明细简单选项) {
                this.#mark.text = text;
            }
            this.#mark.value = null;
            this.#mark.value = value;

            //弹出选项因为没有option，不能根据值去自动取文本，所以必须要传入文本
            if (this.#option.column.data_use_type_id === publicConstVar.数据类型.弹出选项) {
                this.#mark.text = text;
            }

            //补救措施：因为赋值之前会清空之前的值，在标签中清空值会同时清空text,导致只读模式下没有显示值，所以在只读模式下赋值之后还要再赋值一次text
            if (disabled && (this.#option.column.data_use_type_id === publicConstVar.数据类型.视图选项 || this.#option.column.data_use_type_id === publicConstVar.数据类型.明细简单选项 || this.#option.column.data_use_type_id === publicConstVar.数据类型.弹出选项)) {
                if (value || value === 0 || value === false) {
                    if (this.#mark.getAttribute("data-combined") !== "true") {//复合标签不用传text
                        this.#mark.text = text;
                    }
                }
            }
        } else {
            if (this.#option.column.data_use_type_id === publicConstVar.数据类型.视图选项 || this.#option.column.data_use_type_id === publicConstVar.数据类型.明细简单选项 || this.#option.column.data_use_type_id === publicConstVar.数据类型.弹出选项) {
                if (this.#mark.getAttribute("data-combined") !== "true") {//复合标签不用传text
                    this.#mark.text = "";
                }
            }
            this.#mark.value = null;
        }

        if (disabled) {
            this.#mark.setAttribute("disabled", disabled);
        } else {
            this.#mark.removeAttribute("disabled");
        }


        //标签上带的自定义操作
        if (this.#option.view.Opers && this.#option.view.Opers.length > 0 && disabled === true) {
            this.#option.view.Opers.forEach(oper => {
                if (oper.IsLinkOper === true && oper.OperViewColumnId && oper.OperViewColumnId === this.#option.column.column_id) {
                    if (this.mark.value) {
                        this.mark.classList.add("td-custom-operation-link");
                        this.mark.addEventListener("click", (e) => {
                            if (this.mark.hasAttribute("disabled") === true) { //只读状态下才执行操作
                                OperationExec.Call(oper, this.#option.component, this.#option.data);
                            }
                        })
                    }
                }
            });
        }
    }

    /**
     * 注册选项
     * @param {*} columnData 列信息
     * @param {*} select dom对象
     * @param {*} Filter 过滤条件
     * @param {*} matching 匹配条件
     * @param {*} isSwitchDomain 是否跨圈
     * @returns 
     */
    #InitOptionDataNew(columnData, select, Filter, matching, isSwitchDomain) {
        if (!columnData) {
            zlHint.Error("选项下拉初始化异常:未获取到视图列信息", columnData, e);
            return;
        }
        // 设置了关联关系，不查询选项数据
        if (columnData.relation_resource_column || columnData.relation_resource_rel) return;
        const key = columnData.column_id + (Filter ? Filter : "");
        OptionBuffer.LoadOptionByBuffer({
            "key": key,
            "isSwitchDomain": isSwitchDomain,
            "option": {
                "columnId": key,
                "OpView_Id": columnData.OpView_Id,
                "OpView_Data_Source": columnData.OpView_Data_Source,
                "newOption": true,
                "resource_id": columnData.resource_id,
                Filter,
                matching
            }
        }, function (optionDatas) {
            try {
                if (optionDatas) {
                    if (!select) {
                        return;
                    }
                    select.option_value(optionDatas);
                }
            } catch (e) {
                zlHint.Error("选项下拉初始化异常 ", columnData, e);
            }
        }, false, guid());
    }

    /**
     * 给标签赋值
     */
    #SetValue() {
        this.#AddColumnsToData();   //给标签赋值时，也需要去处理默认值这些
        this.#ChangeMarkState();
    }

    /**
     * 更新文件类型中的文件，如果没有则上传，如果是更新这先删除再上传
     * @param {*} dataValue 数据中文件信息
     * @param {*} newValue 标签中获取的新的文件信息
     * @returns 
     */
    UpdateFile(dataValue, newValue) {
        let saveFileRsData = [];
        //#region 删除不存在的文件（删除的文件）
        if (dataValue && newValue && newValue.length > 0) {
            if (typeof dataValue == "string") dataValue = JSON.parse(dataValue);
            if (typeof newValue == "string") newValue = JSON.parse(newValue);
            for (let i = 0; i < dataValue.length; i++) {
                if (dataValue[i].id) {
                    const findFile = newValue.find(m => m.id === dataValue[i].id);
                    if (!findFile) {
                        // this.DeleteFile(dataValue[i].id, dataValue[i].file_path);
                        dataValue[i].SaveSign = 2;
                        saveFileRsData.push(dataValue[i]);
                    } else {
                        //修改了文件名称
                        if (dataValue[i].file_name != findFile.file_name) {
                            dataValue[i].file_name = findFile.file_name;
                        }
                        dataValue[i].SaveSign = 1;
                        saveFileRsData.push(dataValue[i]);
                    }
                }
            };
        } else if (dataValue) {//有旧内容没有新内容表示删除了图片
            if (typeof dataValue == "string") dataValue = JSON.parse(dataValue);
            for (let i = 0; i < dataValue.length; i++) {
                if (dataValue[i].id) {
                    // this.DeleteFile(dataValue[i].id, dataValue[i].file_path);
                    dataValue[i].SaveSign = 2;
                    saveFileRsData.push(dataValue[i]);
                }
            }
        }
        //#endregion

        //#region 上传新文件
        //获取文件类型
        const fileTypeList = FileApi.GetDocTypeListSync();
        //没有文件ID的文件才是新增的文件
        if (newValue) {
            if (typeof newValue == "string") newValue = JSON.parse(newValue);
            const newFile = newValue.filter(m => !m.id);
            if (newFile && newFile.length > 0) {
                for (let i = 0; i < newFile.length; i++) {
                    const fileValue = newFile[i];
                    if (fileValue.file_data && fileValue.file_data.toString() != "{}") {
                        const oneFileRsData = FileApi.AddFileSync(fileValue.file_data);
                        if (oneFileRsData.Success === true) {
                            let filetType = "";
                            const findFileType = fileTypeList.find(m => m[publicConstVar.其他.文件类型列ID] == fileValue.file_type);
                            if (!findFileType) {
                                throw new Error("文件类型不存在");
                            }
                            filetType = findFileType.resource_detail_id;
                            saveFileRsData.push({
                                id: oneFileRsData.Data.fileId,
                                file_name: fileValue.file_name,
                                fullPath: oneFileRsData.Data.fullPath,
                                file_type_id: filetType,
                                file_path: oneFileRsData.Data.storageTag,
                                storage_location_id: oneFileRsData.Data.storageId,
                                SaveSign: 0
                            });
                        } else {
                            console.error("上传文件失败，" + oneFileRsData.Msg);
                        }
                    }
                };
            }
        }
        //#endregion
        return saveFileRsData;
    }

    /**
     * 删除文件
     * @param {*} fileId 文件ID
     * @param {*} storageTag 文件标识号
     */
    DeleteFile(fileId, storageTag) {
        FileApi.DeleteFile(fileId, storageTag);
    }

    /**
     * 重新获取下拉选项数据
     * @param {*} column 
     * @param {*} select 
     * @param {*} filter 
     */
    ReGetSelectOptionData() {
        if ((this.#option.column.data_use_type_id == publicConstVar.数据类型.视图选项 || this.#option.column.data_use_type_id == publicConstVar.数据类型.明细简单选项) && this.#option.column.show_tag) {//选项类型基类ID
            //#region 选项过滤表达式
            let filter = "";
            // 获取选项匹配过滤结构表达式
            let matchFilter = this.#mark.getAttribute("data-option-filter");
            let initOption = true;
            let blnOnlyResourceDetailId = false;
            if (matchFilter) {
                try {
                    // 获取结构表达式
                    let code = JSON.parse(decodeURIComponent(matchFilter)).code;
                    // 处理UUID_转换为-
                    code = code.replace(/\b[0-9a-f]{8}(?:_[0-9a-f]{4}){3}_[0-9a-f]{12}\b/gi, (match) => {
                        return match.replace(/_/g, '-');
                    });
                    // 处理特殊结构
                    code = code.replaceAll("环境变量.d5edfbb5-5697-424b-aa2f-e8f07837691b", HrsSecurity.User().staff_id); //(操作人员)
                    code = code.replaceAll("环境变量.fbaa9166-cf33-446e-840c-6a626fb7148a", new Date().Format("yyyy-MM-dd hh:mm:ss")); //(当前时间)

                    //当只有resource_detail_id 时，需要初始化选项，当有其他条件时，不请求选项，由属性联动去触发
                    if (code.indexOf("resource_detail_id") !== -1) {
                        initOption = false;
                        blnOnlyResourceDetailId = true;
                        code = code.replaceAll("组件资源.资源变量.resource_detail_id", this.#option.data.resource_detail_id);
                    };

                    for (let column of this.#option.view.view_columns) {
                        if (code.indexOf("组件资源.资源字段." + column.owner_resource_type_rel_id) !== -1 || code.indexOf("组件资源.资源变量." + column.owner_resource_type_rel_id) !== -1 || code.indexOf("组件资源.资源视图列." + column.owner_resource_type_rel_id) !== -1 || code.indexOf("组件资源.字段." + column.owner_resource_type_rel_id) !== -1) {   //如果选项过滤条件是从视图中来的，那么联动那边会请求选项，这里不再重复请求
                            initOption = false;
                            blnOnlyResourceDetailId = false;
                            break;
                        }
                    }
                    filter = code;
                } catch {
                    console.error("选项下拉初始化异常:表达式解析错误");
                    filter = "";
                }
            }
            //#endregion

            //简单明细选项需要添加matching
            const matching = [];
            if (this.#option.column.data_use_type_id === publicConstVar.数据类型.明细简单选项) {
                matching.push(
                    {
                        "relId": publicConstVar.其他.明细依赖资源,
                        "compare": "=",
                        "val": this.#option.column.resource_id
                    }
                );
            }
            this.GetSelectMarkView();
            if (initOption || blnOnlyResourceDetailId) {
                this.#InitOptionDataNew(this.#option.column, this.#mark, filter, matching, this.#option.allowSwitchDomain);
            }
        }
    }

    /**
     * 获取选项属性的视图信息
     */
    GetSelectMarkView() {
        const viewId = this.#mark.getAttribute("data-option-view");
        if (!viewId) {
            //显示名称
            let column_display_name = this.#option.column.column_display_name;
            if (this.#option.column.column_display_name_exp) {
                column_display_name = Expression.ExecuteViewColumnExpression(this.#option.column.column_display_name_exp, this.#option.view, this.#option.column.owner_resource_type_rel_id);
            }
            if (this.#option.column.data_use_type_id == publicConstVar.数据类型.视图选项) {
                console.error(`视图选项【${column_display_name}】必须要有【data-option-view】属性，否则无法加载选项数据。当前部件视图ID【${this.#option.view.view_id}】视图名称【${this.#option.view.view_name}】`);
            } else if (this.#option.column.data_use_type_id == publicConstVar.数据类型.明细简单选项) {
                console.error(`明细简单选项【${column_display_name}】必须要有【data-option-view】属性，否则无法加载选项数据。当前部件视图ID【${this.#option.view.view_id}】视图名称【${this.#option.view.view_name}】`);
            }
        } else {
            const udsCodeId = this.#mark.getAttribute("data-option-source");
            const viewInfo = webapi.GetResourceViewDataForSetUp(viewId, "", "", "", udsCodeId);
            this.#mark.view = viewInfo;
        }
    }
}

export { Marks }