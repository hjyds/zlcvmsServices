//=====================================
//创 建 人：CQS
//创建时间：2026-01-04 19:41:04
//功能说明：移动端步骤条组件
//=====================================
import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlDataElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { publicConstVar } from "/runtime/utils/resconstvar.js?v=[import-ver]"

export class zlMobileSteps extends zlDataElement {
    constructor() {
        super();
    }

    static links = {
        css: ["/runtime/module/zlmobilesteps/zlmobilesteps.css?v=[import-ver]"],
        js: [],
    }

    #option = {
        view: undefined, //视图
        viewShow: undefined, //视图展示
        data: [],   // 数据
        onLinkTrigger: undefined,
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
        this.#option.data = value;
        this.#BindData();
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
        return this.#option.view;
    }

    get ResourceView() {
        return this.#option.view;
    }

    GetCurrentData() {

    }

    /**
     * 获取资源编辑权限
     * @returns {boolean} 返回当前权限状态
     * @description 获取当前对象的权限状态值
     */
    GetPowerState() {
        return this.#option.view.authority_type;
    }

    #Init() {
        this.innerHTML = ``;
        this.container = document.createElement('div');
        this.container.classList.add('zl-mobilesteps-container');
        this.appendChild(this.container);
        if (this.#option.data && this.#option.data.length > 0) {
            this.#BindData();
        }
    }

    /**
     * 绑定数据
     */
    #BindData() {
        if (this.#option.prop.移动端步骤_排序列 && this.#option.data) {
            this.SortDataByView(this.#option.data, this.#option.view);
        }
        const findTitleColumn = this.#option.view.view_columns.find(m => m.owner_resource_type_rel_id === this.#option.prop.移动端步骤_标题列);
        const findDescColumn = this.#option.view.view_columns.find(m => m.owner_resource_type_rel_id === this.#option.prop.移动端步骤_描述列);
        let html = `<ul class="weui-steps zl-mobilesteps-ul ${this.#option.prop.移动端步骤_横向布局 ? "weui-steps_horizonal" : "weui-steps_vertical"}">`;
        this.#option.data.forEach(oneData => {
            const titleText = this.GetShowTextFormData({
                owner_resource_type_rel_id: this.#option.prop.移动端步骤_标题列,
                data: oneData,
            }) ?? "";
            const descText = this.GetShowTextFormData({
                owner_resource_type_rel_id: this.#option.prop.移动端步骤_描述列,
                data: oneData,
            }) ?? "";
            html += `
                <li class="weui-steps__item${oneData[this.#option.prop.移动端步骤_状态列] ? " weui-steps__item_success" : ""}">
                    <div class="weui-steps__item__inner">
                        <strong class="weui-steps__item__title">${titleText}</strong>
                        <span class="weui-steps__item__desc">${descText}</span>
                    </div>
                </li>
            `;
        });
        html += `</ul>`;

        this.container.innerHTML = html;
    }


    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-mobilesteps', zlMobileSteps);
    }

}