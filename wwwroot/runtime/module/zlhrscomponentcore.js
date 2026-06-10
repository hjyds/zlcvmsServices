import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { Expression } from "/runtime/utils/expression.js?v=[import-ver]";
import { Marks } from "/runtime/utils/marks.js?v=[import-ver]";
import { publicConstVar } from "/runtime/utils/resconstvar.js?v=[import-ver]"
import { Dependency } from "/runtime/utils/dependency.js?v=[import-ver]";
import { ToolFactory, ButtonTool } from "/runtime/utils/extendtools.js?v=[import-ver]";
import { HtmlRender } from "/runtime/utils/corehelper.js?v=[import-ver]";
import { ObjectProperties } from "/runtime/utils/property.js?v=[import-ver]";
import { HrsResource } from "/runtime/utils/hrsresource.js?v=[import-ver]";
import { MsgNotify } from "/runtime/utils/msgnotify.js?v=[import-ver]";
import { PropertyGroup, componentType, ComponentLinkType, DataBindType, ExtAction, ExtFunc, ExtFuncGroup } from "/runtime/component/baseComponent.js?v=[import-ver]"

/**
 * InitOption
 * LoadFace
 * DataRender
 */
export class zlHrsComponent extends zlHtmlElement {
    ComponentType;//组件类型

    LinkType = 0;//联动类型 0-不支持，1-双向支持，2-发起，3-接受
    UsePointEvent = false;//默认禁止在设计态下的光标处理事件
    IsGenerateDefName = false;//是否生成默认的组件名称

    static baseDependencies = [];

    /**默认属性 */
    static _propertiesDefault = {};
    static _propertiesDesInfo = [
        {
            name: "name",
            alias: "名称",
            order: -999999999,
            group: PropertyGroup.Base,
            editType: {
                name: "文本",
            }
        }, {
            name: "type",
            alias: "组件类型",
            order: -999999998,
            group: PropertyGroup.Base,
            editType: {
                name: "文本",
            },
            readonly: true,
            defaultValue: (prop) => {
                return prop.Instance.RegClassInfo.name;
            }
        }
    ];

    /**组件ID */
    #id;

    #toolsBar;
    #owner;

    /**是否设计态 */
    #isDesignMode = false;
    #isActiveDesigning = false;
    #visibility = true;

    #action;
    #func;
    #funcGroup;

    /**组件属性 */
    #properties;
    #depth;
    #errorState = false;

    /**组件联动配置 */
    _linkCfgs = [];
    _lastLinkParent;//上一次联动当前组件的父级元素{ele:联动元素,field:联动字段}

    #initData;

    constructor() {
        super();
    }

    get IsMobile() {
        if (this.#owner) {
            if (this.#owner.PageInfo) {
                return this.#owner.PageInfo.ismobile;
            }
            else {
                return false;
            }
        }
        else {
            return false;
        }
    }

    get InitData() {
        return this.#initData;
    }

    /**
     * 组件所属对象
     */
    get Owner() {
        return this.#owner;
    }

    set Owner(val) {
        this.#owner = val;
    }

    /**
     * 扩展操作
     */
    get Action() {
        return this.#action;
    }

    /**
     * 扩展功能
     * @type {ExtFunc}
     */
    get Func() {
        return this.#func;
    }

    /**
     * 功能组
    */
    get FuncGroup() {
        return this.#funcGroup;
    }

    /**
     * 组件ID
     */
    get Id() {
        return this.#id;
    }

    set Id(val) {
        this.#id = val;
    }

    /**
     * 组件名称
     */
    get Name() {
        return this.#properties.GetValue("name");
    }

    /**
     * 组件工具栏
     */
    get ToolsBar() {
        return this.#toolsBar;
    }

    /**
     * 是否处于设计模式
     */
    get IsDesignMode() {
        return this.#isDesignMode;
    }

    #designer;

    /**
     * 页面设计器
     */
    get Designer() {
        return this.#designer;
    }

    get ErrorState() {
        return this.#errorState;
    }

    set ErrorState(val) {
        this.#errorState = val;
    }

    /**
     * 组件属性
     */
    get Properties() {
        return this.#properties;
    }

    /**
     * 是否正处于组件设计中
     */
    get IsActiveDesigning() {
        return this.#isActiveDesigning;
    }

    /**
     * 组件层级深度
     */
    get Depth() {
        return this.#depth;
    }

    set Depth(val) {
        this.#depth = val;
    }


