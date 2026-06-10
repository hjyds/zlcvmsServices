import "/Common/DynamicLoad.js?v=[import-ver]"//动态载入
export class Dependency {
    /**
     * 读取依赖配置
     * @param {any} curClass
     * @param {any} depConfigProp
     * @returns
     */
    static ReadyDependencies(curClass, depConfigProp) {
        // 获取父类的依赖配置
        let deps = [];

        let proto = curClass.__proto__;
        while (proto) {
            let parentDeps = proto[depConfigProp];


            deps = [...new Set([...parentDeps ?? [], ...deps])]

            if (proto.__proto__.name != "") {
                proto = proto.__proto__;
            }
            else {
                proto = null;
            }
        }

        // 直接使用静态属性
        const currentDeps = curClass[depConfigProp];

        // 合并依赖并去重
        return [...new Set([...deps, ...currentDeps ?? []])]
    }

    // 获取基本的依赖配置
    static BaseDependencies(curClass) {
        // 获取父类的依赖配置
        return Dependency.ReadyDependencies(curClass, "baseDependencies");
    }

    //获取设计时依赖配置
    static DesignDependencies(curClass) {
        // 获取父类的依赖配置
        return Dependency.ReadyDependencies(curClass, "designDependencies");
    }


    static LoadDependencies(dependenciesRes, ver) {
        dependenciesRes.forEach((item) => {
            // 加载js
            let f = item;
            let d = "";
            if (typeof (item) == 'object') {
                d = item.url;
            }
            else {
                d = item?.toLowerCase();
            }

            if (d.indexOf(".js?")>0 || d.endsWith(".js")) {
                DynamicLoad.LoadScript(f, ver);
            } else if (d.indexOf(".css?")>0 || d.endsWith(".css")) {
                DynamicLoad.LoadStyles(f, ver);
            } else {
                if (d.indexOf(".") < 0) {
                    if (typeof ComponentThirdLibRes !== "undefined")
                        ComponentThirdLibRes.LoadLibRes(d);
                }
            }

            // todo:后续根据需要动态加载es...
        });

    }


    static async LoadDependenciesAsync(dependenciesRes, ver) {
        const asyncDependency = [];
        const normalDependency = [];

        dependenciesRes.forEach((item) => {
            // 加载js
            let f = item;
            let d = "";
            let isAsync = false;

            if (typeof (item) == 'object') {
                d = item.url;
                isAsync = item.async ?? false;
            }
            else {
                d = item?.toLowerCase();
            }

            if (d.indexOf(".js?") > 0 || d.endsWith(".js")) {
                if (isAsync) {
                    asyncDependency.push(DynamicLoad.LoadScriptAsync(f, ver));
                }
                else {
                    normalDependency.push(DynamicLoad.LoadScript(f, ver));
                }
            } else if (d.indexOf(".css?") > 0 || d.endsWith(".css")) {
                DynamicLoad.LoadStyles(f, ver);
            } else {
                if (d.indexOf(".") < 0) {
                    if (typeof ComponentThirdLibRes !== "undefined") normalDependency.push(ComponentThirdLibRes.LoadLibResAsync(d));
                }
            }

            // todo:后续根据需要动态加载es...
        });

        if (asyncDependency.length > 0) await Promise.all(asyncDependency);
        if (normalDependency.length > 0) await Promise.all(normalDependency);

    }

    //载入基础依赖
    static Loader(curClass) {
        if (curClass.hasOwnProperty("_isLoadBaseDependencies")) {
            if (curClass._isLoadBaseDependencies) return;
        }

        curClass._isLoadBaseDependencies = true;

        let baseDeps = Dependency.BaseDependencies(curClass);

        //载入对应的依赖
        Dependency.LoadDependencies(baseDeps);

    }

    static async LoaderAsync(curClass) { 
        if (curClass.hasOwnProperty("_isLoadBaseDependencies")) {
            if (curClass._isLoadBaseDependencies) return;
        }

        curClass._isLoadBaseDependencies = true;

        let baseDeps = Dependency.BaseDependencies(curClass);

        //载入对应的依赖
        await Dependency.LoadDependenciesAsync(baseDeps);
    }

    //设计态依赖载入
    static DesignLoader(curClass) {
        if (curClass.hasOwnProperty("_isLoadDesignDependencies")) {
            if (curClass._isLoadDesignDependencies) return;
        }

        curClass._isLoadDesignDependencies = true;

        let designDeps = Dependency.DesignDependencies(curClass);

        Dependency.LoadDependencies(designDeps);
    }
}