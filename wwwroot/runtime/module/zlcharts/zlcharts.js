import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlDataElement, ElementFactory } from "/runtime/module/elementBase.js?v=[import-ver]";
import {
    zlHrsComponent, zlHrsInvisibleComponent, zlHrsUiComponent, zlHrsErrorComponent, zlHrsHtmlComponent,
    zlHrsDynamicComponent, zlHrsDataComponent, zlHrsViewDisplayComponent, zlHrsNavComponent, zlHrsUrlComponent
} from "/runtime/module/zlhrscomponentcore.js?v=[import-ver]";
import {  ButtonTool } from "/runtime/utils/extendtools.js?v=[import-ver]";
import { ChartsApi } from "/runtime/module/zlcharts/chartsapi.js?v=[import-ver]";
import { ChartsPlugin } from "/runtime/module/zlcharts/chartsplugin.js?v=[import-ver]";
import { ExceptionExtend } from "/runtime/extend/extendexception.js?v=[import-ver]";

export class zlCharts extends zlHrsDataComponent {


    LinkType = 1;//联动类型 0-不支持，1-双向支持，2-发起，3-接受
    UsePointEvent = false;
    static zlChartsProp;

    _myChart;

    constructor() {
        super();
    }


    //属性描述信息
    static _propertiesDesInfo = [];


    static links = {
        css: ["/runtime/module/zlcharts/zlcharts.css?v=[import-ver]", "/lib/cytoscape-1.0.0/cyrelnetwork.css"],
        js: ["/lib/html2canvas-1.4.2/html2canvas.min.js"],
    }

    //元素加载到页面后执行,此时还没有调用initoption执行初始化
    Render(event) {
        super.Render(event);
        ElementFactory.LoadCustomElement([
            "zl-qmlist",
            "zl-charts-prop"
        ]);
    }

    async InitOption(option) {
        return new Promise(async (resolve, reject) => {
            try {
                await super.InitOption(option).catch(e => { throw e });

                //todo:初始化...

                resolve();
            }
            catch (error) {
                reject(error);
            }
        });
    }

    //对应basecomponent的render方法，组件加载过程中调用组件initoption初始化后调用LoadFace
    LoadFace() {
        super.LoadFace();
    }

