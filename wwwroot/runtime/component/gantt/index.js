//=====================================
//创 建 人：CQS
//创建时间：2025-02-25 17:38:59
//功能说明：甘特图
//=====================================
import { ViewDisplayComponent } from "/runtime/component/baseComponent.js?v=[import-ver]";
import { zlGantt } from "/runtime/module/zlgantt/zlgantt.js?v=[import-ver]";
export class gantt extends ViewDisplayComponent {
    LinkType = 1;//联动类型 0-不支持，1-双向支持，2-发起，3-接受

    //配置组件的基本依赖
    static baseDependencies = [
        "/runtime/module/zlgantt/zlgantt.css?v=[import-ver]",
    ];
    //配置组件进入设计状态使的依赖
    static designDependencies = [];


    /**默认属性 */
    static _propertiesDefault = {

    };

    constructor(options) {
        super(options);
    }

    /**
     * 设计态选择视图变化
     * @param {*} option 
     */
    PropertyChange(modifyProps, sourceProps) {
        super.PropertyChange(modifyProps, sourceProps);
        this.Render();
    }

    GetCurrentData() {
        if (this.component) return this.component.GetCurrentData();
    }

    /**
     * 获取资源编辑权限
     * @returns {boolean} 返回当前权限状态
     * @description 获取当前对象的权限状态值
     */
    GetPowerState() {
        if (this.component) return this.component.GetPowerState();
    }

    /**渲染事件（执行html渲染） */
    Render() {
        super.Render();

        this.Container.innerHTML = "";
        this.component = document.createElement("zl-gantt");
        this.Container.appendChild(this.component);
        this.component.ownerContextObj = this;
        
        if (this.Resource.DisplayId) {
            this.#init();
        } else if (this.IsDesignMode == true) {
            this.LoadPlaceholder(this.component); //当没有配置展现时，显示一个预设图标
        }
    }

    /**
     * 初始化
     */
    #init() {
        const _this = this;
        const view = this.Resource.ViewInfo;
        if (view) {
            const ViewShows = view.ViewShows;
            if (ViewShows.length > 0) {
                const findShow = ViewShows.find(m => m.ViewShowId === this.Resource.DisplayId);
                if (findShow) {
                    const prop = findShow.Prop;
                    const option = {
                        view: view, //视图
                        viewShow: findShow, //视图展示
                        prop: prop, //属性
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
}