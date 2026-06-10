import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlDataElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { Expression } from "/runtime/utils/expression.js?v=[import-ver]"
import { Marks } from "/runtime/utils/marks.js?v=[import-ver]";
import { HtmlRender } from "/runtime/utils/corehelper.js?v=[import-ver]";
import { RightClickMenu } from "/runtime/utils/extendtools.js?v=[import-ver]";
import { OperationName, ParameterName, } from "/runtime/operation/operationdefine.js?v=[import-ver]";
import { publicConstVar } from "/runtime/utils/resconstvar.js?v=[import-ver]"
import { PageApi } from "/runtime/api/hrsqmapi.js?v=[import-ver]";
import { HrsResource } from "/runtime/utils/hrsresource.js?v=[import-ver]";

export class zlTreeList extends zlDataElement {
    constructor() {
        super();
    }

    static links = {
        css: ["/runtime/module/zlqmlist/zlqmlist.css?v=[import-ver]"],
        js: [],
    }

    //当前选中行
    #currentRow;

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

    $dxTable = null;
    #rightClickMenu = null;
    #markTr = undefined;

    _htmlRenderPromise;

    set option(option) {
        super.option = option;
        if (this._htmlRenderPromise) this._htmlRenderPromise.Release();
        this._htmlRenderPromise = HtmlRender.StartPromise(3000);

        try {
            this.#option = { ...this.#option, ...option };
            this.#InitDom();
        }
        finally {
            this._htmlRenderPromise.End();
        }
    }

