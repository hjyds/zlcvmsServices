import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsElement } from "/runtime/module/elementBase.js?v=[import-ver]";

export class zlDragdataform extends zlHrsElement {

    constructor() {
        super();
    }

    static links = {
        css: ["/runtime/module/zldragdataform/zldragdataform.css?v=[import-ver]"],
        js: [],
    }

    #columns = [];

    /**
     * 获取或设置数据源
     * @param {Array} columns 
     */
    set columns(columns) {
        this.#columns = columns;
        this.#InitDom();
    }

    /**
     * 设置数据
     * @param {Array} value 
     */
    set data(value) {
        this.#SetData(value);
    }

    /**
     * 获取数据
     * @returns {Array}
     */
    get data() {
        return this.#GetData();
    }

    /**
     * 初始化DOM元素
     */
    #InitDom() {
        this.innerHTML = "";
        this.$recordContainer = $(`<div class="zl-drag-data-form-record-container"></div>`);
        this.#columns.forEach(column => {
            const $recordRow = $(`<div class="zl-drag-data-form-record-row"></div>`);
            const $recordRowTitle = $(`<div class="zl-drag-data-form-record-row-title">${column.caption}</div>`);
            $recordRow.append($recordRowTitle);
            const $markContainer = $(`<div class="zl-drag-data-form-record-row-mark"></div>`)
            const dataType = column.dataType;
            const $mark = $(`<${dataType.DataUseTypeLable} type="${dataType.DataUseInputType}" class="Data" data-column-id="${column.dataField}"><${dataType.DataUseTypeLable}>`);
            $markContainer.append($mark);
            $recordRow.append($markContainer);
            this.$recordContainer.append($recordRow);
        });
        $(this).append(this.$recordContainer);

        // const $btnContainer = $(`<div class="zl-drag-data-form-btn-container"></div>`);
        // const $btnSave = $(`<button class="zl-btn zl-btn-primary zl-drag-data-form">保存</button>`);
        // const $btnCancel = $(`<button class="zl-btn zl-btn-secondary zl-drag-data-form">取消</button>`);
        // $btnContainer.append($btnSave);
        // $btnContainer.append($btnCancel);
        // $(this).append($btnContainer);
    }

    /**
     * 加载数据
     */
    #SetData(data) {
        for (let key in data) {
            const $findMark = this.$recordContainer.find(`.Data[data-column-id="${key}"]`);
            if ($findMark.length > 0) $findMark[0].value = data[key];
        }
    }

    /**
     * 获取数据
     */
    #GetData() {
        const data = {};
        this.$recordContainer.find(".Data").each((index, item) => {
            data[item.getAttribute("data-column-id")] = item.value;
        });
        if (!data.resource_detail_id) data.resource_detail_id = uuid();
        return data;
    }


    static {
        // 自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-dragdataform', zlDragdataform);
    }
}

//用于测试
//zlHtmlElement.zlCustomRegister('zl-dragdataform',
//    zlDragdataform
//)