//@ sourceURL=/HrsLabel/HrsSelectView.js;
class HrsSelectView extends ZLElement {
    constructor() {
        super();
        this.#labelGuid = guid(); // 每个实例的唯一标识
    }
    get depend() {
        return ["devexpress"];
    }

    HRS_GUID = {
        RES_NAME_PROP: "9c868ff1-7c12-0cdc-1490-86666d80841b",//名称属性模板
        SORT_ASC: "升序"
    }

    #labelGuid;
    #optionStyle;

    #ready = false;
    #firstShow = false;
    #dontBlur = false;
    #dontSelectionChanged = false;
    #dontValueChange = false;

    #inputInterval;
    #lastInputTime;
    #lastInputValue;
    #lastSearchText;
    #lastWidth;
    #lastHeight;

    #value;
    #text;
    #textIcon;
    #optionValue = [];//选项值域明细

    #view;//视图定义数据
    #nameCol;//视图名称列
    #columns = [];//Dx表格列
    #dataSource = [];//Dx数据源：自行实现的过滤后的数据

    #virtualSortField;  //虚拟排序字段

    //卸载
    disconnectedCallback() {
        this.#ready = false;

        if (this.dxTable) {
            if (window.DevExpress && DevExpress.ui.dxDataGrid.getInstance(this.dxTable)) {
                //在layer关闭弹出层时执行销毁会出错，所以要判断是否存在元素
                if (document.childElementCount > 0) $(this.dxTable).dxDataGrid("instance").dispose();
            }

            //移除事件注册
            $(document).off("mousedown." + this.#labelGuid);
        }
    }

    //加载
    //表格中会重复触发connectedCallback/disconnectedCallback事件
    connectedCallback() {
        if (!this.#ready) {
            if (this.input) {
                this.#ready = true;
                return;
            }
            //统一类
            this.classList.add("hrs-select");

            //里面this.#ready = true
            this.#ResetElement(true);

            //todo：测试用
            //this.#LoadResDetailData();
        }

    }

    //重新构建标签内容
    #ResetElement(init) {
        //选项样式：下拉选择、弹出选择、平铺选择、滑动选择
        this.#optionStyle = this.getAttribute("data-option-style");
        if (this.#optionStyle == null) {
            this.setAttribute("data-option-style", "下拉选择");//为了样式
            this.#optionStyle = "下拉选择";
        }

        //读取视图定义数据
        this.#LoadViewDefineData();

        //重新构建标签内容
        if (this.dxTable && window.DevExpress && DevExpress.ui.dxDataGrid.getInstance(this.dxTable)) {
            $(this.dxTable).dxDataGrid("instance").dispose();
        }
        this.innerHTML = "";
        this.input = undefined;
        this.btnPopup = undefined;
        this.btnClear = undefined;
        this.dxTable = undefined;
        this.valueContent = undefined;

        if (this.#optionStyle == "下拉选择") {
            this.#ResetElementDropDown();
        } else if (this.#optionStyle == "平铺选择") {
            this.#ResetElementFlat();
        }
        this.#ready = true;

        //获取标签原始值
        if (init) {
            if (this.hasAttribute("value") && this.getAttribute("value") != "") {//只有属性名与值为""一样
                this.#value = this.getAttribute("value");
            }
            if (this.hasAttribute("text") && this.getAttribute("text") != "") {
                this.#text = this.getAttribute("text");
            }
        } else {
            //保持现有值不变
        }

        //遍历并设置属性
        for (let i = 0; i < this.attributes.length; i++) {
            let attr = this.attributes[i];

            //排开赋值及涉及支持切换的属性
            if (!["value", "text", "disabled", "data-option-style", "multiple", "data-option-view"].includes(attr.name)) {
                this.#SetAttribute(attr.name, attr.value);
            }
        }

        //设置标签值
        let tempText = this.#text;
        let tempTextIcon = this.#textIcon;
        if (this.#value || this.#value === 0 || this.#value === "0") {
            let value = this.#value;
            this.#value = null;
            this.value = value;//执行时会触发对this.#value赋值
        }
        if (tempText) this.#text = tempText;//重置赋值时强制保留原显示文本，可能值域被切换了
        if (tempTextIcon) this.#textIcon = tempTextIcon;//重置赋值时强制保留原显示文本，可能值域被切换了

        let disabled = this.hasAttribute("disabled");

        if (this.#text || this.#text === 0 || this.#text === "0") {
            let text = this.#text;
            this.#text = null;
            this.text = text;//执行时会触发对this.#text赋值
        }

        if (this.#view) {
            let view = this.#view;
            this.#view = null;
            this.view = view;//执行时会触发对this.#view赋值
        }
        //if (disabled && this.#textIcon) {
        //    let textIcon = this.#textIcon;
        //    this.#textIcon = null;
        //    this.textIcon = textIcon;//执行时会触发对this.#textIcon赋值
        //}


    }

    //重新构建标签内容-平铺选择
    #ResetElementFlat() {
        //是否禁用
        let disabled = this.hasAttribute("disabled");
        let isVertical = this.hasAttribute("data-option-vertical") && this.getAttribute("data-option-vertical").toString().toLowerCase() == "true";
        //是否多选
        let multiple = !(!this.hasAttribute("multiple") || this.getAttribute("multiple").toString().toLowerCase() == "false");

