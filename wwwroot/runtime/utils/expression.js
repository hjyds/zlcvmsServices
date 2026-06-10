//表达式执行处理
class Expression {
    static _viewEnv = new Map();

    //配置视图环境
    static #resetViewEnv(resData, relInfos, viewInfo, columns, curColumn, useDecoProp) {
        //debugger;
        let expressData = {};//字段
        let linkageData = {};//联动数据
        let desProp = {};//说明属性
        let decoProp = {};//修饰属性
        let propProp = {};//属性属性

        if (resData) {
            //转换key，将类似于a-b-c转换成a_b_c
            for (let key of Object.keys(resData)) {
                expressData["_" + key.replaceAll("-", "_")] = resData[key];
            }
        }

        if (relInfos) {
            if (Array.isArray(relInfos)) {
                for (let relInfo of relInfos) {
                    let relId = "_" + relInfo.relId.replaceAll("-", "_");
                    if (!expressData[relId]) {
                        expressData[relId] = relInfo.relValue;
                    }
                    linkageData[relInfo.relId] = relInfo.relValue;
                }
            }
            else {
                relInfo = relInfos;
                let relId = "_" + relInfo.relId.replaceAll("-", "_");
                if (!expressData[relId]) {
                    expressData[relId] = relInfo.relValue;
                }
                linkageData[relInfo.relId] = relInfo.relValue;
            }
        }

        let viewId = "";
        let resource_type_id = "";
        if (viewInfo) {
            viewId = viewInfo.view_id;
            resource_type_id = viewInfo.view_type_id;


            //配置视图说明属性
            if (Expression._viewEnv.has(viewId + "des")) {
                desProp = Expression._viewEnv.get(viewId + "des");
            }
            else {
                if (viewInfo.descProps?.length > 0) {
                    for (let item of viewInfo.descProps) {
                        desProp["_" + item.id.replaceAll("-", "_")] = item.value;
                    }
                }

                Expression._viewEnv.set(viewId + "des", desProp);
            }

            //配置视图修饰属性
            if (useDecoProp && viewInfo.view_columns?.length > 0) {
                if (Expression._viewEnv.has(viewId + "prop")) {
                    propProp = Expression._viewEnv.get(viewId + "prop");
                    decoProp = Expression._viewEnv.get(viewId + "deco");
                }
                else {
                    for (let citem of viewInfo.view_columns) {
                        let ckey = "_" + citem.owner_resource_type_rel_id.replaceAll("-", "_");

                        decoProp[ckey] = {}    //视图修饰属性初始化                    
                        if (citem.deco_prop?.length > 0) {
                            for (let ditem of citem.deco_prop) {
                                decoProp[ckey]["_" + ditem.id.replaceAll("-", "_")] = ditem.value;
                            }
                        }

                        propProp[ckey] = {};// citem;//配置视图属性的属性

                        propProp[ckey]["_column_prop_name"] = citem.column_prop_name;//属性名称
                        propProp[ckey]["_column_prop_remark"] = citem.column_prop_remark;//属性说明
                        propProp[ckey]["_data_base_type_id"] = citem.data_base_type_id;//数据基类id
                        propProp[ckey]["_data_use_type_id"] = citem.data_use_type_id;//数据使用类型id

                    }

                    propProp = {
                        ...propProp, ...(viewInfo || {})
                    }

                    Expression._viewEnv.set(viewId + "prop", propProp);
                    Expression._viewEnv.set(viewId + "deco", decoProp);
                }
            }
        }



        //debugger;
        let 资源字段 = { ...propProp, ...desProp, ...decoProp, ...expressData };

        delete 资源字段.Opers;
        delete 资源字段.ViewShows;
        delete 资源字段.view_columns;
        delete 资源字段.view_column_icon_list;
        delete 资源字段.res_type_rel_list;
        delete 资源字段.view_condition_list;
        delete 资源字段.view_query_filter_list;

