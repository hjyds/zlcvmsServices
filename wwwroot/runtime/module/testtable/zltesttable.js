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
import { Marks } from "/runtime/utils/marks.js?v=[import-ver]";
import { publicConstVar } from "/runtime/utils/resconstvar.js?v=[import-ver]"
import {
    zlHrsComponent, zlHrsInvisibleComponent, zlHrsUiComponent, zlHrsErrorComponent, zlHrsHtmlComponent,
    zlHrsDynamicComponent, zlHrsDataComponent, zlHrsViewDisplayComponent, zlHrsNavComponent, zlHrsUrlComponent
} from "/runtime/module/zlhrscomponentcore.js?v=[import-ver]";


/**
 * 仅用于验证页面对webcomponent组件的支持
 * 继承类需要实现核心的两个接口调用，分别是LoadFace和LoadData
 * LoadFace（原basecomponent.js中的render接口）是在属性配置完成后，用于基础界面元素的配置
 * LoadData是在所有界面组件载入完成后，用于数据加载显示
 */
export class zlTestTable extends zlHrsViewDisplayComponent {


    LinkType = 1;//联动类型 0-不支持，1-双向支持，2-发起，3-接受
    constructor() {
        super();
    }

    static _propertiesDesInfo = [
        {
            name: "测试属性",
            alias: "测试属性",
            order: -999999997,
            group: "数据",
            editType: {
                name: "文本",
            },
        },
    ];



    static links = {
        css: ["/runtime/module/zlqmlist/zlqmlist.css?v=[import-ver]"],
        js: ["/lib/dxtoExcel-1.0.0/exceljs.min.js", "/lib/filesaver-1.0.0/FileSaver.min.js"],
    }
    isNewHand = false;
    #editInTable = false;
    #rightClickMenu = null;

