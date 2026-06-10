/* eslint-disable */
import { Dependency } from "/runtime/utils/dependency.js?v=[import-ver]";
import { ToolFactory, ButtonTool } from "/runtime/utils/extendtools.js?v=[import-ver]";
import { HtmlRender } from "/runtime/utils/corehelper.js?v=[import-ver]";
import { ObjectProperties } from "/runtime/utils/property.js?v=[import-ver]";
import { HrsResource } from "/runtime/utils/hrsresource.js?v=[import-ver]";
import { MsgNotify } from "/runtime/utils/msgnotify.js?v=[import-ver]";
import { Expression } from "/runtime/utils/expression.js?v=[import-ver]";


//属性组
export class PropertyGroup {
    static Base = "基本";
    static Data = "数据";
    static Style = "样式";
    static Attach = "附加";
    static Other = "其他";
};

export class componentType {
    /**标准部件：会保存组件容器内的静态html*/
    static NormComponentType = 0;
    /**数据部件=属性会保存，dom结构会清空 */
    static DataComponentType = 1;
    /**数据部件=属性会保存，dom结构会清空 */
    static DynamicComponentType = 2;
    /**不可见组件：如URL组件 */
    static InvisibleComponentType = 3;
};

/**
 * 组件联动类型
 */
export class ComponentLinkType {
    static none = 0;//不支持
    static twoWay = 1;//双向支持
    static onlySend = 2;//仅发起
    static onlyRec = 3;//仅接收
};


/**
 * 组件数据的绑定类型
 */
export class DataBindType {
    static rootLoad = 1;//根级载入
    static linkLoad = 2;//联动载入
}

/**
 * 扩展操作行为
 */
export class ExtAction {
    #actions = [];
    #contextObj;
    constructor(contextObj) {
        this.#contextObj = contextObj;
    }

    get Actions() {
        return this.#actions;
    }

    /**
     * 注册action
     * {
     * OperId:"",
     * onAction:function(context,pardata,exeState,isSwitchDomain){}
     * Des:"",
     * }
     * @param {any} actionInfo
     */
    RegAction(actionInfo) {
        if (Array.isArray(actionInfo)) {
            this.#actions = this.#actions.concat(actionInfo);
        }
        else {
            this.#actions.push(actionInfo);
        }
    }

    HasAction(OperId) {
        return this.#actions.findIndex(x => x.OperId == OperId) >= 0;
    }

    ClearAction() {
        this.#actions = [];
    }

    DeleteActionById(OperId) {
        let actIdx = this.#actions.findIndex(x => x.OperId == OperId);
        if (actIdx >= 0) this.#actions.splice(actIdx, 1);
    }

