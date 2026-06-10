//=====================================
//创 建 人：CQS
//创建时间：2026-01-13 14:22:49
//功能说明：移动端按钮组
//=====================================
import { HtmlComponent } from "/runtime/component/baseComponent.js?v=[import-ver]";
import { ButtonTool } from "/runtime/utils/extendtools.js?v=[import-ver]";
import { OperationExec } from "/runtime/operation/operation.js?v=[import-ver]"
import { Expression } from "/runtime/utils/expression.js?v=[import-ver]"
export class MobileButtonGroup extends HtmlComponent {
    constructor(options) {
        super(options);
    }
    static baseDependencies = [
        "/runtime/component/MobileButtonGroup/index.css?v=[import-ver]",
    ];

    static _propertiesDesInfo = [];
    #buttonConfig = JSON.parse(JSON.stringify(this.Properties.GetValue("操作明细") ?? {}));
    #beforeSelectConfig = null;
    #操作定义 = {
        操作类型: "d7bdb5fe-7909-42df-877e-aef99d96009b",
    }

    //扩展工具
    ExtendTools() {
        let _this = this;
        return [
            ...super.ExtendTools(),
            {
                type: ButtonTool,
                caption: "",
                title: "修改配置",
                icon: `<svg t="1745744255958" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="15657" width="16" height="16"><path d="M394.24 582.217143a20.772571 20.772571 0 0 0-16.822857-7.021714 45.348571 45.348571 0 0 0-12.434286 24.576l-40.96 163.254857a12.361143 12.361143 0 0 0 12.580572 12.288L468.114286 717.385143a52.662857 52.662857 0 0 0 31.451428-24.576 67.876571 67.876571 0 0 0-20.699428-29.842286L394.459429 582.217143H394.24z m64-67.876572l87.04 78.409143a26.185143 26.185143 0 0 0 37.449143-1.755428l260.827428-294.326857a27.062857 27.062857 0 0 0-2.194285-38.034286l-87.04-78.409143a26.697143 26.697143 0 0 0-37.449143 1.755429v0.585142L456.045714 476.306286a27.062857 27.062857 0 0 0 2.121143 38.034285zM808.96 137.508571l84.48 78.994286a24.722286 24.722286 0 0 0 36.571429-1.755428l14.189714-16.969143a28.525714 28.525714 0 0 0-2.048-38.619429l-84.48-78.994286a25.161143 25.161143 0 0 0-35.108572 0.585143 15.945143 15.945143 0 0 0-1.243428 1.755429l-14.116572 16.384a28.525714 28.525714 0 0 0 1.755429 38.619428z" fill="currentColor" p-id="15658"></path><path d="M547.547429 62.171429H241.371429A178.688 178.688 0 0 0 62.171429 239.908571v544.182858a178.688 178.688 0 0 0 179.2 177.737142H782.628571a178.761143 178.761143 0 0 0 179.273143-177.737142V479.817143a55.369143 55.369143 0 1 0-110.738285 0v304.274286a67.949714 67.949714 0 0 1-68.461715 66.852571H241.371429a67.949714 67.949714 0 0 1-68.461715-66.998857V239.908571a67.876571 67.876571 0 0 1 68.388572-66.852571h306.249143a55.442286 55.442286 0 1 0 0-110.884571z" fill="currentColor" p-id="15659"></path></svg>`,
                onClick: async () => {
                    _this.#OpenConfig(true);
                }
            }
        ];
    }

    /**
    * 获取当前明细数据
    * @returns 
    */
    GetCurrentData() {

    }

    /**
     * 获取资源编辑权限
     * @returns {boolean} 返回当前权限状态
     * @description 获取当前对象的权限状态值
     */
    GetPowerState() {

    }

    Dispose() {
        super.Dispose();

    }

    /**渲染事件（执行html渲染） */
    Render() {
        super.Render();
        if (this.IsDesignMode == true) {
            if (Object.keys(this.#buttonConfig).length === 0) {
                this.#DesignerInit();
            }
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

    }

    /**
     * 设计态初始化
     */
    #DesignerInit() {
        this.Container.innerHTML = `
        <div class="weui-tab zl-mobile-button-group">
            <div class="weui-tabbar zl-mobile-button-group-tabbar"></div>
        </div>
        `;
        //默认创建两个切换卡
        this.#buttonConfig = {
            horizontal: false,  //图标是否横向排列
            buttons: [
                {
                    id: uuid(),
                    buttonCaption: "按钮"
                }
            ]
        };
        this.#RenderButtons();
        this.Properties.SetValue("操作明细", this.#buttonConfig);
    }

    #Init() {
        this.#RenderButtons();
    }

    /**
     * 打开配置弹窗
     */
    #OpenConfig() {
        const _this = this;
        layer.open({
            type: 1,
            moveOut: true,
            shadeClose: true,
            title: '按钮配置',
            shade: 0.3,
            area: ['80vw', "80vh"],
            btn: ['确定', '取消'],
            content: `<div class="hrs-mobile-button-group-config-container"></div>`,
            success: function (layerObj, index) {
                let configContainer = layerObj.find(".hrs-mobile-button-group-config-container")[0];
                configContainer.innerHTML = `
                <div class="hrs-mobile-button-group-config-public-property-container">
                    <label class="hrs-mobile-button-group-config-public-property-item">
                        <input type="checkbox" class="hrs-mobile-button-group-config-icon-horizontal-input">
                        <span>图标横向排列</span>
                    </label>
                    <label class="hrs-mobile-button-group-config-public-property-item">
                        <input type="checkbox" class="hrs-mobile-button-group-config-circle-input">
                        <span>显示为圆形</span>
                    </label>
                </div>
                <div class="hrs-mobile-button-group-config-content">
                    <div class="hrs-mobile-button-group-config-button-list-container">
                        <div class="hrs-mobile-button-group-config-button-list-add-button">+添加按钮</div>
                        <table class="hrs-mobile-button-group-config-button-list-table"></table>
                    </div>
                    <div class="hrs-mobile-button-group-config-iframe-container">
                        <iframe src="/runtime/module/zlbutton/zlbuttonOperCfg.html?v=[import-ver]" class="hrs-mobile-button-group-config-iframe"></iframe>
                    </div>
                </div>
                `;

                //iframe
                const iframeDom = configContainer.querySelector(".hrs-mobile-button-group-config-iframe");

                //图标排列方向
                const horizontalDom = configContainer.querySelector(".hrs-mobile-button-group-config-icon-horizontal-input");
                horizontalDom.checked = _this.#buttonConfig.horizontal;

                //显示为圆形
                const circleDom = configContainer.querySelector(".hrs-mobile-button-group-config-circle-input");
                circleDom.checked = _this.#buttonConfig.circle;

                //添加按钮事件
                const addButtonDom = configContainer.querySelector(".hrs-mobile-button-group-config-button-list-add-button");
                addButtonDom.onclick = function () {
                    CacheButtonConfig();
                    const addConfig = {
                        id: uuid(),
                        buttonCaption: ""
                    }
                    AddTr(addConfig, false, true);
                    //添加缓存
                    _this.#buttonConfig.buttons.push(addConfig);
                    ShowButtonConfig(addConfig.id);
                }

                //将按钮数据渲染到表格中
                _this.#buttonConfig.buttons.forEach((config, index) => {
                    AddTr(config, index === 0, index === 0);
                });

                //默认选中第一行按钮
                iframeDom.onload = function () {
                    if (_this.#buttonConfig.buttons.length > 0) {
                        const defaultButtonID = _this.#buttonConfig.buttons[0].id;
                        ShowButtonConfig(defaultButtonID);
                    }
                }

                //展示单个按钮的配置信息
                function ShowButtonConfig(buttonId) {
                    let buttonConfig = _this.#buttonConfig.buttons.find((item) => item.id === buttonId);
                    _this.#beforeSelectConfig = buttonConfig;   //缓存上次选中的按钮配置
                    let iframeWin = iframeDom.contentWindow;
                    iframeWin.InitCfg({
                        webApiEnv: webapi,
                        cfg: buttonConfig ?? {},
                        componentList: [..._this.Properties.Instance.Owner.ComponentList.values()],
                        udsCode: webapi.udsCode
                    });
                    setTimeout(() => {
                        _this.#CheckComponentOperation(iframeDom, buttonId);
                    }, 500);
                }

                //添加按钮行
                function AddTr(config, selected, focus) {
                    const table = configContainer.querySelector(".hrs-mobile-button-group-config-button-list-table");
                    let tr = document.createElement("tr");
                    tr.setAttribute("data-id", config.id);
                    if (selected) tr.classList.add("hrs-mobile-button-group-config-button-list-tr-selected");
                    tr.innerHTML = `
                    <td>
                        <input type="text" placeholder="请输入按钮名称" class="hrs-mobile-button-group-config-button-list-name-input" value="${config.buttonCaption ?? ""}">
                    </td>
                    <td>
                        <span class="hrs-mobile-button-group-config-button-list-delete-button">
                            <svg t="1768294295553" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="5673" width="16" height="16"><path d="M519.620465 0c-103.924093 0-188.511256 82.467721-192.083349 185.820279H85.015814A48.91386 48.91386 0 0 0 36.101953 234.686512a48.91386 48.91386 0 0 0 48.913861 48.866232h54.010046V831.345116c0 102.852465 69.822512 186.844279 155.909954 186.844279h439.200744c86.087442 0 155.909953-83.491721 155.909954-186.844279V284.100465h48.91386a48.91386 48.91386 0 0 0 48.913861-48.890046 48.91386 48.91386 0 0 0-48.913861-48.866233h-227.756651A191.559442 191.559442 0 0 0 519.620465 0z m-107.234232 177.080558c3.548279-49.771163 46.627721-88.540279 99.851907-88.540279 53.224186 0 96.327442 38.745302 99.351813 88.540279h-199.20372z m-111.997024 752.044651c-30.981953 0-65.083535-39.15014-65.083535-95.041488V287.744h575.488v546.839814c0 55.915163-34.077767 95.041488-65.059721 95.041488H300.389209v-0.500093z" fill="#D81E06" p-id="5674"></path><path d="M368.116093 796.814884c24.361674 0 44.27014-21.670698 44.27014-48.818605v-278.623256c0-27.147907-19.908465-48.818605-44.27014-48.818604-24.33786 0-44.27014 21.670698-44.27014 48.818604v278.623256c0 27.147907 19.360744 48.818605 44.293954 48.818605z m154.933581 0c24.361674 0 44.293953-21.670698 44.293954-48.818605v-278.623256c0-27.147907-19.932279-48.818605-44.293954-48.818604-24.33786 0-44.27014 21.670698-44.270139 48.818604v278.623256c0 27.147907 19.932279 48.818605 44.293953 48.818605z m132.810419 0c24.33786 0 44.27014-21.670698 44.27014-48.818605v-278.623256c0-27.147907-19.932279-48.818605-44.27014-48.818604s-44.27014 21.670698-44.27014 48.818604v278.623256c0 27.147907 19.360744 48.818605 44.27014 48.818605z" fill="#D81E06" p-id="5675"></path></svg>
                        </span>
                        </span>
                    </td>
                    `;
                    table.appendChild(tr);

                    //输入框
                    const nameDom = tr.querySelector(".hrs-mobile-button-group-config-button-list-name-input");
                    if (focus) nameDom.focus();
                    //失去焦点时，更新名称
                    nameDom.onblur = function () {
                        config.buttonCaption = nameDom.value;
                    }

                    //删除
                    const deleteDom = tr.querySelector(".hrs-mobile-button-group-config-button-list-delete-button");
                    deleteDom.onclick = function (e) {
                        e.stopPropagation();
                        //删除缓存
                        _this.#buttonConfig.buttons = _this.#buttonConfig.buttons.filter((item) => item.id !== config.id);

                        //如果存在下一个按钮，则选中下一个按钮，否则选中上一个按钮，如果是最后一个按钮，则清空配置信息
                        if (_this.#beforeSelectConfig.id === config.id) {
                            _this.#beforeSelectConfig = null;
                            let nextTr = tr.nextElementSibling;
                            if (nextTr) {
                                nextTr.click();
                            } else {
                                let prevTr = tr.previousElementSibling;
                                if (prevTr) {
                                    prevTr.click();
                                } else {
                                    ShowButtonConfig();
                                }
                            }
                        }

                        //删除dom
                        tr.remove();
                    }

                    //切换按钮时切换配置信息
                    tr.onclick = function () {
                        //添加选中样式
                        const beforeSelectTr = configContainer.querySelector(`.hrs-mobile-button-group-config-button-list-tr-selected`);
                        if (beforeSelectTr === tr) return;
                        CacheButtonConfig();
                        ShowButtonConfig(config.id);

                        if (beforeSelectTr) beforeSelectTr.classList.remove("hrs-mobile-button-group-config-button-list-tr-selected");
                        tr.classList.add("hrs-mobile-button-group-config-button-list-tr-selected");
                    }
                }

                //缓存按钮配置
                function CacheButtonConfig() {
                    if (!_this.#beforeSelectConfig) return;
                    let iframeWin = iframeDom.contentWindow;
                    const data = iframeWin.GetCfg();
                    let findConfig = _this.#buttonConfig.buttons.find((item) => item.id === _this.#beforeSelectConfig.id);
                    for (let key in data) {
                        findConfig[key] = data[key];
                    }

                    //获取非部件操作的自定义代码
                    if (data.type === "自定义代码") {
                        let iframeDoc = iframeDom.contentDocument || iframe.contentWindow.document
                        const sideLeft = iframeDoc.querySelector(".container-fluid").querySelector(".sideLeft");
                        const formContainer = sideLeft.querySelector("zl-form").querySelector(".zl-form-record-container");
                        const findCustomCode = formContainer.querySelector(".hrs-mobile-button-group-custom-code-input");
                        if (findCustomCode) {
                            const findCustomCodeInput = findCustomCode.querySelector("hrs-expressiontext");
                            findConfig.customCode = findCustomCodeInput.value;
                        }
                    }
                }
            },
            yes: function (index, layerObj) {
                layer.close(index);
                let configContainer = layerObj.find(".hrs-mobile-button-group-config-container")[0];

                //图标排列方向
                const directionDom = configContainer.querySelector(".hrs-mobile-button-group-config-icon-horizontal-input");
                _this.#buttonConfig.horizontal = directionDom.checked;

                //显示为圆形
                const circleDom = configContainer.querySelector(".hrs-mobile-button-group-config-circle-input");
                _this.#buttonConfig.circle = circleDom.checked;

                //获取iframe
                const iframeDom = configContainer.querySelector(".hrs-mobile-button-group-config-iframe");

                //最后一个修改的按钮可能没有触发点击事件或者blur事件，所以需要手动缓存一次
                if (_this.#beforeSelectConfig.id) {
                    let iframeWin = iframeDom.contentWindow;
                    const data = iframeWin.GetCfg();
                    let findConfig = _this.#buttonConfig.buttons.find((item) => item.id === _this.#beforeSelectConfig.id);
                    for (let key in data) {
                        findConfig[key] = data[key];
                    }

                    //获取非部件操作的自定义代码
                    if (data.type === "自定义代码") {
                        let iframeDoc = iframeDom.contentDocument || iframe.contentWindow.document
                        const sideLeft = iframeDoc.querySelector(".container-fluid").querySelector(".sideLeft");
                        const formContainer = sideLeft.querySelector("zl-form").querySelector(".zl-form-record-container");
                        const findCustomCode = formContainer.querySelector(".hrs-mobile-button-group-custom-code-input");
                        if (findCustomCode) {
                            const findCustomCodeInput = findCustomCode.querySelector("hrs-expressiontext");
                            findConfig.customCode = findCustomCodeInput.value;
                        }
                    }
                }
                _this.Properties.SetValue("操作明细", _this.#buttonConfig);

                //重新渲染按钮
                _this.#RenderButtons();
            },
            cancel: function () {
                _this.#buttonConfig = JSON.parse(JSON.stringify(_this.Properties.GetValue("操作明细") ?? {}));  //点击右上角关闭按钮时，重置配置信息
            },
            btn2: function () {
                _this.#buttonConfig = JSON.parse(JSON.stringify(_this.Properties.GetValue("操作明细") ?? {}));  //点击取消按钮时，重置配置信息
            }
        });
    }

    /**
     * 检查按钮是否为部件操作
     * @param {*} iframeDom 按钮所在的iframe
     * @param {*} buttonId 按钮id
     */
    #CheckComponentOperation(iframeDom, buttonId) {
        const _this = this;
        let iframeDoc = iframeDom.contentDocument || iframe.contentWindow.document;
        const sideLeft = iframeDoc.querySelector(".container-fluid").querySelector(".sideLeft");
        const formContainer = sideLeft.querySelector("zl-form").querySelector(".zl-form-record-container");
        const operTypeDom = formContainer.querySelector(`.Data[data-id="${this.#操作定义.操作类型}"]`);
        operTypeDom.option_value("顺序操作,自定义代码");//重新设置操作类型的值，添加自定义代码选项
        operTypeDom.addEventListener("change", (e) => {
            if (e.target.value === "自定义代码") {
                _this.#ChangeShowType(iframeDom, buttonId, false);
            } else {
                _this.#ChangeShowType(iframeDom, buttonId, true);
            }
        })
        let buttonConfig = this.#buttonConfig.buttons.find((item) => item.id === buttonId);
        if (buttonConfig.type === "自定义代码") {
            _this.#ChangeShowType(iframeDom, buttonId, false);
        } else {
            _this.#ChangeShowType(iframeDom, buttonId, true);
        }
    }

    /**
     * 改变右侧明细部分的显示状态，和在底部追加代码输入框
     * @param {*} iframeDom 按钮所在的iframe
     * @param {*} buttonId 按钮id
     * @param {*} isComponentOperation 是否为部件操作
     */
    #ChangeShowType(iframeDom, buttonId, isComponentOperation) {
        let iframeDoc = iframeDom.contentDocument || iframe.contentWindow.document;
        const sideLeft = iframeDoc.querySelector(".container-fluid").querySelector(".sideLeft");
        const formContainer = sideLeft.querySelector("zl-form").querySelector(".zl-form-record-container");
        const stepArea = iframeDoc.querySelector(".container-fluid").querySelector(".stepArea");
        const $customCode = $(`
            <div class="record-item hrs-mobile-button-group-custom-code-input" style="width: 100%; height: auto;position: relative;padding-bottom: 5px;">
                <div class="record-label " title=""
                    style="width: 100px; font-size: 14px; align-items: center; justify-content: flex-start;color: var(--StrongBodyText);">
                    自定义代码</div>
                <div class="record-input" style="width: calc(100% - 100px);">
                    <hrs-expressiontext class="Data" type="text" data-showname="自定义代码"  data-environment-component="bd1803d6-cdfd-496a-894b-a229f82c0b2c,a9770b75-a6ed-4958-afb7-594d74d9f0ca,dcf96ba4-2d1a-475e-9960-f73e5081eb50,d61943d0-b0f7-4e40-b954-d5d2682ac4ef" data-expression-language="javascript">
                        <input type="text" class="form-control expression-text">
                        <button class="px-2 expression-edit" type="button">
                            <svg t="1735288782447" class="icon edit-svg" viewBox="0 0 1024 1024" version="1.1"
                                xmlns="http://www.w3.org/2000/svg" p-id="15148" width="18" height="18">
                                <path
                                    d="M881.322667 888.021333H142.677333a35.968 35.968 0 1 0 0 71.978667h738.645334a35.968 35.968 0 1 0 0-72.021333zM296.021333 770.005333l235.477334-99.712a33.109333 33.109333 0 0 0 10.24-6.826666l397.141333-397.184a72.234667 72.234667 0 0 0 0.213333-101.973334l-79.274666-79.317333a72.234667 72.234667 0 0 0-102.016 0.213333l-397.226667 397.226667a32 32 0 0 0-6.784 10.154667l-99.797333 235.434666a31.658667 31.658667 0 0 0 6.826666 35.072 31.573333 31.573333 0 0 0 35.2 6.912zM808.661333 136.106667l0.213334-0.213334 79.189333 79.189334-0.213333 0.213333L825.898667 277.333333l-79.189334-79.189333 61.994667-61.994667z m-391.68 391.68l278.784-278.784 79.189334 79.189333-278.784 278.826667-137.386667 58.197333 58.154667-137.386667z"
                                    fill="currentColor" p-id="15149"></path>
                            </svg></button>
                    </hrs-expressiontext>
                </div>
            </div>`)
        if (isComponentOperation) {
            stepArea.style.display = "block";
            sideLeft.style.removeProperty("flex");
            sideLeft.style.removeProperty("maxWidth");
            //移除自定义代码输入框
            const findCustomCode = formContainer.querySelector(".hrs-mobile-button-group-custom-code-input");
            if (findCustomCode) {
                findCustomCode.remove();
            }
        } else {
            stepArea.style.display = "none";
            sideLeft.style.flex = "1";
            sideLeft.style.maxWidth = "100%";

            //添加自定义代码输入框
            formContainer.appendChild($customCode[0]);
            //赋值
            let buttonConfig = this.#buttonConfig.buttons.find((item) => item.id === buttonId);
            const customCodeInput = $customCode[0].querySelector("hrs-expressiontext");
            customCodeInput.value = buttonConfig.customCode ?? "";
        }
    }


    /**
     * 渲染按钮
     */
    #RenderButtons() {
        const _this = this;
        const buttonContainer = this.Container.querySelector(".weui-tabbar");
        buttonContainer.innerHTML = "";
        const isHorizontal = this.#buttonConfig.horizontal;
        const isCircle = this.#buttonConfig.circle;
        this.#buttonConfig.buttons.forEach(config => {
            const buttonItemContainer = document.createElement('div');
            buttonItemContainer.innerHTML = `
            <div class="weui-tabbar__item zl-mobile-button-group-item${isHorizontal ? " hrs-mobile-button-group-horizontal" : ""}${isCircle ? " hrs-mobile-button-group-circle" : ""}" data-id="${config.id}">
                <div class="hrs-mobile-button-group-icon" style="display: inline-block; position: relative;">
                    ${config.Icon ?? ""}
                </div>
                <p class="weui-tabbar__label hrs-mobile-button-group-label">${config.buttonCaption}</p>
            </div>`;
            const buttonItem = buttonItemContainer.firstElementChild;
            buttonContainer.appendChild(buttonItem);

            buttonItem.addEventListener("click", (e) => {
                //移除之前的选择样式
                const beforeSelectItem = buttonContainer.querySelector(`.weui-bar__item_on`);
                if (beforeSelectItem) beforeSelectItem.classList.remove("weui-bar__item_on");
                //添加当前选择样式
                buttonItem.classList.add("weui-bar__item_on");

                //替换选择的部件
                if (config.type !== "自定义代码") {
                    const exeConfig = JSON.parse(JSON.stringify(config));
                    if (exeConfig.Operation && exeConfig.Operation.length > 0) {
                        exeConfig.Operation.forEach(oper => {
                            oper.ContextObj = _this.Owner.ComponentList.get(oper.ContextObj);
                        });
                    }
                    OperationExec.MultiComponentOperCall(exeConfig);
                } else {
                    if (config.customCode) Expression.ExecuteViewColumnExpression(config.customCode, {}, "", this);
                }
            })
        });
    }

}