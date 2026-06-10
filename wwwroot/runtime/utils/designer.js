import { EventHelper } from "/runtime/utils/corehelper.js?v=[import-ver]";
import { ToolFactory } from "/runtime/utils/extendtools.js?v=[import-ver]"
import { LayoutFactory } from "/runtime/layout/layoutbase.js?v=[import-ver]"  
import { PropertiesGrid } from "/runtime/utils/propertygrid.js?v=[import-ver]"
import { componentType } from "/runtime/component/baseComponent.js?v=[import-ver]";

class PanelType {
    static toolbox = 1;//工具箱面板
    static option = 2;//属性面板
}

export class ElementKind {
    static component = "0";
    static element = "1";
}

/*布局区域结构
//lay_layout-row-container
//    lay_tools-panel
//        lay_toolbar
//        lay_layout-tools
//    lay_layout-row-wrapper
//        lay_column
//            lay_column-resizer
//            lay_lay_draggable-component-wrapper
//                lay_component-toolbar
//                    lay_ComponentBar-btn(drag)
//                    lay_ComponentBar-btn(del)
//                    lay_component-extbar
//                lay_editable-component
//   
*/
class ZLLayoutDesigner {
    //设计器辅助按钮
    DESIGN_TOOLBAR = `
            <div class="lay_design-extbar"></div>
            <button class="tools-btn zl-primary" id="saveBtn"><svg t="1740383896574" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="5813" width="16" height="16"><path d="M917.333333 0h-810.666666C46.933333 0 0 46.933333 0 106.666667v810.666666C0 977.066667 46.933333 1024 106.666667 1024h810.666666c59.733333 0 106.666667-46.933333 106.666667-106.666667v-810.666666C1024 46.933333 977.066667 0 917.333333 0zM247.466667 85.333333h529.066666v277.333334c0 17.066667-12.8 29.866667-29.866666 29.866666h-469.333334c-17.066667 0-29.866667-12.8-29.866666-29.866666V85.333333zM938.666667 917.333333c0 12.8-8.533333 21.333333-21.333334 21.333334h-810.666666c-12.8 0-21.333333-8.533333-21.333334-21.333334v-810.666666c0-12.8 8.533333-21.333333 21.333334-21.333334h72.533333v277.333334c0 55.466667 42.666667 98.133333 98.133333 98.133333h469.333334c55.466667 0 98.133333-42.666667 98.133333-98.133333V85.333333h72.533333c12.8 0 21.333333 8.533333 21.333334 21.333334v810.666666z" fill="currentColor" p-id="5814"></path><path d="M652.8 341.333333c25.6 0 42.666667-17.066667 42.666667-42.666666V170.666667c0-25.6-17.066667-42.666667-42.666667-42.666667s-42.666667 17.066667-42.666667 42.666667v128c0 25.6 17.066667 42.666667 42.666667 42.666666z" fill="currentColor" p-id="5815"></path></svg>保存</button>
            <button class="tools-btn" id="cancelBtn" ><svg t="1740384171004" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="7739" width="16" height="16"><path d="M128 128a42.666667 42.666667 0 0 0-42.666667 42.666667v682.666666a42.666667 42.666667 0 0 0 42.666667 42.666667h426.666667v-85.333333H170.666667V213.333333h238.336l85.333333 85.333334H853.333333v213.333333h85.333334V256a42.666667 42.666667 0 0 0-42.666667-42.666667h-366.336l-85.333333-85.333333H128z m742.997333 640l90.538667 90.496-60.373333 60.330667-90.453334-90.453334-90.538666 90.453334-60.330667-60.330667L750.293333 768l-90.453333-90.496 60.330667-60.373333L810.666667 707.669333l90.496-90.538666 60.373333 60.373333-90.538667 90.453333z" fill="currentColor" p-id="7740"></path></svg>关闭</button>
            <button class="tools-btn" id="clearBtn" ><svg t="1740384210949" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="8889" width="16" height="16"><path d="M951.168 383.872c-5.056-7.936-12.16-14.336-20.672-18.56l-125.696-61.76 85.056-166.144c6.08-11.904 5.12-26.24-2.56-39.36-6.336-10.688-16.832-20.032-29.504-26.304-12.736-6.208-26.624-8.832-39.232-7.36-15.36 1.792-27.712 9.664-33.792 21.568l-84.992 165.952L564.544 185.472l0.064-0.256L558.72 182.656C557.888 182.208 557.12 181.888 556.224 181.504L556.032 181.44C555.52 181.184 555.072 180.992 554.624 180.864l0 0c-0.64-0.256-1.28-0.512-1.856-0.704L547.392 177.92 547.136 178.496c0 0-0.064 0-0.064 0L546.24 178.304C545.408 178.112 544.64 177.984 544 177.856 543.296 177.728 542.528 177.664 541.568 177.536L538.88 177.28c-0.512-0.064-1.088-0.064-1.92-0.064l-1.152 0c-0.64 0-1.344 0-1.728 0-1.088 0-2.112 0.064-2.88 0.128C530.432 177.408 529.6 177.472 528.832 177.536 528.064 177.664 527.232 177.792 525.376 178.112L521.792 178.944C521.024 179.136 520.32 179.328 519.296 179.648L518.528 179.904c-0.64 0.192-1.216 0.448-1.728 0.64C516.352 180.736 515.776 180.864 515.264 181.12l-5.312 2.56C509.376 184 508.8 184.32 507.968 184.832L504 187.52c-0.64 0.448-1.28 0.96-1.984 1.536C501.504 189.504 500.992 189.952 500.288 190.592 499.584 191.168 498.88 191.808 498.496 192.256 497.792 192.96 497.088 193.664 496.512 194.368 495.872 195.008 495.36 195.584 495.04 196.032 494.4 196.736 493.888 197.504 493.312 198.272 492.736 199.04 492.224 199.808 491.904 200.256 491.52 200.832 491.136 201.472 490.816 202.048l-0.384 0.64c-0.448 0.704-0.832 1.408-1.088 1.92l0 0c-22.208 42.24-50.56 82.56-84.224 119.872C404.608 325.056 404.032 325.632 403.84 325.888 382.272 349.632 358.4 372.288 332.864 393.408c-67.712 55.872-146.88 100.8-235.52 133.568-20.672 7.68-34.304 27.968-33.28 49.472C63.232 594.816 72.704 612.096 88.768 621.696l544.64 325.44c4.8 2.88 10.048 4.928 15.552 6.144 7.744 4.352 16.576 6.656 25.536 6.656 13.632 0 26.496-5.12 36.224-14.464 78.336-75.136 139.84-159.616 182.912-250.944C937.344 601.856 959.68 506.88 960 412.352 960.064 402.176 956.992 392.32 951.168 383.872zM636.992 742.016 636.992 742.016c9.856-9.472 15.424-22.08 15.552-35.584 0.192-13.504-5.056-26.304-14.784-35.904-19.904-19.904-52.736-20.288-73.152-0.768l-75.84 72.512-102.016-60.992 60.288-41.344c11.328-7.744 18.88-19.264 21.312-32.576 2.432-13.312-0.64-26.752-8.576-37.888-16.32-22.784-48.64-28.352-72.064-12.352l-97.28 66.688L223.168 583.552c64.32-31.36 123.584-69.248 176.448-112.832 18.88-15.616 36.928-31.936 53.696-48.512l359.36 200.64c-4.096 9.92-8.448 19.776-12.992 29.376-32.832 69.696-78.336 135.232-135.36 194.88l-84.48-50.496L636.992 742.016zM855.552 441.728c-1.664 27.136-5.568 54.656-11.584 82.112l-322.048-179.84c12.16-16.064 23.616-32.64 34.176-49.472L855.552 441.728z" p-id="8890" fill="currentColor"></path></svg>清除</button>
            <button class="tools-btn lay_componentpanel-menu" id="menuBtn" style="display: none;"><svg t="1740384396445" class="icon" viewBox="0 0 1639 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="10003" width="16" height="16"><path d="M0 102.4C0 45.846047 45.451756 0 102.4 0 158.953953 0 204.8 45.451756 204.8 102.4 204.8 158.953953 159.348244 204.8 102.4 204.8 45.846047 204.8 0 159.348244 0 102.4ZM409.6 102.4C409.6 45.846047 456.269926 0 512.253266 0L1535.746734 0C1592.440566 0 1638.4 45.451756 1638.4 102.4 1638.4 158.953953 1591.730074 204.8 1535.746734 204.8L512.253266 204.8C455.559434 204.8 409.6 159.348244 409.6 102.4ZM0 512C0 455.446047 45.451756 409.6 102.4 409.6 158.953953 409.6 204.8 455.051756 204.8 512 204.8 568.553953 159.348244 614.4 102.4 614.4 45.846047 614.4 0 568.948244 0 512ZM409.6 512C409.6 455.446047 456.269926 409.6 512.253266 409.6L1535.746734 409.6C1592.440566 409.6 1638.4 455.051756 1638.4 512 1638.4 568.553953 1591.730074 614.4 1535.746734 614.4L512.253266 614.4C455.559434 614.4 409.6 568.948244 409.6 512ZM0 921.6C0 865.046047 45.451756 819.2 102.4 819.2 158.953953 819.2 204.8 864.651756 204.8 921.6 204.8 978.153953 159.348244 1024 102.4 1024 45.846047 1024 0 978.548244 0 921.6ZM409.6 921.6C409.6 865.046047 456.269926 819.2 512.253266 819.2L1535.746734 819.2C1592.440566 819.2 1638.4 864.651756 1638.4 921.6 1638.4 978.153953 1591.730074 1024 1535.746734 1024L512.253266 1024C455.559434 1024 409.6 978.548244 409.6 921.6Z" fill="currentColor" p-id="10004"></path></svg></button>
        `;

