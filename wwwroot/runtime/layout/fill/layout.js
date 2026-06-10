"use strict"

import { ZLLayoutBase } from "/runtime/layout/layoutbase.js?v=[import-ver]";
import { EventHelper } from "/runtime/utils/corehelper.js?v=[import-ver]";
import { ToolFactory } from "/runtime/utils/extendtools.js?v=[import-ver]";
import { ObjectProperties } from "/runtime/utils/property.js?v=[import-ver]"

export class ZLFillLayouter extends ZLLayoutBase {

    //配置组件的基本依赖
    static baseDependencies = [
        "/runtime/layout/fill/layout.css?v=[import-ver]"
    ];

    _startPos;
    _selectLayoutRow;

    _active = false;//是否开启拖拽

    _dragSource;//组件拖拽的来源 0-来源于左侧组件定义，1-来源于左侧容器定义，2-来源于布局器内部容器，3-来源于布局器容器内组件
    _$dragItem;//记录当前拖拽的元素
    _$curContainer;//保存当前需要插入的容器
    _layoutType;//保存要插入的位置类型

    _count = 0;
    _dragHandler;

    _allowClick = true; // 防止拖动过程完成后，抬起鼠标后触发点击事件

    // 获取分隔条类型
    get spliterType() {
        return {
            spliterBottom: "1",
            spliterRight: "2"
        }
    }
    // 是否开启分隔条的行动
    _isSpliterAction = false;
    // 点击分隔条所需要的信息
    _spliterInfo = {
        parentEleSize: 0, // 拖动标签父级大小
        targetEle: null, // 拖动标签
        targetEleOffset: 0, // 拖动条距离页面位置
        spliterType: "", // 拖动方向
        allSize: 0, // 拖动前后标签所占比例大小
        spliterSize: 0, // 分隔条平均分配大小
        minSize: 20, // 最小宽高
        fixedEleSize: 0 // 获取当前兄弟节点中固定宽高标签的大小
    }   

    _AddComponentInfo = {
        btn: null,
        timeHandler:-1,
    }

