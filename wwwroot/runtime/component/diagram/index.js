// import { ViewDisplayComponent } from "/runtime/component/baseComponent.js?v=[import-ver]";
import { BaseComponent, HtmlComponent } from "/runtime/component/baseComponent.js?v=[import-ver]";
import { dgGenerateCode } from "/runtime/component/diagram/dgGenerateCode.js?v=[import-ver]";
export class Diagram extends HtmlComponent {
    LinkType = 1;//联动类型 0-不支持，1-双向支持，2-发起，3-接受

    //配置组件的基本依赖
    static baseDependencies = [
        "/runtime/component/diagram/index.css?v=[import-ver]"
    ];
    //配置组件进入设计状态使的依赖
    static designDependencies = [];


    /**默认属性 */
    static _propertiesDefault = {};

    static _propertiesDesInfo = [
        {
            name: "服务端流程",
            alias: "服务端流程",
            editType: {
                name: "布尔"
            },
            defaultValue: false,
            group: "基本",
            tips: "当勾选后，组件配置的为服务端执行流程，否则为前端操作过程流程",
            hide: false,
        }
    ];


    constructor(options) {
        super(options);
    }

    #urlParams;
    #diagram;
    #publicProperty = [];
    #customShapes = [];
    #customShapesSvg = {};//自定义图形定义信息
    #waitSaveShapes = [];
    #customDefines = {};//自定义图形定义信息
    #msgs = [];
    #errTimer = null;
    #resourceOption = [];
    #operateProcessView = {};


    /***
     * 设置参数
     * @param {*} parameter 
     */
    SetParameter(parameter) {
        if (this.#diagram) {
            this.#diagram.dispose();
        }
        this.#urlParams = { ...this.#urlParams, ...parameter }
        this.Container.innerHTML = "";
        if (!this.Container.classList.contains("zl-diagram-container")) this.Container.classList.add("zl-diagram-container");
        this.#Init();
    }

