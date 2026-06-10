import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlDataElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { Marks } from "/runtime/utils/marks.js?v=[import-ver]";
export class ZLLevelTreeList extends zlDataElement {

    static props = {
    }

    static links = {
        css: ["/runtime/module/zlleveltreelist/zlleveltreelist.css?v=[import-ver]"],
        js: [],
    }

    get AllowSwitchDomain() {
        return this.option.allowSwitchDomain === true
    }

    AllowEdit = false;

    #option = {};

    #instance = null;
    constructor() {
        super();
        // 添加样式
        const style = document.createElement('style');
        style.textContent = `
            .custom-group {
                padding: 10px;
                background-color: #f5f5f5;
            }
            .group-header {
                display: flex;
                align-items: center;
                cursor: pointer;
            }
            .toggle-button {
                width: 16px;
                height: 16px;
                margin-right: 8px;
                background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24'%3E%3Cpath d='M7 10l5 5 5-5z'/%3E%3C/svg%3E");
                background-repeat: no-repeat;
                background-position: center;
                transition: transform 0.2s;
            }
            .toggle-button.collapsed {
                transform: rotate(-90deg);
            }
            .group-text {
                font-weight: bold;
            }
        `;
        document.head.appendChild(style);
    }

    Render(event) {
        super.Render(event);

        if (this.isRender) {
            //已经进行了渲染，则判断是否属性发生了更改
            if (event.isPropMatch("xxx")) {
                //属性改变对应的处理...
            }
            return;

        }
        this.innerHTML = "";
        this.$container = $(`<div></div>`);
        this.appendChild(this.$container[0]);
    }

    set option(value) {
        this.#option = value;
        this.#InitDom();
    }

    /**
     * 设置数据
     * @param {Array} value 
     */
    set data(value) {
        if (Array.isArray(value) && value.length > 0) {
            this.#instance.option("dataSource", value);
        }
    }


    get option() {
        return this.#option;
    }