        if (disabled) {
            this.innerHTML = `<div></div>`;
            this.input = this.querySelector("div");
            this.valueContent = this.querySelector("div");
        } else {
            let html = "";
            let iconCol = this.getAttribute("data-option-svg");
            if (this.#optionValue) {
                for (let i = 0; i < Math.min(this.#optionValue.length, 50); i++) {
                    html += `<label ${iconCol ? `class="tag-lab"` : ""}><input type="${multiple ? "checkbox" : "radio"}" name="op_${this.#labelGuid}" id="op_${this.#optionValue[i].resource_detail_id}"
                            value="${this.#optionValue[i].resource_detail_id}">${iconCol ? `<div class="tag-svg">${this.#optionValue[i][iconCol]}</div>` : this.#GetSelectItemName(this.#optionValue[i])
                        }</label >`;
                };
            } else {
                html += `<label><input type="${multiple ? "checkbox" : "radio"}" name="op_${this.#labelGuid}"></label>`;
            }
            this.innerHTML = html;
            let inputs = this.querySelectorAll("input");
            this.input = inputs[0];//记录第一个
            if (isVertical) this.classList.add("hrs-select-vertical");//垂直排列
            //选择事件
            inputs.forEach(input => {
                $(input).on("click", (e) => {
                    //如果当前选中的radio和上次选中的radio相同，则取消选中
                    if (e.target.type == "radio" && e.target.value == this.#value) {
                        e.target.checked = false;
                    }

                    //值变更
                    let arrValue = [];
                    let inputsChecked = this.querySelectorAll("input:checked");
                    inputsChecked.forEach(i => { arrValue.push(i.value); });

                    this.#dontValueChange = true;
                    this.value = arrValue.join(",");
                    this.#dontValueChange = false;

                    e.stopPropagation();
                    this.E_Change();
                });

                $(input).on("change", (e) => { e.stopPropagation(); }); //阻止事件冒泡，避免触发当前元素的change事件
            });

        }
    }

    //重新构建标签内容-下拉选择
    #ResetElementDropDown() {
        //是否禁用
        let disabled = this.hasAttribute("disabled");

        //重新构建标签内容
        if (disabled) {
            this.innerHTML = `<div></div>`;
            this.input = this.querySelector("div");
            this.valueContent = this.querySelector("div");
        } else {
            //placeholder缺省有个空格是为了匹配:placeholder-shown伪类
            //注意dom顺序：清除按钮在input后面
            this.innerHTML = `<div class="dx-table-base"></div>
                                <div class="value-content"></div>
                                <input type="text" placeholder="">
                                <div class="btn-clear"></div>
                                <div class="btn-popup"></div>`;
            //input改为检索框
            this.input = this.querySelector("input[type='text']");
            this.btnPopup = this.querySelector(".btn-popup");
            this.btnClear = this.querySelector(".btn-clear");
            this.dxTable = this.querySelector(".dx-table-base");
            this.valueContent = this.querySelector(".value-content");

            //注册全局事件
            $(document).on("mousedown." + this.#labelGuid, this.#MouseDownEvent.bind(this));

            //监听内部的change和valuechange事件,阻止事件冒泡，避免触发当前元素的change事件
            $(this.input).on("change", (e) => { e.stopPropagation(); });

            $(this.dxTable).on("change", (e) => { e.stopPropagation(); });
            $(this.dxTable).on("valuechange", (e) => { e.stopPropagation(); });

            $(this).on("valuechange", (e) => {
                if (e.target != e.currentTarget) {
                    // •    阻止事件冒泡到父元素。
                    // •	阻止当前元素上其他事件监听器的执行。
                    e.stopImmediatePropagation();
                }
            });
            //其他内部事件注册
            $(this.btnClear).on("click", (e) => {
                if (!this.valueContent.innerHTML) return;
                this.input.value = "";

                this.#dontValueChange = true;
                this.value = "";
                this.text = "";
                this.#dontValueChange = false;

                //触发change事件
                this.E_Change();

                this.input.focus();
                this.input.placeholder = this.getAttribute("placeholder") ?? " ";

                //刷新显示下拉选择器：如果显示起的
                if (!$(this.dxTable).is(":hidden")) {
                    this.#RefrehDropDownbyInput();
                }
            });


            $(this.input).on("blur", (e) => {
                if (this.input.type != "text") return;

                //因光标跳转才处理(标签内点击进行屏蔽)
                if (this.#dontBlur) {
                    this.#dontBlur = false;
                    return;
                }

                //如果修改了文本则恢复
                //this.#RestoreInputText();

                //关闭输入监测
                clearInterval(this.#inputInterval);
            });

            $(this.input).on("focus", (e) => {
                if (this.input.type != "text") return;

                //开启输入监测
                this.#inputInterval = setInterval(() => {
                    if (this.#lastInputTime && new Date() - this.#lastInputTime > 300) {
                        //trim判断是因为中文输入切换时可能有临时空格
                        if (!this.#lastInputValue || this.input.value.trim() != this.#lastInputValue.trim()) {
                            this.#lastInputTime = undefined;
                            this.#lastInputValue = this.input.value;

                            //匹配并显示或刷新显示下拉选择器：清空时未显示则不弹出
                            if (!(this.input.value == "" && $(this.dxTable).is(":hidden"))) {
                                this.#RefrehDropDownbyInput();
                            }
                        }
                    } else {
                        this.#lastInputValue = undefined;
                    }
                }, 10);
            });

            //输入响应：keypress在中文输入时不会响应
            $(this.input).on("input", (e) => {
                this.#lastInputTime = new Date();
            });

            $(this.input).on("keydown", (e) => {
                if (this.input.type != "text" || !this.dxTable) return;

                //下拉选择器隐藏时
                if ($(this.dxTable).is(":hidden")) {
                    //回车或tab向后跳转
                    if (e.keyCode == 13 || e.keyCode == 9) {
                        //必填时没有输入阻止冒泡响应向后跳转
                        if (!e.target.value && this.hasAttribute("required")) {
                            e.preventDefault();
                            e.stopPropagation();
                        }
                        //由zlhrspublic(#RegisterEvents)中定义的全局事件响应跳转到下一个
                    }
                    //空格弹出
                    else if (e.keyCode == 32) {
                        this.btnPopup.click();
                        e.preventDefault();
                        e.stopPropagation();
                    }
                }
                //下拉选择器显示时
                else {
                    //按ESC时隐藏表格
                    if (e.keyCode == 27) {
                        this.dxTable.style.display = "none";
                        e.preventDefault();
                        e.stopPropagation();
                    }
                    //空格隐藏表格或多选切换选择
                    else if (e.keyCode == 32) {
                        let multiple = !(!this.hasAttribute("multiple") || this.getAttribute("multiple").toString().toLowerCase() == "false");
                        if (multiple) {
                            this.#SelectPendingRow(true);
                        } else {
                            this.dxTable.style.display = "none";
                        }
                        e.preventDefault();
                        e.stopPropagation();
                    }
                    //上下键时，选中上一行或下一行
                    else if (e.keyCode == 38) {
                        this.#MovePendingSelectRow(-1);

                        e.preventDefault();
                        e.stopPropagation();
                    }
                    else if (e.keyCode == 40) {
                        this.#MovePendingSelectRow(1);

                        e.preventDefault();
                        e.stopPropagation();
                    }
                    //按回车时，选中待选行并隐藏
                    else if (e.keyCode == 13) {
                        this.#SelectPendingRow(false);
                        this.dxTable.style.display = "none";
                        e.preventDefault();
                        e.stopPropagation();
                    }
                }
            });

            //设置输入框的点击事件
            $(this.input).on("click", (e) => {
                if (this.input.type != "text") return;

                if (this.dxTable && this.dxTable.style.display == "block") {
                    //当前显示则隐藏
                    this.dxTable.style.display = "none";
                } else {
                    //无选择文本时则显示
                    if (this.input.selectionEnd == this.input.selectionStart) {
                        this.btnPopup.click();
                        e.stopPropagation();
                    }
                }
            });
            //选择值区域点击事件
            $(this.valueContent).on("click", (e) => {
                if (this.input.type != "text") return;

                if (this.dxTable && this.dxTable.style.display == "block") {
                    //当前显示则隐藏
                    this.dxTable.style.display = "none";
                } else {
                    //无选择文本时则显示
                    if (this.input.selectionEnd == this.input.selectionStart) {
                        this.btnPopup.click();
                        e.stopPropagation();
                    }
                }
            });

            //设置按钮的点击事件
            $(this.btnPopup).on("click", (e) => {
                //当前显示则隐藏
                if (this.dxTable && this.dxTable.style.display == "block") {
                    this.dxTable.style.display = "none";
                    this.input.focus();
                    return;
                }

                //显示下拉选择器
                this.#RefrehDropDownbyInput();

            });

        }

    }

    //读取视图数据并设置
    //#LoadResDetailData() {
    //    if (this.#view) {
    //        let jsonIn = {
    //            source: this.#view.source,
    //            resTypeId: this.#view.view_type_id,
    //            viewId: this.#view.view_id
    //        }
    //        let ret = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify(jsonIn));
    //        if (ret.Success) {
    //            this.option_value(ret.Data);
    //        }
    //    }
    //}

    //读取视图定义数据
    #LoadViewDefineData(viewData) {
        //跟disabled和data-option-style属性相关
        let disabled = this.hasAttribute("disabled");
        if (viewData) {
            this.#view = viewData;
            this.#nameCol = this.#view.view_columns.find((col) => col.column_prop_id == this.HRS_GUID.RES_NAME_PROP);
        }

        //只读时根据是否强制加载选项值域
        //this.#view = undefined;
        //this.#nameCol = undefined;

        //if (!disabled) {
        //    let viewId = this.getAttribute("data-option-view");
        //    if (viewId) {
        //        this.#view = PublicBaseHelper.GetResourceViewDataForSetUp(viewId, null, this.getAttribute("data-option-source"));
        //    }
        //    if (this.#view) {
        //        //从视图获取名称列：不一定可见
        //        this.#nameCol = this.#view.view_columns.find(col => col.column_prop_id == this.HRS_GUID.RES_NAME_PROP);
        //    }
        //}

        //下拉及弹出从视图获取dx表格显示列
        this.#columns = [];
        if (this.#optionStyle == "下拉选择" || this.#optionStyle == "弹出选择") {
            if (!disabled && this.#view) {
                $.map(this.#view.view_columns.filter(col => col.col_type === "1"), col => {
                    if (col.show_tag === false && !col.column_sort_order) return;
                    let dataType = col.data_use_type_id;
                    // fad0a247-7b65-cb52-f666-7a42a94115e1 视图选项
                    let dataField = col.owner_resource_type_rel_id + (dataType == "fad0a247-7b65-cb52-f666-7a42a94115e1" ? "_Name" : "");
                    let result = this.#columns.find(c => c.dataField == dataField);
                    if (!result) {
                        let colData = {
                            dataField: dataField,
                            caption: col.column_display_name,
                            Item: col,//列原始数据
                            visible: col.show_tag
                        }
                        if (col.column_sort_order) {
                            if (col.column_sort_order == this.HRS_GUID.SORT_ASC) {
                                colData.sortOrder = "asc";
                            } else {
                                colData.sortOrder = "desc";
                            }
                            colData.sortIndex = Number(col.column_sort_priority) + 1;
                        }

                        this.#columns.push(colData);
                    }
                });
                //添加一列虚拟列，用来标记已选行，进行排序
                let dataField = uuid();
                this.#virtualSortField = dataField;
                let col = {
                    "column_id": '',
                    "column_pid": null,
                    "column_sno": 99,
                    "column_source": "虚拟属性",
                    "column_rel_id": null,
                    "column_prop_id": "",
                    "column_prop_name": "",
                    "column_display_name": "虚拟选择排序",
                    "column_display_name_exp": "",
                    "data_use_type_id": "a2a4f88d-6205-030f-0866-1deb79f58dd5",
                    "data_base_type_id": "b4009c86-e597-099b-f74a-8442749747e5",
                    "column_sort_priority": "0",
                    "column_sort_order": "降序",
                    "owner_resource_type_rel_id": dataField,
                    "col_type": "1",
                    "relation_resource_rel": null,
                    "relation_resource_column": null,
                    "OpView_Id": null,
                    "OpIcon_Id": null,
                    "OpView_Data_Source": null,
                    "show_tag": false,
                    "col_combined_attribute_list": [],
                    "view_id": "",
                    "column_label_html": `<hrs-input class='Data' type='text' id='${dataField}' data-column_id='' data-id='${dataField}' data-showname='虚拟选择排序' maxlength='255' data-holdfocus='False' data-unique='false' ></hrs-input>`,
                    "deco_prop": null,
                    "column_prop_remark": null,
                    "comb_res_prop_id": null,
                    "IsDetailed": false,
                    "Now_View_ID": ""
                };
                this.#columns.push({
                    dataField: dataField,
                    caption: col.column_display_name,
                    Item: col,
                    sortOrder: "desc",
                    sortIndex: 0,
                    visible: false // 隐藏虚拟列
                });
            }
        }

    }

    //对指定显示索引行进行选择或反选择
    #RowSelect(rowIndex) {
        if (!this.dxTable) return;

        let dxTable = $(this.dxTable).dxDataGrid("instance");
        let rowKey = dxTable.getKeyByRowIndex(rowIndex);

        let checked = dxTable.getSelectedRowKeys().includes(rowKey);

        if (!checked) {
            dxTable.selectRows([rowKey], true);
        } else {
            dxTable.deselectRows([rowKey]);
        }
    }

    //判断是否标签之外点击
    #MouseDownEvent(e) {
        if (!this.dxTable) return;

        //标签外点击进行隐藏
        if (!this.contains(e.target)) {
            if (this.dxTable.style.display == "block") this.dxTable.style.display = "none";

            this.input.value = "";//清空输入框
        }

        //标签内点击进行屏蔽
        if (this.contains(e.target) && e.target != this.input) {
            this.#dontBlur = true;
        }

        //点击表格中内容时定位到输入框：慢点击不会触发RowClick事件
        if (this.dxTable.contains(e.target)) {
            setTimeout(() => { this.input.focus(); }, 10);//异步才能有效定位
        }
    }

    //根据输入文本匹配并刷新显示下拉选择器
    #RefrehDropDownbyInput() {
        if (this.#optionStyle != "下拉选择") return;

        if (!this.#view) {
            layer.msg("没有指定选项视图。");
            this.input.focus();
            return;
        }
        if (this.#columns.length == 0) {
            layer.msg("选择视图中没有设置显示列。");
            this.input.focus();
            return;
        }
        if (!this.#nameCol) {
            layer.msg("选择视图中缺少名称列。");
            this.input.focus();
            return;
        }

        let inputText = this.input.value.trim();//中文输入时可能有临时空格
        let searchText;

        //数据源过滤
        const inputMinLength = 1;//指定输入文本最小长度
        if (inputText == "" || inputText == (this.#text ?? "") || inputText.length < inputMinLength) {
            searchText = "";
        } else {
            searchText = inputText;
        }

        //dispose会清除类及绑定的事件
        this.dxTable.classList.add("dx-table-base");

        //位置计算
        let { popupLeft, popupTop, popupWidth, popupHeight } = {};
        let firstShow = false;

        //需要先显示才能获取尺寸
        if ($(this.dxTable).is(":hidden")) {
            $(this.dxTable).find(".dx-pending-row").removeClass("dx-pending-row");

            //尽量减少预算尺寸变化，减少虚拟滚动时的动态调整
            ({ popupWidth, popupHeight } = this.#GetPopupWindowRect());
            popupWidth = this.#lastWidth ? this.#lastWidth : popupWidth;
            popupHeight = this.#lastHeight ? this.#lastHeight : popupHeight;
            $(this.dxTable).css({ left: 0, top: 0, width: popupWidth, height: popupHeight, display: "block", opacity: 0 });

            firstShow = true;
        }

        //构建或重新构建表格
        if (!DevExpress.ui.dxDataGrid.getInstance(this.dxTable)) {
            let option = this.#GetDxTableInitOption();
            $(this.dxTable).dxDataGrid(option);

            firstShow = true;
        }

        //使用dx的搜索功能
        let dxTable = $(this.dxTable).dxDataGrid("instance");

        // 获取已选行的键值
        //const selectedKeys = dxTable.getSelectedRowKeys();

        // 对数据源进行排序：已选行排在前面
        //this.#dataSource.sort((a, b) => {
        //    const aSelected = selectedKeys.includes(a.resource_detail_id) ? 1 : 0;
        //    const bSelected = selectedKeys.includes(b.resource_detail_id) ? 1 : 0;
        //    return bSelected - aSelected; // 已选的排在前面
        //});

        // 重新加载数据源
        dxTable.option("dataSource", this.#dataSource);

        if (searchText != this.#lastSearchText) {
            dxTable.searchByText(searchText);
            this.#lastSearchText = searchText;
        }

        //构建之后根据实际尺寸重新计算
        setTimeout(() => {
            //构建及虚拟显示是异步的，所以延迟获取
            $(this.dxTable).css({ display: "block" });//延迟后可能被其他事件隐藏了
            ({ popupLeft, popupTop, popupWidth, popupHeight } = this.#GetPopupWindowRect());

            if (firstShow) this.#firstShow = true;//最后显示时才设置
            $(this.dxTable).css({ left: popupLeft, top: popupTop, width: popupWidth, height: popupHeight, display: "block", opacity: 1 });
            dxTable.refresh();

            this.#lastWidth = popupWidth;
            this.#lastHeight = popupHeight;
        }, 100);

    }

    //获取Dx表格初始化配置
    #GetDxTableInitOption() {
        let multiple = !(!this.hasAttribute("multiple") || this.getAttribute("multiple").toString().toLowerCase() == "false");

        //按简单选项样式显示
        if (this.#columns.length == 1) {
            this.dxTable.classList.add("dx-table-simple");
        } else {
            this.dxTable.classList.remove("dx-table-simple");
        }

        let option = {
            keyExpr: "resource_detail_id",
            dataSource: this.#dataSource,
            columns: this.#columns,
            selection: {
                mode: multiple ? 'multiple' : 'single',
                showCheckBoxesMode: 'always'
            },
            showRowLines: true,//是否显示表格行线
            showColumnLines: true,//是否显示表格列线
            showColumnHeaders: this.#columns.filter(m => m.visible).length > 1,//是否显示列头
            //搜索工具栏
            searchPanel: {
                visible: false,
                searchVisibleColumnsOnly: true,//仅搜索可见列的内容
                placeholder: "搜索",
            },
            filterRow: {
                visible: false,
                applyFilter: 'auto',
                showOperationChooser: false,
            },
            sorting: {
                ascendingText: '排序升序',
                clearText: '清除排序',
                descendingText: '排序降序',
                mode: 'multiple'
            },
            allowColumnReordering: true,//列拖动
            allowColumnResizing: true,//列调整宽度 --- 必须 列自动宽度 生效
            columnAutoWidth: true,//列自动宽度
            columnMinWidth: 50,//列最小宽度
            wordWrapEnabled: false,//允许列头换行
            scrolling: {
                mode: this.#dataSource.length > 200 ? 'virtual' : 'standard',
                preloadEnabled: true,
                rowRenderingMode: this.#dataSource.length > 200 ? 'virtual' : 'standard'
            },
            paging: {
                enabled: false
            },
            noDataText: "",//无数据提示文本
            rowAlternationEnabled: false,//渐变行
            //cacheEnabled: true,//启用缓存
            hoverStateEnabled: true,
            showBorders: true,//显示表格边框
            // 编辑时配置
            editing: {
                confirmDelete: false
            }

        }

        //表格行内容生成
        option.dataRowTemplate = ($dxRowContainer, dxData) => {
            let { columns, data } = dxData;

            let html = "<tr class='dx-row'>";
            for (let i = 0; i < columns.length; i++) {
                if (columns[i].type == "selection") {
                    //多选时的选择列：只显示，不响应鼠标，由行点击处理
                    html += `<td style='text-align: center; vertical-align: middle; line-height: 0;'><input type='checkbox' ${dxData.isSelected ? "checked" : ""} class='dx-row-select' style='width: 16px;height: 16px; pointer-events: none;'></td>`;
                    columns[i].width = 32;
                } else {
                    let viewCol = columns[i].Item;
                    let value = data[viewCol.owner_resource_type_rel_id] ?? "";
                    html += "<td>" + this.#GetColHtml(viewCol, value) + "</td>";
                }
            }
            html += "</tr>";
            $dxRowContainer.html(html);

            //设置选项的文本
            for (let i = 0; i < columns.length; i++) {
                let viewCol = columns[i].Item;
                if (viewCol && viewCol.data_base_type_id == "c863c7d2-85c4-4871-1bf7-73cdf6dcad83") {
                    let $select = $dxRowContainer.find(`[data-id="${viewCol.owner_resource_type_rel_id}"]`);
                    if ($select.length > 0) {
                        if (data[viewCol.owner_resource_type_rel_id + "_Name"] == null) {
                            $select[0].text = data[viewCol.owner_resource_type_rel_id];
                        } else {
                            $select[0].text = data[viewCol.owner_resource_type_rel_id + "_Name"];
                        }
                    }
                }
            }

        };

        //行选择变化时处理复选框选中状态
        option.onSelectionChanged = (e) => {

            // 赋值虚拟列
            if (this.#virtualSortField) {
                // 先全部清空
                this.#dataSource.forEach(row => {
                    row[this.#virtualSortField] = "";
                });
                // 给选中行赋值 "1"
                e.selectedRowKeys.forEach(key => {
                    let row = this.#dataSource.find(r => r.resource_detail_id === key);
                    if (row) row[this.#virtualSortField] = "1";
                });
                // 刷新表格数据源
                let dxTable = $(this.dxTable).dxDataGrid("instance");
                dxTable.option("dataSource", this.#dataSource);
            }

            e.currentDeselectedRowKeys.forEach((key) => {
                //这里返回的是显示行的index
                let rowIndex = e.component.getRowIndexByKey(key);
                if (rowIndex > -1) {
                    let $row = e.component.getRowElement(rowIndex);
                    $row.find(".dx-row-select").prop("checked", false);
                }
            });
            e.currentSelectedRowKeys.forEach((key) => {
                //这里返回的是显示行的index
                let rowIndex = e.component.getRowIndexByKey(key);
                if (rowIndex > -1) {
                    let $row = e.component.getRowElement(rowIndex);
                    $row.find(".dx-row-select").prop("checked", true);
                }
            });

            //移除待选行显示
            $(this.dxTable).find(".dx-pending-row").removeClass("dx-pending-row");

            //选择改变值改变
            if (this.#dontSelectionChanged) return;

            this.#dontValueChange = true;
            //用了dx表格的search，自动包含了前面选择
            this.value = e.selectedRowKeys.join(",");
            this.#dontValueChange = false;

            //单选后确定
            if (!multiple) {
                this.dxTable.style.display = "none";
            }
            this.input.value = "";
            if (this.#value) this.input.placeholder = " "; else this.input.placeholder = this.getAttribute("placeholder") ?? " "; 
            this.input.focus();

            //触发change事件
            this.E_Change();
        };

        //多选时点击行切换选择
        option.onRowClick = (e) => {
            if (multiple) this.#RowSelect(e.rowIndex);
        }

        //双击关闭弹出面板：不改变选择
        option.onRowDblClick = (e) => {
            this.dxTable.style.display = "none";
            this.input.focus();
        };

        option.onContentReady = async (e) => {
            //显示时，选中当前值内容
            let keys = !this.#value ? [] : this.#value.split(",")
            if (!this.#ArraysEqual(e.component.getSelectedRowKeys(), keys)) {
                this.#dontSelectionChanged = true;//这里避免触发onSelectionChanged事件值改变
                e.component.clearSelection();
                //dx如果选择没有变化，不会重复触发onSelectionChanged事件
                //是异步方法，要等待完成。
                //异步执行时，会清除keys以外的选择；等待执行时不会，因此额外clearSelection
                await e.component.selectRows(keys, false);
                this.#dontSelectionChanged = false;
            }

            //虚拟滚动时onContentReady会反复触发
            if (this.#firstShow) {
                this.#firstShow = false;

                //滚动到第1选择行：行如果已经可见不会实际滚动
                if (keys.length > 0) {
                    e.component.navigateToRow(keys[0]);
                }

                //打开下拉选项后，定位到第一行
                this.#MovePendingSelectRow(1); 
            }

            //焦点
            if (this.#optionStyle == "下拉选择") {
                this.input.focus();
            } else if (this.#optionStyle == "弹出选择") {
                e.component.focus();
            }
            
        };

        return option;
    }

    /**
     * 获取某个单元格的html文本
     * @param {*} viewCol hrs视图列
     * @param {*} value 单元格的值
     * @returns 
    */
    #GetColHtml(viewCol, value) {

        let resHtml = $(viewCol.column_label_html);
        if (value) {
            if (typeof value == "object") value = JSON.stringify(value);
            resHtml.attr("value", value);
        }
        resHtml.attr("disabled", "disabled");
        resHtml.removeClass("Data");
        return resHtml[0].outerHTML;

        //let showDisplay = webapi.GetDataTypeDisplayAndAttributeAllNew(viewCol.data_use_type_id);
        //if (!showDisplay) return "";

        //let props = `disabled value='${value}' id="${guid()}" data-column_id="${viewCol.column_id}" 
        //    data-id="${viewCol.owner_resource_type_rel_id}" 
        //    ${$.map(showDisplay.DataTypeAttribute, (item) => {
        //    let configItem = viewCol.view_col_extra_prop.find(prop => {
        //        return prop.extra_id == item.attribute_id;
        //    });
        //    if (!configItem) return "";
        //    let attrValue = configItem?.extra_value;
        //    if (attrValue == "" || attrValue == "false") return "";
        //    return `${item.attribute_code}="${attrValue || item.default_value || ''}"`;
        //}).join(" ")}`;

        //resHtml = `<${showDisplay.DataUseTypeLable} ${(() => { if (showDisplay.DataUseInputType) return `type="${showDisplay.DataUseInputType}"`; else return ""; })()} ${props}></${showDisplay.DataUseTypeLable}>`;

        //return resHtml;
    }

    //获取弹出界面的坐标
    #GetPopupWindowRect(useParentRect) {
        //获取this.选项元素本身的坐标
        let rect = this.getBoundingClientRect();
        let left = rect.left;
        let top = rect.top + rect.height;

        let windowWidth = document.body.clientWidth;
        let windowHeight = document.body.clientHeight;

        //如果是在弹出界面或iframe中，则使用父页面的layer，避免弹出界面被遮挡
        if (window.frameElement != null && useParentRect) {
            let iframeRect = window.frameElement.getBoundingClientRect();
            top = iframeRect.top + top;
            left = iframeRect.left + left;

            windowWidth = window.parent.document.body.clientWidth;
            windowHeight = window.parent.document.body.clientHeight;
        }

        //数据所需要的合适宽高：
        const needWidthMin = 500;
        const needHeightMin = 245;

        let needWidth;
        let needHeight;

        //无数据
        if (this.#optionValue.length == 0) {
            //按列数估算宽度：如果区域的宽度不够Table会溢出，如果够则会摊用，因此缺省不要太宽
            needWidth = this.#columns.length > 0 ? this.#columns.length * 100 : rect.width;
            if (this.#columns.length > 0) {
                if (!(!this.hasAttribute("multiple") || this.getAttribute("multiple").toString().toLowerCase() == "false")) {
                    needWidth += 32;//多选时有选择列
                }
            }

            //最少一行数据高度
            needHeight = (this.#columns.length > 1 ? 2 : 1) * 31;
        }
        //本次输入匹配无数据
        else if (this.#dataSource.length == 0) {
            //保持宽度不变
            needWidth = this.#lastWidth;

            //最少一行数据高度
            needHeight = (this.#columns.length > 1 ? 2 : 1) * 31;
        }
        //选择器已构建且显示
        else if (this.dxTable && DevExpress.ui.dxDataGrid.getInstance(this.dxTable) && !$(this.dxTable).is(":hidden")) {
            //按表格实际需要宽度和高度
            needWidth = $(this.dxTable).find(".dx-datagrid-rowsview table").width() + 5;

            let headHeight = $(this.dxTable).find(".dx-datagrid-headers table").height() ?? 0;
            let bodyHeight = $(this.dxTable).find(".dx-datagrid-rowsview table").height() ?? 0;
            if (headHeight == 0 && bodyHeight == 0) {
                needHeight = 31;
            } else {
                needHeight = headHeight + (bodyHeight == 0 ? headHeight : bodyHeight) + 3;
            }
            if (needWidth > this.clientWidth) {
                //如果表格宽度大于输入框宽度，会出现横向滚动条，要适当加高
                needHeight += 10;
            }
            let freeSpace = $(this.dxTable).find("tbody.dx-freespace-row");
            if (freeSpace.length > 0) needHeight -= freeSpace.height();
        }
        //选择器未构建或隐藏
        else {
            //按列数估算宽度：如果区域的宽度不够Table会溢出，如果够则会摊用，因此缺省不要太宽
            needWidth = this.#columns.length > 0 ? this.#columns.length * 100 : rect.width;
            if (this.#columns.length > 0) {
                if (!(!this.hasAttribute("multiple") || this.getAttribute("multiple").toString().toLowerCase() == "false")) {
                    needWidth += 32;//多选时有选择列
                }
            }

            //最少一行数据高度
            needHeight = (Math.max(this.#dataSource.length, 1) + (this.#columns.length > 1 ? 1 : 0)) * 31 + 3;
        }

        //弹出界面的宽高
        //满足数据需要的合适宽高时，优先朝右/下弹出，否则朝较大空间方向弹出
        //最大宽高根据数据需要的合适宽高限制
        //最窄与input一样宽
        let popupWidth;
        if (this.#columns.length == 1) {
            popupWidth = rect.width;
        } else {
            if (windowWidth - left >= needWidth || windowWidth - left >= needWidthMin || windowWidth - left >= rect.right) {
                popupWidth = Math.max(Math.min(windowWidth - left - 10, needWidth), rect.width);
            } else {
                popupWidth = Math.max(Math.min(rect.right - 10, needWidth), rect.width);
                left = rect.right - popupWidth;
            }
        }

        let popupHeight;
        if (windowHeight - top >= needHeight || windowHeight - top >= needHeightMin || windowHeight - top >= rect.top) {
            popupHeight = Math.min(windowHeight - top - 10, needHeight);
        } else {
            popupHeight = Math.min(rect.top - 10, needHeight);
            top = rect.top - popupHeight;
        }

        return { popupLeft: left, popupTop: top, popupWidth: popupWidth, popupHeight: popupHeight };
    }

    //恢复输入匹配文本
    #RestoreInputText() {
        //如果修改了文本则恢复
        if (this.input.value != (this.#text ?? "")) {
            this.input.value = this.#text ?? "";
            if (this.input.clientWidth < this.input.scrollWidth) {
                this.input.selectionStart = 0;
                this.input.selectionEnd = 0;
            }

            //恢复所有选项内容
            this.#dataSource = [...this.#optionValue];

            //隐藏下拉选择器
            if (this.dxTable) {
                this.dxTable.style.display = "none";
            }
        }
    }

    //比较两个数组是否相等，它们的元素顺序可能不同
    #ArraysEqual(arr1, arr2) {
        if (arr1.length != arr2.length) return false;

        let sortedArr1 = arr1.slice().sort();
        let sortedArr2 = arr2.slice().sort();
        if (sortedArr1.join(",") !== sortedArr2.join(",")) return false;

        return true;
    }

    //选中待选择行或切换选择状态(多选时)
    //switchSelStatus：是否切换选择状态
    #SelectPendingRow(switchSelStatus) {
        let $row = $(this.dxTable).find(".dx-pending-row");
        if ($row.length == 0) return;

        let multiple = !(!this.hasAttribute("multiple") || this.getAttribute("multiple").toString().toLowerCase() == "false");
        let dxTable = $(this.dxTable).dxDataGrid("instance");

        let rowIndex = $(this.dxTable).find(".dx-data-row").index($row);
        let key = dxTable.getKeyByRowIndex(rowIndex);

        if (multiple && switchSelStatus) {
            this.#RowSelect(rowIndex);
            $row.addClass("dx-pending-row");//继续保持待选状态
        } else {
            dxTable.selectRows([key], multiple);//多选时为追加选择
        }
    }

    //前后移动待选择行
    //direction: 1-向下，-1-向上
    async #MovePendingSelectRow(direction) {
        if (direction != 1 && direction != -1) return;
        if (!this.dxTable) return;
        if (!DevExpress.ui.dxDataGrid.getInstance(this.dxTable)) return;
        if ($(this.dxTable).is(":hidden")) return;

        let dxTable = $(this.dxTable).dxDataGrid("instance");

        //获取当前检索结果和排序的数据集，用于全局定位移动行，因为虚拟滚动时界面只加载了部分行
        //不在searchByText后缓存，考虑对实时输入响应性能的影响
        let dataSource = dxTable.getDataSource();
        let filter = dxTable.getCombinedFilter();
        let sort = dataSource.sort();
        let data;
        await dataSource.store().load({ filter: filter, sort: sort }).then((dataResult) => {
            data = dataResult;
        });
        if (data.length == 0) return;

        //获取当前滚动区域内可以看见的行对象
        let visibleRows = this.#GetVisibleRows();

        //获取当前的待选择行
        let baseRow = visibleRows.find(row => row.pendingRow);

        //没有时，先显示一个移动基行
        if (!baseRow) {
            //先优先选择可见的第1已选择行
            baseRow = visibleRows.find(row => row.isSelected);
            if (!baseRow) {
                //下移一行时，优先选择第一行
                if (direction == 1) {
                    baseRow = visibleRows[0];
                }
                //上移一行时，优先选择最后一行
                else if (direction == -1) {
                    baseRow = visibleRows[visibleRows.length - 1];
                }
            }
            dxTable.getRowElement(baseRow.rowIndex).addClass("dx-pending-row");
            await dxTable.navigateToRow(baseRow.key);
        }
        else {
            let dataIndex = baseRow.dataIndex;
            dataIndex = (direction == 1) ? dataIndex + 1 : dataIndex - 1;
            if (dataIndex >= 0 && dataIndex < data.length) {
                //先移除，不然闪烁感比较强
                dxTable.getRowElement(baseRow.rowIndex).removeClass("dx-pending-row");

                //如果本身可见不会实际滚动
                if (dxTable.option().scrolling.mode == "virtual") {
                    //虚拟滚动时，显示在可见范围内之后才获取得到RowIndex，所以用同步
                    await dxTable.navigateToRow(data[dataIndex].resource_detail_id);
                } else {
                    //非虚拟滚动时用异步，不然当数据量大时会错乱
                    dxTable.navigateToRow(data[dataIndex].resource_detail_id);
                }

                let nextIndex = dxTable.getRowIndexByKey(data[dataIndex].resource_detail_id);
                dxTable.getRowElement(nextIndex).addClass("dx-pending-row");
            }
        }
    }

    //获取当前滚动区域内可以看见的行集，元素结构与dx.getVisibleRows返回一致
    #GetVisibleRows() {
        let dxTable = $(this.dxTable).dxDataGrid("instance");

        let scrollable = dxTable.getScrollable();//这个对象是不变的
        let scrollTop = scrollable.scrollTop();
        let clientHeight = scrollable.clientHeight();

        //获取可见行
        //  非虚拟滚动时是所有行，包括显示在滚动区域外的；虚拟滚动时也可能包括部分在滚动区域外的
        //  顺序与当前显示结果顺序一致
        let rows = dxTable.getVisibleRows();

        //过滤出显示在当前滚动区域内的行
        let visibleRows = [];
        rows.forEach((row) => {
            let $row = dxTable.getRowElement(row.rowIndex);
            let rowTop = $row[0].offsetTop;
            let rowHeight = $row.height();
            if (rowTop + rowHeight > scrollTop && rowTop < scrollTop + clientHeight) {
                row.pendingRow = $row.hasClass("dx-pending-row");
                visibleRows.push(row);
            }
        });

        return visibleRows;
    }


    get view() {
        return this.#view;
    }

    set view(val) {
        if (this.#view === val) return;//相同或赋无效值都不处理
        this.#view = val;
        if (!this.#ready) return;
        this.#LoadViewDefineData(val);
    }

    //选项明细赋值
    //  loadData：仅重新加载选项值域数据，不重新初始化选项标签
    // isAdd 追加选项值
    option_value(val, loadData, isAdd = false) {
        if (!val) return false;

        //设置并恢复所有选项内容
        if (isAdd) {
            let arrData = Array.isArray(val) ? val : [];
            this.#optionValue = [...new Set([...this.#optionValue, ...arrData])];
        }
        else {
            //相同则不需处理
            if (this.#optionValue && val && val.length == this.#optionValue.length && val.every((v, i) => v === this.#optionValue[i]) && this.#optionValue.length == (this.#dataSource ?? []).length) return;
            this.#optionValue = Array.isArray(val) ? val : [];
        }
        this.#dataSource = [...this.#optionValue];

        if (!this.#ready) return;

        if (!loadData) {
            //重新加载显示
            if (this.#optionStyle == "下拉选择" || this.#optionStyle == "弹出选择") {
                if (this.dxTable && DevExpress.ui.dxDataGrid.getInstance(this.dxTable)) {
                    $(this.dxTable).dxDataGrid("instance").dispose();
                }
            } else if (this.#optionStyle == "平铺选择") {
                this.#ResetElement();
            } else if (this.#optionStyle == "滑动选择") {

            }
            if (this.#value) {
                //值域切换后，如果有值，则重新赋值继续选项匹配
                let tempValue = this.#value;
                this.#value = "";
                this.#dontValueChange = true;
                this.value = tempValue;
                this.#dontValueChange = false;
            }

            if (this.#text && this.getAttribute("data-option-svg") && this.valueContent) {

                this.#SetTextTab();
            }
        }

    }

    get text() {
        return this.#text;
    }

    //val格式："text"或"text1,text2,text3"
    set text(val) {
        if (this.#text === val) return;
        if (this.#value && !val) return; //有value值，传text进来时是错误的逻辑，不处理
        this.#text = val;
        if (!this.#ready) return;

        if (this.input) {
            if (this.input.tagName == "INPUT") {
                if (this.#optionStyle == "平铺选择") {
                    //平铺的不通过text赋值
                } else {
                    this.#SetTextTab();
                }
            } else {
                if (!this.getAttribute("data-option-svg")) {
                    this.input.innerText = val ?? "";
                    this.input.title = val ?? "";
                } else {
                    this.#SetTextTab();
                }
            }
        }
        //text就单纯赋值和显示，不影响value
    }
    get textIcon() {
        return this.#textIcon;
    }
    set textIcon(val) {
        if (!this.getAttribute("data-option-svg")) return; //没有图标列时不处理
        if (this.#textIcon == val) return;
        if (this.#value && !val) return; //有value值，传text进来时是错误的逻辑，不处理   
        if (this.input) {
            this.input.innerHTML = "";
            this.input.title = "";
            let values = val.split(",");
            let text = this.#text?.split(",") ?? [];
            values.forEach((m, i) => {
                let tag = document.createElement("div");
                tag.innerHTML = m;
                tag.classList.add("tag-svg");
                tag.title = text[i] ?? "";
                this.input.appendChild(tag);
            });
        }
    }

    #SetTextTab() {
        //const isMultiple = this.getAttribute("multiple")?.toLowerCase() == "true";
        let iconCol = this.getAttribute("data-option-svg");
        //有图标列时，无选项optin时，不处理，通过textIcon属性进行赋值
        if (iconCol && this.#optionValue.length == 0) return;
        this.valueContent.innerHTML = "";
        if (this.#text) {
            //有显示值
            let iconArr = [];
            this.#text.split(",").forEach(m => {
                let tag = document.createElement("div");

                if (iconCol) {
                    //显示图标
                    let svgText = this.#optionValue.find(n => this.#GetSelectItemName(n) == m)[iconCol];
                    tag.innerHTML = svgText;
                    tag.classList.add("tag-svg");
                    tag.title = m;
                    iconArr.push(svgText);
                }
                else {
                    //显示文本
                    tag.innerHTML = m;
                    tag.classList.add("tag-text");
                }
                //多选处理当tag的删除
                //if (isMultiple) {
                //    let clear = document.createElement("div");
                //    clear.classList.add("tag-clear");
                //    clear.setAttribute("text", m);
                //    tag.appendChild(clear);
                //    //删除当已选值
                //    clear.addEventListener("click", (e) => {
                //        let textValue = e.target.getAttribute("text");
                //        let delValue = this.#optionValue.find(i => i.detail_name == textValue)?.resource_detail_id;
                //        this.#value = this.#value.split(",").filter(i => i != delValue).join(",");
                //        this.#text = this.#text.split(",").filter(i => i != textValue).join(",");
                //        tag.remove();
                //        this.E_Change();
                //    });
                //}
                this.valueContent.appendChild(tag);
                this.valueContent.classList.add("have-value");
            });
            if (iconArr.length > 0) {
                this.#textIcon = iconArr.join(",");
            } else {
                this.#textIcon = "";
            }
        } else {
            //没有显示值
            this.valueContent.classList.remove("have-value");
        }
    }

    get value() {
        return this.#value ?? null;
    }

    //val格式："id"或"id1,id2,id3"
    set value(val) {
        if ((this.#value ?? null) === (val ?? null)) return; //相同或赋无效值都不处理
        this.#value = val;
        if (!this.#ready) return;

        let disabled = this.hasAttribute("disabled");
        //let required = !(this.getAttribute("required") == null || this.getAttribute("required") == "false");

        if (!this.#value || (this.#view && !this.#nameCol)) {
            //单记录清空时没有调用text方法
            //没有名称列定义也无法确定显示文本

            //平铺的选择由value处理
            if (this.#optionStyle == "平铺选择" && !disabled) {
                let inputs = this.querySelectorAll("input");
                inputs.forEach(i => {
                    i.checked = false;
                    i.removeAttribute("checked");
                    //if (required) i.required = true;//没选时都设置
                });
            }

            this.text = "";

        }
        else {
            //匹配对应的text值
            let arrVal = this.#value.split(",");

            //平铺的选择由value处理
            if (this.#optionStyle == "平铺选择" && !disabled) {
                let inputs = this.querySelectorAll("input");
                inputs.forEach(i => {
                    i.checked = arrVal.includes(i.value);
                    if (i.checked) {
                        i.setAttribute("checked", "");
                    } else {
                        i.removeAttribute("checked");
                    }
                    //if (required) i.required = false;//有选时不设置
                });
            }

            //有可选项时，匹配对应的文本
            if (this.#optionValue.length > 0) {
                let arrText = [];
                let arrData = this.#optionValue.filter(i => arrVal.includes(i.resource_detail_id));
                arrData.forEach(i => {
                    if (this.#GetSelectItemName(i)) {
                        arrText.push(this.#GetSelectItemName(i));
                    }
                });
                this.text = arrText.join(",");//中文逗号
            }

        }

        //input的placeholder显示控制
        if (this.input && this.#optionStyle == "下拉选择" && !this.hasAttribute("disabled")) {
            if (this.#value) this.input.placeholder = " "; else this.input.placeholder = this.getAttribute("placeholder") ?? " ";
        }

        //通过代码改变值才触发valuechange，界面操作改变值时仅触发change事件
        if (!this.#dontValueChange) this.E_CustomerEvent("valuechange");
    }

    //获取选中项目
    GetSelectItem() {
        let multiple = !(!this.hasAttribute("multiple") || this.getAttribute("multiple").toString().toLowerCase() == "false");

        if (!this.#value) {
            return multiple ? [] : null;
        } else {
            let arrVal = this.#value.split(",");
            let arrData = this.#optionValue.filter(i => arrVal.includes(i.resource_detail_id));
            let arrItem = arrData.map(i => {
                return {
                    id: i.resource_detail_id,
                    name: this.#nameCol ? this.#GetSelectItemName(i) : "",
                    detail: i
                };
            });

            return multiple ? arrItem : arrItem[0];
        }
    }

    //获取所有项目
    GetAllItem() {
        return this.#optionValue.map(i => {
            return {
                id: i.resource_detail_id,
                name: this.#nameCol ? this.#GetSelectItemName(i) : "",
                detail: i
            }
        });
    }

    //监听属性
    static get observedAttributes() {
        //todo：
        //data-unique：单选后检查处理
        //data-option-view

        return [
            "value",//缺省值
            "text",
            "disabled",
            "placeholder",
            "data-option-style",
            "multiple",
        ];
    }

    //属性变化
    attributeChangedCallback(name, oldValue, newValue) {
        //可能先设置属性，再加载组件，所以需要判断是否存在
        if (!this.#ready || oldValue === newValue) return;

        this.#SetAttribute(name, newValue, oldValue);
    }

    #SetAttribute(name, newValue, oldValue) {
        this.#optionStyle = this.getAttribute("data-option-style");
        if (this.#optionStyle == null) {
            this.setAttribute("data-option-style", "下拉选择");//为了样式
            this.#optionStyle = "下拉选择";
        }

        switch (name) {
            case "value": {
                this.value = newValue;
                break;
            }
            case "text": {
                this.text = newValue;
                break;
            }
            case "disabled": {
                this.#ResetElement();
                break;
            }
            case "placeholder": {
                //placeholder缺省有个空格是为了匹配:placeholder-shown伪类
                if (!this.hasAttribute("disabled") && this.input && this.input.type == "text" && !this.#value) {
                    this.input.placeholder = newValue ? newValue : " ";
                }
                break;
            }
            //case "required": {
            //    if (!this.hasAttribute("disabled") && this.input && this.input.tagName == "INPUT") {
            //        if (this.#optionStyle == "平铺选择") {
            //            //要求必填时，一个都没有选择才设置
            //            let hasChecked = $(this).find("input:checked").length > 0;
            //            let inputs = this.querySelectorAll("input");
            //            inputs.forEach(i => {
            //                i.required = !(newValue == null || newValue == "false") && !hasChecked ? true : false;
            //            });
            //        } else {
            //            this.input.required = !(newValue == null || newValue == "false");
            //        }
            //    }
            //    break;
            //}
            case "data-option-style": {
                this.#ResetElement();
                break;
            }
            case "multiple": {
                //值有实际变化才变
                let changed = false;
                if ((oldValue == "true" || oldValue == "") && (newValue == "false" || newValue == null)) {
                    changed = true;
                    //多选切换为单选时，只保留第一个值
                    if (this.#value) this.#value = this.#value.split(",")[0];
                    if (this.#text) this.#text = this.#text.split(",")[0];
                } else if ((oldValue == "false" || oldValue == null) && (newValue == "true" || newValue == "")) {
                    changed = true;
                }

                if (changed) {
                    //重新加载显示
                    if (this.#optionStyle == "下拉选择" || this.#optionStyle == "弹出选择") {
                        if (this.dxTable && DevExpress.ui.dxDataGrid.getInstance(this.dxTable)) {
                            $(this.dxTable).dxDataGrid("instance").dispose();
                        }
                    } else if (this.#optionStyle == "平铺选择") {
                        this.#ResetElement();
                    } else if (this.#optionStyle == "滑动选择") {

                    }
                }

                break;
            }
            //case "data-option-view": {
            //    //读取视图定义数据
            //    this.#LoadViewDefineData();

            //    //模拟外部切换设置option_value：todo应触发事件给外部
            //    this.#LoadResDetailData();

            //    break;
            //}
        }
    }

    focus = function () {
        if (!this.hasAttribute("disable") && this.input) this.input.focus();
    }

    blur = function () {
        if (!this.hasAttribute("disable") && this.input) this.input.blur();
    }

    /**
     * 检查值是否有效
     * @param {*} curData 当前行数据
     * @returns true-有效，false-无效
     */
    CheckValue(curData) {
        let checkResult = true;
        if (this.#value && curData) {
            let inputItem = this.input;
            if (this.getAttribute("data-option-checkrel")) {
                //关系唯一校验  检查两个资源明细是否存在关系（跨关系）
                let checkInput = { "resDetailId": curData[this.getAttribute("data-option-checkrel")], "relDetailId": this.#value, "udsId": this.getAttribute("data-option-source") }
                let relCheckResult = hrsPost("/api/FormalResourceDetailRel/CheckDetailIsExistRel", JSON.stringify(checkInput), "");
                if (relCheckResult.Data) {
                    //有关系，给与提示
                    checkResult = false; 
                    this.F_Prompt(inputItem, `所选值【${this.#text}】与【${curData[this.getAttribute("data-option-checkrel") + "_Name"]}】已存在关系！`);
                    inputItem.focus();
                }
            }

            if (this.getAttribute("data-unique")?.toLocaleLowerCase() == "true") {
                checkResult = this.F_UniqueCheck(this.#value.split(","), inputItem);
            }
        }

        let isRequired = this.getAttribute("required") == "required";
        if (isRequired && !this.#value) {
            checkResult = false;
            this.F_Prompt(this.input ?? this, `输入项“${this.getAttribute("data-showname")}”请设置值！`);
        }

        return checkResult;
    }

    //通过选项ID获取选项名称
    #GetSelectItemName(item) {
        if (!item) return "";
        return item.detail_name ?? item[this.#nameCol.owner_resource_type_rel_id];
    }

    static { //注册标签
        customElements.define("hrs-select-view", HrsSelectView); }
}