    Dispose() {
        super.Dispose();
        if (this.#diagram) this.#diagram.dispose();
    }

    /**
     * 设计态选择视图变化
     * @param {*} option 
     */
    PropertyChange(modifyProps, sourceProps) {
        super.PropertyChange(modifyProps, sourceProps);
        this.Render();
    }

    /**渲染事件（执行html渲染） */
    Render() {
        super.Render();
    }

    GetCurrentData() {

    }

    /**
     * 获取资源编辑权限
     * @returns {boolean} 返回当前权限状态
     * @description 获取当前对象的权限状态值
     */
    GetPowerState() {
        return this.Resource.ViewInfo.authority_type;
    }

    /**
     * 是否有变更
     * @returns {boolean} 是否有变更
     */
    IsChanged() {
        return this.dataChange || this.propertyChanged;
    }

    /**
     * 初始化
     */
    #Init() {
        //清空数据
        this.#waitSaveShapes = [];
        this.shapeListBtn = null;
        this.#customShapesSvg = {};//自定义图形定义信息
        this.#waitSaveShapes = [];
        this.#customDefines = {};//自定义图形定义信息
        this.#msgs = [];
        this.#errTimer = null;
        this.#resourceOption = [];
        this.#operateProcessView = {};
        this.#publicProperty = [
            {
                group: "基本属性",
                name: "类型",
                editType: "text",
                required: true,
                disabled: true,
                defaultValue: "{typeName}",
            },
            {
                group: "配置属性",
                name: "名称",
                editType: "text",
                required: true,
                disabled: this.#urlParams.isReadOnly,
                defaultValue: "{text}",
            },
            // {
            //     group: "配置属性",
            //     name: "颜色",
            //     editType: "color",
            //     required: false,
            //     disabled: this.#urlParams.isReadOnly,
            //     defaultValue: "rgb(0,0,0)",
            // },
        ]
        this.#customShapes = [
            {
                "category": "控制环节",
                "type": "START",
                "title": "开始",
                "defaultWidth": 0.5,
                "defaultHeight": 0.5,
                "defaultText": "开始",
                "allowEditText": false,
                "allowEditImage": false,
                "allowResize": false,
                "textLeft": 0,
                "textTop": 1,
                "textWidth": 1,
                "textHeight": 0.5,
                "backgroundImageUrl": "/runtime/component/diagram/icons/start.svg",
                "minConnectIn": undefined, //最小连入数
                "minConnectOut": 1, //最小连出数
                "maxConnectIn": 0, //最大连入数
                "maxConnectOut": 1, //最大连出数
                "itemCount": "1-1", //画布上允许拖入的数量
                "property": this.#publicProperty
            },
            {
                "category": "控制环节",
                "type": "END",
                "title": "结束",
                "defaultWidth": 0.5,
                "defaultHeight": 0.5,
                "defaultText": "结束",
                "allowEditText": false,
                "allowEditImage": false,
                "allowResize": false,
                "textLeft": 0,
                "textTop": 1,
                "textWidth": 1,
                "textHeight": 0.5,
                "backgroundImageUrl": "/runtime/component/diagram/icons/end.svg",
                "minConnectIn": 1, //最小连入数
                "minConnectOut": undefined, //最小连出数
                "maxConnectIn": undefined, //最大连入数
                "maxConnectOut": 0, //最大连出数
                "itemCount": undefined, //画布上允许拖入的数量
                "property": [...this.#publicProperty, {
                    group: "配置属性",
                    name: "返回值",
                    editType: "text",
                    required: false,
                    disabled: this.#urlParams.isReadOnly,
                    defaultValue: "",
                }]
            },
            {
                "category": "控制环节",
                "type": "BREAK",
                "title": "退出",
                "defaultWidth": 0.5,
                "defaultHeight": 0.5,
                "defaultText": "退出",
                "allowEditText": false,
                "allowEditImage": false,
                "allowResize": false,
                "textLeft": 0,
                "textTop": 1,
                "textWidth": 1,
                "textHeight": 0.5,
                "backgroundImageUrl": "/runtime/component/diagram/icons/exit.svg",
                "minConnectIn": 1, //最小连入数
                "minConnectOut": undefined, //最小连出数
                "maxConnectIn": undefined, //最大连入数
                "maxConnectOut": 0, //最大连出数
                "itemCount": undefined, //画布上允许拖入的数量
                "property": [...this.#publicProperty, {
                    group: "配置属性",
                    name: "返回值",
                    editType: "text",
                    required: false,
                    disabled: this.#urlParams.isReadOnly,
                    defaultValue: "",
                }]
            },
            {
                "category": "控制环节",
                "type": "LOOP",
                "title": "循环",
                "defaultWidth": 3.5,
                "defaultHeight": 2.5,
                "defaultText": "循环",
                "allowEditText": false,
                "allowEditImage": false,
                "allowResize": true,
                "textLeft": 0,
                "textTop": 1,
                "textWidth": 1,
                "textHeight": 0.5,
                "baseType": "verticalContainer",
                "backgroundImageUrl": "/runtime/component/diagram/icons/loop.svg",
                "minConnectIn": 1, //最小连入数
                "minConnectOut": 1, //最小连出数
                "maxConnectIn": undefined, //最大连入数
                "maxConnectOut": undefined, //最大连出数
                "itemCount": undefined, //画布上允许拖入的数量
                "property": [...this.#publicProperty, ...[
                    {
                        group: "配置属性",
                        name: "来源",
                        editType: "text",
                        required: true,
                        disabled: this.#urlParams.isReadOnly,
                        defaultValue: "",
                    },
                    {
                        group: "配置属性",
                        name: "过滤内容",
                        editType: "text",
                        required: false,
                        disabled: this.#urlParams.isReadOnly,
                        defaultValue: "",
                    },
                    {
                        group: "配置属性",
                        name: "值",
                        editType: "text",
                        required: true,
                        disabled: this.#urlParams.isReadOnly,
                        defaultValue: "",
                    },
                    // {
                    //     group: "配置属性",
                    //     name: "循环次数",
                    //     editType: "number",
                    //     required: false,
                    //     disabled: false,
                    //     defaultValue: "",
                    // },
                    // {
                    //     group: "配置属性",
                    //     name: "最大并行数",
                    //     editType: "number",
                    //     required: false,
                    //     disabled: false,
                    //     defaultValue: "",
                    // },
                    // {
                    //     group: "配置属性",
                    //     name: "最大循环次数",
                    //     editType: "number",
                    //     required: false,
                    //     disabled: false,
                    //     defaultValue: "",
                    // },
                    // {
                    //     group: "配置属性",
                    //     name: "异常是否跳过",
                    //     editType: "checkbox",
                    //     required: false,
                    //     disabled: false,
                    //     defaultValue: "",
                    // },
                    {
                        group: "配置属性",
                        name: "返回值",
                        editType: "text",
                        required: false,
                        disabled: this.#urlParams.isReadOnly,
                        defaultValue: "result",
                    }
                ]]
            },
            {
                "category": "控制环节",
                "type": "MULTIPLECONDITION",
                "title": "多条件",
                "defaultWidth": 0.5,
                "defaultHeight": 0.5,
                "defaultText": "多条件",
                "allowEditText": false,
                "allowEditImage": false,
                "allowResize": false,
                "textLeft": 0,
                "textTop": 1,
                "textWidth": 1,
                "textHeight": 0.5,
                "backgroundImageUrl": "/runtime/component/diagram/icons/mult_condition.svg",
                "minConnectIn": 1, //最小连入数
                "minConnectOut": 2, //最小连出数
                "maxConnectIn": undefined, //最大连入数
                "maxConnectOut": undefined, //最大连出数
                "itemCount": undefined, //画布上允许拖入的数量
                "property": [...this.#publicProperty, ...[
                    {
                        group: "配置属性",
                        name: "条件表达式",
                        editType: "code",
                        required: false,
                        disabled: this.#urlParams.isReadOnly,
                        defaultValue: "",
                    },
                    {
                        group: "配置属性",
                        name: "逻辑分支",
                        editType: "custom",
                        required: false,
                        disabled: this.#urlParams.isReadOnly,
                        defaultValue: "",
                        template: function (_this, container, propertyDataList) {
                            container.classList.add("zl-diagram-property-branch-table-container");
                            const btnAddBranch = document.createElement('div');
                            btnAddBranch.classList.add("zl-diagram-property-add-branch-btn");
                            btnAddBranch.innerHTML = "+添加分支";
                            container.appendChild(btnAddBranch);

                            const deleteBtnIcon = `<svg t="1765437486767" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="10957" width="16" height="16"><path d="M519.620465 0c-103.924093 0-188.511256 82.467721-192.083349 185.820279H85.015814A48.91386 48.91386 0 0 0 36.101953 234.686512a48.91386 48.91386 0 0 0 48.913861 48.866232h54.010046V831.345116c0 102.852465 69.822512 186.844279 155.909954 186.844279h439.200744c86.087442 0 155.909953-83.491721 155.909954-186.844279V284.100465h48.91386a48.91386 48.91386 0 0 0 48.913861-48.890046 48.91386 48.91386 0 0 0-48.913861-48.866233h-227.756651A191.559442 191.559442 0 0 0 519.620465 0z m-107.234232 177.080558c3.548279-49.771163 46.627721-88.540279 99.851907-88.540279 53.224186 0 96.327442 38.745302 99.351813 88.540279h-199.20372z m-111.997024 752.044651c-30.981953 0-65.083535-39.15014-65.083535-95.041488V287.744h575.488v546.839814c0 55.915163-34.077767 95.041488-65.059721 95.041488H300.389209v-0.500093z" fill="#D81E06" p-id="10958"></path><path d="M368.116093 796.814884c24.361674 0 44.27014-21.670698 44.27014-48.818605v-278.623256c0-27.147907-19.908465-48.818605-44.27014-48.818604-24.33786 0-44.27014 21.670698-44.27014 48.818604v278.623256c0 27.147907 19.360744 48.818605 44.293954 48.818605z m154.933581 0c24.361674 0 44.293953-21.670698 44.293954-48.818605v-278.623256c0-27.147907-19.932279-48.818605-44.293954-48.818604-24.33786 0-44.27014 21.670698-44.270139 48.818604v278.623256c0 27.147907 19.932279 48.818605 44.293953 48.818605z m132.810419 0c24.33786 0 44.27014-21.670698 44.27014-48.818605v-278.623256c0-27.147907-19.932279-48.818605-44.27014-48.818604s-44.27014 21.670698-44.27014 48.818604v278.623256c0 27.147907 19.360744 48.818605 44.27014 48.818605z" fill="#D81E06" p-id="10959"></path></svg>`;

                            /**
                             * 获取当前形状的所有连接
                             */
                            function GetThisShapeConnections(select, value) {
                                const saveData = _this.#diagram.export();
                                let saveJson = JSON.parse(saveData);
                                const connectors = saveJson.connectors;
                                const thisShapeConnections = connectors.filter((item) => item.beginItemKey === _this.waitSaveItem.itemId);
                                let option = "";
                                thisShapeConnections.forEach(connection => {
                                    let nextItemId = "";
                                    const nextShape = _this.#waitSaveShapes.find(m => m.itemId === connection.endItemKey);
                                    if (nextShape) {
                                        nextItemId = nextShape.id;
                                    }
                                    let optionValue = Object.values(connection.texts)[0];
                                    option += `<option value="${connection.key}" nextId="${nextItemId}">${optionValue}</option>`;
                                });
                                select.innerHTML = option;
                                select.value = value;
                            }

                            /**
                             * 新增分支
                             * @param {*} data 
                             */
                            function AddOneBranch(data, isDefault) {
                                const branchRow = document.createElement('div');
                                branchRow.classList.add("zl-diagram-property-branch-row");
                                let html = ` <hrs-input type="text" class="zl-diagram-property-branch-label" value="${isDefault ? "默认" : data.name ?? ""}" placeholder="条件" ${isDefault ? "disabled" : ""}></hrs-input>
                                <select type="text" class="zl-diagram-property-branch-value" nextId="${data.nextId ?? ""}"></select>`;
                                if (!isDefault) {
                                    html += `
                                    <button type="button" class="zl-diagram-property-branch-delete-btn">${deleteBtnIcon}</button>
                                    `;
                                }
                                branchRow.innerHTML = html;
                                container.appendChild(branchRow);
                                const label = branchRow.querySelector(".zl-diagram-property-branch-label");
                                const select = branchRow.querySelector(".zl-diagram-property-branch-value");
                                label.input = () => {
                                    _this.propertyChanged = true;
                                }
                                select.onclick = () => {
                                    GetThisShapeConnections(select, select.value);
                                }
                                select.onchange = () => {
                                    _this.propertyChanged = true;
                                    // const selectOption = select.options[select.selectedIndex];
                                    // if (selectOption) {
                                    //     select.setAttribute("nextId", selectOption.getAttribute("nextId"));
                                    // }
                                }
                                GetThisShapeConnections(select, data.value);
                                if (data.value) {
                                    select.value = data.value;
                                }


                                //删除分支
                                if (!isDefault) {
                                    const deleteBtn = branchRow.querySelector(".zl-diagram-property-branch-delete-btn");
                                    deleteBtn.onclick = () => {
                                        DeleteBranch(branchRow);
                                        _this.propertyChanged = true;
                                    }
                                }
                            }

                            //还原数据
                            const propertyData = propertyDataList.find(item => item.name === "逻辑分支");
                            if (propertyData) {
                                if (propertyData.value && propertyData.value.length > 0) {
                                    (propertyData.value).forEach(oneData => {
                                        AddOneBranch({
                                            name: oneData.name,
                                            value: oneData.data_id,
                                        }, false);
                                    });
                                } else {
                                    //添加一个默认分支
                                    AddOneBranch({
                                        name: "",
                                        value: "",
                                    }, true);
                                }
                            }


                            /**
                             * 删除分支
                             * @param {*} branchRow 
                             */
                            function DeleteBranch(branchRow) {
                                branchRow.remove();
                            }

                            //新增分支
                            btnAddBranch.onclick = () => {
                                AddOneBranch({
                                    name: "",
                                    value: "",
                                });
                            }
                        }
                    }
                ]]
            },
            {
                "category": "控制环节",
                "type": "CONDITION",
                "title": "条件判断",
                "defaultWidth": 0.5,
                "defaultHeight": 0.5,
                "defaultText": "条件判断",
                "allowEditText": false,
                "allowEditImage": false,
                "allowResize": false,
                "textLeft": 0,
                "textTop": 1,
                "textWidth": 1,
                "textHeight": 0.5,
                "backgroundImageUrl": "/runtime/component/diagram/icons/condition.svg",
                "minConnectIn": 1, //最小连入数
                "minConnectOut": 1, //最小连出数
                "maxConnectIn": undefined, //最大连入数
                "maxConnectOut": undefined, //最大连出数
                "itemCount": undefined, //画布上允许拖入的数量
                "property": [...this.#publicProperty, ...[
                    {
                        group: "配置属性",
                        name: "条件表达式",
                        editType: "code",
                        required: false,
                        disabled: this.#urlParams.isReadOnly,
                        defaultValue: "",
                    }
                ]]
            }
        ]

        const isServerDiagram = this.Properties.GetValue("服务端流程");
        if (!isServerDiagram) {
            this.#customShapes.push({
                "category": "操作环节",
                "type": "CUSTOMPROCESS",
                "title": "HRS操作",
                "defaultWidth": 0.5,
                "defaultHeight": 0.5,
                "defaultText": "HRS操作",
                "allowEditText": false,
                "allowEditImage": false,
                "allowResize": false,
                "textLeft": 0,
                "textTop": 1,
                "textWidth": 1,
                "textHeight": 0.5,
                "backgroundImageUrl": "/runtime/component/diagram/icons/call_flow.svg",
                "minConnectIn": 1, //最小连入数
                "minConnectOut": 1, //最小连出数
                "maxConnectIn": undefined, //最大连入数
                "maxConnectOut": undefined, //最大连出数
                "itemCount": undefined, //画布上允许拖入的数量
                "property": [...this.#publicProperty, {
                    group: "配置属性",
                    name: "返回值",
                    editType: "text",
                    required: false,
                    disabled: this.#urlParams.isReadOnly,
                    defaultValue: "result",
                }]
            });
        }

        //图形容器
        this.diagramContainer = document.createElement("div");
        this.diagramContainer.classList.add("zl-diagram-diagram-container");
        this.Container.appendChild(this.diagramContainer);

        //属性容器
        this.propertyContainer = document.createElement("div");
        this.propertyContainer.classList.add("zl-diagram-property-container");
        this.Container.appendChild(this.propertyContainer);

        this.propertyInfoContainer = document.createElement('div');
        this.propertyInfoContainer.classList.add('zl-diagram-property-info-container');
        this.propertyContainer.appendChild(this.propertyInfoContainer);

        this.propertyBtnContainer = document.createElement('div');
        this.propertyBtnContainer.classList.add('zl-diagram-property-btn-container');
        this.propertyContainer.appendChild(this.propertyBtnContainer);

        //保存按钮
        // this.propertyBtnSave = document.createElement('button');
        // this.propertyBtnSave.classList.add('zl-diagram-property-btn');
        // this.propertyBtnSave.classList.add('zl-diagram-property-btn-save');
        // this.propertyBtnSave.innerHTML = '确定';
        // this.propertyBtnContainer.appendChild(this.propertyBtnSave);

        //取消按钮
        // this.propertyBtnCancel = document.createElement('button');
        // this.propertyBtnCancel.classList.add('zl-diagram-property-btn');
        // this.propertyBtnCancel.classList.add('zl-diagram-property-btn-cancel');
        // this.propertyBtnCancel.innerHTML = '重置';
        // this.propertyBtnContainer.appendChild(this.propertyBtnCancel);

        //错误信息提示
        this.errorContainer = document.createElement('div');
        this.errorContainer.classList.add('zl-diagram-error-container');
        this.Container.appendChild(this.errorContainer);

        // this.#CancelProperty();
        this.#GetSvtTextFromUrl();
        this.#GetCustomShapes();
        this.#InitDiagram();
        this.#GetDataFromDb();
        if (!this.#urlParams.isReadOnly)
            this.#OpenPropertyPage(true);
        this.#InitResource();
        this.#ChangeToolBarShapeList();
    }

    #InitResource() {
        //初始化本圈资源及关系
        const resourceResult = this.#GetResourceTypeBySysId();
        if (!resourceResult.Success) return [];
        const resourceData = resourceResult.Data;
        if (!Array.isArray(resourceData) || resourceData.length === 0)
            return [];
        let resourceOption = [];
        resourceData.forEach(item => {
            let obj = {};
            obj["801da9e1-4f3f-4d87-ba40-1d81e8a5ae5b"] = item.resource_name; // 资源与属性的关系_名称
            obj["resource_detail_id"] = item.resource_type_id;
            obj["resource_type_id"] = "7aac8f4c-60de-42a1-ac2a-430d2ae362f3";
            obj["resource_category_id"] = item.resource_category_id; //若为资源关系，则为关系;若为资源，则为当前资源ID
            resourceOption.push(obj);
        });
        this.#resourceOption = resourceOption;

        //初始化操作选择的视图结构
        let viewData = this.#GetResourceViewDataForSetUp(
            "558969dc-4626-4003-a502-0d3d2157fe5f",
        ); //视图操作过程_图形化自定义操作过程选择
        this.#operateProcessView = viewData;
    }

    /**
     * 根据系统ID获取当前系统下的资源类型
     * @param {string} udsCodeId 圈ID
     * @param {string} getUseCircleData 是否获取使用圈数据
     */
    #GetResourceTypeBySysId(udsCodeId = "", getUseCircleData = false) {
        try {
            let ret = hrsGet(
                `/api/FormalResourceType/GetResourceByUdsCodeId?udsCodeId=${udsCodeId}&getUseCircleData=${getUseCircleData}`,
                "",
                { udsCode: this.#urlParams.udscode },
            );
            if (!ret.Success) {
                HrsMsg.ShowError("获取资源明细内容失败：" + ret.Msg);
                return { Success: false, Data: null };
            }
            return { Success: true, Data: ret.Data };
        } catch (error) {
            HrsMsg.ShowError("获取资源明细内容网络异常，请检查网络连接");
            return { Success: false, Data: null };
        }
    }

    /**
     * 根据视图ID获取视图结构数据
     * @param {*} viewId 视图ID
     * @returns
     */
    #GetResourceViewDataForSetUp(viewId) {
        let ret = hrsGet(
            `/api/FormalResourceView/GetResourceViewDataForSetUp?resViewId=${viewId}`,
            "",
            {
                udsCode: this.#urlParams.udscode,
            },
        );
        return ret.Success ? ret.Data : null;
    }

    /**
     * 从URL获取SVG文本
     */
    #GetSvtTextFromUrl() {
        const _this = this;
        this.#customShapes.forEach(shape => {
            $.ajax({
                url: shape.backgroundImageUrl,
                type: "get",
                async: false,//异步
                dataType: "html",
                success: function (data) {
                    _this.#customShapesSvg[shape.type] = data;
                },
                error: function (message) {
                    _this.#ShowMsg("加载图标失败");
                }
            });
        });

    }

    /**
    * 获取自定义形状
    */
    #GetCustomShapes() {
        const isServerDiagram = this.Properties.GetValue("服务端流程");
        let relmatchval;
        if (isServerDiagram)
            relmatchval = "后端,前后端";
        else
            relmatchval = "前端,前后端";

        const dataIn = {
            "resTypeId": "e2a36668-32c1-49cc-ba4c-37a14c728348",
            "viewId": "538f219c-b30a-475e-ad69-076931265f27",
            "row": 0,
            "source": "资源类型",
            "matching": [{
                "relId": "7675eb7b-50ae-42f4-9351-04ac82323d90",
                "compare": "=",
                "val": relmatchval
            }]
        }
        let result = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify(dataIn), '', {
            udsCode: this.#urlParams.udscode
        });
        if (result.Success == false) {
            zlHint.ShowError(`获取自定义节点失败`, `/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId`, SON.stringify(dataIn), new Error(result.Msg));
            return;
        };
        let data = result.Data;
        const 名称 = "85252fdc-878e-41ba-bbee-2a9881bbd7e3";
        const 图标 = "6ce1a730-43a5-4d19-aea1-bbd2082e503a";
        const 连线控制 = "c5e8f3f2-6c3d-4fe8-86bc-deda41f9650d";
        this.#customDefines = {};
        data.forEach(oneData => {
            this.#customDefines[oneData[名称]] = oneData;
            this.#customShapesSvg[oneData[名称]] = oneData[图标];
            const oneShape = {
                "category": "操作环节",
                "type": oneData[名称],
                "title": oneData[名称],
                "defaultWidth": 0.5,
                "defaultHeight": 0.5,
                "defaultText": oneData[名称],
                "allowEditText": false,
                "allowEditImage": false,
                "allowResize": false,
                "textLeft": 0,
                "textTop": 1,
                "textWidth": 1,
                "textHeight": 0.5,
                "backgroundImageUrl": 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(oneData[图标]),
                "property": [...this.#publicProperty, ...[
                    //{
                    //    group: "配置属性",
                    //    name: "返回值",
                    //    editType: "text",
                    //    required: false,
                    //    disabled: this.#urlParams.isReadOnly,
                    //    defaultValue: "result",
                    //},
                    {
                        group: "配置属性",
                        name: "更多属性",
                        editType: "button",
                        required: false,
                        disabled: this.#urlParams.isReadOnly,
                        defaultValue: "",
                    }
                ]]
            }
            if (oneData[连线控制]) {
                let connIn = oneData[连线控制].split("-")[0];
                let connOut = oneData[连线控制].split("-")[1];
                if (connIn === "N") {
                    oneShape.minConnectIn = 1;
                } else if (Number(connIn) === 1) {
                    oneShape.minConnectIn = 1;
                    oneShape.maxConnectIn = 1;
                } else if (Number(connIn) === 0) {
                    oneShape.minConnectIn = 0;
                    oneShape.maxConnectIn = 0;
                }
                if (connOut === "N") {
                    oneShape.minConnectOut = 1;
                } else if (Number(connOut) === 1) {
                    oneShape.minConnectOut = 1;
                    oneShape.maxConnectOut = 1;
                } else if (Number(connOut) === 0) {
                    oneShape.minConnectOut = 0;
                    oneShape.maxConnectOut = 0;
                }
            }
            this.#customShapes.push(oneShape)
        });
    }



    /**
     * 初始化图形
     */
    #InitDiagram() {
        const _this = this;
        const option = {
            "viewUnits": "px",
            "simpleView": true,
            "snapToGrid": true,
            "showGrid": false,
            "readOnly": this.#urlParams.isReadOnly,
            "editing": {
                "allowAddShape": true,
                "allowChangeConnection": true,
                "allowChangeConnectorPoints": true,
                "allowChangeConnectorText": true,
                "allowChangeShapeText": true,
                "allowDeleteConnector": true,
                "allowDeleteShape": true,
                "allowMoveShape": true,
                "allowResizeShape": true
            },
            "contextToolbox": {
                "enabled": false
            },
            "mainToolbar": {
                "visible": !this.#urlParams.isReadOnly,
                "commands": [
                    {
                        "name": "toolbox",
                        "text": "工具框",
                    },
                    // {
                    //     "name": "shaperList",
                    //     "text": "节点列表",
                    //     "icon": `<svg t="1765419857790" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="8594" width="16" height="16"><path d="M0 455.67h146.31v112.66H0z m0 382.53h1024.2v112.66H0z m219.47-382.53h146.32v112.66H219.47z m219.47 0h146.32v112.66H438.94z m219.47 0h146.32v112.66H658.41z m219.48 0h146.31v112.66H877.89zM0 73.14h219.47V185.8H0z m438.94 0h219.47V185.8H438.94z m439 0h146.26V185.8H877.89z" p-id="8595" fill="#2c2c2c"></path></svg>`,
                    //     "items": [
                    //         {
                    //             "name": "shape1",
                    //             "text": "节点1",
                    //         },
                    //         {
                    //             "name": "shape2",
                    //             "text": "节点2",
                    //         }
                    //     ]
                    // },
                    // "separator",
                    // {
                    //     "name": "fontColor",
                    //     "text": "文字颜色",
                    // },
                    // {
                    //     "name": "lineColor",
                    //     "text": "连线颜色",
                    // },
                    {
                        "name": "line",
                        "text": "连线样式",
                        "icon": `<svg t="1765419857790" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="8594" width="16" height="16"><path d="M0 455.67h146.31v112.66H0z m0 382.53h1024.2v112.66H0z m219.47-382.53h146.32v112.66H219.47z m219.47 0h146.32v112.66H438.94z m219.47 0h146.32v112.66H658.41z m219.48 0h146.31v112.66H877.89zM0 73.14h219.47V185.8H0z m438.94 0h219.47V185.8H438.94z m439 0h146.26V185.8H877.89z" p-id="8595" fill="#2c2c2c"></path></svg>`,
                        "items": [
                            {
                                "name": "lineStyle",
                                "text": "连线样式",
                            },
                            {
                                "name": "lineWidth",
                                "text": "连线宽度",
                            },
                            {
                                "name": "connectorLineType",
                                "text": "连线类型",
                            },
                            {
                                "name": "connectorLineStart",
                                "text": "连线起点",
                            },
                            {
                                "name": "connectorLineEnd",
                                "text": "连线终点",
                            }
                        ]
                    },
                    "separator",
                    // "pageColor",
                    // {
                    //     "name": "page",
                    //     "text": "页面设置",
                    //     "icon": "file",
                    //     "items": [
                    //         "pageSize",
                    //         "pageOrientation"
                    //     ]
                    // },
                    // {
                    //     "name": "fullScreen",
                    //     "text": "全屏",
                    // },
                    // "separator",
                    {
                        "name": "delete",
                        "text": "删除",
                    },
                    {
                        "name": "undo",
                        "text": "撤销",
                    },
                    {
                        "name": "redo",
                        "text": "重做",
                    },
                    "separator",
                    {
                        "name": "mouseTools",
                        "text": "鼠标模式",
                        "icon": `<svg t="1765419823982" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="7546" width="16" height="16"><path d="M173.559322 0v964.989831l216.949153-248.189831L546.711864 1024l208.271187-110.210169-147.525424-299.389831h312.40678L173.559322 0z" p-id="7547"></path></svg>`,
                        "disabled": false
                    },
                    {
                        "name": "connectionTools",
                        "text": "连线工具",
                        "icon": "sorted",
                        "disabled": this.#urlParams.isReadOnly
                    },
                    "separator",
                    // {
                    //     "name": "varManage",
                    //     "text": "变量管理",
                    //     "icon": "variable",
                    //     "disabled": this.#urlParams.isReadOnly
                    // },
                    {
                        "name": "verify",
                        "text": "校验",
                        "icon": "checklist",
                        "disabled": this.#urlParams.isReadOnly
                    },
                    {
                        "name": "save",
                        "text": "保存",
                        "icon": "save",
                        "disabled": this.#urlParams.isReadOnly
                    },
                    "separator",
                    // {
                    //     "name": "help",
                    //     "text": "帮助",
                    //     "icon": "menu",
                    //     "location": "after",
                    //     "items": [
                    //         {
                    //             "name": "convertContent",
                    //             "text": "转换流程配置"
                    //         },
                    //         {
                    //             "name": "showShapeText",
                    //             "text": "显示|隐藏环节内容"
                    //         },
                    //         {
                    //             "name": "showSettingJson",
                    //             "text": "查看配置（JSON）"
                    //         },
                    //         {
                    //             "name": "ShowShortcutKey",
                    //             "text": "快捷键"
                    //         }
                    //     ]
                    // },
                    {
                        "name": "openPropertyPage",
                        "text": "显示属性页",
                        "icon": `<svg t="1765422249702" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="9687" width="16" height="16"><path d="M959.951265 779.851421v89.637529H63.580061v-89.637529h896.371204zM959.951265 466.12109v89.63753H377.310392v-89.63753h582.640873zM959.90624 152.405085l0.045025 89.623204H63.580061l1.143033-89.623204H959.90624zM64.126506 376.484583v268.911566l178.727591-134.411269L64.126506 376.484583z" fill="" p-id="9688"></path></svg>`,
                        "location": "after",
                        "disabled": false
                    }
                ]
            },
            "historyToolbar": {
                "visible": false
            },
            "toolbox": {
                "visibility": "auto",//默认展开左侧工具栏
                "width": 200,
                "shapeIconsPerRow": 3,
                "groups": [
                    {
                        "category": "控制环节",
                        "title": "控制环节",
                        "displayMode": "texts",
                        "expanded": true
                    },
                    {
                        "category": "操作环节",
                        "title": "操作环节",
                        "displayMode": "texts",
                        "expanded": true
                    }
                ]
            },
            "viewToolbar": {
                "visible": false,
                "commands": [
                    "zoomLevel",
                    "fullScreen",
                    {
                        "icon": "preferences",
                        "items": [
                            "units",
                            "showGrid",
                            "snapToGrid",
                            "gridSize",
                            "toolbox"
                        ]
                    }
                ]
            },
            "propertiesPanel": {
                "visibility": "disabled",
                "tabs": [
                    {
                        "title": "样式",
                        "groups": [
                            {
                                "title": "Text",
                                "commands": [
                                    "fontName",
                                    "fontSize",
                                    "bold",
                                    "italic",
                                    "underline",
                                    "textAlignLeft",
                                    "textAlignCenter",
                                    "textAlignRight",
                                    "fontColor"
                                ]
                            },
                            {
                                "title": "Object",
                                "commands": [
                                    "lineStyle",
                                    "lineWidth",
                                    "lineColor",
                                    "fillColor"
                                ]
                            },
                            {
                                "title": "连线",
                                "commands": [
                                    "connectorLineType",
                                    "connectorLineStart",
                                    "connectorLineEnd"
                                ]
                            }
                        ]
                    },
                    {
                        "title": "页面",
                        "groups": [
                            {
                                "title": "Page",
                                "commands": [
                                    "pageSize",
                                    "pageOrientation",
                                    "pageColor"
                                ]
                            }
                        ]
                    }
                ]
            },
            "contextMenu": {
                "enabled": true,
                "commands": []
            },
            "defaultItemProperties": {
                "style": {  //默认连线宽度
                    "stroke-width": 1
                }
            },
            "nodes": {},
            "customShapes": this.#customShapes,
            onContentReady: (e) => { // 渲染完成后事件
                $(`div[aria-label='鼠标模式`).addClass("dx-state-disabled");
                _this.#UpdateToolBoxTemplate();
            },
            customShapeTemplate: (item, $container) => {
                _this.#customShapeTemplate(item, $container);
            },
            // customShapeToolboxTemplate: (a, b, c) => {

            // },
            onCustomCommand: (e) => {//工具栏按钮点击事件
                _this.#OnCustomCommand(e);
            },
            onSelectionChanged: (e) => {    //拖动元素到画布时事件
                if (_this.propertyChanged) {
                    if (!_this.#SaveProperty() && _this.selectItem != e.items) {
                        e.component.setSelectedItems(_this.selectItem);
                    }
                    return;
                }
                if (e.items.length === 1 && e.items[0].itemType === "shape") {
                    _this.selectItem = e.items;
                    _this.#CreatePropertyPage(e.items[0]);
                }
            },
            onItemDblClick: (e) => {
                _this.#OnItemDblClick(e.item);
            },
            onRequestEditOperation: (e) => {
                _this.#OnRequestEditOperation(e);
            }
        }
        this.#diagram = $(this.diagramContainer).dxDiagram(option).dxDiagram('instance');
    }

    /**
     * 更新工具栏模板
     */
    #UpdateToolBoxTemplate() {
        let items = this.diagramContainer.querySelectorAll(".toolbox-text-item");
        items.forEach(item => {
            item.classList.add("zl-diagram-toolbox-text-item");
            let type = item.getAttribute("data-tb-type");
            if (type == "SCHEMAMAPPER") {
                item.style.display = "none";
                return;
            }

            this.#customShapes.forEach(shape => {
                if (shape.type == type) {
                    const container = document.createElement('div');
                    container.innerHTML = this.#customShapesSvg[type];
                    const svg = container.querySelector('svg');
                    svg.setAttribute('width', '25');
                    svg.setAttribute('height', '25');
                    item.innerHTML = "";
                    let html = `
                    <span class="zl-diagram-node-icon">${svg.outerHTML}</span>
                    <span class="zl-diagram-node-text">${shape.defaultText}</span>
                    `;
                    item.innerHTML = html;
                }
            });
        });
        const popupDraggable = this.diagramContainer.querySelector(".dx-popup-draggable");
        if (popupDraggable) {
            const accordionWrapper = this.diagramContainer.querySelector(".dx-accordion-wrapper");
            const popupContent = popupDraggable.querySelector(".dx-popup-content");
            if (accordionWrapper && popupContent) {
                const accordionWrapperHeight = accordionWrapper.getBoundingClientRect().height + 45;
                popupDraggable.style.height = accordionWrapperHeight + "px";
                popupDraggable.style.maxHeight = this.diagramContainer.getBoundingClientRect().height - 120 + "px";

                popupContent.style.height = accordionWrapperHeight - 13 + "px";
                popupContent.style.maxHeight = this.diagramContainer.getBoundingClientRect().height - 133 + "px";
            }
        }
    }

    /**
     * 自定义形状模板
     * @param {*} item 自定义形状项
     * @param {*} $container 容器元素
     * @returns 
     */
    #customShapeTemplate(item, $container) {
        if (item.type === "LOOP") return;//循环不处理
        const findCustomShape = this.#customShapes.find(shape => shape.type == item.type);
        if (!findCustomShape) return;
        const svtTxt = this.#customShapesSvg[findCustomShape.type];
        if (!svtTxt) return;

        const container = document.createElement('div');
        container.innerHTML = svtTxt;
        const svg = container.querySelector('svg');
        svg.setAttribute('width', '48');
        svg.setAttribute('height', '48');
        $container.parent().find("img").remove();
        $container.html($(svg));
    }



    /**
     * 自定义命令事件
     * @param {*} e 
     */
    #OnCustomCommand(e) {
        switch (e.name) {
            case "save": // 保存
            case "verify": // 校验
                const saveData = this.#diagram.export();
                let saveJson = JSON.parse(saveData);
                let shapes = saveJson.shapes;
                const connectors = saveJson.connectors;

                //节点校验
                let passCheck = true;
                this.#msgs = [];
                for (let shape of shapes) {
                    const checkResult = this.#DataCheck(shape, "shape", undefined, true, shapes, connectors);
                    if (!checkResult) {
                        passCheck = false;
                    }
                };
                for (let connector of connectors) {
                    const checkResult = this.#DataCheck(connector, "connector", undefined, true, shapes, connectors);
                    if (!checkResult) {
                        passCheck = false;
                    }
                }
                if (passCheck) {
                    //清空提示
                    clearInterval(this.#errTimer);
                    this.#msgs = [];
                    this.#ShowMsgInfo();
                }
                //如果是校验，则不继续执行后续代码
                if (e.name === "verify") {
                    this.#ShowMsg("校验通过", "msg");
                    return;
                }

                let startid;
                const findLoopShapes = shapes.filter(m => m.type == "LOOP");
                const loopChildKeys = [];
                if (findLoopShapes && findLoopShapes.length > 0) {
                    findLoopShapes.forEach(findLoopShape => {
                        loopChildKeys.push(...findLoopShape.childKeys);
                    });
                }
                shapes.forEach(shape => {
                    const findWaitSaveItem = this.#waitSaveShapes.find(item => item.itemId == shape.key);
                    if (findWaitSaveItem) {
                        shape.id = findWaitSaveItem.id;
                        shape.text = findWaitSaveItem.text;
                        shape.property = findWaitSaveItem.property;
                    }
                    if (shape.type == "START") {
                        //不能是循环中的开始节点
                        if (!loopChildKeys.includes(shape.key)) {
                            startid = shape.id;
                        }
                    }
                });
                connectors.forEach(connector => {
                    const beginShapes = shapes.find(m => m.key == connector.beginItemKey);
                    const endShapes = shapes.find(m => m.key == connector.endItemKey);
                    if (beginShapes && endShapes) {
                        if (beginShapes.type === "CONDITION") {
                            //条件判断节点需要添加“真”“假”两个分支
                            if (JSON.stringify(connector.texts).indexOf("真") > -1) {
                                beginShapes.nextTrueId = endShapes.id;
                            } else if (JSON.stringify(connector.texts).indexOf("假") > -1) {
                                beginShapes.nextFalseId = endShapes.id;
                            }
                        } else if (beginShapes.type == "LOOP") {
                            //获取循环体中的开始节点，有了开始环节就能获取对应是所有下级环节
                            const childKeys = beginShapes.childKeys;
                            if (childKeys && childKeys.length > 0) {
                                childKeys.forEach(childKey => {
                                    const findChildShape = shapes.find(m => m.key == childKey);
                                    if (findChildShape && findChildShape.type === "START") {
                                        beginShapes.childStartId = findChildShape.id;
                                    }
                                });
                            }
                            beginShapes.nextId = endShapes.id;
                        } else {
                            beginShapes.nextId = endShapes.id;
                        }
                    }
                });

                let opid = this.#urlParams.operateId;//操作ID
                const isServerDiagram = this.Properties.GetValue("服务端流程");
                let code;
                if (isServerDiagram)
                    code = dgGenerateCode.ConvertCSharp(opid, startid, shapes, this.#customDefines, this.#urlParams.udscode);
                else
                    code = dgGenerateCode.Convert(opid, startid, shapes, this.#customDefines, this.#urlParams.udscode);

                const saveRs = this.#SaveDataToDb(saveJson, code);
                if (saveRs === true) {
                    // if (msgStr.length > 0) {
                    //     layer.alert(`配置已保存，但无法运行<br>${msgStr.join("<br>")}`);
                    //     return;
                    // } else {
                    let udsCodeId = webapi.sysSwitchUds || webapi.udsCode;
                    let circleinfo = webapi.GetSystemList().find(o => o["0fe38cd1-8773-40c6-8106-ef1b897b7e87"] == udsCodeId)

                    hrsGet(`/res/HCS/StopFlow?circleid=${circleinfo["resource_detail_id"]}&flowid=${opid}`);
                    layer.msg("配置已保存");
                    // }
                }
                break;
            case "mouseTools": // 鼠标工具
                $(`div[aria-label='连线工具']`).removeClass("dx-state-disabled");
                $(`div[aria-label='鼠标模式`).addClass("dx-state-disabled");
                this.isChangeConnection = false;
                break;
            case "connectionTools": // 连线工具
                $(`div[aria-label='鼠标模式`).removeClass("dx-state-disabled");
                $(`div[aria-label='连线工具`).addClass("dx-state-disabled");
                this.isChangeConnection = true;
                break;
            case "openPropertyPage":    //打开属性页
                this.#OpenPropertyPage();
                break;
            case "shapeList": // 改变工具栏上的节点列表
                debugger
                break;
        }
    }

    /**
     * 双击事件
     * @param {*} e 
     */
    #OnItemDblClick(item) {
        //打开属性修改页
        const _this = this;
        let currentItem = this.#customDefines[item.type];
        if (!currentItem) return;
        let settingUrl = `/sys/pageViewById?pageid=${currentItem["3057399c-35fc-433e-8719-43293ac90d6f"]}`;
        const waitSaveItem = _this.#waitSaveShapes.find(m => m.itemId == item.id || m.itemId == item.itemId);
        layer.open({
            type: 2,
            moveOut: true,
            shadeClose: true,
            title: '属性编辑',
            shade: 0.3,
            zIndex: 0,
            area: ['90vw', '90vh'],
            btn: ['确定', '取消'],
            content: settingUrl,
            success: function (layerObj, index) {
                let iframe = layerObj.find("iframe")[0];
                if (iframe.contentWindow && iframe.contentWindow.document) {
                    if (iframe.contentWindow.InitNode)
                        iframe.contentWindow.InitNode(currentItem, waitSaveItem.property);
                    else
                        iframe.contentWindow.InitNodeData = { node: currentItem, property: waitSaveItem.property };
                }
            },
            yes: function (index, layerObj) {
                let iframe = layerObj.find("iframe")[0];
                if (iframe.contentWindow && iframe.contentWindow.document) {
                    waitSaveItem.property = iframe.contentWindow.getSetting();
                }

                layer.close(index);
            },
        });

    }

    /**
     * 请求编辑操作事件
     * @param {*} e 
     */
    #OnRequestEditOperation(e) {
        switch (e.operation) {
            case "changeConnection":  // 改变连接
                if (!this.isChangeConnection && e.reason != "modelModification") {
                    e.allowed = false;
                }
                if (e.args.connector) {
                    var connector = e.args.connector;
                    this.#DataCheck(connector, connector.itemType, e);
                }
                this.#ChangeConnection(e);
                break;
            case "addShape": // 添加节点
                if (e.args.shape) {
                    const checkRs = this.#DataCheck(e.args.shape, e.args.shape.itemType, e);
                    if (!checkRs) return;
                    const findShapeText = this.diagramContainer.querySelector(`.shape[data-key="${e.args.shape.id}"] tspan`);
                    if (findShapeText) {
                        findShapeText.textContent = this.#GetNodeDefaultName(e.args.shape);
                    }
                }
                this.dataChange = true;
                break;
            case "deleteShape":
                if (e.args.shape) {
                    if (e.reason === "checkUIElementAvailability") {    //添加节点
                        const typeName = e.args.shape.text;
                        let name = this.#GetNodeDefaultName(e.args.shape);
                        const addItem = e.args.shape;
                        addItem.typeName = typeName;
                        addItem.text = name;
                        addItem.itemId = addItem.id;
                        addItem.id = uuid();
                        const findWaitSaveItem = this.#waitSaveShapes.find(item => item.itemId == addItem.itemId);
                        if (!findWaitSaveItem) {
                            addItem.property = [
                                {
                                    "name": "名称",
                                    "value": name,
                                    "isProperty": true,
                                }
                            ];
                            this.#waitSaveShapes.push(addItem);
                            this.#OpenPropertyPage(true);
                            this.#CreatePropertyPage(addItem);
                            this.#ChangeToolBarShapeList();
                        };
                    } else if (e.reason === "modelModification") {  //删除节点
                        const deleteItem = e.args.shape;
                        const findWaitSaveItem = this.#waitSaveShapes.find(item => item.itemId == deleteItem.id);
                        if (findWaitSaveItem) {
                            this.#waitSaveShapes = this.#waitSaveShapes.filter(item => item.itemId != deleteItem.id);
                            this.propertyChanged = false;
                            this.#CreatePropertyPage();
                        }
                    }
                }

                // if (this.changeTimer) {
                //     clearTimeout(this.changeTimer);
                // }
                // this.changeTimer = setTimeout(() => {
                //     this.#waitSaveShapes.forEach(shape => {
                //         this.#ChangeItemFill(shape);
                //     });
                // }, 100);

                this.dataChange = true;
                break;
            case "moveShape":
            case "deleteConnector":
                this.dataChange = true;
                break;
        }
    }

    /**
     * 获取节点默认名称
     * @param {*} shape 
     */
    #GetNodeDefaultName(shape) {
        let maxIndex = 0;
        const findWaitSaveItems = this.#waitSaveShapes.filter(m => (m.type == shape.type || m.itemType == shape.type) && m.id !== shape.id);
        findWaitSaveItems.forEach((item, index) => {
            let text = item.text;
            text = text.replace(shape.text, "");
            if (text) {
                let enwIndex = parseInt(text) + 1;
                if (enwIndex > maxIndex) {
                    maxIndex = enwIndex;
                }
            }
        });

        if (maxIndex === 0) {
            maxIndex = findWaitSaveItems.length;
        }

        let defaultName = `${maxIndex > 0 ? shape.text + maxIndex : shape.text}`;
        return defaultName;
    }

    /**
     * 改变工具栏上的节点列表
     */
    #ChangeToolBarShapeList() {
        const _this = this;
        const shapeList = [];
        this.#waitSaveShapes.forEach(shape => {
            shapeList.push(
                {
                    id: uuid(),
                    shapeId: shape.itemId,
                    text: shape.text,
                    onClick: function (e) {
                        //选中节点
                        // const findShape=_this.#waitSaveShapes.find(item=>item.itemId==shape.shapeId);
                        _this.#diagram.setSelectedItems([
                            {
                                id: shape.itemId,
                            }
                        ]);
                        _this.#diagram.setSelectedItems([
                            {
                                id: shape.itemId,
                            }
                        ]);
                    }
                }
            )
        });


        if (!this.shapeListBtn) {
            const dxTool = this.diagramContainer.querySelector(".dx-diagram-toolbar-wrapper");
            if (dxTool) {
                const dxToolCenter = dxTool.querySelector(".dx-toolbar-center");
                if (dxToolCenter) {
                    const shapeListBtn = document.createElement('div');
                    shapeListBtn.setAttribute("title", "节点列表");
                    shapeListBtn.className = "dx-item dx-toolbar-item dx-toolbar-button dx-toolbar-item-auto-hide dx-toolbar-text-auto-hide";
                    const shapeListBtnContent = document.createElement('div');
                    shapeListBtnContent.className = "dx-toolbar-item-content";
                    shapeListBtn.appendChild(shapeListBtnContent);

                    dxToolCenter.appendChild(shapeListBtn);
                    this.shapeListBtn = $(shapeListBtnContent).dxDropDownButton({
                        text: "节点列表",
                        icon: `<svg t="1766393301779" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="5319" width="16" height="16"><path d="M942.545455 212.247273H292.817455a34.909091 34.909091 0 0 1 0-69.818182H942.545455a34.909091 34.909091 0 0 1 0 69.818182zM977.454545 512a34.909091 34.909091 0 0 0-34.90909-34.909091H292.817455a34.909091 34.909091 0 0 0 0 69.818182H942.545455A34.909091 34.909091 0 0 0 977.454545 512z m0 334.615273a34.909091 34.909091 0 0 0-34.90909-34.909091H292.817455a34.909091 34.909091 0 0 0 0 69.818182H942.545455a34.909091 34.909091 0 0 0 34.90909-34.909091zM144.709818 177.338182a34.909091 34.909091 0 0 0-34.909091-34.909091H81.454545a34.909091 34.909091 0 0 0 0 69.818182h28.346182a34.909091 34.909091 0 0 0 34.909091-34.909091z m0 334.661818a34.909091 34.909091 0 0 0-34.909091-34.909091H81.454545a34.909091 34.909091 0 1 0 0 69.818182h28.346182a34.909091 34.909091 0 0 0 34.909091-34.909091z m0 334.615273a34.909091 34.909091 0 0 0-34.909091-34.909091H81.454545a34.909091 34.909091 0 0 0 0 69.818182h28.346182a34.909091 34.909091 0 0 0 34.909091-34.909091z" p-id="5320"></path></svg>`,
                        useItemTextAsTitle: true,//鼠标浮动到按钮上时不显示title
                        dropDownOptions: {
                            width: 150,
                        },
                        items: shapeList,
                        stylingMode: 'text',
                    });
                }
            }
        } else {
            this.shapeListBtn.dxDropDownButton("option", "items", shapeList);
        }
    }

    /**
     * 添加元素和链接线条时进行校验
     * @param {*} item 校验的元素
     * @param {*} itemType 元素类型
     * @param {*} e 事件对象
     * @param {*} saveDataCheck 是否是保存数据时的校验
     * @param {*} shapes 所有节点
     * @param {*} connectors 所有线条
     * @returns 
     */
    #DataCheck(item, itemType, e, saveDataCheck = false, shapes = [], connectors = []) {
        let errMsg = "";
        if (itemType === "shape") {
            const findCustomShape = this.#customShapes.find(m => m.type === item.type);
            if (findCustomShape) {
                if (saveDataCheck) {
                    // 节点数量校验
                    if (findCustomShape.itemCount) {
                        let arrNodeCount = findCustomShape.itemCount.split("-");
                        let minNodeCount = parseInt(arrNodeCount[0]);
                        let maxNodeCount = parseInt(arrNodeCount[1]);
                        const loopNodes = shapes.filter(m => m.type === "LOOP");
                        for (let loopNode of loopNodes) {
                            if (loopNode.childKeys) {
                                if (loopNode.childKeys.includes(item.key)) {     //循环内的节点校验
                                    const loopChildNodes = shapes.filter(m => loopNode.childKeys.includes(m.key) && m.type === item.type);
                                    if (maxNodeCount !== "N" && loopChildNodes.length > maxNodeCount) {
                                        if (e) e.allowed = false;
                                        errMsg = `在循环内最多只能有${maxNodeCount}个【${item.text}】节点`;
                                        this.#ShowMsg(errMsg);
                                        return false;
                                    }
                                    if (minNodeCount !== "N" && loopChildNodes.length < minNodeCount) {
                                        if (e) e.allowed = false;
                                        errMsg = `在循环内最少需要有${minNodeCount}个【${item.text}】节点`;
                                        this.#ShowMsg(errMsg);
                                        return false;
                                    }
                                } else {
                                    //循环外的节点校验
                                    const loopOutNodes = shapes.filter(m => !loopNode.childKeys.includes(m.key) && m.type === item.type);
                                    if (maxNodeCount !== "N" && loopOutNodes.length > maxNodeCount) {
                                        if (e) e.allowed = false;
                                        errMsg = `在循环外最多只能有${maxNodeCount}个【${item.text}】节点`;
                                        this.#ShowMsg(errMsg);
                                        return false;
                                    }
                                    if (minNodeCount !== "N" && loopOutNodes.length < minNodeCount) {
                                        if (e) e.allowed = false;
                                        errMsg = `在循环外最少需要有${minNodeCount}个【${item.text}】节点`;
                                        this.#ShowMsg(errMsg);
                                        return false;
                                    }
                                }
                            } else {
                                //有循环节点，但是循环内没有元素的情况
                                if (e) e.allowed = false;
                                errMsg = `【${loopNode.text}】节点内没有下级节点`;
                                this.#ShowMsg(errMsg);
                                return false;
                            }
                        }
                        //不存在循环节点的情况
                        if (loopNodes.length === 0) {
                            // let config = this.#diagram.export();
                            // config = JSON.parse(config);
                            // const shapes = config.shapes;
                            const findAddShapes = shapes.filter(m => m.type === item.type);
                            if (maxNodeCount !== "N" && findAddShapes.length > maxNodeCount) {
                                if (e) e.allowed = false;
                                errMsg = `最多只能有${maxNodeCount}个【${item.text}】节点`;
                                this.#ShowMsg(errMsg);
                                return false;
                            }
                            if (minNodeCount !== "N" && findAddShapes.length < minNodeCount) {
                                if (e) e.allowed = false;
                                errMsg = `最少需要有${minNodeCount}个【${item.text}】节点`;
                                this.#ShowMsg(errMsg);
                                return false;
                            }
                        }
                    }
                    //最小连入
                    if (findCustomShape.minConnectIn > 0) {
                        const findAddConnectors = connectors.filter(m => m.endItemKey === item.key);
                        if (findAddConnectors.length < findCustomShape.minConnectIn) {
                            if (e) e.allowed = false;
                            errMsg = `【${item.text}】节点至少需要连入${findCustomShape.minConnectIn}条线`;
                            this.#ShowMsg(errMsg);
                            return false;
                        }
                    }
                    //最小连出
                    if (findCustomShape.minConnectOut > 0) {
                        const findAddConnectors = connectors.filter(m => m.beginItemKey === item.key);
                        if (findAddConnectors.length < findCustomShape.minConnectOut) {
                            if (e) e.allowed = false;
                            errMsg = `【${item.text}】节点至少需要连出${findCustomShape.minConnectOut}条线`;
                            this.#ShowMsg(errMsg);
                            return false;
                        }
                    }
                }
            }
        } else if (itemType === "connector") {
            //禁止自己链接自己
            if (item.fromId && item.toId && item.fromId == item.toId) {
                if (e) e.allowed = false;
                errMsg = "不允许环节自连形成回环";
                this.#ShowMsg(errMsg);
                return false;
            }
            //最大连出数量
            if (item.fromId || item.beginItemKey) {
                let config = this.#diagram.export();
                config = JSON.parse(config);
                const shapes = config.shapes;
                const findWaitSaveItem = shapes.find(m => m.key === item.fromId || m.key === item.beginItemKey);
                if (findWaitSaveItem) {
                    const findCustomShape = this.#customShapes.find(m => m.type === findWaitSaveItem.type);
                    if (findCustomShape) {
                        if (findCustomShape.maxConnectOut === 0) {
                            //禁止连出
                            if (e) e.allowed = false;
                            errMsg = `【${findWaitSaveItem.text}】节点不允许连出`;
                            this.#ShowMsg(errMsg);
                            return false;
                        } else if (findCustomShape.maxConnectOut > 0) {
                            let config = this.#diagram.export();
                            config = JSON.parse(config);
                            const connectors = config.connectors;
                            const findConnectors = connectors.filter(m => m.beginItemKey === item.fromId);
                            if (findConnectors.length > findCustomShape.maxConnectOut) {
                                if (e) e.allowed = false;
                                errMsg = `【${findWaitSaveItem.text}】节点超出最大连出数`;
                                this.#ShowMsg(errMsg);
                                return false;
                            }
                        }
                    };
                }
            }
            //最大连入数量
            if (item.toId || item.endItemKey) {
                let config = this.#diagram.export();
                config = JSON.parse(config);
                const shapes = config.shapes;
                const findWaitSaveItem = shapes.find(m => m.key === item.toId || m.key === item.endItemKey);
                if (findWaitSaveItem) {
                    const findCustomShape = this.#customShapes.find(m => m.type === findWaitSaveItem.type);
                    if (findCustomShape) {
                        if (findCustomShape.maxConnectIn === 0) {
                            //禁止连入
                            if (e) e.allowed = false;
                            errMsg = `【${findWaitSaveItem.text}】节点不允许连入`;
                            this.#ShowMsg(errMsg);
                            return false;
                        } else if (findCustomShape.maxConnectIn > 0) {
                            let config = this.#diagram.export();
                            config = JSON.parse(config);
                            const connectors = config.connectors;
                            const findConnectors = connectors.filter(m => m.endItemKey === item.toId);
                            if (findConnectors.length > findCustomShape.maxConnectIn) {
                                if (e) e.allowed = false;
                                errMsg = `【${findWaitSaveItem.text}】节点超出最大连入数`;
                                this.#ShowMsg(errMsg);
                                return false;
                            }
                        }
                    };
                };
            }
            //循环外的节点不能链接循环内的节点
            if (item.fromId && item.toId && e) {
                let config = e.component.export();
                config = JSON.parse(config);
                const shapes = config.shapes;
                const loopNode = shapes.find(m => m.type === "LOOP");
                if (loopNode && loopNode.childKeys) {
                    if ((loopNode.childKeys.includes(item.fromId) && !loopNode.childKeys.includes(item.toId)) || (!loopNode.childKeys.includes(item.fromId) && loopNode.childKeys.includes(item.toId))) {
                        if (e) e.allowed = false;
                        errMsg = `循环内和循环外的节点不能连线`;
                        this.#ShowMsg(errMsg);
                        return false;
                    }
                }
            }
        }
        return true;
    }

    /**
     * 创建错误提示
     * @param {*} msgInfo 错误提示内容
     */
    #ShowMsg(msgInfo, type = "error") {
        if (msgInfo) {
            const findMsg = this.#msgs.find(m => m.msg === msgInfo && m.type === type);
            if (!findMsg) {
                this.#msgs.push({
                    msg: msgInfo,
                    type: type
                });
            }
        }
        this.#ShowMsgInfo();
        clearInterval(this.#errTimer);
        this.#errTimer = setInterval(() => {
            if (this.#msgs.length === 0) {
                clearInterval(this.#errTimer);
            }
            this.#ShowMsgInfo();
            this.#msgs.splice(0, 1);
        }, 2000);
        this.errorContainer.classList.add('zl-diagram-error-container-show');
    }

    /**
     * 创建错误提示内容
     */
    #ShowMsgInfo() {
        this.errorContainer.innerHTML = "";
        this.#msgs.forEach(msg => {
            const errContent = document.createElement('div');
            errContent.classList.add('zl-diagram-error-content');
            this.errorContainer.appendChild(errContent);

            const msgContent = document.createElement('span');
            msgContent.classList.add('zl-diagram-error-msg');
            errContent.appendChild(msgContent);

            const errIcon = document.createElement('span');
            errIcon.classList.add('zl-diagram-error-icon');
            if (msg.type === "error") {
                errIcon.innerHTML = `<svg t="1765760199107" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2607" width="16" height="16"><path d="M512 0C229.205333 0 0 229.205333 0 512s229.205333 512 512 512 512-229.205333 512-512S794.794667 0 512 0z m0 796.458667A56.917333 56.917333 0 1 1 511.957333 682.666667 56.917333 56.917333 0 0 1 512 796.458667z m54.186667-227.797334h0.128a60.501333 60.501333 0 0 1-53.802667 55.893334c2.048 0.256 3.882667 1.152 5.973333 1.152h-11.818666c2.048 0 3.84-0.981333 5.845333-1.109334a59.093333 59.093333 0 0 1-53.162667-55.893333l-13.056-284.16a54.314667 54.314667 0 0 1 54.613334-57.045333h26.282666a52.992 52.992 0 0 1 54.186667 57.002666l-15.146667 284.16z" fill="#B94343" p-id="2608"></path></svg>`
            } else if (msg.type === "msg") {
                errIcon.innerHTML = `<svg t="1765760199107" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2607" width="16" height="16"><path d="M512 0C229.205333 0 0 229.205333 0 512s229.205333 512 512 512 512-229.205333 512-512S794.794667 0 512 0z m0 796.458667A56.917333 56.917333 0 1 1 511.957333 682.666667 56.917333 56.917333 0 0 1 512 796.458667z m54.186667-227.797334h0.128a60.501333 60.501333 0 0 1-53.802667 55.893334c2.048 0.256 3.882667 1.152 5.973333 1.152h-11.818666c2.048 0 3.84-0.981333 5.845333-1.109334a59.093333 59.093333 0 0 1-53.162667-55.893333l-13.056-284.16a54.314667 54.314667 0 0 1 54.613334-57.045333h26.282666a52.992 52.992 0 0 1 54.186667 57.002666l-15.146667 284.16z" fill="#54db42ff" p-id="2608"></path></svg>`
            }

            msgContent.appendChild(errIcon);

            const msgText = document.createElement('span');
            msgText.classList.add('zl-diagram-error-msg-text');
            msgText.textContent = msg.msg;
            msgContent.appendChild(msgText);
        });
    }

    /**
     * 改变连接事件
     * @param {*} e 
     */
    #ChangeConnection(e) {
        if (e.args.connectorPosition !== 'start') {
            return
        }
        const shapeType = e.args.newShape && e.args.newShape.type;
        switch (shapeType) {
            case "MULTIPLECONDITION": // 多条件
                {
                    var textArrs = [];

                    //是否类型只有两个出的连线
                    for (var i = 0; i < e.args.newShape.attachedConnectorIds.length; i++) {
                        var itemId = e.args.newShape.attachedConnectorIds[i];
                        var connectItem = this.#diagram.getItemById(itemId);
                        if (connectItem.fromId == e.args.newShape.id) {
                            if (connectItem.texts.lenght != 0) {
                                textArrs.push(connectItem.texts[0])
                            }
                        }
                    }
                    let text = "";
                    //是否类型只有两个出的连线
                    for (let i = 0; true; i++) {
                        text = "路径" + i;
                        if (textArrs.indexOf(text) == -1) {
                            break;
                        }
                    }
                    var newConnectItem = e.args.connector;
                    if (newConnectItem) {
                        var connector = this.#diagram._diagramInstance.model.findItem(newConnectItem.id);
                        if (connector.texts.count() == 0)
                            connector.setText(text, 0.2);
                    }
                }
                break;
            case "CONDITION": // 条件判断
                {
                    if (e.args.connector && e.args.connector.toId == undefined) {
                        var startItem = 0;

                        var textArrs = [];
                        //是否类型只有两个出的连线
                        for (var i = 0; i < e.args.newShape.attachedConnectorIds.length; i++) {
                            var itemId = e.args.newShape.attachedConnectorIds[i];
                            var connectItem = this.#diagram.getItemById(itemId);
                            if (connectItem.fromId == e.args.newShape.id) {
                                if (connectItem.texts.lenght != 0) {
                                    textArrs.push(connectItem.texts[0])
                                }
                                startItem = startItem + 1;
                            }
                        }
                        if (startItem > 2) {
                            e.allowed = false;
                            return;
                        }
                        var newConnectItem = e.args.connector;
                        if (newConnectItem) {
                            var connector = this.#diagram._diagramInstance.model.findItem(newConnectItem.id);
                            if (connector.texts.count() == 0) {
                                if (textArrs.indexOf("真") == -1) {
                                    connector.setText("真", 0.2)
                                } else {
                                    connector.setText("假", 0.2)
                                }
                            }
                        }
                    }
                }
                break;
        }
        this.dataChange = true;
    }

    /**
     * 打开属性页
     */
    #OpenPropertyPage(open) {
        if (this.propertyPageIsOpen !== true || open === true) {
            this.diagramContainer.classList.add("zl-diagram-diagram-container-property-show");
            this.propertyContainer.classList.add("zl-diagram-property-container-show");
            this.propertyPageIsOpen = true;
        } else {
            this.diagramContainer.classList.remove("zl-diagram-diagram-container-property-show");
            this.propertyContainer.classList.remove("zl-diagram-property-container-show");
            this.propertyPageIsOpen = false;
        }
    }

    /**
     * 创建属性页
     * @param {*} config 配置
     * @param {*} item 项
     */
    #CreatePropertyPage(item) {
        const _this = this;
        this.propertyInfoContainer.innerHTML = "";
        if (!item) return;
        const config = this.#customShapes.find(m => m.type == item.type);
        if (!config) {
            return;
        }
        this.waitSaveItem = this.#waitSaveShapes.find(m => m.itemId == item.itemId || m.itemId == item.id);
        if (!this.waitSaveItem) {
            return;
        }
        if (!this.waitSaveItem.property) {
            this.waitSaveItem.property = [];
        }

        const form = document.createElement('form');
        form.classList.add('zl-diagram-property-form');

        const addGroup = [];
        const property = config.property;
        for (let oneProperty of property) {
            //分组
            if (!addGroup.includes(oneProperty.group)) {
                addGroup.push(oneProperty.group);
                const groupItem = document.createElement('div');
                groupItem.classList.add('zl-diagram-record-group');
                groupItem.innerHTML = oneProperty.group;
                form.appendChild(groupItem);
            }

            //输入项
            const recordItem = document.createElement('div');
            recordItem.classList.add('zl-diagram-record-item');

            const recordLabel = document.createElement('div');
            recordLabel.classList.add('zl-diagram-record-label');
            recordLabel.innerHTML = oneProperty.name;
            recordItem.appendChild(recordLabel);

            const recordInput = document.createElement('div');
            recordInput.classList.add('zl-diagram-record-input');
            recordItem.appendChild(recordInput);

            //解析默认值
            let defaultValue = oneProperty.defaultValue;
            if (defaultValue.indexOf("{") > -1 && defaultValue.indexOf("}") > -1) {
                const node = defaultValue.substring(defaultValue.indexOf("{") + 1, defaultValue.indexOf("}"));
                defaultValue = defaultValue.replace("{" + node + "}", this.waitSaveItem[node]);
            }
            let findProperty = this.waitSaveItem?.property?.find(property => property.name == oneProperty.name);
            if (!findProperty) {
                findProperty = { name: oneProperty.name };
                this.waitSaveItem.property.push(findProperty);
            }
            //创建输入项
            let input;
            if (oneProperty.editType == "text") {
                input = document.createElement('hrs-input');
                input.classList.add('Data');
                input.setAttribute("type", "text");
                input.setAttribute("data-showname", oneProperty.name);
                input.setAttribute("data-id", oneProperty.name);
                input.autocomplete = 'off';
                input.style.textAlign = 'left';
                if (oneProperty.disabled) {
                    input.setAttribute("disabled", "disabled");
                }
                if (oneProperty.required) {
                    input.setAttribute("required", "required");
                    const requiredDom = document.createElement('span');
                    requiredDom.innerHTML = `<span title="必填项目" class="quer-pos" value="">*</span>`;
                    recordLabel.appendChild(requiredDom);
                }
                input.value = findProperty.value ?? defaultValue ?? "";
                findProperty.value = input.value;
                findProperty.text = "";
            } else if (oneProperty.editType == "color") {
                input = document.createElement('hrs-input');
                input.classList.add('Data');
                input.setAttribute("type", "color");
                input.setAttribute("data-showname", oneProperty.name);
                input.setAttribute("data-id", oneProperty.name);
                input.autocomplete = 'off';
                input.style.textAlign = 'left';
                if (oneProperty.disabled) {
                    input.setAttribute("disabled", "disabled");
                }
                if (oneProperty.required) {
                    input.setAttribute("required", "required");
                    const requiredDom = document.createElement('span');
                    requiredDom.innerHTML = `<span title="必填项目" class="quer-pos" value="">*</span>`;
                    recordLabel.appendChild(requiredDom);
                }
                input.value = findProperty.value ?? defaultValue ?? "";
                findProperty.value = input.value;
                findProperty.text = "";
            } else if (oneProperty.editType == "number") {
                input = document.createElement('hrs-input');
                input.classList.add('Data');
                input.setAttribute("type", "number");
                input.setAttribute("data-showname", oneProperty.name);
                input.setAttribute("data-id", oneProperty.name);
                input.autocomplete = 'off';
                input.style.textAlign = 'left';
                if (oneProperty.disabled) {
                    input.setAttribute("disabled", "disabled");
                }
                if (oneProperty.required) {
                    input.setAttribute("required", "required");
                    const requiredDom = document.createElement('span');
                    requiredDom.innerHTML = `<span title="必填项目" class="quer-pos" value="">*</span>`;
                    recordLabel.appendChild(requiredDom);
                }
                input.value = findProperty.value ?? defaultValue ?? "";
                findProperty.value = input.value;
                findProperty.text = "";
            } else if (oneProperty.editType == "checkbox") {
                input = document.createElement('hrs-input');
                input.classList.add('Data');
                input.setAttribute("type", "checkbox");
                input.setAttribute("data-showname", oneProperty.name);
                input.setAttribute("data-id", oneProperty.name);
                input.autocomplete = 'off';
                input.style.textAlign = 'left';
                if (oneProperty.disabled) {
                    input.setAttribute("disabled", "disabled");
                }
                if (oneProperty.required) {
                    input.setAttribute("required", "required");
                    const requiredDom = document.createElement('span');
                    requiredDom.innerHTML = `<span title="必填项目" class="quer-pos" value="">*</span>`;
                    recordLabel.appendChild(requiredDom);
                }
                input.value = findProperty.value ?? defaultValue ?? "";
                findProperty.value = input.value;
                findProperty.text = "";
            } else if (oneProperty.editType == "button") {
                const button = document.createElement('button');
                button.innerHTML = `${oneProperty.name}`;
                button.classList.add('zl-diagram-input-button');
                if (oneProperty.disabled) {
                    button.disabled = true;
                }
                recordItem.innerHTML = "";
                recordItem.appendChild(button);

                button.addEventListener('click', (e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    _this.#OnItemDblClick(item);
                })
            } else if (oneProperty.editType == "select") {
                // input = document.createElement('select');
                // input.classList.add('zl-diagram-input-select');
                // if (oneProperty.disabled) {
                //     input.disabled = true;
                // }
                // if (oneProperty.options) {
                //     OptionBuffer.LoadOptionByBuffer(oneProperty.options, function (optionDatas) {
                //         try {
                //             if (optionDatas && optionDatas.length > 0) {
                //                 let optionHtml = "";
                //                 optionDatas.forEach(optionData => {
                //                     optionHtml += `<option value="${optionData.resource_detail_id}">${optionData.detail_name}</option>`;
                //                 });
                //                 input.innerHTML = optionHtml;
                //                 let value = findProperty.value ?? defaultValue ?? "";
                //                 if (!value) {
                //                     value = optionDatas[0].resource_detail_id;
                //                 }
                //                 input.value = value;
                //                 findProperty.value = value;
                //                 findProperty.text = input.options[input.selectedIndex].text;
                //             }
                //         } catch (e) {
                //             zlHint.Error("选项下拉初始化异常 ");
                //         }
                //     }, false, guid());
                // }
            } else if (oneProperty.editType == "code") {
                input = document.createElement('hrs-expressiontext');
                input.classList.add('Data');
                input.setAttribute("type", "text");
                input.setAttribute("data-showname", oneProperty.name);
                input.setAttribute("data-id", oneProperty.name);
                input.setAttribute("data-environment", "b2dcaada-721c-4094-ab80-b1cc8c19df4a");//表达式环境-视图表达式环境
                input.setAttribute("data-environment-component", "e73a6c2d-c9a4-4b15-b564-80c4c831c8e2,d8527313-93d1-47a5-a0d9-6899bbd37a71,c71b97d2-9cb1-4b04-8e02-25358415956d,e8b1d7d8-067f-4209-ad09-3912aacef9a6,dbca1e1b-7765-4a8f-abb3-2337f555bf25,dcf96ba4-2d1a-475e-9960-f73e5081eb50,a9770b75-a6ed-4958-afb7-594d74d9f0ca,d61943d0-b0f7-4e40-b954-d5d2682ac4ef,bd1803d6-cdfd-496a-894b-a229f82c0b2c");//表达式环境组成-资源视图列、资源明细ID
                input.setAttribute("data-viewid", this.#urlParams.viewId);
                const isServerDiagram = this.Properties.GetValue("服务端流程");
                if (isServerDiagram) {
                    input.setAttribute("data-expression-language", "csharp");
                }
                input.autocomplete = 'off';
                input.style.textAlign = 'left';
                if (oneProperty.disabled) {
                    input.setAttribute("disabled", "disabled");
                }
                if (oneProperty.required) {
                    input.setAttribute("required", "required");
                    const requiredDom = document.createElement('span');
                    requiredDom.innerHTML = `<span title="必填项目" class="quer-pos" value="">*</span>`;
                    recordLabel.appendChild(requiredDom);
                }
                input.value = findProperty.value ?? defaultValue ?? "";
            } else if (oneProperty.editType == "custom") {
                if (oneProperty.template) {
                    oneProperty.template(_this, recordInput, this.waitSaveItem.property);
                }
            }
            //缓存输入的结果
            if (oneProperty.editType !== "custom" && oneProperty.editType !== "button") {
                input.oninput = (e) => {
                    _this.propertyChanged = true;
                }
                input.onchange = (e) => {
                    _this.propertyChanged = true;
                }
                recordInput.appendChild(input);
            }



            form.appendChild(recordItem);
        }
        this.propertyInfoContainer.appendChild(form);

        //自定义流程
        if (item.type === "CUSTOMPROCESS") {
            if (!this.customPropertyContainer) {
                this.customPropertyContainer = document.createElement('div');
                this.customPropertyContainer.classList.add('zl-diagram-custom-property-container');
                this.propertyInfoContainer.appendChild(this.customPropertyContainer);

                //委托事件
                this.customPropertyContainer.oninput = (e) => {

                    if (e.target.classList.contains('Data')) {
                        _this.propertyChanged = true;
                        //获取iframe高度
                        //const iframeHeight = iframeDoc.querySelector(".lay_layout-row-container").scrollHeight;
                        //this.iframe.style.height = `${iframeHeight}px`;
                    }
                }
                this.customPropertyContainer.onchange = (e) => {
                    if (e.target.classList.contains('Data')) {
                        _this.propertyChanged = true;
                        //获取iframe高度
                        //const iframeHeight = iframeDoc.querySelector(".lay_layout-row-container").scrollHeight;
                        //this.iframe.style.height = `${iframeHeight}px`;
                    }
                }
            } else {
                this.customPropertyContainer.innerHTML = "";
            }

            //创建操作过程选择
            let $operateProcessForm = document.createElement('zl-form');
            this.customPropertyContainer.appendChild($operateProcessForm);

            //创建操作过程参数
            let $operateProcessParmForm = document.createElement('zl-form');
            this.customPropertyContainer.appendChild($operateProcessParmForm);

            //创建操作内部服务参数
            let $internalServicesForm = document.createElement('zl-form');
            this.customPropertyContainer.appendChild($internalServicesForm);

            this.propertyInfoContainer.appendChild(this.customPropertyContainer);


            let dataIn = {
                "saveSign": 1,
                "udscode": this.#urlParams.udscode,
                "viewId": this.#urlParams.viewId,
                "operateId": "",
                "operateProcessData": this.waitSaveItem.property,
            }
            let operateProcessData = {
                "resource_detail_id": uuid(),
            };
            let operateProcessParmData = {
                "resource_detail_id": uuid(),
            };
            this.waitSaveItem.property.forEach(property => {
                if (property.operateProcessData) {
                    operateProcessData[property.name] = property.value;
                    if (property.text) {
                        operateProcessData[property.name + "_Name"] = property.text;
                    }
                }
                if (property.operateProcessParmData) {
                    operateProcessParmData[property.name] = property.value;
                    if (property.text) {
                        operateProcessParmData[property.name + "_Name"] = property.text;
                    }
                }
            });
            dataIn.data1 = operateProcessData;
            dataIn.data2 = operateProcessParmData;
            dataIn.resourceOption = this.#resourceOption;
            dataIn.operateProcessView = this.#operateProcessView;

            let $operateDom = {
                "operateProcessForm": $operateProcessForm,
                "operateProcessParmForm": $operateProcessParmForm,
                "internalServicesForm": $internalServicesForm,
            }
                ;
            this.customOperate = new CustomOperate($operateDom, dataIn);
        }
        OptionBuffer.RequestOptionBuffer()
    }

    /**
     * 保存属性
     */
    #SaveProperty() {
        if (!this.propertyChanged) {
            return true;
        }
        let iframeData;
        if (this.customPropertyContainer) {
            iframeData = this.customOperate.SaveOperateProcessData();
            if (!iframeData) {
                this.#ShowMsg("存在未填写的必填项");
                return false;
            }
        }
        const propertyForm = this.propertyInfoContainer.querySelector('.zl-diagram-property-form');
        if (!propertyForm) {
            return true;
        }
        //校验必填
        const inputs = propertyForm.querySelectorAll(".Data");
        for (let eachInput of inputs) {
            const check = eachInput.CheckValue();
            if (!check) {
                return false;
            }
        }

        this.waitSaveItem.property = [];    //清空之前的属性

        //取值
        for (let eachInput of inputs) {
            const name = eachInput.getAttribute("data-id");
            const value = eachInput.value;
            const text = eachInput.text;
            const findWaitSaveItem = this.waitSaveItem.property.find(property => property.name == name);
            if (findWaitSaveItem) {
                findWaitSaveItem.value = value;
                findWaitSaveItem.text = text;
                findWaitSaveItem.isProperty = true;
            } else {
                this.waitSaveItem.property.push({ name: name, value: value, text: text, isProperty: true });
            }
            //修改话不上节点的名称
            if (name === "名称") {
                //检查名称是否重复
                for (let waitSaveShapes of this.#waitSaveShapes) {
                    const sameNameItems = waitSaveShapes.property.filter(m => m.name === "名称" && m.value === value && waitSaveShapes.itemId !== this.waitSaveItem.itemId);
                    if (sameNameItems.length > 0) {
                        this.#ShowMsg("存在重复的名称");
                        return false;
                    }
                }

                const findShapeText = this.diagramContainer.querySelector(`.shape[data-key="${this.waitSaveItem.itemId}"] tspan`);
                if (findShapeText) {
                    findShapeText.textContent = value;
                    this.waitSaveItem.text = value;
                }
            }
        }

        //逻辑分支
        const branchContainer = this.propertyInfoContainer.querySelector(".zl-diagram-property-branch-table-container");
        if (branchContainer) {
            const propertyData = { name: "逻辑分支", value: [], text: "", isProperty: true };
            const branchRows = branchContainer.querySelectorAll(".zl-diagram-property-branch-row");
            const branchValues = [];
            propertyData.value = branchValues;
            for (let eachRow of branchRows) {
                const branchLabel = eachRow.querySelector(".zl-diagram-property-branch-label");
                const branchValue = eachRow.querySelector(".zl-diagram-property-branch-value");
                const selectOption = branchValue.options[branchValue.selectedIndex];
                let nextId = "";
                if (selectOption) {
                    nextId = selectOption.getAttribute("nextId") ?? "";
                }
                branchValues.push({ name: branchLabel.value, value: branchValue.value, nextId: nextId, isProperty: true, data_id: branchValue.value });
            }
            this.waitSaveItem.property.push(propertyData);
        }

        //获取数据
        if (this.customPropertyContainer) {
            if (iframeData) {
                for (let key in iframeData.operateProcessData) {
                    if (key.indexOf("_Name") > -1) {
                        continue;
                    }
                    const propertyData = { name: key, value: iframeData.operateProcessData[key], text: iframeData.operateProcessData[key + "_Name"] ?? "", operateProcessData: true }
                    this.waitSaveItem.property.push(propertyData);
                }
                for (let key in iframeData.operateProcessParmData) {
                    if (key.indexOf("_Name") > -1) {
                        continue;
                    }
                    const propertyData = { name: key, value: iframeData.operateProcessParmData[key], text: iframeData.operateProcessParmData[key + "_Name"] ?? "", operateProcessParmData: true }
                    this.waitSaveItem.property.push(propertyData);
                }
            } else {
                this.#ShowMsg("存在未填写的必填项");
                return;
            }
        }
        this.propertyChanged = false;
        // this.#ChangeItemFill(this.waitSaveItem);
        this.#ShowMsg("属性已保存", "msg");
        this.#ChangeToolBarShapeList();
    }

    /**
     * 修改元素的填充颜色
     * @param {*} item 要修改的元素
     * @returns 
     */
    #ChangeItemFill(item) {
        const property = item.property;
        if (property.length > 0) {
            const colorProperty = property.find(property => property.name == "颜色");
            if (colorProperty) {
                const findShapes = this.diagramContainer.querySelectorAll(`.shape[data-key="${item.itemId || item.key}"]`);
                if (findShapes && findShapes.length > 0) {
                    for (let findShape of findShapes) {
                        if (item.type === "LOOP") {
                            const text = findShape.querySelector("text");
                            if (text) {
                                const rects = findShape.querySelectorAll("rect");
                                rects.forEach(rect => {
                                    rect.style.stroke = colorProperty.value;
                                })
                                const paths = findShape.querySelectorAll("path");
                                paths.forEach(path => {
                                    path.style.stroke = colorProperty.value;
                                })
                            }
                        } else {
                            const findImg = findShape.querySelector("image");
                            if (findImg) {
                                // 获取base64数据
                                let svgType = "base64"
                                const href = findImg.getAttribute('href');
                                if (href.startsWith('data:image/svg+xml;base64,')) {
                                    svgType = "base64";
                                } else if (href.startsWith("data:image/svg+xml;charset=utf-8,")) {
                                    svgType = "html"
                                } else {
                                    console.error('不是有效的SVG');
                                    return;
                                }

                                // 解码base64
                                const base64 = href.split(',')[1];
                                let svgText = "";
                                if (svgType === "base64") {
                                    svgText = atob(base64);
                                } else if (svgType === "html") {
                                    svgText = decodeURIComponent(href.replace("data:image/svg+xml;charset=utf-8,", ""));
                                }

                                // 解析SVG
                                const parser = new DOMParser();
                                const svgDoc = parser.parseFromString(svgText, 'image/svg+xml');

                                //获取所有path
                                const elements = svgDoc.querySelectorAll("path");
                                elements.forEach(el => {
                                    // const currentFill = el.getAttribute('fill');
                                    // 只修改非透明和非"none"的fill
                                    // if (currentFill && currentFill !== 'none' && !currentFill.includes('url')) {
                                    el.setAttribute('fill', colorProperty.value);
                                    // }
                                });

                                // 重新编码
                                const serializer = new XMLSerializer();
                                const modifiedSvg = serializer.serializeToString(svgDoc);

                                if (svgType === "base64") {
                                    findImg.setAttribute('href', `data:image/svg+xml;base64,${btoa(modifiedSvg)}`);
                                } else if (svgType === "html") {
                                    findImg.setAttribute('href', 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(modifiedSvg));
                                }
                            }

                        }
                    }
                }
            }
        }
    }

    /**
     * 取消属性
     */
    // #CancelProperty() {
    //     const _this = this;
    //     this.propertyBtnCancel.onclick = () => {
    //         _this.propertyChanged = false;
    //         if (_this.selectItem && _this.selectItem.length > 0) {
    //             const item = JSON.parse(JSON.stringify(_this.selectItem[0]));
    //             const findWaitSaveItem = this.#waitSaveShapes.find(m => m.itemId == item.id);
    //             if (findWaitSaveItem) {
    //                 item.itemId = findWaitSaveItem.itemId;
    //                 _this.#CreatePropertyPage(item);
    //             }
    //         };
    //     }
    // }

    /**
     * 设计态选择视图变化事件
     * @param {*} e 
     */
    #DropShapesToCanvas(e) {
        if (e.items.length == 0) return;


    }

    /**
     * 获取数据
     * @returns 
     */
    #GetDataFromDb() {
        this.#diagram.import("");
        let dataIn = {};
        const isServerDiagram = this.Properties.GetValue("服务端流程");
        let settingid;
        if (isServerDiagram !== true) {
            settingid = "caaf6d0e-906f-40db-ae7e-8d323496d5f8";
            dataIn = {
                "resTypeId": "c02333dd-3328-b33e-6305-20e28b43ed27",
                "viewId": "e693e388-0e01-4bb3-b530-66d276be2c53",
                "row": 0,
                "source": "资源类型",
                "matching": [
                    {
                        "relId": "resource_detail_id",
                        "compare": "=",
                        "val": this.#urlParams.operateId
                    }
                ]
            }
        } else {
            settingid = "a14b8cbd-aaf2-4f2f-89cd-0fd31b79a492";
            dataIn = {
                "resTypeId": "cc5b3d69-e0af-4661-978d-4a0214007e6c",
                "viewId": "33e3f86d-0dcf-4a5c-a225-f38bbb588600",
                "row": 0,
                "source": "资源类型",
                "matching": [
                    {
                        "relId": "resource_detail_id",
                        "compare": "=",
                        "val": this.#urlParams.operateId
                    }
                ]
            }
        }
        let result = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify(dataIn), '', {
            udsCode: this.#urlParams.udscode
        });
        if (result.Success == false) {
            zlHint.ShowError("获取数据失败", '/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify(dataIn), new Error(result.Msg));
            return;
        };
        let data = result.Data;
        if (data && data.length > 0) {
            data = data[0];
            if (data[settingid]) {
                const config = JSON.parse(data[settingid]);
                const shapes = config?.shapes ?? [];
                shapes.forEach(shape => {
                    this.#waitSaveShapes.push(
                        {
                            id: shape.id,
                            itemId: shape.key,
                            property: shape.property,
                            text: shape.text,
                            itemType: shape.type,
                        }
                    )
                })
                this.#diagram.import(data[settingid]);

                // setTimeout(() => {
                //     //还原元素的填充颜色
                //     let config = data["caaf6d0e-906f-40db-ae7e-8d323496d5f8"];
                //     config = JSON.parse(config);
                //     let shapes = config.shapes;
                //     shapes.forEach(shape => {
                //         this.#ChangeItemFill(shape);
                //     });
                // }, 100);
            }
        }
    }

    /**
     * 保存数据到数据库
     * @param {*} config 布局内容
     * @param {*} js 执行js
     * @returns 
     */
    #SaveDataToDb(config, js) {
        let dataIn = {};
        const isServerDiagram = this.Properties.GetValue("服务端流程");
        if (isServerDiagram !== true) {
            dataIn = {
                "resource_detail_id": this.#urlParams.operateId,//操作ID
                "resource_view_id": "e693e388-0e01-4bb3-b530-66d276be2c53",
                "resource_type_id": "c02333dd-3328-b33e-6305-20e28b43ed27",
                "97858a36-3597-46ae-bd5d-55b1205b5c00": js,//执行js
                "caaf6d0e-906f-40db-ae7e-8d323496d5f8": JSON.stringify(config),//布局内容
                "save_sign": 1,
            }
        } else {
            dataIn = {
                "resource_detail_id": this.#urlParams.operateId,//操作ID
                "resource_view_id": "33e3f86d-0dcf-4a5c-a225-f38bbb588600",
                "resource_type_id": "cc5b3d69-e0af-4661-978d-4a0214007e6c",
                "1dddb96d-fcfa-45da-bd9b-60b923ebf8ea": js,//执行js
                "a14b8cbd-aaf2-4f2f-89cd-0fd31b79a492": JSON.stringify(config),//布局内容
                "save_sign": 1,
            }
        }
        let result = hrsPost('/api/FormalResourceDetail/SaveResourceDetail', JSON.stringify(dataIn), '', {
            udsCode: this.#urlParams.udscode
        });
        if (result.Success == false) {
            zlHint.ShowError("保存数据失败", '/api/FormalResourceDetail/SaveResourceDetail', JSON.stringify(dataIn), new Error(result.Msg));
            return false;
        };
        this.dataChange = false;
        this.propertyChanged = false;
        return true;
    }

    /**
     * 获取数据
     * @param {*} data 数据
     */
    LoadData(data) {

    }

}