    //布局容器处理对象
    _layouter = null;
    //保存加载（或保存时）的布局内容
    _sourceLayout = null;

    //设计器配置选项
    _options = null;
    //布局设计器区域
    _container = null;
    //布局设计器区域的辅助工具栏
    _designBar = null;

    _toolsPanelArea = null; //按钮面板区域

    _componentArea = null; //组件面板区域
    _bottomArea = null;//底部面板区域

    _componentListPanel = null; //组件面板
    _componentPropPanel = null; //组件属性面板

    _toolbar = null; //工具栏

    _layoutArea = null; //布局区域

    _activeElement = null;

    _componentGroupList = [];//组件分组列表
    _elementGroupList = [];//元素分组列表

    /**
     *
     * @param {any} container
     * @param {any} options
     * options
     *{
     *  componentList:[],
     *  elementList:[],
     *  layoutType:"",
     *  circleType:"",//当前圈类别
     *  linkage:[],//联动配置信息
     *  onCreateComponent: (container, componentid) => {},//组件创建事件
     *  onToolsExpand: (toolbar, propertyPanel, element) => {},//工具栏扩展事件
     *  onSave:(layout, options)=>{},//布局保存事件
     *  onActiveElementChanged:(oldActiveElement,activeElement)=>{},//组件切换事件
     *  onSelectedComponent:(element)=>{},
     *  onRemoveComponent:(element)=>{},//移除组件事件
     *  onQuit:(isModify, curLayout, options)=>{}//退出编辑事件
     *}
     * @param {any} designBar
     */
    constructor(container, options, designBar) {
        this._options = options;
        this._container = container;
        this._designBar = designBar;
    }

    //设计器配置选项
    get Options() {
        return this._options;
    }

    //设计器容器
    get Container() {
        return this._container;
    }

    //设计工具栏
    get DesignBar() {
        return this._designBar;
    }

    //布局区域
    get LayoutArea() {
        return this._layoutArea;
    }

    //部件面板区域
    get ComponentListPanel() {
        return this._componentListPanel;
    }

    //设置ActiveElement
    get ActiveElement() {
        return this._activeElement;
    }

