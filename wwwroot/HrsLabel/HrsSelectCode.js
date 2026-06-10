//@ sourceURL=/HrsLabel/HrsSelectCode.js;
class HrsSelectCode extends ZLElement {
    constructor() {
        super();
        this.#labelGuid = guid();
    }
    get depend() {
        return ["devexpress"];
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
    #lastHeight;

    #value;
    #text;
    #optionValue = [];//选项值域明细

    //Dx表格列
    #columns = [{ dataField: "code", caption: "编码" }, { dataField: "name", caption: "名称" }];
    #dataSource = [];//Dx数据源：自行实现的过滤后的数据
    #isShowCode = true;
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

            if (this.getAttribute("data-show-code")?.toLowerCase() == "false") {
                this.#isShowCode = false;
                this.#columns = [{ dataField: "name", caption: "名称" }];
            }
            //统一类
            this.classList.add("hrs-select");

            //里面this.#ready = true
            this.#ResetElement(true);
        }

    }

    //重新构建标签内容
    #ResetElement(init, skipOption) {
        //选项样式：下拉选择、弹出选择、平铺选择、滑动选择
        this.#optionStyle = this.getAttribute("data-option-style");
        if (this.#optionStyle == null) {
            this.setAttribute("data-option-style", "下拉选择");//为了样式
            this.#optionStyle = "下拉选择";
        }

        if (!skipOption) {
            //从属性读取选项数据
            let optionValue = this.getAttribute("data-option-code-list");
            this.#SetOptionValue(optionValue);
        }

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
            if (!["value", "text", "disabled", "data-option-style", "multiple", "data-option-code-list"].includes(attr.name)) {
                this.#SetAttribute(attr.name, attr.value);
            }
        }

        //设置标签值
        let tempText = this.#text;
        if (this.#value || this.#value === 0 || this.#value === "0") {
            let value = this.#value;
            this.#value = null;
            this.value = value;//执行时会触发对this.#value赋值
        }
        if (tempText) this.#text = tempText;//重置赋值时强制保留原显示文本，可能值域被切换了
        if (this.#text || this.#text === 0 || this.#text === "0") {
            let text = this.#text;
            this.#text = null;
            this.text = text;//执行时会触发对this.#text赋值
        }

    }

    //重新构建标签内容-平铺选择
    #ResetElementFlat() {
        //是否禁用
        let disabled = this.hasAttribute("disabled");
        let isVertical = this.hasAttribute("data-option-vertical") && this.getAttribute("data-option-vertical").toString().toLowerCase() == "true";
        //是否多选
        let multiple = !(!this.hasAttribute("multiple") || this.getAttribute("multiple").toString().toLowerCase() == "false");
        if (!this.#optionValue) this.#SetOptionValue(this.getAttribute("data-option-code-list"));


        let html = "";
        if (this.#optionValue) {
            for (let i = 0; i < this.#optionValue.length; i++) {
                html += `<label><input type="${multiple ? "checkbox" : "radio"}" name="op_${this.#labelGuid}" id="op_${this.#optionValue[i].code}"
                            value="${this.#optionValue[i].code}" ${disabled ? 'disabled="disablde"' : ''}>${this.#optionValue[i].name ?? ""}</label>`;
            };
        } else {
            html += `<label><input type="${multiple ? "checkbox" : "radio"}" name="op_${this.#labelGuid}" ${disabled ? 'disabled="disablde"' : ''}></label>`;
        }
        this.innerHTML = html;

        if (isVertical) this.classList.add("hrs-select-vertical");//垂直排列
        if (!disabled) {
            let inputs = this.querySelectorAll("input");
            this.input = inputs[0];//记录第一个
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
        } else {
            //placeholder缺省有个空格是为了匹配:placeholder-shown伪类
            //注意dom顺序：清除按钮在input后面
            this.innerHTML = `<div class="dx-table-base"></div>
                                <div class="value-content"></div>
                                <input type="text" placeholder="">
                                <div class="btn-clear"></div>
                                <div class="btn-popup"></div>`;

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

        let inputText = this.input.value.trim();//中文输入时可能有临时空格
        let searchText;

        //数据源过滤
        const inputMinLength = 1;//指定输入文本最小长度
        if (inputText == "" || inputText == (this.#text ?? "") || inputText.length < inputMinLength) {
            //原始数据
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
        const selectedKeys = dxTable.getSelectedRowKeys();

        // 对数据源进行排序：已选行排在前面
        this.#dataSource.sort((a, b) => {
            const aSelected = selectedKeys.includes(a.resource_detail_id) ? 1 : 0;
            const bSelected = selectedKeys.includes(b.resource_detail_id) ? 1 : 0;
            return bSelected - aSelected; // 已选的排在前面
        });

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

            this.#lastHeight = popupHeight;
        }, 100);

    }

    //获取Dx表格初始化配置
    #GetDxTableInitOption() {
        let multiple = !(!this.hasAttribute("multiple") || this.getAttribute("multiple").toString().toLowerCase() == "false");

        let option = {
            keyExpr: "code",
            dataSource: this.#dataSource,
            columns: this.#columns,
            selection: {
                mode: multiple ? 'multiple' : 'single',
                showCheckBoxesMode: 'always'
            },
            showRowLines: false,//是否显示表格行线
            showColumnLines: true,//是否显示表格列线
            showColumnHeaders: this.#isShowCode,//是否显示列头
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
                    let value = data[columns[i].dataField] ?? "";
                    let cellHtml = `<hrs-input type="text" id="${guid()}" value="${value}" disabled></hrs-input>`;
                    html += "<td>" + cellHtml + "</td>";
                }
            }
            html += "</tr>";
            $dxRowContainer.html(html);

        };

        //行选择变化时处理复选框选中状态
        option.onSelectionChanged = (e) => {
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

    //获取弹出界面的坐标
    #GetPopupWindowRect(useParentRect) {
        //获取this.input元素的坐标
        let rect = this.getBoundingClientRect();
        let left = rect.left;
        let top = rect.top + rect.height;

        let windowHeight = document.body.clientHeight;

        //如果是在弹出界面或iframe中，则使用父页面的layer，避免弹出界面被遮挡
        if (window.frameElement != null && useParentRect) {
            let iframeRect = window.frameElement.getBoundingClientRect();
            top = iframeRect.top + top;
            left = iframeRect.left + left;

            windowHeight = window.parent.document.body.clientHeight;
        }

        //数据所需要的合适宽高：
        const needHeightMin = 200;

        let needHeight;
        //无数据
        if (this.#optionValue.length == 0) {
            //最少一行数据高度
            needHeight = (this.#columns.length > 1 ? 2 : 1) * 31;
        }
        //本次输入匹配无数据
        else if (this.#dataSource.length == 0) {
            //最少一行数据高度
            needHeight = (this.#columns.length > 1 ? 2 : 1) * 31;
        }
        //选择器已构建且显示
        else if (this.dxTable && DevExpress.ui.dxDataGrid.getInstance(this.dxTable) && !$(this.dxTable).is(":hidden")) {
            let headHeight = $(this.dxTable).find(".dx-datagrid-headers table").height() ?? 0;
            let bodyHeight = $(this.dxTable).find(".dx-datagrid-rowsview table").height() ?? 0;
            if (headHeight == 0 && bodyHeight == 0) {
                needHeight = 31;
            } else {
                needHeight = headHeight + (bodyHeight == 0 ? headHeight : bodyHeight) + 3;
            }
            let freeSpace = $(this.dxTable).find("tbody.dx-freespace-row");
            if (freeSpace.length > 0) needHeight -= freeSpace.height();
        }
        //选择器未构建或隐藏
        else {
            //最少一行数据高度
            needHeight = (Math.max(this.#dataSource.length, 1) + (this.#columns.length > 1 ? 1 : 0)) * 31 + 3;
        }

        //弹出界面的宽高
        //满足数据需要的合适宽高时，优先朝右/下弹出，否则朝较大空间方向弹出
        //最大宽高根据数据需要的合适宽高限制
        //与input一样宽
        let popupWidth = rect.width;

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
                    await dxTable.navigateToRow(data[dataIndex].code);
                } else {
                    //非虚拟滚动时用异步，不然当数据量大时会错乱
                    dxTable.navigateToRow(data[dataIndex].code);
                }

                let nextIndex = dxTable.getRowIndexByKey(data[dataIndex].code);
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

    //设置选项明细
    #SetOptionValue(val) {
        let newVal;

        if (!val) return false;

        if (Array.isArray(val)) {
            newVal = val;
        } else {
            newVal = decodeURIComponent(val);
            try {
                newVal = JSON.parse(newVal);
                if (!Array.isArray(newVal)) newVal = [];
            } catch (e) {
                let arrVal = newVal.split(",");
                newVal = [];
                arrVal.forEach(i => {
                    let arrItem = i.split("|");
                    if (arrItem.length == 2) {
                        newVal.push({ code: arrItem[0], name: arrItem[1] });
                    }
                });
            }
        }

        //相同则不需处理
        if (this.#optionValue && newVal.length == this.#optionValue.length && newVal.every((v, i) => v === this.#optionValue[i])) return false;

        //设置并恢复所有选项内容
        this.#optionValue = newVal;
        this.#dataSource = [...this.#optionValue];

        return true;
    }

    //选项明细赋值
    //  val格式：
    //      "code1-name1,code2-name2,..."，encodeURIComponent或未encodeURIComponent的字符串
    //      [{"code":"","name":""},...]，json数组，或者encodeURIComponent或未encodeURIComponent的json字符串
    //  loadData：仅重新加载选项值域数据，不重新初始化选项标签
    option_value(val, loadData) {
        if (!this.#SetOptionValue(val)) return;

        if (!this.#ready) return;

        //重新加载显示：下拉与弹出
        if (this.dxTable && DevExpress.ui.dxDataGrid.getInstance(this.dxTable)) {
            $(this.dxTable).dxDataGrid("instance").dispose();
        }

        //某些样式的选项必须重新构建
        if (!loadData) {
            if (this.#optionStyle == "平铺选择") {
                this.#ResetElement(false, true);
            }

            if (this.#value) {
                //值域切换后，如果有值，则重新赋值继续选项匹配
                let tempValue = this.#value;
                this.#value = "";
                this.#dontValueChange = true;
                this.value = tempValue;
                this.#dontValueChange = false;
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
                this.input.innerText = val ?? "";
                this.input.title = val ?? "";
            }
        }
        //text就单纯赋值和显示，不影响value
    }

    #SetTextTab() {
        const isMultiple = this.getAttribute("multiple")?.toLowerCase() == "true";
        this.valueContent.innerHTML = "";
        if (this.#text) {
            //有显示值
            this.#text.split(",").forEach(m => {
                let tag = document.createElement("div");
                tag.innerHTML = m;
                tag.classList.add("tag-text");
                //多选处理当tag的删除
                //if (isMultiple) {
                //    let clear = document.createElement("div");
                //    clear.classList.add("tag-clear");
                //    clear.setAttribute("text", m);
                //    tag.appendChild(clear);
                //    //删除当已选值
                //    clear.addEventListener("click", (e) => {
                //        let textValue = e.target.getAttribute("text");
                //        let delValue = this.#optionValue.find(i => i.name == textValue)?.code;
                //        this.#value = this.#value.split(",").filter(i => i != delValue).join(",");
                //        this.#text = this.#text.split(",").filter(i => i != textValue).join(",");
                //        tag.remove();
                //        this.E_Change();
                //    });
                //}
                this.valueContent.appendChild(tag);
                this.valueContent.classList.add("have-value");
            });
        } else {
            //没有显示值
            this.valueContent.classList.remove("have-value");
        }
    }

    get value() {
        return this.#value ?? null;
    }

    //val格式："code"或"code1,code2,code3"
    set value(val) {
        if ((this.#value ?? null) === (val ?? null)) return; //相同或赋无效值都不处理
        this.#value = val;
        if (!this.#ready) return;

        //let disabled = this.hasAttribute("disabled");
        //let required = !(this.getAttribute("required") == null || this.getAttribute("required") == "false");

        if (!this.#value) {
            //单记录清空时不调用text方法

            //平铺的选择由value处理
            if (this.#optionStyle == "平铺选择") {
                let inputs = this.querySelectorAll("input");
                inputs.forEach(i => {
                    i.checked = false;
                    i.removeAttribute("checked");
                    //if (required) i.required = true;//没选时都设置
                });
            }

            this.text = "";
        } else {
            //匹配对应的text值
            let arrVal = this.#value.split(",");

            //平铺的选择由value处理
            if (this.#optionStyle == "平铺选择") {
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
                let arrData = this.#optionValue.filter(i => arrVal.includes(i.code));
                this.text = arrData.map(i => i.name).join(",");//中文逗号
            }

        }

        if (this.input && this.#optionStyle == "下拉选择" && !this.hasAttribute("disabled")) {
            if (this.#value) this.input.placeholder = " "; else this.input.placeholder = this.getAttribute("placeholder") ?? " ";
        }

        //通过代码改变值才触发valuechange，界面操作改变值时仅触发change事件
        if (!this.#dontValueChange) this.E_CustomerEvent("valuechange");
    }

    //获取选中项目
    GetSelectItem = function () {
        let multiple = !(!this.hasAttribute("multiple") || this.getAttribute("multiple").toString().toLowerCase() == "false");

        if (!this.#value) {
            return multiple ? [] : null;
        } else {
            let arrVal = this.#value.split(",");
            let arrData = this.#optionValue.filter(i => arrVal.includes(i.code));
            let arrItem = arrData.map(i => {
                return {
                    id: i.code,
                    name: i.name,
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
                id: i.code,
                name: i.name,
                detail: i
            };
        });
    }

    //监听属性
    static get observedAttributes() {
        //todo：
        //data-unique：单选后检查处理

        return [
            "value",//缺省值
            "text",
            "disabled",
            "placeholder",
            "data-option-style",
            "multiple",
            "data-option-code-list"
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
            case "data-option-code-list": {
                if (this.#SetOptionValue(newValue)) {
                    //重新加载显示
                    if (this.#optionStyle == "下拉选择" || this.#optionStyle == "弹出选择") {
                        if (this.dxTable && DevExpress.ui.dxDataGrid.getInstance(this.dxTable)) {
                            $(this.dxTable).dxDataGrid("instance").dispose();
                        }
                    } else if (this.#optionStyle == "平铺选择") {
                        this.#ResetElement(false, true);
                    } else if (this.#optionStyle == "滑动选择") {

                    }
                }

                break;
            }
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
     * @returns true-有效，false-无效
     */
    CheckValue(curData) {
        let checkResult = true;

        if (this.#value) {
            //唯一性校验
            if (this.getAttribute("data-unique")?.toLocaleLowerCase() == "true") {
                checkResult = this.F_UniqueCheck(this.#value.split(","), this.input);
            }
        }

        let isRequired = this.getAttribute("required") == "required";
        if (isRequired && !this.#value) {
            checkResult = false;
            this.F_Prompt(this.input ?? this, `输入项“${this.getAttribute("data-showname")}”请设置值！`);
        }
        return checkResult;
    }

    static { //注册标签
        customElements.define("hrs-select-code", HrsSelectCode); }
}