    async LinkRefresh(field, value, option, linkConditionType) {
        if (window.HrsEnv?.Release) {
            layer.msg("发布环境不支持关系图");
            return;
        }
        let _this = this;
        let setting = this.Properties.GetValue("setting");
        if (setting) {
            setting = JSON.parse(setting);
        }
        let { 图形类型, 是否动态图 } = setting;

        let graphConfig = ChartsPlugin.GetGraphicConfig(图形类型);

        let iid = this.Properties.GetValue("uuid");

        let div = $(`<div class="relation-row-chart" style="width: 100%; height: 100%;min-width: 100px;min-height: 100px;"></div>`);
        $(this).html(div);
        switch (graphConfig.图形类型明细数据["cc816e1e-2d21-4d83-9c1f-d45df3e3f477"]) {
            case "e9d71372-c9af-4e41-833d-52e5979b0124":
                ////CY
                let pluginCytoscapePath = "./plugin-cytoscape.js?v=[import-ver]";
                if (window.HrsEnv.Package == true) {
                    pluginCytoscapePath = HrsEnv.PackagePath;
                }

                import(pluginCytoscapePath).then((m) => {
                    this._myChart = new m.cyPlugin({ owner: this, iid, graphConfig, setting });
                    this._myChart.LinkRefresh(field, value, {
                        ele: div[0]
                    }, linkConditionType);
                    if (是否动态图 === true) {
                        let layoutSelect = this._myChart.LoadLayoutSelect();
                        $(this).append(layoutSelect);
                        setTimeout(() => {
                            // 触发图表重绘
                            layoutSelect.find("select").change();
                        }, 500);
                        
                    }
                });
                break;
            default:
                throw new Error("不支持的图形类型");
        }

        // 窗口resize监听（新增核心逻辑）
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                // 触发图表重绘
                if (_this._myChart.Resize) _this._myChart.Resize();
            }, 300); // 防抖300ms
        });
    }

    get Name() {
        return this.Properties.GetValue("name") || "关系图";
    }

    get Resource() {
        let setting = this.Properties.GetValue("setting");
        if (setting) {
            setting = JSON.parse(setting);
        }
        let { 是否动态图 } = setting;
        let viewId;
        if (是否动态图 === true) {
            // 模拟一个无用的视图（为了进入联动的规则）
            viewId = this.Properties.GetValue("viewId");
            if (!viewId) {
                viewId = uuid();
                this.Properties.SetValue("viewId", viewId);
            }
        }
        return {
            "ViewId": viewId,
            "ViewInfo": {
                FilterHasDefaultValue: false
            }
        };
    }

    /**
     * 获取联动字段
     * @returns
     */
    GetLinkFields() {
        return [{
            field: "resource_detail_id",
            fieldName: "资源明细ID"
        }];
    }

    //数据加载
    LoadData(value) {
        super.LoadData(value);
        if (window.HrsEnv?.Release) {
            layer.msg("发布环境不支持关系图");
            return;
        }
        let _this = this;
        let setting = this.Properties.GetValue("setting");
        if (setting) {
            setting = JSON.parse(setting);
        }
        let { 图形类型, 是否动态图 } = setting;

        let graphConfig = ChartsPlugin.GetGraphicConfig(图形类型); 

        let iid = this.Properties.GetValue("uuid");

        let div = $(`<div class="relation-row-chart" style="width: 100%; height: 100%;min-width: 100px;min-height: 100px;"></div>`);
        $(this).html(div);
        if (graphConfig?.图形类型明细数据) {

            switch (graphConfig.图形类型明细数据["cc816e1e-2d21-4d83-9c1f-d45df3e3f477"]) {
                case "f6d83f51-a93d-4ca1-bfef-a5c7f69614cc":
                    ////echart
                    let pluginEcharPath = "./plugin-echarts.js?v=[import-ver]";
                    if (window.HrsEnv.Package == true) {
                        pluginEcharPath = HrsEnv.PackagePath;
                    }

                    import(pluginEcharPath).then((m) => {
                        this._myChart = new m.eChartsPlugin({ owner: this, iid, graphConfig, setting });
                        this._myChart.LoadCharts(div[0]);
                    })

                    break;
                case "e9d71372-c9af-4e41-833d-52e5979b0124":
                    ////CY
                    let pluginCytoscapePath = "./plugin-cytoscape.js?v=[import-ver]";
                    if (window.HrsEnv.Package == true) {
                        pluginCytoscapePath = HrsEnv.PackagePath;
                    }

                    import(pluginCytoscapePath).then((m) => {
                        this._myChart = new m.cyPlugin({ owner: this, iid, graphConfig, setting });
                        this._myChart.LoadCharts(div[0], value?.sava_sign);
                        if (是否动态图 === true) {
                            $(this).append(this._myChart.LoadLayoutSelect());
                        }
                    });

                    break;
            }
        } else {
            throw new Error("未获取到图形配置");
        }

        // 窗口resize监听（新增核心逻辑）
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                // 触发图表重绘
                if (_this._myChart.Resize) _this._myChart.Resize();
            }, 300); // 防抖300ms
        });

    } 

    LoadLayoutSelect() {
        const layoutEle = $(`<div class="relation-select-pos">
                <select class="relation-select">
                    <option value="dagre">dagre布局</option>
                    <option value="d3">d3-force布局</option>
                </select>
        </div>`);
        let currentLayout = null;
        const eventOpt = {
            dagre: () => {
                return {
                    name: "dagre",
                    animate: true,
                    rankDir: 'RL',
                    nodeSep: 80,
                    rankSep: 80,
                    fit: true
                }
            },
            d3: () => {
                return {
                    name: 'd3-force',
                    animate: true,
                    fixedAfterDragging: false,
                    linkId: function id(d) {
                        return d.id;
                    },
                    padding: 80,
                    collideRadius: 50,
                    linkDistance: (e) => {
                        let sN = e.source.dom;
                        let tN = e.target.dom;

                        let sW = (sN?.clientWidth) ?? 0;
                        let tW = (tN?.clientWidth) ?? 0;


                        let distance = sW + tW;

                        if (distance <= 0) distance = 100;

                        return distance;
                    },
                    linkStrength: 0.1,
                    manyBodyStrength: -5000,
                    manyBodyDistanceMin: 200,
                    linkIterations: 30,
                    ready: function () { },
                    stop: function () { },
                    tick: function (progress) {
                        // console.log('progress - ', progress);
                    },
                    randomize: true,
                    infinite: true,
                    fit: true
                    // 可继续补充更多参数
                };
            }
        }
        const modulePaths = {
            d3: [
                "/lib/cytoscape-1.0.0/layout/d3force/d3-dispatch.v1.min.js",
                "/lib/cytoscape-1.0.0/layout/d3force/d3-quadtree.v1.min.js",
                "/lib/cytoscape-1.0.0/layout/d3force/d3-timer.v1.min.js",
                "/lib/cytoscape-1.0.0/layout/d3force/d3-force.v2.min.js"
            ],
            dagre: [
                "/lib/cytoscape-1.0.0/layout/dagre/dagre.min.js",
            ]
        }
        const select = layoutEle.find('select');

        select.on("change", async (e) => {
            let val = e.currentTarget.value;
            let optionFun = eventOpt[val];
            await Promise.all(modulePaths[val].map(a => import(a)));
            if (val === "d3") {
                window['d3-force'] = d3;
                // 采用DynamicLoad.LoadScript方式，是因为当前js加载时this指向，采用import会导致this指向undefined
                DynamicLoad.LoadScript("/lib/cytoscape-1.0.0/layout/d3force/cytoscape-d3-force.js");
            } else if (val === "dagre") {
                DynamicLoad.LoadScript("/lib/cytoscape-1.0.0/layout/dagre/cytoscape-dagre.js");
            }
            if (currentLayout && typeof currentLayout.stop === 'function') {
                currentLayout.stop();
            }
            currentLayout = this._myChart._chartsInstance.layout(optionFun());
            currentLayout.run();
        });

        return layoutEle;
    }

    ExtendTools() {
        return [
            ...super.ExtendTools(),
            {
                type: ButtonTool,
                caption: "",
                title: "配置属性",
                icon: `<svg t="1735540506723" class="icon" viewBox="0 0 1182 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="5282" width="16" height="16"><path d="M886.793615 0h-591.323944L0 512 295.613897 1024h591.323943L1182.647887 512z m-71.006948 897.754742H368.303474l-223.789671-387.581596 223.789671-387.533522h447.531268l223.741596 387.581597z" p-id="5283" fill="currentColor"></path><path d="M591.227793 512.384601m-162.013145 0a162.013146 162.013146 0 1 0 324.026291 0 162.013146 162.013146 0 1 0-324.026291 0Z" p-id="5284" fill="currentColor"></path></svg>`,
                onClick: () => {
                    const settingStr = this.Properties.GetValue("setting");
                    let setting = {};
                    if (settingStr) {
                        setting = JSON.parse(settingStr)
                    }
                    zlCharts.zlChartsProp.option = {
                        value: setting,
                        onSave: (value) => {
                            this.Properties.SetValue("setting", JSON.stringify(value));
                        }
                    };
                    let gid = this.Properties.GetValue("uuid");
                    //todo:初始化...
                    if (!gid) {
                        this.Properties.SetValue("uuid", uuid());
                    }
                    zlCharts.zlChartsProp.Open();
                }
            }
        ];
    }


    SaveClear(layout, item) {
        super.SaveClear(layout, item);
    }

    EnterDesignMode(designer) {
        super.EnterDesignMode(designer);

        this._myChart?.EnterDesignMode();

        this.classList.add("disableChart");

        //关系图配置       
        if (!document.querySelector("zl-charts-prop")) {

            zlCharts.zlChartsProp = document.createElement('zl-charts-prop');

            document.body.append(zlCharts.zlChartsProp);
        }
    }

    QuitDesignMode() {
        super.QuitDesignMode();

        this._myChart?.QuitDesignMode();

        this.classList.remove("disableChart");
    }

    Unload() {
        super.Unload();

        this._myChart?.Destroy();
    }

    async ExportImage() {
        ExceptionExtend.UnExtend();
        const wrap = this._myChart?._ele;
        const cy = this._myChart?._chartsInstance;
        if (!wrap || !cy) return;

        const exportScale = 6;
        const rect = wrap.getBoundingClientRect();
        const width = Math.max(1, Math.round(rect.width));
        const height = Math.max(1, Math.round(rect.height));

        // 记录现场
        const canvasList = Array.from(wrap.querySelectorAll('canvas'));
        const svgList = Array.from(wrap.querySelectorAll('svg'));
        const oldCanvasVisibility = canvasList.map(x => x.style.visibility);
        const oldSvgVisibility = svgList.map(x => x.style.visibility);

        try {
            cy.resize();
            await this._sleep(200);
            const cyPngUrl = cy.png({
                bg: '#ffffff',
                full: false,
                scale: exportScale
            });
            canvasList.forEach(x => {
                x.style.visibility = 'hidden';
            });
            svgList.forEach(x => {
                x.style.visibility = 'hidden';
            });
            await this._sleep(100);
            const overlayCanvas = await html2canvas(wrap, {
                backgroundColor: null,
                useCORS: true,
                logging: false,
                scale: exportScale,
                width: width,
                height: height
            });
            const overlayPngUrl = overlayCanvas.toDataURL('image/png', 1.0);
            const baseImg = await this._loadImage(cyPngUrl);
            const overlayImg = await this._loadImage(overlayPngUrl);
            const finalCanvas = document.createElement('canvas');
            finalCanvas.width = width * exportScale;
            finalCanvas.height = height * exportScale;
            const ctx = finalCanvas.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, finalCanvas.width, finalCanvas.height);
            ctx.drawImage(baseImg, 0, 0, finalCanvas.width, finalCanvas.height);
            ctx.drawImage(overlayImg, 0, 0, finalCanvas.width, finalCanvas.height);
            const finalPng = finalCanvas.toDataURL('image/png', 1.0);
            const a = document.createElement('a');
            a.href = finalPng;
            a.download = '导出.png';
            a.click();
        } catch (e) {
            console.error('导出图片失败', e);
            layer?.msg?.("导出图片失败");
        } finally {
            canvasList.forEach((x, i) => {
                x.style.visibility = oldCanvasVisibility[i] || '';
            });
            svgList.forEach((x, i) => {
                x.style.visibility = oldSvgVisibility[i] || '';
            });

            cy.resize();
        }
        ExceptionExtend.Extend();
    }

    async _loadImage(src) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = (e) => reject(e);
            img.src = src;
        });
    }

    _sleep(ms = 300) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    static {
        //自动注册，必须放在类的最后
        zlHtmlElement.zlCustomRegister('zl-charts', zlCharts);
    }
}

