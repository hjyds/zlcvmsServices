import { ChartsApi } from "/runtime/module/zlcharts/chartsapi.js?v=[import-ver]";
import { OperationExec } from "/runtime/operation/operation.js?v=[import-ver]";

/**
 * 子类实现方法
 * InitData
 * LoadCharts
 * Resize
 * EnterDesignMode
 * QuitDesignMode
 * 
 */
export class ChartsPlugin {
    _baseConfig;//关系图基础配置
    _chartsConfig;//构造关系图的配置
    _graphConfig;//资源图形定义
    _setting;//组件配置

    _chartsInstance; //关系图实例
    _owner;

    _ele;

    _nodeItem = [];
    _links = [];
    _chartNodes = [];
    _iid;//图形实例id
    _nodeStyleMeta = {};

    // 节点位置追踪变量
    _lastPlacementX = 0;
    _lastPlacementY = 0;
    _nodeSpacing = 300; // 节点之间的水平间距
    _verticalSpacing = 500; // 节点之间的垂直间距

    /**
     * option:{图形类型:"",...}
     * @param {any} option
     */
    constructor({ owner, iid, graphConfig, setting }) {
        this._owner = owner;
        this._iid = iid;

        this._setting = setting;
        this._graphConfig = graphConfig;
        let { 要素类型数据, 图形类型明细数据, 图形框架明细数据, 对码数据, 图形内容配置 } = graphConfig;
        let 主结构 = JSON.parse(图形框架明细数据["aec013e3-d079-49b5-a485-f329ea3fe7b8"]);
        this.节点样式 = {};
        this.线条样式 = {};
        for (let i = 0; i < 要素类型数据.length; i++) {
            const 要素类型 = 要素类型数据[i];
            let 要素明细ID = 要素类型["0ea3a5d7-75e7-4aa4-936a-1123d624cc59"];
            let 要素内容 = JSON.parse(要素类型["c7304e62-1ef6-4f1c-a45c-d834f76cbb5c"]);
            let 当前要素图形类型配置 = 图形内容配置.find(item => item.resource_detail_id == 要素明细ID);
            let 模板子结构 = 当前要素图形类型配置["74114367-2631-4cf2-9652-91e4ce1a8b71"];
            let 配置对码 = 对码数据.filter(item => item["dae63d13-2d20-4ff5-80c6-0e58fea1c76a"] == 当前要素图形类型配置['resource_detail_id'] && item["61c17fe8-d4ba-47ca-8ed4-710c30c6b341"] == "定义");
            if (当前要素图形类型配置["c16f4bb9-12c5-4929-a63e-1f33123108d5"] == "节点") {
                try {
                    const typeId = 要素类型["b759c2a5-19c7-45ce-9375-e17467eab61f"];
                    const refreshInterval = Number(要素类型["8754d06e-9d14-46c1-b5e1-234f59c6cd9a"]) || 0;
                    this.节点样式[typeId] = [];
                    this._nodeStyleMeta[typeId] = {
                        typeId,
                        refreshInterval,
                        hasConditionalStyle: false,
                        viewId: 要素类型["a56b668d-0568-4890-9bfd-4335d7c487ca"] ?? null,
                        elementDetailId: 要素类型.resource_detail_id,
                        elementConfig: 要素类型
                    };
                    if (refreshInterval > 0) {
                        //设置了刷新间隔
                        //获取条件样式
                        let 条件样式配置 = ChartsApi.GetExpStyle(要素类型.resource_detail_id);
                        //组装最终JSON
                        for (let k = 0; k < 条件样式配置.length; k++) {
                            const 条件样式 = 条件样式配置[k];
                            let 样式要素内容 = JSON.parse(条件样式["9b6090df-be55-474b-80a2-1bc2dddba7bf"]);
                            let 子结构 = this.#cssAnalysis(配置对码, 样式要素内容, 模板子结构);
                            let jsonObj = JSON.parse(子结构);
                            let 条件样式JSON = {};
                            条件样式JSON["Exp"] = 条件样式["04a70762-2ad6-48f8-8024-5271738cec70"];
                            条件样式JSON["Style"] = this.#convertSvgNodeStyle(jsonObj, 样式要素内容);
                            this.节点样式[typeId].push(条件样式JSON);
                        }
                    }
                    let 子结构 = this.#cssAnalysis(配置对码, 要素内容, 模板子结构);
                    let jsonObj = JSON.parse(子结构);
                    this.节点样式[typeId].push({
                        "Exp": "true",
                        "Style": this.#convertSvgNodeStyle(jsonObj, 要素内容)
                    });
                    this._nodeStyleMeta[typeId].hasConditionalStyle = this.节点样式[typeId].some(item => item?.Exp && item.Exp !== "true");
                }
                catch (error) {
                    zlHint.Error("解析节点样式时发生错误！当前节点：" + 要素类型.detail_name);
                }
            } else if (当前要素图形类型配置["c16f4bb9-12c5-4929-a63e-1f33123108d5"] == "线条") {
                let 子结构 = this.#cssAnalysis(配置对码, 要素内容, 模板子结构);
                let jsonObj = JSON.parse(子结构);
                try {
                    this.线条样式[要素类型["9a7896dd-a5e7-451d-a283-0d740cb88cd0"]] = jsonObj;
                } catch (error) {
                    zlHint.Error("解析线条样式时发生错误！当前线条：" + 要素类型.detail_name);
                }
            }
        }
        this._baseConfig = 主结构;
    }

