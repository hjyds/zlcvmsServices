import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { LayoutFactory } from "/runtime/layout/layoutbase.js?v=[import-ver]";
import { ZLLayoutDesigner, ElementKind } from "/runtime/utils/designer.js?v=[import-ver]";
import { ComponentFactory } from "/runtime/component/componentfactory.js?v=[import-ver]";
import { componentType, ErrorComponent, UrlComponent } from "/runtime/component/baseComponent.js?v=[import-ver]";

import { HtmlRender } from "/runtime/utils/corehelper.js?v=[import-ver]";
import { DomProxy, PageMemory } from "/runtime/utils/domproxy.js?v=[import-ver]";
import { PageApi } from "/runtime/api/hrsqmapi.js?v=[import-ver]";
import { ElementFactory } from "/runtime/module/elementBase.js?v=[import-ver]";
import { MsgNotify } from "/runtime/utils/msgnotify.js?v=[import-ver]";
import { CustomPageOperHelper } from "/runtime/module/zlpagecontent/zlpageoperhelper.js?v=[import-ver]";
import { PageOperConfig } from "/runtime/module/zlpagecontent/zlpageoperconfig.js?v=[import-ver]";

//页面内容处理：页面载入，元素实例绑定，页面设计等
export class PageContent {
    static url_component_id = "com_url";
    /**
     * 页面组件列表
     * @type {Map<string, BaseComponent>}
     */
    ComponentList = new Map();//页面组件列表

    /**
     * @type {ZLLayoutBase}
     */
    _layouter = null;//布局对象

    /**
     * @type {ZLLayoutDesigner}
     */
    _designer = null;//页面设计器

    _pageEditorHelper = null;

    /**
     * @type {HTMLElement}
     */
    _contentEle = null;//页面内容容器
    _layoutType = null;//布局类型

    /**
     * @type {Array}
     */
    _relationLines = [];

    _options;

    _pageInfo = null;//页面信息
    #initPageInfo = null; // 页面初始化信息（用于判断是否发生变化）

    /**Url组件 */
    #url;

    _pageOper = null; // 页面操作


    constructor(contentEle, layoutType, opts) {

        // 当重新加载页面时，需要清除之前的切圈udscode
        if (!HrsApp.PageUrlPar?.udscode) {
            //当url中没有给定udscode时，清空切换圈udscode
            webapi.sysSwitchUds = null;
            webapi.sysSwitchUdsName = null;
            webapi.sysSwitchUdsId = null;
        }

        this._options = opts;
        this._contentEle = contentEle;

        this._layoutType = layoutType;

        this._pageOper = new CustomPageOperHelper(this);
    }

    get Layouter() {
        return this._layouter;
    }

    //设计状态 true设计中，false非设计中
    get DesignState() {
        return this._designer != null;
    }

    get PageInfo() {
        return this._pageInfo;
    }

    get Url() {
        return this.#url;
    }

    /**
     * 载入组件依赖
     * @param {any} componentInfo
     * @param {any} componentClassName
     */
    async #loadComponentDependency(componentInfo) {
        if (componentInfo.componentKind == ElementKind.element) {
            //载入标签的依赖文件和注册信息
            await ElementFactory.LoadCustomElement([componentInfo.componentLabel]);

            componentInfo.componentClass = {
                RegTypeName: componentInfo.componentClassName,
                RegClassInfo: ElementFactory.GetLabelInfo(componentInfo.componentLabel)
            }
        }
        else {
            //载入组件的依赖文件和注册信息
            componentInfo.componentClass = await ComponentFactory.GetComponentType(componentInfo.componentClassName);
            //console.log("已加载元素依赖：" + componentInfo.componentClassName);

        }