    #randomName() {
        let $chars = 'abcdefghijkmnpqrstuvwxyz0123456789';    /****默认去掉了容易混淆的字符oOLl,9gq,Vv,Uu,I1****/
        let maxPos = $chars.length;
        let pwd = '';
        for (let i = 0; i < 6; i++) {
            pwd += $chars.charAt(Math.floor(Math.random() * maxPos));
        }
        return pwd;
    }

    CreateRandomName(prefix) {
        return prefix + "_" + this.#randomName();
    }

    /**
     * 属性改变
     * @param {any} name
     * @param {any} value
     */
    PropertyChange(modifyProps, sourceProps) {
    }


    Show() {
        this.style.display = "inline";
    }

    Hide() {
        this.style.display = "none";
    }


    /**
     * 初始化选项
     * @param {*} option {properties:{}}
     */
    async InitOption(option) {
        return new Promise((resolve, reject) => {
            try {
                this.#id = option.id;

                if (option?.id) this.id = option.id;

                this.#action = new ExtAction(this);
                this.#func = new ExtFunc(this);
                this.#funcGroup = new ExtFuncGroup(this);

                let properties = option.properties ?? {};

                this.#depth = properties.depth ?? 0;

                this.#properties = new ObjectProperties(this, properties, this.constructor._propertiesDefault, [], (modifyProps, sourceProps) => {
                    if (this.#isDesignMode) this.PropertyChange(modifyProps, sourceProps);
                });

                //生成默认名称
                if (this.IsGenerateDefName) {
                    let defName = this.#properties.GetValue("name");
                    if (!defName) {
                        defName = this.CreateRandomName(this.RegClassInfo.name);
                        this.#properties.SetValue("name", defName);
                    }
                }

                this.#initData = option.initData;

                resolve();
            }
            catch (error) {
                reject(error);
            }
        });
    }



    /**
    *进入设计模式
    */
    EnterDesignMode(designer) {
        this.#isDesignMode = true;
        this.#designer = designer;

        //注册属性描述信息
        let insClass = this.constructor;

        this.Properties.ClearPropInfo();
        while (insClass) {
            if (insClass.hasOwnProperty("_propertiesDesInfo")) {
                if (insClass._propertiesDesInfo.length > 0) {
                    this.Properties.RegPropInfo(insClass._propertiesDesInfo);
                }
            }

            insClass = insClass.__proto__;
        }
    }

    /**
     * 退出设计模式
     */
    QuitDesignMode() {
        this.#isDesignMode = false;
        this.#designer = null;
        this.IsRender = false;
        this.#visibility = true;
    }

    //保存前内容清理
    SaveClear(layout, item) {

    }


    //todo: linkrefresh使用异步请求后，与loaded的设计初衷存在冲突，即所有组件的dom元素处理完毕后，执行loaded, 因此暂不支持loaded方式，
    /**
     * 组件加载完成
     */
    //Loaded() { }

    /**
     * 组件卸载
     */
    Dispose() { }

    /**
     * 进入配置状态
     */
    ActiveDesign() {
        this.#isActiveDesigning = true;
        //加载设计态依赖
        Dependency.DesignLoader(this.constructor);
    }

    /**
     * 退出配置状态
     */
    LeaveDesign() {
        this.#isActiveDesigning = false;
    }




    /**
     * 获取组件配置
     */
    GetConfig() {
        this.#depth = 0;

        let cfg = {};
        cfg = this.Properties.Data;
        cfg.depth = this.#depth;

        return {
            id: this.Id,
            componentKind: 1,
            //class: this.constructor.name,
            //type: this.ComponentType,
            properties: cfg,
        };
    }

    /**
     * 如果可以LinkType不为0,则需要返回联动字段
     * @returns [{field:xxx,fieldName:xxx}]
     */
    GetLinkFields() {

    }

    /**
     * 快速工具栏
     */
    ExtendTools() {
        return [];
    }


    /**
     * 初始化工具栏
     */
    InitExtendTools(toolsBar) {
        this.#toolsBar = toolsBar;

        ToolFactory.ConfigTools(toolsBar, this.ExtendTools());
    }

    #isReloadFace = false;
    /**
     * 渲染html
     */
    Render(event) {
        super.Render(event);

        if (this.isRender) {
            return;
        }

        //this.#refreshWay.type = DataBindType.rootLoad;

    }

    /**
     * 渲染界面
     */
    LoadFace() {
        this.#isReloadFace = true;
    }


    /**
     * 数据渲染
     */
    async DataRender() {
        this.#refreshWay.type = DataBindType.rootLoad;
        this.#refreshWay.isRender = false;

    }


    //获取部件当前数据
    GetCurrentData() {

    }

    /**
     * 联动父级配置
     * @param {any} ele
     * @param {any} parentField 父级进行关联的字段
     * @param {any} relField 与父级发生关系的字段
     */
    LinkParentCfg(ele, parentField, relField, linkFieldType) {
        this._lastLinkParent = {
            ele: ele,
            field: parentField,
            relField: relField,
            linkFieldType: linkFieldType
        };
    }


    /**
     * 联动初始化
     * @param {any} key
     * @param {any} field
     * @param {any} callBack
     */
    LinkInit(key, field, callBack, linkFieldType) {
        //查找是否已经存在
        let item = this._linkCfgs.find((x) => x.key == key);

        if (!item) {
            this._linkCfgs.push({
                key: key,
                field: field,
                callBack: callBack,
                linkFieldType: linkFieldType
            });
        }
        else {
            item.field = field;
            item.callBack = callBack;
            item.linkFieldType = linkFieldType;
        }
    }

    /**
     * 联动配置清除
     */
    LinkClear() {
        this._linkCfgs = [];
        this._lastLinkParent = null;
        this.#refreshWay = {
            type: null,//1-loaddata,2-linkrefresh
            par: {
                field: null,
                value: null,
                option: null,
                valueDic: {},
            }
        }
    }


    /**
     * 联动触发
     * @param {any} dataCall 用于获取数据
     * @param {any} option 联动触发的附带参数
     */
    async LinkTrigger(dataCall, option) {
        const MAX_CONCURRENT = 3; // 最大并发数
        const chunks = [];
        for (let i = 0; i < this._linkCfgs.length; i += MAX_CONCURRENT) {
            chunks.push(this._linkCfgs.slice(i, i + MAX_CONCURRENT));
        }

        for (const chunk of chunks) {
            await Promise.all(chunk.map(async linkItem => {
                HtmlRender.Start();
                try {
                    if (linkItem.callBack) {
                        let data = dataCall;
                        //表达式字段
                        if (linkItem.linkFieldType === 1) {
                            data = this.#Expression(linkItem.field);
                            if (data) {
                                if (Array.isArray(data)) {
                                    data = data.join("&NbSP");
                                }
                            }
                        }
                        else {
                            if (typeof (data) == "function") {
                                data = data(linkItem.field);//,linkItem.key
                            }
                            else if (typeof (data) == "string") {
                                //类型是字符串，不处理
                            }
                            else if (typeof (data) == "object") {
                                //处理数据进行分割
                                data = data[linkItem.field];
                            }
                        }
                        //调用回调（回调函数执行下级联动刷新数据）
                        await linkItem.callBack(data, option);
                    }
                }
                finally {
                    HtmlRender.End();
                }
            }));
        }
    }

    #Expression(expression, contextObj) {
        try {
            if (!contextObj) contextObj = this;
            let row = null;
            if (contextObj?.GetSaveData) {
                //表单保存的数据需要处理文件属性的上传
                row = contextObj?.GetSaveData();
            } else {
                row = contextObj.GetCurrentData();
            }
            //当前组件选中数据
            let curData = row;
            let viewInfo = (contextObj.Resource?.ViewInfo) ?? contextObj.View;
            let columns = (contextObj.GetColumns) ? contextObj.GetColumns() : [];//json数据拖入组件的列信息
            let curColumn = contextObj.GetCurrentColumn() ?? { data: null, prop: null };
            let parentLinkData = (contextObj.GetParentLinkData) ? contextObj.GetParentLinkData() : [];//获取上级联动数据
            let relInfos = [];
            if (parentLinkData && Array.isArray(parentLinkData)) {
                relInfos = parentLinkData.map(m => ({
                    relId: m.key ?? "",
                    relValue: m.value ?? ""
                }));
            }
            let result = null;
            let retData = {};

            let expressionStatment = Expression.DecodeExpCode(expression);// JSON.parse(decodeURIComponent(expression));
            if (expressionStatment) {
                return Expression.Execute(expressionStatment, {
                    resData: curData,
                    relInfos: relInfos,
                    viewInfo: viewInfo,
                    columns: columns,
                    curColumn: curColumn,
                }, null);
            } else {
                return expression;
            }
        } catch (e) {
            return expression;
        }
    }


    //获取当前被联动的父级数据
    GetParentLinkData() {
        if (this.#refreshWay.type != DataBindType.linkLoad) return [];

        if (this._lastLinkParent) {
            let linkParent = this._lastLinkParent;
            if (linkParent.linkFieldType === 1) {
                let v = this.#Expression(linkParent.field, linkParent.ele);//执行表达式获取值
                let parData = [];
                if (linkParent.relField.length === v.length) {
                    for (let i = 0; i < linkParent.relField.length; i++) {
                        parData.push({ "key": linkParent.relField[i], "value": v[i] })
                    }
                    return parData;
                }
                zlHint.Error(`联动字段与表达式返回值长度不匹配，可能导致联动数据异常。请检查组件【${this.constructor.name}-${this.RegClassInfo.name}】的联动配置。`);
                return parData;
            }
            else {
                let linkField = linkParent.field;
                let linkFields = linkField.split(",");

                //多入参解析
                let v = "";
                if (linkFields.length > 1) {
                    v = $.map(linkFields, o => linkParent.ele.GetCurrentData()?.[o]).join(",");
                } else {
                    v = linkParent.ele.GetCurrentData()?.[linkField];
                }
                return [{ "key": linkParent.relField, "value": v }];
            }
        }
        else {
            console.warn("获取父级链接数据时出现错误，未找到父级组件。");

            return [];
        }
    }


    HasParentLink() {
        return this._lastLinkParent != null;
    }

    //用于Active状态改变后的数据刷新调用方式判断
    #refreshWay = {
        type: null,//1-loaddata,2-linkrefresh
        isRender: false,
        par: {
            field: null,
            value: null,
            option: null,
            valueDic: {},
        }

    }

    /**
     * 是否已经渲染数据
     */
    get IsRender() {
        return this.#refreshWay.isRender;
    }

    set IsRender(val) {
        this.#refreshWay.isRender = val;
    }

    /**
     * 组件被联动时刷新数据
     * 还需要默认触发下级联动
     * @param {any} field
     * @param {any} value
     * @param {any} option
     */
    async LinkRefresh(field, value, option, linkConditionType) {
        this.#refreshWay.type = DataBindType.linkLoad;
        this.#refreshWay.isRender = false;

        this.#refreshWay.par = {
            field: field,
            value: value,
            option: option,
            valueDic: {},
            linkConditionType
        }

        //分解入参值，并保存
        if (value) {
            let fields = field.split(",");
            let values = ((value !== null && value !== undefined) ? String(value).split("&NbSP") : ''.split('&NbSP'));
            if (fields.length == values.length) {
                for (var i = 0; i < fields.length; i++) {
                    this.#refreshWay.par.valueDic[fields[i]] = values[i];
                }
            }
        }
    }

    /**
     * 是否处于可见状态
     */
    get Visibility() {
        return this.#visibility || this.#isDesignMode;//处于设计模式时组件则一直可见
    }

    /**
     * 可见性改变
     * @param {any} val
     * @returns
     */
    VisibilityChanged(val) {
        this.#visibility = val;

        if (!val) return;

        try {
            if (!this.#isReloadFace) this.LoadFace();
        }
        catch (e) {
            this.ResetError(e.message);
            zlHint.Error(`组件 【${this.constructor.name}-${this.RegClassInfo.name}】 渲染事件处理异常`, e);
            return;
        }

        if (!this.#refreshWay.type) return;
        if (this.#refreshWay.isRender) return;

        try {
            this.Refresh();
        }
        finally {
            this.#refreshWay.isRender = true;
        }
    }


    /**
     * 刷新数据
     */
    async Refresh() {
        HtmlRender.Start();
        try {
            if (this.#refreshWay.type == DataBindType.linkLoad) {
                //根据联动的配置刷新
                let parentLinkInfo = this.GetParentLinkData();

                let linkField = this.#refreshWay.par?.field;
                let linkValue = this.#refreshWay.par?.value;

                if (parentLinkInfo.length > 0) {
                    linkField = parentLinkInfo.map(m => m.key).join(',');
                    linkValue = parentLinkInfo.map(m => m.value).join('&NbSP');
                }

                await this.LinkRefresh(linkField, linkValue, this.#refreshWay.par?.option, this.#refreshWay.par?.linkConditionType);
            }
            else if (this.#refreshWay.type == DataBindType.rootLoad) {
                //如果是根级组件，则直接加载根级组件数据
                await this.DataRender();
            }
        }
        catch (err) {
            zlHint.ShowError(`组件【${this.Name}】刷新错误`, err);
        }
        finally {
            HtmlRender.End();
        }
    }

    async TriggerAction(actionInfo, parData, exeState, isSwitchDomain) {
        return await this.#action.RunAction(actionInfo, parData, exeState, isSwitchDomain);
    }


    LoadPlaceholder(container) {
        if (!container) return;

        container.innerHTML = "";
        let regClassInfo = this.RegClassInfo;// this.constructor.RegClassInfo;

        if (regClassInfo) {
            const placeholder = document.createElement("div");
            placeholder.classList.add("component-placeholder");
            const componentName = document.createElement("div");
            componentName.classList.add("component-placeholder-name");
            componentName.innerHTML = regClassInfo.displayName;
            placeholder.appendChild(componentName);

            const componentIco = document.createElement("div");
            componentIco.classList.add("component-placeholder-ico");
            componentIco.innerHTML = regClassInfo.icon;
            placeholder.appendChild(componentIco);

            container.appendChild(placeholder);
        }
    }

    ResetError(msg, container) {
        if (!container) return;

        this.ErrorState = true;

        let componentTypeName = this.ReClassInfo?.name;// this.constructor.RegClassInfo?.name;
        let componentIcon = this.RegClassInfo?.icon ?? "";// this.constructor.RegClassInfo?.icon ?? "";

        componentTypeName = (!componentTypeName || componentTypeName == "ErrorComponent") ? "" : `【${componentIcon} ${componentTypeName}】`;

        let errIcon = `<svg t="1745979265499" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="1629" id="mx_n_1745979265501" width="32" height="32"><path d="M554.666667 849.066667a213.418667 213.418667 0 0 0 170.666666-209.066667v-128c0-29.909333-6.144-58.794667-17.706666-85.333333h-391.253334A212.522667 212.522667 0 0 0 298.666667 512v128a213.418667 213.418667 0 0 0 170.666666 209.066667V597.333333h85.333334v251.733334z m-318.464-94.293334A297.813333 297.813333 0 0 1 213.333333 640H85.333333v-85.333333h128v-42.666667c0-27.434667 3.712-53.973333 10.624-79.189333L129.536 378.282667l42.666667-73.898667L258.389333 354.133333a299.093333 299.093333 0 0 1 8.490667-12.8h490.24c2.944 4.181333 5.76 8.490667 8.490667 12.8l86.186666-49.749333 42.666667 73.898667-94.421333 54.528c6.912 25.173333 10.624 51.754667 10.624 79.189333v42.666667h128v85.333333h-128c0 40.661333-8.106667 79.445333-22.869334 114.773333l106.666667 61.610667-42.666667 73.898667-107.776-62.208A298.069333 298.069333 0 0 1 512 938.666667a298.069333 298.069333 0 0 1-232.021333-110.592l-107.776 62.208-42.666667-73.898667 106.666667-61.568zM341.333333 256a170.666667 170.666667 0 1 1 341.333334 0H341.333333z" fill="currentColor" p-id="1630"></path></svg>`;


        this.Container.innerHTML = `
        <div class="alert alert-danger" role="alert" style="height: 100%;">
            <div class="alert-heading">
                <p style="font-weight: bold;">${componentTypeName}：加载失败，请检查组件属性配置等是否正确</p>
            </div>            
            
            <hr>
            <p class="mb-0">错误信息:${msg}</p>
        </div>
        `;
    }

}


// 不可见组件基类
export class zlHrsInvisibleComponent extends zlHrsComponent {
    ComponentType = componentType.InvisibleComponentType;

    constructor() {
        super();

        super.style.display = "none";
    }

    get style() {

    }

    set style(val) {

    }
}

//  UI组件基类
export class zlHrsUiComponent extends zlHrsComponent {
    _timerId;
    UseAutoRefresh = false;

    static _propertiesDesInfo = [{
        name: "height",
        alias: "高度",
        order: -999999997,
        group: PropertyGroup.Style,
        editType: {
            name: "文本",
        },
        hide: (prop) => {
            //判断布局器是否属于流式布局
            return prop.Instance?.Owner?._layoutType != "流式布局";
        },
        readonly: false,
        defaultValue: (prop) => {
            return "100%";
        }
    },
        {
            name: "timeinterval",
            alias: "自动刷新间隔",
            order: -999999997,
            group: PropertyGroup.Data,
            editType: {
                name: "数字",
            },
            hide: (prop) => {
                //判断布局器是否属于流式布局
                return !prop.Instance.UseAutoRefresh;
            },
            readonly: false,
            defaultValue: ""
        }
    ];


    #container;

    /**
     * 组件容器
     */
    get Container() {
        return this.#container;
    }

    constructor() {
        super();
    }

    /**
     * 组件容器父级元素
     */
    get Parent() {
        return this.parentElement;
    }

    /**
     * 初始化组件参数
     * @param {any} option
     * @returns
     */
    async InitOption(option) {
        return new Promise(async (resolve, reject) => {
            try {
                await super.InitOption(option).catch(e => { throw e });

                this.#container = option?.container;
                resolve();
            }
            catch (error) {
                reject(error);
            }
        });
    }

    /**
     * 载入占位
     */
    LoadPlaceholder(container) {
        if (window.HrsEnv?.Release) return;
        super.LoadPlaceholder(container ?? this);
    }

    /**
     * 重置错误
     * @param {any} msg
     * @param {any} container
     * @returns
     */
    ResetError(msg, container) {
        super.ResetError(msg, container ?? this);
    }

    StopTimer() {
        if (this._timerId) {
            clearInterval(this._timerId);
            this._timerId = null;
        }
    }

    /**
    *进入设计模式
    */
    EnterDesignMode(designer) {
        super.EnterDesignMode(designer);

        //进入设计模式
        this.StopTimer();

        if (!this.UsePointEvent) {
            this.#container?.classList.add("noPointerEvent");
        }
    }

    /**
     * 退出设计模式
     */
    QuitDesignMode() {
        super.QuitDesignMode();

        this.#container?.classList.remove("noPointerEvent");
    }


    #calcDepth() {
        let curContainer = this;
        let depth = 0;
        while (curContainer.parentElement && curContainer.parentElement != this.Owner) {
            depth = depth + 1;
            curContainer = curContainer.parentElement;
        }

        return depth;
    }

    Rendered() {
        super.Rendered();
    }

    LoadFace() {
        super.LoadFace();

        //5秒后启动定时器
        const timeInterval = Number(this.Properties.GetValue("timeinterval") ?? 0);
        if (timeInterval > 0 && timeInterval < 5) {
            setTimeout(() => {
                this.StartTimer();
            }, 5000);
            
        } else {
            this.StartTimer();
        }

        if (this.Properties.GetValue("height")) {
            this.style.height = this.Properties.GetValue("height");
        }
    }

    /**
     * 获取组件配置
     */
    GetConfig() {
        let cfg = super.GetConfig();

        this.Depth = this.#calcDepth();
        cfg.depth = this.Depth;

        return cfg
    }


    /**
     * 属性改变
     * @param {any} name
     * @param {any} value
     */
    PropertyChange(modifyProps, sourceProps) {
        super.PropertyChange(modifyProps, sourceProps);

        if (modifyProps["height"]) {
            this.style.height = modifyProps["height"];
        }
    }

    StartTimer() {
        const timeInterval = Number(this.Properties.GetValue("timeinterval") ?? 0);
        if (timeInterval > 0 && !this._timerId) {
            this._timerId = setInterval(() => {
                if (this.IsDesignMode) return;

                if (document.contains(this.Container)) {
                    this.Refresh();
                }
                else {
                    this.StopTimer();
                }
            }, timeInterval * 1000);
        }
    }

    Dispose() {
        super.Dispose();

        this.StopTimer();
    }
}

//  错误组件类
export class zlHrsErrorComponent extends zlHrsUiComponent {

    #err;

    async InitOption(option) {
        return new Promise(async (resolve, reject) => {
            try {
                await super.InitOption(option).catch(e => { throw e });

                this.#err = option.err;

                resolve();
            }
            catch (error) {
                reject(error);
            }
        });

    }

    LoadFace() {
        super.LoadFace();

        this.ResetError(this.#err);
    }

    static {
        zlHtmlElement.zlCustomRegister('zl-errorcomponent', zlHrsErrorComponent);
    }
}

//zlHtmlElement.zlCustomRegister('zl-errorcomponent', zlHrsErrorComponent);


//html静态类组件
export class zlHrsHtmlComponent extends zlHrsUiComponent {
    ComponentType = componentType.NormComponentType;
}

//非数据资源类的动态组件基类
export class zlHrsDynamicComponent extends zlHrsUiComponent {
    ComponentType = componentType.DynamicComponentType;
    UseAutoRefresh = true;
    constructor() {
        super();
    }
}

//基于资源的数据类组件基类
export class zlHrsDataComponent extends zlHrsUiComponent {

    LoadInitialData = true;
    UseAutoRefresh = true;

    //属性配置信息
    static _propertiesDesInfo = [{
        name: "allowSwitchDomain",
        alias: "是否允许切圈",
        order: -999999997,
        group: "数据",
        editType: {
            name: "布尔",
        },
        hide: (prop) => {
            //判断页面是否允许切圈
            if (prop.Instance?.Owner?._pageInfo?.allowSwitchDomin === false) {
                return true
            } else {
                return prop.GetValue("isSystemResource") === true ? false : true;
            }
        },
    },
    {
        name: "ManualDataModel",
        alias: "数据不自动加载",
        order: -999999996,
        editType: {
            name: "布尔"
        },
        defaultValue: false,
        group: PropertyGroup.Data,
        tips: "当勾选后，在页面加载或联动时，不会触发数据加载，需要在程序中控制数据的载入",
        hide: (prop) => {
            return (!prop.Instance.LoadInitialData) ? true : false;
        },
    },
    ];

    #resource;
    #resPromise = null;

    ComponentType = componentType.DataComponentType;

    /**
     * 组件资源
     */
    get Resource() {
        return this.#resource ?? new HrsResource();
    }

    /**
     * 是否手动数据模式
     *
     */
    get ManualDataModel() {
        return this.Properties.GetValue("ManualDataModel");
    }

    /**
     * 是否允许切圈
     */
    get AllowSwitchDomain() {
        return this.Properties.GetValue("allowSwitchDomain");
    }

    /**
     * 组件名称
     */
    get Name() {
        let Name = this.Properties.GetValue("name");
        if (!Name) {
            let view = this.Resource.ViewInfo;
            if (view) {
                let viewShows = view.ViewShows;
                if (viewShows.length > 0) {
                    let viewShow = viewShows.find(m => m.ViewShowId === this.Properties.GetValue("resDisplayId"));
                    if (viewShow) {
                        Name = viewShow.ViewShowName;
                    }
                }
            }
        }
        return Name;
    }


    /**初始化（请求服务） */
    async InitOption(option) {
        return new Promise(async (resolve, reject) => {
            try {
                await super.InitOption(option).catch(e => { throw e });

                this.#resource = new HrsResource(this, option.initData);

                this.#resource.TypeId = this.Properties.GetValue("resTypeId");
                this.#resource.ViewId = this.Properties.GetValue("resViewId");
                this.#resource.DisplayId = this.Properties.GetValue("resDisplayId");

                this.#resource.UdsCodeId = this.Properties.GetValue("resUdsCodeId");
                if (this.#resource.UdsCodeId) {
                    webapi.setUseCircleMap(this.#resource.TypeId, this.#resource.UdsCodeId);
                    webapi.setUseCircleMap(this.#resource.ViewId, this.#resource.UdsCodeId);
                }

                await this.#resource.Init();

                resolve();
            }
            catch (error) {
                zlHint.Error("组件资源初始化异常", error);
                reject(error);
            }
        });

    }

    //获取当前数据
    GetCurrentData() {

    }

    GetCurrentColumn() {

    }

    /**
     * 预读数据
     */
    PreparedData() {
        if (!this.Visibility) return;
        if (this.RequestData) return;
        //支持了服务端过滤的部件，且给过滤条件设置了默认值的情况不查询数据
        //服务端视图中设置默认值后，默认值可能为表达式，在这里获取不了，需要组件实例化后获取表达式的实际值
        if (!this.Resource.ViewInfo) return;
        if (this.Resource.ViewInfo.FilterHasDefaultValue === true) return; 

        if (!this.ManualDataModel && this.LoadInitialData) {
            this.#resPromise = this.#resource.GetResourceDataAsync([], this.AllowSwitchDomain);
        }
    }


    async DataRender() {
        await super.DataRender();

        if (!this.Visibility) return;

        HtmlRender.Start();
        try {
            let curBindData;

            if (this.RequestData || this.component?.RequestData) {
                const requestCall = this.RequestData ?? this.component?.RequestData;
                let exeState = {
                    useCusLoad: false,
                };

                curBindData = requestCall(exeState);
                if (exeState.useCusLoad) return;
            }
            else {
                //手工数据模式
                if (this.ManualDataModel || !this.LoadInitialData) return;
                //支持了服务端过滤的部件，且给过滤条件设置了默认值的情况不查询数据
                //服务端视图中设置默认值后，默认值可能为表达式，在这里获取不了，需要组件实例化后获取表达式的实际值
                if (!this.Resource.ViewInfo) return;
                if (this.Resource.ViewInfo.FilterHasDefaultValue === true) return;

                if (this.#resPromise) {
                    curBindData = await this.#resPromise;
                    this.#resPromise = null;

                    if (!document.contains(this.Container)) {
                        //判断界面容器是否还存在，如果不存在，则不进行数据绑定
                        return;
                    }
                }
                else {
                    curBindData = await this.#resource.GetResourceDataAsync([], this.AllowSwitchDomain) ?? [];
                }
            }

            this.LoadData(curBindData);

            // 使用批量更新，耗时并没有减少，性能肉眼未见提高
            //RenderManager.RenderTask(this, curBindData);
        }
        catch (err) {
            zlHint.ShowError(`组件【${this.Name}】数据加载错误`, err);
        }
        finally {
            HtmlRender.End();
            this.IsRender = true;
        }
    }

    //获取数据匹配条件
    GetDataMatch(field, value) {
        let match = [];
        //分解入参值，并保存
        if (value) {
            let fields = field.split(",");
            let values = ((value !== null && value !== undefined) ? String(value).split("&NbSP") : ''.split('&NbSP'));

            if (fields.length == values.length) {
                for (var i = 0; i < fields.length; i++) {
                    match.push({
                        "relId": fields[i],
                        "compare": "=",
                        "val": values[i]
                    })
                }
            }
        }

        return match;
    }


    async LinkRefresh(field, value, option, linkConditionType) {
        await super.LinkRefresh(field, value, option, linkConditionType);
        if (!this.Visibility) return;

        HtmlRender.Start();
        try {
            let curBindData = [];

            if (this.RequestLinkData || this.component?.RequestLinkData) {
                const requestCall = this.RequestLinkData ?? this.component?.RequestLinkData;
                let exeState = {
                    useCusLoad: false,
                };

                requestCall(field, value, option, linkConditionType, exeState);
                if (exeState.useCusLoad) return;
            }
            else {
                let dataMatch = this.GetDataMatch(field, value);
                //分解入参值，并保存
                if (dataMatch.length > 0) {
                    curBindData = await this.#resource.GetResourceDataAsync(dataMatch, this.AllowSwitchDomain, linkConditionType) ?? [];
                }
            }

            this.LoadData(curBindData);
        }
        catch (e) {
            this.LoadData([]);
            zlHint.ShowError(`组件【${this.Name}】联动刷新错误`, e);
        }
        finally {
            HtmlRender.End();
            this.IsRender = true;
        }
    }

    GetLinkFields(isParentLink = false) {
        let fields = super.GetLinkFields(isParentLink) ?? [];

        fields.push({
            field: "resource_detail_id",
            fieldName: "资源明细ID"
        });

        //获取视图列信息(父级联动部件取试图列，子级需要查询)
        let view_columns = isParentLink ? this.#resource.ViewInfo.view_columns : this.#resource.GetResourceProp();

        view_columns.forEach(column => {
            //todo:临时修改扩展资源联动字段问题 后续服务调整了再修改回来
            if (this.#resource.ViewInfo.AftercombineMainResId && column.owner_resource_type_rel_id == "resource_detail_id") {
                return;
            }

            fields.push({
                //field: column.resource_type_rel_id,
                //fieldName: column.rel_name
                field: column.owner_resource_type_rel_id,
                fieldName: column.column_prop_name
            })
        });

        return fields;
    }

    /**
     * 载入数据
     * @param {any} data
     */
    LoadData(data) {

    }

    PropertyChange(modifyProp, sourceProp) {
        super.PropertyChange(modifyProp, sourceProp);

        //测试验证
        /*
        if (modifyProp.test == "123") {
            this.Properties.Info[1].hide = true;
        }
        else {
            this.Properties.Info[1].hide = false;
        }
        */
    }
}


/**
 * 带视图展现的数据类组件基类
 */
export class zlHrsViewDisplayComponent extends zlHrsDataComponent {
    //记录上次查询的值，在重绘之后还原
    beforeValue = {
        service: {}, //服务端条件
        location: {},//本地过滤条件
    };

    #generateName(defName) {
        let components = [...this.Designer.Options.componentInstanceList.values()];
        let repeatCount = 0;
        let repactMaxOrder = 0;
        let componentOrder = 0;
        for (let componentItem of components) {
            if (componentItem.Id == this.Id) continue;

            let nIdx = (componentItem.Name) ? componentItem.Name.indexOf(defName + "_") : -1;
            if (componentItem.Name == defName || nIdx >= 0) {
                //名称存在重复
                repeatCount = repeatCount + 1;
                let curOrder = Number(componentItem.Name.substring(nIdx + defName.length + 1));
                if (curOrder + 1 > repactMaxOrder) repactMaxOrder = curOrder + 1;
            }
        }

        if (repeatCount > 0) componentOrder = repeatCount + 1;
        if (repactMaxOrder > componentOrder) componentOrder = repactMaxOrder;

        return defName + ((componentOrder > 0) ? "_" + componentOrder : "");
    }

    /**
     * 快速工具栏
     */
    ExtendTools() {
        return [
            ...super.ExtendTools(),
            {
                type: ButtonTool,
                caption: "",
                title: "展现配置",
                icon: `<svg t="1735540506723" class="icon" viewBox="0 0 1182 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="5282" width="16" height="16"><path d="M886.793615 0h-591.323944L0 512 295.613897 1024h591.323943L1182.647887 512z m-71.006948 897.754742H368.303474l-223.789671-387.581596 223.789671-387.533522h447.531268l223.741596 387.581597z" p-id="5283" fill="currentColor"></path><path d="M591.227793 512.384601m-162.013145 0a162.013146 162.013146 0 1 0 324.026291 0 162.013146 162.013146 0 1 0-324.026291 0Z" p-id="5284" fill="currentColor"></path></svg>`,
                onClick: () => {
                    let viewDisplayConfig = {
                        resTypeId: this.Properties.GetValue("resTypeId"),//资源类型ID
                        resViewId: this.Properties.GetValue("resViewId"),//视图ID
                        resDisplayId: this.Properties.GetValue("resDisplayId"),//展现ID
                        displayType: this.Properties.GetValue("resViewShowName"),//展现方式
                    };

                    const configModal = document.createElement('zl-resconfig');
                    $(document.body).append(configModal);
                    configModal.Open();
                    configModal.value = viewDisplayConfig;

                    configModal.onSave = (viewDisplayConfig) => {

                        this.Properties.BeginUpdate();
                        this.Properties.SetValue("resTypeId", viewDisplayConfig.resTypeId);
                        this.Properties.SetValue("resViewId", viewDisplayConfig.resViewId);
                        this.Properties.SetValue("resDisplayId", viewDisplayConfig.resDisplayId);
                        this.Properties.SetValue("resViewShowName", viewDisplayConfig.displayType);

                        this.Properties.SetValue("isSystemResource", viewDisplayConfig.isSystemResource);

                        //数据在初始化时，不自动加载数据，需要手动加载数据
                        let noAutoLoadData = this.Properties.GetValue("ManualDataModel");
                        if (noAutoLoadData === null || noAutoLoadData === undefined || noAutoLoadData === "") this.Properties.SetValue("ManualDataModel", viewDisplayConfig.noAutoLoadData);

                        this.Properties.EndUpdate();

                        this.Container.setAttribute("data-resDisplayName", viewDisplayConfig.displayType);//展现名称
                        this.Container.setAttribute("data-resViewName", viewDisplayConfig.resViewName);//视图名称
                        this.Container.setAttribute("data-resTypeName", viewDisplayConfig.resTypeName);//资源名称

                        let defName = viewDisplayConfig.displayType.replace(/[^\u4e00-\u9fa5a-zA-Z0-9_$]/g, '');

                        if (!this.Properties.GetValue("name")) {
                            //生成默认名称
                            this.Properties.SetValue("name", this.#generateName(defName));
                        }
                        else {
                            //当展现名称是否与组件名称不同时，提示是否同步修改组件的名称...
                            if (defName != this.Name) {
                                let curNewName = this.#generateName(defName);

                                let promise = zlMsgBox.Sure(`展现名称发生变化，是否同步将组件名称【${this.Name}】更改为【${curNewName}】?<br><b style="color:red">注意:组件名称调整后，自定义代码中涉及对组件名称的使用需要对应调整。</b>`);
                                promise.then((par) => {
                                    if (par == 1) {
                                        //基于修改后的展现修改名称
                                        this.Properties.SetValue("name", curNewName);
                                        MsgNotify.MsgIns.PublicMsg("property-sync-display", this.Properties);
                                    }
                                })
                            }
                        }


                        //触发命令响应
                        MsgNotify.MsgIns.PublicMsg("property-sync-display", this.Properties);

                        configModal.remove();
                    }

                    configModal.onClose = () => {
                        configModal.remove();
                    }
                }

            }
        ];
    }

    PropertyChange(modifyProps, sourceProps) {
        super.PropertyChange(modifyProps, sourceProps);

        modifyProps.props.forEach(propName => {
            if ("resTypeId, resViewId, resDisplayId".indexOf(propName) >= 0) {
                this.Resource[propName.replace("res", "")] = modifyProps[propName];
            }
        });
    }


    EnterDesignMode(designer) {
        super.EnterDesignMode(designer);
        if (!this.Resource.DisplayId) {
            this.LoadPlaceholder(this.component);
        }
    }

    QuitDesignMode() {
        super.QuitDesignMode();
        if (!this.Resource.DisplayId && this.component) {
            this.component.innerHTML = "";
        }
    }


    /**
     * 计算列宽
     * @param {*} data 需要计算的书
     * @param {*} columns 需要计算的列明细信息
     * @param {*} eleWidth 整个组件的宽度，用于计算最大列宽和最小列宽
     * @param {*} diffWidth 列宽差值，用于调整列宽
     * @param {*} view 视图信息
     * @returns {Array}列宽信息
     * 
     */
    CalculateColumnWidth(data, columns, eleWidth, diffWidth = 0, view) {
        const maxLength = eleWidth / 2;
        const colWidth = {};

        //初始列
        let showColumnCount = 0;
        const selectData = {};
        for (const column of columns) {
            if (column.show_tag == false) continue;
            showColumnCount++;
            //显示名称
            let column_display_name = column.column_display_name;
            if (column.column_display_name_exp) {
                column_display_name = Expression.ExecuteViewColumnExpression(column.column_display_name_exp, view, column.owner_resource_type_rel_id);
            }
            colWidth[column.owner_resource_type_rel_id] = {
                title: column_display_name,
                columnInfo: column
            };
            if (column.data_use_type_id == publicConstVar.数据类型.编码选项) {   //编码选项
                const regex = /data-option-code-list='([^']*)'/;
                const match = column.column_label_html.match(regex);
                if (match && match[1]) {
                    const optionCodeList = match[1];
                    const arrOptions = optionCodeList.split(",");
                    arrOptions.forEach(arrOption => {
                        const arrOneOption = arrOption.split("-")
                        selectData[arrOneOption[0]] = arrOneOption[1];
                    });
                }
            }
        }

        //每列选出最长的数据
        const updateWidth = {};
        for (var field in colWidth) {
            let textLength = 0;
            updateWidth[field] = {};
            let blnAddDiffWidth = false;
            let maxTextLength = 0;
            for (const oneData of data) {
                let value = '';
                if (colWidth[field].data_use_type_id == publicConstVar.数据类型.视图选项 || colWidth[field].data_use_type_id == publicConstVar.数据类型.明细简单选项) {
                    value = oneData[field + "_Name"] ?? "";
                    textLength = this.#TextWidth(value);
                } else if (colWidth[field].data_use_type_id == publicConstVar.数据类型.编码选项) {
                    value = selectData[oneData[field]] ?? "";
                    textLength = this.#TextWidth(value);
                } else if (colWidth[field].columnInfo.data_base_type_id == publicConstVar.数据基类.复合) {
                    value = oneData[field] ?? "";
                    textLength = this.#TextWidth(value, field, colWidth[field].columnInfo, true, colWidth[field].columnInfo.data_base_type_id, oneData, view);
                } else if (colWidth[field].columnInfo.data_base_type_id == publicConstVar.数据基类.文件) {
                    value = colWidth[field].value;
                    if (value) {
                        if (typeof value == "string") value = JSON.parse(value);
                        if (value.length > 0) {
                            value.forEach(item => {
                                let eachTextLength = this.#TextWidth(item.fileName);
                                if (textLength < eachTextLength) textLength = eachTextLength;
                            });
                        }
                    }
                } else {
                    value = oneData[field] ?? "";
                    if (typeof value !== "string") {
                        value = value.toString();
                    }
                    const textArray = (value).split("\n");
                    textArray.forEach(item => {
                        let eachTextLength = this.#TextWidth(item, field, colWidth[field].columnInfo, true, colWidth[field].columnInfo.data_base_type_id, oneData, view);
                        if (textLength < eachTextLength) textLength = eachTextLength;
                    });
                }
                if (maxTextLength < textLength) {
                    maxTextLength = textLength;
                }
            }
            updateWidth[field].valueWidth = maxTextLength;
            let titleLength = this.#TextWidth(colWidth[field].title);
            updateWidth[field].titleWidth = titleLength;
            if ((maxTextLength - diffWidth) < titleLength) {
                blnAddDiffWidth = true;
            }
            if (maxTextLength < titleLength) maxTextLength = titleLength;
            if (maxTextLength > maxLength) maxTextLength = maxLength;
            updateWidth[field].width = maxTextLength + (blnAddDiffWidth ? diffWidth : 0) + 25
        }

        if (data.length == 0) {
            let emptyMinLength = 0;
            if (showColumnCount <= 3) {
                emptyMinLength = eleWidth / 3;
                for (const field in updateWidth) {
                    updateWidth[field].width = emptyMinLength;
                }
            }
        }
        return updateWidth;
    }

    static testDiv;
    #cacheWidthMark = {};
    /**
     * 计算文本宽度
     * @param {any} text
     * @returns
     */
    #TextWidth(text, filed, column, blnValue, data_base_type_id, data, view) {
        if (!zlHrsViewDisplayComponent.testDiv) {
            zlHrsViewDisplayComponent.testDiv = document.createElement('div');
            zlHrsViewDisplayComponent.testDiv.className = "dx-widget";
            zlHrsViewDisplayComponent.testDiv.style.visibility = 'hidden';
            zlHrsViewDisplayComponent.testDiv.style.whiteSpace = 'nowrap';
            zlHrsViewDisplayComponent.testDiv.style.overflow = 'hidden';
            zlHrsViewDisplayComponent.testDiv.style.position = 'fixed';
            zlHrsViewDisplayComponent.testDiv.style.top = '-1000px';
            zlHrsViewDisplayComponent.testDiv.style.left = '-1000px';
            document.body.appendChild(zlHrsViewDisplayComponent.testDiv);
        }
        if (blnValue == true) {
            zlHrsViewDisplayComponent.testDiv.innerHTML = "";
            new Marks({
                column: column,
                view: view,
                data: data,
                component: this,
                allowSwitchDomain: this.AllowSwitchDomain,
                disabled: true,
                container: zlHrsViewDisplayComponent.testDiv,
            })
        } else {
            zlHrsViewDisplayComponent.testDiv.innerHTML = text;
        }
        let width = zlHrsViewDisplayComponent.testDiv.offsetWidth;
        return width
    }

    /**
     * 显示资源描述信息
     * @param {HTMLElement} container - 容器元素,用于放置资源描述项
     * @param {Object} view - 视图对象,包含描述属性配置
     * @description 根据视图配置在容器中创建并显示资源描述项,包括名称和值两部分,支持按sno排序
     */
    ShowResourceDescribe(container, view,) {
        if (!container || !view) return;
        if (view.is_show_desc_prop != true) return;
        container.innerHTML = '';
        const descProps = view.descProps;
        if (!descProps) return;
        //排序
        descProps.sort((a, b) => {
            return a.sno - b.sno;
        });

        descProps.forEach(descProp => {
            const itemContainer = document.createElement('div');
            itemContainer.className = 'zl-resource-describe-item';

            const name = document.createElement('div');
            name.className = 'zl-resource-describe-name';
            name.textContent = descProp.name;
            itemContainer.appendChild(name);

            const value = document.createElement('div');
            value.className = 'zl-resource-describe-value';
            value.innerHTML = descProp.html;
            itemContainer.appendChild(value);

            const mark = value.firstElementChild;
            mark.setAttribute("disabled", "disabled");
            if (descProp.value_text) mark.text = descProp.value_text;

            container.appendChild(itemContainer);
        });
    }

    /**
     * 创建服务端数据过滤栏和切片器本地过滤栏
     * @param {*} container 容器 
     * @param {*} view 视图
     * @param {*} data 所有数据
     * @param {*} reLoad 是否重新加载
     * @param {*} callBack 回调函数
     * @returns 
     */
    CreateDataFilter(container, view, data, reLoad, callBack) {
        //创建服务端数据过滤栏
        if (reLoad !== true) {//重新初始化时，不用重新初始化服务过滤，因为服务过滤项的条件值不会随数据变化
            if (view.view_query_filter_list && view.view_query_filter_list.length > 0) {
                const serviceFilterContainer = document.createElement('div');
                serviceFilterContainer.className = 'zl-data-service-filter-container';
                container.appendChild(serviceFilterContainer);
                this.#CreateServiceFilter(serviceFilterContainer, view, data, reLoad, callBack);
            };
        }
        if (view.column_filter_position_list && view.column_filter_position_list.length > 0) {
            let localFilterContainer = container.querySelector(".zl-data-local-filter-container");
            if (!localFilterContainer) {
                localFilterContainer = document.createElement('div');
                localFilterContainer.className = 'zl-data-local-filter-container';
                container.appendChild(localFilterContainer);
            }
            this.#CreateLocalFilter(localFilterContainer, view, data, reLoad, callBack);
        }
    }

    //#region 服务端数据过滤栏
    /**
     * 创建服务端数据过滤栏
     * @param {*} container 容器 
     * @param {*} view 视图
     * @param {*} data 所有数据
     * @param {*} reLoad 是否重新加载
     * @param {*} callBack 回调函数
     * @returns 
     */
    #CreateServiceFilter(container, view, data, reLoad, callBack) {
        const _this = this;
        const filterList = view.view_query_filter_list;
        if (reLoad) {
            if (!filterList || filterList.length == 0) return;
        }


        //排序
        filterList.sort(function (a, b) {
            return a.filter_no - b.filter_no;
        });

        filterList.forEach(item => {
            const columnData = view.view_columns.find(x => x.owner_resource_type_rel_id == item.resource_type_rel_id);
            if (!columnData) return;

            //分组容器
            const filterGroup = document.createElement('div');
            filterGroup.classList.add('zl-filter-group');
            filterGroup.setAttribute("data-id", columnData.owner_resource_type_rel_id);
            filterGroup.setAttribute("filter_resource_detail_rel_id", item.resource_detail_rel_id);//过滤条件的明细ID
            container.appendChild(filterGroup);

            //名称
            const name = document.createElement("span")
            name.textContent = item.filter_name;
            name.classList.add('zl-filter-name');
            filterGroup.appendChild(name);

            if (columnData.data_base_type_id === publicConstVar.数据基类.日期) {
                filterGroup.setAttribute("range", true);
                //开始日期
                const startMarkClass = new Marks({
                    column: columnData,
                    view: view,
                    data: {},
                    component: this,
                    allowSwitchDomain: this.AllowSwitchDomain,
                    disabled: false,
                })

                startMarkClass.mark.className = "Data zl-filter-item zl-filter-item-start";
                startMarkClass.mark.setAttribute("data-filter-sign", item.filter_sign);
                startMarkClass.mark.removeAttribute("disabled");
                startMarkClass.mark.value = this.beforeValue.service[item.resource_detail_rel_id + "_start"];
                filterGroup.appendChild(startMarkClass.mark);

                //中间的横线
                const middleLine = document.createElement("span");
                middleLine.classList.add('zl-filter-middle-line');
                middleLine.textContent = "-";
                filterGroup.appendChild(middleLine);
                //结束日期
                const endMarkClass = new Marks({
                    column: columnData,
                    view: view,
                    data: {},
                    component: this,
                    allowSwitchDomain: this.AllowSwitchDomain,
                    disabled: false,
                })

                endMarkClass.mark.className = "Data zl-filter-item zl-filter-item-end";
                endMarkClass.mark.setAttribute("data-filter-sign", item.filter_sign);
                endMarkClass.mark.removeAttribute("disabled");
                endMarkClass.mark.value = this.beforeValue.service[item.resource_detail_rel_id + "_end"];
                filterGroup.appendChild(endMarkClass.mark);
            } else if (columnData.data_base_type_id === publicConstVar.数据基类.文本) {
                const textElement = document.createElement("input");
                textElement.type = "text";
                textElement.className = "Data zl-filter-item";
                textElement.setAttribute("data-filter-sign", item.filter_sign);
                textElement.setAttribute("data-id", columnData.owner_resource_type_rel_id);
                filterGroup.appendChild(textElement);
            } else if (columnData.data_base_type_id === publicConstVar.数据基类.是否) {
                const trueContainer = document.createElement("span");
                trueContainer.classList.add('zl-filter-item');
                trueContainer.classList.add('zl-filter-item-bool');
                const trueDom = document.createElement("input");
                trueDom.type = "checkbox";
                trueDom.className = "Data zl-filter-item zl-filter-item-true";
                trueDom.setAttribute("data-filter-sign", item.filter_sign);
                trueDom.setAttribute("data-id", columnData.owner_resource_type_rel_id);
                trueDom.checked = this.beforeValue.service[item.resource_detail_rel_id + "_true"];
                trueContainer.appendChild(trueDom);
                const trueText = document.createElement("span");
                trueText.textContent = "是";
                trueContainer.appendChild(trueText);
                filterGroup.appendChild(trueContainer);

                const falseContainer = document.createElement("span");
                falseContainer.classList.add('zl-filter-item');
                falseContainer.classList.add('zl-filter-item-bool');
                const falseDom = document.createElement("input");
                falseDom.type = "checkbox";
                falseDom.className = "Data zl-filter-item zl-filter-item-false";
                falseDom.setAttribute("data-filter-sign", item.filter_sign);
                falseDom.setAttribute("data-id", columnData.owner_resource_type_rel_id);
                falseDom.checked = this.beforeValue.service[item.resource_detail_rel_id + "_false"];
                falseContainer.appendChild(falseDom);
                const falseText = document.createElement("span");
                falseText.textContent = "否";
                falseContainer.appendChild(falseText);
                filterGroup.appendChild(falseContainer);

            } else if (columnData.data_base_type_id === publicConstVar.数据基类.数字) {
                const startMarkClass = new Marks({
                    column: columnData,
                    view: view,
                    data: {},
                    component: this,
                    allowSwitchDomain: this.AllowSwitchDomain,
                    disabled: false,
                })
                startMarkClass.mark.className = "Data zl-filter-item zl-filter-item-start";
                startMarkClass.mark.setAttribute("data-filter-sign", item.filter_sign);
                startMarkClass.mark.removeAttribute("disabled");
                startMarkClass.mark.value = this.beforeValue.service[item.resource_detail_rel_id + "_start"];
                filterGroup.appendChild(startMarkClass.mark);

                //中间的横线
                const middleLine = document.createElement("span");
                middleLine.classList.add('zl-filter-middle-line');
                middleLine.textContent = "-";
                filterGroup.appendChild(middleLine);
                const endMarkClass = new Marks({
                    column: columnData,
                    view: view,
                    data: {},
                    component: this,
                    allowSwitchDomain: this.AllowSwitchDomain,
                    disabled: false,
                })
                endMarkClass.mark.className = "Data zl-filter-item zl-filter-item-end";
                endMarkClass.mark.setAttribute("data-filter-sign", item.filter_sign);
                endMarkClass.mark.removeAttribute("disabled");
                endMarkClass.mark.value = this.beforeValue.service[item.resource_detail_rel_id + "_end"];
                filterGroup.setAttribute("range", true);
                filterGroup.appendChild(endMarkClass.mark);
            } else if (columnData.data_use_type_id === publicConstVar.数据类型.视图选项 || columnData.data_use_type_id === publicConstVar.数据类型.明细简单选项) {
                const markClass = new Marks({
                    column: columnData,
                    view: view,
                    data: {},
                    component: this,
                    allowSwitchDomain: this.AllowSwitchDomain,
                    disabled: false,
                })
                markClass.mark.className = "Data zl-filter-item";
                markClass.mark.setAttribute("data-filter-sign", item.filter_sign);
                if (item.dataAuthorityFilter) markClass.mark.setAttribute("data-authority-filter", true);
                markClass.mark.removeAttribute("disabled");
                filterGroup.appendChild(markClass.mark);
                OptionBuffer.RequestOptionBufferNoCache(
                    [
                        {
                            "key": columnData.column_id,
                            "option": {
                                "columnId": columnData.column_id,
                                "OpView_Id": columnData.OpView_Id,
                                "OpView_Data_Source": columnData.OpView_Data_Source,
                                "newOption": true,
                                "DataAuthorityFilter": item.dataAuthorityFilter
                            },
                            callBack: function (optionDatas) {
                                try {
                                    if (optionDatas) {
                                        markClass.mark.option_value(optionDatas);
                                        //根据选项权限过滤一次数据
                                        let filterData = JSON.parse(JSON.stringify(data));
                                        const allViewSelect = container.querySelectorAll("hrs-select-view");
                                        for (let i = 0; i < allViewSelect.length; i++) {
                                            const dataAuthorityFilter = allViewSelect[i].getAttribute("data-authority-filter");
                                            if (dataAuthorityFilter == "true") {
                                                const optionData = allViewSelect[i].GetAllItem();
                                                const owner_resource_type_rel_id = allViewSelect[i].getAttribute("data-id");
                                                filterData = filterData.filter(function (dataItem) {
                                                    for (let i = 0; i < optionData.length; i++) {
                                                        const findOption = optionData.find(m => m.id == dataItem[owner_resource_type_rel_id])
                                                        if (findOption) {
                                                            return dataItem;
                                                        }
                                                    };
                                                })
                                            }
                                        }
                                        callBack(filterData);
                                    }
                                } catch (e) {
                                    zlHint.Error("选项下拉初始化异常 ", columnData, e);
                                }
                            }
                        }
                    ]
                )
                markClass.mark.value = this.beforeValue.service[item.resource_detail_rel_id];
            } else {
                const markClass = new Marks({
                    column: columnData,
                    view: view,
                    data: {},
                    component: this,
                    allowSwitchDomain: this.AllowSwitchDomain,
                    disabled: false,
                })
                markClass.mark.className = "Data zl-filter-item";
                markClass.mark.setAttribute("data-filter-sign", item.filter_sign);
                markClass.mark.removeAttribute("disabled");
                filterGroup.appendChild(markClass.mark);
                markClass.mark.value = this.beforeValue.service[item.resource_detail_rel_id];
            }
        })

        //查询按钮
        const filterBtn = document.createElement("bottom");
        filterBtn.className = `zl-btn zl-primary view-filter-button`;
        filterBtn.textContent = "查询";
        container.appendChild(filterBtn);
        filterBtn.onclick = function () {
            _this.GetServiceFilterData(container, view, callBack);
        }
    }

    /**
     * 查询服务端数据
     * @param {*} container 
     * @param {*} view 
     * @param {*} callBack 
     * @returns 
     */
    GetServiceFilterData(container, view, callBack) {
        let matching = [];
        const viewSelectOptions = {};
        const filterGroups = container.querySelectorAll(".zl-filter-group");
        if (filterGroups.length === 0) return;
        for (let filterGroup of filterGroups) {
            const owner_resource_type_rel_id = filterGroup.getAttribute("data-id");
            const filter_resource_detail_rel_id = filterGroup.getAttribute("filter_resource_detail_rel_id");//过滤条件的明细ID
            let range = false;
            if (filterGroup.getAttribute("range") === "true") {
                range = true; //范围
            }
            if (range === false) {
                const findColumn = view.view_columns.find(m => m.owner_resource_type_rel_id == owner_resource_type_rel_id);
                if (findColumn) {
                    if (findColumn.data_base_type_id === publicConstVar.数据基类.是否) {
                        const trueDom = filterGroup.querySelector(".zl-filter-item-true");
                        const falseDom = filterGroup.querySelector(".zl-filter-item-false");
                        this.beforeValue.service[filter_resource_detail_rel_id + "_true"] = trueDom.checked;
                        this.beforeValue.service[filter_resource_detail_rel_id + "_false"] = falseDom.checked;
                        if (trueDom.checked) {
                            matching.push({
                                "relId": owner_resource_type_rel_id,
                                "isOr": false,
                                "compare": "=",
                                "val": true
                            });
                        } else if (falseDom.checked) {
                            matching.push({
                                "relId": owner_resource_type_rel_id,
                                "isOr": false,
                                "compare": "=",
                                "val": false
                            });
                        }
                    } else if (findColumn.data_base_type_id === publicConstVar.数据基类.文本) {
                        const mark = filterGroup.querySelector(".Data");
                        const value = mark.value.trim();
                        if (value) {
                            this.beforeValue.service[filter_resource_detail_rel_id] = value;
                            matching.push({
                                "relId": owner_resource_type_rel_id,
                                "isOr": false,
                                "compare": mark.getAttribute("data-filter-sign"),
                                "val": value
                            });
                        }
                    } else {
                        const mark = filterGroup.querySelector(".Data");
                        if (findColumn.data_use_type_id === publicConstVar.数据类型.视图选项 || findColumn.data_use_type_id === publicConstVar.数据类型.明细简单选项) {
                            const dataAuthorityFilter = mark.getAttribute("data-authority-filter");
                            if (dataAuthorityFilter == "true") {
                                const optionData = mark.GetAllItem();
                                viewSelectOptions[owner_resource_type_rel_id] = optionData;
                            }
                        }
                        const value = mark.value;
                        if (value) {
                            this.beforeValue.service[filter_resource_detail_rel_id] = value;
                            matching.push({
                                "relId": owner_resource_type_rel_id,
                                "isOr": false,
                                "compare": mark.getAttribute("data-filter-sign"),
                                "val": value
                            });
                        }
                    }
                }
            } else {
                const startMark = filterGroup.querySelector(".zl-filter-item-start");
                const endMark = filterGroup.querySelector(".zl-filter-item-end");
                const startValue = startMark.value;
                const endValue = endMark.value;
                if (startValue) {
                    this.beforeValue.service[filter_resource_detail_rel_id + "_start"] = startValue;
                    matching.push({
                        "relId": owner_resource_type_rel_id,
                        "isOr": false,
                        "compare": ">=",
                        "val": startValue
                    });
                }
                if (endValue) {
                    this.beforeValue.service[filter_resource_detail_rel_id + "_end"] = endValue;
                    matching.push({
                        "relId": owner_resource_type_rel_id,
                        "isOr": false,
                        "compare": "<=",
                        "val": endValue
                    });
                }
            }
        }

        //联动条件
        if (this.ownerContextObj) {
            const linkConfig = this.ownerContextObj?._lastLinkParent?.ele?._linkCfgs;
            if (linkConfig && linkConfig.length > 0) {
                const parentData = this.ownerContextObj.GetParentLinkData();
                if (parentData && Array.isArray(parentData)) {
                    for (let i = 0; i < parentData.length; i++) {
                        matching.push({
                            "relId": parentData[i].key,
                            "isOr": false,
                            "compare": "=",
                            "val": parentData[i].value
                        });
                    }
                }
            }
        }

        let filterData = webapi.GetResData(view.view_type_id, view.view_id, null, matching, view.source, this.AllowSwitchDomain);

        //根据选项权限，对数据进行二次过滤
        for (let key in viewSelectOptions) {
            const optionData = viewSelectOptions[key];
            filterData = filterData.filter(function (dataItem) {
                for (let i = 0; i < optionData.length; i++) {
                    const findOption = optionData.find(m => m.id == dataItem[key])
                    if (findOption) {
                        return dataItem;
                    }
                };
            })
        }

        callBack(filterData);
    }
    //#endregion

    //#region  日期切片本地过滤
    #CreateLocalFilter(container, view, data, reLoad, callBack) {
        const _this = this;
        // if (!data || data.length === 0) return;
        const filterList = view.column_filter_position_list;
        if (reLoad) {
            if (!filterList || filterList.length == 0) return;
        }
        container.innerHTML = "";

        //处理数据
        let textColumns = [];
        let selectColumns = [];
        let dateColumns = [];
        filterList.forEach(item => {
            const columnData = view.view_columns.find(x => x.owner_resource_type_rel_id == item.resource_type_rel_id);
            if (columnData) {
                if (columnData.data_base_type_id === publicConstVar.数据基类.日期 && item.time_slicing_range) {
                    dateColumns.push(columnData.owner_resource_type_rel_id);
                }
                if (columnData.data_base_type_id === publicConstVar.数据基类.文本) {
                    textColumns.push(columnData.owner_resource_type_rel_id);
                }
                if (columnData.data_base_type_id === publicConstVar.数据基类.选项) {
                    selectColumns.push(columnData.owner_resource_type_rel_id);
                }
            }
        });
        const filterDate = {};
        data.forEach(oneData => {
            dateColumns.forEach(owner_resource_type_rel_id => {
                const value = oneData[owner_resource_type_rel_id];
                if (!filterDate[owner_resource_type_rel_id]) {
                    filterDate[owner_resource_type_rel_id] = [];
                }
                if (filterDate[owner_resource_type_rel_id].indexOf(value) == -1 && value) {
                    filterDate[owner_resource_type_rel_id].push(value);
                }
            });
            textColumns.forEach(owner_resource_type_rel_id => {
                const value = oneData[owner_resource_type_rel_id];
                if (!filterDate[owner_resource_type_rel_id]) {
                    filterDate[owner_resource_type_rel_id] = [];
                }
                if (filterDate[owner_resource_type_rel_id].indexOf(value) == -1 && value) {
                    filterDate[owner_resource_type_rel_id].push(value);
                }
            });
            selectColumns.forEach(owner_resource_type_rel_id => {
                const value = oneData[owner_resource_type_rel_id];
                if (!filterDate[owner_resource_type_rel_id]) {
                    filterDate[owner_resource_type_rel_id] = [];
                }
                const findDate = filterDate[owner_resource_type_rel_id].find(m => m.value == value);
                if (!findDate && value) {
                    filterDate[owner_resource_type_rel_id].push({
                        text: oneData[owner_resource_type_rel_id + "_Name"],
                        value: oneData[owner_resource_type_rel_id]
                    });
                }
            });
        });

        //排序
        filterList.sort(function (a, b) {
            return a.filter_no - b.filter_no;
        });

        filterList.forEach(item => {
            const columnData = view.view_columns.find(x => x.owner_resource_type_rel_id == item.resource_type_rel_id);
            if (!columnData) return;

            //分组容器
            const filterGroup = document.createElement('div');
            filterGroup.classList.add('zl-filter-group');
            filterGroup.setAttribute("data-id", columnData.owner_resource_type_rel_id);
            filterGroup.setAttribute("filter_resource_detail_rel_id", item.resource_detail_rel_id);//过滤条件的明细ID
            if (item.time_slicing_range) filterGroup.setAttribute("time_slicing_range", item.time_slicing_range);
            container.appendChild(filterGroup);

            //名称
            const name = document.createElement("span")
            name.textContent = item.filter_name;
            name.classList.add('zl-filter-name');
            filterGroup.appendChild(name);

            if (columnData.data_base_type_id === publicConstVar.数据基类.日期) {
                //切片
                if (item.time_slicing_range) {
                    const dataDate = [];
                    const findFilterDate = filterDate[columnData.owner_resource_type_rel_id] ?? [];
                    findFilterDate.forEach(oneData => {
                        let date = {};
                        if (item.time_slicing_range === "年") {
                            date.text = new Date(oneData).getFullYear();
                            date.order = new Date(oneData).getFullYear();
                            date.value = new Date(oneData).getFullYear();
                        } else if (item.time_slicing_range === "月") {
                            date.text = new Date(oneData).getFullYear() + "-" + (new Date(oneData).getMonth() + 1).toString().padStart(2, '0');
                            date.order = new Date(oneData).getFullYear() + (new Date(oneData).getMonth() + 1).toString().padStart(2, '0');
                            date.value = new Date(oneData).getFullYear() + "-" + (new Date(oneData).getMonth() + 1).toString().padStart(2, '0');
                        } else if (item.time_slicing_range === "日") {
                            date.text = new Date(oneData).getFullYear() + "-" + (new Date(oneData).getMonth() + 1).toString().padStart(2, '0') + "-" + new Date(oneData).getDate();
                            date.order = new Date(oneData).getFullYear() + (new Date(oneData).getMonth() + 1).toString().padStart(2, '0') + new Date(oneData).getDate();
                            date.value = new Date(oneData).getFullYear() + "-" + (new Date(oneData).getMonth() + 1).toString().padStart(2, '0') + "-" + new Date(oneData).getDate();
                        } else if (item.time_slicing_range === "季") {
                            date.text = new Date(oneData).getFullYear() + "-Q" + Math.ceil((new Date(oneData).getMonth() + 1) / 3);
                            date.order = new Date(oneData).getFullYear() + Math.ceil((new Date(oneData).getMonth() + 1) / 3).toString();
                            date.value = new Date(oneData).getFullYear() + "-Q" + Math.ceil((new Date(oneData).getMonth() + 1) / 3);
                        } else if (item.time_slicing_range === "周") {
                            const value = new Date(oneData).getFullYear() + "-W" + _this.#GetWeekNumber(oneData);
                            const weekDateRange = this.#GetWeekDateRange(value);
                            const weekDateStart = `${weekDateRange.dateStart.getMonth() + 1}/${weekDateRange.dateStart.getDate()}`;
                            const weekDateEnd = `${weekDateRange.dateEnd.getMonth() + 1}/${weekDateRange.dateEnd.getDate()}`;
                            date.text = `${value}(${weekDateStart} - ${weekDateEnd})`;
                            date.order = new Date(oneData).getFullYear() + _this.#GetWeekNumber(oneData).toString();
                            date.value = value;
                        }
                        const findDate = dataDate.find(m => m.value == date.value);
                        if (!findDate) {
                            dataDate.push(date);
                        }
                    });

                    //排序
                    dataDate.sort((a, b) => {
                        return Number(a.order) - Number(b.order);
                    });
                    const dateElement = document.createElement("div");
                    dateElement.className = "Data zl-filter-item";
                    dateElement.setAttribute("data-filter-sign", item.filter_sign);
                    dateElement.setAttribute("data-id", columnData.owner_resource_type_rel_id);
                    dateElement.setAttribute("data-type", "date");
                    filterGroup.appendChild(dateElement);
                    $(dateElement).dxSelectBox({
                        dataSource: dataDate,
                        displayExpr: 'text',
                        valueExpr: 'value',
                        value: this.beforeValue.location[item.resource_detail_rel_id + "_" + item.time_slicing_range],
                        searchEnabled: true,
                        onValueChanged: function (e) {
                            _this.GetLocalFilterData(container, view, data, callBack);
                        }
                    }).dxSelectBox('instance');
                } else {
                    //非切片，显示日期范围
                    filterGroup.setAttribute("range", true);
                    //开始日期
                    const startMarkClass = new Marks({
                        column: columnData,
                        view: view,
                        data: {},
                        component: this,
                        allowSwitchDomain: this.AllowSwitchDomain,
                        disabled: false,
                    })

                    startMarkClass.mark.className = "Data zl-filter-item zl-filter-item-start";
                    startMarkClass.mark.setAttribute("data-filter-sign", item.filter_sign);
                    startMarkClass.mark.removeAttribute("disabled");
                    startMarkClass.mark.value = this.beforeValue.service[item.resource_detail_rel_id + "_start"];
                    startMarkClass.mark.setAttribute("data-type", "date");
                    filterGroup.appendChild(startMarkClass.mark);
                    startMarkClass.mark.onchange = function (e) {
                        _this.GetLocalFilterData(container, view, data, callBack);
                    }

                    //中间的横线
                    const middleLine = document.createElement("span");
                    middleLine.classList.add('zl-filter-middle-line');
                    middleLine.textContent = "-";
                    filterGroup.appendChild(middleLine);
                    //结束日期
                    const endMarkClass = new Marks({
                        column: columnData,
                        view: view,
                        data: {},
                        component: this,
                        allowSwitchDomain: this.AllowSwitchDomain,
                        disabled: false,
                    })
                    endMarkClass.mark.className = "Data zl-filter-item zl-filter-item-end";
                    endMarkClass.mark.setAttribute("data-filter-sign", item.filter_sign);
                    endMarkClass.mark.removeAttribute("disabled");
                    endMarkClass.mark.value = this.beforeValue.service[item.resource_detail_rel_id + "_end"];
                    endMarkClass.mark.setAttribute("data-type", "date");
                    filterGroup.appendChild(endMarkClass.mark);
                    endMarkClass.mark.onchange = function (e) {
                        _this.GetLocalFilterData(container, view, data, callBack);
                    }
                }
            } else if (columnData.data_base_type_id === publicConstVar.数据基类.文本) {
                const findFilterDate = filterDate[columnData.owner_resource_type_rel_id] ?? [];
                const dateElement = document.createElement("div");
                dateElement.className = "Data zl-filter-item";
                dateElement.setAttribute("data-filter-sign", item.filter_sign);
                dateElement.setAttribute("data-id", columnData.owner_resource_type_rel_id);
                dateElement.setAttribute("data-type", "text");
                filterGroup.appendChild(dateElement);
                $(dateElement).dxSelectBox({
                    dataSource: findFilterDate,
                    searchEnabled: true,
                    value: this.beforeValue.service[item.resource_detail_rel_id],
                    onValueChanged: function (e) {
                        _this.GetLocalFilterData(container, view, data, callBack);
                    }
                }).dxSelectBox('instance');
            } else if (columnData.data_base_type_id === publicConstVar.数据基类.是否) {
                const trueContainer = document.createElement("span");
                trueContainer.classList.add('zl-filter-item');
                trueContainer.classList.add('zl-filter-item-bool');
                const trueDom = document.createElement("input");
                trueDom.type = "checkbox";
                trueDom.className = "Data zl-filter-item zl-filter-item-true";
                trueDom.setAttribute("data-filter-sign", item.filter_sign);
                trueDom.setAttribute("data-id", columnData.owner_resource_type_rel_id);
                trueDom.checked = this.beforeValue.service[item.resource_detail_rel_id + "_true"];
                trueDom.setAttribute("data-type", "bool");
                trueContainer.appendChild(trueDom);
                const trueText = document.createElement("span");
                trueText.textContent = "是";
                trueContainer.appendChild(trueText);
                filterGroup.appendChild(trueContainer);
                trueDom.onchange = function (e) {
                    _this.GetLocalFilterData(container, view, data, callBack);
                }

                const falseContainer = document.createElement("span");
                falseContainer.classList.add('zl-filter-item');
                falseContainer.classList.add('zl-filter-item-bool');
                const falseDom = document.createElement("input");
                falseDom.type = "checkbox";
                falseDom.className = "Data zl-filter-item zl-filter-item-false";
                falseDom.setAttribute("data-filter-sign", item.filter_sign);
                falseDom.setAttribute("data-id", columnData.owner_resource_type_rel_id);
                falseDom.checked = this.beforeValue.service[item.resource_detail_rel_id + "_false"];
                falseDom.setAttribute("data-type", "bool");
                falseContainer.appendChild(falseDom);
                const falseText = document.createElement("span");
                falseText.textContent = "否";
                falseContainer.appendChild(falseText);
                filterGroup.appendChild(falseContainer);
                falseDom.onchange = function (e) {
                    _this.GetLocalFilterData(container, view, data, callBack);
                }
            } else if (columnData.data_base_type_id === publicConstVar.数据基类.数字) {
                const startMarkClass = new Marks({
                    column: columnData,
                    view: view,
                    data: {},
                    component: this,
                    allowSwitchDomain: this.AllowSwitchDomain,
                    disabled: false,
                })
                startMarkClass.mark.className = "Data zl-filter-item zl-filter-item-start";
                startMarkClass.mark.setAttribute("data-filter-sign", item.filter_sign);
                startMarkClass.mark.removeAttribute("disabled");
                startMarkClass.mark.value = this.beforeValue.service[item.resource_detail_rel_id + "_start"];
                startMarkClass.mark.setAttribute("data-type", "number");
                filterGroup.appendChild(startMarkClass.mark);
                startMarkClass.mark.onchange = function (e) {
                    _this.GetLocalFilterData(container, view, data, callBack);
                }

                //中间的横线
                const middleLine = document.createElement("span");
                middleLine.classList.add('zl-filter-middle-line');
                middleLine.textContent = "-";
                filterGroup.appendChild(middleLine);

                const endMarkClass = new Marks({
                    column: columnData,
                    view: view,
                    data: {},
                    component: this,
                    allowSwitchDomain: this.AllowSwitchDomain,
                    disabled: false,
                })
                endMarkClass.mark.className = "Data zl-filter-item zl-filter-item-end";
                endMarkClass.mark.setAttribute("data-filter-sign", item.filter_sign);
                endMarkClass.mark.removeAttribute("disabled");
                endMarkClass.mark.value = this.beforeValue.service[item.resource_detail_rel_id + "_end"];
                endMarkClass.mark.setAttribute("data-type", "number");
                filterGroup.setAttribute("range", true);
                filterGroup.appendChild(endMarkClass.mark);
                endMarkClass.mark.onchange = function (e) {
                    _this.GetLocalFilterData(container, view, data, callBack);
                }
            } else if (columnData.data_base_type_id === publicConstVar.数据基类.选项) {
                const markClass = new Marks({
                    column: columnData,
                    view: view,
                    data: {},
                    component: this,
                    allowSwitchDomain: this.AllowSwitchDomain,
                    disabled: false,
                })
                markClass.mark.className = "Data zl-filter-item";
                markClass.mark.setAttribute("data-filter-sign", item.filter_sign);
                markClass.mark.setAttribute("data-type", "text");
                if (item.dataAuthorityFilter) markClass.mark.setAttribute("data-authority-filter", true);
                markClass.mark.removeAttribute("disabled");
                filterGroup.appendChild(markClass.mark);

                const optionValue = filterDate[columnData.owner_resource_type_rel_id] ?? [];
                if (columnData.data_use_type_id === publicConstVar.数据类型.视图选项 || columnData.data_use_type_id === publicConstVar.数据类型.明细简单选项) {
                    let filter = "";
                    optionValue.forEach(optionValueItem => {
                        filter = filter + ` || resource_detail_id=${optionValueItem.value}`;
                    })
                    if (filter) {
                        filter = filter.substring(4);
                        OptionBuffer.RequestOptionBufferNoCache(
                            [
                                {
                                    "key": columnData.column_id,
                                    "option": {
                                        "columnId": columnData.column_id,
                                        "OpView_Id": columnData.OpView_Id,
                                        "OpView_Data_Source": columnData.OpView_Data_Source,
                                        "newOption": true,
                                        "Filter": filter,
                                        "DataAuthorityFilter": item.dataAuthorityFilter
                                    },
                                    callBack: function (optionDatas) {
                                        try {
                                            if (optionDatas) {
                                                markClass.mark.option_value(optionDatas);
                                                _this.GetLocalFilterData(container, view, data, callBack);
                                            }
                                        } catch (e) {
                                            zlHint.Error("选项下拉初始化异常 ", columnData, e);
                                        }
                                    }
                                }
                            ]
                        )
                    }
                } else if (columnData.data_use_type_id === publicConstVar.数据类型.简单选项) {
                    let optionList = markClass.mark.getAttribute("data-option-text-list");
                    optionList = optionList.split(",");
                    const bindOption = [];
                    optionValue.forEach(option => {
                        if (optionList.indexOf(option.value) > -1) {
                            bindOption.push(option.value);
                        }
                    });
                    markClass.mark.option_value(bindOption);
                } else if (columnData.data_use_type_id === publicConstVar.数据类型.编码选项) {
                    let optionList = markClass.mark.getAttribute("data-option-code-list");
                    optionList = optionList.split(",");
                    const bindOption = [];
                    optionValue.forEach(option => {
                        optionList.forEach(item => {
                            const subItem = item.split("|");
                            if (subItem[0] == option.value) {
                                bindOption.push({
                                    code: subItem[0],
                                    name: subItem[1]
                                });
                            }
                        });
                    })
                    markClass.mark.option_value(bindOption);
                }
                markClass.mark.value = this.beforeValue.service[item.resource_detail_rel_id];
                markClass.mark.onchange = function (e) {
                    _this.GetLocalFilterData(container, view, data, callBack);
                }
            } else {
                const markClass = new Marks({
                    column: columnData,
                    view: view,
                    data: {},
                    component: this,
                    allowSwitchDomain: this.AllowSwitchDomain,
                    disabled: false,
                })
                markClass.mark.className = "Data zl-filter-item";
                markClass.mark.setAttribute("data-filter-sign", item.filter_sign);
                markClass.mark.removeAttribute("disabled");
                filterGroup.appendChild(markClass.mark);
                markClass.mark.value = this.beforeValue.service[item.resource_detail_rel_id];
                markClass.mark.setAttribute("data-type", "text");
                markClass.mark.onchange = function (e) {
                    _this.GetLocalFilterData(container, view, data, callBack);
                }
            }
        })
        _this.GetLocalFilterData(container, view, data, callBack);
    }

    /**
     * 将日期转换为周
     * @param {*} date 
     * @returns 
     */
    #GetWeekNumber(date) {
        // 如果传入的参数是字符串，则转换为Date对象
        if (typeof date === 'string') {
            date = new Date(date);
        }

        // 获取年份的第一天（1月1日）
        const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
        // 计算第一天是星期几（0代表星期日，1代表星期一，...，6代表星期六）
        const dayOfWeek = firstDayOfYear.getDay() || 7; // 如果getDay()返回0，则认为是星期日，将其视为7

        // 计算传入日期与年初相差的天数（包括这一天）
        const daysDiff = (date - firstDayOfYear) / (24 * 60 * 60 * 1000); // 转换为天数

        // 计算这是年的第几周（ISO周数）
        const weekNumber = Math.ceil((daysDiff + dayOfWeek) / 7);
        return weekNumber;
    }

    /**
     * 将周转换为时间范围
     * @param {*} weekString 周字符串
     * @returns 
     */
    #GetWeekDateRange(weekString) {
        // 解析年份和周数
        const [year, week] = weekString.split('-W').map(Number);

        // 验证周数范围 (1-53)
        if (week < 1 || week > 53) {
            throw new Error('不是有效的日期范围');
        }

        // 创建一个简单的日期对象，设置为该年的1月4日（ISO周定义的关键日期）
        const date = new Date(Date.UTC(year, 0, 4, 0, 0, 0, 0));

        // 获取1月4日是星期几 (0=周日, 1=周一, ..., 6=周六)
        const dayOfWeek = date.getUTCDay();

        // 计算该年第一周的周一
        const firstWeekMonday = new Date(date);
        firstWeekMonday.setUTCDate(4 - (dayOfWeek === 0 ? 7 : dayOfWeek) + 1);

        // 计算目标周的周一
        const targetWeekMonday = new Date(firstWeekMonday);
        targetWeekMonday.setUTCDate(firstWeekMonday.getUTCDate() + (week - 1) * 7);

        // 计算目标周的周日
        const targetWeekSunday = new Date(targetWeekMonday);
        targetWeekSunday.setUTCDate(targetWeekMonday.getUTCDate() + 6);

        return {
            dateStartSting: targetWeekMonday.toLocaleDateString(),
            dateEndString: targetWeekSunday.toLocaleDateString(),
            dateStart: targetWeekMonday,
            dateEnd: targetWeekSunday,
        };
    }

    GetLocalFilterData(container, view, data, callBack) {
        let matching = [];
        const viewSelectOptions = {};
        const filterGroups = container.querySelectorAll(".zl-filter-group");
        if (filterGroups.length === 0) return;
        for (let filterGroup of filterGroups) {
            const owner_resource_type_rel_id = filterGroup.getAttribute("data-id");
            const filter_resource_detail_rel_id = filterGroup.getAttribute("filter_resource_detail_rel_id");//过滤条件的明细ID
            const timeSlicingRange = filterGroup.getAttribute("time_slicing_range");
            if (timeSlicingRange) {//切片器
                const marks = filterGroup.querySelectorAll(".Data");
                for (let mark of marks) {
                    const value = $(mark).dxSelectBox('instance').option("value");
                    let dataType = mark.getAttribute("data-type");
                    this.beforeValue.location[filter_resource_detail_rel_id + "_" + timeSlicingRange] = value;
                    if (value) {
                        let dateStart = "";
                        let dateEnd = "";
                        if (timeSlicingRange == "年") {
                            dateStart = value + "-01-01 00:00:00";
                            dateEnd = value + "-12-31 23:59:59";
                        } else if (timeSlicingRange == "月") {
                            dateStart = value + "-01 00:00:00";
                            const year = new Date(value).getFullYear();
                            const month = new Date(value).getMonth() + 1;
                            const monthLastDate = new Date(year, month, 0).getDate();
                            dateEnd = `${year}-${month}-${monthLastDate} 23:59:59`;
                        } else if (timeSlicingRange == "日") {
                            dateStart = value + " 00:00:00";
                            dateEnd = value + " 23:59:59";
                        } else if (timeSlicingRange == "季") {
                            const splitDate = value.split("-");
                            const year = splitDate[0];
                            const quarter = splitDate[1];
                            switch (quarter) {
                                case "Q1":
                                    dateStart = `${year}-01-01 00:00:00`;
                                    dateEnd = `${year}-03-31 23:59:59`;
                                    break;
                                case "Q2":
                                    dateStart = `${year}-04-01 00:00:00`;
                                    dateEnd = `${year}-06-30 23:59:59`;
                                    break;
                                case "Q3":
                                    dateStart = `${year}-07-01 00:00:00`;
                                    dateEnd = `${year}-09-30 23:59:59`;
                                    break;
                                case "Q4":
                                    dateStart = `${year}-10-01 00:00:00`;
                                    dateEnd = `${year}-12-31 23:59:59`;
                                    break;
                            }
                        } else if (timeSlicingRange == "周") {
                            const weekDateRange = this.#GetWeekDateRange(value);
                            dateStart = weekDateRange.dateStartSting + " 00:00:00";
                            dateEnd = weekDateRange.dateEndString + " 23:59:59";
                        }
                        matching.push({
                            "relId": owner_resource_type_rel_id,
                            "isOr": false,
                            "compare": ">=",
                            "val": dateStart,
                            "dataType": dataType
                        });
                        matching.push({
                            "relId": owner_resource_type_rel_id,
                            "isOr": false,
                            "compare": "<=",
                            "val": dateEnd,
                            "dataType": dataType
                        });
                    }
                }
            } else {
                let range = false;
                if (filterGroup.getAttribute("range") === "true") {
                    range = true; //范围
                }
                if (range === false) {
                    const findColumn = view.view_columns.find(m => m.owner_resource_type_rel_id == owner_resource_type_rel_id);
                    if (findColumn) {
                        if (findColumn.data_base_type_id === publicConstVar.数据基类.是否) {
                            const trueDom = filterGroup.querySelector(".zl-filter-item-true");
                            const falseDom = filterGroup.querySelector(".zl-filter-item-false");
                            this.beforeValue.service[filter_resource_detail_rel_id + "_true"] = trueDom.checked;
                            this.beforeValue.service[filter_resource_detail_rel_id + "_false"] = falseDom.checked;
                            if (trueDom.checked) {
                                matching.push({
                                    "relId": owner_resource_type_rel_id,
                                    "isOr": false,
                                    "compare": "=",
                                    "val": "True",
                                    "dataType": "bool"
                                });
                            } else if (falseDom.checked) {
                                matching.push({
                                    "relId": owner_resource_type_rel_id,
                                    "isOr": false,
                                    "compare": "=",
                                    "val": "False",
                                    "dataType": "bool"
                                });
                            }
                        } else if (findColumn.data_base_type_id === publicConstVar.数据基类.文本) {
                            const mark = filterGroup.querySelector(".Data");
                            const value = $(mark).dxSelectBox('instance').option("value");
                            this.beforeValue.service[filter_resource_detail_rel_id] = value;
                            if (value) {
                                matching.push({
                                    "relId": owner_resource_type_rel_id,
                                    "isOr": false,
                                    "compare": mark.getAttribute("data-filter-sign"),
                                    "val": value,
                                    "dataType": mark.getAttribute("data-type")
                                });
                            }
                        } else {
                            const mark = filterGroup.querySelector(".Data");
                            if (findColumn.data_use_type_id === publicConstVar.数据类型.视图选项 || findColumn.data_use_type_id === publicConstVar.数据类型.明细简单选项) {
                                const dataAuthorityFilter = mark.getAttribute("data-authority-filter");
                                if (dataAuthorityFilter == "true") {
                                    const optionData = mark.GetAllItem();
                                    viewSelectOptions[owner_resource_type_rel_id] = optionData;
                                }
                            }
                            const value = mark.value;
                            this.beforeValue.service[filter_resource_detail_rel_id] = value;
                            if (value) {
                                matching.push({
                                    "relId": owner_resource_type_rel_id,
                                    "isOr": false,
                                    "compare": mark.getAttribute("data-filter-sign"),
                                    "val": value,
                                    "dataType": mark.getAttribute("data-type")
                                });
                            }
                        }
                    }
                } else {
                    const startMark = filterGroup.querySelector(".zl-filter-item-start");
                    const endMark = filterGroup.querySelector(".zl-filter-item-end");
                    const startValue = startMark.value;
                    const endValue = endMark.value;
                    this.beforeValue.service[filter_resource_detail_rel_id + "_start"] = startValue;
                    if (startValue) {
                        matching.push({
                            "relId": owner_resource_type_rel_id,
                            "isOr": false,
                            "compare": ">=",
                            "val": startValue,
                            "dataType": startMark.getAttribute("data-type")
                        });
                    }
                    this.beforeValue.service[filter_resource_detail_rel_id + "_end"] = endValue;
                    if (endValue) {
                        matching.push({
                            "relId": owner_resource_type_rel_id,
                            "isOr": false,
                            "compare": "<=",
                            "val": endValue,
                            "dataType": endMark.getAttribute("data-type")
                        });
                    }
                }
            }
        }

        //联动条件
        if (this.ownerContextObj) {
            const linkConfig = this.ownerContextObj?._lastLinkParent?.ele?._linkCfgs;
            if (linkConfig && linkConfig.length > 0) {
                const parentData = this.ownerContextObj.GetParentLinkData();
                if (parentData && Array.isArray(parentData)) {
                    for (let i = 0; i < parentData.length; i++) {
                        matching.push({
                            "relId": parentData[i].key,
                            "compare": "=",
                            "val": parentData[i].value
                        });
                    }
                }
            }
        }

        let rsData = data.filter(function (item) {
            let isMatch = true
            for (let i = 0; i < matching.length; i++) {
                const oneMatching = matching[i];
                if (oneMatching.compare == ">=") {
                    if (oneMatching.dataType == "date") {
                        if (new Date(item[oneMatching.relId]) < new Date(oneMatching.val)) {
                            isMatch = false;
                            break;
                        }
                    } else if (oneMatching.dataType == "number") {
                        if (Number(item[oneMatching.relId]) < Number(oneMatching.val)) {
                            isMatch = false;
                            break;
                        }
                    }
                } else if (oneMatching.compare == "<=") {
                    if (oneMatching.dataType == "date") {
                        if (new Date(item[oneMatching.relId]) > new Date(oneMatching.val)) {
                            isMatch = false;
                            break;
                        }
                    } else if (oneMatching.dataType == "number") {
                        if (Number(item[oneMatching.relId]) > Number(oneMatching.val)) {
                            isMatch = false;
                            break;
                        }
                    }
                } else if (oneMatching.compare.trim() == "=") {
                    if (oneMatching.dataType == "bool") {
                        if (oneMatching.val == "False") {
                            if (item[oneMatching.relId] !== "False" && item[oneMatching.relId]) {
                                isMatch = false;
                                break;
                            }
                        } else if (oneMatching.val == "True") {
                            if (item[oneMatching.relId] !== "True") {
                                isMatch = false;
                                break;
                            }
                        }
                    } else {
                        if (item[oneMatching.relId] != oneMatching.val) {
                            isMatch = false;
                            break;
                        }
                    }
                }
            }
            if (isMatch == true) {
                return item;
            }
        })
        //根据选项权限，对数据进行二次过滤
        for (let key in viewSelectOptions) {
            const optionData = viewSelectOptions[key];
            rsData = rsData.filter(function (dataItem) {
                for (let i = 0; i < optionData.length; i++) {
                    const findOption = optionData.find(m => m.id == dataItem[key])
                    if (findOption) {
                        return dataItem;
                    }
                };
            })
        }
        if (callBack) callBack(rsData);
    }

    //#endregion

    /**
     * 对数排序
     * @param {*} data 需要排序的数据
     * @param {*} owner_resource_type_rel_id 排序的列
     * @param {*} order 排序方式，1=正序，-1=倒序
     * @returns 
     */
    SortData(data, owner_resource_type_rel_id, order) {
        data.sort(function (a, b) {
            let valueA = a[owner_resource_type_rel_id];
            let valueB = b[owner_resource_type_rel_id];
            if ((valueA === null || valueA === undefined || valueA === "") && valueB) return 1 * order;
            if (valueA && (valueB === null || valueB === undefined || valueB === "")) return -1 * order;
            if (valueB === 0 && (valueA === null || valueA === undefined || valueA === "")) return -1 * order;
            if (valueA === 0 && (valueB === null || valueB === undefined || valueB === "")) return 1 * order;
            if (typeof valueA == "number" && typeof valueB == "number") {
                return (Number(valueA) - Number(valueB)) * order;
            } else {
                if (!valueA) valueA = "";
                if (!valueB) valueB = "";
                return (valueA.toString().localeCompare(valueB.toString())) * order;
            }
        })
        return data;
    }

    /**数据改变隐藏讨论 */
    ZLDiscussHide() {
        const zldiscuss = document.querySelector('#zldiscuss');
        zldiscuss.Show = false;
    }

}


