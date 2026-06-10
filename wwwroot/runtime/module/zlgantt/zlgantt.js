/*
 * @Author: cqs
 * @Date: 2025-01-06 09:55:45
 * @LastEditors: cqs
 * @LastEditTime: 2025-01-08 16:16:35
 * @Description: 日程甘特图
 * 
 * Copyright (c) 2025 by cqs, All Rights Reserved. 
 */
import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlDataElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { HtmlRender } from "/runtime/utils/corehelper.js?v=[import-ver]";
import { Expression } from "/runtime/utils/expression.js?v=[import-ver]"
import { Marks } from "/runtime/utils/marks.js?v=[import-ver]";

export class zlGantt extends zlDataElement {

    constructor() {
        super();
    }

    static links = {
        css: ["/runtime/module/zlgantt/zlgantt.css?v=[import-ver]"],
        js: [],
    }

    #beforeSelectDataId = "";

    #option = {
        view: undefined,
        viewShow: undefined,
        dataSColumnId: undefined, //开始日期
        dataEColumnId: undefined, //结束日期
        dataPColumnId: undefined, //完成百分比
        dataPreColumnId: undefined, //前置任务
        onSelectDataChanged: undefined,  //选择数据改变事件
        onLinkTrigger: undefined,   //触发联动事件
        showName: true, //是否显示表格名称
        data: [],   //数据
    }

    /**
     * 设置选项
     * @param {Object} value
     */
    set option(value) {
        super.option = value;
        this.#option = { ...this.#option, ...value };
        if (!this.#option.prop.甘特标题列) {
            this.#option.prop.甘特标题列 = [];
        } else {
            if (!Array.isArray(this.#option.prop.甘特标题列)) {
                this.#option.prop.甘特标题列 = [this.#option.prop.甘特标题列];
            }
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

    /**
     * 设置数据
     * @param {Array} value
     */
    set data(value) {
        if (!this.#option.view) return;
        HtmlRender.Start();
        try {
            this.#option.data = value;
            this.#BindData();
        }
        finally {
            HtmlRender.End();
        }
    }


    GetCurrentData() {
        let activeData = this.querySelector('.zl-gantt-date-range-active');
        if (!activeData) {
            activeData = this.querySelector(".zl-gantt-td-select");
        }
        if (activeData) {
            const dataId = activeData.getAttribute('data-id');
            const rsData = this.#option.data.find(d => d.resource_detail_id === dataId);
            const ownerContextObj = this.ownerContextObj;
            if (ownerContextObj && ownerContextObj.GetParentLinkData) {
                const linkValue = ownerContextObj.GetParentLinkData();
                if (linkValue && Array.isArray(linkValue)) {
                    for (let i = 0; i < linkValue.length; i++) {
                        rsData[linkValue[i].key] = linkValue[i].value;
                    }
                }
            }
            return rsData;
        }
    }

    GetCurrentColumn() {
        const activeData = this.querySelector(".zl-gantt-td-select");
        if (activeData) {
            const owner_resource_type_rel_id = activeData.firstChild.getAttribute("data-id");
            const value = activeData.firstChild.value ?? "";
            const text = activeData.firstChild.text ?? "";
            return {
                owner_resource_type_rel_id,
                value,
                text,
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
     * 初始化
     */
    #Init() {
        this.container = document.createElement('div');
        this.container.classList.add('zl-gantt-container');
        this.appendChild(this.container);

        //名称
        if (this.#option.showName && !this.#option.prop.隐藏展现名称 && this.#option.viewShow.ViewShowName) {
            const nameContainer = document.createElement('div');
            nameContainer.classList.add('zl-gantt-name-container');
            nameContainer.textContent = this.#option.viewShow.ViewShowName;
            nameContainer.title = this.#option.viewShow.ViewShowName;
            this.container.append(nameContainer);
        }

        //资源说明部分
        if (this.#option.view && this.#option.view.descProps) {
            this.resourceDescriptionContainer = document.createElement('div');
            this.resourceDescriptionContainer.className = 'zl-form-resource-description-container';
            this.container.appendChild(this.resourceDescriptionContainer);
            this.ShowResourceDescribe(this.resourceDescriptionContainer, this.#option.view);
        }

        this.#CreateTable();
        this.#BindData();
    }

    /**
     * 创建左侧表格
     */
    #CreateTable() {
        let diffHeight = 0;
        if (this.#option.view && this.#option.view.descProps) {
            //重新计算表格容器的高度
            const descriptionContainerHeight = this.resourceDescriptionContainer.clientHeight;
            diffHeight = descriptionContainerHeight;
        }
        this.table = document.createElement('table');
        this.table.classList.add('zl-gantt-table');

        this.colgroup = document.createElement('colgroup');
        this.table.appendChild(this.colgroup);

        this.tableHeader = document.createElement('thead');
        this.tableHeader.classList.add('zl-gantt-table-header');
        this.table.appendChild(this.tableHeader);

        this.tableBody = document.createElement('tbody');
        this.tableBody.classList.add('zl-gantt-table-body');
        this.table.appendChild(this.tableBody);

        const tableContent = document.createElement("div");
        tableContent.classList.add('zl-gantt-content');
        tableContent.appendChild(this.table);
        this.container.appendChild(tableContent);
        // 重新计算表格高度
        tableContent.setAttribute("style", `--tableheight:${diffHeight}px`);
    }

    /**
    * 绑定数据
    */
    #BindData() {
        if (this.#option.data.length == 0) return;

        //获取数据中的开启日期最小值
        let minDate = new Date();
        const minData = this.#option.data.filter(item => item[this.#option.prop.甘特开始日期列]);
        minData.forEach(item => {
            let date = new Date(item[this.#option.prop.甘特开始日期列]);
            if (date == "Invalid Date") {
                zlHint.Error(`不是有效的日期格式，请检查数据`);
                return;
            }
            //转换日期，忽略时分秒
            date = new Date(date.getFullYear(), date.getMonth(), date.getDate());
            if (minDate == undefined || minDate > date) {
                minDate = date;
            }
        });
        //判断最小日期是周几
        // const minDateWeek = minDate.getDay();
        // //如果不是周一，则需要补足到周一
        // if (minDateWeek != 1) {
        //     minDate.setDate(minDate.getDate() - minDateWeek + 1);
        // }

        //获取数据中的结束日期最大值
        let maxDate = new Date();
        const maxData = this.#option.data.filter(item => item[this.#option.prop.甘特截止日期列]);
        maxData.forEach(item => {
            let date = new Date(item[this.#option.prop.甘特截止日期列]);
            if (date == "Invalid Date") {
                zlHint.Error(`不是有效的日期格式，请检查数据`);
                return;
            }
            //转换日期，忽略时分秒
            date = new Date(date.getFullYear(), date.getMonth(), date.getDate());
            if (maxDate == undefined || maxDate < date) {
                maxDate = date;
            }
        });
        //判断最大日期是周几
        const maxDateWeek = maxDate.getDay();
        //如果不是周日，则需要补足到周日
        if (maxDateWeek != 0) {
            maxDate.setDate(maxDate.getDate() + (7 - maxDateWeek));
        }

        //转换日期为字符串，因为日期是对象，在循环中使用会改变原来的值
        const minDateStr = minDate.toLocaleString();
        const maxDateStr = maxDate.toLocaleString();
        this.#CalculateColumnWidth();
        this.#CreateTableHeader(minDateStr, maxDateStr);
        this.#CreateTableBody(minDateStr, maxDateStr);
    }

    /**
     * 创建表头
     * @param {Date} minDate 最小日期
     * @param {Date} maxDate 最大日期
     */
    #CreateTableHeader(minDate, maxDate) {
        const _this = this;
        this.colgroup.innerHTML = "";
        this.tableHeader.innerHTML = '';
        const firstTr = document.createElement('tr');
        firstTr.classList.add('zl-gantt-tr-flex');
        firstTr.style.top = "0px";
        this.tableHeader.appendChild(firstTr);

        //先创建附件列
        this.#option.prop.甘特标题列.forEach(column => {
            const col = document.createElement('col');
            col.setAttribute("data-column-id", column);
            if (this.columnWidth[column]) col.style.width = this.columnWidth[column].width + "px";
            this.colgroup.appendChild(col);

            const th = document.createElement('th');
            th.setAttribute("data-column-id", column);
            th.classList.add('zl-gantt-td-flex');
            th.classList.add("zl-gantt-additional-td");
            th.rowSpan = 2;

            const findColumn = this.#option.view.view_columns.find(item => item.owner_resource_type_rel_id == column);
            if (findColumn) {
                let column_display_name = findColumn.column_display_name;
                if (findColumn.column_display_name_exp) {
                    column_display_name = Expression.ExecuteViewColumnExpression(findColumn.column_display_name_exp, this.#option.view, findColumn.owner_resource_type_rel_id);
                }
                th.textContent = column_display_name;
                th.title = column_display_name;
            }

            //拖动改变列宽的元素
            const columnResize = document.createElement('div');
            columnResize.classList.add('zl-gantt-td-column-resize');
            th.appendChild(columnResize);

            let movementX = 0;
            let moveTdWidth = 0;
            let findCol;
            const documentMouseMoveEvent = (e) => {
                movementX += e.movementX;
                const newWidth = moveTdWidth + movementX;
                if (newWidth <= 20 || newWidth >= this.offsetWidth / 2) return;

                if (findCol) {
                    findCol.style.width = newWidth + "px";
                    console.log(movementX, newWidth, findCol.style.width)
                }
            };
            columnResize.onmousedown = function (e) {
                e.preventDefault();
                movementX = 0;
                const th = e.target.closest("th");
                if (th) {
                    moveTdWidth = th.offsetWidth;
                    const columnId = th.getAttribute("data-column-id");
                    findCol = _this.colgroup.querySelector(`col[data-column-id="${columnId}"]`);
                    console.log(moveTdWidth)
                }
                document.addEventListener('mousemove', documentMouseMoveEvent);
                document.addEventListener("mouseup", (e) => {
                    document.removeEventListener("mousemove", documentMouseMoveEvent);
                })
            }
            firstTr.appendChild(th);
        });

        //根据最小日期和最大日期创建日期列
        const secondTr = document.createElement('tr');
        secondTr.classList.add('zl-gantt-tr-flex');
        secondTr.style.top = firstTr.offsetHeight + "px";
        this.tableHeader.appendChild(secondTr);
        const week = ['日', '一', '二', '三', '四', '五', '六'];
        let colCount = 0;
        for (let day = new Date(minDate); day <= new Date(maxDate); day = new Date(day.setDate(day.getDate() + 1))) {
            let nowWeek = day.getDay() - 1;
            if (nowWeek == 0 || colCount == 0) {
                const firstTh = document.createElement('th');
                firstTh.colSpan = 7 - nowWeek;
                firstTh.textContent = `${day.getFullYear()}/${day.getMonth() + 1}/${day.getDate()}`;
                firstTh.title = `${day.getFullYear()}/${day.getMonth() + 1}/${day.getDate()}`;
                firstTr.appendChild(firstTh);
                colCount = 1
            }
            colCount++;

            const col = document.createElement('col');
            col.style.minWidth = "30px";
            this.colgroup.appendChild(col);

            const secondTh = document.createElement('th');
            secondTh.textContent = week[day.getDay()];
            secondTh.title = week[day.getDay()];
            secondTr.appendChild(secondTh);

        }
    }

    /**
     * 创建表格主体
     * @param {Date} minDate 最小日期
     * @param {Date} maxDate 最大日期
     */
    #CreateTableBody(minDate, maxDate) {
        const _this = this;
        this.tableBody.innerHTML = '';
        //获取排序列，并对数据排序
        const viewColumns = this.#option.view.view_columns ?? [];
        const orderColumns = viewColumns.filter(m => m.column_sort_order);
        if (orderColumns.length > 0) {
            orderColumns.forEach(orderColumn => {
                const sortOrder = "asc";
                this.#option.data.sort((a, b) => {
                    if (typeof a[orderColumn] == "number" && typeof b[orderColumn] == "number") {
                        if (sortOrder == "asc") {
                            return Number(a[orderColumn]) - Number(b[orderColumn]);
                        } else {
                            return Number(b[orderColumn]) - Number(a[orderColumn]);
                        }
                    } else {
                        if (!a[orderColumn]) a[orderColumn] = "";
                        if (!b[orderColumn]) b[orderColumn] = "";
                        if (sortOrder == "asc") {
                            return a[orderColumn].toString().localeCompare(b[orderColumn].toString());
                        } else {
                            return b[orderColumn].toString().localeCompare(a[orderColumn].toString());
                        }
                    }
                });
            });
        }

        this.startAndEndTd = {}; //记录每个任务的开始结束列，便于绘制前置任务线条
        //加载数据
        const showData = this.#option.data.filter(m => m[this.#option.prop.甘特开始日期列]);
        showData.forEach(item => {
            const tr = document.createElement('tr');
            this.tableBody.appendChild(tr);

            //附加列的数据
            this.#option.prop.甘特标题列.forEach(column => {
                const td = document.createElement('td');
                td.classList.add('zl-gantt-td-border');
                td.classList.add('zl-gantt-td-flex');
                td.setAttribute('data-id', item.resource_detail_id);
                const findColumn = viewColumns.find(item => item.owner_resource_type_rel_id == column);
                if (findColumn) {
                    const markClass = new Marks({
                        column: findColumn,
                        view: this.#option.view,
                        data: item,
                        component: this,
                        allowSwitchDomain: this.AllowSwitchDomain,
                        container: td,
                        disabled: true
                    })
                }
                tr.appendChild(td);

                td.addEventListener('mousedown', (e) => {
                    const beforeSelect = _this.tableBody.querySelector('.zl-gantt-td-select');
                    if (beforeSelect) {
                        beforeSelect.classList.remove('zl-gantt-td-select');
                    }
                    td.classList.add('zl-gantt-td-select');
                })
            });

            //获取数据中的开始结束日期，并计算天数
            let days = 0;
            let startDataDate = item[this.#option.prop.甘特开始日期列] ?? minDate;
            let endDataDate = item[this.#option.prop.甘特截止日期列] ?? maxDate;
            if (startDataDate && endDataDate) {
                startDataDate = new Date(startDataDate);
                endDataDate = new Date(endDataDate);

                //转换日期，忽略时分秒
                startDataDate = new Date(startDataDate.getFullYear(), startDataDate.getMonth(), startDataDate.getDate());
                endDataDate = new Date(endDataDate.getFullYear(), endDataDate.getMonth(), endDataDate.getDate());

                //数据中开始结束日期的天数差
                days = (endDataDate - startDataDate) / (1000 * 60 * 60 * 24) + 1;
            }
            let addColumns = 0;
            const percentData = item[this.#option.prop.甘特进度列]; //完成进度
            let percentDay = days * percentData / 100;
            for (let day = new Date(minDate); day <= new Date(maxDate); day = new Date(day.setDate(day.getDate() + 1))) {
                addColumns++;
                const td = document.createElement('td');
                if (this.#IsToday(day)) {
                    td.classList.add('zl-gantt-today');
                }
                if (addColumns == 7) {
                    td.classList.add('zl-gantt-td-border-right');
                    addColumns = 0;
                }
                tr.appendChild(td);

                if (day >= startDataDate && day <= endDataDate) {
                    if (day.toLocaleDateString() == startDataDate.toLocaleDateString()) {
                        this.startAndEndTd[item.resource_detail_id] = { startTd: td, startDay: day };
                    }
                    if (day.toLocaleDateString() == endDataDate.toLocaleDateString()) {
                        this.startAndEndTd[item.resource_detail_id].endTd = td;
                        this.startAndEndTd[item.resource_detail_id].endDay = day;
                    }
                    const range = document.createElement('div');
                    range.classList.add('zl-gantt-date-range');
                    // range.style.height = "60%";
                    range.title = `${startDataDate.toLocaleDateString()} - ${endDataDate.toLocaleDateString()}\n进度：${percentData}%`;
                    range.setAttribute("data-id", item.resource_detail_id);
                    //鼠标移入样式
                    range.onmouseenter = function (e) {
                        const rangeDoms = e.target.parentElement.parentElement.querySelectorAll(".zl-gantt-date-range");
                        for (const rangeDom of rangeDoms) {
                            rangeDom.classList.add("zl-gantt-date-range-hover");
                        }
                    }
                    range.onmouseleave = function (e) {
                        const rangeDoms = e.target.parentElement.parentElement.querySelectorAll(".zl-gantt-date-range");
                        for (const rangeDom of rangeDoms) {
                            rangeDom.classList.remove("zl-gantt-date-range-hover");
                        }
                    }

                    //获取焦点样式
                    range.onclick = function (e) {
                        const beforeActiveDoms = _this.tableBody.querySelectorAll(".zl-gantt-date-range-active");
                        for (const beforeActiveDom of beforeActiveDoms) {
                            beforeActiveDom.classList.remove("zl-gantt-date-range-active");
                        }
                        const rangeDoms = e.target.parentElement.parentElement.querySelectorAll(".zl-gantt-date-range");
                        for (const rangeDom of rangeDoms) {
                            rangeDom.classList.add("zl-gantt-date-range-active");
                        }
                        if (_this.#option.onSelectDataChanged) {
                            const selectData = _this.GetCurrentData();
                            if (selectData.resource_detail_id != _this.#beforeSelectDataId) {
                                _this.#beforeSelectDataId = selectData.resource_detail_id;
                                _this.#option.onSelectDataChanged(_this.GetCurrentData());
                            }
                        }
                        if (_this.#option.onLinkTrigger) {
                            const selectData = _this.GetCurrentData();
                            if (selectData.resource_detail_id != _this.#beforeSelectDataId) {
                                _this.#beforeSelectDataId = selectData.resource_detail_id;
                                _this.#option.onLinkTrigger(_this.GetCurrentData());
                            }
                        }
                    }

                    //完成进度
                    if (percentDay > 1) {   //整格
                        const percentDom = document.createElement('div');
                        percentDom.classList.add('zl-gantt-date-range-percent');
                        percentDom.style.width = "100%";
                        range.appendChild(percentDom);
                        percentDay--;
                    } else if (percentDay > 0) {   //不足一格
                        const percentDom = document.createElement('div');
                        percentDom.classList.add('zl-gantt-date-range-percent');
                        percentDom.style.width = percentDay * 100 + '%';
                        range.appendChild(percentDom);
                        percentDay--;
                    }
                    td.appendChild(range);
                }
            }
        });
        //处理前置任务
        this.#Predecessors();
    }

    /**
     * 处理前置任务连线，要等数据加载完成之后再处理，因为数据未加载完之前列宽还未确定，无法计算连线的位置，待数据完全加载之后，列宽与列高都已经确定，可以计算连线的位置
     */
    #Predecessors() {
        const showData = this.#option.data.filter(m => m[this.#option.prop.甘特开始日期列]);
        showData.forEach(item => {
            if (item[this.#option.prop.甘特前置列]) {
                const PreData = showData.find(m => m.resource_detail_id == item[this.#option.prop.甘特前置列]);
                if (PreData) {
                    const preEndTd = this.startAndEndTd[PreData.resource_detail_id].endTd; //前置任务的结束列
                    const thisStartTd = this.startAndEndTd[item.resource_detail_id].startTd; //当前任务的开始列

                    //前置任务结束列的纵向中点位置
                    const preEndTdCenterPos = {
                        x: preEndTd.offsetLeft + preEndTd.offsetWidth,
                        y: preEndTd.offsetTop + preEndTd.offsetHeight / 2
                    };
                    //当前任务开始列的纵向中点位置
                    const thisStartTdCenterPos = {
                        x: thisStartTd.offsetLeft,
                        y: thisStartTd.offsetTop + thisStartTd.offsetHeight / 2
                    };

                    //获取svg绘图方向
                    const xDirection = thisStartTdCenterPos.x - preEndTdCenterPos.x;    //x方向,正为右，负为左
                    const yDirection = thisStartTdCenterPos.y - preEndTdCenterPos.y;    //y方向,正为下，负为上

                    let line1 = ""; //第一条线
                    let line2 = ""; //第二条线
                    let line3 = ""; //第三条线
                    let line4 = ""; //第四条线
                    let line5 = ""; //第五条线

                    //创建svg，并在svg中绘制带箭头的折线
                    const xOffset = 10;  //偏移量
                    const yOffset = 5;  //偏移量,为了画箭头
                    const width = Math.abs(thisStartTdCenterPos.x - preEndTdCenterPos.x) + xOffset * 2;//+20右侧偏移一点
                    const height = Math.abs(thisStartTdCenterPos.y - preEndTdCenterPos.y) + yOffset * 2;

                    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
                    svg.style.position = "absolute";

                    if (xDirection > 0) {
                        svg.style.left = preEndTdCenterPos.x - xOffset + "px";
                    } else {
                        svg.style.left = thisStartTdCenterPos.x - xOffset + "px";
                    }
                    if (yDirection < 0) {
                        svg.style.top = thisStartTdCenterPos.y - yOffset + "px";
                    } else {
                        svg.style.top = preEndTdCenterPos.y - yOffset + "px";
                    }

                    svg.setAttribute("height", height + "px");
                    svg.setAttribute("width", width + "px");

                    if (xDirection < 0 && yDirection > 0) { //从右往左，从上往下
                        line1 = `${width - xOffset},${yOffset} ${width},${yOffset}`;
                        line2 = `${width},${height / 2}`;
                        line3 = `0,${height / 2}`;
                        line4 = `0,${height - yOffset}`;
                        line5 = `${xOffset},${height - yOffset}`;
                    } else if (xDirection < 0 && yDirection < 0) { //从右往左，从下往上
                        line1 = `${width - xOffset},${height - yOffset} ${width},${height - yOffset}`;
                        line2 = `${width},${height / 2}`;
                        line3 = `0,${height / 2}`;
                        line4 = `0,${yOffset}`;
                        line5 = `${xOffset},${yOffset}`;
                    }
                    else if (xDirection > 0 && yDirection > 0) { //从左往右，从上往下
                        line1 = `${xOffset},${yOffset} ${width - xOffset},${yOffset}`;
                        line2 = `${width - xOffset},${height - yOffset - 8}`;
                    } else if (xDirection > 0 && yDirection < 0) { //从左往右，从下往上
                        line1 = `${xOffset},${height - yOffset} ${width - xOffset},${height - yOffset}`;
                        line2 = `${width - xOffset},${yOffset + yOffset + 8}`;
                    }

                    svg.innerHTML = `<marker id="ArrowMarker" markerWidth="8" markerHeight="8" viewBox="0,0 100,100" markerUnits="strokeWidth" orient="auto" refX="100" refY="50" color="#8DB8EB"><polyline points="0,0 100,50 0,100 50,50 0,0" stroke="currentColor" fill="currentColor"></polyline></marker>
                        <polyline points="${line1} ${line2} ${line3} ${line4} ${line5}"  stroke="#8DB8EB" stroke-width="1" fill="none" marker-end="url(#ArrowMarker)" />`;

                    this.table.appendChild(svg);
                }
            }
        })
    }

    /**
     * 判断是否是今天
     * @param {Date} date 日期
     * @returns {boolean} 是否是今天
     */
    #IsToday(date) {
        const today = new Date();
        return today.toLocaleDateString() == date.toLocaleDateString();
    }

    /**
     * 计算列宽
     */
    #CalculateColumnWidth() {
        const findColumn = this.#option.view.view_columns.filter(item => this.#option.prop.甘特标题列.indexOf(item.owner_resource_type_rel_id) > -1);
        const showData = this.#option.data.filter(m => m[this.#option.prop.甘特开始日期列]);
        this.columnWidth = this.CalculateColumnWidth(undefined, showData, GetHideDomSize(this, "offsetWidth"), this.#option.view, true)
    }

    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-gantt', zlGantt);
    }
}

//zlHtmlElement.zlCustomRegister('zl-gantt',
//    zlGantt
//)