        return componentInfo;
    }

    async LoadComponentDependencyByContainer(componentInfo) {
        const eleContainer = componentInfo.eleContainer;

        if (!eleContainer) {
            zlHint.Waring("element container is invalid...");
            return;
        }

        const baseInfo = {
            componentClassName: eleContainer.dataset.componentType,
            componentKind: eleContainer.dataset.componentKind,
            componentLabel: eleContainer.dataset.componentLabel
        }

        await this.#loadComponentDependency(baseInfo);
    }

    /**
     * 绑定组件
     * @param {*} componentClass 组件类名
     * @param {*} container 容器
     * @returns 组件实例
     */
    async #bindComponent({ id, componentClassName, componentKind, componentLabel, componentClass, container, properties, isDesign, successCb, initData }) {
        let component;

        // 生成组件ID
        if (!id) id = `com_${Math.random().toString(36).substring(2, 15)}`;

        let componentInstance;

        if (componentKind == ElementKind.element) {

            let err = "";
            let regClassInfo = ElementFactory.GetLabelInfo(componentLabel);
            if (!regClassInfo) {
                err = `未能识别的标签类别【${componentLabel}】`;
                componentLabel = "zl-errorcomponent";

                component = {
                    RegTypeName: "",
                    RegClassInfo: null
                }

                zlHint.Error(err);
            }
            else {
                component = {
                    RegTypeName: regClassInfo.name,
                    RegClassInfo: regClassInfo
                }
            }

            container.setAttribute("data-id", id);

            //if (componentLabel !== "zl-errorcomponent")
            await ElementFactory.LoadCustomElement([componentLabel]);

            componentInstance = container.querySelector(componentLabel);
            if (componentInstance == null) {
                componentInstance = document.createElement(componentLabel);

                componentInstance.classList.add("zl-hrscomponent");
                container.appendChild(componentInstance);
            }

            componentInstance.Owner = this;

            container.Instance = componentInstance;
            componentInstance.RegClassInfo = component.RegClassInfo;

            //初始化组件
            try {
                await componentInstance.InitOption({
                    id: id,
                    container: container,
                    properties: properties,
                    initData: initData,
                    err: err
                });
            }
            catch (e) {
                zlHint.Error(`组件 【${component.RegClassInfo.class}-${component.RegTypeName}】 初始化异常`, e);

                let errMsg = `组件 【${component.RegClassInfo.class}-${component.RegTypeName}】 初始化异常，` + e.message;
                if (!customElements.get(component.RegClassInfo.label)) {
                    errMsg = `组件 【${component.RegClassInfo.class}-${component.RegTypeName}】注册异常`;
                }

                zlHint.WriteComponentError(errMsg, container, component.RegClassInfo?.class, component.RegClassInfo?.icon ?? "");
            }
        }
        else {
            component = componentClass;
            if (!component) component = await ComponentFactory.GetComponentType(componentClassName);

            let err = "";

            if (!component) {
                component = ErrorComponent;
                err = `未找到组件类 【${componentClassName}】 对应的类型定义`;

                zlHint.Error(err);
            }

            componentInstance = new component({ id: id, container: container, properties, initData: initData, err: err });
            componentInstance.Owner = this;

            container.Instance = componentInstance;
            componentInstance.RegClassInfo = component.RegClassInfo;

            //初始化组件
            try {
                await componentInstance.Init();
            }
            catch (e) {
                zlHint.Error(`组件 【${componentClassName}-${component.RegTypeName}】 初始化异常`, e);
                zlHint.WriteComponentError(`组件 【${component.RegClassInfo.class}-${component.RegTypeName}】 初始化异常，` + e.message,
                    container,
                    component.RegClassInfo?.class,
                    component.RegClassInfo?.icon ?? "");
            }
        }

        //componentInstance.RegClassInfo = component.RegClassInfo;
        try {
            if (isDesign) componentInstance.EnterDesignMode(this._designer);
        }
        catch (e) {
            zlHint.Error(`组件 【${componentClassName}-${component.RegTypeName}】 进入设计态异常`, e);
        }

        if (successCb) {
            try {
                successCb(componentInstance);
            }
            catch (e) {
                zlHint.Error(`组件 【${componentClassName}-${component.RegTypeName}】 回调异常`, e);
            }
        }

        this.ComponentList.set(componentInstance.Id, componentInstance);

        //console.log("已绑定元素：" + component.RegTypeName);

        return componentInstance;
    };

    async BindComponent(opts) {
        return await this.#bindComponent(opts);
    }

    /**
     * 切换圈
     */
    SwitchDomain() {
        //重新加载根级组件数据
        for (let componentItem of this.ComponentList.values()) {
            if (componentItem.isRoot) {
                componentItem.DataRender();
            }
        }
    }

    /**
     * 刷新界面部件
     */
    RefreshInterfaceComponents() {
        //重新加载根级组件数据
        for (let componentItem of this.ComponentList.values()) {
            if (componentItem.isRoot) {
                componentItem.DataRender();
            }
        }
    }

    /**
     * 根据树形部件加载运行页面
     * @param {any} pageInfo//{layout:"", componentInfos:{}}
     */
    async LoadPage(pageInfo, ver) {
        try {
            this._pageInfo = pageInfo;
            this.#initPageInfo = { ...pageInfo }; // 结构拷贝生成新对象
            //根据布局类别获取对应的布局器并载入对应依赖
            const layouterClass = await LayoutFactory.GetLayouterType(this._layoutType, false);

            if (typeof pageInfo.componentInfos == "string") pageInfo.componentInfos = JSON.parse(pageInfo.componentInfos);
            if (typeof pageInfo.linkage == "string") pageInfo.linkage = JSON.parse(pageInfo.linkage);
            if (typeof pageInfo.urlParameters == "string") pageInfo.urlParameters = JSON.parse(pageInfo.urlParameters);
            if (typeof pageInfo.pageOperation == "string") pageInfo.pageOperation = JSON.parse(pageInfo.pageOperation);
            let container = this._contentEle.querySelector('#container');

            //布局器初始化
            this._layouter = new layouterClass(null, container);


            if (window.HrsEnv?.ReleaseWay !== 0) {
                container.innerHTML = pageInfo.layout;

                //载入页面脚本,只有在非发布中状态时才执行
                if (HrsApp.PageUrlPar?.publishing !== "true") await this.#loadPageScript(pageInfo.code, ver);

                //载入页面组件
                await this.#loadPageComponents(pageInfo.componentInfos, pageInfo.linkage, container, pageInfo.urlParameters);
            }

            this._layouter.InitLayout();

            //console.log("页面调用完成");

            //判断页面是否加载完成
            await HtmlRender.WaitUpdatingAsync();
            this.#waitForLoaded();

            window.pageContentLoaded = true;
            this._pageOper.Init();
        }
        catch (e) {
            if (window.HrsEnv?.ReleaseWay == 0) throw e;

            zlHint.ShowError("页面载入异常", e);
        }
    }

    #waitForLoaded() {
        if (this._contentEle.onLoaded) {
            try {
                if (!document.contains(this._contentEle)) return;
                this._contentEle.onLoaded(this);
            }
            catch (e) {
                //zlHint.ShowError("页面【onLoaded】事件处理异常", e);
                throw new Error("页面【onLoaded】事件处理异常," + e.message);
            }
        }
    }

    //初始化页面环境
    #waitForPageInitEnv() {
        if (this._contentEle.InitEnv) {
            try {
                if (!document.contains(this._contentEle)) return;
                this._contentEle.InitEnv();
            }
            catch (e) {
                //zlHint.ShowError("页面【InitEnv】事件处理异常", e);
                throw new Error("页面【InitEnv】事件处理异常," + e.message);
            }
        }
    }

    #waitForComponentRender() {
        if (this._contentEle.onComponentRender) {
            try {
                if (!document.contains(this._contentEle)) return;
                this._contentEle.onComponentRender(this);
            }
            catch (e) {                
                //zlHint.ShowError("页面【onComponentRender】事件处理异常", e);
                throw new Error("页面【onComponentRender】事件处理异常," + e.message);
            }
        }
    }

    #waitForComponentLoad() {


        if (this._contentEle.onComponentLoaded) {
            try {
                if (!document.contains(this._contentEle)) return;
                this._contentEle.onComponentLoaded(this);
            }
            catch (e) {
                //zlHint.ShowError("页面【onComponentLoad】事件处理异常", e);
                throw new Error("页面【onComponentLoad】事件处理异常," + e.message);
            }
        }
    }

    UnLoad() {
        if (this._contentEle?.onUnLoad) this._contentEle?.onUnLoad(this);
        this.Dispose();
    }

    async #ExeCustomScriptFunc(scriptCode, isDebugger, ver) {
        if (!scriptCode) return;

        const env = DomProxy.GetEnv(this._pageInfo?.id, this._contentEle, "#normalArea");

        //if (scriptCode.indexOf("/**") == 1 && scriptCode.indexOf("*/") == 409) {
        //    scriptCode = scriptCode.substring(411);
        //}

        if (localStorage["nodebugger"] == "true") {
            scriptCode = scriptCode.replaceAll("debugger", "");
        }

        if (scriptCode.indexOf("[import-ver]") > 0) {
            scriptCode = scriptCode.replaceAll("[import-ver]", window.viewBag?.CacheVerTime);
        }

        let declareVar = "";
        let declareInit = "";

        if (this._pageInfo?.componentInfos) {
            for (let cptInfo of this._pageInfo.componentInfos) {
                let name = cptInfo.properties.name ?? cptInfo.properties.resViewShowName;
                if (!name) continue;

                declareVar = `${declareVar}    let _${name} = null;\n`;
                declareInit = `${declareInit}    _${name} = page.pageContent.ComponentList.get("${cptInfo.id}");\n`;
            }
        }

        try {
            const scriptFunc = new Function(['env'], `//@ sourceURL=page-custom-script-${this._pageInfo?.id}-v${ver ?? ""}.js
'use strict'
return (async({page, window, globalThis, document, parent, self, setTimeout, setInterval, pageStorage})=>{
${declareVar}

try
{
    ${scriptCode}
}
finally{
    page.InitEnv = function(){
    ${declareInit}

    }
}

})(env)`);
            await scriptFunc(env);
        }
        catch (e) {
            if (isDebugger) {
                throw e;
            }
            else {
                zlHint.Error("页面自定义脚本执行异常", e);
            }
        }

    }


    async #debugScript(scriptCode, ver) {

        window.pageMemory?.Clear();

        await this.#ExeCustomScriptFunc(scriptCode, true, ver);
    }

    async #loadPageScript(scriptCode, ver) {
        window.pageMemory?.Clear();

        await this.#ExeCustomScriptFunc(scriptCode, false, ver);
    }

    Dispose() {
        if (this.ComponentList) {
            for (let componentItem of this.ComponentList.values()) {
                componentItem.Dispose();
            }
        }

        //释放事件
        const container = this._contentEle.querySelector('#container');
        if (this._layouter) this._layouter.QuitLayout(container, null);
    }


    /**
     * 加载组件信息
     * @param {any} componentInfos
     * @returns
     */
    async #loadPageComponents(componentInfos, linkage, container, urlParameters) {
        if (!componentInfos) return;

        const asyncOpers = [];
        const asyncDependency = [];
        const rootComponents = new Map();
        const _this = this;

        //todo:实例化url组件
        if (urlParameters) {
            this.InitUrlParameterComponent(urlParameters);
        }

        componentInfos.forEach((info) => {
            let eleContainer = container.querySelector(`.lay_editable-component[data-id="${info.id}"]`);
            if (eleContainer) {
                info.eleContainer = eleContainer;
                info.componentClassName = eleContainer.dataset.componentType;
                info.componentKind = eleContainer.dataset.componentKind;
                info.componentLabel = eleContainer.dataset.componentLabel;

                asyncDependency.push(this.#loadComponentDependency(info));
            }
            else {
                zlHint.Error(`未找到组件容器:【${info.id}-${info.properties?.name}】`);
            }
        });

        await Promise.all(asyncDependency);//等待依赖资源加载结束

        //console.log("所有元素依赖加载完成");
        if (this.#url) {
            rootComponents.set(this.#url.Id, this.#url);
        }

        componentInfos.forEach((info) => {
            //判断是否为首级部件
            if (info.componentClass) {
                let linkageItem;

                if (linkage && linkage.length > 0) {
                    linkageItem = linkage.find(x => x.LowerPart == info.id);
                    if (!linkageItem) {
                        //不作为下级时，就表示首级部件
                        rootComponents.set(info.id, info);
                    }
                }
                else {
                    rootComponents.set(info.id, info);
                }

                asyncOpers.push(this.#bindComponent(
                    {
                        id: info.id,
                        componentKind: info.componentKind,
                        componentLabel: info.componentLabel,
                        isDesign: false,
                        componentClassName: info.componentClassName,
                        componentClass: info.componentClass,
                        container: info.eleContainer,
                        properties: info.properties,
                        initData: {
                            columns: info.columns,
                            shows: info.shows,
                            opers: info.opers,
                            config: info.config,
                        }
                    }
                ));
            }
        });

        await Promise.all(asyncOpers);//等待组件初始化完成


        //console.log("所有元素绑定完成");

        //调用页面环境初始化,只有在非发布中状态时才执行
        if (HrsApp.PageUrlPar?.publishing !== "true")  _this.#waitForPageInitEnv();


        //调用组件加载完成事件
        _this.#waitForComponentLoad();

        let components = Array.from(this.ComponentList.values()).sort((x, y) => { return x.Depth - y.Depth });

        //触发组件初始化完成回调
        if (this._options?.ComponentInited) {
            this._options.ComponentInited(components);
        }

        //调用组件加载完成事件
        for (let componentItem of components) {
            if (componentItem.ErrorState) continue;


            try {
                if (componentItem.Visibility) {
                    if (componentItem.LoadFace) {
                        componentItem.LoadFace();
                    }
                    else {
                        componentItem.Render();
                    }
                }
            }
            catch (err) {
                componentItem.ResetError(err.message);
                zlHint.ShowError(`组件 【${componentItem.constructor.name}-${componentItem.RegClassInfo.name}】 渲染事件处理异常`, err);
                continue;
            }
        }

        //调用组件基础界面完成事件
        this.#waitForComponentRender();

        //如果处于发布中，则不需要执行后续处理
        if (HrsApp.PageUrlPar?.publishing === "true") return; 

        this.#setLinkage(linkage);//配置联

        //调用组件加载完成事件
        for (let componentItem of components) {
            if (componentItem.ErrorState) continue;

            try {

                //判断是否首级部件，只有首级部件才需要调用加载Render处理
                const rootComponentInfo = rootComponents.get(componentItem.Id);
                let isRoot = rootComponentInfo ? true : false;

                componentItem.isRoot = isRoot;
                if (isRoot && componentItem.ComponentType == componentType.DataComponentType) componentItem.PreparedData();

                //根级组件
                if (isRoot) componentItem.DataRender();
            }
            catch (e) {
                zlHint.ShowError(`组件 【${componentItem.constructor.name}-${componentItem.RegClassInfo.name}】 加载事件处理异常`, e);
                //componentItem.ResetError(e.message);
            }
        }
    }

    //设置联动
    #setLinkage(linkage) {
        if (!linkage) return;

        //配置联动
        linkage.forEach(item => {
            let topItem = this.ComponentList.get(item.MainPart);
            let nextItem = this.ComponentList.get(item.LowerPart);

            if (!topItem) {
                zlHint.ShowError(`组件联动初始化错误，组件 [${item.MainPart}] 不存在`);
                return;
            }

            if (!nextItem) {
                zlHint.ShowError(`组件 [${topItem.Name}] 联动下级初始化错误，下级组件 [${item.LowerPart}] 不存在`);
                return;
            }
            if (item.LinkFieldType === 1) {
                nextItem.LinkParentCfg(topItem, item.LinkFieldExp, null, item.LinkFieldType);
                topItem.LinkInit(item.Id, item.LinkFieldExp, (value, option) => {
                    try {
                        nextItem.LinkParentCfg(topItem, item.LinkFieldExp, item.ToLinkFieldArr, item.LinkFieldType);
                        nextItem.LinkRefresh(item.ToLinkFieldArr.join(','), value, option, item.linkConditionType);
                    }
                    catch (err) {
                        zlHint.ShowError("组件 [${nextItem.Info.Class}.${nextItem.Name}] 联动刷新失败", err);
                    }
                }, item.LinkFieldType);
            }
            else {
                nextItem.LinkParentCfg(topItem, item.LinkField, null);

                topItem.LinkInit(item.Id, item.LinkField, (value, option) => {
                    try {
                        nextItem.LinkParentCfg(topItem, item.LinkField, item.ToLinkField);
                        nextItem.LinkRefresh(item.ToLinkField, value, option, item.linkConditionType);
                    }
                    catch (err) {
                        zlHint.ShowError("组件 [${nextItem.Info.Class}.${nextItem.Name}] 联动刷新失败", err);
                    }
                });
            }


        })

    }

    SetLinkage(linkage) {
        this.#setLinkage(linkage);
    }

    //重新载入页面组件及联动配置
    #reloadPage(linkage) {
        const rootComponents = new Map();

        for (let componentItem of this.ComponentList.values()) {
            componentItem.LinkClear();

            //判断是否为首级部件
            if (linkage && linkage.length > 0) {
                let linkageItem = linkage.find(x => x.LowerPart == componentItem.Id);
                if (!linkageItem) {
                    //不作为下级时，就表示首级部件
                    rootComponents.set(componentItem.Id, componentItem);
                }
            }
            else {
                rootComponents.set(componentItem.Id, componentItem);
            }
        }

        //重新配置联动
        this.#setLinkage(linkage);

        //调用组件加载完成事件
        for (let componentItem of this.ComponentList.values()) {
            try {
                //判断是否首级部件，只有首级部件才需要调用加载Render处理
                const rootComponentInfo = rootComponents.get(componentItem.Id);
                let isRoot = rootComponentInfo ? true : false;

                componentItem.isRoot = isRoot;
                if (isRoot && componentItem.ComponentType == componentType.DataComponentType) componentItem.PreparedData();

                if (componentItem.LoadFace) {
                    componentItem.LoadFace();
                }
                else {
                    componentItem.Render();
                }

                //根级组件
                if (isRoot) componentItem.DataRender();
            }
            catch (e) {
                zlHint.Error(`组件 【${componentItem.constructor.name}-${componentItem.RegClassInfo.name}】 渲染事件处理异常`, e);
            }
        }
        this._pageOper.Init();
    }



    /**
     * 打开联动配置
     * @param {any} relFilterCB
     */
    OpenLinkageSetting(relFilterCB) {
    }


    /**
     * 判断页面扩展信息是否发生变化
     */
    isModifyPageProperty() {
        let isModify = false;
        let isReload = false;

        let pageInfo = this._pageInfo;
        let initPageInfo = this.#initPageInfo;

        for (let key of Object.keys(pageInfo)) {
            if (key == "code") {
                if (pageInfo[key] != initPageInfo[key]) {
                    isModify = true;
                    isReload = true;
                    break;
                }
            }
        }

        return {
            isModify: isModify,
            isReload: isReload,
        }
    }

    InitUrlParameterComponent(data = []) {
        if (data.length === 0) return;
        let urlComponent = this.ComponentList.get(PageContent.url_component_id);
        // 如果没有URL部件，则实例化一个urlComponent
        if (!urlComponent) {
            urlComponent = new UrlComponent({
                id: PageContent.url_component_id,
                properties: {
                    name: "URL组件",
                    parameters: data,
                },

            });
            this.ComponentList.set(PageContent.url_component_id, urlComponent);
        } else {
            // todo: 改变urlComponent的参数
            urlComponent.UrlParameter = data
        }

        this.#url = urlComponent;
    }

    /**
     * 进入布局设计
     * @param {any} saveHandler
     */
    EnterDesign(saveHandler) {
        let isResetPageMemory = false;
        if (window.pageMemory?.HasTimer) {
            isResetPageMemory = true;
            window.pageMemory.Clear();
        }

        let _this = this;
        DynamicLoad.LoadScript("/lib/leaderline-1.0.7/leaderline.js");

        let pageEditorHelperPath = "./zlpageeditorhelper.js?v=[import-ver]";
        if (window.HrsEnv.Package == true) {
            pageEditorHelperPath = HrsEnv.PackagePath;
        }

        //动态载入pageeditorhelper
        import(pageEditorHelperPath).then(module => {
            _this._pageEditorHelper = new module.PageEditorHelper(_this);
            const extTools = [{
                id: "btnPageParConfig",
                type: "ButtonTool",
                caption: "页面参数设置",
                icon: `<svg t="1749868152683" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="6657" width="18" height="18"><path d="M981.57952 763.178667a22.613333 22.613333 0 0 1-7.253333-16.64c0-6.485333 2.645333-12.544 7.253333-16.64 20.053333-18.261333 26.453333-46.208 15.872-70.826667a62.634667 62.634667 0 0 0-61.354667-39.04 21.973333 21.973333 0 0 1-23.466666-23.466667 62.122667 62.122667 0 0 0-38.954667-61.354666 62.293333 62.293333 0 0 0-70.826667 15.914666 21.248 21.248 0 0 1-16.64 7.210667 22.613333 22.613333 0 0 1-16.64-7.253333 61.781333 61.781333 0 0 0-70.826666-15.872c-24.96 10.24-40.106667 34.517333-38.954667 61.354666a21.973333 21.973333 0 0 1-23.466667 23.466667 62.293333 62.293333 0 0 0-61.312 38.954667 62.336 62.336 0 0 0 15.872 70.826666c4.949333 4.181333 7.253333 10.24 7.253334 16.64a22.613333 22.613333 0 0 1-7.253334 16.64 61.909333 61.909333 0 0 0-15.872 70.826667c10.24 25.002667 34.474667 40.149333 61.354667 39.04a21.973333 21.973333 0 0 1 23.466667 23.466667c-1.578667 26.88 13.952 51.114667 38.954666 61.354666 25.002667 10.24 52.565333 4.181333 70.826667-15.914666a23.082667 23.082667 0 0 1 33.237333 0c11.690667 13.226667 28.757333 20.821333 46.549334 20.821333 8.362667 0 16.298667-1.536 24.618666-4.906667 25.002667-10.24 40.149333-34.474667 38.997334-61.354666a21.973333 21.973333 0 0 1 23.466666-23.466667 61.866667 61.866667 0 0 0 61.312-39.04c9.856-24.96 3.84-52.906667-16.213333-70.826667v0.085334z m-34.048 50.090666a20.522667 20.522667 0 0 1-20.394667 13.056 57.685333 57.685333 0 0 0-44.330666 16.853334c-11.690667 11.861333-17.92 28.032-17.152 44.629333a20.053333 20.053333 0 0 1-13.056 20.437333 19.669333 19.669333 0 0 1-23.210667-5.290666 59.136 59.136 0 0 0-43.562667-19.328c-16.597333 0-32.384 7.04-43.648 19.328a20.181333 20.181333 0 0 1-23.509333 5.290666 20.992 20.992 0 0 1-13.056-20.394666 59.136 59.136 0 0 0-58.709333-61.866667h-3.157334a20.053333 20.053333 0 0 1-20.352-13.056 19.669333 19.669333 0 0 1 5.248-23.210667c12.288-11.264 19.328-27.050667 19.328-43.562666 0-16.597333-7.04-32.384-19.328-43.648a19.712 19.712 0 0 1-5.248-23.210667 20.522667 20.522667 0 0 1 20.352-13.013333c16.597333 0.725333 32.725333-5.248 44.330667-16.853334 11.605333-11.605333 17.92-27.776 17.194667-44.672a20.053333 20.053333 0 0 1 13.013333-20.394666 20.181333 20.181333 0 0 1 23.552 5.248c11.264 12.373333 27.093333 19.370667 43.648 19.370666 16.469333 0 32.298667-6.997333 43.562667-19.370666a19.669333 19.669333 0 0 1 23.168-5.248c8.234667 3.328 13.44 11.52 13.056 20.394666-1.024 16.597333 5.248 32.768 17.194666 44.330667 11.605333 11.605333 28.16 17.92 44.330667 16.853333a20.48 20.48 0 0 1 20.352 13.013334 19.669333 19.669333 0 0 1-5.248 23.210666 59.178667 59.178667 0 0 0-19.328 43.648c0 16.512 7.04 32.298667 19.328 43.562667a21.76 21.76 0 0 1 5.589333 23.893333h0.042667z" fill="currentColor" p-id="6658"></path><path d="M786.25152 644.181333a102.485333 102.485333 0 0 0-102.272 102.186667 102.4 102.4 0 0 0 102.229333 102.357333 102.272 102.272 0 0 0 0-204.544z m0 150.741334a48.597333 48.597333 0 0 1-48.512-48.469334c0-26.752 21.76-48.512 48.512-48.512 26.709333 0 48.512 21.76 48.512 48.512 0 26.709333-21.504 48.469333-48.512 48.469334z" fill="currentColor" p-id="6659"></path><path d="M105.462187 896.469333V127.829333h718.506666v201.173334c0 9.429333 7.68 17.066667 17.066667 17.066666h30.378667a17.066667 17.066667 0 0 0 17.066666-17.066666V92.416c0-15.530667-15.957333-31.189333-31.914666-31.189333H66.848853c-16.128 0-32.256 15.658667-32.256 31.189333V930.986667c0 15.872 16.042667 31.701333 32 31.701333h433.621334a17.066667 17.066667 0 0 0 17.066666-17.066667v-32.085333a17.066667 17.066667 0 0 0-17.066666-17.066667H105.462187z" fill="currentColor" p-id="6660"></path><path d="M330.742187 311.168V215.04c-0.042667-13.226667 10.581333-23.893333 23.808-24.021333H402.166187c13.098667 0 23.893333 10.794667 23.893333 24.021333v96.085333c0 13.226667-10.666667 23.936-23.893333 24.021334H354.550187a24.021333 24.021333 0 0 1-23.808-24.021334z" fill="currentColor" id="p-par-state" p-id="6661" data-spm-anchor-id="a313x.search_index.0.i15.5f223a81tOEGrt" class="selected"></path><path d="M759.798187 239.104V287.146667h-309.930667V239.104z" fill="currentColor" id="p-par-state" p-id="6662" data-spm-anchor-id="a313x.search_index.0.i13.5f223a81tOEGrt" class="selected"></path><path d="M187.680853 287.146667V239.104h119.210667V287.146667z" fill="currentColor" id="p-par-state"  p-id="6663" data-spm-anchor-id="a313x.search_index.0.i14.5f223a81tOEGrt" class="selected"></path><path d="M424.950187 691.797333v-96.042666c0-13.226667-10.666667-23.978667-23.850667-24.064H353.440853a23.978667 23.978667 0 0 0-23.850666 24.064v96.042666c0 13.226667 10.666667 23.978667 23.893333 24.021334h47.658667a24.021333 24.021333 0 0 0 23.808-24.021334z m-237.226667-72.021333v48H312.992853v-48H187.680853zM187.680853 477.44v-48.085333h309.930667v48.042666H187.680853z m572.117334-48.085333v48.042666h-119.168v-48.042666h119.168z m-238.378667-23.978667c0-13.226667 10.666667-23.936 23.893333-24.021333h47.658667c13.056 0 23.808 10.794667 23.808 24.021333v96.085333c0 13.226667-10.666667 23.893333-23.808 24.021334h-47.701333a24.064 24.064 0 0 1-23.850667-24.064v-96z" fill="currentColor" id="p-par-state"  p-id="6664" data-spm-anchor-id="a313x.search_index.0.i12.5f223a81tOEGrt" class="selected"></path></svg>`,
                //icon: '<svg t="1746690122490" class="icon" viewBox="0 0 1030 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="3163" width="16" height="16"><path d="M524.8 281.6V172.8h326.4v108.8H524.8zM524.8 441.6V332.8h326.4v108.8H524.8zM524.8 691.2V582.4h326.4v108.8H524.8zM524.8 851.2v-108.8h326.4v108.8H524.8zM435.2 441.6H172.8V179.2h262.4zM435.2 851.2H172.8V588.8h262.4z" fill="currentColor" p-id="3164"></path><path d="M940.8 857.6c0 44.8-38.4 83.2-83.2 83.2H166.4c-44.8 0-83.2-38.4-83.2-83.2V524.8H0v332.8C0 947.2 76.8 1024 166.4 1024h697.6c89.6 0 166.4-76.8 166.4-166.4V524.8h-83.2v332.8h-6.4zM857.6 0H166.4C76.8 0 0 76.8 0 166.4v332.8h83.2V166.4c0-44.8 38.4-83.2 83.2-83.2h697.6c44.8 0 83.2 38.4 83.2 83.2v332.8H1024V166.4C1024 76.8 947.2 0 857.6 0z" fill="currentColor" p-id="3165"></path></svg>',
                class: "tools-btn",
                onCreated: function (ele, option) {
                    if (_this._pageInfo.urlParameters && _this._pageInfo.urlParameters.length > 0) {
                        ele.querySelectorAll("#p-par-state").forEach(x => x.style.color = "var(--ContentAccent4)");
                    }
                    else {
                        ele.querySelectorAll("#p-par-state").forEach(x => x.style.color = "var(--NavigationAccent)");
                    }
                },
                onClick: async (event) => {
                    await ElementFactory.LoadCustomElement([
                        "zl-urlsetting"
                    ]);
                    let layIndex = layer.open({
                        type: 1,
                        moveOut: true,
                        move: false,
                        title: "页面参数设置",
                        anim: -1,
                        closeBtn: 0,
                        btn: ["确定", "取消"],
                        area: ['700px', '500px'],
                        shade: 0.1,
                        zIndex: 1400,
                        content: `<zl-urlsetting></zl-urlsetting>`,
                        success: function (layero, index) {
                            layero[0].querySelector("zl-urlsetting").value = _this._pageInfo.urlParameters;
                        },
                        yes: function (index, layero) {
                            layer.close(index);
                            let data = layero[0].querySelector("zl-urlsetting").value;
                            _this.InitUrlParameterComponent(data);
                            if (data.length === 0) {
                                // 去除无关的url联动
                                if (_this._pageInfo.linkage)
                                    _this._pageInfo.linkage = _this._pageInfo.linkage.filter(x => x.MainPart != PageContent.url_component_id && x.LowerPart != PageContent.url_component_id);
                                if (_this._designer.Options.linkage)
                                    _this._designer.Options.linkage = _this._designer.Options.linkage.filter(x => x.MainPart != PageContent.url_component_id && x.LowerPart != PageContent.url_component_id);
                            }
                            _this._pageInfo.urlParameters = data;
                        },
                        end: function () {
                            if (_this._pageInfo.urlParameters && _this._pageInfo.urlParameters.length > 0) {
                                document.querySelectorAll("#p-par-state").forEach(x => x.style.color = "var(--ContentAccent4)");
                            }
                            else {
                                document.querySelectorAll("#p-par-state").forEach(x => x.style.color = "var(--NavigationAccent)");
                            }
                        }
                    });
                }
            }, {
                id: "btnScriptEditor",
                type: "ButtonTool",
                caption: "脚本",
                icon: '<svg t="1749786815383" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="24747" width="18" height="18"><path d="M864 53.44h-704C101.12 53.44 53.44 101.12 53.44 160v704c0 58.88 47.68 106.56 106.56 106.56h704c58.88 0 106.56-47.68 106.56-106.56v-704c0-58.88-47.68-106.56-106.56-106.56z m-704 85.12h704c11.84 0 21.44 9.6 21.44 21.44v704c0 11.84-9.6 21.44-21.44 21.44h-704a21.44 21.44 0 0 1-21.44-21.44v-704c0-11.84 9.6-21.44 21.44-21.44z" fill="currentColor" p-id="24748"></path><path d="M128 320h832v85.12H128z" fill="currentColor" p-id="24749"></path><path id="p-code-state" d="M412.416 773.312a36.864 36.864 0 0 1-26.368-12.416l-99.52-99.584a37.312 37.312 0 0 1 0-52.736l99.52-99.584a37.312 37.312 0 0 1 52.8 52.8L365.632 636.416l73.216 74.688a37.312 37.312 0 0 1 0 52.8 36.864 36.864 0 0 1-26.432 9.408z m199.168 0a37.312 37.312 0 0 1-26.368-63.744l73.152-73.152-73.216-74.624A37.312 37.312 0 0 1 637.952 512l99.52 99.584a37.312 37.312 0 0 1 0 52.736l-99.52 99.584a36.864 36.864 0 0 1-26.368 9.408z" fill="currentColor" p-id="24750"></path></svg>',
                class: "tools-btn",
                onCreated: (ele, option) => {
                    //配置脚本按钮状态
                    _this._pageEditorHelper?.ComputeHash(_this._pageInfo.code).then((x) => {
                        if (_this._pageInfo.code?.trim() != "" && x != "768ce7a476133e82b5426a65276a1259de1fff0a209ef685abc045e4d01698ae" && x != "53b78207a4c307ef0b1eaf79de5af31a31a49887b2bee3a499698cf1b81506dc") {
                            ele.querySelector("#p-code-state").style.color = "var(--ContentAccent4)";
                        }
                        else {
                            //var(--Lines)
                            ele.querySelector("#p-code-state").style.color = "var(--NavigationAccent)";
                        }
                    });
                },
                onClick: (event) => {
                    let area = _this._contentEle.getBoundingClientRect();
                    let layIndex = layer.open({
                        type: 2,
                        moveOut: true,
                        move: false,
                        title: "",
                        anim: -1,
                        offset: "rb",
                        area: [`calc(100vw - ${area.x}px)`, `calc(100vh - ${area.y}px)`],
                        closeBtn: 0,
                        // btn: ["确定", "取消"],
                        shade: 0.1,
                        zIndex: 1400,
                        content: `/runtime/module/zlpagecontent/scripteditor.html`,
                        success: function (layero, index) {
                            var iframeWin = layero.find('iframe')[0].contentWindow;
                            let customCode = _this._pageInfo.code ?? "";

                            let pageEnv = [];

                            let pageJsPath = "/runtime/module/zlpagecontent/zlpagecontent.js?v=[import-ver]";
                            if (window.HrsEnv.Package == true) {
                                pageJsPath = HrsEnv.PackagePath;
                            }

                            pageEnv.push({
                                name: "page",
                                file: pageJsPath,
                                type: "ZLPageContent",
                                script: "declare var page:ZLPageContent;",
                                des: "页面",
                            });

                            //配置组件环境
                            for (let cpt of _this.ComponentList.values()) {

                                let cptName = cpt.Name;
                                if (!cptName) continue;

                                if (cpt.Id == PageContent.url_component_id) continue;

                                let partJsPath = cpt.RegClassInfo.path;
                                if (window.HrsEnv.Package == true) {
                                    partJsPath = HrsEnv.PackagePath;
                                }


                                pageEnv.push({
                                    id: cpt.Id,
                                    name: cptName,
                                    file: partJsPath,
                                    type: cpt.RegClassInfo.class,
                                    script: `declare var _${cpt.Name}: ${cpt.RegClassInfo.class};`,
                                    ins: cpt,
                                    des: `${cpt.RegClassInfo.displayName} 组件`,
                                });
                            }

                            let scriptRes = [];

                            if (window.HrsEnv.Package == true) {
                                scriptRes = [HrsEnv.PackagePath];
                            }
                            else {
                                scriptRes = [
                                    "/runtime/extend/extenddate.js?v=[import-ver]",
                                    "/runtime/extend/extenddialog.js?v=[import-ver]",
                                    "/runtime/extend/extendexception.js?v=[import-ver]",
                                    "/Common/zlApiHelper.js?v=[import-ver]",
                                    "/Common/zlCommon.js?v=[import-ver]",
                                    "/Common/zlHrsApi.js?v=[import-ver]",
                                    "/Common/zlHrsPublic.js?v=[import-ver]",
                                    "/Common/DynamicLoad.js?v=[import-ver]",
                                    "/component/ComponentThirdLibRes.js?v=[import-ver]",
                                    "/component/ComponentThirdLibInfos.js?v=[import-ver]",
                                    "/Common/OptionBuffer.js?v=[import-ver]",
                                    "/runtime/utils/customscripthelper.js?v=[import-ver]",
                                    "/runtime/utils/datacache.js?v=[import-ver]",
                                    "/runtime/utils/dependency.js?v=[import-ver]",
                                    "/runtime/module/elementInfo.js?v=[import-ver]",
                                    "/runtime/layout/layoutinfo.js?v=[import-ver]",
                                    "/runtime/utils/corehelper.js?v=[import-ver]",
                                    "/runtime/operation/operation.js?v=[import-ver]",
                                    "/runtime/utils/expression.js?v=[import-ver]",
                                    "/runtime/api/hrsqmapi.js?v=[import-ver]",
                                ];
                            }

                            iframeWin.InitCodeEditor({
                                layer: layer,
                                idx: index,
                            },
                                {
                                    code: customCode,
                                    js: [
                                        "/lib/jquery-3.7.1/jquery.min.js",
                                        "/lib/rightkeymenu-2.0.0/jquery.contextmenu.r2.js",
                                        "/lib/layer-3.1.1/layer.js",
                                    ],
                                    es: scriptRes,
                                    globalScript: ``,
                                    env: pageEnv,
                                    onSave: function (code) {
                                        _this._pageInfo.code = code
                                    },
                                    onValid: async function (code) {
                                        await _this.#debugScript(code);
                                    }
                                });
                        },
                        yes: function (index, layero) {
                            layer.close(index);
                        },
                        end: function () {
                            //配置脚本按钮状态
                            _this._pageEditorHelper?.ComputeHash(_this._pageInfo.code).then((x) => {
                                if (_this._pageInfo.code?.trim() != "" && x != "768ce7a476133e82b5426a65276a1259de1fff0a209ef685abc045e4d01698ae" && x != "53b78207a4c307ef0b1eaf79de5af31a31a49887b2bee3a499698cf1b81506dc") {
                                    document.getElementById("p-code-state").style.color = "var(--ContentAccent4)";
                                }
                                else {
                                    //var(--Lines)
                                    document.getElementById("p-code-state").style.color = "var(--NavigationAccent)";
                                }
                            });
                        }
                    });
                }
            }
                    /*
                    {
                    type: "ButtonTool",
                    caption: '联动',
                    icon: '<svg t="1740383456181" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="3850" width="16" height="16"><path d="M469.33 640H256V384h213.33v256z m-128-85.33H384v-85.33h-42.67v85.33z" p-id="3851" fill="currentColor"></path><path d="M596.5 554.67h-169c-0.46 0-0.83-0.38-0.83-0.83v-83.67c0-0.46 0.38-0.83 0.83-0.83h169c0.46 0 0.83 0.38 0.83 0.83v83.67c0 0.45-0.37 0.83-0.83 0.83z" p-id="3852" fill="currentColor"></path><path d="M768 640H554.67V384H768v256z m-128-85.33h42.67v-85.33H640v85.33zM469.33 896H128V128h341.33v213.33H384v-128H213.33v597.34H384v-128h85.33z" p-id="3853" fill="currentColor"></path><path d="M896 896H554.67V682.67H640v128h170.67V213.33H640v128h-85.33V128H896z" p-id="3854" fill="currentColor"></path></svg>',
                    class: "tools-btn",
                    onClick: (event) => {
                        let _this = this;
                        const componentInstanceList = [..._this.ComponentList.values()]
                        let linkData = this._designer.Options.linkage ?? [];
                        const setLinkData = (data) => {
                            this._designer.Options.linkage = data;
                        }
                        let linkBaseData = componentInstanceList
                            .filter(item => item.LinkType > 0)
                            .filter(item => item.Resource.ViewId)
                            .map(item => {
                                return {
                                    componentId: item.Id,
                                    componentName: item.Name + "(" + item.constructor.name + ")",
                                    linkType: item.LinkType,
                                    linkFields: item.GetLinkFields(),
                                };
                            });
                        linkData = linkData.filter(m =>
                            linkBaseData.find(n => n.componentId === m.MainPart)
                            && linkBaseData.find(n => n.componentId === m.LowerPart)
                        );
                        layer.open({
                            type: 1,
                            moveOut: true,
                            title: "联动配置",
                            area: ["800px", "400px"],
                            btn: ["确定", "取消"],
                            shade: 0.08,
                            zIndex: 1400,
                            content: `<div class="zl-layui"><zl-link class="zl-link"></zl-link></div>`,
                            success: function (layero, index) {
                                let zlLink = layero.find("zl-link")[0];
                                zlLink.Init({
                                    linkBaseData: linkBaseData,
                                    linkData
                                });
                            },
                            yes: function (index, layero) {
                                let zlLink = layero.find("zl-link")[0];
                                let data = zlLink.GetData();
                                if (data) {
                                    layer.close(index);
                                    setLinkData(data);
                                }

                                //重新绘制部件关联线
                                if (_this._designer.ActiveElement) {
                                    _this._pageEditorHelper?.DrawRelationLine(_this._designer.ActiveElement.Instance);
                                }
                                else {
                                    _this._pageEditorHelper?.ClearRelationLine();
                                }
                            },
                            btn2: function (index, layero) { },
                        });
                    }
                    }*/];
            // 移动端需要加入页面操作配置
            if (this._pageInfo.ismobile) {
                extTools.unshift({
                    id: "MobilePageOper",
                    type: "ButtonTool",
                    caption: "页面操作配置",
                    icon: '<svg t="1770111060851" fill="currentColor" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="6369" width="18" height="18"><path d="M954 446.5c-2-16.2-14.7-29.1-30.9-31.4l-66.9-9.5c-6.3-20.7-14.5-40.8-24.3-59.8l41.7-54.9c9.9-13 9.8-31.2-0.2-44.2-0.2-0.2-18.8-24.3-43.1-48.7l-3.7-3.7c-20-20-40.2-36.5-48-42.6-0.3-0.2-0.4-0.4-0.6-0.4-13-9.9-31.1-10-44.1-0.3l-54.1 40.6c-19-10.1-38.9-18.6-59.4-25.1l-9.3-68.4c-2.2-16.2-15.1-29-31.3-31.1-0.3 0-30.2-3.9-64.9-3.9h-5.3c-34.5 0-64.6 3.9-64.8 3.9-16.2 2-29.1 14.7-31.4 30.9l-9.5 67c-20.5 6.2-40.6 14.4-59.7 24.2l-55.1-41.9c-13-9.9-31.2-9.8-44.2 0.2-0.1 0.1-0.2 0.2-0.5 0.4-7.8 6.1-28 22.6-48 42.6l-3.7 3.7c-20 20-36.5 40.2-42.6 48-0.2 0.3-0.4 0.4-0.5 0.6-9.9 13-10 31.1-0.3 44.1L190 341c-10.2 19.1-18.7 39.1-25.2 59.5l-68.3 9.4c-16.2 2.2-29 15.1-31.1 31.3 0 0.3-3.9 30.2-3.9 64.9v5.3c0 34.6 3.9 64.5 3.9 64.8 2 16.2 14.7 29.1 30.9 31.4l66.7 9.5c6.3 20.6 14.5 40.7 24.3 59.9l-41.6 54.9c-9.9 13-9.8 31.2 0.2 44.2 0.1 0.1 0.2 0.2 0.4 0.5 6.1 7.8 22.6 28 42.6 48l3.7 3.7c20.1 20.1 40.3 36.5 48 42.6 0.3 0.2 0.4 0.3 0.5 0.4 12.9 9.9 31 10 44.1 0.3l53.8-40.5c19.3 10.3 39.4 18.8 59.6 25.2l9.4 68.1c2.2 16.2 15.1 29 31.3 31.1 0.3 0 30.3 3.9 64.9 3.9h5.3c34.3 0 64.5-3.9 64.8-3.9 16.2-2 29.1-14.7 31.4-30.9l9.5-67.2c20.4-6.2 40.5-14.4 59.7-24.2L730 875c13 9.9 31.2 9.8 44.2-0.2 0.1-0.1 0.2-0.2 0.5-0.4 7.8-6.1 28-22.6 48-42.6l3.7-3.7c20.2-20.2 36.6-40.3 42.7-48.1l0.4-0.5c9.9-12.8 10-30.9 0.3-44l-40.5-54c10.2-18.9 18.7-38.9 25.2-59.4l68.2-9.3c16.2-2.2 29-15.1 31.1-31.3 0-0.3 3.9-30.2 3.9-64.9v-5.3c0.2-34.6-3.7-64.5-3.7-64.8zM755.2 664.9c-7.9 12.7-7.2 29.2 1.8 41.1l37.7 50.2c-5.6 6.3-12.2 13.6-19.3 20.6l-3.7 3.7c-6 6-12.7 12.3-20.6 19.2L701.5 762c-4.3-3.5-9.3-6-14.5-7.3-9.5-2.3-19.2-0.8-27.6 4.2-26.1 15.9-54.6 27.4-84.6 34.3-14.5 3.4-25.7 15.6-27.8 30.3l-9 62.5c-9.4 0.6-19.2 0.9-28.3 0.9h-5.3c-9.1 0-18.8-0.3-28.1-0.9l-8.8-63c-2-14.8-12.8-26.7-27.3-30.3-28.3-6.9-55.2-18.1-80-33.2-12.8-10.7-31.7-11.1-45.1-1.1l-50.4 37.8c-8-7-14.5-13.2-20.7-19.3l-3.8-3.8c-7.7-7.6-14.5-15.2-19.3-20.5l37.2-49.2c3-3.6 5.2-7.6 6.7-11.9 3.4-10.2 2.2-21.2-3.3-30.3-15.2-25.2-26.4-52.4-33.3-80.6 0-0.1 0-0.3-0.1-0.5 0-0.3-0.1-0.5-0.1-0.8-2.3-16.1-14.7-28.5-30.9-30.8l-62.4-8.8c-0.6-9.4-0.9-19.2-0.9-28.3V506c0-9.1 0.3-18.8 0.9-28.1l63.1-8.7c14.8-2 26.7-12.8 30.3-27.3 7.1-28.7 18.6-56.2 34.1-81.5 0.7-0.9 1.4-1.9 2.1-3 7.6-12.6 6.8-28.9-2-40.6l-37.8-50.4c6.9-7.8 13.3-14.6 19.3-20.6l3.8-3.7c6-6 12.6-12.1 20.6-19.2l49.3 37.3c4.3 3.6 9.1 6 14.3 7.4 9.5 2.5 19.7 1 28-4.1 25.5-15.4 53.2-26.8 82.2-33.7 15.9-2.5 28.1-14.8 30.4-30.8l8.8-62.4c9.4-0.6 19.1-0.9 28.3-0.9h5.3c10.1 0 19.8 0.5 28.1 0.9l8.7 63.3c2 14.8 12.8 26.7 27.3 30.3 28.7 7 56.3 18.6 82 34.3 12.7 9.4 30.5 9.2 43.2-0.3l50.4-37.8c7.9 7 14.6 13.3 20.6 19.3l3.7 3.7c6 6 12.3 12.7 19.2 20.6l-38.6 50.9c-7.4 9.7-9.4 22.5-5.4 34 0.9 2.7 2.2 5.3 3.8 7.7 15.7 26.1 27.1 54.3 33.8 83.8 3.3 14.5 15.5 25.7 30.3 27.9l62.2 8.8c0.6 9.4 0.9 19.2 0.9 28.3v5.2c0 10.2-0.5 20.2-0.9 28.1l-63.3 8.7c-15.7 2.1-28 14-30.8 29.7-7 28.7-18.8 56.3-34.8 81.8z" p-id="6370"></path><path d="M509.7 322.5c-104.2 0-189 84.8-189 189s84.8 189 189 189 189-84.8 189-189c0.1-104.2-84.7-189-189-189z m116.4 189c0 64.2-52.2 116.3-116.3 116.3-64.2 0-116.3-52.2-116.3-116.3 0-64.2 52.2-116.3 116.3-116.3s116.3 52.2 116.3 116.3z" id="p-oper-state" p-id="6371" fill="currentColor" style="color:var(--CommandLinksDisabled);"></path></svg>',
                    class: "tools-btn",
                    onCreated: (ele, option) => {
                        if (_this._pageInfo.pageOperation && _this._pageInfo.pageOperation.length > 0) {
                            ele.querySelectorAll("#p-oper-state").forEach(x => x.style.color = "var(--ContentAccent4)");
                        }
                        else {
                            ele.querySelectorAll("#p-oper-state").forEach(x => x.style.color = "var(--CommandLinksDisabled)");
                        }
                    },
                    onClick: (event) => {
                        const pageCfg = new PageOperConfig(_this, {
                            onSave: (pageOperationCfg) => {
                                _this._pageOper.loadPageOp(pageOperationCfg);
                            }
                        });
                        pageCfg.ShowConfig();
                    }
                })
            }
            _this._designer = new ZLLayoutDesigner(_this._contentEle.querySelector('#container'),
                {
                    componentList: ComponentFactory.ComponentList,
                    elementList: ElementFactory.ElementList,
                    componentInstanceList: _this.ComponentList,//[...this.ComponentList.values()],
                    layoutType: _this._layoutType,
                    circleType: (webapi.isDevelop == "True") ? "develop" : "",
                    linkage: _this._pageInfo.linkage,
                    //配置扩展按钮
                    extTools: extTools,
                    //配置扩展面板
                    extPanels: [{
                        id: "linkage",
                        icon: "",
                        active: true,
                        title: "联动",
                        onCreate: (panelInfo, panelContainer) => {
                            setTimeout(() => {
                                try {

                                    //注册消息订阅，展现名称改变后，同步更新联动列表显示
                                    MsgNotify.MsgIns.RegSubscribe({
                                        msgPath: "property-sync-display",
                                        subKey: "linkage",
                                        callback: (data, msgPath) => {
                                            if ("property-sync-display" !== msgPath) return;

                                            panelContainer.innerHTML = "";
                                            panelContainer.append(_this._pageEditorHelper?.CreateLinkBottom());
                                        }
                                    });

                                    panelContainer.append(_this._pageEditorHelper?.CreateLinkBottom());
                                } catch (e) {
                                    zlHint.ShowError("联动配置", "获取部件联动信息失败");
                                }
                            }, 300);
                        },
                        onDispose: (panelInfo, panelContainer) => {

                        }
                    },
                    ],
                    onCreateComponent: (container, componentid, componentKind, componentLabel) => {
                        _this.#bindComponent({
                            componentClassName: componentid,
                            componentKind: componentKind,
                            componentLabel: componentLabel,
                            isDesign: true,
                            container: container,
                            successCb: (ins) => {
                                ins.EnterDesignMode(_this._designer);

                                if (ins.LoadFace) {
                                    ins.LoadFace();
                                }
                                else {
                                    ins.Render();
                                }
                                _this._designer.ReloadExtPanel("linkage");
                            }
                        }, true);
                    },
                    onRemoveComponent: (ele) => {
                        let curId = ele.Instance?.Id;
                        if (!curId) curId = ele.dataset.id;

                        //移除组件配置信息
                        _this.ComponentList.delete(curId);

                        if (_this._designer.Options.linkage) {
                            //移除联动配置信息
                            _this._designer.Options.linkage = _this._designer.Options.linkage.filter(({ LowerPart, MainPart }) => {
                                return curId !== LowerPart && curId !== MainPart;
                            });
                        }

                        _this._designer.ReloadExtPanel("linkage");

                    },
                    onToolsExpand: (toolbar, propertyPanel, element) => {
                        element.Instance?.InitExtendTools(toolbar);
                    },
                    onLayoutScroll: AnimEvent.add((e) => {
                        //line.position();
                        _this._relationLines.forEach((x) => {
                            x.position();
                        });
                    }),
                    onSelectedComponent: (element) => { },
                    onQuit: async (isModify, layout, options) => {
                        // 退出编辑时，确认是否保存
                        let pageModifyState = _this.isModifyPageProperty();
                        if (isModify || pageModifyState.isModify) {
                            let res = await zlMsgBox.Confirm("当前页面发生变更，是否保存当前页面？", ["保存", "取消"]);
                            if (res == 1) {
                                const componentInfos = _this._pageEditorHelper?.GetAndClearDesignInfo(layout);

                                //_this.#loadPageScript(this._pageInfo.code);
                                saveHandler(layout, componentInfos, options.linkage, _this._pageInfo.code, _this._pageInfo.urlParameters, _this._pageInfo.pageOperation);

                                //判断是否需要重载页面                            
                                if (pageModifyState.isReload) {
                                    _this.LoadPage(_this._pageInfo, new Date().toLocaleTimeString().replaceAll(":", "."));
                                }
                            } else {
                                if (_this._contentEle.checkVisibility()) {
                                    // 取消时，需要还回原来的信息
                                    _this._pageInfo.code = _this.#initPageInfo.code;
                                    _this.LoadPage(_this._pageInfo);
                                }
                            }
                        }
                        else if (isResetPageMemory) {
                            //如果执行了PageMemory清理,则需要重新加载页面
                            _this.LoadPage(_this._pageInfo, new Date().toLocaleTimeString().replaceAll(":", "."));
                        }
                        let container = document.querySelector('#container');
                        if (container) {
                            container.classList.remove("show-component");
                            container.classList.add("hide-component");
                        }
                        
                        _this._contentEle.querySelectorAll('.zl-tool')?.forEach((item) => {
                            item.style.display = "flex";
                        });

                        _this._designer = null;
                        _this._pageEditorHelper?.ClearRelationLine();

                        _this._pageEditorHelper?.ChangeComponentDesignMode(null, false);

                        _this._layouter.InitLayout();

                        _this._pageOper.Init();

                    },
                    onActiveElementChanged(oldActiveElement, activeElement) {
                        if (oldActiveElement?.Instance?.IsActiveDesigning)
                            oldActiveElement?.Instance?.LeaveDesign();

                        if (activeElement?.Instance) {
                            //Dependency.DesignLoader(activeElement.Instance.constructor);
                            activeElement.Instance.ActiveDesign();
                            setTimeout(function () {
                                _this._pageEditorHelper?.DrawRelationLine(activeElement.Instance);
                            }, 50);
                        } else {
                            _this._pageEditorHelper?.ClearRelationLine();
                        }
                    },
                    onSave: (layout, options) => {
                        let pageModifyState = _this.isModifyPageProperty();

                        const componentInfos = _this._pageEditorHelper?.GetAndClearDesignInfo(layout);
                        _this._pageInfo = {
                            ..._this._pageInfo,
                            layout: layout.outerHTML,
                            componentInfos: componentInfos,
                            linkage: options.linkage
                        };
                        //_this.#loadPageScript(_this._pageInfo.code);
                        saveHandler(layout, JSON.parse(JSON.stringify(componentInfos)), options.linkage, _this._pageInfo.code, _this._pageInfo.urlParameters, _this._pageInfo.pageOperation);

                        // 如果保存成功，则退出页面
                        _this._designer.Dispose();

                        let container = document.querySelector('#container');
                        if (container) {
                            container.classList.remove("show-component");
                            container.classList.add("hide-component");
                        }

                        _this._contentEle.querySelectorAll('.zl-tool')?.forEach((item) => {
                            item.style.display = "flex";
                        });

                        _this._designer = null;
                        _this._pageEditorHelper?.ClearRelationLine();

                        _this._pageEditorHelper?.ChangeComponentDesignMode(false);

                        //_this.#reloadPage(options.linkage);

                        if (pageModifyState.isReload) {
                            _this.LoadPage(_this._pageInfo, new Date().toLocaleTimeString().replaceAll(":", "."));
                        }
                        else {
                            _this.#reloadPage(options.linkage);
                            _this._layouter.InitLayout();
                        }
                    },
                },
                document.getElementById("designBar")
            );

            _this._pageEditorHelper.ChangeComponentDesignMode(true);

            this._designer.Design();
        });

    }

    /**
     * 退出布局设计
     */
    ExitDesign() {
        if (!this._designer) return;

        this._designer.Quit();
        this._designer = null;

        this._pageEditorHelper = null;
        
    }

    /**
     * 根据资源展现获取组件实例
     * @param {any} displayName
     * @param {any} viewName
     * @param {any} typeName
     * @returns {BaseComponent}
     */
    GetComponents(displayName, viewName, typeName) {
        if (!displayName) {
            return [];
        }

        let cpts = this._contentEle.querySelectorAll(`[data-resdisplayname=${displayName}]`);
        if (!cpts || cpts.length <= 0) return [];

        let ret = [];
        for (let cpt of cpts) {
            let isOk = true;

            if (viewName) if (cpt.dataset.resviewname != viewName) isOk = false;
            if (typeName) if (cpt.dataset.restypename != typeName) isOk = false;

            if (isOk) {
                ret.push(cpt.Instance);
            }
        }

        return ret;
    }


}