//页卡类组件基类
export class zlHrsNavComponent extends zlHrsHtmlComponent {
    UsePointEvent = true;

    //属性配置信息
    static _propertiesDesInfo = [
        {
            name: "visibleLoad",
            alias: "可见时加载",
            editType: {
                name: "布尔"
            },
            defaultValue: true,
            group: "基本",
            tips: "当勾选后，则只有切换到指定的页卡后才加载组件数据",
            hide: false,
        }];


    CreateContainer(key) {
        let curContainer = this.Designer.CreateContainer();
        curContainer.classList.add("zl-nav-container");
        curContainer.dataset.key = key;

        return curContainer;
    }


    HasChildrenComponent(tabPanel) {
        let componentWrappers = tabPanel.find(".lay_draggable-component-wrapper");
        return componentWrappers.length > 0;
    }

    //获取当前组件下的所有子级组件
    GetChildrenContainer = function () {
        let _this = this;
        let allContainers = this.Container.querySelectorAll(`.lay_editable-component`);
        let childrenContainers = [];

        allContainers.forEach(function (item, idx) {
            let navTabs = $(item).parent().closest(".zl-nav-base");
            if (navTabs && navTabs.length > 0) {
                let id = navTabs[0].dataset.id;
                if (id == _this.Id) {
                    childrenContainers.push(item);
                }
            }
            else {
                childrenContainers.push(item);
            }
        });

        return childrenContainers;
    }

