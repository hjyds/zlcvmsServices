/* eslint-disable */

import { BaseComponent, DataComponent, ViewDisplayComponent } from "/runtime/component/baseComponent.js?v=[import-ver]";
import { ResourceApi } from "/runtime/api/hrsqmapi.js?v=[import-ver]";
import { zlQmlist } from "/runtime/module/zlqmlist/zlqmlist.js?v=[import-ver]";



export class DataView extends ViewDisplayComponent {

    LinkType = 3;//联动类型 0-不支持，1-双向支持，2-发起，3-接受

    //配置组件的基本依赖
    static baseDependencies = [
        "/runtime/component/dataview/index.css?v=[import-ver]"
    ];
    //配置组件进入设计状态使的依赖
    static designDependencies = [];


    /**默认属性 */
    static _propertiesDefault = {

    };

    static _propertiesDesInfo = [
        {
            name: "showTable",
            alias: "显示表",
            group: "数据",
            editType: {
                name: "选项",
                data: [
                    {
                        id: "resource_detail_list",
                        name: "资源明细"
                    }, {
                        id: "resource_detail_rel",
                        name: "资源明细关系"
                    }
                ],
                valueExpr: "id",
                displayExpr: "name"
            },
            readonly: false,
            defaultValue: (prop) => {
                prop.SetValue("showTable", "resource_detail_list")
                return "resource_detail_list";
            }
        }
    ];

    constructor(options) {
        super(options);
    }

    get Resource() {
        return { ViewId: "123" }
    }

    GetCurrentData() {
    }

    async LinkRefresh(field, value, option, linkConditionType) {
        this.#CreateTable(value);
    }

    /**
     * 获取资源编辑权限
     * @returns {boolean} 返回当前权限状态
     * @description 获取当前对象的权限状态值
     */
    GetPowerState() {
    }

    Dispose() {
        super.Dispose();
    }

    /**渲染事件（执行html渲染） */
    Render() {
        super.Render();
        this.Container.innerHTML = "";
    }


    /**
     * 设计态选择视图变化
     * @param {*} option 
     */
    PropertyChange(modifyProps, sourceProps) {
        super.PropertyChange(modifyProps, sourceProps);
        this.Render();
    }

    GetLinkFields() {
        return [{ field: "resource_detail_id", fieldName: "资源明细ID" }]
    }

    /**
     * 获取数据
     * @param {*} data 数据
     */
    LoadData(data) {

    }

    #CreateTable(resource_detail_id) {
        this.Container.innerHTML = "";
        if (!resource_detail_id) return;
        const showData = this.#GetResourceDetailTableData(resource_detail_id);
        if (!showData || showData.length == 0) {
            this.Container.innerHTML = "没有需要展示的数据";
            return;
        }

        const columnWidth = this.#CalculateColumnWidth(showData);

        const tableContainer = document.createElement("div");
        tableContainer.classList.add("zl-dataview-table-container");
        this.Container.appendChild(tableContainer);

        this.table = document.createElement("table");
        this.table.classList.add("zl-dataview-table");
        tableContainer.appendChild(this.table);

        //创建colgroup
        const colgroup = document.createElement("colgroup");
        this.table.appendChild(colgroup);

        //创建表头
        const thead = document.createElement("thead");
        this.table.appendChild(thead);
        const headData = showData[0];
        const tr = document.createElement("tr");
        thead.appendChild(tr);
        for (const key in headData) {
            const td = document.createElement("td");
            td.innerText = key;
            tr.appendChild(td);

            const col = document.createElement("col");
            col.setAttribute("name", key);
            col.style.width = columnWidth[key] + "px";
            colgroup.appendChild(col);
        }

        //创建表体
        const tbody = document.createElement("tbody");
        this.table.appendChild(tbody);
        showData.forEach(oneData => {
            const tr = document.createElement("tr");
            tbody.appendChild(tr);
            for (const key in oneData) {
                const td = document.createElement("td");
                td.innerText = oneData[key];
                tr.appendChild(td);
            }
        });
    }


    #GetResourceDetailTableData(resource_detail_id) {
        const showTable = this.Properties.GetValue("showTable");
        let result = hrsGet(`/api/FormalResourceDetail/GetResourceDetailTableData?tableName=${showTable}&resDetailId=${resource_detail_id}`, '');
        if (result.Success == false) {
            layer.alert(result.Msg);
            return;
        } else {
            let rsData = result.Data;
            return rsData;
        };
    }

    #CalculateColumnWidth(showData) {
        const columnWidth = {};
        const containerWidth = this.Container.clientWidth;
        const getWidthDiv = document.createElement("div");
        getWidthDiv.classList.add("zl-dataview-get-width-div");
        document.body.appendChild(getWidthDiv);
        showData.forEach(oneData => {
            for (const key in oneData) {
                getWidthDiv.innerText = oneData[key];
                let width = getWidthDiv.clientWidth;
                if (width > containerWidth) {
                    width = containerWidth / 3;
                }
                if (!columnWidth[key] || columnWidth[key] < width) {
                    columnWidth[key] = width;
                }
            }
        });
        return columnWidth;
    }

    VisibilityChanged(val) {
        super.VisibilityChanged(val);

        if (val) {

        }
    }

}