    /**
     * 插入布局行到左侧工具栏
     */
    #InsertLayContainerItem() {
        //在布局底部增加容器添加按钮        
    }

    /**
     * 鼠标进入拖拽样式
     */
    #CursorEnterDragStyle() {
        this.LayoutArea.classList.add("editor-darg");

        document.body.style.setProperty('cursor', 'url(/imags/drag.png), auto', 'important');        
        this.LayoutArea.style.setProperty('cursor', 'url(/imags/drag.png), auto', 'important');

    }

    /**
     * 禁止拖拽样式
     */
    #CursorAbortDragStyle() {
        document.body.style.setProperty('cursor', 'no-drop', 'important');
        this.LayoutArea.style.setProperty('cursor', 'no-drop', 'important');

    }

    /**
     * 退出拖拽样式
     */
    #CursorExitDragStyle() {
        this.LayoutArea.classList.remove("editor-darg");

        document.body.style.setProperty('cursor', 'default');        
        this.LayoutArea.style.setProperty('cursor', 'default');
    }


    /**
     * 移除布局行
     * @param {any} $layrow
     */
    async #DelLayoutRow($layrow) {
        let _this = this;

        //todo:判断布局行中是否有组件，并提示是否删除，同时执行组件的移除事件...

        let panel = this.resetSpliter();

        _this.ClearSelectedLayoutRow();

        this.clearSpliter(panel);

        //执行组件移除处理
        let componentWrappers = this.Designer.GetComponentWrapper($layrow[0]); //$layrow[0].querySelectorAll(".lay_draggable-component-wrapper");
        for (let componentWrapper of componentWrappers) {
            this.Designer.RemoveComponent(componentWrapper);
        }


        $layrow.remove();
        this.RefreshContainer();

        this.addSpliter(panel);

        return true;
    }

    //初始化布局
    InitLayout() {
        let _this = this;      

        let layoutArea = this.LayoutArea;

        //spliter调整大小时的鼠标移动处理事件
        let layoutSpliterMouseMoveHandler = (e) => {

            if (_this._isSpliterAction === false) return;
            if (_this._active) return;

            e.stopPropagation();

            let { spliterType, targetEleOffset, parentEleSize, allSize, fixedEleSize, spliterSize, minSize, targetEle, prevNotFixedEleSize, prevNotFixedEle, nextNotFixedEle } = _this._spliterInfo
            switch (spliterType) {
                case _this.spliterType.spliterBottom:
                    {
                        let curY = e.clientY;
                        let offset = curY - targetEleOffset + prevNotFixedEleSize;
                        // 拖动最小值
                        if (offset < minSize) offset = minSize;
                        // 拖动最大值
                        if (offset > (((parentEleSize * allSize) / 100) - minSize)) {
                            offset = Math.floor((((parentEleSize * allSize) / 100) - minSize))
                        }
                        let size = (Math.abs(offset / parentEleSize)).toFixed(4) * 100;
                        let fixedSize = size * fixedEleSize / 100;
                        let nextSize = allSize - size;
                        let fixedNextSize = nextSize * fixedEleSize / 100;
                        prevNotFixedEle.dataset.h = size + '';
                        prevNotFixedEle.style.height = `calc(${size}% - ${fixedSize}px)`;
                        prevNotFixedEle.style.maxHeight = `calc(${size}% - ${spliterSize + fixedSize}px)`;
                        nextNotFixedEle.dataset.h = nextSize + '';
                        nextNotFixedEle.style.height = `calc(${nextSize}% - ${fixedNextSize}px)`;
                        nextNotFixedEle.style.maxHeight = `calc(${nextSize}% - ${spliterSize + fixedNextSize}px)`;
                    }
                    break;
                case _this.spliterType.spliterRight:
                    {
                        let curX = e.clientX;
                        let offset = curX - targetEleOffset + prevNotFixedEleSize;
                        // 拖动最小值
                        if (offset < minSize) offset = minSize;
                        // 拖动最大值
                        if (offset > (((parentEleSize * allSize) / 100) - minSize)) {
                            offset = Math.floor((((parentEleSize * allSize) / 100) - minSize))
                        }
                        let size = (Math.abs(offset / parentEleSize)).toFixed(4) * 100;
                        let fixedSize = size * fixedEleSize / 100;
                        let nextSize = allSize - size;
                        let fixedNextSize = nextSize * fixedEleSize / 100;

                        prevNotFixedEle.dataset.w = size + '';
                        prevNotFixedEle.style.width = `calc(${size}% - ${fixedSize}px)`;
                        prevNotFixedEle.style.maxWidth = `calc(${size}% - ${spliterSize + fixedSize}px)`;
                        nextNotFixedEle.dataset.w = nextSize + '';
                        nextNotFixedEle.style.width = `calc(${nextSize}% - ${fixedNextSize}px)`;
                        nextNotFixedEle.style.maxWidth = `calc(${nextSize}% - ${spliterSize + fixedNextSize}px)`;
                    }
                    break;
            }
            prevNotFixedEle.classList.add("design-size");
            nextNotFixedEle.classList.add("design-size");
        }

        let documentSpliterMouseUpHandler = (e) => {
            if (_this._isSpliterAction === true) {
                _this._spliterInfo.targetEle.classList.remove("show-line");
                _this._allowClick = false;
                _this._spliterInfo.prevNotFixedEle.style.pointerEvents = "";
                _this._spliterInfo.nextNotFixedEle.style.pointerEvents = "";
            }
            _this._isSpliterAction = false;
        }

        EventHelper.UnBind(layoutArea);
        EventHelper.UnBind(document);

        EventHelper.Bind(layoutArea, 'mousemove', layoutSpliterMouseMoveHandler);
        EventHelper.Bind(document, 'mouseup', documentSpliterMouseUpHandler);

        _this.AddSpliterMouseDonwEvent();
    }

    CreateContainer() {
        let fixContainer = document.createElement("div");
        fixContainer.classList.add("design-container");
        fixContainer.classList.add("fix-container");

        fixContainer.style.width = "100%";
        fixContainer.style.height = "100%";

        return fixContainer;
    }


    /**初始化设计器 
    * @param {any} options 组件项目
    */
    EnterLayout(layoutArea, bottomArea) {
        super.EnterLayout(layoutArea, bottomArea);

        layoutArea.classList.add("lay_layout-fill");
        layoutArea.classList.add("lay_layout-filledit");

        let _this = this;

        $(this.LayoutArea).find(".design-editor").addClass("col-12 design-editor-padding");

        if (layoutArea.children.length <= 0) {
            //插入默认容器
            layoutArea.innerHTML = `<div class="design-editor design-container fix-container col-12  design-editor-padding" style="width:100%;height:100%;"></div>`;
        }

        if (_this._layToolBars?.length > 0) {
            //插入容器组件辅助按钮相关
            _this.#InsertLayContainerItem();
        }

        //需要在InitDocumentEvent前执行
        _this.InitLayout();

        _this.#InitDocumentEvent(layoutArea);
    };

    #removeAddComponentBtn() {
        if (this._AddComponentInfo.btn) {
            EventHelper.UnBind(this._AddComponentInfo.btn);
            this._AddComponentInfo.btn.remove();
            this._AddComponentInfo.btn = null;
            this._AddComponentInfo.timeHandler = -1;
        }
    }

    //定时移除添加组件按钮
    #timeRemoveAddComponent() {
        if (!this._AddComponentInfo.btn) return;

        this._AddComponentInfo.timeHandler = setTimeout(() => {
            this.#removeAddComponentBtn();
        }, 5000);
    }

    #getContainerProp(container) {
        let propDes = [{
            name: "fixSize",
            group:"基本",
            alias: "固定大小",
            editType: {
                name:"布尔"
            }
        }];
        let propData = {};

        //判断html是否设置了固定大小
        propData.fixSize = (container.classList.contains("design-px")) ? true : false;

        let objProp = new ObjectProperties(this,propData, null, propDes,(modifyProps, sourceProps) => {
            if (modifyProps.fixSize) {
                //固定大小
                //固定容器大小
                this.Fix(this._selectLayoutRow, true);
            }
            else {
                //取消大小固定
                //固定容器大小
                this.Fix(this._selectLayoutRow, false);
            }
        });

        return objProp;
    }

    #InitDocumentEvent(layoutArea) {
        let _this = this;
        

        let layoutDesignContainerClickHandler = (e) => {
            //if (this != e.target) return;

            e.stopPropagation();
            //e.target上级是否包含design-container，如果包含，则处理容器选中
            if ($(e.target).hasClass("split-line") || _this._allowClick === false) {
                _this._allowClick = true;
                return
            }
            let $layRow = null;

            if ($(e.target).closest('.design-container').length > 0) {
                $layRow = $(e.target).closest('.design-container');
            }
            else {
                $layRow = $(this);
            }

            //如果父级不是布局容器，则清除选中
            if (!$layRow.hasClass("design-container")) {
                _this.Designer.ActiveElement = null;
                _this.Designer.ActiveLayContainer = null;
                _this.Designer.ResetLayoutContainerActiveState();
                _this.ClearSelectedLayoutRow();

                return;
            }

            //如果父级不是布局容器，则清除选中
            if ($layRow.hasClass("design-editor") || $layRow.hasClass("fix-container")) {
                _this.Designer.ActiveElement = null;
                _this.Designer.ActiveLayContainer = null;
                _this.Designer.ResetLayoutContainerActiveState();
                _this.ClearSelectedLayoutRow();

                return;
            }

            //判断父级是否为组件
            if (!_this.Designer.IsEditableComponent(e.target)) {
                _this.Designer.ActiveElement = null;
                _this.Designer.ActiveLayContainer = null;
                _this.Designer.ResetLayoutContainerActiveState();
            }


            $(".design-selected").removeClass("design-selected");
            $layRow.addClass("design-selected fdesign-padding");

            _this._selectLayoutRow = $layRow;

            _this.#ShowLayoutHelper($layRow);
        };

        let documentKeyUpHandler=(e)=>{
            if (e.key == "Escape") {
                if (_this._active) {
                    //取消处理
                    _this._active = false;

                    _this.#CursorExitDragStyle();
                    _this.#RemovePosStyle();

                    $(document.body).removeClass("fdesign-noselect");
                    $(".fdesign-padding").removeClass("fdesign-padding");
                    $(".fdesign-draggable-selected").removeClass("fdesign-draggable-selected");

                    _this._$dragItem = null;

                    _this._layoutType = null;
                    _this._$curContainer = null;
                }
                else {
                    if (e.target.tagName == "BODY") {
                        _this.#SelectParentContainer();
                    }
                }


            }
        }

        let documentMouseUpHandler=(e)=>{
            if (e.button != 0) return;

            e.stopPropagation();

            _this.#CursorExitDragStyle();

            $(document.body).removeClass("fdesign-noselect");
            $(".fdesign-padding").removeClass("fdesign-padding");
            $(".fdesign-draggable-selected").removeClass("fdesign-draggable-selected");


            if (_this._dragHandler) {
                clearTimeout(_this._dragHandler);
                _this._dragHandler = null;
            }

            if (!_this._active) {
                _this.#RemovePosStyle();
                return;
            }

            _this._active = false;
            _this.#RemovePosStyle();

            if (_this._dragSource == 3) {
                //容器类拖拽组件，需要判断是否拖拽了一定距离
                if (_this._startPos) return;
                _this._startPos = null;
            }

            //目标容器无效则退出
            if (!_this._layoutType || !_this._$curContainer) return;

            //1左上-0,2左中-0,3左下-0,4右上-1,5右中-1,6右下-1,7中上-2,8中中-4,9中下-3
            let splitType = _this.#Decode(_this._layoutType, [1, 0, 2, 0, 3, 0, 4, 1, 5, 1, 6, 1, 7, 2, 8, 4, 9, 3]);

            if (splitType == 4) {
                //使用铺满方式时，如果容器包含子元素，则退出
                if (_this._$curContainer.children().length > 0) return;
            }

            let srcAreaId = _this._$curContainer.attr("id");
            let dragEleId = _this._$dragItem.attr("id");

            if (srcAreaId && dragEleId && srcAreaId == dragEleId) return;

            _this.clearSpliter();

            let insertRet;

            //除非拖拽前处理事件
            if (_this._dragSource == 3 || _this._dragSource == 2 || _this._dragSource == 1) {

                //布局器内部之间的拖拽
                let $insertEle;

                if (_this._dragSource == 1) {//来源于左侧容器

                    $insertEle = $(_this._$dragItem.html());

                    insertRet = _this.AddContainer(_this._$curContainer, splitType, $insertEle, []);

                    _this._$dragItem.remove();
                }
                else {
                    $insertEle = _this._$dragItem;

                    insertRet = _this.AddContainer(_this._$curContainer, splitType, $insertEle, []);
                }

            }
            else {
                let $layArea = _this._$curContainer;

                const componentType = _this._$dragItem.attr("data-type");
                const componentKind = _this._$dragItem.attr("data-kind");
                const componentLabel = _this._$dragItem.attr("data-label");

                let $insertEle = $(_this.Designer.CreateComponent(componentType, componentKind, componentLabel));

                insertRet = _this.AddContainer(_this._$curContainer, splitType, $insertEle, []);

                _this._$dragItem.remove();

            }

            _this.CloseLayHelper();
            _this._$dragItem[0].style = "";
            _this._$dragItem = null;


            _this.RefreshContainer();
            _this.addSpliter();

            _this._layoutType = null;
            _this._$curContainer = null;
        }

        let documentPreventDefaultHandler=(e)=>{
            if (e.button != 0) return;

            if (_this._active) {
                e.preventDefault();
            }
        }

        //在layout布局上拖拽时，计算可拖放的位置
        let layoutPositionMouseMoveHandler = (e)=>{
            if (_this._active) {
                e.preventDefault();

                let currentX = e.clientX;
                let currentY = e.clientY;

                if (_this._startPos) {
                    //判断移动距离是否大于某个值
                    if (Math.abs(currentX - _this._startPos.x) <= 20 && Math.abs(currentX - _this._startPos.x) <= 20) {
                        return;
                    }

                    $(_this.LayoutArea).find(".design-container").addClass("fdesign-padding");

                    _this._startPos = null;
                }


                _this.#RemoveDragArea();

                $(".fdesign-drag-move-border").removeClass("fdesign-drag-move-border");


                let elements = document.elementsFromPoint(currentX, currentY);

                if (elements) {
                    let eles = elements.filter(element => {
                        return $(element).hasClass("design-container");
                    });

                    if (eles.length <= 0) return;

                    let $curCursorEle = $(eles[0]);

                    //如果布局元素的id相同，则退出
                    let areaId = $curCursorEle.attr("id");
                    let dragId = _this._$dragItem.attr("id");

                    if (areaId && dragId && areaId == dragId) {
                        return;
                    }

                    if ($curCursorEle.hasClass("design-container")) {
                        _this._$curContainer = $curCursorEle;

                        //添加样式
                        if (!$curCursorEle.hasClass("fdesign-drag-move-border")) {
                            $curCursorEle.addClass("fdesign-drag-move-border");
                        }

                        //判断鼠标所在区域
                        //左上，右上，左中，右中，左下，右下，中上，中下，中中（满铺）
                        let areaRect = $curCursorEle[0].getBoundingClientRect();
                        let curPos = {
                            x: e.clientX - areaRect.left,
                            y: e.clientY - areaRect.top,
                        };

                        _this._layoutType = _this.#GetCursorArea(curPos, areaRect);


                        //1左上-0,2左中-0,3左下-0,4右上-1,5右中-1,6右下-1,7中上-2,8中中-4,9中下-3
                        let splitType = _this.#Decode(_this._layoutType, [1, 0, 2, 0, 3, 0, 4, 1, 5, 1, 6, 1, 7, 2, 8, 4, 9, 3]);
                        let sizeInfo = _this.GetFreeSize($curCursorEle, splitType, true);//.avgSize;

                        let size = sizeInfo.avgSize;

                        if (size == 0 || sizeInfo.autoContainerCount <= 0) {
                            //没有可计算的区域时的处理...
                        }

                        if (sizeInfo.pxSize > 0) {
                            let total = $curCursorEle.width();
                            if (splitType == 2 || splitType == 3) {
                                total = $curCursorEle.height();
                            }

                            size = (total - sizeInfo.pxSize) * (sizeInfo.avgSize / 100);
                            size = (size / total) * 100;
                        }

                        let styleColor = "";

                        if (splitType == 4) {
                            //如果是铺满，则要求容器中不能包含其他子组件
                            if (_this._$curContainer.children().length > 0) {
                                styleColor = "background-color:#edeaea !important;opacity: 0.8 !important;pointer-events: none !important;";

                                _this.#CursorAbortDragStyle();
                            }
                        }
                        else {
                            _this.#CursorEnterDragStyle();
                        }

                        let childrenStyle = "";
                        if ($curCursorEle.find(".design-container").length > 0) {
                            childrenStyle = "background-color:#fddb9c;"
                        }
                        else {
                            $curCursorEle.addClass("fdesign-drag-full");
                        }

                        switch (_this._layoutType) {
                            case 1: //console.log("左上");
                            case 2: //console.log("左中");
                            case 3: //console.log("左下");
                                {

                                    $curCursorEle.addClass("left-center fdesign-drag-move-size");
                                    $("head").append(`<style class="design-style-tmp">.fdesign-drag-move-size:before{width:${size}% !important;left:0% !important;${childrenStyle}}</style>`);

                                    break;
                                }
                            case 4: //console.log("右上");
                            case 5: //console.log("右中");
                            case 6: //console.log("右下");
                                {

                                    $curCursorEle.addClass("right-center fdesign-drag-move-size");
                                    $("head").append(`<style class="design-style-tmp">.fdesign-drag-move-size:before{width:${size}% !important;left:${100 - size}% !important;${childrenStyle}}</style>`);

                                    break;
                                }
                            case 7: {
                                //console.log("中上");
                                $curCursorEle.addClass("center-up fdesign-drag-move-size");
                                $("head").append(`<style class="design-style-tmp">.fdesign-drag-move-size:before{height:${size}% !important;top:0% !important;${childrenStyle}}</style>`);

                                break;
                            }
                            case 8: {
                                //console.log("中中");
                                $curCursorEle.addClass("center-center fdesign-drag-move-size");
                                $("head").append(`<style class="design-style-tmp">.fdesign-drag-move-size:before{left:0% !important;width:100% !important; height:100% !important;top:0% !important;${styleColor}}</style>`);

                                break;
                            }
                            case 9: {
                                //console.log("中下");
                                $curCursorEle.addClass("center-down fdesign-drag-move-size");
                                $("head").append(`<style class="design-style-tmp">.fdesign-drag-move-size:before{height:${size}% !important;top:${100 - size}% !important;${childrenStyle}}</style>`);

                                break;
                            }
                        }
                    }
                }
            }
            else
            {
                let componentWrapper = e.target.closest(".lay_draggable-component-wrapper");
                let designContainer = e.target.closest(".design-container");

                if (!designContainer) return;                

                if (this._AddComponentInfo.timeHandler >= 0) {
                    clearTimeout(this._AddComponentInfo.timeHandler);
                }

                let currentX = e.clientX;
                let currentY = e.clientY;

                //左上，右上，左中，右中，左下，右下，中上，中下，中中（满铺）
                let areaRect = designContainer.getBoundingClientRect();
                let curPos = {
                    x: e.clientX - areaRect.left,
                    y: e.clientY - areaRect.top,
                };

                let posType = _this.#GetCursorArea(curPos, areaRect);
                //1左上-0,2左中-0,3左下-0,4右上-1,5右中-1,6右下-1,7中上-2,8中中-4,9中下-3
                let splitType = _this.#Decode(posType, [1, 0, 2, 0, 3, 0, 4, 1, 5, 1, 6, 1, 7, 2, 8, 4, 9, 3]);

                let posStyle = "";
                switch (splitType) {
                    case 0:
                        posStyle = "layout-btn-posleft"
                        break;
                    case 1:
                        posStyle = "layout-btn-posright"
                        break;
                    case 2:
                        posStyle = "layout-btn-postop";
                        break;
                    case 3:
                        posStyle = "layout-btn-posbottom";
                        break;
                    case 4:
                        posStyle = "layout-btn-poscenter";
                        break;
                }

                //中间在有子容器的情况下不允许添加
                if (posStyle == "layout-btn-poscenter" && designContainer.querySelectorAll(".design-container").length > 0) return;


                if (componentWrapper) {
                    if (componentWrapper.contains(designContainer)) {
                        componentWrapper = null;
                    }
                }

                if (componentWrapper) {
                    if (this._AddComponentInfo.btn && Array.from(componentWrapper.children).find((x) => x.matches(".lay_layout-add-component")) == this._AddComponentInfo.btn) {
                        if (this._AddComponentInfo.btn.matches(posStyle)) {
                            this.#timeRemoveAddComponent();
                            return;
                        }
                    }
                }
                else {
                    if (this._AddComponentInfo.btn && Array.from(designContainer.children).find((x) => x.matches(".lay_layout-add-component")) == this._AddComponentInfo.btn) {
                        if (this._AddComponentInfo.btn.matches(posStyle)) {
                            this.#timeRemoveAddComponent();
                            return;
                        }
                    }
                } 


                if (this._AddComponentInfo.btn) {
                    EventHelper.UnBind(this._AddComponentInfo.btn);
                    this._AddComponentInfo.btn.remove();
                }

                this._AddComponentInfo.btn = document.createElement("button");
                this._AddComponentInfo.btn.classList.add("lay_layout-add-component");
                this._AddComponentInfo.btn.classList.add(posStyle);
                this._AddComponentInfo.btn.innerHTML = `<svg class="icon" style="width: 1em;height: 1em;vertical-align: middle;fill: currentColor;overflow: hidden;" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="4987"><path d="M423.7824 76.8a142.4384 142.4384 0 0 0-142.4896 142.4384l0.512 10.8544a143.36 143.36 0 0 0 3.4304 21.1456l0.2048 0.8192H152.6272A76.4928 76.4928 0 0 0 76.8 328.5504v170.0352a25.6 25.6 0 0 0 35.2256 23.7568l3.7376-1.8944a86.016 86.016 0 0 1 45.0048-12.5952 91.2896 91.2896 0 1 1 0.0512 182.4768c-12.7488 0.0512-25.2928-2.7136-36.7104-8.0896l-8.3456-4.5056a25.6 25.6 0 0 0-38.9632 21.8624v175.2576a71.168 71.168 0 0 0 71.168 71.168h550.9632c18.7392 0.256 37.0688-7.1168 50.6368-20.48l4.7616-5.2224a71.168 71.168 0 0 0 16.384-45.4656v-137.472l9.8304 2.0992a142.4384 142.4384 0 1 0 22.7328-282.8288l-10.752 0.512-10.5472 1.28-11.264 2.304V323.2768a71.168 71.168 0 0 0-21.1456-50.688l-5.3248-4.7104a71.168 71.168 0 0 0-45.568-15.7696l-136.6528-0.0512 0.1536-0.512a137.216 137.216 0 0 0 4.0448-32.1536A142.4896 142.4896 0 0 0 423.7824 76.8z m0 51.2c50.3808 0 91.2384 40.8576 91.2384 91.2384-0.1024 15.7696-4.608 31.3856-13.056 44.9024a25.6 25.6 0 0 0 21.7088 39.168h175.2576a19.968 19.968 0 0 1 20.5824 19.968v175.2576a25.6 25.6 0 0 0 38.656 22.016 91.2384 91.2384 0 1 1 0 156.9792 25.6 25.6 0 0 0-38.656 22.016v175.2576a19.968 19.968 0 0 1-20.224 19.968H147.968a19.968 19.968 0 0 1-14.1312-5.8368l-2.4576-3.072a19.968 19.968 0 0 1-3.3792-11.0592v-137.2672l0.768 0.256a142.4384 142.4384 0 1 0 32.0512-281.1904l-10.752 0.4096c-4.8128 0.3584-9.5744 0.9728-14.2848 1.8432l-7.7824 1.6384V328.4992c0-13.824 11.1104-25.088 24.9344-25.1904h170.3424a25.6 25.6 0 0 0 22.016-38.7072 91.2384 91.2384 0 0 1-12.8-45.568c0-50.176 40.8576-91.0336 91.2896-91.0336z" p-id="4988"></path></svg>`;

                EventHelper.Bind(this._AddComponentInfo.btn, 'click', async (e) => {
                    e.stopPropagation();

                    let componentInfo = await this.Designer.SelectComponent();
                    if (!componentInfo) return;

                    const newComponent = this.Designer.CreateComponent(componentInfo.componentType, componentInfo.componentKind, componentInfo.componentLabel);

                    _this.AddContainer($(designContainer), splitType, $(newComponent), []);
                    _this.addSpliter();
                }); 


                if (componentWrapper) {
                    if (posStyle == "layout-btn-poscenter") return;
                    componentWrapper.appendChild(this._AddComponentInfo.btn);
                }
                else {
                    designContainer.appendChild(this._AddComponentInfo.btn);
                }

                //当显示了组件辅助添加按钮时，需要将按钮设置焦点，或者在dx相关组件获取焦点后，点击组件添加按钮，将没有任何反应，需要再次点击
                /*
                let elements = document.elementsFromPoint(currentX, currentY);
                if (elements) {
                    let toolBarEle = elements[0].closest(".lay_component-toolbar");
                    if (!toolBarEle || !designContainer.contains(toolBarEle)) {
                        setTimeout(() => {
                            this._AddComponentInfo.btn.focus();
                        }, 300);
                    }
                }
                */

                this.#timeRemoveAddComponent();
            }
        }

        //超出布局范围的处理
        let layoutMouseOutHandler =(e)=>{
            _this._$curContainer = null;
        }


        //绑定元素事件
        EventHelper.Bind(layoutArea, 'click', '.design-container', layoutDesignContainerClickHandler);


        EventHelper.Bind(layoutArea, 'mousemove', layoutPositionMouseMoveHandler);

        EventHelper.Bind(layoutArea, 'mouseout', layoutMouseOutHandler);

        EventHelper.Bind(document, 'keyup', documentKeyUpHandler);

        EventHelper.Bind(document, 'mouseup', documentMouseUpHandler);

        // 阻止拖拽文本选择
        ['mousedown', 'mouseup', 'mousemove'].forEach((event) => {
            EventHelper.Bind(document, event, documentPreventDefaultHandler);
        });
    }

    InitComponentExpandTools(componentWrapper, toolsContainer) {
        super.InitComponentExpandTools(componentWrapper, toolsContainer);

        let _this = this;

        let toolsOption = [
            {
                type: 'ButtonTool',
                text: "拖拽",
                desc:"拖拽",
                icon: '<svg t="1733368031799" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2655" width="16" height="16"><path d="M357.48544884 324.86764122C314.84476303 324.86764122 280.25714134 288.94749854 280.25714134 244.56874062S314.84476303 164.38571167 357.48544884 164.38571167c42.69862197 0 77.28624367 35.92014336 77.28624366 80.24096511 0 44.26288627-34.58762167 80.18302896-77.28624366 80.18302894z m0 267.37332389C314.84476303 592.24096511 280.25714134 556.32082176 280.25714134 512s34.58762167-80.24096511 77.2283075-80.24096511c42.69862197 0 77.28624367 35.92014336 77.28624366 80.24096511S400.18407081 592.24096511 357.48544884 592.24096511z m309.02910232-267.43125939c-42.69862197 0-77.28624367-35.92014336-77.28624366-80.18302894C589.2283075 200.30585503 623.81592919 164.38571167 666.51455116 164.38571167 709.15523697 164.38571167 743.74285866 200.30585503 743.74285866 244.62667678c0 44.26288627-34.58762167 80.18302896-77.2283075 80.18302894z m0 267.43125939c-42.69862197 0-77.28624367-35.92014336-77.28624366-80.24096511s34.58762167-80.24096511 77.28624366-80.24096511C709.15523697 431.75903489 743.74285866 467.67917824 743.74285866 512s-34.58762167 80.24096511-77.2283075 80.24096511zM357.48544884 859.61428833C314.84476303 859.61428833 280.25714134 823.69414497 280.25714134 779.37332322c0-44.26288627 34.58762167-80.18302896 77.2283075-80.18302894 42.69862197 0 77.28624367 35.92014336 77.28624366 80.18302894C434.7716925 823.69414497 400.18407081 859.61428833 357.48544884 859.61428833z m309.02910232 0c-42.69862197 0-77.28624367-35.92014336-77.28624366-80.24096511 0-44.26288627 34.58762167-80.18302896 77.28624366-80.18302894 42.64068581 0 77.2283075 35.92014336 77.22830752 80.18302894C743.74285866 823.69414497 709.15523697 859.61428833 666.51455116 859.61428833z" p-id="2656" fill="currentColor"></path></svg>',
                onMouseDown: (e) => {
                    e.stopPropagation();

                    if (e.button != 0) return;

                    e.stopPropagation();

                    _this.#removeAddComponentBtn();
                    _this.#ResetDragState();                    

                    let $curDragEle = $(componentWrapper);

                    if (!$curDragEle || $curDragEle.length <= 0) return;
                    //if (isContainer == true && $curDragEle.hasClass("fix-container")) return;//"fix-container"表示固定容器 //使用px设置大小的容器是否允许拖拽位置？

                    $(document.body).addClass("fdesign-noselect");//拖拽时，禁止文本选中

                    _this._startPos = {
                        x: e.clientX,
                        y: e.clientY
                    }

                    _this._dragHandler = setTimeout(function () {
                        if (!_this._dragHandler) return;

                        _this._active = true;
                        _this._layoutType = null;

                        _this.#ClearContainerSelectedStyle();

                        let $draging = $curDragEle;

                        //$(e.target).addClass("abort-drag");
                        $(e.target).closest(".lay_draggable-component-wrapper").addClass("abort-drag");

                        _this.#CursorEnterDragStyle();

                        _this._$dragItem = $draging;
                        _this._dragSource = 2;//2:来源于布局器内部的容器拖拽，3：来源于容器内的组件拖拽
                        _this._$curContainer = null;
                    }, 300);

                    _this.#ClearContainerSelectedStyle();


                    $curDragEle.addClass("design-selected fdesign-padding");
                },
            },/*
            {
                type: 'ButtonTool',
                text: "选择父级",
                icon: '<img src="/imags/layout/right/自适应.png"/>',
                onClick: (e) => {
                    e.stopPropagation();
         
                    _this.#SelectParentContainer();
                }
            }*/
        ];

        ToolFactory.ConfigTools(toolsContainer, toolsOption);
    }

    DisposeComponentWrapper(componentWrapper, toolsContainer) {
        super.DisposeComponentWrapper(componentWrapper, toolsContainer);

        if(toolsContainer) ToolFactory.DisposeTools(toolsContainer);
    }
    /*
    CreateContainer() {
        let $container = $(`<div class="design-container fix-container" style="width:100%;height:100%;"></div>`);

        return $container;
    }*/

    ResetContainerHelper(container) {
    }

    /**
     * 重置拖拽状态
     */
    #ResetDragState() {
        this._active = false;
        this._$dragItem = null;
        this._$curContainer = null;
    }

    /**清除选中 */
    #ClearContainerSelectedStyle() {
        $(this.LayoutArea).find(".design-selected").removeClass("design-selected");
    }


    /**
     * 清除选中
     */
    ClearSelectedLayoutRow() {
        this._selectLayoutRow = null;

        this.CloseLayHelper();

        this.#ClearContainerSelectedStyle();

        $(this.LayoutArea).find(".fdesign-padding").removeClass("fdesign-padding");
        $(this.LayoutArea).find(".design-selected").removeClass("design-selected");
    }


    /**删除选中的容器 */
    DeleteSelectContainer() {
        let $selected = $(".design-selected");
        if ($selected.length <= 0) return;

        $selected.remove();
        this.RefreshContainer();
    }


    /**调整容器高宽度*/
    ConvertToFixSize($curContainerItem, curSize, way) {
        this.clearSpliter($curContainerItem.parent());

        let $selected = $curContainerItem;
        if ($selected.length <= 0) return;

        let $panel = $selected.parent();
        let fixCount = $panel.children(".design-px").length;
        let totalCount = $panel.children(".design-container").length;

        //way 0-宽度，1-高度
        let sizeProp = (way == 0) ? "data-w" : "data-h";
        let cssProp = (way == 0) ? "width" : "height";

        //let total = $panel.parent().width();
        //if (way == 1) total = $panel.parent().height();

        let sizeInfo = this.GetFreeSize($panel.parent(), ((way == 0) ? 0 : 2), false, $curContainerItem);

        let size = Number(curSize);
        let pxSize = sizeInfo.pxSize + size;
        let srcRate = Number($selected.attr(sizeProp));

        let isChangeFixSize = false;
        if ($selected.hasClass("design-px")) {
            //是否重新改变已经设置为固定区域的大小
            isChangeFixSize = true;
        }

        $selected.css(cssProp, size + "px");
        $selected.attr(sizeProp, size);
        $selected.addClass("design-size");
        $selected.addClass("design-px");

        $panel.children(".design-container").each((idx, item) => {
            let $curItem = $(item);
            if ($curItem.attr("id") == $selected.attr("id")) return;
            if ($curItem.hasClass("design-px")) return;

            let curRate = Number($curItem.attr(sizeProp));

            if (!isChangeFixSize) {
                //如果是重复调整固定区域的大小，则不需要重新计算其他区域的比例
                curRate = curRate + srcRate / (totalCount - fixCount - 1);
            }


            $curItem.css(cssProp, `calc((100% - ${pxSize}px) * ${curRate / 100})`);
            $curItem.attr(sizeProp, curRate);
        });

        this.addSpliter($curContainerItem.parent())
    }


    /**获取第一个可以调整大小的容器 */
    GetFirstAdjustContainer($curContainerItem) {
        //向后查找可以调整的容器
        let $next;
        let $prev;
        let isFind = false;

        let $container = $curContainerItem.nextAll(".design-container:first");
        //向后查找可以调整大小的容器
        while ($container.length > 0) {
            //指定了px像素单位的容器，不允许进行关联大小调整
            if (!$container.hasClass("design-px")) $next = $container;

            if ($container.hasClass("design-size")) {
                $container = $container.nextAll(".design-container:first");
            }
            else {
                isFind = true;
                break;
            }
        }

        if (isFind) return $next;

        $container = $curContainerItem.prevAll(".design-container:first");
        //向前查找可以调整大小的容器
        while ($container.length > 0) {
            //指定了px像素单位的容器，不允许进行关联大小调整
            if (!$container.hasClass("design-px")) $prev = $container;

            if ($container.hasClass("design-size")) {
                $container = $container.prevAll(".design-container:first");
            }
            else {
                isFind = true;
                break;
            }
        }

        if (isFind) return $prev;

        if ($next && $next.length > 0) {
            return $next;
        }
        else {
            return $prev;
        }

    }

    /**刷新并清理布局 */
    RefreshContainer($parentPanel) {
        let _this = this;

        let getRefreshPanel = function () {
            if ($parentPanel && $parentPanel.length > 0) {
                return $parentPanel.find(".design-panel");
            }
            else {
                return $(".design-panel");
            }
        }

        let $refreshPanel = getRefreshPanel();
        //将只有一个容器的子容器内容移动到上级容器下面
        $refreshPanel.each((idx, item) => {
            let $curPanel = $(item);
            let containerCount = $curPanel.children(".design-container").length;

            if (containerCount == 1) {
                let $panelParent = $curPanel.parent();
                if ($panelParent.hasClass("design-container")) {
                    if ($panelParent.hasClass("fix-container")) {
                        //父级为固定的容器类组件
                        $curPanel.removeClass("design-h");
                        $curPanel.removeClass("design-v");

                        $curPanel.children(".design-container").css(
                            {
                                width: "100%",
                                height: "100%",
                            }
                        );

                        $curPanel.addClass("design-f");

                    }
                    else {
                        $curPanel.parent().append($curPanel.children(".design-container").children());
                        $curPanel.remove();
                    }
                }
            } else if (containerCount <= 0) {
                //如果panel下面没有子元素，则移除当前panel
                $curPanel.remove();
            }
        });


        $refreshPanel = getRefreshPanel();
        //调整容器的宽度比
        $refreshPanel.each((idx, item) => {
            let $curPanel = $(item);

            if ($curPanel.hasClass("design-h")) {
                //处理横向分割的比例
                //1左上-0,2左中-0,3左下-0,4右上-1,5右中-1,6右下-1,7中上-2,8中中-4,9中下-3
                let sizeInfo = _this.GetFreeSize($curPanel.parent(), 0);

                if (sizeInfo.calcCount > 0) {
                    let lastContainer;
                    $curPanel.children(".design-container").each((cidx, citem) => {
                        let $curContainerItem = $(citem);
                        if (!$curContainerItem.hasClass("design-size")) {

                            $curContainerItem.attr("data-w", sizeInfo.avgSize);
                            $curContainerItem.css("width", `calc((100% - ${sizeInfo.pxSize}px) * ${sizeInfo.avgSize / 100})`);

                            lastContainer = $curContainerItem;
                        }
                    });
                    if (sizeInfo.calcCount > 1) {
                        let lastRate = sizeInfo.freeSize - sizeInfo.avgSize * (sizeInfo.calcCount - 1);
                        lastContainer.attr("data-w", lastRate);
                        lastContainer.css("width", `calc((100% - ${sizeInfo.pxSize}px) * ${lastRate / 100})`);
                    }
                }
                else {
                    if (sizeInfo.freeSize > 0) {
                        let $firstContainer = $curPanel.children(".design-container").eq(0);
                        //let curSize = Number($firstContainer[0].style.width.replace("%", ""));
                        let curSize = Number($firstContainer.attr("data-w"));
                        let newSize = curSize + sizeInfo.freeSize;

                        $firstContainer.attr("data-w", newSize);
                        $firstContainer.css("width", `calc((100% - ${sizeInfo.pxSize}px) * ${newSize / 100})`);
                    }
                }

            }

            if ($curPanel.hasClass("design-v")) {
                //处理横向分割的比例
                //1左上-0,2左中-0,3左下-0,4右上-1,5右中-1,6右下-1,7中上-2,8中中-4,9中下-3
                let sizeInfo = _this.GetFreeSize($curPanel.parent(), 2);

                if (sizeInfo.calcCount > 0) {
                    let lastContainer;
                    $curPanel.children(".design-container").each((cidx, citem) => {
                        let $curContainerItem = $(citem);
                        if (!$curContainerItem.hasClass("design-size")) {
                            $curContainerItem.attr("data-h", sizeInfo.avgSize);
                            $curContainerItem.css("height", `calc((100% - ${sizeInfo.pxSize}px) * ${sizeInfo.avgSize / 100})`);
                            lastContainer = $curContainerItem;
                        }
                    });

                    if (sizeInfo.calcCount > 1) {
                        let lastRate = sizeInfo.freeSize - sizeInfo.avgSize * (sizeInfo.calcCount - 1);
                        lastContainer.attr("data-h", lastRate);
                        lastContainer.css("height", `calc((100% - ${sizeInfo.pxSize}px) * ${lastRate / 100})`);
                    }
                }
                else {
                    if (sizeInfo.freeSize > 0) {
                        let $firstContainer = $curPanel.children(".design-container").eq(0);

                        let curSize = Number($firstContainer.attr("data-h"));
                        let newSize = curSize + sizeInfo.freeSize;

                        $firstContainer.css("height", `calc((100% - ${sizeInfo.pxSize}px) * ${newSize / 100})`);
                    }
                }
            }
        });
    }

    /**转码处理 */
    #Decode(tag, pair) {
        for (let i = 0; i <= pair.length - 2; i += 2) {
            if (tag == pair[i]) return pair[i + 1];
        }

        if (pair.length % 2 == 0) return;

        return pair[pair.length - 1];
    }

    /**获取光标所在元素区域 */
    #GetCursorArea(curPos, areaRect) {
        //判断鼠标所在区域
        //左上，右上，左中，右中，左下，右下，中上，中下，中中（满铺）
        let type = 8;

        let wAvg = areaRect.width / 4;
        let hAvg = areaRect.height / 4;

        if (curPos.x <= wAvg && curPos.y <= hAvg) {
            type = 1;//左上
        }
        else if (curPos.x <= wAvg && curPos.y > hAvg && curPos.y <= hAvg * 3) {
            type = 2;//左中
        }
        else if (curPos.x <= wAvg && curPos.y > hAvg * 3) {
            type = 3;//左下
        }
        else if (curPos.x > wAvg * 3 && curPos.y <= hAvg) {
            type = 4;//右上
        }
        else if (curPos.x > wAvg * 3 && curPos.y > hAvg && curPos.y <= hAvg * 3) {
            type = 5;//右中
        }
        else if (curPos.x > wAvg * 3 && curPos.y > hAvg * 3) {
            type = 6;//右下
        }
        else if (curPos.x > wAvg && curPos.x <= wAvg * 3 && curPos.y <= hAvg) {
            type = 7;//中上
        }
        else if (curPos.x > wAvg && curPos.x <= wAvg * 3 && curPos.y > hAvg && curPos.y <= hAvg * 3) {
            type = 8;//中中
        }
        else if (curPos.x > wAvg && curPos.x <= wAvg * 3 && curPos.y > hAvg * 3) {
            type = 9;//中下
        }

        return type;
    }

    /**移除拖拽区域样式 */
    #RemoveDragArea() {
        let $container = $(".design-container");
        $container.removeClass("left-up left-center left-down right-up right-center right-down center-up center-center center-down fdesign-drag-full");

        $(".design-style-tmp").remove();
    }



    /**移除拖拽样式 */
    #RemovePosStyle() {
        this.#RemoveDragArea();

        $(".abort-drag").removeClass("abort-drag");
        $(".fdesign-drag-move-border").removeClass("fdesign-drag-move-border");
        $(".fdesign-drag-move-size").removeClass("fdesign-drag-move-size");
    }

    /**
     * 计算panel内可参与调节的容器剩余大小
     * @param {any} $curPanel
     * @param {any} splitType
     * @param {any} isDrag
     * @param {any} $excludeContainer
     * @returns
     */
    #CalcPanelSize($curPanel, splitType, isDrag, $excludeContainer) {
        let dataProp = (splitType == 0 || splitType == 1) ? "data-w" : "data-h";

        //调整已经存在的布局大小比例
        let useSize = 0;//固定百分比
        let pxSize = 0;//固定大小
        let autoContainerCount = 0;
        let $lastContainer;

        $curPanel.children(".design-container").each((idx, item) => {
            let $item = $(item);
            if ($item.hasClass("design-size")) {
                //手动调节大小时，计算调整过的区域大小，
                let curSize = Number($item.attr(dataProp));//如果类包含“px”data-w则保存的是像素点单位，否则是百分比%单位

                if ($item.hasClass("design-px")) {
                    if ($excludeContainer && $excludeContainer.attr("id") == $item.attr("id")) {
                        //排除指定的容器宽度
                        curSize = 0;
                    };

                    pxSize = pxSize + curSize;
                }
                else {
                    useSize = useSize + curSize;
                    $lastContainer = $item;
                }
            }
            else {
                if ($item.hasClass("design-container")) {
                    autoContainerCount = autoContainerCount + 1;
                }
            }
        });

        if (autoContainerCount <= 0) {
            //所有容器都进行过大小改变后的处理
            if ($lastContainer && $lastContainer.length >= 0) {
                $lastContainer.removeClass("design-size");
                useSize = useSize - Number($lastContainer.attr(dataProp));
                autoContainerCount = 1;
            }
        }

        if (isDrag) {
            //如果是拖拽容器，就要将参与自动计算容器大小的数量加一
            autoContainerCount = autoContainerCount + 1;
        }

        return {
            useSize: useSize,
            pxSize: pxSize,
            freeSize: 100 - useSize,
            avgSize: Math.trunc((100 - useSize) / (autoContainerCount)),
            calcCount: autoContainerCount,
        }
    }


    /**获取可使用区域大小 */
    GetFreeSize($parentContainer, splitType, isDrag, $excludeContainer) {
        //默认大小配置
        let defaultSizeInfo = {
            useSize: 0,//手动调整了比率的占比
            pxSize: 0,//使用px固定大小的总大小值
            freeSize: 100,//可自由调节的区域大小值，百分比单位
            avgSize: 50,//容器平均大小值,百分比单位
            calcCount: 2,
        };

        if ($parentContainer.children().length > 0) {
            let $curEle = $parentContainer.children().eq(0);

            if ($curEle.hasClass("design-panel")) {
                if ($curEle.hasClass("design-h")) {
                    if (splitType == 0 || splitType == 1) {
                        //调整已经存在的布局大小比例
                        return this.#CalcPanelSize($curEle, splitType, isDrag, $excludeContainer);
                    }
                    else {
                        return defaultSizeInfo;
                    }
                }

                if ($curEle.hasClass("design-v")) {
                    //已经存在上下布局的处理
                    if (splitType == 2 || splitType == 3) {
                        //调整已经存在的布局大小比例
                        return this.#CalcPanelSize($curEle, splitType, isDrag, $excludeContainer);
                    }
                    else {
                        return defaultSizeInfo;
                    }
                }

                if ($curEle.hasClass("design-f")) {
                    return defaultSizeInfo;
                }
            }
            else {
                return defaultSizeInfo;
            }
        }
        else {
            return defaultSizeInfo;
        }
    }


    /**添加布局容器 */
    AddContainer($parentContainer, splitType, $dragItem, $items) {
        let $area = $('<div class="design-panel"></div>');

        let $insertItem;
        let $insertContainer;

        let cid = uuid();
        let isDragContainer = false;

        if ($dragItem.hasClass("design-container")) {
            $insertItem = $dragItem.children();
            cid = $dragItem.attr("id");
            isDragContainer = true;
        }
        else {
            $insertItem = $dragItem;
        }

        let $sourceEles = $(`<div></div>`);
        if ($parentContainer.children().length > 0) {
            let $curEle = $parentContainer.children().eq(0);
            if ($curEle.hasClass("design-panel")) {
                //左右布局的处理
                if ($curEle.hasClass("design-h")) {
                    if (splitType == 0 || splitType == 1) {
                        //已经存在左右布局的处理
                        $insertContainer = $(`<div class="design-container" id="${cid}" data-w="50" style="width:50%;height:100%;"></div>`);

                        $insertContainer.append($insertItem);

                        if (isDragContainer) $(`#${cid}`).remove(); //移除旧的容器

                        if (splitType == 0) {
                            //左边区域插入
                            $curEle.prepend($insertContainer);
                        }
                        else if (splitType == 1) {
                            //右边区域插入
                            $curEle.append($insertContainer);
                        }

                        //重新计算宽度比例

                        //调整已经存在的布局大小比例
                        let useSize = 0;
                        let pxSize = 0;
                        let autoContainers = [];

                        $curEle.children().each((idx, item) => {
                            let $item = $(item);
                            if ($item.hasClass("design-size")) {
                                //手动调节大小时，计算调整过的区域大小，
                                let curSize = Number($item.attr("data-w"));

                                if ($item.hasClass("design-px")) {
                                    pxSize = pxSize + curSize;
                                }
                                else {
                                    useSize = useSize + curSize;
                                }
                            }
                            else {
                                if ($item.hasClass("design-container")) {
                                    autoContainers.push($item);
                                }
                            }
                        });

                        let avgSize = Math.trunc((100 - useSize) / (autoContainers.length));

                        for (let i = 0; i < autoContainers.length - 1; i++) {
                            autoContainers[i].attr("data-w", avgSize);
                            autoContainers[i].css("width", `calc((100% - ${pxSize}px) * ${avgSize / 100})`);
                        }

                        let lastRate = 100 - (autoContainers.length - 1) * avgSize;
                        autoContainers[autoContainers.length - 1].attr("data-w", lastRate);
                        autoContainers[autoContainers.length - 1].css("width", `calc((100% - ${pxSize}px) * ${lastRate / 100})`);

                        return {
                            $container: $insertContainer,
                            $item: $insertItem,
                            $area: null,
                        }
                    }
                }

                //上下布局的处理
                if ($curEle.hasClass("design-v")) {
                    //已经存在上下布局的处理
                    if (splitType == 2 || splitType == 3) {
                        $insertContainer = $(`<div class="design-container" id="${cid}" data-h="50" style="width:100%;height:50%;"></div>`);

                        $insertContainer.append($insertItem);

                        if (isDragContainer) $(`#${cid}`).remove(); //移除旧的容器

                        if (splitType == 2) {
                            //上边区域插入
                            $curEle.prepend($insertContainer);
                        }
                        else if (splitType == 3) {
                            //下边区域插入
                            $curEle.append($insertContainer);
                        }

                        //重新计算宽度比例

                        //调整已经存在的布局大小比例
                        let useSize = 0;
                        let pxSize = 0;
                        let autoContainers = [];
                        $curEle.children().each((idx, item) => {
                            let $item = $(item);
                            if ($item.hasClass("design-size")) {
                                //手动调节大小时，计算调整过的区域大小，
                                let curSize = Number($item.attr("data-h"));

                                if ($item.hasClass("design-px")) {
                                    pxSize = pxSize + curSize;
                                }
                                else {
                                    useSize = useSize + curSize;
                                }
                            }
                            else {
                                if ($item.hasClass("design-container")) {
                                    autoContainers.push($item);
                                }
                            }
                        });

                        let avgSize = Math.trunc((100 - useSize) / (autoContainers.length));

                        for (let i = 0; i < autoContainers.length - 1; i++) {
                            autoContainers[i].attr("data-h", avgSize);
                            autoContainers[i].css("height", `calc((100% - ${pxSize}px) * ${avgSize / 100})`);
                        }

                        let lastRate = 100 - (autoContainers.length - 1) * avgSize;
                        autoContainers[autoContainers.length - 1].attr("data-h", lastRate);
                        autoContainers[autoContainers.length - 1].css("height", `calc((100% - ${pxSize}px) * (${lastRate / 100}))`);

                        return {
                            $container: $insertContainer,
                            $item: $insertItem,
                            $area: null,
                        }
                    }
                }

                //铺满的处理
                if ($curEle.hasClass("design-f")) {
                    let $insertContainer = $(`<div class="design-container" id="${cid}"></div>`);

                    $insertContainer.append($insertItem);

                    if (isDragContainer) $(`#${cid}`).remove(); //移除旧的容器

                    $curEle.removeClass("design-f");

                    if (splitType == 0 || splitType == 1) {
                        //左侧插入
                        $curEle.children(0).attr("data-w", 50);
                        $curEle.children(0).css({
                            width: "50%",
                            height: "100%",
                        });

                        if (splitType == 0) {
                            $curEle.prepend($insertContainer);
                        }
                        else {
                            $curEle.append($insertContainer);
                        }

                        $insertContainer.attr("data-w", 50);
                        $insertContainer.css({
                            width: "50%",
                            height: "100%",
                        })


                        $curEle.addClass("design-h");

                    }
                    else if (splitType == 2 || splitType == 3) {
                        //上面插入
                        $curEle.children(0).attr("data-h", 50);
                        $curEle.children(0).css({
                            width: "100%",
                            height: "50%",
                        });

                        if (splitType == 2) {
                            $curEle.prepend($insertContainer);
                        }
                        else {
                            $curEle.append($insertContainer);
                        }

                        $insertContainer.attr("data-h", 50);
                        $insertContainer.css({
                            width: "100%",
                            height: "50%",
                        });

                        $curEle.addClass("design-v");
                    }

                    return {
                        $container: $insertContainer,
                        $item: $insertItem
                    }
                }
            }

            $sourceEles.append($parentContainer.children());
        }

        switch (splitType) {
            case 0://左
            case 1://右
                {
                    let $panel_left = $(`<div class="design-container" id="${uuid()}" data-w="50" style="width:50%;height:100%;"></div>`);
                    let $panel_right = $(`<div class="design-container" id="${uuid()}" data-w="50" style="width:50%;height:100%;"></div>`);

                    $area.append($panel_left);
                    $area.append($panel_right);

                    $area.addClass("design-h");

                    if (splitType == 0) {
                        //在左边插入布局行
                        $panel_left.append($insertItem);
                        $insertContainer = $panel_left;

                        if ($sourceEles.children().length > 0) $panel_right.append($sourceEles.children());

                        if (isDragContainer) {
                            $panel_left.attr("id", cid);
                            $panel_right.find(`#${cid}`).remove();
                        }
                    }
                    else {
                        //在右边插入布局行
                        $panel_right.append($insertItem);
                        $insertContainer = $panel_right;

                        if ($sourceEles.children().length > 0) $panel_left.append($sourceEles.children());

                        if (isDragContainer) {
                            $panel_right.attr("id", cid);
                            $panel_left.find(`#${cid}`).remove();
                        }
                    }

                    break;
                }
            case 2://上
            case 3://下
                {
                    let $panel_up = $(`<div class="design-container" id="${uuid()}" data-h="50" style="width:100%;height:50%;"></div>`);
                    let $panel_down = $(`<div class="design-container" id="${uuid()}" data-h="50" style="width:100%;height:50%;"></div>`);

                    $area.append($panel_up);
                    $area.append($panel_down);

                    $area.addClass("design-v");

                    if (splitType == 2) {
                        $panel_up.append($insertItem);
                        $insertContainer = $panel_up;

                        if ($sourceEles.children().length > 0) $panel_down.append($sourceEles.children());

                        if (isDragContainer) {
                            $panel_up.attr("id", cid);
                            $panel_down.find(`#${cid}`).remove();
                        }
                    }
                    else {
                        $panel_down.append($insertItem);
                        $insertContainer = $panel_down;

                        if ($sourceEles.children().length > 0) $panel_up.append($sourceEles.children());

                        if (isDragContainer) {
                            $panel_down.attr("id", cid);
                            $panel_up.find(`#${cid}`).remove();
                        }
                    }

                    break;
                }
            case 4://铺满
                {
                    let $panel_full = $(`<div class="design-container" id="${uuid()}" data-w="100" data-h="100" style="width:100%;height:100%;"></div>`);
                    $panel_full.append($insertItem);
                    $insertContainer = $panel_full;

                    $area.append($panel_full);

                    $area.addClass("design-f");
                    break;
                }
        }
        if ($dragItem.hasClass("design-container")) {
            let dragItem = $(`#${cid}`);
            dragItem.remove();
        }

        $parentContainer.append($area);

        return {
            $container: $insertContainer,
            $item: $insertItem,
            $area: $area,
        }
    }


    addSpliter(panelIn) {
        let match = /calc\(([+-\s]?\d*.\d*)% [+-] (\d*.\d*)px\)/;
        let panels = panelIn || $(".design-panel");
        panels.each((i, panel) => {
            // 需要添加分割条的容器
            let spliterContainers = $(panel).children(".design-container").filter((index, item) => {
                return !item.classList.contains("design-px") && item.nextElementSibling !== null && !item.nextElementSibling.classList.contains("design-px");
            });
            // 所有非固定容器
            let designContainers = $(panel).children(".design-container:not(.design-px)");

            if (designContainers.length <= 1) return;
            let spliterSize = spliterContainers.length * 4 / designContainers.length; // 将分隔条所占大小分给非固定容器

            // 处理分隔条新增
            spliterContainers.each((index, item) => {
                let $item = $(item)
                // 如果是最后一个则无需添加拖动
                // 获取标签的宽高
                let height = item.style.height;
                let width = item.style.width;
                if (height !== "100%") {
                    // 说明如果高度为100%则无法分割
                    if ($item.next(".split-line").length === 0 && $item.next().length !== 0) {
                        $item.after(`<div class="split-line" data-del="1" data-type="1" data-id="${item.id}"></div>`);
                    }
                }
                if (width !== "100%") {
                    // 说明如果宽度为100%则无法分割
                    if ($item.next(".split-line").length === 0 && $item.next().length !== 0) {
                        $item.after(`<div class="split-line" data-del="1"  data-type="2" data-id="${item.id}"></div>`);
                    }
                }
            });
            // 将分隔条所占大小分给非固定容器
            designContainers.each((index, item) => {
                let height = item.style.height;
                let width = item.style.width;
                if (height !== "100%") {
                    let result = item.style["height"].match(match);
                    let res = `calc(${item.style["height"]} - ${spliterSize}px)`;
                    if (result !== null) res = `calc(${result[1]}% - ${Math.abs(Number(result[2]) + spliterSize)}px)`;
                    item.style["maxHeight"] = res
                }
                if (width !== "100%") {
                    let result = item.style["width"].match(match);
                    let res = `calc(${item.style["width"]} - ${spliterSize}px)`;
                    if (result !== null) res = `calc(${result[1]}% - ${Math.abs(Number(result[2]) + spliterSize)}px)`;
                    item.style["maxWidth"] = res;
                }
            })
            this.AddSpliterMouseDonwEvent($(panel));
        });
    }

    AddSpliterMouseDonwEvent(panelIn) {
        let _this = this;
        let panels = panelIn || $(".design-panel");

        panels.each((i, panel) => {
            EventHelper.UnBind(panel);

            let spliterMouseDownHandler = (e) => {
                if (e.button != 0) return;

                e.preventDefault();
                e.stopPropagation();

                let target = e.target;
                // 点击了分隔条
                if (target.classList.contains("split-line")) {
                    _this._active = false;
                    let type = target.dataset.type;
                    _this._isSpliterAction = true;
                    target.classList.add("show-line");
                    _this._spliterInfo.spliterType = type;
                    _this._spliterInfo.targetEle = target;
                    let spliterContainers = $(panel).children(".design-container").filter((index, item) => {
                        if ((item.previousElementSibling === null && item.classList.contains("design-px")) || item.nextElementSibling === null)
                            return false;
                        if (item.classList.contains("design-px") && item.nextElementSibling.classList.contains("design-px"))
                            return false;
                        return true;
                    });
                    let designContainers = $(target.parentElement).children(".design-container:not(.design-px)");
                    let fixedContainer = $(target.parentElement).children(".design-container.design-px");
                    _this._spliterInfo.spliterSize = spliterContainers.length * 4 / designContainers.length;
                    _this._spliterInfo.prevNotFixedEle = _this.getPrevNotFixedEle(target);
                    _this._spliterInfo.nextNotFixedEle = _this.getNextNotFixedEle(target);
                    _this._spliterInfo.prevNotFixedEle.style.pointerEvents = "none";
                    _this._spliterInfo.nextNotFixedEle.style.pointerEvents = "none";
                    switch (type) {
                        case _this.spliterType.spliterBottom:
                            _this._spliterInfo.fixedEleSize = Array.from(fixedContainer).reduce((prev, item) => {
                                return prev + parseFloat(item.style.height);
                            }, 0);
                            _this._spliterInfo.parentEleSize = target.parentElement.clientHeight - _this._spliterInfo.fixedEleSize;
                            _this._spliterInfo.prevNotFixedEleSize = _this._spliterInfo.prevNotFixedEle.clientHeight;
                            _this._spliterInfo.targetEleOffset = e.clientY;
                            _this._spliterInfo.allSize = parseFloat(_this._spliterInfo.prevNotFixedEle.dataset.h) + parseFloat(_this._spliterInfo.nextNotFixedEle.dataset.h);
                            break;
                        case _this.spliterType.spliterRight:
                            _this._spliterInfo.fixedEleSize = Array.from(fixedContainer).reduce((prev, item) => {
                                return prev + parseFloat(item.style.width);
                            }, 0);
                            _this._spliterInfo.parentEleSize = target.parentElement.clientWidth - _this._spliterInfo.fixedEleSize;
                            _this._spliterInfo.prevNotFixedEleSize = _this._spliterInfo.prevNotFixedEle.clientWidth;
                            _this._spliterInfo.targetEleOffset = e.clientX;
                            _this._spliterInfo.allSize = parseFloat(_this._spliterInfo.prevNotFixedEle.dataset.w) + parseFloat(_this._spliterInfo.nextNotFixedEle.dataset.w);
                            break;
                    }
                }
            }

            EventHelper.Bind(panel, "mousedown", '.split-line', spliterMouseDownHandler);
        });
    }

    //移除Spliter事件
    RemoveSpliterMouseDonwEvent(panelIn) {
        let panels = panelIn || $(".design-panel");

        panels.each((i, panel) => {
            EventHelper.UnBind(panel);
        });

    }


    getPrevNotFixedEle(ele) {
        if (ele.previousElementSibling.classList.contains("design-px") || ele.previousElementSibling.classList.contains("split-line")) {
            return this.getPrevNotFixedEle(ele.previousElementSibling);
        } else {
            return ele.previousElementSibling;
        }
    }

    getNextNotFixedEle(ele) {
        if (ele.nextElementSibling.classList.contains("design-px") || ele.nextElementSibling.classList.contains("split-line")) {
            return this.getNextNotFixedEle(ele.nextElementSibling);
        } else {
            return ele.nextElementSibling;
        }
    }

    resetSpliter() {
        let $selected = $(".design-selected");
        let designSpliterId = $selected.attr('id');
        $(`.split-line[data-id="${designSpliterId}"]`).remove();
        return $selected.parent();
    }


    clearSpliter($panel) {
        let panels = $panel || $(".design-panel");
        panels.each((i, panel) => {
            $(panel).children(".split-line").remove();
            let designContainers = $(panel).children(".design-container");
            // 处理分隔条新增
            designContainers.each((index, item) => {
                // 如果是最后一个则无需添加拖动
                // 获取标签的宽高
                let height = item.style.height;
                let width = item.style.width;
                if (height !== "100%") {
                    item.style["maxHeight"] = "";
                }
                if (width !== "100%") {
                    item.style["maxWidth"] = "";
                }
            });
        });
    }


    /**
     * 清除布局内的元素
     */
    ClearLayoutEle($layContainer) {
        let _this = this;
        _this.ClearSelectedLayoutRow();

        //删除布局行后事件
        if (_this._options.onLayoutRowChanged) {
            this._options.onLayoutRowChanged({
                $container: $layContainer,
                type: 1,//0-新增布局行，1-删除布局行，2-插入元素
            });
        }
    }


    //注册拖拽到row事件
    InitComponentTemplateDrag(componentItems, componentPanel) {
        super.InitComponentTemplateDrag(componentItems, componentPanel);

        let _this = this;

        let $eles = $(componentItems);
        $eles.addClass("fdesign-draggable-item");
        $eles.find(".preview-svg-bg,.preview-name").css("-webkit-user-drag", "none");

        let componentEleMouseDownHandler = function(e){
            if (e.button != 0) return;

            e.stopPropagation();

            _this.#removeAddComponentBtn();
            _this.#ResetDragState();            
            _this.CloseLayHelper();

            let $curDragEle = $(e.target).closest(".fdesign-draggable-item");

            if (!$curDragEle || $curDragEle.length <= 0) return;

            _this._startPos = {
                x: 0,
                y: 0,
            };
            $(document.body).addClass("fdesign-noselect");//拖拽时，禁止文本选中

            _this._count = _this._count + 1;

            _this._active = true;
            _this._layoutType = null;

            let $draging = $($curDragEle[0].cloneNode(true));

            $curDragEle.addClass("fdesign-draggable-selected");

            _this.#CursorEnterDragStyle();

            $draging.find(".preview").remove();

            _this._$dragItem = $draging;
            _this._dragSource = 0;//来源于左侧组件定义拖拽
            _this._$curContainer = null;
        }

        EventHelper.Bind(componentPanel, "mousedown", ".fdesign-draggable-item", componentEleMouseDownHandler);
        //$eles.on("mousedown", componentEleMouseDownHandler);
    }

    InitComponentElementEvent(componentWrapper) {
        super.InitComponentElementEvent(componentWrapper);

        let _this = this;

        EventHelper.Bind(componentWrapper, 'click', (e) => {
            if (e.target.closest(".lay_draggable-component-wrapper") != componentWrapper) return;

            _this.Designer.ResetLayoutContainerActiveState(componentWrapper.closest(".design-container"));
        });
    }

    /**
     * 显示布局辅助按钮
     * @param {any} view
     * @returns
     */
    #ShowLayoutHelper(lyrow) {
        let _this = this;
        let $lyrow = lyrow;

        if ($lyrow.data("partclass")) return;

        $(".layhelper").remove();

        if (this.FadeOutTimeHandler) clearTimeout(this.FadeOutTimeHandler);

        let $layOper;
        
        if ($lyrow.hasClass("activeelement")) {
            $layOper = $(`
        <div class="row layhelper layopers">
            <div class="layoperitem" data-cmd="selParent" title="选择父级">←</div>
            <div class="layoperitem" data-cmd="fixSize" title="固定大小" style="display:none;">
                <svg t="1740387095110" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="3353" width="14" height="14"><path d="M923.67903 131.785697a64.294788 64.294788 0 0 1 64.232728 64.232727v631.932121a64.294788 64.294788 0 0 1-64.232728 64.232728H127.131152a64.294788 64.294788 0 0 1-64.232728-64.232728V196.049455a64.294788 64.294788 0 0 1 64.232728-64.232728h796.547878z m-798.72 64.232727V827.888485c0 1.241212 0.99297 2.265212 2.172122 2.265212h796.454787c1.241212 0 2.265212-1.024 2.265213-2.172121V196.111515a2.234182 2.234182 0 0 0-2.172122-2.265212H127.131152a2.234182 2.234182 0 0 0-2.172122 2.172121z" p-id="3354" fill="currentColor"></path><path d="M322.249697 351.107879h406.279758c18.090667 0 32.73697 12.163879 32.768 27.182545v267.419152c-0.03103 15.018667-14.677333 27.151515-32.768 27.182545H322.249697c-18.059636 0-32.73697-12.163879-32.73697-27.182545V378.259394c0-15.018667 14.677333-27.151515 32.73697-27.182546z" p-id="3355" fill="currentColor"></path></svg>
            </div>
            <div class="layoperitem" data-cmd="option" title="更多属性" >
                <svg t="1756951937933" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="5452" width="14" height="14"><path d="M940.8 160c-14.933333-14.933333-36.266667-23.466667-57.6-23.466667H140.8c-21.333333 0-42.666667 8.533333-57.6 23.466667-14.933333 14.933333-23.466667 34.133333-23.466667 55.466667v477.866666c0 21.333333 8.533333 40.533333 23.466667 55.466667 14.933333 14.933333 36.266667 23.466667 57.6 23.466667h742.4c21.333333 0 42.666667-8.533333 57.6-23.466667 14.933333-14.933333 23.466667-34.133333 23.466667-55.466667V215.466667c0-19.2-8.533333-40.533333-23.466667-55.466667z m-36.266667 535.466667c0 4.266667-2.133333 8.533333-6.4 12.8-4.266667 4.266667-10.666667 6.4-17.066666 6.4H140.8c-6.4 0-12.8-2.133333-17.066667-6.4-4.266667-4.266667-6.4-8.533333-6.4-12.8V215.466667c0-4.266667 2.133333-8.533333 6.4-12.8 4.266667-4.266667 10.666667-6.4 17.066667-6.4h742.4c6.4 0 12.8 2.133333 17.066667 6.4 4.266667 4.266667 6.4 8.533333 6.4 12.8v480zM219.733333 874.666667c0-17.066667 12.8-29.866667 29.866667-29.866667h524.8c17.066667 0 29.866667 12.8 29.866667 29.866667s-12.8 29.866667-29.866667 29.866666H249.6c-14.933333 0-29.866667-12.8-29.866667-29.866666z" fill="currentColor" p-id="5453"></path><path d="M322.133333 458.666667c17.066667 0 29.866667 12.8 29.866667 29.866666v119.466667c0 17.066667-12.8 29.866667-29.866667 29.866667-17.066667 0-29.866667-12.8-29.866666-29.866667v-119.466667c0-17.066667 12.8-29.866667 29.866666-29.866666zM512 315.733333c17.066667 0 29.866667 12.8 29.866667 29.866667v262.4c0 17.066667-12.8 29.866667-29.866667 29.866667-17.066667 0-29.866667-12.8-29.866667-29.866667V345.6c0-17.066667 12.8-29.866667 29.866667-29.866667zM701.866667 416c17.066667 0 29.866667 12.8 29.866666 29.866667v160c0 17.066667-12.8 29.866667-29.866666 29.866666-17.066667 0-29.866667-12.8-29.866667-29.866666v-160c0-14.933333 14.933333-29.866667 29.866667-29.866667z" fill="currentColor" p-id="5454"></path></svg>
            </div>
        </div>
                `);
        }
        else {
            
            $layOper = $(`
        <div class="row layhelper layopers">
            <div class="layoperitem" data-cmd="darg" title="拖拽容器">
                <svg t="1733368031799" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2655" width="16" height="16"><path d="M357.48544884 324.86764122C314.84476303 324.86764122 280.25714134 288.94749854 280.25714134 244.56874062S314.84476303 164.38571167 357.48544884 164.38571167c42.69862197 0 77.28624367 35.92014336 77.28624366 80.24096511 0 44.26288627-34.58762167 80.18302896-77.28624366 80.18302894z m0 267.37332389C314.84476303 592.24096511 280.25714134 556.32082176 280.25714134 512s34.58762167-80.24096511 77.2283075-80.24096511c42.69862197 0 77.28624367 35.92014336 77.28624366 80.24096511S400.18407081 592.24096511 357.48544884 592.24096511z m309.02910232-267.43125939c-42.69862197 0-77.28624367-35.92014336-77.28624366-80.18302894C589.2283075 200.30585503 623.81592919 164.38571167 666.51455116 164.38571167 709.15523697 164.38571167 743.74285866 200.30585503 743.74285866 244.62667678c0 44.26288627-34.58762167 80.18302896-77.2283075 80.18302894z m0 267.43125939c-42.69862197 0-77.28624367-35.92014336-77.28624366-80.24096511s34.58762167-80.24096511 77.28624366-80.24096511C709.15523697 431.75903489 743.74285866 467.67917824 743.74285866 512s-34.58762167 80.24096511-77.2283075 80.24096511zM357.48544884 859.61428833C314.84476303 859.61428833 280.25714134 823.69414497 280.25714134 779.37332322c0-44.26288627 34.58762167-80.18302896 77.2283075-80.18302894 42.69862197 0 77.28624367 35.92014336 77.28624366 80.18302894C434.7716925 823.69414497 400.18407081 859.61428833 357.48544884 859.61428833z m309.02910232 0c-42.69862197 0-77.28624367-35.92014336-77.28624366-80.24096511 0-44.26288627 34.58762167-80.18302896 77.28624366-80.18302894 42.64068581 0 77.2283075 35.92014336 77.22830752 80.18302894C743.74285866 823.69414497 709.15523697 859.61428833 666.51455116 859.61428833z" p-id="2656" fill="currentColor"></path></svg>
            </div>
            <div class="layoperitem" data-cmd="selParent" title="选择父级">←</div>
            <div class="layoperitem" data-cmd="fixSize" title="固定大小" style="display:none;">
                <svg t="1740387095110" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="3353" width="14" height="14"><path d="M923.67903 131.785697a64.294788 64.294788 0 0 1 64.232728 64.232727v631.932121a64.294788 64.294788 0 0 1-64.232728 64.232728H127.131152a64.294788 64.294788 0 0 1-64.232728-64.232728V196.049455a64.294788 64.294788 0 0 1 64.232728-64.232728h796.547878z m-798.72 64.232727V827.888485c0 1.241212 0.99297 2.265212 2.172122 2.265212h796.454787c1.241212 0 2.265212-1.024 2.265213-2.172121V196.111515a2.234182 2.234182 0 0 0-2.172122-2.265212H127.131152a2.234182 2.234182 0 0 0-2.172122 2.172121z" p-id="3354"></path><path d="M322.249697 351.107879h406.279758c18.090667 0 32.73697 12.163879 32.768 27.182545v267.419152c-0.03103 15.018667-14.677333 27.151515-32.768 27.182545H322.249697c-18.059636 0-32.73697-12.163879-32.73697-27.182545V378.259394c0-15.018667 14.677333-27.151515 32.73697-27.182546z" p-id="3355"></path></svg>
            </div>
            <div class="layoperitem" data-cmd="option" title="更多属性"  >
                <svg t="1756951937933" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="5452" width="14" height="14"><path d="M940.8 160c-14.933333-14.933333-36.266667-23.466667-57.6-23.466667H140.8c-21.333333 0-42.666667 8.533333-57.6 23.466667-14.933333 14.933333-23.466667 34.133333-23.466667 55.466667v477.866666c0 21.333333 8.533333 40.533333 23.466667 55.466667 14.933333 14.933333 36.266667 23.466667 57.6 23.466667h742.4c21.333333 0 42.666667-8.533333 57.6-23.466667 14.933333-14.933333 23.466667-34.133333 23.466667-55.466667V215.466667c0-19.2-8.533333-40.533333-23.466667-55.466667z m-36.266667 535.466667c0 4.266667-2.133333 8.533333-6.4 12.8-4.266667 4.266667-10.666667 6.4-17.066666 6.4H140.8c-6.4 0-12.8-2.133333-17.066667-6.4-4.266667-4.266667-6.4-8.533333-6.4-12.8V215.466667c0-4.266667 2.133333-8.533333 6.4-12.8 4.266667-4.266667 10.666667-6.4 17.066667-6.4h742.4c6.4 0 12.8 2.133333 17.066667 6.4 4.266667 4.266667 6.4 8.533333 6.4 12.8v480zM219.733333 874.666667c0-17.066667 12.8-29.866667 29.866667-29.866667h524.8c17.066667 0 29.866667 12.8 29.866667 29.866667s-12.8 29.866667-29.866667 29.866666H249.6c-14.933333 0-29.866667-12.8-29.866667-29.866666z" fill="currentColor" p-id="5453"></path><path d="M322.133333 458.666667c17.066667 0 29.866667 12.8 29.866667 29.866666v119.466667c0 17.066667-12.8 29.866667-29.866667 29.866667-17.066667 0-29.866667-12.8-29.866666-29.866667v-119.466667c0-17.066667 12.8-29.866667 29.866666-29.866666zM512 315.733333c17.066667 0 29.866667 12.8 29.866667 29.866667v262.4c0 17.066667-12.8 29.866667-29.866667 29.866667-17.066667 0-29.866667-12.8-29.866667-29.866667V345.6c0-17.066667 12.8-29.866667 29.866667-29.866667zM701.866667 416c17.066667 0 29.866667 12.8 29.866666 29.866667v160c0 17.066667-12.8 29.866667-29.866666 29.866666-17.066667 0-29.866667-12.8-29.866667-29.866666v-160c0-14.933333 14.933333-29.866667 29.866667-29.866667z" fill="currentColor" p-id="5454"></path></svg>
            </div>
            <div class="layoperitem" data-cmd="delContainer" title="删除容器">
                <svg t="1732870620490" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="3006" width="14" height="14"><path d="M928.16 144H736V64a32 32 0 0 0-32-32H320a32 32 0 0 0-32 32v80H95.84a32 32 0 0 0 0 64H129.6l77.92 698.656A96 96 0 0 0 302.912 992h418.144a96.032 96.032 0 0 0 95.424-85.344L894.4 208h33.728a32 32 0 0 0 0.032-64zM352 96h320v48H352V96z m400.896 803.552a32 32 0 0 1-31.808 28.448H302.912a32 32 0 0 1-31.808-28.448L193.984 208h636.032l-77.12 691.552z" p-id="3007" fill="currentColor"></path><path d="M608 820.928a32 32 0 0 0 32-32V319.104a32 32 0 0 0-64 0v469.824a32 32 0 0 0 32 32zM432 820.928a32 32 0 0 0 32-32V319.104a32 32 0 0 0-64 0v469.824a32 32 0 0 0 32 32z" p-id="3008" fill="currentColor"></path></svg>
            </div>
        </div>
                `);
        }

        setTimeout(function () {
            $lyrow.append($layOper);       

            let operMouseDownHandler = (e) => {

                if (e.button != 0) return;

                e.stopPropagation();

                _this.#removeAddComponentBtn();
                _this.#ResetDragState();

                let $curDragEle = lyrow;

                $(document.body).addClass("fdesign-noselect");//拖拽时，禁止文本选中

                _this._startPos = {
                    x: e.clientX,
                    y: e.clientY
                }

                _this._dragHandler = setTimeout(function () {
                    if (!_this._dragHandler) return;

                    _this._active = true;
                    _this._layoutType = null;

                    _this.#ClearContainerSelectedStyle();

                    let $draging = $curDragEle;

                    //$(e.target).addClass("abort-drag");
                    $(e.target).closest('.design-container').addClass("abort-drag");

                    _this.#CursorEnterDragStyle();

                    _this._$dragItem = $draging;
                    _this._dragSource = 2;//2:来源于布局器内部的容器拖拽，3：来源于容器内的组件拖拽
                    _this._$curContainer = null;
                }, 300);

                _this.#ClearContainerSelectedStyle();

                $curDragEle.addClass("design-selected fdesign-padding");
            };

            let operClickHandler = (e) => {
     
                let cmd = $(e.target).closest(".layoperitem").data("cmd");

                switch (cmd) {
                    case "selParent": {
                        //选择父级
                        _this.#SelectParentContainer();
                        break;
                    }
                    case "fixSize": {
                        //固定容器大小
                        _this.Fix(_this._selectLayoutRow)
                        break;
                    }
                    case "option": {
                        let objProp = _this.#getContainerProp(_this._selectLayoutRow[0]);
                        _this.Designer.ShowContainerProperty(objProp);
                        break;
                    }
                    case "delContainer": {
                        //删除容器
                        _this.#DelLayoutRow(_this._selectLayoutRow);
                        break;
                    }
                }


                _this.CloseLayHelper();

                return false;
            }

            EventHelper.Bind($layOper[0], "mousedown", ".layoperitem[data-cmd='darg']", operMouseDownHandler);
            //$layOper.find(".layoperitem[data-cmd=darg]").on("mousedown", operMouseDownHandler);

            EventHelper.Bind($layOper[0], "click", ".layoperitem[data-cmd='selParent'],.layoperitem[data-cmd='fixSize'],.layoperitem[data-cmd='option'],.layoperitem[data-cmd='delContainer']", operClickHandler);
            //$layOper.find(".layoperitem").on("click", operMouseDownHandler);

        }, 100);

        this.FadeOutTimeHandler = setTimeout(() => {
            _this.CloseLayHelper();
        }, 5000);

    }

    Fix($layRow, isFix) {
        let _this = this;
        let size;
        let rate;
        let total;
        let sizeInfo;

        let $panel = $layRow.parent();
        let way = 0;//宽度
        if ($panel.hasClass("design-v")) way = 1;//高度处理

        // 是否固定
        //let value = !$layRow.hasClass("design-px");
        if (isFix) {
            //固定大小的处理，如果已经是固定大小则退出
            if ($layRow.hasClass("design-px")) return;

            if ($panel.children(".design-px").length >= $panel.children().length - 1) {
                layer.msg("不能将所有容器都设置为固定大小");
                return;
            }

            //根据当前占比计算出对应的高度或者宽度
            if (way == 0) {
                //宽度计算
                rate = $layRow.attr("data-w");
                total = $panel.width();

                sizeInfo = _this.GetFreeSize($panel.parent(), 0, false);
                size = (total - sizeInfo.pxSize) * (rate / 100);

                _this.ConvertToFixSize($layRow, size, 0);
            }
            else {
                //高度计算
                rate = $layRow.attr("data-h");
                total = $panel.height();

                sizeInfo = _this.GetFreeSize($panel.parent(), 2, false);
                size = (total - sizeInfo.pxSize) * (rate / 100);

                _this.ConvertToFixSize($layRow, size, 1);
            }
        }
        else {
            //取消固定大小
            if (!$layRow.hasClass("design-px")) return;
            let cssProp = "";
            let sizeProp = "";

            //根据像素大小计算占比
            if (way == 0) {
                size = $layRow.attr("data-w");
                total = $panel.width();

                sizeInfo = _this.GetFreeSize($panel.parent(), 0, false, $layRow);
                rate = size / (total - sizeInfo.pxSize) * 100;//计算当前固定宽度的占比

                $layRow.removeClass("design-px");
                $layRow.attr("data-w", rate);
                $layRow.css("width", `calc((100% - ${sizeInfo.pxSize}px) * ${rate / 100})`);

                cssProp = "width";
                sizeProp = "data-w";
            }
            else {
                size = $layRow.attr("data-h");
                total = $panel.height();

                sizeInfo = _this.GetFreeSize($panel.parent(), 2, false, $layRow);
                rate = size / (total - sizeInfo.pxSize) * 100;

                $layRow.removeClass("design-px");
                $layRow.attr("data-h", rate);
                $layRow.css("height", `calc((100% - ${sizeInfo.pxSize}px) * ${rate / 100})`);

                cssProp = "height";
                sizeProp = "data-h";
            }
            _this.clearSpliter($layRow.parent());
            $panel.children(".design-container").each((idx, item) => {
                let $curItem = $(item);
                if ($curItem.attr("id") == $layRow.attr("id")) return;
                if ($curItem.hasClass("design-px")) return;

                let rate = Number($curItem.attr(sizeProp));

                let difSize = size * (rate / 100);
                let difRate = difSize / (total - sizeInfo.pxSize) * 100;

                $curItem.css(cssProp, `calc((100% - ${sizeInfo.pxSize}px) * ${(rate - difRate) / 100})`);
                $curItem.attr(sizeProp, rate - difRate);
            });
            _this.addSpliter($layRow.parent())
        }
    }

    CloseLayHelper() {
        const layoperEle = $(".layopers")[0];
        if (layoperEle) EventHelper.UnBind(layoperEle);

        $(".layhelper").remove();
    }


    /**
     * 获取设计态格式
     */
    FormatLayoutHtml(layoutArea) {
        super.FormatLayoutHtml(layoutArea);

        layoutArea.classList.remove("lay_layout-filledit");
       
        let $fmtHtml = $(layoutArea);

        //移除添加组件按钮
        $fmtHtml.find(".lay_layout-add-component").remove();

        $fmtHtml.find("span.drag.badge.badge-default").remove();
        $fmtHtml.find(".design-selected").removeClass("design-selected");

        $fmtHtml.find('.drag, .remove, .layhelper').remove();
        //$fmtHtml.find(".design-container").removeClass("design-px design-size fdesign-padding");
        $fmtHtml.find(".design-container").removeClass("fdesign-padding");
        $fmtHtml.find(".design-editor").removeClass("col-12");//design-editor-padding

    }


    /**清理设计器， 中间的布局*/
    ClearLayout(layoutArea) {
        super.ClearLayout(layoutArea);

        this.RemoveSpliterMouseDonwEvent();

        this.CloseLayHelper();

        this.#removeAddComponentBtn();
    
        $(layoutArea).html(`<div class="design-editor design-container fix-container col-12  design-editor-padding" style="width:100%;height:100%;"></div>`);//background-color:white;
    }

    //释放布局资源
    QuitLayout(layoutArea, bottomArea) {
        super.QuitLayout(layoutArea, bottomArea);

        layoutArea.classList.remove("lay_layout-filledit");

        //清除设计态绑定的资源事件样式等
        EventHelper.UnBind(layoutArea);
        EventHelper.UnBind(document);

        this.RemoveSpliterMouseDonwEvent();

        this.CloseLayHelper();

        this.#removeAddComponentBtn();

        //清理界面
        this.FormatLayoutHtml(layoutArea);
    }


    #GetPanelPxSize($panel) {
        if ($panel.hasClass("design-f")) return {
            pxSize: 0,
            totalSize: 0
        };

        let $containers = $panel.children(".design-px");
        let sizeProp = "data-w";//宽度
        let totalSize = $panel.width();

        if ($panel.hasClass("design-v")) {
            sizeProp = "data-h";
            totalSize = $panel.height();
        }

        let size = 0;
        $containers.each((idx, item) => {

            /*
            let $curItem = $(item);

            let curSize = 0;
            if ($curItem.hasClass("design-px")) {
                curSize = Number($(item).attr(sizeProp));
            }
            else {
                curSize = totalSize * (Number($(item).attr(sizeProp)) / 100);
            }

            size = size + curSize;
            */

            size = size + Number($(item).attr(sizeProp));
        });

        return {
            pxSize: size,
            totalSize: totalSize
        }
    }


    #ValidContainerSize($containers) {
        let _this = this;
        let isValid = true;
        let $invalidContainer;
        let sizeInfo;

        $containers.each((idx, item) => {
            let $curContainer = $(item);

            let $curPanel = $curContainer.children(".design-panel");
            if ($curPanel.length > 0) {
                let panelSize = _this.#GetPanelPxSize($curPanel);

                if (panelSize.pxSize > panelSize.totalSize) {
                    isValid = false;
                    $invalidContainer = $curContainer;
                    sizeInfo = panelSize;

                    return false;
                }

                let $subContainers = $curPanel.children(".design-container");
                $subContainers.each((idx, subItem) => {
                    let $curSubContainer = $(subItem);
                    let validRet = _this.#ValidContainerSize($curSubContainer);

                    if (!validRet.valid) {
                        isValid = validRet.valid;
                        $invalidContainer = validRet.$invalidContainer;
                        sizeInfo = validRet.sizeInfo;

                        return false;
                    }
                });
            }

        });

        return {
            valid: isValid,
            $invalidContainer: $invalidContainer,
            sizeInfo: sizeInfo
        }
    }


    Resize() {
        let $containers = $(this.LayoutArea).children(".design-container");

        let validRet = this.#ValidContainerSize($containers);

        if (!validRet.valid) {
            setTimeout(function () {
                layer.alert("当前页面大小下，部分容器的固定大小超出了父级容器大小，可能造成布局错误，请谨慎！");
                validRet.$invalidContainer.click();
            }, 300);
        }

    }


    /**
     * 选择父级容器
     * @param {any} $selEle
     */
    #SelectParentContainer() {
        let $sel = $(`.design-selected`);
        if ($sel.length <= 0) return;

        let $parent = $sel.parentsUntil(".zl-container", ".design-container:first");

        if ($parent.length > 0) {
            $parent.click();
        }
        else {
            $(this.LayoutArea).find(".fdesign-padding").removeClass("fdesign-padding");
        }
    }

}


