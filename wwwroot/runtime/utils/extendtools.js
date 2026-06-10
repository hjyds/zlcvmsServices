import { OperationExec } from "/runtime/operation/operation.js?v=[import-ver]";
import { EventHelper } from "/runtime/utils/corehelper.js?v=[import-ver]";
import { TeamApi } from "/runtime/api/hrsqmapi.js?v=[import-ver]";

export class ToolFactory {
    static _regTools = new Map();

    //实例化
    static Instance(tool) {
        let toolElement = null;

        if (typeof tool.type === "string") {
            toolElement = new (ToolFactory._regTools.get(tool.type))(tool);// new (eval(tool.type))(tool);
        } else if (ExtendTool.isPrototypeOf(tool.type)) {
            toolElement = new tool.type(tool);
        } else if (typeof tool === "function") {
            toolElement = tool();
        }

        return toolElement;
    }


    /**
     * 初始化工具栏
     * @param {*} toolsBar 添加工具栏的容器
     * @param {*} tools 工具栏的配置项[{icon:"", type:"ButtonTool", showing:function(){}, disable:function(){}, onClick:function(){} },{}]
     */
    static ConfigTools(toolsBar, toolInfos) {
        if (toolsBar.children.length > 0) return;

        // 删除之前的工具栏
        //$(toolsBar).find(".lay_fast-tools").remove();



        // 添加工具
        ToolFactory.AttachTools(toolsBar, toolInfos);
    }

    static AttachTools(toolsBar, toolInfos) {
        toolInfos.forEach((tool) => {
            const toolElement = document.createElement("div");
            toolElement.classList.add("lay_fast-tool");

            if (tool.key) toolElement.setAttribute("id", tool.key);

            let toolIns = ToolFactory.Instance(tool);
            toolIns.Init(toolElement);
            toolIns.showing = tool.showing;
            toolIns.disable = tool.disable;

            toolElement.instance = toolIns;
            toolElement.appendChild(toolIns.CreateElement());

            toolsBar.appendChild(toolElement);
        });
    }


    static HasTools(toolsBar, toolKey) {
        const aryTool = toolsBar.querySelectorAll(".lay_fast-tool");
        if (!aryTool || aryTool.length <= 0) return false;

        return Array.from(aryTool).some(tool => {
            return tool.id === toolKey
        });
    }

    static RemoveTools(toolsBar, toolKey) {
        if (ToolFactory.HasTools(toolsBar, toolKey)) {
            let tool = toolsBar.querySelector(`#${toolKey}`);
            tool.instance.Dispose();
            tool.remove();
        }
    }

    static HideTools(toolsBar, toolKey) {
        if (ToolFactory.HasTools(toolsBar, toolKey)) {
            let tool = toolsBar.querySelector(`#${toolKey}`);

            if (tool) tool.style.display = "none";
        }
    }

    static ShowTools(toolsBar, toolKey) {
        if (ToolFactory.HasTools(toolsBar, toolKey)) {
            let tool = toolsBar.querySelector(`#${toolKey}`);

            if (tool) tool.style.display = "block";
        }
    }

    //刷新工具栏状态
    static RefreshToolStates(toolsBar) {
        const butons = toolsBar.querySelectorAll(".lay_fast-tool");
        for (let btnItem of butons) {
            if (btnItem.instance) {
                if (btnItem.instance.showing) btnItem.instance.showing(btnItem);
                if (btnItem.instance.disable) btnItem.instance.disable(btnItem);
            }
        }
    }


    //清理工具栏
    static DisposeTools(toolsBar) {
        const fastTools = toolsBar.querySelectorAll(".lay_fast-tool");

        for (let fastTool of fastTools) {
            if (fastTool.instance) fastTool.instance.Dispose();
            fastTool.remove();
        }
    }

    static RegExtendTool(extTool) {
        ToolFactory._regTools.set(extTool.name, extTool);
    }
}

/**
 * 基础工具
 */
export class ExtendTool {
    #tool;
    #parent;
    constructor(tool) {
        this.#tool = tool;
    }


    get Tool() {
        return this.#tool;
    }

    get Parent() {
        return this.#parent;
    }

    Init(parent) {
        this.#parent = parent;
    }


    /**
     * 获取元素
     */
    CreateElement() {
        return null;
    }

    //释放
    Dispose() {

    }
}

export class HtmlTool extends ExtendTool {
    constructor(tool) {
        super(tool);
    }

    CreateElement() {
        let htmlDiv = document.createElement("div");
        htmlDiv.classList.add("toolbar-html");

        htmlDiv.innerHTML = this.Tool.html;
        htmlDiv.setAttribute("title", this.Tool.title);

        return htmlDiv;
    }