class CustomOperate {
    // 配置常量
    CONFIG = {
        // 资源类型ID映射
        resourceIds: {
            资源: "7aac8f4c-60de-42a1-ac2a-430d2ae362f3",
            视图操作: "c02333dd-3328-b33e-6305-20e28b43ed27",
            视图操作过程: "c915ed8e-9d1f-eeac-21d8-2d71f19bce73",
            操作过程定义: "c05ca895-7308-9162-8e09-836a12067fec",
            视图: "c8dc4683-4733-965b-1a34-c0851c336843",
            操作过程参数定义: "beb06f58-6da4-9f0d-1f13-381a669e8ee6",
            内部服务: "e70de067-5da8-4ffe-b4c0-e5caa5138c13",
        },

        // 视图属性ID映射
        viewAttrIds: {
            资源类型: "c86eacf5-26b8-1bc2-c897-0d40ea4ed53d",
            资源视图: "ec18fefb-2013-d2d7-3651-8124762d350f",
            视图展现: "b2016057-6523-a5b4-8c58-518aa58f94e3",
            禁用条件: "dcb9139e-9e8d-35ed-d2e3-fa2a1c588646",
            操作隐藏条件: "c963a812-f661-8da3-b096-9b520980ad74",
            操作过程执行条件: "cb19dc3d-ae75-0d73-ac0c-aed479b79a06",
            视图名称: "ff42312a-f224-533f-dd0c-a5a0aa744ff1",
            上级节点: "8ce4ffc1-2ec1-4205-90d8-ecb5fa3161af",
            列来源: "aa9ed186-5203-efa5-71e7-d491ff0e6120",
            关系属性_属性名称: "6ce4336f-4cb3-4164-83d0-bf6f716d6a0d",
            视图列_名称: "dc8b5f4a-55b3-011f-d427-3240207dc639",
            基础权限: "a6048cb6-b4ca-4324-8ae9-def241598c63",
            选项属性_基础权限: "a0c2fc35-3c97-818d-e181-e468b0a4b809_a6048cb6-b4ca-4324-8ae9-def241598c63",
            视图操作_操作性质: "b177da0e-9b17-45ea-a8b0-95809d27a531",
            资源与属性的关系_名称: "801da9e1-4f3f-4d87-ba40-1d81e8a5ae5b",
            名称列: "050690fe-0e5d-465b-aa33-bc5a67b1643f",
            资源关系与属性的关系_资源关系: "0e7b4a27-bb76-43ea-b6d6-8fd9f9755f4d",
            资源关系与属性的关系_关系属性名称: "6ce4336f-4cb3-4164-83d0-bf6f716d6a0e",
            资源与属性的关系_资源: "7e4f0c66-2e94-492d-99b9-2fa74e06e00b",
            资源与属性的关系_属性名称: "6ce4336f-4cb3-4164-83d0-bf6f716d6a0d",
            属性_名称: "a69669d5-13b4-401f-87f1-380e77cc1174",
            操作过程定义_是否可跳转: "188085dd-ca08-4f5c-98c5-3d5f05977395",
            操作过程定义_操作过程参数视图: "fd077386-9c4d-be86-58ca-166a3455b8f9",
            视图操作过程_操作过程: "be881637-6fb6-8339-c7a6-4745c77fa3df",
            视图操作_是否跳转操作: "4f5bdd5d-f34f-4f06-97ee-807524989eaf",
            操作过程参数定义_内部服务: "df9c7504-0bc7-4c9e-8793-5042521b833b",
            内部服务_入参视图: "12d199d5-e6c0-46f9-81d5-495c50555d36",
            视图_视图类型: "ade50130-42f1-3b27-1bc8-f99314c56f51",
            圈定义_数据来源: "0fe38cd1-8773-40c6-8106-ef1b897b7e87",
            圈定义_圈性质: "daf8f6c8-1806-40da-8658-d52ef2e5d8ac",
            圈与圈的使用关系_关联圈定义: "d8041158-7cae-4eea-a580-5c4878eb2b01",
            圈与圈的使用关系_圈定义: "734be32a-b5de-483f-9fd2-af6710c74bf1",
        },

        // 属性ID映射
        attrIds: {
            圈: "e432cf75-3b60-46c3-8eb4-69f833bc6c7e",
            资源类型: "f66283ae-6109-4710-a4e6-c4bf82349578",
            资源视图: "f98e8888-f965-4550-b57a-8310f6803d3c",
            视图展现: "47092484-8989-4c81-8fb3-461f585ba2de",
        },

        // 视图ID映射
        viewIds: {
            操作过程定义_操作过程列表: "cca3794c-d9f8-15b2-d89b-fbbf7d04b7a1",
            视图操作过程_视图操作编辑: "a6659ce6-5d7e-c9e3-c903-ec9486eedb4f",
            操作过程列表: "c72ef0ce-2a61-ec6c-c5f1-bddbe5b4afa0",
            视图操作_视图操作定义显示new: "c1bddf7c-f3cf-ba39-41ed-5f138e74c5f9",
            视图allViewId: "a8cb7d6c-cad9-407b-aeb2-29644f585473",
            资源与属性的关系_资源的属性列表_资源属性: "ecd16c8c-6d1b-44eb-876e-835bb9c44da6",
            资源关系与属性的关系_资源关系的属性列表_关系属性: "04ae5038-30a4-4dae-bc4f-f5218c61bdc5",
            内部服务_内部服务列表: "afb65947-3d5d-42b8-9af1-d40c88ec45c8",
            视图_多资源纵向视图列表: "bf46670b-ee34-4329-a032-d93b4c89ab88",
            圈定义_数据源选项视图: "a9511087-4459-43ba-bc04-adf87fc709b0",
            圈与圈的使用关系_圈与圈的使用关系列表: "bb95a6e2-a4ea-4f90-a397-b629c3c5becf",
            视图展现_视图展现类型列表: "bd6687a2-4313-4bad-a4bd-a3e9da4bde92",
            视图_视图列关系选项视图: "c3529217-56b6-f08d-502c-f7d5594a3603",
            视图操作过程_图形化自定义操作过程选择: "558969dc-4626-4003-a502-0d3d2157fe5f",
        },

        // 关系ID映射
        relationIds: {
            视图操作与过程关系: "cef57dc2-b84f-58b3-0e41-d1a3b9d7fb93",
            资源类型界面视图定义关系: "dfa5a35e-e439-021e-b067-a810969ad86b",
            资源关系与视图定义关系: "aa0f0b44-3b99-4538-84a2-1fd53741adeb",
            过程参数与操作过程关系: "e44e68e5-e62d-4345-87ec-ce9706d9c550",
            圈与圈的使用关系: "d4cc0456-bce2-46fd-893a-b6e7d7410df8",
            视图与视图展现的关系: "eec4ddeb-d843-b576-87e4-fb4b9e4329b2",
            视图列关系: "be88b90e-5fef-7e7d-998b-a9c34f5d6750",
        },

        // 选项值域值映射
        optionValues: {
            使用数据类型_弹出表达式: "d4cdd70e-9bfa-94c6-1741-bcc1c1464faa",
        },

        // 权限优先级
        authorityPriority: ["M", "W", "R"], // M:管理 W:编辑 R:只读
    };
    // UUID验证正则
    UUID_REGEX = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
    multipleViewId = "3543bbfb-43b9-433d-9158-c4ae363a8c9b";//多资源视图ID


