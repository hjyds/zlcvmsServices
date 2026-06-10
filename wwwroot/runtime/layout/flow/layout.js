/* eslint-disable */
import { ZLLayoutBase } from "/runtime/layout/layoutbase.js?v=[import-ver]";
import { EventHelper } from "/runtime/utils/corehelper.js?v=[import-ver]";
import { ToolFactory } from "/runtime/utils/extendtools.js?v=[import-ver]";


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
export class ZLFlowLayouter extends ZLLayoutBase {
    MAXCOLS = 6;//布局下的最大列数

    //配置组件的基本依赖
    static baseDependencies = [
        "/runtime/layout/flow/layout.css?v=[import-ver]"
    ];

    //配置组件进入设计状态使的依赖
    static designDependencies = [];

    static _propertiesDesInfo = [];

    //布局辅助按钮
    LAYOUT_TOOLBAR = `
            <button class="lay_layout-tool" data-cols="1" title="添加单列容器">
                <span class="lay_layout-icon">
                    <svg class="icon_column" fill="currentColor" aria-hidden="true" width="32" height="32" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" focusable="false"><path d="M3 6.25C3 4.45 4.46 3 6.25 3h11.5C19.55 3 21 4.46 21 6.25v11.5c0 1.8-1.46 3.25-3.25 3.25H6.25A3.25 3.25 0 0 1 3 17.75V6.25ZM6.25 4.5c-.97 0-1.75.78-1.75 1.75v11.5c0 .97.78 1.75 1.75 1.75h11.5c.97 0 1.75-.78 1.75-1.75V6.25c0-.97-.78-1.75-1.75-1.75H6.25Z" fill="currentColor"></path></svg>一列
                </span>
            </button>
            <button class="lay_layout-tool" data-cols="2" title="添加两列容器">
                <span class="lay_layout-icon">
                    <svg class="icon_column" fill="currentColor" aria-hidden="true" width="32" height="32" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" focusable="false"><path d="M6.25 3A3.25 3.25 0 0 0 3 6.25v11.5C3 19.55 4.46 21 6.25 21h11.5c1.8 0 3.25-1.46 3.25-3.25V6.25C21 4.45 19.54 3 17.75 3H6.25ZM4.5 6.25c0-.97.78-1.75 1.75-1.75h5v15h-5c-.97 0-1.75-.78-1.75-1.75V6.25Zm8.25 13.25v-15h5c.97 0 1.75.78 1.75 1.75v11.5c0 .97-.78 1.75-1.75 1.75h-5Z" fill="currentColor"></path></svg>两列
                </span>
            </button>
            <button class="lay_layout-tool" data-cols="3" title="添加三列容器">
                <span class="lay_layout-icon">
                    <svg class="icon_column" fill="currentColor" aria-hidden="true" width="32" height="32" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" focusable="false"><path d="M3 6.25C3 4.45 4.46 3 6.25 3h11.5C19.55 3 21 4.46 21 6.25v11.5c0 1.8-1.46 3.25-3.25 3.25H6.25A3.25 3.25 0 0 1 3 17.75V6.25ZM6.25 4.5c-.97 0-1.75.78-1.75 1.75v11.5c0 .97.78 1.75 1.75 1.75H8.5v-15H6.25Zm3.75 0v15h4v-15h-4Zm7.75 15c.97 0 1.75-.78 1.75-1.75V6.25c0-.97-.78-1.75-1.75-1.75H15.5v15h2.25Z" fill="currentColor"></path></svg>三列
                </span>
            </button>
        `;

    
    _dragType = 0;
    _AddComponentInfo = {
        btn: null,
        timeHandler:-1,
    };
;


    //初始化右侧部件面板的部件拖拽事件
    InitComponentTemplateDrag(componentItems, componentPanel) {
        super.InitComponentTemplateDrag(componentItems, componentPanel);

        //初始化部件面板中的项目拖拽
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
            desc:"拖拽",
            icon: '<svg t="1733368031799" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2655" width="16" height="16"><path d="M357.48544884 324.86764122C314.84476303 324.86764122 280.25714134 288.94749854 280.25714134 244.56874062S314.84476303 164.38571167 357.48544884 164.38571167c42.69862197 0 77.28624367 35.92014336 77.28624366 80.24096511 0 44.26288627-34.58762167 80.18302896-77.28624366 80.18302894z m0 267.37332389C314.84476303 592.24096511 280.25714134 556.32082176 280.25714134 512s34.58762167-80.24096511 77.2283075-80.24096511c42.69862197 0 77.28624367 35.92014336 77.28624366 80.24096511S400.18407081 592.24096511 357.48544884 592.24096511z m309.02910232-267.43125939c-42.69862197 0-77.28624367-35.92014336-77.28624366-80.18302894C589.2283075 200.30585503 623.81592919 164.38571167 666.51455116 164.38571167 709.15523697 164.38571167 743.74285866 200.30585503 743.74285866 244.62667678c0 44.26288627-34.58762167 80.18302896-77.2283075 80.18302894z m0 267.43125939c-42.69862197 0-77.28624367-35.92014336-77.28624366-80.24096511s34.58762167-80.24096511 77.28624366-80.24096511C709.15523697 431.75903489 743.74285866 467.67917824 743.74285866 512s-34.58762167 80.24096511-77.2283075 80.24096511zM357.48544884 859.61428833C314.84476303 859.61428833 280.25714134 823.69414497 280.25714134 779.37332322c0-44.26288627 34.58762167-80.18302896 77.2283075-80.18302894 42.69862197 0 77.28624367 35.92014336 77.28624366 80.18302894C434.7716925 823.69414497 400.18407081 859.61428833 357.48544884 859.61428833z m309.02910232 0c-42.69862197 0-77.28624367-35.92014336-77.28624366-80.24096511 0-44.26288627 34.58762167-80.18302896 77.28624366-80.18302894 42.64068581 0 77.2283075 35.92014336 77.22830752 80.18302894C743.74285866 823.69414497 709.15523697 859.61428833 666.51455116 859.61428833z" p-id="2656" fill="currentColor"></path></svg>',            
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

    //初始化布局
    InitLayout() {
    }

    //定时移除添加组件按钮
    #timeRemoveAddComponent() {
        if (!this._AddComponentInfo.btn) return;

        this._AddComponentInfo.timeHandler = setTimeout(() => {
            this.#removeAddComponentBtn();
        }, 5000);
    }