/** 
 * 页面内容元素
 * @extends zlHrsElement
 */
export class ZLPageContent extends zlHrsElement {
    static props = {
        layoutType: "flow",
        onlyread: false,
        allowReadOnlayChangeCircle: false
    }

    static links = {
        css: ["/runtime/layout/layoutbase.css?v=[import-ver]"],
        js: ["/lib/html2canvas-1.4.2/html2canvas.min.js"],
    }

    /**
     * 导出页面为图片
     */
    async ExportToImg() {
        const targetDom = this.querySelector('.zl-module');

        // 1. 保存原始样式
        const allSpecial = [];
        try {
            // 记录特殊部件高度，比如表格
            const tables = this.querySelectorAll("zl-qmlist,zl-treelist,zl-form");
            allSpecial.push(...tables);
            allSpecial.forEach(a => {
                a.style.height = a.clientHeight + 'px';
            });

            // 2. 临时修改样式：展开所有滚动内容
            targetDom.style.overflow = 'visible'; // 让内容全部可见[7](@ref)
            targetDom.style.height = 'auto'; // 高度自适应[7](@ref)

            // 3. 截图
            const canvas = await html2canvas(targetDom, {
                scale: 2,
                useCORS: true
            });

            // 4. 转为图片并下载
            const imgData = canvas.toDataURL('image/png');
            const link = document.createElement('a');
            link.href = imgData;
            link.download = document.title + '.png';
            link.click()
        } finally {
            // 5. 无论成功与否，都恢复原始样式[7](@ref)
            targetDom.removeAttribute("style")
            allSpecial.forEach(a => {
                a.removeAttribute("style")
                //a.style.height = '';
            })
        }
    }

