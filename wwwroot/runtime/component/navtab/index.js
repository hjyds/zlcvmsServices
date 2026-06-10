/* eslint-disable */

import { HtmlComponent } from "/runtime/component/baseComponent.js?v=[import-ver]";
import { ButtonTool, ComboboxTool } from "/runtime/utils/extendtools.js?v=[import-ver]";
import { EventHelper } from "/runtime/utils/corehelper.js?v=[import-ver]";

export class NavTab extends HtmlComponent {
    UsePointEvent = true;

    /*
    static _propertiesDefault = {
        tabs: ["页卡1", "页卡2"],
    }
    */
    static baseDependencies = [
        "/runtime/component/navtab/navtab.css?v=[import-ver]"
    ];

    //属性配置信息
    static _propertiesDesInfo = [
        {
            name: "visibleLoad",
            alias: "可见时加载",
            editType: {
                name: "布尔"
            },
            defaultValue: false,
            group: "基本",
            tips: "当勾选后，则只有切换到指定的页卡后才加载组件数据",
            hide: false,
        }];

    //options:{ id, container, properties}
    constructor(options) {
        super(options);
    }


    //扩展工具
    ExtendTools() {
        let _this = this;
        let $container = $(this.Container);

        return [
            ...super.ExtendTools(),
            {
                type: ButtonTool,
                caption: "",
                title: "添加页卡",
                icon: `<svg t="1745734738513" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="5309" width="16" height="16"><path d="M434.902576 435.039187l0-7.656377c0-84.99479 0-214.688617 0-299.704896 0-34.795481 24.739451-61.302181 59.513442-61.912072 41.624003-0.741897-6.065136-0.720408 35.602869-0.021489 34.164101 0.566912 59.032488 27.182083 59.07649 61.739133 0.086981 84.797291 0.044002 214.274178 0.044002 299.07147l0 8.486278 8.289804 0c84.164888 0 213.008348 0 297.173237 0 38.395472 0 63.963801 25.546839 64.051805 64.029292 0.086981 38.482453 0.086981-12.391215 0 26.113751-0.088004 38.526455-25.65531 64.028269-64.007803 64.028269L597.473185 589.212546l-8.02886 0c-0.130983 2.182712-0.304945 4.01443-0.304945 5.824659-0.044002 85.234243 0.042979 215.125569-0.044002 300.337299 0 30.345122-17.671475 54.342676-45.245484 61.301158-5.454222 1.375324-11.257391 1.963725-16.929578 1.985214-39.530318 0.174985 10.253528 0.130983-29.275767 0.086981-36.650735-0.042979-62.698994-26.004257-62.741973-62.698994-0.042979-85.429695 0-215.538985 0-300.968679l0-5.868661-7.67889 0c-84.99479 0-214.710107 0-299.703873-0.021489-35.733852 0-62.087057-26.200732-62.175061-61.978587-0.086981-39.987736-0.086981 9.402137 0-30.563086 0.086981-35.384905 26.440186-61.58666 61.956074-61.58666 84.775802-0.044002 214.274178-0.021489 299.04998-0.021489C428.881442 435.039187 431.412079 435.039187 434.902576 435.039187L434.902576 435.039187zM434.902576 435.039187" p-id="5310" fill="currentColor"></path></svg>`,
                onClick: async() => {
                    let id = "nav_" + uuid();
                    let value = await zlMsgBox.Prompt("请输入页卡名称", "");

                    if (!value) return;

                    $container.find('ul:first').append(`<li class="nav-item" role="presentation"  style="flex:inherit;"><a class="nav-link" data-toggle="tab" href="#${id}" role="tab"  draggable="true">${value}</a></li >`);

                    let $layContainer = this.CreateContainer();

                    let $tabRow = $(`<div class="row tab-content-row"></div>`);
                    let $tabPanel = $(`<div class="tab-pane fade" id="${id}" style="width:100%;"></div>`);

                    $tabRow.append($layContainer);
                    $tabPanel.append($tabRow);

                    $container.find('.tab-content:first').append($tabPanel);
                }
            },
            {
                type: ButtonTool,
                caption: "",
                title: "重命名页卡",
                icon: `<svg t="1745744255958" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="15657" width="16" height="16"><path d="M394.24 582.217143a20.772571 20.772571 0 0 0-16.822857-7.021714 45.348571 45.348571 0 0 0-12.434286 24.576l-40.96 163.254857a12.361143 12.361143 0 0 0 12.580572 12.288L468.114286 717.385143a52.662857 52.662857 0 0 0 31.451428-24.576 67.876571 67.876571 0 0 0-20.699428-29.842286L394.459429 582.217143H394.24z m64-67.876572l87.04 78.409143a26.185143 26.185143 0 0 0 37.449143-1.755428l260.827428-294.326857a27.062857 27.062857 0 0 0-2.194285-38.034286l-87.04-78.409143a26.697143 26.697143 0 0 0-37.449143 1.755429v0.585142L456.045714 476.306286a27.062857 27.062857 0 0 0 2.121143 38.034285zM808.96 137.508571l84.48 78.994286a24.722286 24.722286 0 0 0 36.571429-1.755428l14.189714-16.969143a28.525714 28.525714 0 0 0-2.048-38.619429l-84.48-78.994286a25.161143 25.161143 0 0 0-35.108572 0.585143 15.945143 15.945143 0 0 0-1.243428 1.755429l-14.116572 16.384a28.525714 28.525714 0 0 0 1.755429 38.619428z" fill="currentColor" p-id="15658"></path><path d="M547.547429 62.171429H241.371429A178.688 178.688 0 0 0 62.171429 239.908571v544.182858a178.688 178.688 0 0 0 179.2 177.737142H782.628571a178.761143 178.761143 0 0 0 179.273143-177.737142V479.817143a55.369143 55.369143 0 1 0-110.738285 0v304.274286a67.949714 67.949714 0 0 1-68.461715 66.852571H241.371429a67.949714 67.949714 0 0 1-68.461715-66.998857V239.908571a67.876571 67.876571 0 0 1 68.388572-66.852571h306.249143a55.442286 55.442286 0 1 0 0-110.884571z" fill="currentColor" p-id="15659"></path></svg>`,
                onClick: async () => {
                    let activeTab = _this.Container.querySelector("ul .active");

                    let tabName = activeTab.textContent;
                    let value = await zlMsgBox.Prompt("请输入页卡名称", tabName);

                    if (!value) return;

                    activeTab.textContent = value;


                }
            },
            {
                type: ButtonTool,
                caption: "",
                title: "删除页卡",
                icon: `<svg t="1745734862530" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="9114" width="16" height="16"><path d="M794.7 926.4H235.3c-73.7 0-133.6-59.9-133.6-133.6V231.9c0-73.7 59.9-133.6 133.6-133.6h559.4c73.7 0 133.6 59.9 133.6 133.6v560.9c0.1 73.7-59.9 133.6-133.6 133.6zM235.3 187.8c-24.3 0-44.1 19.8-44.1 44.1v560.9c0 24.3 19.8 44.1 44.1 44.1h559.4c24.3 0 44.1-19.8 44.1-44.1V231.9c0-24.3-19.8-44.1-44.1-44.1H235.3z" fill="currentColor" p-id="9115"></path><path d="M677.7 550.7H356.3c-24.7 0-44.8-20-44.8-44.8s20-44.8 44.8-44.8h321.4c24.7 0 44.8 20 44.8 44.8s-20.1 44.8-44.8 44.8z" fill="currentColor" p-id="9116"></path></svg>`,
                onClick: async () => {
                    //判断页卡是否只剩一个
                    if (_this.Container.children[0].children.length <= 1) {
                        layer.msg("当前页卡不允许删除");
                        return;
                    }

                    let activeTab = _this.Container.querySelector("ul .active");

                    let id = activeTab.getAttribute('href');
                    id = id.slice(1);
                                       

                    let curPanel = $container.find('#' + id);

                    let componentWrappers = curPanel.find(".lay_draggable-component-wrapper");

                    if (componentWrappers.length > 0) {
                        layer.msg("当前页卡中已添加部件，不允许删除。");
                        return;
                    }
                    else {
                        //判断页卡中是否有组件
                        let isOk = await zlMsgBox.Sure("确认删除当前页卡吗？");
                        if (!isOk) return;
                    }

                    curPanel.remove();
                    $container.find(`a[href="#${id}"]`).parent().remove();

                    $container.find('.switch_card:first').find('a:first').tab('show'); 
                }
            },

        ];
    }