    //初始化layout中元素相关事件
    EnterLayout(layoutArea, bottomArea) {
        super.EnterLayout(layoutArea, bottomArea);

        layoutArea.classList.add("lay_layout-flow");
        layoutArea.classList.add("lay_layout-flowedit");

        if (layoutArea.children.length <= 0) {
            //默认添加一个单列布局容器
            let component = this.#createDefaultRowContainer();
            if (component) layoutArea.appendChild(component);
        }

        EventHelper.Bind(layoutArea, 'dragover', (e) => {
            this.#layoutDragOverHandle(e);
        });
        EventHelper.Bind(layoutArea, 'drop', (e) => {
            this.#layoutDropHandle(e);
        });

        EventHelper.Bind(layoutArea, 'mousemove', (e) => {
            let componentWrapper = e.target.closest(".lay_draggable-component-wrapper");
            let layColumn = e.target.closest(".lay_column");

            //没有容器被选中，则直接退出
            if (!layColumn) return;

            if (this._AddComponentInfo.timeHandler >= 0) {
                clearTimeout(this._AddComponentInfo.timeHandler);
            }

            if (componentWrapper) {
                if (componentWrapper.contains(layColumn)) {
                    //选择了容器组件中的列,则需要将componentWrapper设置为null;
                    componentWrapper = null;
                }
            }

            if (componentWrapper) {
                if (this._AddComponentInfo.btn && Array.from(componentWrapper.children).find((x) => x.matches(".lay_layout-add-component")) == this._AddComponentInfo.btn ) {
                    this.#timeRemoveAddComponent();
                    return;
                }
            }
            else {
                if (this._AddComponentInfo.btn && Array.from(layColumn.children).find((x) => x.matches(".lay_layout-add-component")) == this._AddComponentInfo.btn) {
                    this.#timeRemoveAddComponent();
                    return;
                }
            } 


            if (this._AddComponentInfo.btn) {
                EventHelper.UnBind(this._AddComponentInfo.btn);
                this._AddComponentInfo.btn.remove();
            }

            this._AddComponentInfo.btn = document.createElement("button");
            this._AddComponentInfo.btn.classList.add("lay_layout-add-component");
            this._AddComponentInfo.btn.innerHTML = `<svg class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="4987"><path d="M423.7824 76.8a142.4384 142.4384 0 0 0-142.4896 142.4384l0.512 10.8544a143.36 143.36 0 0 0 3.4304 21.1456l0.2048 0.8192H152.6272A76.4928 76.4928 0 0 0 76.8 328.5504v170.0352a25.6 25.6 0 0 0 35.2256 23.7568l3.7376-1.8944a86.016 86.016 0 0 1 45.0048-12.5952 91.2896 91.2896 0 1 1 0.0512 182.4768c-12.7488 0.0512-25.2928-2.7136-36.7104-8.0896l-8.3456-4.5056a25.6 25.6 0 0 0-38.9632 21.8624v175.2576a71.168 71.168 0 0 0 71.168 71.168h550.9632c18.7392 0.256 37.0688-7.1168 50.6368-20.48l4.7616-5.2224a71.168 71.168 0 0 0 16.384-45.4656v-137.472l9.8304 2.0992a142.4384 142.4384 0 1 0 22.7328-282.8288l-10.752 0.512-10.5472 1.28-11.264 2.304V323.2768a71.168 71.168 0 0 0-21.1456-50.688l-5.3248-4.7104a71.168 71.168 0 0 0-45.568-15.7696l-136.6528-0.0512 0.1536-0.512a137.216 137.216 0 0 0 4.0448-32.1536A142.4896 142.4896 0 0 0 423.7824 76.8z m0 51.2c50.3808 0 91.2384 40.8576 91.2384 91.2384-0.1024 15.7696-4.608 31.3856-13.056 44.9024a25.6 25.6 0 0 0 21.7088 39.168h175.2576a19.968 19.968 0 0 1 20.5824 19.968v175.2576a25.6 25.6 0 0 0 38.656 22.016 91.2384 91.2384 0 1 1 0 156.9792 25.6 25.6 0 0 0-38.656 22.016v175.2576a19.968 19.968 0 0 1-20.224 19.968H147.968a19.968 19.968 0 0 1-14.1312-5.8368l-2.4576-3.072a19.968 19.968 0 0 1-3.3792-11.0592v-137.2672l0.768 0.256a142.4384 142.4384 0 1 0 32.0512-281.1904l-10.752 0.4096c-4.8128 0.3584-9.5744 0.9728-14.2848 1.8432l-7.7824 1.6384V328.4992c0-13.824 11.1104-25.088 24.9344-25.1904h170.3424a25.6 25.6 0 0 0 22.016-38.7072 91.2384 91.2384 0 0 1-12.8-45.568c0-50.176 40.8576-91.0336 91.2896-91.0336z" p-id="4988" fill="currentColor"></path></svg>`;

            EventHelper.Bind(this._AddComponentInfo.btn, 'click', async (e) => {
                let componentInfo = await this.Designer.SelectComponent();
                if (!componentInfo) return;

                const newComponent = this.Designer.CreateComponent(componentInfo.componentType, componentInfo.componentKind, componentInfo.componentLabel);

                //插入组件
                if (componentWrapper) {
                    layColumn.insertBefore(newComponent, componentWrapper.nextSibling);
                }
                else {
                    layColumn.appendChild(newComponent);
                }
            }); 

            if (componentWrapper) {
                componentWrapper.appendChild(this._AddComponentInfo.btn);
            }
            else {
                layColumn.appendChild(this._AddComponentInfo.btn);
            }

            this.#timeRemoveAddComponent();
        });

        //绑定布局底部按钮
        const bottomButtons = document.createElement('div');
        bottomButtons.classList.add("lay_layout-tools-inner");
        bottomButtons.innerHTML = this.LAYOUT_TOOLBAR;

        bottomArea.appendChild(bottomButtons);

        //初始化布局容器底部按钮事件
        EventHelper.Bind(bottomButtons, "click", (e) => {
            e.stopPropagation();

            const button = e.target.closest('.lay_layout-tool');

            if (button) {
                const colCount = Number(button.dataset.cols);
                let component = this.#createLayoutRowContainer(colCount);
                if (component) this.LayoutArea.appendChild(component);
            }
        });

        const layouts = layoutArea.querySelectorAll(".lay_layout-row-container");
        layouts.forEach(layout => {
            //创建容器辅助工具栏
            const columnsWrapper = layout.querySelector(".lay_layout-row-wrapper");

            this.#createColumnContainerHelper(layout, columnsWrapper);

        });

        //初始化resizer事件
        const resizers = layoutArea.querySelectorAll(".lay_column-resizer");
        resizers.forEach(resizer => {
            this.#initializeResizer(resizer);
        });


        //初始化容器列事件
        const layColumns = layoutArea.querySelectorAll(".lay_column");
        layColumns.forEach(column => {
            this.#initializeColumnDragEvents(column);
        });


        //绑定布局的click点击事件
        EventHelper.Bind(layoutArea, 'click', (e) => {
            this.Designer.ActiveElement = null;
            this.Designer.ResetLayoutContainerActiveState();

            // 移除所有容器中的选中状态
            this.#clearSelectedColumn();
        });


    }


