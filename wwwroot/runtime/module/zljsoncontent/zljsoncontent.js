//import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
//import { zlHrsElement } from "/runtime/module/elementbase.js?v=[import-ver]";
//import { ComponentFactory } from "/runtime/component/componentfactory.js?v=[import-ver]";
//import { componentType, ComponentLinkType, ErrorComponent } from "/runtime/component/baseComponent.js?v=[import-ver]";


////用于测试
////页面内容处理：页面载入，元素实例绑定，页面设计等
//class JsonContent {
//    ComponentList = new Map();//页面组件列表

//    _layouter = null;//布局对象
//    _designer = null;//页面设计器
//    _pageInfo = null;//页面信息
//    _contentEle = null;//页面内容容器
//    _relationLines = [];

//    constructor(contentEle) {
//        this._contentEle = contentEle;
//    }

//    //设计状态 true设计中，false非设计中
//    get DesignState() {
//        return this._designer != null;
//    }

//    /**
//     * 绑定组件
//     * @param {*} componentClass 组件类名
//     * @param {*} container 容器
//     * @returns 组件实例
//     */
//    async #bindComponent({ id, componentClass, container, properties, isDesign, success }) {
//        let component = await ComponentFactory.GetComponentType(componentClass);
//        let err = "";
//        if (!component) {
//            component = ErrorComponent;
//            err = `未找到组件类 【${componentClass}】 对应的类型定义`;

//            zlHint.Error(err);
//            //return;
//        }

//        if (!id) {
//            // 生成组件ID
//            id = `com_${Math.random().toString(36).substring(2, 15)}`;
//        }

//        const componentInstance = new component({ id: id, container: container, properties, err: err });
//        container.Instance = componentInstance;

//        try {
//            //componentInstance.RegTypeName = component.RegTypeName;
//            //componentInstance.IsDesignMode = isDesign;

//            if (isDesign) {
//                componentInstance.EnterDesignMode(this._designer);
//            }
//            await componentInstance.Init();
//        }
//        catch (e) {
//            zlHint.Error(`组件 【${componentClass}-${component.RegTypeName}】 初始化异常`, e);
//        }

//        if (success) {
//            success(componentInstance);
//        }

//        this.ComponentList.set(componentInstance.Id, componentInstance);

//        return componentInstance;
//    };



//    /**
//     * 根据树形部件加载运行页面
//     * @param {any} pageInfo//{layout:"", componentInfos:{}}
//     */
//    async LoadPage(pageInfo) {
//        this._pageInfo = pageInfo;

//        if (typeof pageInfo.componentInfos == "string") pageInfo.componentInfos = JSON.parse(pageInfo.componentInfos);
//        if (typeof pageInfo.linkage == "string") pageInfo.linkage = JSON.parse(pageInfo.linkage);

//        let container = this._contentEle.querySelector('#container');

//        //释放事件
//        if (this._layouter) this._layouter.QuitLayout(container, null);

//        container.innerHTML = pageInfo.layout;

//        await this.#loadPageComponents(pageInfo.componentInfos, pageInfo.linkage, container);
//    }

//    Unload() {
//        if (this.ComponentList) {
//            for (let componentItem of this.ComponentList.values()) {
//                componentItem.Unload();
//            }
//        }
//    }



//    /**
//     * 加载组件信息
//     * @param {any} componentInfos
//     * @returns
//     */
//    #loadPageComponents(componentInfos, linkage, container) {
//        if (!componentInfos) return;


//        const asyncOpers = [];
//        const rootComponents = new Map();

//        componentInfos.forEach((info) => {
//            //判断是否为首级部件
//            if (linkage && linkage.length > 0) {
//                let linkageItem = linkage.find(x => x.LowerPart == info.id);
//                if (!linkageItem) {
//                    //不作为下级时，就表示首级部件
//                    rootComponents.set(info.id, info);
//                }
//            }
//            else {
//                rootComponents.set(info.id, info);
//            }

//            const eleContainer = container.querySelector(`.lay_editable-component[data-id="${info.id}"]`);

