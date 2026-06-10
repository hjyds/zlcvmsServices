//=====================================
//创 建 人：CQS
//创建时间：2025-02-28 14:04:47
//功能说明：容器部件
//=====================================

import { ViewDisplayComponent } from "/runtime/component/baseComponent.js?v=[import-ver]";
import { zlContainer } from "/runtime/module/zlcontainer/zlcontainer.js?v=[import-ver]";

export class Container extends ViewDisplayComponent {
    #CacheData;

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
     * 获取当前选择的数据，多选时会返回多行数据，单选时会返回一行数据
     * @returns {Array} 选择的数据（数组）
     */
    GetSelectData() {
        if (this.component.GetSelectData) {
            return this.component.GetSelectData();
        }
    }

    /**
     * 获取资源编辑权限
     * @returns {boolean} 返回当前权限状态
     * @description 获取当前对象的权限状态值
     */
    GetPowerState() {
        if (this.component) return this.component.GetPowerState();
    }

    /**初始化（请求服务） */
    async Init() {
        return new Promise(async (resolve, reject) => {
            try {
                await super.Init().catch(e => { throw e });

                if (this?.Resource?.ViewInfo && this.Resource.ViewInfo.ViewShows[0].ViewShowType == "zl-form") {
                    this.Resource.RowCount = 1;
                    this.LoadInitialData = true;
                }

                resolve();
            }
            catch (err) {
                zlHint.Error("组件初始化异常", err);
                reject(err);
            }
        });
    }

    /**
     * 兼容单记录套在容器部件中使用时，获取待保存数据的方法
     * @returns 
     */
    GetSaveData() {
        if (this.component) {
            return this.component.GetSaveData();
        }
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
    async Render() {
        await super.Render();

        this.Container.innerHTML = "";
        this.component = document.createElement("zl-container");
        this.Container.appendChild(this.component);
        this.component.ownerContextObj = this;

        if (this.Resource.DisplayId) {
            await this.#init();
        } else if (this.IsDesignMode == true) {
            this.LoadPlaceholder(this.component);
        }
    }

    /**
     * 初始化
     */
    async #init() {
        const _this = this;
        let view = this.Resource.ViewInfo;
        if (view) {
            const ViewShows = view.ViewShows;
            if (ViewShows.length > 0) {
                const findShow = ViewShows.find(m => m.ViewShowId === this.Resource.DisplayId);
                if (findShow) {
                    //if (findShow.ViewShowType == "zl-form") {
                    //    this.LoadInitialData = false;
                    //}
                    const prop = findShow.Prop;
                    const option = {
                        useUdsCodeId: this?.Resource?.UdsCodeId ?? '',
                        view: this.Resource.ViewInfo,
                        viewShow: findShow,    //展现
                        ownerContextObj: this,
                        prop: prop,    //展现属性
                        showAllBtn: true,//作为部件使用时，显示“全部查看”按钮
                        data: this.#CacheData ?? [],
                        onLinkTrigger: function (selectedItems) {
                            //触发联动
                            _this.LinkTrigger(selectedItems);
                        }
                    }
                    //this.component.option = option;
                    await this.component.SetOption(option);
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
            this.component.data = data;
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