    #layoutDragOverHandle(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';

        const draggingLayout = document.querySelector('.lay_layout-dragging');
        const draggingComponent = document.querySelector('.lay_draggable-component-wrapper.lay_dragging');

        if (draggingLayout) {
            // 处理布局容器的拖拽
            const layouts = Array.from(document.querySelectorAll('.lay_layout-row-container:not(.lay_layout-dragging)'));
            let targetLayout = null;
            let minDistance = Infinity;

            layouts.forEach(layout => {
                if (!layout.closest(".fix-row")) {
                    const rect = layout.getBoundingClientRect();
                    const distance = Math.abs(rect.top + rect.height / 2 - e.clientY);
                    if (distance < minDistance) {
                        minDistance = distance;
                        targetLayout = layout;
                    }
                }
            });

            this.#removeDropMarkers();

            if (targetLayout) {
                const rect = targetLayout.getBoundingClientRect();
                const middle = rect.top + rect.height / 2;
                this.#addDropMarker(targetLayout, e.clientY < middle ? 'before' : 'after');
            }
        } else if (draggingComponent) {
            // 处理组件的拖拽
            const column = e.target.closest('.lay_column');
            if (column) {
                // 移除所有列的拖拽目标状态
                document.querySelectorAll('.lay_column').forEach(col => {
                    col.classList.remove('lay_drag-target');
                });

                // 为当前列添加拖拽目标状态
                column.classList.add('lay_drag-target');
            }
        }
        else {
            //超出容器范围时，清除拖拽状态
            this.#clearDragState();
        }
    }

    #layoutDropHandle(e) {
        e.preventDefault();
        e.stopPropagation();

        const draggingLayout = document.querySelector('.lay_layout-dragging');

        // 移除所有拖拽目标状态
        document.querySelectorAll('.lay_column').forEach(col => {
            col.classList.remove('lay_drag-target');
        });

        if (draggingLayout) {
            // 处理布局容器的放置
            const dropMarker = document.querySelector('.lay_drop-marker');
            if (!dropMarker) {
                this.#removeDropMarkers();
                return;
            }

            const markerRect = dropMarker.getBoundingClientRect();
            const layouts = Array.from(document.querySelectorAll('.lay_layout-row-container:not(.lay_layout-dragging)'));

            const targetLayout = layouts.find(layout => {
                const rect = layout.getBoundingClientRect();
                return Math.abs(rect.top - markerRect.top) < 10 ||
                    Math.abs(rect.bottom - markerRect.top) < 10;
            });

            if (targetLayout) {
                const rect = targetLayout.getBoundingClientRect();
                if (markerRect.top < rect.top + rect.height / 2) {
                    targetLayout.parentElement.insertBefore(draggingLayout, targetLayout);
                } else {
                    targetLayout.parentElement.insertBefore(draggingLayout, targetLayout.nextSibling);
                }
            } else {                
                //this.LayoutArea.appendChild(draggingLayout);
            }

            draggingLayout.classList.remove('lay_layout-dragging');
            draggingLayout.style.opacity = '1';
        }

        // 清理状态
        this.#removeDropMarkers();

        document.querySelectorAll('.lay_drag-over').forEach(el => {
            el.classList.remove('lay_drag-over');
        });
    }

    #addDropMarker(element, position) {
        this.#removeDropMarkers(); // 先移除已存在的标记

        const marker = document.createElement('div');
        marker.className = 'lay_drop-marker';

        // 计算标记的位置
        const rect = element.getBoundingClientRect();
        marker.style.position = 'fixed';
        marker.style.width = rect.width + 'px';
        marker.style.left = rect.left + 'px';

        // 根据位置确定 top 值
        if (position === 'before') {
            marker.style.top = rect.top + 'px';
        } else {
            marker.style.top = rect.bottom + 'px';
        }

        // 将标记添加到 body 而不是容器内
        document.body.appendChild(marker);
    }

    #removeDropMarkers() {
        document.querySelectorAll('.lay_drop-marker').forEach(marker => {
            document.body.removeChild(marker);
        });
    }



    //清理拖拽相关状态
    #clearDragState() {
        this.LayoutArea.querySelector(".lay_drag-target")?.classList.remove('lay_drag-target');
    }

    //清除选中列状态
    #clearSelectedColumn() {
        this.LayoutArea.querySelector(".lay_column-selected")?.classList.remove('lay_column-selected'); 
    }

    #componentTemplateDragStart(e) {
        e.stopPropagation();

        this.#removeAddComponentBtn();

        this._dragType = 2;//组件模板的拖拽类型

        this.#clearSelectedColumn();

        e.dataTransfer.setData('type', e.target.dataset.type);
        e.dataTransfer.setData('kind', e.target.dataset.kind);
        e.dataTransfer.setData('label', e.target.dataset.label);

        e.dataTransfer.setData('source', 'panel');
        e.dataTransfer.effectAllowed = 'copy';
    }


    //创建布局容器的辅助工具栏
    #createColumnContainerHelper(layout, columnsWrapper) {
        // 创建浮动工具栏
        const isFixedContainer = layout.classList.contains('fix-row');//是否固定类型的布局容器，如页卡中的布局
        if (isFixedContainer) return;

        const columnCount = layout.querySelectorAll(".lay_column");
        const tools = document.createElement('div');

        tools.className = 'lay_column-tools';

        tools.innerHTML = `
            <button class="lay_drag-handle" title="拖动排序"><svg t="1733368031799" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2655" width="16" height="16"><path d="M357.48544884 324.86764122C314.84476303 324.86764122 280.25714134 288.94749854 280.25714134 244.56874062S314.84476303 164.38571167 357.48544884 164.38571167c42.69862197 0 77.28624367 35.92014336 77.28624366 80.24096511 0 44.26288627-34.58762167 80.18302896-77.28624366 80.18302894z m0 267.37332389C314.84476303 592.24096511 280.25714134 556.32082176 280.25714134 512s34.58762167-80.24096511 77.2283075-80.24096511c42.69862197 0 77.28624367 35.92014336 77.28624366 80.24096511S400.18407081 592.24096511 357.48544884 592.24096511z m309.02910232-267.43125939c-42.69862197 0-77.28624367-35.92014336-77.28624366-80.18302894C589.2283075 200.30585503 623.81592919 164.38571167 666.51455116 164.38571167 709.15523697 164.38571167 743.74285866 200.30585503 743.74285866 244.62667678c0 44.26288627-34.58762167 80.18302896-77.2283075 80.18302894z m0 267.43125939c-42.69862197 0-77.28624367-35.92014336-77.28624366-80.24096511s34.58762167-80.24096511 77.28624366-80.24096511C709.15523697 431.75903489 743.74285866 467.67917824 743.74285866 512s-34.58762167 80.24096511-77.2283075 80.24096511zM357.48544884 859.61428833C314.84476303 859.61428833 280.25714134 823.69414497 280.25714134 779.37332322c0-44.26288627 34.58762167-80.18302896 77.2283075-80.18302894 42.69862197 0 77.28624367 35.92014336 77.28624366 80.18302894C434.7716925 823.69414497 400.18407081 859.61428833 357.48544884 859.61428833z m309.02910232 0c-42.69862197 0-77.28624367-35.92014336-77.28624366-80.24096511 0-44.26288627 34.58762167-80.18302896 77.28624366-80.18302894 42.64068581 0 77.2283075 35.92014336 77.22830752 80.18302894C743.74285866 823.69414497 709.15523697 859.61428833 666.51455116 859.61428833z" p-id="2656" fill="currentColor"></path></svg></button>
            <button class="lay_add-column" ${columnCount >= 6 ? 'disabled' : ''} title="添加列"><svg class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="1866" width="14" height="14"><path d="M456.411429 78.994286v866.011428A78.994286 78.994286 0 0 1 377.417143 1024H78.994286A78.994286 78.994286 0 0 1 0 945.005714V78.994286C0 35.401143 35.401143 0 78.994286 0h298.422857c43.593143 0 78.994286 35.401143 78.994286 78.994286z" fill="currentColor" p-id="1867"></path><path d="M456.411429 945.005714A78.994286 78.994286 0 0 1 377.417143 1024H78.994286A78.994286 78.994286 0 0 1 0 945.005714V78.994286C0 35.401143 35.401143 0 78.994286 0h298.422857c43.593143 0 78.994286 35.401143 78.994286 78.994286v866.011428z m-78.994286 0V78.994286H78.994286v866.011428h298.422857z" fill="currentColor" p-id="1868"></path><path d="M950.857143 697.563429a39.497143 39.497143 0 1 1 0 78.994285H642.486857a39.497143 39.497143 0 1 1 0-78.994285H950.857143z" fill="currentColor" p-id="1869"></path><path d="M794.624 540.013714a39.497143 39.497143 0 0 1 39.497143 39.497143v347.940572a39.497143 39.497143 0 0 1-78.994286 0V579.510857a39.497143 39.497143 0 0 1 39.497143-39.497143z" fill="currentColor" p-id="1870"></path></svg></button>
            <button class="lay_delete-column" title="删除列"><svg class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="4430" width="14" height="14"><path d="M857.04704 809.31328l-730.368-486.912-5.12-4.096a36.54144 36.54144 0 0 1-3.1744-49.3568 36.49536 36.49536 0 0 1 48.896-7.3728l162.6112 108.3904v-222.1568c0-58.112 43.5712-106.1888 99.6864-111.3088l10.0352-0.512h146.2784c57.3952 0 104.2432 44.9024 109.2608 101.6832l0.4608 10.1376v466.0224l202.0352 134.5536 5.12 4.1984c12.6464 12.288 14.7456 31.8976 4.9664 46.592-11.2128 16.7936-33.8944 21.3504-50.688 10.1376z m-234.5984-244.224v-417.3312c0-19.1488-13.1584-34.816-30.0544-38.0416l-6.5536-0.6656h-146.3296c-17.664 0-32.768 13.5168-35.8912 31.6928l-0.5632 7.0144v270.8992l219.392 146.2784z m-292.0448 322.6624l-0.512-10.5984v-292.608a36.50048 36.50048 0 0 1 33.28-36.4544c18.8416-1.7408 35.8912 11.264 39.2704 29.9008l0.6144 6.5536v292.608a36.46464 36.46464 0 0 0 29.952 35.9424l6.6048 0.6144h146.2784a36.608 36.608 0 0 0 35.9936-30.0032l0.5632-6.5536v-109.7216c0-18.944 14.3872-34.816 33.28-36.5056 18.8416-1.6896 35.8912 11.264 39.2704 29.9008l0.6144 6.6048v109.7216c0 56.4736-42.9568 103.7312-99.1744 109.1584l-10.5472 0.512h-146.2784c-56.4736 0-103.7312-42.8544-109.2096-99.072z" p-id="4431" fill="currentColor"></path></svg></button>
        `;
        layout.appendChild(tools);


        //添加布局顶部按钮区域
        const editLayoutTopPanel = document.createElement('div');
        editLayoutTopPanel.className = 'lay_layout-top-tools';

        const toolsAddLayout_top = document.createElement('button');
        toolsAddLayout_top.className = 'lay_layout-popup-item lay_add-layout-top';
        toolsAddLayout_top.innerHTML = '<svg t="1732938774181" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="12623" width="20" height="20"><path d="M884.992 779.989333H164.992a8.021333 8.021333 0 0 0-7.978667 8.021334v59.989333c0 4.394667 3.584 7.978667 7.978667 7.978667h720a8.021333 8.021333 0 0 0 8.021333-7.978667v-59.989333a8.021333 8.021333 0 0 0-8.021333-8.021334zM400 325.674667h73.898667v338.346666c0 4.352 3.584 7.978667 8.021333 7.978667H541.866667a8.021333 8.021333 0 0 0 7.978666-8.021333V325.674667h74.112c6.698667 0 10.410667-7.68 6.314667-12.885334l-112-141.781333a7.978667 7.978667 0 0 0-12.629333 0l-112 141.653333a8.021333 8.021333 0 0 0 6.314666 13.013334z" fill="currentColor" p-id="12624"></path></svg>';

        editLayoutTopPanel.appendChild(toolsAddLayout_top);

        layout.appendChild(editLayoutTopPanel);


        //添加布局底部按钮区域
        const editLayoutBottomPanel = document.createElement('div');
        editLayoutBottomPanel.className = 'lay_layout-bottom-tools';

        const toolsAddLayout_Bottom = document.createElement('button');
        toolsAddLayout_Bottom.className = 'lay_layout-popup-item lay_add-layout-bottom';
        toolsAddLayout_Bottom.innerHTML = '<svg t="1732938774181" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="12623" width="20" height="20"><path d="M884.992 779.989333H164.992a8.021333 8.021333 0 0 0-7.978667 8.021334v59.989333c0 4.394667 3.584 7.978667 7.978667 7.978667h720a8.021333 8.021333 0 0 0 8.021333-7.978667v-59.989333a8.021333 8.021333 0 0 0-8.021333-8.021334zM400 325.674667h73.898667v338.346666c0 4.352 3.584 7.978667 8.021333 7.978667H541.866667a8.021333 8.021333 0 0 0 7.978666-8.021333V325.674667h74.112c6.698667 0 10.410667-7.68 6.314667-12.885334l-112-141.781333a7.978667 7.978667 0 0 0-12.629333 0l-112 141.653333a8.021333 8.021333 0 0 0 6.314666 13.013334z" fill="currentColor" p-id="12624"></path></svg>';

        editLayoutBottomPanel.appendChild(toolsAddLayout_Bottom);

        layout.appendChild(editLayoutBottomPanel);


        this.#initializeLayoutRowContainerEvents(layout, columnsWrapper);
    }

    //创建默认单行容器
    #createDefaultRowContainer() {
        const container = document.createElement('div');
        container.className = 'lay_layout-row-container';

        // 创建列容器
        const columnsWrapper = document.createElement('div');
        columnsWrapper.className = 'lay_layout-row-wrapper';

        const column = document.createElement('div');
        column.className = 'lay_column lay_droppable lay_column-padding';
        column.setAttribute('data-width-ratio', '1');
        column.setAttribute('data-column-index', 0);

        // 设置初始宽度
        column.style.width = '100%';
        column.style.flex = '0 0 auto';

        //创建宽度调整手柄
        const resizer = document.createElement('div');
        resizer.className = 'lay_column-resizer';
        column.appendChild(resizer);

        columnsWrapper.appendChild(column);

        container.appendChild(columnsWrapper);

        return container;
    }

    #createLayoutRowContainer(columnCount) {                 
        //布局容器 承载 布局辅助工具面板+容器列
        const container = document.createElement('div');
        container.className = 'lay_layout-row-container';

        // 创建列容器
        const columnsWrapper = document.createElement('div');
         columnsWrapper.className = 'lay_layout-row-wrapper';

        // 创建列
        for (let i = 0; i < columnCount; i++) {
            this.#createColumnItem(columnsWrapper, null, i, `${100 / columnCount}%`);
        }

        container.appendChild(columnsWrapper);

        //创建容器辅助工具栏
        this.#createColumnContainerHelper(container, columnsWrapper);

        return container;
    }

    //创建容器列
    #createColumnItem(columnsWrapper, insertPosColumn, index, defWidth) {
        const column = document.createElement('div');
        column.className = 'lay_column lay_droppable lay_column-padding';
        column.setAttribute('data-width-ratio', '1');
        column.setAttribute('data-column-index', index);

        // 设置初始宽度
        column.style.width = defWidth;
        column.style.flex = '0 0 auto';

        //创建宽度调整手柄
        const resizer = document.createElement('div');
        resizer.className = 'lay_column-resizer';
        column.appendChild(resizer);
        this.#initializeResizer(resizer, column);

        // 初始化列的拖拽事件
        this.#initializeColumnDragEvents(column);

        if (insertPosColumn) {
            columnsWrapper.insertBefore(column, insertPosColumn.nextSibling);
        }
        else {
            columnsWrapper.appendChild(column);
        }

        return column;
    }

    //初始化列宽度调整手柄事件
    #initializeResizer(resizer) {
        let column = resizer.parentElement;
        let startX, startWidth, nextColumn, nextColumnStartWidth;

        EventHelper.Bind(resizer,'mousedown', (e) => {
            e.preventDefault();
            startX = e.clientX;
            nextColumn = column.nextElementSibling;
            startWidth = column.offsetWidth;
            nextColumnStartWidth = nextColumn.offsetWidth;

            // 添加拖动时的视觉反馈
            resizer.classList.add('resizing');
            document.body.style.cursor = 'col-resize';

            document.addEventListener('mousemove', resize);
            document.addEventListener('mouseup', stopResize);
        });

        //宽度调整时的移动事件
        function resize(e) {
            const dx = e.clientX - startX;
            const containerWidth = column.parentElement.offsetWidth;
            const newWidth = startWidth + dx;
            const newNextWidth = nextColumnStartWidth - dx;

            const curPercent = (Number(column.style.width.replace('%', '')) + Number(nextColumn.style.width.replace("%", ""))) / 100;

            // 修改这里：设置最小宽度限制为10%
            const minWidth = containerWidth * 0.1;

            if (newWidth >= minWidth && newNextWidth >= minWidth) {
                // 计算新的百分比宽度
                const newWidthPercent = (newWidth / containerWidth) * 100;
                const newNextWidthPercent = (curPercent - (newWidth / containerWidth)) * 100;

                column.style.width = `${newWidthPercent}%`;
                column.style.flex = '0 0 auto';
                nextColumn.style.width = `${newNextWidthPercent}%`;
                nextColumn.style.flex = '0 0 auto';
            }
        }

        //停止宽度调整
        function stopResize() {
            resizer.classList.remove('resizing');
            document.body.style.cursor = '';

            document.removeEventListener('mousemove', resize);
            document.removeEventListener('mouseup', stopResize);
        }
    }

    //初始化容器列相关事件
    #initializeLayoutRowContainerEvents(container, columnsWrapper) {
        const tools = container.querySelector('.lay_column-tools');
        const dragHandle = tools.querySelector('.lay_drag-handle');
        const addButton = tools.querySelector('.lay_add-column');
        const deleteButton = tools.querySelector('.lay_delete-column');

        const topAddLayoutBtn = container.querySelector('.lay_add-layout-top');
        const bottomAddLayoutBtn = container.querySelector('.lay_add-layout-bottom');

        // 绑定拖拽布局容器的处理事件
        if (dragHandle) {
            this.#initializeLayoutDrag(container, dragHandle);
        }

        // 修改列的点击事件
        EventHelper.Bind(columnsWrapper, 'click', (e) => {
            e.stopPropagation();

            const column = e.target.closest('.lay_column');
            if (column) {
                //查找e.srcElement的父元素是否包含lay_editable-component

                if (!this.Designer.IsEditableComponent(e.srcElement)) {
                    //关闭组件的编辑状态
                    this.Designer.ActiveElement = null;
                    this.Designer.ResetLayoutContainerActiveState();
                }

                // 移除所有容器中的选中状态
                document.querySelectorAll('.lay_column').forEach(col => {
                    col.classList.remove('lay_column-selected');
                });

                // 添加当前列的选中状态
                column.classList.add('lay_column-selected');
            }
        });

        // 绑定添加列的按钮处理
        if (addButton) {
            EventHelper.Bind(addButton, 'click', (e) => {
                e.stopPropagation();

                const currentCount = columnsWrapper.querySelectorAll('.lay_column').length;
                if (currentCount < this.MAXCOLS) {
                    const selectedColumn = columnsWrapper.querySelector('.lay_column.lay_column-selected');
                    this.#updateColumnsWithAdd(columnsWrapper, selectedColumn);
                    // 更新按钮状态
                    addButton.disabled = currentCount + 1 >= this.MAXCOLS;
                }
            });
        }

        // 绑定删除列的按钮处理
        if (deleteButton) {
            EventHelper.Bind(deleteButton, 'click', (e) => {
                e.stopPropagation();

                const selectedColumn = columnsWrapper.querySelector('.lay_column.lay_column-selected');
                if (selectedColumn) {
                    const currentCount = columnsWrapper.querySelectorAll('.lay_column').length;
                    if (currentCount === 1) {
                        // 如果是最后一列，删除整个容器
                        this.#deleteLayoutContainer(container);
                    } else {
                        this.#updateColumnsWithDelete(columnsWrapper, selectedColumn);
                        // 更新按钮状态
                        addButton.disabled = false;
                    }
                }
                else {
                    this.#deleteLayoutContainer(container);
                }
            });
        }

        //在布局前方增加布局容器
        if (topAddLayoutBtn) {
            EventHelper.Bind(topAddLayoutBtn, 'click', (e) => {
                e.stopPropagation();

                //默认添加一个单列布局容器
                let layout = this.#createLayoutRowContainer(1);
                //在LayoutArea中插入新的layout到container的前面
                if (layout) this.LayoutArea.insertBefore(layout, container);
            });
        }

        //在布局后方增加布局容器
        if (bottomAddLayoutBtn) {
            EventHelper.Bind(bottomAddLayoutBtn, 'click', (e) => {
                e.stopPropagation();

                //默认添加一个单列布局容器
                let layout = this.#createLayoutRowContainer(1);
                //在LayoutArea中插入新的layout到container的后面
                if (layout) this.LayoutArea.insertBefore(layout, container.nextElementSibling);
                //if (layout) this.LayoutArea.insertBefore(layout);
            });
        }
    }

    //移除布局容器
    #deleteLayoutContainer(container) {
        let componentWrappers = this.Designer.GetComponentWrapper(container);
        //判断是否有部件，如果有部件 ,则不允许删除
        if (componentWrappers?.length > 0) {
            //弹出确认提示框,当选择否是，退出
            if (!confirm("当前容器内存在部件，确认移除当前容器吗？")) {
                return;
            }

            //执行组件移除处理
            for (let componentWrapper of componentWrappers) {
                this.Designer.RemoveComponent(componentWrapper);
            }
        }

        


        //释放容器相关事件
        this.#disposeLayoutContainer(container);
        EventHelper.UnBind(container);


        container.remove();
    }
    
    //更新添加后的列容器
    #updateColumnsWithAdd(columnsWrapper, selectColumn) {
        let newColumn = this.#createColumnItem(columnsWrapper, selectColumn, -1, '');

        const currentCols = columnsWrapper.querySelectorAll('.lay_column');
        const defWidth = `${100 / currentCols.length}%`;

        //配置宽度及选中
        for (let i = 0; i < currentCols.length; i++) {
            const colItem = currentCols[i];

            colItem.style.width = defWidth;
            colItem.setAttribute('data-column-index', i);

            if (colItem == newColumn) {
                colItem.classList.add("lay_column-selected");
            }
            else {
                colItem.classList.remove("lay_column-selected");
            }
        }

    }

    //更新删除后的列容器
    #updateColumnsWithDelete(columnsWrapper, removeColumn) {        
        if (!removeColumn) return;

        //如果有部件时，则不能删除
        if (removeColumn.querySelectorAll(".lay_editable-component")?.length > 0) {
            //弹出确认提示框,当选择否是，退出
            if (!confirm("当前容器内存在部件，确认移除当前容器吗？")) {
                return;
            }
        }

        //获取removecolumn的相邻列元素
        const nextColumn = removeColumn.nextElementSibling;
        const prevColumn = removeColumn.previousElementSibling;

        const selColumn = nextColumn ?? prevColumn;

        this.#disposeColumnItem(removeColumn);
        EventHelper.UnBind(removeColumn);

        //从columnswrapper中移除removecolumn元素
        removeColumn.remove();

        const currentCols = columnsWrapper.querySelectorAll('.lay_column');
        const defWidth = `${100 / currentCols.length}%`;

        //配置宽度及选中
        for (let i = 0; i < currentCols.length; i++) {
            const colItem = currentCols[i];

            colItem.style.width = defWidth;
            colItem.setAttribute('data-column-index', i);

            if (colItem == selColumn) {
                colItem.classList.add("lay_column-selected");
            }
            else {
                colItem.classList.remove("lay_column-selected");
            }
        }
    }

    //初始化布局容器拖拽
    #initializeLayoutDrag(container, dragHandle) {
        EventHelper.Bind(dragHandle,'mousedown', (e) => {
            e.stopPropagation();
            container.draggable = true;
        });

        EventHelper.Bind(container,'dragstart', (e) => {
            e.stopPropagation();

            this.#removeAddComponentBtn();

            this._dragType = 1;//布局容器的拖拽
            container.classList.add('lay_layout-dragging');

            e.dataTransfer.setData('text/plain', 'layout');
            e.dataTransfer.setData('source', 'layout');
            e.dataTransfer.effectAllowed = 'move';

            this.#clearSelectedColumn();

            // 设置拖拽时的透明度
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


    // 修改 initializeColumnDragEvents 函数中的相关部分
    #initializeColumnDragEvents(column) {
        EventHelper.Bind(column, 'dragover',(e) => {
            if (this._dragType < 2) return;

            e.preventDefault();
            e.stopPropagation();
                                    
            const draggingWrapper = document.querySelector('.lay_draggable-component-wrapper.lay_dragging');
            const source = e.dataTransfer.getData('source');

            // 移除其他列的拖拽目标状态
            document.querySelectorAll('.lay_column').forEach(col => {
                col.classList.remove('lay_drag-target');
            });

            // 添加当前列的拖拽目标状态
            column.classList.add('lay_drag-target');

            // 只有在拖动现有组件时才处理排序
            if (draggingWrapper) {
                // 获取当前列中的所有组件
                const components = [...column.querySelectorAll('.lay_draggable-component-wrapper:not(.lay_dragging)')];

                // 找到鼠标位置后的最近组件
                const afterElement = components.reduce((closest, child) => {
                    const box = child.getBoundingClientRect();
                    const offset = e.clientY - box.top - box.height;// / 2;

                    if (offset < 0 && offset > closest.offset) {
                        return { offset: offset, element: child };
                    } else {
                        return closest;
                    }
                }, { offset: Number.NEGATIVE_INFINITY }).element;

                // 移动组件到新位置
                if (afterElement && !draggingWrapper.contains(afterElement) && afterElement.parentElement == column) {
                    //if (draggingWrapper.parentElement != column && !draggingWrapper.contains(column) && column.contains(afterElement)) {
                    if (!draggingWrapper.contains(column) && column.contains(afterElement)) {
                        let boundRect = afterElement.getBoundingClientRect();
                        let cy = e.clientY;

                        //console.log(cy + " -- " + (boundRect.top + boundRect.height / 2));

                        //计算鼠标位置基于afterElement组件的位置
                        if (cy > (boundRect.top + boundRect.height / 2)) {
                            column.insertBefore(draggingWrapper, afterElement.nextSibling);
                        }
                        else {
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

        EventHelper.Bind(column,  'drop', (e) => {
            if (this._dragType < 2) return;

            e.preventDefault();
            e.stopPropagation();

            const componentType = e.dataTransfer.getData('type');
            const componentKind = e.dataTransfer.getData('kind');
            const componentLabel = e.dataTransfer.getData('label');
            const source = e.dataTransfer.getData('source');

            const draggingWrapper = document.querySelector('.lay_draggable-component-wrapper.lay_dragging');

            column.classList.remove('lay_drag-target');

            if (source === 'panel') {
                // 从组件面板拖入新组件
                const componentWrapper = this.Designer.CreateComponent(componentType, componentKind, componentLabel);

                column.appendChild(componentWrapper);

            } else if (draggingWrapper) {
                // 组件已经在正确的位置，只需要移除拖拽状态
                draggingWrapper.classList.remove('lay_dragging');
            }
        });
    }



    //初始化组件包装器事件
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

            //const componentType = getComponentType(component);
            //e.dataTransfer.setData('text/plain', componentType);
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

    //释放列容器
    #disposeColumnItem(container) {
        const curContainer = container ?? this.LayoutArea;

        curContainer.querySelectorAll(".lay_column")?.forEach((item) => {
            EventHelper.UnBind(item);
        });

        //清除容器列中的resizer相关事件
        curContainer.querySelectorAll(".lay_column-resizer")?.forEach((item) => {
            EventHelper.UnBind(item);
        });

        const componentWrappers = container.querySelectorAll('.lay_draggable-component-wrapper');
        for (let item of componentWrappers) {            
            this.DisposeComponentWrapper(item, this.Designer?.GetComponentToolBar(item));
        }
    }

    //释放布局容器
    #disposeLayoutContainer(container) {
        const curContainer = container ?? this.LayoutArea;

        //清除容器中的辅助按钮
        curContainer.querySelectorAll(".lay_column-tools")?.forEach((item) => {
            item.querySelectorAll("button").forEach((btn) => {
                EventHelper.UnBind(btn);
            });
        });

        //清除容器中的布局辅助按钮
        curContainer.querySelectorAll(".lay_layout-popup-item")?.forEach((item) => {
            EventHelper.UnBind(item);
        });

        //清除column-wrapper的相关处理事件
        curContainer.querySelectorAll(".lay_layout-row-wrapper")?.forEach((item) => {
            EventHelper.UnBind(item);
        });

        this.#disposeColumnItem(curContainer);
    }


    //清理设计态元素
    #clearDesignElements(curLayout) {
        //清除容器中的辅助按钮
        curLayout.querySelectorAll(".lay_column-tools")?.forEach((item) => {
            item.remove();
        });
        //清理布局顶部的辅助工具按钮
        curLayout.querySelectorAll(".lay_layout-top-tools")?.forEach((item) => {
            item.remove();
        });
        //清理布局底部的辅助工具按钮
        curLayout.querySelectorAll(".lay_layout-bottom-tools")?.forEach((item) => {
            item.remove();
        });

        //移除选中状态
        curLayout.querySelector(".lay_column-selected")?.classList.remove("lay_column-selected");

        //移除拖拽状态
        curLayout.querySelectorAll(".lay_drag-target")?.forEach((item) => {
            item.classList.remove("lay_drag-target");
        });

        //移除添加组件按钮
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


    //清除布局容器
    ClearLayout(layoutArea) {
        super.ClearLayout(layoutArea);

        //需要先释放容器最后才能删除元素
        this.#disposeLayoutContainer(layoutArea);

        this.#clearDesignElements(layoutArea);

        this.#removeAddComponentBtn();

        this.LayoutArea.innerHTML = "";
    }


    //格式化布局的HTML格式
    FormatLayoutHtml(layoutArea) {
        super.FormatLayoutHtml(layoutArea);

        layoutArea.classList.remove("lay_layout-flowedit");

        //清理设计态的辅助元素
        this.#clearDesignElements(layoutArea);
    }


    //退出设计时，布局区域的资源需要释放处理
    QuitLayout(layoutArea, bottomArea) {
        super.QuitLayout(layoutArea, bottomArea);

        layoutArea.classList.remove("lay_layout-flowedit");

        if (bottomArea) {
            //清除布局下方的辅助工具栏事件
            EventHelper.UnBind(bottomArea);
            //清除容器辅助工具栏
            bottomArea.remove();
        }

        this.#removeAddComponentBtn();

        this.#disposeLayoutContainer(layoutArea);

        EventHelper.UnBind(layoutArea);

        //清理设计态元素
        this.#clearDesignElements(layoutArea);
    }

    //获取组件所在容器
    GetComponentContainer(ele) {
        return ele.closest(".lay_layout-row-container");
    }

}