//            asyncOpers.push(this.#bindComponent({
//                id: info.id,
//                isDesign: false,
//                componentClass: eleContainer.dataset.componentType,
//                container: eleContainer,
//                properties: info.properties
//            })
//            );

//        });


//        Promise.all(asyncOpers)
//            .then((ins) => {
//                this.#setLinkage(linkage);//配置联动

//                //调用组件加载完成事件
//                for (let componentItem of this.ComponentList.values()) {
//                    try {

//                        componentItem.Render();

//                        //判断是否首级部件，只有首级部件才需要调用加载Render处理
//                        const rootComponentInfo = rootComponents.get(componentItem.Id);
//                        if (rootComponentInfo) {
//                            componentItem.DataRender();
//                        }
//                    }
//                    catch (e) {
//                        zlHint.Error(`组件 【${componentItem.constructor.name}-${componentItem.RegTypeName}】 渲染事件处理异常`, e);
//                    }
//                }


//                //调用组件加载完成事件
//                /*todo:linkrefresh使用异步请求后，与loaded的设计初衷存在冲突，即所有组件的dom元素处理完毕后，执行loaded,因此暂不支持loaded方式，
//                for (let componentItem of this.ComponentList.values()) {
//                    try {
//                        componentItem.Loaded();
//                    }
//                    catch (e) {
//                        zlHint.Error(`组件 【${componentItem.constructor.name}-${componentItem.RegTypeName}】 加载完成事件处理异常`, e);
//                    }
//                }
//                */

//            });


//    }

//    //设置联动
//    #setLinkage(linkage) {
//        if (!linkage) return;

//        //配置联动
//        linkage.forEach(item => {

//            let topItem = this.ComponentList.get(item.MainPart);
//            let nextItem = this.ComponentList.get(item.LowerPart);

//            if (!topItem) {
//                zlHint.Error(`组件联动初始化错误，组件 [${item.MainPart}] 不存在`);
//                return;
//            }

//            if (!nextItem) {
//                zlHint.Error(`组件 [${topItem.Name}] 联动下级初始化错误，下级组件 [${item.LowerPart}] 不存在`);
//                return;
//            }

//            nextItem.LinkParentCfg(topItem, item.LinkField, null);

//            topItem.LinkInit(item.Id, item.LinkField, (value, option) => {
//                try {
//                    nextItem.LinkParentCfg(topItem, item.LinkField, item.ToLinkField);
//                    nextItem.LinkRefresh(item.ToLinkField, value, option);
//                }
//                catch (err) {
//                    zlHint.Error("组件 [${nextItem.Info.Class}.${nextItem.Name}] 联动刷新失败", err);
//                }
//            });
//        })

//    }


//    //重新载入页面组件及联动配置
//    #reloadPage(linkage) {
//        const rootComponents = new Map();

//        for (let componentItem of this.ComponentList.values()) {
//            componentItem.LinkClear();

//            //判断是否为首级部件
//            if (linkage && linkage.length > 0) {
//                let linkageItem = linkage.find(x => x.LowerPart == componentItem.Id);
//                if (!linkageItem) {
//                    //不作为下级时，就表示首级部件
//                    rootComponents.set(componentItem.Id, componentItem);
//                }
//            }
//            else {
//                rootComponents.set(componentItem.Id, componentItem);
//            }
//        }

//        //重新配置联动
//        this.#setLinkage(linkage);

//        //调用组件加载完成事件
//        for (let componentItem of this.ComponentList.values()) {
//            try {
//                componentItem.Render();

//                //判断是否首级部件，只有首级部件才需要调用加载Render处理
//                const rootComponentInfo = rootComponents.get(componentItem.Id);
//                if (rootComponentInfo) {
//                    componentItem.DataRender();
//                }
//            }
//            catch (e) {
//                zlHint.Error(`组件 【${componentItem.constructor.name}-${componentItem.RegTypeName}】 渲染事件处理异常`, e);
//            }
//        }