    //数据类型
    #dataTypeBase = [];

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
        onHeaderFilter: undefined,   //点击列头数据筛选事件
        useAsComponent: false,   //是否以部件形式使用，作为部件使用时，不显示新增列按钮，不能粘贴数据的列表
        showName: true, //是否显示表格名称
    }

    _htmlRenderPromise;

    /**
     * 设置属性
     *  @param {object} value 
     */
    set option(value) {
        if (this._htmlRenderPromise) this._htmlRenderPromise.Release();
        this._htmlRenderPromise = HtmlRender.StartPromise(3000);
        try {
            this.#option = { ...this.#option, ...value };
            this.#dataTypeBase = webapi.GetDataTypeBaseNew();
            this.ConvertPropId(this.#option.prop, ["筛选列", "分组列"]);
            this.#InitDom();
        }
        finally {
            this._htmlRenderPromise.End();
        }
    }

    LoadFace() {
        const _this = this;
        let view = this.Resource.ViewInfo;
        if (view) {
            const ViewShows = view.ViewShows;
            if (ViewShows.length > 0) {
                const findShow = ViewShows.find(m => m.ViewShowId === this.Resource.DisplayId);
                if (findShow) {
                    const prop = findShow.Prop;
                    const option = {
                        view: view,    //视图
                        viewShow: findShow,    //展现
                        prop: prop,    //展现属性
                        useAsComponent: true,   //是否以部件形式使用，作为部件使用时，不显示新增列按钮，不能粘贴数据的列表
                        onLinkTrigger: function (selectedItems) {
                            //触发联动
                            _this.LinkTrigger(selectedItems);
                        }
                    }
                    this.option = option;
                }
            }
        }
        else {
            this.LoadPlaceholder();
        }

        //this.Show();
    }

    /**
     * 设计态选择视图变化
     * @param {*} option 
     */
    PropertyChange(modifyProps, sourceProps) {
        super.PropertyChange(modifyProps, sourceProps);
        this.LoadFace();
    }

    /**
     * 设置数据
     * @param {Array} value 
     */
    LoadData(value) {
        if (!this.#option.view) return;
        if (!Array.isArray(value)) return;
        this.setData = true;

        if (this._htmlRenderPromise) this._htmlRenderPromise.Release();
        this._htmlRenderPromise = HtmlRender.StartPromise(3000);
        try {
            this.#option.data = value;

            //如果过滤器存在上次未清空的值，则重新赋数据时，需要根据上次未清空的过滤条件进行过滤
            let showData = this.#option.data ?? [];
            if (this.$filterContainer && this.$filterContainer.length > 0) {
                if (showData.length > 0) {
                    const $localFilterContainer = this.$filterContainer.find(".zl-data-local-filter-container");
                    if ($localFilterContainer.length > 0) {
                        this.GetLocalFilterData($localFilterContainer[0], this.#option.view, showData, function (data) {
                            showData = data;
                        })
                    }
                }
            }
            this.$dxTable.option({
                "dataSource": showData
            });
            this.#CalculateColumnWidth(value);
            this.#CreateFilterRow(true)
            this.dataLoaded = false;

            if (this.#option.onLinkTrigger) {
                this.setData = false;
                this.#option.onLinkTrigger(this.#option.data[0]);
            }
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

    /**
     * 设置视图
     * @param {object} value 视图对象
     */
    set View(value) {
        this.#option.view = value;
        this.ConvertPropId(this.#option.prop, ["筛选列", "分组列"]);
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


    VisibilityChanged(val) {
        super.VisibilityChanged(val);

        if (val) {
            this.#CalculateColumnWidth();
        }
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
            if (ownerContextObj && ownerContextObj.GetParentLinkData) {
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
        return this.$dxTable.getSelectedRowsData();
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
        if (this.Action.HasAction(action.OperId)) {
            return await super.TriggerAction(action, data);
        }

        switch (action.OperId) {
            // case OperationName.RenameDetail: {

            //     break;
            // }
            case OperationName.UpdateDetail: {
                switch (data[ParameterName["数据更新方式"]]) {
                    // 删除
                    case "删除": {
                        //如果存在文件，还需要删除对应的文件
                        const deleteData = this.GetSelectData();
                        deleteData.forEach(oneData => {
                            for (let key in oneData) {
                                const findColumn = this.#option.view.view_columns.find(m => m.owner_resource_type_rel_id === key);
                                if (findColumn) {
                                    if (findColumn?.data_base_type_id == publicConstVar.数据基类.文件) {
                                        let fileValues = oneData[key];
                                        if (fileValues) {
                                            if (typeof fileValues == "string") fileValues = JSON.parse(fileValues);
                                            if (fileValues.length > 0) {
                                                fileValues.forEach(oneFile => {
                                                    this.DeleteFile(oneFile.fileId, oneFile.storageTag);
                                                });
                                            }
                                        }
                                    }
                                }
                            }
                        });

                        // 资源明细数据（待删除的整体数据）
                        this.DeleteRowData();
                        break;
                    }
                    // 新增
                    case "新增": {
                        let inInsertData = data["be81ec5c-225b-4ea3-a976-926c275f66a6"];
                        if (Array.isArray(inInsertData) && inInsertData.length > 0) {
                            inInsertData.forEach(i => {
                                this.InsertRowData(i);
                            })
                        }
                        if (!Array.isArray(inInsertData) && inInsertData) {
                            let detailData = PageApi.GetResourceDetailRelByResTypeIdAndViewId(this.#option.view.view_type_id, this.#option.view.view_id, inInsertData.resource_detail_id, this.AllowSwitchDomain);
                            if (detailData.length > 0) {
                                this.InsertRowData(detailData[0]);
                            }
                        }
                        break;
                    }
                    // 修改
                    case "修改": {
                        let inUpdateData = data["be81ec5c-225b-4ea3-a976-926c275f66a6"];
                        if (inUpdateData) {
                            let detailData = PageApi.GetResourceDetailRelByResTypeIdAndViewId(this.#option.view.view_type_id, this.#option.view.view_id, inUpdateData.resource_detail_id, this.AllowSwitchDomain);
                            if (detailData.length > 0) {
                                this.UpdateRowData(detailData[0]);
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
        if (this.#option.showName && this.#option.viewShow.ViewShowName) {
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

        //创建过滤器
        this.#CreateFilterRow();

        this.#ChangeView();

        // 监听虚拟滚动下高度变化
        this.#ObserverContainerHeightChange();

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
            this.CreateDataFilter(this.$filterContainer[0], this.#option.view, this.#option.data, reLoad, function (data) {
                if (_this.$dxTable) {
                    _this.$dxTable.option({
                        "dataSource": data
                    });
                    _this.#CalculateColumnWidth(data);
                } else {
                    _this.#option.data = data;
                }

                if (_this.#option.onHeaderFilter) {
                    _this.#option.onHeaderFilter(_this, data)
                }
            })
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

        //获取修饰属性配置信息
        if (!this.columnPropertyView) {
            this.columnPropertyView = this.#GetDecoViewIdByResTypeId();
        }

        //表格
        this.#InitTable();

        //表格名称
        if (this.#option.showName && this.#option.viewShow.ViewShowName) {
            let textEle = $(`<span class="zl-resource-tip-span">${this.#option.viewShow.ViewShowName}</span>`)
            this.$tableNameContainer.html(textEle);
            //不是发布环境才有讨论
            if (!window.HrsEnv?.Release) {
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
            this.$tableNameContainer.append(headerBtn);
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
            if ((this.#option.useAsComponent == true ? false : this.#option.prop.是否表内编辑) && (this.#option.view.authority_type == "W" || this.#option.view.authority_type == "M") && this.#option.view.is_read_only !== "True") {
                appendBtn = [{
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
                            if (_this.data.length == 0 && _this.#option.prop.快捷行新增 !== true) _this.AddNullRow();
                        }

                        _this.#ChangeEditState();
                    }
                },
                {
                    "beginGroup": true
                }
                ]
            }
            if (!this.#rightClickMenu) {
                this.#rightClickMenu = new RightClickMenu(this.ownerContextObj ?? this);
            }

            this.#rightClickMenu.Load({
                Opers: this.#option.view.Opers,
                toolBarContainer: this.$toolBar, //工具栏容器
                appendBtn: appendBtn,
                appendBtnPosition: "before",    //before=在前面，after=在后面
                viewReadOnly: this.#option.view.is_read_only, //视图只读
            });
        }
    }

    /**
     * 切换编辑状态
     */
    #ChangeEditState() {
        const $editors = this.$tableContainer.find(".Data");
        if (this.#editInTable == true) {
            $editors.removeAttr("disabled");
            for (let editor of $editors) {
                const owner_resource_type_rel_id = editor.getAttribute("data-id");
                const findColumn = this.#option.view.view_columns.find(c => c.owner_resource_type_rel_id == owner_resource_type_rel_id);
                if (findColumn) {
                    if (findColumn.data_use_type_id == publicConstVar.数据类型.视图选项 || findColumn.data_use_type_id == publicConstVar.数据类型.明细简单选项) {
                        ComponentMark.ReGetSelectOptionData(findColumn, editor, "", this.AllowSwitchDomain);
                    }
                }
            }
            OptionBuffer.RequestOptionBuffer();//从缓存中添加选项数据
        } else {
            $editors.attr("disabled", "disabled");
        }

        this.#AddFastAddRow();
    }

    /**
     * 分块显示时，添加快速新增行的按钮
     */
    #AddFastAddRow() {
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
            // columnAutoWidth: true,
            allowColumnResizing: true,
            columnResizingMode: "widget",//拖动改变列宽时，后面的列一起移动
            selection: {
                mode: this.#option.prop.允许多选 === true ? 'multiple' : 'single',
                showCheckBoxesMode: 'always'
            },
            searchPanel: {
                visible: this.#option.prop.是否搜索 ?? false,
            },
            noDataText: this.#option.prop.无数据文本 ?? "",
            rowAlternationEnabled: this.#option.prop.表格渐变行 ?? false,
            scrolling: {
                mode: this.#option.prop.虚拟加载 === true ? 'virtual' : 'standard',
                scrollByContent: false,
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
                });
                e.cancel = true;
            },
            onRowDblClick: function (e) {
                if (_this.#editInTable == true) return;
            },
            onRowPrepared: function (e) {
                //处理联动填充
                this.reletionLinkChange = new ReletionLinkChange({
                    container: e.rowElement,
                    columns: _this.#option.view.view_columns,
                    blnKeyEvent: false,  //不响应公共的回车事件，因为表格自己进行了处理
                    isLoadedExec: false, // 因为ExecuteChange已经默认执行了，不需要加载时注册统一执行
                    component: _this
                })
            },
            onContentReady(e) {
                try {
                    //选中第一个数据行，因为第一行可能是分组行，如果有多个分组行，则需要一直向下查找到数据行
                    if (_this.dataLoaded != true) {
                        let selectIndex = 0;
                        let rowElement = e.component.getRowElement(selectIndex);
                        if (rowElement && rowElement.length > 0) {
                            while (!rowElement[0].classList.contains("dx-data-row")) {
                                selectIndex++;
                                rowElement = e.component.getRowElement(selectIndex);
                            }
                            _this.#option.prop.允许多选 === true ? e.component.focus() : e.component.selectRowsByIndexes(selectIndex);
                        }
                    }

                    // if (_this.#editInTable == true) {
                    OptionBuffer.RequestOptionBuffer();//从缓存中添加选项数据
                    // }
                    let $tds = e.element.find("tbody td");
                    $tds.keydown(function (e) {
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
                                    if (nextTr && nextTr.classList.contains("dx-data-row")) {
                                        nextTr.firstChild.firstChild.focus();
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
                                                nextTr[0].firstChild.firstChild.focus();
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
                    $tds.on('paste', function (e) {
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
                                _this.#CalculateColumnWidth(filteredData);
                                _this.#option.onHeaderFilter(_this, filteredData)
                            });
                        }
                    } else if (_this.isOrderData == true) {
                        _this.isOrderData = false;
                        _this.#CalculateColumnWidth(undefined, false);
                    }

                    _this.canResizeColumn = true;   //控制在数据加载完之前不响应onOptionChanged中拖动列宽相关的代码，不然在初始化的时候也会进onOptionChanged中拖动列宽相关的代码


                    if (_this.#option.prop.分组列 && _this.#option.prop.分组块显示) {
                        //分块显示会增加分组行的高度，需要剪掉这些新增的高度，避免数据不多时也出现滚动条
                        const $freeSpaceRow = _this.$dxTableContainer.find(".dx-freespace-row");
                        if ($freeSpaceRow.length > 0) {
                            const $groupRow = e.element.find("tbody").children(".dx-group-row");
                            let addRowHeight = 15 * $groupRow.length;  //15是多出来的边框高度
                            const freeSpaceRowHeight = $freeSpaceRow.height();
                            if (freeSpaceRowHeight >= addRowHeight) {
                                $freeSpaceRow.css("height", (freeSpaceRowHeight - addRowHeight) + "px");
                            }
                        }
                    }

                }
                finally {
                    this._htmlRenderPromise?.Release();
                }
            },
            onOptionChanged: function (e) {
                if (e.name == "columns" && e.fullName.indexOf(".visibleIndex") > -1) {//拖动改变列序
                    _this.#GetNewViewColumnSno(e.previousValue, e.value, e.component.option("columns"));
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
                            const resizeColumn = _this.#option.view.view_columns[colIndex];
                            if (resizeColumn) {
                                const colKey = resizeColumn.owner_resource_type_rel_id;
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
                            while (!rowElement[0].classList.contains("dx-data-row")) {
                                selectIndex++;
                                rowElement = e.component.getRowElement(selectIndex);
                            }
                            _this.#option.prop.允许多选 === true ? e.component.focus() : e.component.selectRowsByIndexes(selectIndex);
                        }
                    }, 200);
                }
            },
            onSelectionChanged: function (selectedItems) {
                if (_this.#option.onSelectDataChanged) {
                    _this.#option.onSelectDataChanged(selectedItems.selectedRowsData[0], selectedItems.currentSelectedRowKeys, selectedItems.currentDeselectedRowKeys);
                }
                //工具栏可用状态
                _this.#CreateToolBar();
                //触发联动
                if (_this.#option.onLinkTrigger && _this.setData != true) {
                    _this.setData = false;
                    _this.#option.onLinkTrigger(selectedItems.selectedRowsData[0]);
                }
                _this?.ZLDiscussHide();
            }
        }
        this.$dxTable = this.$dxTableContainer.dxDataGrid(option).dxDataGrid("instance");
        this.#CalculateColumnWidth(this.data);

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
                                const arrOneOption = arrOption.split("-");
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
        const data = this.$dxTable.getDataSource()._items;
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
                    if (column.visible == true) {
                        const dataField = column.dataField;
                        if (dataField == colKey || findFirstColumn == true) {
                            findFirstColumn = true;
                            if (tdIndex < txtTds.length) {
                                if (data[rowIndex].is_edit == true) {
                                    data[rowIndex][dataField] = txtTds[tdIndex];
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
        this.#CalculateColumnWidth(this.data);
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
                layer.alert(result.Msg);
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
        let changeColumn = columnsBefore[previousValue];
        if (changeColumn.dataField == "icon") return;
        let newColumnSno = changeColumn.Item.column_sno + (value - previousValue);//之前的序号加上变化的跨度等于新的序号
        let result = hrsGet(`/api/FormalResourceView/UpdateResourcePageViewColumnSno?viewId=${this.#option.view.view_id}&columnId=${changeColumn.Item.column_id}&sno=${newColumnSno}`, '', {
            udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
        });
        if (result.Success == false) {
            layer.alert(result.Msg);
            return;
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
                            const displayName = findColumn.column_display_name_exp ? Expression.ExecuteViewColumnExpression(findColumn.column_display_name_exp, this.#option.view, findColumn.owner_resource_type_rel_id) : findColumn.column_display_name
                            const dataIconValue = rowData[findColumn.owner_resource_type_rel_id];
                            if (findColumn.data_base_type_id == publicConstVar.数据基类.选项) {    //选项存在多选的情况
                                const arrDataIconValue = dataIconValue.split(",");
                                if (arrDataIconValue.indexOf(iconInfo.option_value) > -1) {
                                    iconHtml += `<div  class="view-table-cell-icon-list-item" title="${displayName}：${iconInfo.option_display_value}">${iconInfo.option_value_icon}</div>`;
                                }
                            } else {
                                if (dataIconValue == iconInfo.option_value) {
                                    iconHtml += `<div  class="view-table-cell-icon-list-item" title="${displayName}：${iconInfo.option_display_value}">${iconInfo.option_value_icon}</div>`;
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
                        const arrOneOption = arrOption.split("-")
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
                    if (eachColumn.data_use_type_id == publicConstVar.数据类型.编码选项) {
                        return selectData[rowData[eachColumn.owner_resource_type_rel_id]];
                    } else if (eachColumn.data_use_type_id == publicConstVar.数据类型.视图选项 || eachColumn.data_use_type_id == publicConstVar.数据类型.明细简单选项) {
                        return rowData[eachColumn.owner_resource_type_rel_id + "_Name"];
                    } else {
                        return rowData[eachColumn.owner_resource_type_rel_id];
                    }
                },
                cellTemplate: (tdDom, tdMsg) => {
                    tdDom[0].parentElement.setAttribute('data-uniqueid', tdMsg.key);
                    let { column, data } = tdMsg;
                    tdDom.attr("col-key", column.dataField);

                    const markClass = new Marks({
                        column: eachColumn,
                        view: _this.#option.view,
                        data: data,
                        component: this,
                        allowSwitchDomain: this.AllowSwitchDomain,
                        container: tdDom[0],
                        disabled: (_this.#editInTable == true && data.is_edit == true) ? false : true,
                        onChange: function (e) {
                            delete tdMsg.data.emptyRow;
                            if (_this.#editInTable == true) {
                                _this.#SaveData(tdMsg.data);
                            }
                        },
                        onValueChange: function (e) {
                            delete tdMsg.data.emptyRow;
                        }
                    })

                    // 初始化新手模式
                    const initTip = () => {
                        // 名称列
                        if (_this.isNewHand && this.View.view_type_id !== "e916d24e-c4df-480b-ab70-5011c632bdd0") {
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
                    } else {
                        order = -1;
                    }
                    if ((a === null || a === undefined || a === "") && b) return 1 * order;
                    if (a && (b === null || b === undefined || b === "")) return -1 * order;
                    //#endregion

                    if (b === 0 && (a === null || a === undefined || a === "")) return -1;
                    if (a === 0 && (b === null || b === undefined || b === "")) return 1;
                    if (typeof a == "number" && typeof b == "number") {
                        return Number(a) - Number(b);
                    } else {
                        if (!a) a = "";
                        if (!b) b = "";
                        return a.toString().localeCompare(b.toString());
                    }
                }
            }

            let sortType = eachColumn.column_sort_order ? (eachColumn.column_sort_order == "升序" ? oneColumn.sortOrder = "asc" : oneColumn.sortOrder = "desc") : "";
            if (sortType) {
                oneColumn.sortOrder = sortType;
            }

            if (this.#option.prop.分组列 == eachColumn.owner_resource_type_rel_id) {
                oneColumn.groupIndex = columnIndex;
            }
            columns.push(oneColumn)
        })
        return columns
    }

    /**
     * 显示列修饰属性
     */
    #ShowColumnProperty() {
        const _this = this;
        const $container = this.$dxTableContainer.find(".dx-datagrid-headers").find("tbody");
        $container.find(".view-table-table-header-property-row").remove();
        $container.find(".view-table-table-header-property-collapse-row").remove();
        const columnPropertyData = this.#GetColumnPropertyData(true);
        let showColumnId = [];
        const propertyRowClass = _this.columnPropertyHide == true ? "view-table-table-header-property-row-hide" : "view-table-table-header-property-row-show";
        const hideBtnRotate = _this.columnPropertyHide == true ? 0 : "180";
        const viewColumns = this.$dxTable.option("columns");
        columnPropertyData.forEach(oneData => {
            const $propertyRow = $(`<tr class="view-table-table-header-property-row ${propertyRowClass}"></tr>`);
            if (this.#option.prop.分组列 || this.#option.prop.允许多选) {
                const $groupColumn = $(`<td class="view-table-table-header-property-value"></td>`);
                $propertyRow.append($groupColumn);
            }
            viewColumns.forEach(viewColumn => {
                if (viewColumn.Item.show_tag !== false && this.#option.prop.分组列 !== viewColumn.Item.owner_resource_type_rel_id) {//分组列不会显示在列头上，所以也不需要显示修饰属性
                    const $propertyValueTd = $(`<td class="view-table-table-header-property-value">${oneData[viewColumn.Item.owner_resource_type_rel_id] ?? ""}</td>`);
                    $propertyRow.append($propertyValueTd);
                    const $propertyValue = $propertyValueTd.find(".Data");
                    if ($propertyValue.length > 0) {
                        const beforeValue = $propertyValue[0].value;
                        $propertyValue.change(function (e) {
                            e.preventDefault();
                            const columnId = this.getAttribute("data-id");
                            const decoData = {};
                            const findPropertyColumn = _this.columnPropertyView.view_columns.find(m => m.owner_resource_type_rel_id == oneData.resource_detail_id);
                            if (findPropertyColumn) {
                                if (findPropertyColumn.data_base_type_id == publicConstVar.数据基类.文件) {
                                    decoData[columnId] = _this.UpdateFile(beforeValue, this.value);
                                } else {
                                    decoData[columnId] = this.value;
                                }
                            }
                            _this.#SaveColumnPropertyDecoData(viewColumn.Item.owner_resource_type_rel_id, decoData);
                            //更新列信息中的修饰属性，避免在列头中编辑之后，在列设置中没有同步
                            const findColumn = _this.#option.view.view_columns.find(m => m.owner_resource_type_rel_id == viewColumn.Item.owner_resource_type_rel_id);
                            if (findColumn) {
                                const deco_prop = findColumn.deco_prop ?? [];
                                const findDeco = deco_prop.find(m => m.id == columnId);
                                if (findDeco) {
                                    findDeco.value = this.value;
                                    findDeco.html = $propertyValue[0].outerHTML;
                                }
                            }
                        });
                    }
                    if (showColumnId.indexOf(viewColumn.Item.owner_resource_type_rel_id) == -1) {
                        showColumnId.push(viewColumn.Item.owner_resource_type_rel_id);
                    }
                };
            });
            $container.append($propertyRow);
        });

        //将所有标签改为只读
        if (this.#editInTable !== true) {
            const marks = $container.find(".Data");
            for (let mark of marks) {
                mark.setAttribute("disabled", "disabled");
            }
        }


        //创建折叠按钮
        const btnWidth = this.$dataContainer.width() - 80;
        const $collapseRow = $(`<tr class="view-table-table-header-property-collapse-row"></tr>`);
        const $collapseCell = $(`<td class="view-table-table-header-property-collapse-cell" colspan="${showColumnId.length}"></td>`);
        const $collapseButton = $(`<button class="view-table-table-header-property-collapse-button" data-hide="true" style="width:${btnWidth}px;"></button>`);
        const $btnSvg = $(`<svg t="1739513664650" class="icon" viewBox="0 0 1034 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2390" width="16" height="16"><path d="M905.191956 206.759169H129.383107c-45.539559 0-71.687792 51.828938-44.637896 88.463181L472.649636 820.435613c22.185368 30.033178 67.090423 30.033178 89.275791 0l387.904424-525.213263c27.049897-36.634243 0.901663-88.463181-44.637895-88.463181z" p-id="2391" fill="currentColor"></path></svg>`);
        $btnSvg.css("transform", `rotate(${hideBtnRotate}deg)`);
        $collapseButton.append($btnSvg);
        $collapseCell.append($collapseButton);
        $collapseRow.append($collapseCell);
        $container.append($collapseRow);

        $collapseButton.click(function (e) {
            e.preventDefault();
            const $findRow = $container.find(".view-table-table-header-property-row");
            if (_this.columnPropertyHide == true) {
                //显示
                $findRow.addClass("view-table-table-header-property-row-show");
                $findRow.removeClass("view-table-table-header-property-row-hide");
                $btnSvg.css("transform", "rotate(180deg)");
                _this.#CalculateColumnWidth(_this.data, true);
                _this.columnPropertyHide = false;
            } else {
                //隐藏
                $findRow.addClass("view-table-table-header-property-row-hide");
                $findRow.removeClass("view-table-table-header-property-row-show");
                $btnSvg.css("transform", "rotate(0deg)");
                _this.#CalculateColumnWidth(_this.data, false);
                _this.columnPropertyHide = true;
            }

            //设置新增列的按钮所在行的高度与数据表的列头高度一致
            if (_this.#option.useAsComponent !== true) {
                const $dataTile = _this.$tableContainer.find(`tbody[data-data-table-title="true"]`);
                if ($dataTile.length > 0) {
                    _this.$addColumnButtonContainer.find("tbody").find(".dx-header-row").css("height", $dataTile.height());
                }
            }
        });

        //因为在列头上添加了一个按钮行，所以表格数据行整体被向下挤了一段高度，所以要在底部占位行中减去这个高度，不然始终表格会有纵向滚动条，因为原本底部占位行的高度加上数据行的高度是刚好等于表格的高度，手动添加了按钮行，按钮行加上数据行再加上底部占位行的总高度就大于了表格高度，所以会出现纵向滚动条
        const $freeSpaceRow = this.$dxTableContainer.find(".dx-freespace-row");
        if ($freeSpaceRow.length > 0) {
            let addRowHeight = $collapseRow.height();
            const $propertyRows = $container.find(".view-table-table-header-property-row");
            for (let propertyRow of $propertyRows) {
                addRowHeight += $(propertyRow).height();
            }
            const freeSpaceRowHeight = $freeSpaceRow.height();
            if (freeSpaceRowHeight >= addRowHeight) {
                $freeSpaceRow.css("height", (freeSpaceRowHeight - addRowHeight) + "px");
            }
        }
    }

    /**
     * 计算列宽
     * @param {*} getColumnProperty 是否将修饰属性数据纳入计算
     */
    #CalculateColumnWidth(data, getColumnProperty = true) {
        // if (getColumnProperty == true) {
        //     const columnPropertyData = this.#GetColumnPropertyData();
        //     data = data.concat(columnPropertyData);
        // }
        //缓存上次计算的数据
        if (data) {
            this.CalculateColumnWidthData = data;
        } else if (this.CalculateColumnWidthData) {
            data = this.CalculateColumnWidthData;
        }

        const showColumns = this.#option.view.view_columns.filter(m => m.show_tag !== false);
        const updateWidth = this.CalculateColumnWidth(data, showColumns, this.$tableContainer.width(), 15, this.#option.view);

        let storageKey = "";
        if (this.ownerContextObj) {
            //作为部件使用时
            storageKey = `qmlist-component-width-${this.ownerContextObj.Id}`;
        } else {
            //单独作为列表使用时
            storageKey = `qmlist-width-${this.#option.viewShow.ViewShowId}`;
        }

        this.beginUpdateColumnWidth = true;
        let storageColumnWidth = localStorage.getItem(storageKey);
        if (storageColumnWidth) {
            storageColumnWidth = JSON.parse(storageColumnWidth);
            this.$dxTable.beginUpdate();
            for (const field in updateWidth) {
                let width = storageColumnWidth[field];
                if (width) {
                    if (width < 20) width = 20;
                    this.$dxTable.columnOption(field, "width", storageColumnWidth[field]);
                } else {
                    if (showColumns.length > 1) {
                        if (updateWidth[field]) this.$dxTable.columnOption(field, "width", updateWidth[field].width);
                    } else if (showColumns.length == 1) {
                        if (updateWidth[field]) this.$dxTable.columnOption(field, "width", updateWidth[field].width * 2);
                    }
                }
            }
            this.$dxTable.endUpdate();
        } else {
            this.$dxTable.beginUpdate();
            if (showColumns.length > 1) {
                for (const field in updateWidth) {
                    let width = updateWidth[field].width;
                    const valueWidth = updateWidth[field].valueWidth;
                    let titleWidth = updateWidth[field].titleWidth;
                    if (this.isNewHand) {
                        titleWidth = titleWidth + 18;
                    }

                    let blnOrderWidth = true;
                    let blnFilterWidth = true;
                    //是否有排序
                    if (this.$dxTable.columnOption(field, "sortOrder")) {
                        if ((titleWidth + 30) > valueWidth) {   //如果列宽加上即将扩展的宽度大于了内容的宽度，才扩展列宽
                            width = width + 30;
                            blnFilterWidth = false;
                            blnOrderWidth = false
                        }
                    }
                    //是否显示了排序序号
                    const $orderIndex = this.$dxTableContainer.find(".dx-header-row").find(`td[col-key="${field}"]`).find(".dx-sort-index-icon");
                    if ($orderIndex.length > 0) {
                        if ((titleWidth + 30 + 12) > valueWidth) {
                            if (blnOrderWidth) {
                                width = width + 30 + 12;
                            } else {
                                width = width + 12;
                            }
                            blnFilterWidth = false;
                        }
                    }
                    //过滤图标
                    const $filterIcon = this.$dxTableContainer.find(".dx-header-row").find(`td[col-key="${field}"]`).find(".dx-header-filter-empty");
                    if ($filterIcon.length == 0 && blnFilterWidth == true) {
                        if ((titleWidth + 10) > valueWidth) {
                            width = width + 10;
                        }
                    }
                    this.$dxTable.columnOption(field, "width", width);
                }
            } else if (showColumns.length == 1) {
                for (const field in updateWidth) {
                    this.$dxTable.columnOption(field, "width", updateWidth[field].width * 2);
                }
            }
            this.$dxTable.endUpdate();
        }
        this.beginUpdateColumnWidth = false;
    }


    /**
     * 将列修饰属性组装为数组
     * @param {boolean} blnGetHtml 是否获取html,true=获取html，false=获取数据
     * @returns 
     */
    #GetColumnPropertyData(blnGetHtml = false) {
        const columnPropertyData = [];
        if (this.#option.view.is_show_deco_prop !== true) return columnPropertyData;
        //先补齐结构
        const viewColumns = this.$dxTable.option("columns").filter(m => m.show_tag !== false);
        viewColumns.forEach((viewColumn, index) => {
            if (this.columnPropertyView) {
                const showDecoProp = [];
                const deco_prop = viewColumn.Item.deco_prop ?? [];
                const decoColumns = this.columnPropertyView.view_columns ?? [];
                decoColumns.forEach(decoColumn => {
                    let findDecoProp = deco_prop.find(m => m.id == decoColumn.owner_resource_type_rel_id);
                    //补充修饰属性视图中存在，但是列信息中不存在的修饰属性
                    if (!findDecoProp) {
                        const oneColumn = {
                            html: decoColumn.column_label_html,
                            id: decoColumn.owner_resource_type_rel_id,
                            name: decoColumn.column_prop_name,
                            sno: decoColumn.column_sno,
                            value: ""
                        }
                        deco_prop.push(oneColumn);
                    }

                    //剔除视图中存在，但是修饰属性视图中不存在的列
                    findDecoProp = deco_prop.find(m => m.id == decoColumn.owner_resource_type_rel_id);
                    if (findDecoProp) {
                        showDecoProp.push(findDecoProp);
                    }
                });
                viewColumn.Item.deco_prop = showDecoProp;
            }
        });

        let titleColumnProps = [];
        let firstShowColumnInfo;
        for (let viewColumn of viewColumns) {
            if (viewColumn.Item.show_tag !== false) {
                if (!firstShowColumnInfo) firstShowColumnInfo = viewColumn.Item;
                if (viewColumn.Item.deco_prop && viewColumn.Item.deco_prop.length > 0) {
                    const columnProps = viewColumn.Item.deco_prop;
                    columnProps.forEach(columnProp => {
                        const findItem = titleColumnProps.find(m => m.id == columnProp.id);
                        if (!findItem) {
                            titleColumnProps.push(columnProp);
                            let oneData = {
                                resource_detail_id: columnProp.id,
                            };
                            oneData[firstShowColumnInfo.owner_resource_type_rel_id] = columnProp.name;
                            columnPropertyData.push(oneData);
                        }
                    });
                }
            }
        }

        let showColumnIndex = 0;
        viewColumns.forEach(viewColumn => {
            if (viewColumn.Item.show_tag !== false) {
                if (showColumnIndex > 0) {
                    const decoProps = viewColumn.Item.deco_prop ?? [];
                    decoProps.forEach(decoProp => {
                        let findData = columnPropertyData.find(m => m.resource_detail_id == decoProp.id);
                        findData[viewColumn.Item.owner_resource_type_rel_id] = blnGetHtml ? decoProp.html : decoProp.value;
                    });
                }
                showColumnIndex++;
            }
        });
        return columnPropertyData;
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

                        //设置新增列的按钮所在行的高度与数据表的列头高度一致
                        const $dataTile = _this.$tableContainer.find(`tbody[data-data-table-title="true"]`);
                        if ($dataTile.length > 0) {
                            $container.parent().parent().css("height", $dataTile.height());
                        }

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
     * 根据资源类型获取视图ID
     * @returns 
     */
    #GetDecoViewIdByResTypeId() {
        let result = hrsGet(`/api/FormalResourceView/GetDecoViewIdByResTypeId?resTypeId=${this.#option.view.view_type_id}`, '', {
            udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
        });
        if (result.Success == false) {
            layer.alert(result.Msg);
            return;
        } else {
            const columnPropertyViewId = result.Data;
            if (!columnPropertyViewId) return;
            return ResourceApi.GetResourceView(columnPropertyViewId, this.AllowSwitchDomain);
        };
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
            layer.alert(result.Msg);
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
        } else {
            dataIn = this.componentSingleRecord.GetData();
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
        asyncPost('/api/FormalResourceDetail/SaveResourceDetail', JSON.stringify(dataIn), function (state) {
            if (state.res.Success == false) {
                layer.alert(state.res.Msg);
                return;
            } else {
                if (_this.#option.onDataChanged) {
                    _this.#option.onDataChanged(_this, _this.#option.data);
                }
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
            layer.alert(result.Msg);
            return;
        } else {
            data.forEach(oneDate => {
                delete oneDate.save_sign;
            });
        };
    };

    /**
     * 保存列修饰属性数据
     */
    #SaveColumnPropertyDecoData(owner_resource_type_rel_id, data) {
        if (!data) return;
        data.save_sign = 1;
        if (!data.resource_detail_id) {
            data.resource_detail_id = owner_resource_type_rel_id;
        }
        data["7e4f0c66-2e94-492d-99b9-2fa74e06e00b"] = this.#option.view.view_type_id;
        data.resource_type_id = "c13874ed-fa78-b185-7baf-1b7a140c48fc";
        let dataSave = {
            "resource_view_id": this.columnPropertyView.view_id,
            "resDetails": [data],
        }

        let result = hrsPost('/api/FormalResourceDetail/SaveResourceDetails', JSON.stringify(dataSave), '', {
            udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
        });
        if (result.Success == false) {
            layer.alert(result.Msg);
            return;
        } else {
            delete data.save_sign;
        };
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
        this.data = newRows;
    }

    /**
     * 插入一行数据到列表
     * @param {any} detailData 待插入的数据
     */
    InsertRowData(detailData) {
        if (!detailData) return;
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
        this.$dxTable.getDataSource().reload();
        let _this = this;
        let key = this.$dxTable.option().keyExpr;
        if (key) {
            setTimeout(function () {
                _this.$dxTable.selectRows([mainItem[key]]);
                _this.$dxTable.navigateToRow(mainItem[key]);
            }, 100);
        }
        if (this.#option.onDataChanged) {
            this.#option.onDataChanged(this, this.#option.data);
        }
        if (this.#option.prop.分组列) {
            //分组列只修改行数据时分组行不会改变，所以只能重刷表格
            this.$dxTable.refresh(true);
        }
        //重新创建过滤器,因为过滤器中的视图选项的选项数据是从列表中来的，所以列表中的数据变化时需要重新创建
        this.#CreateFilterRow(true);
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
        });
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
        if (this.#option.prop.分组列) {
            //分组列只修改行数据时分组行不会改变，所以只能重刷表格
            this.$dxTable.refresh(true);
        }
        ////重新创建过滤器,因为过滤器中的视图选项的选项数据是从列表中来的，所以列表中的数据变化时需要重新创建
        this.#CreateFilterRow(true);
    }
    /**
     * 删除行数据
     */
    DeleteRowData() {
        let detailData = this.GetCurrentData();
        if (!detailData) return;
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
                nextIndex = index - 1;
                findRow = this.$dxTable.element().find(`tr[aria-rowindex="${nextIndex}"]`);
                if (findRow.length > 0) {
                    this.SelectRowByIndex(nextIndex);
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
        if (this.#option.prop.虚拟加载 !== true) return;
        let lastHeight = 0;
        let isFirst = true;
        let observer = new ResizeObserver(entries => {
            const currentHeight = entries[0].contentRect.height;
            // 仅当高度变化时触发逻辑
            if (currentHeight !== lastHeight && isFirst === false) {
                clearTimeout(observer.debounceTimer);
                observer.debounceTimer = setTimeout(() => {
                    lastHeight = currentHeight;
                    this.$dxTable.repaint();
                }, 200); // 防抖时间可调整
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
        //自动注册，必须放在类的最后
        zlHtmlElement.zlCustomRegister('zl-testtable', zlTestTable);
    }
}

//zlHtmlElement.zlCustomRegister('zl-testtable', zlTestTable);