//zlHtmlElement.zlCustomRegister('zl-charts', zlCharts);

export class zlChartProp extends zlHrsHtmlComponent {

    constructor() {
        super();
    }

    eles = {
        graphicTypeEle: null,
        eleTypeListEle: null
    }

    instances = {
        graphicTypeEleInstance: null,
    }

    dxDefaultConfig = {
        showClearButton: true,
        displayExpr: 'name',
        valueExpr: 'id',
        searchTimeout: 400,//指定在输入最后一个字符之后执行搜索之前的时间延迟（以毫秒为单位）。
        searchEnabled: true,
        noDataText: '',//无数据
        placeholder: "请选择",//输入提示
        opened: false,//默认不展开下拉列表
        value: "",
        dataSource: [],
        onValueChanged(data) {

        }
    }

    Render(event) {
        super.Render(event);

        this.#Init();
    }

    #option = {
        value: null,
        onSave: null,
        onClose: null
    }

    /**
     * 设置属性
     *  @param {object} value 
     */
    set option(value) {
        this.#option = { ...this.#option, ...value };
    }

    get value() {
        const items = this.contianer.find('.saveSelectItem');
        this.#option.value = {}
        for (let i = 0; i < items.length; i++) {
            const item = items.eq(i);
            const ins = item.dxSelectBox("instance");
            const key = item.data("savekey");
            const value = ins.option("value");
            this.#option.value[key] = value;
        }
        // 返回操作
        this.#option.value["操作"] = this.$tableInstance.option('selectedItems').map(m => ({
            operationType: m.resource_detail_id,
            operationName: m.detail_name
        }));
        // 是否动态图
        this.#option.value["是否动态图"] = this.eles.dynamicImg.prop("checked");
        // 深度
        this.#option.value["深度"] = this.eles.depth.val();
        // 是否自动扩展
        this.#option.value["是否自动扩展"] = this.eles.autoExpansion.prop("checked");
        // 扩展方向
        this.#option.value["扩展方向"] = this.eles.expansionDirection.val();
        // 自适应大小
        this.#option.value["节点自适应大小"] = this.eles.adaptiveSize.prop("checked");
        return this.#option.value;
    }


    #Init() {
        this.contianer = $(`<div class="modal fade" tabindex="-1" aria-hidden="true">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="zl-modal-header">
                        配置属性
                    </div>
                    <div class="zl-modal-body">
                        <div class="zl-modal-forms">
                           <div class="zl-overlay">
                               <div class="zl-qmlist-mark-item">
                                 <label class="zl-modal-label zl-qmlist-mark-label">图形类型</label>
                                 <div class="graphicType saveSelectItem" data-savekey="图形类型"></div>
                              </div>
                              <div id="eleTypeList"></div>
                              <div class="zl-operation-list">
                                 <div class="zl-qmlist-mark-item">
                                     <label class="zl-modal-label zl-qmlist-mark-label">操作</label>
                                     <div class="zl-operation-height" data-savekey="操作">
                                        <div class="operationEle"></div>
                                     </div>
                                 </div>                        
                              </div>
                              <div class="zl-updates-list">
                                  <div class="zl-updates-item">
                                    <label class="zl-modal-label zl-updates-label">节点自适应大小</label>
                                    <div class="zl-updates-height">
                                        <input type="checkbox" class="zl-updates-checkbox adaptive_size">
                                     </div>
                                  </div>   
                                  <div class="zl-updates-item">
                                    <label class="zl-modal-label zl-updates-label">是否动态图</label>
                                    <div class="zl-updates-height">
                                        <input type="checkbox" class="zl-updates-checkbox dynamic_img">
                                     </div>
                                  </div>   
                                  <div class="zl-updates-is" style="display:none;">
                                      <div class="zl-updates-item">
                                        <label class="zl-modal-label zl-updates-label">深度</label>
                                        <div class="zl-updates-height">
                                            <input type="text" class="zl-updates-input depth" value="3">
                                         </div>
                                      </div>   
                                      <div class="zl-updates-item">
                                        <label class="zl-modal-label zl-updates-label">自动扩展</label>
                                        <div class="zl-updates-height">
                                            <input type="checkbox" class="zl-updates-checkbox auto_expansion" checked>
                                         </div>
                                      </div>   
                                      <div class="zl-updates-item">
                                        <label class="zl-modal-label zl-updates-label">扩展方向</label>
                                        <div class="zl-updates-height">
                                            <select class="zl-updates-input expansion_direction">
                                                <option value="双向">双向</option>
                                                <option value="单向向下">单向向下</option>
                                                <option value="单向向上">单向向上</option>
                                            </select>
                                         </div>
                                      </div>   
                                  </div>
                              </div>
                           </div>
                        </div>
                    </div>
                    <div class="zl-modal-footer">
                        <button type="button" class="zl-btn zl-modal-save zl-primary">保存</button>
                        <button type="button" class="zl-btn zl-modal-cancel">取消</button>
                    </div>
                </div>
            </div>
        </div>`);
        this.eles.graphicTypeEle = this.contianer.find(".graphicType");
        this.eles.eleTypeListEle = this.contianer.find("#eleTypeList");
        this.eles.operationEle = this.contianer.find(".operationEle");
        this.eles.expensionContainer = this.contianer.find('.zl-updates-is');
        this.eles.dynamicImg = this.contianer.find('.dynamic_img');
        this.eles.depth = this.contianer.find('.depth');
        this.eles.autoExpansion = this.contianer.find('.auto_expansion');
        this.eles.expansionDirection = this.contianer.find('.expansion_direction')
        this.eles.adaptiveSize = this.contianer.find(".adaptive_size");

        const saveEvent = (e) => {
            this.onSave(this.value);
            this.Close();
        }

        const closeEvent = (e) => {
            this.onClose();
            this.Close();
        }

        this.contianer.find(".zl-modal-save").on("click", saveEvent);
        this.contianer.find(".zl-modal-cancel").on("click", closeEvent);

        this.contianer.on("hide.bs.modal", (e) => {
            this.remove();
        })
    }

    onSave(value) {
        if (typeof this.#option.onSave === 'function') {
            this.#option.onSave(value);
        }
    }

    onClose() {
        if (typeof this.#option.onClose === 'function') {
            this.#option.onClose();
        }
    }

    #InitDom() {
        this.LoadGraphicType();
        this.LoadOperation();
        this.#LoadExtension();
    }
    #LoadExtension() {
        let isDynamicImg = this.#option.value["是否动态图"];
        let isAdaptiveSize = this.#option.value["节点自适应大小"];
        this.eles.dynamicImg.prop('checked', isDynamicImg === true);
        this.eles.adaptiveSize.prop('checked', isAdaptiveSize === true);

        if (isDynamicImg === true) {
            let isAutoExpansion = this.#option.value["是否自动扩展"];
            let isExpansionDirection = this.#option.value["扩展方向"];
            let depth = this.#option.value["深度"] || 3;
            this.eles.autoExpansion.prop('checked', isAutoExpansion === true);
            this.eles.expansionDirection.val(isExpansionDirection);
            this.eles.depth.val(depth);
        }

        const controllExpension = () => {
            let isShow = this.eles.dynamicImg.prop('checked');
            if (isShow) {
                this.eles.expensionContainer.show();
            } else {
                this.eles.expensionContainer.hide();
            }
        }

        controllExpension.call(this);

        // 是否动态图
        this.eles.dynamicImg.on("change", () => {
            controllExpension.call(this);
        })
    }

    /**加载图形类型资源 */
    LoadGraphicType() {
        const graphicData = ChartsApi.GetGraphicTypeData();
        const saveKey = $(this.eles.graphicTypeEle).data('savekey');
        const value = this.#option.value[saveKey];
        const rowChange = (id) => {
            const eleData = ChartsApi.GetElementTypeData(id, true);
            this.LoadElementTypeList(this.eles.eleTypeListEle, eleData);
        }
        this.instances.graphicTypeEleInstance = $(this.eles.graphicTypeEle).dxSelectBox({
            ...this.dxDefaultConfig,
            displayExpr: 'detail_name',
            valueExpr: 'resource_detail_id',
            value,
            //disabled: value != null,
            dataSource: new DevExpress.data.DataSource({
                store: {
                    type: "array",
                    key: "resource_detail_id",
                    data: graphicData,
                    name: "detail_name",
                }
            }),
            onValueChanged: (data) => {
                rowChange(data.value)
            }
        }).dxSelectBox("instance");
        const selectRow = graphicData.find(m => m.resource_detail_id === value);
        if (selectRow) {
            rowChange(selectRow.resource_detail_id)
        }
    }

    /**
     * 这是二级
     * @param {*} contianer 
     * @param {*} data 
     */
    LoadElementTypeList(contianer, data) {
        contianer.html('');
        for (const item of data) {
            const name = item["0ea3a5d7-75e7-4aa4-936a-1123d624cc59_Name"];
            const typeId = item["b759c2a5-19c7-45ce-9375-e17467eab61f"];
            const nodeId = item["0ea3a5d7-75e7-4aa4-936a-1123d624cc59"];
            const isStructure = item["6fbf1ea5-6ffd-4a04-b23a-c8c35bd4a223"] === "True";
            let rigthCodeData = ChartsApi.GetRigthCodeData(nodeId);
            rigthCodeData = rigthCodeData.filter(m => m["61c17fe8-d4ba-47ca-8ed4-710c30c6b341"] === '设计态');
            if (isStructure) {
                let detailData = ChartsApi.GetStructureList(typeId);
                const html = $(`<div class="structureList"></div>`);
                contianer.append(html);
                this.LoadPropList(html, rigthCodeData, {
                    valueExpr: 'resource_detail_id',
                    displayExpr: 'detail_name',
                    //disabled: value != null,
                    dataSource: detailData
                })
            }
            else {
                const html = $(`<div class="zl-qmlist-mark-item">
                    <label class="zl-modal-label zl-qmlist-mark-label">${name}</label>
                    <div class="eleTypeItem saveSelectItem" data-savekey="${name}"></div>
                    <div class="eleTypePropList"></div>
                 </div>`)
                contianer.append(html);
                let detailData = ChartsApi.GetDetailData(typeId);
                const eleTypeItemEle = html.find(`.eleTypeItem`);
                const propListEle = html.find('.eleTypePropList');
                const saveKey = $(eleTypeItemEle).data('savekey');
                const value = this.#option.value[saveKey];
                const rowChange = (id) => {
                    // const row = detailData.find(m => m.resource_detail_id === data.value);
                    const view = ChartsApi.GetAllViewData(id);
                    const viewColumns = view.view_columns ?? [];
                    this.LoadPropList(propListEle, rigthCodeData, {
                        displayExpr: 'column_display_name',
                        valueExpr: 'owner_resource_type_rel_id',
                        value,
                        //disabled: value != null,
                        dataSource: [
                            {
                                "owner_resource_type_rel_id": 'resource_detail_id',
                                "column_display_name": '资源明细ID'
                            },
                            ...viewColumns
                        ]
                    })
                }
                $(eleTypeItemEle).dxSelectBox({
                    ...this.dxDefaultConfig,
                    displayExpr: 'detail_name',
                    valueExpr: 'resource_detail_id',
                    value,
                    //disabled: value != null,
                    dataSource: new DevExpress.data.DataSource({
                        store: {
                            type: "array",
                            key: "resource_detail_id",
                            data: detailData,
                            name: "detail_name",
                        }
                    }),
                    onValueChanged: (data) => {
                        rowChange(data.value)
                    }
                }).dxSelectBox("instance");
                const selectRow = detailData.find(m => m.resource_detail_id === value);
                if (selectRow) {
                    rowChange(selectRow.resource_detail_id)
                }
            }

        }
    }

    /**
     * 三级
     */
    LoadPropList(contianer, data, { displayExpr, valueExpr, dataSource }) {
        contianer.html('');
        for (const item of data) {
            const name = item.detail_name;
            const html = $(`<div class="zl-qmlist-mark-item">
                                 <label class="zl-modal-label zl-qmlist-mark-label">${name}</label>
                                 <div class="propItem saveSelectItem" data-savekey="${name}"></div>
                              </div>`)
            contianer.append(html);
            const propItemEle = html.find(`.propItem`);
            const saveKey = $(propItemEle).data('savekey');
            const value = this.#option.value[saveKey];
            $(propItemEle).dxSelectBox({
                ...this.dxDefaultConfig,
                displayExpr: displayExpr,
                valueExpr: valueExpr,
                value,
                dataSource: new DevExpress.data.DataSource({
                    store: {
                        type: "array",
                        key: valueExpr,
                        data: dataSource,
                        name: displayExpr,
                    }
                }),
                onValueChanged: (data) => {
                }
            }).dxSelectBox("instance");

        }
    }


    LoadOperation() {
        const operationData = ChartsApi.GetOperation();
        const container = this.eles.operationEle;
        const saveKey = $(container).parent().data('savekey');
        let value = [];
        if (this.#option.value[saveKey]) {
            if (Array.isArray(this.#option.value[saveKey])) {
                value = this.#option.value[saveKey].map(m => m.operationType);
            }
            else {
                value = this.#option.value[saveKey]?.split(",");
            }
        }
        this.$tableInstance = $(container).dxTagBox({
            ...this.dxDefaultConfig,
            displayExpr: "detail_name",
            valueExpr: "resource_detail_id",
            value,
            dataSource: new DevExpress.data.DataSource({
                store: {
                    type: "array",
                    key: "resource_detail_id",
                    data: operationData,
                    name: "detail_name",
                }
            }),
            onValueChanged: (data) => {
            }
        }).dxTagBox("instance");
    }



    Open() {
        this.contianer.modal("show");
        this.#InitDom();
    }

    Close() {
        this.contianer.modal("hide");
    }


    static {
        //自动注册，必须放在类的最后
        zlHtmlElement.zlCustomRegister('zl-charts-prop', zlChartProp);
    }

}
//zlHtmlElement.zlCustomRegister('zl-charts-prop', zlChartProp);