//        /*
//        //调用组件加载完成事件
//        for (let componentItem of this.ComponentList.values()) {
//            try {
//                componentItem.Loaded();
//            }
//            catch (e) {
//                zlHint.Error(`组件 【${componentItem.constructor.name}-${componentItem.RegTypeName}】 加载完成事件处理异常`, e);
//            }
//        }
//        */

//    }

//    /**
//     * 清除关系线
//     */
//    ClearRelationLine() {
//        $(".relation-line-node").remove();

//        this._relationLines.forEach((x) => {
//            x.remove();
//        });

//        $(".leader-line").remove();
//        $("#leader-line-defs").remove();

//        this._relationLines = [];
//    }

//    /**
//     * 绘制关联线条
//     * @param {any} item
//     * @returns
//     */
//    DrawRelationLine(item) {
//        let _this = this;

//        this.ClearRelationLine();

//        if (item.LinkType == ComponentLinkType.none) return;//不支持联动则退出绘制

//        let curLinkages = this._pageInfo.linkage;
//        if (this._designer?.Options?.linkage) {
//            curLinkages = this._designer?.Options?.linkage;
//        }

//        if (!curLinkages || curLinkages.length <= 0) return;//没有配置联动关系则退出绘制

//        try {

//            //获取可见的容器
//            let getVisibleContainer = function (eleIns) {
//                let p = $(eleIns.Parent);
//                while (!p.is(':visible')) {
//                    p = p.parent();
//                    if (p.hasClass("layout")) break;
//                }

//                return p;
//            }

//            //重置字体样式
//            let resetLines = function () {
//                _this._relationLines.forEach((line) => {
//                    let srcLabel = LeaderLine.pathLabel(line.caption, { offset: 20, color: line.fontColor, outlineSize: 0.08, fontSize: '12px', className: 'relation-text-label' });
//                    line.setOptions({ endLabel: srcLabel });
//                })
//            }

//            //加粗字体
//            let boldFont = function (isReset, line, color) {
//                if (isReset) resetLines();

//                if (line) {
//                    let newPathLabel = LeaderLine.pathLabel(line.caption, { outlineColor: 'white', color: color, outlineSize: 0.1, fontWeight: "bold", fontSize: '15px', className: 'relation-text-label' });
//                    line.setOptions({ endLabel: newPathLabel });
//                }
//            }

//            //获取关系线样式
//            let drawLine = function (srcEle, targetEle, lineType, text, color) {

//                let style = {
//                    color: color,
//                    size: 2,
//                    dash: { len: 2, gap: 6 },
//                    endPlug: 'arrow2',
//                    endPlugColor: '#514f4f',
//                    path: lineType,
//                    endLabel: LeaderLine.pathLabel(text, { offset: 20, color: color, outlineSize: 0.08, fontSize: '12px', className: 'relation-text-label' }),
//                }

//                let line = new LeaderLine(srcEle, targetEle, style);

//                line.caption = text;
//                line.fontColor = color;

//                return line;
//            }

//            //绘制关联其他组件的关系
//            let mainParts = curLinkages.filter((x) => x.MainPart == item.Id) || [];
//            if (mainParts && mainParts.length > 0) {
//                let $selItemNode = $(item.Parent).children(".relation-line-node");

//                if (!$selItemNode || $selItemNode.length <= 0) {
//                    $selItemNode = $(`<div class="relation-line-node" id="line-node-${item.Id}" style="top:20%;"></div>`);
//                    $(item.Parent).append($selItemNode);

//                    $selItemNode.on("mouseover", function (event) {
//                        event.stopPropagation();

//                        _this._relationLines.forEach((line) => {
//                            boldFont(false, line, line.fontColor);
//                        });

//                    });

//                    //鼠标移除
//                    $selItemNode.on("mouseout", function (event) {
//                        event.stopPropagation();

//                        resetLines();
//                    });

//                    $selItemNode.on("click", function (event) {
//                        event.stopPropagation();

