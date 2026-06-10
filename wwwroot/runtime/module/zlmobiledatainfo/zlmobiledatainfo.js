//=====================================
//创 建 人：CQS
//创建时间：2026-03-12 14:22:42
//功能说明：移动端资源明细展示部件
//=====================================
import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsElement, ElementFactory } from "/runtime/module/elementBase.js?v=[import-ver]";
import { publicConstVar } from "/runtime/utils/resconstvar.js?v=[import-ver]"

export class zlMobileDataInfo extends zlHrsElement {
    constructor() {
        super();
    }

    static links = {
        css: ["/runtime/module/zlmobiledatainfo/zlmobiledatainfo.css?v=[import-ver]"],
        js: [],
    }


    #view = undefined; //视图
    #showData = []; //视图展现数据
    #viewShowComponent = []; //已经加载的组件信息


    #option = {
        resource_type_id: "",
        view_id: "",
        view_display_id: "",
        detailId: "",
        udsCode: "",
        TriggerAction: undefined //自定义操作过程回调函数
    }

    /**
     * 设置option
     * @param {object} value
     */
    set option(value) {
        this.#option = { ...this.#option, ...value };
        this.#Init();
    }



    /**
     * 获取视图的展现类型
     * @param {string} viewId 视图Id
     * @returns 
     */
    async #Init() {
        this.container = document.createElement('div');
        this.container.classList.add('zl-mobiledatainfo-container');
        this.appendChild(this.container);
        this.#GetResourceDetailAndViewByViewIdAndShowId();
    }

    /**
     * 获取视图的展现类型
     * @param {string} viewId 视图Id
     * @returns 
     */
    async #GetResourceDetailAndViewByViewIdAndShowId() {
        let url = `/api/FormalResourceView/GetResourceViewDataForSetUp?resViewId=${this.#option.view_id}`;
        let result = await asyncHrsGet(url, '', {
            udsCode: this.#option.udsCode ? this.#option.udsCode : ((this.AllowSwitchDomain) ? webapi.sysSwitchUds : null),
        });
        if (result.Success == false) {
            if (result.Msg !== "abort") zlHint.ShowError("获取视图配置信息失败", '/api/FormalResourceDetail/GetResourceDetailAndViewByViewIdAndShowId', `resId=${this.#option.resource_type_id}`, new Error(result.Msg));
            return;
        } else {
            if (!document.contains(this.container)) return;

            this.#view = result.Data;
            this.#ShowViewShow();
        };
    }

    /**
     * 展现视图展现
     * @returns 
     */
    async #ShowViewShow() {
        if (!this.#view || !this.#view.ViewShows || this.#view.ViewShows.length == 0) {
            layer.msg("没有设置展现");
            return;
        }

        let viewShowInfo;
        if (!this.#option.view_display_id || !this.#view.ViewShows.find(m => m.ViewShowId == this.#option.view_display_id)) {
            //传入的展现不在当前展现列表中时，默认展示第一个展现
            viewShowInfo = this.#view.ViewShows.find(m => m.isMasterShow == true);
            if (!viewShowInfo) {
                viewShowInfo = this.#view.ViewShows[0];
            }
        } else {
            viewShowInfo = this.#view.ViewShows.find(m => m.ViewShowId == this.#option.view_display_id);
        }

        //注册组件
        await ElementFactory.LoadCustomElement([
            viewShowInfo.ViewShowType
        ]);

        const viewShowListContainer = document.createElement("div");
        viewShowListContainer.classList.add("zl-mobiledatainfo-content");
        viewShowListContainer.setAttribute("view-show-id", this.#option.view_display_id);
        this.container.appendChild(viewShowListContainer);
        viewShowListContainer.innerHTML = `<${viewShowInfo.ViewShowType} view-show-id="${this.#option.view_display_id}"></${viewShowInfo.ViewShowType}>`;
        const component = viewShowListContainer.firstElementChild;

        const option = {
            view: this.#view,
            viewShow: viewShowInfo,
            prop: viewShowInfo.Prop ?? {},
            data: this.#option.data,   //数据
            isMobile: true,
        }
        component.option = option;
        if (this.#option.TriggerAction) {
            component.TriggerAction = this.#option.TriggerAction;
        }
    }

    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-mobiledatainfo', zlMobileDataInfo);
    }
}