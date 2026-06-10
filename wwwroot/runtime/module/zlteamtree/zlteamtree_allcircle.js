import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { TeamApi } from "/runtime/api/hrsqmapi.js?v=[import-ver]";
import { Expression } from "/runtime/utils/expression.js?v=[import-ver]";
import { OperationName, ParameterName, } from "/runtime/operation/operationdefine.js?v=[import-ver]";
import { OperationExec } from "/runtime/operation/operation.js?v=[import-ver]"
import { Cache } from "/runtime/utils/datacache.js?v=[import-ver]";
import { RightClickMenu } from "/runtime/utils/extendtools.js?v=[import-ver]";

export class ZLTeamTreeAllCircle extends zlHrsElement {

    static props = {
    }

    #selectId = "";
    #selectResType = "";
    #selectDetailName = "";
    #teamData = [];
    #nodeClick = null;
    #treeInstance = null;
    #ViewShows = null;
    #selectData;
    #initStatu = false;
    #oldSelectId = ""; // 记录上次选中的Id
    #rightClickMenu = null;
    //显示字段
    #displayExpr = "";
    //唯一节点
    #idExpr = "";
    //上级节点字段
    #parentIdExpr = "";
    //图标字段
    #iconExpr = "";
    // 是否显示根节点
    #showRoot;
    // 是否处于切换状态
    #changeStatus;
    // 搜索防抖定时器
    #searchDebounceTimer;
    #filterStatus;
    #doubleClickOpers;
    #selectClickOpers;
    #singleClickOpers;

    #opers;
    #icons;
    #structs;
    #treeStructs;


    #lastClickTime = 0;
    #interval = 500; // 设置双击的时间间隔，单位是毫秒
    #clickTimeout = null; // 用来存储延时的定时器
    constructor() {
        super();
    }

    #highlightMatchedText(element, keyword) {
        if (!keyword) return;