    //创建默认的页卡
    #createDefaultTabNav($container) {
        let s1 = "nav_" + uuid();
        let s2 = "nav_" + uuid();

        let pageAligin = "justify-content: flex-start;";

        let _body = $(`<ul class="nav nav-tabs switch_card nav-fill" role="tablist" ${pageAligin}>
                            <li class="nav-item" role="presentation" style="flex:inherit;" >
                                <a class="nav-link active" data-toggle="tab" href="#${s1}" role="tab" draggable="true">页卡1</a>
                            </li>
                            <li class="nav-item" role="presentation" style="flex:inherit;">
                                <a class="nav-link" data-toggle="tab" href="#${s2}" role="tab"  draggable="true">页卡2</a>
                            </li>
                        </ul>
                        <div class="tab-content">
                            <div class="tab-pane fade show active" id="${s1}">
                                <div class="row tab-content-row" id="${s1}-row">
                                </div>
                            </div>
                            <div class="tab-pane fade" id="${s2}" style="width:100%;">
                                <div class="row tab-content-row" id="${s2}-row">
                                </div>
                            </div>
                        </div>`);

        let $s1Container = this.CreateContainer();
        let $s2Container = this.CreateContainer();

        _body.find(`#${s1}-row`).append($s1Container);
        _body.find(`#${s2}-row`).append($s2Container);

