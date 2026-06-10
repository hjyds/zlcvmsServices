import { CommandMap, ParameterInfo } from "/runtime/operation/operationdefine.js?v=[import-ver]";//为了兼容，所以需要读取
//流程图生成JS代码
export class dgGenerateCode {

    //#region 转换自定义操作

    /** * 将自定义操作转换为JavaScript代码 
     * @param {object} customOperation - 自定义操作对象 
     * @param {string} udsCode 
     * @returns {string} 生成的JavaScript代码 
     */
    static ConvertCustomOperationToCode(customOperation, udsCode) {
        if (!customOperation || !customOperation.Operation || customOperation.Operation.length === 0) {
            throw new Error("自定义操作数据无效");
        }

        const dgid = customOperation.Id || this.#generateGuid();
        const startId = this.#generateGuid();
        const endId = this.#generateGuid();
        const nodes = [];

        // --- 第一步：预生成所有 ID (这一步是消除“回头路”的关键) ---
        const opMetadata = customOperation.Operation.map(op => ({
            operation: op,
            processNodeId: this.#generateGuid(),
            conditionNodeId: op.RunExpress ? this.#generateGuid() : null
        }));

        // --- 第二步：创建开始节点，并直接指向第一步 ---
        const firstTargetId = opMetadata[0].conditionNodeId || opMetadata[0].processNodeId;

        nodes.push({
            id: startId,
            type: 'START',
            text: '开始',
            property: [{ name: '名称', value: '开始', isProperty: true }, { name: '类型', value: '开始' }],
            nextId: firstTargetId // 一出生就知道要去哪
        });

        // --- 第三步：创建结束节点 ---
        nodes.push({
            id: endId,
            type: 'END',
            text: '结束',
            property: [
                { name: '名称', value: '结束', isProperty: true },
                { name: '类型', value: '结束' },
                { name: '返回值', value: '' }
            ]
        });

        // --- 第四步：纯线性遍历，只管生产，不回头 ---
        for (let i = 0; i < opMetadata.length; i++) {
            const current = opMetadata[i];
            const isLast = (i === opMetadata.length - 1);

            // 预知“下一站”：是下一个操作的入口，还是最后的结束节点
            const nextTargetId = isLast
                ? endId
                : (opMetadata[i + 1].conditionNodeId || opMetadata[i + 1].processNodeId);

            if (current.conditionNodeId) {
                // A. 条件分支
                nodes.push({
                    id: current.conditionNodeId,
                    type: 'CONDITION',
                    text: '条件判断',
                    property: [
                        { name: '名称', value: '条件判断', isProperty: true },
                        { name: '类型', value: '条件判断' },
                        { name: '条件表达式', value: current.operation.RunExpress }
                    ],
                    nextTrueId: current.processNodeId,
                    nextFalseId: nextTargetId // 条件不满足，直接跳到下一站入口
                });

                // 业务节点，执行完去下一站
                nodes.push(this.#createCustomProcessNode(
                    current.processNodeId,
                    current.operation,
                    nextTargetId
                ));
            } else {
                // B. 普通业务节点，执行完去下一站
                nodes.push(this.#createCustomProcessNode(
                    current.processNodeId,
                    current.operation,
                    nextTargetId
                ));
            }
        }

        // --- 第五步：生成代码 ---
        let className = this.#replaceString(dgid);
        let code = this.Convert(dgid, startId, nodes, {}, udsCode);
        code += `\nglobalThis["F${className}"] = F${className};`;
        return code;
    }

    /**
     * 创建自定义操作节点
     * @private
     */
    static #createCustomProcessNode(nodeId, operation, nextId) {
        const property = [
            { name: '类型', value: 'HRS操作', text: '', isProperty: true },
            { name: '名称', value: 'HRS操作', text: '', isProperty: true },
            { name: '返回值', value: operation.RetValueName || '', text: '', isProperty: true },
            { name: 'be881637-6fb6-8339-c7a6-4745c77fa3df', value: operation.OperId, text: '', operateProcessData: true }
        ];

        // 添加参数
        if (operation.Paras && operation.Paras.length > 0) {
            for (const para of operation.Paras) {
                const paraItem = {
                    name: para.Name,
                    value: para.Value,
                    text: '',
                    operateProcessParmData: true
                };

                // 如果有DisplayName和ValueUseTypeId,添加这些字段
                if (para.DisplayName) {
                    paraItem.DisplayName = para.DisplayName;
                }
                if (para.ValueUseTypeId) {
                    paraItem.ValueUseTypeId = para.ValueUseTypeId;
                }

                property.push(paraItem);
            }
        }

        // 如果是内部服务操作,添加相关参数
        if (operation.ApiUrl) {
            property.push({
                name: 'df9c7504-0bc7-4c9e-8793-5042521b833b',
                value: operation.ApiId || operation.OperId,
                text: '',
                operateProcessData: true
            });
        }

        return {
            id: nodeId,
            type: 'CUSTOMPROCESS',
            text: 'HRS操作',
            property: property,
            nextId: nextId
        };
    }

    /**
     * 生成GUID
     * @private
     */
    static #generateGuid() {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
            const r = Math.random() * 16 | 0;
            const v = c === 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    }

    //#endregion

    //#region 生成JavaScript代码

    /**
     * 转换
     * @param {string} flowid - 流程图ID
     * @param {string} startid - 流程图起始环节ID
     * @param {object} nodes - 流程图环节列表
     */
    static Convert(dgid, startid, nodes, customDefines, udsCode) {
        const codeParts = [];
        const writeNodes = {};
        //添加import
        //codeParts.push(`import { CommandMap, ParameterInfo } from "/runtime/operation/operationdefine.js?v=[import-ver]";`);
        //codeParts.push(`import { Expression } from "/runtime/utils/expression.js?v=[import-ver]";`);
        let className = this.#replaceString(dgid);
        codeParts.push(`class F${className} {`);
        //内部变量
        codeParts.push(`  #pars = null;`);
        codeParts.push(`  #isBreak = false;`);
        codeParts.push(`  #retData = {};`);
        codeParts.push('  #contextObj = null;');
        codeParts.push('  #previousResult = null;');

        //构造函数
        codeParts.push(`  constructor(pars,contextObj) {`);
        codeParts.push(`    this.#pars = pars;`);
        codeParts.push(`    this.#contextObj = contextObj;`);
        codeParts.push(`  }`);
        codeParts.push(`async BeginExecution() {`);
        this.#writeCallFunction(startid, codeParts);
        codeParts.push(`}`);

        this.#generateForNode(startid, nodes, codeParts, customDefines, writeNodes);

        this.#writeHelperFunction(codeParts);
        codeParts.push('}');

        //codeParts.push(`globalThis["F${className}"] = F${className};`);

        return codeParts.join('\n');

    }


    /**
      * 遍历节点生成代码
      */
    static #generateForNode(nodeid, nodes, codeParts, customDefines, writeNodes) {
        // 如果 nodeid 为空、null 或 undefined，则直接返回
        if (!nodeid) {
            return;
        }
        //判断环节是否已经输出
        if (writeNodes[nodeid]) {
            return;
        }
        writeNodes[nodeid] = "已生成";
        const node = nodes.find(o => o.id === nodeid);
        if (!node) return;
        // 根据节点类型生成代码
        switch (node.type) {
            case 'START':
                {
                    //codeParts.push(`async BeginExecution() {`);
                    this.#writeNameFunction(nodeid, codeParts);
                    this.#writeCallFunction(node.nextId, codeParts);
                    codeParts.push(`}`);

                    this.#generateForNode(node.nextId, nodes, codeParts, customDefines, writeNodes);
                }
                break;
            case 'END'://结束
                {
                    this.#writeNameFunction(nodeid, codeParts);
                    codeParts.push(`}`);
                }
                return;
            case 'BREAK'://退出
                {
                    this.#writeNameFunction(nodeid, codeParts);
                    codeParts.push(`this.#isBreak = true;}`);
                }
                return;
            case 'MULTIPLECONDITION'://多条件
                {
                    this.#writeNameFunction(nodeid, codeParts);
                    let expValue = node.property.find(o => o.name == "条件表达式");
                    codeParts.push(`let v = Expression.Execute(Expression.DecodeExpCode("${expValue.value}"), this.#pars, this.#retData);`);
                    codeParts.push(`switch(v) {`);
                    let options = node.property.find(o => o.name == "逻辑分支");
                    let defaultid;
                    for (const option of options.value) {
                        if (option.name == "默认") {
                            defaultid = option.nextId;
                        }
                        else {
                            codeParts.push(`  case "${option.name}":`);
                            this.#writeCallFunction(option.nextId, codeParts);
                            codeParts.push(`    break;`);
                        }
                    }
                    codeParts.push("default:")
                    if (defaultid) {
                        this.#writeCallFunction(defaultid, codeParts);
                    }
                    else {
                        //异常
                        codeParts.push(`zlHint.Error(\`参数【\${v}没有找到后续分支\`);`);
                    }
                    codeParts.push(`break;`);
                    codeParts.push(`}}`);

                    for (const option of options.value) {
                        this.#generateForNode(option.nextId, nodes, codeParts, customDefines, writeNodes);
                    }

                }
                break;
            case 'CONDITION'://条件判断
                {
                    this.#writeNameFunction(nodeid, codeParts);
                    let expValue = node.property.find(o => o.name == "条件表达式");
                    codeParts.push(`let v = Expression.Execute(Expression.DecodeExpCode("${expValue.value}"), this.#pars, this.#retData);`);
                    codeParts.push(`if(v) {`);
                    this.#writeCallFunction(node.nextTrueId, codeParts);
                    codeParts.push(`} else {`);
                    this.#writeCallFunction(node.nextFalseId, codeParts);
                    codeParts.push(`}`);
                    codeParts.push(`}`);

                    this.#generateForNode(node.nextTrueId, nodes, codeParts, customDefines, writeNodes);
                    this.#generateForNode(node.nextFalseId, nodes, codeParts, customDefines, writeNodes);
                }
                break;
            case 'CUSTOMPROCESS'://自定义操作
                this.#writeOperationNode(node, nodes, codeParts, customDefines, writeNodes);
                break;
            case 'LOOP'://循环
                this.#writeLoopNode(node, nodes, codeParts, customDefines, writeNodes);
                break;
            default:
                {
                    let currentItem = customDefines[node.type];
                    let classCtor = globalThis[node.type];
                    if (!classCtor) {
                        let code = `globalThis["${node.type}"]=${currentItem["3874ac53-932a-4f91-ad89-62ef185ab2a9"]}`;
                        eval(code);//执行JS
                        classCtor = globalThis[node.type];
                    }
                    const classObj = new classCtor();
                    let code = classObj.getCode(node.property);
                    this.#writeNameFunction(nodeid, codeParts);
                    codeParts.push(code);

                    this.#writeCallFunction(node.nextId, codeParts);
                    codeParts.push(`}`);

                    this.#generateForNode(node.nextId, nodes, codeParts, customDefines, writeNodes);
                }

        }
    }

    //输出循环节点
    static #writeLoopNode(node, nodes, codeParts, customDefines, writeNodes) {
        this.#writeNameFunction(node.id, codeParts);

        let sourceValue = node.property.find(o => o.name == "来源");
        if (sourceValue && sourceValue.value) {

        }
        else {
            throw new Error(`[${node.text}]循环节点必须设置来源`);
        }

        let filter = node.property.find(o => o.name == "过滤内容");
        if (filter && filter.value) {
            codeParts.push(`let data = this.#retData["${sourceValue.value}"];
        let items = this.#JsonSelect(data, "${filter.value}");`);
        }
        else {
            codeParts.push(`let items = this.#retData["${filter.value}"`);
        }
        let value = node.property.find(o => o.name == "值");
        let childStartId = this.#replaceString(node.childStartId);

        codeParts.push(` let reust = [];
        for (let index = 0; index < array.length; index++) {
            const element = items[index];
            this.#retData["${value.value}"] = element;
            await this.#f${childStartId}();
            if(this.#isBreak)
            {
                this.#isBreak =false;//因为是全局的，使用后要还原
                break;
            }
            reust.push({
                index: index,
                data: this.#previousResult
            });
        }
        this.#previousResult = reust;`);

        this.#writeCallFunction(node.nextId, codeParts);
        codeParts.push(`}`);

        this.#generateForNode(node.childStartId, nodes, codeParts, customDefines, writeNodes);
        this.#generateForNode(node.nextId, nodes, codeParts, customDefines, writeNodes);
    }


    //输出操作过程节点
    static #writeOperationNode(node, nodes, codeParts, customDefines, writeNodes) {

        this.#writeNameFunction(node.id, codeParts);
        codeParts.push(`let pardata = {};`);
        codeParts.push(`let actionInfo = { Paras: [] };`)

        let operId = "";
        let isInternalServiceoperId = "";
        //参数
        if (node.property) {
            isInternalServiceoperId = node.property.find(o => o.name == "df9c7504-0bc7-4c9e-8793-5042521b833b")?.value;
            let isoParams = this.#setInternalServiceOperationParameters(isInternalServiceoperId);

            for (let actItem of node.property) {
                if (actItem.name == "be881637-6fb6-8339-c7a6-4745c77fa3df") {
                    operId = actItem.value;
                    codeParts.push(`actionInfo.OperId = "${operId}";`);
                    continue;
                }
                else if (actItem.name == "f03bb50d-5b0b-fdd5-5034-8994f9ff783c") {
                    codeParts.push(`actionInfo.Paras.push({Name:"${actItem.name}",Value:"${actItem.value}"})`);
                    continue;
                }

                let { ValueUseTypeId, DisplayName } = actItem;
                if (isoParams && isoParams.inparams) {
                    let inItem = isoParams.inparams.find(x => x["e409e113-06ce-51d6-de9a-7ad659f6a71c"] == actItem.name);
                    if (inItem) {
                        ValueUseTypeId = inItem["bd35ff5c-11b2-4340-a976-eddc4e5d7e37"];
                        DisplayName = inItem["e409e113-06ce-51d6-de9a-7ad659f6a71c_Name"];

                        codeParts.push(`actionInfo.Paras.push({Name:'${actItem.name}',DisplayName:'${DisplayName}',ValueUseTypeId:'${ValueUseTypeId}'});`);
                    }
                }
                let parDefineInfo = ParameterInfo.find((x) => x.id == actItem.name);
                if (!parDefineInfo) {
                    // 读取变动资源操作过程时
                    const isExpress = ValueUseTypeId === "d4cdd70e-9bfa-94c6-1741-bcc1c1464faa";
                    parDefineInfo = {
                        name: DisplayName,
                        isExpress,
                    }
                }
                if (parDefineInfo?.isExpress) {
                    if (actItem.value)
                        codeParts.push(`pardata["${actItem.name}"] = this.#GetExpValue(${JSON.stringify(actItem.value)});`);
                }
                else {
                    if (actItem.value)
                        codeParts.push(`pardata["${actItem.name}"] = ${JSON.stringify(actItem.value)};`);
                }
            }
            if (isoParams) {
                //调用内部服务操作过程
                if (operId == "d6e29510-9c6a-4082-8adc-62afae661ac1") {
                    codeParts.push(`actionInfo.ApiUrl="${isoParams["2ba9d0e6-1fe2-4dca-96c8-f7207a6d323c"]}";`);
                    codeParts.push(`actionInfo.ApiType="${isoParams["113242e8-6c51-4e34-922c-3531fe894dcb"]}";`);
                    codeParts.push(`actionInfo.IsApiInputArray="${isoParams["cbba031f-4d4f-47bf-b03d-94b42b139387"]}";`);
                    codeParts.push(`actionInfo.IsCheckData="${isoParams["e7674bf0-9ddd-4bd8-8430-39c1d56f93b4"]}";`);

                }
            }
        }


        codeParts.push(` const udsCodeId = this.#contextObj?.Resource?.UdsCodeId;
                if (udsCodeId) webapi.blockUseUdsCodeId = udsCodeId;`);

        codeParts.push(`pardata["result"] = this.#previousResult;
                pardata["retData"] = this.#retData;
                pardata["envPars"] = this.#pars;
                   let exeState = {
                    isAbort: false
                }`);

        let commandFunc = CommandMap.get(operId);
        if (commandFunc) {
            codeParts.push(`let operResult = await OperationCommand.${commandFunc.name}(this.#contextObj, actionInfo,pardata,exeState,this.#contextObj?.AllowSwitchDomain);`);
        }
        else {
            //todo:执行部件专用操作
            codeParts.push(`let operResult = await this.#contextObj.TriggerAction(actionInfo, pardata,exeState,this.#contextObj?.AllowSwitchDomain);`);
        }
        codeParts.push(`if (udsCodeId) webapi.blockUseUdsCodeId = "";`);
        codeParts.push(`this.#previousResult = operResult;`);

        let pvalue = node.property.find(o => o.name == "返回值");
        if (pvalue && pvalue.value) {
            codeParts.push(`this.#retData['${pvalue.value}'] = operResult;`);
        }

        codeParts.push(`if(exeState.isAbort) return;`);

        this.#writeCallFunction(node.nextId, codeParts);

        codeParts.push(`}`);



        this.#generateForNode(node.nextId, nodes, codeParts, customDefines, writeNodes);
    }

    static #writeHelperFunction(codeParts) {
        //添加辅助方法代码
        codeParts.push(`#GetExpValue(expValue) {
try {
    return Expression.Execute(Expression.DecodeExpCode(expValue), this.#pars, this.#retData);
    } catch (e) {
        zlHint.Error(\`参数【\${parDefineInfo.name}】取值异常，请检查资源明细或视图信息是否有效，错误信息如下：\${e}\`);
    }
}`);

        codeParts.push(`#JsonSelect(obj, path, defaultValue = undefined) {
        if (obj == null || typeof obj !== 'object') {
            return defaultValue;
        }

        // 将路径标准化为统一的 key 数组
        // 例如: "a.b[0].c[1][2]" → ["a", "b", "0", "c", "1", "2"]
        const keys = path
            .replace(/\[(\d+)\]/g, '.$1') // 将 [123] 替换为 .123
            .replace(/\]/g, '')           // 防御性移除残留的 ]
            .split('.')
            .filter(key => key !== '');   // 过滤空字符串（如开头或结尾的点）

        let current = obj;
        for (const key of keys) {
            if (current == null || (typeof current !== 'object' && typeof current !== 'function')) {
                return defaultValue;
            }
            current = current[key];
        }

        return current !== undefined ? current : defaultValue;
    }`);

    }

    //输出方法名称
    static #writeNameFunction(id, codeParts) {

        codeParts.push(`async #f${this.#replaceString(id)}() {`);
    }

    //输出方法调用
    static #writeCallFunction(id, codeParts) {
        codeParts.push(`await this.#f${this.#replaceString(id)}()`);
    }

    static #replaceString(str) {
        return str.replace(/-/g, "");
    }

    //存储内部服务操作过程参数
    static #isoParamter = {};
    //获取内部服务操作过程参数
    static #setInternalServiceOperationParameters(operId) {
        let params = this.#isoParamter[operId];
        if (!params) {

            const para = {
                "resTypeId": "e70de067-5da8-4ffe-b4c0-e5caa5138c13",
                "viewId": "e356f685-dfe8-4713-b307-5b2e58444bb5",
                "row": 0,
                "source": "资源类型",
                "matching": [
                    {
                        "relId": "resource_detail_id",
                        "compare": "=",
                        "val": operId
                    }
                ]
            }
            params = {};
            const ret = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify(para));
            if (ret.Success && ret.Data && ret.Data.length > 0) {
                params = ret.Data[0];
                //查询参数的定义
                let inRet = hrsGet(`/api/FormalResourceView/GetViewColumnByViewIdAndViewType?viewId=${params["12d199d5-e6c0-46f9-81d5-495c50555d36"]}&viewType=%E7%95%8C%E9%9D%A2%E8%A7%86%E5%9B%BE`);
                if (inRet.Success && inRet.Data && inRet.Data.length > 0) {
                    params["inparams"] = inRet.Data;
                }
                //params["ApiUrl"] = data["2ba9d0e6-1fe2-4dca-96c8-f7207a6d323c"];
                //params["ApiType"] = data["113242e8-6c51-4e34-922c-3531fe894dcb"];
                //params["IsApiInputArray"] = data["cbba031f-4d4f-47bf-b03d-94b42b139387"];
                //params["IsCheckData"] = data["e7674bf0-9ddd-4bd8-8430-39c1d56f93b4"];
            }
            this.#isoParamter[operId] = params;

        }
        return params;
    }

    //#endregion

    //#region 生成CSharp

    //生成CSharp代码
    static ConvertCSharp(dgid, startid, nodes, customDefines, udsCode) {

        //获取配置信息
        var dataIn = {
            "resTypeId": "cc5b3d69-e0af-4661-978d-4a0214007e6c",
            "viewId": "1c387b56-f372-4059-96b0-01f87da25381",
            "row": 0,
            "source": "资源类型",
            "matching": [
                {
                    "relId": "resource_detail_id",
                    "compare": "=",
                    "val": dgid
                }
            ]
        };

        //let result = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify(dataIn), '', {
        //    udsCode: udsCode
        //});
        //let url = result.Data[0]["4dd312bb-1984-40dd-9aa9-c241d9f7e98d"];

        const codeParts = [];
        const writeNodes = {};
        let expCodes = {};

        //using
        codeParts.push(`using System;`);
        codeParts.push(`using System.IO;`);
        codeParts.push(`using System.Text;`);
        codeParts.push(`using System.Data;`);
        codeParts.push(`using System.Xml;`);
        codeParts.push(`using System.Linq;`);
        codeParts.push(`using System.Text.Json.Nodes;`);
        codeParts.push(`using System.Collections.Generic;`);
        codeParts.push(`using System.Threading.Tasks;`);
        codeParts.push(`using System.Collections.Concurrent;`);
        codeParts.push(`using HCSRunTimeLibrary;`);

        codeParts.push(`namespace FlowRunCode {`);

        let className = this.#replaceString(dgid);
        codeParts.push(`public class F${className}:IFlowRun {`);
        //内部变量
        codeParts.push(`public string FlowId => "${dgid}";`);
        codeParts.push(`public ServiceSettingBase ServiceSetting { get; set; } = new FunctionServiceSetting();`);

        //构造函数
        codeParts.push(`public F${className}() {`);
        //初始化配置参数

        codeParts.push(`  }`);

        //调用函数
        codeParts.push(`public async Task<FlowFeedBackInfo> Call(string bodyNode, Dictionary<string, object> parameter){`);
        codeParts.push(`FlowContext context = new FlowContext(FlowId, bodyNode, parameter);
   FlowFeedBackInfo feedBackInfo = new FlowFeedBackInfo();
   try
   {
            await f${this.#replaceString(startid)}(context);
            feedBackInfo.ReturnMsg = context.ReturnMsg;
   }
            catch (Exception ex)
            {
                feedBackInfo.ReturnMsg = ex.Message;
                feedBackInfo.IsError = true;
            }
            feedBackInfo.Parameter = parameter;

            return feedBackInfo;`);

        codeParts.push('}');

        this.#writeCSharpForNode(startid, nodes, codeParts, customDefines, writeNodes, expCodes);

        codeParts.push('}}');

        //codeParts.push(`globalThis["F${className}"] = F${className};`);

        return codeParts.join('\n');
    }

    static #writeCSharpForNode(nodeid, nodes, codeParts, customDefines, writeNodes, expCodes) {
        // 如果 nodeid 为空、null 或 undefined，则直接返回
        if (!nodeid) {
            return;
        }
        //判断环节是否已经输出
        if (writeNodes[nodeid]) {
            return;
        }
        writeNodes[nodeid] = "已生成";
        const node = nodes.find(o => o.id === nodeid);
        if (!node) return;
        // 根据节点类型生成代码
        switch (node.type) {
            case 'START':
                {
                    this.#writeCSharpNameFunction(nodeid, codeParts);
                    this.#writeCallCSharpFunction(node.nextId, codeParts);
                    codeParts.push(`}`);

                    this.#writeCSharpForNode(node.nextId, nodes, codeParts, customDefines, writeNodes, expCodes);
                }
                break;
            case 'END'://结束
                {
                    this.#writeCSharpNameFunction(nodeid, codeParts);
                    let pvalue = node.property.find(o => o.name == "返回值");
                    if (pvalue && pvalue.value)
                        codeParts.push(`context.ReturnMsg = context.GetParamValue("${pvalue.value}");`);
                    codeParts.push(`}`);
                }
                return;
            case 'BREAK'://退出
                {
                    this.#writeCSharpNameFunction(nodeid, codeParts);
                    let pvalue = node.property.find(o => o.name == "返回值");
                    if (pvalue && pvalue.value)
                        codeParts.push(`context.ReturnMsg = context.GetParamValue("${pvalue.value}");`);
                    codeParts.push(`context.IsBreak = true;`);
                    codeParts.push(`}`);
                }
                return;
            case 'MULTIPLECONDITION'://多条件
                {
                    this.#writeCSharpNameFunction(nodeid, codeParts);
                    let expValue = node.property.find(o => o.name == "条件表达式");
                    let expFunctionName = `exp${this.#replaceString(nodeid)}`;
                    codeParts.push(`string v = ${expFunctionName}(context)?.ToString();`);
                    codeParts.push(`switch(v) {`);
                    let options = node.property.find(o => o.name == "逻辑分支");
                    let defaultid;
                    for (const option of options.value) {
                        if (option.name == "默认") {
                            defaultid = option.nextId;
                        }
                        else {
                            codeParts.push(`  case "${option.name}":`);
                            this.#writeCallCSharpFunction(option.nextId, codeParts);
                            codeParts.push(`    break;`);
                        }
                    }
                    codeParts.push("default:")
                    if (defaultid) {
                        this.#writeCallCSharpFunction(defaultid, codeParts);
                    }
                    else {
                        //异常
                        codeParts.push(`throw new Exception(\$"参数【\${v}没有找到后续分支");`);
                    }
                    codeParts.push(`break;`);
                    codeParts.push(`}}`);

                    for (const option of options.value) {
                        this.#writeCSharpForNode(option.nextId, nodes, codeParts, customDefines, writeNodes, expCodes);
                    }

                    this.#writeCSharpExp(expFunctionName, expValue, codeParts);

                }
                break;
            case 'CONDITION'://条件判断
                {
                    this.#writeCSharpNameFunction(nodeid, codeParts);
                    let expValue = node.property.find(o => o.name == "条件表达式");
                    let expFunctionName = `exp${this.#replaceString(nodeid)}`;
                    codeParts.push(`bool v = Convert.ToBoolean(${expFunctionName}(context));`);
                    codeParts.push(`if(v) {`);
                    this.#writeCallCSharpFunction(node.nextTrueId, codeParts);
                    codeParts.push(`} else {`);
                    this.#writeCallCSharpFunction(node.nextFalseId, codeParts);
                    codeParts.push(`}`);
                    codeParts.push(`}`);

                    this.#writeCSharpForNode(node.nextTrueId, nodes, codeParts, customDefines, writeNodes, expCodes);
                    this.#writeCSharpForNode(node.nextFalseId, nodes, codeParts, customDefines, writeNodes, expCodes);

                    this.#writeCSharpExp(expFunctionName, expValue, codeParts);
                }
                break;
            case 'CUSTOMPROCESS'://自定义操作
                this.#writeCSharpOperationNode(node, nodes, codeParts, customDefines, writeNodes);
                break;
            case 'LOOP'://循环
                this.#writeCSharpLoopNode(node, nodes, codeParts, customDefines, writeNodes, expCodes);
                break;
            default:
                {
                    let currentItem = customDefines[node.type];
                    let classCtor = globalThis[node.type];
                    if (!classCtor) {
                        let code = `globalThis["${node.type}"]=${currentItem["3874ac53-932a-4f91-ad89-62ef185ab2a9"]}`;
                        eval(code);//执行JS
                        classCtor = globalThis[node.type];
                    }
                    const classObj = new classCtor();
                    let code = classObj.getCodeCSharp(node, expCodes);
                    this.#writeCSharpNameFunction(nodeid, codeParts);
                    codeParts.push(code);

                    this.#writeCallCSharpFunction(node.nextId, codeParts);
                    codeParts.push(`}`);

                    this.#writeCSharpForNode(node.nextId, nodes, codeParts, customDefines, writeNodes, expCodes);
                }

        }
    }

    static #writeCSharpNameFunction(id, codeParts) {

        codeParts.push(`private async Task f${this.#replaceString(id)}(FlowContext context) {`);
    }


    //输出方法调用
    static #writeCallCSharpFunction(id, codeParts) {
        codeParts.push(`await this.f${this.#replaceString(id)}(context);`);
    }

    //输出CSharp表达式计算函数
    static #writeCSharpExp(expFunctionName, expSetting, codeParts) {
        codeParts.push(`private object ${expFunctionName}(FlowContext context) {`);
        let decodeStr = decodeURIComponent(expSetting.value);
        let expressionStatment = JSON.parse(decodeStr);
        let expCode = expressionStatment.code;
        if (expCode.indexOf("return") < 0) {
            codeParts.push(`return ${expCode};`);
        }
        else {
            codeParts.push(expCode);
        }
        codeParts.push(`}`);
    }

    //输出循环节点
    static #writeCSharpLoopNode(node, nodes, codeParts, customDefines, writeNodes, expCodes) {
        this.#writeCSharpNameFunction(node.id, codeParts);

        let sourceValue = node.property.find(o => o.name == "来源");
        if (sourceValue && sourceValue.value) {

        }
        else {
            throw new Error(`[${node.text}]循环节点必须设置来源`);
        }

        let filter = node.property.find(o => o.name == "过滤内容");
        if (filter && filter.value) {
            codeParts.push(`JsonNode forData = context.GetParamValue("${sourceValue.value}") as JsonNode; 
            if (forData == null)
            {
                throw new Exception("循环变量类型应该是JsonNode");
            }`);

            codeParts.push(`JsonArray datas = forData["${filter.value}"] as JsonArray; 
            if (datas == null)
            {
                throw new Exception("[${filter.value}]过滤结果类型应该是JsonArray");
            }`);

        }
        else {//没有过滤那么应该是JSON数组
            codeParts.push(`JsonArray datas = context.GetParamValue("${sourceValue.value}") as JsonArray; 
            if (datas == null)
            {
                throw new Exception("没有过滤的情况下循环变量类型应该是JsonArray");
            }`);
        }

        let value = node.property.find(o => o.name == "值");
        let childStartId = this.#replaceString(node.childStartId);
        codeParts.push(`JsonArray reust = new JsonArray();
            for (int i = 0; i < datas.Count; i++)
            {
                var item = datas[i];
                FlowContext contextnew = context.Clone();
                contextnew.SetParamValue("${value.value}", item);

                await this.f${childStartId}(contextnew);

                if (contextnew.IsBreak)
                {
                    break;
                }

                JsonObject j = new JsonObject();
                j["index"] = i;
                if (contextnew.ReturnMsg == null)
                {
                    j["msg"] = null;
                }
                else if (contextnew.ReturnMsg is JsonNode jnode)
                {
                    j["msg"] = jnode;
                }
                else
                {
                    j["msg"] = contextnew.ReturnMsg.ToString();
                }
                reust.Add(j);
            }`);

        let pvalue = node.property.find(o => o.name == "返回值");
        if (pvalue && pvalue.value)
            codeParts.push(`context.SetParamValue("${pvalue.value}", reust);`);

        this.#writeCallCSharpFunction(node.nextId, codeParts);
        codeParts.push(`}`);

        this.#writeCSharpForNode(node.childStartId, nodes, codeParts, customDefines, writeNodes, expCodes);
        this.#writeCSharpForNode(node.nextId, nodes, codeParts, customDefines, writeNodes, expCodes);
    }

    //输出Csharp操作过程节点
    static #writeCSharpOperationNode(node, nodes, codeParts, customDefines, writeNodes) {

    }

    //#endregion
    static {
        window.dgGenerateCode = dgGenerateCode;
    }
}