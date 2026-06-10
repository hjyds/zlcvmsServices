import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsElement } from "/runtime/module/elementBase.js?v=[import-ver]";

export class zlUrlSetting extends zlHrsElement {
    constructor() {
        super();
    }

    contianer = null;

    connectedCallback() {
        this.contianer = $(`<div class="zl-url-content" style="height: 100%">
                <div class="url-table"></div>
            </div>`);
        this.#InitTable();
        $(this).append(this.contianer);
    }

    set value(obj) {
        if (!obj) {
            return;
        }
        this.$tableInstance.option("dataSource", [...obj]);
    }

    get value() {
        return this.$tableInstance.option("dataSource");
    }

    #InitTable() {
        let $tableEle = this.contianer.find(".url-table");
        let columns = [
            {
                //dataField: "name",//字段
                dataField: "parameterName",//字段
                caption: "参数名称",//显示字段
                // width: 200,
                alignment: 'left',
                allowEditing: true,//不允许编辑
                allowResizing: false,//允许字段宽度调整大小

            }, {
                //dataField: "name",//字段
                dataField: "defaultValue",//字段
                caption: "默认值",//显示字段
                // width: 200,
                alignment: 'left',
                allowEditing: true,//不允许编辑
                allowResizing: false,//允许字段宽度调整大小

            }, {
                //dataField: "name",//字段
                dataField: "parameterDescribe",//字段
                caption: "参数描述",//显示字段
                // width: 200,
                alignment: 'left',
                allowEditing: true,//不允许编辑
                allowResizing: false,//允许字段宽度调整大小

            }
        ]
        let option = {
            dataSource: [],
            columns,
            editing: {
                allowUpdating: true,
                allowDeleting: true,
                allowAdding: true,
                mode: "cell"
            },
            selection: {
                mode: "single",
            },
            keyExpr: "Id",
            //列拖动
            allowColumnReordering: true,
            //列自动宽度
            columnAutoWidth: true,
            //列调整宽度 --- 必须 列自动宽度 生效
            allowColumnResizing: true,
            //高度
            height: "100%",
            //无数据提示文本
            noDataText: "没有任何数据",
            hoverStateEnabled: true,
            //显示表格边框
            showBorders: true,
        }

        this.$tableInstance = $tableEle
            .dxDataGrid(option)
            .dxDataGrid("instance");
    }

    static {
        zlHtmlElement.zlCustomRegister("zl-urlsetting", zlUrlSetting);
    }
}