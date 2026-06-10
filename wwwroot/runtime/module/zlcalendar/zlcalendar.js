//=====================================
//创 建 人：CQS
//创建时间：2025-01-02 17:10:16
//功能说明：日历组件
//=====================================
import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlDataElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { RightClickMenu } from "/runtime/utils/extendtools.js?v=[import-ver]";
import { OperationName, ParameterName, } from "/runtime/operation/operationdefine.js?v=[import-ver]";
import { HtmlRender } from "/runtime/utils/corehelper.js?v=[import-ver]";
import { Marks } from "/runtime/utils/marks.js?v=[import-ver]";

export class zlCalendar extends zlDataElement {

    constructor() {
        super();
    }

    static links = {
        css: ["/runtime/module/zlcalendar/zlcalendar.css?v=[import-ver]"],
        js: [],
    }

    #rightClickMenu = null;
    #beforeSelectDataId = "";
    #minDate = new Date();
    #selectDate;    //当前选中的日期

    #option = {
        view: undefined, //视图
        viewShow: undefined, //视图展示
        onSelectDataChanged: undefined,  //选择数据改变事件
        onLinkTrigger: undefined,   //触发联动事件
        showName: true, //是否显示表格名称
        data: [],    //数据
        onDataChanged: undefined,  //数据改变事件
    }

    /**
     * 设置选项
     * @param {Object} value
     */
    set option(value) {
        super.option = value;
        this.#option = { ...this.#option, ...value };
        this.#init();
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
            this.#InitToolbar();
            this.#IniThead();
            this.#IniTbody();
        }
        finally {
            HtmlRender.End();
        }
    }

    /**
     * 获取当前视图
     * @returns {object} 视图对象
     */
    get View() {
        return this.#option.view;
    }

    get ResourceView() {
        return this.#option.view;
    }

    /**
     * 
     * @returns 获取当前选中数据
     */
    GetCurrentData() {
        if (!this.tbody) return;
        const activeData = this.querySelector('.zl-calendar-table-td-data-item-active');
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
            return rsData
        } else {
            const activeTd = this.tbody.querySelector('.zl-calendar-active');
            if (activeTd) {
                const rsData = {};
                rsData[this.#option.prop.日历日期] = activeTd.getAttribute('data-date');
                const ownerContextObj = this.ownerContextObj;
                if (ownerContextObj && ownerContextObj.GetParentLinkData) {
                    const linkValue = ownerContextObj.GetParentLinkData();
                    if (linkValue && Array.isArray(linkValue)) {
                        for (let i = 0; i < linkValue.length; i++) {
                            rsData[linkValue[i].key] = linkValue[i].value;
                        }
                    }
                }
                return rsData
            }
        }
    }

    /**
     * 获取当前选中列数据
     */
    GetCurrentColumn() {
        const currData = this.GetCurrentData();
        if (currData) {
            return {
                value: currData[this.#option.prop.日历显示内容],
                text: currData[this.#option.prop.日历显示内容 + "_Name"],
                owner_resource_type_rel_id: this.#option.prop.日历显示内容,
            };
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

    Dispose() {
        super.Dispose();
        this.#rightClickMenu?.RemoveMenu();
        this.#rightClickMenu = null;
    }

    /**
     * 初始化
     */
    #init() {
        const _this = this;

        this.container = document.createElement('div');
        this.container.classList.add('zl-calendar-container');
        this.appendChild(this.container);


        //名称
        if (this.#option.showName && !this.#option.prop.隐藏展现名称 && this.#option.viewShow.ViewShowName) {
            const nameContainer = document.createElement('div');
            nameContainer.classList.add('zl-calendar-name');
            nameContainer.textContent = this.#option.viewShow.ViewShowName;
            this.container.append(nameContainer);
        }

        //自定义操作工具栏
        this.rightBtnContainer = document.createElement('div');
        this.rightBtnContainer.classList.add('zl-calendar-toolbar-right-btn-container');
        this.container.appendChild(this.rightBtnContainer);

        this.rightBtnContent = document.createElement('div');
        this.rightBtnContent.classList.add('zl-calendar-toolbar-right-btn-content');
        this.rightBtnContainer.appendChild(this.rightBtnContent);

        this.#CreateToolBar();

        //资源说明部分
        if (this.#option.view && this.#option.view.descProps) {
            this.resourceDescriptionContainer = document.createElement('div');
            this.resourceDescriptionContainer.className = 'zl-form-resource-description-container';
            this.container.appendChild(this.resourceDescriptionContainer);
            this.ShowResourceDescribe(this.resourceDescriptionContainer, this.#option.view);
        }

        //工具栏
        this.toolbar = document.createElement('div');
        this.toolbar.classList.add('zl-calendar-toolbar');
        this.container.appendChild(this.toolbar);

        //日期范围切换工具栏
        this.dateRangeToolbar = document.createElement('div');
        this.dateRangeToolbar.classList.add('zl-calendar-toolbar-date-range');
        this.toolbar.appendChild(this.dateRangeToolbar);

        //切换显示方式的下拉按钮
        this.switchDisplayBtnContainer = document.createElement('div');
        this.switchDisplayBtnContainer.classList.add('zl-calendar-toolbar-switch-display-btn-container');
        this.toolbar.appendChild(this.switchDisplayBtnContainer);

        this.switchDisplayBtn = document.createElement('select');
        this.switchDisplayBtn.classList.add('zl-calendar-switch-display-btn');
        this.switchDisplayBtnContainer.appendChild(this.switchDisplayBtn);
        this.switchDisplayBtn.innerHTML = `
                <option value="年">年</option>
                <option value="月">月</option>
                <option value="周">周</option>
            `;
        this.switchDisplayBtn.value = this.#option.prop.日历日期显示范围;
        this.switchDisplayBtn.onchange = function (e) {
            _this.#SwitchDisplay(e.target.value);
        }

        //数据展示部分
        this.table = document.createElement('table');
        this.table.classList.add('zl-calendar-table');

        this.thead = document.createElement('thead');
        this.thead.classList.add('zl-calendar-table-week-head');
        this.table.appendChild(this.thead);

        this.tbody = document.createElement('tbody');
        this.tbody.classList.add('zl-calendar-table-week-body');
        this.table.appendChild(this.tbody);

        this.tableContent = document.createElement("div");
        this.tableContent.classList.add('zl-calendar-content');
        this.tableContent.appendChild(this.table);
        this.container.appendChild(this.tableContent);

        let diffHeight = 0;
        if (this.#option.view && this.#option.view.descProps) {
            //重新计算表格容器的高度
            const descriptionContainerHeight = this.resourceDescriptionContainer.clientHeight;
            diffHeight = descriptionContainerHeight;
        }
        // 重新计算表格高度
        this.tableContent.setAttribute("style", `--tableheight:${diffHeight}px`);
        // //明细数据侧边栏
        // if (this.#option.prop.撑开单元格 !== true) {
        //     this.tableContent.classList.add("zl-calendar-content-show-detail");

        //     this.detailSidebar = document.createElement('div');
        //     this.detailSidebar.classList.add('zl-calendar-detail-sidebar');

        //     this.detailSidebarTitle = document.createElement('div');
        //     this.detailSidebarTitle.classList.add('zl-calendar-detail-sidebar-title');
        //     this.detailSidebar.appendChild(this.detailSidebarTitle);

        //     this.detailSidebarContent = document.createElement('div');
        //     this.detailSidebarContent.classList.add('zl-calendar-detail-sidebar-content');
        //     this.detailSidebar.appendChild(this.detailSidebarContent);

        //     this.tableContent.appendChild(this.detailSidebar);
        // }


        this.#InitToolbar();
        this.#IniThead();
        this.#IniTbody();

        //右键选中处理
        this.onmousedown = function (e) {
            //获取选中的日期
            const td = e.target.closest('td');
            if (td) {
                //移除之前的选中样式
                const oldTd = _this.tbody.querySelector('.zl-calendar-active');
                if (oldTd) {
                    oldTd.classList.remove('zl-calendar-active');
                }
                //添加选中样式
                td.classList.add('zl-calendar-active');
                _this.#selectDate = td.getAttribute('data-date');

                //选中单元格时，在右侧侧边栏中展示数据
                // if (_this.#option.prop.撑开单元格 !== true) {
                //     const selectDate = td.getAttribute("data-date");
                //     _this.#BindDataToDetail(selectDate);
                // }



                //移除之前的选中样式
                const oldDataItem = _this.querySelector('.zl-calendar-table-td-data-item-active');
                if (oldDataItem) {
                    oldDataItem.classList.remove('zl-calendar-table-td-data-item-active');
                }
                //选中的数据
                const dataItem = e.target.closest('.zl-calendar-table-td-data-item');
                if (dataItem) {
                    //添加选中样式
                    dataItem.classList.add('zl-calendar-table-td-data-item-active');
                    if (_this.#option.onLinkTrigger) {
                        _this.#option.onLinkTrigger(_this.GetCurrentData());
                    }
                    if (_this.#option.onSelectDataChanged) {
                        _this.#option.onSelectDataChanged(_this.GetCurrentData());
                    }
                }
                _this.#CreateToolBar();
                _this?.ZLDiscussHide();
            }
        }
    }

    /**
     * 创建工具栏
     */
    #CreateToolBar() {
        if (!this.#rightClickMenu) this.#rightClickMenu = new RightClickMenu(this.ownerContextObj ?? this);
        this.#rightClickMenu.Load({
            Opers: this.#option.view.Opers,
            toolBarContainer: $(this.rightBtnContent), //工具栏容器
            viewReadOnly: this.#option.view.is_read_only, //视图只读
        });
    }

    #SwitchDisplay(value) {
        this.#option.prop.日历日期显示范围 = value;
        this.#InitToolbar();
        this.#IniThead();
        this.#IniTbody();
    }

    /**
     * 初始化工具栏
     */
    #InitToolbar() {
        const _this = this;
        this.#GetMinDate();
        let todyText = "";
        let upText = "";
        let downText = "";
        if (this.#option.prop.日历日期显示范围 == "年") {
            todyText = "本月";
            upText = "上一年";
            downText = "下一年";
        } else if (this.#option.prop.日历日期显示范围 == "月") {
            todyText = "今天";
            upText = "上个月";
            downText = "下个月";

        } else if (this.#option.prop.日历日期显示范围 == "周") {
            todyText = "今天";
            upText = "上周";
            downText = "下周";
        }
        let html = `
                <button class="zl-calendar-toolbar-button zl-calendar-toolbar-button-today">${todyText}</button>
                <button class="zl-calendar-toolbar-button zl-calendar-toolbar-button-up" title="${upText}">↑</button>
                <button class="zl-calendar-toolbar-button zl-calendar-toolbar-button-down" title="${downText}">↓</button>
            `;

        if (this.#option.prop.日历日期显示范围 === '年') {
            html = html + `<div class="zl-calendar-toolbar-button zl-calendar-toolbar-input zl-calendar-toolbar-input-year"></div>`
        } else if (this.#option.prop.日历日期显示范围 === '月') {
            html = html + `<input type="month" class="zl-calendar-toolbar-button zl-calendar-toolbar-input zl-calendar-toolbar-input-month">`
        } else if (this.#option.prop.日历日期显示范围 === '周') {
            html = html + `<div class="zl-calendar-toolbar-button zl-calendar-toolbar-button-week">
                <div class="zl-calendar-toolbar-week-range"></div>
                <input type="week" class="zl-calendar-toolbar-input zl-calendar-toolbar-input-week">
                </div>`;
        }
        this.dateRangeToolbar.innerHTML = html;

        //设置默认值
        const input = this.dateRangeToolbar.querySelector('.zl-calendar-toolbar-input');
        if (this.#option.prop.日历日期显示范围 === '年') {
            const nowYear = new Date().getFullYear();
            let defaultValue = new Date().getFullYear();
            if (this.#selectDate) {
                defaultValue = new Date(this.#selectDate).getFullYear()
            }
            const optionValues = [];
            for (let i = nowYear - 100; i < nowYear + 100; i++) {
                optionValues.push({
                    key: i,
                    value: i
                });
            }
            $(input).dxSelectBox({
                dataSource: optionValues,
                displayExpr: 'key',
                valueExpr: 'value',
                value: defaultValue,
                searchEnabled: true,
                onValueChanged: function (e) {
                    _this.#IniTbody(e.value);
                }
            }).dxSelectBox('instance');
        } else if (this.#option.prop.日历日期显示范围 === '月') {
            //月份
            let defaultValue = new Date().toISOString().slice(0, 7);
            if (this.#selectDate) {
                defaultValue = `${new Date(this.#selectDate).getFullYear()}-${(new Date(this.#selectDate).getMonth() + 1).toString().padStart(2, "0")}`
            }
            input.value = defaultValue;
            input.onchange = function (e) {
                _this.#IniTbody();
            }
        } else if (this.#option.prop.日历日期显示范围 === '周') {
            //周
            const currentWeek = this.#getCurrentWeek();
            input.value = `${currentWeek.year}-W${String(currentWeek.week).padStart(2, '0')}`;
            input.onchange = function (e) {
                _this.#IniThead();
                _this.#IniTbody();
            }
        }


        //点击“今天”时，时间定位到今天
        const todayBtn = this.dateRangeToolbar.querySelector('.zl-calendar-toolbar-button-today');
        todayBtn.onclick = function (e) {
            const input = _this.dateRangeToolbar.querySelector('.zl-calendar-toolbar-input');
            if (_this.#option.prop.日历日期显示范围 === '年') {
                let value = new Date().getFullYear();
                $(input).dxSelectBox('instance').option('value', value);
            } else if (_this.#option.prop.日历日期显示范围 === '月') {
                //切换月份到当前月份
                input.value = new Date().toISOString().slice(0, 7);
                _this.#IniTbody();
            } else if (_this.#option.prop.日历日期显示范围 === '周') {
                //切换周到当前周
                input.value = `${_this.#getCurrentWeek().year}-W${String(_this.#getCurrentWeek().week).padStart(2, '0')}`;
                _this.#IniThead();
                _this.#IniTbody();
            }
        }

        //点击“↑”时，时间定位到上个月
        const upBtn = this.dateRangeToolbar.querySelector('.zl-calendar-toolbar-button-up');
        upBtn.onclick = function (e) {
            const input = _this.dateRangeToolbar.querySelector('.zl-calendar-toolbar-input');
            if (_this.#option.prop.日历日期显示范围 === '年') {
                let value = $(input).dxSelectBox('instance').option('value');
                $(input).dxSelectBox('instance').option('value', value - 1);
            } else if (_this.#option.prop.日历日期显示范围 === '月') {
                input.value = new Date(new Date(input.value).setMonth(new Date(input.value).getMonth() - 1)).toISOString().slice(0, 7);
                _this.#IniTbody();
            } else if (_this.#option.prop.日历日期显示范围 === '周') {
                let year = parseInt(input.value.split('-')[0]);
                let week = parseInt(input.value.split('-')[1].split('W')[1]);
                week = week - 1;
                if (week < 1) {
                    year = year - 1;
                    week = 52;
                }
                input.value = `${year}-W${String(week).padStart(2, '0')}`;
                _this.#IniThead();
                _this.#IniTbody();
            }
        }

        //点击“↓”时，时间定位到下个月
        const downBtn = this.dateRangeToolbar.querySelector('.zl-calendar-toolbar-button-down');
        downBtn.onclick = function (e) {
            const input = _this.dateRangeToolbar.querySelector('.zl-calendar-toolbar-input');
            if (_this.#option.prop.日历日期显示范围 === '年') {
                let value = $(input).dxSelectBox('instance').option('value');
                $(input).dxSelectBox('instance').option('value', value + 1);
            } else if (_this.#option.prop.日历日期显示范围 === '月') {
                input.value = new Date(new Date(input.value).setMonth(new Date(input.value).getMonth() + 1)).toISOString().slice(0, 7);
            } else if (_this.#option.prop.日历日期显示范围 === '周') {
                let year = parseInt(input.value.split('-')[0]);
                let week = parseInt(input.value.split('-')[1].split('W')[1]);
                week = week + 1;
                if (week > 52) {
                    year = year + 1;
                    week = 1;
                }
                input.value = `${year}-W${String(week).padStart(2, '0')}`;
            }
            _this.#IniThead();
            _this.#IniTbody();
        }
    }

    /**
     * 获取最小日期
     */
    #GetMinDate() {
        this.#minDate = new Date();
        this.#option.data.forEach(oneData => {
            if (oneData[this.#option.prop.日历日期]) {
                if (this.#minDate > new Date(oneData[this.#option.prop.日历日期])) {
                    this.#minDate = new Date(oneData[this.#option.prop.日历日期]);
                }
            }
        });
    }

    /**
     * 初始化星期
     */
    #IniThead() {
        this.thead.innerHTML = '';
        const weekDays = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
        if (this.#option.prop.日历日期显示范围 === '月') {
            weekDays.forEach(weekDay => {
                const td = document.createElement('td');
                td.textContent = weekDay;
                this.thead.appendChild(td);
            });
        } else if (this.#option.prop.日历日期显示范围 == "周") {
            const dataInput = this.dateRangeToolbar.querySelector('.zl-calendar-toolbar-input');
            const weekValue = dataInput.value;
            // 解析年份和周数
            const [year, week] = weekValue.split('-W').map(Number);

            // 计算该周的开始日期（周一）
            const firstDayOfYear = new Date(year, 0, 1);
            const daysToAdd = (week - 1) * 7 - firstDayOfYear.getDay() + 1; // 计算到周一的天数
            const startDate = new Date(firstDayOfYear.setDate(firstDayOfYear.getDate() + daysToAdd));

            // 计算该周的结束日期（周日）
            const endDate = new Date(startDate);
            endDate.setDate(startDate.getDate() + 6); // 周一加6天为周日

            //改变工具栏中显示的周数范围
            const weekRange = this.dateRangeToolbar.querySelector('.zl-calendar-toolbar-week-range');
            weekRange.textContent = `${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}`;

            //第一列为时间列
            const tdTime = document.createElement('td');
            tdTime.classList.add('zl-calendar-table-time');
            this.thead.appendChild(tdTime);

            let weekDay = 0;
            for (let day = startDate; day <= endDate; day = new Date(day.setDate(day.getDate() + 1))) {
                const td = document.createElement('td');
                td.setAttribute("data-date", `${day.getFullYear()}-${(day.getMonth() + 1).toString().padStart(2, '0')}-${day.getDate().toString().padStart(2, '0')}`);
                const daySpan = document.createElement('span');
                daySpan.classList.add('zl-calendar-table-week-head-day');
                if (day.getDate() === 1) {
                    //第一天的格式要显示为“xx月xx日”
                    daySpan.textContent = `${day.getMonth() + 1}月${day.getDate()}日`;
                } else {
                    daySpan.textContent = day.getDate();
                }

                //今天
                if (`${day.getFullYear()}-${day.getMonth()}-${day.getDate()}` === `${new Date().getFullYear()}-${new Date().getMonth()}-${new Date().getDate()}`) {
                    td.classList.add('zl-calendar-today');
                    daySpan.textContent = `${day.getMonth() + 1}月${day.getDate()}日`;
                }

                td.appendChild(daySpan);

                const weekDaySpan = document.createElement('span');
                weekDaySpan.classList.add('zl-calendar-table-week-head-weekday');
                weekDaySpan.textContent = weekDays[weekDay];
                td.appendChild(weekDaySpan);
                this.thead.appendChild(td);

                weekDay++;
            }
        }
    }

    /**
     * 初始化日期
     */
    #IniTbody() {
        this.tbody.innerHTML = '';
        if (this.#option.prop.日历日期显示范围 === '年') {
            const dataInput = this.dateRangeToolbar.querySelector('.zl-calendar-toolbar-input');
            let inputDate = $(dataInput).dxSelectBox('instance').option("value");
            if (!inputDate) return;
            inputDate = new Date(inputDate.toString());
            let columnCount = 0;
            let tr;
            for (let i = 0; i < 12; i++) {
                if (columnCount == 0 || columnCount % 3 == 0) {
                    tr = document.createElement("tr");
                    this.tbody.appendChild(tr);
                }
                const td = document.createElement("td");
                td.setAttribute("data-date", `${inputDate.getFullYear()}-${i + 1}`);
                if (columnCount == 0) {
                    td.textContent = `${inputDate.getFullYear()}年1月`;
                } else {
                    td.textContent = i + 1;
                }

                //当前月份
                const yearNow = new Date().getFullYear();
                const monthNow = new Date().getMonth();
                if (inputDate.getFullYear() == yearNow && i == monthNow) {
                    td.classList.add("zl-calendar-today");
                    td.textContent = `${inputDate.getFullYear()}年${monthNow + 1}月`;
                }

                //数据显示
                const div = document.createElement('div');
                div.classList.add('zl-calendar-table-td-data');
                td.appendChild(div);

                tr.appendChild(td);
                columnCount++;
            };
            this.#BindData();
        } else if (this.#option.prop.日历日期显示范围 === '月') {
            const dataInput = this.dateRangeToolbar.querySelector('.zl-calendar-toolbar-input');

            const inputDate = new Date(dataInput.value);
            //获取选择月份的第一天
            const firstDay = new Date(inputDate.getFullYear(), inputDate.getMonth(), 1);
            //获取选择月份的最后一天
            const lastDay = new Date(inputDate.getFullYear(), inputDate.getMonth() + 1, 0);
            //获取选择月份的第一天是星期几，//0-6表示星期日-星期六
            let currentDay = new Date(inputDate.getFullYear(), inputDate.getMonth(), 1).getDay();
            if (currentDay === 0) {
                currentDay = 7;
            }

            //创建日期
            let addDayCount = 0;//已经添加的单元格数量
            //上一个月的留空白
            let tr = document.createElement('tr');
            for (let day = 1; day < currentDay; day++) {
                this.#AddTd(tr, "", inputDate);
                addDayCount++;
            }
            for (let day = firstDay; day <= lastDay; day = new Date(day.setDate(day.getDate() + 1))) {
                if (addDayCount >= 7) {
                    this.tbody.appendChild(tr);
                    tr = document.createElement('tr');
                    this.#AddTd(tr, day.getDate(), day);
                    addDayCount = 1;
                } else {
                    this.#AddTd(tr, day.getDate(), day);
                    addDayCount++;
                }
            }
            //补充后面的单元格
            if (addDayCount < 7) {
                for (let day = addDayCount; day < 7; day++) {
                    this.#AddTd(tr, "", inputDate);
                    addDayCount++;
                }
            }
            this.tbody.appendChild(tr);
            this.#BindData();
        } else if (this.#option.prop.日历日期显示范围 === '周') {
            const headTds = this.thead.childNodes;

            //创建只有年月日，没有时分秒的数据显示的行
            const noTimeTr = document.createElement("tr");
            noTimeTr.classList.add('zl-calendar-table-no-time');
            noTimeTr.classList.add('zl-calendar-table-no-time-hidden');
            for (let headTd of headTds) {
                const td = document.createElement('td');
                td.setAttribute("data-date", headTd.getAttribute("data-date"));
                //数据显示
                const div = document.createElement('div');
                div.classList.add('zl-calendar-table-td-data');
                td.appendChild(div);

                noTimeTr.appendChild(td);
            }
            this.tbody.appendChild(noTimeTr);

            //创建时间行
            for (let i = 0; i < 48; i++) {
                const hour = Math.floor(i / 2).toString().padStart(2, "0");
                let minute = i % 2 == 0 ? "00" : "30";
                const trHour = document.createElement('tr');
                trHour.setAttribute('data-hour', `${hour}`);
                trHour.setAttribute('data-minute', `00`);
                if (i % 2 == 1) {
                    trHour.classList.add('zl-calendar-table-tr-half-hour');
                    trHour.setAttribute('data-minute', minute);
                }

                let tdIndex = 0;
                for (let headTd of headTds) {
                    const td = document.createElement('td');
                    if (tdIndex === 0) {
                        if (i % 2 == 0) {
                            td.innerHTML = i / 2; //小时文本
                        } else {
                            td.innerHTML = "&nbsp;"; //小时文本
                        }
                    } else {
                        td.setAttribute("data-date", headTd.getAttribute("data-date"));
                        if (i % 2 == 0) {
                            td.setAttribute("data-hour", `${hour}:00:00`);
                        } else {
                            td.setAttribute("data-hour", `${hour}:30:00`);
                        }
                    }
                    //数据显示
                    const div = document.createElement('div');
                    div.classList.add('zl-calendar-table-td-data');
                    td.appendChild(div);

                    trHour.appendChild(td);
                    tdIndex++;
                }
                this.tbody.appendChild(trHour);
            };

            this.#BindData();//绑定数据要在计算滚动条位置之前， 因为有行高会被数据撑开，所以要放在绑定数据之后

            const findDate = `${new Date().getFullYear()}-${(new Date().getMonth() + 1).toString().padStart(2, '0')}-${new Date().getDate().toString().padStart(2, '0')}`;
            let findTime = `${new Date().getHours().toString().padStart(2, '0')}`;
            let findMinutes = new Date().getMinutes();
            if (findMinutes >= 30) {
                findMinutes = "30";
            } else {
                findMinutes = "00";
            }
            findTime = `${findTime}:${findMinutes}:00`;
            const findTd = this.tbody.querySelector(`[data-date="${findDate}"][data-hour="${findTime}"]`);
            if (findTd) {
                findTd.classList.add('zl-calendar-now');

                //将滚动条滚动到到当前时间单元格
                let scrollTop = 0;
                let previousTr = findTd.parentNode.previousSibling;
                while (previousTr && !previousTr.classList.contains('zl-calendar-table-no-time')) {
                    scrollTop += previousTr.offsetHeight;
                    previousTr = previousTr.previousSibling;
                }
                this.tableContent.scrollTop = scrollTop - 115;
            }
        }
    }

    /**
     * 添加单元格
     * @param {*} tr 
     * @param {*} day 
     * @param {*} date 
     */
    #AddTd(tr, day, date) {
        const _this = this;
        let td = document.createElement('td');
        if (day) {
            const dateCopy = new Date(date);
            const showDay = new Date(dateCopy.setDate(day + 1)).toISOString().slice(0, 10);
            td.setAttribute('data-date', showDay);

            if (this.#option.prop.日历日期显示范围 === '月') {
                //显示文本
                const span = document.createElement('span');
                if (day === 1) {
                    //第一天的格式要显示为“xx月xx日”
                    span.textContent = `${date.getMonth() + 1}月${day}日`;
                } else {
                    span.textContent = day;
                }

                //今天
                const todayDate = new Date().toISOString().slice(0, 10);
                if (todayDate === showDay) {
                    td.classList.add('zl-calendar-today');
                    span.textContent = `${date.getMonth() + 1}月${day}日`;
                }
                td.appendChild(span);
            }

            //数据显示
            const div = document.createElement('div');
            div.classList.add('zl-calendar-table-td-data');

            td.appendChild(div);
        };
        tr.appendChild(td);
    }

    /**
     * 获取当前周数
     * @returns 
     */
    #getCurrentWeek() {
        let date = new Date();
        if (this.#selectDate) {
            date = new Date(this.#selectDate);
        }
        const startOfYear = new Date(date.getFullYear(), 0, 1);
        const days = Math.floor((date - startOfYear) / (24 * 60 * 60 * 1000));
        let weekNumber = Math.ceil((days + startOfYear.getDay() + 1) / 7);
        //如果周数大于选择年的总周数，则年需要加1，并且周数需要减去总周数
        let year = date.getFullYear();
        const totalWeek = Math.floor((new Date(year, 12, 31) - new Date(year, 1, 1)) / (24 * 60 * 60 * 1000) / 7);
        if (weekNumber > totalWeek) {
            year = year + 1;
            weekNumber = weekNumber - totalWeek;
        }
        return {
            year: year,
            week: weekNumber
        };
    }

    /**
     * 绑定数据
     */
    #BindData() {
        const _this = this;

        //根据视图上设置的排序，对数据进行排序
        const sortColumns = this.#option.view.view_columns.filter(m => m.column_sort_order);
        sortColumns.sort((a, b) => {
            return parseInt(b.column_sort_priority) - parseInt(a.column_sort_priority);
        });
        sortColumns.forEach(sortColumn => {
            let order = 0;
            if (sortColumn.column_sort_order === "升序") {
                order = 1;
            } else {
                order = -1;
            }
            this.#option.data = this.SortData(this.#option.data, sortColumn.owner_resource_type_rel_id, order);
        });


        //删除所有数据
        const dataItems = this.tbody.querySelectorAll('.zl-calendar-table-td-data-item');
        dataItems.forEach(dataItem => {
            dataItem.remove();
        });

        if (this.#option.data.length == 0) return;
        this.#option.data.forEach(oneData => {
            const findDate = `${new Date(oneData[this.#option.prop.日历日期]).getFullYear()}-${(new Date(oneData[this.#option.prop.日历日期]).getMonth() + 1).toString().padStart(2, '0')}-${new Date(oneData[this.#option.prop.日历日期]).getDate().toString().padStart(2, '0')}`;
            let findTime = `${new Date(oneData[this.#option.prop.日历日期]).getHours().toString().padStart(2, '0')}`;
            let findMinutes = new Date(oneData[this.#option.prop.日历日期]).getMinutes();
            if (findMinutes >= 30) {
                findMinutes = "30";
            } else {
                findMinutes = "00";
            }
            findTime = `${findTime}:${findMinutes}:00`;

            let findTd;
            if (this.#option.prop.日历日期显示范围 === '年') {
                const findYear = new Date(findDate).getFullYear();
                const findMonth = new Date(findDate).getMonth() + 1;
                findTd = this.tbody.querySelector(`[data-date="${findYear}-${findMonth}"]`);
            } else if (this.#option.prop.日历日期显示范围 === '月') {
                findTd = this.tbody.querySelector(`[data-date="${findDate}"]`);
            } else if (this.#option.prop.日历日期显示范围 === '周') {
                if (oneData[this.#option.prop.日历日期]) {
                    if (oneData[this.#option.prop.日历日期].length <= 10) {//只有年月日，没有时分秒，数据放到无时间行中
                        const noTimeTr = this.tbody.querySelector(`.zl-calendar-table-no-time`);
                        findTd = noTimeTr.querySelector(`[data-date="${findDate}"]`);
                        if (findTd) {
                            noTimeTr.classList.remove('zl-calendar-table-no-time-hidden');
                        }
                    } else {
                        findTd = this.tbody.querySelector(`[data-date="${findDate}"][data-hour="${findTime}"]`);
                    }
                }
            }
            if (findTd) {
                let dataDiv = findTd.querySelector('.zl-calendar-table-td-data');
                let dataItem = document.createElement('div');
                dataItem.classList.add('zl-calendar-table-td-data-item');
                dataItem.setAttribute('data-id', oneData.resource_detail_id);
                const findColumn = _this.#option.view.view_columns.find(m => m.owner_resource_type_rel_id === this.#option.prop.日历显示内容);
                const markClass = new Marks({
                    column: findColumn,
                    view: _this.#option.view,
                    data: oneData,
                    component: this,
                    allowSwitchDomain: this.AllowSwitchDomain,
                    container: dataItem,
                    disabled: true,
                })
                dataDiv.appendChild(dataItem);
            }
        });
    }

    /**
     * 将数据展示到侧边栏中
     * @param {*} date 
     */
    // #BindDataToDetail(date) {
    //     this.detailSidebarContent.innerHTML = '';
    //     const year = new Date(date).getFullYear();
    //     const month = new Date(date).getMonth() + 1;
    //     const day = new Date(date).getDate();
    //     const weekDays = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
    //     let week = new Date().getDay();
    //     week = weekDays[week];
    //     if (this.#option.prop.日历日期显示范围 === '年') {
    //         this.detailSidebarTitle.textContent = `${year}年${month}月`;
    //     } else if (this.#option.prop.日历日期显示范围 === '月') {
    //         this.detailSidebarTitle.textContent = `${year}年${month}月${day}日 周${week}`;
    //     } else if (this.#option.prop.日历日期显示范围 === '周') {
    //         this.detailSidebarTitle.textContent = `${year}年${month}月${day}日 周${week}`;
    //     }
    //     if (!date) return;
    //     this.#option.data.forEach(oneData => {
    //         let blnFindData = false;
    //         const dataYear = new Date(oneData[this.#option.prop.日历日期]).getFullYear();
    //         const dataMonth = new Date(oneData[this.#option.prop.日历日期]).getMonth() + 1;
    //         if (this.#option.prop.日历日期显示范围 === '年') {
    //             const findYear = new Date(date).getFullYear();
    //             const findMonth = new Date(date).getMonth() + 1;
    //             if (dataYear == findYear && dataMonth == findMonth) {
    //                 blnFindData = true;
    //             }
    //         } else if (this.#option.prop.日历日期显示范围 === '月') {
    //             const findYear = new Date(date).getFullYear();
    //             const findMonth = new Date(date).getMonth() + 1;
    //             if (dataYear == findYear && dataMonth == findMonth) {
    //                 blnFindData = true;
    //             }
    //         } else if (this.#option.prop.日历日期显示范围 === '周') {

    //         }
    //         if (blnFindData === true) {
    //             let dataItem = document.createElement('div');
    //             dataItem.classList.add('zl-calendar-table-td-data-item');
    //             dataItem.setAttribute('data-id', oneData.resource_detail_id);
    //             if (oneData.hasOwnProperty(this.#option.prop.日历显示内容 + "_Name")) {
    //                 dataItem.textContent = oneData[this.#option.prop.日历显示内容 + "_Name"];
    //                 dataItem.title = oneData[this.#option.prop.日历显示内容 + "_Name"];
    //             } else {
    //                 dataItem.textContent = oneData[this.#option.prop.日历显示内容];
    //                 dataItem.title = oneData[this.#option.prop.日历显示内容];
    //             }
    //             this.detailSidebarContent.appendChild(dataItem);
    //         }
    //     })
    // }

    /**
     * 自定义操作回调
     * @param {*} action 
     * @param {*} data 
     */
    async TriggerAction(action, data) {
        switch (action.OperId) {
            case OperationName.UpdateDetail: {
                switch (data[ParameterName["数据更新方式"]]) {
                    // 新增
                    case "新增": {
                        let inInsertData = data["be81ec5c-225b-4ea3-a976-926c275f66a6"];
                        this.#InsertRowData(inInsertData);
                        break;
                    }
                    // 修改
                    case "修改": {
                        let inUpdateData = data["be81ec5c-225b-4ea3-a976-926c275f66a6"];
                        this.#UpdateRowData(inUpdateData);
                        break;
                    }
                    // 删除
                    case "删除": {
                        // 资源明细数据（待删除的整体数据）
                        this.#DeleteRowData();
                        break;
                    }
                }
                break;
            }
        }
    }

    /**
     * 插入数据
     * @param {*} data 
     */
    #InsertRowData(data) {
        if (!data) return;
        const _this = this;
        const dataDate = new Date(data[this.#option.prop.日历日期]).toISOString().slice(0, 10)
        const findTd = this.tbody.querySelector(`td[data-date="${dataDate}"]`);
        if (findTd) {
            let dataDiv = findTd.querySelector('.zl-calendar-table-td-data');
            let dataItem = document.createElement('div');
            dataItem.classList.add('zl-calendar-table-td-data-item');
            dataItem.setAttribute('data-id', data.resource_detail_id);
            dataItem.textContent = data[this.#option.prop.日历显示内容];
            dataItem.title = data[this.#option.prop.日历显示内容];
            dataItem.onclick = function (e) {
                e.preventDefault();
                e.stopPropagation();
                //移除之前选中的列的样式
                const oldTd = _this.tbody.querySelector('.zl-calendar-table-td-data-item-active');
                if (oldTd) {
                    oldTd.classList.remove('zl-calendar-table-td-data-item-active');
                }
                //添加选中
                this.classList.add('zl-calendar-table-td-data-item-active');
                if (_this.#option.onLinkTrigger) {
                    _this.#option.onLinkTrigger(_this.GetCurrentData());
                }
                if (_this.#option.onSelectDataChanged) {
                    _this.#option.onSelectDataChanged(_this.GetCurrentData());
                }
                _this.#CreateToolBar();
            }
            dataDiv.appendChild(dataItem);

            //更新缓存中的数据，以便于相同数据在切换不同展现之后，新修改的数据没有同步到其他展现问题
            this.#option.data.push(data);

            if (this.#option.onDataChanged) {
                this.#option.onDataChanged(this, this.#option.data);
            }
        }
    }

    /**
     * 更新数据
     * @param {*} data 
     */
    #UpdateRowData(data) {
        if (!data) return;
        const activeData = this.tbody.querySelector('.zl-calendar-table-td-data-item-active');
        if (activeData) {
            activeData.textContent = data[this.#option.prop.日历显示内容];
            //更新缓存中的数据，以便于相同数据在切换不同展现之后，新修改的数据没有同步到其他展现问题
            const dataId = activeData.getAttribute('data-id');
            const findData = this.#option.data.find(one => one.resource_detail_id == dataId);
            if (findData) {
                for (let key in data) {
                    findData[key] = data[key];
                }
            }
            if (this.#option.onDataChanged) {
                this.#option.onDataChanged(this, this.#option.data);
            }
        }
    }

    /**
     * 删除数据
     */
    #DeleteRowData() {
        const activeData = this.tbody.querySelector('.zl-calendar-table-td-data-item-active');
        if (activeData) {
            //更新缓存中的数据，以便于相同数据在切换不同展现之后，新修改的数据没有同步到其他展现问题
            const dataId = activeData.getAttribute('data-id');
            this.#option.data = this.#option.data.filter(one => one.resource_detail_id != dataId);
            activeData.remove();
            if (this.#option.onDataChanged) {
                this.#option.onDataChanged(this, this.#option.data);
            }
        }
    }


    static {
        //自动注册，必须放在类的最后
        zlHtmlElement.zlCustomRegister('zl-calendar', zlCalendar);
    }
}

//zlHtmlElement.zlCustomRegister('zl-calendar',
//    zlCalendar
//)