    static events = {
        onSavePage: null,
    }

    /**
     * 页面内容操作对象
     * @type {PageContent}
     */
    pageContent = null;

    /**
     * @type {object}
     */
    pageInfo = null;

    constructor() {
        super();

        DomProxy.reset();
        if (!window.pageMemory) {
            window.pageMemory = new PageMemory();
        }
        else {
            window.pageMemory.Clear();
        }
    }

    get parentElement() {
        return null;
    }

    get IsReadOnly() {
        return (this.getAttribute("onlyread") == "true" || this.getAttribute("onlyread") == true);
    }

    get IsReadOnlySwitchCircle() {
        return (this.getAttribute("allowswitchcircle") == "true" || this.getAttribute("allowswitchcircle") == true);
    }

    /**
     * 渲染
     */
    Render(event) {
        super.Render(event);
        if (this.isRender) {
            if (event.isPropMatch("onlyread")) {
                //...
            }
            return;
        }

        let toolBar = "";

        let url = new URL(window.location.href);
        let hideStatuValue = url.searchParams.get("hide_status");
        let hideStatus = hideStatuValue === 'true';


        if (window.HrsEnv?.ReleaseWay === 0) {
            if (this.IsReadOnly || hideStatus) {
                document.querySelector(".zl-toolbar").style.display = "none";
            }
        }
        else {
            if (!this.IsReadOnly && !hideStatus) {
                let btnEdit = `
                            <button class="tools-btn tools-design">
                                <div class="tools-edit-svg"><svg t="1740363458209" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="1613" width="16" height="16"><path d="M509.714286 676.571429l66.285714-66.285714-86.857143-86.857143-66.285714 66.285714 0 32 54.857143 0 0 54.857143 32 0zM761.142857 265.142857q-9.142857-9.142857-18.857143 0.571429l-200 200q-9.714286 9.714286-0.571429 18.857143t18.857143-0.571429l200-200q9.714286-9.714286 0.571429-18.857143zM806.857143 604.571429l0 108.571429q0 68-48.285714 116.285714t-116.285714 48.285714l-475.428571 0q-68 0-116.285714-48.285714t-48.285714-116.285714l0-475.428571q0-68 48.285714-116.285714t116.285714-48.285714l475.428571 0q36 0 66.857143 14.285714 8.571429 4 10.285714 13.142857 1.714286 9.714286-5.142857 16.571429l-28 28q-8 8-18.285714 4.571429-13.142857-3.428571-25.714286-3.428571l-475.428571 0q-37.714286 0-64.571429 26.857143t-26.857143 64.571429l0 475.428571q0 37.714286 26.857143 64.571429t64.571429 26.857143l475.428571 0q37.714286 0 64.571429-26.857143t26.857143-64.571429l0-72q0-7.428571 5.142857-12.571429l36.571429-36.571429q8.571429-8.571429 20-4t11.428571 16.571429zM752 182.857143l164.571429 164.571429-384 384-164.571429 0 0-164.571429zM1005.714286 258.285714l-52.571429 52.571429-164.571429-164.571429 52.571429-52.571429q16-16 38.857143-16t38.857143 16l86.857143 86.857143q16 16 16 38.857143t-16 38.857143z" p-id="1614" fill="currentColor"></path></svg></div>
                                <div class="tools-text">编辑</div>
                            </button>
            `;
                if (window.HrsEnv?.Release) btnEdit = "";

                toolBar = `
                    <div class="zl-tools">
                        <div class="zl-tool" id="configBar">
                            ${btnEdit}
                            <div class="tools-power">
                                <select class="tools-power-select">
                                    
                                </select>
                            </div>
                        </div>
                        <div id="designBar">
                        </div>
                    </div>
            `;
            }
            if ((this.IsReadOnly || hideStatus) && this.IsReadOnlySwitchCircle) {
                toolBar = `
                    <div class="zl-tools">
                        <div class="zl-tool" id="configBar">
                            <div class="tools-power">
                                <select class="tools-power-select">
                                </select>
                            </div>
                        </div>
                        <div id="designBar">
                        </div>
                    </div>
            `;
            }

            //配置页面工具栏按钮
            this.Container.innerHTML = `${toolBar}
                    <div class="zl-module">
                        <div class="page-container">
                            <!-- 主要内容区域 -->
                            <div class="row mx-0 hide-component" id="container">
                            </div>
                        </div>
                    </div>
        `;
        }
        if (!this.IsReadOnly || this.IsReadOnlySwitchCircle) {
            this.#initEvent();
        }
    }