        //表达式环境对象
        return {
            //保留部分，兼容以前的表达式环境对象设置
            字段: expressData,
            属性: propProp,
            说明: desProp,
            修饰: decoProp,
            当前行明细() {
                return resData;
            },
            当前列信息() {
                return columns;
            },
            当前联动数据() {
                return linkageData;
            },
            //新的表达式对象环境
            资源字段: 资源字段,
            资源变量: {
                "resource_detail_id": resData?.resource_detail_id,
                "resource_type_id": resource_type_id,
                "resource_view_id": viewId,
                "resource_data": resData,
                "linkage_data": linkageData,
                "owner_resource_type_rel_id": curColumn?.owner_resource_type_rel_id,
                "cur_cell_value": curColumn?.value,
                "cur_cell_text": curColumn?.text,
            },
        };
    }

    //配置变量环境
    static #resetVarEnv() {
        return {
            d5edfbb5_5697_424b_aa2f_e8f07837691b: HrsSecurity.User().staff_id,//当前登录人员ID
            fbaa9166_cf33_446e_840c_6a626fb7148a: new Date().Format("yyyy-MM-dd hh:mm:ss"),//当前时间
        }
    }

    //仅针对视图列的表达式执行
    static ExecuteViewColumnExpression(expression, viewInfo, viewColumnRelId, context) {
        try {

            expression = Expression.DecodeExpCode(expression);

            //表达式环境对象
            let expressEnv = Expression.#resetViewEnv(null, null, viewInfo, null, null, true);

            let rId = "_" + viewColumnRelId.replaceAll("-", "_");

            if (viewColumnRelId) {
                let curDecoProp = expressEnv.资源字段[rId];
                if (curDecoProp) {
                    let decoKeys = Object.keys(curDecoProp);
                    for (let key of decoKeys) {
                        expressEnv.资源字段[key] = curDecoProp[key];
                    }
                }
            }

            //配置环境变量对象
            let varEnv = Expression.#resetVarEnv();

            const func = Expression.GetExecuteFunc(expression, null, false, context);

            return func(expressEnv, varEnv, null, context);
        }
        catch (err) {
            throw new Error(`表达式执行错误： ${err.message}, 执行语句：` + expression, err);
        }
    }

    /**
     * 执行表达式
     * @param {any} express 表达式代码
     * @param {any} resData 资源明细数据
     * @param {any} viewInfo 资源视图定义
     * @param {any} retData 上次执行过程的返回值
     * @param {any} relInfos 关系信息[{relId:"",relValue:""}]
     * @returns 返回执行结果数据
     */
    static Execute(express, pars, retData, context) {

        try {
            let { resData, viewInfo, columns, curColumn, relInfos } = pars;//columns主要用于json数据文件的支持

            let varDefine = "";

            //配置前面执行过程的返回变量
            if (retData && typeof retData === 'object') {
                varDefine = Object.keys(retData)
                    .map(key => `${key} = retData["${key}"]`)
                    .join(", ");
            }

            //debugger;
            //表达式环境对象
            let expressEnv = Expression.#resetViewEnv(resData, relInfos, viewInfo, columns, curColumn, false);

            //配置环境变量对象
            let varEnv = Expression.#resetVarEnv();

            const func = Expression.GetExecuteFunc(express, varDefine, false, context);

            return func(expressEnv, varEnv, retData, context);
        }
        catch (err) {
            throw new Error(`表达式执行错误： ${err.message}, 执行语句：` + express, err);
        }
    }

    static async ExecuteAsync(express, pars, retData, context) { 
        try {
            let { resData, viewInfo, columns, curColumn, relInfos } = pars;//columns主要用于json数据文件的支持

            let varDefine = "";

            //配置前面执行过程的返回变量
            if (retData && typeof retData === 'object') {
                varDefine = Object.keys(retData)
                    .map(key => `${key} = retData["${key}"]`)
                    .join(", ");
            }

            //debugger;
            //表达式环境对象
            let expressEnv = Expression.#resetViewEnv(resData, relInfos, viewInfo, columns, curColumn, false);

            //配置环境变量对象
            let varEnv = Expression.#resetVarEnv();

            const func = Expression.GetExecuteFunc(express, varDefine, true, context);

            return await func(expressEnv, varEnv, retData, context);
        }
        catch (err) {
            throw new Error(`表达式执行错误： ${err.message}, 执行语句：` + express, err);
        }
    }

    static GetExecuteFunc(express, varDefine, isAsyncFunc, context) {
        
        if (express.search("return") === -1) {
            const retStatment = isAsyncFunc ? "" : "return ";
            //兼容guid数字打头时，使用“字段.8xxxx-...”方式执行报错问题
            express = `${retStatment} ${express.trim()?.replaceAll(".字段.", ".字段._").replaceAll(".资源字段.", ".资源字段._")};`;
        }
        else {
            express = express.replaceAll(".字段.", ".字段._").replaceAll(".资源字段.", ".资源字段._");
        }

        if (localStorage["nodebugger"] === 'true') {
            express = express.replaceAll("debugger", "");
        }

        if (varDefine) {
            const expressCode = isAsyncFunc ? `return (async(组件资源,环境变量,retData, context)=>{let ${varDefine};\r\n ${express}})(组件资源,环境变量,retData, context)` : `let ${varDefine}; \r\n ${express}`;
            return new Function(['组件资源', '环境变量', 'retData', 'context'], expressCode);
        }
        else {
            const expressCode = isAsyncFunc ? `return (async(组件资源,环境变量,retData, context)=>{${express}})(组件资源,环境变量,retData, context)` : `${express}`;
            return new Function(['组件资源', '环境变量', 'retData', 'context'], expressCode);
        }
    }

    //解析表达式执行代码
    static DecodeExpCode(expression) {
        let decodeStr = expression;
        try {
            decodeStr = decodeURIComponent(expression);
            let expressionStatment = JSON.parse(decodeStr);

            return expressionStatment.code;
        }
        catch (err) {
            throw new Error(`表达式代码转换错误：${err.message}, 表达式内容：` + decodeStr, err);
        }
    }
}


export { Expression };