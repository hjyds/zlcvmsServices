
//=====================================
//创 建 人：CQS
//创建时间：2025-03-31 10:58:59
//功能说明：单资源统计交叉表
//=====================================
import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlDataElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { HtmlRender } from "/runtime/utils/corehelper.js?v=[import-ver]";
import { Expression } from "/runtime/utils/expression.js?v=[import-ver]";
import { Marks } from "/runtime/utils/marks.js?v=[import-ver]";
import { OperationExec } from "/runtime/operation/operation.js?v=[import-ver]"

export class zlPivotList extends zlDataElement {

    constructor() {
        super();
    }

    static links = {
        css: ["/runtime/module/zlpivotlist/zlpivotlist.css?v=[import-ver]"],
        js: ["/lib/dxtoExcel-1.0.0/exceljs.min.js", "/lib/filesaver-1.0.0/FileSaver.min.js", "/lib/jszip-3.10.1/jszip.min.js", "/lib/eCharts-6.0.0/echarts.js"],
    }

    #option = {
        view: undefined,
        viewShow: undefined,
        prop: {

        },
        onLinkTrigger: undefined,   //触发联动事件
        data: [],   //数据
        showName: true, //是否显示表格名称
    }
    #columnWidth = {};
    #currData = {};
    #chartObj = null;

    _htmlRenderPromise;

    /**
     * 设置选项
     * @param {Object} value
     */
    set option(value) {
        super.option = value;
        if (this._htmlRenderPromise) this._htmlRenderPromise.Release();
        this._htmlRenderPromise = HtmlRender.StartPromise(3000);

        try {
            this.#option = { ...this.#option, ...value };
            this.#Init();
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

        if (this._htmlRenderPromise) this._htmlRenderPromise.Release();
        this._htmlRenderPromise = HtmlRender.StartPromise(3000);

        try {
            this.#option.data = value;
            this.#CreateFilterRow(true);
        }
        finally {
            this._htmlRenderPromise.End();
        }
    }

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
        return this.#currData;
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
     * 因为此部件不会创建标签，但是又需要执行默认值等表达式
     * @returns 
     */
    #ExpressionValue(data) {
        data.forEach(oneData => {
            const markClass = new Marks({
                // column: eachColumn,
                view: this.#option.view,
                data: oneData,
                component: this,
                allowSwitchDomain: this.AllowSwitchDomain,
            })
        });
        return data;
    }

    /**
     * 初始化
     */
    #Init() {
        this.innerHTML = "";
        this.container = document.createElement('div');
        this.container.classList.add('zl-pivotlist-container');
        this.appendChild(this.container);

        //名称
        if (this.#option.showName && !this.#option.prop.隐藏展现名称 && this.#option.viewShow.ViewShowName) {
            const nameContainer = document.createElement('div');
            nameContainer.classList.add('zl-pivotlist-name-container');
            nameContainer.textContent = this.#option.viewShow.ViewShowName;
            nameContainer.title = this.#option.viewShow.ViewShowName;
            this.container.append(nameContainer);
        }

        //过滤栏
        if (this.#option.view.view_query_filter_list && this.#option.view.view_query_filter_list.length > 0 || this.#option.view.column_filter_position_list && this.#option.view.column_filter_position_list.length > 0) {
            this.filterContainer = document.createElement('div')
            this.filterContainer.classList.add('zl-pivotlist-filter-container')
            this.container.append(this.filterContainer);
        }


        if (this.#option.prop.显示统计图 === true) {
            let chartHeight = "30%";
            if (this.#option.prop.显示交叉表 === true) {
                if (this.#option.prop.统计图高度) {
                    chartHeight = this.#option.prop.统计图高度 * 100 + "%";
                }
                //给父级添加chartHeight属性
                this.container.style.setProperty('--chartHeight', chartHeight);
            }

            this.$chartContainer = $(`<div class="zl-pivotlist-chart-container"></div>`);
            this.container.appendChild(this.$chartContainer[0]);
            this.$chartContainer.css("height", chartHeight);

            if (this.#option.prop.显示交叉表 === false && this.#option.prop.显示统计图 === true) {
                this.$chartContainer[0].classList.add('zl-pivotlist-chart-container-table-hidden');
            }
        }

        this.$tableContainer = $(`<div class="zl-pivotlist-table-container"></div>`);
        this.container.appendChild(this.$tableContainer[0]);
        if (this.#option.prop.显示交叉表 === false && this.#option.prop.显示统计图 === true) {
            this.$tableContainer[0].classList.add('zl-pivotlist-table-container-hidden');
        }

        this.#InitTable();

        this.#ObserverContainerHeightChange();
    }

    /**
     * 初始化过滤行
     * reLoad      是否重新加载
     */
    #CreateFilterRow(reLoad) {
        const _this = this;
        if (!this.#option.prop.度量值设置 || this.#option.prop.度量值设置.length === 0) {
            zlHint.Waring("请先配置度量值设置");
            return;
        };

        if (this.#option.view.view_query_filter_list && this.#option.view.view_query_filter_list.length > 0 || this.#option.view.column_filter_position_list && this.#option.view.column_filter_position_list.length > 0) {
            this.CreateDataFilter({
                container: this.filterContainer,
                view: this.#option.view,
                data: this.#option.data,
                reLoad: reLoad,
                callBack: function (data) {
                    if (_this.$pivotList) {
                        data = _this.#ExpressionValue(data);
                        data = _this.#ConvertData(data);
                        _this.$pivotList.option("dataSource", { store: data });
                        _this.#SetColumnWidth();
                    }
                }
            })
        } else {
            this.#option.data = _this.#ExpressionValue(this.#option.data);
            this.#option.data = _this.#ConvertData(this.#option.data);
            this.$pivotList.option("dataSource", { store: this.#option.data });
            _this.#SetColumnWidth();
        }
    }


    /**
     * 预处理数据，将数据处理为能够统计的结果
     */
    #ConvertData(data) {
        data.forEach(oneData => {
            this.#option.prop.度量值设置.forEach(item => {
                if (item.是否虚拟属性 != true) {
                    const findColumn = this.#option.view.view_columns.find(m => m.owner_resource_type_rel_id === item.度量值列);
                    if (findColumn) {
                        if (item.统计条件) {
                            let result = OperationExec.Expression(item.统计条件, this, oneData);
                            if (result) {
                                if (item.统计方式 === "count") {
                                    oneData[item.名称] = 1;
                                    const textWidth = this.#GetTextWidth(item.名称);
                                    if (!this.#columnWidth[item.名称] || this.#columnWidth[item.名称] < textWidth) {
                                        this.#columnWidth[item.名称] = textWidth;
                                    }
                                } else {
                                    if (this.#IsNumeric(oneData[item.度量值列]) || !oneData[item.度量值列]) {
                                        if (oneData[item.度量值列]) {
                                            oneData[item.名称] = oneData[item.度量值列];
                                            const textWidth = this.#GetTextWidth(oneData[item.名称]);
                                            if (!this.#columnWidth[item.名称] || this.#columnWidth[item.名称] < textWidth) {
                                                this.#columnWidth[item.名称] = textWidth;
                                            }
                                        }
                                    } else {
                                        if (item.统计方式 === "sum") {
                                            throw new Error(`【${item.名称}】对应的统计数据中存在非数字的数据，不能求和`);
                                        } else if (item.统计方式 === "avg") {
                                            throw new Error(`【${item.名称}】对应的统计数据中存在非数字的数据，不能求平均数`);
                                        } else if (item.统计方式 === "max") {
                                            throw new Error(`【${item.名称}】对应的统计数据中存在非数字的数据，不能求最大值`);
                                        } else if (item.统计方式 === "min") {
                                            throw new Error(`【${item.名称}】对应的统计数据中存在非数字的数据，不能求最小值`);
                                        }
                                    }
                                }
                            }
                        } else {
                            if (item.统计方式 === "count") {
                                oneData[item.名称] = 1;
                                const textWidth = this.#GetTextWidth(item.名称);
                                if (!this.#columnWidth[item.名称] || this.#columnWidth[item.名称] < textWidth) {
                                    this.#columnWidth[item.名称] = textWidth;
                                }
                            } else {
                                if (this.#IsNumeric(oneData[item.度量值列]) || !oneData[item.度量值列]) {
                                    if (oneData[item.度量值列]) {
                                        oneData[item.名称] = oneData[item.度量值列];
                                        const textWidth = this.#GetTextWidth(oneData[item.名称]);
                                        if (!this.#columnWidth[item.名称] || this.#columnWidth[item.名称] < textWidth) {
                                            this.#columnWidth[item.名称] = textWidth;
                                        }
                                    }
                                } else {
                                    if (item.统计方式 === "sum") {
                                        throw new Error(`【${item.名称}】对应的统计数据中存在非数字的数据，不能求和`);
                                    } else if (item.统计方式 === "avg") {
                                        throw new Error(`【${item.名称}】对应的统计数据中存在非数字的数据，不能求平均数`);
                                    } else if (item.统计方式 === "max") {
                                        throw new Error(`【${item.名称}】对应的统计数据中存在非数字的数据，不能求最大值`);
                                    } else if (item.统计方式 === "min") {
                                        throw new Error(`【${item.名称}】对应的统计数据中存在非数字的数据，不能求最小值`);
                                    }
                                }
                            }
                        }
                    }
                }
            })

            //预处理主栏数据
            if (this.#option.prop.主栏维度) {
                const rowColumns = this.#option.view.view_columns.filter(m => this.#option.prop.主栏维度.indexOf(m.owner_resource_type_rel_id) > -1);
                rowColumns.forEach(rowColumn => {
                    let column_display_name = rowColumn.column_display_name;
                    if (rowColumn.column_display_name_exp) {
                        column_display_name = Expression.ExecuteViewColumnExpression(rowColumn.column_display_name_exp, this.#option.view, rowColumn.owner_resource_type_rel_id);
                    }
                    const showText = this.GetShowText(this.#option.view, rowColumn.owner_resource_type_rel_id, oneData);
                    oneData[column_display_name] = showText;
                    const titleWidth = this.#GetTextWidth(column_display_name);
                    const textWidth = this.#GetTextWidth(showText);
                    if (!this.#columnWidth[column_display_name] || this.#columnWidth[column_display_name] < titleWidth) {
                        this.#columnWidth[column_display_name] = titleWidth;
                    }
                    if (!this.#columnWidth[column_display_name] || this.#columnWidth[column_display_name] < textWidth) {
                        this.#columnWidth[column_display_name] = textWidth;
                    }
                })
            }

            //预处理宾栏数据
            if (this.#option.prop.宾栏维度) {
                const columnColumns = this.#option.view.view_columns.filter(m => this.#option.prop.宾栏维度.indexOf(m.owner_resource_type_rel_id) > -1);
                columnColumns.forEach(columnColumn => {
                    let column_display_name = columnColumn.column_display_name;
                    if (columnColumn.column_display_name_exp) {
                        column_display_name = Expression.ExecuteViewColumnExpression(columnColumn.column_display_name_exp, this.#option.view, columnColumn.owner_resource_type_rel_id);
                    }
                    const showText = this.GetShowText(this.#option.view, columnColumn.owner_resource_type_rel_id, oneData);
                    oneData[column_display_name] = showText;
                    const titleWidth = this.#GetTextWidth(column_display_name);
                    const textWidth = this.#GetTextWidth(showText);
                    if (!this.#columnWidth[column_display_name] || this.#columnWidth[column_display_name] < titleWidth) {
                        this.#columnWidth[column_display_name] = titleWidth;
                    }
                    if (!this.#columnWidth[column_display_name] || this.#columnWidth[column_display_name] < textWidth) {
                        this.#columnWidth[column_display_name] = textWidth;
                    }
                })
            }
        })
        return data;
    }

    #IsNumeric(str) {
        if (typeof str === "number") return true;
        return !isNaN(str) && !isNaN(parseFloat(str))
    }

    /**
     * 创建左侧表格
     */
    #InitTable() {
        const _this = this;
        this.$tableContainer.html("");
        this.$dxPivotGridContainer = $(`<div></div>`);
        this.$tableContainer.append(this.$dxPivotGridContainer);
        const fields = [];
        //主栏维度
        if (this.#option.prop.主栏维度) {
            const rowColumns = this.#option.view.view_columns.filter(m => this.#option.prop.主栏维度.indexOf(m.owner_resource_type_rel_id) > -1);
            rowColumns.forEach(rowColumn => {
                let column_display_name = rowColumn.column_display_name;
                if (rowColumn.column_display_name_exp) {
                    column_display_name = Expression.ExecuteViewColumnExpression(rowColumn.column_display_name_exp, this.#option.view, rowColumn.owner_resource_type_rel_id);
                }

                const oneField = {
                    caption: column_display_name,
                    dataField: column_display_name,
                    owner_resource_type_rel_id: rowColumn.owner_resource_type_rel_id,
                    expanded: true,
                    sortOrder: (this.#option.prop.排序方式 ?? "升序") == "升序" ? "asc" : "desc",
                    area: 'row',
                }
                //根据设置的排序度量在度量值中查找对应的度量数据
                if (this.#option.prop.排序度量) {
                    const findSortMeasure = this.#option.prop.度量值设置.find(m => m.resource_detail_id == this.#option.prop.排序度量);
                    if (findSortMeasure) {
                        oneField.sortBySummaryField = findSortMeasure.名称;
                    }
                }
                fields.push(oneField)
            });
        }

        //宾栏维度
        if (this.#option.prop.宾栏维度) {
            const columnColumns = this.#option.view.view_columns.filter(m => this.#option.prop.宾栏维度.indexOf(m.owner_resource_type_rel_id) > -1);
            columnColumns.forEach(columnColumn => {
                let column_display_name = columnColumn.column_display_name;
                if (columnColumn.column_display_name_exp) {
                    column_display_name = Expression.ExecuteViewColumnExpression(columnColumn.column_display_name_exp, this.#option.view, columnColumn.owner_resource_type_rel_id);
                }
                fields.push(
                    {
                        caption: column_display_name,
                        dataField: column_display_name,
                        owner_resource_type_rel_id: columnColumn.owner_resource_type_rel_id,
                        expanded: true,
                        sortOrder: (columnColumn.column_sort_order ?? "升序") == "升序" ? "asc" : "desc",
                        area: 'column',
                    }
                )
            });
        }

        //度量值列设置
        if (this.#option.prop.度量值设置) {
            //根据序号排序
            this.#option.prop.度量值设置.sort((a, b) => {
                return a.序号 - b.序号;
            })
            this.#option.prop.度量值设置.forEach(item => {
                if (item.是否虚拟属性 != true) {
                    fields.push({
                        caption: item.名称,
                        dataField: item.名称,
                        summaryType: item.统计方式,
                        area: 'data',
                        visible: item.是否显示 ?? true,
                        customizeText: function (value) {
                            return _this.#convertDataColumn(item, value);
                        }
                    })
                } else {
                    fields.push({
                        caption: item.名称,
                        area: 'data',
                        visible: item.是否显示 ?? true,
                        customizeText: function (value) {
                            return _this.#convertDataColumn(item, value);
                        },
                        calculateSummaryValue: function (summaryCell) {
                            let expInfo = item.计算方式;
                            let code = "";
                            if (expInfo) {
                                expInfo = decodeURIComponent(expInfo);
                                expInfo = JSON.parse(expInfo);
                                code = expInfo.code;
                                // 处理UUID_转换为-
                                code = code.replace(/\b[0-9a-f]{8}(?:_[0-9a-f]{4}){3}_[0-9a-f]{12}\b/gi, (match) => {
                                    return match.replace(/_/g, '-');
                                });
                                // 处理特殊结构
                                code = code.replaceAll("环境变量.d5edfbb5-5697-424b-aa2f-e8f07837691b", HrsSecurity.User().staff_id); //(操作人员)
                                code = code.replaceAll("环境变量.fbaa9166-cf33-446e-840c-6a626fb7148a", new Date().Format("yyyy-MM-dd hh:mm:ss")); //(当前时间)

                                // 替代结构表达式
                                //code = code.replaceAll(`组件资源.字段.`, "");
                                //code = code.replaceAll(`组件资源.资源字段.`, "");
                                //code = code.replaceAll(`资源明细.`, "");
                            }
                            let value = null;
                            let allValueIsNotNull = true;
                            _this.#option.prop.度量值设置.forEach(config => {
                                if (!summaryCell.value(config.名称) && summaryCell.value(config.名称) !== 0) {
                                    allValueIsNotNull = false;
                                }
                                code = code.replaceAll("组件资源.资源字段." + config.resource_detail_id, summaryCell.value(config.名称));
                                code = code.replaceAll("组件资源.资源变量." + config.resource_detail_id, summaryCell.value(config.名称));
                                code = code.replaceAll("组件资源.资源视图列." + config.resource_detail_id, summaryCell.value(config.名称));
                                code = code.replaceAll("组件资源.字段." + config.resource_detail_id, summaryCell.value(config.名称));
                                code = code.replaceAll("资源明细." + config.resource_detail_id, summaryCell.value(config.名称));
                            });
                            if (allValueIsNotNull) {
                                if (code.indexOf("return") === -1) {
                                    code = `return ${code}`;
                                }
                                value = new Function(code)();
                            }
                            return value;
                        }
                    })
                }
            });
        }

        const option = {
            height: "100%",
            allowSorting: true,    //允许维度排序
            allowFiltering: true,   //维度筛选
            showBorders: true,
            allowSortingBySummary: true,//允许按汇总值而不是字段值对数据透视网格进行排序
            allowExpandAll: true,//右键全部展开和折叠
            showColumnGrandTotals: this.#option.prop.列合计, //是否显示汇总列
            showColumnTotals: false, //是否显示列内的总计列
            showRowGrandTotals: this.#option.prop.行合计,   //是否显示汇总行
            showRowTotals: false,    //是否显示行内的总计行
            // scrolling: {
            //     mode: 'virtual',
            // },
            fieldChooser: {
                enabled: false,
                allowSearch: true
            },
            fieldPanel: {
                visible: this.#option.prop.是否开启筛选栏,  //开启维度拖动
                showFilterFields: true, //开启筛选栏
            },
            export: {   //导出excle
                enabled: this.#option.prop.允许下载,
            },
            onExporting: function (e) {
                var workbook = new ExcelJS.Workbook();
                var worksheet = workbook.addWorksheet('Main sheet');
                DevExpress.excelExporter.exportPivotGrid({
                    worksheet: worksheet,
                    component: e.component,
                    customizeCell: function (options) {
                        var excelCell = options;
                        excelCell.font = { name: 'Arial', size: 12 };
                        excelCell.alignment = { horizontal: 'left' };
                    }
                }).then(function () {
                    workbook.xlsx.writeBuffer().then(function (buffer) {
                        saveAs(new Blob([buffer], { type: 'application/octet-stream' }), `${_this.#option.viewShow.ViewShowName}.xlsx`);
                    });
                });
            },
            dataSource: {
                fields: fields,
                store: []
            },
            onContentReady: function (e) {
                try {
                    //因为表格中隐藏了没有过滤数据的列的图标（即设置dx-header-filter-empty的过滤图标不显示），所以导致过滤图标不显示，所以要删除dx-header-filter-empty类，让过滤图标显示
                    const $filterEmptyColumns = _this.$dxPivotGridContainer.find(".dx-header-filter-empty");
                    for (let filterEmptyColumn of $filterEmptyColumns) {
                        filterEmptyColumn.classList.remove("dx-header-filter-empty");
                    }
                }
                finally {
                    _this._htmlRenderPromise?.Release();
                }

                if (_this.#option.view.Opers && _this.#option.view.Opers.length > 0) {
                    _this.#option.view.Opers.forEach(oper => {
                        if (oper.IsLinkOper === true && oper.OperViewColumnId) {
                            const findColumn = _this.#option.view.view_columns.find(m => m.column_id === oper.OperViewColumnId);
                            if (findColumn) {
                                const findBestMatches = _this.#option.prop.度量值设置.find(m => m.度量值列 === findColumn.owner_resource_type_rel_id)
                                if (findBestMatches) {
                                    if (_this.#option.prop.度量值设置.length > 1) {
                                        //给设置了自定义操作的单元格添加样式
                                        const $headerTable = e.element.find("td.dx-area-column-cell table");
                                        //度量值行
                                        const $lastTr = $headerTable.find("tr:last-child");
                                        //获取对应度量值所在的列序
                                        const $tds = $lastTr.find("td");
                                        let metricIndex = -1;
                                        for (let td of $tds) {
                                            if (td.textContent == findBestMatches.名称) {
                                                metricIndex = td.cellIndex;

                                                //设置度量值单元格的样式
                                                const $dataTable = e.element.find(".dx-area-data-cell");
                                                //设置对应列序的单元格样式
                                                const findTd = $dataTable.find(`td:nth-child(${metricIndex + 1})`);
                                                if (findTd && findTd.length > 0) {
                                                    for (let td of findTd) {
                                                        if (td.firstElementChild.textContent != ' ') {
                                                            td.classList.add("td-custom-operation-link");
                                                            td.setAttribute("data-oper-id", oper.Id);
                                                        }
                                                    }
                                                }
                                            }
                                        }
                                    } else {
                                        //设置度量值单元格的样式
                                        const $dataTable = e.element.find(".dx-area-data-cell");
                                        //设置对应列序的单元格样式
                                        const findTd = $dataTable.find("td");
                                        if (findTd && findTd.length > 0) {
                                            for (let td of findTd) {
                                                if (td.firstElementChild.textContent != ' ') {
                                                    td.classList.add("td-custom-operation-link");
                                                    td.setAttribute("data-oper-id", oper.Id);
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    })
                }

                //注册点击单元格事件
                // const $dataTable=e.element.find(".dx-area-data-cell");
                // $dataTable.find("td").on("mousedown",function(e){
                //     $dataTable.find(".dx-grid-td-selected").removeClass("dx-grid-td-selected");
                //     $(this).addClass("dx-grid-td-selected");
                // })

                setTimeout(() => {
                    _this.#InitChart();
                }, 500);
            },
            onCellClick: function (e) {
                //点击单元格事件
                if (e.area === 'data') {

                    //获取当前点击的单元格数据
                    const clickData = {};
                    const columnFields = e.columnFields;
                    const columnPath = e.cell.columnPath;
                    const rowFields = e.rowFields;
                    const rowPath = e.cell.rowPath;

                    //通过当前点击的单元格数据，去查找资源明细记录中对应的数据
                    if (columnFields.length > 0 && columnPath.length > 0) {
                        columnFields.forEach((item, index) => {
                            clickData[item.dataField] = columnPath[index];
                        });
                    }

                    //通过当前点击的单元格数据，去查找资源明细记录中对应的数据
                    if (rowFields.length > 0 && rowPath.length > 0) {
                        rowFields.forEach((item, index) => {
                            clickData[item.owner_resource_type_rel_id] = rowPath[index];
                        });
                    }

                    _this.#currData = (_this.$pivotList.option("dataSource")?.store ?? []).find(function (item) {
                        for (let key in clickData) {
                            if (item[key] != clickData[key] && item[key + "_Name"] != clickData[key]) {
                                return false;
                            }
                        }
                        return true;
                    });

                    if (_this.#option.view.Opers && _this.#option.view.Opers.length > 0) {
                        if (!e.cellElement[0].classList.contains("td-custom-operation-link")) {
                            return;
                        }

                        const operId = e.cellElement[0].getAttribute("data-oper-id");
                        const oper = _this.#option.view.Opers.find(m => m.Id === operId);
                        if (!oper) {
                            return;
                        }

                        OperationExec.Call(oper, _this, _this.#currData);
                    }
                }
            }
        }
        this.$pivotList = this.$dxPivotGridContainer.dxPivotGrid(option).dxPivotGrid("instance");
        this.#CreateFilterRow(false);
    }

    /**
     * 初始化图表
     * @returns 
     */
    #InitChart() {
        if (!this.#option.prop.显示统计图) {
            return;
        }
        const tableRows = [];

        const tableHorizontalHeader = this.querySelector(".dx-area-column-cell .dx-pivotgrid-horizontal-headers table thead");
        const tableVerticalHeader = this.querySelector(".dx-area-row-cell .dx-pivotgrid-vertical-headers table tbody");
        const tableContent = this.querySelector(".dx-area-data-cell .dx-scrollable-content table tbody");

        if (!tableHorizontalHeader || !tableVerticalHeader || !tableContent) return tableRows;

        const headerTrs = tableHorizontalHeader.querySelectorAll("tr");
        const verticalTrs = tableVerticalHeader.querySelectorAll("tr");
        const contentTrs = tableContent.querySelectorAll("tr");

        const headerRowCount = headerTrs.length;
        //计算主栏维度实际列数：遍历所有行，累加每个td的colspan取最大值
        let verticalColCount = 0;
        verticalTrs.forEach(tr => {
            let colCount = 0;
            tr.querySelectorAll("td").forEach(td => {
                colCount += Number(td.getAttribute("colspan")) || 1;
            });
            verticalColCount = Math.max(verticalColCount, colCount);
        });
        const totalRowCount = headerRowCount + contentTrs.length;

        //初始化二维数组，所有位置默认null便于后续检测冲突
        for (let r = 0; r < totalRowCount; r++) {
            tableRows.push(new Array(verticalColCount + 100).fill(null));
        }

        //===== 第一部分：宾栏维度（tableHorizontalHeader）=====
        //colspan合并列：重复填充值；rowspan合并行：空字符串占位
        headerTrs.forEach((tr, rowIndex) => {
            const tds = tr.querySelectorAll("td");
            let colPointer = 0;
            tds.forEach(td => {
                //跳过已被上方rowspan占用的列
                while (tableRows[rowIndex][verticalColCount + colPointer] !== null) {
                    colPointer++;
                }
                const rowSpan = Number(td.getAttribute("rowspan")) || 1;
                const colSpan = Number(td.getAttribute("colspan")) || 1;
                const text = td.textContent.trim();
                for (let r = 0; r < rowSpan; r++) {
                    for (let c = 0; c < colSpan; c++) {
                        const targetRow = rowIndex + r;
                        const targetCol = verticalColCount + colPointer + c;
                        if (targetRow < totalRowCount) {
                            //同一行中colspan列重复填充值，rowspan行用空字符串
                            tableRows[targetRow][targetCol] = (r === 0) ? text : "";
                        }
                    }
                }
                colPointer += colSpan;
            });
        });

        //===== 第二部分：主栏维度（tableVerticalHeader）=====
        //rowspan合并行：重复填充值；colspan合并列：空字符串占位
        verticalTrs.forEach((tr, rowIndex) => {
            const tds = tr.querySelectorAll("td");
            const targetRow = headerRowCount + rowIndex;
            let colPointer = 0;
            tds.forEach(td => {
                //跳过已被左侧colspan占用的列
                while (colPointer < verticalColCount && tableRows[targetRow][colPointer] !== null) {
                    colPointer++;
                }
                const rowSpan = Number(td.getAttribute("rowspan")) || 1;
                const colSpan = Number(td.getAttribute("colspan")) || 1;
                const text = td.textContent.trim();
                for (let r = 0; r < rowSpan; r++) {
                    for (let c = 0; c < colSpan; c++) {
                        const tRow = targetRow + r;
                        const tCol = colPointer + c;
                        if (tRow < totalRowCount && tCol < verticalColCount) {
                            //同一列中rowspan行重复填充值，colspan列用空字符串
                            tableRows[tRow][tCol] = (c === 0) ? text : "";
                        }
                    }
                }
                colPointer += colSpan;
            });
        });

        //===== 第三部分：数据区（tableContent）=====
        //数据区不会合并，直接填值；去除逗号，处理科学计数法，转为普通数字
        contentTrs.forEach((tr, rowIndex) => {
            const tds = tr.querySelectorAll("td");
            const targetRow = headerRowCount + rowIndex;
            tds.forEach((td, colIndex) => {
                let text = td.textContent.trim();
                if (text !== "") {
                    const cleaned = text.replace(/,/g, "");
                    const num = Number(cleaned);
                    if (!isNaN(num)) text = String(num);
                }
                tableRows[targetRow][verticalColCount + colIndex] = text;
            });
        });

        //===== 第四部分：左上角交叉区域填充空字符串 =====
        for (let r = 0; r < headerRowCount; r++) {
            for (let c = 0; c < verticalColCount; c++) {
                if (tableRows[r][c] === null) {
                    tableRows[r][c] = "";
                }
            }
        }

        //清理尾部多余列，裁剪到实际列数
        const maxCol = tableRows.reduce((max, row) => {
            for (let c = row.length - 1; c >= 0; c--) {
                if (row[c] !== null) return Math.max(max, c + 1);
            }
            return max;
        }, 0);
        tableRows.forEach(row => row.length = maxCol);

        //将剩余null替换为空字符串
        tableRows.forEach(row => {
            for (let c = 0; c < row.length; c++) {
                if (row[c] === null) row[c] = "";
            }
        });

        //#region 画图==================

        //从二维数组中提取主栏维度、宾栏维度、数据区
        const dataStartRow = headerRowCount;
        const dataRowCount = totalRowCount - headerRowCount;
        const dataColCount = tableRows[0].length - verticalColCount;
        const chartType = this.#option.prop.交叉表_图形类型;

        //===== 提取宾栏维度标签（按列拼接非空同行数据）=====
        //如果所有列都是合计列，则去掉"合计"；如果存在非合计列，则保留"合计"用于区分
        let columnLabels = [];
        const allColumnParts = [];
        for (let c = 0; c < dataColCount; c++) {
            const parts = [];
            for (let r = 0; r < headerRowCount; r++) {
                const val = tableRows[r][verticalColCount + c];
                if (val) parts.push(val);
            }
            allColumnParts.push(parts);
        }
        const hasNonTotalColumn = allColumnParts.some(parts => !parts.includes("合计"));
        columnLabels = allColumnParts.map((parts, c) => {
            if (hasNonTotalColumn) {
                return parts.join("|") || `列${c + 1}`;
            } else {
                return parts.filter(p => p !== "合计").join("|") || `列${c + 1}`;
            }
        });

        //===== 提取主栏维度标签（按行拼接非空同行数据）=====
        const rowLabels = [];
        for (let r = 0; r < dataRowCount; r++) {
            const parts = [];
            for (let c = 0; c < verticalColCount; c++) {
                const val = tableRows[dataStartRow + r][c];
                if (val) parts.push(val);
            }
            rowLabels.push(parts.join("|") || `行${r + 1}`);
        }

        //===== 提取数据区数值 =====
        //按列提取：每列一个series（柱形图用，X轴=主栏维度，Series=宾栏维度）
        const dataByColumn = [];
        for (let c = 0; c < dataColCount; c++) {
            const values = [];
            for (let r = 0; r < dataRowCount; r++) {
                const raw = tableRows[dataStartRow + r][verticalColCount + c];
                values.push(raw === "" || raw == null ? 0 : Number(raw));
            }
            dataByColumn.push(values);
        }
        //按行提取：每行一个series（折线图/饼图用，X轴=宾栏维度，Series=主栏维度）
        const dataByRow = [];
        for (let r = 0; r < dataRowCount; r++) {
            const values = [];
            for (let c = 0; c < dataColCount; c++) {
                const raw = tableRows[dataStartRow + r][verticalColCount + c];
                values.push(raw === "" || raw == null ? 0 : Number(raw));
            }
            dataByRow.push(values);
        }

        //===== 根据交叉表_绘图度量过滤列 =====
        //只保留宾栏名称中包含指定度量值名称的列
        if (this.#option.prop.交叉表_绘图度量) {
            const measureUuids = this.#option.prop.交叉表_绘图度量.split(",");
            if (this.#option.prop.度量值设置.length > 1) {//只设置了一个度量值时，不用过滤
                const allowedNames = new Set();
                measureUuids.forEach(uuid => {
                    const found = this.#option.prop.度量值设置.find(m => m.resource_detail_id === uuid.trim());
                    if (found && found.名称) allowedNames.add(found.名称);
                });
                if (allowedNames.size > 0) {
                    //宾栏最后一行是度量值名称行，用于判断该列属于哪个度量值
                    const lastHeaderRow = headerRowCount - 1;
                    const keepIndices = [];
                    for (let c = 0; c < dataColCount; c++) {
                        const measureName = tableRows[lastHeaderRow][verticalColCount + c];
                        if (allowedNames.has(measureName)) {
                            keepIndices.push(c);
                        }
                    }
                    //过滤columnLabels
                    columnLabels = keepIndices.map(c => columnLabels[c]);
                    //过滤dataByColumn
                    const filteredByColumn = keepIndices.map(c => dataByColumn[c]);
                    dataByColumn.length = 0;
                    filteredByColumn.forEach(v => dataByColumn.push(v));
                    //过滤dataByRow中每行的对应列
                    for (let r = 0; r < dataByRow.length; r++) {
                        dataByRow[r] = keepIndices.map(c => dataByRow[r][c]);
                    }
                }
            }
        }

        //构建echarts配置
        let chartOption = {};
        if (chartType === "饼图") {
            //饼图：X轴=宾栏维度，每个X轴标签对应一个饼图数据项，所有Series数据汇总
            const pieData = [];
            for (let c = 0; c < dataColCount; c++) {
                let sum = 0;
                for (let r = 0; r < dataRowCount; r++) {
                    sum += dataByRow[r][c];
                }
                pieData.push({ name: columnLabels[c], value: sum });
            }
            chartOption = {
                tooltip: { trigger: "item" },
                legend: { orient: "vertical", left: "left" },
                series: [{
                    type: "pie",
                    radius: "60%",
                    data: pieData,
                    emphasis: {
                        itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: "rgba(0, 0, 0, 0.5)" }
                    }
                }]
            };
        } else if (chartType === "折线图") {
            //折线图：X轴=宾栏维度，Series=主栏维度
            const series = rowLabels.map((name, idx) => ({
                name: name,
                type: "line",
                data: dataByRow[idx]
            }));
            chartOption = {
                tooltip: { trigger: "item" },
                toolbox: { feature: { saveAsImage: {} } },
                legend: { type: "scroll", orient: "vertical", right: 0, top: "middle" },
                grid: { left: 10, top: 30, bottom: 10, right: 0 },
                xAxis: { type: "category", data: columnLabels },
                yAxis: { type: "value", scale: true },
                series: series
            };
        } else {
            //柱形图：X轴=主栏维度，Series=宾栏维度
            const series = columnLabels.map((name, idx) => ({
                name: name,
                type: "bar",
                data: dataByColumn[idx]
            }));
            chartOption = {
                tooltip: { trigger: "item" },
                toolbox: { feature: { saveAsImage: {} } },
                legend: { type: "scroll", orient: "vertical", right: 0, top: "middle" },
                grid: { left: 10, top: 30, bottom: 10, right: 0 },
                xAxis: { type: "category", data: rowLabels },
                yAxis: { type: "value" },
                series: series
            };
        }

        //渲染echarts
        this.$chartContainer.html("");
        const chartDom = document.createElement("div");
        chartDom.style.width = "100%";
        chartDom.style.height = "100%";
        this.$chartContainer[0].appendChild(chartDom);
        if (this.#chartObj) {
            this.#chartObj.dispose();
        }
        this.#chartObj = echarts.init(chartDom);
        this.#chartObj.setOption(chartOption);

        //根据legend实际宽度动态调整grid右边距，避免遮挡图表内容
        if (this.#option.prop.交叉表_图形类型 !== "pie") {
            try {
                const legendModel = this.#chartObj.getModel().getComponent('legend');
                const legendView = this.#chartObj.getViewOfComponentModel(legendModel);
                if (legendView && legendView.group) {
                    const legendRect = legendView.group.getBoundingRect();
                    if (legendRect && legendRect.width > 0) {
                        this.#chartObj.setOption({ grid: { right: legendRect.width + 20 } });
                    }
                }
            } catch (e) { }
        }

        //#endregion
    }

    /**
     * 将度量值单元的内容转换为标签文本
     * @param {*} column 
     * @param {*} value 
     */
    #convertDataColumn(column, value) {
        let markContainer = document.createElement("div");
        markContainer.style.position = "fixed";
        markContainer.style.left = "-9999px";
        markContainer.style.top = "-9999px";
        document.body.appendChild(markContainer);
        markContainer.innerHTML = column.column_label_html;
        markContainer.firstChild.setAttribute("disabled", "disabled");
        markContainer.firstChild.value = value.value;
        const rsValue = markContainer.firstChild.textContent;
        markContainer.remove();
        return rsValue;
    }

    /**
     * 监听容器高度变化(虚拟滚动开启的情况下，会导致高度变化后，出现未渲染部分)
     */
    #ObserverContainerHeightChange() {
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
                    this.$pivotList.repaint();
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
     * 获取文本宽度
     * @param {*} text 文本
     * @returns 宽度
     */
    #GetTextWidth(text) {
        if (!this.markContainer) {
            this.markContainer = document.createElement("div");
            this.markContainer.style.position = "fixed";
            this.markContainer.style.left = "-9999px";
            this.markContainer.style.top = "-9999px";
            document.body.appendChild(this.markContainer);
        }
        this.markContainer.innerHTML = text;
        let width = this.markContainer.offsetWidth + 30;
        if (width > this.container.offsetWidth / 3) {
            width = this.container.offsetWidth / 3;
        }
        return width;
    }

    /**
     * 设置列宽
     */
    #SetColumnWidth() {
        if (this.#option.prop.主栏维度) {
            const rowColumns = this.#option.view.view_columns.filter(m => this.#option.prop.主栏维度.indexOf(m.owner_resource_type_rel_id) > -1);
            rowColumns.forEach(rowColumn => {
                let column_display_name = rowColumn.column_display_name;
                if (rowColumn.column_display_name_exp) {
                    column_display_name = Expression.ExecuteViewColumnExpression(rowColumn.column_display_name_exp, this.#option.view, rowColumn.owner_resource_type_rel_id);
                }
                this.$pivotList.getDataSource().field(column_display_name).width = this.#columnWidth[column_display_name];
            });
        }
    }

    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-pivotlist', zlPivotList);
    }
}

//zlHtmlElement.zlCustomRegister('zl-pivotlist',
//    zlPivotList
//)