    /**
     * 卸载
     */
    Dispose() {
        if (this.pageContent) {
            if (this.pageContent?.DesignState) {
                this.pageContent.ExitDesign();
            }

            this.pageContent.Dispose();

        }

        this.pageContent = null;
    }

    //发布相关调用方法
    GetScriptEnv(pageId) {
        return DomProxy.GetEnv(pageId, this, "#normalArea");
    }

    //发布相关调用方法
    async LoadComponentDependency(componentInfo) {
        await this.pageContent.LoadComponentDependencyByContainer(componentInfo);
    }

    //发布相关调用方法
    async BindComponentInstance(componentInfo) {
        const container = componentInfo.eleContainer;

        if (!container) {
            zlHint.Waring("element container is invalid...");
            return;
        }

        const opts = {
            id: componentInfo.id,
            componentKind: container.dataset.componentKind,
            componentLabel: container.dataset.componentLabel,
            isDesign: false,
            componentClassName: container.dataset.componentType,
            componentClass: componentInfo.componentClass,
            container: container,
            properties: componentInfo.properties,
            initData: {
                columns: componentInfo.columns,
                shows: componentInfo.shows,
                opers: componentInfo.opers,
                config: componentInfo.config,
            }
        }

        return await this.pageContent.BindComponent(opts);
    }


