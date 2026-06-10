/* eslint-disable */

//用于测试验证
import { BaseComponent, DataComponent, ViewDisplayComponent } from "/runtime/component/baseComponent.js?v=[import-ver]";
import "/runtime/module/zlqmlist/zlqmlist.js?v=[import-ver]"
import { ResourceApi } from "/runtime/api/hrsqmapi.js?v=[import-ver]";


export class JsonList extends ViewDisplayComponent {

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

    GetCurrentData() {
        return this.component.GetCurrentData();
    }

    /**渲染事件（执行html渲染） */
    Render() {
        super.Render();

        this.Container.innerHTML = "";
        this.component = document.createElement("zl-dragdatalist");
        this.Container.appendChild(this.component);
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
        this.component.data = this.Properties.data;
    }

    async TriggerAction(action, data) {
        this.component.TriggerAction(action, data);
    }

}