        $container.html(_body);
    }

    CreateContainer() {
        return this.Designer.CreateContainer();
    }


    /**
     * 获取所有子级container不包含嵌套的nav-tabs中的组件
     * @returns
     */
    #GetChildrenContainer = function () {
        let _this = this;
        let allContainers = this.Container.querySelectorAll(`.lay_editable-component`);
        let childrenContainers = [];

        allContainers.forEach(function (item, idx) {
            let navTabs = $(item).parent().closest(".nav-tabs");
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

    //获取当前页卡下的所有容器组件
    #GetTabContainer = function (tabPanel, tabId) {
        if(!tabPanel) return [];

        let eleContainers = tabPanel.querySelectorAll(".lay_editable-component");
        let childrenContainers = [];

        eleContainers.forEach(function (item,idx) {
            let pTabPanel = $(item).parent().closest(".tab-pane");
            if (pTabPanel && pTabPanel.length > 0) {
                let id = pTabPanel.attr("id");
                if (id == tabId) {
                    childrenContainers.push(item);
                }
            }
            else {
                childrenContainers.push(item);
            }
        });

        return childrenContainers;
    }

    #getInsertPosition(container, x) {
        const items = [...container.querySelectorAll('.nav-item:not(.dragging)')];
        return items.reduce((closest, item) => {
            const box = item.getBoundingClientRect();
            const offset = x - box.left - box.width / 2; // 基于水平位置计算
            return offset < 0 && offset > closest.offset
                ? { offset: offset, element: item }
                : closest;
        }, { offset: Number.NEGATIVE_INFINITY }).element;
    }

    #draggedItem;
    Render() {
        super.Render();

        let isVisibleLoad = this.Properties.GetValue("visibleLoad");//是否可见时加载
        let _this = this;
        let $container = $(this.Container);

        $container.addClass("nav-tabs switch-control");

        if ($container.children().length == 0) {
            this.#createDefaultTabNav($container);
        } 

        EventHelper.UnBind(this.Container.children[0]);
        EventHelper.Bind(this.Container.children[0], 'mousedown', '.nav-link', (e) => {
            let $this = $(e.target);
            let $ul = $this.parent().parent();
            let $tabContent = $ul.next();

            $ul.find('a').removeClass('active');
            let id = $this.attr('href');

            $this.addClass('active');
            
            if (!id) return;

            id = id.slice(1);

            $tabContent.children().removeClass('show').removeClass('active');
            $('#' + id).addClass('show').addClass('active');

            if (isVisibleLoad) {
                _this.#HeadClick($this, id);
            }
            else {
                _this.#TabChange($this, id);
            }

            return false;
        });

        EventHelper.Bind(this.Container.children[0], 'dragstart', '.nav-item', (e) => {
            _this.#draggedItem = e.target.closest(".nav-item");
            e.target.classList.add('nav-dragging'); 
        });

        EventHelper.Bind(this.Container.children[0], 'dragend', (e) => {
            e.target.classList.remove('nav-dragging');
            _this.#draggedItem = null;
        });

        EventHelper.Bind(this.Container.children[0], 'dragover', (e) => {
            e.preventDefault();            
            if (!_this.#draggedItem) return; 

            const afterElement = _this.#getInsertPosition(_this.Container.children[0], e.clientX);

            if (!afterElement) {
                _this.Container.children[0].appendChild(_this.#draggedItem); // 插入末尾
            } else {
                _this.Container.children[0].insertBefore(_this.#draggedItem, afterElement); // 插入目标位置前
            }
        });

        if (!isVisibleLoad) return;

        //当前页卡不可见
        this.#setChildrenContainerVisiblity(false);

        if (!this.Visibility) return;

        //页卡可见时执行
        let activeTab = this.#getActiveTab();
        if (!activeTab) return;

        let tabContainers = _this.#GetTabContainer(activeTab.tabPanel, activeTab.id);
        tabContainers.forEach(function (insItem) {
            //判断创建者是否与runingpage相同
            if (insItem.Instance) insItem.Instance.VisibilityChanged(true);
        });

    }

    //页卡点击事件
    #HeadClick = function (item, id) { 
        let panel = this.Container.querySelector(`#${id}`);
        // 清空选项
        //OptionBuffer.ClearOptionCallBack();

        //改变Active状态
        this.#setChildrenContainerVisiblity(false);

        //获取指定tab页下的容器
        let eleContainers = this.#GetTabContainer(panel, id);
        eleContainers.forEach(function (insItem) {
            //判断创建者是否与runingpage相同
            if (insItem.Instance)  insItem.Instance.VisibilityChanged(true);  
        });
        // 加载选项
        //OptionBuffer.RequestOptionBuffer()
    }

    #TabChange = function (item, id) {
        let panel = this.Container.querySelector(`#${id}`);

        //获取指定tab页下的容器
        let eleContainers = this.#GetTabContainer(panel, id);
        eleContainers.forEach(function (insItem) {
            //判断创建者是否与runingpage相同
            if (insItem.Instance) insItem.Instance.VisibilityChanged(true);
        });
    }

    #setChildrenContainerVisiblity(val) {
        let allContainers = this.#GetChildrenContainer();
        allContainers.forEach(function (insItem) {
            //判断创建者是否与runingpage相同
            if (insItem.Instance) insItem.Instance.VisibilityChanged(val);
        });
    }

    VisibilityChanged(val) {
        super.VisibilityChanged(val);
        let _this = this;

        //判断是否启用可见时加载
        let isVisibleLoad = this.Properties.GetValue("visibleLoad");
        if (!isVisibleLoad) {
            //没有启动可见时加载
            this.#setChildrenContainerVisiblity(val);
            return;
        }

        //改变active状态
        this.#setChildrenContainerVisiblity(false);

        if (this.Visibility) {

            let activeTab = this.#getActiveTab();
            if (!activeTab) return;

            let tabContainers = _this.#GetTabContainer(activeTab.tabPanel, activeTab.id);
            tabContainers.forEach(function (insItem) {
                //判断创建者是否与runingpage相同
                if (insItem.Instance) insItem.Instance.VisibilityChanged(true); 
            });
        }
    }

    //获取当前激活的tab
    #getActiveTab() {
        let tabNav = this.Container.children[0].querySelector("a.nav-link.active");
        if (tabNav) {
            let id = tabNav.getAttribute("href").slice(1);
            let tabPanel = this.Container.querySelector(`#${id}`);

            return {
                tabNav: tabNav,
                id: id,
                title: tabNav.innerText,
                tabPanel: tabPanel,
            }
        }
        else {
            return null;
        }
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