    #isAsync(fn) {
        try {
            // 检查函数声明是否包含 async
            const fnStr = Function.prototype.toString.call(fn);
            if (/async\s+(?:function\s+\w+|=>)/.test(fnStr)) {
                return true;
            }
            else {
                return false;
            }

            /*
            // 如果函数显式返回 Promise，可能是异步（但不绝对）
            const result = fn();
            return result instanceof Promise;
            */
        } catch (e) {
            // 非函数或执行报错的情况
            return false;
        }
    }

    /**
     * 执行action扩展
     * @param {any} actionInfo
     * @param {any} pardata
     * @param {any} exeState
     * @returns
     */
    async RunAction(actionInfo, pardata, exeState, isSwitchDomain) {
        let curExtAction = this.#actions.find(x => x.OperId == actionInfo.OperId);
        if (curExtAction) {
            if (this.#isAsync(curExtAction.onAction)) {
                return await curExtAction.onAction(this.#contextObj, pardata, exeState, isSwitchDomain);
            }
            else {
                return curExtAction.onAction(this.#contextObj, pardata, exeState, isSwitchDomain);
            }
        }
    }
}

/**
 * 扩展功能
 */
export class ExtFunc {
    #funcs = [];
    #contextObj;
    constructor(contextObj) {
        this.#contextObj = contextObj;
    }

    get Funcs() {
        return this.#funcs;
    }

    RegFunc(funcInfo) {
        if (Array.isArray(funcInfo)) {
            this.#funcs = this.#funcs.concat(funcInfo);
        }
        else {
            this.#funcs.push(funcInfo);
        }
    }

    ClearFunc() {
        this.#funcs = [];
    }

    DeleteFuncById(Id) {
        let funcIdx = this.#funcs.findIndex(x => x.Id == Id);
        if (funcIdx >= 0) this.#funcs.splice(funcIdx, 1);
    }

}

/**
 * 扩展功能组
 */
export class ExtFuncGroup {
    #funcGroups = [];
    #contextObj;
    constructor(contextObj) {
        this.#contextObj = contextObj;
    }

    get Groups() {
        return this.#funcGroups;
    }

    RegGroup(groupInfo) {
        if (Array.isArray(groupInfo)) {
            this.#funcGroups = this.#funcGroups.concat(groupInfo);
        }
        else {
            this.#funcGroups.push(groupInfo);
        }
    }

    ClearGroup() {
        this.#funcGroups = [];
    }

    DeleteGroupById(Id) {
        let funcIdx = this.#funcGroups.findIndex(x => x.Id == Id);
        if (funcIdx >= 0) this.#funcGroups.splice(funcIdx, 1);
    }

}

export class BaseComponent {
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

    _eventHandlers = new Map();

    constructor({ id, properties = {}, initData }) {
        this.#id = id;

        this.#action = new ExtAction(this);
        this.#func = new ExtFunc(this);
        this.#funcGroup = new ExtFuncGroup(this);

        this.#depth = properties.depth ?? 0;

        this.#properties = new ObjectProperties(this, properties, this.constructor._propertiesDefault, [], (modifyProps, sourceProps) => {
            if (this.#isDesignMode) this.PropertyChange(modifyProps, sourceProps);//设计态下同步更新属性变化
        });

        this.#initData = initData;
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

    get EventHandlers() {
        return this._eventHandlers;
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

    BindEvent(eventName, handler) {
        this._eventHandlers.set(eventName, handler);
    }

    /**
     * 触发事件
     * @param {any} eventName
     * @param {any} data
     */
    TriggerEvent(eventName, data) {
        this._eventHandlers.get(eventName)(data);
    }


    /**
     * 属性改变
     * @param {any} name
     * @param {any} value
     */
    PropertyChange(modifyProps, sourceProps) {
    }

    /**
     * 初始化
     */
    async Init() {
        return new Promise((resolve, reject) => {
            //生成默认名称
            if (this.IsGenerateDefName) {
                let defName = this.#properties.GetValue("name");
                if (!defName) {

                    defName = this.CreateRandomName(this.RegClassInfo.name);
                    this.#properties.SetValue("name", defName);
                }
            }

            resolve();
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
            //class: this.constructor.name,
            //type: this.ComponentType,
            properties: cfg,
        };
    }

    /**
     * 如果可以LinkType不为0,则需要返回联动字段
     * @returns [{field:xxx,fieldName:xxx}]
     */
    GetLinkFields(isParentLink = false) {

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

    #rendered = false;

    get Rendered() {
        return this.#rendered;
    }

    /**
     * 渲染html
     */
    Render() {
        //this.#refreshWay.type = DataBindType.rootLoad;
        this.#rendered = true;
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
     * 获取当前选择的列
     * @returns {any} 当前选择的列
     */
    GetCurrentColumn() {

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
        const MAX_CONCURRENT = 4; // 最大并发数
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
                    columns: columns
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

                let retData = [{ "key": linkParent.relField, "value": v }];

                //上级的列数据，判断是不是选项，如果是选项，需要把选项的节点也加上
                let paraColumn = linkParent?.ele?.Resource?.ViewInfo?.view_columns?.find(m => m.owner_resource_type_rel_id == linkParent.relField);
                // c863c7d2-85c4-4871-1bf7-73cdf6dcad83 是选项类型
                if (paraColumn && paraColumn.data_base_type_id == "c863c7d2-85c4-4871-1bf7-73cdf6dcad83") {
                    retData.push({ "key": linkParent.relField + "_Name", "value": linkParent.ele.GetCurrentData()?.["detail_name"] })
                }
                return retData;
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

    get RefreshWay() {
        return this.#refreshWay;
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
     * @param {any} linkConditionType 多值联动条件方式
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

    set Visibility(val) {
        this.#visibility = val;
    }

    /**
     * 可见性改变
     * @param {any} val
     * @returns
     */
    async VisibilityChanged(val) {
        this.#visibility = val;

        if (!val) return;

        try {
            if (!this.#rendered) await this.Render();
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

                if (linkField != "文件" && parentLinkInfo.length > 0) {
                    linkField = parentLinkInfo.map(m => m.key).join(',');
                    linkValue = parentLinkInfo.map(m => m.value).join('&NbSP');
                }

                await this.LinkRefresh(linkField, linkValue, this.#refreshWay.par?.option, this.#refreshWay.par?.linkConditionType);
            }
            else if (this.#refreshWay.type == DataBindType.rootLoad) {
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
        if (window.HrsEnv?.Release) return;
        if (!container) return;

        container.innerHTML = "";
        let regClassInfo = this.constructor.RegClassInfo;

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

        let componentTypeName = this.constructor.RegClassInfo?.name;
        let componentIcon = this.constructor.RegClassInfo?.icon ?? "";

        componentTypeName = (!componentTypeName || componentTypeName == "ErrorComponent") ? "" : `【${componentIcon} ${componentTypeName}】`;

        let errIcon = `<svg t="1745979265499" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="1629" id="mx_n_1745979265501" width="32" height="32"><path d="M554.666667 849.066667a213.418667 213.418667 0 0 0 170.666666-209.066667v-128c0-29.909333-6.144-58.794667-17.706666-85.333333h-391.253334A212.522667 212.522667 0 0 0 298.666667 512v128a213.418667 213.418667 0 0 0 170.666666 209.066667V597.333333h85.333334v251.733334z m-318.464-94.293334A297.813333 297.813333 0 0 1 213.333333 640H85.333333v-85.333333h128v-42.666667c0-27.434667 3.712-53.973333 10.624-79.189333L129.536 378.282667l42.666667-73.898667L258.389333 354.133333a299.093333 299.093333 0 0 1 8.490667-12.8h490.24c2.944 4.181333 5.76 8.490667 8.490667 12.8l86.186666-49.749333 42.666667 73.898667-94.421333 54.528c6.912 25.173333 10.624 51.754667 10.624 79.189333v42.666667h128v85.333333h-128c0 40.661333-8.106667 79.445333-22.869334 114.773333l106.666667 61.610667-42.666667 73.898667-107.776-62.208A298.069333 298.069333 0 0 1 512 938.666667a298.069333 298.069333 0 0 1-232.021333-110.592l-107.776 62.208-42.666667-73.898667 106.666667-61.568zM341.333333 256a170.666667 170.666667 0 1 1 341.333334 0H341.333333z" fill="currentColor" p-id="1630"></path></svg>`;


        this.Container.innerHTML = `
        <div class="alert alert-danger" role="alert" style="height: 100%;">
            <div class="alert-heading">
                <p style="font-weight:bold;">${componentTypeName}：加载失败，请检查组件属性配置等是否正确</p>
            </div>            
            
            <hr>
            <p class="mb-0">错误信息:${msg}</p>
        </div>
        `;
    }

}

// 不可见组件基类
export class InvisibleComponent extends BaseComponent {
    ComponentType = componentType.InvisibleComponentType;

    constructor({ id, container, properties = {}, initData, err }) {
        super({ id, container, properties, initData });
    }
}


//界面组件基类
export class UiComponent extends BaseComponent {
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
        alias: "自动刷新间隔(秒)",
        order: -999999997,
        group: PropertyGroup.Data,
        editType: {
            name: "数字",
            minValue: 10
        },
        hide: (prop) => {
            //判断布局器是否属于流式布局
            return !prop.Instance.UseAutoRefresh;
        },
        readonly: false,
        defaultValue: ""
    }
    ];

    /**组件容器 */
    #container;
    constructor({ id, container, properties = {}, initData }) {
        super({ id, properties, initData });

        this.#container = container;
        this.#container.dataset.id = id;

        if (this.Properties.GetValue("height")) {
            container.style.height = this.Properties.GetValue("height");
        }
    }

    get Id() {
        return super.Id;
    }
    set Id(val) {
        super.Id(val)
        this.#container.dataset.id = val;
    }

    /**
     * 组件容器
     */
    get Container() {
        return this.#container;
    }

    /**
     * 组件容器父级元素
     */
    get Parent() {
        return this.#container.parentElement;
    }

    /**
     * 载入占位
     */
    LoadPlaceholder(container) {
        super.LoadPlaceholder(container ?? this.Container);
    }

    /**
     * 重置错误
     * @param {any} msg
     * @param {any} container
     * @returns
     */
    ResetError(msg, container) {
        super.ResetError(msg, container ?? this.Container);
    }

    //保存前内容清理
    SaveClear(layout, item) {
        super.SaveClear(layout, item);
        if (item) item.classList.remove("noPointerEvent");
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
            this.Container.classList.add("noPointerEvent");
        }
    }

    /**
     * 退出设计模式
     */
    QuitDesignMode() {
        super.QuitDesignMode();

        this.Container.classList.remove("noPointerEvent");
    }


    #calcDepth() {
        let curContainer = this.Container;
        let depth = 0;
        while (curContainer.parentElement && curContainer.parentElement != this.Owner) {
            depth = depth + 1;
            curContainer = curContainer.parentElement;
        }

        return depth;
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
            this.Container.style.height = modifyProps["height"];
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

    async DataRender() {
        super.DataRender();

        //定时器如果已经启动，则退出后续执行
        if (this._timerId) return;

        const timeInterval = Number(this.Properties.GetValue("timeinterval") ?? 0);
        if (timeInterval > 0 && timeInterval < 5) {
            setTimeout(() => {
                this.StartTimer();
            }, 5000);

        } else {
            this.StartTimer();
        }
    }

    async LinkRefresh(field, value, option, linkConditionType) {
        super.LinkRefresh(field, value, option, linkConditionType);

        //定时器如果已经启动，则退出后续执行
        if (this._timerId) return;

        const timeInterval = Number(this.Properties.GetValue("timeinterval") ?? 0);
        if (timeInterval > 0 && timeInterval < 5) {
            setTimeout(() => {
                this.StartTimer();
            }, 5000);

        } else {
            this.StartTimer();
        }
    }

    Dispose() {
        super.Dispose();

        this.StopTimer();
    }


}

export class ErrorComponent extends UiComponent {

    #err;
    constructor({ id, container, properties = {}, initData, err }) {
        super({ id, container, properties, initData });

        this.#err = err;
    }

    Render() {
        super.Render();

        this.ResetError(this.#err);
    }
}

//html静态类组件
export class HtmlComponent extends UiComponent {
    ComponentType = componentType.NormComponentType;

    constructor({ id, container, properties = {}, initData }) {
        super({ id, container, properties, initData });
    }
}

//非数据资源类的动态组件
export class DynamicComponent extends UiComponent {
    ComponentType = componentType.DynamicComponentType;
    UseAutoRefresh = true;

    constructor({ id, container, properties = {}, initData }) {
        super({ id, container, properties, initData });
    }
}

//数据类组件
export class DataComponent extends UiComponent {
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
     * 是否允许切圈
     */
    set AllowSwitchDomain(val) {
        this.Properties.SetValue("allowSwitchDomain", val);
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


    constructor({ id, container, properties = {}, initData }) {
        super({ id, container, properties, initData });

        this.#resource = new HrsResource(this, initData);
    }

    /**初始化（请求服务） */
    async Init() {
        return new Promise(async (resolve, reject) => {
            try {
                await super.Init();

                this.#resource.TypeId = this.Properties.GetValue("resTypeId");
                this.#resource.ViewId = this.Properties.GetValue("resViewId");
                this.#resource.DisplayId = this.Properties.GetValue("resDisplayId");
                this.#resource.UdsCodeId = this.Properties.GetValue("resUdsCodeId");
                if (this.#resource.UdsCodeId) {
                    webapi.setUseCircleMap(this.#resource.TypeId, this.#resource.UdsCodeId);
                    webapi.setUseCircleMap(this.#resource.ViewId, this.#resource.UdsCodeId);
                }

                //预读数据
                //if (this.IsPrepared) this.PreparedData();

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

                curBindData = requestCall(field, value, option, linkConditionType, exeState);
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
 * 带视图展现的数据类组件
 */
export class ViewDisplayComponent extends DataComponent {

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

    constructor({ id, container, properties = {}, initData }) {
        super({ id, container, properties, initData });
    }

    //CustomViewSetting(resTypeId,isMobile,udsCodeId) {
    //}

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

                    let opts = {
                        isMobile: this.Owner._pageInfo.ismobile// 设置移动端标识
                    };

                    if (typeof this.CustomViewSetting == "function") {
                        opts.useDisplaySetting = false;
                        opts.onCustomViewSetting = this.CustomViewSetting.bind(this);
                    }

                    const configModal = document.createElement('zl-resconfig');


                    document.body.appendChild(configModal);
                    //$(document.body).append(configModal);
                    configModal.Open(opts);
                    configModal.value = viewDisplayConfig;

                    configModal.onSave = (viewDisplayConfig) => {

                        this.Properties.BeginUpdate();
                        this.Properties.SetValue("resTypeId", viewDisplayConfig.resTypeId);
                        this.Properties.SetValue("resViewId", viewDisplayConfig.resViewId);
                        this.Properties.SetValue("resDisplayId", viewDisplayConfig.resDisplayId);
                        this.Properties.SetValue("resUdsCodeId", viewDisplayConfig.resUdsCodeId);
                        this.Properties.SetValue("resViewShowName", viewDisplayConfig.displayType);

                        this.Resource.TypeId = viewDisplayConfig.resTypeId;
                        this.Resource.ViewId = viewDisplayConfig.resViewId;
                        this.Resource.DisplayId = viewDisplayConfig.resDisplayId;
                        this.Resource.UdsCodeId = viewDisplayConfig.resUdsCodeId;

                        this.Properties.SetValue("isSystemResource", viewDisplayConfig.isSystemResource);

                        //数据在初始化时，不自动加载数据，需要手动加载数据
                        let noAutoLoadData = this.Properties.GetValue("ManualDataModel");
                        if (noAutoLoadData === null || noAutoLoadData === undefined || noAutoLoadData === "") this.Properties.SetValue("ManualDataModel", viewDisplayConfig.noAutoLoadData);

                        this.Properties.EndUpdate();

                        this.Container.setAttribute("data-resDisplayName", viewDisplayConfig.displayType);//展现名称
                        this.Container.setAttribute("data-resViewName", viewDisplayConfig.resViewName);//视图名称
                        this.Container.setAttribute("data-resTypeName", viewDisplayConfig.resTypeName);//资源名称

                        let defName = "";
                        if (opts.useDisplaySetting == false) {
                            defName = this.CreateRandomName(this.RegClassInfo.name);
                        }
                        else {
                            defName = viewDisplayConfig.displayType.replace(/[^\u4e00-\u9fa5a-zA-Z0-9_$]/g, '');
                        }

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

    async Refresh() {
        //如果设置了筛选列，则走筛选列
        const $findBtn = $(this.Container).find("button.view-filter-button");
        if ($findBtn && $findBtn.length > 0) {
            //点击筛选按钮
            $findBtn.click();
        }
        else {
            await super.Refresh();
        }
    }


    async VisibilityChanged(val) {
        this.Visibility = val;

        if (!val) return;

        try {
            if (!this.Rendered) await this.Render();
        }
        catch (e) {
            this.ResetError(e.message);
            zlHint.Error(`组件 【${this.constructor.name}-${this.RegClassInfo.name}】 渲染事件处理异常`, e);
            return;
        }

        if (!this.RefreshWay.type) return;
        if (this.RefreshWay.isRender) return;

        try {
            if (this.Resource.ViewInfo.view_query_filter_list && this.Resource.ViewInfo.view_query_filter_list.length > 0) {
                if (this.ManualDataModel || !this.LoadInitialData) {
                    //如果设置了筛选列，且不自动加载数据,且在隐藏的切换卡中，则让当前切换卡可见时，清空数据。避免下面这种i情况：
                    //左侧为一个父级表格，右侧为多个切换卡
                    //其中一个默认不显示的切换卡中的表格设置了筛选列，且不自动加载数据（后续称表格A）
                    //点击左侧父级表格切换数据，此时表格A不会加载数据，当表格A可见时，再此切换父级表格数据，此时表格A中数据跟随联动
                    //此时再切换到另一个切换卡，让表格A再次隐藏
                    //再次切换父级表格中的数据，此时切换到表格A的切换卡，发现表格A还是上一次点击父级的数据
                    //此时这个数据和父级是没有关系的，所以数据无意义，需要清空数据
                    this.LoadData([]);
                } else {
                    this.Refresh();//设置了设选列，自动加载数据时，加载数据
                };
            }
            else {
                this.Refresh();
            }
        }
        finally {
            this.RefreshWay.isRender = true;
        }
    }

    QuitDesignMode() {
        super.QuitDesignMode();
        if (!this.Resource.DisplayId && this.component) {
            this.component.innerHTML = "";
        }
    }

}

//页卡类组件基类
export class NavComponent extends HtmlComponent {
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


    constructor(options) {
        super(options);

        if (this.Properties.GetValue("visibleLoad") === null || this.Properties.GetValue("visibleLoad") === undefined) {
            this.Properties.SetValue("visibleLoad", true);
        }
    }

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

    Render() {
        super.Render();

        this.Container.classList.add("zl-nav-base");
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

export class UrlComponent extends InvisibleComponent {

    LinkType = 2;//联动类型 0-不支持，1-双向支持，2-发起，3-接受

    //配置组件的基本依赖
    static baseDependencies = [];

    //配置组件进入设计状态使的依赖
    static designDependencies = [];


    /**默认属性 */
    static _propertiesDefault = {

    };

    constructor(options) {
        super(options);
    }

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

    GetLinkFields() {
        let fields = super.GetLinkFields() ?? [];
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
