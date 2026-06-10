import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsElement } from "/runtime/module/elementBase.js?v=[import-ver]";

export class zlDrawlist extends zlHrsElement {

    constructor() {
        super();
    }

    static links = {
        css: ["/runtime/module/zldrawList/zldrawList.css?v=[import-ver]"],
        js: [],
    }

    #view;
    #showData = [];
    #option = {
        resourceTypeId: "",
        viewId: "",
        oneViewChange: undefined
    }

    /**
     * 设置选项
     * @param {Object} value
     */
    set option(value) {
        this.#option = { ...this.#option, ...value };
        this.#Init();
    }

    /**
     * 获取选择的视图ID
     */
    get viewId() {
        return this.#option.viewId;
    }

    #Init() {
        const container = document.createElement('div');
        container.classList.add('zl-drawlist-container');
        this.appendChild(container);

        ////视图选择器
        //if (!this.#option.viewId) {
        const viewListContainer = document.createElement('div');
        viewListContainer.classList.add('zl-drawlist-view-list-container');
        container.appendChild(viewListContainer);

        const viewListTitle = document.createElement('div');
        viewListTitle.classList.add('zl-drawlist-view-list-title');
        viewListTitle.innerText = "视图列表";
        viewListContainer.appendChild(viewListTitle);

        this.viewList = document.createElement("zl-select");
        viewListContainer.appendChild(this.viewList);
        //}

        const dataListContainer = document.createElement('div');
        dataListContainer.classList.add('zl-drawlist-data-list-container');
        container.appendChild(dataListContainer);

        this.dataList = document.createElement("zl-qmlist");
        dataListContainer.appendChild(this.dataList);

        //有视图ID时，不去查询视图列表
        //if (!this.#option.viewId) {
        this.#GetResViewsByResTypeId();
        //} else {
        //    this.#GetResourceDetailAndViewByViewIdAndShowId(this.#option.viewId);
        //}
    }

    /**
     * 根据资源类型ID获取视图列表
     */
    #GetResViewsByResTypeId() {
        const _this = this;
        const viewList = webapi.GetResViewsByResTypeId(this.#option.resourceTypeId, this.AllowSwitchDomain);
        if (!viewList || viewList.length == 0) {
            layer.alert("当前资源没有设置视图，请检查");
            return;
        }
        const optionValue = [];
        viewList.forEach(view => {
            optionValue.push(
                {
                    id: view.view_id,
                    name: view.view_name
                }
            )
        });
        this.viewList.option_value(optionValue);
        this.viewList.onchange = function (e) {
            const viewId = this.value;
            _this.#GetResourceDetailAndViewByViewIdAndShowId(viewId);
            if (_this.#option.oneViewChange) {
                _this.#option.viewId = viewId;
                _this.#option.oneViewChange(viewId);
            }
        }
        if (this.#option.viewId) {
            const viewId = this.#option.viewId;
            _this.viewList.value = _this.#option.viewId;
            _this.#GetResourceDetailAndViewByViewIdAndShowId(viewId);
            if (_this.#option.oneViewChange) {
                _this.#option.viewId = viewId;
                _this.#option.oneViewChange(viewId);
            }
        }
    }

    /**
     * 获取视图的展现类型
     * @param {string} viewId 视图Id
     * @returns 
     */
    #GetResourceDetailAndViewByViewIdAndShowId(viewId) {
        let result = hrsGet('/api/FormalResourceDetail/GetResourceDetailAndViewByViewIdAndShowId?viewId=' + viewId, '', {
            udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
        });
        if (result.Success == false) {
            layer.alert(result.Msg);
            return;
        } else {
            this.#view = result.Data.View;
            this.#showData = result.Data.Data;
            const ViewShows = this.#view.ViewShows ?? [];
            const findViewShow = ViewShows.find(m => m.ViewShowType == "zl-qmlist");
            if (!findViewShow) {
                layer.alert("对应视图中没有找到列表展现");
                return;
            }
            if (findViewShow) {
                const prop = findViewShow.Prop;
                if (prop) {
                    const option = {
                        view: this.#view,
                        viewShow: findViewShow,
                        editInTable: prop.表内编辑,
                        rowAlternationEnabled: prop.表格渐变行,
                        allowColumnDragging: prop.分组方式,
                        groupColumn: prop.分组列,
                        search: prop.是否搜索,
                        noDataText: prop.无数据文本,
                        virtualScroll: prop.虚拟加载,
                        multipleSelection: prop.允许多选,
                        export: prop.允许下载,
                        data: this.#showData,   //数据
                        useAsComponent: true,   //是否以部件形式使用，作为部件使用时，不显示新增列按钮，不能粘贴数据的列表
                        showName: false
                    }
                    this.dataList.option = option;
                }
            }
        };
    }

    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-drawlist', zlDrawlist);
    }
}

//zlHtmlElement.zlCustomRegister('zl-drawlist',
//    zlDrawlist  
//)