//                        this.OpenLinkageSetting((data) => {
//                            if (data.MainPart == item.Id || data.LowerPart == item.Id) {
//                                return true;
//                            }
//                            else {
//                                return false;
//                            }
//                        });
//                    });
//                }

//                mainParts.forEach((mitem) => {
//                    let lowerPartEle = this.ComponentList.get(mitem.LowerPart);// designPage.AllItems[mitem.LowerPart];
//                    if (lowerPartEle) {

//                        let lineType = "arc";
//                        let hideTagCss = "";
//                        let $nodeContainer;

//                        //查找可见的父级容器
//                        if (!$(lowerPartEle.Container).is(':visible')) {
//                            hideTagCss = "relation-hide-node";
//                            $nodeContainer = getVisibleContainer(lowerPartEle);
//                        }
//                        else {
//                            $nodeContainer = $(lowerPartEle.Parent);
//                        }

//                        let $lowerNode = $nodeContainer.children(".relation-line-node");

//                        if (!$lowerNode || $lowerNode.length <= 0 || hideTagCss) {
//                            if (hideTagCss) {

//                                let leftRand = Math.random() * ($nodeContainer.width());
//                                $lowerNode = $(`<div class="relation-line-node ${hideTagCss}" id="line-node-${lowerPartEle.Id}" style="left:${leftRand}px;"></div>`);

//                                //lineType = "fluid";
//                            }
//                            else {
//                                $lowerNode = $(`<div class="relation-line-node " id="line-node-${lowerPartEle.Id}"></div>`);
//                            }

//                            //鼠标移入
//                            $lowerNode.on("mouseover", function (event) {
//                                event.stopPropagation();
//                                boldFont(true, event.target?.relationLine, 'green');
//                            });

//                            //鼠标移除
//                            $lowerNode.on("mouseout", function (event) {
//                                event.stopPropagation();

//                                resetLines();
//                            });

//                            $lowerNode.on("click", function (event) {
//                                event.stopPropagation();

//                                this.OpenLinkageSetting((data) => {
//                                    if (data.MainPart == item.Id && data.LowerPart == lowerPartEle.Id) {
//                                        return true;
//                                    }
//                                    else {
//                                        return false;
//                                    }
//                                });
//                            });

//                            $nodeContainer.append($lowerNode);

//                            if (Math.abs($selItemNode[0].getBoundingClientRect().x - $lowerNode[0].getBoundingClientRect().x) >= 40) {
//                                lineType = "fluid";
//                            }
//                            else {
//                                lineType = "arc";
//                            }

//                        }

//                        let linkFieldName = this.ComponentList.get(mitem.MainPart).GetLinkFields().find((x) => x.field == mitem.LinkField)?.fieldName;
//                        let toLinkFieldName = this.ComponentList.get(mitem.LowerPart).GetLinkFields().find((x) => x.field == mitem.ToLinkField)?.fieldName;

//                        let curLine = drawLine($selItemNode[0], $lowerNode[0], lineType, `${linkFieldName}   --▷   ${toLinkFieldName}`, 'green');

//                        $lowerNode[0].relationLine = curLine;

//                        _this._relationLines.push(curLine);
//                    }
//                });
//            }

//            //绘制被其他组件关联的关系
//            let lowerParts = curLinkages.filter((x) => x.LowerPart == item.Id) || [];
//            if (lowerParts && lowerParts.length > 0) {
//                let $selItemNode = $(item.Parent).children(".relation-line-node");

//                if (!$selItemNode || $selItemNode.length <= 0) {
//                    $selItemNode = $(`<div class="relation-line-node" id="line-node-${item.Id}" style="top:20%;"></div>`);
//                    $(item.Parent).append($selItemNode);

//                    //鼠标移入事件
//                    $selItemNode.on("mouseover", function (event) {
//                        event.stopPropagation();

//                        _this._relationLines.forEach((line) => {
//                            boldFont(false, line, line.fontColor);
//                        });

//                    });

//                    //鼠标移除
//                    $selItemNode.on("mouseout", function (event) {
//                        event.stopPropagation();