    // 常量定义
    currentAllResData = []; //当前圈的所有内容
    circleData = []; //所有圈数据
    operateId = ""; //操作ID
    viewId = ""; //视图ID
    udscode = ""; //切圈后的udscode
    operateProcessData = {};//操作过程数据
    operateProcessParmData = {};//操作过程参数数据
    resourceTypes = []; //资源类型数据
    $operateProcessForm; // 操作过程对象
    $operateProcessParmForm; //操作过程参数对象
    $internalServicesForm; //内部服务参数对象

    constructor($operateDom, data) {
        this.initPage($operateDom, data);
    }

    //获取资源选项数据

    /**
     * 初始化页面
     */
    initPage($operateDom, data) {
        //初始化常量内容
        this.viewId = data.viewId;//视图ID
        this.udscode = data.udscode;//切圈后的udscode
        this.operateId = data.operateId;//操作ID
        this.operateProcessData = data.data1;//操作过程数据
        this.operateProcessParmData = data.data2;//操作过程参数数据
        this.$operateProcessForm = $operateDom.operateProcessForm;
        this.$operateProcessParmForm = $operateDom.operateProcessParmForm;
        this.$internalServicesForm = $operateDom.internalServicesForm;
        this.$operateProcessForm.View = data.operateProcessView;
        this.currentAllResData = data.resourceOption; //当前圈的所有内容
        this.resourceTypes = data.resourceOption;

        //初始化编辑
        this.initEditMode();
        // 初始化操作过程执行表达式
        this.OperateExpression();
        // 绑定组件事件
        this.bindComponentEvents();
    }

