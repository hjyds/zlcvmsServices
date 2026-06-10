//=====================================
//创 建 人：CQS
//创建时间：2025-02-28 14:04:47
//功能说明：容器部件
//=====================================

import { BaseComponent, DataComponent, ViewDisplayComponent } from "/runtime/component/baseComponent.js?v=[import-ver]";
import { ButtonTool } from "/runtime/utils/extendtools.js?v=[import-ver]";
import { zlContainer } from "/runtime/module/zlcontainer/zlcontainer.js?v=[import-ver]";



export class CustomJson extends DataComponent {
    #CacheData;

    //属性配置信息
    static _propertiesDesInfo = [
        {
            name: "viewJSON",
            alias: "视图JSON",
            order: -999999997,
            group: "数据",
            editType: {
                name: "多行文本",
            },
            hide: (prop) => {
                
            },
        },
        {
            name: "dataJSON",
            alias: "数据JSON",
            order: -999999997,
            group: "数据",
            editType: {
                name: "多行文本",
            },
            hide: (prop) => {
                
            },
        },
    ]

    LinkType = 1;//联动类型 0-不支持，1-双向支持，2-发起，3-接受

    //配置组件的基本依赖
    static baseDependencies = [
        "/runtime/module/zlcontainer/zlcontainer.css?v=[import-ver]",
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
     * 获取资源编辑权限
     * @returns {boolean} 返回当前权限状态
     * @description 获取当前对象的权限状态值
     */
    GetPowerState() {
        if (this.component) return this.component.GetPowerState();
    }

    PreparedData() {

    }


    /**
     * 获取当前明细数据
     * @returns 
     */
    GetCurrentData() {
        if (this.component) {
            return this.component.GetCurrentData();
        }
    }

    /**渲染事件（执行html渲染） */
    Render() {
        super.Render();
        this.Container.innerHTML = "";
        this.component = document.createElement("zl-container");
        this.Container.appendChild(this.component);
        this.component.ownerContextObj = this;
        
        let resJosn = this.Properties.GetValue("viewJSON");
        if (resJosn) {
            resJosn = JSON.parse(resJosn);

            if (!this.Resource.JsonData) {
                this.Resource.JsonData = {
                    viewInfo: resJosn
                };
                this.Properties.SetValue("name", resJosn.ViewShows[0].ViewShowName);

            } else {
                this.Resource.JsonData.viewInfo = resJosn;
            }
        }

        let dataJson = this.Properties.GetValue("dataJSON");
        if (dataJson) {
            dataJson = JSON.parse(dataJson);
            if (!this.Resource.JsonData) {
                this.Resource.JsonData = {
                    data: dataJson
                };
            } else {
                this.Resource.JsonData.data = dataJson;
            }
        } 

        if (resJosn) {
            this.#init(resJosn);
        } else if (this.IsDesignMode == true) {
            this.LoadPlaceholder(this.component);
        }
    }

    /**
     * 初始化
     */
    #init(view) {
        const _this = this;
        if (view) {
            const ViewShows = view.ViewShows;
            if (ViewShows.length > 0) {
                const findShow = ViewShows[0]
                if (findShow) {
                    //if (findShow.ViewShowType == "zl-form") {
                    //    this.LoadInitialData = false;
                    //}
                    const prop = findShow.Prop;
                    const option = {
                        view: view,
                        viewShow: findShow,    //展现
                        ownerContextObj: this,
                        prop: prop,    //展现属性
                        power_state: view.authority_type, //权限状态
                        data: this.#CacheData ?? [],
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
        //如果是数组，则取第一个
        if (this.component) {
            this.component.data = data
        } else {
            this.#CacheData = data;
        }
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