    set ActiveElement(element) {
        //移除组件的active状态
        this.#clearComponentActiveState();

        if (!element) {
            if (this._options.onActiveElementChanged)
                this._options.onActiveElementChanged(this._activeElement, null);
        } else {
            if (this._activeElement != element) {
                if (this._options.onActiveElementChanged)
                    this._options.onActiveElementChanged(
                        this._activeElement,
                        element,
                    );
            }
        }

        this._activeElement = element;

        if (element) {
            //let curBar = element.parentElement.querySelector(".lay_component-toolbar");
            let curBar = Array.from(element.parentElement.children).find((x) => x.matches(".lay_component-toolbar"));

            if (curBar) curBar.style.display = "flex";

            setTimeout(() => {
                this._activeElement?.classList.add("lay_active-element");
                this.#configComponentElementProperty(element.Instance?.Properties);
            }, 100);
        }
    }



    ShowContainerProperty(properties) {
        this.#configComponentElementProperty(properties, true);
    }

    /**
     * 创建布局容器
     * @returns
     */
    CreateContainer() {
        return this._layouter.CreateContainer();
    }

    ResetContainerHelper(container) {
        return this._layouter.ResetContainerHelper(container);
    }


    //进入设计
    async Design() {
        //配置设计态的依赖
        const layouterClass = await LayoutFactory.GetLayouterType(this._options.layoutType, true);

        this._layoutArea = this._container.querySelector(".layout");
        if (!this._layoutArea) {
            this._layoutArea = document.createElement("div");
            this._layoutArea.classList.add("layout");
            this._container.appendChild(this._layoutArea);
        }

        //设置编辑状态
        this._layoutArea.classList.add("lay_edit-mode");
        this._layoutArea.dataset.layouttype = this._options.layoutType;

        //实例化布局器
        this._layouter = new layouterClass(this, this._layoutArea);

        if (this._options.onLayoutScroll) {
            EventHelper.Bind(this._layoutArea, "scroll", this._options.onLayoutScroll);
        }

        //初始化布局辅助工具区域
        this.#initHelperArea();
        
        //布局器初始化调用
        this._layouter.EnterLayout(
            this._layoutArea,
            this._layoutBootomToolsBar,
        );

        //初始化组件容器相关事件
        const componentWrapper = this._layoutArea.querySelectorAll(
            ".lay_draggable-component-wrapper",
        );
        componentWrapper.forEach((wrapper) => {
            //绑定组件容器的点击事件
            this.#BindComponentWrapperElementClick(wrapper);

            //绑定组件容器的拖拽事件
            this._layouter.InitComponentElementEvent(wrapper);
        });

        this._sourceLayout = this.#getSaveLayout();
    }

    // 初始化布局器底部辅助工具栏，如添加单列容器，添加多列容器等
    #initLayoutBottomToolsBar() {
        //初始化布局底部工具栏
        this._layoutBootomToolsBar = document.createElement("div");
        this._layoutBootomToolsBar.classList.add("lay_layout-tools");