    /**
     * 初始化编辑模式
     */
    initEditMode() {
        let _this = this;
        this.$operateProcessForm.onDataLoaded = function () {
            let currentOperateProcessData = _this.$operateProcessForm.data;
            if (currentOperateProcessData) {
                _this.OperateParaLoadAdd(currentOperateProcessData[_this.CONFIG.viewAttrIds.视图操作过程_操作过程], true);
                //_this.GetOPerateProcessOption();
            }
        };
        this.$operateProcessForm.data = this.operateProcessData;
    }

    /**
     * 绑定组件事件
     */
    bindComponentEvents() {
        //操作过程参数视图切换事件
        let _this = this;
        this.$operateProcessForm.addEventListener("change", function (e) {
            if (!e.target.id) return;

            if (e.target.id === _this.CONFIG.viewAttrIds.视图操作过程_操作过程) {
                if (e.target.value) {
                    _this.OperateParaLoadAdd(e.target.value, false); //重新加载参数
                } else {
                    _this.$operateProcessParmForm.View = undefined;
                    _this.$internalServicesForm.View = undefined;
                }
            }
        });

        //操作参数中的资源类型改变事件
        this.$operateProcessParmForm.addEventListener("change", function (e) {
            if (!e.target.id) return;
            _this.OperateProcessParmChange(e.target.id, e.target.value);
        });

        //扩展操作参数中的资源类型改变事件
        this.$internalServicesForm.addEventListener("change", function (e) {
            if (!e.target.id) return;

            const viewCol = _this.$internalServicesForm.View.view_columns;
            if (!viewCol) return;

            let found = viewCol.find((m) => m["owner_resource_type_rel_id"] === e.target.id);
            if (found) {
                switch (found["column_prop_id"]) {
                    case _this.CONFIG.attrIds.圈:
                        _this.HandleOperateChange("circle", e.target.value, viewCol);
                        break;
                    case _this.CONFIG.attrIds.资源类型:
                        _this.HandleOperateChange("resource", e.target.value, viewCol);
                        break;
                    case _this.CONFIG.attrIds.资源视图:
                        _this.HandleOperateChange("view", e.target.value, viewCol);
                        break;
                    default:
                        break;
                }
            }
        });
    }