    //发布相关调用方法
    Init(pageContentInfo) {
        this.pageInfo = pageContentInfo;

        let layoutType = this.getAttribute("layouttype");//this.layoutType

        this.pageContent = new PageContent(this, layoutType, {
            ComponentInited: (components) => {
                //当允许外部数据源时，则所有组件允许切圈
                if (this.pageInfo.allowExternalDataSource) {
                    components.forEach((cptItem) => {
                        cptItem.AllowSwitchDomain = true;
                    });
                }
            }
        });

        this.pageContent.InitUrlParameterComponent(this.pageInfo.urlParameters);
    }


    //发布相关调用方法
    SetLinkage() {
        this.pageContent.SetLinkage(this.pageInfo.linkage);
    }


    /** 载入页面
    * @param {any} pageContentInfo:{layout:"", componentInfos:{}}
    */
    async LoadPage(pageContentInfo) {
        if (this.pageContent?.DesignState) {
            this.pageContent.ExitDesign();
            this.pageContent.Dispose();
        }

        if (window.HrsEnv?.ReleaseWay !== 0) this.pageInfo = pageContentInfo;

        // 非只读情况下但原本允许切圈情况才允许使用切圈
        if (!this.IsReadOnly || this.IsReadOnlySwitchCircle) {
            webapi.dataSourceSign = 0;
            if (this.pageInfo.allowSwitchDomin) {
                webapi.dataSourceSign = 1;
                this.#InitSystemList();
            } else if (this.pageInfo.allowExternalDataSource) {
                webapi.dataSourceSign = 2;
                this.#InitDatasourceList();
            }
            else {
                if (window.HrsEnv?.Release) {
                    this.Container.querySelector('.zl-tools').style.display = 'none';
                    this.Container.querySelector('.zl-module').style.height = '100%';
                }
            }
        }


        if (window.HrsEnv?.ReleaseWay !== 0) {
            let layoutType = this.getAttribute("layouttype");//this.layoutType

            this.pageContent = new PageContent(this, layoutType, {
                ComponentInited: (components) => {
                    //当允许外部数据源时，则所有组件允许切圈
                    if (this.pageInfo.allowExternalDataSource) {
                        components.forEach((cptItem) => {
                            cptItem.AllowSwitchDomain = true;
                        });
                    }
                }
            });
        }
        await this.pageContent.LoadPage(this.pageInfo);
    }