    #cssAnalysis(配置对码, 要素内容,子结构) {
        for (let j = 0; j < 配置对码.length; j++) {
            const 对码 = 配置对码[j];
            if (要素内容) {
                子结构 = 子结构.replace(new RegExp(`${对码["7a7aac34-c725-470a-95b2-d592f72c2184"]}`, "g"), 要素内容[对码["0eaaabd6-4cc2-4990-b441-3e49cefc2c56"]] ? 要素内容[对码["0eaaabd6-4cc2-4990-b441-3e49cefc2c56"]] : "");
            }
        }
        return 子结构;
    }

    #convertSvgNodeStyle(jsonObj, 要素内容) {
        if (jsonObj?.style?.["shape"] !== "svg") {
            return jsonObj;
        }
        if (!jsonObj) jsonObj = {};
        if (!jsonObj.style) jsonObj.style = {};

        const style = jsonObj.style;

        let 节点SVG = 要素内容?.["节点SVG"] || "";
        const SVG文本位置 = 要素内容?.["SVG文本位置"] || "down";
        const 节点背景颜色 = 要素内容?.["节点背景颜色"];
        const 节点文本颜色 = 要素内容?.["节点文本颜色"];
        const 字体大小 = 要素内容?.["字体大小（px）"];

        if (节点文本颜色) style["color"] = 节点文本颜色;
        if (字体大小) style["font-size"] = Number(字体大小) || 字体大小;
        style["shape"] = "ellipse";

        if (!节点SVG) {
            return jsonObj;
        }

        // 节点本体背景透明，只显示 SVG
        style["background-color"] = "transparent";
        style["background-opacity"] = 0;

        if (节点背景颜色 != "") {
            节点SVG = 节点SVG.replace(/fill="[^"]*"/g, `fill="${this.#getColor(节点背景颜色)}"`);
            节点SVG = 节点SVG.replace(/<path\b(?![^>]*\bfill=)/g, `<path fill="${this.#getColor(节点背景颜色)}"`);
        }

        const width = Number(style["width"]) || 64;
        const height = Number(style["height"]) || 64;

        style["background-image"] = `data:image/svg+xml;utf8,${encodeURIComponent(节点SVG)}`;
        style["background-fit"] = "contain";
        style["background-repeat"] = "no-repeat";
        style["background-position-x"] = "50%";
        style["background-position-y"] = "50%";
        style["background-image-containment"] = "over";

        if (!style["width"]) style["width"] = width;
        if (!style["height"]) style["height"] = height;

        delete style["text-margin-x"];
        delete style["text-margin-y"];

        // 位置映射：
        // center|居中,left|左侧,right|右侧,up|上部,down|下部
        switch (SVG文本位置) {
            case "center":
                style["text-halign"] = "center";
                style["text-valign"] = "center";
                break;

            case "left":
                style["text-halign"] = "left";
                style["text-valign"] = "center";
                style["text-margin-x"] = -8;
                break;

            case "right":
                style["text-halign"] = "right";
                style["text-valign"] = "center";
                style["text-margin-x"] = 8;
                break;

            case "up":
                style["text-halign"] = "center";
                style["text-valign"] = "top";
                style["text-margin-y"] = -8;
                break;

            case "down":
            default:
                style["text-halign"] = "center";
                style["text-valign"] = "bottom";
                style["text-margin-y"] = 8;
                break;
        }

        return jsonObj;
    }

    #getColor(colorValue) {
        if (colorValue.startsWith("var(")) {
            let varName = colorValue.substring(4, colorValue.length - 1);
            return getComputedStyle(document.body).getPropertyValue(varName);
        }/*
        else if (colorValue.startsWith("rgb")) {
            return this.#rgbaToHex(colorValue);
        }*/
        else {
            return colorValue;
        }
    }

    DeepMerge(target, source) {
        if (typeof target !== 'object' || typeof source !== 'object') {
            return source;
        }

        for (const key in source) {
            if (source.hasOwnProperty(key)) {
                if (target.hasOwnProperty(key)) {
                    target[key] = this.DeepMerge(target[key], source[key]);
                } else {
                    target[key] = source[key];
                }
            }
        }

        return target;
    }

    /**
     * 深拷贝样式对象，避免运行时修改影响原始配置。
     * @param {Object|null} style - 原始样式对象，可能是 Cytoscape 样式对象或 null。
     * @returns {Object|null} 克隆后的样式对象；当入参为空时返回 null。
     */
    CloneStyle(style) {
        if (!style) return null;
        return JSON.parse(JSON.stringify(style));
    }

    /**
     * 规范化 Cytoscape 样式配置格式，兼容不同来源的样式配置结构差异。
     * @param {Object|null} styleConfig - 样式配置，可能是 `{ style: {...} }` 或直接的 style 对象。
     * @returns {Object|null} 可直接传给 `cyNode.style(...)` 的纯样式对象；当入参为空时返回 null。
     */
    NormalizeCyStyle(styleConfig) {
        if (!styleConfig) return null;
        return styleConfig.style ?? styleConfig;
    }

    /**
     * 获取节点样式规则
     * @param {string} typeId - 节点类型ID
     * @returns {Array} 样式规则数组
     */
    GetNodeStyleRules(typeId) {
        return this.节点样式[typeId] ?? [];
    }

    /**
     * 获取节点类型对应的运行时样式元数据。
     * @param {string} typeId - 节点类型ID。
     * @returns {Object|null} 样式元数据对象，包含刷新间隔、条件样式视图ID等；不存在时返回 null。
     */
    GetNodeStyleMeta(typeId) {
        return this._nodeStyleMeta[typeId] ?? null;
    }

    /**
     * 判断某个节点类型是否启用了条件样式。
     * @param {string} typeId - 节点类型ID。
     * @returns {boolean} `true` 表示存在可参与表达式判断的条件样式，`false` 表示只有默认样式。
     */
    HasConditionalStyle(typeId) {
        return this.GetNodeStyleMeta(typeId)?.hasConditionalStyle === true;
    }

    /**
     * 获取节点类型的条件样式刷新间隔。
     * @param {string} typeId - 节点类型ID。
     * @returns {number} 刷新间隔，单位秒；未配置时返回 0。
     */
    GetNodeStyleRefreshInterval(typeId) {
        return this.GetNodeStyleMeta(typeId)?.refreshInterval ?? 0;
    }

    /**
     * 获取条件样式专用的视图ID。
     * @param {string} typeId - 节点类型ID。
     * @returns {string|null} 条件样式取数和表达式上下文使用的视图ID；未配置时返回 null。
     */
    GetNodeStyleViewId(typeId) {
        // 条件样式计算使用的是独立明细视图，不一定等于业务节点展示用的视图。
        // 这里单独提供读取入口，避免后续代码误用 node.data.view。
        return this.GetNodeStyleMeta(typeId)?.viewId ?? null;
    }

    /**
     * 获取节点类型的默认样式。
     * @param {string} typeId - 节点类型ID。
     * @returns {Object|null} 默认 Cytoscape 样式对象；未找到规则时返回 null。
     */
    GetDefaultNodeStyle(typeId) {
        const rules = this.GetNodeStyleRules(typeId);
        if (!Array.isArray(rules) || rules.length === 0) return null;
        const defaultRule = rules.find(item => item?.Exp === "true") ?? rules[rules.length - 1];
        return this.CloneStyle(this.NormalizeCyStyle(defaultRule?.Style));
    }

    /**
     * 解析节点运行时样式
     * @param {string} typeId - 节点类型ID，用于定位该类型下的条件样式规则。
     * @param {Object} nodeData - 当前节点的运行时数据对象，主要用于补充上下文信息。
     * @param {Object|null} latestDetailData - 条件样式专用明细数据，表达式中的字段值从这里读取。
     * @returns {Object|null} 当前节点最终命中的 Cytoscape 样式对象；没有规则时返回默认样式或 null。
     */
    ResolveNodeRuntimeStyle(typeId, nodeData, latestDetailData) {
        const rules = this.GetNodeStyleRules(typeId);
        const expressionData = latestDetailData;
        const styleMeta = this.GetNodeStyleMeta(typeId);
        const runtimeViewId = styleMeta?.viewId;
        let contextView = null;
        try {
            if (runtimeViewId) {
                // 优先尝试使用配置的编辑视图获取
                contextView = window.PublicBaseHelper.GetResourceViewDataForSetUp(runtimeViewId, false, null, true);
            }
            if (!contextView) {
                // 无配置情况下使用All视图
                contextView = ChartsApi.GetAllViewData(typeId);
            }
        } catch (error) {
            console.warn(`关系图节点条件样式视图上下文加载失败，typeId=${typeId}, viewId=${runtimeViewId}`, error);
        }
        const resourceContext = {
            ...(contextView ?? {}),
            ViewInfo: contextView
        };
        const expressionContext = {
            View: contextView,
            Resource: resourceContext,
            GetCurrentData() {
                return expressionData;
            },
            GetColumns() {
                return contextView?.view_columns ?? [];
            },
            GetCurrentColumn() {
                return {};
            },
            GetParentLinkData() {
                return [];
            }
        };

        if (rules.length > 1) {
            for (let i = 0; i < rules.length; i++) {
                const rule = rules[i];
                // Exp === "true" 约定为兜底默认样式，不参与条件判断。
                if (!rule?.Exp || rule.Exp === "true") continue;

                let expResult = false;
                try {
                    expResult = OperationExec.Expression(rule.Exp, expressionContext, expressionData);
                } catch (error) {
                    zlHint.Error(`关系图节点条件样式表达式执行失败，typeId=${typeId}`, error);
                }
                if (expResult) {
                    return this.CloneStyle(this.NormalizeCyStyle(rule.Style));
                }
            }
        }
        return this.CloneStyle(this.NormalizeCyStyle(this.GetDefaultNodeStyle(typeId)));
    }

    static GetGraphicConfig(graphConfigId) {
        return this.GetChartData(graphConfigId);
    }

    async LinkRefresh(field, value, option, linkConditionType) {
        this._ele = option?.ele;
        this._chartsConfig = JSON.parse(JSON.stringify(this._baseConfig));
        this.LinkRefreshLoadData(this._chartsConfig, { "resource_detail_id": value });
        this.LoadChart(this._ele);
    }

    InitData(config) {

    }

    /**获取图形类型的相关数据 */
    static GetChartData(typeId) {
        let 要素类型数据 = ChartsApi.GetElementTypeData(typeId);
        let 图形类型明细数据 = ChartsApi.GetGraphicTypeData(typeId);
        if (图形类型明细数据.length == 0) return null;
        图形类型明细数据 = 图形类型明细数据[0];
        let 图形框架 = 图形类型明细数据["cc816e1e-2d21-4d83-9c1f-d45df3e3f477"];
        let 图形框架明细数据 = ChartsApi.GetGraphicFrameworkData(图形框架);
        if (图形框架明细数据.length == 0) return null;
        图形框架明细数据 = 图形框架明细数据[0];
        let 内容资源 = 图形框架明细数据["resource_detail_id"];
        let 对码数据 = ChartsApi.GetRigthCodeDataByFramework(内容资源);
        let 图形内容配置 = ChartsApi.GetContentResourcesData(内容资源);
        return {
            要素类型数据,
            图形类型明细数据,
            图形框架,
            图形框架明细数据,
            对码数据,
            图形内容配置
        }
    }


    LoadCharts(ele, sava_sign) {
        this._ele = ele;
        this._chartsConfig = JSON.parse(JSON.stringify(this._baseConfig));
        this.InitData(this._chartsConfig, sava_sign);

    }

    Refresh() {
        this.LoadCharts(this._ele);
    }

    Resize() {
        if (this._chartsInstance?.resize) this._chartsInstance.resize();
    }

    _relationshipCache = new Map(); // {nodeId: data[]}
    GetRelationshipData(nodeId) {
        try {
            const response = hrsGet(`/api/FormalResourceType/GetResourceTypeRelByResTypeId?resTypeId=${nodeId}`, "");
            return response.Data;
        } catch (error) {
            return [];
        }
    }

    GetRelationshipDataById(id) {
        try {
            let response = hrsPost(`/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId`, JSON.stringify({
                "resTypeId": "c8e743fc-30d2-476b-b397-926c1f3a5053",
                "viewId": "cbebbfcb-9770-ad35-b5b8-7d68707e41f9",
                "source": "资源类型",
                "matching": [
                    {
                        "compare": "",
                        "relId": "693dca37-09d0-4d7b-a128-d437d5fd94ab",
                        "val": ""
                    },
                    {
                        "compare": "",
                        "relId": "27f79ea8-b844-44ec-91f7-f9f27d83d6cd",
                        "val": ""
                    }
                ]
            }), "");
            let allData = response.Data;
            let relationships = [];
            allData.forEach(item => {
                if (item["799dd276-076a-43b2-bd14-a1710587d4e3"] === id) {
                    //正向关系
                    relationships.push({
                        "上级节点": item["799dd276-076a-43b2-bd14-a1710587d4e3"],
                        "上级名称": item["799dd276-076a-43b2-bd14-a1710587d4e3_Name"],
                        "上级节点类型": "7aac8f4c-60de-42a1-ac2a-430d2ae362f3",
                        "下级节点": item["fb669814-bcad-428b-a083-374432af7f6c"],
                        "下级名称": item["fb669814-bcad-428b-a083-374432af7f6c_Name"],
                        "下级节点类型": "7aac8f4c-60de-42a1-ac2a-430d2ae362f3",
                        "关系名称": item["detail_name"],
                        "关系id": item["resource_detail_id"],
                        "关系": item["resource_type_id"]
                    });
                }

                if (item["fb669814-bcad-428b-a083-374432af7f6c"] === id) {
                    //反向关系
                    relationships.push({
                        "上级节点": item["fb669814-bcad-428b-a083-374432af7f6c"],
                        "上级名称": item["fb669814-bcad-428b-a083-374432af7f6c_Name"],
                        "上级节点类型": "7aac8f4c-60de-42a1-ac2a-430d2ae362f3",
                        "下级节点": item["799dd276-076a-43b2-bd14-a1710587d4e3"],
                        "下级名称": item["799dd276-076a-43b2-bd14-a1710587d4e3_Name"],
                        "下级节点类型": "7aac8f4c-60de-42a1-ac2a-430d2ae362f3",
                        "关系名称": item["detail_name"],
                        "关系id": item["resource_detail_id"],
                        "关系": item["resource_type_id"]
                    });
                }
            });
            response = hrsPost(`/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId`, JSON.stringify({
                "resTypeId": "c8e743fc-30d2-476b-b397-926c1f3a5053",
                "viewId": "cbebbfcb-9770-ad35-b5b8-7d68707e41f9",
                "source": "资源类型",
                "matching": [
                    {
                        "compare": "=",
                        "relId": "799dd276-076a-43b2-bd14-a1710587d4e3",
                        "val": id
                    }
                ]
            }), "");
            allData = response.Data;
            allData.forEach(item => {
                if (relationships.find(rel => {
                    return rel["关系id"] === item["resource_detail_id"];
                })) return;

                if (item["799dd276-076a-43b2-bd14-a1710587d4e3"] === id || item["fb669814-bcad-428b-a083-374432af7f6c"] === id) {
                    //正向关系
                    relationships.push({
                        "上级节点": item["799dd276-076a-43b2-bd14-a1710587d4e3"],
                        "上级名称": item["799dd276-076a-43b2-bd14-a1710587d4e3_Name"],
                        "上级节点类型": "7aac8f4c-60de-42a1-ac2a-430d2ae362f3",
                        "下级节点": item["fb669814-bcad-428b-a083-374432af7f6c"],
                        "下级名称": item["fb669814-bcad-428b-a083-374432af7f6c_Name"],
                        "下级节点类型": "7aac8f4c-60de-42a1-ac2a-430d2ae362f3",
                        "关系名称": item["detail_name"],
                        "关系id": item["resource_detail_id"],
                        "关系": item["resource_type_id"]
                    });
                }
            });
            return relationships;
        } catch (error) {
            return [];
        }
    }

    GetRelationshipDataByIdByDirection(id, 方向) {
        try {
            const response = hrsPost(`/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId`, JSON.stringify({
                "resTypeId": "c8e743fc-30d2-476b-b397-926c1f3a5053",
                "viewId": "cbebbfcb-9770-ad35-b5b8-7d68707e41f9",
                "source": "资源类型",
                "matching": [
                    {
                        "compare": "",
                        "relId": "693dca37-09d0-4d7b-a128-d437d5fd94ab",
                        "val": ""
                    },
                    {
                        "compare": "",
                        "relId": "27f79ea8-b844-44ec-91f7-f9f27d83d6cd",
                        "val": ""
                    }
                ]
            }), "");
            let allData = response.Data;
            let relationships = [];
            allData.forEach(item => {
                switch (方向) {
                    case "单向向上": // 正向关系
                        if (item["799dd276-076a-43b2-bd14-a1710587d4e3"] === id) {
                            relationships.push({
                                "上级节点": item["799dd276-076a-43b2-bd14-a1710587d4e3"],
                                "上级名称": item["799dd276-076a-43b2-bd14-a1710587d4e3_Name"],
                                "上级节点类型": "7aac8f4c-60de-42a1-ac2a-430d2ae362f3",
                                "下级节点": item["fb669814-bcad-428b-a083-374432af7f6c"],
                                "下级名称": item["fb669814-bcad-428b-a083-374432af7f6c_Name"],
                                "下级节点类型": "7aac8f4c-60de-42a1-ac2a-430d2ae362f3",
                                "关系名称": item["detail_name"],
                                "关系id": item["resource_detail_id"],
                                "关系": item["resource_type_id"]
                            });
                        }
                        break;
                    case "单向向下": // 反向关系
                        if (item["fb669814-bcad-428b-a083-374432af7f6c"] === id) {
                            relationships.push({
                                "上级节点": item["799dd276-076a-43b2-bd14-a1710587d4e3"],
                                "上级名称": item["799dd276-076a-43b2-bd14-a1710587d4e3_Name"],
                                "上级节点类型": "7aac8f4c-60de-42a1-ac2a-430d2ae362f3",
                                "下级节点": item["fb669814-bcad-428b-a083-374432af7f6c"],
                                "下级名称": item["fb669814-bcad-428b-a083-374432af7f6c_Name"],
                                "下级节点类型": "7aac8f4c-60de-42a1-ac2a-430d2ae362f3",
                                "关系名称": item["detail_name"],
                                "关系id": item["resource_detail_id"],
                                "关系": item["resource_type_id"]
                            });
                        }
                        break;
                    case "双向":
                        if (item["799dd276-076a-43b2-bd14-a1710587d4e3"] === id || item["fb669814-bcad-428b-a083-374432af7f6c"] === id) {
                            relationships.push({
                                "上级节点": item["799dd276-076a-43b2-bd14-a1710587d4e3"],
                                "上级名称": item["799dd276-076a-43b2-bd14-a1710587d4e3_Name"],
                                "上级节点类型": "7aac8f4c-60de-42a1-ac2a-430d2ae362f3",
                                "下级节点": item["fb669814-bcad-428b-a083-374432af7f6c"],
                                "下级名称": item["fb669814-bcad-428b-a083-374432af7f6c_Name"],
                                "下级节点类型": "7aac8f4c-60de-42a1-ac2a-430d2ae362f3",
                                "关系名称": item["detail_name"],
                                "关系id": item["resource_detail_id"],
                                "关系": item["resource_type_id"]
                            });
                        }
                        break;
                }
            });
            return relationships;
        } catch (error) {
            return [];
        }
    }

    GetRelationshipDataByIdAndRelIds(id, 线条,节点) {
        try {
            let relationships = [];
            let resRelIds = $.map(线条, (rel) => {
                let 对应节点 = 节点.find(m => m['b759c2a5-19c7-45ce-9375-e17467eab61f'] === rel["b450b2df-5b6c-4d5f-9a50-7d7c3ddecccd_fb669814-bcad-428b-a083-374432af7f6c"]);
                if (对应节点) {
                    return rel["9a7896dd-a5e7-451d-a283-0d740cb88cd0"];
                }
            });
            if (resRelIds.length == 0) {
                return [];
            }
            //获取关系数据
            const ret = hrsPost(`/api/FormalResourceDetailRel/GetResourceDetailRels`, JSON.stringify({
                "resId": "",
                "resDetailId": id,
                "resRelIds": resRelIds,
                "direc": 0,
                "level": 1
            }), "");

            let data = ret.Data;
            data.forEach(item => {
                relationships.push({
                    "上级节点": item["resource_detail_id"],
                    "上级名称": item["resource_detail_name"],
                    "上级节点类型": item["resource_id"],
                    "下级节点": item["val_resource_detail_id"],
                    "下级名称": item["val_resource_detail_name"],
                    "下级节点类型": item["val_resource_id"],
                    "关系名称": item["resource_detail_rel_name"],
                    "关系id": item["resource_detail_rel_id"],
                    "关系": item["resource_type_rel_id"],
                    "层级": item["level"]
                });
            });
            return relationships;
        } catch (error) {
            return [];
        }
    }

    GetRelationshipDataByIdAndRelIdsByDirection(id, 线条, 节点,方向) {
        try {

            let relationships = [];
            线条.forEach(rel => {
                let 对应节点 = 节点.find(m => m['b759c2a5-19c7-45ce-9375-e17467eab61f'] === rel["b450b2df-5b6c-4d5f-9a50-7d7c3ddecccd_fb669814-bcad-428b-a083-374432af7f6c"]);
                if (!对应节点) return; //如果没有对应的节点，则跳过
                let 上级 = rel["b450b2df-5b6c-4d5f-9a50-7d7c3ddecccd_16bab38d-9615-43c2-8bca-01538f3cc098"];
                let 下级 = rel["b450b2df-5b6c-4d5f-9a50-7d7c3ddecccd_b2405a11-33be-4152-a698-c34002a48916"];
                let 关系 = rel["9a7896dd-a5e7-451d-a283-0d740cb88cd0"];
                let data1 = [];
                let data2 = [];
                switch (方向) {
                    case "单向向上": // 正向关系
                        //正向关系
                        const response1 = hrsPost(`/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId`, JSON.stringify({
                            "resTypeId": 关系,
                            "source": "资源类型",
                            "matching": [{
                                "relId": 上级,
                                "compare": "=",
                                "val": id
                            }]
                        }), "");
                        data1 = response1.Data;
                        break;
                    case "单向向下": // 反向关系
                        //反向关系
                        const response2 = hrsPost(`/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId`, JSON.stringify({
                            "resTypeId": 关系,
                            "source": "资源类型",
                            "matching": [{
                                "relId": 下级,
                                "compare": "=",
                                "val": id
                            }]
                        }), "");
                        data2 = response2.Data;
                        break;
                    case "双向":
                        //正向关系
                        const response3 = hrsPost(`/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId`, JSON.stringify({
                            "resTypeId": 关系,
                            "source": "资源类型",
                            "matching": [{
                                "relId": 上级,
                                "compare": "=",
                                "val": id
                            }]
                        }), "");
                        data1 = response3.Data;
                        //反向关系
                        const response4 = hrsPost(`/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId`, JSON.stringify({
                            "resTypeId": 关系,
                            "source": "资源类型",
                            "matching": [{
                                "relId": 下级,
                                "compare": "=",
                                "val": id
                            }]
                        }), "");
                        data2 = response4.Data;
                        break;
                }
                let data = [...data1, ...data2];
                data.forEach(item => {
                    relationships.push({
                        "上级节点": item[上级],
                        "上级名称": item[上级 + "_Name"],
                        "上级节点类型": rel["b450b2df-5b6c-4d5f-9a50-7d7c3ddecccd_799dd276-076a-43b2-bd14-a1710587d4e3"],
                        "下级节点": item[下级],
                        "下级名称": item[下级 + "_Name"],
                        "下级节点类型": rel["b450b2df-5b6c-4d5f-9a50-7d7c3ddecccd_fb669814-bcad-428b-a083-374432af7f6c"],
                        "关系名称": item["detail_name"],
                        "关系id": item["resource_detail_id"],
                        "关系": 关系
                    });
                });
            });
            return relationships;
        } catch (error) {
            return [];
        }
    }

    GetRelationshipDataByDirection(id, 线条, 节点,方向){
        try {
            let relationships = [];
            let resRelIds = $.map(线条,(rel) => {
                let 对应节点 = 节点.find(m => m['b759c2a5-19c7-45ce-9375-e17467eab61f'] === rel["b450b2df-5b6c-4d5f-9a50-7d7c3ddecccd_fb669814-bcad-428b-a083-374432af7f6c"]);
                if (对应节点){
                    return rel["9a7896dd-a5e7-451d-a283-0d740cb88cd0"];
                }
            });
            if(resRelIds.length==0){
                return [];
            }
            let direc = 0;
            switch (方向) {
                case "单向向上": // 正向关系
                    direc = 2;
                    break;
                case "单向向下": // 反向关系
                    direc = 1;
                    break;
                case "双向":
                    break;
            }
            //获取关系数据
            const ret = hrsPost(`/api/FormalResourceDetailRel/GetResourceDetailRels`, JSON.stringify({
                "resId": "",
                "resDetailId": id,
                "resRelIds": resRelIds,
                "direc": direc,
                "level": this._setting?.深度 || 4
            }), "");
            let data = ret.Data;
            data.forEach(item => {
                relationships.push({
                    "上级节点": item["resource_detail_id"],
                    "上级名称": item["resource_detail_name"],
                    "上级节点类型": item["resource_id"],
                    "下级节点": item["val_resource_detail_id"],
                    "下级名称": item["val_resource_detail_name"],
                    "下级节点类型": item["val_resource_id"],
                    "关系名称": item["resource_detail_rel_name"],
                    "关系id": item["resource_detail_rel_id"],
                    "关系": item["resource_type_rel_id"],
                    "层级": item["level"]
                });
            });
            return relationships;
        } catch (error) {
            return [];
        }
    }

    /**
     * 插入通用图形节点
     * @param {any} paras
     * @returns
     */
    AddUniversalGraphicalNode(paras, isSave) {
        let data = [];
        for (var i = 0; i < paras.length; i++) {
            let p = paras[i];
            data.push({
                "save_sign": 0,
                "resource_view_id": "b09c00f1-c132-4276-a48c-93b3a8dfe0e1",
                "resource_type_id": "f44cd32b-7847-41cc-99f5-ae4d71502a8e",
                "source": "资源类型",
                "resource_detail_id": p.id,
                "ed78e2d2-c816-420c-8813-f2cd4dc8dc46": p.name,
                "1b8212c7-7b21-4fb4-94a5-452764fd4da7": p.resId,
                "3ef868c8-47fd-4a97-a46e-393b72dde61b": p.resTypeId
            });
        }
        let ret = ChartsApi.AddUniversalGraphicalNode(data);
        if (!ret) return;

        if (isSave) {
            this._nodeItem.push(...data);
        } else {
            this._nodeItem = data;
        }
        this.AddTheRelationshipBetweenGeneralGraphicsAndNodes(paras, isSave);

        return ret;
    }

    /**
     * 插入通用图形与节点的关系
     * @param {any} paras
     * @returns
     */
    AddTheRelationshipBetweenGeneralGraphicsAndNodes(paras, isSave) {
        let id = this._iid;
        let data = [];
        for (var i = 0; i < paras.length; i++) {
            let p = paras[i];
            data.push({
                "save_sign": 0,
                "resource_detail_id": uuid(),
                "6227a481-4c8f-4c82-a193-fcf5979f368e": p.x,
                "6b04aa6d-3220-4cf0-a310-1945ab938699": p.y,
                "d74ab53f-0a1e-4cfc-a911-13dda99b9afb": p.id,
                "resource_view_id": "a6fdc915-07e3-4874-acd1-2e8472360f32",
                "resource_type_id": "af77a32f-fd0e-4ce3-9389-90a69fde43e9",
                "source": "资源类型",
                "d4028b50-c16f-4a20-a6b5-d62515259ea5": id
            });
        }
        let ret = ChartsApi.AddTheRelationshipBetweenGeneralGraphicsAndNodes(data);
        if (!ret) return;

        if (isSave) {
            this._chartNodes.push(...data);
        } else {
            this._chartNodes = data;
        }

        return ret.Data;
    }

    /**
     * 删除通用图形节点
     * @param {any} paras
     * @returns
     */
    DeleteUniversalGraphicalNode(paras) {
        const deleteData = [];
        for (var i = 0; i < paras.length; i++) {
            let p = paras[i];
            deleteData.push({
                "save_sign": 2,
                "delete_rel": true,
                "resource_view_id": "b09c00f1-c132-4276-a48c-93b3a8dfe0e1",
                "resource_type_id": "f44cd32b-7847-41cc-99f5-ae4d71502a8e",
                "source": "资源类型",
                "resource_detail_id": p.id,
            });
        }
        let ret = ChartsApi.DeleteUniversalGraphicalNode(deleteData);
        if (!ret) return;

        this._nodeItem = this._nodeItem.filter(node => {
            const shouldDelete = deleteData.some(
                deleteItem => deleteItem.resource_detail_id === node.resource_detail_id
            );
            return !shouldDelete;
        });
        this.DeleteTheRelationshipBetweenGeneralGraphicsAndNodes(paras);
        return ret.Data;
    }

    /**
    * 删除通用图形与节点的关系
    * @param {any} paras
    * @returns
    */
    DeleteTheRelationshipBetweenGeneralGraphicsAndNodes(paras) {
        const deleteData = [];
        for (var i = 0; i < paras.length; i++) {
            let p = paras[i];
            deleteData.push(...this._chartNodes
                .filter(m => m["d74ab53f-0a1e-4cfc-a911-13dda99b9afb"] === p.id)
                .map(m => ({
                    resource_detail_id: m.resource_detail_id,
                    "delete_rel": true,
                    "resource_view_id": "a6fdc915-07e3-4874-acd1-2e8472360f32",
                    "resource_type_id": "af77a32f-fd0e-4ce3-9389-90a69fde43e9",
                    "source": "资源类型",
                    "save_sign": 2,
                }))
            );
        }
        let ret = ChartsApi.DeleteTheRelationshipBetweenGeneralGraphicsAndNodes(deleteData);
        if (!ret) return;

        this._chartNodes = this._chartNodes.filter(node => {
            const shouldDelete = deleteData.some(
                deleteItem => deleteItem.resource_detail_id === node.resource_detail_id
            );
            return !shouldDelete;
        });
        return ret.Data;
    }


    /**
     * 插入节点与节点关系
     * @param {any} paras
     * @returns
     */
    AddNodeToNodeRelationship(paras, isSave) {
        let id = this._iid;
        let data = [];
        for (var i = 0; i < paras.length; i++) {
            let p = paras[i];
            data.push({
                "save_sign": 0,
                "resource_detail_id": p.id,
                "resource_view_id": "fd83e054-ea1b-4dc1-9ae5-ad9fbbacb222",
                "ef365388-3663-485b-afcb-b7ae44807b1a": p["起点"],
                "e361dc5f-8693-4e4c-9128-8eaf4d9f2561": p["终点"],
                "76ac898f-72e1-4e5e-a5f6-924617a5304f": p["名称"],
                "resource_type_id": "ea5a1ede-9275-485c-ab91-5b9e2c2248a9",
                "7a557eb2-b1c9-41e5-bfdb-62c3429b38e1": p["关系id"],
                "12678a73-ddcb-44de-8aae-06d0885694d5": p["关系"],
                "source": "资源类型",
                "5b0753ee-a880-4ceb-8e65-df446fb0a3c5": id
            });
        }
        let ret = ChartsApi.AddNodeToNodeRelationship(data); 
        if (!ret) return;

        if (isSave) {
            this._links.push(...data);
        } else {
            this._links = data;
        }
        if (!ret) {
            return null;
        }
        return ret;
    }

    /**
     * 删除节点与节点关系
     * @param {any} paras
     * @returns
     */
    DeleteNodeToNodeRelationship(paras) {
        const deleteData = [];
        for (let i = 0; i < paras.length; i++) {
            let p = paras[i];
            deleteData.push({
                "save_sign": 2,
                "delete_rel": true,
                "resource_detail_id": p.id,
                "resource_view_id": "fd83e054-ea1b-4dc1-9ae5-ad9fbbacb222",
                "resource_type_id": "ea5a1ede-9275-485c-ab91-5b9e2c2248a9",
                "source": "资源类型",
            });
        }
        let ret = ChartsApi.DeleteNodeToNodeRelationship(deleteData); 
        if (!ret) return;

        this._links = this._links.filter(node => {
            // 检查 deleteData 数组中是否存在与当前 node.resource_detail_id 匹配的项
            const shouldDelete = deleteData.some(
                deleteItem => deleteItem.resource_detail_id === node.resource_detail_id
            );

            // 如果 shouldDelete 是 true，则表示要删除，filter 需要 false 才能将其滤除
            // 所以我们返回 !shouldDelete
            return !shouldDelete;
        });

        return ret.Data;
    }


    /**
     * 触发操作
     * @param {any} operation
     * @param {any} selectNode
     */
    async TriggeredOperation(operation, selectNode) {
        let _this = this;

        let { operationType, operationName, displayType } = operation;
        let { id, name } = selectNode;
        let nodeData = this._nodeItem.find(item => item["resource_detail_id"] == id);
        let resId = nodeData?.["1b8212c7-7b21-4fb4-94a5-452764fd4da7"];
        let option = {};
        switch (operationType) {
            case "fbf5742b-5a7f-422a-9078-dee4bc8a7d11": {
                //查看明细
                const resInfo = ChartsApi.GetResourceDetailAndViewByViewIdAndShowId(resId);
                if (!resInfo) return;
                const resData = resInfo.Data;
                const resView = resInfo.View;
                //获取视图中的表格展现
                const viewShows = resView.ViewShows;
                if (viewShows.length == 0) {
                    layer.alert("请给对应资源配置视图和展现，且必须要有表格展现");
                    return;
                }
                const findShow = viewShows.find(m => m.ViewShowType === "zl-qmlist");
                if (!findShow) {
                    layer.alert("默认视图必须配置类型为【列表】的展现");
                    return;
                }
                option = {
                    type: 1,
                    moveOut: true,
                    shadeClose: true,
                    title: '明细数据',
                    shade: 0.3,
                    area: ['1050px', '80%'],
                    // btn: ['确定', '取消'],
                    content: `<div class="chart-resource_details-container"><zl-qmlist class="chart-resource_details"></zl-qmlist></div>`,
                    success: function (layerObj, index) {
                        //使用表格展现数据
                        const prop = findShow.Prop ?? {};
                        prop.虚拟加载 = true;
                        const tableOption = {
                            view: resView,
                            viewShow: findShow,
                            prop: prop,
                            data: resData ?? [],   //数据
                            useAsComponent: true
                        }
                        const $qmTable = layerObj.find(".chart-resource_details");
                        $qmTable[0].option = tableOption;
                    },
                    yes: function (index, layerObj) {
                        layer.close(index);
                    }
                };

                let barWidth = document.querySelector(".zl-bar").offsetWidth;
                let domTreeWidth = document.querySelector(".zl-content-side").offsetWidth;
                option.area = [window.innerWidth - barWidth - domTreeWidth + "px", '30%'];
                option.offset = 'rb';
                option.shade = 0.1;
                option.shadeClose = true; // 点击遮罩区域，关闭弹层
                option.closeBtn = 0;
                option.maxmin = false; // 允许全屏最小化
                //pupPara.anim = 'slideLeft';
                option.move = false;
                option.id = 'zl-sidebar';
                option.skin = "no-header";
                layer.open(option);
                break;
            }
            case "f96f96ff-84f8-41b7-b501-32109913a74c": {
                //查看结构
                option = {
                    type: 1,
                    moveOut: true,
                    title: operationName,
                    shade: 0.3,
                    area: ['80vw', '40vh'],
                    btn: ["关闭"],
                    zIndex: 9,
                    content: `<div class="relation-right-side rightsider">
                        <div class="relation-right-side">                        
                            <div class="relation-right-side-div">
                                <div class="accordion" id="accordionRelation">
                                    <div class="card">
                                        <div class="card-header" id="headingThree">
                                            <h2 class="mb-0">
                                                <div class="btn btn-link btn-block text-left" type="button" data-toggle="collapse" data-target="#collapseThree" aria-expanded="true" aria-controls="collapseThree">
                                                    资源属性<svg t="1737372271230" class="icon relation-arrow-svg" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="7572" width="10" height="10"><path d="M512 950.855L0 73.141h1024z" fill="currentColor" p-id="7573"></path></svg>
                                                </div>
                                            </h2>
                                        </div>
                                        <div id="collapseThree" class="collapse show" aria-labelledby="headingThree" data-parent="">
                                            <div class="card-body">
                                                <table class="table propStructTable">
                                                    <thead>
                                                        <tr>
                                                            <th>引用名称</th>
                                                            <th>属性名称</th>
                                                            <th>数据类型</th>
                                                            <th>公共属性</th>
                                                            <th>属性说明</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody></tbody>
                                                </table>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="card">
                                        <div class="card-header" id="headingFour">
                                            <h2 class="mb-0">
                                                <div class="btn btn-link btn-block text-left" type="button" data-toggle="collapse" data-target="#collapseFour" aria-expanded="true" aria-controls="collapseFour">
                                                    视图展现<svg t="1737372271230" class="icon relation-arrow-svg" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="7572" width="10" height="10"><path d="M512 950.855L0 73.141h1024z" fill="currentColor" p-id="7573"></path></svg>
                                                </div>
                                            </h2>
                                        </div>
                                        <div id="collapseFour" class="collapse show" aria-labelledby="headingFour" data-parent="">
                                            <div class="card-body">
                                                <div class="table-head">视图</div>
                                                <div class="view-exhibit-50">
                                                <table class="table viewTable">
                                                        <thead>
                                                        <tr>
                                                            <th>视图名称</th>
                                                            <th>视图类型</th>
                                                        </tr>
                                                        </thead>
                                                        <tbody></tbody>
                                                    </table>
                                                </div>
                                                <div class="table-head">展现</div>
                                                <div class="view-exhibit-50">
                                                    <table class="table showTable">
                                                        <thead>
                                                        <tr>
                                                            <th>展现名称</th>
                                                        </tr>
                                                        </thead>
                                                        <tbody></tbody>
                                                    </table>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                        </div>
                    </div>
                    </div>`,
                    success: function (layero, index) {
                        let propList = layero.find(".propStructTable");
                        let viewList = layero.find(".viewTable");
                        let showList = layero.find(".showTable");
                        let propData = ChartsApi.GetResourceProp(resId);
                        propList.find("tbody").empty();
                        let propHtml = "";
                        propData.forEach(item => {
                            propHtml += `<tr>
                                <td>${item["6ce4336f-4cb3-4164-83d0-bf6f716d6a0d"]}</td>
                                <td>${item.detail_name}</td>
                                <td>${item["3415e353-8339-4fa5-8207-e974dd2b052e_d83d09e7-9b4d-df11-b1a7-9997e7637eca_Name"]}</td>
                                <td>${item["3415e353-8339-4fa5-8207-e974dd2b052e_5012fca1-6216-4533-a5f9-664b67591fb3"] == "True" ? "是" : "否"}</td>
                                <td></td>
                            </tr>`;
                        });
                        propList.find("tbody").html(propHtml);
                        let viewData = ChartsApi.GetResourceView(resId);
                        viewList.find("tbody").empty();
                        let viewHtml = "";
                        viewData.forEach(item => {
                            viewHtml += `<tr viewid="${item["resource_detail_id"]}">
                                <td>${item.detail_name}</td>
                                <td>${item["ade50130-42f1-3b27-1bc8-f99314c56f51"]}</td>
                            </tr>`;
                        });
                        viewList.find("tbody").html(viewHtml);

                        //绑定视图表格行选中事件
                        viewList.find("tbody").on("click", "tr", function (event) {
                            let viewId = $(this).attr("viewid");
                            $(".selected-row").removeClass("selected-row");
                            $(this).addClass("selected-row");
                            let showData = ChartsApi.GetResourceViewShow(viewId);
                            showList.find("tbody").empty();
                            let showHtml = "";
                            showData.forEach(item => {
                                showHtml += `<tr><td>${item.detail_name}</td></tr>`;
                            });
                            showList.find("tbody").html(showHtml);
                        });

                        // 默认选中第一行并触发点击事件
                        if (viewData.length > 0) {
                            viewList.find("tbody tr:first").addClass("selected-row");
                            viewList.find("tbody tr:first").trigger("click");
                        }
                    }
                };
                sideLayer.open(option);
                break;
            }
            case "f7a032b6-6e87-43b3-8a3e-1556dcdcd893": {
                //删除节点
                layer.confirm(`确定删除节点【${name}】及其关系？`, { icon: 2, title: '警告' }, (index) => {
                    const selectedElements = _this._chartsInstance.elements(':selected');
                    let nodes = _this._chartsInstance.options().elements.nodes;
                    let deleteNode = nodes.filter(item => item.data.id === id);
                    const deleteNodeParas = deleteNode.map(node => ({
                        "id": node.data.id,
                    }));
                    if (deleteNodeParas.length > 0) {
                        this.DeleteUniversalGraphicalNode(deleteNodeParas);
                    }
                    let links = _this._chartsInstance.options().elements.edges;
                    let deleteLinks = links.filter(m => m.data.source === id || m.data.target === id);
                    const deleteLinkParas = deleteLinks.map(node => ({
                        "id": node.data.id,
                    }));
                    if (deleteLinkParas.length > 0) {
                        this.DeleteNodeToNodeRelationship(deleteLinkParas);
                    }
                    //从图形中移除节点和连接
                    _this._chartsInstance.remove(selectedElements);
                    //从数据中移出节点跟连接
                    _this._chartsInstance.options().elements.nodes = nodes.filter(item => item.data.id !== id);
                    _this._chartsInstance.options().elements.edges = links.filter(m => m.data.source !== id && m.data.target !== id);
                    layer.close(index);
                });

                break;
            }
            case "c45d6d9d-a288-4f5d-90d9-a1e8a6aca1ad": {
                //图形节点数据
                let nodes = _this._chartsInstance.options().elements.nodes;
                let newNodes = [];
                let links = _this._chartsInstance.options().elements.edges;
                let newLinks = [];
                // 获取关系数据
                let relationshipData = [];
                const nowNode = {
                    id: resId,
                    gid: nodeData["resource_detail_id"],
                    name: this.FormatNodeText(name),
                    typeId: nodeData["3ef868c8-47fd-4a97-a46e-393b72dde61b"] // 获取节点类型ID
                }
                //扩展所有
                if (_this.图形明细类型 == "资源类型") {
                    relationshipData = _this.GetRelationshipDataById(resId);
                } else if (_this.图形明细类型 == "资源明细") {
                    relationshipData = _this.GetRelationshipDataByIdAndRelIds(resId, _this.图形线条, _this.节点);
                }
                let existingLinks = _this._chartsInstance.edges().map(edge => edge.data('relId'));
                relationshipData = relationshipData.filter(relation => !existingLinks.includes(relation.关系id));
                //处理当前图形新增的下级明细数据：由于拿不到新增明细跟当前的关系ID
                relationshipData = relationshipData.filter(relation=>{
                    if(relation.上级节点 == resId){
                        if(_this._nodeItem.find(item => item["1b8212c7-7b21-4fb4-94a5-452764fd4da7"] == relation.下级节点)){
                            return false;
                        }
                    }
                    if(relation.下级节点 == resId){
                        if(_this._nodeItem.find(item => item["1b8212c7-7b21-4fb4-94a5-452764fd4da7"] == relation.上级节点)){
                            return false;
                        }
                    }
                    return true;
                })
                relationshipData.forEach(relation => {
                    let targetNode = null;
                    let isForward = false;
                    // 判断关系方向
                    if (relation.上级节点 === nowNode.id) {
                        let gid = nodes.find(item => {
                            return item.data.resId === relation.下级节点;
                        })?.data?.id;
                        // 正向关系
                        targetNode = {
                            id: relation.下级节点,
                            gid: gid ? gid : uuid(),
                            name: this.FormatNodeText(relation.下级名称),
                            typeId: relation.下级节点类型
                        };
                        isForward = true;
                    } else if (relation.下级节点 === nowNode.id) {
                        let gid = nodes.find(item => {
                            return item.data.resId === relation.上级节点;
                        })?.data?.id;
                        // 反向关系
                        targetNode = {
                            id: relation.上级节点,
                            gid: gid ? gid : uuid(),
                            name: this.FormatNodeText(relation.上级名称),
                            typeId: relation.上级节点类型
                        };
                        isForward = false;
                    }
                    //查看关系的方向
                    let relInfo = this.图形线条.find(rel => rel["9a7896dd-a5e7-451d-a283-0d740cb88cd0"] == relation.关系);
                    if (relInfo) {
                        let direction = (relInfo["77477796-0e80-46e4-a06e-b2ea7f1d35bb"] === "反向" ? false : true);
                        if (!direction) {
                            isForward = !isForward;
                        }
                    }

                    if (targetNode) {
                        // 添加目标节点（如果不存在）
                        if (!nodes.some(node => node.data.id === targetNode.gid)) {
                            nodes.push({
                                "data": {
                                    "id": targetNode.id,
                                    "gid": targetNode.gid,
                                    "name": targetNode.name,
                                    "typeId": targetNode.typeId
                                },
                                "position": {
                                    "x": null,
                                    "y": null,
                                },
                                "style": this.GetDefaultNodeStyle(targetNode.typeId)
                            });
                            newNodes.push({
                                "data": {
                                    "id": targetNode.id,
                                    "gid": targetNode.gid,
                                    "name": targetNode.name,
                                    "typeId": targetNode.typeId
                                },
                                "position": {
                                    "x": null,
                                    "y": null,
                                },
                                "style": this.GetDefaultNodeStyle(targetNode.typeId)
                            });
                        }
                        let linkId = guid();
                        links.push({
                            "data": {
                                "id": linkId,
                                "source": isForward ? nowNode.gid : targetNode.gid,
                                "target": isForward ? targetNode.gid : nowNode.gid,
                                "label": relation.关系名称,
                                "color": null,
                                "lineColor": null,
                                "relId": relation.关系id,
                                "typeId": relation.关系
                            },
                            "style": this.线条样式[relation.关系]?.style
                        });
                        newLinks.push({
                            "data": {
                                "id": linkId,
                                "source": isForward ? nowNode.gid : targetNode.gid,
                                "target": isForward ? targetNode.gid : nowNode.gid,
                                "label": relation.关系名称,
                                "color": null,
                                "lineColor": null,
                                "relId": relation.关系id,
                                "typeId": relation.关系
                            },
                            "style": this.线条样式[relation.关系]?.style
                        });
                    }
                })
                // 获取当前选中节点的位置
                let currentNode = this._chartsInstance?.options()?.elements?.nodes?.find(node => 
                    node.data.id === nowNode.gid
                );
                
                // 计算新列的X坐标
                let startX;
                let startY = 100; // 默认从顶部开始放置

                if (currentNode) {
                    // 计算右侧第一列的X坐标（当前列 + 一个间距）
                    startX = currentNode.position.x + this._nodeSpacing;
                    
                    // 检查这一列是否已经存在节点
                    let hasNodesInColumn = false;
                    let maxY = 0;
                    this._chartsInstance?.options()?.elements?.nodes?.forEach(node => {
                        // 检查是否在同一列（考虑浮点数误差）
                        if (Math.abs(node.position.x - startX) < 1) {
                            hasNodesInColumn = true;
                            maxY = Math.max(maxY, node.position.y);
                        }
                    });

                    // 如果这列已有节点，从最下方开始放置
                    if (hasNodesInColumn) {
                        startY = maxY + this._verticalSpacing;
                    }
                    // 如果这列没有节点，使用默认的startY=100
                } else {
                    // 如果是第一个节点
                    startX = 100;
                }

                newNodes.forEach((node, index) => {
                    node.data.resId = node.data.id;
                    node.data.id = node.data.gid;

                    // 在确定的列中垂直放置节点
                    node.position.x = startX;
                    node.position.y = startY + (index * this._verticalSpacing);
                });

                //保存数据
                let nodeParas = [];
                newNodes.forEach(node => {
                    nodeParas.push({
                        "id": node.data.id,
                        "resId": node.data.resId,
                        "name": node.data.name?.replaceAll(" ", ""),
                        "x": node.position.x,
                        "y": node.position.y,
                        "resTypeId": node.data.typeId
                    });
                });
                if (nodeParas.length > 0) {
                    _this.AddUniversalGraphicalNode(nodeParas, true);
                }
                let linkParas = [];
                newLinks.forEach(link => {
                    linkParas.push({
                        "id": link.data.id,
                        "起点": link.data.source,
                        "终点": link.data.target,
                        "名称": link.data.label,
                        "关系id": link.data.relId,
                        "关系": link.data.typeId
                    });
                });
                if (linkParas.length > 0) {
                    _this.AddNodeToNodeRelationship(linkParas, true);
                }
                _this.Refresh();
                break;
            }
            case 'c1b25e1d-627d-4ff0-a8f2-ccdbe6a39896': {
                //切换单个显示
                if (!selectNode.dom) return;

                let nodeHide = selectNode.dom.querySelector(".zl-view-main-hide");
                if (nodeHide) {
                    nodeHide.classList.remove("zl-view-main-hide");
                }
                else {
                    nodeHide = selectNode.dom.querySelector(".zl-view-main");
                    if (nodeHide) nodeHide.classList.add("zl-view-main-hide");
                }
                break;
            }
            case 'c60ce9b4-e2b5-4c8b-885a-96f579ccc4f3': {
                //切换所有显示
                let nodes = _this._ele.querySelectorAll(".zl-view-main-hide");

                if (nodes.length > 0) {
                    nodes.forEach(function (node) {
                        node.classList.remove("zl-view-main-hide");
                    });
                }
                else {
                    nodes = _this._ele.querySelectorAll(".zl-view-main");

                    if (nodes.length > 0) {
                        nodes.forEach(function (node) {
                            node.classList.add("zl-view-main-hide");
                        });
                    }
                }

                break;
            }
            case 'fa262781-080d-478c-9ffa-c82d84267829': {
                //打开页面
                let { typeId, resId, name } = selectNode;
                if ("c22a36b5-fe3d-165f-bfaa-b3e5b34199df" != typeId) {
                    layer.msg("当前节点不是页面");
                    return;
                }
                let url = `/${webapi.sysName}/pageWithNav?pageid=${resId}`;
                let newWindow = window.open(url, '_blank');
                if (newWindow) {
                    try {
                        newWindow.document.title = name;
                    } catch (e) {
                    }
                }
                break;
            }
            case 'bd6fab0f-e461-408e-ba21-955be46d2655': {
                //修改明细节点
                if (_this.图形明细类型 == "资源明细") {
                    let resTypeId = nodeData["3ef868c8-47fd-4a97-a46e-393b72dde61b"];
                    let relNode = _this.节点.find(nd => nd["b759c2a5-19c7-45ce-9375-e17467eab61f"] == resTypeId);
                    let relViewId = relNode["a56b668d-0568-4890-9bfd-4335d7c487ca"];
                    let relViewShowId = relNode["f51ac726-694c-41f6-ae6b-16c9ac32fbbd"];
                    let nowDetailId = resId;
                    let option = {
                        relViewId,
                        relViewShowId,
                        nowDetailId
                    };
                    //修改节点
                    let retData = await this.SaveNextDetail(option, "修改");
                    //修改关系图形节点名称
                    if (retData) {
                        //图形节点数据
                        let nodeData = this._nodeItem.find(item => item["1b8212c7-7b21-4fb4-94a5-452764fd4da7"] == nowDetailId);
                        if (nodeData) {
                            nodeData["ed78e2d2-c816-420c-8813-f2cd4dc8dc46"] = retData.detail_name;
                            nodeData.sava_sign = 1;
                            let ret = ChartsApi.AddUniversalGraphicalNode([nodeData]);
                            //图形节点实例
                            let graphNode = this._chartsInstance.nodes().find(n => n.data('id') === nodeData["resource_detail_id"]);
                            graphNode.data('name', retData.detail_name);
                        }
                    }
                } else {
                    throw new Error("当前图形明细类型不是资源明细，无法修改明细节点");
                }
                break;
            }
            case 'e1fea1c1-688f-43e0-b0a9-7167951c2771': {
                //删除明细
                if (_this.图形明细类型 == "资源明细") {
                    layer.confirm(`确定删除明细节点【${name}】及其关联关系以及对应资源明细？<br><span style="color:red;font-size:12px;">(若存在仅依赖此节点的关联节点，也将一并删除)</span>`, { icon: 3, title: '删除警告' }, (index) => {
                        let allNodes = _this._chartsInstance.options().elements.nodes;
                        let allLinks = _this._chartsInstance.options().elements.edges;

                        let nodesToDeleteSet = new Set([id]);
                        let linksToDeleteSet = new Set();

                        let directLinks = allLinks.filter(l => l.data.source === id || l.data.target === id);
                        directLinks.forEach(l => linksToDeleteSet.add(l.data.id));
                        let neighborNodeIds = new Set();
                        directLinks.forEach(l => {
                            let neighborId = (l.data.source === id) ? l.data.target : l.data.source;
                            neighborNodeIds.add(neighborId);
                        });

                        neighborNodeIds.forEach(neighborId => {
                            let neighborLinks = allLinks.filter(l => l.data.source === neighborId || l.data.target === neighborId);
                            let remainingLinksCount = 0;
                            neighborLinks.forEach(l => {
                                if (!linksToDeleteSet.has(l.data.id)) {
                                    remainingLinksCount++;
                                }
                            });

                            if (remainingLinksCount === 0) {
                                nodesToDeleteSet.add(neighborId);
                            }
                        });
                        let deleteNodeParas = [];
                        let resNodes = [];
                        nodesToDeleteSet.forEach(nodeId => {
                            let nodeItem = allNodes.find(n => n.data.id === nodeId);
                            let itemNodeData = this._nodeItem.find(item => item["resource_detail_id"] == nodeId);
                            if (nodeItem) {
                                let nodeResId = itemNodeData["1b8212c7-7b21-4fb4-94a5-452764fd4da7"];
                                let nodeResTypeId = itemNodeData["3ef868c8-47fd-4a97-a46e-393b72dde61b"];
                                let relNode = _this.节点.find(nd => nd["b759c2a5-19c7-45ce-9375-e17467eab61f"] == nodeResTypeId);
                                let relViewId = relNode["a56b668d-0568-4890-9bfd-4335d7c487ca"];
                                resNodes.push({
                                    "save_sign": 2,
                                    "resource_detail_id": nodeResId,
                                    "resource_view_id": relViewId,
                                    "resource_type_id": nodeResTypeId,
                                    "source": "资源类型"
                                });
                                deleteNodeParas.push({
                                    "id": nodeItem.data.id,
                                    "resId": nodeItem.data.resId 
                                });
                            }
                        });

                        let deleteLinkParas = [];
                        linksToDeleteSet.forEach(linkId => {
                            let linkItem = allLinks.find(l => l.data.id === linkId);
                            if (linkItem) {
                                deleteLinkParas.push({
                                    "id": linkItem.data.id,
                                    "relId": linkItem.data.relId // 如果后端需要关系ID
                                });
                            }
                        });
                        if (resNodes.length > 0) {
                            let ret = hrsPost('/api/FormalResourceDetail/SaveResourceDetails', JSON.stringify({ "resDetails": resNodes, "resource_view_id": "" }), "");
                            if (!ret.Success) {
                                throw new Error("删除明细节点失败：" + ret.Message);
                                return;
                            }
                        }
                        if (deleteNodeParas.length > 0) {
                            this.DeleteUniversalGraphicalNode(deleteNodeParas);
                        }
                        if (deleteLinkParas.length > 0) {
                            this.DeleteNodeToNodeRelationship(deleteLinkParas);
                        }

                        let elementsToRemove = _this._chartsInstance.collection();
                        nodesToDeleteSet.forEach(nodeId => {
                            elementsToRemove = elementsToRemove.add(_this._chartsInstance.getElementById(nodeId));
                        });
                        linksToDeleteSet.forEach(linkId => {
                            elementsToRemove = elementsToRemove.add(_this._chartsInstance.getElementById(linkId));
                        });
                        _this._chartsInstance.remove(elementsToRemove);
                        _this._chartsInstance.options().elements.nodes = allNodes.filter(n => !nodesToDeleteSet.has(n.data.id));
                        _this._chartsInstance.options().elements.edges = allLinks.filter(l => !linksToDeleteSet.has(l.data.id));
                        layer.close(index);
                        layer.msg("删除成功");
                    });

                } else {
                    throw new Error("当前图形明细类型不是资源明细，无法删除明细节点");
                }
                break;
            }
            case 'cb59192b-0107-4071-9df8-43dfc92caaed': {
                //删除关系线条：直接删除关系数据，并移除删除后的单个节点
                const linkId = selectNode.id;
                const linkName = selectNode.label || "关系";

                layer.confirm(`确定删除关系线条【${linkName}】？<br><span style="color:red;font-size:12px;">(若两端节点因此变成游离节点，将一并删除)</span>`, { icon: 3, title: '删除警告' }, (index) => {
                    let deleteLinkParas = [{
                        "id": selectNode.id,
                        "relId": selectNode.relId // 后端可能需要的业务关系ID
                    }];
                    let nodesToDeleteSet = new Set();
                    let allNodes = _this._chartsInstance.options().elements.nodes;
                    let allLinks = _this._chartsInstance.options().elements.edges;
                    const endPointNodeIds = [selectNode.source, selectNode.target];

                    endPointNodeIds.forEach(nodeId => {
                        let cyNode = _this._chartsInstance.getElementById(nodeId);
                        if (cyNode && cyNode.length > 0) {
                            let connectedEdges = cyNode.connectedEdges();
                            if (connectedEdges.length === 1 && connectedEdges[0].id() === linkId) {
                                nodesToDeleteSet.add(nodeId);
                            }
                            else if (connectedEdges.length === 0) {
                                nodesToDeleteSet.add(nodeId);
                            }
                        }
                    });
                    let deleteNodeParas = [];
                    nodesToDeleteSet.forEach(nodeId => {
                        let nodeItem = allNodes.find(n => n.data.id === nodeId);
                        if (nodeItem) {
                            deleteNodeParas.push({
                                "id": nodeItem.data.id,
                                "resId": nodeItem.data.resId,
                                "name": nodeItem.data.name
                            });
                        }
                    });
                    if (deleteNodeParas.length > 0) {
                        this.DeleteUniversalGraphicalNode(deleteNodeParas);
                    }
                    if (deleteLinkParas.length > 0) {
                        this.DeleteNodeToNodeRelationship(deleteLinkParas);
                        //删除关系明细
                        let nowLink = _this.图形线条.find(rel => rel["9a7896dd-a5e7-451d-a283-0d740cb88cd0"] == selectNode.typeId);
                        let nowDetailId = selectNode.relId;
                        let resTypeId = selectNode.typeId;
                        let relViewId = nowLink["c76e8146-e755-41e2-9e81-dbbf7760520a"];
                        let relViewShowId = nowLink["8bffff35-0c98-49c3-add4-2c9499780609"];
                        let paras = [{
                            "save_sign": 2,
                            "delete_rel": true,
                            "resource_detail_id": nowDetailId,
                            "resource_view_id": relViewId,
                            "resource_type_id": resTypeId
                        }];
                        let ret = hrsPost('/api/FormalResourceDetail/SaveResourceDetails', JSON.stringify({ "resDetails": paras, "resource_view_id": "" }), "");
                        if (!ret.Success) {
                            throw new Error("删除关系明细失败：" + ret.Message);
                            return;
                        }
                    }

                    let elementsToRemove = _this._chartsInstance.collection();
                    elementsToRemove = elementsToRemove.add(_this._chartsInstance.getElementById(linkId));
                    nodesToDeleteSet.forEach(nodeId => {
                        elementsToRemove = elementsToRemove.add(_this._chartsInstance.getElementById(nodeId));
                    });
                    _this._chartsInstance.remove(elementsToRemove);
                    _this._chartsInstance.options().elements.nodes = allNodes.filter(n => !nodesToDeleteSet.has(n.data.id));
                    _this._chartsInstance.options().elements.edges = allLinks.filter(l => l.data.id !== linkId && !nodesToDeleteSet.has(l.data.source) && !nodesToDeleteSet.has(l.data.target));

                    layer.close(index);
                    layer.msg("删除成功");
                });
                break;
            }
            case 'd23c1bd7-3952-44c3-a02b-d56bba086fb2': {
                //修改关系线条
                if (_this.图形明细类型 == "资源明细") {
                    let linkId = selectNode.id;
                    let nowLink = _this.图形线条.find(rel => rel["9a7896dd-a5e7-451d-a283-0d740cb88cd0"] == selectNode.typeId);
                    let nowDetailId = selectNode.relId;
                    let resTypeId = selectNode.typeId;
                    let relViewId = nowLink["c76e8146-e755-41e2-9e81-dbbf7760520a"];
                    let relViewShowId = nowLink["8bffff35-0c98-49c3-add4-2c9499780609"];
                    let option = {
                        relViewId,
                        relViewShowId,
                        nowDetailId
                    };
                    //修改关系名称
                    let retData = await this.SaveNextDetail(option, "修改");
                    if (retData) {
                        //修改关系图实例线条名称
                        let nowDetail = this._links.find(lnk => lnk["7a557eb2-b1c9-41e5-bfdb-62c3429b38e1"] == nowDetailId);
                        nowDetail.save_sign = 1;
                        nowDetail["76ac898f-72e1-4e5e-a5f6-924617a5304f"] = retData.detail_name;
                        let apiRes = hrsPost('/api/FormalResourceDetail/SaveResourceDetail', JSON.stringify(nowDetail), "");
                        if (!apiRes.Success) {
                            throw new Error("修改关系明细失败：" + apiRes.Message);
                        }
                        //更新界面显示
                        const newLabel = retData.detail_name;
                        let cyEdge = _this._chartsInstance.getElementById(linkId);
                        if (cyEdge) {
                            cyEdge.data('label', newLabel);
                            cyEdge.data('name', newLabel);
                        }

                        let internalEdges = _this._chartsInstance.options().elements.edges;
                        let edgeItem = internalEdges.find(e => e.data.id === linkId);
                        if (edgeItem) {
                            edgeItem.data.label = newLabel;
                            edgeItem.data.name = newLabel;
                        }
                    }
                } else {
                    throw new Error("当前图形明细类型不是资源明细，无法修改明细节点");
                }
                break;
            }

        }
    }

    EnterDesignMode() {

    }

    QuitDesignMode() {

    }

    // 获取图中所有节点的边界
    _getGraphBoundaries() {
        let rightmost = 0;
        let bottommost = 0;
        let leftmost = Infinity;
        let nodes = this._chartsInstance?.options()?.elements?.nodes || [];
        
        if (nodes.length === 0) {
            return { rightmost: 0, bottommost: 0, leftmost: 0 };
        }

        nodes.forEach(node => {
            if (node.position) {
                rightmost = Math.max(rightmost, node.position.x);
                bottommost = Math.max(bottommost, node.position.y);
                leftmost = Math.min(leftmost, node.position.x);
            }
        });
        
        return { rightmost, bottommost, leftmost };
    }

    Destroy() {

    }

}
