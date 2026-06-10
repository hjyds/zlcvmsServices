//=====================================
//创 建 人：CQS
//创建时间：2025-02-28 10:16:31
//功能说明：容器部件
//=====================================
import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlDataElement, ElementFactory } from "/runtime/module/elementBase.js?v=[import-ver]";

export class zlContainer extends zlDataElement {

    constructor() {
        super();
    }

    static links = {
        css: ["/runtime/module/zlcontainer/zlcontainer.css?v=[import-ver]"],
        js: [],
    }

    #option = {
        useUdsCodeId: undefined, //使用的udsCodeId
        view: undefined, //视图
        viewShow: undefined, //视图展示
        onSelectDataChanged: undefined, //选择数据改变事件
        onLinkTrigger: undefined, //触发联动事件
        onDataLoaded: undefined, //数据加载完成事件
        useAsComponent: true, //是否以部件形式使用，作为部件使用时，不显示新增列按钮，不能粘贴数据的列表
        showName: true, //显示名称
        showToolBtn: true,//是否显示自定义操作
        data: [],   // 数据
    }

    /**
     * 设置选项
     * @param {Object} value
     */
    set option(value) {
        this.#option = { ...this.#option, ...value };
        this.#Init();
    }

    async SetOption(value) {
        this.#option = { ...this.#option, ...value };
        await this.#Init();
    }

    /**
     * 设置组件的数据。
     * 
     * @param {any} value - 要设置的数据值。
     * 
     * @throws {Error} 如果视图未启用，则不执行任何操作。
     * 
     * @description 
     * 当视图可用时，将传入的数据值赋给组件的内部选项和组件本身。
     * 如果组件存在，则更新其数据属性。
     */
    set data(value) {
        if (!this.#option.view) return;
        this.#option.data = value;
        if (this.component) {
            this.component.data = value;
        }
    }

    /**
     * 获取数据
     * @returns {Array}
     */
    get data() {
        return this.component.data;
    }

    /**
     * 设置视图
     * @param {object} value 视图对象
     */
    set View(value) {
        super.View = value;
        this.#option.view = value;
        if (value && value.ViewShows) {
            this.#option.viewShow = value.ViewShows.find(m => m.isMasterShow === true);
            if (this.#option.viewShow) {
                this.#option.prop = this.#option.viewShow.Prop;
            } else {
                if (value.ViewShows.length > 0) {
                    this.#option.viewShow = value.ViewShows[0];
                    this.#option.prop = this.#option.viewShow.Prop;
                } else {
                    this.innerHTML = '';
                    throw new Error("视图没有配置展现");
                }
            }
        } else {
            this.innerHTML = '';
            return;
        }
        this.#Init();
    }

    /**
     * 获取当前视图
     * @returns {object} 视图对象
     */
    get View() {
        return this.component.View;
    }


    AutoColumnWidth() {
        if (this.component && this.component.AutoColumnWidth) this.component.AutoColumnWidth();
    }

    /**
     * 设置选择数据变化回调
     *  @param {function} value 回调函数，回调函数带一个参数，参数为当前选择的数据
     */
    set onSelectDataChanged(value) {
        if (this.component) {
            this.component.onSelectDataChanged = value;
        } else {
            this.#option.onSelectDataChanged = value;
        }
    }

    /**
     * 设置数据加载完成回调
     *  @param {function} value 回调函数
     */
    set onDataLoaded(value) {
        if (this.component) {
            this.component.onDataLoaded = value;
        } else {
            this.#option.onDataLoaded = value;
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

    /**
     * 兼容单记录套在容器部件中使用时，获取待保存数据的方法
     * @returns 
     */
    GetSaveData() {
        if (this.component) {
            if (this.component.GetSaveData) {
                return this.component.GetSaveData();
            } else {
                return this.component.GetCurrentData();
            }
        }
    }

    GetCurrentData() {
        if (this.component) {
            return this.component.GetCurrentData();
        }
    }

    /**
     * 获取当前选择的数据，多选时会返回多行数据，单选时会返回一行数据
     * @returns {Array} 选择的数据（数组）
     */
    GetSelectData() {
        if (this.component.GetSelectData) {
            return this.component.GetSelectData();
        }
    }

    async #Init() {
        this.innerHTML = "";
        if (!this.#option.view) return;
        if (this.#option.viewShow.ViewShowType === "zl-multiview") {
            layer.alert("多视图展现不能嵌套在容器部件中使用，请单独使用多视图部件");
            return;
        }
        await ElementFactory.LoadCustomElement([
            this.#option.viewShow.ViewShowType
        ]);
        if (!this.#option.view || !this.#option.viewShow) return;
        this.component = document.createElement(this.#option.viewShow.ViewShowType);
        this.appendChild(this.component);
        this.component.ownerContextObj = this.ownerContextObj;
        const option = {
            view: this.#option.view,
            viewShow: this.#option.viewShow,
            prop: this.#option.viewShow.Prop,
            useAsComponent: this.#option.useAsComponent,   //是否以部件形式使用，作为部件使用时，不显示新增列按钮，不能粘贴数据的列表
            onSelectDataChanged: this.#option.onSelectDataChanged,
            onLinkTrigger: this.#option.onLinkTrigger,
            onDataLoaded: this.#option.onDataLoaded,
            data: this.#option.data ?? [],
            showName: this.#option.showName,
            showAllBtn: this.#option.showAllBtn,//作为部件使用时，显示“全部查看”按钮
            showToolBtn: this.#option.showToolBtn,//是否显示自定义操作
            isMobile: this.#option.isMobile ? this.#option.isMobile: this.ownerContextObj.Owner?._pageInfo?.ismobile , //是否是移动端表单
        }

        const udsCodeId = this.#option?.useUdsCodeId;
        if (udsCodeId)
            webapi.blockUseUdsCodeId = udsCodeId;
        this.component.option = option;
        if (udsCodeId)
            webapi.blockUseUdsCodeId = "";

        if (this.component?.RequestLinkData) {
            this.RequestLinkData = this.component.RequestLinkData;
        }
    }

    async TriggerAction(action, data) {
        if (this.component) this.component.TriggerAction(action, data);
    }


    static {
        //自动注册， 必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-container', zlContainer);
    }
}

////用于测试
//zlHtmlElement.zlCustomRegister('zl-container',
//    zlContainer
//)