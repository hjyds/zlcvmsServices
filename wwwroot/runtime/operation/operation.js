import { CommandMap, ParameterInfo, OperationCommand } from "/runtime/operation/operationdefine.js?v=[import-ver]";
import { Expression } from "/runtime/utils/expression.js?v=[import-ver]";
//操作功能
class OperationExec {
    //获取命令数据
    static GetCommandData(actionInfo, pars, retData) {

        if (!actionInfo) return {};
        let ret = {};
        if (!actionInfo.Paras) return ret;
        for (let actItem of actionInfo.Paras) {
            // ValueUseTypeId是判断是否是表达式的字段，DisplayName是判断是否是变动资源操作过程的字段
            // 只有在使用变动资源操作过程，才会使用如下两个字段
            const { ValueUseTypeId, DisplayName } = actItem;
            let parDefineInfo = ParameterInfo.find((x) => x.id == actItem.Name);
            if (!parDefineInfo) {
                // 读取变动资源操作过程时
                const isExpress = ValueUseTypeId === "d4cdd70e-9bfa-94c6-1741-bcc1c1464faa";
                parDefineInfo = {
                    name: DisplayName,
                    isExpress,
                }
            }
            if (parDefineInfo?.isExpress) {
                //参数是表达式                
                try {
                    //let expressionStatment = JSON.parse(decodeURIComponent(actItem.Value));
                    ret[actItem.Name] = Expression.Execute(Expression.DecodeExpCode(actItem.Value), pars, retData);
                } catch (e) {
                    //throw `参数【${parDefineInfo.name}】取值异常，表达式执行错误：` + e;
                    zlHint.Error(`参数【${parDefineInfo.name}】取值异常，请检查资源明细或视图信息是否有效，错误信息如下：${e}`);
                }
            }
            else {
                ret[actItem.Name] = actItem.Value;
            }
        }

        return ret;
    }

    /**
     * 表达式执行
     * @param {string} expression 表达式
     * @param {any} contextObj 上下文对象
     * @param {any} expressionData 表达式数据,如果为空则调用contextObj.GetCurrentData获取数据
     * @returns
     */
    static Expression(expression, contextObj, expressionData) {
        //let expressionStatment = (typeof expression == "string") ? JSON.parse(decodeURIComponent(expression)) : expression;
        let expressionStatment = (typeof expression == "string") ? Expression.DecodeExpCode(expression) : expression.code;

        let pars = this.GetExecutePars(contextObj, expressionData);

        return Expression.Execute(expressionStatment, pars, null);
    }


    //操作调用执行
    static async Call(operCfgs, contextObj, expressionData) {
        try {
            let { Operation, BeforeTips } = operCfgs;

            let tipRes = await OperationExec.BeforeTips(BeforeTips);
            if (tipRes === "2") return; // 如果点击取消，停止操执行
            let pars = this.GetExecutePars(contextObj, expressionData);
            if (operCfgs.OpType == "图形化操作") {
                const ctorName = `F${operCfgs.Id.replace(/-/g, "")}`;
                let classCtor = globalThis[ctorName];
                if (!classCtor) {
                    let code = `globalThis["${ctorName}"]=${operCfgs.JS}`;
                    eval(code);//执行JS

                    classCtor = globalThis[ctorName];
                }
                const classObj = new classCtor(pars, contextObj);
                classObj.BeginExecution();

            }
            else if (operCfgs.OpType == "发布操作") {
                const ctorName = `F${operCfgs.Id.replace(/-/g, "")}`;
                let classCtor = globalThis[ctorName];
                if (!classCtor) {
                    throw new Error(`发布操作【${operCfgs.Name}】执行错误，未找到操作类【${ctorName}】`);
                }
                const classObj = new classCtor(pars, contextObj);
                classObj.BeginExecution();
            }
            else {
                let result = null;
                let retData = {};
                for (let actionInfo of Operation) {
                    // 执行表达式条件
                    let runexpress = OperationExec.RunExpress(actionInfo, pars, retData);
                    // 如果表达式返回false，跳过执行
                    if (runexpress === false) {
                        //当不满足执行条件时，直接设置执行步骤的返回结果为null，避免后续步骤获取上一步的结果数据
                        //if (actionInfo.RetValueName) {
                        //    retData[actionInfo.RetValueName] = null;
                        //}
                        continue;
                    }
                    //获取执行参数
                    let pardata = OperationExec.GetCommandData(actionInfo, pars, retData);

                    pardata["result"] = result;
                    pardata["retData"] = retData;
                    pardata["envPars"] = pars;
                    let exeState = {
                        isAbort: false
                    }

                    //使用圈块声明
                    const udsCodeId = contextObj?.Resource?.UdsCodeId;
                    if (udsCodeId) webapi.blockUseUdsCodeId = udsCodeId;

                    let operResult;
                    //获取命令执行方法
                    let commandFunc = CommandMap.get(actionInfo.OperId);
                    if (commandFunc) {
                        operResult = await commandFunc(contextObj, actionInfo, pardata, exeState, contextObj?.AllowSwitchDomain);
                    } else {
                        //执行部件专用操作
                        operResult = await contextObj.TriggerAction(actionInfo, pardata, exeState, contextObj?.AllowSwitchDomain);
                    }
                    if (udsCodeId) webapi.blockUseUdsCodeId = "";
                    //使用圈块声明结束

                    result = operResult;

                    if (actionInfo.RetValueName) {
                        retData[actionInfo.RetValueName] = operResult;
                    }

                    if (exeState.isAbort) break;
                }

                return retData;
            }
        }
        catch (err) {
            zlHint.ShowError(`【${operCfgs.Name}】执行错误`, err);
            return;
        }
    }


