import { Dependency } from "/runtime/utils/dependency.js?v=[import-ver]";
import { LayoutRegister } from "/runtime/layout/layoutinfo.js?v=[import-ver]";

//用于布局创建
class LayoutFactory {
    static _layoutInfos = new Map();

    //布局列表
    static get LayoutList() {
        return LayoutFactory._layoutInfos.values();
    }

    //注册布局信息
    static Register(layoutInfos) {
        for (let item of layoutInfos) {
            if (!LayoutFactory._layoutInfos.has(item.name)) {
                LayoutFactory._layoutInfos.set(item.name, item);
            }
        }
    }

    //根据名称获取类型
    static async GetLayouterType(name, designState) {
        const layoutInfo = LayoutFactory._layoutInfos.get(name);
        if (!layoutInfo) {
            throw new Error(`未获取到布局【${name}】对应的布局信息`);
        }

        let layoutPath = layoutInfo.path;
        if (window.HrsEnv.Package == true) {
            layoutPath = HrsEnv.PackagePath;
        }

        //const { default: defaultValue } = await import(
        //    layoutInfo.path + "?ver=" + layoutInfo.ver ?? ""
        //);
        const module = await import(layoutPath);
        let defaultValue = module[layoutInfo.class];

        let curClass;

        if (defaultValue) {
            curClass = defaultValue;
        } else {
            curClass = window[layoutInfo.class];
        }

        if (!curClass) {
            throw new Error(`未获取到布局【${name}】对应的类型信息`); 
        }

        try {
            //载入布局依赖
            if (designState) {
                Dependency.DesignLoader(curClass);
            }
            else {
                Dependency.Loader(curClass);
            }
        }
        catch (e) {
            throw new Error(`页面布局依赖加载异常：${e.message}`, e);
        }

        return curClass;
    }

    static {
        //注册布局信息
        LayoutFactory.Register(LayoutRegister.Layouts);
    }
}



class ZLLayoutBase {
    #designer; //
    #layoutArea; //布局区域

    static _propertiesDesInfo = [];

    constructor(designer, layoutArea) {
        this.#designer = designer;
        this.#layoutArea = layoutArea;
    }

    get Designer() {
        return this.#designer;
    }

    get LayoutArea() {
        return this.#layoutArea;
    }

    //初始化布局
    InitLayout() {

    }

    //创建布局容器
    CreateContainer() {

    }

    //进入布局处理
    EnterLayout(layoutArea, bottomArea) {}

    //初始化部件面板中的项目拖拽
    InitComponentTemplateDrag(componentItems, componentPanel) {}

    //初始化布局器中的部件拖拽
    InitComponentElementEvent(componentWrapper) {}

    //初始化组件扩展按钮
    InitComponentExpandTools(componentWrapper, toolsContainer) {}

    //清除布局及布局相关的事件，如布局组件中的按钮事件，布局容器的辅助按钮事件等；
    ClearLayout(layoutArea) {}

    //格式化布局的HTML格式
    FormatLayoutHtml(layoutArea) {}

    //退出布局，需要释放布局区域资源，不删除布局内容
    QuitLayout(layoutArea, bottomArea) {}

    //释放组件容器资源
    DisposeComponentWrapper(componentWrapper, toolsContainer) { }

    //获取组件所在容器
    GetComponentContainer(ele) {

    }
}

/**
 * <zl-pagecontent>
 *     <div class="zl-tools">
 *         <div>设计器模式下页面相关按钮</div>
 *     </div>
 *     <div class="zl-module"
 *         <div class="page-container">
 *             <div id="container>
 *                 <div class="layout">布局区域</div>
 *             </div>
 *         </div>
 *     </div>
 * </zl-pagecontent>
 *
 *
 * */

/*布局区域结构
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
*/

//导出类模块
export { ZLLayoutBase, LayoutFactory};