    //获取当前页卡下的子级组件
    GetTabContainer = function (tabPanel, tabKey) {
        if (!tabPanel) return [];

        let eleContainers = tabPanel.querySelectorAll(".lay_editable-component");
        let childrenContainers = [];

        eleContainers.forEach(function (item, idx) {
            let parentTabPanel = $(item).parent().closest(".zl-nav-container");
            if (parentTabPanel && parentTabPanel.length > 0) {
                let curKey = parentTabPanel[0].dataset.key;
                if (curKey == tabKey) {
                    childrenContainers.push(item);
                }
            }
            else {
                childrenContainers.push(item);
            }
        });

        return childrenContainers;
    }

    //设置子级组件的可见性
    SetChildrenContainerVisiblity(val) {
        let allContainers = this.GetChildrenContainer();
        allContainers.forEach(function (insItem) {
            //判断创建者是否与runingpage相同
            if (insItem.Instance) insItem.Instance.VisibilityChanged(val);
        });
    }

    async InitOption(option) {
        return new Promise(async (resolve, reject) => {
            try {
                await super.InitOption(option).catch(e => { throw e });

                if (this.Properties.GetValue("visibleLoad") === null || this.Properties.GetValue("visibleLoad") === undefined) {
                    this.Properties.SetValue("visibleLoad", true);
                }

                resolve();
            }
            catch (error) {
                reject(error);
            }
        });
    }


