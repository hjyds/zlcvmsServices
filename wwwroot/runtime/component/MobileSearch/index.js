import { ViewDisplayComponent } from "/runtime/component/baseComponent.js?v=[import-ver]";
import { zlMobileSearch } from "/runtime/module/zlmobilesearch/zlmobilesearch.js?v=[import-ver]";
export class MobileSearch extends ViewDisplayComponent {
    constructor(options) {
        super(options);
    }

    LinkType = 1;//联动类型 0-不支持，1-双向支持，2-发起，3-接受
    LoadInitialData = false; //默认不加载数据

    static baseDependencies = [];

    static _propertiesDesInfo = [];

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
        this.component = document.createElement("zl-mobilesearch");
        this.Container.appendChild(this.component);
        this.component.ownerContextObj = this;

        if (this.IsDesignMode == true) {
            this.LoadPlaceholder(this.component); //当没有配置展现时，显示一个预设图标
        } else {
            this.#Init();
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
                        onSearch: function (value) {
                            //触发联动
                            _this.LinkTrigger(value);
                        }
                    }
                    this.component.option = option;
                }
            }
        }
    }

}