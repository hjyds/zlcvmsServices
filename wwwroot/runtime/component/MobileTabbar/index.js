//=====================================
//创 建 人：CQS
//创建时间：2025-12-31 11:16:44
//功能说明：移动端底部切换卡
//=====================================
import { NavComponent } from "/runtime/component/baseComponent.js?v=[import-ver]"
import { ButtonTool } from "/runtime/utils/extendtools.js?v=[import-ver]";
export class MobileTabbar extends NavComponent {
    constructor(options) {
        super(options);
    }

    LinkType = 0;//联动类型 0-不支持，1-双向支持，2-发起，3-接受

    static baseDependencies = [
        "/runtime/component/MobileTabbar/index.css?v=[import-ver]",
    ];
    #onChange = null;

    set onchange(value) {
        this.#onChange = value;
    }

    /**
     * 获取当前选择的数据
     * @returns {Array} 选择的数据（数组）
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
            this.#DesignerInit();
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
     * @param {*} data 数据
     */
    LoadData(data) {

    }


    /**
     * 初始化组件
     */
    #Init() {
        this.#GetContainer();
        this.#ChangeSelectNavbar();
    }

    /**
     * 设计态初始化组件
     */
    #DesignerInit() {
        this.Container.innerHTML = `
        <div class="weui-tab zl-mobile-tabbar-container">
            <div class="weui-tab__panel"></div>
            <div class="weui-tabbar"></div>
        </div>
        `;
        this.#GetContainer();

        //默认创建两个切换卡
        this.#ConfirmAddNavbar("选项一");
        this.#ConfirmAddNavbar("选项二");

        //默认选中第一个
        this.#SelectNavbar(0);
    }

    /**
     * 获取组件容器,因为存在嵌套使用的情况，所以需要按照层级去获取，如果直接查找，会查找到内部的元素
     */
    #GetContainer() {
        const children = this.Container.firstElementChild.children;
        for (let child of children) {
            if (child.classList.contains("weui-tabbar")) {
                this.navbarContainer = child;
            }
            if (child.classList.contains("weui-tab__panel")) {
                this.panelContainer = child;
            }
        }
    }

    //扩展工具
    ExtendTools() {
        let _this = this;
        return [
            ...super.ExtendTools(),
            {
                type: ButtonTool,
                caption: "",
                title: "添加页卡",
                icon: `<svg t="1745734738513" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="5309" width="16" height="16"><path d="M434.902576 435.039187l0-7.656377c0-84.99479 0-214.688617 0-299.704896 0-34.795481 24.739451-61.302181 59.513442-61.912072 41.624003-0.741897-6.065136-0.720408 35.602869-0.021489 34.164101 0.566912 59.032488 27.182083 59.07649 61.739133 0.086981 84.797291 0.044002 214.274178 0.044002 299.07147l0 8.486278 8.289804 0c84.164888 0 213.008348 0 297.173237 0 38.395472 0 63.963801 25.546839 64.051805 64.029292 0.086981 38.482453 0.086981-12.391215 0 26.113751-0.088004 38.526455-25.65531 64.028269-64.007803 64.028269L597.473185 589.212546l-8.02886 0c-0.130983 2.182712-0.304945 4.01443-0.304945 5.824659-0.044002 85.234243 0.042979 215.125569-0.044002 300.337299 0 30.345122-17.671475 54.342676-45.245484 61.301158-5.454222 1.375324-11.257391 1.963725-16.929578 1.985214-39.530318 0.174985 10.253528 0.130983-29.275767 0.086981-36.650735-0.042979-62.698994-26.004257-62.741973-62.698994-0.042979-85.429695 0-215.538985 0-300.968679l0-5.868661-7.67889 0c-84.99479 0-214.710107 0-299.703873-0.021489-35.733852 0-62.087057-26.200732-62.175061-61.978587-0.086981-39.987736-0.086981 9.402137 0-30.563086 0.086981-35.384905 26.440186-61.58666 61.956074-61.58666 84.775802-0.044002 214.274178-0.021489 299.04998-0.021489C428.881442 435.039187 431.412079 435.039187 434.902576 435.039187L434.902576 435.039187zM434.902576 435.039187" p-id="5310" fill="currentColor"></path></svg>`,
                onClick: async () => {
                    _this.#AddNavbar();
                }
            },
            {
                type: ButtonTool,
                caption: "",
                title: "修改页卡",
                icon: `<svg t="1745744255958" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="15657" width="16" height="16"><path d="M394.24 582.217143a20.772571 20.772571 0 0 0-16.822857-7.021714 45.348571 45.348571 0 0 0-12.434286 24.576l-40.96 163.254857a12.361143 12.361143 0 0 0 12.580572 12.288L468.114286 717.385143a52.662857 52.662857 0 0 0 31.451428-24.576 67.876571 67.876571 0 0 0-20.699428-29.842286L394.459429 582.217143H394.24z m64-67.876572l87.04 78.409143a26.185143 26.185143 0 0 0 37.449143-1.755428l260.827428-294.326857a27.062857 27.062857 0 0 0-2.194285-38.034286l-87.04-78.409143a26.697143 26.697143 0 0 0-37.449143 1.755429v0.585142L456.045714 476.306286a27.062857 27.062857 0 0 0 2.121143 38.034285zM808.96 137.508571l84.48 78.994286a24.722286 24.722286 0 0 0 36.571429-1.755428l14.189714-16.969143a28.525714 28.525714 0 0 0-2.048-38.619429l-84.48-78.994286a25.161143 25.161143 0 0 0-35.108572 0.585143 15.945143 15.945143 0 0 0-1.243428 1.755429l-14.116572 16.384a28.525714 28.525714 0 0 0 1.755429 38.619428z" fill="currentColor" p-id="15658"></path><path d="M547.547429 62.171429H241.371429A178.688 178.688 0 0 0 62.171429 239.908571v544.182858a178.688 178.688 0 0 0 179.2 177.737142H782.628571a178.761143 178.761143 0 0 0 179.273143-177.737142V479.817143a55.369143 55.369143 0 1 0-110.738285 0v304.274286a67.949714 67.949714 0 0 1-68.461715 66.852571H241.371429a67.949714 67.949714 0 0 1-68.461715-66.998857V239.908571a67.876571 67.876571 0 0 1 68.388572-66.852571h306.249143a55.442286 55.442286 0 1 0 0-110.884571z" fill="currentColor" p-id="15659"></path></svg>`,
                onClick: async () => {
                    _this.#AddNavbar(true);
                }
            },
            {
                type: ButtonTool,
                caption: "",
                title: "删除页卡",
                icon: `<svg t="1745734862530" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="9114" width="16" height="16"><path d="M794.7 926.4H235.3c-73.7 0-133.6-59.9-133.6-133.6V231.9c0-73.7 59.9-133.6 133.6-133.6h559.4c73.7 0 133.6 59.9 133.6 133.6v560.9c0.1 73.7-59.9 133.6-133.6 133.6zM235.3 187.8c-24.3 0-44.1 19.8-44.1 44.1v560.9c0 24.3 19.8 44.1 44.1 44.1h559.4c24.3 0 44.1-19.8 44.1-44.1V231.9c0-24.3-19.8-44.1-44.1-44.1H235.3z" fill="currentColor" p-id="9115"></path><path d="M677.7 550.7H356.3c-24.7 0-44.8-20-44.8-44.8s20-44.8 44.8-44.8h321.4c24.7 0 44.8 20 44.8 44.8s-20.1 44.8-44.8 44.8z" fill="currentColor" p-id="9116"></path></svg>`,
                onClick: async () => {
                    //删除切换卡
                    _this.GetSelectTab().remove();
                    //删除切换卡容器
                    _this.GetSelectPanel().remove();

                    //默认选中第一个
                    _this.#SelectNavbar(0);
                }
            },

        ];
    }

    /**
     * 添加页卡
     */
    #AddNavbar(isUpdate) {
        const _this = this;
        layer.open({
            type: 1,
            moveOut: true,
            shadeClose: true,
            title: isUpdate ? '修改页卡' : '添加页卡',
            shade: 0.3,
            area: ['340px', '300px'],
            btn: ['确定', '取消'],
            content: `<div class="hrs-mobile-navbar-add-tab-container"></div>`,
            success: function (layerObj, index) {
                const addTabContainer = layerObj.find(".hrs-mobile-navbar-add-tab-container")[0];
                const name = _this.GetSelectTab().querySelector(".weui-tabbar__label").textContent;
                const svg = _this.GetSelectTab().querySelector(".hrs-mobile-tabbar-icon").innerHTML;
                addTabContainer.innerHTML = `
                <label class="zl-modal-label">页卡名称</label>
                <input type="text" value="${isUpdate ? name : ""}" class="zl-modal-input hrs-mobile-navbar-add-tab-name">
                <label class="zl-modal-label">图标</label>
                <hrs-svg class="hrs-mobile-navbar-add-tab-icon"></hrs-svg>
                `;
                if (isUpdate) layerObj[0].querySelector(".hrs-mobile-navbar-add-tab-icon").value = svg;
            },
            yes: function (index, layerObj) {
                layer.close(index);
                const tabName = layerObj[0].querySelector(".hrs-mobile-navbar-add-tab-name").value;
                const svg = layerObj[0].querySelector(".hrs-mobile-navbar-add-tab-icon").value;
                if (tabName == "") {
                    layer.msg("请输入页卡名称");
                    return;
                }
                if (isUpdate) {
                    //更新切换卡名称
                    _this.GetSelectTab().querySelector(".weui-tabbar__label").textContent = tabName;
                    //更新切换卡图标
                    _this.GetSelectTab().querySelector(".hrs-mobile-tabbar-icon").innerHTML = svg;
                } else {
                    //添加切换卡
                    _this.#ConfirmAddNavbar(tabName, svg);
                }
            }
        });
    }

    /**
     * 确认添加页卡
     */
    #ConfirmAddNavbar(name, svg) {
        const _this = this;
        //添加切换卡
        const navbarItemContainer = document.createElement('div');
        navbarItemContainer.innerHTML = `<div class="weui-tabbar__item">
                                    <div class="hrs-mobile-tabbar-icon" style="display: inline-block; position: relative;">
                                        ${svg ?? ""}
                                    </div>
                                    <p class="weui-tabbar__label">${name}</p>
                                </div>`;
        const navbarItem = navbarItemContainer.firstElementChild;
        this.navbarContainer.appendChild(navbarItem);

        //添加切换卡容器
        const tabPanel = document.createElement('div');
        tabPanel.innerHTML = `<div class="weui-tab__content hrs-mobile-navbar-tab-content"></div>`;
        let curContainer = this.CreateContainer(uuid());
        tabPanel.firstElementChild.appendChild(curContainer);
        this.panelContainer.appendChild(tabPanel.firstElementChild);
        this.#ChangeSelectNavbar();
    }

    /**
     * 切换选中的页卡
     */
    #ChangeSelectNavbar() {
        const _this = this;
        const navbarItems = this.navbarContainer.querySelectorAll(".weui-tabbar__item");
        navbarItems.forEach((navbarItem, index) => {
            navbarItem.onclick = () => {
                _this.#SelectNavbar(index);
                if (_this.#onChange) {
                    _this.#onChange(index);
                }
            }
        });
    }

    /**
     * 切换选中的页卡
     * @param {*} index 页卡索引
     */
    #SelectNavbar(index) {
        //取消之前选中的切换卡
        const beforeSelectNavbar = this.navbarContainer.querySelector(".weui-bar__item_on");
        if (beforeSelectNavbar) {
            beforeSelectNavbar.classList.remove("weui-bar__item_on");
        }
        const navbarItems = this.navbarContainer.querySelectorAll(".weui-tabbar__item");
        if (index >= 0 && index < navbarItems.length) {
            const navbarItem = navbarItems[index];
            //选中当前切换卡
            navbarItem.classList.add("weui-bar__item_on");
        }

        //取消之前选中的切换卡容器,选中当前切换卡容器
        const panels = this.panelContainer.children;
        for (let i = 0; i < panels.length; i++) {
            const panel = panels[i];
            if (i == index) {
                panel.style.display = "block";
            } else {
                panel.style.display = "none";
            }
        };

    }

    /**
     * 获取当前选择的页卡
     * @returns {Element} 当前选择的页卡元素
     */
    GetSelectTab() {
        const tab = this.navbarContainer.querySelector(".weui-bar__item_on");
        return tab;
    }

    /**
     * 获取当前选择的页卡容器
     * @returns {Element} 当前选择的页卡容器元素
     */
    GetSelectPanel() {
        const panels = this.panelContainer.children;
        for (let i = 0; i < panels.length; i++) {
            if (panels[i].style.display == "block") {
                return panels[i];
            }
        };
    }
}