//                        resetLines();
//                    });

//                    $selItemNode.on("click", function (event) {
//                        event.stopPropagation();

//                        this.OpenLinkageSetting((data) => {
//                            if (data.MainPart == item.Id || data.LowerPart == item.Id) {
//                                return true;
//                            }
//                            else {
//                                return false;
//                            }
//                        });
//                    });
//                }

//                lowerParts.forEach((litem) => {
//                    let mainPartEle = this.ComponentList.get(litem.MainPart);// designPage.AllItems[litem.MainPart];

//                    let lineType = "arc";
//                    if (mainPartEle) {
//                        let $mainNode;

//                        if (mainPartEle.constructor.name == "UrlParaControl") {
//                            //url处理
//                            $mainNode = $(".demo").find(".relation-url-node");

//                            if (!$mainNode || $mainNode.length <= 0) {
//                                $mainNode = $(`<div class="relation-line-node relation-url-node" id="line-node-${mainPartEle.Id}">Url</div>`);
//                                $(".demo").append($mainNode);
//                            }

//                            //lineType = "fluid";
//                        }
//                        else {
//                            let hideTagCss = "";
//                            let $nodeContainer;

//                            //查找可见的父级容器
//                            if (!$(mainPartEle.Container).is(':visible')) {
//                                hideTagCss = "relation-hide-node";
//                                $nodeContainer = getVisibleContainer(mainPartEle);
//                            }
//                            else {
//                                $nodeContainer = $(mainPartEle.Parent);
//                            }

//                            $mainNode = $nodeContainer.children(".relation-line-node");

//                            if (!$mainNode || $mainNode.length <= 0 || hideTagCss) {
//                                if (hideTagCss) {
//                                    $mainNode = $(`<div class="relation-line-node ${hideTagCss}" id="line-node-${mainPartEle.Id}" style="top:10px; left:${relationLines.length * 20 + 10}px;"></div>`);
//                                }
//                                else {
//                                    $mainNode = $(`<div class="relation-line-node " id="line-node-${mainPartEle.Id}"></div>`);
//                                }
//                                $nodeContainer.append($mainNode);

//                                //鼠标移入
//                                $mainNode.on("mouseover", function (event) {
//                                    event.stopPropagation();

//                                    boldFont(true, event.target?.relationLine, 'gray');
//                                });

//                                //鼠标移除
//                                $mainNode.on("mouseout", function (event) {
//                                    event.stopPropagation();

//                                    resetLines();
//                                });

//                                $mainNode.on("click", function (event) {
//                                    event.stopPropagation();

//                                    this.OpenLinkageSetting((data) => {
//                                        if (data.MainPart == mainPartEle.Id && data.LowerPart == item.Id) {
//                                            return true;
//                                        }
//                                        else {
//                                            return false;
//                                        }
//                                    });

//                                });
//                            }
//                        }

//                        if (Math.abs($selItemNode[0].getBoundingClientRect().x - $mainNode[0].getBoundingClientRect().x) >= 40) {
//                            lineType = "fluid";
//                        }
//                        else {
//                            lineType = "arc";
//                        }

//                        let linkFieldName = this.ComponentList.get(litem.MainPart).GetLinkFields().find((x) => x.field == litem.LinkField)?.fieldName;
//                        let toLinkFieldName = this.ComponentList.get(litem.LowerPart).GetLinkFields().find((x) => x.field == litem.ToLinkField)?.fieldName;

//                        let curLine = drawLine($mainNode[0], $selItemNode[0], lineType, `${linkFieldName}   --▷   ${toLinkFieldName}`, 'gray');

//                        $mainNode[0].relationLine = curLine;

//                        _this._relationLines.push(curLine);
//                    }
//                });

//            }
//        }
//        catch (e) {
//            console.error("draw relation line err:" + e.message);
//        }
//    }


//    OpenLinkageSetting(relFilterCB) {
//    }


//}

//class zlJsonContent extends zlHrsElement {

//    static props = {
//        layoutType: "flow",
//        onlyread: false,
//    }