    /**
     * 设置数据
     * @param {Array} value 
     */
    set data(value) {
        if (!this.#option.view) return;
        this.setData = true;

        if (this._htmlRenderPromise) this._htmlRenderPromise.Release();
        this._htmlRenderPromise = HtmlRender.StartPromise(3000);

        try {
            this.#option.data = this.formatData(value);
            let loadData = this.#option.data;
            if (this.#option.prop.是否逐级加载 === true) {
                loadData = this.#option.data.filter(m => m["parentIdExpr"] === null);
                loadData = loadData.map(a => ({
                    ...a,
                    hasItems: true
                }));
            }
            this.$dxTable.option({
                "dataSource": new DevExpress.data.DataSource({
                    store: {
                        type: 'array', // 数据源类型（如数组、OData等）
                        data: [...loadData], // 数据数组
                        key: 'keyExpr' // 关键字段（等同于keyExpr）
                    }
                }),
            });
            this.dataLoaded = false;
            //创建过滤器
            this.#CreateFilterRow(true);
            if (this.#currentRow && this.#currentRow.resource_detail_id) {
                this.#currentRow = this.#option.data.find(m => m.resource_detail_id === this.#currentRow.resource_detail_id);
            }
        }
        finally {
            this._htmlRenderPromise.End();
        }
    }

    AutoColumnWidth() {
        this.#CalculateColumnWidth();
    }

    /**
     * 获取数据
     * @returns {Array}
     */
    get data() {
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
     * 设置选择数据变化回调
     *  @param {function} value 回调函数，回调函数带一个参数，参数为当前选择的数据
     */
    set onSelectDataChanged(value) {
        this.#option.onSelectDataChanged = value;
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
     * 显示列修饰属性
     */
    #ShowColumnProperty() {
        const $container = this.$dxTableContainer.find(".dx-treelist-headers").find("tbody");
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
        this.ShowColumnProperty(this.#option.view, $container, emptyColumnCount, [this.#option.prop.分组列, "icon"])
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
            selectIds.push(item.keyExpr);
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
        const selectData = this.$dxTable.getSelectedRowsData();
        if (this.#option.prop.允许多选 !== true) return selectData;
        // 记录子集数据
        let allSelectData = new Set();

        const findChildData = (inData) => {
            const curData = this.$dxTable.getNodeByKey(inData.keyExpr);
            if (!curData) return;
            const { hasChildren, data, children } = curData;
            allSelectData.add(data);
            if (hasChildren && children.length > 0) {
                children.forEach(oneData => {
                    findChildData(oneData.data);
                })
            }
        }

        selectData.forEach(oneData => {
            findChildData(oneData);
        })
        return [...allSelectData];
    }

    /**
     * 获取资源编辑权限
     * @returns {boolean} 返回当前权限状态
     * @description 获取当前对象的权限状态值
     */
    GetPowerState() {
        return this.#option.view.authority_type;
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
                        });

                        // 资源明细数据（待删除的整体数据）
                        this.DeleteRowData();
                        break;
                    }
                    // 新增
                    case "新增": {
                        let inInsertData = data["be81ec5c-225b-4ea3-a976-926c275f66a6"];
                        if (inInsertData) {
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
                                this.UpdateRowData({ ...detailData[0], ...inUpdateData });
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
     * 插入一行数据到列表
     * @param {any} detailData 待插入的数据
    */
    InsertRowData(detailData) {
        if (!detailData) return;
        let id = this.#option.prop.主节点 ? this.#option.prop.主节点 : "resource_detail_id";
        let pid = this.#option.prop.上级节点;
        let keyIndex = new Set(this.#option.data.map(a => a[id].substring(0, 35).padStart(35, "*")));

        const formatData = (detailData) => {
            let keyExpr = detailData[id].substring(0, 35).padStart(35, "*");
            let parentIdExpr = (typeof detailData[pid] === 'string' ? detailData[pid]?.substring(0, 35).padStart(35, "*") : detailData[pid]) ?? null;
            detailData["parentIdExprCache"] = parentIdExpr; // 用于缓存
            if ((parentIdExpr !== null && !keyIndex.has(parentIdExpr)) || keyExpr === parentIdExpr) {
                parentIdExpr = null;
            }
            // 组装子级，父级节点
            detailData["keyExpr"] = keyExpr
            detailData["parentIdExpr"] = parentIdExpr;
        }
        let mainItem;
        let ds = this.$dxTable.getDataSource();
        if (Array.prototype.isPrototypeOf(detailData)) {
            detailData.forEach((item, idx) => {
                formatData(item);
                this.#option.data.push(item);
                ds.store().insert(item);
            });
            mainItem = detailData[0];
        }
        else {
            mainItem = detailData;
            if (Array.isArray(mainItem) && mainItem.length > 0) {
                mainItem = mainItem[0];
            }
            formatData(mainItem);
            this.#option.data.push(mainItem);
            ds.store().insert(mainItem);
        }
        this.#currentRow = mainItem;
        keyIndex = new Set(this.#option.data.map(a => a[id].substring(0, 35).padStart(35, "*"))); // 更新keyIndex
        // 整理所有数据(处理先是子级的首级数据，然后因为新增的数据又是字节数据的父级情况下，需要将子级父级点调整正确)
        ds._store._array.forEach(item => {
            if (item.parentIdExprCache !== undefined) {
                let parentIdExpr = item.parentIdExpr;
                if ((parentIdExpr === null && keyIndex.has(item.parentIdExprCache))) {
                    item.parentIdExpr = item.parentIdExprCache;
                }
            }
        })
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
    }

    /**
     * 更新行数据
     */
    UpdateRowData(rowData) {
        if (!rowData) return;
        let key = rowData.resource_detail_id;
        let id = this.#option.prop.主节点 ? this.#option.prop.主节点 : "resource_detail_id";
        let pKey = this.#option.prop.上级节点;
        let pId = (typeof rowData[pKey] === 'string' ? rowData[pKey]?.substring(0, 35).padStart(35, "*") : rowData[pKey]) ?? null;
        let updateKey = rowData[id].substring(0, 35);
        let curData = this.#option.data.find(m => m.resource_detail_id === key);
        if (!curData) return;
        curData["parentIdExpr"] = pId;

        let updateKeys = Object.keys(rowData);
        updateKeys.forEach(function (item, idx) {
            curData[item] = rowData[item];
        });
        this.#currentRow = curData;
        const tableData = this.$dxTable.option("dataSource");
        const findTableData = tableData._store._array.find(m => m.resource_detail_id === key);
        updateKeys = Object.keys(rowData);
        updateKeys.forEach(function (item, idx) {
            findTableData[item] = rowData[item];
        });
        findTableData["parentIdExpr"] = pId;

        let index = this.$dxTable.getRowIndexByKey(updateKey);
        this.$dxTable.repaintRows([index]);

        this.$dxTable.getDataSource().reload();

        if (this.#option.onDataChanged) {
            this.#option.onDataChanged(this, this.#option.data);
        }
    }

    /**
     * 删除行数据
    */
    DeleteRowData() {
        let detailData = this.GetCurrentData();
        if (!detailData) return;
        let index = this.$dxTable.getRowIndexByKey(detailData["keyExpr"]);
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
    }

    #getBaseOption() {
        let _this = this;
        const multiple = _this.#option.prop.允许多选 === true ? true : false;
        const selection = multiple ? 'multiple' : 'single';
        const isStepLoad = _this.#option.prop.是否逐级加载 === true;
        let baseTreeListOption = {
            keyExpr: 'keyExpr',
            height: "100%",
            parentIdExpr: 'parentIdExpr',
            dataSource: [],
            rootValue: null,
            allowColumnReordering: true,
            showBorders: false,
            selection: {
                mode: selection,
                allowSelectAll: true,
                recursive: true
            },
            showRowLines: true,
            allowColumnResizing: true,
            columnResizingMode: "widget",//拖动改变列宽时，后面的列一起移动
            columns: this.#GetTableColumns(),
            autoExpandAll: this.#option.prop.全部展开 === true,
            columnAutoWidth: true,
            editing: {
                confirmDelete: false
            },
            paging: {
                enabled: false,
            },
            focusedRowEnabled: multiple,
            scrolling: {
                mode: "virtual", //this.#option.prop.虚拟加载 === true ? 'virtual' : 'standard',
                scrollByContent: false,
            },
            searchPanel: {
                visible: this.#option.prop.是否搜索 ?? false,
            },
            noDataText: this.#option.prop.无数据文本 ?? "",
            onContentReady: function (e) {
                try {
                    if (_this.dataLoaded != true) {
                        const data = e.component.option("dataSource")._store._array;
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
                    _this.canResizeColumn = true;
                    _this.#CalculateColumnWidth();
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
                }
                finally {
                    _this._htmlRenderPromise?.Release();
                }
            },
            onOptionChanged: function (e) {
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
                                    storageKey = `treelist-component-width-${_this.ownerContextObj.Id}`;
                                } else {
                                    //单独作为列表使用时
                                    storageKey = `treelist-width-${_this.#option.viewShow.ViewShowId}`;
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
            },
            onSelectionChanged: function (selectedItems) {
                if (selectedItems.selectedRowsData.length === 0 && selectedItems.component.option('dataSource')._store._array.length !== 0) return;
                _this.#currentRow = selectedItems.selectedRowsData[0];
                if (_this.#option.onSelectDataChanged) {
                    _this.#option.onSelectDataChanged(selectedItems.selectedRowsData[0], selectedItems.currentSelectedRowKeys, selectedItems.currentDeselectedRowKeys);
                }
                //工具栏可用状态
                _this.#CreateToolBar();
                //触发联动
                if (_this.#option.onLinkTrigger) {
                    _this.#option.onLinkTrigger(selectedItems.selectedRowsData[0]);
                }
            }
        }
        if (isStepLoad) {
            //baseTreeListOption.dataStructure = "tree";
            baseTreeListOption.hasItemsExpr = "hasItems";
            //baseTreeListOption.onNodesInitialized = function (e) {
            //    debugger
            //};
            baseTreeListOption.onRowExpanding = function (e) {
                e.component.getDataByKeys([e.key]).then(data => {
                    if (data.length > 0 && !data[0]["hasLoad"]) {
                        data[0]["hasLoad"] = true;
                        const parentKey = _this.#option.prop.主节点 ? _this.#option.prop.主节点 : "resource_detail_id";
                        const nextStep = _this.#getStepData(data[0][parentKey]);

                        if (nextStep.length > 0) {
                            const oldData = e.component.getDataSource()._store._array;
                            const formatData = _this.formatData(nextStep);
                            const oldKeySet = new Set(oldData.map(a => a.keyExpr));
                            formatData.forEach(item => {
                                item["parentIdExpr"] = e.key;
                                item["hasItems"] = true;
                                if (oldKeySet.has(item.keyExpr)) {
                                    item["keyExpr"] = uuid().substring(0, 35).padStart(35, "*");
                                }
                            });
                            oldData.push(...formatData);
                            //_this.#option.data.push(...formatData);
                            e.component.getDataSource().reload();

                            // 7. 展开当前节点
                            e.component.expandRow(e.key);
                        }
                    }
                });

            }
        }
        return baseTreeListOption;
    }

    #InitDom() {
        const _this = this;
        this.innerHTML = "";
        this.$container = $(`<div></div>`);
        this.$container.addClass("zl-list-container");
        this.appendChild(this.$container[0]);
        this.$container.css("position", "relative");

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
        if (this.#option.view && this.#option.view.descProps) {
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

        //数据展示部分
        this.$dataContainer = $(`<div class="view-table-data-container"></div>`);
        this.$container.append(this.$dataContainer);

        //表格容器
        this.$tableContainer = $(`<div class="view-table-table"></div>`);
        this.$dataContainer.append(this.$tableContainer);

        //编辑数据侧边栏
        this.$editDataSidebarContainer = $(`<div class="view-table-edit-data-sidebar"></div>`);
        this.$container.append(this.$editDataSidebarContainer);

        //右键菜单
        this.$contextMenu = $(`<div id="tableContextMenu_${this._id}"></div>`);
        this.$container.append(this.$contextMenu);

        //初始化菜单
        this.#rightClickMenu = new RightClickMenu(this.ownerContextObj ?? this);

        //创建过滤器
        this.#CreateFilterRow();

        this.#ChangeView();

        // 监听虚拟滚动下高度变化
        this.#ObserverContainerHeightChange()
    }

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
        //表格
        this.#InitTable();
        //表格名称
        if (this.#option.viewShow.ViewShowName) {
            this.$tableNameContainer.text(this.#option.viewShow.ViewShowName);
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

        if (this.#option.viewShow) {
            let appendBtn = [];
            //是否创建表内编辑按钮,部件不支持表内编辑
            if ((this.#option.useAsComponent == true ? false : this.#option.prop.是否表内编辑) && (this.#option.view.authority_type == "W" || this.#option.view.authority_type == "M") && this.#option.view.is_read_only !== "True") {
                //appendBtn = [{
                //    "id": uuid(),
                //    "beginGroup": false,
                //    "caption": "在网格视图中编辑",
                //    "text": "在网格视图中编辑",
                //    "isAppendBtn": true,//追加的按钮这个属性必须要设置
                //    "src": `<svg t="1736582477944" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="6402" width="16" height="16"><path d="M896 128H128c-35.2 0-64 28.8-64 64v640c0 35.2 28.8 64 64 64h768c35.2 0 64-28.8 64-64V192c0-35.2-28.8-64-64-64zM352 832H128V672h224v160z m0-224H128V448h224v160z m0-224H128V224h224v160z m256 448H416V672h192v160z m0-224H416V448h192v160z m0-224H416V224h192v160z m288 448H672V672h224v160z m0-224H672V448h224v160z m0-224H672V224h224v160z" fill="currentColor" p-id="6403"></path></svg>`,
                //    onAppendBtnClick: function (e) {
                //        //表内编辑时，默认在末尾新增一个空行
                //        if (_this.#editInTable == true) {
                //            _this.#editInTable = false;
                //            e.component.option("text", "在网格视图中编辑");
                //            _this.DeleteNullRow();
                //            _this.#InitTable(); //为什么要重新加载表格，而不是将单元格中的标签设置为非只读，因为只读情况下，下拉框不会去加载下拉选项，如果只是移除下拉框的disabled属性，这下拉框依然没得下拉选项，所以要重新加载表格中的标签
                //        } else {
                //            _this.#editInTable = true;
                //            e.component.option("text", "退出网格视图编辑");
                //            _this.#InitTable(); //为什么要重新加载表格，而不是将单元格中的标签设置为非只读，因为只读情况下，下拉框不会去加载下拉选项，如果只是移除下拉框的disabled属性，这下拉框依然没得下拉选项，所以要重新加载表格中的标签
                //            //没有数据是，默认在末尾新增一个空行
                //            if (_this.data.length == 0 && _this.#option.prop.快捷行新增 !== true) _this.AddNullRow();
                //        }
                //    }
                //},
                //{
                //    "beginGroup": true
                //}
                //]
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

    #InitTable() {
        let _this = this;
        this.$tableContainer.html("");
        this.$dxTableContainer = $(`<div></div>`);
        this.$tableContainer.append(this.$dxTableContainer);
        if (!this.#option.viewShow) {
            layer.msg("视图展现不存在");
            return;
        }

        let option = this.#getBaseOption();
        let showData = (this.#option.data = this.formatData(this.#option.data ?? []));
        if (this.#option.prop.是否逐级加载 === true) {
            showData = showData.filter(m => !m[this.#option.prop["上级节点"]]);
        }
        option.dataSource = new DevExpress.data.DataSource({
            store: {
                type: 'array', // 数据源类型（如数组、OData等）
                data: [...showData], // 数据数组
                key: 'keyExpr' // 关键字段（等同于keyExpr）
            }
        });
        this.$dxTable = this.$dxTableContainer.dxTreeList(option).dxTreeList("instance");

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
                minWidth: 43,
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
                    } else if (eachColumn.data_use_type_id == publicConstVar.数据类型.视图选项 || eachColumn.data_use_type_id == publicConstVar.数据类型.明细简单选项 || eachColumn.data_use_type_id == publicConstVar.数据类型.弹出选项) {
                        return rowData[eachColumn.owner_resource_type_rel_id + "_Name"];
                    } else {
                        return rowData[eachColumn.owner_resource_type_rel_id];
                    }
                },
                cellTemplate: (tdDom, tdMsg) => {
                    let { column, data } = tdMsg;
                    tdDom[0].closest('tr').setAttribute('data-uniqueid', data.keyExpr);
                    tdDom.attr("col-key", column.dataField);
                    const markTr = tdDom[0].parentElement;
                    let completionData = true;
                    if (markTr != _this.#markTr) {
                        completionData = true;
                        _this.#markTr = markTr;
                    } else {
                        completionData = false;
                    }
                    const markClass = new Marks({
                        column: eachColumn,
                        view: _this.#option.view,
                        data: data,
                        component: this,
                        allowSwitchDomain: this.AllowSwitchDomain,
                        container: tdDom[0],
                        completionData: completionData,
                        disabled: true,
                    })
                },
                headerCellTemplate: ($container, component) => {
                    let html = `<div class="view-table-table-header-cell">
                                    <span>${component.column.caption}</span>
                                    <div class="view-table-table-header-btn-container">
                                        <div class="view-table-table-header-btn"></div>
                                    </div>
                                </div>`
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
                                //_this.#EditViewColumns(eachColumn);
                            }
                        });
                    }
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
                    //if ((a === null || a === undefined || a === "") && b) return 1 * order;
                    //if (a && (b === null || b === undefined || b === "")) return -1 * order;
                    ////#endregion

                    //if (b === 0 && (a === null || a === undefined || a === "")) return -1;
                    //if (a === 0 && (b === null || b === undefined || b === "")) return 1;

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



    formatData(data) {
        let pid = this.#option.prop.上级节点;
        let id = this.#option.prop.主节点 ? this.#option.prop.主节点 : "resource_detail_id";
        let keyIndex = new Set(data.map(a => a[id].substring(0, 35).padStart(35, "*")));
        return data.map(a => {
            let keyExpr = a[id].substring(0, 35).padStart(35, "*");
            let parentIdExpr = (typeof a[pid] === 'string' ? a[pid]?.substring(0, 35).padStart(35, "*") : a[pid]) ?? null;
            let parentIdExprCache = parentIdExpr; // 用于缓存
            if ((parentIdExpr !== null && !keyIndex.has(parentIdExpr)) || keyExpr === parentIdExpr) {
                parentIdExpr = null;
            }
            return {
                keyExpr,
                parentIdExpr,
                parentIdExprCache,
                ...a
            }
        });
    }


    /**
     * 计算列宽
     * @param {*} getColumnProperty 是否将修饰属性数据纳入计算
     */
    #CalculateColumnWidth() {
        // //获取界面上显示的数据
        // let showDataKeys = [];
        // const dataTr = this.$dxTable._$element.find(".dx-treelist-table").find(`tr[data-uniqueid]`);
        // for (let tr of dataTr) {
        //     const key = tr.getAttribute("data-uniqueid");
        //     showDataKeys.push(key);
        // }
        // const showData = this.#option.data.filter(m => showDataKeys.indexOf(m.resource_detail_id) > -1);

        // let storageKey = "";
        // if (this.ownerContextObj) {
        //     //作为部件使用时
        //     storageKey = `treelist-component-width-${this.ownerContextObj.Id}`;
        // } else {
        //     //单独作为列表使用时
        //     storageKey = `treelist-width-${this.#option.viewShow.ViewShowId}`;
        // }

        // let titleAddWidth = 0;
        // if (this.isNewHand) {
        //     titleAddWidth = titleAddWidth + 18;
        // }

        // this.beginUpdateColumnWidth = true;
        // this.updateWidth = this.CalculateColumnWidth(this.$dxTable, showData, this.$tableContainer.width(), this.#option.view, true, "", storageKey, titleAddWidth);
        // this.beginUpdateColumnWidth = false;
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
                data: this.#option.data,
                reLoad: reLoad,
                callBack: function (data) {
                    if (_this.$dxTable) {
                        _this.$dxTable.option({
                            "dataSource": new DevExpress.data.DataSource({
                                store: {
                                    type: 'array', // 数据源类型（如数组、OData等）
                                    data: [..._this.formatData(data)], // 数据数组
                                    key: 'keyExpr' // 关键字段（等同于keyExpr）
                                }
                            })
                        });
                    } else {
                        _this.#option.data = data;
                    }

                    if (_this.#option.onHeaderFilter) {
                        _this.#option.onHeaderFilter(_this, data)
                    }
                }
            })
        }
    }

    /**
  * 创建工具栏
  */
    #CreateToolBar() {
        const _this = this;
        if (this.#option.viewShow) {
            let appendBtn = [];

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
     * 监听容器高度变化(虚拟滚动开启的情况下，会导致高度变化后，出现未渲染部分)
     */
    #ObserverContainerHeightChange() {
        // 注释下行代码，由于目前默认开启了虚拟加载，所以需要监听容器高度变化
        //if (this.#option.prop.虚拟加载 !== true) return;
        let lastHeight = 0;
        let isFirst = true;
        let observer = new ResizeObserver(entries => {
            const currentHeight = entries[0].contentRect.height;
            // 仅当高度变化时触发逻辑
            if ((currentHeight > (lastHeight + 10) || currentHeight < (lastHeight - 10)) && isFirst === false && currentHeight > 0) {
                clearTimeout(observer.debounceTimer);
                observer.debounceTimer = setTimeout(() => {
                    lastHeight = currentHeight;
                    this.$dxTable.repaint();
                }, 200); // 防抖时间可调整
            }
            if (currentHeight > 0) {
                lastHeight = currentHeight;
            }
            isFirst = false;
        });
        observer.observe(this.Container);
    }

    /**
     * 逐级获取数据方式
     * @param {any} parentValue
     */
    #getStepData(parentValue) {
        const viewInfo = this.#option.view;
        const { view_id } = viewInfo;
        const parentId = this.#option.prop.上级节点;
        const column = viewInfo.view_columns.find(c => c.owner_resource_type_rel_id === parentId);
        // let ret = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify({
        //     "source": "资源类型",
        //     "viewId": view_id,
        //     //resTypeId: column.resource_id,
        //     "isOr": false,
        //     "matching": [
        //         {
        //             "compare": "=",
        //             "relId": parentId,
        //             "val": parentValue
        //         }
        //     ]
        // }));
        const dataIn = {
            "source": "资源类型",
            "viewId": view_id,
            //resTypeId: column.resource_id,
            "isOr": false,
            "matching": [
                {
                    "compare": "=",
                    "relId": parentId,
                    "val": parentValue
                }
            ]
        }
        const data = HrsResource.QueryResourceData(dataIn, this.#option.view);
        const retData = data.filter(a => {
            const pId = a[parentId];
            if (!pId) return false;
            return pId.includes(parentValue);
        });
        // let relationRet = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify({
        //     "source": "资源类型",
        //     //"viewId": view_id,
        //     resTypeId: column.resource_id,
        //     "isOr": false,
        //     "matching": [
        //         {
        //             "compare": "=",
        //             "relId": column.resource_prop_id,
        //             "val": parentValue
        //         }
        //     ]
        // }));
        const relationDataIn = {
            "source": "资源类型",
            //"viewId": view_id,
            resTypeId: column.resource_id,
            "isOr": false,
            "matching": [
                {
                    "compare": "=",
                    "relId": column.resource_prop_id,
                    "val": parentValue
                }
            ]
        }
        const relationData = HrsResource.QueryResourceData(relationDataIn, this.#option.view);

        retData.forEach(a => {
            const resId = a["resource_detail_id"];
            const findData = relationData.find(r => {
                let isFind = false;
                for (let key in r) {
                    if (r[key] === resId) {
                        isFind = true
                        break;
                    }
                }
                return isFind;
            });
            if (findData) {
                a[parentId] = findData[column.resource_prop_id];
                if (findData[column.resource_prop_id + "_Name"]) {
                    a[parentId + "_Name"] = findData[column.resource_prop_id + "_Name"];
                }
                for (let key in a) {
                    if (key !== "is_edit" && key !== "authority_type" && key !== "resource_detail_id" && key !== "resource_type_id" && key !== "resource_view_id") {
                        if (findData[key]) {
                            a[key] = findData[key];
                        }
                    }
                }
            }
        })
        console.log(retData, relationData)
        return retData;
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
        const find = this.data.filter(m => m.resource_detail_id == resource_detail_id).map(a => a.keyExpr);
        this.$dxTable.selectRows(find, this.#option.prop.允许多选);
        this.$dxTable.navigateToRow(find[0]);
    }

    /**
     * 根据资源详细 ID 选择行并导航到该行。
     * 
     * @param {string|number} resource_detail_id - 资源详细 ID，用于选择和导航到特定行。
     */
    SelectRowsByKey(resource_detail_ids) {
        const find = this.data.filter(m => resource_detail_ids.includes(m.resource_detail_id)).map(a => a.keyExpr);
        this.$dxTable.selectRows(find, this.#option.prop.允许多选);
        this.$dxTable.navigateToRow(find[0]);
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
        this.SelectRowByKey(item.keyExpr);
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
            selectIds.push(item.keyExpr);
        });
        this.$dxTable.selectRows(selectIds, this.#option.prop.允许多选);
        this.$dxTable.navigateToRow(selectIds[0]);

    }
    static {
        //自动注册,必须放在类的最后
        zlHtmlElement.zlCustomRegister('zl-treelist', zlTreeList);
    }
}

