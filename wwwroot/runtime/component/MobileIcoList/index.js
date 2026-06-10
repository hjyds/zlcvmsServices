//=====================================
//创 建 人：CQS
//创建时间：2026-03-05 10:28:58
//功能说明：移动端图标列表部件
//=====================================
import { ViewDisplayComponent } from "/runtime/component/baseComponent.js?v=[import-ver]";
import { zlMobileIcoList } from "/runtime/module/zlmobileIcolist/zlmobileIcolist.js?v=[import-ver]";
export class MobileIcoList extends ViewDisplayComponent {
    constructor(options) {
        super(options);
    }

    LinkType = 1;//联动类型 0-不支持，1-双向支持，2-发起，3-接受

    static baseDependencies = [];
    IsMobile = true;

    /**
     * 获取当前选择的数据
     * @returns {Array} 选择的数据（数组）
     */
    GetCurrentData() {

    }

    /**
     * 获取资源编辑权限
     * @returns {boolean} 返回当前权限状态
     * @description 获取当前对象的权限状态值
     */
    GetPowerState() {
        return this.Resource.ViewInfo.authority_type
    }

    Dispose() {
        super.Dispose();

    }

    /**渲染事件（执行html渲染） */
    Render() {
        super.Render();

        this.Container.innerHTML = "";
        this.component = document.createElement("zl-mobileicolist");
        this.Container.appendChild(this.component);
        this.component.ownerContextObj = this;

        if (this.Resource.DisplayId) {
            this.#Init();
        } else if (this.IsDesignMode == true) {
            this.LoadPlaceholder(this.component); //当没有配置展现时，显示一个预设图标
        }
    }

    /**
     * 设计态选择视图变化
     * @param {*} option 
     */
    PropertyChange(modifyProps, sourceProps) {
        super.PropertyChange(modifyProps, sourceProps);
        this.Render();
    }

    /**
     * 获取数据
     * @param {*} data 数据
     */
    LoadData(data) {
        if (this.component) this.component.data = data;
    }

    async TriggerAction(action, data) {
        if (this.Action.HasAction(action.OperId)) {
            return await super.TriggerAction(action, data);
        }
        else {
            return await this.component.TriggerAction(action, data);
        }
    }

    #Init() {
        const _this = this;
        let view = this.Resource.ViewInfo;
        if (view) {
            const ViewShows = view.ViewShows;
            if (ViewShows.length > 0) {
                const findShow = ViewShows.find(m => m.ViewShowId === this.Resource.DisplayId);
                if (findShow) {
                    const prop = findShow.Prop;
                    const option = {
                        view: view,    //视图
                        viewShow: findShow,    //展现
                        prop: prop,    //展现属性
                        onLinkTrigger: function (selectedItems) {
                            //触发联动
                            _this.LinkTrigger(selectedItems);
                        }
                    }
                    this.component.option = option;
                }
            }
        }
    }

}