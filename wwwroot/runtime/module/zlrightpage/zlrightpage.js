import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsElement, ElementFactory } from "/runtime/module/elementBase.js?v=[import-ver]";
import { publicConstVar } from "/runtime/utils/resconstvar.js?v=[import-ver]"

export class zlRightpage extends zlHrsElement {

    constructor() {
        super();
    }

    static links = {
        css: ["/runtime/module/zlrightpage/zlrightpage.css?v=[import-ver]"],
        js: [],
    }

    #view = undefined; //视图
    #showData = []; //视图展现数据
    #tabChange = undefined;
    #filterData = undefined; //视图展现组件
    #viewShowComponent = []; //已经加载的组件信息


    #option = {
        resource_type_id: "",
        view_id: "",
        view_display_id: "",
        detailId: "",
        useAsComponent: false,
        editPermission: false,
        editDataPower: false,
        udsCode: ""
    }

    /**
     * 设置option
     * @param {object} value
     */
    set option(value) {
        this.#option = value;
        this.#Init();
    }

    /**
     * 获取配置信息
     */
    get option() {
        return this.#option;
    }

    /**
     * 设置切换标签的回调，包括切换视图和展现
     * @param {function} value
     */
    set tabChange(value) {
        this.#tabChange = value;
    }

    connectedCallback() {
        this.container = document.createElement('div');
        this.container.className = 'zl-rightpage-container';
        this.insertBefore(this.container, this.firstChild);
        this.container.innerHTML = `
                <zl-tab class="zl-rightpage-view-show-list"></zl-tab>
            `;
    }

    async #Init() {
        //注册zl-tab组件
        await ElementFactory.LoadCustomElement([
            "zl-tab"
        ]);
        await this.#GetResourceDetailAndViewByViewIdAndShowId();
    }

    /**
     * 获取视图的展现类型
     * @param {string} viewId 视图Id
     * @returns 
     */
    async #GetResourceDetailAndViewByViewIdAndShowId() {
        let url = `/api/FormalResourceDetail/GetResourceDetailAndViewByViewIdAndShowId?resId=${this.#option.resource_type_id}`;
        if (this.#option.view_id) {
            url += `&viewId=${this.#option.view_id}`
        }
        if (this.#option.detailId) {
            url += `&detailId=${this.#option.detailId}`
        }
        let result = await asyncHrsGet(url, '', {
            udsCode: this.#option.udsCode ? this.#option.udsCode : ((this.AllowSwitchDomain) ? webapi.sysSwitchUds : null),
        });
        if (result.Success == false) {
            if (result.Msg !== "abort") zlHint.ShowError("获取视图配置信息失败", '/api/FormalResourceDetail/GetResourceDetailAndViewByViewIdAndShowId', `resId=${this.#option.resource_type_id}`, new Error(result.Msg));
            return;
        } else {
            if (!document.contains(this.container)) return;

            this.#view = result.Data.View;
            this.#showData = result.Data.Data ?? [];
            //处理没有资源明细的情况
            this.#showData.forEach(oneData => {
                //只有外部查询的SQL数据才补充资源明细ID
                if (!oneData.resource_detail_id && this.#option.view.resource_category_id && this.#option.view.resource_category_id === publicConstVar.其他.SQL查询数据) {
                    oneData.resource_detail_id = uuid();
                }
            });
            this.#GetViewShowList(this.#view);
        };
    }

    /**
    * 获取视图的展现类型
    * @param {*} view 
    */
    #GetViewShowList(view) {
        //主展现
        let viewShows = view.ViewShows;
        if (!viewShows || viewShows.length == 0) {
            layer.msg("没有设置展现");
            return;
        }

        viewShows.forEach(item => {
            item.id = item.ViewShowId;
            item.name = item.ViewShowName;
        });

        //获取主展现
        if (!this.#option.view_display_id || !viewShows.find(m => m.ViewShowId == this.#option.view_display_id)) {
            //传入的展现不在当前展现列表中时，默认展示第一个展现
            const masterShow = viewShows.find(m => m.isMasterShow == true);
            if (masterShow) {
                this.#option.view_display_id = masterShow.ViewShowId;
            } else {
                this.#option.view_display_id = viewShows[0].ViewShowId;
            }
        }

        let viewShowList = this.container.querySelector(".zl-rightpage-view-show-list");
        if (viewShowList) {
            const findTab = viewShowList.querySelector(`.zl-tab-container`);
            if (viewShows.length == 1) {
                findTab.classList.remove("zl-tab-container-flex");
                findTab.classList.add("zl-tab-container-hidden");
            } else {
                findTab.classList.remove("zl-tab-container-hidden");
                findTab.classList.add("zl-tab-container-flex");
            }
            viewShowList.data = viewShows;
            if (this.#option.view_display_id) {
                this.#SetViewShowListActiveItem(this.#option.view_display_id);
                if (this.#tabChange) {
                    this.#tabChange(this.#option);
                }
            }
        }
    }

    /**
     * 设置视图展现列表激活的item
     * @param {string} id 
     */
    #SetViewShowListActiveItem(id) {
        let viewShowList = this.container.querySelector(".zl-rightpage-view-show-list");
        if (viewShowList) {
            viewShowList.activeItem = id;
        }
        viewShowList.onSelectItem = (item) => {
            this.#option.view_display_id = item.id;
            this.#ShowDataList(item);
        }
    }

    /**
     * 显示数据
     * @param {Array} data 
     */
    async #ShowDataList(viewShow) {
        const _this = this;
        const tab = this.container.querySelector(".zl-rightpage-view-show-list");
        this.#viewShowComponent.forEach(viewShowComponent => {
            if (viewShowComponent.viewShowId !== this.#option.view_display_id) {
                $(viewShowComponent.container).hide();
            } else {
                $(viewShowComponent.container).show();
            }
        });
        const findShowComponent = this.#viewShowComponent.find(m => m.viewShowId == this.#option.view_display_id);   //避免重复加载
        if (!findShowComponent || _this.refreshTab == true) {
            _this.refreshTab = false;
            let viewShowListContainer;
            //强制刷新时，如果已经有容器，则清空容器，重新加载组件
            if (findShowComponent && findShowComponent.container) {
                viewShowListContainer = findShowComponent.container;
                viewShowListContainer.innerHTML = "";
            } else {
                viewShowListContainer = document.createElement("div");
                viewShowListContainer.classList.add("zl-rightpage-view-show-list-container");
                viewShowListContainer.setAttribute("view-show-id", this.#option.view_display_id);
                tab.appendChild(viewShowListContainer);
            }
            //注册组件
            await ElementFactory.LoadCustomElement([
                viewShow.ViewShowType
            ]);
            viewShowListContainer.innerHTML = `<${viewShow.ViewShowType} view-show-id="${this.#option.view_display_id}"></${viewShow.ViewShowType}>`;
            const component = viewShowListContainer.firstElementChild;
            this.#viewShowComponent.push({
                container: viewShowListContainer,
                component: component,
                viewShowId: this.#option.view_display_id
            })
            if (component) {
                //资源编辑权限
                const option = {
                    view: this.#view,
                    viewShow: viewShow,
                    prop: viewShow.Prop ?? {},
                    data: this.#filterData ?? this.#showData,   //数据
                    editPermission: this.#option.editPermission,//表格管理全权限
                    editDataPower: this.#option.editDataPower,//数据编辑权限
                    useAsComponent: this.#option.useAsComponent ?? false,   //是否以部件形式使用，作为部件使用时，不显示新增列按钮，不能粘贴数据的列表
                    onColumnChange: function () {
                        _this.refreshTab = true;
                        _this.#GetResourceDetailAndViewByViewIdAndShowId();
                    },
                    onHeaderFilter: function (elementObj, data) {
                        _this.#filterData = data;
                        const viewShowId = elementObj.getAttribute("view-show-id");
                        _this.#viewShowComponent.forEach(item => {
                            if (item.viewShowId !== viewShowId) {
                                item.component.data = data;
                            }
                        });
                    },
                    onDataChanged: function (elementObj, data) {
                        //数据发生变化时，同步道其他展现中
                        const viewShowId = elementObj.getAttribute("view-show-id");
                        _this.#viewShowComponent.forEach(item => {
                            if (item.viewShowId !== viewShowId) {
                                item.component.data = data;
                            }
                        });
                    }
                }
                component.option = option;
            }
        }
    }

    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-rightpage', zlRightpage);
    }
}

//zlHtmlElement.zlCustomRegister('zl-rightpage',
//    zlRightpage
//)