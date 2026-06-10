//=====================================
//创 建 人：CQS
//创建时间：2025-02-26 11:49:24
//功能说明：列表
//=====================================
import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlDataElement, ElementFactory } from "/runtime/module/elementBase.js?v=[import-ver]";
import { RightClickMenu } from "/runtime/utils/extendtools.js?v=[import-ver]";
import { OperationName, ParameterName, } from "/runtime/operation/operationdefine.js?v=[import-ver]";
import { HtmlRender } from "/runtime/utils/corehelper.js?v=[import-ver]";
import { Expression } from "/runtime/utils/expression.js?v=[import-ver]"
import { PageApi, ResourceApi, HrsStandardConcept } from "/runtime/api/hrsqmapi.js?v=[import-ver]";
import { ReletionLinkChange } from "/runtime/utils/relation.js?v=[import-ver]";
import { DataProperty } from "/runtime/utils/componentCommon.js?v=[import-ver]";
import { publicConstVar } from "/runtime/utils/resconstvar.js?v=[import-ver]"
import { Marks } from "/runtime/utils/marks.js?v=[import-ver]";

export class zlQmlist extends zlDataElement {

    constructor() {
        super();
    }

    static links = {
        css: ["/runtime/module/zlqmlist/zlqmlist.css?v=[import-ver]"],
        js: ["/lib/dxtoExcel-1.0.0/exceljs.min.js", "/lib/filesaver-1.0.0/FileSaver.min.js"],
    }
    isNewHand = false;
    #editInTable = false;
    #rightClickMenu = null;
    #completionDataRows = {};// 缓存哪些行已经自动补充过数据，避免重复调用补充数据

    //当前选中行
    #currentRow;;