    /**
     * 操作过程参数change内容处理
     * @param targetId 变化的ID
     * @param targetValue 变化的值
     */
    OperateProcessParmChange(targetId, targetValue) {
        const viewCol = this.$operateProcessParmForm.View.view_columns;
        let found = viewCol.find((m) => m["owner_resource_type_rel_id"] === targetId);
        if (found) {
            if (found["column_prop_id"] === this.CONFIG.attrIds.圈) {
                this.HandleOperateChange("circle", targetValue, viewCol);
            } else if (found["column_prop_id"] === this.CONFIG.attrIds.资源类型) {
                this.HandleOperateChange("resource", targetValue, viewCol);
            } else if (found["column_prop_id"] === this.CONFIG.attrIds.资源视图) {
                this.HandleOperateChange("view", targetValue, viewCol);
            } else {
                switch (targetId) {
                    case this.CONFIG.viewAttrIds.操作过程参数定义_内部服务:
                        this.InternalServices(targetValue, false);
                        break;
                    default:
                        break;
                }
            }
        }
    }

    /**
     * 内部服务变化
     * interServiceId 内部服务ID
     * firstLoad 是否是第一次加载
     */
    InternalServices(interServiceId, firstLoad) {
        if (!interServiceId) {
            this.$internalServicesForm.View = undefined;
        }
        //(1)获取对应的视图结构
        let operateProcessDetail = this.#GetDataByViewConditions(this.CONFIG.viewIds.内部服务_内部服务列表, false, [{ compare: "=", relId: "resource_detail_id", val: interServiceId }], "资源类型", null, this.CONFIG.resourceIds.内部服务);
        if (!Array.isArray(operateProcessDetail) || operateProcessDetail.length == 0 || !operateProcessDetail[0][this.CONFIG.viewAttrIds.内部服务_入参视图]) {
            this.$internalServicesForm.View = undefined;
            return;
        }
        let operateViewId = operateProcessDetail[0][this.CONFIG.viewAttrIds.内部服务_入参视图]; //操作过程视图ID
        //(2)根据视图ID获取视图结构数据
        let viewData = this.#GetResourceViewDataForSetUp(operateViewId);
        if (!viewData) return;
        //_内部服务操作过程参数.AllowSwitchDomain = true;
        this.$internalServicesForm.View = viewData;
        this.$internalServicesForm.data = {}; //清空数据
        //(3)处理表达式环境及选项内容
        this.HandleOperatingProcess(viewData?.view_columns, firstLoad);
        //(4)若首次加载则加载数据
        if (firstLoad) {
            let _this = this;
            this.$internalServicesForm.onDataLoaded = function () {
                let operateProcessData = _this.$internalServicesForm.data;
                let operateProcessViewData = _this.$internalServicesForm.View;
                if (!operateProcessViewData || operateProcessViewData.view_columns.length === 0) return;
                const viewColumns = operateProcessViewData.view_columns; //操作过程参数的视图列

                //处理资源视图选项内容
                let resourceType = viewColumns.find((m) => m["column_prop_id"] === _this.CONFIG.attrIds.资源类型);
                let resourceView = viewColumns.find((m) => m["column_prop_id"] === _this.CONFIG.attrIds.资源视图);
                let resourceCircle = viewColumns.find((m) => m["column_prop_id"] === _this.CONFIG.attrIds.圈);

                //(1)处理资源类型(存在圈及资源，且圈不为空不等于当前圈)
                let udsCodeId = resourceCircle ? operateProcessData[resourceCircle["owner_resource_type_rel_id"]] : "";
                if (resourceType) {
                    _this.updateResourceType(udsCodeId, viewColumns, false);
                }
                //(2)处理资源视图选项内容
                if (resourceType && resourceView && operateProcessData[resourceType["owner_resource_type_rel_id"]]) {
                    _this.updateResourceViewOptions(operateProcessData[resourceType["owner_resource_type_rel_id"]], viewColumns, false);
                    _this.updateViewDisplayOptions(operateProcessData[resourceView["owner_resource_type_rel_id"]], viewColumns, false);
                    _this.updateParentNodeOptions(operateProcessData[resourceView["owner_resource_type_rel_id"]], viewColumns, false);
                }
                //(3)处理资源属性名称列
                if (operateProcessData.hasOwnProperty(_this.CONFIG.viewAttrIds.名称列) && resourceType && operateProcessData[resourceType["owner_resource_type_rel_id"]]) {
                    _this.updateAttributeNameColumn(operateProcessData[resourceType["owner_resource_type_rel_id"]], false);
                }
                _this.$internalServicesForm.onDataLoaded = null;
            };
            //获取操作过程参数数据

            this.$internalServicesForm.data = this.operateProcessParmData;
        }
    }