    static async ActionSetup(contextObj, actionInfo, pars, retData, exeResult) {
        let result = exeResult;

        // 执行表达式条件
        let runexpress = OperationExec.RunExpress(actionInfo, pars, retData);

        // 如果表达式返回false，跳过执行
        if (runexpress === false) {
            return {
                result,
                exeState: 0
            }
        }
        //获取执行参数
        let pardata = OperationExec.GetCommandData(actionInfo, pars, retData);

        pardata["retData"] = retData;
        pardata["envPars"] = pars;
        pardata["result"] = exeResult;
        let exeState = {
            isAbort: false
        }

        //使用圈块声明
        const udsCodeId = contextObj?.Resource?.UdsCodeId;
        if (udsCodeId) webapi.blockUseUdsCodeId = udsCodeId;

        let operResult;
        //获取命令执行方法
        let commandFunc = CommandMap.get(actionInfo.OperId);
        if (commandFunc) {
            operResult = await commandFunc(contextObj, actionInfo, pardata, exeState, contextObj?.AllowSwitchDomain);
        } else {
            //执行部件专用操作
            operResult = await contextObj.TriggerAction(actionInfo, pardata, exeState, contextObj?.AllowSwitchDomain);
        }
        if (udsCodeId) webapi.blockUseUdsCodeId = "";
        //使用圈块声明结束

        result = operResult;

        if (actionInfo.RetValueName) {
            retData[actionInfo.RetValueName] = operResult;
        }

        return {
            result,
            exeState: exeState.isAbort ? 1 : 0
        }
    }

    static GetExecutePars(contextObj, expressionData) {
        let row = null;

        try {
            if (!expressionData) {
                if (contextObj?.GetSaveData) {
                    //表单保存的数据需要处理文件属性的上传
                    row = contextObj?.GetSaveData();
                } else {
                    row = contextObj.GetCurrentData();
                }
            }
        }
        catch (err) {
            //throw new Error(`表达式环境配置异常，获取数据失败：${err.message}`, err);           
            zlHint.Error(`表达式环境配置异常，获取数据失败：${err.message}`, err)
        }

        //当前组件选中数据
        let curData = expressionData ?? row;
        let viewInfo = (contextObj.Resource?.ViewInfo) ?? contextObj.View;
        let columns = (contextObj.GetColumns) ? contextObj.GetColumns() : [];//json数据拖入组件的列信息
        let curColumn = (contextObj.GetCurrentColumn) ? contextObj.GetCurrentColumn() : {};
        let parentLinkData = (contextObj.GetParentLinkData) ? contextObj.GetParentLinkData() : [];//获取上级联动数据
        let relInfos = [];
        if (parentLinkData && Array.isArray(parentLinkData)) {
            relInfos = parentLinkData.map(m => ({
                relId: m.key ?? "",
                relValue: m.value ?? ""
            }));
        }

        return {
            resData: curData,
            relInfos: relInfos,
            viewInfo: viewInfo,
            curColumn: curColumn,
            columns: columns
        }
    }


    static async MultiComponentOperCall(operCfgs) {
        let { Operation, BeforeTips } = operCfgs;

        try {
            let tipRes = await OperationExec.BeforeTips(BeforeTips);
            if (tipRes === "2") return; // 如果点击取消，停止操执行

            let result = null;
            let retData = {};
            if (Array.isArray(Operation)) {
                Operation.sort((a, b) => {
                    // 确保 Sno 为数值进行比较，如果 Sno 为空则默认为 0
                    const snoA = Number(a.Sno) || 0;
                    const snoB = Number(b.Sno) || 0;
                    return snoA - snoB; // 升序：从小到大
                    // return snoB - snoA; // 如果需要降序（从大到小），改为这一行
                });
            }
            for (let actionInfo of Operation) {
                const contextObj = actionInfo.ContextObj;

                let pars = this.GetExecutePars(contextObj);

                const curRet = await this.ActionSetup(contextObj, actionInfo, pars, retData, result);

                result = curRet.result;

                if (curRet.exeState === 1) {
                    break
                }
            }

            return retData;
        }
        catch (err) {
            if (Operation) {
                zlHint.ShowError(`【${operCfgs.Name}】执行错误`, err);
            }
            else {
                zlHint.ShowError(`操作未配置。`);
            }
            return;
        }
    }

    /**
     * 操作前提示
     * @param {any} tips
     * @returns 1 表示允许，2表示取消
     */
    static async BeforeTips(tips) {
        return new Promise((r) => {
            if (!tips) {
                r("1");
                return;
            }
            layer.confirm(tips, {
                btn: ["确定", "取消"],
                yes: function (index) {
                    r("1")
                    layer.close(index);
                },
                end() {
                    r("2")
                }
            })
        })
    }

    /**
     * 执行操作过程执行表达式
     * @param {any} actionInfo
     * @param {any} pars
     * @param {any} retData
     * @returns
     */
    static RunExpress(actionInfo, pars, retData) {
        if (!actionInfo) return null;
        let runExpress = actionInfo.RunExpress;
        if (!runExpress) return null;

        //let expressionStatment = JSON.parse(decodeURIComponent(runExpress));
        return Expression.Execute(Expression.DecodeExpCode(runExpress), pars, retData);
    }
}

export { OperationExec };