    /**
    * 初始化dom
    */
    #InitDom() {
        const _this = this;
        let op = _this.#option;
        if (!op) return;
        let columns = [];
        let { prop, view, selectData } = op;
        let data = _this.#getViewData();
        let { 允许多选, 层级列, 是否搜索 } = prop;
        let { view_columns } = view;
        if (view_columns && view_columns.length > 0) {
            columns = view_columns.map(col => {
                let eachColumn = col;
                let item = {
                    dataField: col.owner_resource_type_rel_id,
                    caption: col.column_display_name,
                    colData: col,
                    allowSorting: false,
                    visible: col.show_tag == false ? false : true,
                    headerCellTemplate: async ($container, component) => {
                        let html = $(`<div class="view-table-table-header-cell">
                                    <span>${component.column.caption}</span>
                                    <div class="view-table-table-header-btn-container">
                                        <div class="view-table-table-header-btn"></div>
                                    </div>
                                </div>`);
                        $container.html(html);
                        $container.parent().attr("col-key", eachColumn.owner_resource_type_rel_id);
                        $container.parent().parent().parent().attr("data-data-table-title", "true");
                        //创建列头上的右键菜单
                        let $cellHeaderBtnContainer = $container.find(".view-table-table-header-btn");
                        const items = [
                            {
                                id: uuid(),
                                text: "升序",
                                columnId: eachColumn.owner_resource_type_rel_id,
                                onClick: function (e) {
                                    _this.#instance.columnOption(e.itemData.columnId, { sortOrder: "asc" });
                                }
                            },
                            {
                                id: uuid(),
                                text: "降序",
                                columnId: eachColumn.owner_resource_type_rel_id,
                                onClick: function (e) {
                                    _this.#instance.columnOption(e.itemData.columnId, { sortOrder: "desc" });
                                }
                            },
                            {
                                id: uuid(),
                                text: "清除排序",
                                columnId: eachColumn.owner_resource_type_rel_id,
                                onClick: function (e) {
                                    _this.#instance.columnOption(e.itemData.columnId, { sortOrder: null });
                                }
                            }];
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
                    cellTemplate: (tdDom, tdMsg) => {
                        tdDom[0].parentElement.setAttribute('data-uniqueid', tdMsg.key);
                        let { column, data: colData } = tdMsg;
                        if (!colData.resource_detail_id) {
                            throw new Error(`数据异常，数据中必须包含"resource_detail_id"节点，且不能为空`);
                        }
                        tdDom.attr("col-key", col.dataField);
                        const markClass = new Marks({
                            column: col,
                            view: view,
                            data: colData,
                            component: this,
                            allowSwitchDomain: this.AllowSwitchDomain,
                            container: tdDom[0],
                            disabled: true
                        })
                    },
                    sortingMethod: function (a, b) {
                        //#region 让空行始终保持在最后一行
                        const orderText = _this.#instance.columnOption(col.owner_resource_type_rel_id)?.sortOrder;
                        let order = 0;
                        if (orderText == "asc") {
                            order = 1;
                        } else {
                            order = -1;
                        }
                        if ((a === null || a === undefined || a === "") && b) return 1 * order;
                        if (a && (b === null || b === undefined || b === "")) return -1 * order;
                        if (b === 0 && (a === null || a === undefined || a === "")) return -1;
                        if (a === 0 && (b === null || b === undefined || b === "")) return 1;
                        if (typeof a == "number" && typeof b == "number") {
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
                if (col.column_sort_order) {
                    if (col.column_sort_order == "升序") {
                        sortType = "asc";
                    } else {
                        sortType = "desc";
                    }
                    sortIndex = parseInt(col.column_sort_priority ?? 1)
                }
                if (sortType) {
                    item.sortOrder = sortType;
                    item.sortIndex = sortIndex;
                }
                if (col.column_label_html.includes("select")) {
                    item.dataField = item.dataField + "_Name";
                }
                return item;
            });
        }
        columns = [{
            type: "selection", // 指定这是选择列
            width: 20,         // 设置选择列的宽度
        }, ...columns];
        let 层级列集合 = 层级列.split(",");
        if (层级列集合 && 层级列集合.length > 0) {
            层级列集合.forEach((col, index) => {
                let item = columns.find(c => c.colData?.column_id == col);
                if (item) {
                    item.groupIndex = index;
                }
            });
        }
        let isRender = false;
        let dxOption = {
            dataSource: data,
            keyExpr: "resource_detail_id",
            allowColumnReordering: true,
            showBorders: true,
            grouping: {
                autoExpandAll: true
            },
            onContentReady: function (e) {
                if (selectData && Array.isArray(selectData) && selectData.length > 0) {
                    if (!isRender) {
                        e.component.selectRows(selectData, true);
                        isRender = true;
                    }
                }
            },
            onSelectionChanged: function (e) {
            },
            onRowPrepared: function (e) {
            },
            onRowClick: function (e) {
                if (e.rowType === 'group') {
                    // 检查是否点击了展开/折叠按钮
                    var isExpandButton = $(e.event.target).hasClass('dx-datagrid-group-opened') ||
                        $(e.event.target).hasClass('dx-datagrid-group-closed');
                    if (isExpandButton) {
                        e.event.stopImmediatePropagation();
                        return;
                    }
                    var dataGrid = e.component;
                    var groupRowData = e.data;
                    var groupItems = dataGrid.getDataSource().items()
                        .filter(function (item) {
                            return item.key === groupRowData.key &&
                                item.items &&
                                Array.isArray(item.items);
                        })
                        .reduce(function (acc, curr) {
                            return acc.concat(curr.items);
                        }, []);
                    var keys = groupItems.map(function (item) {
                        return item.resource_detail_id;
                    });
                    var selectedKeys = dataGrid.getSelectedRowKeys();
                    var allSelected = keys.every(function (key) {
                        return selectedKeys.indexOf(key) !== -1;
                    });
                    if (!allSelected) {
                        dataGrid.selectRows(keys, true);
                    } else {
                        dataGrid.deselectRows(keys);
                    }
                }
            },
            columns: columns
        }
        if (允许多选) {
            dxOption.selection = {
                mode: "multiple",
                showCheckBoxesMode: "always",
                selectAllMode: "allPages",
                allowSelectAll: true
            };
        }
        if (是否搜索) {
            dxOption.searchPanel = {
                visible: true,
                width: 240,
                placeholder: "搜索..."
            };
        }
        _this.#instance = $(_this.$container).dxDataGrid(dxOption).dxDataGrid("instance");;
    }

    #getViewData() {
        let { view } = this.#option;
        if (view) {
            let ret = zlPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify({
                "resTypeId": view.view_type_id,
                "viewId": view.view_id,
                "row": 0,
                "source": "资源类型",
                "matching": []
            }), "", {
                udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
            });
            if (!ret.Success) {
                zlError(ret.Message);
                return [];
            }
            return ret.Data;
        }
        return [];
    }


    /**
     * 获取选中数据
     * @returns
     */
    GetSelectData() {
        return this.#instance.getSelectedRowsData();
    }

    GetCurrentData(selectData) {
        let allData = this.#instance.option("dataSource");
        let currentData = [];
        if (selectData && Array.isArray(selectData) && selectData.length > 0) {
            currentData = allData.filter(item => {
                return selectData.some(sel => sel == item.resource_detail_id);
            });
        }
        return currentData;
    }


    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-leveltreelist', ZLLevelTreeList);
    }
}

//zlHtmlElement.zlCustomRegister("zl-leveltreelist", ZLLevelTreeList);