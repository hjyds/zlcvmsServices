import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsElement, ElementFactory } from "/runtime/module/elementBase.js?v=[import-ver]";

export class zlRightpagesingle extends zlHrsElement {

    constructor() {
        super();
    }

    static links = {
        css: ["/runtime/module/zlrightpagesingle/zlrightpagesingle.css?v=[import-ver]"],
        js: [],
    }

    #view = undefined; //视图
    #showData = []; //视图展现数据

    #option = {
        resource_type_id: "", // 资源类型ID
        view_id: "", // 视图ID
        view_display_id: "", // 视图展现ID
        detail_id: "", // 详情ID
        useAsComponent: false,
    }

    /**
     * 设置option
     * @param {object} value
     */
    set option(value) {
        this.#option = {
            ...this.#option,
            ...value
        };
        this.#Init();
    }

    /**
     * 获取配置信息
     */
    get option() {
        return this.#option;
    }

    connectedCallback() {
        this.container = document.createElement('div');
        this.container.className = 'zl-rightpage-container';
        this.insertBefore(this.container, this.firstChild);
        this.container.innerHTML = `<div class="zl-rightpage-view-show-list-container"></div>`;
    }

    async #Init() {
        await ElementFactory.LoadCustomElement([
            "zl-tab",
            "zl-qmlist",
            "zl-calendar",
            "zl-schedule",
            "zl-gantt",
            "zl-pivotlist",
            "zl-aichat",
            "zl-treelist"
        ]);
        await this.#GetViewInfo();
        await this.#GetDetailData();
        this.#LoadView();
    }

    #LoadView() {
        let { ViewShows } = this.#view;
        let { view_display_id } = this.#option;
        if (ViewShows && ViewShows.length === 0) return layer.msg("未获取到展现信息");
        let findShowInfo = ViewShows.find(a => a.ViewShowId === view_display_id);
        if (!findShowInfo) return layer.msg("未获取到展现信息");
        this.#ShowDataList(findShowInfo)
    }

    /**
    * 获取视图配置信息
    * @param {*} viewId 视图Id
    * @param {*} showId 展现Id
    * @returns 
    */
    async #GetViewInfo() {
        let viewId = this.#option.view_id;
        let showId = this.#option.view_display_id;
        if (!viewId) return;
        let result = await asyncHrsGet(`/api/FormalResourceView/GetResourceViewDataForSetUp?resViewId=${viewId}&showId=${showId}`, '', {
            udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
        });
        if (result.Success == false) {
            zlHint.ShowError("获取视图配置信息失败", '/api/FormalResourceView/GetResourceViewDataForSetUp', `viewId=${viewId}&showId=${showId}`, new Error(result.Msg));
            return;
        } else {
            this.#view = result.Data;
        };
    }

    async #GetDetailData() {
        let { resource_type_id, view_id, detail_id } = this.#option
        let para = {
            "resTypeId": resource_type_id,
            "viewId": view_id,
            "row": 0,
            "source": "资源类型",
        }
        if (detail_id) {
            para["matching"] = [
                {
                    "relId": "resource_detail_id",
                    "compare": "=",
                    "val": detail_id
                }
            ]
        }
        let result = await asyncHrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify(para), "", {
            udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
        });
        if (result.Success == false) {
            zlHint.ShowError("获取资源详情失败", '/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify(para), new Error(result.Msg));
            return;
        } else {
            this.#showData = result.Data;
        }
    }

    /**
     * 显示数据
     * @param {Array} data 
     */
    #ShowDataList(viewShow) {
        const _this = this;
        let viewShowListContainer = this.container.querySelector(".zl-rightpage-view-show-list-container");
        if (viewShowListContainer) {
            viewShowListContainer.innerHTML = `<${viewShow.ViewShowType} view-show-id="${this.#option.view_display_id}"></${viewShow.ViewShowType}>`;
            const component = viewShowListContainer.firstElementChild;
            if (component) {
                const option = {
                    view: this.#view,
                    viewShow: viewShow,
                    prop: viewShow.Prop,
                    data: this.#showData,   //数据
                    useAsComponent: this.#option.useAsComponent ?? false,   //是否以部件形式使用，作为部件使用时，不显示新增列按钮，不能粘贴数据的列表
                }
                component.option = option;
            }
        }
    }

    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-rightpagesingle', zlRightpagesingle);
    }
}

//zlHtmlElement.zlCustomRegister('zl-rightpagesingle',
//    zlRightpagesingle
//)