/* eslint-disable */
import { ZLLayoutBase } from "/runtime/layout/layoutbase.js?v=[import-ver]";
import { EventHelper } from "/runtime/utils/corehelper.js?v=[import-ver]";
import { ToolFactory } from "/runtime/utils/extendtools.js?v=[import-ver]";

export class ZLMobileLayouter extends ZLLayoutBase {
    MAXCOLS = 6; // 布局下的最大列数

    // 配置组件的基本依赖
    static baseDependencies = [
        "/runtime/layout/mobile/layout.css?v=[import-ver]"
    ];

    static designDependencies = [];

    static _propertiesDesInfo = [];

    LAYOUT_BACKGROUND = `
	<div class="volume"></div>
	<div class="power"></div>
	<div class="receiver">
		<div></div>
	</div>
    `;

    // 底部功能导航默认HTML模板
    FOOTER_NAVIGATION_TEMPLATE = `
        <div class="zl-footer-tabbar">
            <div class="weui-tabbar-btn" id="commonlyUsed">
                
            </div>
            <div class="weui-tabbar-tool">
                <div class="weui-tabbar__item">
                    <div class="hrs-mobile-tabbar-icon" id="popUpTool">
                        <svg t="1773909346618" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="4565" width="24" height="24"><path d="M168.448 347.136c0-9.216 2.048-18.432 9.216-25.6 13.824-13.824 34.816-13.824 48.64 0l321.024 321.024 321.024-321.024c13.824-13.824 34.816-13.824 48.64 0s13.824 34.816 0 48.64l-344.576 344.576c-13.824 13.824-34.816 13.824-48.64 0L177.152 370.176c-7.168-7.168-9.728-16.384-8.704-23.04z" fill="currentColor" p-id="4566"></path></svg>
                    </div>
                    <div class="weui-tabbar-tool-groud" id="popUp" style="display: none;">
                        
                    </div>
                </div>
            </div>
        </div>
    `;

    // 功能按钮
    LAYOUT_TOOLBAR = `
        <button class="lay_layout-tool active" data-target="header" title="显示/隐藏 顶部区域">
            <span class="lay_layout-icon">
                <svg class="icon" viewBox="0 0 1024 1024" width="24" height="24">
                    <path class="lay_icon_main" d="M128 128h768v256H128z" fill="currentColor" opacity="0.9"></path>
                    <path d="M128 448h768v448H128z" fill="currentColor" opacity="0.3"></path>
                </svg>
                顶部
            </span>
        </button>
        <button class="lay_layout-tool active" data-target="content" title="显示/隐藏 内容区域" style="display:none;">
            <span class="lay_layout-icon">
                <svg class="icon" viewBox="0 0 1024 1024" width="24" height="24">
                    <path d="M128 128h768v192H128z" fill="currentColor" opacity="0.3"></path>
                    <path class="lay_icon_main" d="M128 384h768v256H128z" fill="currentColor" opacity="0.9"></path>
                    <path d="M128 704h768v192H128z" fill="currentColor" opacity="0.3"></path>
                </svg>
                内容
            </span>
        </button>
        <button class="lay_layout-tool active" data-target="footer" title="显示/隐藏 功能导航">
            <span class="lay_layout-icon">
                <svg class="icon" viewBox="0 0 1024 1024" width="24" height="24">
                    <path d="M128 128h768v448H128z" fill="currentColor" opacity="0.3"></path>
                    <path class="lay_icon_main" d="M128 640h768v256H128z" fill="currentColor" opacity="0.9"></path>
                </svg>
                功能导航
            </span>
        </button>
    `;

    _dragType = 0;
    _AddComponentInfo = {
        btn: null,
        timeHandler: -1,
    };
    _setttingOption = null;
    // 初始化右侧部件面板的部件拖拽事件
    InitComponentTemplateDrag(componentItems, componentPanel) {
        super.InitComponentTemplateDrag(componentItems, componentPanel);

        // 初始化部件面板中的项目拖拽
        componentItems.forEach((item) => {
            item.draggable = true;

            EventHelper.Bind(item, 'dragstart', (e) => {
                this.#componentTemplateDragStart(e);
            });
            EventHelper.Bind(item, 'dragend', (e) => {
                this.#clearDragState();
            });
        });
    }

    InitComponentExpandTools(componentWrapper, toolsContainer) {
        super.InitComponentExpandTools(componentWrapper, toolsContainer);

        const tools = [{
            type: 'ButtonTool',
            text: "拖拽",
            desc: "拖拽",
            icon: '<svg class="icon" viewBox="0 0 1024 1024" width="16" height="16"><path d="M357 324c-42 0-77-35-77-80s34-80 77-80 77 35 77 80-34 80-77 80z m0 267c-42 0-77-35-77-80s34-80 77-80 77 35 77 80-34 80-77 80z m309-267c-42 0-77-35-77-80s34-80 77-80 77 35 77 80-34 80-77 80z m0 267c-42 0-77-35-77-80s34-80 77-80 77 35 77 80-34 80-77 80zM357 859c-42 0-77-35-77-80s34-80 77-80 77 35 77 80-34 80-77 80z m309 0c-42 0-77-35-77-80s34-80 77-80 77 35 77 80-34 80-77 80z" fill="currentColor"></path></svg>',
            onMouseDown: (e) => {
                e.stopPropagation();
                componentWrapper.draggable = true;
            },
        }];

        ToolFactory.ConfigTools(toolsContainer, tools);
    }