    #option = {
        view: undefined,    //视图
        viewShow: undefined,    //展现
        prop: {},
        data: [],
        onColumnChange: undefined,   //列改变事件
        onSelectDataChanged: undefined,//选择行改变事件
        onLinkTrigger: undefined,   //触发联动事件
        onDataLoaded: undefined,//数据加载完成事件
        onDataChanged: undefined,//数据改变事件
        onAfterEdit: undefined,//编辑后事件
        onHeaderFilter: undefined,   //点击列头数据筛选事件
        useAsComponent: false,   //是否以部件形式使用，作为部件使用时，不显示新增列按钮，不能粘贴数据的列表
        showAllBtn: false,//是否显示“全部查看”按钮
        showName: true, //是否显示表格名称
        showToolBtn: true,//是否显示自定义操作
    }

    /**
     * 设置属性
     *  @param {object} value 
     */
    set option(value) {
        super.option = value;
        if (this._htmlRenderPromise) this._htmlRenderPromise.Release();
        this._htmlRenderPromise = HtmlRender.StartPromise(3000);

        try {
            this.#option = { ...this.#option, ...value };
            this.#InitDom();
        }
        finally {
            this._htmlRenderPromise.End();
        }
    }

    _htmlRenderPromise;

    /**
     * 设置数据
     * @param {Array} value 
     */
    set data(value) {
        if (!this.#option.view) return;
        if (!Array.isArray(value)) return;
        // this.setData = true;

        if (this._htmlRenderPromise) this._htmlRenderPromise.Release();
        this._htmlRenderPromise = HtmlRender.StartPromise(3000);


        try {
            this.#option.data = value;
            this.$dxTable.option({
                "dataSource": this.#option.data
            });
            this.#CreateFilterRow(true)
            if (this.#currentRow && this.#currentRow.resource_detail_id) {
                this.#currentRow = this.#option.data.find(m => m.resource_detail_id === this.#currentRow.resource_detail_id);
            }
            this.dataLoaded = false;
        }
        finally {
            this._htmlRenderPromise.End();
        }
    }

    /**
     * 获取数据
     * @returns {Array}
     */
    get data() {
        return this.$dxTable.option("dataSource");
    }

    get optionData() {
        return this.#option.data;
    }

    /**
     * 设置视图
     * @param {object} value 视图对象
     */
    set View(value) {
        super.View = value;
        this.#option.view = value;
        if (value && value.ViewShows) {
            this.#option.viewShow = value.ViewShows.find(m => m.isMasterShow === true);
            if (this.#option.viewShow) {
                this.#option.prop = this.#option.viewShow.Prop;
            } else {
                if (value.ViewShows.length > 0) {
                    this.#option.viewShow = value.ViewShows[0];
                    this.#option.prop = this.#option.viewShow.Prop;
                } else {
                    this.innerHTML = '';
                    throw new Error("视图没有配置展现");
                }
            }
        } else {
            this.innerHTML = '';
            return;
        }
        this.#InitDom();
    }

    /**
     * 获取当前视图
     * @returns {object} 视图对象
     */
    get View() {
        return this.#option.view;
    }

    /**
     * 设置列变化回调
     *  @param {function} value 回调函数，回调函数带一个参数，参数为列对象
     */
    set onColumnChange(value) {
        // this.#option.onColumnChange = value;
    }

    /**
     * 设置选择数据变化回调
     *  @param {function} value 回调函数，回调函数带一个参数，参数为当前选择的数据
     */
    set onSelectDataChanged(value) {
        this.#option.onSelectDataChanged = value;
    }

    /**
     * 设置数据加载完成回调
     *  @param {function} value 回调函数
     */
    set onDataLoaded(value) {
        this.#option.onDataLoaded = value;
    }

    /**
     * 设置数据变更事件处理函数
     * @param {Function} value - 数据变更时的回调函数
     * @description 当列表数据发生变化时触发的事件处理器
     */
    set onDataChanged(value) {
        this.#option.onDataChanged = value;
    }

    set onAfterEdit(value) {
        this.#option.onAfterEdit = value;
    }

    AutoColumnWidth() {
        this.#CalculateColumnWidth();//当列表放在页卡里面时，并且页卡是隐藏的，此时获取不到尺寸，所以在页卡显示时，需要重新去计算一下列宽
    }

    /*
    * 组件被移除后进行对应的对象或相关元素的释放销毁
    */
    Dispose() {
        super.Dispose();
        this.#rightClickMenu?.RemoveMenu();
        this.#rightClickMenu = null;
    }

    /**
     * 获取当前选择行数据
     * @returns {object} 选择的数据
    */
    GetCurrentData() {
        let selectData = this.GetSelectData();
        if (selectData && selectData.length > 0) {
            let data = selectData[0];
            data = JSON.parse(JSON.stringify(data));
            //上级关系数据
            const ownerContextObj = this.ownerContextObj;
            if (ownerContextObj && ownerContextObj.HasParentLink && ownerContextObj.HasParentLink()) {
                const linkValue = ownerContextObj.GetParentLinkData();
                if (linkValue && Array.isArray(linkValue)) {
                    for (let i = 0; i < linkValue.length; i++) {
                        data[linkValue[i].key] = linkValue[i].value;
                    }
                }
            }
            return data;
        }
    }

    /**
     * 获取当前选择单元格数据
     * @returns {object} 选择的数据
     */
    GetCurrentColumn() {
        const $selectTds = this.$container.find("td.dx-grid-td-selected");
        if ($selectTds.length > 0) {
            const owner_resource_type_rel_id = $selectTds[0].getAttribute("col-key");
            const value = $selectTds[0].firstChild.value ?? "";
            const text = $selectTds[0].firstChild.text ?? "";
            return {
                value,
                text,
                owner_resource_type_rel_id
            }
        }
    }

    /**
     * 获取资源编辑权限
     * @returns {boolean} 返回当前权限状态
     * @description 获取当前对象的权限状态值
     */
    GetPowerState() {
        return this.#option.view.authority_type;
    }

    /**
     * 根据给定的索引选择行。
     * 
     * @param {number} index - 要选择的行的索引。
     * @returns {void}
     */
    SelectRowByIndex(index) {
        this.$dxTable.selectRowsByIndexes(index);
    }

    /**
     * 根据资源详细 ID 选择行并导航到该行。
     * 
     * @param {string|number} resource_detail_id - 资源详细 ID，用于选择和导航到特定行。
     */
    SelectRowByKey(resource_detail_id) {
        this.$dxTable.selectRows(resource_detail_id, this.#option.prop.允许多选);
        this.$dxTable.navigateToRow(resource_detail_id);
    }

    /**
     * 根据资源详细 ID 选择行并导航到该行。
     * 
     * @param {string|number} resource_detail_id - 资源详细 ID，用于选择和导航到特定行。
     */
    SelectRowsByKey(resource_detail_ids) {
        this.$dxTable.selectRows(resource_detail_ids, this.#option.prop.允许多选);
        this.$dxTable.navigateToRow(resource_detail_ids[0]);
    }

    /**
     * 根据指定字段和值选择行。
     * 
     * @param {string} field - 要匹配的字段名。
     * @param {any} value - 要匹配的字段值。
     * 
     * @returns {void} 
     * 
     * 如果未找到匹配项或匹配项的长度大于0，函数将直接返回。
     * 如果找到的项没有 resource_detail_id，函数也将返回。
     * 否则，将通过 resource_detail_id 选择相应的行。
     */
    SelectRowByField(field, value) {
        let item = this.data.find((item) => { return item[field] == value });
        if (!item || item.length > 0) return;
        if (!item.resource_detail_id) return;
        this.SelectRowByKey(item.resource_detail_id);
    }

    /**
     * 根据指定字段和值选择行。
     * 
     * @param {string} field - 要匹配的字段名。
     * @param {any} values - 要匹配的字段值。
     * 
     * @returns {void} 
     * 
     * 如果未找到匹配项或匹配项的长度大于0，函数将直接返回。
     * 如果找到的项没有 resource_detail_id，函数也将返回。
     * 否则，将通过 resource_detail_id 选择相应的行。
     */
    SelectRowsByField(field, values) {
        if (!Array.isArray(values)) return;
        let items = this.data.filter((item) => { return values.includes(item[field]) });
        const selectIds = [];
        items.forEach(item => {
            selectIds.push(item.resource_detail_id);
        });
        this.$dxTable.selectRows(selectIds, this.#option.prop.允许多选);
        this.$dxTable.navigateToRow(selectIds[0]);

    }

    /**
     * 获取当前选择的数据，多选时会返回多行数据，单选时会返回一行数据
     * @returns {Array} 选择的数据（数组）
     */
    GetSelectData() {
        if (!this.$dxTable) return;
        const data = this.$dxTable.getSelectedRowsData();
        data.forEach(oneData => {
            //简单明细选项需要特殊处理
            this.#option.view.view_columns.forEach(column => {
                if (column.data_use_type_id === publicConstVar.数据类型.明细简单选项) {
                    let assemble = false;
                    let value = oneData[column.owner_resource_type_rel_id];
                    try {
                        value = JSON.parse(value);  //如果原本就是json字符串，则不处理
                    } catch (error) {
                        assemble = true;
                        value = {};
                    }
                    if (assemble === true) {
                        value[oneData[column.owner_resource_type_rel_id]] = oneData[column.owner_resource_type_rel_id + "_Name"];
                        if (Object.keys(value).length > 0) {
                            value = JSON.stringify(value);
                        }
                        oneData[column.owner_resource_type_rel_id] = value;
                    }
                }
            });
        });
        return data;
    }

    /**
     * 根据ID数组取消选中
     * @returns {ids} 选择的数据（数组）
     */
    DeSelectData(ids) {
        if (!Array.isArray(ids)) return;
        return this.$dxTable.deselectRows(ids);
    }

    /**
     * 重新加载整个列表，而不只是从新加载数据
     * 通过调用私有方法 #InitDom 重新初始化页面DOM结构
     * @private
     * @function ReLoadDom
     */
    ReLoadDom() {
        this.#InitDom();
    }

    async TriggerAction(action, data) {
        switch (action.OperId) {
            // case OperationName.RenameDetail: {

            //     break;
            // }
            case "bec69e2e-0e59-6982-d832-693702375d71":    //关闭弹窗
                if (this.#option.onResult) {
                    layer.closeAll();
                    this.#option.onResult(result);
                } else {
                    parent?.layer?.closeAll();
                }
                break;
            case OperationName.UpdateDetail: {
                switch (data[ParameterName["数据更新方式"]]) {
                    // 删除
                    case "删除": {
                        //如果存在文件，还需要删除对应的文件
                        // const deleteData = this.GetSelectData();
                        let deleteData = data["be81ec5c-225b-4ea3-a976-926c275f66a6"];
                        if (!Array.isArray(deleteData)) {
                            deleteData = [deleteData];
                        }
                        //删除文件
                        deleteData.forEach(oneData => {
                            for (let key in oneData) {
                                const findColumn = this.#option.view.view_columns.find(m => m.owner_resource_type_rel_id === key);
                                if (findColumn) {
                                    if (findColumn?.data_base_type_id == publicConstVar.数据基类.文件) {
                                        const markClass = new Marks();
                                        let fileValues = oneData[key];
                                        if (fileValues) {
                                            if (typeof fileValues == "string") fileValues = JSON.parse(fileValues);
                                            if (fileValues.length > 0) {
                                                fileValues.forEach(oneFile => {
                                                    markClass.DeleteFile(oneFile.fileId, oneFile.storageTag);
                                                });
                                            }
                                        }
                                    }
                                }
                            }
                            // 资源明细数据（待删除的整体数据）
                            this.DeleteRowData(oneData);
                        });


                        break;
                    }
                    // 新增
                    case "新增": {
                        let inInsertData = data["be81ec5c-225b-4ea3-a976-926c275f66a6"];
                        if (inInsertData) {
                            if (!Array.isArray(inInsertData)) {
                                //修改的单记录视图和列表视图可以不一致，所以列也不一致，所以单记录视图返回的数据结构在表格中是不能直接使用的，可能会多节点，或者少节点，所以要重新去查
                                let detailData = PageApi.GetResourceDetailRelByResTypeIdAndViewId(this.#option.view.view_type_id, this.#option.view.view_id, inInsertData.resource_detail_id, this.AllowSwitchDomain);
                                if (detailData.length > 0) {
                                    this.InsertRowData(detailData[0]);
                                }
                            } else if (Array.isArray(inInsertData)) {
                                inInsertData.forEach(oneData => {
                                    let detailData = PageApi.GetResourceDetailRelByResTypeIdAndViewId(this.#option.view.view_type_id, this.#option.view.view_id, oneData.resource_detail_id, this.AllowSwitchDomain);
                                    if (detailData.length > 0) {
                                        this.InsertRowData(detailData[0]);
                                    }
                                });
                            }
                        }
                        break;
                    }
                    // 修改
                    case "修改": {
                        let inUpdateData = data["be81ec5c-225b-4ea3-a976-926c275f66a6"];
                        if (inUpdateData) {
                            if (!Array.isArray(inUpdateData)) {
                                //修改的单记录视图和列表视图可以不一致，所以列也不一致，所以单记录视图返回的数据结构在表格中是不能直接使用的，可能会多节点，或者少节点，所以要重新去查
                                let detailData = PageApi.GetResourceDetailRelByResTypeIdAndViewId(this.#option.view.view_type_id, this.#option.view.view_id, inUpdateData.resource_detail_id, this.AllowSwitchDomain);
                                if (detailData.length > 0) {
                                    this.UpdateRowData(detailData[0]);
                                } else {
                                    this.DeleteRowData(inUpdateData);
                                }
                            } else if (Array.isArray(inUpdateData)) {
                                inUpdateData.forEach(oneData => {
                                    let detailData = PageApi.GetResourceDetailRelByResTypeIdAndViewId(this.#option.view.view_type_id, this.#option.view.view_id, oneData.resource_detail_id, this.AllowSwitchDomain);
                                    if (detailData.length > 0) {
                                        this.UpdateRowData(detailData[0]);
                                    } else {
                                        this.DeleteRowData(oneData);
                                    }
                                })
                            }
                        }
                        break;
                    }
                }
                break;
            }
        }
    }

    /**
     * 初始化dom
     */
    #InitDom() {
        const _this = this;

        this.#editInTable = this.#option.prop.默认表内编辑;

        if (HrsStandardConcept.IsNewHand()) {
            this.isNewHand = true;
        }
        this.innerHTML = "";
        this.$container = $(`<div></div>`);
        this.$container.addClass("zl-list-container");
        this.appendChild(this.$container[0]);
        this.$container.css("position", "relative");

        //添加一个获取焦点的文本框，只是用来设置焦点，因为在使用小键盘上下切换选中行时，如果表格设置了虚拟滚动，则在重新加载每页数据时，会丢失焦点，其他设置焦点的方式存在问题，所以需要一个input来专门获取焦点
        this.$focusInput = $(`<input type="text" class="view-table-table-focus-input" aria-label="focusHelper">`);
        this.$container.append(this.$focusInput);

        //表格名称
        if (this.#option.showName && !this.#option.prop.隐藏展现名称 && this.#option.viewShow.ViewShowName) {
            this.$tableNameContainer = $(`<div class="view-table-table-name"></div>`);
            this.$container.append(this.$tableNameContainer);
        }

        //工具栏
        this.$toolbarContainer = $(`<div class="view-table-toolbar-container"></div>`);
        this.$container.append(this.$toolbarContainer);
        this.$toolBar = $(`<div class="view-table-toolbar"></div>`);
        this.$toolbarContainer.append(this.$toolBar);

        //资源说明部分
        if (this.#option.view.descProps) {
            this.$resourceDescriptionContainer = $(`<div class="view-table-resource-description"></div>`);
            this.$container.append(this.$resourceDescriptionContainer);
        }

        //过滤栏
        if (this.#option.view.view_query_filter_list && this.#option.view.view_query_filter_list.length > 0 || this.#option.view.column_filter_position_list && this.#option.view.column_filter_position_list.length > 0) {
            this.$filterContainer = $(`<div class="view-table-filter-container"></div>`);
            this.$container.append(this.$filterContainer);
        }

        //修改列的侧边栏
        this.$columnEditSidebarContainer = $(`<div class="view-table-column-edit-sidebar"></div>`);
        this.$container.append(this.$columnEditSidebarContainer);

        // 配置分组块显示
        let isDisplayBlock = (this.#option.prop["分组列"] && (this.#option.prop["分组块显示"] ?? false)) ? "view-table-ground" : "";
        //数据展示部分
        this.$dataContainer = $(`<div class="view-table-data-container ${isDisplayBlock}"></div>`);
        this.$container.append(this.$dataContainer);

        //表格容器
        this.$tableContainer = $(`<div class="view-table-table"></div>`);
        this.$dataContainer.append(this.$tableContainer);

        //新增列按钮，使用另外一个表格实现
        if (this.#option.useAsComponent == false && this.#option.view.authority_type == "M") {
            this.$addColumnButtonContainer = $(`<div class="view-table-add-column"></div>`);
            this.$dataContainer.append(this.$addColumnButtonContainer);
        } else {
            this.$tableContainer.css({
                "max-width": "100%",
                "flex": "100%"
            });
        }

        //编辑数据侧边栏
        this.$editDataSidebarContainer = $(`<div class="view-table-edit-data-sidebar"></div>`);
        this.$container.append(this.$editDataSidebarContainer);

        //右键菜单
        this.$contextMenu = $(`<div id="tableContextMenu_${this._id}"></div>`);
        this.$container.append(this.$contextMenu);

        this.#ChangeView();

        this.#CreateFilterRow();

        // 监听虚拟滚动下高度变化
        this.#ObserverContainerHeightChange();

        this.$container.on("click", function (e) {
            const td = e.target.closest("td");
            if (!td) return;
            if (td.getAttribute("role") != "gridcell") return;
            //移除其他列的选中效果
            _this.$container.find(".dx-grid-td-selected").removeClass("dx-grid-td-selected").removeClass("dx-grid-td-selected-border");
            //给点击列添加选中效果
            td.classList.add("dx-grid-td-selected");
            if (_this.#option.prop.允许选中单元格) {
                td.classList.add("dx-grid-td-selected-border");
            }
        })

        document.onpaste = function (e) {
            if (_this.selectedHeaderColumn) {
                //在列头上粘贴
                if (_this.#editInTable !== true || _this.#option.useAsComponent == true || (_this.#option.view.authority_type == "W" || _this.#option.view.authority_type == "M")) return;
                e.stopPropagation();
                const clipboardData = e.clipboardData || window.clipboardData;
                const pastedText = clipboardData.getData('text'); // 从剪贴板中获取纯文本内容
                return _this.#PasteDataOnHeader(pastedText);
            }
        }

        //获取选中的列头
        document.onclick = function (e) {
            _this.selectedHeaderColumn = null;
            const target = e.target;
            const td = target.closest("td");
            if (!td) return;
            const role = td.getAttribute("role");
            if (role == "columnheader") {
                _this.selectedHeaderColumn = td;
            }
        }

        //鼠标上下键切换选中行
        _this.$container.keyup(function (e) {
            e.preventDefault();
            e.stopPropagation();
            //当在td或者设置焦点的文本框上按上下键才移动选中行，其他的由标签自己内部处理（表内编辑状态）
            if (e.target.nodeName !== "TD" && !e.target.classList.contains("view-table-table-focus-input")) return;
            if (e.key === "ArrowUp") {
                if (_this.#option.prop.允许多选 === true) return;
                let selectRow = _this.$dxTableContainer.find(".dx-datagrid-rowsview tr.dx-selection");
                if (selectRow.length > 0) {
                    selectRow = selectRow[0];
                    let previousSibling = selectRow.previousSibling;
                    while (previousSibling && previousSibling.classList.contains("dx-group-row") && previousSibling.classList.contains("dx-virtual-row") == false) {
                        previousSibling = previousSibling.previousSibling;
                    }
                    if (previousSibling && previousSibling.classList.contains("dx-virtual-row") == false) {
                        const resource_detail_id = previousSibling.getAttribute("data-uniqueid");
                        _this.SelectRowByKey(resource_detail_id);
                        _this.$focusInput.focus();
                    }
                }
            } else if (e.key === "ArrowDown") {
                if (_this.#option.prop.允许多选 === true) return;
                let selectRow = _this.$dxTableContainer.find(".dx-datagrid-rowsview tr.dx-selection");
                if (selectRow.length > 0) {
                    selectRow = selectRow[0];
                    let nextElementSibling = selectRow.nextElementSibling;
                    while (nextElementSibling && nextElementSibling.classList.contains("dx-group-row") && nextElementSibling.classList.contains("dx-freespace-row") == false) {
                        nextElementSibling = nextElementSibling.nextElementSibling;
                    }
                    if (nextElementSibling && nextElementSibling.classList.contains("dx-freespace-row") == false) {
                        const resource_detail_id = nextElementSibling.getAttribute("data-uniqueid");
                        _this.SelectRowByKey(resource_detail_id);
                        _this.$focusInput.focus();
                    }
                }
            }
        });

        // document.addEventListener("keyup", function (e) {

        // })
    }

    /**
     * 初始化过滤行
     * reLoad      是否重新加载
     */
    #CreateFilterRow(reLoad) {
        const _this = this;
        if (this.#option.view.view_query_filter_list && this.#option.view.view_query_filter_list.length > 0 || this.#option.view.column_filter_position_list && this.#option.view.column_filter_position_list.length > 0) {
            this.CreateDataFilter({
                container: this.$filterContainer[0],
                view: this.#option.view,
                reLoad: reLoad,
                component: this,
                callBack: function (data, type) {
                    if (_this.$dxTable) {
                        _this.dataLoaded = false;   //重新加载数据之前重置状态
                        _this.$dxTable.option({
                            "dataSource": data
                        });
                    }
                    if (type == "server") {
                        _this.#option.data = data;
                        _this.#CreateFilterRow(true);
                    }
                    if (_this.#option.onHeaderFilter) {
                        _this.#option.onHeaderFilter(_this, data)
                    }

                    if (_this.#editInTable && !_this.HasNullRow() && _this.data.length === 0) {    //如果开启了默认表内编辑，则需要在末尾添加一个空行
                        _this.AddNullRow();
                    }
                }
            })
        } else {
            if (this.#editInTable && !this.HasNullRow() && _this.data.length === 0) {    //如果开启了默认表内编辑，则需要在末尾添加一个空行
                this.AddNullRow();
            }
        }
    }

    /**
     * 切换视图
     */
    #ChangeView() {
        const _this = this;
        if (!this.#option.view) return;
        let diffHeight = 0;
        //显示资源说明
        if (this.#option.view.descProps) {
            this.ShowResourceDescribe(this.$resourceDescriptionContainer[0], this.#option.view);
            //重新计算表格容器的高度
            const descriptionContainerHeight = this.$resourceDescriptionContainer.height();
            diffHeight = descriptionContainerHeight;
        }
        this.$dataContainer.attr("style", `--tableheight:${diffHeight}px`);
        if (this.$filterContainer && this.$filterContainer.length > 0) {
            this.$filterContainer.attr("style", `--tableheight:${diffHeight}px`);
        }

        //表格
        this.#InitTable();

        //表格名称
        if (this.#option.showName && !this.#option.prop.隐藏展现名称 && this.#option.viewShow.ViewShowName) {
            let textEle = $(`<span class="zl-resource-tip-span">${this.#option.viewShow.ViewShowName}</span>`);
            this.$tableNameContainer.html(textEle);
            if (_this.#option.useAsComponent !== true) {
                //视图设置按钮
                const $viewSetBtn = $(`<div class="header-tools-view-set-btn" title="视图设置">
                                        <svg t="1730786970755" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="27709" width="18" height="18"><path d="M833.75 911.25l136.25-170L900 630l11.25-51.25 110-67.5-48.75-213.75-128.75-15-32.5-41.25L825 111.25 627.5 15l-91.25 91.25-52.5 0-91.25-92.5L195 107.5l15 128.75-32.5 41.25L48.75 291.25 1.25 505l110 70L122.5 625l-68.75 108.75 136.25 172.5 122.5-42.5 47.5 23.75 42.5 122.5L622.5 1012.5l42.5-122.5 47.5-22.5L833.75 911.25zM566.25 933.75l-107.5-1.25-35-101.25-106.25-51.25-100 35L150 730l56.25-90L180 525l-90-57.5L112.5 363.75l106.25-11.25 72.5-91.25-12.5-106.25 96.25-46.25 75 76.25 117.5 1.25 75-75 96.25 47.5-11.25 106.25 73.75 92.5 106.25 12.5 23.75 105-90 56.25-26.25 115 57.5 90-66.25 83.75-100-36.25-106.25 50L566.25 933.75zM662.5 391.25c-67.5-85-191.25-100-275-32.5-83.75 67.5-97.5 190-30 275s191.25 100 275 32.5C717.5 600 730 476.25 662.5 391.25zM415 588.75c-42.5-53.75-33.75-131.25 18.75-172.5 52.5-41.25 130-32.5 172.5 20 42.5 53.75 33.75 131.25-18.75 172.5C533.75 651.25 456.25 642.5 415 588.75z" fill="currentColor" p-id="27710"></path></svg>
                                    </div>`);
                this.$tableNameContainer.append($viewSetBtn);
                $viewSetBtn.click(function (e) {
                    e.preventDefault();
                    layer.open({
                        type: 2,
                        shadeClose: true,
                        moveOut: true,
                        title: '视图设置',
                        shade: 0.3,
                        area: ['70%', '70%'],
                        content: `/sys/pageViewById?pageid=ec0c43aa-a26a-4333-9769-a4adbb534f5c&resourceId=${_this.#option.view.view_type_id}&viewId=${_this.#option.view.view_id}&udscode=${webapi.udsCode}`,
                    });
                });
            }

            if (this.isNewHand) {
                this.#CreateTips().then((tipEle) => {
                    tipEle.option = {
                        column: {
                            data_base_type_id: "",
                            column_prop_remark: this.#option.viewShow.ViewShowName,
                            column_prop_id: this.#option.view.view_type_id
                        },
                        value: this.#option.view.view_type_id,
                        isTitle: false
                    };
                    textEle.on("mouseenter", () => {
                        tipEle.mouseenterEvent(this.$tableNameContainer);
                    }).on("mouseleave", () => {
                        tipEle.mouseleaveEvent();
                    })
                    this.$tableNameContainer.append(tipEle);
                })
            }

            //讨论按钮
            if (window?.HrsEnv?.Release !== true) {
                const headerBtn = $(`<div class="header-tools-message-btn" title="讨论">
                        <svg t="1741593091273" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="10613" width="22" height="22">
                            <path d="M832 128H192c-70.656 0-128 57.344-128 128v384c0 70.656 57.344 128 128 128h127.808v65.408c0 24 13.44 45.568 34.944 56.192 8.896 4.288 18.368 6.464 27.776 6.464 13.504 0 26.88-4.416 38.08-12.992L570.048 768H832c70.656 0 128-57.344 128-128V256c0-70.656-57.344-128-128-128z m64 512c0 35.392-28.608 64-64 64l-272.576-0.064c-7.04 0-13.888 2.304-19.456 6.592L383.744 833.472v-97.536c0-17.664-14.336-31.936-31.936-31.936H192c-35.392 0-64-28.608-64-64V256c0-35.392 28.608-64 64-64h640c35.392 0 64 28.608 64 64v384zM320 384c-35.392 0-64 28.608-64 64 0 35.392 28.608 64 64 64 35.392 0 64-28.608 64-64 0-35.392-28.608-64-64-64z m192 0c-35.392 0-64 28.608-64 64 0 35.392 28.608 64 64 64 35.392 0 64-28.608 64-64 0-35.392-28.608-64-64-64z m192 0c-35.392 0-64 28.608-64 64 0 35.392 28.608 64 64 64 35.392 0 64-28.608 64-64 0-35.392-28.608-64-64-64z" fill="currentColor" p-id="10614"></path>
                        </svg>
                    </div>`);
                headerBtn.click(() => {
                    const zldiscuss = document.querySelector('#zldiscuss');
                    if (zldiscuss) {
                        const id = this.#option.view.view_id;
                        const resId = this.#option.view.view_type_id;
                        const viewId = this.#option.view.view_id;
                        zldiscuss.LoadDiscuss(id, null, { sign: 1, resId, viewId });
                        zldiscuss.Show = true;
                    }
                })
                this.$tableNameContainer.append(headerBtn);
            }
        }
        this.#CreateToolBar();
    }

    /**
     * 创建工具栏
     */
    #CreateToolBar() {
        const _this = this;
        if (this.#option.viewShow) {
            let appendBtn = [];
            //是否创建表内编辑按钮,部件不支持表内编辑
            if ((this.#option.useAsComponent == true ? false : this.#option.prop.是否表内编辑) && (this.#option.view.authority_type == "W" || this.#option.view.authority_type == "M") && this.#option.view.is_read_only !== "True" && this.#option.prop.默认表内编辑 != true) {
                appendBtn = [
                    {
                        "id": uuid(),
                        "beginGroup": false,
                        "caption": this.EditInTableBtnName ?? "在网格视图中编辑",
                        "text": this.EditInTableBtnName ?? "在网格视图中编辑",
                        "isAppendBtn": true,//追加的按钮这个属性必须要设置
                        "src": `<svg t="1736582477944" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="6402" width="16" height="16"><path d="M896 128H128c-35.2 0-64 28.8-64 64v640c0 35.2 28.8 64 64 64h768c35.2 0 64-28.8 64-64V192c0-35.2-28.8-64-64-64zM352 832H128V672h224v160z m0-224H128V448h224v160z m0-224H128V224h224v160z m256 448H416V672h192v160z m0-224H416V448h192v160z m0-224H416V224h192v160z m288 448H672V672h224v160z m0-224H672V448h224v160z m0-224H672V224h224v160z" fill="currentColor" p-id="6403"></path></svg>`,
                        onAppendBtnClick: function (e) {
                            //表内编辑时，默认在末尾新增一个空行
                            if (_this.#editInTable == true) {
                                _this.#editInTable = false;
                                e.component.option("text", "在网格视图中编辑");
                                _this.EditInTableBtnName = "在网格视图中编辑";
                                _this.DeleteNullRow();
                            } else {
                                _this.#editInTable = true;
                                e.component.option("text", "退出网格视图编辑");
                                _this.EditInTableBtnName = "退出网格视图编辑";
                                if (_this.data.length == 0) _this.AddNullRow();
                            }
                            _this.#ChangeEditState();
                        }
                    },
                    {
                        "beginGroup": true
                    }
                ]
            } else if ((this.#option.view.authority_type == "W" || this.#option.view.authority_type == "M") && this.#option.view.is_read_only !== "True" && this.#option.prop.默认表内编辑 === true) {
                if (_this.data.length == 0) _this.AddNullRow();
            }
            if (this.#option.showAllBtn == true && window?.HrsEnv?.Release !== true && this.#option.prop["显示全部查看"] === true) {
                // 检查窗口是否是最顶层窗口
                if (window.top === window.self) {
                    //只有顶层列表才处理全部查看
                    appendBtn.push({
                        "id": uuid(),
                        "beginGroup": false,
                        "caption": "全部查看",
                        "text": "全部查看",
                        "isAppendBtn": true,//追加的按钮这个属性必须要设置
                        "src": `<svg t="1736582477944" class="icon icon-hide-primary" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="6402" width="16" height="16"><path d="M896 128H128c-35.2 0-64 28.8-64 64v640c0 35.2 28.8 64 64 64h768c35.2 0 64-28.8 64-64V192c0-35.2-28.8-64-64-64zM352 832H128V672h224v160z m0-224H128V448h224v160z m0-224H128V224h224v160z m256 448H416V672h192v160z m0-224H416V448h192v160z m0-224H416V224h192v160z m288 448H672V672h224v160z m0-224H672V448h224v160z m0-224H672V224h224v160z" fill="currentColor" p-id="6403"></path></svg>`,
                        onAppendBtnClick: (e) => {
                            let { view_type_id } = this.View;
                            if (view_type_id) {
                                //const currentUrl = new URL(window.location.href);
                                //currentUrl.searchParams.set('id', view_type_id);
                                let url = `/${webapi.sysName}/dashboard?id=${view_type_id}`;
                                window.open(url, '_blank');
                            }
                        }
                    })
                }
            }

            if (!this.#rightClickMenu) {
                this.#rightClickMenu = new RightClickMenu(this.ownerContextObj ?? this);
            }

            if (this.#option.showToolBtn !== false) {
                this.#rightClickMenu.Load({
                    Opers: this.#option.view.Opers,
                    toolBarContainer: this.$toolBar, //工具栏容器
                    appendBtn: appendBtn,
                    appendBtnPosition: "before",    //before=在前面，after=在后面
                    viewReadOnly: this.#option.view.is_read_only, //视图只读
                });
            }
        }
    }

    /**
     * 切换编辑状态
     */
    #ChangeEditState() {
        const $editors = this.$tableContainer.find(".Data");
        if (this.#editInTable == true) {
            this.reletionLinkChange.isReadDisabled = true;
            $editors.removeAttr("disabled");
            for (let editor of $editors) {
                const owner_resource_type_rel_id = editor.getAttribute("data-id");
                const findColumn = this.#option.view.view_columns.find(c => c.owner_resource_type_rel_id == owner_resource_type_rel_id);
                if (findColumn) {
                    if (findColumn.data_use_type_id == publicConstVar.数据类型.视图选项 || findColumn.data_use_type_id == publicConstVar.数据类型.明细简单选项) {
                        //获取选项的视图信息
                        const viewId = editor.getAttribute("data-option-view");
                        if (!viewId) {
                            //显示名称
                            let column_display_name = findColumn.column_display_name;
                            if (findColumn.column_display_name_exp) {
                                column_display_name = Expression.ExecuteViewColumnExpression(findColumn.column_display_name_exp, this.#option.view, findColumn.owner_resource_type_rel_id);
                            }
                            if (findColumn.data_use_type_id == publicConstVar.数据类型.视图选项) {
                                console.error(`视图选项【${column_display_name}】必须要有【data-option-view】属性，否则无法加载选项数据。当前部件视图ID【${this.#option.view.view_id}】视图名称【${this.#option.view.view_name}】`);
                            } else if (findColumn.data_use_type_id == publicConstVar.数据类型.明细简单选项) {
                                console.error(`明细简单选项【${column_display_name}】必须要有【data-option-view】属性，否则无法加载选项数据。当前部件视图ID【${this.#option.view.view_id}】视图名称【${this.#option.view.view_name}】`);
                            }
                        } else {
                            const udsCodeId = editor.getAttribute("data-option-source");
                            const viewInfo = webapi.GetResourceViewDataForSetUp(viewId, "", "", "", udsCodeId);
                            editor.view = viewInfo;
                        }
                        editor.classObj.ReGetSelectOptionData();
                    }
                }
            }
            OptionBuffer.RequestOptionBuffer();//从缓存中添加选项数据
        } else {
            $editors.attr("disabled", "disabled");
            this.reletionLinkChange.isReadDisabled = false;
        }

        //计算列宽
        const showColumns = this.#option.view.view_columns.filter(m => m.show_tag !== false && m.owner_resource_type_rel_id != this.#option.分组列);
        if (showColumns.length == 1) return;
        this.$dxTable.beginUpdate();
        this.#option.view.view_columns.forEach(column => {
            if (this.updateWidth[column.owner_resource_type_rel_id]) {
                let columnWidth = this.updateWidth[column.owner_resource_type_rel_id].width;
                let valueWidth = this.updateWidth[column.owner_resource_type_rel_id].valueWidth;
                let blnFind = false;
                let addWidth = 0;
                let minWidth = 0;
                if (this.#editInTable == true) {
                    switch (column.data_base_type_id) {
                        case publicConstVar.数据基类.选项:
                            blnFind = true;
                            addWidth = 80;
                            break;
                        case publicConstVar.数据基类.复合:
                            blnFind = true;
                            addWidth = 80;
                            break
                        case publicConstVar.数据基类.文件:
                            blnFind = true;
                            addWidth = 64;
                            break
                    }
                    switch (column.data_use_type_id) {
                        case publicConstVar.数据类型.时间:
                            blnFind = true;
                            addWidth = 35;
                            minWidth = 91;
                            break;
                        case publicConstVar.数据类型.日期:
                            blnFind = true;
                            addWidth = 30;
                            minWidth = 125;
                            break;
                        case publicConstVar.数据类型.月:
                            blnFind = true;
                            addWidth = 20;
                            minWidth = 116;
                            break;
                        case publicConstVar.数据类型.周:
                            blnFind = true;
                            addWidth = 40;
                            minWidth = 150;
                            break;
                        case publicConstVar.数据类型.SVG文本:
                            blnFind = true;
                            addWidth = 96;
                            break;
                    }
                }
                if (Math.max(valueWidth + addWidth, minWidth) > columnWidth && blnFind) {
                    this.$dxTable.columnOption(column.owner_resource_type_rel_id, "width", Math.max(valueWidth + addWidth, minWidth));
                }
            }
        });
        this.$dxTable.endUpdate();

        this.#AddFastAddRow();
    }

    /**
     * 分块显示时，添加快速新增行的按钮
     */
    #AddFastAddRow() {
        setTimeout(() => {
            const _this = this;
            $(".dx-group-row-add-new-row").remove();    //移出所有分块的快速添加数据行
            //分块显示时，在每个块底部添加一个新增行按钮
            if (this.#option.prop.分组列 && this.#option.prop.分组块显示 && this.#option.prop.快捷行新增 == true && this.#editInTable == true) {
                const $firstGroupRow = this.$tableContainer.find(".dx-scrollable-wrapper").find("tbody").children(".dx-group-row").first();
                if ($firstGroupRow.length > 0) {
                    let $nextGroupRow = $firstGroupRow.nextAll('.dx-group-row').first();
                    while ($nextGroupRow.length > 0) {
                        const $groupDiv = $('<tr><td class="dx-group-row-add-new-row-td"><svg t="1732176180462" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="4178" width="16" height="16"><path d="M544 213.333V480h266.667v64H544v266.667h-64V544H213.333v-64H480V213.333z" p-id="4179" fill="currentColor"></path></svg></td></tr>').addClass("dx-group-row-add-new-row");

                        //获取分组行的上一个数据行，然后通过索引值获取对应的行数据
                        const dataRowElement = $nextGroupRow.prevAll('.dx-data-row').first();
                        const rowIndex = dataRowElement.attr("aria-rowindex");
                        const key = this.$dxTable.getKeyByRowIndex(parseInt(rowIndex) - 1);
                        const rowData = this.#option.data.find(m => m.resource_detail_id == key);
                        if (rowData) {
                            $groupDiv.attr("data-group", rowData[this.#option.prop.分组列]);
                            if (rowData.hasOwnProperty(this.#option.prop.分组列 + "_Name")) {
                                $groupDiv.attr("data-group-name", rowData[this.#option.prop.分组列 + "_Name"]);
                            }
                        }
                        $nextGroupRow.before($groupDiv);
                        $groupDiv.click(function (e) {
                            e.preventDefault();
                            //点击新增行
                            const newRow = {}
                            const group = $(this).attr("data-group");
                            const groupName = $(this).attr("data-group-name");
                            newRow[_this.#option.prop.分组列] = group;
                            if (groupName) {
                                newRow[_this.#option.prop.分组列 + "_Name"] = groupName;
                            }
                            _this.AddNullRow(newRow);
                            //因为新增空行之后没有重绘表格，会导致新增按钮在空行之上，这是不敌的，新增按钮应该在空行之下，所以每次新增空行之后需要重新绘制新增按钮
                            $(".dx-group-row-add-new-row").remove();
                            setTimeout(() => {
                                _this.#AddFastAddRow();
                            }, 100);
                        });

                        $nextGroupRow = $nextGroupRow.nextAll('.dx-group-row').first();
                    }

                    //最后一个分组的最后一行
                    if ($nextGroupRow.length == 0) {
                        const $groupDiv = $('<tr><td class="dx-group-row-add-new-row-td"><svg t="1732176180462" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="4178" width="16" height="16"><path d="M544 213.333V480h266.667v64H544v266.667h-64V544H213.333v-64H480V213.333z" p-id="4179" fill="currentColor"></path></svg></td></tr>').addClass("dx-group-row-add-new-row");
                        const $lastRow = this.$tableContainer.find(".dx-scrollable-wrapper").find("tbody").children(".dx-data-row").last();
                        if ($lastRow.length > 0) {
                            //获取分组行的索引值，然后通过索引值获取对应的行数据
                            const rowIndex = $lastRow.attr("aria-rowindex");
                            const key = this.$dxTable.getKeyByRowIndex(parseInt(rowIndex) - 1);
                            const rowData = this.#option.data.find(m => m.resource_detail_id == key);
                            if (rowData) {
                                $groupDiv.attr("data-group", rowData[this.#option.prop.分组列]);
                                if (rowData.hasOwnProperty(this.#option.prop.分组列 + "_Name")) {
                                    $groupDiv.attr("data-group-name", rowData[this.#option.prop.分组列 + "_Name"]);
                                }
                            }

                            $lastRow.after($groupDiv);
                            $groupDiv.click(function (e) {
                                e.preventDefault();
                                //点击新增行
                                const newRow = {}
                                const group = $(this).attr("data-group");
                                const groupName = $(this).attr("data-group-name");
                                newRow[_this.#option.prop.分组列] = group;
                                if (groupName) {
                                    newRow[_this.#option.prop.分组列 + "_Name"] = groupName;
                                }
                                _this.AddNullRow(newRow);
                                //因为新增空行之后没有重绘表格，会导致新增按钮在空行之上，这是不敌的，新增按钮应该在空行之下，所以每次新增空行之后需要重新绘制新增按钮
                                $(".dx-group-row-add-new-row").remove();    //移出所有分块的快速添加数据行
                                setTimeout(() => {
                                    _this.#AddFastAddRow();
                                }, 100);
                            });

                        }
                    }
                }
            }
        }, 100);
    }

    /**
     * 初始化dom
     */
    #InitTable() {
        let _this = this;
        this.$tableContainer.html("");
        this.$dxTableContainer = $(`<div></div>`);
        this.$tableContainer.append(this.$dxTableContainer);

        if (!this.#option.viewShow) {
            layer.msg("视图展现不存在");
            return;
        }

        let option = {
            dataSource: this.#option.data ?? [],
            keyExpr: 'resource_detail_id',
            height: "100%",
            allowColumnReordering: true,
            showBorders: false,
            showRowLines: true,
            columnAutoWidth: true,
            allowColumnResizing: true,
            hoverStateEnabled: false,   //鼠标移动到行上时，不突出显示行
            columnResizingMode: "widget",//拖动改变列宽时，后面的列一起移动
            selection: {
                mode: this.#option.prop.允许多选 === true ? 'multiple' : 'single',
                showCheckBoxesMode: 'always'
            },
            paging: {
                enabled: false // 强制关闭分页
            },
            searchPanel: {
                visible: this.#option.prop.是否搜索 ?? false,
                searchVisibleColumnsOnly: true   //只允许搜索看得见的列
            },
            noDataText: this.#option.prop.无数据文本 ?? "",
            rowAlternationEnabled: this.#option.prop.表格渐变行 ?? false,
            scrolling: {
                mode: this.#option.prop.虚拟加载 === true ? 'virtual' : 'standard',
                scrollByContent: false,
                // useNative:true//滚动条一直显示，不隐藏
            },
            export: {
                enabled: this.#option.prop.允许下载 ?? false,
            },
            grouping: {
                texts: {
                    groupContinuesMessage: "",
                }
            },
            headerFilter: {  //数据筛选
                visible: true,
                allowSearch: true,
                texts: {
                    ok: "确定"
                }
            },
            columns: this.#GetTableColumns(),
            summary: this.#GetSummary(),
            focusedRowEnabled: false,
            // 编辑时配置
            editing: {
                confirmDelete: false
            },
            groupPanel: {
                visible: this.#option.prop.分组方式 == "自定义分组",
                allowColumnDragging: this.#option.prop.分组方式 == "自定义分组",
                emptyPanelText: "拖拽列到此处进行分组"
            },
            onExporting: function (e) {
                let workbook = new ExcelJS.Workbook();
                let worksheet = workbook.addWorksheet('Employees');
                let index = {};
                DevExpress.excelExporter.exportDataGrid({
                    component: e.component,
                    worksheet,
                    autoFilterEnabled: true,
                    customizeCell: function (options) {
                        let { excelCell, gridCell } = options;
                        let { rowType, data, column: { dataField } } = gridCell;
                        switch (rowType) {
                            case 'group':
                                // 分组显示问题
                                if (excelCell.value && index[gridCell.value] !== undefined) {
                                    excelCell.value = excelCell.value.replace(gridCell.value, index[gridCell.value]);
                                }
                                break;
                            case 'data':
                                // 选项显示问题
                                if (data[dataField + '_Name']) {
                                    excelCell.value = data[dataField + '_Name']
                                }
                                break;
                        }
                    },
                    keepColumnWidths: true,
                }).then(() => {
                    workbook.xlsx.writeBuffer().then((buffer) => {
                        saveAs(new Blob([buffer], { type: 'application/octet-stream' }), `${_this.#option.viewShow.ViewShowName}.xlsx`);
                    });
                    OptionBuffer.RequestOptionBuffer();//从缓存中添加选项数据
                });
                e.cancel = true;
            },
            onRowDblClick: function (e) {
                if (_this.#editInTable == true) return;
            },
            onRowPrepared: function (e) {
                //处理联动填充
                _this.reletionLinkChange = new ReletionLinkChange({
                    container: e.rowElement,
                    columns: _this.#option.view.view_columns,
                    blnKeyEvent: false,  //不响应公共的回车事件，因为表格自己进行了处理
                    isLoadedExec: false, // 因为ExecuteChange已经默认执行了，不需要加载时注册统一执行
                    component: _this,
                    isReadDisabled: false,
                })
            },
            onContentReady(e) {
                try {

                    if (_this.dataLoaded != true) {
                        const data = e.component.option("dataSource");
                        //如果有当前选中行，则选中当前行 没得选中行时，选中第一行
                        if (_this.#currentRow && data && Array.isArray(data) && data.find(m => m.resource_detail_id === _this.#currentRow.resource_detail_id)) {
                            const selectKeys = [_this.#currentRow.resource_detail_id];
                            e.component.selectRows(selectKeys);
                            //这儿没生效
                            e.component.navigateToRow(selectKeys[0]);
                            if (_this.#option.onSelectDataChanged) {
                                _this.#option.onSelectDataChanged(_this.#currentRow, selectKeys, []);
                            }
                            //工具栏可用状态
                            _this.#CreateToolBar();

                            //触发联动
                            if (_this.#option.onLinkTrigger) {
                                _this.#option.onLinkTrigger(_this.#currentRow);
                            }
                        }
                        else {
                            //选中第一个数据行，因为第一行可能是分组行，如果有多个分组行，则需要一直向下查找到数据行
                            let selectIndex = 0;
                            let rowElement = e.component.getRowElement(selectIndex);
                            if (rowElement && rowElement.length > 0) {
                                while (rowElement && rowElement.length > 0 && !rowElement[0].classList.contains("dx-data-row")) {
                                    selectIndex++;
                                    rowElement = e.component.getRowElement(selectIndex);
                                }
                                _this.#option.prop.允许多选 === true ? e.component.focus() : e.component.selectRowsByIndexes(selectIndex);
                            }
                        }
                    }

                    if (_this.#editInTable == true) {
                        OptionBuffer.RequestOptionBuffer();//从缓存中添加选项数据
                    }
                    let $tds = e.element.find("tbody td");
                    $tds.off("keydown").on("keydown", function (e) {
                        e.stopPropagation();    //防止冒泡，敲击回车时，如果存在弹窗，那么会触发弹窗中的回车关闭弹窗，导致弹出一闪而逝
                        if (e.key == "Enter") {
                            if (e.target.localName != "textarea" && this.firstChild.localName != "zl-selectpopup") {
                                if (!e.target.value && e.target.hasAttribute("required")) return; //没有值且必填时时不跳转
                                try {
                                    let zlSelect = e.target.closest("hrs-select-simple");
                                    $(zlSelect.firstChild).dxSelectBox("instance").close();//关闭当前展开的下矿
                                } catch (error) { }
                                let nextTd = this.nextSibling;
                                //循环查找当前行中的列，直到找到可以编辑的列
                                while (nextTd && (nextTd.firstChild.hasAttribute("disabled") || nextTd.style.display == "none")) {
                                    nextTd = nextTd.nextSibling;
                                }
                                if (nextTd) {
                                    nextTd.firstChild.focus();

                                    //下拉框获取焦点之后自动展开，因为其他标签会报错，所以这里做容错处理
                                    try {
                                        $(nextTd.firstChild.firstChild).dxSelectBox("instance").open();
                                    } catch (error) { }

                                } else {
                                    let nextTr = this.parentNode.nextSibling;
                                    while (!nextTr.classList.contains("dx-data-row") && !nextTr.classList.contains("dx-freespace-row")) {
                                        nextTr = nextTr.nextSibling;
                                    }

                                    if (nextTr && nextTr.classList.contains("dx-data-row")) {
                                        nextTd = nextTr.firstChild;
                                        while (nextTd.firstChild.nodeName == '#text' || !nextTd.firstChild.classList.contains("Data")) {
                                            nextTd = nextTd.nextSibling;
                                        }
                                        nextTd.firstChild.focus();
                                        //下拉框获取焦点之后自动展开，因为其他标签会报错，所以这里做容错处理
                                        try {
                                            $(nextTr.firstChild.firstChild.firstChild).dxSelectBox("instance").open();
                                        } catch (error) { }
                                    } else {
                                        let rowIndex = parseInt(this.parentNode.getAttribute("aria-rowindex"));
                                        _this.AddNullRow();
                                        setTimeout(() => {
                                            rowIndex = rowIndex + 1;
                                            let nextTr = _this.$dxTable.element().find(`tr[aria-rowindex="${rowIndex}"]`)
                                            if (nextTr.length > 0 && nextTr[0].classList.contains("dx-data-row")) {
                                                nextTd = nextTr[0].firstChild;
                                                while (nextTd.firstChild.nodeName == '#text' || !nextTd.firstChild.classList.contains("Data")) {
                                                    nextTd = nextTd.nextSibling;
                                                }
                                                nextTd.firstChild.focus();
                                                //下拉框获取焦点之后自动展开，因为其他标签会报错，所以这里做容错处理
                                                try {
                                                    $(nextTr[0].firstChild.firstChild.firstChild).dxSelectBox("instance").open();
                                                } catch (error) { }
                                            }
                                        }, 200);
                                    }
                                }
                            }
                        }
                    });

                    //粘贴内容事件
                    $tds.off("paste").on('paste', function (e) {
                        e.stopPropagation();
                        if (_this.#editInTable !== true) return;
                        const activeTd = e.target.closest("td");
                        if (activeTd) {
                            const clipboardData = e.originalEvent.clipboardData || window.clipboardData;
                            const htmlText = clipboardData.getData('text/html');
                            if (htmlText.indexOf("colspan") > -1) {
                                layer.alert("粘贴的内容不能包含合并列，请检查");
                                return;
                            }
                            if (htmlText.indexOf("rowspan") > -1) {
                                layer.alert("粘贴的内容不能包含合并行，请检查");
                                return;
                            }
                            const pastedText = clipboardData.getData('text'); // 从剪贴板中获取纯文本内容
                            return _this.#PasteDataToTable(activeTd, pastedText);
                        }
                    })

                    //显示修饰属性
                    if (_this.#option.view.is_show_deco_prop == true) {
                        _this.#ShowColumnProperty();
                    }

                    //触发数据加载完成事件
                    if (_this.#option.onDataLoaded) {
                        //启用虚拟加载之后，在加载新的行时也会触发onContentReady，dataLoaded用于避免重复触发onDataLoaded事件
                        if (_this.#option.prop.虚拟加载 == true) {
                            if (_this.dataLoaded != true) { //防止重复触发数据加载完成事件
                                _this.#option.onDataLoaded();
                            }
                        } else {
                            _this.#option.onDataLoaded();
                        }
                    }
                    _this.dataLoaded = true;

                    if (_this.isHeardFilterData == true) {
                        _this.isHeardFilterData == false;
                        if (_this.#option.onHeaderFilter) {
                            let dataSource = e.component.getDataSource();
                            let filter = e.component.getCombinedFilter(true); // 获取当前的过滤条件,只能写在这个方法中，如果写在onOptionChanged中filter回去出来的结果会不对，导致后面过滤的数据也不对
                            _this.#ReplaceFilterSelectColumnId(filter);

                            // 通过数据源加载数据
                            dataSource.store().load({ filter: filter }).done(function (filteredData) {
                                _this.#option.onHeaderFilter(_this, filteredData)
                            });
                        }
                    } else if (_this.isOrderData == true) {
                        _this.isOrderData = false;
                    }

                    _this._htmlRenderPromise?.Release();
                    _this.#CalculateColumnWidth(!_this.#editInTable);

                    _this.canResizeColumn = true;   //控制在数据加载完之前不响应onOptionChanged中拖动列宽相关的代码，不然在初始化的时候也会进onOptionChanged中拖动列宽相关的代码


                    if (_this.#option.prop.分组列 && _this.#option.prop.分组块显示) {
                        //分块显示会增加分组行的高度，需要剪掉这些新增的高度，避免数据不多时也出现滚动条
                        const $freeSpaceRow = _this.$dxTableContainer.find(".dx-freespace-row");
                        if ($freeSpaceRow.length > 0) {
                            const $groupRow = e.element.find("tbody").children(".dx-group-row");
                            let addRowHeight = 16 * $groupRow.length;  //15是多出来的边框高度
                            const freeSpaceRowHeight = $freeSpaceRow.height();
                            if (freeSpaceRowHeight >= addRowHeight) {
                                setTimeout(() => {
                                    $freeSpaceRow.css("height", (freeSpaceRowHeight - addRowHeight) + "px");
                                }, 100);
                            }
                        }
                    }
                } finally {
                    _this._htmlRenderPromise?.Release();
                }

            },
            onOptionChanged: function (e) {
                if (e.name == "columns" && e.fullName.indexOf(".visibleIndex") > -1) {//拖动改变列序
                    // if (_this.#option.useAsComponent != true) {//作为部件使用时，不保存拖动后的列序
                    _this.#GetNewViewColumnSno(e.previousValue, e.value, e.component.option("columns"));
                    // }
                }
                if (e.name == "columns" && e.fullName.indexOf(".filterValues") > -1) {  //列头筛选变化
                    _this.isHeardFilterData = true;
                }
                if (e.name == "columns" && e.fullName.indexOf(".sortOrder") > -1) {  //排序
                    _this.isOrderData = true;
                }
                if (e.name == "columns" && e.fullName.indexOf(".width") > -1) { //拖动改变列宽
                    if (_this.canResizeColumn != true || _this.beginUpdateColumnWidth == true) return;
                    //设置延时，因为拖动过程中会不停的触发这个事件，但实际上只需要在拖动完成之后保存一次即可
                    if (_this.colResizeTimer) clearTimeout(_this.colResizeTimer);
                    _this.colResizeTimer = setTimeout(() => {
                        let colIndex;
                        const match = e.fullName.match(/\[(\d+)\]/); // 匹配 [数字]
                        if (match) {
                            colIndex = parseInt(match[1]); // 提取捕获组中的数字
                            const resizeColumn = _this.$dxTable.option("columns")[colIndex];
                            if (resizeColumn) {
                                const colKey = resizeColumn.Item.owner_resource_type_rel_id;
                                let storageKey = "";
                                if (_this.ownerContextObj) {
                                    //作为部件使用时
                                    storageKey = `qmlist-component-width-${_this.ownerContextObj.Id}`;
                                } else {
                                    //单独作为列表使用时
                                    storageKey = `qmlist-width-${_this.#option.viewShow.ViewShowId}`;
                                }
                                let storageColumnWidth = localStorage.getItem(storageKey);
                                if (storageColumnWidth) {
                                    storageColumnWidth = JSON.parse(storageColumnWidth);
                                } else {
                                    storageColumnWidth = {};
                                }
                                storageColumnWidth[colKey] = e.value;
                                localStorage.setItem(storageKey, JSON.stringify(storageColumnWidth));
                            }
                        }
                    }, 200);
                }
                if (e.name == "searchPanel" && e.fullName == "searchPanel.text") {  //本地过滤
                    setTimeout(() => {
                        let selectIndex = 0;
                        let rowElement = e.component.getRowElement(selectIndex);
                        if (rowElement && rowElement.length > 0) {
                            while (rowElement && !rowElement[0].classList.contains("dx-data-row")) {
                                selectIndex++;
                                rowElement = e.component.getRowElement(selectIndex);
                            }
                            _this.#option.prop.允许多选 === true ? e.component.focus() : e.component.selectRowsByIndexes(selectIndex);
                        }
                    }, 200);
                }
            },
            onSelectionChanged: function (selectedItems) {
                _this.#currentRow = selectedItems.selectedRowsData[0];
                if (_this.#option.onSelectDataChanged) {
                    _this.#option.onSelectDataChanged(selectedItems.selectedRowsData[0], selectedItems.currentSelectedRowKeys, selectedItems.currentDeselectedRowKeys);
                }
                //工具栏可用状态
                _this.#CreateToolBar();
                //触发联动,多选时不触发，多选时在点击事件中触发
                if (_this.#option.onLinkTrigger && _this.#option.prop.允许多选 !== true) {
                    _this.#option.onLinkTrigger(selectedItems.selectedRowsData[0]);
                }
                _this?.ZLDiscussHide();
            },
            onRowClick: function (e) {
                if (_this.#option.onLinkTrigger && _this.#option.prop.允许多选 === true) {
                    _this.#option.onLinkTrigger(e.data);
                }
            }
        }
        this.$dxTable = this.$dxTableContainer.dxDataGrid(option).dxDataGrid("instance");

        //右键选中处理
        this.onmousedown = function (e) {
            if (e.buttons == 2) {
                let tr = e.target.closest("tr");
                if (tr) {
                    let uniqueId = tr.getAttribute("data-uniqueid");
                    if (uniqueId) {
                        _this.$dxTable.selectRows([uniqueId], false);
                    } else {
                        _this.$dxTable.selectRows([], false);
                    }
                }

                const td = e.target.closest("td");
                if (!td) return;
                if (td.getAttribute("role") != "gridcell") return;
                //移除其他列的选中效果
                _this.$container.find(".dx-grid-td-selected").removeClass("dx-grid-td-selected").removeClass("dx-grid-td-selected-border");
                //给点击列添加选中效果
                td.classList.add("dx-grid-td-selected");
                if (_this.#option.prop.允许选中单元格) {
                    td.classList.add("dx-grid-td-selected-border");
                }
            }
        };

        //编辑数据侧边栏
        // this.#InitEditDataSidebar();

        //初始化新增列按钮,表格变化之后要重新初始化，因为表格可能会出现搜索框
        this.#InitAddColumnButton();
    }

    /**
     * 转换过滤条件，将选项列的列名替换为选项列的显示列名（_Name）
     * @param {*} filters 
     */
    #ReplaceFilterSelectColumnId(filters) {
        if (!filters) return;
        for (let i = 0; i < filters.length; i++) {
            if (Array.isArray(filters[i])) {
                this.#ReplaceFilterSelectColumnId(filters[i]);
            } else {
                const findColumn = this.#option.view.view_columns.find(m => m.owner_resource_type_rel_id == filters[i]);
                if (findColumn) {
                    if (findColumn.data_use_type_id == publicConstVar.数据类型.视图选项 || findColumn.data_use_type_id == publicConstVar.数据类型.明细简单选项) {
                        filters[i] = filters[i] + "_Name";
                    } else if (findColumn.data_use_type_id == publicConstVar.数据类型.编码选项) {
                        const regex = /data-option-code-list='([^']*)'/;
                        const match = findColumn.column_label_html.match(regex);
                        if (match && match[1]) {
                            const optionCodeList = match[1];
                            const arrOptions = optionCodeList.split(",");
                            arrOptions.forEach(arrOption => {
                                const arrOneOption = arrOption.split("|");
                                if (arrOneOption[1] == filters[2]) {
                                    filters[2] = arrOneOption[0];
                                }
                            });
                        }
                    }
                }
            }
        };
    }

    /**
     * 粘贴数据到表格
     * @param {*} pastedText 
     * @returns 
     */
    #PasteDataToTable(td, pastedText) {
        if (!td || !pastedText) return;
        if (!(pastedText.indexOf("\t") > -1 || pastedText.indexOf("\r\n") > -1)) return true;
        let txtTrs = pastedText.split("\r\n");
        const columns = this.$dxTable.option("columns");
        const data = this.data;
        const colKey = td.getAttribute("col-key");
        if (!colKey) {
            layer.msg("请在点击可以编辑的单元格再进行粘贴");
            return;
        }
        let rowIndex = parseInt(td.parentElement.getAttribute("aria-rowindex")) - 1;
        txtTrs.forEach(txtTr => {
            if (txtTr) {
                let txtTds = txtTr.split("\t");   //按照tab切割字符
                let tdIndex = 0;
                if (rowIndex + 1 > data.length) {
                    data.push({
                        save_sign: 0,
                        is_edit: true,
                        resource_detail_id: uuid(),
                    })
                }
                let findFirstColumn = false;  //已经找到当前需要粘贴数据的第一列
                columns.forEach(column => {
                    if (column.visible !== false) {
                        const dataField = column.dataField;
                        if (dataField == colKey || findFirstColumn == true) {
                            findFirstColumn = true;
                            if (tdIndex < txtTds.length) {
                                if (data[rowIndex].is_edit == true) {
                                    let pastTdText = txtTds[tdIndex].toString().trim();
                                    //如果第一个字符是双引号，则去掉双引号
                                    if (pastTdText.substr(0, 1) == "\"") {
                                        pastTdText = pastTdText.substr(1);
                                    }
                                    //如果最后一个字符是双引号，则去掉双引号
                                    if (pastTdText.substr(pastTdText.length - 1, 1) == "\"") {
                                        pastTdText = pastTdText.substr(0, pastTdText.length - 1);
                                    }
                                    //将两个双引号替换为一个双引号
                                    pastTdText = pastTdText.replaceAll("\"\"", "\"");
                                    data[rowIndex][dataField] = pastTdText;
                                    if (data[rowIndex].save_sign != 0 && data[rowIndex].save_sign != 1) data[rowIndex].save_sign = 1;
                                }
                            }
                            tdIndex++;
                        }
                    }
                });
                rowIndex++;
            }
        });
        this.$dxTable.option({
            "dataSource": data
        });
        this.#SavePasteData(data);
        this.#option.data = data;
        if (txtTrs.length > 0) {
            return false
        } else {
            return true;
        };
    }

    /**
     * 在列头上粘贴
     * @param {*} pastedText 
     */
    #PasteDataOnHeader(pastedText) {
        if (!pastedText) return;
        if (!(pastedText.indexOf("\t") > -1 || pastedText.indexOf("\r\n") > -1)) return true;
        let txtTrs = pastedText.split("\r\n");
        if (txtTrs.length < 1) return false;
        const headerDate = txtTrs[0];
        if (!headerDate) return false;
        let txtHeaders = headerDate.split("\t");   //按照tab切割字符
        const tableColumns = this.$dxTable.option("columns");

        //获取需要添加的列
        const waitAddColumns = [];
        txtHeaders.forEach(txtHeader => {
            const findColumn = tableColumns.find(m => m.caption == txtHeader);
            if (!findColumn) {
                waitAddColumns.push({
                    owner_resource_type_rel_id: uuid(),
                    column_display_name: txtHeader,
                });
            }
        });

        //重组需要粘贴的数据
        const waitPasteData = [];
        for (let i = 1; i < txtTrs.length - 1; i++) {   //第一行是列头，所以从第二行开始
            const newData = {};
            let txtTds = txtTrs[i].split("\t");   //按照tab切割字符
            txtHeaders.forEach((txtHeader, index) => {
                const findColumn = tableColumns.find(m => m.caption == txtHeader);
                if (findColumn) {
                    newData[findColumn.dataField] = txtTds[index];
                } else {
                    const findWaitAddColumn = waitAddColumns.find(m => m.column_display_name == txtHeader);
                    if (findWaitAddColumn) {
                        newData[findWaitAddColumn.owner_resource_type_rel_id] = txtTds[index];
                    }
                }
            });
            waitPasteData.push(newData);
        }

        //更新数据
        const tableData = this.$dxTable.getDataSource()._items;
        waitPasteData.forEach((oneData, index) => {
            if (tableData.length > index) {
                if (tableData[index].is_edit == true) {
                    if (tableData[index].save_sign != 0 && tableData[index].save_sign != 1) tableData[index].save_sign = 1;
                    tableData[index] = { ...tableData[index], ...oneData };
                }
            } else {
                tableData.push(
                    {
                        ...oneData,
                        save_sign: 0,
                        resource_detail_id: uuid(),
                        is_edit: true
                    }
                );
            }
        });
        this.#option.data = tableData;

        //保存列信息
        const dataIn = [];
        waitAddColumns.forEach(columnName => {
            dataIn.push({
                ResRelPropId: columnName.owner_resource_type_rel_id,
                ColumnName: columnName.column_display_name,
                DataUseTypeId: publicConstVar.数据类型.单行文本,   //默认为文本
                ViewIds: this.#GetSaveColumnViewIds(),
                ResourceTypeId: this.#option.view.view_type_id,
                SaveSign: 0
            })
        })
        if (dataIn.length > 0) {
            let result = hrsPost('/api/FormalResourceView/SaveResourcePageViewColumns', JSON.stringify(dataIn), '', {
                udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
            });
            if (result.Success == false) {
                zlHint.ShowError("保存列信息失败", '/api/FormalResourceView/SaveResourcePageViewColumns', JSON.stringify(dataIn), new Error(result.Msg));
                return;
            };
        }

        //保存数据
        this.#SavePasteData(tableData);

        //重新加载列表
        if (this.#option.onColumnChange) {
            this.#option.onColumnChange();
        }

        return true;
    }

    /**
     * 保存拖动之后的列序
     * @returns 
     */
    #GetNewViewColumnSno(previousValue, value, columnsBefore) {
        if (this.#option.useAsComponent) {
            //组件模式下，列序只保存到本地，不更新数据库；ownerContextObj.Id用于区分不同部件实例
            if (!this.ownerContextObj || !this.ownerContextObj.Id || !Array.isArray(columnsBefore)) return;
            if (previousValue === value) return;
            const storageKey = `qmlist-component-column-sno-${this.ownerContextObj.Id}`;
            //columnsBefore始终是原始列顺序；如果本地已保存过列序，后续拖动必须以上一次保存的列序作为拖动前顺序
            let columnsAfter = [...columnsBefore];
            const storageColumnsText = localStorage.getItem(storageKey);
            if (storageColumnsText) {
                const storageColumns = JSON.parse(storageColumnsText);
                if (Array.isArray(storageColumns)) {
                    //本地只保存dataField和caption，重新排序时需要用dataField映射回完整列对象，避免丢失列宽、模板等运行时配置
                    const columnsBeforeMap = {};
                    columnsBefore.forEach(column => columnsBeforeMap[column.dataField] = column);
                    const iconColumn = columnsBefore.find(column => column.dataField == "icon");
                    columnsAfter = storageColumns.map(column => columnsBeforeMap[column.dataField] ?? column);
                    //原始列中新增但本地列序没有的列追加到末尾，避免视图配置变更后新列被本地旧列序隐藏
                    columnsBefore.filter(column => column.dataField != "icon" && !storageColumns.some(storageColumn => storageColumn.dataField == column.dataField)).forEach(column => columnsAfter.push(column));
                    //icon是固定图标列，不写入本地列序；参与当前数组占位，保证DevExtreme传入的下标和当前列数组一致
                    if (iconColumn) columnsAfter.unshift(iconColumn);
                }
            }
            //按DevExtreme传入的拖动前后下标，移动当前被拖动的列；icon列不允许被拖动，也不允许其他列插入到icon前面
            const changeColumns = columnsAfter.splice(previousValue, 1);
            if (changeColumns.length === 0 || changeColumns[0].dataField == "icon") return;
            const newValue = columnsAfter.some(column => column.dataField == "icon") ? Math.max(value, 1) : value;
            columnsAfter.splice(newValue, 0, changeColumns[0]);
            //本地只保存列ID和列名，其他运行时节点不保存，避免下次读取到过期配置
            const storageColumns = columnsAfter.filter(column => column.dataField != "icon").map(column => {
                return {
                    dataField: column.dataField,
                    caption: column.caption
                }
            });
            localStorage.setItem(storageKey, JSON.stringify(storageColumns));
        } else {
            //非组件模式下，更新数据库
            let changeColumn = columnsBefore[previousValue];
            if (changeColumn.dataField == "icon") return;
            let newColumnSno = changeColumn.Item.column_sno + (value - previousValue);//之前的序号加上变化的跨度等于新的序号
            let result = hrsGet(`/api/FormalResourceView/UpdateResourcePageViewColumnSno?viewId=${this.#option.view.view_id}&columnId=${changeColumn.Item.column_id}&sno=${newColumnSno}`, '', {
                udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
            });
            if (result.Success == false) {
                zlHint.ShowError("更新列序号失败", '/api/FormalResourceView/UpdateResourcePageViewColumnSno', JSON.stringify({
                    viewId: this.#option.view.view_id,
                    columnId: changeColumn.Item.column_id,
                    sno: newColumnSno
                }), new Error(result.Msg));
                return;
            }
        }
    }

    /**
     * 获取表格列头
     * @returns 
     */
    #GetTableColumns() {
        let _this = this;
        let columns = [];
        //图标列（始终放在第一列）
        if (this.#option.view.view_column_icon_list && this.#option.view.view_column_icon_list.length > 0 || _this.isNewHand) {
            const view_column_icon_list = this.#option.view.view_column_icon_list;
            const iconColumn = {
                dataField: "icon",
                caption: "",
                allowSorting: false,
                width: "auto",
                minWidth: 31,
                Item: {
                    owner_resource_type_rel_id: "icon"
                },
                cellTemplate: (tdDom, tdMsg) => {
                    const rowData = tdMsg.data;
                    let iconHtml = ``;
                    view_column_icon_list.forEach(iconInfo => {
                        const findColumn = _this.#option.view.view_columns.find(m => m.column_id == iconInfo.column_id);
                        if (findColumn) {
                            const displayName = findColumn.column_display_name_exp ? Expression.ExecuteViewColumnExpression(findColumn.column_display_name_exp, _this.#option.view, findColumn.owner_resource_type_rel_id) : findColumn.column_display_name
                            const dataIconValue = rowData[findColumn.owner_resource_type_rel_id];
                            if (dataIconValue) {
                                if (findColumn.data_base_type_id == publicConstVar.数据基类.选项) {    //选项存在多选的情况
                                    const arrDataIconValue = dataIconValue.split(",");
                                    if (arrDataIconValue.indexOf(iconInfo.option_value) > -1) {
                                        iconHtml += `<div  class="view-table-cell-icon-list-item" title="${displayName}：${iconInfo.option_display_value}">${iconInfo.option_value_icon ?? ""}</div>`;
                                    }
                                } else {
                                    if ((dataIconValue == "True" || dataIconValue == true ? true : false) == (iconInfo.option_value == "True" || iconInfo.option_value == true ? true : false)) {
                                        iconHtml += `<div  class="view-table-cell-icon-list-item" title="${displayName}：${iconInfo.option_display_value}">${iconInfo.option_value_icon ?? ""}</div>`;
                                    }
                                }
                            }
                        }
                    });
                    tdDom.append($(`<div class="view-table-cell-icon-list">${iconHtml}</div>`));
                    if (_this.isNewHand && _this.View.view_type_id !== "e916d24e-c4df-480b-ab70-5011c632bdd0") {
                        // 图标的明细列标准概念
                        _this.#CreateTips().then((tipEle) => {
                            tipEle.option = {
                                column: tdMsg.column.Item,
                                value: rowData.resource_detail_id,
                                isTitle: false
                            };
                            tdDom.find(".view-table-cell-icon-list").append(tipEle)
                        })
                    }
                }
            }
            columns.push(iconColumn)
        }

        let before_resource_detail_id = "";
        this.#option.view.view_columns.forEach((eachColumn, columnIndex) => {
            //编码选项转码，因为编码选项在数据中没有_Name节点
            const selectData = {};
            if (eachColumn.data_use_type_id == publicConstVar.数据类型.编码选项) {
                const regex = /data-option-code-list='([^']*)'/;
                const match = eachColumn.column_label_html.match(regex);
                if (match && match[1]) {
                    const optionCodeList = match[1];
                    const arrOptions = optionCodeList.split(",");
                    arrOptions.forEach(arrOption => {
                        const arrOneOption = arrOption.split("|")
                        selectData[arrOneOption[0]] = arrOneOption[1];
                    });
                }
            }
            let oneColumn = {
                dataField: eachColumn.owner_resource_type_rel_id,
                caption: eachColumn.column_display_name_exp ? Expression.ExecuteViewColumnExpression(eachColumn.column_display_name_exp, this.#option.view, eachColumn.owner_resource_type_rel_id) : eachColumn.column_display_name,
                allowSorting: false,
                visible: eachColumn.show_tag == false ? false : true,
                Item: eachColumn,
                minWidth: 30,
                calculateCellValue: function (rowData) {
                    //这里调用标签是为了自动补充数据，calculateCellValue方法会在cellTemplate方法之前调用，所以要先在此方法中补充数据，不然一些表达式值得不到
                    if (!_this.#completionDataRows[eachColumn.owner_resource_type_rel_id]) {
                        const markClass = new Marks({
                            view: _this.#option.view,
                            data: rowData,
                            component: _this,
                            completionData: true,
                        })
                    }

                    //给分组列中没有值的数据设置默认值,如果不给默认值，并且开启分块显示之后，没有分组值的分组下新增空行，会导致表格一直重绘
                    if (_this.#option.prop.分组列 && eachColumn.owner_resource_type_rel_id === _this.#option.prop.分组列) {
                        if (!rowData[_this.#option.prop.分组列]) {
                            return "未分组";
                        }
                    }
                    return _this.GetShowText(_this.#option.view, eachColumn.owner_resource_type_rel_id, rowData);
                },
                cellTemplate: (tdDom, tdMsg) => {
                    tdDom[0].parentElement.setAttribute('data-uniqueid', tdMsg.key);
                    let { column, data } = tdMsg;

                    if (!data.resource_detail_id) {
                        throw new Error(`数据异常，数据中必须包含"resource_detail_id"节点，且不能为空`);
                    }

                    tdDom.attr("col-key", column.dataField);
                    let disabled = false;
                    if (_this.#editInTable != true) {
                        disabled = true;
                    } else {
                        if (data.is_edit && data.is_edit !== true) {
                            disabled = true;
                        }
                    }
                    let completionData = false;
                    if (!_this.#completionDataRows[eachColumn.owner_resource_type_rel_id]) {
                        completionData = true;
                    }
                    const markClass = new Marks({
                        column: eachColumn,
                        view: _this.#option.view,
                        data: data,
                        component: _this,
                        allowSwitchDomain: this.AllowSwitchDomain,
                        container: tdDom[0],
                        completionData: completionData,
                        disabled: disabled,
                        onChange: function (e) {
                            delete tdMsg.data.emptyRow;
                            if (_this.#editInTable == true) {
                                if (_this.#option.prop.表格_自动保存数据 || !_this.#option.prop.hasOwnProperty("表格_自动保存数据")) {
                                    _this.#SaveData(JSON.parse(JSON.stringify(tdMsg.data)));
                                } else {
                                    if (tdMsg.data.save_sign !== 0) {
                                        tdMsg.data.save_sign = 1;
                                    }
                                }
                                //触发编辑后事件
                                if (_this.#option.onAfterEdit) {
                                    _this.#option.onAfterEdit(JSON.parse(JSON.stringify(tdMsg.data)));
                                }
                            }
                        }
                    })

                    // 初始化新手模式
                    const initTip = () => {
                        if (!_this.isNewHand || !data[column.dataField]) return;
                        // 名称列
                        if (this.View.view_type_id !== "e916d24e-c4df-480b-ab70-5011c632bdd0") {
                            if (eachColumn?.data_use_type_id == publicConstVar.数据类型.视图选项) {
                                _this.#CreateTips().then((tipEle) => {
                                    tipEle.option = {
                                        column: column,
                                        value: data[column.dataField],
                                        isTitle: false
                                    };
                                    tdDom.append(tipEle)
                                })
                            } else if (eachColumn.column_prop_id === "9c868ff1-7c12-0cdc-1490-86666d80841b") {
                                _this.#CreateTips().then((tipEle) => {
                                    tipEle.option = {
                                        column: { ...eachColumn, column_prop_remark: data[column.dataField], column_prop_id: data.resource_detail_id },
                                        value: data.resource_detail_id,
                                        isTitle: false,
                                        editAfterShow: false
                                    };
                                    tipEle.classList.add("resourcetip-hide");
                                    tdDom.on("mouseenter", () => {
                                        tipEle.mouseenterEvent(tdDom);
                                    }).on("mouseleave", () => {
                                        tipEle.mouseleaveEvent();
                                    })
                                    tdDom.append(tipEle);

                                })
                            }
                        }
                    }

                    initTip();
                },
                headerCellTemplate: async ($container, component) => {
                    let html = $(`<div class="view-table-table-header-cell">
                                    <span>${component.column.caption}</span>
                                    <div class="view-table-table-header-btn-container">
                                        <div class="view-table-table-header-btn"></div>
                                    </div>
                                </div>`);
                    if (_this.isNewHand && _this.View.view_type_id !== "e916d24e-c4df-480b-ab70-5011c632bdd0") {
                        let tipEle = await _this.#CreateTips();
                        tipEle.option = {
                            column: component.column.Item,
                            value: "",
                            isTitle: true
                        };
                        html.find("span").on("mouseenter", () => {
                            tipEle.mouseenterEvent(html.find("span"));
                        }).on("mouseleave", () => {
                            tipEle.mouseleaveEvent();
                        })
                        html.find("span").after(tipEle);
                    }
                    $container.html(html);

                    $container.parent().attr("col-key", eachColumn.owner_resource_type_rel_id);
                    $container.parent().parent().parent().attr("data-data-table-title", "true")

                    //创建列头上的右键菜单
                    let $cellHeaderBtnContainer = $container.find(".view-table-table-header-btn");
                    const items = [
                        {
                            id: uuid(),
                            text: "升序",
                            columnId: eachColumn.owner_resource_type_rel_id,
                            onClick: function (e) {
                                _this.$dxTable.columnOption(e.itemData.columnId, { sortOrder: "asc" });
                            }
                        },
                        {
                            id: uuid(),
                            text: "降序",
                            columnId: eachColumn.owner_resource_type_rel_id,
                            onClick: function (e) {
                                _this.$dxTable.columnOption(e.itemData.columnId, { sortOrder: "desc" });
                            }
                        },
                        {
                            id: uuid(),
                            text: "清除排序",
                            columnId: eachColumn.owner_resource_type_rel_id,
                            onClick: function (e) {
                                _this.$dxTable.columnOption(e.itemData.columnId, { sortOrder: null });
                            }
                        }]

                    //设置了筛选的列显示数据筛选按钮
                    if (this.#option.prop.筛选列) {
                        if (!Array.isArray(this.#option.prop.筛选列)) {
                            this.#option.prop.筛选列 = (this.#option.prop.筛选列 ?? "").split(",");
                        }
                        if (this.#option.prop.筛选列.indexOf(eachColumn.owner_resource_type_rel_id) > -1) {
                            items.push({
                                id: uuid(),
                                text: "筛选数据",
                                onClick: function (e) {
                                    const columnId = eachColumn.owner_resource_type_rel_id;
                                    const $clickHeader = _this.$tableContainer.find(`.dx-datagrid-headers td[col-key="${columnId}"]`);
                                    const $filterBtn = $clickHeader.find(`.dx-column-indicators .dx-header-filter`);
                                    if ($filterBtn.length > 0) {
                                        $filterBtn.click();
                                    }
                                }
                            });
                        }
                    }
                    if (this.#option.useAsComponent == false && this.#option.view.authority_type == "M") {
                        items.push({
                            id: uuid(),
                            text: "",//分割线
                            template: function (e, index, $container) {
                                $container.addClass("view-table-table-header-drop-button-split-line-container");
                                return `<div class="view-table-table-header-drop-button-split-line"></div>`;
                            }
                        })
                        items.push({
                            id: uuid(),
                            text: "列设置",
                            onClick: function (e) {
                                _this.#EditViewColumns(eachColumn);
                            }
                        });
                    }
                    // //只有文本列才能转为选项列
                    // if (eachColumn.data_use_type_id ==publicConstVar.数据类型.单行文本) { //文本数据类型固定ID
                    //     items.push({
                    //         id: uuid(),
                    //         text: "",//分割线
                    //         template: function (e, index, $container) {
                    //             $container.addClass("view-table-table-header-drop-button-split-line-container");
                    //             return `<div class="view-table-table-header-drop-button-split-line"></div>`;
                    //         }
                    //     })
                    //     items.push({
                    //         id: uuid(),
                    //         text: "设为选项列",
                    //         onClick: function (e) {
                    //             _this.#SetColumnAsOption(eachColumn);
                    //         }
                    //     })
                    // }
                    $cellHeaderBtnContainer.dxDropDownButton({
                        text: "",
                        useItemTextAsTitle: false,//鼠标浮动到按钮上时不显示title
                        dropDownOptions: {
                            width: 150,
                        },
                        items: items,
                        stylingMode: 'text',
                    });
                },
                sortingMethod: function (a, b) {
                    //#region 让空行始终保持在最后一行
                    const orderText = _this.$dxTable.columnOption(eachColumn.owner_resource_type_rel_id).sortOrder;
                    let order = 0;
                    if (orderText == "asc") {
                        order = 1;
                    } else if (orderText == "desc") {
                        order = -1;
                    } else {
                        return 0;
                    }
                    if ((a === null || a === undefined || a === "") && b) return 1 * order;
                    if (a && (b === null || b === undefined || b === "")) return -1 * order;
                    //#endregion

                    if (b === 0 && (a === null || a === undefined || a === "")) return -1;
                    if (a === 0 && (b === null || b === undefined || b === "")) return 1;
                    if (_this.IsNumeric(a) && _this.IsNumeric(b)) {
                        return Number(a) - Number(b);
                    } else {
                        let dateA;
                        let dateB;
                        try {
                            dateA = new Date(a);
                            dateB = new Date(b);
                        } catch (error) {
                        }
                        if (dateA instanceof Date && dateB instanceof Date && dateA.toString() != 'Invalid Date' && dateB.toString() != 'Invalid Date') {
                            if (dateA > dateB) {
                                return 1;
                            }
                            if (dateA < dateB) {
                                return -1;
                            }
                        } else {
                            if (!a) a = "";
                            if (!b) b = "";
                            return a.toString().localeCompare(b.toString());
                        }

                    }
                }
            }

            let sortType = null;
            let sortIndex = 1;
            if (eachColumn.column_sort_order) {
                if (eachColumn.column_sort_order == "升序") {
                    sortType = "asc";
                } else {
                    sortType = "desc";
                }
                sortIndex = parseInt(eachColumn.column_sort_priority ?? 1)
            }
            if (sortType) {
                oneColumn.sortOrder = sortType;
                oneColumn.sortIndex = sortIndex;
            }

            if (this.#option.prop.分组列 == eachColumn.owner_resource_type_rel_id) {
                oneColumn.groupIndex = columnIndex;
            }
            columns.push(oneColumn)
        })

        //读取localStorage中的排序序号
        if (this.#option.useAsComponent && this.ownerContextObj && this.ownerContextObj.Id) {
            const storageKey = `qmlist-component-column-sno-${this.ownerContextObj.Id}`;
            const storageColumnsText = localStorage.getItem(storageKey);
            if (storageColumnsText) {
                const storageColumns = JSON.parse(storageColumnsText);
                if (Array.isArray(storageColumns)) {
                    //本地列序只在部件模式生效；按dataField映射当前完整列对象，避免使用localStorage中的过期运行时配置
                    const columnMap = {};
                    columns.forEach(column => columnMap[column.dataField] = column);
                    const iconColumn = columns.find(column => column.dataField == "icon");
                    const sortColumns = storageColumns.map(column => columnMap[column.dataField]).filter(column => column);
                    //视图新增但本地列序没有的列追加到末尾，避免旧列序导致新列不显示
                    columns.filter(column => column.dataField != "icon" && !storageColumns.some(storageColumn => storageColumn.dataField == column.dataField)).forEach(column => sortColumns.push(column));
                    columns = iconColumn ? [iconColumn, ...sortColumns] : sortColumns;
                }
            }
        }

        return columns
    }

    /**
     * 获取汇总项
     * @returns 
     */
    #GetSummary() {
        const colTotalValue = {}
        const summaryColumns = [];
        const summary = {
            totalItems: [],
        }

        if (this.#option.prop.表格_求和列) {
            const arrSumColumns = this.#option.prop.表格_求和列.split(",");
            arrSumColumns.forEach(column => {
                colTotalValue[column] = {
                    count: 0,
                    total: 0,
                };
                summaryColumns.push(column);
                summary.totalItems.push({
                    name: {
                        column: column,
                        type: "sum",
                    },
                    column: column,
                    summaryType: 'custom',
                })
            });
        }

        if (this.#option.prop.表格_求平均值列) {
            const arrAvgColumns = this.#option.prop.表格_求平均值列.split(",");
            arrAvgColumns.forEach(column => {
                colTotalValue[column] = {
                    count: 0,
                    total: 0,
                };
                summaryColumns.push(column);
                summary.totalItems.push({
                    name: {
                        column: column,
                        type: "avg",
                    },
                    column: column,
                    summaryType: 'custom',
                })
            });
        }

        if (this.#option.prop.表格_计数列显示位置) {
            const countCountColumns = this.#option.prop.表格_计数列显示位置;
            summary.totalItems.push({
                column: countCountColumns,
                summaryType: 'count',
            })
            // });
        }

        summary.calculateCustomSummary = (options) => {
            if (summaryColumns.indexOf(options.name.column) > -1) {
                if (options.summaryProcess === 'start') {
                    options.totalValue = 0;
                    colTotalValue[options.name.column].count = 0;
                    colTotalValue[options.name.column].total = 0;
                }
                if (options.summaryProcess === 'calculate') {
                    colTotalValue[options.name.column].count += 1;
                    colTotalValue[options.name.column].total += Number(options.value.toString().replaceAll(",", "")) || 0; //替换掉都好，避免千分位的数字无法计算
                    let markValue = 0;
                    if (options.name.type == "avg") {
                        markValue = colTotalValue[options.name.column].total / colTotalValue[options.name.column].count;
                    } else if (options.name.type == "sum") {
                        markValue = colTotalValue[options.name.column].total;
                    } else if (options.name.type == "count") {
                        markValue = colTotalValue[options.name.column].count;
                    }

                    if (options.name.type == "avg") {
                        const totalValue = this.GetShowText(this.#option.view, options.name.column, { [options.name.column]: markValue });
                        options.totalValue = `平均值:${totalValue}`;
                    } else if (options.name.type == "sum") {
                        const totalValue = this.GetShowText(this.#option.view, options.name.column, { [options.name.column]: markValue });
                        options.totalValue = `总和:${totalValue}`;
                    }
                }
            }
        }
        return summary;
    }

    /**
     * 显示列修饰属性
     */
    #ShowColumnProperty() {
        const $container = this.$dxTableContainer.find(".dx-datagrid-headers").find("tbody");
        let emptyColumnCount = 0;
        if (this.#option.prop.分组列) {
            emptyColumnCount++
        }
        if (this.#option.prop.允许多选) {
            emptyColumnCount++
        }
        if (this.#option.view.view_column_icon_list && this.#option.view.view_column_icon_list.length > 0 || this.isNewHand) {
            emptyColumnCount++
        }
        this.ShowColumnProperty(this.#option.view, $container, emptyColumnCount, [this.#option.prop.分组列, "icon"], !this.#editInTable)
    }

    /**
     * 计算列宽
     * @param {*} disabled 是否是只读状态
     */
    #CalculateColumnWidth(disabled = true) {
        if (!this.$dxTable) return;
        //获取界面上显示的数据
        let showDataKeys = [];
        const dataTr = this.$dxTable._$element.find(".dx-datagrid-table").find(`tr[data-uniqueid]`);
        for (let tr of dataTr) {
            const key = tr.getAttribute("data-uniqueid");
            showDataKeys.push(key);
        }
        const showData = this.#option.data.filter(m => showDataKeys.indexOf(m.resource_detail_id) > -1);

        let storageKey = "";
        if (this.ownerContextObj) {
            //作为部件使用时
            storageKey = `qmlist-component-width-${this.ownerContextObj.Id}`;
        } else {
            //单独作为列表使用时
            storageKey = `qmlist-width-${this.#option.viewShow.ViewShowId}`;
        }

        let titleAddWidth = 0;
        if (this.isNewHand) {
            titleAddWidth = titleAddWidth + 18;
        }

        this.beginUpdateColumnWidth = true;
        this.updateWidth = this.CalculateColumnWidth(this.$dxTable, showData, this.$tableContainer.width(), this.#option.view, disabled && this.#option.prop.默认表内编辑 != true, this.#option.prop.分组列, storageKey, titleAddWidth, this.#option.prop.分组块显示, this.#option.prop.允许多选);
        this.beginUpdateColumnWidth = false;
    }

    /**
     * 新增列的按钮，使用另外一个表格实现
     */
    #InitAddColumnButton() {
        let _this = this;
        if (!this.$addColumnButtonContainer) return;
        this.$addColumnButtonContainer.html("");
        let $addColumnButton = $(`<div></div>`);
        this.$addColumnButtonContainer.append($addColumnButton);
        let option = {
            dataSource: [],
            keyExpr: 'resource_detail_id',
            height: "100%",
            showBorders: false,
            noDataText: "",
            searchPanel: {
                visible: this.#option.prop.是否搜索 ?? false,
            },
            columns: [
                {
                    dataField: "_addColumnBtn",
                    blnAddColumnBtn: true,
                    width: 20,
                    allowSorting: false,
                    cellTemplate: (tdDom, tdMsg) => {
                        tdDom.css({
                            "border": "none",
                            "pointer-events": "none",
                            "background-color": "white"
                        });
                    },
                    headerCellTemplate: ($container, component) => {
                        let html = `<div class="view-table-table-header-cell" title="新增列">
                                            <span class="view-table-table-header-cell-add-column-ico">
                                            <svg t="1732176180462" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="4178" width="16" height="16"><path d="M544 213.333V480h266.667v64H544v266.667h-64V544H213.333v-64H480V213.333z" p-id="4179" fill="currentColor"></path></svg>
                                            </span>
                                        </div>`

                        $container.html(html);
                        let $addColumnBtn = $container.find(".view-table-table-header-cell");
                        $addColumnBtn.click(function (e) {
                            e.preventDefault();
                            e.stopPropagation();
                            //修改列的侧边栏
                            _this.#EditViewColumns();
                        });
                    }
                }
            ],
        }
        this.$dxAddButtonTable = $addColumnButton.dxDataGrid(option).dxDataGrid("instance");
    }

    /**
     * 新增/修改视图列
     * @param {*} column 当前列信息，如果没有，则表示新增，有则是修改
     */
    #EditViewColumns(column) {
        let _this = this;
        const addProperty = new DataProperty({
            type: "viewProperty",
            container: this.$columnEditSidebarContainer,
            view: this.#option.view,
            viewShow: this.#option.viewShow,
            column: column,
            component: this,
            save_sign: column ? 1 : 0,
            okCallBack: this.#option.onColumnChange,
            cancelCallBack: function () {
                _this.$columnEditSidebarContainer.hide();
            }
        });
        addProperty.Init();
        this.$columnEditSidebarContainer.show();
    }

    /**
     * 设为选项列
     * @param {*} column 当前列信息
     */
    #SetColumnAsOption(column) {
        //获取当前列的所有数据
        const tableData = this.$dxTable.getDataSource()._items ?? [];
        const options = [];
        tableData.forEach((row, index) => {
            const findOption = options.find(m => m.name == row[column.owner_resource_type_rel_id]);
            if (!findOption) {
                options.push(
                    {
                        sno: index + 1,
                        id: uuid(),
                        name: row[column.owner_resource_type_rel_id]
                    }
                );
            }
        });

        let dataIn = {
            ColumnName: column.column_display_name,
            DataUseTypeId: publicConstVar.数据类型.简单选项,   //选项类型
            ViewIds: this.#GetSaveColumnViewIds(),
            ResourceTypeId: this.#option.view.view_type_id,
            SaveSign: 1,
            ColumnId: column.column_id,
            ColumnSno: column.column_sno,
            Options: options
        }
        let result = hrsPost('/api/FormalResourceView/SaveResourcePageViewColumns', JSON.stringify([dataIn]), '', {
            udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
        });
        if (result.Success == false) {
            zlHint.ShowError("保存列信息失败", '/api/FormalResourceView/SaveResourcePageViewColumns', JSON.stringify([dataIn]), new Error(result.Msg));
            return;
        };
        //触发事件
        if (_this.#option.onColumnChange) {
            _this.#option.onColumnChange();
        }

    }

    /**
     * 获取保存列的视图ID
     * @returns 视图列表
     */
    #GetSaveColumnViewIds() {
        const saveViews = [this.#option.view.view_id];
        const opers = this.#option.view.Opers ?? [];
        opers.forEach(oper => {
            const operation = oper.Operation;
            if (operation && operation.length > 0) {
                operation.forEach(op => {
                    const paras = op.Paras ?? [];
                    if (paras && paras.length > 0) {
                        paras.forEach(para => {
                            const paraName = para.Name;
                            if (paraName && paraName == publicConstVar.其他.自定义操作中的视图ID列ID) {//这个ID的参数表示的视图ID
                                if (para.Value && saveViews.indexOf(para.Value) == -1) {
                                    saveViews.push(para.Value);
                                }
                            }
                        });
                    }
                });
            }
        });
        return saveViews;
    }

    /**
     * 保存数据
     * @returns 
     */
    #SaveData(dataIn) {
        const _this = this;
        if (this.#editInTable == true) {
            if (!dataIn) dataIn = this.GetSelectData();
            if (dataIn.length > 0) {
                dataIn = dataIn[0];
            }
        }

        if (!dataIn.resource_type_id) {
            dataIn.resource_type_id = this.#option.view.view_type_id;
        }
        if (!dataIn.resource_view_id) {
            dataIn.resource_view_id = this.#option.view.view_id;
        }
        if (!dataIn.source) {
            dataIn.source = this.#option.view.source;
        }
        if (dataIn.save_sign != 0) dataIn.save_sign = 1;

        //简单明细选项需要特殊处理
        this.#option.view.view_columns.forEach(column => {
            if (column.data_use_type_id === publicConstVar.数据类型.明细简单选项) {
                let value = {};
                value[dataIn[column.owner_resource_type_rel_id]] = dataIn[column.owner_resource_type_rel_id + "_Name"];
                if (Object.keys(value).length > 0) {
                    value = JSON.stringify(value);
                }
                dataIn[column.owner_resource_type_rel_id] = value;
            }

            //复合类型拆解
            if (column.data_base_type_id === publicConstVar.数据基类.复合) {
                const value = dataIn[column.owner_resource_type_rel_id];
                if (value) {
                    for (let key in value) {
                        if (key !== column.owner_resource_type_rel_id) {
                            dataIn[key] = value[key];
                        }
                    }
                }
            }
        });

        //上级关系数据
        if (this.#option.useAsComponent && this.ownerContextObj.GetParentLinkData) {
            const linkValue = this.ownerContextObj.GetParentLinkData();
            if (linkValue && Array.isArray(linkValue)) {
                for (let i = 0; i < linkValue.length; i++) {
                    dataIn[linkValue[i].key] = linkValue[i].value;
                }
            }
        }

        asyncPost('/api/FormalResourceDetail/SaveResourceDetail', JSON.stringify(dataIn), function (state) {
            if (state.res.Success == false) {
                zlHint.ShowError("保存数据失败", '/api/FormalResourceDetail/SaveResourceDetail', JSON.stringify(dataIn), new Error(state.res.Msg));
                return;
            } else {
                if (_this.#option.onDataChanged) {
                    _this.#option.onDataChanged(_this, _this.#option.data);
                }
                _this.UpdateRowData(dataIn);

                delete dataIn.save_sign;
            };
        }, {
            udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
        });
    }

    /**
     * 保存粘贴的数据
     */
    #SavePasteData(data) {
        if (!data) return;
        data = data.filter(m => m.save_sign || m.save_sign === 0);
        data.forEach(oneDate => {
            if (!oneDate.resource_type_id) {
                oneDate.resource_type_id = this.#option.view.view_type_id;
            }
            if (!oneDate.resource_view_id) {
                oneDate.resource_view_id = this.#option.view.view_id;
            }
            if (!oneDate.source) {
                oneDate.source = this.#option.view.source;
            }
        });
        let dataSave = {
            "resource_view_id": this.#option.view.view_id,
            "resDetails": data,
            "source": this.#option.view.source
        }

        let result = hrsPost('/api/FormalResourceDetail/SaveResourceDetails', JSON.stringify(dataSave), '', {
            udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
        });
        if (result.Success == false) {
            zlHint.ShowError("保存粘贴数据失败", '/api/FormalResourceDetail/SaveResourceDetails', JSON.stringify(dataSave), new Error(result.Msg));
            return;
        } else {
            data.forEach(oneDate => {
                delete oneDate.save_sign;
            });
        };
    };

    /**
     * 检查是否有空行
     * @returns 
     */
    HasNullRow() {
        return this.#option.data.some(m => m.emptyRow === true);
    }

    /**
     * 新增空行
     */
    AddNullRow(dataIn) {
        let data = {
            save_sign: 0,
            is_edit: true,
            resource_detail_id: uuid(),
            emptyRow: true
        };
        data = { ...data, ...dataIn };
        this.#option.view.view_columns.forEach(column => {
            if (!data.hasOwnProperty(column.owner_resource_type_rel_id)) {
                data[column.owner_resource_type_rel_id] = null;
            }
        });
        this.InsertRowData(data);
    }

    /**
     * 删除末尾的空行
     */
    DeleteNullRow() {
        const newRows = this.data.filter(m => m.emptyRow !== true || !m.emptyRow);
        this.$dxTable.option({
            "dataSource": newRows
        });
    }

    /**
     * 插入一行数据到列表
     * @param {any} detailData 待插入的数据
     */
    InsertRowData(detailData) {
        if (!detailData) return;
        const _this = this;
        let mainItem;
        let ds = this.$dxTable.getDataSource();
        if (Array.prototype.isPrototypeOf(detailData)) {
            detailData.forEach(function (item, idx) {
                this.#option.data.push(item);
                ds.store().insert(item);
            });
            mainItem = detailData[0];
        }
        else {
            mainItem = detailData;
            this.#option.data.push(mainItem);
            if (Array.isArray(mainItem) && mainItem.length > 0) {
                mainItem = mainItem[0];
            }
            ds.store().insert(mainItem);
        }
        this.#currentRow = mainItem;
        this.$dxTable.getDataSource().reload();
        if (this.#option.onDataChanged) {
            this.#option.onDataChanged(this, this.#option.data);
        }
        if (this.#option.prop.分组列) {
            //分组列只修改行数据时分组行不会改变，所以只能重刷表格
            this.$dxTable.refresh(true);
        }
        //重新创建过滤器,因为过滤器中的视图选项的选项数据是从列表中来的，所以列表中的数据变化时需要重新创建
        this.#CreateFilterRow(true);

        let key = this.$dxTable.option().keyExpr;
        if (key) {
            setTimeout(function () {
                _this.$dxTable.selectRows([mainItem[key]]);
                _this.$dxTable.navigateToRow(mainItem[key]);
            }, 300);
        }
    }

    /**
     * 更新行数据
     */
    UpdateRowData(rowData) {
        if (!rowData) return;
        let key = rowData.resource_detail_id;
        let curData = this.#option.data.find(m => m.resource_detail_id === key);
        if (!curData) return;
        let updateKeys = Object.keys(rowData);
        updateKeys.forEach(function (item, idx) {
            curData[item] = rowData[item];
            //清空文本
            if (curData.hasOwnProperty(item + "_Name")) {
                curData[item + "_Name"] = rowData[item + "_Name"] ?? "";
            }
        });
        this.#currentRow = curData;
        const tableData = this.$dxTable.option("dataSource");
        const findTableData = tableData.find(m => m.resource_detail_id === key);
        updateKeys = Object.keys(rowData);
        updateKeys.forEach(function (item, idx) {
            findTableData[item] = rowData[item];
        });
        let index = this.$dxTable.getRowIndexByKey(key);
        this.$dxTable.repaintRows([index]);
        if (this.#option.onDataChanged) {
            this.#option.onDataChanged(this, this.#option.data);
        }
        // if (this.#option.prop.分组列) {
        //     //分组列只修改行数据时分组行不会改变，所以只能重刷表格
        this.$dxTable.refresh(true);
        // }
        ////重新创建过滤器,因为过滤器中的视图选项的选项数据是从列表中来的，所以列表中的数据变化时需要重新创建
        this.#CreateFilterRow(true);
    }
    /**
     * 删除行数据
     */
    DeleteRowData(detailData) {
        if (!detailData) {
            detailData = this.GetCurrentData();
        };
        let index = this.$dxTable.getRowIndexByKey(detailData['resource_detail_id']);
        this.$dxTable.deleteRow(index);
        for (let i = 0; i < this.#option.data.length; i++) {
            if (this.#option.data[i]["resource_detail_id"] == detailData['resource_detail_id']) {
                this.#option.data.splice(i, 1);
                break;
            }
        };
        if (this.#option.onDataChanged) {
            this.#option.onDataChanged(this, this.#option.data);
        }
        if (this.#option.prop.分组列) {
            //分组列只修改行数据时分组行不会改变，所以只能重刷表格
            this.$dxTable.refresh(true);
        }
        ////重新创建过滤器,因为过滤器中的视图选项的选项数据是从列表中来的，所以列表中的数据变化时需要重新创建
        this.#CreateFilterRow(true);

        //选中下一行，如果没有下一行，则选中上一行，如果没有数据则不选中
        setTimeout(() => {
            let nextIndex = index + 1;
            let findRow = this.$dxTable.element().find(`tr[aria-rowindex="${nextIndex}"]`);
            if (findRow.length === 0) {
                nextIndex = index;
                findRow = this.$dxTable.element().find(`tr[aria-rowindex="${nextIndex}"]`);
                if (findRow.length > 0) {
                    this.SelectRowByIndex(nextIndex - 1);
                }
            } else {
                this.SelectRowByIndex(nextIndex - 1);
            }
        }, 100);

    }


    /**
     * 监听容器高度变化(虚拟滚动开启的情况下，会导致高度变化后，出现未渲染部分)
     */
    #ObserverContainerHeightChange() {
        // 注释下行代码，由于目前默认开启了虚拟加载，所以需要监听容器高度变化
        //if (this.#option.prop.虚拟加载 !== true) return;
        let lastHeight = 0;
        let lastWidth = 0;
        let isFirst = true;
        let observer = new ResizeObserver(entries => {
            const currentHeight = entries[0].contentRect.height;
            const currentWidth = entries[0].contentRect.width;
            // 仅当高度变化时触发逻辑(10px的误差范围),列宽改变是需要重新计算列宽，repaint会触发onContentReady
            if ((currentHeight > (lastHeight + 10) || currentHeight < (lastHeight - 10) || currentWidth > (lastWidth + 10) || currentWidth < (lastWidth - 10)) && isFirst === false && currentHeight > 0 && currentWidth > 0) {
                clearTimeout(observer.debounceTimer);
                observer.debounceTimer = setTimeout(() => {
                    this.$dxTable.repaint();
                }, 200); // 防抖时间可调整
            }
            if (currentHeight > 0 && currentWidth > 0) {
                lastHeight = currentHeight;
                lastWidth = currentWidth;
            }
            isFirst = false;
        });
        observer.observe(this.Container);
    }

    /**
     * 创建概念提示
     * @returns
     */
    async #CreateTips() {
        await ElementFactory.LoadCustomElement([
            "zl-resourcetip"
        ]);
        let tipEle = document.createElement("zl-resourcetip");
        return tipEle;
    }

    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-qmlist', zlQmlist);
    }
}

//zlHtmlElement.zlCustomRegister('zl-qmlist',
//    zlQmlist
//)