//    static links = {
//        css: [],
//        js: [],
//    }

//    static events = {
//        onSavePage: null,
//    }

//    pageContent = null;
//    pageInfo = null;

//    constructor() {
//        super();
//    }

//    Render(event) {
//        super.Render(event);

//        if (this.isRender) {
//            if (event.isPropMatch("onlyread")) {
//                //...
//            }
//            return;
//        }

//        let toolBar = "";

//        if (!this.onlyread) {
//            toolBar = `
//                    <div class="zl-tools">
//                        <div class="zl-tool" id="configBar">
//                            <button id="readJson" class="tools-btn tools-design">
//                                <div class="tools-edit-svg"><svg t="1732777072097" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="3010" width="16" height="16"><path d="M757.810429 373.751333 325.645708 373.751333l0-83.895759c0-103.694687 81.507362-184.922686 185.559183-184.922686 78.121242 0 146.053424 46.74565 173.062568 119.090329 3.865028 10.352789 15.384385 15.609513 25.742291 11.746532 10.351766-3.866051 15.609513-15.390525 11.744485-25.742291C688.844707 121.877815 606.198405 64.918545 511.204891 64.918545c-61.918211 0-119.246895 23.662933-161.423483 66.63156-41.3692 42.142819-64.151066 98.363262-64.151066 158.305469l0 83.895759-20.007683 0c-60.774155 0-110.042255 49.267077-110.042255 110.042255l0 366.139981c0 60.774155 49.267077 110.042255 110.042255 110.042255l492.187769 0c60.775178 0 110.042255-49.267077 110.042255-110.042255L867.852684 483.793588C867.852684 423.01841 818.585607 373.751333 757.810429 373.751333zM827.837318 849.933569c0 38.674834-31.352055 70.02689-70.02689 70.02689L265.62266 919.960459c-38.674834 0-70.02689-31.352055-70.02689-70.02689L195.59577 483.793588c0-38.674834 31.352055-70.02689 70.02689-70.02689l492.187769 0c38.674834 0 70.02689 31.352055 70.02689 70.02689L827.837318 849.933569z" fill="currentColor" p-id="3011"></path><path d="M509.715981 583.832002c-11.048637 0-20.007683 8.959046-20.007683 20.007683l0 110.042255c0 11.048637 8.958022 20.007683 20.007683 20.007683s20.007683-8.958022 20.007683-20.007683L529.723663 603.839685C529.723663 592.790024 520.765641 583.832002 509.715981 583.832002z" fill="currentColor" p-id="3012"></path></svg></div>
//                                <div class="tools-text">读取</div>
//                            </button>
//                        </div>
//                        <div id="designBar">
//                        </div>
//                    </div>
//            `;
//        }

//        //配置页面工具栏按钮
//        this.Container.innerHTML = `${toolBar}
//                    <div class="zl-module">
//                        <div class="page-container">
//                            <!-- 主要内容区域 -->
//                            <div class="row mx-0 hide-component" id="container">
//                            </div>
//                        </div>
//                    </div>
//        `;

//        if (!this.onlyread) {
//            this.#initEvent();
//        }
//    }


//    Unload() {
//        if (this.pageContent) {
//            if (this.pageContent?.DesignState) {
//                this.pageContent.ExitDesign();
//                this.pageContent.Unload();
//            }
//        }

//        this.pageContent = null;
//    }

//    //载入页面
//    // pageContentInfo:{layout:"", componentInfos:{}}
//    LoadPage() {
//        /*
//        let pageContentInfo = {
//            layout: `<div class="lay_editable-component noPointerEvent" data-component-type="QmList" data-id="com_3awfvvthdj7"></div>`,
//            componentInfos: [{
//                id: "com_3awfvvthdj7",
//                properties: {
//                    view: null,
//                    data:null,
//                },
//            }],
//            layoutType:"",
//        };

//        this.pageContent = new JsonContent(this);
//        this.pageContent.LoadPage(pageContentInfo);
//        this.pageInfo = pageContentInfo;
//        */
//    }


