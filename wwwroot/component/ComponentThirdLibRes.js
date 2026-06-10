
import { ComponentThirdLibInfos } from "/component/ComponentThirdLibInfos.js?v=[import-ver]"


export class ComponentThirdLibRes {
    static cacheLoadLibs = [];//缓存或已经载入的三方资源库
    static ThirdLibRes = [];//三方资源库定义

    constructor() {

    }

    /**
     * 注册三方库信息
     * @param {any} libInfo
     */
    static RegLibRes(libInfo) {
        if (!libInfo) return;

        if (Array.isArray(libInfo)) {
            ComponentThirdLibRes.ThirdLibRes = ComponentThirdLibRes.ThirdLibRes.concat(libInfo);
        }
        else {
            ComponentThirdLibRes.ThirdLibRes.push(libInfo);
        }
    }

    /**
     * 载入三方库资源
     * @param {any} libName
     */
    static LoadLibRes(libName) {
        if (!libName) return false;

        if (ComponentThirdLibRes.cacheLoadLibs.includes(libName)) return true;
        ComponentThirdLibRes.cacheLoadLibs.push(libName);

        let libInfo = ComponentThirdLibRes.ThirdLibRes.find(x => x.name == libName.toLowerCase());

        if (!libInfo) return false;

        //载入css文件
        libInfo.files.css?.forEach(function (cssItem) {
            DynamicLoad.LoadStyles(cssItem);
        });

        //载入js文件
        libInfo.files.js?.forEach(function (jsItem) {
            let curUrl = jsItem;

            if (typeof (jsItem) == 'object') {
                curUrl = jsItem.url;
            }

            if (curUrl.indexOf(".") < 0) {
                ComponentThirdLibRes.LoadLibRes(curUrl);
            }
            else {
                DynamicLoad.LoadScript(jsItem);
            }
        });

        if (libInfo.loaded) {
            libInfo.loaded();
        }

        return true;
    }

    static async LoadLibResAsync(libName) {
        if (!libName) return false;

        const asyncDependency = [];
        const normalDependency = [];

        if (ComponentThirdLibRes.cacheLoadLibs.includes(libName)) return true;
        ComponentThirdLibRes.cacheLoadLibs.push(libName);

        let libInfo = ComponentThirdLibRes.ThirdLibRes.find(x => x.name == libName.toLowerCase());

        if (!libInfo) return false;

        //载入css文件
        libInfo.files.css?.forEach(function (cssItem) {
            DynamicLoad.LoadStyles(cssItem);
        });

        //载入js文件
        libInfo.files.js?.forEach(function (jsItem) {
            let curUrl = jsItem;
            let isAsync = false;

            if (typeof (jsItem) == 'object') {
                curUrl = item.url;
                isAsync = item.async ?? false;
            }

            if (curUrl.indexOf(".") < 0) {
                asyncDependency.push(ComponentThirdLibRes.LoadLibResAsync(curUrl));
            }
            else {
                if (isAsync) {
                    asyncDependency.push(DynamicLoad.LoadScriptAsync(f));
                }
                else {
                    normalDependency.push(DynamicLoad.LoadScript(f));
                    
                }
            }
        });

        if (libInfo.loaded) {
            libInfo.loaded();
        }

        if (asyncDependency.length > 0) await Promise.all(asyncDependency);
        if (normalDependency.length > 0) await Promise.all(normalDependency);

        return true;
    }

    /**
     * 注册默认三方库信息
     */
    static {
        ComponentThirdLibRes.RegLibRes(ComponentThirdLibInfos.ThirdLibs);
        window.ComponentThirdLibRes = ComponentThirdLibRes;
    }
}