//=====================================
//创 建 人：CQS
//创建时间：2025-01-02 17:10:16
//功能说明：日程图
//=====================================
import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlDataElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { HtmlRender } from "/runtime/utils/corehelper.js?v=[import-ver]";

export class zlSchedule extends zlDataElement {
    constructor() {
        super();
    }

    static links = {
        css: ["/runtime/module/zlschedule/zlschedule.css?v=[import-ver]"],
        js: [],
    }

    #beforeSelectDataId = "";

    #option = {
        view: undefined, //视图
        viewShow: undefined, //视图展示
        dataSColumnId: "", // 任务开始时间列id
        dataEColumnId: "", // 任务结束时间列id
        groupColumnId: "", // 组列分组列id
        titleColumnId: "", // 任务标题列id
        onSelectDataChanged: undefined,  //选择数据改变事件
        onLinkTrigger: undefined,   //触发联动事件
        showName: true, //是否显示表格名称
        data: [],   // 数据
    }

    /**
     * 设置选项
     * @param {Object} value
     */
    set option(value) {
        super.option = value;
        this.#option = { ...this.#option, ...value };
        this.#Init();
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

    GetCurrentData() {
        const activeData = this.querySelector('.zl-schedule-tbody-td-plan-active');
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

    #Init() {
        this.container = document.createElement('div');
        this.container.classList.add('zl-calendar-container');
        this.appendChild(this.container);

        //名称
        if (this.#option.showName && !this.#option.prop.隐藏展现名称 && this.#option.viewShow.ViewShowName) {
            const nameContainer = document.createElement('div');
            nameContainer.classList.add('zl-calendar-name-container');
            nameContainer.textContent = this.#option.viewShow.ViewShowName;
            this.container.append(nameContainer);
        }

        //数据展示部分
        this.dataContainer = document.createElement('div');
        this.dataContainer.classList.add('zl-calendar-data-container');
        this.container.append(this.dataContainer);

        this.#BindData();
    }

    /**
     * 绑定数据
     */
    #BindData() {
        this.dataContainer.innerHTML = "";
        if (this.#option.data.length == 0) return;
        //获取最小时间
        let minDate;
        this.#option.data.forEach(item => {
            const date = new Date(item[this.#option.prop.日程开始日期列]);
            if (minDate == undefined || minDate > date) {
                minDate = date;
            }
        });
        //获取最大时间
        let maxDate;
        this.#option.data.forEach(item => {
            const date = new Date(item[this.#option.prop.日程结束日期列]);
            if (maxDate == undefined || maxDate < date) {
                maxDate = date;
            }
        });

        //获取所有分组
        const groups = [...new Set(this.#option.data.map(item => item[this.#option.prop.日程分组列]))];
        //将日期转换为ISO格式,防止地址引用改变其值
        minDate = minDate.toISOString();
        maxDate = maxDate.toISOString();
        //根据不同分组创建表格
        groups.forEach(group => {
            let groupName = group;
            const groupData = this.#option.data.filter(item => item[this.#option.prop.日程分组列] == group);
            if (groupData.length > 0) {
                const firstGroup = groupData[0];
                if (firstGroup.hasOwnProperty(this.#option.prop.日程分组列 + "_Name")) {
                    groupName = firstGroup[this.#option.prop.日程分组列 + "_Name"];
                }
            }
            this.#CreateTable(minDate, maxDate, this.#option.data.filter(item => item[this.#option.prop.日程分组列] == group), groupName);
        });

        //最大时间与最小时间相差天数
        const dayCount = (new Date(maxDate) - new Date(minDate)) / (1000 * 60 * 60 * 24) + 1;
        //今天
        const today = `${new Date().getFullYear()}-${new Date().getMonth() + 1}-${new Date().getDate()}`;
        //添加今天标签
        let index = 0;
        const findTodayMark = this.container.querySelector(".zl-schedule-today-mark");
        if (findTodayMark) findTodayMark.remove();
        for (let i = new Date(minDate); i <= new Date(maxDate); i.setDate(i.getDate() + 1)) {
            if (`${i.getFullYear()}-${i.getMonth() + 1}-${i.getDate()}` == today) {
                const todayMark = document.createElement('div');
                todayMark.classList.add('zl-schedule-today-mark');
                const firstTable = this.container.querySelector('.zl-schedule-table');
                if (!firstTable) break;
                const tableWidth = firstTable.offsetWidth; //组件总宽度
                const avgTdWidth = tableWidth / dayCount; //平均每个td的宽度
                todayMark.style.left = tableWidth * (index / dayCount) + firstTable.offsetLeft + avgTdWidth / 2 + 'px';
                const todayMarkText = document.createElement('div');
                todayMarkText.classList.add('zl-schedule-today-mark-text');
                todayMarkText.textContent = "今天";
                todayMark.appendChild(todayMarkText);
                this.container.appendChild(todayMark);
            }
            index++;
        }
    }

    /**
     * 创建表格
     * @param {Date} minDate 最小时间
     * @param {Date} maxDate 最大时间
     * @param {Array} groupData 分组数据
     * @param {String} groupName 分组名称
     */
    #CreateTable(minDate, maxDate, groupData, groupName) {
        const tableContainer = document.createElement('div');
        tableContainer.classList.add('zl-schedule-table-container');
        this.dataContainer.appendChild(tableContainer);

        //表格前面显示分组名称与开始日期的部分
        const beginDateContainer = document.createElement('div');
        beginDateContainer.classList.add('zl-schedule-begin-date-container');
        const groupNameDom = document.createElement('div');
        groupNameDom.classList.add('zl-schedule-group-name');
        groupNameDom.textContent = groupName;
        beginDateContainer.appendChild(groupNameDom);

        const beginDateText = document.createElement('div');
        beginDateText.classList.add('zl-schedule-begin-date-text');
        beginDateText.innerHTML = `开始日期<br>${new Date(minDate).getMonth() + 1}/${new Date(minDate).getDate()}`;
        beginDateContainer.appendChild(beginDateText);
        tableContainer.appendChild(beginDateContainer);

        const table = document.createElement('table');
        table.classList.add('zl-schedule-table');

        const thead = document.createElement('thead');
        thead.classList.add('zl-schedule-thead');
        table.appendChild(thead);

        const tbody = document.createElement('tbody');
        tbody.classList.add('zl-schedule-tbody');
        table.appendChild(tbody);

        tableContainer.appendChild(table);

        //表格后面显示结束日期部分
        const endDateContainer = document.createElement('div');
        endDateContainer.classList.add('zl-schedule-end-date-container');
        endDateContainer.innerHTML = `结束日期<br>${new Date(maxDate).getMonth() + 1}/${new Date(maxDate).getDate()}`;
        tableContainer.appendChild(endDateContainer);

        //最大时间与最小时间相差天数
        const dayCount = (new Date(maxDate) - new Date(minDate)) / (1000 * 60 * 60 * 24) + 1;
        const intervalDay = Math.ceil(dayCount / 7);//间隔天数，默认分为7段

        //根据最小时间与最大时间生成列头
        const tr = document.createElement('tr');
        let addTdCount = 0;
        let addAllTdCount = 0;
        let blnFirstThead = false;
        for (let i = new Date(minDate); i <= new Date(maxDate); i.setDate(i.getDate() + 1)) {
            //中间的日期列
            if ((addAllTdCount + intervalDay) <= dayCount) {
                if (addTdCount == 0) {
                    const td = document.createElement('td');
                    td.colSpan = intervalDay;
                    if (blnFirstThead == true) {
                        td.innerHTML = `<div class="zl-schedule-thead-td">${i.getMonth() + 1}月${i.getDate()}日</div>`;
                    } else {
                        blnFirstThead = true;
                    }
                    tr.appendChild(td);
                }
                if (addTdCount == intervalDay - 1) {
                    addAllTdCount = addAllTdCount + intervalDay;
                    addTdCount = 0;
                } else {
                    addTdCount++;
                }
            } else {
                //最后一个日期列
                const diffDay = dayCount - addAllTdCount;
                const td = document.createElement('td');
                if (diffDay > 1) td.colSpan = diffDay;
                td.innerHTML = `<div class="zl-schedule-thead-td">${i.getMonth() + 1}月${i.getDate()}日</div>`;
                tr.appendChild(td);
                break;
            }
        }
        thead.appendChild(tr);

        //创建空行
        this.#CreateRow(minDate, maxDate, tbody);

        //加载数据
        this.#SetDataToRow(minDate, maxDate, groupData, tbody);
    }

    /**
     * 创建空行
     * @param {Date} minDate 最小时间
     * @param {Date} maxDate 最大时间
     */
    #CreateRow(minDate, maxDate, tbody) {
        const tr = document.createElement('tr');
        for (let i = new Date(minDate); i <= new Date(maxDate); i.setDate(i.getDate() + 1)) {
            const td = document.createElement('td');
            td.setAttribute("data-date", `${i.getFullYear()}-${i.getMonth() + 1}-${i.getDate()}`);
            tr.appendChild(td);
        }
        tbody.appendChild(tr);
        return tr;
    }

    /**
     * 加载数据
     * @param {Array} groupData 分组数据
     * @param {HTMLElement} tbody 表格
     */

    #SetDataToRow(minDate, maxDate, groupData, tbody) {
        groupData.forEach(item => {
            const dataSDate = new Date(item[this.#option.prop.日程开始日期列]);
            const dataEDate = new Date(item[this.#option.prop.日程结束日期列]);
            const dataSCompare = `${dataSDate.getFullYear()}-${dataSDate.getMonth() + 1}-${dataSDate.getDate()}`;
            const dataECompare = `${dataEDate.getFullYear()}-${dataEDate.getMonth() + 1}-${dataEDate.getDate()}`;

            //从第一行开始判断表格中的列是否已经包含数据，并检查任务区间是否重叠，如果重叠，则新增一行
            const trs = tbody.querySelectorAll('tr');
            for (const tr of trs) {
                let allTdIsEmpty = true;    //所有查找的列都没有数据，表示区间没有重叠
                for (let i = new Date(dataSCompare); i <= new Date(dataECompare); i.setDate(i.getDate() + 1)) {
                    const findTd = tr.querySelector(`[data-date="${i.getFullYear()}-${i.getMonth() + 1}-${i.getDate()}"]`);
                    if (findTd) {
                        if (findTd.hasAttribute("data-plan")) {
                            allTdIsEmpty = false;
                            break;
                        }
                    } else {
                        allTdIsEmpty = false;
                        break;
                    }
                }
                if (allTdIsEmpty) {
                    //在此行添加任务数据
                    let index = 0;
                    //获取任务区间天数
                    const dayCount = (dataEDate - dataSDate) / (1000 * 60 * 60 * 24) + 1;
                    for (let i = new Date(dataSCompare); i <= new Date(dataECompare); i.setDate(i.getDate() + 1)) {
                        const findTd = tr.querySelector(`[data-date="${i.getFullYear()}-${i.getMonth() + 1}-${i.getDate()}"]`);
                        if (findTd) {
                            if (index == 0) {
                                const title = `${item[this.#option.prop.日程标题列]}\n${dataSDate.getMonth() + 1}/${dataSDate.getDate()} - ${dataEDate.getMonth() + 1}/${dataEDate.getDate()}`;
                                findTd.innerHTML = `<div class="zl-schedule-tbody-td-plan" title="${title}" data-id="${item.resource_detail_id}">
                                                            <div class="zl-schedule-tbody-td-title">${item[this.#option.prop.日程标题列]}</div>
                                                            <div class="zl-schedule-tbody-td-time">${dataSDate.getMonth() + 1}/${dataSDate.getDate()} - ${dataEDate.getMonth() + 1}/${dataEDate.getDate()}</div>
                                                        </div>`;
                                findTd.setAttribute("data-plan", "true");
                                findTd.setAttribute("colspan", dayCount);
                            } else {
                                findTd.remove();
                            }
                            index++;
                            this.#SetActiveTd(findTd, tbody);
                        }
                    }
                    break;
                } else {
                    //新增一行，并添加任务数据
                    const newTr = this.#CreateRow(minDate, maxDate, tbody);
                    let index = 0;
                    //获取任务区间天数
                    const dayCount = (dataEDate - dataSDate) / (1000 * 60 * 60 * 24) + 1;
                    for (let i = new Date(dataSCompare); i <= new Date(dataECompare); i.setDate(i.getDate() + 1)) {
                        const findTd = newTr.querySelector(`[data-date="${i.getFullYear()}-${i.getMonth() + 1}-${i.getDate()}"]`);
                        if (findTd) {
                            if (index == 0) {
                                const title = `${item[this.#option.prop.日程标题列]}\n${dataSDate.getMonth() + 1}/${dataSDate.getDate()} - ${dataEDate.getMonth() + 1}/${dataEDate.getDate()}`;
                                findTd.innerHTML = `<div class="zl-schedule-tbody-td-plan" title="${title}" data-id="${item.resource_detail_id}">
                                                            <div class="zl-schedule-tbody-td-title">${item[this.#option.prop.日程标题列]}</div>
                                                            <div class="zl-schedule-tbody-td-time">${dataSDate.getMonth() + 1}/${dataSDate.getDate()} - ${dataEDate.getMonth() + 1}/${dataEDate.getDate()}</div>
                                                        </div>`;
                                findTd.setAttribute("data-plan", "true");
                                findTd.setAttribute("colspan", dayCount);
                            } else {
                                findTd.remove();
                            }
                            index++;
                            this.#SetActiveTd(findTd, tbody);
                        }
                    }
                    break;
                }
            }
        });
    }

    /**
     * 设置选中列
     * @param {*} td 
     */
    #SetActiveTd(td) {
        const _this = this;
        td.onclick = function (e) {
            const activeDoms = _this.dataContainer.querySelectorAll(`.zl-schedule-tbody-td-plan-active`);
            for (const activeDom of activeDoms) {
                activeDom.classList.remove("zl-schedule-tbody-td-plan-active");
            }
            td.querySelector(".zl-schedule-tbody-td-plan").classList.add("zl-schedule-tbody-td-plan-active");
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
    }

    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-schedule', zlSchedule);
    }

}

//zlHtmlElement.zlCustomRegister('zl-schedule',
//    zlSchedule
//)