//    #loadJson(jsonData, keyField) {
//        let pageContentInfo = {
//            layout: `<div class="lay_editable-component noPointerEvent" data-component-type="JsonList" data-id="com_3awfvvthdj7"></div>`,
//            componentInfos: [{
//                id: "com_3awfvvthdj7",
//                properties: {
//                    view: null,
//                    data: jsonData,
//                    keyField: keyField,
//                },
//            }],
//            layoutType: "",
//        };

//        this.pageContent = new JsonContent(this);
//        this.pageContent.LoadPage(pageContentInfo);
//        this.pageInfo = pageContentInfo;
//    }


//    //初始化事件
//    #initEvent() {
//        let _this = this;

//        document.addEventListener("dragenter", (e) => {
//            e.preventDefault();
//            e.stopPropagation();
//        });
//        document.addEventListener("dragover", (e) => {
//            e.preventDefault();
//            e.stopPropagation();
//        });
//        document.addEventListener("dragleave", (e) => {
//            e.preventDefault();
//            e.stopPropagation();
//        });

//        document.addEventListener("drop", (e) => {
//            e.preventDefault();
//            e.stopPropagation();

//            if (!e.dataTransfer.files || e.dataTransfer.files.length <= 0) return;

//            const reader = new FileReader();
//            reader.readAsText(e.dataTransfer.files[0]);

//            reader.onload = (event)=>{
//                const jsonContent = event.target.result;

//                try {
//                    const jsonData = JSON.parse(jsonContent);

//                    //判断是否有id字段
//                    if (!jsonData || jsonData.length <= 0) {
//                        layer.msg("没有可用的数据");
//                        return;
//                    }

//                    let keys = Object.keys(jsonData[0]);
//                    let isKey = keys.some(key => key.toLowerCase() == "id");

//                    if (isKey) {
//                        this.#loadJson(jsonData, "id");
//                    } else {
//                        this.#loadJson(jsonData);
//                    }

//                } catch (error) {
//                    console.error( 'Error parsing JSON file.');
//                }
//            };

//            reader.onerror = function () {
//                output.innerHTML = 'Error reading file.';
//            };


//        });

//        let btnRead = this.Container.querySelector("#readJson");
//        btnRead.addEventListener("click", (ev) => {
//            ev.stopPropagation();

//            layer.open({
//                type: 2,
//                title: "文件选择",
//                shade: 0.3,
//                btn: ["确认", "取消"],
//                area: ['450px', "300px"], //宽高
//                content: "/HRSQM/FileSelector",
//                success: function (layero, index) {
//                    //获取子窗体
//                },
//                yes: function (index, layero) {
//                    var iframeWin = window[layero.find('iframe')[0]['name']];
//                    let selFile = iframeWin.GetSelectFile();

//                    if (!selFile.file) {
//                        layer.msg("请选择文件");
//                        return;
//                    }


//                    fetch(selFile.file)
//                        .then(response => response.json())
//                        .then(data => {
//                            //console.log(data);
//                            _this.#loadJson(data, selFile.key);
//                        })
//                        .catch(error => {
//                            console.error('Error loading JSON:', error);
//                        });

//                    layer.close(index);
//                }
//            });
//        });

//        /*const editBtn = this.Container.querySelector(".tools-design");
//        editBtn.addEventListener("click", () => {
//            let container = this.Container.querySelector('#container');
//            if (container) {
//                container.classList.remove("hide-component");
//                container.classList.add("show-component");
//            }

//            this.Container.querySelectorAll('.zl-tool')?.forEach((item) => {
//                item.style.display = "none";
//            });


//            this.pageContent.EnterDesign((layout, componentInfos, linkage) => {

//                this.TriggerEvent("SavePage", {
//                    layout: layout.outerHTML,
//                    componentInfos: componentInfos,
//                    linkage: linkage,
//                });
//            });
//        });*/
//    }
//}


//zlHtmlElement.zlCustomRegister("zl-jsoncontent", zlJsonContent);