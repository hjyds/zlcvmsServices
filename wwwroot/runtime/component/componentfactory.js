import { Dependency } from "/runtime/utils/dependency.js?v=[import-ver]";
import { ComponentRegisterInfo } from "/runtime/component/componentInfo.js?v=[import-ver]";

//用于部件创建
export class ComponentFactory {

    static _componentInfo = new Map();

    //组件列表
    static get ComponentList() {
        return ComponentFactory._componentInfo.values();
    }

    //注册组件
    static Register(infos) {
        for (let item of infos) {
            ComponentFactory._componentInfo.set(item.class, item);
        }
    }

    //根据class获取组件类型
    static async GetComponentType(className, designState) {
        const componentInfo = ComponentFactory._componentInfo.get(className);
        if (!componentInfo) return null;

        //const importPath = `${componentInfo.path}?ver=${componentInfo.ver ?? ""}`;
        let importPath = `${componentInfo.path}`;
        let defaultValue;

        if (window.HrsEnv.Package == true) {
            importPath = HrsEnv.PackagePath;
        }

        //处理没有使用默认导出的情况
        const module = await import(importPath);
        defaultValue = module[componentInfo.class];


        let curClass = defaultValue ?? window[componentInfo.class];
        if (!curClass) return null;

        curClass.RegTypeName = componentInfo.name;
        curClass.RegClassInfo = componentInfo;

        //载入组件依赖
        if (designState) {
            Dependency.DesignLoader(curClass);
        }
        else {
            Dependency.Loader(curClass);
        }

        return curClass;
    }

    /**
     * 获取组件注册信息
     * @param {any} className
     * @returns
     */
    static GetComponentInfo(className) {
        return ComponentFactory._componentInfo.get(className);
    }

    static {
        //注册组件信息
        ComponentFactory.Register(ComponentRegisterInfo.Components);
    }
}
