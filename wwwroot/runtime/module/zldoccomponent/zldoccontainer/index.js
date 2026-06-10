import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { zlContainer } from "/runtime/module/zlcontainer/zlcontainer.js?v=[import-ver]"
import { HrsResource } from "/runtime/utils/hrsresource.js?v=[import-ver]";

export class zlDocContainer extends zlHrsElement {


    static links = {
        css: [],
        js: [],
    }

    static props = {
        restypeid: "",
        resviewid: "",
        resdisplayid: "",
        designstate: "0",
    }

    #resource;

    get Resource() {
        return this.#resource;
    }

    constructor() {
        super();

        //ElementFactory.LoadCustomElement(["zl-container"]);

        this.#resource = new HrsResource(this);
    }

    /**
         * 获取资源编辑权限
         * @returns {boolean} 返回当前权限状态
         * @description 获取当前对象的权限状态值
         */
    GetPowerState() {
        return this.#resource?.ViewInfo?.authority_type;
    }

    GetCurrentData() {
        return this.component.GetCurrentData();
    }

    Render(event) {
        super.Render(event);

        if (this.isRender) {
            if (event.isPropMatch("onlyread")) {
                //...
            }
            return;
        }
    }

    #match;

    #isLoad;
    #isReload;
    #visibleState;
    #readonly = false;

    IntersectionObserverChanged(state) {
        this.#visibleState = state;

        //只有配置了联动匹配后，才进行数据加载
        if (state && !this.#isLoad && (this.#match || this.designstate == "1")) {
            this.#loadContent(this.#match);
        }
        else if (state && this.#isReload) {
            this.#refreshViewData();
        }
    }

    async #loadContent(match) {
        this.#isLoad = true;

        await this.#initView();

        this.Container.innerHTML = "";
        this.component = document.createElement("zl-container");
        this.Container.appendChild(this.component);

        this.#initDataContainer(this.#resource?.ViewInfo, match);

        this.component.ownerContextObj = this;
        this.#isReload = false;
    }

    //获取联动数据
    GetParentLinkData() {
        let data = {
            key: this.#match.relId,
            value: this.#match.val
        };

        return [data];
    }

    async #initDataContainer(view, match) {
        if (!view) return;

        const ViewShows = view.ViewShows;
        if (ViewShows.length > 0) {
            const findShow = ViewShows.find(m => m.ViewShowId === this.#resource.DisplayId);
            if (findShow) {
                const prop = findShow.Prop;

                let matchs = [];
                if (match) matchs.push(match);
                let curBindData = await this.#resource.GetResourceDataAsync(matchs, false);

                const option = {
                    view: this.#resource.ViewInfo,
                    viewShow: findShow,    //展现
                    ownerContextObj: this,
                    prop: prop,    //展现属性
                    data: curBindData ?? [],
                    showName: true, //是否显示名称
                    showToolBtn: !this.#readonly//只读时不显示工具按钮
                    //onLinkTrigger: function (selectedItems) {
                    //    //触发联动
                    //    _this.LinkTrigger(selectedItems);
                    //}
                }
                this.component.option = option;
            }
        }
    }

    async #refreshViewData() {
        if (this.#resource?.ViewInfo) {
            let curBindData = await this.#resource.GetResourceDataAsync([this.#match], false);
            this.component.data = curBindData;
        }
        else {
            this.component.data = [];
            zlHint.Error("视图信息无效...");
        }

        this.#isReload = false;
    }

    async ReloadData(fieldId, value, readonly) {
        this.#match = {
            "relId": fieldId,
            "compare": "=",
            "val": value
        }
        this.#readonly = readonly;
        this.#isReload = true;

        if (!this.#visibleState) return;//组件处于不可见时，不加载数据

        if (!this.#isLoad) {
            this.#loadContent(this.#match);
        }
        else {
            this.#refreshViewData();
        }
    }

    async TriggerAction(action, data) {
        this.component.TriggerAction(action, data);
    }

    async #initView() {
        this.#resource.TypeId = this.restypeid;
        this.#resource.ViewId = this.resviewid;
        this.#resource.DisplayId = this.resdisplayid;

        await this.#resource.Init();
    }

    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-doccontainer', zlDocContainer);
    }
}
//用于测试
//zlHtmlElement.zlCustomRegister('zl-doccontainer', zlDocContainer);