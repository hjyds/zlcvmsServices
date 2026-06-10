//=====================================
//创 建 人：CQS
//创建时间：2025-12-31 16:30:10
//功能说明：移动端表单，依然使用zl-form组件,通过参数isMobileForm区分是移动端的部件还是pc端的部件
//=====================================
import { ViewDisplayComponent } from "/runtime/component/baseComponent.js?v=[import-ver]";
export class MobileForm extends ViewDisplayComponent {
    constructor(options) {
        super(options);
    }

    LinkType = 1;//联动类型 0-不支持，1-双向支持，2-发起，3-接受

    static baseDependencies = [
    ];
    IsMobile=true;

    /**
    * 获取当前明细数据
    * @returns 
    */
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

    Dispose() {
        super.Dispose();

    }

    /**渲染事件（执行html渲染） */
    Render() {
        super.Render();
        if (this.IsDesignMode == true) {
            this.LoadPlaceholder(this.Container);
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
     * @param {*} dataIn 数据
     */
    LoadData(dataIn) {
        //如果是数组，则取第一个
        let data = {};
        if (this.component) {
            if (Array.isArray(dataIn)) {
                data = dataIn[0];
            }
            data = dataIn;
        }
        this.component.data = data;
    }

    #Init() {
        this.Container.innerHTML = "";
        this.component = document.createElement("zl-form");
        this.Container.appendChild(this.component);
        this.component.ownerContextObj = this;

        const _this = this;
        let view = this.Resource.ViewInfo;
        if (view) {
            const ViewShows = view.ViewShows;
            if (ViewShows.length > 0) {
                const findShow = ViewShows.find(m => m.ViewShowId === this.Resource.DisplayId);
                if (findShow) {
                    const prop = findShow.Prop;
                    const option = {
                        view: this.Resource.ViewInfo,
                        viewShow: findShow,    //展现
                        prop: prop,    //展现属性
                        isMobile: true, //是否是移动端表单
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