    static {
        ToolFactory.RegExtendTool(HtmlTool);
    }
}

export class SplitTool extends ExtendTool {
    constructor(tool) {
        super(tool);
    }

    CreateElement() {
        let splitDiv = document.createElement("div");
        splitDiv.classList.add("toolbar-split");

        return splitDiv;
    }

    static {
        ToolFactory.RegExtendTool(SplitTool);
    }
}



/**
 * 按钮工具
 */
export class ButtonTool extends ExtendTool {
    #buttonElement;
    constructor(tool) {
        super(tool);
    }

    CreateElement() {
        this.#buttonElement;

        if (this.Tool.class) {
            this.#buttonElement = document.createElement("div");
            this.#buttonElement.classList.add(this.Tool.class);
        }
        else {
            this.#buttonElement = document.createElement("button");
        }

        if (this.Tool.id) this.#buttonElement.id = this.Tool.id;
        this.#buttonElement.classList.add("toolbar-btn");
        this.#buttonElement.classList.add("button");

        //buttonElement.addEventListener("click", this.Tool.onClick);
        if (this.Tool.icon?.indexOf("svg") >= 0) {
            this.#buttonElement.innerHTML = this.Tool.icon + (this.Tool.caption ?? "");
        }
        else {
            //添加文本显示
            if (this.Tool.caption) {
                this.#buttonElement.textContent = this.Tool.caption;
            }
        }
        // 添加文本提示
        if (this.Tool.title || this.Tool.desc) {
            this.#buttonElement.setAttribute("title", this.Tool.title || this.Tool.desc);
        }
        //添加自定义样式
        if (this.Tool.class) {
            let styles = this.Tool.class.split(" ");
            for (let style of styles) {
                this.#buttonElement.classList.add(style);
            }
        }

        if (this.Tool.onClick) {
            EventHelper.Bind(this.#buttonElement, "click", this.Tool.onClick);
        }

        if (this.Tool.onMouseDown) {
            EventHelper.Bind(this.#buttonElement, "mousedown", this.Tool.onMouseDown);
        }

        if (this.Tool.onCreated) {
            this.Tool.onCreated(this.#buttonElement, this.Tool);
        }

        return this.#buttonElement;
    }

    Dispose() {
        EventHelper.UnBind(this.#buttonElement);
    }

    static {
        ToolFactory.RegExtendTool(ButtonTool);
    }
}




export class DropdownTool extends ExtendTool {
    #dropdownElement;
    constructor(tool) {
        super(tool);
    }

    CreateElement() {
        let dropdownDiv = document.createElement("div");
        dropdownDiv.classList.add("dropdown");

        let toggleButton = document.createElement("button");
        toggleButton.classList.add("btn");
        toggleButton.classList.add("btn-secondary");
        toggleButton.classList.add("dropdown-toggle");
        toggleButton.setAttribute("type", "button");
        toggleButton.setAttribute("aria-expanded", "false");
        toggleButton.setAttribute("data-toggle", "dropdown");
        toggleButton.innerHTML = `${this.Tool.icon}${this.Tool.text}`;
        dropdownDiv.appendChild(toggleButton);

        let dropdownMenu = document.createElement("div");
        dropdownMenu.classList.add("dropdown-menu");

        //添加子级菜单项目
        for (let toolItem of this.Tool.items) {
            let menuItem = document.createElement("a");
            menuItem.classList.add("dropdown-item");
            menuItem.setAttribute("href", "#");


            menuItem.innerHTML = `${toolItem.icon}${toolItem.text}`;

            EventHelper.Bind(menuItem, "click", (e) => {
                setTimeout(() => {
                    toolItem.onClick(e);
                }, 1);
            });

            dropdownMenu.appendChild(menuItem);
        }

        dropdownDiv.appendChild(dropdownMenu);

        this.#dropdownElement = dropdownDiv;

        return dropdownDiv;
    }

    Dispose() {
        //事件释放处理
        let dropdownItems = this.#dropdownElement.querySelectorAll(".dropdown-item");
        for (let dropdownItem of dropdownItems) {
            EventHelper.UnBind(dropdownItem);
        }
    }

    static {
        ToolFactory.RegExtendTool(DropdownTool);
    }
}



export class ComboboxTool extends ExtendTool {
    constructor(tool) {
        super(tool);
    }

    CreateElement() {

        let $tag = $("<div>");
        let tool = this.Tool;

        let dxConfig = {
            dataSource: tool.options,
            displayExpr: "label",
            valueExpr: "value",
            value: tool.value,
            searchEnabled: true,
            useItemTextAsTitle: true,
            onValueChanged(e) {
                tool.onChange(e.component.option("value"));
            },
            ...tool.displayConfig
        }
        let instance;
        if (tool.mutiple) {
            dxConfig.showSelectionControls = true;
            dxConfig.applyValueMode = 'instantly';
            dxConfig.multiline = false;
            dxConfig.selectAllText = "全选";
            instance = $tag.dxTagBox(dxConfig).dxTagBox('instance');
        }
        else {
            instance = $tag.dxSelectBox(dxConfig).dxSelectBox('instance');
        }
        return $tag[0];

        /*
        const selectElement = document.createElement("select");
        this.Tool.options.forEach((option) => {
            const optionElement = document.createElement("option");
            optionElement.value = option.value;
            optionElement.innerHTML = option.label;
            selectElement.appendChild(optionElement);
        });
        EventHelper.Bind(selectElement, 'change', this.Tool.onChange);
        //selectElement.addEventListener("change", this.Tool.onChange);
        selectElement.value = this.Tool.value;
        return selectElement;
        */
    }

    //释放
    Dispose() {

    }

    static {
        ToolFactory.RegExtendTool(ComboboxTool);
    }
}




/**
* *********************************************************************** 
* 右键点击菜单 
*/
export class RightClickMenu {
    #targetElement;
    #contextObj;
    #option = {};
    #showingMenu;
    #toolBarButtons = [];

    /**
     * 构造函数
     * @param {object} contextObj 操作对象实例
     */
    constructor(contextObj) {
        this.id = contextObj.id || contextObj.Id || uuid();
        this.#contextObj = contextObj;
        this.#targetElement = contextObj.Container;
    }

    /**
     * 移除菜单
     */
    RemoveMenu() {
        let ele = document.getElementById(`RightClickMenu_${this.id}`);
        if (ele) {
            $(ele).dxContextMenu("dispose");
            ele.remove();
        }


    }

    /**
     * 加载右键菜单
     * @param {object} option {
     *     Opers:[] 自定义操作
     *     group:[] 自定义分组
     *     viewReadOnly:true 只读视图显示只读按钮
     *     toolBarContainer 工具栏容器
     *     appendBtn 追加按钮
     *     appendBtnPosition 追加按钮位置，before|after
     * }
     */
    Load(option) {
        this.#option = option;
        if (!this.#targetElement) return;
        this.#CreateButtons(option);
    }

    /**
     * 刷新工具栏状态
     */
    RefreshToolStates() {
        for (let i = 0; i < this.#toolBarButtons.length; i++) {
            const btn = this.#toolBarButtons[i];
            if (typeof (btn.showing) == "function") btn.showing(btn);
            if (typeof (btn.disable) == "function") btn.disable(btn);

            const visible = btn.visible ?? true;
            const disabled = btn.disabled ?? false;

            const $btnElement = this.#option.toolBarContainer.find(`[data-id="${btn.id}"]`);
            if (visible) {
                $btnElement.show();
            }
            else {
                $btnElement.hide();
            }
            if (disabled) {
                $btnElement.addClass("weui-btn_disabled");
            }
            else {
                $btnElement.removeClass("weui-btn_disabled");
            }
        }
    }

    /**
     * 创建工具栏和菜单
     * @param {*} Opers 
     */
    #CreateButtons() {
        let _this = this;
        let operGroups = Object.assign([], this.#option.group ?? []);
        let opers = (this.#option.Opers ?? []).filter(m => m.Position != "不显示");

        //读取功能分组
        let extFuncGroups = this.#contextObj.FuncGroup?.Groups ?? [];
        for (let extGroup of extFuncGroups) {
            operGroups.push(extGroup);
        }

        //读取扩展功能配置
        let extFuncs = this.#contextObj.Func?.Funcs ?? [];
        for (let extFunc of extFuncs) {
            opers.push(extFunc);
        }

        let toolBarButtons = [];
        let contextButtons = [];

        let getShowingHandler = function (operItem) {
            return function (item) {
                let isHide = false;
                if (operItem.HideCondition) {
                    try {

                        let conditionType = typeof (operItem.HideCondition);

                        if (conditionType == "function") {
                            isHide = operItem.HideCondition(_this);
                        }
                        else if (conditionType == "boolean") {
                            isHide = operItem.HideCondition;
                        }
                        else {
                            isHide = OperationExec.Expression(operItem.HideCondition, _this.#contextObj);
                        }
                    } catch (ex) {
                        zlHint.Error("执行右键禁用隐藏失败", operItem.HideCondition, ex);
                    }
                }
                if (window?.HrsEnv?.Release === true) {
                    item.visible = !isHide;
                    return;
                };
                if (isHide != true) {
                    let dataPermission = -1; //定义数据权限，1=R=只读，2=W=可写，3=M=最大权限，默认为最大权限
                    let btnPermission = -1;    //定义按钮权限，1=R=只读，2=W=可写，3=M=最大权限，默认为最大权限，-1表示不控制，始终显示
                    switch (item.AuthorityMode) {
                        case "R":
                            btnPermission = 1;
                            break;
                        case "W":
                            btnPermission = 2;
                            break;
                        case "M":
                            btnPermission = 3;
                            break;
                        case "Q":
                            btnPermission = 0;
                            break;
                    }
                    let selectData;
                    if (item.rowData) {
                        selectData = item.rowData;
                    } else {
                        selectData = _this.#contextObj.GetCurrentData();
                    }
                    if (selectData) {//有数据时更具数据权限来进行判断
                        if (selectData.is_edit == false) {
                            if (item.AuthorityMode !== "R") {
                                isHide = true;
                            }
                        } else {
                            switch (selectData.authority_type) {
                                case "R":
                                    dataPermission = 1;
                                    break;
                                case "W":
                                    dataPermission = 2;
                                    break;
                                case "M":
                                    dataPermission = 3;
                                    break;
                            }
                        }
                    } else {
                        //没有数据权限时使用资源的权限来进行判断
                        const power_state = _this.#contextObj.GetPowerState();
                        switch (power_state) {
                            case "R":
                                dataPermission = 1;
                                break;
                            case "W":
                                dataPermission = 2;
                                break;
                            case "M":
                                dataPermission = 3;
                                break;
                        }
                    }
                    if (btnPermission != -1 && dataPermission != -1) {  //按钮没有设置权限，则不控制
                        // if (_this.#option?.viewReadOnly == "True") {//只读视图只显示只读按钮
                        //     if (btnPermission !== 1) {   //不显示按钮权限大于数据权限的按钮
                        //         isHide = true;
                        //     }
                        // } else {
                        if (btnPermission > dataPermission) {   //不显示按钮权限大于数据权限的按钮
                            isHide = true;
                        }
                        // }
                    }
                }
                item.visible = !isHide;
            };
        }

        let getDisableHandler = function (operItem) {
            return function (item, e) {
                if (operItem.DisableCondition) {
                    let disable = false;
                    try {
                        let conditionType = typeof (operItem.DisableCondition);

                        if (conditionType == "function") {
                            disable = operItem.DisableCondition(_this);
                        }
                        else if (conditionType == "boolean") {
                            disable = operItem.DisableCondition;
                        }
                        else {
                            disable = OperationExec.Expression(operItem.DisableCondition, _this.#contextObj, item.rowData);//_this.RuningPage.expContext.ExecuteScript(_this, menuItem.DisableCondition);
                        }
                    } catch (ex) {
                        zlHint.Error("执行右键禁用条件失败", operItem.DisableCondition, ex);
                    }
                    if (disable) {
                        item.title = operItem.DisableTips ?? "";
                    }
                    item.disabled = disable;
                }
            };
        }

        //分组菜单
        operGroups.sort(function (a, b) {
            return a.Sno - b.Sno;
        });
        operGroups.forEach(group => {
            let icon = "";
            let iconType = "";
            if (group.Icon && group.Icon.indexOf("<svg") > -1) {
                icon = group.Icon;
                iconType = "svg";
            } else {
                icon = ["新增", "修改", "删除"].includes(group.Name) ? `/imags/${group.Name}.png` : "/imags/默认.png";
            }
            let oneMenu = {
                id: group.Id,
                beginGroup: false,
                caption: this.#option.showText === false ? "" : group.Name,
                text: group.Name,
                src: icon,
                iconType: iconType,
                items: [],
                data: group,
                title: group.OperDescription,
                AuthorityMode: group?.AutoCreateOper == true ? "Q" : group.AuthorityMode,
                showing: getShowingHandler(group),
                disable: getDisableHandler(group),
            }

            //顶部分割线
            if (group.Type == "分割线") {
                if (group.Position == "工具栏") {
                    if (toolBarButtons.length > 0 && toolBarButtons[toolBarButtons.length - 1].beginGroup != true) {
                        let oneMenu = {
                            beginGroup: true,
                            visible: false
                        }
                        toolBarButtons.push(oneMenu);
                    }
                } else {
                    if (contextButtons.length > 0 && contextButtons[contextButtons.length - 1].beginGroup != true) {
                        let oneMenu = {
                            beginGroup: true,
                            visible: false
                        }
                        contextButtons.push(oneMenu);
                    }
                }
            }


            //二级菜单
            let findChildren = opers.filter(m => m.OperGroupId == group.Id);
            findChildren.sort(function (a, b) {
                return a.OperSno - b.OperSno;
            });
            findChildren.forEach(oper => {
                let icon = "";
                let iconType = "";
                if (oper.Icon && oper.Icon.indexOf("<svg") > -1) {
                    icon = oper.Icon;
                    iconType = "svg";
                } else {
                    icon = ["新增", "修改", "删除"].includes(oper.Name) ? `/imags/${oper.Name}.png` : "/imags/默认.png";
                }
                let oneOper = {
                    id: oper.Id,
                    beginGroup: false,
                    caption: this.#option.showText === false ? "" : oper.Name,
                    text: oper.Name,
                    src: icon,
                    iconType: iconType,
                    data: oper,
                    title: oper.OperDescription,
                    AuthorityMode: oper?.AutoCreateOper == true ? "Q" : oper.AuthorityMode,
                    position: oper.Position,
                    showing: getShowingHandler(oper),
                    disable: getDisableHandler(oper),
                }

                if (group.Type == "二级菜单") {
                    oneMenu.items.push(oneOper);
                } else if (group.Type == "分割线") {
                    if (group.Position == "工具栏") {
                        toolBarButtons.push(oneOper);
                    } else {
                        contextButtons.push(oneOper);
                    }
                }

            });

            if (group.Type == "二级菜单") {
                if (group.Position == "工具栏") {
                    toolBarButtons.push(oneMenu);
                } else {
                    contextButtons.push(oneMenu);
                }
            } else if (group.Type == "分割线") {
                let oneMenu = {
                    beginGroup: true,
                    visible: false
                }
                if (group.Position == "工具栏") {
                    toolBarButtons.push(oneMenu);
                } else {
                    contextButtons.push(oneMenu);
                }
            }
        });

        //没有上级的菜单
        let noParentMenu = opers.filter(m => !m.OperGroupId);
        noParentMenu.sort(function (a, b) {
            return a.OperSno - b.OperSno;
        });
        noParentMenu.forEach(oper => {
            let icon = "";
            let iconType = "";
            if (oper.Icon && oper.Icon.indexOf("<svg") > -1) {
                icon = oper.Icon;
                iconType = "svg";
            } else {
                icon = ["新增", "修改", "删除"].includes(oper.Name) ? `/imags/${oper.Name}.png` : "/imags/默认.png";
            }
            let oneOper = {
                id: oper.Id,
                beginGroup: false,
                caption: this.#option.showText === false ? "" : oper.Name,
                text: oper.Name,
                src: icon,
                iconType: iconType,
                data: oper,
                title: oper.OperDescription,
                AuthorityMode: (oper?.AutoCreateOper == true ? "Q" : oper.AuthorityMode),
                position: oper.Position,
                showing: getShowingHandler(oper),
                disable: getDisableHandler(oper),
            }
            if (oper.Position == "工具栏") {
                toolBarButtons.push(oneOper);
            } else {
                contextButtons.push(oneOper);
            }
        });

        //工具栏
        this.#toolBarButtons = toolBarButtons;
        this.#CreateToolBar(toolBarButtons);

        //右键菜单
        if (this.#contextObj?.IsMobile || this.#contextObj?.ownerContextObj?.IsMobile) {
            this.mobileBtns = contextButtons;
        } else {
            this.#BindContextMenu(contextButtons);
        };
    }

    /**
     * 创建工具栏
     * @param {*} toolBarButtons 
     * @returns 
     */
    #CreateToolBar(toolBarButtons) {
        if (!this.#option?.toolBarContainer) return
        let _this = this;
        this.#option.toolBarContainer.html("");
        //追加按钮
        if ((this.#option?.appendBtn ?? []).length > 0) {
            if (this.#option.appendBtnPosition == "before") {
                toolBarButtons = this.#option.appendBtn.concat(toolBarButtons);
            } else {
                toolBarButtons = toolBarButtons.concat(this.#option.appendBtn);
            }
        }
        if (toolBarButtons.length > 0) {
            this.#option.toolBarContainer.parent().removeClass("view-table-toolbar-hide");
            this.#option.toolBarContainer.parent().addClass("view-table-toolbar-show");
        } else {
            this.#option.toolBarContainer.parent().removeClass("view-table-toolbar-show");
            this.#option.toolBarContainer.parent().addClass("view-table-toolbar-hide");
        }

        //创建工具栏
        for (let i = 0; i < toolBarButtons.length; i++) {
            const btn = toolBarButtons[i];
            if (typeof (btn.showing) == "function") btn.showing(btn);
            if (typeof (btn.disable) == "function") btn.disable(btn);

            if (btn.visible == false) continue;
            const disabled = btn.disabled ?? false;

            if (btn.beginGroup == true) {
                let $splitLine = $(`<div class="view-table-toolbar-split"></div>`);
                this.#option.toolBarContainer.append($splitLine);
            } else {
                let $toolBarItem = $(`<div class="view-table-toolbar-item"></div>`);
                this.#option.toolBarContainer.append($toolBarItem);

                if (this.#contextObj.IsMobile || this.#contextObj?.ownerContextObj?.IsMobile) {
                    let $mBtnElement = $(`<a data-id="${btn.id}" href="javascript:" role="button" class="weui-btn weui-btn_primary">${btn.caption ?? ""}</a>`);
                    if (disabled) {
                        $mBtnElement.addClass("weui-btn_disabled");
                        $mBtnElement.attr("disabled", "disabled");
                    } else {
                        $mBtnElement.click(function (e) {
                            e.preventDefault();
                            if (disabled) return;
                            OperationExec.Call(btn.data, _this.#contextObj);
                        });
                    }
                    $toolBarItem.append($mBtnElement);
                } else {
                    //下拉按钮
                    if (btn.items && btn.items.length > 0) {
                        let dropDownItems = [];
                        for (let j = 0; j < btn.items.length; j++) {
                            const subBtn = btn.items[j];
                            if (typeof (subBtn.showing) == "function") subBtn.showing(subBtn);
                            if (typeof (subBtn.disable) == "function") subBtn.disable(subBtn);

                            if (subBtn.visible == false) continue;
                            const subDisabled = subBtn.disabled ?? false;
                            dropDownItems.push(
                                {
                                    id: subBtn.id,
                                    text: subBtn.text,
                                    disabled: subDisabled,
                                    icon: _this.#GetBtnIcon(subBtn.src, subBtn.iconType),
                                    onClick: function (e) {
                                        let item = e.itemData;
                                        if (item.items && item.items.length > 0) return;  //有下级时，不响应上级操作
                                        if (item) {
                                            //新操作调用方式
                                            OperationExec.Call(item.data, _this.#contextObj);
                                        }
                                    }
                                }
                            )
                        };
                        if (dropDownItems.length > 0) {
                            $toolBarItem.dxDropDownButton({
                                text: btn.caption,
                                icon: _this.#GetBtnIcon(btn.src, btn.iconType),
                                disabled: disabled,
                                items: dropDownItems,
                                stylingMode: 'text',
                            });
                        }
                    } else {
                        $toolBarItem.dxButton({
                            id: btn.id,
                            text: btn.caption,
                            icon: _this.#GetBtnIcon(btn.src, btn.iconType),
                            stylingMode: 'text',
                            isAppendBtn: btn.isAppendBtn,
                            disabled: disabled,
                            hint: btn.title,
                            onClick: function (e) {
                                if (e.component.option("isAppendBtn") == true) { //在表格中编辑按钮
                                    btn.onAppendBtnClick(e);
                                } else {
                                    //新操作调用方式
                                    OperationExec.Call(btn.data, _this.#contextObj);
                                }
                            }
                        });
                    }
                }
            }
        };
    }

    /**
     * 右键菜单
     */
    #BindContextMenu(menuItems) {
        if (!menuItems || menuItems.length == 0) {
            //当没有菜单时，移除已有的菜单，因为存在手动指定部件视图的情况，当新的视图没有操作时，上次操作又没有移除菜单，导致菜单还在
            this.Container = document.getElementById(`RightClickMenu_${this.id}`);
            if (this.Container) {
                this.Container.remove();
            }
            return;
        }
        let _this = this;
        this.Container = document.getElementById(`RightClickMenu_${this.id}`);
        if (!this.Container) {
            const ele = document.createElement("div");
            ele.classList.add(`RightClickMenu_${this.id}`, 'component-menu');
            ele.id = `RightClickMenu_${this.id}`;
            ele._this = this;
            this.Container = ele;
            document.body.appendChild(ele);
        }
        $(_this.Container).dxContextMenu({
            dataSource: menuItems,
            width: 200,
            target: $(_this.#targetElement),
            itemTemplate: function (itemData, itemIndex, itemElement) {
                let template = $('<div title="' + (itemData?.title ?? "") + '" id="' + itemData.text + '"></div>');

                //图片路径
                if (itemData.src) {
                    if (itemData.iconType == "svg") {
                        template.append(`<span class="context-menu-icon">${itemData.src}</span>`);
                    } else {
                        try {
                            let src = JSON.parse(itemData.src);
                            let fileurl = TeamApi.GetFileServer();
                            if (Array.isArray(src) && src.length > 0) {
                                template.append('<img src="' + fileurl + "/File?fileid=" + src[0].fileid + '">');
                            }
                        } catch (ex) {
                            //默认图标
                            template.append('<img src="' + itemData.src + '">');
                        }
                    }
                }

                template.append('<span class="menuCaption">' + itemData.caption ?? "" + '</span>');

                if (itemData.items && itemData.items.length > 0) {
                    template.append("<span>&emsp;▶</span>");
                }
                return template;
            },
            onItemClick: function (e) {
                e.component.hide();
                let item = e.itemData;
                if (item.items && item.items.length > 0) return;  //有下级时，不响应上级操作
                if (item) {
                    //新操作调用方式
                    OperationExec.Call(item.data, _this.#contextObj);
                }
            },

            onShowing: function (e) {
                if (!menuItems) return;
                if (!_this.#showingMenu) {
                    _this.#showingMenu = true;
                    if (_this.#contextObj.IsDesignMode) {
                        //如果在设计模式下，则隐藏所有菜单
                        menuItems.forEach(function (item, idx) {
                            item.visible = false;
                        });
                    }
                    else {
                        menuItems.forEach(function (item, idx) {
                            if (typeof (item.showing) == "function") item.showing(item);
                            if (typeof (item.disable) == "function") item.disable(item);
                            const subItems = item.items;
                            if (subItems && subItems.length > 0) {
                                subItems.forEach(function (subItem, subIdx) {
                                    if (typeof (subItem.showing) == "function") subItem.showing(subItem);
                                    if (typeof (subItem.disable) == "function") subItem.disable(subItem);
                                });
                            }
                        });
                    }

                    //当所有下级菜单都隐藏时，上级菜单也隐藏
                    menuItems.forEach(item => {
                        if (item.items && item.items.length > 0) {
                            const subItems = item.items;
                            let allHide = true;
                            subItems.forEach(subItem => {
                                if (subItem.visible == true) {
                                    allHide = false;
                                }
                            });
                            if (allHide) {
                                item.visible = false;
                            }
                        }
                    })

                    // 当所有菜单都隐藏时，不显示菜单
                    let allItemHide = true;
                    menuItems.forEach(item => {
                        if (item.visible == true) {
                            allItemHide = false
                        };
                    });

                    if (allItemHide == true) {
                        e.element.hide(); //隐藏菜单，等待数据加载完成后再显示
                    } else {
                        e.element.show(); //显示菜单，等待数据加载完成后再隐藏
                    }

                    e.component.getDataSource().reload().then(() => {
                        setTimeout(() => {
                            _this.#showingMenu = false;
                        }, 100);
                    })
                }
            },
        });
    }

    /**
     * 在指定容器中创建按钮，通常是移动端滑动单条数据，在数据后面显示按钮
     * @param {*} dataContent 数据容器,会在指定的数据容器两侧添加按钮
     * @param {*} btnContainer 按钮容器,会在指定的按钮容器中添加按钮
     * @param {*} rowData  当前行数据
     * @param {*} slideToExe  滑动执行函数，用于在滑动按钮点击时执行绑定的操作
     */
    CreateDataItemBtn(dataContent, btnContainer, rowData, slideToExe) {
        if (slideToExe === true && !btnContainer) {
            throw new Error("滑动执行函数必须指定按钮容器");
        }
        let _this = this;
        //追加按钮
        let toolBarButtons = [];
        if ((this.#option?.appendBtn ?? []).length > 0) {
            if (this.#option.appendBtnPosition == "before") {
                toolBarButtons = this.#option.appendBtn.concat(this.mobileBtns);
            } else {
                toolBarButtons = this.mobileBtns.concat(this.#option.appendBtn);
            }
        } else {
            toolBarButtons = this.mobileBtns;
        }

        //创建工具栏
        let $leftBtnContainer = $(`<div class="zl-mobile-list-row-btn zl-mobile-list-row-btn-left"></div>`);
        let $rightBtnContainer = $(`<div class="zl-mobile-list-row-btn zl-mobile-list-row-btn-right"></div>`);
        if (!slideToExe) {//滑动就自行操作，则不需要添加按钮容器
            //在dataContainer前面添加左侧按钮容器
            dataContent.before($leftBtnContainer[0]);
            //在dataContainer后面添加右侧按钮容器
            dataContent.after($rightBtnContainer[0]);
        }

        let leftSlideOper;
        let rightSlideOper;
        for (let i = 0; i < toolBarButtons.length; i++) {
            const btn = toolBarButtons[i];
            btn.rowData = rowData;
            if (typeof (btn.showing) == "function") btn.showing(btn);
            if (typeof (btn.disable) == "function") btn.disable(btn);

            if (btn.visible == false) continue;
            const disabled = btn.disabled ?? false;

            const $btnItem = $(`<a role="button" class="weui-swiped-btn weui-swiped-btn_warn${disabled ? " weui-btn_disabled" : ""}" href="javascript:">${btn.text}</a>`);
            if (btn.position == "左滑") {
                if (slideToExe) {
                    if (!leftSlideOper) {//只能添加一个左滑操作，其他的都添加到按钮容器中
                        leftSlideOper = btn
                    } else {
                        btnContainer.append($btnItem[0]);
                    };
                } else {
                    $rightBtnContainer.append($btnItem[0]);
                }
            } else if (btn.position == "右滑") {
                if (slideToExe) {
                    if (!rightSlideOper) {//只能添加一个右滑操作，其他的都添加到按钮容器中
                        rightSlideOper = btn;
                    } else {
                        btnContainer.append($btnItem[0]);
                    };
                } else {
                    $leftBtnContainer.append($btnItem[0]);
                }
            } else if (btn.position === "右键菜单" && btnContainer) {
                btnContainer.append($btnItem[0]);
            }
            $btnItem.click(() => {
                if (disabled) return;
                if (btn.isAppendBtn) {
                    btn.onAppendBtnClick({ component: $btnItem });
                } else {
                    OperationExec.Call(btn.data, _this.#contextObj, rowData);
                }
            });
        };


        //滑动时显示操作按钮
        let startX = 0;
        let currentX = 0;
        let isSwiping = false;
        let isOpen = false;
        $(dataContent).on('touchstart', function (e) {
            startX = e.touches[0].clientX;
            currentX = startX;
            isSwiping = true;
            $(dataContent).css('transition', 'none');
        });

        $(dataContent).on('touchmove', function (e) {
            if (!isSwiping) return;
            currentX = e.touches[0].clientX;
            const diffX = currentX - startX;
            if (diffX < 0) {//左滑
                const btnWidth = $rightBtnContainer.width();
                const translateX = Math.max(diffX, -btnWidth);
                $(dataContent).css('transform', `translateX(${translateX}px)`);
            } else if (diffX > 0) {//右滑
                const btnWidth = $leftBtnContainer.width();
                const translateX = Math.min(diffX, btnWidth);
                $(dataContent).css('transform', `translateX(${translateX}px)`);
            }
        });

        $(dataContent).on('touchend', function (e) {
            if (!isSwiping) return;
            isSwiping = false;

            const diffX = currentX - startX;

            let btnWidth = 0;
            if (diffX < 0) {
                btnWidth = $rightBtnContainer.width();
            } else if (diffX > 0) {
                btnWidth = $leftBtnContainer.width();
            }

            if (diffX < -50) {//左滑 设置50的阈值
                isOpen = true;
                if (slideToExe) {
                    if (leftSlideOper) {
                        if (leftSlideOper.disabled) return;
                        if (leftSlideOper.isAppendBtn) {
                            leftSlideOper.onAppendBtnClick({ component: $btnItem });
                        } else {
                            OperationExec.Call(leftSlideOper.data, _this.#contextObj, rowData);
                        }
                    }
                } else {
                    $(dataContent).css('transition', 'transform 0.3s ease');
                    $(dataContent).css('transform', `translateX(-${btnWidth}px)`);
                }
            } else if (diffX > 50) {    //右滑 设置50的阈值
                isOpen = true;
                if (slideToExe) {
                    if (rightSlideOper) {
                        if (rightSlideOper.disabled) return;
                        if (rightSlideOper.isAppendBtn) {
                            rightSlideOper.onAppendBtnClick({ component: $btnItem });
                        } else {
                            OperationExec.Call(rightSlideOper.data, _this.#contextObj, rowData);
                        }
                    }
                } else {
                    $(dataContent).css('transition', 'transform 0.3s ease');
                    $(dataContent).css('transform', `translateX(${btnWidth}px)`);
                }
            } else {    //未滑动到阈值 回正 关闭操作按钮
                isOpen = false;
                $(dataContent).css('transition', 'transform 0.3s ease');
                $(dataContent).css('transform', 'translateX(0)');
            }
        });

        //点击内容区域关闭滑动
        $(dataContent).on('click', function () {
            if (isOpen) {
                isOpen = false;
                $(dataContent).css('transition', 'transform 0.3s ease');
                $(dataContent).css('transform', 'translateX(0)');
            }
        });
    }

    /**
     * 获取图片路径
     * @param {*} src 
     * @returns 
     */
    #GetBtnIcon(src, iconType) {
        if (src) {
            if (iconType == "svg") {
                //去掉svg文件字符串前面的注释信息
                const startIndex = src.indexOf("<svg");
                if (startIndex > 0) {
                    src = src.substring(startIndex);
                }
                return src;
            } else {
                try {
                    let srcData = JSON.parse(src);
                    let fileUrl = TeamApi.GetFileServer() + "/File?fileid=" + srcData[0].fileid;
                    return fileUrl;
                } catch (ex) {
                    return src
                }
            }

        }
    }
}