    GetActiveTab() {
        return {
            tabNav: null,
            id: "",
            title: "",
            tabPanel: null,
        }
    }


    VisibilityChanged(val) {
        super.VisibilityChanged(val);
        let _this = this;

        //判断是否启用可见时加载
        let isVisibleLoad = this.Properties.GetValue("visibleLoad");
        if (!isVisibleLoad) {
            //没有启动可见时加载
            this.SetChildrenContainerVisiblity(val);
            return;
        }

        //改变active状态
        this.SetChildrenContainerVisiblity(false);

        if (this.Visibility) {

            let activeTab = this.GetActiveTab();
            if (!activeTab) return;

            let tabContainers = _this.GetTabContainer(activeTab.tabPanel, activeTab.id);
            tabContainers.forEach(function (insItem) {
                //判断创建者是否与runingpage相同
                if (insItem.Instance) insItem.Instance.VisibilityChanged(true);
            });
        }
    }

    LoadFace() {
        super.LoadFace();

        this.classList.add("zl-nav-base");
    }

    Loaded() {
        super.Loaded();
    }

    Unload() {
        super.Unload();
    }

    ActiveDesign() {
        super.ActiveDesign();
    }

    LeaveDesign() {
        super.LeaveDesign();
    }
}


//url组件类
export class zlHrsUrlComponent extends zlHrsInvisibleComponent {