    /**
     * 操作过程选项内容加载
     */
    GetOPerateProcessOption() {
        //(1)根据操作ID查询操作信息
        const matchCondition = [{ compare: "=", relId: "resource_detail_id", val: this.operateId }];
        const operateData = this.#GetDataByViewConditions(this.CONFIG.viewIds.视图操作_视图操作定义显示new, false, matchCondition, "资源类型", null, this.CONFIG.resourceIds.视图操作);
        if (Array.isArray(operateData) && operateData.length > 0 && [true, "True", "true"].includes(operateData[0][this.CONFIG.viewAttrIds.视图操作_是否跳转操作])) {
            const operateProcessDom = document.getElementById(this.CONFIG.viewAttrIds.视图操作过程_操作过程);
            if (operateProcessDom) {
                let options = operateProcessDom.GetAllItem();
                options = options.filter((m) => ["True", true, "true"].includes(m["detail"][this.CONFIG.viewAttrIds.操作过程定义_是否可跳转]));
                if (options.length > 0) options = options.map((m) => m["detail"]);
                operateProcessDom.option_value(options);
            }
        }
    }

    /**
     * 操作过程参数加载
     * @param {} operateProcessViewId - 操作过程选中行数据
     * @param  firstLoad - 修改时首次加载
     */
    OperateParaLoadAdd(operateProcessViewId, firstLoad) {
        //(1)加载操作参数视图
        this.$internalServicesForm.View = undefined; //清空原有
        let processView = this.GetOperatingProcessViewData(operateProcessViewId); //根据操作过程查询对应的过程视图
        if (!this.$operateProcessParmForm.View) return;
        this.$operateProcessParmForm.data = {}; //优先清空数据
        //(2)处理表达式环境及选项内容
        this.HandleOperatingProcess(processView?.viewData?.view_columns, firstLoad);
        //(3)若当前首次加载
        if (firstLoad) {
            let _this = this;
            this.$operateProcessParmForm.onDataLoaded = function () {
                let operateProcessData = _this.$operateProcessParmForm.data;
                let operateProcessViewData = _this.$operateProcessParmForm.View;
                if (!operateProcessViewData || operateProcessViewData.view_columns.length === 0) {
                    _this.$operateProcessParmForm.onDataLoaded = null;
                    return;
                }
                const viewColumns = operateProcessViewData.view_columns; //操作过程参数的视图列


                let resourceType = viewColumns.find((m) => m["column_prop_id"] === _this.CONFIG.attrIds.资源类型);
                let resourceView = viewColumns.find((m) => m["column_prop_id"] === _this.CONFIG.attrIds.资源视图);
                let resourceCircle = viewColumns.find((m) => m["column_prop_id"] === _this.CONFIG.attrIds.圈);
                //(1)处理资源类型(存在圈及资源，且圈不为空不等于当前圈)
                let udsCodeId = resourceCircle ? operateProcessData[resourceCircle["owner_resource_type_rel_id"]] : "";
                if (resourceType) {
                    _this.updateResourceType(udsCodeId, viewColumns, false);
                }
                //(2)处理资源视图选项内容
                if (resourceType && resourceView && operateProcessData[resourceType["owner_resource_type_rel_id"]]) {
                    _this.updateResourceViewOptions(operateProcessData[resourceType["owner_resource_type_rel_id"]], viewColumns, false);
                    _this.updateViewDisplayOptions(operateProcessData[resourceView["owner_resource_type_rel_id"]], viewColumns, false);
                    _this.updateParentNodeOptions(operateProcessData[resourceView["owner_resource_type_rel_id"]], viewColumns, false);
                }
                //(3)处理资源属性名称列
                if (operateProcessData.hasOwnProperty(_this.CONFIG.viewAttrIds.名称列) && resourceType && operateProcessData[resourceType["owner_resource_type_rel_id"]]) {
                    _this.updateAttributeNameColumn(operateProcessData[resourceType["owner_resource_type_rel_id"]], false);
                }
                //(4)处理内部服务
                if (operateProcessData.hasOwnProperty(_this.CONFIG.viewAttrIds.操作过程参数定义_内部服务) && operateProcessData[_this.CONFIG.viewAttrIds.操作过程参数定义_内部服务]) {
                    _this.InternalServices(operateProcessData[_this.CONFIG.viewAttrIds.操作过程参数定义_内部服务], firstLoad);
                }
                _this.$operateProcessParmForm.onDataLoaded = null;
            };
            //获取操作过程参数数据

            this.$operateProcessParmForm.data = this.operateProcessParmData;
        }
    }

    /**
     * 操作过程执行表达式
     */
    OperateExpression() {
        //处理操作的定义中的表达式文本(禁用条件、操作隐藏条件)
        let operateProcessDom = document.getElementById(this.CONFIG.viewAttrIds.操作过程执行条件);
        if (!operateProcessDom) return;
        operateProcessDom.setAttribute("data-viewid", this.viewId);
    }

    /**
     * 统一处理操作过程参数表达式和资源类型
     * @param viewCol 视图列信息
     * @param firstLoad 修改时是否首次加载
     */
    HandleOperatingProcess(viewCol, firstLoad) {
        if (!viewCol || !Array.isArray(viewCol) || viewCol.length === 0) return;
        //获取表达式类型的参数属性
        const expressAttrData = viewCol.filter((m) => m["data_use_type_id"] === this.CONFIG.optionValues.使用数据类型_弹出表达式);
        if (expressAttrData.length > 0) {
            expressAttrData.forEach((item) => {
                const dom = document.getElementById(item["owner_resource_type_rel_id"]);
                if (dom) {
                    dom.setAttribute("data-viewid", this.viewId);
                }
            });
        }

        //处理圈的参数类型
        const sourceCircleIdItem = viewCol.find((m) => m["column_prop_id"] === this.CONFIG.attrIds.圈);
        if (sourceCircleIdItem) {
            let circleOption = [];
            if (this.circleData.length === 0) this.circleData = webapi.GetCircleDefinition();
            let currentCircle = this.circleData.find((m) => m[this.CONFIG.viewAttrIds.圈定义_数据来源] === webapi.sysSwitchUds ?? webapi.udsCode);
            if (currentCircle) {
                circleOption.push(currentCircle);
                //获取当前圈对应的使用圈内容
                const sysCircle = this.circleData.find((m) => m[this.CONFIG.viewAttrIds.圈定义_圈性质] === "系统"); //获取系统圈

                let useCircleData = this.#GetDataByViewConditions(this.CONFIG.viewIds.圈与圈的使用关系_圈与圈的使用关系列表, false, [{ compare: "=", relId: this.CONFIG.viewAttrIds.圈与圈的使用关系_圈定义, val: currentCircle["resource_detail_id"] }], "资源类型", sysCircle?.["resource_detail_id"]);
                if (Array.isArray(useCircleData) && useCircleData.length > 0) {
                    useCircleData.forEach((item) => {
                        let found = this.circleData.find((m) => m["resource_detail_id"] === item[this.CONFIG.viewAttrIds.圈与圈的使用关系_关联圈定义]);
                        if (found) circleOption.push(found);
                    });
                }
            }
            const dom = document.getElementById(sourceCircleIdItem["owner_resource_type_rel_id"]);
            if (dom) dom.option_value(circleOption); //circleOption
            if (!firstLoad) dom.value = currentCircle["resource_detail_id"];
        }

        //处理资源类型选项
        const resourceTypeItem = viewCol.find((m) => m["column_prop_id"] === this.CONFIG.attrIds.资源类型);
        if (resourceTypeItem) {
            const dom = document.getElementById(resourceTypeItem["owner_resource_type_rel_id"]);
            if (dom) dom.option_value(this.resourceTypes);
        }
    }

    /**
     * 操作过程的属性
     */
    OperatingProcessResourceAttr() {
        const viewData = this.$operateProcessParmForm.View;
        if (!viewData) return;
        let operatingProcessViewCols = viewData.view_columns;
        if (!operatingProcessViewCols || !Array.isArray(operatingProcessViewCols) || operatingProcessViewCols.length === 0) return;
        let found = operatingProcessViewCols.find((item) => item["owner_resource_type_rel_id"] == this.CONFIG.viewAttrIds.名称列);
        if (found) {
            let dom = document.getElementById(this.CONFIG.viewAttrIds.名称列);
            if (dom) dom.option_value();
        }
    }

    /**
     * 操作过程参数变化处理
     * @param {string} triggerType - 触发类型:circle|resource|view
     * @param {string} value - 当前变更的值
     * @param {Array} viewCol - 视图列数据
     */
    HandleOperateChange(triggerType, value, viewCol) {
        if (!triggerType || !Array.isArray(viewCol)) return;
        switch (triggerType) {
            case "circle":
                this.handleCircleChange(value, viewCol);
                break;
            case "resource":
                this.handleResourceChange(value, viewCol);
                break;
            case "view":
                this.handleViewChange(value, viewCol);
                break;
            default:
                console.warn("Unknown triggerType:", triggerType);
        }
    }

    /**
     * 处理来源圈变更逻辑
     */
    handleCircleChange(circleValue, viewCol) {
        // (1) 处理资源类型
        this.updateResourceType(circleValue, viewCol);
        // (2) 清空并设置名称列选项
        this.resetAttributeNameColumn();
        // (3) 清空资源视图
        this.resetResourceView(viewCol);
        // (4) 清空资源展现
        this.resetViewDisplay();
    }

    /**
     * 处理资源类型变更逻辑
     */
    handleResourceChange(resourceValue, viewCol) {
        // (1) 更新名称列选项
        this.updateAttributeNameColumn(resourceValue);
        // (2) 更新资源视图选项
        this.updateResourceViewOptions(resourceValue, viewCol);
        // (3) 清空资源展现
        this.resetViewDisplay();
    }

    /**
     * 处理资源视图变更逻辑
     */
    handleViewChange(viewValue, viewCol) {
        //(1) 更新资源展现
        this.updateViewDisplayOptions(viewValue, viewCol);
        //(2)处理视图列相关(上级节点)
        this.updateParentNodeOptions(viewValue, viewCol);
    }

    /**
     * 更新资源类型选项
     */
    updateResourceType(circleValue, viewCol, clearValue = true) {
        //查找是否有资源类型的视图列
        const resourceTypeItem = viewCol.find((m) => m["column_prop_id"] === this.CONFIG.attrIds.资源类型);
        if (!resourceTypeItem) return;
        //获取资源类型的dom对象
        const resourceDom = document.getElementById(resourceTypeItem["owner_resource_type_rel_id"]);
        if (!resourceDom || typeof resourceDom.option_value !== "function") return;
        //根据圈ID获取对应资源与关系
        let resourceOption = this.resourceTypes;
        //圈ID存在且不为本圈时

        const currentCircle = this.circleData.find(m => m[this.CONFIG.viewAttrIds.圈定义_数据来源] === this.udscode);

        if (circleValue && circleValue !== currentCircle["resource_detail_id"]) {
            try {
                resourceOption = this.GetResourceOption(circleValue, false);
            } catch (e) {
                console.error("Failed to get resource option:", e);
            }
        }
        if (clearValue) resourceDom.value = "";
        resourceDom.option_value(resourceOption); //没有圈时，默认为本圈下的资源类型
    }

    /**
     * 重置名称列选项
     */
    resetAttributeNameColumn() {
        const attrColDom = document.getElementById(this.CONFIG.viewAttrIds.名称列);
        if (attrColDom && typeof attrColDom.option_value === "function") {
            attrColDom.value = "";
            attrColDom.option_value([]);
        }
    }