        // 转义正则特殊字符（如 *、. 等）
        const escapedKeyword = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`(${escapedKeyword})`, "gi");
        const nameElement = element.find(".show_name");
        if (nameElement.length === 0) return;

        // 只替换名称文本内容，保留 show_name、title 和图标等原有节点结构
        const sourceText = nameElement.attr("title") ?? nameElement.text();
        const html = sourceText.replace(regex, '<mark class="highlight">$1</mark>');
        nameElement.html(html);
    }

    // 初始化方法
    Init({ data: teamTreeData, treeStructs, nodeClick }) {
        const _this = this;
        _this.#treeStructs = treeStructs;
        let view = treeStructs.View;
        if (!view) {
            layer.msg("目录树未传入视图");
            return;
        }
        let { ViewShows } = view;
        if (Array.isArray(ViewShows) && ViewShows.length > 0) {
            ViewShows = ViewShows[0];
        }
        _this.#opers = [];
        _this.#icons = [];
        _this.#structs = [];
        _this.#ViewShows = ViewShows;
        _this.#nodeClick = nodeClick;
        let { Prop } = ViewShows;
        let { view_columns } = view;
        _this.#displayExpr = _this.#TransformField(Prop.名称列, view_columns);
        _this.#parentIdExpr = Prop.上级节点;
        _this.#iconExpr = Prop.图标列;
        _this.#idExpr = Prop.主节点;
        _this.#showRoot = Prop.是否默认显示根;

        if (!window.HrsEnv?.Release) this.#rightClickMenu = new RightClickMenu(this);

        const treeContainer = $(this.Container).children();
        let treePara = {
            dataStructure: 'plain',
            selectionMode: 'single',
            showCheckBoxesMode: 'none',
            selectByClick: true,
            keyExpr: _this.#idExpr,
            displayExpr: _this.#displayExpr,
            parentIdExpr: _this.#parentIdExpr,
            searchEnabled: true,
            focusStateEnabled: false,
            onDataText: "无团队数据",
            dragAndDrop: true, // 启用拖拽功能
            onItemRendered: function (e) {
                // 节点渲染后触发高亮逻辑
                _this.#highlightMatchedText(e.itemElement, e.component.option("searchValue"));
            },
            onOptionChanged: function (e) {
                // 搜索值变化时触发高亮更新
                if (e.name === "searchValue") {
                    _this.#filterStatus = true;
                    const searchValue = e.value;
                    const treeView = _this.#treeInstance;
                    // 清除之前的防抖定时器
                    if (_this?.#searchDebounceTimer) {
                        clearTimeout(_this?.#searchDebounceTimer);
                    }
                    if (!searchValue) {
                        const currentData = _this.AllData();
                        let para = $.map(currentData, (item) => {
                            return { "udsCodeId": item["udsCodeId"], "resource_detail_id": item["resource_detail_id"] };
                        });
                        let ret = zlPost('/api/DirectoryTree/GetAllCircleSameLevelDataAndParents', JSON.stringify(para), "");
                        if (ret.Success) {
                            let newData = ret.Data;
                            _this.#teamData = newData;
                            //如果不显示根节点，则过滤掉根节点
                            newData = _this.#GetDataByShowRoot(_this.#showRoot);
                            treeView.option("items", newData);
                            _this.#processSelectedData(newData);
                        }
                        return;
                    }

                    // 设置新的防抖定时器（500毫秒后执行）
                    _this.#searchDebounceTimer = setTimeout(() => {
                        let ret = zlGet("/api/DirectoryTree/GetAllCircleDataByFilter?filter=" + searchValue, "");
                        if (ret.Success && Array.isArray(ret.Data) && ret.Data.length > 0) {
                            let newData = ret.Data;
                            _this.#teamData = newData;
                            //如果不显示根节点，则过滤掉根节点
                            newData = _this.#GetDataByShowRoot(_this.#showRoot);
                            treeView.option("items", newData);
                            //const currentData = _this.AllData();
                            //// 过滤掉已经存在的数据，避免重复添加
                            //newData = newData.filter(newItem => !currentData.some(currentItem => currentItem[_this.#idExpr] === newItem[_this.#idExpr]));
                            //if (newData.length > 0) {
                            //    const updatedData = [...currentData, ...newData];
                            //    treeView.option("dataSource", updatedData);
                            //}
                        }

                        $(".dx-treeview-item").each(function () {
                            _this.#highlightMatchedText($(this), e.value);
                        });
                    }, 1000); // 500毫秒延迟
                }
            },
            itemTemplate(item) {
                let icon = _this.#icons.find(i => i.resource_type_id == item.resource_type_id)?.resource_icon;
                return `<div class="tree-data">${(icon ? icon : "")}<span class="show_name" spellcheck="false" title="${item[_this.#displayExpr]}">${item[_this.#displayExpr]}</span></div>`;
            },
            onItemContextMenu(e) {
                if (!_this.#treeInstance) _this.#treeInstance = this;

                let { event, node: { key, selected }, itemData } = e;
                event.preventDefault(); // 阻止默认右键菜单

                // 防止重复选中时执行性能问题
                if (selected === false) {
                    _this.#treeInstance.selectItem(key);
                    _this.#ClickRowData(itemData);
                }
            },
            onItemClick(e) {
                //手动更改时处理清空文档ID
                const currentUrl = new URL(window.location.href);
                //删除文档Id
                currentUrl.searchParams.delete('fid');
                history.replaceState(null, '', currentUrl);

                if (!_this.#treeInstance) _this.#treeInstance = this;
                let { itemData } = e;
                //_this.#ExecutionEvent(itemData);
                _this.#ClickRowData(itemData);
            },
            onContentReady(e) {
                //内容
                if (!_this.#treeInstance) _this.#treeInstance = this;

                if (_this.#teamData.length > 0 && _this.#initStatu) {
                    _this.#initStatu = false;
                    //全局桥妹圈数据id
                    Cache.setCache("MainPageDataId", _this.#teamData[0][_this.#idExpr]);
                }
            },
            onInitialized(e) {
                if (!window.HrsEnv?.Release) {
                    // 初始化完成，添加显示根节点的按钮
                    _this.appendChild(_this.#CreateShowRootBtn())
                }
            },
        };
        //allcircle时，少一节

        let id = HrsApp.PageUrlPar.id; 

        //先初始化树
        if (!this.#treeInstance) {
            let isFirstLoad = true;
            treePara.createChildren = function (parent) {
                return new Promise((resolve) => {
                    //处理ID错误时的加载
                    if (isFirstLoad) {
                        isFirstLoad = false;
                        if (Array.isArray(teamTreeData) && teamTreeData.length > 0) {
                            resolve(teamTreeData);
                            return;
                        }
                    }
                    let parentItem = parent ? parent.itemData : null;
                    if (parentItem == null) {
                        if (_this.#treeInstance && _this.AllData()) {
                            resolve(_this.AllData());
                            return;
                        }
                        if (id) {
                            let para = [{ "udsCodeId": "", "resource_detail_id": id }];
                            teamTreeData = TeamApi.GetAllCircleSameLevelDataAndParents(para);
                            _this.#teamData = teamTreeData;
                        } else {
                            let parentPara = { "parentId": null };
                            let ret = zlPost('/api/DirectoryTree/GetAllCircleChildData', JSON.stringify(parentPara), "");
                            if (ret.Success) {
                                teamTreeData = ret.Data;
                            }
                            _this.#teamData = teamTreeData;
                        }

                        //未切换状态下，才进行数据处理
                        if (!_this.#changeStatus) {
                            teamTreeData = _this.#GetDataByShowRoot(_this.#showRoot);
                        }
                        resolve(teamTreeData);
                    } else {
                        resolve(_this.#retrieveSubordinateData(parentItem));
                    }
                });
            }
        } else {
            //先销毁
            _this.#treeInstance.dispose();
            if (id && !Array.isArray(teamTreeData)) {
                //URL打开页面 目录树展示点击时
                treePara.createChildren = function (parent) {
                    return new Promise((resolve) => {
                        let parentItem = parent ? parent.itemData : null;
                        if (parentItem == null) {
                            if (_this.#filterStatus) {
                                resolve(_this.AllData());
                                return;
                            }
                            let para = [{ "udsCodeId": "", "resource_detail_id": id }];
                            teamTreeData = TeamApi.GetAllCircleSameLevelDataAndParents(para);
                            _this.#teamData = teamTreeData;
                            //未切换状态下，才进行数据处理
                            if (!_this.#changeStatus) {
                                teamTreeData = _this.#GetDataByShowRoot(_this.#showRoot);
                            }
                            _this.#processSelectedData(teamTreeData);
                            resolve(teamTreeData);
                        } else {
                            resolve(_this.#retrieveSubordinateData(parentItem));
                        }
                    });
                }
            } else {
                treePara.items = [];
            }
        }

        if (teamTreeData == null) {
            teamTreeData = [];
        }
        if (teamTreeData.length >= 1) {
            _this.#teamData = teamTreeData;
            teamTreeData = _this.#GetDataByShowRoot(_this.#showRoot);
            treePara.items = teamTreeData;
        }
        _this.#processingInitialData(teamTreeData);
        _this.#treeInstance = treeContainer.dxTreeView(treePara).dxTreeView("instance");
    }

    #processingInitialData(teamTreeData) {
        let structs = this.#structs;
        const _this = this;
        this.#initStatu = true;
        _this.InitDrag(structs);
        if (Array.isArray(teamTreeData) && teamTreeData.length == 0) {
            let opItem = _this.#opers.filter(m => m.resource_authority_type == 1);
            if (Array.isArray(opItem) && opItem.length > 0) {
                opItem = opItem[0];
            }
            let opers = opItem?.Opers || [];
            let operGroups = opItem?.OperGroups || [];
            //绑定没有数据菜单
            if (_this.#ViewShows && !window.HrsEnv?.Release) {
                _this.#rightClickMenu.RemoveMenu();
                const disabledFun = () => {
                    let isDisable = false;
                    if (this.#treeInstance.getSelectedNodes().length === 0) {
                        isDisable = true;
                    }
                    return isDisable;
                }
                operGroups.forEach(oper => {
                    oper.DisableCondition = disabledFun;
                });
                opers.forEach(oper => {
                    oper.DisableCondition = disabledFun;
                })
                _this.#rightClickMenu.Load({
                    Opers: opers,
                    group: operGroups
                });
            }
            return;
        }
        _this.#processSelectedData(teamTreeData);
    }

    #processSelectedData(teamTreeData) {
        const _this = this;
        // 选中效果调整（写入数据，可以减少渲染）
        //allcircle时，少一节

        let id = HrsApp.PageUrlPar.id; 

        if (!id) {
            if (this.#showRoot) {
                id = teamTreeData[0]?.["resource_detail_id"];
            }
            else {
                id = teamTreeData[1]?.["resource_detail_id"];
            }
        }
        let selectedData = teamTreeData.find(a => a.resource_detail_id === id);
        if (selectedData) {
            selectedData["selected"] = true;
            selectedData["expanded"] = true;
            // 区域展示调用
            _this.#ClickRowData(selectedData);
        }
        else {
            const currentUrl = new URL(window.location.href);
            currentUrl.searchParams.delete('id');
            history.replaceState(null, '', currentUrl);
        }
    }

    #retrieveSubordinateData(parentItem) {
        const _this = this;
        this.#DataChangeCircleInformation(parentItem["udsCodeId"]);
        let parentStruct = _this.#structs.filter(item => item["par_resource_detail_id"] == parentItem["resource_type_id"]);
        //if (parentStruct.length === 0) return [];
        let resource_type_rel_ids = $.map(parentStruct, (item) => item.resource_type_rel_id);
        let parentPara = {
            "parentId": parentItem[_this.#idExpr],//父级唯一ID
            "resource_detail_id": parentItem["resource_detail_id"],//父级资源明细ID
            "resource_type_rel_id": resource_type_rel_ids,//关系ID
            "udsCodeId": parentItem["udsCodeId"]
        };
        let childData = TeamApi.GetCircleChildData(parentPara);
        return childData;
    }

    InitDrag(structs) {
        if (structs.length === 0) return;
        const _this = this;
        const treeContainer = $(this.Container).children();
        // 添加 dxSortable 配置
        const treeView = _this.#treeInstance;

        // --- 可配置常量 ---
        const DRAG_DELAY = 150;             // 允许拖动的长按时间 (毫秒)
        const ANIMATION_START_DELAY = 80;  // 动画开始播放的延迟 (毫秒)，必须小于 DRAG_DELAY

        let mouseDownTimestamp = 0;
        let animationStartTimer = null; // 用于控制动画启动的计时器

        // Part 1: 动态注入动画所需的CSS样式 (代码只会执行一次)
        // =======================================================
        const animationStyleId = 'drag-animation-style';
        if (!document.getElementById(animationStyleId)) {
            const css = `
            .dx-treeview-node {
                position: relative !important; /* 保证动画定位的准确性 */
                overflow: hidden !important;   /* 隐藏可能溢出的动画元素 */
            }
            .long-press-indicator {
                position: absolute;
                left: 0;
                width: 100%;
                height: 3px;          /* 光效动画的高度 */
                pointer-events: none; /* 让动画层不影响鼠标事件 */
                z-index: 10;
            }
            .long-press-indicator.top { top: 0; }
            .long-press-indicator.bottom { bottom: 0; }
            .indicator-half {
                position: absolute;
                top: 0;
                height: 100%;
                background-color: var(--HeaderNavigationHoverText); /* 光效动画的颜色 (青色) */
                box-shadow: 0 0 5px var(--HeaderNavigationHoverText), 0 0 10px var(--HeaderNavigationHoverText); /* 发光效果 */
                width: 0; /* 初始宽度为0 */
                /* 关键：过渡动画，时长必须和 DRAG_DELAY 一致 */
                transition: width ${DRAG_DELAY}ms linear;
            }
            .indicator-half.left { right: 50%; }
            .indicator-half.right { left: 50%; }
            .indicator-half.animate {
                width: 50%; /* 最终宽度，展开到一半 */
            }
        `;
            const style = document.createElement('style');
            style.id = animationStyleId;
            style.type = 'text/css';
            style.appendChild(document.createTextNode(css));
            document.head.appendChild(style);
        }

        // Part 2: 动画控制的辅助函数
        // =================================
        const showLongPressAnimation = (nodeElement) => {
            // 先移除所有旧的动画，以防万一
            $('.long-press-indicator').remove();

            const topIndicator = $(`
            <div class="long-press-indicator top">
                <div class="indicator-half left"></div>
                <div class="indicator-half right"></div>
            </div>
        `);
            //    const bottomIndicator = $(`
            //    <div class="long-press-indicator bottom">
            //        <div class="indicator-half left"></div>
            //        <div class="indicator-half right"></div>
            //    </div>
            //`);

            nodeElement.append(topIndicator);

            // 强制浏览器渲染初始状态，然后立即添加 .animate 类来启动动画
            // 这是一个确保CSS transition生效的常用技巧
            setTimeout(() => {
                topIndicator.find('.indicator-half').addClass('animate');
                //bottomIndicator.find('.indicator-half').addClass('animate');
            }, 10); // 极短的延迟
        };

        const hideLongPressAnimation = () => {
            $('.long-press-indicator').remove();
        };


        treeContainer.on("mousedown", ".dx-treeview-node", function (e) {
            if (e.isAnimationTriggered) {
                return;
            }
            e.isAnimationTriggered = true;

            const $thisNode = $(this);
            mouseDownTimestamp = Date.now();
            //延迟播放动画，避免误触发
            animationStartTimer = setTimeout(() => {
                showLongPressAnimation($thisNode);
            }, ANIMATION_START_DELAY);
        });

        const cancelAction = () => {
            // 清除两个计时器并隐藏动画
            clearTimeout(animationStartTimer);
            mouseDownTimestamp = 0;
            hideLongPressAnimation();
        };

        treeContainer.on("mouseup", ".dx-treeview-node", cancelAction);
        treeContainer.on("mouseleave", ".dx-treeview-node", cancelAction);

        const sortableInstance = treeContainer.dxSortable({
            filter: ".dx-treeview-node",
            handle: ".dx-treeview-node",
            allowReordering: false, // 禁止同级排序
            allowDropInsideItem: true, // 允许拖到其他节点内部
            dropFeedbackMode: "indicate",
            onDragStart: function (e) {
                const pressDuration = Date.now() - mouseDownTimestamp;

                if (mouseDownTimestamp === 0 || pressDuration < DRAG_DELAY) {
                    e.cancel = true;
                    // 拖动失败，也要移除动画
                    hideLongPressAnimation();
                    return;
                }

                // 拖动成功开始，动画也让它自然消失
                hideLongPressAnimation();

                // 1. 先移除所有高亮
                treeContainer.find('.can-drop-target').removeClass('can-drop-target');

                const items = _this.AllData();
                const itemId = e.itemElement.data("itemId");
                const item = items.find(item => item[_this.#idExpr] === itemId);
                const resource_type_id = item.resource_type_id;
                const structFilterData = _this.#structs.filter(m => m.resource_detail_id === resource_type_id);

                let allowedTargetIds = [];
                for (let struct of structFilterData) {
                    const parentId = struct.par_resource_detail_id;
                    let data = items
                        .filter(pitem => {//排除父节点
                            return pitem.resource_type_id === parentId && pitem[_this.#idExpr] !== item[_this.#parentIdExpr];
                        })
                        .map(pitem => pitem[_this.#idExpr]);
                    allowedTargetIds.push(...data);
                }


                // 3. 给允许的目标节点加高亮
                allowedTargetIds.forEach(id => {
                    const targetNodes = treeContainer.find(`li[data-item-id='${id}']`);
                    const ele = e.itemElement.get(0)
                    for (let i = 0; i < targetNodes.length; i++) {
                        const node = targetNodes.get(i);
                        const isChild = $.contains(ele, node);
                        if (isChild) continue;
                        node.classList.add('can-drop-target');
                    }
                    //treeContainer.find(`li[data-item-id='${id}']`).addClass('can-drop-target');
                });
            },
            onDragChange: function (e) {
                // 只允许 dropInsideItem
                if (!e.dropInsideItem) {
                    e.cancel = true;
                    return;
                }
                // const items = treeView.option("dataSource");
                const $nodes = e.element.find('.dx-treeview-node');
                const toNode = $nodes.eq(e.toIndex);
                if (!toNode.hasClass('can-drop-target')) {
                    e.cancel = true;
                    return;
                }
            },
            onDragEnd: function (e) {
                mouseDownTimestamp = 0;
                hideLongPressAnimation();

                // 拖拽结束时移除所有高亮
                treeContainer.find('.can-drop-target').removeClass('can-drop-target');

                if (!e.dropInsideItem) return; // 只处理拖到节点内部的情况

                const items = _this.AllData();
                const $nodes = e.element.find('.dx-treeview-node');
                const toNode = $nodes.eq(e.toIndex);
                const toItemId = toNode.data("itemId");
                const toItem = items.find(item => item[_this.#idExpr] === toItemId);

                const fromNode = $nodes.eq(e.fromIndex);
                const fromItemId = fromNode.data("itemId");
                const fromItem = items.find(item => item[_this.#idExpr] === fromItemId);

                // 更新被拖拽节点的 parentId
                fromItem[_this.#parentIdExpr] = toItem[_this.#idExpr];


                const typeId = fromItem.resource_type_id;
                const parentTypeId = toItem.resource_type_id;

                const struct = _this.#structs.find(m => m.resource_detail_id === typeId && m.par_resource_detail_id === parentTypeId);

                // 这里可以添加保存到后端的逻辑
                const resource_type_rel_id = struct.resource_type_rel_id;
                const paras = {
                    resource_detail_id: fromItem.resource_detail_id,
                    resource_type_id: fromItem.resource_type_id,
                    save_sign: "1",
                }
                //不管什么情况，既然是移动，那么就先删除原来的关系
                const oldRel = fromItem.resource_type_rel_id;
                paras[oldRel] = null;
                if (resource_type_rel_id) {
                    paras[resource_type_rel_id] = toItem.resource_detail_id;
                }
                let ret = hrsPost('/API/FormalResourceDetail/SaveResourceDetail', JSON.stringify(paras), '');
                if (!ret.Success) {
                    zlHint.ShowError("移动目录树节点失败", new Error(ret.Msg));
                }
                const treeInstance = treeView ?? _this.#treeInstance;
                // 重新渲染树
                treeInstance.option("items", items);
                //展开父级
                treeInstance.expandItem(fromItem[_this.#parentIdExpr]);
                //滚动到父级
                treeInstance.scrollToItem(fromItem[_this.#parentIdExpr]);
            }
        }).dxSortable("instance");
    }

    Dispose() {
        super.Dispose();
        this.#rightClickMenu?.RemoveMenu();
        this.#rightClickMenu = null;
    }

    /**
     * 执行事件
     * @param {any} itemData
     */
    #ExecutionEvent(itemData) {
        const currentTime = new Date().getTime();
        const timeDiff = currentTime - this.#lastClickTime;

        if (this.#oldSelectId === itemData[this.#idExpr] && timeDiff <= this.#interval) {
            console.log("双击事件执行");

            if (this.#clickTimeout) {
                clearTimeout(this.#clickTimeout);
                this.#clickTimeout = null;
            }
            this.#lastClickTime = 0;
            let doubleClickOper = this.#doubleClickOpers.find(m => this.#getShowingHandler(m));
            if (doubleClickOper) {
                OperationExec.Call(doubleClickOper, this);
            }
        } else {
            // 如果是第一次点击或间隔大于500ms，执行单击逻辑
            if (this.#oldSelectId !== itemData[this.#idExpr]) {
                this.#ClickRowData(itemData);
                let selectClickOper = this.#selectClickOpers.find(m => this.#getShowingHandler(m));
                if (selectClickOper) {
                    OperationExec.Call(selectClickOper, this);
                }
            } else {
                if (this.#clickTimeout) {
                    clearTimeout(this.#clickTimeout);
                }
                this.#clickTimeout = setTimeout(() => {
                    let singleClickOper = this.#singleClickOpers.find(m => this.#getShowingHandler(m));
                    if (singleClickOper) {
                        OperationExec.Call(singleClickOper, this);
                    }
                }, this.#interval);
            }

            // 更新上次点击时间
            this.#lastClickTime = currentTime;
        }

        // 记录当前点击的itemId
        this.#oldSelectId = itemData[this.#idExpr];
    }

    #getOper() {

    }

    //获取可见的处理方法
    #getShowingHandler(operItem) {
        let isHide = false;
        if (operItem.HideCondition) {
            try {
                if (typeof (operItem.HideCondition) == "function") {
                    isHide = operItem.HideCondition(_this);
                }
                else {
                    isHide = OperationExec.Expression(operItem.HideCondition, this);// _this.RuningPage.expContext.ExecuteScript(_this, menuItem.HideCondition);
                }
            } catch (ex) {
                zlHint.Error("执行右键禁用隐藏失败", operItem.HideCondition, ex);
            }
        };
        return !isHide;
    }

    AllData() {
        let dataSource = this.#treeInstance.option("items");
        return dataSource;
    }

    IsAppend(resID) {
        let allData = this.AllData();
        return allData.findIndex(a => a[this.#idExpr] === resID) === -1;
    }

    CurrentLineDetail() {
        return this.#selectData;
    }

    /**
 * 根据key定位选中行
 * @param {any} mainDeatil 
 */
    SelectItemByKey(key) {
        let treeInstance = this.#treeInstance;
        return treeInstance.expandItem(key)
            .then(() => {
                treeInstance.unselectAll();
                treeInstance.selectItem(key);
                let allData = treeInstance.option("items");
                let selectItems = allData.filter(a => a[this.#idExpr] === key);
                if (selectItems.length > 0) {
                    this.#ClickRowData(selectItems[0]);
                }
            });
    }

    /**
   * 插入一行数据到列表
   * @param {any} mainDeatil 待插入的数据
   */
    AppendData(datas) {
        if (!datas || !Array.isArray(datas)) return;
        datas.forEach(item => {
            item["hasItems"] = false;
            item["selected"] = true;
        });
        const treeInstance = this.#treeInstance;
        const currentDataSource = this.AllData();
        currentDataSource.forEach(item => {
            item["selected"] = false;
        });
        // 添加新数据
        const newDataSource = [...currentDataSource, ...datas];
        treeInstance.option("items", newDataSource);

        let key = datas[0][this.#idExpr];
        datas[0]["selected"] = true;
        this.#ClickRowData(datas[0]);
        // 展开后选中后，加载页面部件
        this.#treeInstance.expandItem(key)
            .then(() => {
                this.#treeInstance.scrollToItem(key);
            });
    }

    /**
     * 通过唯一键更新数据
     * @param {*} para {key:唯一键,data:新的数据}
     */
    UpdateByKey(para) {
        let { data: detailData, key } = para;
        if (!detailData) return;
        let curData = this.AllData().find(a => a[this.#idExpr] === key);
        if (!curData) return;
        // 使用 Object.assign 来更新数据，确保所有属性都被正确更新
        Object.assign(curData, detailData);
        // 防止抖动更新，采取html页面更新方案
        let ele = this.Container.querySelector(`li[data-item-id="${curData[this.#idExpr]}"] .show_name`);
        if (ele === null) return
        ele.innerText = curData[this.#displayExpr];
        this.#ClickRowData(curData);
    }

    /**
     * 删除数据
     * @param {*} key 
     * @returns 
     */
    DeleteByKey(key) {
        if (!key) return;
        let items = this.AllData();
        let keyExpr = this.#idExpr;
        let index = items.findIndex(a => a[keyExpr] === key || a["resource_detail_id"] === key);
        if (index === -1) return;
        let deleteData = items.splice(index, 1)[0];
        // 防止抖动更新，采取html页面更新方案
        let ele = this.Container.querySelector(`li[data-item-id="${deleteData[keyExpr]}"]`);
        if (ele === null) return;
        // 取消选中状态，避免删除后页面部件不刷新
        this.#treeInstance.unselectAll()
        // 判断为最后一个子节点，需要处理父节点的显示效果
        if (ele.previousSibling === null && ele.nextElementSibling === null) {
            ele.parentElement.previousSibling.remove();
        }
        ele.remove();
        this.#nodeClick("清空", { "resTypeId": "清空" });
    }

    /**
     * 获取当前行明细Id
      */
    CurrentLineDetailId() {
        let selected = this.#treeInstance.getSelectedNodeKeys();
        return selected.length > 0 ? selected[0] : null;
    }

    Render(event) {
        super.Render(event);
        if (this.isRender) {
            //已经进行了渲染，则判断是否属性发生了更改
            if (event.isPropMatch("xxx")) {
                //属性改变对应的处理...
            }

            return;

        }
        this.Container.innerHTML = `<div></div>`;
    }

    //触发操作
    TriggerOper(action, data) {

    }

    /**
     * 数据切圈
     * @param {any} id 圈ID
     */
    #DataChangeCircleInformation(id) {
        let _this = this;
        if (id) {
            let treeStructs = _this.#treeStructs[id];
            //处理当前圈
            if (treeStructs) {
                if (treeStructs?.Icon) {
                    _this.#icons = [];
                    _this.#icons.push(...treeStructs.Icon);
                }
                if (treeStructs?.Oper) {
                    _this.#opers = [];
                    _this.#opers.push(...treeStructs.Oper);
                }
                if (treeStructs?.Structs) {
                    _this.#structs = [];
                    _this.#structs.push(...treeStructs.Structs);
                }
            }
        }
        let allCircleData = TeamApi.GetAllCircleInfo();
        let data = allCircleData.find(m => m.resource_detail_id == id);
        if (!data) return;
        webapi.circleType = data["0fe38cd1-8773-40c6-8106-ef1b897b7e87"];
        webapi.udsCode = data["0fe38cd1-8773-40c6-8106-ef1b897b7e87"];
        webapi.sysId = data["a831504b-b043-4269-9bb7-66029c79b388"];//allCircleData.find(item => item["daf8f6c8-1806-40da-8658-d52ef2e5d8ac"] == "系统").resource_detail_id;
        //就是第一段url，比如：qm
        webapi.sysName = data["3213904c-13bd-453b-ae62-c06c04f2c42e"];
        webapi.udsCodeId = id;
        //是否开发形态的圈
        webapi.isDevelop = data["24a5591c-2a25-4175-a9c1-598950eca53d"];
        webapi.fileSaveType = data["c2703124-f957-46e3-b9c5-52e61f833eba"];
        //NodeJS服务地址
        webapi.NodeJSServer = "@ViewBag.NodeJSServer";
        window.CircleInfo = data;
    }

    #ClickRowData(itemData) {
        if (!itemData) return;
        this.#DataChangeCircleInformation(itemData.udsCodeId);
        // 修改页面标题
        document.title = itemData[this.#displayExpr];
        $('.content-header-img-name-text').text(itemData[this.#displayExpr]);
        let _this = this;
        // 预防重复点击导致性能问题
        if (_this.#oldSelectId === itemData[_this.#idExpr]) return;
        _this.#selectId = itemData[_this.#idExpr];
        _this.#selectDetailName = itemData.detail_name;
        Cache.setCache("MainPageDataId", "");
        _this.changePageId(itemData.resource_detail_id)
        _this.#selectData = itemData;
        _this.#selectResType = itemData.resource_type_id;
        // 记录旧的Id，前提是有操作的情况
        if (this.#opers.length > 0)
            _this.#oldSelectId = itemData[_this.#idExpr];
        let opItem = null;
        let opItemRes = _this.#opers.filter(m => m.resource_type_id == itemData.resource_type_id && m.resource_authority_type == 2);
        if (Array.isArray(opItemRes) && opItemRes.length > 0) {
            opItem = opItemRes[0];
        }
        let opers = opItem?.Opers || [];
        let operGroups = opItem?.OperGroups || [];
        let clickOper = opers?.find(m => m.IsDefaultOper);
        opers = opers?.filter(m => !m.IsDefaultOper);
        //处理权限
        opers = _this.#processingOperationPermissions(opers, itemData);
        //处理空分组
        operGroups = operGroups.filter(op => {
            let groupHasOper = opers.find(m => m.OperGroupId === op.Id);
            return groupHasOper != null;
        });
        //操作
        if (_this.#ViewShows && !window.HrsEnv?.Release) {
            _this.#rightClickMenu.RemoveMenu();
            const disabledFun = () => {
                let isDisable = false;
                if (this.#treeInstance.getSelectedNodes().length === 0) {
                    isDisable = true;
                }
                return isDisable;
            }
            operGroups.forEach(oper => {
                oper.DisableCondition = disabledFun;
            });
            opers.forEach(oper => {
                oper.DisableCondition = disabledFun;
            })
            _this.#rightClickMenu.Load({
                Opers: opers,
                group: operGroups
            });
        }
        //默认操作
        if (clickOper) {
            OperationExec.Call(clickOper, this);
        } else {
            this.#nodeClick("清空", { "resTypeId": "清空" });
        }
    }

    #processingOperationPermissions(opers, itemData) {
        let dataLeve = this.#GetPermissionLevel(itemData.authority_type);
        let struct = this.#structs;
        let nowStructs = struct.filter(m => m.resource_type_id == itemData.resource_id);
        for (var i = 0; i < nowStructs.length; i++) {
            let nowStruct = nowStructs[i];
            let nowStructLevel = this.#GetPermissionLevel(nowStruct.authority_type);
            //下级结构
            let nextStructs = struct.filter(m => m.parent_unique_id == nowStruct.unique_id);
            for (var j = 0; j < nextStructs.length; j++) {
                let nextStruct = nextStructs[j];
                let nextStructLevel = this.#GetPermissionLevel(nextStruct.authority_type);
                opers = opers.filter((m) => {
                    if (m.IsAdd) {
                        if (m.ResourceId === nextStruct.resource_id) {
                            let max = Math.max(dataLeve, nowStructLevel, nextStructLevel);
                            let operLevel = this.#GetPermissionLevel(m.AuthorityMode);
                            if (operLevel < max) return false;
                        }
                    }
                    return true;
                });
            }
        }
        return opers;
    }

    #GetPermissionLevel(level) {
        switch (level) {
            case "R": {
                return 3;
            }
            case "W": {
                return 2;
            }
            case "M": {
                return 1;
            }
        }
        return 0;
    }


    LoadPage(para) {
        if (typeof (this.#nodeClick) == "function") {
            this.#nodeClick(this.#selectData?.resource_detail_id ?? this.#selectId, para);
        }
    }

    #GetSelectData(para) {
        let data = {
            Id: this.#selectId,
            Name: this.#selectDetailName,
            ResType: this.#selectResType, ...para
        };
        if (data.Type == "列表") {
            data.Url = `/PageManegement/RunningPage?pageid=39699468-2e1f-414e-88ed-c965ef01dbde&resTypeId=${data.Id}`;
        }
        return data;
    }

    changePageId(id) {
        const currentUrl = new URL(window.location.href);
        const pathSegments = currentUrl.pathname.split('/').filter(Boolean); // 获取路径数组，如 ["unisource", "dashboard", "old-id"]

        // 1. 处理路径中的 ID (兼容 /a/b/c 模式)
        // 如果路径深度 >= 2，我们认为第2位是 ID
        if (pathSegments.length >= 2) {
            pathSegments[1] = id;
            currentUrl.pathname = `/${pathSegments.join('/')}`;
            // 如果 ID 已经在路径里了，通常就不再需要在 searchParams 里保留 id
            currentUrl.searchParams.delete('id');
        } else {
            // 2. 处理参数中的 ID (兼容 /a/b?id=xxx 模式)
            currentUrl.searchParams.set('id', id);
        }

        // 3. 逻辑判断：根据业务规则移除 viewid
        const target = this.#teamData.find(m => m[this.#idExpr] == id);
        const targetStructureId = "f3da5f09-0e80-da8f-ce27-eec8522edb57";

        if (target?.structure_id !== targetStructureId) {
            currentUrl.searchParams.delete('viewid');
        }

        // 4. 更新地址栏 (保持 pathname + search + hash)
        const newUrl = currentUrl.pathname + currentUrl.search + currentUrl.hash;
        history.replaceState(null, '', newUrl);

        window.ViewBag.id = id;
    }

    /**
     * 触发操作
     * @param {any} operId 操作ID
     */
    TriggerOper = async function (operId) {
        try {
            if (typeof (window[`Oper_TreeControl_e8523a2b-e888-7438-59d3-0a0bba59b414_${operId}`]) == "function")
                await window[`Oper_TreeControl_e8523a2b-e888-7438-59d3-0a0bba59b414_${operId}`](this, operId);
        }
        catch (err) {
            return -1;
        }
    }

    async expandToNodeById(id) {
        let treeView = this.#treeInstance;
        if (!treeView) return;

        const expandToNode = async (nodeId) => {
            const allNodes = treeView.getNodes();
            const findNodeAndExpand = async (nodes) => {
                for (let node of nodes) {
                    if (node.itemData[this.#idExpr] === nodeId) {
                        // 找到目标节点后，展开所有父节点
                        let current = node;
                        while (current) {
                            await treeView.expandItem(current.key);
                            current = current.parent;
                        }
                        return true;
                    }
                    // 递归检查子节点
                    if (node.children && node.children.length) {
                        if (await findNodeAndExpand(node.children)) {
                            return true;
                        }
                    }
                }
                return false;
            };

            return await findNodeAndExpand(allNodes);
        };

        return await expandToNode(id);
    }


    /**
     * 自定义专用操作
     * @param {any} action
     * @param {any} data
     */
    async TriggerAction(action, data) {
        let _this = this;
        let currentDeatil = _this.CurrentLineDetail();
        switch (action.OperId) {
            case OperationName.RenameDetail: {
                let { resource_detail_id: id, structure_id } = currentDeatil;
                // 找到对应标签，进行输入操作
                let selectSpanEle = _this.Container.querySelector(`li[data-item-id="${id}"] .show_name`);
                if (!selectSpanEle) throw new Error("重命名目录树失败：未找到对应目录");
                // 开启编辑状态
                selectSpanEle.contentEditable = true;
                let editableDiv = selectSpanEle;
                let range = document.createRange();
                let sel = window.getSelection();

                range.selectNodeContents(editableDiv);      // 选择可编辑元素的内容
                //range.collapse(false);                      // 折叠范围到末尾
                sel.removeAllRanges();                      // 清除之前的选择
                sel.addRange(range);                        // 选择新的范围
                editableDiv.focus();                        // 聚焦到 div

                selectSpanEle.focus();
                selectSpanEle.classList.add("rename_active");
                let oldVal = selectSpanEle.textContent; // 记录原本值
                let isSubmit = false;
                let blurEvent = (e) => {
                    if (((e.type === "keydown" && e.keyCode === 13) || e.type === 'blur') && isSubmit === false) {
                        isSubmit = true;
                        let target = e.currentTarget;
                        selectSpanEle.classList.remove("rename_active");
                        // 关闭编辑状态
                        target.removeAttribute('contenteditable');
                        // 移除操作，防止重复绑定
                        target.removeEventListener('blur', blurEvent);
                        target.removeEventListener('keydown', blurEvent);
                        let val = target.textContent;
                        if (oldVal !== val) {
                            let resTypeId = currentDeatil["resource_type_id"];
                            let info = TeamApi.GetResourceTypeRelByResTypeIdAndRelResTypeId(resTypeId, this.AllowSwitchDomain);
                            let relNameId = info[0].resource_detail_id;
                            let saveObj = {
                                [relNameId]: val,
                                resource_type_id: resTypeId,
                                resource_detail_id: id,
                                save_sign: 1,
                                source: "资源类型"
                            }
                            let ret = hrsPost('/API/FormalResourceDetail/SaveResourceDetail', JSON.stringify(saveObj), '', {
                                udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
                            });
                            if (!ret.Success) {
                                throw new Error("更新重用名报错");
                            }
                            // 进行前端的更新
                            currentDeatil[_this.#displayExpr] = val;
                            _this.UpdateByKey({
                                key: currentDeatil[_this.#idExpr],
                                data: currentDeatil
                            })
                        }
                    }

                }
                selectSpanEle.addEventListener('blur', blurEvent);
                selectSpanEle.addEventListener('keydown', blurEvent);
                break;
            }
            case OperationName.UpdateDetail: {
                switch (data[ParameterName["数据更新方式"]]) {
                    // 删除
                    case "删除": {
                        // 资源明细数据（待删除的整体数据）
                        let deleteData = data["be81ec5c-225b-4ea3-a976-926c275f66a6"];
                        if (typeof (deleteData) == 'object') {
                            deleteData = data["be81ec5c-225b-4ea3-a976-926c275f66a6"]?.resource_detail_id;
                        }
                        _this.DeleteByKey(deleteData);
                        return true;
                    }
                    // 新增
                    case "新增": {
                        let inInsertData = data["be81ec5c-225b-4ea3-a976-926c275f66a6"];
                        if (!inInsertData) {
                            return false;
                        }
                        //let info = TeamApi.GetResourceTypeRelByResTypeIdAndRelResTypeId(inInsertData["resource_type_id"], this.AllowSwitchDomain);
                        let relNameId = "detail_name";
                        let insertData = {
                            ...inInsertData
                        }
                        insertData[_this.#displayExpr] = inInsertData[relNameId];
                        _this.AppendData([insertData]);
                        return true;
                    }
                    // 修改
                    case "修改": {
                        let inUpdateData = data["be81ec5c-225b-4ea3-a976-926c275f66a6"];
                        if (!inUpdateData) {
                            return false;
                        }
                        let relNameId = "detail_name";
                        if (inUpdateData[relNameId] === undefined) {
                            let info = TeamApi.GetResourceTypeRelByResTypeIdAndRelResTypeId(inUpdateData["resource_type_id"], this.AllowSwitchDomain);
                            relNameId = info[0].resource_detail_id;
                        }
                        let curData = _this.CurrentLineDetail();
                        let updateData = {
                            ...curData,
                            [this.#displayExpr]: inUpdateData[relNameId]
                        }
                        _this.UpdateByKey({ data: updateData, key: updateData[_this.#idExpr] });
                        return true;
                    }
                }
            }
            //关闭弹窗
            case "bec69e2e-0e59-6982-d832-693702375d71":
                let result = data["result"];
                if (result) layer.closeAll();
                break;
        }
    }

    GetViewInfo() {

    }

    GetCurrentData() {
        return this.#selectData;
    }

    /**
     * 转换列
     * @param {any} key
     * @param {any} view_columns
     */
    #TransformField(key, view_columns) {
        let col = view_columns.find(a => a.column_id === key);
        if (!col) return key;
        if (col.storage_type == 3 || col.data_base_type_id == "c863c7d2-85c4-4871-1bf7-73cdf6dcad83") {
            return key + "_Name";
        }
        return key;
    }

    /**
     * 根据是否显示根节点获取数据
     * @param {any} showRoot
     */
    #GetDataByShowRoot(showRoot) {
        let data = this.#teamData;
        if (!data) return [];
        if (showRoot) return data;
        // 克隆数据，防止修改原数据
        let teamCloneData = data.map((item) => ({ ...item }));
        let rootIndex = {}; // 记录根节点的索引
        teamCloneData.forEach((item) => {
            if (item[this.#parentIdExpr] === null) {
                rootIndex[item[this.#idExpr]] = true;
            }
        });

        let newData = teamCloneData.filter(item => item[this.#parentIdExpr] !== null);
        newData.forEach(item => {
            if (rootIndex[item[this.#parentIdExpr]]) {
                item[this.#parentIdExpr] = null;
            }
        });
        return newData;
    }

    /**
     * 改变是否显示根节点事件
     * @param {any} showRoot
     */
    #CreateShowRootBtn() {
        const _this = this;
        let div = document.createElement("div");
        div.className = "check-wraps check-wraps-pos";
        div.title = "是否显示根节点";
        let id = "_a" + new Date().getTime();
        let ischeked = this.#showRoot ? "checked" : "";
        div.innerHTML = `  <input type="checkbox" class="switch-an" id="${id}" ${ischeked}>
            <label for="${id}">根</label>`;
        div.querySelector('input').addEventListener("change", (e) => {
            _this.#changeStatus = e.currentTarget.checked;
            let teamTreeData = this.#GetDataByShowRoot(e.currentTarget.checked);
            _this.#processSelectedData(teamTreeData);
            this.#treeInstance.option("items", teamTreeData);
        })
        return div;
    }

    /**
     * 获取路径
     */
    GetPath() {
        const treeInstance = this.#treeInstance;
        const selectedNodeKeys = treeInstance.getSelectedNodes();
        const getPath = (info) => {
            const { itemData, parent } = info;
            const name = itemData.detail_name ?? "";
            if (!parent) return name;
            else return getPath(parent) + "/" + name;
        }
        return getPath(selectedNodeKeys[0]);
    }

    GetPowerState() {
        return null;
    }

    static {
        //自动注册，必须放在类的最后
        zlHtmlElement.zlCustomRegister("zl-teamtree-allcircle", ZLTeamTreeAllCircle);
    }
}

//zlHtmlElement.zlCustomRegister("zl-teamtree-allcircle", ZLTeamTreeAllCircle);