    Unload() {
        window.pageMemory?.Clear();

        if (this.pageContent) {
            this.pageContent.UnLoad();
        }
    }


    //初始化系统切圈
    async #InitSystemList() {
        if (window.HrsEnv?.Release) {
            //发布后不允许切圈
            this.Container.querySelector('.zl-tools').style.display = 'none';
            this.Container.querySelector('.zl-module').style.height = '100%';
            return;
        }
        let systemList = await PageApi.AsyncGetSystemList(GetQueryString('colstorge'));
        webapi.sysList = systemList;

        let select = this.pageContent._contentEle.querySelector('#configBar .tools-power-select');
        if (this.pageContent) {
            select.innerHTML = systemList.map(
                a => {
                    let sysId = a["3213904c-13bd-453b-ae62-c06c04f2c42e"];
                    let sysName = a["df16a9b8-8f3f-41f1-bc2a-dff9a0dc0a8b"];
                    let isCurrent = sysId === webapi.sysName ? "selected" : "";
                    return `<option value="${sysId}" ${isCurrent}>${sysName}</option>`;
                }
            ).join("");
        }



        const div = this.Container.querySelector('div.tools-power');
        if (div && select.childElementCount > 0) div.style.display = 'block';
    }

    async #InitDatasourceList() {
        let dataSource = await PageApi.GetExternalDataSource(webapi.udsCodeId);
        webapi.dataSourceList = dataSource;

        let select = this.pageContent._contentEle.querySelector('#configBar .tools-power-select');
        if (this.pageContent && dataSource.length > 0) {
            select.innerHTML = dataSource.map(
                a => {
                    let sysId = a["resource_detail_id"];
                    let sysName = a["2da091b5-d629-4983-8fec-f01ab731fbdd"];
                    let isCurrent = a["adbd8f04-744f-4cb5-92a1-69c46d9071ba"] === "True" ? "selected" : "";
                    return `<option value="${sysId}" ${isCurrent}>${sysName}</option>`;
                }
            ).join("");
            let item = dataSource.find(a => a["adbd8f04-744f-4cb5-92a1-69c46d9071ba"] === "True");
            if (!item) item = dataSource[0];
            webapi.sysSwitchUds = item["98af96d5-39af-4fd0-9cf6-7fa222a9d498"];
            webapi.sysSwitchUdsName = item["2da091b5-d629-4983-8fec-f01ab731fbdd"];
            webapi.sysSwitchUdsId = item["resource_detail_id"];

        }

        const div = this.Container.querySelector('div.tools-power');
        if (div && select.childElementCount > 0) {
            div.style.display = 'block';
        }
        else {
            //发布后，如果没有外部数据源切换，则隐藏工具栏
            if (window.HrsEnv?.Release) {
                this.Container.querySelector('.zl-tools').style.display = 'none';
                this.Container.querySelector('.zl-module').style.height = '100%';
            }
        }

    }

    /**
     * @deprecated 
     * 【已弃用】
     * 注册window属性
     * @param {any} name
     * @param {any} obj
     */
    RegWindowObj(name, obj) {
        window[name] = obj;
        window.pageMemory._windowKeys.push(name);
    }

    //初始化事件
    #initEvent() {
        const editBtn = this.Container.querySelector(".tools-design");
        if (editBtn) {
            editBtn.addEventListener("click", () => {
                let container = this.Container.querySelector('#container');
                if (container) {
                    container.classList.remove("hide-component");
                    container.classList.add("show-component");
                }

                this.Container.querySelectorAll('.zl-tool')?.forEach((item) => {
                    item.style.display = "none";
                });

                this.pageContent.EnterDesign((layout, componentInfos, linkage, code, urlParameters, pageOperation) => {
                    this.TriggerEvent("SavePage", {
                        layout: layout.outerHTML,
                        componentInfos: componentInfos,
                        linkage: linkage,
                        code: code,
                        urlParameters: urlParameters,
                        pageOperation: pageOperation
                    });
                });
            });
        }

        const selectDomain = this.Container.querySelector('select.tools-power-select');
        if (selectDomain) {
            selectDomain.addEventListener('change', (e) => {
                const value = e.target.value;
                if (this.pageInfo.allowExternalDataSource === true) {
                    const item = webapi.dataSourceList.find(m => m["resource_detail_id"] === value);
                    webapi.sysSwitchUds = item["98af96d5-39af-4fd0-9cf6-7fa222a9d498"];
                    webapi.sysSwitchUdsName = item["2da091b5-d629-4983-8fec-f01ab731fbdd"];
                    webapi.sysSwitchUdsId = item["resource_detail_id"];
                    this.pageInfo.componentInfos.forEach(({ eleContainer }) => {
                        eleContainer.Instance.AllowSwitchDomain = true;
                    })
                    window.CircleInfoNew = item;
                } else if (this.pageInfo.allowSwitchDomin === true) {
                    const item = webapi.sysList.find(m => m["3213904c-13bd-453b-ae62-c06c04f2c42e"] === value);
                    webapi.sysSwitchUds = item["0fe38cd1-8773-40c6-8106-ef1b897b7e87"];
                    webapi.sysSwitchUdsName = item["3213904c-13bd-453b-ae62-c06c04f2c42e"];
                    webapi.sysSwitchUdsId = item["resource_detail_id"];
                    window.CircleInfoNew = item;
                }

                // 清除切圈缓存问题
                OptionBuffer._options.forEach(item => {
                    OptionBuffer.DeleteOptionBuffer(item.key);
                })
                //webapi.isDevelop = item["55d9354d-d6c0-463e-839e-efb5ea88dcec_edea0fce-73eb-44bb-ba66-2dceab872efc"] === "True";
                //重新加载根级组件数据
                this.pageContent.SwitchDomain();

                OptionBuffer.RequestOptionBuffer();
                // 执行脚本中切圈改变事件
                typeof this.onUdsChange === "function" && this.onUdsChange();
            })
        }
    }

    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-pagecontent', ZLPageContent);
    }

}


//zlHtmlElement.zlCustomRegister("zl-pagecontent", ZLPageContent);