    LinkType = 2;//联动类型 0-不支持，1-双向支持，2-发起，3-接受

    //配置组件的基本依赖
    static baseDependencies = [];

    //配置组件进入设计状态使的依赖
    static designDependencies = [];


    /**默认属性 */
    static _propertiesDefault = {

    };


    get UrlParameter() {
        return this.Properties.GetValue("parameters");
    }

    set UrlParameter(val) {
        this.Properties.SetValue("parameters", val)
    }

    /**
     * 获取当前明细数据
     * @returns 
     */
    GetCurrentData() {
        let op = this.UrlParameter;
        let ret = {};
        if (Array.isArray(op)) {
            op.forEach(o => {
                let paraValue = new URLSearchParams(location.search).get(o.parameterName);
                if (paraValue == undefined) {
                    paraValue = o.defaultValue;
                }
                ret[o.Id] = paraValue;
            })
        }
        return ret;
    }

    /**
     * 获取资源编辑权限
     * @returns {boolean} 返回当前权限状态
     * @description 获取当前对象的权限状态值
     */
    GetPowerState() {
        return null;
    }

    /**初始化 */
    async DataRender() {
        await super.DataRender();
        this.LinkTrigger(this.GetCurrentData());
    }

    GetLinkFields(isParentLink = false) {
        let fields = super.GetLinkFields(isParentLink) ?? [];
        let op = this.UrlParameter;
        if (Array.isArray(op)) {
            op.forEach(o => {
                fields.push({
                    field: o.Id,
                    fieldName: o.parameterName
                });
            })
        }
        return fields;
    }
}