    /**
     * 更新名称列选项
     */
    updateAttributeNameColumn(resourceValue, clearValue = true) {
        const attrDom = document.getElementById(this.CONFIG.viewAttrIds.名称列);
        if (!attrDom || typeof attrDom.option_value !== "function") return;

        let options = [];
        try {
            options = this.GetResourceAttrOptionData(resourceValue);
        } catch (e) {
            console.error("Failed to fetch attribute options:", e);
        }
        if (clearValue) attrDom.value = "";
        attrDom.option_value(options);
    }

    /**
     * 更新资源视图选项
     */
    updateResourceViewOptions(resourceValue, viewCol, clearValue = true) {
        const resourceViewItem = viewCol.find((m) => m["column_prop_id"] === this.CONFIG.attrIds.资源视图);
        if (!resourceViewItem) return;

        const resourceViewDom = document.getElementById(resourceViewItem["owner_resource_type_rel_id"]);
        if (!resourceViewDom || typeof resourceViewDom.option_value !== "function") return;

        let resourceViewOption = [];
        if (resourceValue) {
            const resourceCircle = viewCol.find((m) => m["column_prop_id"] === this.CONFIG.attrIds.圈);
            let udsCodeId = "";
            if (resourceCircle) {
                const sourceCircleDom = document.getElementById(resourceCircle?.["owner_resource_type_rel_id"]);
                if (sourceCircleDom) {
                    udsCodeId = sourceCircleDom.value ?? "";
                }
            }
            //基于当前圈，获取对应资源视图
            try {
                resourceViewOption = this.GetResTypeViewList(resourceValue, udsCodeId);
            } catch (e) {
                console.error("Failed to fetch resource view list:", e);
            }
        }
        if (clearValue) resourceViewDom.value = "";
        resourceViewDom.option_value(resourceViewOption);
    }

    /**
     * 重置资源视图字段
     */
    resetResourceView(viewCol) {
        const resourceViewItem = viewCol.find((m) => m["column_prop_id"] === this.CONFIG.attrIds.资源视图);
        if (!resourceViewItem) return;

        const resourceViewDom = document.getElementById(resourceViewItem["owner_resource_type_rel_id"]);
        if (resourceViewDom && typeof resourceViewDom.option_value === "function") {
            resourceViewDom.value = "";
            resourceViewDom.option_value([]);
        }
    }

    /**
     * 更新视图展现选项
     */
    updateViewDisplayOptions(viewValue, viewCol, clearValue = true) {
        const viewDisplayDom = document.getElementById(this.CONFIG.viewAttrIds.视图展现);
        if (!viewDisplayDom || typeof viewDisplayDom.option_value !== "function") return;

        let viewDisplayOption = [];
        if (viewValue) {
            const resourceCircle = viewCol.find((m) => m["column_prop_id"] === this.CONFIG.attrIds.圈);
            let udsCodeId = "";
            if (resourceCircle) {
                const sourceCircleDom = document.getElementById(resourceCircle?.["owner_resource_type_rel_id"]);
                if (sourceCircleDom) {
                    udsCodeId = sourceCircleDom.value ?? "";
                }
            }
            //基于当前圈，获取对应资源视图
            try {
                viewDisplayOption = this.GetViewDisplay(viewValue, udsCodeId);
            } catch (e) {
                console.error("Failed to fetch resource viewDisplay:", e);
            }
        }
        if (clearValue) viewDisplayDom.value = "";
        viewDisplayDom.option_value(viewDisplayOption);
    }

    /**
     * 重置视图展现字段
     */
    resetViewDisplay() {
        const viewDisplayDom = document.getElementById(this.CONFIG.viewAttrIds.视图展现);
        if (viewDisplayDom && typeof viewDisplayDom.option_value === "function") {
            viewDisplayDom.value = "";
            viewDisplayDom.option_value([]);
        }
    }

    /**
     * 更新上级节点选项
     */
    updateParentNodeOptions(viewValue, viewCol, clearValue = true) {
        const parentNodeDom = document.getElementById(this.CONFIG.viewAttrIds.上级节点);
        if (!parentNodeDom || typeof parentNodeDom.option_value !== "function") return;

        let parentNodeDomOption = [];
        if (viewValue) {
            const resourceCircle = viewCol.find((m) => m["column_prop_id"] === this.CONFIG.attrIds.圈);
            let udsCodeId = "";
            if (resourceCircle) {
                const sourceCircleDom = document.getElementById(resourceCircle?.["owner_resource_type_rel_id"]);
                if (sourceCircleDom) {
                    udsCodeId = sourceCircleDom.value ?? "";
                }
            }
            //基于当前圈，获取对应资源视图
            try {
                parentNodeDomOption = this.GetViewCol(viewValue, udsCodeId);
            } catch (e) {
                console.error("Failed to fetch resource parentNode:", e);
            }
        }
        if (clearValue) parentNodeDom.value = "";
        parentNodeDom.option_value(parentNodeDomOption);
    }

    /**
     * 获取资源属性名称列选项
     * @param resourceValue -资源值
     * @returns
     */
    GetResourceAttrOptionData(resourceValue) {
        if (!resourceValue) return [];
        let optionData = [];
        let found = this.currentAllResData.find((m) => m["resource_detail_id"] == resourceValue);
        if (found && found["resource_category_id"]) {
            //(1)若当前选择为资源关系
            if (found["resource_category_id"] == "关系") {
                let matchCondition = [{ compare: "=", relId: this.CONFIG.viewAttrIds.资源关系与属性的关系_资源关系, val: resourceValue }];
                optionData = this.#GetDataByViewConditions(this.CONFIG.viewIds.资源关系与属性的关系_资源关系的属性列表_关系属性, false, matchCondition, "资源类型");
            } else {
                //(2)若当前选择为资源
                let matchCondition = [{ compare: "=", relId: this.CONFIG.viewAttrIds.资源与属性的关系_资源, val: resourceValue }];
                optionData = this.#GetDataByViewConditions(this.CONFIG.viewIds.资源与属性的关系_资源的属性列表_资源属性, false, matchCondition, "资源类型");
            }

            if (optionData.length === 0) return [];
            optionData.forEach((item) => {
                item[this.CONFIG.viewAttrIds.属性_名称] = item[this.CONFIG.viewAttrIds.资源与属性的关系_属性名称] ? item[this.CONFIG.viewAttrIds.资源与属性的关系_属性名称] : item[this.CONFIG.viewAttrIds.资源关系与属性的关系_关系属性名称];
            });
        }
        return optionData;
    }

    /**
     * 根据资源类型获取下面的视图
     * @param {string} resTypeId - 资源类型ID
     * @param {string} udsCodeId - udsCodeID
     */
    GetResTypeViewList(resTypeId, udsCodeId) {
        if (!resTypeId) return [];
        let resDetail = [];
        //判断是否为多资源视图
        if (resTypeId === this.multipleViewId) {
            resDetail = this.#GetDataByViewConditions(this.CONFIG.viewIds.视图_多资源纵向视图列表, false, [{ compare: "=", relId: this.CONFIG.viewAttrIds.视图_视图类型, val: "多资源纵向界面视图" }], "资源类型", udsCodeId, this.CONFIG.resourceIds.视图);
        } else {
            const found = this.currentAllResData.find((m) => m["resource_detail_id"] === resTypeId);
            if (!found) return [];
            let relId = found["resource_category_id"] === "关系" ? this.CONFIG.relationIds.资源关系与视图定义关系 : this.CONFIG.relationIds.资源类型界面视图定义关系;
            resDetail = this.#GetDataByViewConditions(this.CONFIG.viewIds.视图allViewId, true, [{ compare: "=", relId: relId, val: resTypeId }], "资源类型", udsCodeId, this.CONFIG.resourceIds.视图);
        }
        return resDetail.length > 0 ? resDetail : [];
    }

    /**
     * 根据视图ID获取下面的的展现
     * @param {string} viewId - 视图ID
     * @param {string} udsCodeId - udsCodeID
     */
    GetViewDisplay(viewId, udsCodeId) {
        if (!viewId) return [];
        let resDetail = this.#GetDataByViewConditions(this.CONFIG.viewIds.视图展现_视图展现类型列表, false, [{ compare: "=", relId: this.CONFIG.relationIds.视图与视图展现的关系, val: viewId }], "资源类型", udsCodeId);
        return Array.isArray(resDetail) && resDetail.length > 0 ? resDetail : [];
    }

    /**
     * 根据视图ID获取下面的视图列
     * @param {string} viewId - 视图ID
     * @param {string} udsCodeId - udsCodeID
     */
    GetViewCol(viewId, udsCodeId) {
        if (!viewId) return [];
        let resDetail = this.#GetDataByViewConditions(this.CONFIG.viewIds.视图_视图列关系选项视图, false, [{ compare: "=", relId: this.CONFIG.relationIds.视图列关系, val: viewId }], "资源类型", udsCodeId);
        return Array.isArray(resDetail) && resDetail.length > 0 ? resDetail : [];
    }

    /**
     * 获取操作过程参数视图数据
     * @param {string} operateProcessId - 操作过程ID
     */
    GetOperatingProcessViewData(operateProcessId) {
        let viewId = ""; //视图ID
        //(1)获取对应的视图ID
        let operateProcessDetail = this.#GetDataByViewConditions(this.CONFIG.viewIds.操作过程定义_操作过程列表, false, [{ compare: "=", relId: "resource_detail_id", val: operateProcessId }], "资源类型", null, this.CONFIG.resourceIds.操作过程定义);
        if (!Array.isArray(operateProcessDetail) || operateProcessDetail.length == 0 || !operateProcessDetail[0][this.CONFIG.viewAttrIds.操作过程定义_操作过程参数视图]) {
            this.$operateProcessParmForm.View = undefined;
            return "";
        }
        viewId = operateProcessDetail[0][this.CONFIG.viewAttrIds.操作过程定义_操作过程参数视图]; //操作过程视图ID
        //(2)根据视图ID获取视图结构数据
        let viewData = this.#GetResourceViewDataForSetUp(viewId);
        if (viewData) {
            //this.$operateProcessParmForm.AllowSwitchDomain = true;
            this.$operateProcessParmForm.View = viewData;
        }
        return { viewId: viewId, viewData: viewData };
    }

    /**
     * 获取界面数据
     */
    SaveOperateProcessData() {
        // 执行必填校验
        if (!this.validateRequiredFields()) {
            return;
        }
        // 获取操作过程和参数数据
        const { operateProcessData, operateProcessViewData, interServiceViewData } = this.getComponentData();
        if (!operateProcessData) {
            return;
        }
        // 组装操作过程数据
        let saveOperateProcessData = [];
        operateProcessData.save_sign = 1;
        operateProcessData["resource_type_id"] = this.CONFIG.resourceIds.视图操作过程;
        operateProcessData["resource_view_id"] = this.CONFIG.viewIds.视图操作过程_视图操作编辑;
        operateProcessData["resource_detail_id"] = operateProcessData["resource_detail_id"] ? operateProcessData["resource_detail_id"] : uuid();
        saveOperateProcessData.push(operateProcessData);

        //组装操作过程参数
        let operateProcessParmData = this.$operateProcessParmForm.data;
        if (typeof operateProcessParmData === "object" && operateProcessViewData?.view_columns?.length > 0) {
            operateProcessParmData[this.CONFIG.relationIds.过程参数与操作过程关系] = operateProcessData["resource_detail_id"];
            operateProcessParmData["save_sign"] = 1;
            operateProcessParmData["resource_type_id"] = this.CONFIG.resourceIds.操作过程参数定义;
            operateProcessParmData["resource_detail_id"] = uuid();
        }
        //获取最新的数据值
        if (interServiceViewData?.view_columns?.length > 0) {
            const currentInterServiceData = this.$internalServicesForm.data;
            if (currentInterServiceData) {
                for (let key in currentInterServiceData) {
                    if (currentInterServiceData.hasOwnProperty(key) && this.isValidUUID(key)) {
                        operateProcessParmData[key] = currentInterServiceData[key];
                    }
                }
            }
        }
        if (operateProcessViewData?.view_columns?.length > 0 && typeof operateProcessParmData === "object") saveOperateProcessData.push(operateProcessParmData);

        return { operateProcessData: operateProcessData, operateProcessParmData: operateProcessParmData, internalServiceView: this.$internalServicesForm.View };
    }

    /**
     * 验证必填字段
     */
    validateRequiredFields() {
        // 验证操作编辑必填项
        if (!this.$operateProcessForm.reportValidity()) {
            return false;
        }
        // 验证操作过程参数必填项
        const operateProcessViewData = this.$operateProcessParmForm.View;
        if (operateProcessViewData?.view_columns?.length > 0) {
            if (!this.$operateProcessParmForm.reportValidity()) {
                return false;
            }
        }
        // 验证内部服务操作过程参数必填项
        const interServiceViewData = this.$internalServicesForm.View;
        if (interServiceViewData?.view_columns?.length > 0) {
            if (!this.$internalServicesForm.reportValidity()) {
                return false;
            }
        }

        return true;
    }

    /**
     * 获取组件数据
     */
    getComponentData() {
        return {
            operateProcessData: this.$operateProcessForm.data,
            operateProcessViewData: this.$operateProcessParmForm.View,
            interServiceViewData: this.$internalServicesForm.View,
        };
    }

    /**
     * 获取资源类型选项内容
     * @param {string} udsCodeId 圈ID
     * @param {string} getUseCircleData 是否获取使用圈数据
     */
    GetResourceOption(udsCodeId = "", getUseCircleData = false) {
        const resourceResult = this.GetResourceTypeBySysId(udsCodeId, getUseCircleData);
        if (!resourceResult.Success) return [];
        const resourceData = resourceResult.Data;
        if (!Array.isArray(resourceData) || resourceData.length === 0) return [];
        let resourceOption = [];
        resourceData.forEach((item) => {
            let obj = {};
            obj[this.CONFIG.viewAttrIds.资源与属性的关系_名称] = item.resource_name;
            obj["resource_detail_id"] = item.resource_type_id;
            obj["resource_type_id"] = this.CONFIG.resourceIds.资源;
            obj["resource_category_id"] = item.resource_category_id; //若为资源关系，则为关系;若为资源，则为当前资源ID
            resourceOption.push(obj);
        });
        this.currentAllResData = resourceOption;
        return resourceOption;
    }

    /**
     * 根据系统ID获取当前系统下的资源类型
     * @param {string} udsCodeId 圈ID
     * @param {string} getUseCircleData 是否获取使用圈数据
     */
    GetResourceTypeBySysId(udsCodeId, getUseCircleData) {
        try {
            let ret = hrsGet(`/api/FormalResourceType/GetResourceByUdsCodeId?udsCodeId=${udsCodeId}&getUseCircleData=${getUseCircleData}`, "", { udsCode: this.udscode });
            if (!ret.Success) {
                HrsMsg.ShowError("获取资源明细内容失败：" + ret.Msg);
                return { Success: false, Data: null };
            }
            return { Success: true, Data: ret.Data };
        } catch (error) {
            HrsMsg.ShowError("获取资源明细内容网络异常，请检查网络连接");
            return { Success: false, Data: null };
        }
    }

    /**
     * 判断字符串是否为UUID
     * @param {string} uuid 字符串
     */
    isValidUUID(uuid) {
        return this.UUID_REGEX.test(uuid);
    }

    /**
     * 根据视图ID获取视图结构数据
     * @param {*} viewId 视图ID
     * @returns
     */
    #GetResourceViewDataForSetUp(viewId) {
        let ret = hrsGet(`/api/FormalResourceView/GetResourceViewDataForSetUp?resViewId=${viewId}`, "", {
            udsCode: this.udscode,
        });
        return ret.Success ? ret.Data : null;
    }

    /**
     * 多个条件关系获取指定视图数据
     * @param {string} _viewId 视图ID
     * @param {boolean} _isOr 条件关系-true：or；false：and
     * @param {object} _conditions 选择条件，数组，格式 [{ "relId": "病人ID", "compare": "=", "val": Common.zlval(Url参数.字段.pati_id) }]
     * @param {string} _source 视图来源 [可选,默认为资源类型]
     * @param {boolean} _isSwitch 是否支持切圈 [可选,默认为false]
     * @param {string} [udsCodeId=null] 指定统一数据源ID [可选,默认为""]
     */
    #GetDataByViewConditions(_viewId, _isOr, _conditions, _source = "资源类型", udsCodeId = null, resTypeId = null) {
        let data = [];
        try {
            let input = { source: _source, viewId: _viewId, isOr: _isOr, matching: _conditions };
            if (udsCodeId) input["udsCodeId"] = udsCodeId;
            if (resTypeId) input["resTypeId"] = resTypeId;
            let ret = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify(input), "", { udsCode: this.udscode });
            if (ret.Success) {
                data = ret.Data;
            } else {
                console.log("获取资源明细数据失败：" + ret.Msg);
            }
        } catch (error) {
            console.error(`获取数据失败：${error}`);
        }
        return data;
    }
}
