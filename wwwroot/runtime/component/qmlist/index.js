/* eslint-disable */

import { BaseComponent, DataComponent, ViewDisplayComponent } from "/runtime/component/baseComponent.js?v=[import-ver]";
import { zlQmlist } from "/runtime/module/zlqmlist/zlqmlist.js?v=[import-ver]";
import { ResourceApi } from "/runtime/api/hrsqmapi.js?v=[import-ver]";


export class QmList extends ViewDisplayComponent {

    LinkType = 1;//联动类型 0-不支持，1-双向支持，2-发起，3-接受

    //配置组件的基本依赖
    static baseDependencies = [
        "/runtime/module/zlqmlist/zlqmlist.css?v=[import-ver]",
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
     * 获取当前选择的数据，多选时会返回多行数据，单选时会返回一行数据
     * @returns {Array} 选择的数据（数组）
     */
    GetSelectData() {
        if (this.component.GetSelectData) {
            return this.component.GetSelectData();
        }
    }

    GetCurrentData() {
        if (this.component) return this.component.GetCurrentData();
    }

    GetCurrentColumn(){
        if (this.component) return this.component.GetCurrentColumn();
    }

    /**
     * 获取资源编辑权限
     * @returns {boolean} 返回当前权限状态
     * @description 获取当前对象的权限状态值
     */
    GetPowerState() {
        if (this.component) return this.component.GetPowerState();
    }

    Dispose() {
        super.Dispose();

        if (this.component) this.component?.Dispose();
    }

    /**渲染事件（执行html渲染） */
    Render() {
        super.Render();

        this.Container.innerHTML = "";
        this.component = document.createElement("zl-qmlist");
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
                        useAsComponent: true,   //是否以部件形式使用，作为部件使用时，不显示新增列按钮，不能粘贴数据的列表
                        showAllBtn: true,//作为部件使用时，显示“全部查看”按钮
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

    VisibilityChanged(val) {
        super.VisibilityChanged(val);

        if (val) {
            if (this.component) this.component.AutoColumnWidth();
        }
    }

}