        this._toolsPanelArea.appendChild(this._layoutBootomToolsBar);
    }

    //移除组件的active样式
    #clearComponentActiveState() {
        //没有选中的组件则隐藏其他组件的工具栏
        this._layoutArea
            .querySelectorAll(".lay_component-toolbar")
            ?.forEach(toolBar => {
                toolBar.style.display = "none";
            });

        this._layoutArea
            .querySelectorAll(".lay_active-element")
            ?.forEach(item => {
                item.classList.remove("lay_active-element");
            });
    }

    //初始化辅助面板区域
    #initHelperArea() {
        //配置工具栏面板区域
        this._toolsPanelArea =
            this._designBar ??
            this._container.querySelector(".lay_tools-panel");
        if (!this._toolsPanelArea) {
            this._toolsPanelArea = document.createElement("div");
            this._toolsPanelArea.classList.add("lay_tools-panel");

            this._layoutArea.parentElement.insertBefore(
                this._toolsPanelArea,
                this._layoutArea,
            );
        }

        //配置组件面板区域
        this._componentArea = this._container.querySelector(
            ".lay_components-panels",
        );
        if (!this._componentArea) {
            this._componentArea = document.createElement("div");
            this._componentArea.classList.add("lay_components-panels");
            this._container.appendChild(this._componentArea);
        }

        //创建底部面板区域
        this._bottomArea = this._container.querySelector(
            ".lay_bottom-panels",
        );
        if (!this._bottomArea) {
            this._bottomArea = document.createElement("div");
            this._bottomArea.classList.add("lay_bottom-panels","lay_bottom-panels-hide");
            this._container.appendChild(this._bottomArea);
        }


        //初始化工具栏(保存,删除，清空...)
        this.#initDesignToolBar();

        //初始化布局底部工具栏
        this.#initLayoutBottomToolsBar();

        //初始化部件拖拽区域内容
        this.#initComponentPanelItem();

        //初始化底部面板区域
        this.#initExtPanelItem();

        //初始化右侧组件模版的拖拽事件
        this._layouter.InitComponentTemplateDrag(
            this.ComponentListPanel.querySelectorAll(".lay_component-item"),
            this.ComponentListPanel,
        );
    }

    /**
     * 重载底部面板
     * @param {any} panelType
     */
    ReloadExtPanel(panelId) {
        let panel = this._bottomArea.querySelector(`#ext-panel-${panelId}`);
        if (!panel) return;

        let extPanelInfo = this._options.extPanels.find(p => p.id == panelId);
        if (!extPanelInfo?.onCreate) return;

        if (extPanelInfo?.onDispose) extPanelInfo?.onDispose(extPanelInfo, panel);
        panel.innerHTML = "";
        extPanelInfo.onCreate(extPanelInfo, panel);
    }

    // 初始化工具栏
    #initDesignToolBar() {
        //初始化工具栏
        this._toolbar = document.createElement("div");
        this._toolbar.classList.add("lay_toolbar");

        this._toolbar.innerHTML = this.DESIGN_TOOLBAR;

        //todo:绑定事件...
        const saveBtn = this._toolbar.querySelector("#saveBtn");
        const cancelBtn = this._toolbar.querySelector("#cancelBtn");
        const clearBtn = this._toolbar.querySelector("#clearBtn");
        const menuBtn = this._toolbar.querySelector("#menuBtn");

        if (this._options.extTools && this._options.extTools.length > 0) {
            const extBar = this._toolbar.querySelector(".lay_design-extbar");
            ToolFactory.ConfigTools(extBar, this._options.extTools);
        }

        EventHelper.Bind(saveBtn, "click", (e) => {
            e.stopPropagation();

            this.Save();
        });

        EventHelper.Bind(cancelBtn, "click", e => {
            e.stopPropagation();

            this.Cancel();
        });

        EventHelper.Bind(clearBtn, "click", e => {
            e.stopPropagation();

            this.Clear();
        });

        EventHelper.Bind(menuBtn, "click", e => {
            e.stopPropagation();
            let container = document.querySelector('#container');
            let hideClass = "hide-component";
            let showClass = "show-component";
            let isHide = container.classList.contains(hideClass);
            container.classList.remove(isHide ? hideClass : showClass);
            container.classList.add(isHide ? showClass : hideClass);
        });

        this._toolsPanelArea.appendChild(this._toolbar);
    }

    /**
     * 返回弹窗部件选择器
     * @returns
     */
    async SelectComponent() {
        return new Promise((res, rej) => {
            let $eles = $("#layinsertitems");
            if ($eles.length <= 0) {
                $eles = $('<div id="layinsertitems" style="display:none"></div>');
                $("body").append($eles);

                this.#configComponentElementList($eles[0]);

                $eles.find(".lay_component-item").on("click", function (event) {
                    let $curBox = $(event.target);
                    if (!$curBox.hasClass("lay_component-item")) {
                        $curBox = $curBox.closest(".lay_component-item");
                    }

                    $(".layinsert-active").removeClass("layinsert-active");
                    $curBox.addClass("layinsert-active");
                });


            }

            layer.open({
                type: 1,
                moveOut: true,
                title: '',
                shade: 0.3,
                area: ['600px', '610px'],
                btn: ['插入', '取消'],
                content: $eles,
                success: function (layero, index) {
                },
                yes: function (index, layero) {
                    let $selLi = $(".layinsert-active");

                    if ($selLi.length > 0) {
                        let ret = {};

                        ret.componentType = $selLi.data("type");
                        ret.componentLabel = $selLi.data("label");
                        ret.componentKind = $selLi.data("kind");

                        layer.close(index);

                        res(ret);
                    }
                    else {
                        layer.msg("请选择需要添加的组件");
                    }

                },
                end: function (index, layero) {
                    res("");
                },
                cancel: function (index, layero) {
                    res("");
                }
            });
        });


    }

    #propGrid;
    /**
     * 配置对象属性
     * @param {any} obj
     * @param {any} locatePanel 是否定位到属性面板
     */
    #configComponentElementProperty(obj, locatePanel) {
        //return;
        let propertyPanel = this._componentPropPanel;
        if (!propertyPanel) return;

        if (locatePanel && !this._componentPropPanel.classList.contains("panel-active")) {
            this.#switchComponentPanel(PanelType.option);
        }

        if (!this.#propGrid) {
            this.#propGrid = new PropertiesGrid(propertyPanel);
        }

        this.#propGrid.PropObj = obj;

    }

    #configComponentElementList(eleContainer) {
        if (this._componentGroupList.length <= 0) {
            this._componentGroupList = groupBy(this._options.componentList, "group");
        }

        if (this._elementGroupList.length <= 0) {
            this._elementGroupList = groupBy(this._options.elementList, "group");
        }

        //载入组件
        this.#loadItemToComponentPanel(eleContainer, this._componentGroupList, "0");
        //载入标签元素
        this.#loadItemToComponentPanel(eleContainer, this._elementGroupList, "1");
    }

    #loadItemToComponentPanel(eleContainer, items, kind) {
        const layoutTypeName = this._options.layoutType;
        const circleTypeName = this._options.circleType;

        for (let group in items) {
            if (!group || group == 'undefined') continue;

            let category = eleContainer.querySelector(`div[data-group=${group}]`);

            if (!category) {
                category = document.createElement("div");
                category.classList.add("lay_component-category");
                category.dataset.group = group;
                category.innerHTML = `<h3>${group}</h3>`.replaceAll("script", "noscript");

                eleContainer.appendChild(category);
            }

            for (let item of items[group]) {
                if (item.disabled) continue;//是否禁用

                let isSuperLayout = false;

                //判断组件是否支持对应布局类型
                if (item.supportLayout && item.supportLayout.length > 0) {
                    const superLayoutInfo = item.supportLayout.indexOf(layoutTypeName);
                    if (superLayoutInfo >= 0) isSuperLayout = true;
                }
                else {
                    isSuperLayout = true;
                }

                //判断组件是否支持对应圈类型
                let isSuperCircle = false;
                if (item.supportCircle && item.supportCircle.length > 0) {
                    const superCircleInfo = item.supportCircle.indexOf(circleTypeName);
                    if (superCircleInfo >= 0) isSuperCircle = true;
                }
                else {
                    isSuperCircle = true;
                }

                //组件不支持当前布局或者不支持当前圈，则不加载组件
                if (!isSuperLayout || !isSuperCircle) continue;

                if (kind == ElementKind.element) {
                    //如果元素不支持页面对象，则不加载组件
                    if (!item.isSupportPage) continue;
                }

                const componentItem = document.createElement("div");
                componentItem.classList.add("lay_component-item");
                //componentItem.draggable = true;

                componentItem.dataset.kind = kind;
                if (kind == ElementKind.element) {
                    componentItem.dataset.label = item.label;
                    componentItem.dataset.type = "";
                }
                else {
                    componentItem.dataset.type = item.class;                                        
                    componentItem.dataset.label = "";
                }

                componentItem.innerHTML = ` <div class="component-item-icon">
                                        ${item.icon}
                                    </div>
                                    <div class="component-item-text">
                                        ${item.name}
                                    </div>`.replaceAll("script", "noscript");

                category.appendChild(componentItem);
            }

            if (category.querySelector(".lay_component-item") == null) {
                category.style.display = "none";
            }
            else {
                category.style.display = "";
            }
        }
    }

    /**
     * 切换组件面板显示
     * @param {any} panelType
     */
    #switchComponentPanel(panelType) {
        this._componentArea.querySelector(".tool-active")?.classList.remove("tool-active");

        if (panelType == PanelType.toolbox) {
            if (this._componentListPanel.classList.contains("panel-active")) {
                this._componentListPanel.classList.remove("panel-active");
            }
            else {
                this._componentPropPanel.classList.remove("panel-active");
                this._componentListPanel.classList.add("panel-active");
            }
            this._componentArea.querySelector("#toolbox")?.classList.add("tool-active");
        } else {
            if (this._componentPropPanel.classList.contains("panel-active")) {
                this._componentPropPanel.classList.remove("panel-active");
            }
            else {
                this._componentListPanel.classList.remove("panel-active");
                this._componentPropPanel.classList.add("panel-active");
            }
            this._componentArea.querySelector("#option")?.classList.add("tool-active");
        }
    }

    //初始化部件面板的部件项目
    #initComponentPanelItem() {
        this._componentArea.innerHTML = `
            <div class="lay_components-panel">


                <div class="lay_componentpanel-content lay_componentpanel-toolbox  panel-active">
                </div>

                <div class="lay_componentpanel-content lay_componentpanel-property property">
                </div>

                <div class="lay_componentpanel-tool">
                    <button id="toolbox" class="lay_components-panel-tool tool-active" title="工具箱">
                        <svg t="1740624556580" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2859" width="20" height="20"><path d="M648 496a144 144 0 0 0-272 0H144v-112a112 112 0 0 1 112-112h80v-16a112 112 0 0 1 112-112h128a112 112 0 0 1 112 112 112 112 0 0 0-112-112h-128a112 112 0 0 0-112 112v16h432a112 112 0 0 1 112 112v112z" fill="currentColor" p-id="2860"></path><path d="M768 288a96 96 0 0 1 96 96v96H659.2a161.6 161.6 0 0 0-294.4 0H160v-96a96 96 0 0 1 96-96h512M576 128h-128a128 128 0 0 0-128 128h-64a128 128 0 0 0-128 128v128h260.8a126.4 126.4 0 0 1 246.4 0H896v-128a128 128 0 0 0-128-128h-64a128 128 0 0 0-128-128z m-224 128a96 96 0 0 1 96-96h128a96 96 0 0 1 96 96zM256 880a112 112 0 0 1-112-112V592h232a144 144 0 0 0 272 0H880v176a112 112 0 0 1-112 112z" fill="currentColor" p-id="2861"></path><path d="M864 608v160a96 96 0 0 1-96 96H256a96 96 0 0 1-96-96V608h204.8a161.6 161.6 0 0 0 294.4 0H864m32-32H635.2a126.4 126.4 0 0 1-246.4 0H128v192a128 128 0 0 0 128 128h512a128 128 0 0 0 128-128V576z" fill="currentColor" p-id="2862"></path><path d="M512 544m-64 0a64 64 0 1 0 128 0 64 64 0 1 0-128 0Z" fill="currentColor" p-id="2863"></path></svg>
                    </button>

                    <button id="option" class="lay_components-panel-tool" title="属性">
                        <svg t="1740624704261" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="7289" width="20" height="20"><path d="M412.458667 654.208c55.722667 0 103.125333 35.626667 120.704 85.333333h348.586666c15.744 0 28.458667 12.757333 28.458667 28.458667v28.458667a28.458667 28.458667 0 0 1-28.416 28.416h-348.629333a128.042667 128.042667 0 0 1-241.450667 0H142.208a28.458667 28.458667 0 0 1-28.416-28.416V768c0-15.701333 12.714667-28.458667 28.416-28.458667h149.504a128.042667 128.042667 0 0 1 120.746667-85.333333z m0 85.333333a42.666667 42.666667 0 1 0 0 85.333334 42.666667 42.666667 0 0 0 0-85.333334zM696.874667 384c55.765333 0 103.168 35.626667 120.746666 85.333333h64.170667c15.701333 0 28.416 12.714667 28.416 28.458667v28.416a28.458667 28.458667 0 0 1-28.416 28.458667h-64.170667a128.042667 128.042667 0 0 1-241.450666 0H142.250667a28.458667 28.458667 0 0 1-28.458667-28.458667v-28.416c0-15.744 12.714667-28.458667 28.416-28.458667h433.962667a128.042667 128.042667 0 0 1 120.746666-85.333333z m0 85.333333a42.666667 42.666667 0 1 0 0 85.333334 42.666667 42.666667 0 0 0 0-85.333334z m-170.666667-355.541333c55.765333 0 103.168 35.626667 120.746667 85.333333h234.837333c15.701333 0 28.416 12.714667 28.416 28.416V256a28.458667 28.458667 0 0 1-28.416 28.458667h-234.88a128.042667 128.042667 0 0 1-241.408 0h-263.253333A28.458667 28.458667 0 0 1 113.749333 256v-28.458667c0-15.701333 12.714667-28.416 28.416-28.416h263.296a128.042667 128.042667 0 0 1 120.746667-85.333333z m0 85.333333a42.666667 42.666667 0 1 0 0 85.333334 42.666667 42.666667 0 0 0 0-85.333334z" fill="currentColor" p-id="7290"></path></svg>
                    </button>
                </div>
            </div>`;


        let toolbox = this._componentArea.querySelector("#toolbox");
        let option = this._componentArea.querySelector("#option");

        EventHelper.Bind(toolbox, "click", (ev) => {
            ev.stopPropagation();

            this._componentArea.querySelector(".tool-active")?.classList.remove("tool-active");
            ev.currentTarget.classList.add("tool-active");

            this.#switchComponentPanel(PanelType.toolbox);
        });

        EventHelper.Bind(option, "click", (ev) => {
            ev.stopPropagation();

            this._componentArea.querySelector(".tool-active")?.classList.remove("tool-active");
            ev.currentTarget.classList.add("tool-active");

            this.#switchComponentPanel(PanelType.option);
        });


        //组件列表面板
        this._componentListPanel = this._componentArea.querySelector(".lay_componentpanel-content");

        //设置组件属性面板
        this._componentPropPanel = this._componentArea.querySelector(".lay_componentpanel-property");

        this.#configComponentElementList(this._componentListPanel);
    }

    //初始化部件面板的部件项目
    #initExtPanelItem() {
        let extPanelTool = "";
        let extPanelContent = "";

        if (!this._options.extPanels || this._options.extPanels.length == 0) return;

        for (let panel of this._options.extPanels) {
            extPanelTool = extPanelTool + `<div class="lay_bottom-arrow-btn ${panel.active ? "lay_bottom-active-btn" : ""}" id="ext-btn-${panel.id}"  data-ext-id="${panel.id}">${panel.title}${panel.icon}</div>`;
            extPanelContent = extPanelContent + `<div class="lay_bottom-panel ${panel.active ? "lay_bottom-active-panel" : ""}" id="ext-panel-${panel.id}" data-ext-id="${panel.id}"></div>`;
        }


        this._bottomArea.innerHTML = `
                        <div class="lay_bottom-title">
                            ${extPanelTool}
                            <div class="lay_bottom-arrow-fix lay_bottom-hide-btn"><svg t="1741663351832" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="38874" width="18" height="18"><path d="M927.224242 786.488889v0.258586c14.480808-1.422222 27.668687-8.662626 36.719192-20.040404 18.230303-23.014141 14.222222-56.50101-8.791919-74.731313L543.482828 252.89697c-1.163636-1.292929-2.327273-2.456566-3.490909-3.620202-20.29899-18.359596-51.587879-16.678788-69.947475 3.620202l-410.634343 439.595959c-6.464646 9.309091-10.214141 20.29899-10.731313 31.547475-1.551515 33.228283 24.048485 61.414141 57.147475 62.965657l821.397979-0.517172z m0 0" fill="currentColor" p-id="38875"></path></svg></div>
                        </div>
                        ${extPanelContent}
                        `;

        let btnHide = this._bottomArea.querySelector(".lay_bottom-hide-btn");

        EventHelper.Bind(btnHide, "click", (ev) => {
            ev.stopPropagation();
            //隐藏底部区域扩展面板
            if (this._bottomArea.classList.contains("lay_bottom-panels-hide")) {
                this._bottomArea.classList.remove("lay_bottom-panels-hide");
                btnHide.innerHTML = '<svg t="1741661938634" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="4978" width="18" height="18"><path d="M26.54814827 208.59259307l970.90370346 0-477.56325866 606.81481386z" p-id="4979" fill="currentColor"></path></svg>';
            } else {
                this._bottomArea.classList.add("lay_bottom-panels-hide");
                btnHide.innerHTML = '<svg t="1741663351832" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="38874" width="18" height="18"><path d="M927.224242 786.488889v0.258586c14.480808-1.422222 27.668687-8.662626 36.719192-20.040404 18.230303-23.014141 14.222222-56.50101-8.791919-74.731313L543.482828 252.89697c-1.163636-1.292929-2.327273-2.456566-3.490909-3.620202-20.29899-18.359596-51.587879-16.678788-69.947475 3.620202l-410.634343 439.595959c-6.464646 9.309091-10.214141 20.29899-10.731313 31.547475-1.551515 33.228283 24.048485 61.414141 57.147475 62.965657l821.397979-0.517172z m0 0" fill="currentColor" p-id="38875"></path></svg>';
            }
        });

        EventHelper.Bind(this._bottomArea, "click", ".lay_bottom-arrow-btn", (ev) => {
            ev.stopPropagation();

            if (!ev.target.classList.contains("lay_bottom-arrow-btn")) return;

            this._bottomArea.querySelectorAll(".lay_bottom-panel").forEach(panel => {
                panel.classList.remove("lay_bottom-active-panel");
            });

            this._bottomArea.querySelectorAll(".lay_bottom-arrow-btn").forEach(panel => {
                panel.classList.remove("lay_bottom-active-btn");
            });

            let panelId = ev.target.dataset.extId;
            if (panelId) {
                //切换扩展面板
                let panel = this._bottomArea.querySelector(`#ext-panel-${panelId}`);
                panel.classList.add("lay_bottom-active-panel");
                ev.target.classList.add("lay_bottom-active-btn");
            }
        });


        this._bottomArea.querySelectorAll(".lay_bottom-panel").forEach(panel => {
            let panelId = panel.dataset.extId;
            let extPanelInfo = this._options.extPanels.find(x => x.id == panelId);

            if (extPanelInfo.onCreate) extPanelInfo.onCreate(extPanelInfo, panel);
        });
    }

    //重置布局容器的active状态
    ResetLayoutContainerActiveState(container) {
        this.LayoutArea.querySelector(".activeelement")?.classList.remove(
            "activeelement",
        );
        if (container) container.classList.add("activeelement");
    }

    //插入组件到容器列
    CreateComponent(componentType, componentKind, componentLabel) {
        let editableComponent = document.createElement("div");
        editableComponent.classList.add("lay_editable-component");
        editableComponent.setAttribute("data-component-type", componentType);
        editableComponent.setAttribute("data-component-kind", (componentKind) ? componentKind : 0);
        editableComponent.setAttribute("data-component-label", (componentLabel) ? componentLabel : "");

        this._options.onCreateComponent(editableComponent, componentType, componentKind, componentLabel);

        const wrapper = document.createElement("div");
        wrapper.className = "lay_draggable-component-wrapper";
        //wrapper.draggable = true;
        wrapper.appendChild(editableComponent);

        this.#BindComponentWrapperElementClick(wrapper);
        this._layouter.InitComponentElementEvent(wrapper);

        setTimeout(() => { 
            //组件创建完成后，模拟点击进入组件编辑状态
            editableComponent.click();
        }, 300);

        return wrapper;
    }

    //获取组件的工具栏区域
    GetComponentToolBar(componentWrapper) {
        return componentWrapper.querySelector(".lay_component-layout-extbar");
    }

    /**
     * 获取容器中的组件包装器
     *
     * @param {any} container
     * @returns
     */
    GetComponentWrapper(container) {
        return container.querySelectorAll(".lay_draggable-component-wrapper");
    }

    //是否处于可编辑组件中
    IsEditableComponent(ele) {
        let curEle = ele;

        while (curEle) {
            if (curEle.classList.contains("lay_editable-component"))
                return true;
            curEle = curEle.parentElement;
        }

        return false;
    }

    //创建组件工具栏
    #createComponentToolBar(componentWrapper) {
        let componentToolBar = document.createElement("div");
        componentToolBar.classList.add("lay_component-toolbar");

        //添加特定布局器在组件上注册的扩展按钮
        let layDiv = document.createElement("div");
        layDiv.classList.add("lay_component-layout-extbar");
        componentToolBar.appendChild(layDiv);

        this._layouter.InitComponentExpandTools(componentWrapper, layDiv);

        //添加删除按钮
        let delBtn = document.createElement("button");
        delBtn.setAttribute("title", "删除组件");
        delBtn.classList.add("lay_ComponentBar-btn");
        delBtn.classList.add("toolbar-btn");
        delBtn.innerHTML =
            '<svg t="1732870620490" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="3006" width="14" height="14"><path d="M928.16 144H736V64a32 32 0 0 0-32-32H320a32 32 0 0 0-32 32v80H95.84a32 32 0 0 0 0 64H129.6l77.92 698.656A96 96 0 0 0 302.912 992h418.144a96.032 96.032 0 0 0 95.424-85.344L894.4 208h33.728a32 32 0 0 0 0.032-64zM352 96h320v48H352V96z m400.896 803.552a32 32 0 0 1-31.808 28.448H302.912a32 32 0 0 1-31.808-28.448L193.984 208h636.032l-77.12 691.552z" p-id="3007" fill="currentColor"></path><path d="M608 820.928a32 32 0 0 0 32-32V319.104a32 32 0 0 0-64 0v469.824a32 32 0 0 0 32 32zM432 820.928a32 32 0 0 0 32-32V319.104a32 32 0 0 0-64 0v469.824a32 32 0 0 0 32 32z" p-id="3008" fill="currentColor"></path></svg>';
        EventHelper.Bind(delBtn, "click", e => {
            //e.preventDefault();
            e.stopPropagation();

            //判断组件中是否存在子组件
            let subComponentWrappers = componentWrapper.querySelectorAll(".lay_draggable-component-wrapper");
            if (subComponentWrappers.length > 0) {
                let isOk = confirm("当前组件中包含子组件，确认删除吗？");
                if (!isOk) return;

                for (let subComponentWrapper of subComponentWrappers) {
                    this.RemoveComponent(subComponentWrapper);
                }
            }

            //执行组件删除事件
            this.RemoveComponent(componentWrapper);

            const toolsContainer = this.GetComponentToolBar(componentWrapper);
            //清除组件辅助工具项目相关事件
            this.#disposeBaseComponentWrapper(componentWrapper, toolsContainer);
            this._layouter.DisposeComponentWrapper(
                componentWrapper,
                toolsContainer,
            );

            //移除组件元素包装器
            componentWrapper.remove();
        });
        componentToolBar.appendChild(delBtn);

        //扩展按钮容器
        let extDiv = document.createElement("div");
        extDiv.classList.add("lay_component-extbar");
        componentToolBar.appendChild(extDiv);

        EventHelper.StopPropagation(extDiv, "mousedown");
        EventHelper.StopPropagation(extDiv, "mouseup");
        EventHelper.StopPropagation(componentToolBar, "click");

        //todo:绑定其他按钮...

        componentWrapper.appendChild(componentToolBar);
        return componentToolBar;
    }

    #BindComponentWrapperElementClick(componentWrapper) {
        //绑定组件包装容器的点击事件
        EventHelper.Bind(componentWrapper, "click", e => {
            //e.preventDefault();
            //e.stopPropagation();
            if (e.target.closest(".lay_draggable-component-wrapper") != componentWrapper) {
                //e.stopPropagation();
                return;
            }

            //先移除其他组件的工具栏
            this._layoutArea
                .querySelectorAll(".lay_component-toolbar")
                ?.forEach(toolBar => {
                    toolBar.style.display = "none";
                });

            //let curBar = componentWrapper.querySelector(".lay_component-toolbar");
            let curBar = Array.from(componentWrapper.children).find((x) => x.matches(".lay_component-toolbar"));

            if (curBar) {
                curBar.style.display = "flex";
            } else {
                curBar = this.#createComponentToolBar(componentWrapper);
            }

            const extBar = curBar.querySelector(".lay_component-extbar");
            if (this._options.onToolsExpand) {
                const ele = componentWrapper.querySelector(
                    ".lay_editable-component",
                );
                this._options.onToolsExpand(extBar, null, ele);
            }

            this.ActiveElement = curBar.parentElement.querySelector(
                ".lay_editable-component",
            );
        });
    }

    //清除，清除部件 - 子类需要实现
    Clear() {
        //触发ActiveElementChanged
        if (this._options.onActiveElementChanged)
            this._options.onActiveElementChanged(this.ActiveElement, null);

        //执行组件删除事件
        const componentWrappers = this._layoutArea.querySelectorAll(".lay_draggable-component-wrapper");
        for (let item of componentWrappers) {
            this.RemoveComponent(item);
        }

        //清除组件辅助工具项目相关事件
        this.DisposeAllComponentWrapper();

        this.#removeDesignBaseTool(this._layoutArea);

        this.ResetLayoutContainerActiveState();

        this._layouter.ClearLayout(this._layoutArea);
    }

    //移除设计态的辅助工具项目，如删除组件，拖拽组件等
    #removeDesignBaseTool(curLayout) {
        //清除容器列中的组件工具栏相关
        curLayout.querySelectorAll(".lay_component-toolbar")?.forEach(item => {
            item.remove();
        });

        //移除activeelement状态
        curLayout.querySelectorAll(".lay_active-element")?.forEach(item => {
            item.classList.remove("lay_active-element");
        });
    }

    //释放组件工具栏
    #disposeComponentToolBar(container) {
        const curContainer = container ?? this.LayoutArea;

        curContainer
            .querySelectorAll(".lay_component-toolbar>button")
            ?.forEach(btn => {
                EventHelper.UnBind(btn);
            });

        curContainer
            .querySelectorAll(".lay_component-toolbar")
            ?.forEach(toolBar => {
                EventHelper.UnBind(toolBar);
            });
    }

    //移除所有组件包装器
    DisposeAllComponentWrapper() {
        const componentWrappers = this._layoutArea.querySelectorAll(".lay_draggable-component-wrapper");
        for (let item of componentWrappers) {
            const toolsContainer = this.GetComponentToolBar(item);
            this.#disposeBaseComponentWrapper(item, toolsContainer);
            this._layouter.DisposeComponentWrapper(item, toolsContainer);
        }
    }

    /**
     * 移除组件
     * @param {any} componentWrapper
     */
    RemoveComponent(componentWrapper) {
        //执行组件删除事件
        const ele = componentWrapper.querySelector(".lay_editable-component");
        if (this._options.onRemoveComponent) this._options.onRemoveComponent(ele);
    }


    #disposeBaseComponentWrapper(componentWrapper, layToolContainer) {
        const curContainer = componentWrapper;

        //释放组件包装器事件
        EventHelper.UnBind(componentWrapper);

        //释放组件辅助工具栏事件
        this.#disposeComponentToolBar(curContainer);
    }

    //清理组件内容
    #clearComponentContent(curLayout) {
        let componentEles = curLayout.querySelectorAll(".lay_editable-component");

        componentEles.forEach(item => {
            let cptId = item.dataset.id;
            let cptEle = this._layoutArea.querySelector(`[data-id="${cptId}"]`);
            if (cptEle?.Instance) {
                cptEle.Instance.SaveClear(curLayout, item);

                if (cptEle.Instance.ComponentType === componentType.DataComponentType
                    || cptEle.Instance.ComponentType === componentType.DynamicComponentType) {
                    // 清空内容
                    item.innerHTML = "";
                }
            }
        });
    }

    //获取需要保存的布局信息
    #getSaveLayout() {
        let saveLayout = this._layoutArea.cloneNode(true);
        this._layouter.FormatLayoutHtml(saveLayout);

        this.#clearComponentContent(saveLayout);

        this.#removeDesignBaseTool(saveLayout);

        saveLayout
            .querySelector(".activeelement")
            ?.classList.remove("activeelement");

        //退出编辑模式
        saveLayout.classList.remove("lay_edit-mode");

        return saveLayout;
    }

    //保存，保存当前的部件配置
    Save() {
        //触发ActiveElementChanged
        if (this._options.onActiveElementChanged)
            this._options.onActiveElementChanged(this._activeElement, null);

        let saveLayout = this.#getSaveLayout();
        if (this._options.onSave) {
            this._options.onSave(saveLayout, this._options);
        }

        this._sourceLayout = saveLayout;
    }

    //撤销，撤销到上一次进入或保存的状态
    Cancel() {
        this.Quit();
    }

    //退出设计时，释放资源 - 子类需要实现
    Dispose() {
        //清除文档事件
        EventHelper.UnBind(document);
        EventHelper.UnBind(this._layoutArea);

        //清除组件辅助工具项目相关事件
        this.DisposeAllComponentWrapper();

        //清除保存相关按钮事件
        this._toolbar.querySelectorAll("button")?.forEach(btn => {
            EventHelper.UnBind(btn);
        });

        EventHelper.UnBind(this.ComponentListPanel);

        //清除右侧组件面板事件
        this._componentArea
            .querySelectorAll(".lay_component-item")
            ?.forEach(item => {
                EventHelper.UnBind(item);
            });

        //清除保存相关按钮
        this._toolbar.remove();

        //清除右侧组件面板
        this._componentArea.remove();

        //清除底部面板区域
        if (this._options.extPanels && this._options.extPanels.length > 0) {
            EventHelper.UnBind(this._bottomArea);

            this._options.extPanels.forEach(extPanelInfo => {
                let panel = this._bottomArea.querySelector(`#ext-panel-${extPanelInfo.id}`);
                if (extPanelInfo.onDispose) extPanelInfo.onDispose(extPanelInfo, panel);
            });
        }
        this._bottomArea.remove();

        //触发ActiveElementChanged
        if (this._options.onActiveElementChanged)
            this._options.onActiveElementChanged(this._activeElement, null);

        //清除设计态的辅助工具项目元素，如删除组件按钮，拖拽组件按钮等
        this.#removeDesignBaseTool(this._layoutArea);

        this.ResetLayoutContainerActiveState();

        this._layouter.QuitLayout(this._layoutArea, this._layoutBootomToolsBar);

        //退出编辑模式
        this._layoutArea.classList.remove("lay_edit-mode");
    }

    //退出，退出设计模式
    Quit() {
        this.Dispose();

        const curLayout = this.#getSaveLayout();

        const isModify = this._sourceLayout.innerHTML !== curLayout.innerHTML;

        //执行退出事件
        if (this._options.onQuit) {
            this._options.onQuit(isModify, curLayout, this._options);
        }
    }
}


export { ZLLayoutDesigner };