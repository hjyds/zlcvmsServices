//=====================================
//创 建 人：CQS
//创建时间：2025-09-01 11:52:21
//功能说明：多视图组件
//=====================================
import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlDataElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { HtmlRender } from "/runtime/utils/corehelper.js?v=[import-ver]";
import { Marks } from "/runtime/utils/marks.js?v=[import-ver]";
import { RightClickMenu } from "/runtime/utils/extendtools.js?v=[import-ver]";
import { Expression } from "/runtime/utils/expression.js?v=[import-ver]";
import { HrsResource } from "/runtime/utils/hrsresource.js?v=[import-ver]";

export class zlMultiview extends zlDataElement {

    constructor() {
        super();
    }

    static links = {
        css: ["/runtime/module/zlmultiview/zlmultiview.css?v=[import-ver]"],
        js: [],
    }

    #option = {
        view: undefined,    //视图明细
        viewShow: undefined,    //展现
        prop: {},
        data: [],   //数据
        onLinkTrigger: undefined
    }

    #addedGroupData = []; //已经添加的分组名称不再重复添加
    #linkInfo = {}; //链接信息
    #rightClickMenu = null; //自定义操作
    #selectInfo = {   //当前选中的数据
        resource_detail_id: "",
        view_id: "",
    };
    #allData = {};  //缓存的所有视图的所有数据
    #allViewInfo = [];    //缓存的所有视图的信息
    #linkMatching = {}; //联动条件

    /**
    * 设置属性
    *  @param {object} value 
    */
    set option(value) {
        super.option = value;
        this.#option = { ...this.#option, ...value };
        if (!this.#option.data) {
            this.#option.data = [];
        }
        this.#Init();
    }

    /**
    * 设置数据
    * @param {Array} value 
    */
    set data(value) {
        if (!this.#option.view) return;
        if (!Array.isArray(value)) return;
        if (this._htmlRenderPromise) this._htmlRenderPromise.Release();
        this._htmlRenderPromise = HtmlRender.StartPromise(3000);

        try {
            this.#option.data = value ?? [];
            this.#Init();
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
        this.#Init();
    }

    /**
    * 获取当前视图
    * @returns {object} 视图对象
    */
    get View() {
        return this.#option.view;
    }

    GetCurrentData() {
        if (!this.#selectInfo.resource_detail_id || !this.#selectInfo.view_id) return;
        return this.#allData[this.#selectInfo.view_id].find(m => m.resource_detail_id === this.#selectInfo.resource_detail_id);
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
     * 初始化
     * @returns 
     */
    #Init() {
        this.innerHTML = '';
        this.#allData = {};
        this.#allViewInfo = [];
        this.#addedGroupData = [];
        this.#selectInfo = {
            resource_detail_id: "",
            view_id: "",
        };
        if (!this.#option.data || this.#option.data.length === 0) return;
        this.container = document.createElement('div');
        this.container.classList.add('zl-multiview-container');
        this.appendChild(this.container);
        this.#GetAllData();
    }

    /**
     * 获取所有视图数据
     */
    #GetAllData() {
        this.#allData = {};
        //根据序号对视图排序
        this.#option.data.sort((a, b) => {
            return a[this.#option.prop.排序列] - b[this.#option.prop.排序列];
        })

        let getDataFun = [];
        this.#option.data.forEach(oneData => {
            getDataFun.push(this.#GetData(oneData));
        });
        Promise.all(getDataFun).then(() => {
            this.#ShowData();
        })
    }

    /**
     * 获取但个视图和数据
     * @param {*} oneData 视图数据信息
     * @returns 
     */
    async #GetData(oneData) {
        if (!oneData[this.#option.prop.资源ID列]) {
            throw new Error("资源列的值不能为空");
        };
        if (!oneData[this.#option.prop.视图ID列]) {
            throw new Error("视图列的值不能为空");
        };
        if (!oneData[this.#option.prop.UDS列]) {
            throw new Error("UDS列的值不能为空");
        };

        //查询资源视图
        let rsView = await asyncHrsGet(`/api/FormalResourceView/GetResourceViewDataForSetUp?resViewId=${oneData[this.#option.prop.视图ID列]}&source=资源类型`, '',
            {
                udsCode: oneData[this.#option.prop.UDS列],
            });
        if (rsView.Success == false) {
            zlHint.ShowError("获取视图数据失败", '/api/FormalResourceView/GetResourceViewDataForSetUp', `resViewId=${oneData[this.#option.prop.视图ID列]}&source=资源类型`, new Error(rsView.Msg));
            return;
        } else {
            let view = rsView.Data;
            this.#allViewInfo.push(view);

            //查询资源数据
            const dataIn = {
                resTypeId: oneData[this.#option.prop.资源ID列],
                viewId: oneData[this.#option.prop.视图ID列],
                source: "资源类型",
                matching: []
            }
            //联动
            if (this.#linkInfo) {
                if (oneData[this.#linkInfo.field]) {
                    const lineFiled = JSON.parse(oneData[this.#linkInfo.field]);
                    const values = this.#linkInfo.value.split("&NbSP");
                    values.forEach((oneValue, index) => {
                        dataIn.matching.push({
                            relId: lineFiled[index],
                            compare: "=",
                            isOr: false,
                            val: oneValue,
                        })
                    });
                    //联动条件
                    this.#linkMatching[view.view_id] = dataIn.matching;
                }
            }
            let data = HrsResource.QueryResourceData(dataIn, view, oneData[this.#option.prop.UDS列]);
            this.SortDataByView(data, view);
            this.#allData[oneData[this.#option.prop.视图ID列]] = data;
        };
    }

    /**
     * 显示数据
     */
    #ShowData() {
        const _this = this;
        this.#option.data.forEach(viewData => {
            let view = this.#allViewInfo.find(m => m.view_id === viewData[this.#option.prop.视图ID列]);
            let data = this.#allData[view.view_id];

            //加载分组名称
            if (this.#option.prop.分组列 && this.#addedGroupData.indexOf(viewData[this.#option.prop.分组列]) == -1) {
                this.#addedGroupData.push(viewData[this.#option.prop.分组列]);
                const groupContainer = document.createElement('div');
                groupContainer.classList.add('zl-multiview-group-container');

                //前面的图标
                const groupIcon = document.createElement('div');
                groupIcon.classList.add('zl-multiview-group-icon');
                groupContainer.appendChild(groupIcon);
                //中间的文本
                const groupText = document.createElement('div');
                groupText.classList.add('zl-multiview-group-text');
                groupContainer.appendChild(groupText);
                const groupColumn = this.#option.view.view_columns.find(m => m.owner_resource_type_rel_id == this.#option.prop.分组列);
                if (groupColumn) {
                    this.container.appendChild(groupContainer);
                    new Marks({
                        column: groupColumn,
                        view: this.#option.view,
                        data: viewData,
                        component: this,
                        allowSwitchDomain: true,
                        disabled: true,
                        container: groupText
                    })
                }
                //后面的折叠图标
                const groupCollapseIcon = document.createElement('div');
                groupCollapseIcon.classList.add('zl-multiview-group-collapse-icon');
                groupCollapseIcon.setAttribute("data-key", viewData[this.#option.prop.分组列]);
                groupCollapseIcon.innerHTML = '<svg t="1756794899972" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="11687" width="14" height="14"><path d="M511.999488 124.201743 959.789071 124.201743 735.891721 512 511.999488 899.797233 288.106232 512 64.209906 124.201743Z" p-id="11688" fill="currentColor"></path></svg>';
                groupContainer.appendChild(groupCollapseIcon);
                //添加点击事件
                groupCollapseIcon.addEventListener('click', () => {
                    groupCollapseIcon.classList.toggle('zl-multiview-group-collapse-icon-collapse');
                    //切换数据显示
                    const dataTableContainer = this.container.querySelectorAll(`div[data-group-key="${viewData[this.#option.prop.分组列]}"]`);
                    if (dataTableContainer && dataTableContainer.length > 0) {
                        dataTableContainer.forEach(item => {
                            if (item.style.display == 'none') {
                                const display = item.getAttribute("data-display");
                                if (display) {
                                    item.style.display = display;
                                } else {
                                    item.style.display = "block";
                                }
                            } else {
                                item.style.display = 'none';
                            }
                        })
                    }
                })
            }

            const groupContent = document.createElement('div');
            groupContent.classList.add('zl-multiview-group-content');
            groupContent.setAttribute("data-group-key", viewData[this.#option.prop.分组列]);
            this.container.appendChild(groupContent);

            //二级分组
            if (this.#option.prop.二级分组列) {
                const scendGroupContainer = document.createElement('div');
                scendGroupContainer.classList.add('zl-multiview-scend-group-container');
                scendGroupContainer.setAttribute("data-key", viewData[this.#option.prop.二级分组列]);
                scendGroupContainer.setAttribute("data-display", "flex");
                groupContent.appendChild(scendGroupContainer);

                //二级分组名称
                const scendGroupText = document.createElement('div');
                scendGroupText.classList.add('zl-multiview-scend-group-text');
                scendGroupContainer.appendChild(scendGroupText);
                const scendGroupColumn = this.#option.view.view_columns.find(m => m.owner_resource_type_rel_id == this.#option.prop.二级分组列);
                if (scendGroupColumn) {
                    new Marks({
                        column: scendGroupColumn,
                        view: this.#option.view,
                        data: viewData,
                        component: this,
                        allowSwitchDomain: true,
                        disabled: true,
                        container: scendGroupText
                    })
                }

                //二级分组折叠图标
                const scendGroupCollapseIcon = document.createElement('div');
                scendGroupCollapseIcon.classList.add('zl-multiview-scend-group-collapse-icon');
                scendGroupCollapseIcon.setAttribute("data-key", viewData[this.#option.prop.二级分组列]);
                scendGroupCollapseIcon.innerHTML = '<svg t="1756794899972" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="11687" width="14" height="14"><path d="M511.999488 124.201743 959.789071 124.201743 735.891721 512 511.999488 899.797233 288.106232 512 64.209906 124.201743Z" p-id="11688" fill="currentColor"></path></svg>';
                scendGroupContainer.appendChild(scendGroupCollapseIcon);
                //添加点击事件
                scendGroupCollapseIcon.addEventListener('click', () => {
                    scendGroupCollapseIcon.classList.toggle('zl-multiview-scend-group-collapse-icon-collapse');
                    //切换数据显示
                    const dataTableContainer = groupContent.querySelectorAll(`div[data-scend-group-key="${viewData[this.#option.prop.二级分组列]}"]`);
                    if (dataTableContainer && dataTableContainer.length > 0) {
                        dataTableContainer.forEach(item => {
                            item.style.display = (item.style.display == 'none') ? 'block' : 'none';
                        })
                    }
                })

            }

            //加载数据
            const dataTableContainer = document.createElement('div');
            dataTableContainer.classList.add('zl-multiview-data-table-container');

            //二级分组
            if (this.#option.prop.二级分组列) {
                dataTableContainer.setAttribute("data-scend-group-key", viewData[this.#option.prop.二级分组列]);
            }

            //过滤栏
            if (view.view_query_filter_list && view.view_query_filter_list.length > 0 || view.column_filter_position_list && view.column_filter_position_list.length > 0) {
                const filterContainer = document.createElement('div');
                filterContainer.classList.add('view-table-filter-container');
                dataTableContainer.appendChild(filterContainer);
                //联动条件
                const linkMatching = this.#linkMatching[view.view_id] || [];
                this.CreateDataFilter({
                    container: filterContainer,
                    view: view,
                    data: data,
                    reLoad: false,
                    linkMatching: linkMatching,
                    callBack: function (rsData) {
                        //清空数据行
                        const dataRow = dataTable.querySelectorAll(".zl-multiview-data-row");
                        if (dataRow && dataRow.length > 0) {
                            dataRow.forEach(item => {
                                item.remove();
                            })
                        }
                        //数据行
                        rsData.forEach(oneData => {
                            _this.#AddTr(dataTable, view, oneData);
                        });
                    }
                })
            }

            const dataTable = document.createElement('table');
            dataTable.classList.add('zl-multiview-data-table');
            dataTable.setAttribute("data-type-id", view.view_type_id);
            dataTable.setAttribute("data-view-id", view.view_id);
            dataTableContainer.appendChild(dataTable);

            //根据视图生成列头
            const tableHead = document.createElement('tr');
            const colGroup = document.createElement('colgroup');

            //自定义操作列
            if (this.#option.prop.操作位置 === "前") {
                if (view.Opers && view.Opers.length > 0 && data.length > 0) {
                    const actionCell = document.createElement('td');
                    actionCell.classList.add('zl-multiview-action-head-cell');
                    tableHead.appendChild(actionCell);

                    const col = document.createElement('col');
                    col.setAttribute("data-key", "action");
                    colGroup.appendChild(col);
                }
            }

            view.view_columns.forEach((oneColumn, index) => {
                if (oneColumn.show_tag != false) {
                    const tableHeadCell = document.createElement('td');
                    tableHeadCell.classList.add('zl-multiview-head-cell');
                    tableHeadCell.setAttribute("data-column-key", oneColumn.owner_resource_type_rel_id);

                    const col = document.createElement('col');
                    col.setAttribute("data-column-key", oneColumn.owner_resource_type_rel_id);
                    colGroup.appendChild(col);

                    let column_display_name = oneColumn.column_display_name;
                    if (oneColumn.column_display_name_exp) {
                        column_display_name = Expression.ExecuteViewColumnExpression(oneColumn.column_display_name_exp, view, oneColumn.owner_resource_type_rel_id);
                    }
                    tableHeadCell.innerHTML = column_display_name;
                    tableHead.appendChild(tableHeadCell);
                }
            });
            //自定义操作列
            if (this.#option.prop.操作位置 !== "前") {
                if (view.Opers && view.Opers.length > 0 && data.length > 0) {
                    const actionCell = document.createElement('td');
                    actionCell.classList.add('zl-multiview-action-head-cell');
                    tableHead.appendChild(actionCell);

                    const col = document.createElement('col');
                    col.setAttribute("data-key", "action");
                    colGroup.appendChild(col);
                }
            }

            dataTable.appendChild(colGroup);
            dataTable.appendChild(tableHead);

            //数据行
            data.forEach(oneData => {
                this.#AddTr(dataTable, view, oneData);
            });
            groupContent.appendChild(dataTableContainer);

            //计算列宽
            const maxColWidth = this.getBoundingClientRect().width / 3;
            const cols = dataTable.querySelectorAll('col');
            if (cols && cols.length > 0) {
                cols.forEach((col, index) => {
                    if (view.Opers && view.Opers.length > 0 && data.length > 0 && this.#option.prop.操作位置 !== "前") {
                        if (index == cols.length - 2) {
                            col.style.width = "auto";
                        } else {
                            let columnWidth = col.getBoundingClientRect().width;
                            if (columnWidth > maxColWidth) {
                                columnWidth = maxColWidth;
                            }
                            col.style.width = columnWidth + 'px';
                        }
                    } else {
                        if (index == cols.length - 1) {
                            col.style.width = "auto";
                        } else {
                            let columnWidth = col.getBoundingClientRect().width;
                            if (columnWidth > maxColWidth) {
                                columnWidth = maxColWidth;
                            }
                            col.style.width = columnWidth + 'px';
                        }
                    }

                })
            }

            //同步所有表格宽度
            let maxTableWidth = 0;
            const tables = this.container.querySelectorAll('table');
            if (tables && tables.length > 0) {
                tables.forEach(table => {
                    const tableWidth = table.getBoundingClientRect().width;
                    if (tableWidth > maxTableWidth) {
                        maxTableWidth = tableWidth;
                    }
                })
                tables.forEach(table => {
                    table.style.width = maxTableWidth + 20 + 'px';
                })
            }
            const scendGroupContainer = this.container.querySelectorAll('.zl-multiview-scend-group-container');
            if (scendGroupContainer && scendGroupContainer.length > 0) {
                scendGroupContainer.forEach(container => {
                    container.style.width = maxTableWidth + 20 + 'px';
                })
            }

            //同步搜索栏宽度
            const filterContainer = this.container.querySelectorAll('.view-table-filter-container');
            if (filterContainer && filterContainer.length > 0) {
                filterContainer.forEach(container => {
                    container.style.width = maxTableWidth + 20 + 'px';
                })
            }
        });
    }

    /**
     * 添加数据行
     * @param {*} table 
     * @param {*} data 
     */
    #AddTr(table, view, data) {
        const dataRow = document.createElement('tr');
        dataRow.classList.add('zl-multiview-data-row');
        dataRow.setAttribute("data-resource-detail-id", data.resource_detail_id);
        table.appendChild(dataRow);

        if (this.#option.prop.操作位置 === "前") {
            this.#AddCustomActionCell(dataRow, view, data);
        }

        //加载数据
        view.view_columns.forEach(oneColumn => {
            if (oneColumn.show_tag != false) {
                const dataCell = document.createElement('td');
                dataCell.classList.add('zl-multiview-data-cell');
                dataCell.setAttribute("data-column-key", oneColumn.owner_resource_type_rel_id);
                dataRow.appendChild(dataCell);
                new Marks({
                    column: oneColumn,
                    view: view,
                    data: data,
                    component: this,
                    allowSwitchDomain: true,
                    disabled: true,
                    container: dataCell
                })
            }
        });

        //自定义操作列
        if (this.#option.prop.操作位置 !== "前") {
            this.#AddCustomActionCell(dataRow, view, data);
        }
    }

    /**
     * 自定义操作列
     * @param {*} dataRow 
     * @param {*} view 
     */
    #AddCustomActionCell(dataRow, view, data) {
        const _this = this;

        if (view.Opers && view.Opers.length > 0) {
            const actionCell = document.createElement('td');
            actionCell.classList.add('zl-multiview-action-cell');
            dataRow.appendChild(actionCell);

            const customAction = document.createElement('div');
            customAction.classList.add('zl-multiview-custom-action');
            actionCell.appendChild(customAction);

            if (!this.#rightClickMenu) this.#rightClickMenu = new RightClickMenu(this);
            view.Opers.forEach(oper => {
                oper.Position = "工具栏"
            });
            this.#selectInfo.resource_detail_id = data.resource_detail_id;
            this.#selectInfo.view_id = view.view_id;
            this.#rightClickMenu.Load({
                Opers: view.Opers,
                toolBarContainer: $(customAction), //工具栏容器
                viewReadOnly: view.is_read_only, //视图只读
                showText: false
            });

            //点击按钮
            customAction.addEventListener('mousedown', (e) => {
                const tr = e.target.closest('tr');
                const table = e.target.closest('table');
                if (tr) {
                    _this.#selectInfo = {
                        resource_detail_id: tr.getAttribute('data-resource-detail-id'),
                        view_id: table.getAttribute('data-view-id'),
                    };
                }
            })
        }
    }

    /**
     * 刷新数据
     * @param {*} field 字段
     * @param {*} value 值
     * @param {*} option 选项
     */
    LinkRefresh(field, value, option, linkConditionType) {
        if (!field) return;
        this.#linkInfo = {
            field,
            value,
            option
        }
        //如果视图设置了联动，那么因为设置的联动关系是查不出视图数据的，所以要手动查一下数据
        const dataIn = {
            resTypeId: this.#option.view.view_type_id,
            viewId: this.#option.view.view_id,
            source: "资源类型",
        }
        this.#option.data = HrsResource.QueryResourceData(dataIn, this.#option.view, this.AllowSwitchDomain ? webapi.sysSwitchUds : null, this.AllowSwitchDomain);
        this.#Init();
    }

    /**
     * 触发操作
     * @param {object} action 操作对象
     * @param {object} data 数据对象
     * @returns {Promise} Promise对象
     */
    async TriggerAction(action, data) {
        let result = data["result"];
        if (result === false) {
            return;
        }
        switch (action.OperId) {
            case OperationName.UpdateDetail: {
                switch (data[ParameterName["数据更新方式"]]) {
                    // 删除
                    case "删除": {
                        let deleteData = data["be81ec5c-225b-4ea3-a976-926c275f66a6"];
                        if (!Array.isArray(deleteData)) {
                            deleteData = [deleteData];
                        }
                        //删除文件
                        deleteData.forEach(oneData => {
                            this.#DeleteData(oneData);
                        })
                        break;
                    }
                    case "新增":
                        let deleteData = data["be81ec5c-225b-4ea3-a976-926c275f66a6"];
                        if (!Array.isArray(deleteData)) {
                            deleteData = [deleteData];
                        }
                        //删除文件
                        deleteData.forEach(oneData => {
                            this.#AddData(oneData);
                        })
                        break;
                    case "修改": {
                        let deleteData = data["be81ec5c-225b-4ea3-a976-926c275f66a6"];
                        if (!Array.isArray(deleteData)) {
                            deleteData = [deleteData];
                        }
                        //删除文件
                        deleteData.forEach(oneData => {
                            this.#UpdateData(oneData);
                        })
                        break;
                    }
                }
                break;
            }
        }
    }

    /**
     * 删除数据
     */
    #DeleteData(data) {
        if (!data) return;
        if (!data.resource_view_id) {
            throw new Error("删除数据时，resource_view_id不能为空");
        }
        const findTable = this.container.querySelector(`.zl-multiview-data-table[data-view-id="${data.resource_view_id}"]`);
        if (!findTable) {
            throw new Error("删除数据时，未找到对应的表格");
        }
        const findTr = findTable.querySelector(`tr[data-resource-detail-id="${data.resource_detail_id}"]`);
        if (!findTr) {
            return;
        }
        findTr.remove();
    }

    /**
     * 新增数据
     */
    #AddData(data) {
        if (!data) return;
        if (!data.resource_view_id) {
            throw new Error("新增数据时，resource_view_id不能为空");
        }
        const findTable = this.container.querySelector(`.zl-multiview-data-table[data-view-id="${data.resource_view_id}"]`);
        if (!findTable) {
            throw new Error("新增数据时，未找到对应的表格");
        }
        const findTr = findTable.querySelector(`tr[data-resource-detail-id="${data.resource_detail_id}"]`);
        if (findTr) {
            throw new Error("新增数据时，已存在相同的资源详情");
        }
        const findView = this.#allViewInfo.find(m => m.view_id === data.resource_view_id);
        if (!findView) {
            throw new Error("新增数据时，未找到对应的视图");
        }
        this.#AddTr(findTable, findView, data);
    }

    /**
     * 更新数据
     */
    #UpdateData(data) {
        if (!data) return;
        if (!data.resource_view_id) {
            throw new Error("更新数据时，resource_view_id不能为空");
        }
        const findTable = this.container.querySelector(`.zl-multiview-data-table[data-view-id="${data.resource_view_id}"]`);
        if (!findTable) {
            throw new Error("更新数据时，未找到对应的表格");
        }
        const findTr = findTable.querySelector(`tr[data-resource-detail-id="${data.resource_detail_id}"]`);
        if (!findTr) {
            throw new Error("更新数据时，未找到对应的资源详情");
        }
        const findView = this.#allViewInfo.find(m => m.view_id === data.resource_view_id);
        if (!findView) {
            throw new Error("更新数据时，未找到对应的视图");
        }
        findView.view_columns.forEach(column => {
            if (column.show_tag !== false) {
                const findCell = findTr.querySelector(`td[data-column-key="${column.owner_resource_type_rel_id}"]`);
                if (findCell) {
                    findCell.firstChild.value = data[column.owner_resource_type_rel_id];
                }
            }
        });
    }

    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-multiview', zlMultiview);
    }
}

//zlHtmlElement.zlCustomRegister('zl-multiview',
//    zlMultiview
//);