export class zlChartsSingleProp extends zlHrsHtmlComponent {

    constructor() {
        super();
    }

    eles = {
        graphicTypeEle: null,
        eleTypeListEle: null
    }

    instances = {
        graphicTypeEleInstance: null,
    }

    dxDefaultConfig = {
        showClearButton: true,
        displayExpr: 'name',
        valueExpr: 'id',
        searchTimeout: 400,//指定在输入最后一个字符之后执行搜索之前的时间延迟（以毫秒为单位）。
        searchEnabled: true,
        noDataText: '',//无数据
        placeholder: "请选择",//输入提示
        opened: false,//默认不展开下拉列表
        value: "",
        dataSource: [],
        onValueChanged(data) {

        }
    }

    Render(event) {
        super.Render(event);

        this.#Init();
    }

    #option = {
        value: null,
        onSave: null,
        onClose: null
    }

    /**
     * 设置属性
     *  @param {object} value 
     */
    set option(value) {
        this.#option = { ...this.#option, ...value };
    }

    get value() {
        const items = this.contianer.find('.saveSelectItem');
        this.#option.value = {}
        for (let i = 0; i < items.length; i++) {
            const item = items.eq(i);
            const ins = item.dxSelectBox("instance");
            const key = item.data("savekey");
            const value = ins.option("value");
            this.#option.value[key] = value;
        }
        // 返回操作
        this.#option.value["操作"] = this.$tableInstance.option('selectedItems');
        return this.#option.value;
    }


    #Init() {
        this.contianer = $(`<div class="zl-modal-forms">
                           <div class="zl-overlay">
                               <div class="zl-qmlist-mark-item">
                                 <label class="zl-modal-label zl-qmlist-mark-label">图形类型</label>
                                 <div class="graphicType saveSelectItem" data-savekey="图形类型"></div>
                              </div>
                              <div id="eleTypeList"></div>
                              <div>
                                 <div class="zl-qmlist-mark-item">
                                     <label class="zl-modal-label zl-qmlist-mark-label">操作</label>
                                     <div class="zl-operation-heights" data-savekey="操作">
                                        <div class="operationEle"></div>
                                     </div>
                                 </div>
                              </div>
                           </div>
                           <div class="zl-charts-page-btn">
                               <button class="zl-btn zl-primary save">开始</button>
                           </div>
                        </div>`);
        this.eles.graphicTypeEle = this.contianer.find(".graphicType");
        this.eles.eleTypeListEle = this.contianer.find("#eleTypeList");
        this.eles.operationEle = this.contianer.find(".operationEle");
        this.eles.saveEle = this.contianer.find('.save');
        this.eles.saveEle.on('click', () => {
            typeof this.#option.onSave === 'function' && this.#option.onSave(this.value);
        })
        this.append(this.contianer[0])
    }

    InitDom() {
        this.LoadGraphicType();
        this.LoadOperation();
    }

    /**加载图形类型资源 */
    LoadGraphicType() {
        const graphicData = ChartsApi.GetGraphicTypeData();
        const saveKey = $(this.eles.graphicTypeEle).data('savekey');
        const value = this.#option.value[saveKey];
        const rowChange = (id) => {
            const eleData = ChartsApi.GetElementTypeData(id, true);
            this.LoadElementTypeList(this.eles.eleTypeListEle, eleData);
        }
        this.instances.graphicTypeEleInstance = $(this.eles.graphicTypeEle).dxSelectBox({
            ...this.dxDefaultConfig,
            displayExpr: 'detail_name',
            valueExpr: 'resource_detail_id',
            value,
            disabled: value != null,
            dataSource: new DevExpress.data.DataSource({
                store: {
                    type: "array",
                    key: "resource_detail_id",
                    data: graphicData,
                    name: "detail_name",
                }
            }),
            onValueChanged: (data) => {
                rowChange(data.value)
            }
        }).dxSelectBox("instance");
        const selectRow = graphicData.find(m => m.resource_detail_id === value);
        if (selectRow) {
            rowChange(selectRow.resource_detail_id)
        }
    }

    /**
     * 这是二级
     * @param {*} contianer 
     * @param {*} data 
     */
    LoadElementTypeList(contianer, data) {
        contianer.html('');
        for (const item of data) {
            const name = item["0ea3a5d7-75e7-4aa4-936a-1123d624cc59_Name"];
            const typeId = item["b759c2a5-19c7-45ce-9375-e17467eab61f"];
            const nodeId = item["0ea3a5d7-75e7-4aa4-936a-1123d624cc59"];
            const isStructure = item["6fbf1ea5-6ffd-4a04-b23a-c8c35bd4a223"] === "True";
            let rigthCodeData = ChartsApi.GetRigthCodeData(nodeId);
            rigthCodeData = rigthCodeData.filter(m => m["61c17fe8-d4ba-47ca-8ed4-710c30c6b341"] === '设计态');
            if (isStructure) {
                let detailData = ChartsApi.GetStructureList(typeId);
                const html = $(`<div class="structureList"></div>`);
                contianer.append(html);
                this.LoadPropList(html, rigthCodeData, {
                    valueExpr: 'resource_detail_id',
                    displayExpr: 'detail_name',
                    disabled: value != null,
                    dataSource: detailData
                })
            }
            else {
                const html = $(`<div class="zl-qmlist-mark-item">
                    <label class="zl-modal-label zl-qmlist-mark-label">${name}</label>
                    <div class="eleTypeItem saveSelectItem" data-savekey="${name}"></div>
                    <div class="eleTypePropList"></div>
                 </div>`)
                contianer.append(html);
                let detailData = ChartsApi.GetDetailData(typeId);
                const eleTypeItemEle = html.find(`.eleTypeItem`);
                const propListEle = html.find('.eleTypePropList');
                const saveKey = $(eleTypeItemEle).data('savekey');
                let value = null;
                try {
                    let { 节点 } = this.#option.value;
                    value = JSON.parse(节点).find(item => item.name == saveKey).value;
                } catch (e) {
                    value = null;
                }
                const rowChange = (id) => {
                    // const row = detailData.find(m => m.resource_detail_id === data.value);
                    const view = ChartsApi.GetAllViewData(id);
                    const viewColumns = view.view_columns ?? [];
                    this.LoadPropList(propListEle, rigthCodeData, {
                        displayExpr: 'column_display_name',
                        valueExpr: 'owner_resource_type_rel_id',
                        value,
                        disabled: value != null,
                        dataSource: [
                            {
                                "owner_resource_type_rel_id": 'resource_detail_id',
                                "column_display_name": '资源明细ID'
                            },
                            ...viewColumns
                        ]
                    })
                }
                $(eleTypeItemEle).dxSelectBox({
                    ...this.dxDefaultConfig,
                    displayExpr: 'detail_name',
                    valueExpr: 'resource_detail_id',
                    value,
                    disabled: value != null,
                    dataSource: new DevExpress.data.DataSource({
                        store: {
                            type: "array",
                            key: "resource_detail_id",
                            data: detailData,
                            name: "detail_name",
                        }
                    }),
                    onValueChanged: (data) => {
                        rowChange(data.value)
                    }
                }).dxSelectBox("instance");
                const selectRow = detailData.find(m => m.resource_detail_id === value);
                if (selectRow) {
                    rowChange(selectRow.resource_detail_id)
                }
            }

        }
    }

    /**
     * 三级
     */
    LoadPropList(contianer, data, { displayExpr, valueExpr, dataSource }) {
        contianer.html('');
        for (const item of data) {
            const name = item.detail_name;
            const html = $(`<div class="zl-qmlist-mark-item">
                                 <label class="zl-modal-label zl-qmlist-mark-label">${name}</label>
                                 <div class="propItem saveSelectItem" data-savekey="${name}"></div>
                              </div>`)
            contianer.append(html);
            const propItemEle = html.find(`.propItem`);
            const saveKey = $(propItemEle).data('savekey');
            const value = this.#option.value[saveKey];
            $(propItemEle).dxSelectBox({
                ...this.dxDefaultConfig,
                displayExpr: displayExpr,
                valueExpr: valueExpr,
                value,
                dataSource: new DevExpress.data.DataSource({
                    store: {
                        type: "array",
                        key: valueExpr,
                        data: dataSource,
                        name: displayExpr,
                    }
                }),
                onValueChanged: (data) => {
                }
            }).dxSelectBox("instance");

        }
    }


    LoadOperation() {
        const operationData = ChartsApi.GetOperation();
        const container = this.eles.operationEle;
        const saveKey = $(container).parent().data('savekey');
        let value = [];
        if (this.#option.value[saveKey]) {
            if (Array.isArray(this.#option.value[saveKey])) {
                value = this.#option.value[saveKey].map(m => m.operationType);
            }
            else {
                value = this.#option.value[saveKey]?.split(",");
            }
        }
        this.$tableInstance = $(container).dxTagBox({
            ...this.dxDefaultConfig,
            displayExpr: "detail_name",
            valueExpr: "resource_detail_id",
            value,
            dataSource: new DevExpress.data.DataSource({
                store: {
                    type: "array",
                    key: "resource_detail_id",
                    data: operationData,
                    name: "detail_name",
                }
            }),
            onValueChanged: (data) => {
            }
        }).dxTagBox("instance");
    }


    static {
        //自动注册，必须放在类的最后
        zlHtmlElement.zlCustomRegister('zl-charts-single-prop', zlChartsSingleProp);
    }
}
//zlHtmlElement.zlCustomRegister('zl-charts-single-prop', zlChartsSingleProp);