    DisposeComponentWrapper(componentWrapper, toolsContainer) {
        super.DisposeComponentWrapper(componentWrapper, toolsContainer);
        if (toolsContainer) ToolFactory.DisposeTools(toolsContainer);
        componentWrapper.querySelectorAll(".lay_component-toolbar>button")?.forEach(btn => {
            EventHelper.UnBind(btn);
        });
    }

    InitLayout() {
    }

    #timeRemoveAddComponent() {
        if (!this._AddComponentInfo.btn) return;

        this._AddComponentInfo.timeHandler = setTimeout(() => {
            this.#removeAddComponentBtn();
        }, 5000);
    }

    // 初始化layout中元素相关事件
    EnterLayout(layoutArea, bottomArea) {
        super.EnterLayout(layoutArea, bottomArea);
        // 创建手机背景
        const divPhoneBack = document.createElement("div");
        divPhoneBack.classList.add("phone");
        divPhoneBack.innerHTML = this.LAYOUT_BACKGROUND;
        layoutArea.parentElement.insertBefore(divPhoneBack, layoutArea);

        layoutArea.classList.add("lay_layout_mobile");
        layoutArea.classList.add("lay_layout-flow");
        layoutArea.classList.add("lay_layout-flowedit");

        // 标记是否为新布局
        const isNewLayout = layoutArea.children.length <= 0;

        // 初始化三个固定区域：顶部、内容、底部
        if (isNewLayout) {
            this.#initFixedAreas(layoutArea);
            // 注意：#initFixedAreas -> #createColumnItem 内部已经绑定了 column 和 resizer 的事件
        }

        // 绑定拖放事件 (Layout级别，只绑一次，没问题)
        EventHelper.Bind(layoutArea, 'dragover', (e) => {
            this.#layoutDragOverHandle(e);
        });
        EventHelper.Bind(layoutArea, 'drop', (e) => {
            this.#layoutDropHandle(e);
        });

        // 鼠标移动检测，用于显示"添加组件"按钮
        EventHelper.Bind(layoutArea, 'mousemove', (e) => {
            let componentWrapper = e.target.closest(".lay_draggable-component-wrapper");
            let layColumn = e.target.closest(".lay_column");

            if (!layColumn) return;

            // 如果是底部功能导航区域，不显示添加组件按钮
            if (layColumn.classList.contains('lay_footer-locked')) {
                this.#removeAddComponentBtn();
                return;
            }

            if (this._AddComponentInfo.timeHandler >= 0) {
                clearTimeout(this._AddComponentInfo.timeHandler);
            }

            // 检查鼠标是否在现有组件上
            if (componentWrapper) {
                if (componentWrapper.contains(layColumn)) {
                    componentWrapper = null;
                }
            }

            // 检查当前是否已经显示了加号按钮
            const existingBtn = componentWrapper
                ? Array.from(componentWrapper.children).find(x => x.matches(".lay_layout-add-component"))
                : Array.from(layColumn.children).find(x => x.matches(".lay_layout-add-component"));

            if (existingBtn && existingBtn == this._AddComponentInfo.btn) {
                this.#timeRemoveAddComponent();
                return;
            }

            if (this._AddComponentInfo.btn) {
                EventHelper.UnBind(this._AddComponentInfo.btn);
                this._AddComponentInfo.btn.remove();
            }

            // 创建新的添加按钮
            this._AddComponentInfo.btn = document.createElement("button");
            this._AddComponentInfo.btn.classList.add("lay_layout-add-component");
            this._AddComponentInfo.btn.innerHTML = `<svg class="icon" viewBox="0 0 1024 1024" width="24" height="24"><path d="M512 832a32 32 0 0 0 32-32v-256h256a32 32 0 0 0 0-64h-256V224a32 32 0 0 0-64 0v256H224a32 32 0 0 0 0 64h256v256a32 32 0 0 0 32 32z" fill="currentColor"></path></svg>`;

            EventHelper.Bind(this._AddComponentInfo.btn, 'click', async (e) => {
                let componentInfo = await this.Designer.SelectComponent();
                if (!componentInfo) return;

                const newComponent = this.Designer.CreateComponent(componentInfo.componentType, componentInfo.componentKind, componentInfo.componentLabel);

                if (componentWrapper) {
                    layColumn.insertBefore(newComponent, componentWrapper.nextSibling);
                } else {
                    layColumn.appendChild(newComponent);
                }
            });

            if (componentWrapper) {
                componentWrapper.appendChild(this._AddComponentInfo.btn);
            } else {
                layColumn.appendChild(this._AddComponentInfo.btn);
            }

            this.#timeRemoveAddComponent();
        });

        // 绑定布局底部按钮 (顶部/内容/底部 显示切换)
        const bottomButtons = document.createElement('div');
        bottomButtons.classList.add("lay_layout-tools-inner");
        bottomButtons.innerHTML = this.LAYOUT_TOOLBAR;
        bottomArea.appendChild(bottomButtons);

        EventHelper.Bind(bottomButtons, "click", (e) => {
            e.stopPropagation();
            const button = e.target.closest('.lay_layout-tool');
            if (button) {
                const targetArea = button.dataset.target;
                this.#toggleAreaVisibility(targetArea, button);
            }
        });

        // 初始化按钮状态：根据实际区域的显示状态同步按钮状态
        const toolButtons = bottomButtons.querySelectorAll('.lay_layout-tool');
        toolButtons.forEach(button => {
            const targetArea = button.dataset.target;
            const section = layoutArea.querySelector(`#mobile_section_${targetArea}`);
            const mainIconPath = button.querySelector('.lay_icon_main');

            if (section && section.classList.contains('lay_section_hidden')) {
                // 区域是隐藏的，更新按钮为非激活状态
                button.classList.remove('active');
                if (mainIconPath) mainIconPath.setAttribute('opacity', '0.3');
            } else {
                // 区域是显示的，确保按钮为激活状态
                button.classList.add('active');
                if (mainIconPath) mainIconPath.setAttribute('opacity', '0.9');
            }
        });

        // 初始化现有布局容器的事件 (工具栏helper)
        const layouts = layoutArea.querySelectorAll(".lay_mobile_section");
        layouts.forEach(layout => {
            const columnsWrapper = layout.querySelector(".lay_layout-row-wrapper");
            // 无论新旧布局，都需要在这里添加工具栏(因为createSectionContainer里没有加工具栏)
            // 但为了安全，先检查是否已存在
            if (!layout.querySelector('.lay_column-tools')) {
                this.#createColumnContainerHelper(layout, columnsWrapper);
            }
        });

        // *** 关键修改：只有在加载已有布局时，才需要重新绑定列和Resizer事件 ***
        // 如果是新布局，上面的 #initFixedAreas -> #createColumnItem 已经绑定过了
        if (!isNewLayout) {
            // 初始化 resizer
            const resizers = layoutArea.querySelectorAll(".lay_column-resizer");
            resizers.forEach(resizer => {
                this.#initializeResizer(resizer);
            });

            // 初始化容器列事件
            const layColumns = layoutArea.querySelectorAll(".lay_column");
            layColumns.forEach(column => {
                this.#initializeColumnDragEvents(column);
            });
        }

        // 绑定空白处点击
        EventHelper.Bind(layoutArea, 'click', (e) => {
            this.Designer.ActiveElement = null;
            this.Designer.ResetLayoutContainerActiveState();
            this.#clearSelectedColumn();
        });

        //清除 功能导航的点击事件
        const footerNav = layoutArea.querySelector("#mobile_section_footer");
        if (footerNav) {
            let opEles = footerNav.querySelectorAll(".weui-tabbar__item");
            opEles.forEach(ele => {
                ele.onclick = null; 
            });
            let tool = footerNav.querySelector("#popUpTool");
            let popUp = footerNav.querySelector("#popUp");
            if (tool && popUp) {
                tool.onclick = null;
                const isHidden = popUp.style.display === "none";
                popUp.style.display = "none";
                if (isHidden) {
                    tool.classList.add('hrs-tool-active');
                } else {
                    tool.classList.remove('hrs-tool-active');
                }
            }
        }
    }

    // ------------------ 新增：固定区域管理 ------------------

    // 初始化三个固定区域
    #initFixedAreas(layoutArea) {
        // 创建 Header
        const header = this.#createSectionContainer("header", "lay_section_header");
        layoutArea.appendChild(header);

        // 创建 Content
        const content = this.#createSectionContainer("content", "lay_section_content");
        layoutArea.appendChild(content);

        // 创建 Footer
        const footer = this.#createSectionContainer("footer", "lay_section_footer");
        layoutArea.appendChild(footer);
    }

    // 创建单个区域容器 helper
    #createSectionContainer(idSuffix, cssClass) {
        const container = document.createElement('div');
        // 添加 lay_mobile_section 类以便样式识别
        container.className = `lay_layout-row-container lay_mobile_section ${cssClass}`;
        container.id = `mobile_section_${idSuffix}`;

        const columnsWrapper = document.createElement('div');
        columnsWrapper.className = 'lay_layout-row-wrapper';

        // 默认创建一列
        const column = this.#createColumnItem(columnsWrapper, null, 0, '100%');

        // 如果是底部区域，自动初始化功能导航
        if (idSuffix === 'footer') {
            this.#initFooterNavigation(column);
        }

        container.appendChild(columnsWrapper);
        return container;
    }

    // 初始化底部功能导航的通用方法
    #initFooterNavigation(footerColumn) {
        if (!footerColumn) return;

        // 清空现有内容
        footerColumn.innerHTML = '';

        // 插入默认的功能导航HTML
        footerColumn.innerHTML = this.FOOTER_NAVIGATION_TEMPLATE;

        // 添加锁定标记，禁止拖放
        footerColumn.classList.add('lay_footer-locked');
    }

    // 切换区域显示/隐藏
    #toggleAreaVisibility(targetName, btnElement) {
        const section = this.LayoutArea.querySelector(`#mobile_section_${targetName}`);

        // 关键修改：直接通过 class 查找对应的主 Path，而不是通过属性值
        const mainIconPath = btnElement.querySelector('.lay_icon_main');

        if (section) {
            if (section.classList.contains("lay_section_hidden")) {
                // 执行显示
                section.classList.remove("lay_section_hidden");
                btnElement.classList.add("active");

                // 恢复图标透明度为 0.9
                if (mainIconPath) mainIconPath.setAttribute("opacity", "0.9");
            } else {
                // 执行隐藏
                section.classList.add("lay_section_hidden");
                btnElement.classList.remove("active");

                // 降低图标透明度为 0.3
                if (mainIconPath) mainIconPath.setAttribute("opacity", "0.3");
            }
        }
    }

    // --------------------------------------------------------

    #layoutDragOverHandle(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';

        // 只处理组件的拖拽，不处理布局容器的拖拽（因为布局固定了）
        const draggingComponent = document.querySelector('.lay_draggable-component-wrapper.lay_dragging');

        if (draggingComponent) {
            const column = e.target.closest('.lay_column');
            if (column) {
                document.querySelectorAll('.lay_column').forEach(col => {
                    col.classList.remove('lay_drag-target');
                });
                column.classList.add('lay_drag-target');
            }
        } else {
            this.#clearDragState();
        }
    }

    #layoutDropHandle(e) {
        e.preventDefault();
        e.stopPropagation();

        document.querySelectorAll('.lay_column').forEach(col => {
            col.classList.remove('lay_drag-target');
        });
        this.#clearDragState();
    }

    #addDropMarker(element, position) {
        // 固定布局不需要 DropMarker，留空或移除
    }
    #removeDropMarkers() {
        document.querySelectorAll('.lay_drop-marker').forEach(marker => marker.remove());
    }

    #clearDragState() {
        this.LayoutArea.querySelector(".lay_drag-target")?.classList.remove('lay_drag-target');
    }

    #clearSelectedColumn() {
        this.LayoutArea.querySelector(".lay_column-selected")?.classList.remove('lay_column-selected');
    }

    #componentTemplateDragStart(e) {
        e.stopPropagation();
        this.#removeAddComponentBtn();
        this._dragType = 2; // 组件模板拖拽
        this.#clearSelectedColumn();
        e.dataTransfer.setData('type', e.target.dataset.type);
        e.dataTransfer.setData('kind', e.target.dataset.kind);
        e.dataTransfer.setData('label', e.target.dataset.label);
        e.dataTransfer.setData('source', 'panel');
        e.dataTransfer.effectAllowed = 'copy';
    }

    // 创建容器辅助工具栏 (针对固定布局简化)
    #createColumnContainerHelper(layout, columnsWrapper) {
        const tools = document.createElement('div');
        tools.className = 'lay_column-tools';

        // 注意：因为 CSS 中对 .lay_mobile_section 下的 drag-handle 和 delete-column 进行了隐藏，
        // 这里 HTML 依然保留以防未来需要扩展，但视觉上用户无法操作容器本身。
        tools.innerHTML = `
            <button class="lay_drag-handle" title="拖动排序"><svg class="icon" viewBox="0 0 1024 1024" width="16" height="16"><path d="M357 324c-42 0-77-35-77-80s34-80 77-80 77 35 77 80-34 80-77 80z m0 267c-42 0-77-35-77-80s34-80 77-80 77 35 77 80-34 80-77 80z m309-267c-42 0-77-35-77-80s34-80 77-80 77 35 77 80-34 80-77 80z m0 267c-42 0-77-35-77-80s34-80 77-80 77 35 77 80-34 80-77 80zM357 859c-42 0-77-35-77-80s34-80 77-80 77 35 77 80-34 80-77 80z m309 0c-42 0-77-35-77-80s34-80 77-80 77 35 77 80-34 80-77 80z" fill="currentColor"></path></svg></button>
            <button class="lay_add-column" title="添加列"><svg class="icon" viewBox="0 0 1024 1024" width="14" height="14"><path d="M456 78v866A78 78 0 0 1 377 1024H78A78 78 0 0 1 0 945V78C0 35 35 0 78 0h298c43 0 78 35 78 78z" fill="currentColor"></path><path d="M456 945A78 78 0 0 1 377 1024H78A78 78 0 0 1 0 945V78C0 35 35 0 78 0h298c43 0 78 35 78 78v866z m-78 0V78H78v866h298z" fill="currentColor"></path><path d="M950 697a39 39 0 1 1 0 78H642a39 39 0 1 1 0-78H950z" fill="currentColor"></path><path d="M794 540a39 39 0 0 1 39 39v347a39 39 0 0 1-78 0V579a39 39 0 0 1 39-39z" fill="currentColor"></path></svg></button>
            <button class="lay_delete-column" title="删除列"><svg class="icon" viewBox="0 0 1024 1024" width="14" height="14"><path d="M857 809L126 322l-5-4a36 36 0 0 1-3-49 36 36 0 0 1 48-7l162 108v-222c0-58 43-106 99-111l10 0h146c57 0 104 44 109 101l0 10v466l202 134 5 4c12 12 14 31 4 46-11 16-33 21-50 10z m-234-244v-417c0-19-13-34-30-38l-6 0h-146c-17 0-32 13-35 31l-0 7v270l219 146z" fill="currentColor"></path></svg></button>
        `;
        layout.appendChild(tools);

        // 初始化事件
        this.#initializeLayoutRowContainerEvents(layout, columnsWrapper);
    }

    // 创建容器列
    #createColumnItem(columnsWrapper, insertPosColumn, index, defWidth) {
        const column = document.createElement('div');
        column.className = 'lay_column lay_droppable lay_column-padding';
        column.setAttribute('data-width-ratio', '1');
        column.setAttribute('data-column-index', index);

        column.style.width = defWidth;
        // 对于 Flex Column 布局，高度需要 fill
        column.style.flex = '1 1 auto';

        const resizer = document.createElement('div');
        resizer.className = 'lay_column-resizer';
        column.appendChild(resizer);
        this.#initializeResizer(resizer, column);

        this.#initializeColumnDragEvents(column);

        if (insertPosColumn) {
            columnsWrapper.insertBefore(column, insertPosColumn.nextSibling);
        } else {
            columnsWrapper.appendChild(column);
        }

        return column;
    }

    #initializeResizer(resizer) {
        let column = resizer.parentElement;
        let startX, startWidth, nextColumn, nextColumnStartWidth;

        EventHelper.Bind(resizer, 'mousedown', (e) => {
            e.preventDefault();
            startX = e.clientX;
            nextColumn = column.nextElementSibling;
            if (!nextColumn) return;

            startWidth = column.offsetWidth;
            nextColumnStartWidth = nextColumn.offsetWidth;

            resizer.classList.add('resizing');
            document.body.style.cursor = 'col-resize';

            document.addEventListener('mousemove', resize);
            document.addEventListener('mouseup', stopResize);
        });

        function resize(e) {
            const dx = e.clientX - startX;
            const containerWidth = column.parentElement.offsetWidth;
            const newWidth = startWidth + dx;
            const newNextWidth = nextColumnStartWidth - dx;

            const minWidth = containerWidth * 0.1; // 最小 10%

            if (newWidth >= minWidth && newNextWidth >= minWidth) {
                const newWidthPercent = (newWidth / containerWidth) * 100;
                const nextWidthPercent = (newNextWidth / containerWidth) * 100;

                column.style.width = `${newWidthPercent}%`;
                nextColumn.style.width = `${nextWidthPercent}%`;
            }
        }

        function stopResize() {
            resizer.classList.remove('resizing');
            document.body.style.cursor = '';
            document.removeEventListener('mousemove', resize);
            document.removeEventListener('mouseup', stopResize);
        }
    }

    #initializeLayoutRowContainerEvents(container, columnsWrapper) {
        const tools = container.querySelector('.lay_column-tools');
        // 由于 CSS 隐藏了 dragHandle，这里的绑定主要为了防御性编程
        const dragHandle = tools.querySelector('.lay_drag-handle');
        const addButton = tools.querySelector('.lay_add-column');
        const deleteButton = tools.querySelector('.lay_delete-column');

        // 如果不是固定区域才允许拖拽（这里固定区域都不允许）
        if (dragHandle && !container.classList.contains('lay_mobile_section')) {
            this.#initializeLayoutDrag(container, dragHandle);
        }

        EventHelper.Bind(columnsWrapper, 'click', (e) => {
            e.stopPropagation();
            const column = e.target.closest('.lay_column');
            if (column) {
                if (!this.Designer.IsEditableComponent(e.srcElement)) {
                    this.Designer.ActiveElement = null;
                    this.Designer.ResetLayoutContainerActiveState();
                }
                document.querySelectorAll('.lay_column').forEach(col => {
                    col.classList.remove('lay_column-selected');
                });
                column.classList.add('lay_column-selected');
            }
        });

        if (addButton) {
            EventHelper.Bind(addButton, 'click', (e) => {
                e.stopPropagation();
                const currentCount = columnsWrapper.querySelectorAll('.lay_column').length;
                if (currentCount < this.MAXCOLS) {
                    const selectedColumn = columnsWrapper.querySelector('.lay_column.lay_column-selected');
                    this.#updateColumnsWithAdd(columnsWrapper, selectedColumn);
                    addButton.disabled = currentCount + 1 >= this.MAXCOLS;
                }
            });
        }

        if (deleteButton) {
            EventHelper.Bind(deleteButton, 'click', (e) => {
                e.stopPropagation();

                // 1. 获取当前选中的列
                const selectedColumn = columnsWrapper.querySelector('.lay_column.lay_column-selected');
                const isFixedSection = container.classList.contains('lay_mobile_section');
                const currentCount = columnsWrapper.querySelectorAll('.lay_column').length;

                // 2. 只有选中了列，才进行列的删除操作
                if (selectedColumn) {
                    // 保护机制：如果是固定区域且只有一列，不允许删除最后一列
                    if (isFixedSection && currentCount <= 1) {
                        alert("固定区域至少需要保留一列");
                        return;
                    }

                    // 执行删除列
                    this.#updateColumnsWithDelete(columnsWrapper, selectedColumn);

                    // 恢复添加按钮可用状态（如果之前因为达到最大列数被禁用了）
                    if (addButton) addButton.disabled = false;
                }
                else {
                    // 3. 如果没有选中列，通常逻辑是删除整个容器
                    // 但是！对于固定区域 (Header/Content/Footer)，绝对禁止删除容器
                    if (!isFixedSection) {
                        this.#deleteLayoutContainer(container);
                    } else {
                        alert("请先点击选中要删除的列，固定区域无法整体删除。");
                    }
                }
            });
        }
    }

    #deleteLayoutContainer(container) {
        if (container.classList.contains('lay_mobile_section')) return;

        let componentWrappers = this.Designer.GetComponentWrapper(container);
        if (componentWrappers?.length > 0) {
            if (!confirm("当前容器内存在部件，确认移除当前容器吗？")) {
                return;
            }
            for (let componentWrapper of componentWrappers) {
                this.Designer.RemoveComponent(componentWrapper);
            }
        }
        this.#disposeLayoutContainer(container);
        EventHelper.UnBind(container);
        container.remove();
    }

    #updateColumnsWithAdd(columnsWrapper, selectColumn) {
        let newColumn = this.#createColumnItem(columnsWrapper, selectColumn, -1, '');
        const currentCols = columnsWrapper.querySelectorAll('.lay_column');
        const defWidth = `${100 / currentCols.length}%`;

        for (let i = 0; i < currentCols.length; i++) {
            const colItem = currentCols[i];
            colItem.style.width = defWidth;
            colItem.setAttribute('data-column-index', i);
            if (colItem == newColumn) {
                colItem.classList.add("lay_column-selected");
            } else {
                colItem.classList.remove("lay_column-selected");
            }
        }
    }

    #updateColumnsWithDelete(columnsWrapper, removeColumn) {
        if (!removeColumn) return;
        if (removeColumn.querySelectorAll(".lay_editable-component")?.length > 0) {
            if (!confirm("当前容器内存在部件，确认移除当前容器吗？")) {
                return;
            }
        }
        const nextColumn = removeColumn.nextElementSibling;
        const prevColumn = removeColumn.previousElementSibling;
        const selColumn = nextColumn ?? prevColumn;

        this.#disposeColumnItem(removeColumn);
        EventHelper.UnBind(removeColumn);
        removeColumn.remove();

        const currentCols = columnsWrapper.querySelectorAll('.lay_column');
        const defWidth = `${100 / currentCols.length}%`;
        for (let i = 0; i < currentCols.length; i++) {
            const colItem = currentCols[i];
            colItem.style.width = defWidth;
            colItem.setAttribute('data-column-index', i);
            if (colItem == selColumn) {
                colItem.classList.add("lay_column-selected");
            } else {
                colItem.classList.remove("lay_column-selected");
            }
        }
    }

    #initializeLayoutDrag(container, dragHandle) {
        EventHelper.Bind(dragHandle, 'mousedown', (e) => {
            e.stopPropagation();
            container.draggable = true;
        });
        EventHelper.Bind(container, 'dragstart', (e) => {
            e.stopPropagation();
            this.#removeAddComponentBtn();
            this._dragType = 1;
            container.classList.add('lay_layout-dragging');
            e.dataTransfer.setData('text/plain', 'layout');
            e.dataTransfer.setData('source', 'layout');
            e.dataTransfer.effectAllowed = 'move';
            this.#clearSelectedColumn();
            setTimeout(() => {
                container.style.opacity = '0.4';
            }, 0);
        });
        EventHelper.Bind(container, 'dragend', () => {
            container.classList.remove('lay_layout-dragging');
            container.style.opacity = '1';
            container.draggable = false;
            this.#removeDropMarkers();
        });
    }

    CreateContainer() {

        let fixContainer = document.createElement("div");
        fixContainer.classList.add("lay_layout-row-container");
        fixContainer.classList.add("fix-row");


        const columnsWrapper = document.createElement('div');
        columnsWrapper.className = 'lay_layout-row-wrapper';

        this.#createColumnItem(columnsWrapper, null, 1, `100%`);

        fixContainer.appendChild(columnsWrapper);

        //fixContainer.innerHTML = `<div class="lay_layout-row-wrapper"><div class="lay_column lay_droppable lay_column-padding" data-width-ratio="1" data-column-index="0" style="width: 100%; flex: 0 0 auto;"></div></div>`;

        //let layWrapper = fixContainer.querySelector(".lay_layout-row-wrapper");
        //this.#createColumnContainerHelper(fixContainer, layWrapper);

        //let layColumn = fixContainer.querySelector(".lay_column");
        //this.#initializeColumnDragEvents(layColumn);

        return fixContainer;
    }
    ResetContainerHelper(container) {
        let fixContainer = container;

        fixContainer.addColumn = () => {
            //添加容器列
            let columnsWrapper = fixContainer.querySelector(".lay_layout-row-wrapper");
            const currentCount = columnsWrapper.querySelectorAll('.lay_column').length;
            if (currentCount < this.MAXCOLS) {
                const selectedColumn = columnsWrapper.querySelector('.lay_column.lay_column-selected');
                this.#updateColumnsWithAdd(columnsWrapper, selectedColumn);
            }
        }

        fixContainer.delColumn = () => {
            //删除容器列
            let columnsWrapper = fixContainer.querySelector(".lay_layout-row-wrapper");
            const selectedColumn = columnsWrapper.querySelector('.lay_column.lay_column-selected');
            if (selectedColumn) {
                const currentCount = columnsWrapper.querySelectorAll('.lay_column').length;
                if (currentCount === 1) {
                    return;
                } else {
                    this.#updateColumnsWithDelete(columnsWrapper, selectedColumn);
                }
            }
        }
    }

    #initializeColumnDragEvents(column) {
        EventHelper.Bind(column, 'dragover', (e) => {
            if (this._dragType < 2) return;

            // 检查是否是底部功能导航区域，如果是则阻止拖放
            if (column.classList.contains('lay_footer-locked')) {
                e.dataTransfer.dropEffect = 'none';
                return;
            }

            e.preventDefault();
            e.stopPropagation();

            const draggingWrapper = document.querySelector('.lay_draggable-component-wrapper.lay_dragging');
            document.querySelectorAll('.lay_column').forEach(col => {
                col.classList.remove('lay_drag-target');
            });
            column.classList.add('lay_drag-target');

            if (draggingWrapper) {
                const components = [...column.querySelectorAll('.lay_draggable-component-wrapper:not(.lay_dragging)')];
                const afterElement = components.reduce((closest, child) => {
                    const box = child.getBoundingClientRect();
                    const offset = e.clientY - box.top - box.height;
                    if (offset < 0 && offset > closest.offset) {
                        return { offset: offset, element: child };
                    } else {
                        return closest;
                    }
                }, { offset: Number.NEGATIVE_INFINITY }).element;

                if (afterElement && !draggingWrapper.contains(afterElement) && afterElement.parentElement == column) {
                    if (!draggingWrapper.contains(column) && column.contains(afterElement)) {
                        let boundRect = afterElement.getBoundingClientRect();
                        let cy = e.clientY;
                        if (cy > (boundRect.top + boundRect.height / 2)) {
                            column.insertBefore(draggingWrapper, afterElement.nextSibling);
                        } else {
                            column.insertBefore(draggingWrapper, afterElement);
                        }
                    }
                } else {
                    if (draggingWrapper.parentElement != column && !draggingWrapper.contains(column)) {
                        column.appendChild(draggingWrapper);
                    }
                }
            }
        });

        EventHelper.Bind(column, 'drop', (e) => {
            if (this._dragType < 2) return;

            // 检查是否是底部功能导航区域，如果是则阻止拖放
            if (column.classList.contains('lay_footer-locked')) {
                e.preventDefault();
                return;
            }

            e.preventDefault();
            e.stopPropagation();

            const componentType = e.dataTransfer.getData('type');
            const componentKind = e.dataTransfer.getData('kind');
            const componentLabel = e.dataTransfer.getData('label');
            const source = e.dataTransfer.getData('source');
            const draggingWrapper = document.querySelector('.lay_draggable-component-wrapper.lay_dragging');

            column.classList.remove('lay_drag-target');

            if (source === 'panel') {
                const componentWrapper = this.Designer.CreateComponent(componentType, componentKind, componentLabel);
                column.appendChild(componentWrapper);
            } else if (draggingWrapper) {
                draggingWrapper.classList.remove('lay_dragging');
            }
        });
    }

    InitComponentElementEvent(componentWrapper) {
        super.InitComponentElementEvent(componentWrapper);
        EventHelper.Bind(componentWrapper, 'click', (e) => {
            this.Designer.ResetLayoutContainerActiveState(componentWrapper.closest(".lay_layout-row-container"));
        });
        EventHelper.Bind(componentWrapper, 'dragstart', (e) => {
            e.stopPropagation();
            this.#removeAddComponentBtn();
            this._dragType = 3;
            componentWrapper.classList.add('lay_dragging');
            componentWrapper.style.opacity = '0.6';
            this.#clearSelectedColumn();
            e.dataTransfer.setDragImage(document.createElement('div'), 0, 0);
            e.dataTransfer.setData('source', 'existing');
            e.dataTransfer.effectAllowed = 'move';
        });
        EventHelper.Bind(componentWrapper, 'dragend', () => {
            componentWrapper.classList.remove('lay_dragging');
            componentWrapper.style.opacity = '1';
            componentWrapper.draggable = false;
            this.#clearDragState();
        });
    }

    #disposeColumnItem(container) {
        const curContainer = container ?? this.LayoutArea;
        curContainer.querySelectorAll(".lay_column")?.forEach((item) => {
            EventHelper.UnBind(item);
        });
        curContainer.querySelectorAll(".lay_column-resizer")?.forEach((item) => {
            EventHelper.UnBind(item);
        });
        const componentWrappers = container.querySelectorAll('.lay_draggable-component-wrapper');
        for (let item of componentWrappers) {
            this.DisposeComponentWrapper(item, this.Designer?.GetComponentToolBar(item));
        }
    }

    #disposeLayoutContainer(container) {
        // 处理页眉容器
        const headerContainer = container.querySelector("#mobile_section_header");
        const columnsWrapper = headerContainer.querySelector(".lay_layout-row-wrapper");
        columnsWrapper.innerHTML = "";
        this.#createColumnItem(columnsWrapper, null, 1, `100%`);

        // 处理内容容器
        const contentContainer = container.querySelector("#mobile_section_content");
        const contentColumnsWrapper = contentContainer.querySelector(".lay_layout-row-wrapper");
        contentColumnsWrapper.innerHTML = "";
        this.#createColumnItem(contentColumnsWrapper, null, 1, `100%`);

        // 处理功能导航容器
        const footerContainer = container.querySelector("#mobile_section_footer");
        
        if (!footerContainer.querySelector("#zl-footer-tabbar")) return;

        footerContainer.querySelector("#commonlyUsed").innerHTML = "";
        footerContainer.querySelector("#popUp").innerHTML = "";
        
    }

    #clearDesignElements(curLayout) {
        curLayout.querySelectorAll(".lay_column-tools")?.forEach((item) => {
            item.remove();
        });
        curLayout.querySelectorAll(".lay_layout-top-tools")?.forEach((item) => {
            item.remove();
        });
        curLayout.querySelectorAll(".lay_layout-bottom-tools")?.forEach((item) => {
            item.remove();
        });
        curLayout.querySelector(".lay_column-selected")?.classList.remove("lay_column-selected");
        curLayout.querySelectorAll(".lay_drag-target")?.forEach((item) => {
            item.classList.remove("lay_drag-target");
        });
        curLayout.querySelectorAll(".lay_layout-add-component")?.forEach((item) => {
            item.remove();
        });
    }

    #removeAddComponentBtn() {
        if (this._AddComponentInfo.btn) {
            EventHelper.UnBind(this._AddComponentInfo.btn);
            this._AddComponentInfo.btn.remove();
            this._AddComponentInfo.btn = null;
            this._AddComponentInfo.timeHandler = -1;
        }
    }

    #removePhone() {
        if (document.querySelector(".phone"))
            document.querySelector(".phone").remove();
    }

    ClearLayout(layoutArea) {
        super.ClearLayout(layoutArea);
        this.#disposeLayoutContainer(layoutArea);
        this.#clearDesignElements(layoutArea);
        this.#removeAddComponentBtn();
        //this.LayoutArea.innerHTML = "";
    }

    FormatLayoutHtml(layoutArea) {
        super.FormatLayoutHtml(layoutArea);
        layoutArea.classList.remove("lay_layout-flowedit");
        this.#clearDesignElements(layoutArea);
        // 处理功能导航容器
        const footerContainer = layoutArea.querySelector("#mobile_section_footer");

        if (!footerContainer.querySelector("#zl-footer-tabbar")) return;

        footerContainer.querySelector("#commonlyUsed").innerHTML = "";
        footerContainer.querySelector("#popUp").innerHTML = "";
    }

    QuitLayout(layoutArea, bottomArea) {
        super.QuitLayout(layoutArea, bottomArea);
        layoutArea.classList.remove("lay_layout-flowedit");
        if (bottomArea) {
            EventHelper.UnBind(bottomArea);
            bottomArea.remove();
        }
        this.#removeAddComponentBtn();
        //this.#disposeLayoutContainer(layoutArea);
        EventHelper.UnBind(layoutArea);
        this.#clearDesignElements(layoutArea);
        this.#removePhone();
        // 处理功能导航容器
        const footerContainer = layoutArea.querySelector("#mobile_section_footer");

        if (!footerContainer.querySelector("#zl-footer-tabbar")) return;

        footerContainer.querySelector("#commonlyUsed").innerHTML = "";
        footerContainer.querySelector("#popUp").innerHTML = "";
    }

    //获取组件所在容器
    GetComponentContainer(ele) {
        return ele.closest(".lay_layout-row-container");
    }
}