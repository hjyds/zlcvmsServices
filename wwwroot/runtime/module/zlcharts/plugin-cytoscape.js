import { ChartsApi } from "/runtime/module/zlcharts/chartsapi.js?v=[import-ver]";
import { ChartsPlugin } from "/runtime/module/zlcharts/chartsplugin.js?v=[import-ver]"
import { MsgNotify} from "/runtime/utils/msgnotify.js?v=[import-ver]";
import { ElementFactory } from "/runtime/module/elementBase.js?v=[import-ver]";
import { PageApi } from '/runtime/api/hrsqmapi.js?v=[import-ver]';
export class cyPlugin extends ChartsPlugin {

    _menu;
    _domNodePlugin = null;
    _lineWidth = 1;
    _highlightLineWidth = 3;
    _timedStyleScheduler = {
        timerId: null,
        groups: {}
    };

    constructor({ owner, iid, graphConfig, setting }) {
        DynamicLoad.LoadScripts([
            { url: "/lib/cytoscape-1.0.0/cytoscape.min.js", ver: null },
            { url: "/lib/cytoscape-1.0.0/cytoscape-context-menus.js" },
            { url: "/lib/cytoscape-1.0.0/layout/dagre/dagre.min.js" },
            { url: "/lib/cytoscape-1.0.0/layout/dagre/cytoscape-dagre.js" },
            { url: "/lib/cytoscape-1.0.0/cytoscape-dom-node.js" },
        ]);

        super({ owner, iid, graphConfig, setting });
        this._graphConfig = graphConfig;
    }

    async LinkRefreshLoadData(config,option) {
        config.elements = {
            nodes: [],
            edges: []
        };
        let 要素 = this._graphConfig.要素类型数据.find(item => item['ebad8a3f-3389-475a-937f-70aa0fdadc7a'] === "True");
        if (要素) {
            //资源类型
            this.图形明细类型 = "资源类型";
        } else {
            //资源明细
            let 线条 = this._graphConfig.要素类型数据.filter(item => item['9a7896dd-a5e7-451d-a283-0d740cb88cd0'] != null);
            this.图形明细类型 = "资源明细";
            this.图形线条 = 线条;
            this.节点 = this._graphConfig.要素类型数据.filter(item => item['9a7896dd-a5e7-451d-a283-0d740cb88cd0'] == null);
        }

        let setting = this._setting;
        let { 扩展方向, 是否动态图, 是否自动扩展, 深度 } = setting;
        if (!是否动态图) {
            layer.msg("联动关系图目前只支持动态图");
            return;
        }
        this.是否动态图 = 是否动态图;
        深度 = Number(深度);
        if (!是否自动扩展) {
            深度 = 1;
        }
        if (深度 <= 0) {
            深度 = 1;
        }

        let CY节点 = option?.resource_detail_id;//config;
        let nodes = [];
        let links = [];
        let resDataInfo = hrsPost(`/Api/FormalResourceDetail/GetResourceDetailByDetailIds`, JSON.stringify([CY节点]), "").Data[0];
        let name = resDataInfo.detail_name;
        let nowNode = {
            id: CY节点,
            gid: uuid(),
            name: this.FormatNodeText(name),
            typeId: resDataInfo.resource_type_id
        }
        nowNode = {
            "data": {
                "id": nowNode.gid,
                "gid": nowNode.gid,
                "name": nowNode.name,
                "typeId": nowNode.typeId,
                "resId": nowNode.id
            },
            "position": {
                "x": 100,
                "y": 300,
            },
            "style": this.GetDefaultNodeStyle(nowNode.typeId)
        }
        nodes.push(nowNode);
        //调用新服务获取数据
        this.LoadNodeData(nowNode, 扩展方向, nodes, links);

        // 首次加载时需要先把业务渲染需要的数据补齐，再单独取条件样式专用明细，
        // 最后才能根据这份专用明细算出节点首次进图时应展示的运行时样式。
        this.#loadStructAndDetailData(nodes);
        this.#loadRuntimeStyleDetailData(nodes);
        this.#prepareNodesRuntimeStyle(nodes);

        config.elements = {
            nodes: nodes,
            edges: links
        }
        
        config.layout = {
            name: 'dagre',
            rankDir: 'RL',
            padding: 20,
            nodeSep: 80,
            rankSep: 80,
            animate: true
        }
        
    }

    /**加载节点数据 */
    LoadNodeData(nowNode, 扩展方向, nodes, links){
        let newnodes = [];
        let 连线数据 = [];
        if (this.图形明细类型 == "资源类型") {
            连线数据 = this.GetRelationshipDataByIdByDirection(nowNode.data.resId, 扩展方向);
        } else {
            连线数据 = this.GetRelationshipDataByDirection(nowNode.data.resId, this.图形线条, this.节点, 扩展方向);
        }
        连线数据.forEach((relation, index) => {
            //判断当前关系上级节点是否存在
            let topNode = nodes.find(item => item.data.resId === relation.上级节点);
            if(!topNode){
                topNode = {
                    "data": {
                        "id": relation.id,
                        "gid": uuid(),
                        "name": this.FormatNodeText(relation.上级名称),
                        "typeId": relation.上级节点类型,
                        "resId": relation.上级节点,
                        "level": relation.层级
                    },
                    "position": {
                        "x": null,
                        "y": null,
                    },
                    "style": this.GetDefaultNodeStyle(relation.上级节点类型)
                }
                nodes.push(topNode);
                newnodes.push(topNode);
            }
            //判断当前关系下级节点是否存在
            let bottomNode = nodes.find(item => item.data.resId === relation.下级节点);
            if(!bottomNode){
                bottomNode = {
                    "data": {
                        "id": relation.id,
                        "gid": uuid(),
                        "name": this.FormatNodeText(relation.下级名称),
                        "typeId": relation.下级节点类型,
                        "resId": relation.下级节点,
                    },
                    "position": {
                        "x": null,
                        "y": null,
                    },
                    "style": this.GetDefaultNodeStyle(relation.下级节点类型)
                };
                
                nodes.push(bottomNode);
                newnodes.push(bottomNode);
            }
            
            let linkId = guid();
            links.push({
                "data": {
                    "id": linkId,
                    "source": topNode.data.gid,
                    "target": bottomNode.data.gid,
                    "label": relation.关系名称,
                    "color": null,
                    "lineColor": null,
                    "relId": relation.关系id,
                    "typeId": relation.关系
                },
                "style": this.线条样式[relation.关系]?.style
            });
        });
        // 设置新节点的位置
        newnodes.forEach((node, index) => {
            node.data.id = node.data.gid;
        });
    }

    AddNodes(nowNodes, 扩展方向, nodes, links) {
        let newNodes = []; 
        for (var i = 0; i < nowNodes.length; i++) {
            let nowNode = nowNodes[i];
            let 连线数据 = [];
            if (this.图形明细类型 == "资源类型") {
                连线数据 = this.GetRelationshipDataByIdByDirection(nowNode.data.resId, 扩展方向);
            } else {
                连线数据 = this.GetRelationshipDataByIdAndRelIdsByDirection(nowNode.data.resId, this.图形线条, this.节点, 扩展方向);
            }

            连线数据.forEach((relation, index) => {
                let targetNode = null;
                let isForward = false;
                // 判断关系方向
                if (relation.上级节点 === nowNode.data.resId) {
                    let gid = nodes.find(item => {
                        return item.data.resId === relation.下级节点;
                    })?.data?.gid;
                    // 正向关系
                    targetNode = {
                        id: relation.下级节点,
                        gid: gid ? gid : uuid(),
                        name: this.FormatNodeText(relation.下级名称),
                        typeId: relation.下级节点类型
                    };
                    isForward = true;
                } else if (relation.下级节点 === nowNode.data.resId) {
                    let gid = nodes.find(item => {
                        return item.data.resId === relation.上级节点;
                    })?.data?.gid;
                    // 反向关系
                    targetNode = {
                        id: relation.上级节点,
                        gid: gid ? gid : uuid(),
                        name: this.FormatNodeText(relation.上级名称),
                        typeId: relation.上级节点类型
                    };
                    isForward = false;
                }

                if (targetNode) {
                    // 添加目标节点（如果不存在）
                    if (!nodes.some(node => node.data.resId === targetNode.id)) {
                        let n = {
                            "data": {
                                "id": targetNode.id,
                                "gid": targetNode.gid,
                                "name": targetNode.name,
                                "typeId": targetNode.typeId,
                                "resId": targetNode.id
                            },
                            "position": {
                                "x": null,
                                "y": null,
                            },
                            "style": this.GetDefaultNodeStyle(targetNode.typeId)
                        };
                        nodes.push(n);
                        newNodes.push(n);
                    }
                    let linkId = guid();
                    links.push({
                        "data": {
                            "id": linkId,
                            "source": isForward ? nowNode.data.gid : targetNode.gid,
                            "target": isForward ? targetNode.gid : nowNode.data.gid,
                            "label": relation.关系名称,
                            "color": null,
                            "lineColor": null,
                            "relId": relation.关系id,
                            "typeId": relation.关系
                        },
                        "style": this.线条样式[relation.关系]?.style
                    });
                }
            });
        }

        //重新计算节点位置
        // 计算新节点位置
        const horizontalSpacing = 200; // 水平间距
        const verticalSpacing = 100;   // 垂直间距
        
        // 找到现有节点中最右侧的x坐标
        let rightmostX = 100; // 默认起始x坐标
        nodes.forEach(node => {
            if (node.position && node.position.x) {
                rightmostX = Math.max(rightmostX, node.position.x);
            }
        });
        
        // 新节点的x坐标将在最右侧基础上加上水平间距
        const newColumnX = rightmostX + horizontalSpacing;
        
        // 计算新节点的垂直分布
        const totalHeight = (newNodes.length - 1) * verticalSpacing;
        const startY = 300 - (totalHeight / 2); // 居中放置
        
        // 设置新节点的位置
        newNodes.forEach((node, index) => {
            node.data.id = node.data.gid;
            node.position.x = newColumnX;
            node.position.y = startY + (index * verticalSpacing);
        });

        return newNodes;
    }

    InitData(config, sava_sign) {
        config.elements = {
            nodes: [],
            edges: []
        };
        let 要素 = this._graphConfig.要素类型数据.find(item => item['ebad8a3f-3389-475a-937f-70aa0fdadc7a'] === "True");
        let 线条 = this._graphConfig.要素类型数据.filter(item => item['9a7896dd-a5e7-451d-a283-0d740cb88cd0'] != null);
        this.图形线条 = 线条;
        this.节点 = this._graphConfig.要素类型数据.filter(item => item['9a7896dd-a5e7-451d-a283-0d740cb88cd0'] == null);
        if (要素) {
            //资源类型
            this.图形明细类型 = "资源类型";
        } else {
            //资源明细
            this.图形明细类型 = "资源明细";
        }

        //查看数据库通用图形
        let nodeData = ChartsApi.GetUniversalGraphicInstance(this._iid);

        let nodes = [];
        let links = [];
        if ((nodeData === null || nodeData.length == 0) || sava_sign == 1) {
            this.新增图形实例 = true;
            //插入数据库
            let para = {
                "e13f1c93-8438-4d9a-887f-620fd121d03c": this._owner.Name,
                "efe051f1-a470-4500-9bd8-ced46c7b9d42": this._graphConfig.图形类型明细数据.resource_detail_id,
            }
            if (sava_sign != 1) {
                nodeData = ChartsApi.AddUniversalGraphicInstance(this._iid, para);
            }
            let { CY节点 } = this._setting;//config;
            let 连线数据 = [];
            if (this.图形明细类型 == "资源类型") {
                连线数据 = this.GetRelationshipDataById(CY节点);
            } else {
                连线数据 = this.GetRelationshipDataByIdAndRelIds(CY节点, this.图形线条, this.节点);
            }
            let resDataInfo = hrsPost(`/Api/FormalResourceDetail/GetResourceDetailByDetailIds`, JSON.stringify([CY节点]), "").Data[0];
            let name = resDataInfo.detail_name;
            const nowNode = {
                id: CY节点,
                gid: uuid(),
                name: this.FormatNodeText(name),
                typeId: resDataInfo.resource_type_id
            }

            nodes.push({
                "data": {
                    "id": nowNode.id,
                    "gid": nowNode.gid,
                    "name": nowNode.name,
                    "typeId": nowNode.typeId
                },
                "position": {
                    "x": null,
                    "y": null,
                },
                "style": this.GetDefaultNodeStyle(resDataInfo.resource_type_id)
            });

            连线数据.forEach((relation, index) => {
                let targetNode = null;
                let isForward = false;
                // 判断关系方向
                if (relation.上级节点 === nowNode.id) {
                    let gid = nodes.find(item => {
                        return item.data.id === relation.下级节点;
                    })?.data?.gid;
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
                        return item.data.id === relation.上级节点;
                    })?.data?.gid;
                    // 反向关系
                    targetNode = {
                        id: relation.上级节点,
                        gid: gid ? gid : uuid(),
                        name: this.FormatNodeText(relation.上级名称),
                        typeId: relation.上级节点类型
                    };
                    isForward = false;
                }

                if (targetNode) {
                    // 添加目标节点（如果不存在）
                    if (!nodes.some(node => node.data.id === targetNode.id)) {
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
                }
            });

            nodes.forEach((node, index) => {
                node.data.resId = node.data.id;
                node.data.id = node.data.gid;
            });
        } else {
            //使用现有的
            nodeData = nodeData[0];
            this._nodeItem = ChartsApi.GetUniversalGraphicalNode(this._iid);
            let nodeParas = ChartsApi.GetTheRelationshipBetweenGeneralGraphicsAndNodes(this._iid);
            let linkParas = ChartsApi.GetNodeToNodeRelationship(this._iid);
            this._chartNodes = nodeParas;
            this._links = linkParas;

            

            nodeParas.forEach(node => {
                if (!nodes.some(node => node.data.id === node["d74ab53f-0a1e-4cfc-a911-13dda99b9afb"])) {
                    let nowNode = this._nodeItem.find(item => item["resource_detail_id"] == node["d74ab53f-0a1e-4cfc-a911-13dda99b9afb"]);
                    const curNodeStyle = this.GetDefaultNodeStyle(nowNode["3ef868c8-47fd-4a97-a46e-393b72dde61b"]);
                    let nodedata = {
                        "data": {
                            "id": node["d74ab53f-0a1e-4cfc-a911-13dda99b9afb"],
                            "name": this.FormatNodeText(node["d74ab53f-0a1e-4cfc-a911-13dda99b9afb_Name"]),
                            "typeId": nowNode["3ef868c8-47fd-4a97-a46e-393b72dde61b"],
                            "resId": nowNode["1b8212c7-7b21-4fb4-94a5-452764fd4da7"]
                        },
                        "position": {
                            "x": Number(node["6227a481-4c8f-4c82-a193-fcf5979f368e"]),
                            "y": Number(node["6b04aa6d-3220-4cf0-a310-1945ab938699"]),
                        },
                        "style": curNodeStyle
                    };
                    if (curNodeStyle) {
                        nodedata.data["background-color"] = curNodeStyle["background-color"];
                        nodedata.data["color"] = curNodeStyle["color"];
                    }
                    nodes.push(nodedata);
                }
            });
             
            linkParas.forEach(link => {
                const curLinkStyle = this.线条样式[link["12678a73-ddcb-44de-8aae-06d0885694d5"]]?.style;
                let linkdata = {
                    "data": {
                        "id": link.resource_detail_id,
                        "source": link["ef365388-3663-485b-afcb-b7ae44807b1a"],
                        "target": link["e361dc5f-8693-4e4c-9128-8eaf4d9f2561"],
                        "label": link["76ac898f-72e1-4e5e-a5f6-924617a5304f"],
                        "relId": link["7a557eb2-b1c9-41e5-bfdb-62c3429b38e1"],
                        "typeId": link["12678a73-ddcb-44de-8aae-06d0885694d5"]
                    },
                    "style": curLinkStyle
                };
                if (curLinkStyle) {
                    linkdata.data["line-color"] = curLinkStyle["line-color"];
                    linkdata.data["color"] = curLinkStyle["color"];
                }
                links.push(linkdata);
            });
            if (this._setting.是否动态图 === true) {
                config.layout = {
                    name: 'dagre',
                    rankDir: 'RL',
                    padding: 20,
                    nodeSep: 80,
                    rankSep: 80,
                    animate: true
                }
            }
        }

        // 编辑态 / 普通初始化同样需要走一遍：
        // 业务数据加载 -> 条件样式明细加载 -> 首次运行时样式计算。
        this.#loadStructAndDetailData(nodes);
        this.#loadRuntimeStyleDetailData(nodes);
        this.#prepareNodesRuntimeStyle(nodes);

        config.elements = {
            nodes: nodes,
            edges: links,
        }
    }

    #loadStructAndDetailData(nodes) {
        // 这里加载的是“业务节点展示所需”的结构和明细数据。
        // 它服务于 HTML 节点内容、属性展示等业务逻辑，不用于条件样式表达式计算。
        let nodeDatas = this.节点;
        let views = {};
        let structs = [];
        for (var i = 0; i < nodeDatas.length; i++) {
            let nodeData = nodeDatas[i];
            let typeId = nodeData["b759c2a5-19c7-45ce-9375-e17467eab61f"];
            if (nodeData["1c0a2ca7-c979-4497-bebc-c532ea9415c1"] == "True" && typeId == "7aac8f4c-60de-42a1-ac2a-430d2ae362f3") {
                structs.push(...$.map(nodes, item => {
                    if (item.data.typeId == typeId) {
                        return item.data.resId;
                    }
                }));
            }

            if (nodeData["56880c38-a24e-4275-853e-cdead391c7d3"] == "True") {
                if (!views[typeId]) {
                    views[typeId] = zlGet("/api/FormalResourceView/GetDetailResViewIsAllViewByResTypeId?resTypeId=" + typeId, "", {
                        udsCode: webapi.udsCode
                    }).Data;
                }
            }
        }
        if (Array.isArray(nodes) && nodes.length > 0) {
            let reqInfo = {};
            let data = ChartsApi.GetResourceProps(structs);
            nodes.forEach(node => {
                node.data.struct = data.filter((item) => {
                    return item["7e4f0c66-2e94-492d-99b9-2fa74e06e00b"] == node.data.resId;
                });
                if (views[node.data.typeId]) {
                    node.data.view = views[node.data.typeId];
                    const key = node.data.typeId + "&" + (node.data.view.resource_detail_id ? node.data.view.resource_detail_id : "");

                    if (!reqInfo[key]) {
                        reqInfo[key] = [];
                    }
                    reqInfo[key].push(node.data.resId);
                }
            });
            const resInfo = [];
            for (const key in reqInfo) {
                const [typeId, viewId] = key.split("&");
                const ret = ChartsApi.GetDetailsDatas(viewId, typeId, reqInfo[key]);
                resInfo.push(...ret);
            }
            nodes.forEach(node => {
                let data = resInfo.find(item => item["resource_detail_id"] == node.data.resId);
                if (data) {
                    node.data.detailData = data;
                }
            })

        }
    }

    /**
     * 批量加载“条件样式专用”的明细数据，并缓存到节点运行时数据上。
     * @param {Array<Object>} nodes - 当前待初始化或待补数的节点配置数组，元素格式为 Cytoscape node config。
     * @returns {void}
     */
    #loadRuntimeStyleDetailData(nodes) {
        if (!Array.isArray(nodes) || nodes.length === 0) return;

        // 条件样式使用单独的明细数据源。
        // 这里按“节点类型 + 条件样式视图ID”分组批量取数，避免和业务 detailData 混用。
        const reqInfo = {};
        nodes.forEach((node) => {
            const typeId = node?.data?.typeId;
            const resId = node?.data?.resId;
            const runtimeViewId = this.GetNodeStyleViewId(typeId);
            if (!typeId || !resId || !runtimeViewId) return;

            node.data._runtimeStyleViewId = runtimeViewId;
            const key = `${typeId}&${runtimeViewId}`;
            if (!reqInfo[key]) {
                reqInfo[key] = [];
            }
            reqInfo[key].push(resId);
        });

        const runtimeDetailMap = new Map();
        for (const key in reqInfo) {
            const [typeId, viewId] = key.split("&");
            const ret = ChartsApi.GetDetailsDatas(viewId, typeId, reqInfo[key]);
            (ret ?? []).forEach((item) => {
                if (!item?.resource_detail_id) return;
                runtimeDetailMap.set(`${typeId}&${item.resource_detail_id}`, item);
            });
        }

        nodes.forEach((node) => {
            const typeId = node?.data?.typeId;
            const resId = node?.data?.resId;
            const runtimeDetailData = runtimeDetailMap.get(`${typeId}&${resId}`) ?? null;
            if (!runtimeDetailData) return;

            // 只给条件样式表达式使用，不覆盖业务明细 detailData。
            node.data.runtimeStyleDetailData = runtimeDetailData;
        });
    }

    /**
     * 在图真正渲染前，根据条件样式专用明细计算节点首次运行时样式。
     * @param {Array<Object>} nodes - 当前待渲染的节点配置数组。
     * @returns {void}
     */
    #prepareNodesRuntimeStyle(nodes) {
        // 首次把运行时样式落到节点配置上：
        // 这一步发生在 Cytoscape 实例真正渲染之前，所以节点首次进图就能带着命中的条件样式。
        if (!Array.isArray(nodes)) return;

        nodes.forEach((node) => {
            if (!node?.data?.typeId) return;

            const resolvedStyle = this.ResolveNodeRuntimeStyle(node.data.typeId, node.data, node.data.runtimeStyleDetailData);
            const cyStyle = this.NormalizeCyStyle(resolvedStyle);
            if (!cyStyle) return;

            // 首次加载时就把节点类型上的视图ID缓存到运行时节点，
            // 后续定时刷新和表达式计算都统一从这里兜底取值。
            node.data._runtimeStyleViewId = node.data._runtimeStyleViewId ?? this.GetNodeStyleViewId(node.data.typeId) ?? null;

            node.style = this.CloneStyle(cyStyle);
            this.#syncResolvedStyleToNodeData(node.data, cyStyle);
            node.data._timedStyleSignature = JSON.stringify(cyStyle);
            node.data._timedAppliedCyStyle = this.CloneStyle(cyStyle);
        });
    }

    /**
     * 收集运行时样式替换时需要清理和写回的字段集合。
     * @param {Object|null} previousStyle - 上一轮已应用到节点上的运行时样式。
     * @param {Object|null} resolvedStyle - 本轮刚解析出的运行时样式。
     * @returns {string[]} 需要参与完全替换的样式字段名数组。
     */
    #getRuntimeStyleFieldKeys(previousStyle, resolvedStyle) {
        // 运行时样式采用“完全替换”而不是增量覆盖。
        // 这里收集上一轮和当前轮涉及过的样式字段，方便后面先清空再整体写入。
        const commonKeys = [
            "background-color",
            "background-opacity",
            "background-image",
            "background-fit",
            "background-repeat",
            "background-position-x",
            "background-position-y",
            "background-image-containment",
            "color",
            "font-size",
            "width",
            "height",
            "shape",
            "text-halign",
            "text-valign",
            "text-margin-x",
            "text-margin-y",
            "border-color",
            "border-width"
        ];

        return [...new Set([
            ...commonKeys,
            ...Object.keys(previousStyle ?? {}),
            ...Object.keys(resolvedStyle ?? {})
        ])];
    }

    /**
     * 把解析后的运行时样式同步回节点 data 镜像字段。
     * @param {Object} nodeData - 节点运行时 data 对象，对应 `node.data()`。
     * @param {Object} resolvedStyle - 已经规范化后的 Cytoscape 样式对象。
     * @returns {void}
     */
    #syncResolvedStyleToNodeData(nodeData, resolvedStyle) {
        if (!nodeData || !resolvedStyle) return;

        // 这里同步的是节点 data 上镜像保存的样式字段。
        // 之所以也做一次完全替换，是为了避免旧条件样式字段残留，影响后续比较或 HTML 同步。
        const previousStyle = nodeData._timedAppliedCyStyle ?? null;
        const keys = this.#getRuntimeStyleFieldKeys(previousStyle, resolvedStyle);
        keys.forEach((key) => {
            delete nodeData[key];
        });

        keys.forEach((key) => {
            if (resolvedStyle[key] !== undefined) {
                nodeData[key] = resolvedStyle[key];
            }
        });

        nodeData._timedAppliedCyStyle = this.CloneStyle(resolvedStyle);
    }

    /**
     * 规范化 CSS 尺寸值，补全数值类型的 `px` 单位。
     * @param {string|number|null|undefined} value - 原始尺寸值。
     * @returns {string} 可直接写入 DOM style 的尺寸字符串；空值时返回空字符串。
     */
    #normalizeCssSize(value) {
        if (value === undefined || value === null || value === "") return "";
        return typeof value === "number" ? `${value}px` : value;
    }

    /**
     * 把运行时样式同步到 HTML 节点 DOM。
     * @param {HTMLElement} dom - HTML 节点对应的根 DOM 元素。
     * @param {Object} resolvedStyle - 当前节点命中的 Cytoscape 样式对象。
     * @returns {void}
     */
    #updateHtmlNodeRuntimeStyle(dom, resolvedStyle) {
        if (!dom || !resolvedStyle) return;

        const color = resolvedStyle.color ?? "";
        const bgColor = resolvedStyle["background-color"] ?? "";
        const fontSize = this.#normalizeCssSize(resolvedStyle["font-size"]);
        const infoFontSize = fontSize ? `${Math.max(parseFloat(fontSize) - 1, 10)}px` : "";

        // HTML 同步也走完全替换，当前样式没有的字段要把上一轮内联样式清掉。
        dom.style.width = resolvedStyle.width !== undefined ? this.#normalizeCssSize(resolvedStyle.width) : "";
        dom.style.height = resolvedStyle.height !== undefined ? this.#normalizeCssSize(resolvedStyle.height) : "";

        const headerEle = dom.querySelector(".zl-view-header");
        if (headerEle) {
            headerEle.style.color = color;
            headerEle.style.backgroundColor = bgColor;
            headerEle.style.fontSize = fontSize;
        }

        const mainEle = dom.querySelector(".zl-view-main");
        if (!mainEle) return;

        mainEle.style.color = color;
        mainEle.style.backgroundColor = bgColor;
        mainEle.style.fontSize = infoFontSize;

        // 如果节点是通过 zl-form 渲染的，会带一个 style 标签，这里同步它的颜色和字号。
        const styleEle = mainEle.querySelector("style");
        if (styleEle) {
            styleEle.innerHTML = `
.zl-view-main * {
    color: ${color || "inherit"} !important;
    font-size:${infoFontSize || "inherit"};
}

zl-form .record-label:has(+ .zl-resourcetip-left){
    /*font-weight: bold;*/
}

`;
        }

        if (mainEle.tagName === "TABLE") {
            mainEle.querySelectorAll(".zl-view-row").forEach((row) => {
                row.style.color = color;
                row.style.backgroundColor = bgColor;
                row.style.fontSize = infoFontSize;
            });
        }
    }

    /**
     * 根据 Cytoscape 节点ID查找配置层中的原始节点对象。
     * @param {string} cyId - Cytoscape 节点ID。
     * @returns {Object|null} `_chartsConfig.elements.nodes` 中对应的节点配置；未找到时返回 null。
     */
    #findConfigNodeByCyId(cyId) {
        return this._chartsConfig?.elements?.nodes?.find(item => item.data.id === cyId) ?? null;
    }

    /**
     * 获取运行时节点对应的 HTML DOM。
     * @param {Object} cyNode - Cytoscape 节点实例。
     * @param {Object} nodeData - `cyNode.data()` 返回的运行时数据对象。
     * @param {Object|null} configNode - 配置层节点对象，用于补充兜底查找。
     * @returns {HTMLElement|null} 找到的节点 DOM；如果当前节点不是 HTML 节点或尚未挂载则返回 null。
     */
    #getRuntimeNodeDom(cyNode, nodeData, configNode) {
        // 运行时不要只依赖 cyNode.data().dom。
        // cytoscape / domNode 在某些场景下不会把原始 data 对象完整带回来，
        // domNode 插件内部会维护 nodeId -> dom 的映射，这里优先从插件实例读取。
        return nodeData?.dom
            ?? this._domNodePlugin?.node_dom?.(cyNode.id())
            ?? configNode?.data?.dom
            ?? cyNode?.data("dom")
            ?? null;
    }

    /**
     * 清理运行时样式调度器。
     * @param {boolean} [clearGroups=true] - 是否同时清空已缓存的节点类型分组；为 `false` 时仅清掉 timer。
     * @returns {void}
     */
    #clearTimedStyleScheduler(clearGroups = true) {
        // 每次重新调度前先清掉旧定时器，避免同一张图上挂出多个循环刷新任务。
        if (this._timedStyleScheduler.timerId) {
            clearTimeout(this._timedStyleScheduler.timerId);
            this._timedStyleScheduler.timerId = null;
        }

        if (clearGroups) {
            this._timedStyleScheduler.groups = {};
        }
    }

    /**
     * 从当前图实例同步出“按节点类型分组”的运行时样式调度信息。
     * @returns {void}
     */
    #syncTimedStyleGroupsFromChart() {
        // 把当前图上的节点重新按“节点类型”聚合成调度组。
        // 每组共享同一个刷新间隔和条件样式视图，这样可以批量取数，减少请求次数。
        const previousGroups = this._timedStyleScheduler.groups ?? {};
        const nextGroups = {};
        const now = Date.now();
        if (!this._chartsInstance) {
            this._timedStyleScheduler.groups = nextGroups;
            return;
        }

        this._chartsInstance.nodes().forEach((cyNode) => {
            const nodeData = cyNode.data();
            const typeId = nodeData?.typeId;
            const resId = nodeData?.resId;
            if (!typeId || !resId) return;

            const interval = this.GetNodeStyleRefreshInterval(typeId);
            if (interval <= 0 || !this.HasConditionalStyle(typeId)) {
                return;
            }

            const prevGroup = previousGroups[typeId];
            if (!nextGroups[typeId]) {
                const configNode = this.#findConfigNodeByCyId(cyNode.id());
                nextGroups[typeId] = {
                    typeId,
                    interval,
                    nextRunAt: prevGroup?.nextRunAt ?? (now + interval * 1000),
                    running: false,
                    // 定时条件样式始终使用节点类型配置上的条件样式视图，不走业务明细视图。
                    viewId: nodeData?._runtimeStyleViewId ?? configNode?.data?._runtimeStyleViewId ?? this.GetNodeStyleViewId(typeId) ?? prevGroup?.viewId ?? null,
                    nodes: new Map()
                };
            }

            // lastStyleKey 用来判断“样式结果有没有变化”。
            // 如果只是明细变了但最终命中的样式没变，就不必重复触发界面刷新。
            const styleSignature = cyNode.data("_timedStyleSignature") ?? nodeData?._timedStyleSignature ?? "";
            nextGroups[typeId].nodes.set(cyNode.id(), {
                cyId: cyNode.id(),
                resId,
                typeId,
                viewId: nextGroups[typeId].viewId,
                lastStyleKey: styleSignature
            });
        });

        this._timedStyleScheduler.groups = nextGroups;
    }

    /**
     * 计算并挂起下一次运行时样式检查任务。
     * @returns {void}
     */
    #scheduleNextTimedStyleCheck() {
        // 重新计算下一次最早到期的节点类型组，并只挂一个总定时器。
        // 真正到时后再由 #runDueTimedStyleGroups 挑出已到期的组去执行。
        this.#clearTimedStyleScheduler(false);
        this.#syncTimedStyleGroupsFromChart();

        const groups = Object.values(this._timedStyleScheduler.groups).filter(group => group.nodes.size > 0);
        if (groups.length === 0) {
            return;
        }

        const nextRunAt = Math.min(...groups.map(group => group.nextRunAt));
        const delay = Math.max(0, nextRunAt - Date.now());

        this._timedStyleScheduler.timerId = setTimeout(async () => {
            await this.#runDueTimedStyleGroups();
        }, delay);
    }

    /**
     * 执行所有已到期的节点类型调度组刷新。
     * @returns {Promise<void>}
     */
    async #runDueTimedStyleGroups() {
        // 调度层只负责找出“当前到期的节点类型组”。
        // 每个组内部再做一次批量取数 + 节点逐个判定，避免所有节点各自起 timer。
        if (!this._chartsInstance || this._owner?.IsDesignMode) {
            this.#scheduleNextTimedStyleCheck();
            return;
        }

        this.#syncTimedStyleGroupsFromChart();

        const now = Date.now();
        const dueGroups = Object.values(this._timedStyleScheduler.groups).filter(group => {
            return group.nodes.size > 0 && group.running !== true && now >= group.nextRunAt;
        });

        for (const group of dueGroups) {
            group.running = true;
            try {
                await this.#refreshTimedStyleGroup(group);
            } catch (error) {
                console.warn(`关系图定时样式刷新失败，类型:${group.typeId}`, error);
            } finally {
                group.running = false;
                group.nextRunAt = Date.now() + group.interval * 1000;
            }
        }

        this.#scheduleNextTimedStyleCheck();
    }

    /**
     * 刷新单个节点类型分组下的所有节点运行时样式。
     * @param {Object} group - 调度分组对象，包含 typeId、interval、viewId、nodes 等信息。
     * @returns {Promise<void>}
     */
    async #refreshTimedStyleGroup(group) {
        // 刷新一个节点类型组的完整流程：
        // 1. 批量拉取这个类型当前界面上所有节点的条件样式明细
        // 2. 每个节点重新跑表达式
        // 3. 只有样式签名变化时才真正刷新 Cytoscape 样式
        const detailMap = await this.#loadLatestDetailDataForTimedGroup(group);
        if (!(detailMap instanceof Map) || detailMap.size === 0) {
            return;
        }

        for (const nodeMeta of group.nodes.values()) {
            const cyNode = this._chartsInstance.getElementById(nodeMeta.cyId);
            if (!cyNode || cyNode.length === 0) continue;

            const latestDetailData = detailMap.get(nodeMeta.resId);
            if (!latestDetailData) continue;

            const resolvedStyle = this.ResolveNodeRuntimeStyle(group.typeId, cyNode.data(), latestDetailData);
            if (!resolvedStyle) continue;

            const styleSignature = JSON.stringify(resolvedStyle);
            if (styleSignature === nodeMeta.lastStyleKey) {
                // 样式没变时，只同步条件样式专用明细，避免污染业务 detailData。
                const nodeData = cyNode.data();
                nodeData.runtimeStyleDetailData = latestDetailData;
                cyNode.data("runtimeStyleDetailData", latestDetailData);
                continue;
            }
            this.#applyResolvedStyleToRuntimeNode(cyNode, resolvedStyle, latestDetailData);
            nodeMeta.lastStyleKey = styleSignature;
        }
    }

    /**
     * 按节点类型分组批量拉取最新的条件样式专用明细数据。
     * @param {Object} group - 当前调度分组对象，至少包含 `typeId`、`viewId`、`nodes`。
     * @returns {Promise<Map<string, Object>>} 以 `resource_detail_id` 为键的最新明细数据映射。
     */
    async #loadLatestDetailDataForTimedGroup(group) {
        // 定时刷新专用批量取数入口。
        // 这里的结果只回填到 runtimeStyleDetailData，不影响业务 detailData。
        const result = new Map();
        const resource_detail_ids = [...group.nodes.values()].map(item => item.resId).filter(Boolean);
        const viewId = group?.viewId ?? this.GetNodeStyleViewId(group?.typeId);
        if (!group?.typeId || !viewId || resource_detail_ids.length === 0) {
            return result;
        }
        const ret = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify({
            "resTypeId": group.typeId,
            "viewId": viewId,
            "row": 0,
            "source": "资源类型",
            "isOr": true,
            "matching": $.map(resource_detail_ids, (item) => {
                return {
                    "relId": "resource_detail_id",
                    "compare": "=",
                    "val": item
                };
            })
        }), "", {
            udsCode: webapi.udsCode
        });

        if (ret?.Success && Array.isArray(ret.Data)) {
            ret.Data.forEach((item) => {
                if (!item?.resource_detail_id) return;
                result.set(item.resource_detail_id, item);
            });
        }

        // 批量服务没返回到的节点，暂时沿用当前缓存的条件样式明细，避免直接刷成默认样式。
        for (const nodeMeta of group.nodes.values()) {
            if (result.has(nodeMeta.resId)) continue;

            const cyNode = this._chartsInstance.getElementById(nodeMeta.cyId);
            if (!cyNode || cyNode.length === 0) continue;

            const currentDetailData = cyNode.data("runtimeStyleDetailData");
            if (currentDetailData?.resource_detail_id) {
                result.set(currentDetailData.resource_detail_id, currentDetailData);
            }
        }

        return result;
    }

    /**
     * 把解析后的运行时样式完整替换到 Cytoscape 节点，并同步运行时缓存。
     * @param {Object} cyNode - Cytoscape 节点实例。
     * @param {Object} resolvedStyle - 已解析出的运行时样式，可能是纯 style 或 `{ style }` 结构。
     * @param {Object|null} latestDetailData - 当前节点最新的条件样式专用明细数据。
     * @returns {void}
     */
    #applyResolvedStyleToRuntimeNode(cyNode, resolvedStyle, latestDetailData) {
        // 把“已经判定好的运行时样式”真正落到 Cytoscape 节点上。
        // 这里不再参与条件判断，只做样式替换、缓存同步和可选的 HTML 节点联动。
        const cyStyle = this.NormalizeCyStyle(resolvedStyle);
        if (!cyNode || !cyStyle) return;

        const nodeData = cyNode.data();
        const previousStyle = nodeData._timedAppliedCyStyle ?? null;
        const styleKeys = this.#getRuntimeStyleFieldKeys(previousStyle, cyStyle);
        const configNode = this.#findConfigNodeByCyId(cyNode.id());
        const configNodeData = configNode?.data ?? null;

        if (latestDetailData) {
            // 条件样式运行时明细独立缓存，不覆盖页面业务明细。
            nodeData.runtimeStyleDetailData = latestDetailData;
            cyNode.data("runtimeStyleDetailData", latestDetailData);
            if (configNodeData) {
                configNodeData.runtimeStyleDetailData = latestDetailData;
            }
        }

        nodeData._runtimeStyleViewId = nodeData._runtimeStyleViewId ?? this.GetNodeStyleViewId(nodeData.typeId) ?? null;
        if (configNodeData) {
            configNodeData._runtimeStyleViewId = nodeData._runtimeStyleViewId;
        }

        // Cytoscape 运行时样式按完全替换处理：
        // 先清掉上一轮条件样式留下的 bypass/data，再整体写入本轮结果。
        styleKeys.forEach((key) => {
            delete nodeData[key];
            if (configNodeData) {
                delete configNodeData[key];
            }
            try {
                cyNode.removeData(key);
            } catch (error) {
                // removeData 在个别字段上可能失败，这里降级为只清本地缓存，不影响主流程。
            }
        });

        styleKeys.forEach((key) => {
            if (cyStyle[key] === undefined) return;
            nodeData[key] = cyStyle[key];
            cyNode.data(key, cyStyle[key]);
            if (configNodeData) {
                configNodeData[key] = cyStyle[key];
            }
        });

        styleKeys.forEach((key) => {
            try {
                cyNode.removeStyle(key);
            } catch (error) {
                // 如果单字段移除失败，保留后续整体 style 覆盖，不中断刷新流程。
            }
        });
        cyNode.style(cyStyle);

        const appliedStyle = this.CloneStyle(cyStyle);
        const styleSignature = JSON.stringify(cyStyle);
        nodeData._timedStyleSignature = styleSignature;
        nodeData._timedAppliedCyStyle = appliedStyle;
        cyNode.data("_timedStyleSignature", styleSignature);
        cyNode.data("_timedAppliedCyStyle", appliedStyle);

        if (configNodeData) {
            configNode.style = this.CloneStyle(cyStyle);
            configNodeData._timedStyleSignature = styleSignature;
            configNodeData._timedAppliedCyStyle = this.CloneStyle(appliedStyle);
        }

        // HTML 节点只是附加同步，不影响主流程
        const runtimeDom = this.#getRuntimeNodeDom(cyNode, nodeData, configNode);
        if (runtimeDom) {
            this.#updateHtmlNodeRuntimeStyle(runtimeDom, cyStyle);
        }

        this._chartsInstance.style().update();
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

    #obtainSubLevelRelationships(resTypeId, resId, menu, submenuIds) {
        let _this = this;
        let leftRelPropId = "";
        let RightRelPropId = "";
        // 获取关系数据
        let relationshipData = [];
        if (_this.图形明细类型 == "资源明细") {
            let nextLinks = _this.图形线条.filter(rel => rel["b450b2df-5b6c-4d5f-9a50-7d7c3ddecccd_fb669814-bcad-428b-a083-374432af7f6c"] == resTypeId);
            for (let i = 0; i < nextLinks.length; i++) {
                let nextLink = nextLinks[i];
                if (nextLink["b450b2df-5b6c-4d5f-9a50-7d7c3ddecccd_fb669814-bcad-428b-a083-374432af7f6c"] == resTypeId) {
                    leftRelPropId = nextLink["b450b2df-5b6c-4d5f-9a50-7d7c3ddecccd_b2405a11-33be-4152-a698-c34002a48916"];
                    RightRelPropId = nextLink["b450b2df-5b6c-4d5f-9a50-7d7c3ddecccd_16bab38d-9615-43c2-8bca-01538f3cc098"];
                } else {
                    leftRelPropId = nextLink["b450b2df-5b6c-4d5f-9a50-7d7c3ddecccd_16bab38d-9615-43c2-8bca-01538f3cc098"];
                    RightRelPropId = nextLink["b450b2df-5b6c-4d5f-9a50-7d7c3ddecccd_b2405a11-33be-4152-a698-c34002a48916"];
                }
                //箭头方向
                let direction = (nextLink["77477796-0e80-46e4-a06e-b2ea7f1d35bb"] === "反向" ? false : true);
                //当前关系
                let rel = nextLink["9a7896dd-a5e7-451d-a283-0d740cb88cd0"];
                let relName = nextLink["9a7896dd-a5e7-451d-a283-0d740cb88cd0_Name"];
                //关系节点
                let relNode = _this.节点.find(nd => nd["b759c2a5-19c7-45ce-9375-e17467eab61f"] == nextLink["b450b2df-5b6c-4d5f-9a50-7d7c3ddecccd_799dd276-076a-43b2-bd14-a1710587d4e3"]);
                //关联节点视图
                let relViewId = relNode["a56b668d-0568-4890-9bfd-4335d7c487ca"];
                //关联节点视图展现
                let relViewShowId = relNode["f51ac726-694c-41f6-ae6b-16c9ac32fbbd"];
                //当前数据明细ID
                let nowDetailId = resId;
                //关系类型
                let relType = relNode["8483b83d-0a7b-4616-b9b7-30a3e93946ac"];
                if (relViewId) {
                    relationshipData.push({
                        rel,
                        relName,
                        relViewId,
                        relViewShowId,
                        nowDetailId,
                        relType,
                        isForward: false,
                        direction,
                        leftRelPropId,
                        RightRelPropId
                    });
                }
            }
            let topLinks = _this.图形线条.filter(rel => {
                return rel["b450b2df-5b6c-4d5f-9a50-7d7c3ddecccd_799dd276-076a-43b2-bd14-a1710587d4e3"] == resTypeId && !nextLinks.find(l => l.resource_detail_id == rel.resource_detail_id);
            });
            for (let i = 0; i < topLinks.length; i++) {
                let nextLink = topLinks[i];
                if (nextLink["b450b2df-5b6c-4d5f-9a50-7d7c3ddecccd_fb669814-bcad-428b-a083-374432af7f6c"] == resTypeId) {
                    leftRelPropId = nextLink["b450b2df-5b6c-4d5f-9a50-7d7c3ddecccd_b2405a11-33be-4152-a698-c34002a48916"];
                    RightRelPropId = nextLink["b450b2df-5b6c-4d5f-9a50-7d7c3ddecccd_16bab38d-9615-43c2-8bca-01538f3cc098"];
                } else {
                    leftRelPropId = nextLink["b450b2df-5b6c-4d5f-9a50-7d7c3ddecccd_16bab38d-9615-43c2-8bca-01538f3cc098"];
                    RightRelPropId = nextLink["b450b2df-5b6c-4d5f-9a50-7d7c3ddecccd_b2405a11-33be-4152-a698-c34002a48916"];
                }
                //箭头方向
                let direction = (nextLink["77477796-0e80-46e4-a06e-b2ea7f1d35bb"] === "反向" ? false : true);
                //当前关系
                let rel = nextLink["9a7896dd-a5e7-451d-a283-0d740cb88cd0"];
                let relName = nextLink["9a7896dd-a5e7-451d-a283-0d740cb88cd0_Name"];
                //关系节点
                let relNode = _this.节点.find(nd => nd["b759c2a5-19c7-45ce-9375-e17467eab61f"] == nextLink["b450b2df-5b6c-4d5f-9a50-7d7c3ddecccd_fb669814-bcad-428b-a083-374432af7f6c"]);
                //关联节点视图
                let relViewId = relNode["a56b668d-0568-4890-9bfd-4335d7c487ca"];
                //关联节点视图展现
                let relViewShowId = relNode["f51ac726-694c-41f6-ae6b-16c9ac32fbbd"];
                //当前数据明细ID
                let nowDetailId = resId;
                //关系类型
                let relType = relNode["8483b83d-0a7b-4616-b9b7-30a3e93946ac"];
                if (relViewId) {
                    relationshipData.push({
                        rel,
                        relName,
                        relViewId,
                        relViewShowId,
                        nowDetailId,
                        relType,
                        isForward: true,
                        direction,
                        leftRelPropId,
                        RightRelPropId
                    });
                }
            }
        }
        // 清空现有子菜单项
        if (menu && menu.removeMenuItem) {
            // 删除所有记录的二级菜单项
            submenuIds.forEach(id => {
                try {
                    menu.removeMenuItem(id);
                } catch (e) {

                }
            });
            submenuIds = []; // 清空记录
        }
        return relationshipData;
    }

    #contentmenuCy() {
        let setting = this._setting;
        if (!setting["操作"]) return;

        let _this = this;

        // 创建基础菜单配置
        let menuItems = [];
        let addRelationParentId = null;
        let addSubordinateDetailId = null;
        let addRelationPId = null;
        this._submenuIds1 = [];
        this._submenuIds2 = [];
        this._submenuIds3 = [];

        // 添加所有菜单项，包括"新增关系"作为父菜单
        for (let i = 0; i < setting["操作"].length; i++) {
            const operation = setting["操作"][i];

            let selectorType = 'node'; // 默认为节点
            if (["cb59192b-0107-4071-9df8-43dfc92caaed", "d23c1bd7-3952-44c3-a02b-d56bba086fb2"].includes(operation.operationType)) {
                selectorType = 'edge';
            }
            else if (operation.operationType === "fa262781-080d-478c-9ffa-c82d84267829") {
                selectorType = 'node[type="pages"]';
            }

            const menuItem = {
                id: uuid(),
                content: operation["operationName"],
                selector: selectorType,
                coreAsWell: false,
                show: true,
                onClickFunction: (e) => {
                    if (operation.operationType !== "b85651bb-d23d-495d-a9fc-6cb70a692131") {
                        _this.TriggeredOperation(operation, e.target._private.data);
                    }
                }
            };

            // 如果是新增关系操作，记录其ID并设置为父菜单
            if (operation.operationType === "b85651bb-d23d-495d-a9fc-6cb70a692131") {
                addRelationParentId = menuItem.id;
                menuItem.submenu = true;
                menuItem.submenuItems = [];
            }

            //新增明细及关系操作
            if (operation.operationType === "dccd0fc1-76d4-4b7a-9cec-9fe0b5ce79c2") {
                addSubordinateDetailId = menuItem.id;
                menuItem.submenu = true;
                menuItem.submenuItems = [];
            }

            //新增关系线条操作
            if (operation.operationType === "ba2c5b3b-474c-4b16-a656-caa01da3bbef") {
                addRelationPId = menuItem.id;
                menuItem.submenu = true;
                menuItem.submenuItems = [];
            }
            menuItems.push(menuItem);
        }

        // 初始化菜单
        this._menu = this._chartsInstance.contextMenus({
            menuItems: menuItems
        });

        // 注册节点点击事件
        this._chartsInstance.on('cxttap', 'node', function (event) {
            const node = event.target;
            // 清除其他元素的选中状态
            _this._chartsInstance.elements().unselect();
            // 选中当前右键点击的节点
            node.select();
            const nodeData = _this._nodeItem.find(item => item["resource_detail_id"] == node.id());
            if (!nodeData) return;
            const resId = nodeData["1b8212c7-7b21-4fb4-94a5-452764fd4da7"];
            const resTypeId = nodeData["3ef868c8-47fd-4a97-a46e-393b72dde61b"];
            //扩展节点
            if (addRelationParentId) {
                // 获取关系数据
                let relationshipData = [];
                if (_this.图形明细类型 == "资源类型") {
                    relationshipData = _this.GetRelationshipDataById(resId);
                } else if (_this.图形明细类型 == "资源明细"){
                    relationshipData = _this.GetRelationshipDataByIdAndRelIds(resId, _this.图形线条, _this.节点);
                }
                let existingLinks = _this._chartsInstance.edges().map(edge => edge.data('relId'));
                relationshipData = relationshipData.filter(relation => !existingLinks.includes(relation.关系id));
                // 清空现有子菜单项
                if (_this._menu && _this._menu.removeMenuItem) {
                    // 删除所有记录的二级菜单项
                    _this._submenuIds1.forEach(id => {
                        try {
                            _this._menu.removeMenuItem(id);
                        } catch (e) {

                        }
                    });
                    _this._submenuIds1 = []; // 清空记录
                }

                // 添加新的子菜单项
                if (relationshipData.length > 0) {
                    let items = [];
                    relationshipData.forEach(relation => {
                        const submenuId = uuid();
                        items.push({
                            id: submenuId,
                            content: relation.关系名称 || (relation.下级名称 + "->" + relation.上级名称),
                            selector: 'node',
                            coreAsWell: false,
                            show: false,
                            onClickFunction: (e) => {
                                _this.AddRelationship(e.target._private.data, relation);
                            }
                        });
                        _this._submenuIds1.push(submenuId); // 记录新添加的二级菜单项ID
                    });
                    _this._menu.appendMenuItems(items, addRelationParentId);
                }
            }

            //新增关系明细
            if (addSubordinateDetailId) {
                let relationshipData = _this.#obtainSubLevelRelationships(resTypeId, resId, _this._menu, _this._submenuIds2);
                // 添加新的子菜单项
                if (relationshipData.length > 0) {
                    let items = [];
                    relationshipData.forEach(relation => {
                        const submenuId = uuid();
                        items.push({
                            id: submenuId,
                            content: relation.relName,
                            selector: 'node',
                            coreAsWell: false,
                            show: false,
                            onClickFunction: (e) => {
                                _this.AddNextDetail(e.target._private.data,relation);
                            }
                        });
                        _this._submenuIds2.push(submenuId); // 记录新添加的二级菜单项ID
                    });
                    _this._menu.appendMenuItems(items, addSubordinateDetailId);
                }
            }

            //新增关系线条
            if (addRelationPId) {
                let relationshipData = _this.#obtainSubLevelRelationships(resTypeId, resId, _this._menu, _this._submenuIds3);

                // 添加新的子菜单项
                if (relationshipData.length > 0) {
                    let items = [];
                    relationshipData.forEach(relation => {
                        const submenuId = uuid();
                        items.push({
                            id: submenuId,
                            content: relation.relName,
                            selector: 'node',
                            coreAsWell: false,
                            show: false,
                            onClickFunction: (e) => {
                                _this.AddRelationshipLines(e.target._private.data, relation);
                            }
                        });
                        _this._submenuIds3.push(submenuId); // 记录新添加的二级菜单项ID
                    });
                    _this._menu.appendMenuItems(items, addRelationPId);
                }
            }
        });

        // 注册线条点击事件
        this._chartsInstance.on('cxttap', 'edge', function (event) {
            const link = event.target;
            _this._chartsInstance.elements().unselect();
            link.select();
        });
    }

    FormatNodeText(text) {
        return text;
        return text?.replace(/(.{4})/g, '$1 ')?.trim();
    }

    async SaveNextDetail(option,type="新增"){
        const { promise, reject, resolve } = Promise.withResolvers();
        let pupPara = {
            type: 1,
            moveOut: true,
            shadeClose: false,//禁止点击遮罩关闭
            title: "弹出编辑视图",
            shade: 0.3,
            zIndex: 9,
            area: ['500px','500px'],
            btn: ['保存', '关闭'],
            content: `<div class="zl-layui"><zl-form class="zl-form"></zl-form></div>`,
            success: function (layero, index) {
                const zlForm = layero.find("zl-form")[0];
                if (option?.relViewId && option?.relViewShowId) {
                    let infoData = null;
                    if (type == "修改") {
                        infoData = zlPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify({
                            "viewId": option?.relViewId,
                            "row": 0,
                            "source": "资源类型",
                            "matching": [
                                {
                                    "relId": "resource_detail_id",
                                    "compare": "=",
                                    "val": option?.nowDetailId
                                }
                            ]
                        }), "").Data[0];
                        infoData.sava_sign = 1;
                    }
                    if (infoData == null) {
                        //新增
                        infoData = {
                            "save_sign": 0
                        };
                    }
                    let viewInfo = PageApi.GetViewInfo(option?.relViewId, option?.relViewShowId, false, infoData.resource_detail_id);
                    if (!viewInfo) {
                        return;
                    }
                    const ViewShows = viewInfo.ViewShows;

                    if (ViewShows.length > 0) {
                        const findShow = ViewShows[0];
                        if (findShow) {
                            viewInfo.Opers = [];
                            const prop = findShow.Prop;
                            const option = {
                                viewShow: findShow,    //展现
                                prop: prop,    //展现属性
                                view: viewInfo,
                                type: "资源明细",
                                data: infoData
                            }
                            zlForm.option = option;
                        }
                    }
                } else {
                    throw new Error("未配置资源视图或资源视图展现");
                }

            },
            btn1: async function (index,layero) {
                const zlForm = layero.find("zl-form")[0];
                let formData = zlForm.GetSaveData();
                layer.close(index);
                //保存
                let apiRes = hrsPost('/api/FormalResourceDetail/SaveResourceDetail', JSON.stringify(formData), "");
                if(apiRes.Success){
                    resolve(apiRes.Data);
                    return;
                }
                resolve(formData);
            },
            btn2: async function () {
                resolve(false);
            }
        };
        await ElementFactory.LoadCustomElement(["zl-form"]);
        layer.open(pupPara);
        return promise;
    }

    async SaveLines(option) {
        const { promise, reject, resolve } = Promise.withResolvers();
        //获取表达数据
        let tableData = zlPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify({
            "viewId": option?.relViewId,
            "row": 0,
            "source": "资源类型",
            "matching": []
        }), "").Data;
        //这点应该过滤与当前节点有关联的节点
        let nowDetailId = option.nowDetailId;
        let nowNode = this._nodeItem.find(item => item["1b8212c7-7b21-4fb4-94a5-452764fd4da7"] == nowDetailId);
        let nowRel = option.rel;
        //所有关系线条数据
        let links = this._links;
        if (nowDetailId && links && links.length > 0 && nowRel) {
            tableData = tableData.filter(item => {
                let candidateId = item["resource_detail_id"];
                let newNode = this._nodeItem.find(nd => nd["1b8212c7-7b21-4fb4-94a5-452764fd4da7"] == candidateId);
                let statu = true;
                if (newNode) {
                    links.forEach(link => {
                        if (link["12678a73-ddcb-44de-8aae-06d0885694d5"] == nowRel) {
                            if (link["e361dc5f-8693-4e4c-9128-8eaf4d9f2561"] == nowNode["resource_detail_id"] && link["ef365388-3663-485b-afcb-b7ae44807b1a"] == newNode["resource_detail_id"]) {
                                statu = false;
                            }
                            if (link["ef365388-3663-485b-afcb-b7ae44807b1a"] == nowNode["resource_detail_id"] && link["e361dc5f-8693-4e4c-9128-8eaf4d9f2561"] == newNode["resource_detail_id"]) {
                                statu = false;
                            }
                        }
                    })
                }
                return statu;
            });
        }
        let gridContainerId = 'dx-grid-selector-' + new Date().getTime();
        let pupPara = {
            type: 1,
            moveOut: true,
            shadeClose: false,
            title: "选择资源",
            shade: 0.3,
            zIndex: 9,
            area: ['500px', '500px'],
            btn: ['保存', '关闭'],
            content: `<div id="${gridContainerId}" style="height: 100%; width: 100%; padding: 10px;"></div>`,
            success: function (layero, index) {
                $(`#${gridContainerId}`).dxDataGrid({
                    dataSource: tableData,
                    keyExpr: "resource_detail_id", 
                    height: '100%',
                    showBorders: true,
                    searchPanel: {
                        visible: true,
                        width: 240,
                        placeholder: "搜索..."
                    },
                    selection: {
                        mode: "multiple", 
                        showCheckBoxesMode: "always",
                        selectByClick: true
                    },
                    scrolling: {
                        mode: "virtual"
                    },
                    paging: {
                        enabled: false
                    },
                    columns: [
                        {
                            dataField: "detail_name",
                            caption: "名称",
                            allowSorting: false
                        }
                    ]
                });
            },
            btn1: async function (index, layero) {
                const dataGrid = $(`#${gridContainerId}`).dxDataGrid("instance");
                const selectedRowsData = dataGrid.getSelectedRowsData();
                resolve(selectedRowsData);
                layer.close(index);
            },
            btn2: async function (index, layero) {
                resolve([]);
            },
            cancel: function () {
                resolve([]);
            }
        };
        layer.open(pupPara);
        return promise;
    }

    // 新增关系线条
    async AddRelationshipLines(selectNode, option) {
        //新增的节点信息
        let retDatas = await this.SaveLines(option);
        if (!Array.isArray(retDatas) || retDatas.length == 0) {
            return;
        }
        retDatas.forEach(retData => {
            this.#AddNextDetailHelper(selectNode, retData, option);
        });
    }

    #AddNextDetailHelper(selectNode, retData, option) {
        //新增线条关系
        let relationPara = {
            "resource_type_id": option?.rel,
            "save_sign": 0
        };
        relationPara[option?.leftRelPropId] = option?.nowDetailId;
        relationPara[option?.RightRelPropId] = retData.resource_detail_id;
        let relRes = hrsPost('/api/FormalResourceDetail/SaveResourceDetail', JSON.stringify(relationPara), "");
        if (!relRes.Success) {
            throw new Error("新增下级明细线条失败");
        }
        let relationshipId = relRes.Data.resource_detail_id;

        let _this = this;
        let { id, name } = selectNode;
        let nodeData = this._nodeItem.find(item => item["resource_detail_id"] == id);
        let resId = nodeData["1b8212c7-7b21-4fb4-94a5-452764fd4da7"];

        const nowNode = {
            id: resId,
            gid: nodeData["resource_detail_id"],
            name: this.FormatNodeText(name),
            typeId: nodeData["3ef868c8-47fd-4a97-a46e-393b72dde61b"] // 获取节点类型ID
        }
        //图形节点数据
        let nodes = _this._chartsInstance.options().elements.nodes;
        let newNodes = [];
        let links = _this._chartsInstance.options().elements.edges;
        let newLinks = [];

        let targetNode = null;
        let isForward = option?.isForward;
        // 判断箭头方向
        if (!option?.direction) {
            isForward = !isForward;
        }

        let existingNode = nodes.find(n => n.data.resId == retData.resource_detail_id);
        if (existingNode) {
            targetNode = {
                id: retData.resource_detail_id,
                gid: existingNode.data.id,
                name: this.FormatNodeText(retData.detail_name),
                typeId: retData.resource_type_id
            };
        } else {
            targetNode = {
                id: retData.resource_detail_id,
                gid: uuid(),
                name: this.FormatNodeText(retData.detail_name),
                typeId: retData.resource_type_id
            };
            nodes.push({
                "data": {
                    "id": targetNode.gid,
                    "resId": targetNode.id,
                    "name": targetNode.name,
                    "typeId": targetNode.typeId
                },
                "position": { "x": null, "y": null },
                "style": _this.GetDefaultNodeStyle(targetNode.typeId)
            });
            newNodes.push({
                "data": {
                    "id": targetNode.gid,
                    "resId": targetNode.id,
                    "name": targetNode.name,
                    "typeId": targetNode.typeId
                },
                "position": { "x": null, "y": null },
                "style": _this.GetDefaultNodeStyle(targetNode.typeId)
            });
        }

        let linkId = guid();
        let linkData = {
            "id": linkId,
            "source": isForward ? nowNode.gid : targetNode.gid,
            "target": isForward ? targetNode.gid : nowNode.gid,
            "label": "",
            "color": null,
            "lineColor": null,
            "relId": relationshipId,
            "typeId": option.rel
        };

        links.push({
            "data": linkData,
            "style": _this.线条样式[option.rel]?.style
        });
        newLinks.push({
            "data": linkData,
            "style": _this.线条样式[option.rel]?.style
        });
        _this.#AddNodeAndLink(nodes, nowNode, newNodes, newLinks);
    }

    // 新增下级明细及关系操作
    async AddNextDetail(selectNode, option) {
        //新增节点
        let retData = await this.SaveNextDetail(option);
        if(retData === false){
            throw new Error("新增下级明细失败");
        }
        //infoData[option?.rel] = option?.nowDetailId;
        this.#AddNextDetailHelper(selectNode,retData, option);
    }

    // 添加新方法处理关系添加
    AddRelationship(selectNode, relation) {
        let _this = this;
        let { id, name } = selectNode;
        let nodeData = this._nodeItem.find(item => item["resource_detail_id"] == id);
        let resId = nodeData["1b8212c7-7b21-4fb4-94a5-452764fd4da7"];

        const nowNode = {
            id: resId,
            gid: nodeData["resource_detail_id"],
            name: this.FormatNodeText(name),
            typeId: nodeData["3ef868c8-47fd-4a97-a46e-393b72dde61b"] // 获取节点类型ID
        }
        //图形节点数据
        let nodes = _this._chartsInstance.options().elements.nodes;
        let newNodes = [];
        let links = _this._chartsInstance.options().elements.edges;
        let newLinks = [];

        let targetNode = null;
        let isForward = false;
        // 判断关系方向
        if (relation.上级节点 === nowNode.id) {
            let gid = nodes.find(item => {
                return item.data.resId?.replaceAll(" ", "") === relation.下级节点?.replaceAll(" ", "")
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
                return item.data.resId?.replaceAll(" ", "") === relation.上级节点?.replaceAll(" ", "")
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
                    "style": _this.GetDefaultNodeStyle(targetNode.typeId)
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
                    "style": _this.GetDefaultNodeStyle(targetNode.typeId)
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
                "style": _this.线条样式[relation.关系]?.style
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
                "style": _this.线条样式[relation.关系]?.style
            });
        }
        _this.#AddNodeAndLink(nodes,nowNode,newNodes,newLinks);
    }

    #AddNodeAndLink(nodes,nowNode,newNodes,newLinks){
        let _this = this;
        // 获取当前选中节点的位置
        const currentNodeElement = nodes.find(node => node.data.id === nowNode.gid);
        const currentX = currentNodeElement?.position?.x || 500;
        const currentY = currentNodeElement?.position?.y || 300;
        
        // 计算新节点位置 - 基于当前节点位置
        const radius = 300; // 与当前节点的距离
        newNodes.forEach((node, index) => {
            if (node.data.gid) {
                node.data.resId = node.data.id;
                node.data.id = node.data.gid;
            }
            // 计算角度，使新节点均匀分布在当前节点周围
            const angle = (index * 2 * Math.PI) / Math.max(1, newNodes.length);
            // 在当前节点周围生成新节点
            node.position.x = currentX + radius * Math.cos(angle);
            node.position.y = currentY + radius * Math.sin(angle);
        });
        // 动态加点时也要补一遍条件样式专用明细并立即计算首次运行时样式，
        // 否则新增节点要等下一轮定时器触发后才会切到正确样式。
        this.#loadRuntimeStyleDetailData(newNodes);
        this.#prepareNodesRuntimeStyle(newNodes);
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
            let lastNode = nodes[nodes.length - 1];
            lastNode.data.resId = lastNode.data.id;
            lastNode.data.id = lastNode.data.gid;
            // 添加单个节点
            _this._chartsInstance.add(newNodes[0]);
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
            // 添加单条边
            _this._chartsInstance.add(newLinks[0]);
        }
        // 动态加点后重新调度，避免后加入的节点类型没有被定时检查到。
        this.#scheduleNextTimedStyleCheck();
    }

    LoadCharts(ele, sava_sign) {
        super.LoadCharts(ele, sava_sign);
        this.LoadChart(ele, sava_sign);
        
    }

    //重写配置
    #rewriteConfig(ele, useHtmlNode) {
        let _this = this;

        this._chartsConfig.container = ele;
        this._chartsConfig.pixelRatio = 2;
        this._chartsConfig.renderingPolicy = 'high-quality';

        if (this._chartsConfig.style[0]) {
            //配置节点的字体颜色于背景颜色
            let nodeStyle = this._chartsConfig.style[0].style;
            //if (useHtmlNode) nodeStyle.label = "";
            //nodeStyle["background-opacity"] = 0;

            let bgColor = nodeStyle["background-color"];
            if (!bgColor.startsWith("data(")) {
                nodeStyle["background-color"] = (e) => {
                    let data = (typeof e.data == "object") ? e.data : e.data();
                    return _this.#getColor(data["background-color"] ?? bgColor);
                };
            }

            let fColor = nodeStyle["color"];
            if (!fColor.startsWith("data(")) {
                nodeStyle["color"] = (e) => {
                    let data = (typeof e.data == "object") ? e.data : e.data();
                    return _this.#getColor(data.color ?? fColor);
                };
            }
        }

        if (this._chartsConfig.style[1]) {
            //配置连线的字体颜色与背景颜色
            let edgeStyle = this._chartsConfig.style[1].style;

            edgeStyle["z-index"] = 1;
            this._lineWidth = edgeStyle.lineWidth ?? 1;
            this._highlightLineWidth = edgeStyle.highlightLineWidth ?? 3;

            let lineColor = edgeStyle["line-color"];
            if (!lineColor.startsWith("data(")) {
                edgeStyle["line-color"] = (e) => {
                 
                    let data = (typeof e.data == "object") ? e.data : e.data();
                    return _this.#getColor(data["line-color"] ?? lineColor);
                };
            };

            let fColor = edgeStyle["color"];
            if (!fColor.startsWith("data(")) {
                edgeStyle["color"] = (e) => {
             
                    let data = (typeof e.data == "object") ? e.data : e.data();
                    return _this.#getColor(data["color"] ?? fColor);
                };
            };


            let arrowColor = edgeStyle["target-arrow-color"];
            if (!lineColor.startsWith("data(")) {
                edgeStyle["target-arrow-color"] = (e) => {
                    let data = (typeof e.data == "object") ? e.data : e.data();
                    return _this.#getColor(data["target-arrow-color"] ?? arrowColor ?? data.lineColor ?? lineColor);
                };
            }

            //计算连线的文本偏移量
            edgeStyle["text-margin-x"] = function (ele) {
                // 获取连线的起点和终点
                var sourcePos = ele.sourceEndpoint();
                var targetPos = ele.targetEndpoint();
                var dx = targetPos.x - sourcePos.x;
                var dy = targetPos.y - sourcePos.y;
                var angle = Math.atan2(dy, dx);
                // 计算文本的偏移量，使其位于连线的左侧
                return Math.sin(angle) * 10; // 10 是间隔距离
            };

            edgeStyle['text-margin-y'] = function (ele) {
                // 获取连线的起点和终点
                var sourcePos = ele.sourceEndpoint();
                var targetPos = ele.targetEndpoint();
                var dx = targetPos.x - sourcePos.x;
                var dy = targetPos.y - sourcePos.y;
                var angle = Math.atan2(dy, dx);
                // 计算文本的偏移量，使其位于连线的左侧
                return -Math.cos(angle) * 10; // 10 是间隔距离
            };
        }


        //this._chartsConfig.renderer = {
        //    name: 'canvas', // 或 'svg'
        //    // 提升边的渲染优先级
        //    styleEnabled: true,
        //    // 强制边绘制在 HTML 标签之上
        //    willReadFrequently: true
        //};
    }

    LoadChart(ele, sava_sign) {
        let _this = this;

        let useHtmlNode = this.#CreateNodeStructure(); 

        this.#rewriteConfig(ele, useHtmlNode);
        let {节点自适应大小} = this?._setting;
        if(节点自适应大小){
            this._chartsConfig.style[0].style.width = "label";
            this._chartsConfig.style[0].style.height = "label";
            delete this._chartsConfig.style[0].style["text-max-width"];
        }
        //移除不合法的边
        this._chartsConfig.elements = this.#removeInvalidEdges(this._chartsConfig.elements);
        //处理节点类型是页面的节点
        this._chartsConfig.elements = this.#removePageNodes(this._chartsConfig.elements);
        this._chartsInstance = cytoscape(this._chartsConfig);

        if (useHtmlNode) {
            this._domNodePlugin = this._chartsInstance.domNode();
        } else {
            this._domNodePlugin = null;
        }

        if (this.新增图形实例) {
            setTimeout(() => {
                this.#changeLayout("dagre");
            }, 300);
        }
        else {
            setTimeout(() => {
                this.#redrawLoopEdge();
            }, 500);
        }

        this.#initEvent();

        this.#contentmenuCy();

        this._chartsInstance.fit();

        if (this._chartsInstance.zoom() > 1) {
            this._chartsInstance.zoom(1);
            this._chartsInstance.center();
        }


        //注册主题改变消息
        MsgNotify.MsgIns.RegSubscribe({
            msgPath: "theme",
            subKey: "zlcharts",
            callback: (msg) => {
                _this._chartsInstance.style().update();
            },
        });
        // 图渲染完成后统一启动运行时样式调度器。
        // 后续节点新增、图重载时也会重复调用，但内部会先 clear 旧 timer，所以不会重复叠加。
        this.#scheduleNextTimedStyleCheck();
    }

    #removeInvalidEdges(elements) {
        // 收集所有有效节点ID
        const validNodeIds = new Set();
        elements.nodes?.forEach(node => {
            validNodeIds.add(node.data.id);
        });

        // 过滤边，只保留source和target都存在的边
        const validEdges = elements.edges?.filter(edge => {
            const { source, target } = edge.data;
            return validNodeIds.has(source) && validNodeIds.has(target);
        });

        // 返回处理后的元素
        return {
            ...elements,
            edges: validEdges
        };
    }

    #removePageNodes(elements) {
        elements.nodes?.forEach(node => {
            let { typeId } = node.data;
            if (typeId === "c22a36b5-fe3d-165f-bfaa-b3e5b34199df") {
                node.data.type = "pages";
            }
        });
        return elements;
    }

    #changeLayout(layoutName, opt) {
        let _this = this;
        let layout;
        if (layoutName.toLocaleLowerCase() == "dagre") {
            layout = this._chartsInstance.layout({
                name: 'dagre',
                rankDir: 'RL',
                padding: 20,
                nodeSep: 80,
                rankSep: 80,
                animate: true,
                stop: function () {
                    let nodes = _this._chartsInstance.options().elements.nodes;
                    //保存数据
                    let nodeParas = [];
                    nodes.forEach(node => {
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
                        _this.AddUniversalGraphicalNode(nodeParas);
                    }
                    let links = _this._chartsInstance.options().elements.edges;
                    let linkParas = [];
                    links.forEach(link => {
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
                        _this.AddNodeToNodeRelationship(linkParas);
                    }
                }
            });
        }
        layout.run();

        return layout;
    }


    #CreateNodeStructure() {
        let _this = this;
        let useHtmlNode = false;

        this._chartsConfig.elements.nodes.forEach((x) => {

            //x:{data:{id,...,struct:[{}]},position, style,}
            let nData = x.data;
            let nStyle = x.style;

            let struct = nData.struct;
            let detail = nData.detailData;
            let view = nData.view;

            if (!view && (!struct || struct.length<=0)) return;

            let callNodeColor = this._chartsConfig.style[0].style.color;
            if (typeof callNodeColor == "function") callNodeColor = callNodeColor(x);

            let callNodeBkColor = this._chartsConfig.style[0].style["background-color"];
            if (typeof callNodeBkColor == "function") callNodeBkColor = callNodeBkColor(x);

            let color = (nStyle && nStyle.color) ? nStyle.color : callNodeColor;
            //let bgColor = (nStyle && nStyle.bgColor) ? nStyle.bgColor : callNodeBkColor;
            let bgColor = (nStyle && nStyle["background-color"]) ? nStyle["background-color"] : callNodeBkColor;
       
            let fontSize = (nStyle && nStyle["font-size"]) ? nStyle["font-size"] : _this._chartsConfig.style[0].style["font-size"];
            if (fontSize) {
                fontSize = typeof fontSize === "number" ? `${fontSize}px` : fontSize;
                if (!fontSize.endsWith("px")) fontSize += "px";
            }

            let infoFontSize = (parseFloat(fontSize) - 1) + "px";

            //let borderColor = bgColor
            //let borderWidth = 1;            

            let nodeContainer = document.createElement('div');
            nodeContainer.className = "zl-view-container";

            if (nStyle?.height) {
                nodeContainer.style.height = nStyle.height + "px";
            }
            if (nStyle?.width) {
                nodeContainer.style.width = nStyle.width + "px";
            }

            let blockEle = document.createElement('div');
            blockEle.className = "zl-view-block";

            //添加标题
            let headerEle = document.createElement('div');
            headerEle.className = "zl-view-header";
            headerEle.textContent = nData.name;
            headerEle.style.color = color;// this.#getColor(color);
            headerEle.style.backgroundColor = bgColor;// this.#getColor(bgColor);
            headerEle.style.fontSize = fontSize;

            //添加结构容器
            let structorMainEle;
    
            if (detail) { 
                structorMainEle = document.createElement('div');
                structorMainEle.className = "zl-view-main";

                let formEle = document.createElement('zl-form');
                formEle.style.color = this.#getColor(color);
                formEle.style.backgroundColor = bgColor;// adjustBrightnessHSL(this.#getColor(bgColor),5);
                let styleEle = document.createElement('style');
                styleEle.innerHTML = `
.zl-view-main * {
    color: ${color/*this.#getColor(color)*/} !important;
    font-size:${infoFontSize};
}

zl-form .record-label:has(+ .zl-resourcetip-left){
    /*font-weight: bold;*/
}

`;

                structorMainEle.appendChild(styleEle);
                structorMainEle.appendChild(formEle);

                view.is_read_only = "True";
                detail.is_edit = false;
                formEle.option = {
                    view: view,
                    viewShow: view.ViewShows[0],
                    prop: {
                        标签位置: "左右排列"
                    },
                    data: detail,
                };
            }
            else 
            {
                let style = `color:${color/*this.#getColor(color)*/};background-color:${bgColor/*adjustBrightnessHSL(this.#getColor(bgColor), 5)*/};`;

                structorMainEle= document.createElement('div');
                if (struct && struct.length > 0) {
                    structorMainEle = document.createElement('table');
                    structorMainEle.className = "zl-view-main";

                    let structorHtml;

                    structorHtml = `
<tr class="zl-view-row zl-view-head" style="${style};font-size:${fontSize};">
    <td class="zl-view-label">属性</td>
    <td class="zl-view-item">类型</td>
</tr> `;

                    struct.forEach((x) => {
                        structorHtml = structorHtml + `            
<tr class="zl-view-row" style="${style};font-size:${infoFontSize};" >
    <td class="zl-view-label">${x.detail_name}</td>
    <td class="zl-view-item">${x["3415e353-8339-4fa5-8207-e974dd2b052e_d83d09e7-9b4d-df11-b1a7-9997e7637eca_Name"]}</td>
</tr>`;
                    });

                    structorMainEle.innerHTML = structorHtml;
                }

                
            }

            blockEle.appendChild(headerEle);
            blockEle.appendChild(structorMainEle);
            nodeContainer.appendChild(blockEle);

            x.data.dom = nodeContainer;

            useHtmlNode = true;
        });

        return useHtmlNode;
    }

    #redrawLoopEdge() {
        this._chartsInstance.edges().forEach(edge => {
            if (edge.isLoop()) { // 仅处理自旋边
                const src = edge.source();
                //const tgt = edge.target();

                if (src.data().dom) {
                    src.style("width", src.data().dom.clientWidth);
                    src.style("height", src.data().dom.clientHeight);

                    // 应用贝塞尔曲线偏移
                    edge.style({
                        'curve-style': 'bezier', // 必须使用贝塞尔曲线
                        'control-point-step-size': 100, // 控制点间距基准值
                        'control-point-weight': 1, // 控制点向外弯曲程度（0.5~1.5）
                        'control-point-distance': 100, // 控制点垂直偏移量（增强弧度）
                        //'control-point-distances': [safeOffset.x * 0.8, -safeOffset.x * 0.8],
                        //'control-point-weights': [0.3, 0.7],
                    });
                }
            }
        });
        this._chartsInstance.style().update();
    }

    //初始化事件
    #initEvent() {
        let _this = this;

        this._chartsInstance.on('layoutstop', () => {
            this.#redrawLoopEdge();
        });

        //连线高亮处理
        this._chartsInstance.on('mouseover', 'node', (event) => {
            var node = event.target;
            var connectedEdges = node.connectedEdges();
            node.hover = true;

            // 加粗节点文本
            node.style('font-weight', 'bold');

            // 加粗连线及连线文本
            connectedEdges.style({
                'width': this._highlightLineWidth, // 增加连线宽度
                'font-weight': 'bold' // 加粗连线文本
            });
        });

        this._chartsInstance.on('mouseout', 'node', (event) => {
            var node = event.target;
            var connectedEdges = node.connectedEdges();
            node.hover = false;

            // 恢复节点文本样式
            node.style('font-weight', 'normal');

            // 恢复连线及连线文本样式
            connectedEdges.style({
                'width': this._lineWidth, // 恢复连线宽度
                'font-weight': 'normal' // 恢复连线文本样式
            });
        });

        this._chartsInstance.on('mouseover', 'edge', (event) => {
            var edge = event.target;

            // 高亮连线
            edge.style({
                'width': this._highlightLineWidth, // 增加连线宽度
                'font-weight': 'bold' // 加粗连线文本
            });
        });

        this._chartsInstance.on('mouseout', 'edge', (event) => {
            var edge = event.target;

            // 恢复连线样式
            edge.style({
                'width': this._lineWidth, // 恢复连线宽度
                'font-weight': 'normal' // 恢复连线文本样式
            });
        });

        // 图形拖动
        this._chartsInstance.on('dragfree', 'node', (event) => {
            if (_this.是否动态图) {
                return;
            }
            const step = this._graphConfig["图形类型明细数据"]["b3ae7216-537d-4a01-b476-f91047463efc"] ?? 1; // 获取图形拖动步长

            const node = event.target;
            const nodeId = node.id();
            const position = node.position();
            const w = Math.round(node.outerWidth());
            const h = Math.round(node.outerHeight());
            const dia = Math.round(node.outerWidth()); // 获取直径
            const rect1 = {
                x: position.x,
                y: position.y,
                width: w,
                height: h
            }
            let hasOverlap = this._chartNodes.filter(item => item["d74ab53f-0a1e-4cfc-a911-13dda99b9afb"] !== nodeId).find(item => {
                const battleNode = this._chartsInstance.getElementById(item["d74ab53f-0a1e-4cfc-a911-13dda99b9afb"]);
                if (battleNode.length === 0) return;
                const rect2 = {
                    x: Number(item["6227a481-4c8f-4c82-a193-fcf5979f368e"]),
                    y: Number(item["6b04aa6d-3220-4cf0-a310-1945ab938699"]),
                    width: Math.round(battleNode.outerWidth()),
                    height: Math.round(battleNode.outerHeight())
                }
                if (rect1.x < rect2.x + rect2.width &&
                    rect1.x + rect1.width > rect2.x &&
                    rect1.y < rect2.y + rect2.height &&
                    rect1.y + rect1.height > rect2.y) {
                    return true;
                } else {
                    return false
                }
            })

            let nodeData = this._chartNodes.find(item => item["d74ab53f-0a1e-4cfc-a911-13dda99b9afb"] == nodeId);

            // 计算步长
            position.x = Math.round(position.x / step) * step;
            position.y = Math.round(position.y / step) * step;

            // 存在部分重叠
            if (hasOverlap) {
                let dx = position.x - Number(hasOverlap["6227a481-4c8f-4c82-a193-fcf5979f368e"]);
                let dy = position.y - Number(hasOverlap["6b04aa6d-3220-4cf0-a310-1945ab938699"]);
                const angle = Math.atan2(dy, dx);
                position.x = Number(hasOverlap["6227a481-4c8f-4c82-a193-fcf5979f368e"]) + Math.cos(angle) * dia;
                position.y = Number(hasOverlap["6b04aa6d-3220-4cf0-a310-1945ab938699"]) + Math.sin(angle) * dia;
                // 重新处理步长问题
                position.x = Math.round(position.x / step) * step;
                position.y = Math.round(position.y / step) * step;
            }

            // 重置位置
            node.position(position);
            nodeData["6227a481-4c8f-4c82-a193-fcf5979f368e"] = position.x;
            nodeData["6b04aa6d-3220-4cf0-a310-1945ab938699"] = position.y;
            nodeData['save_sign'] = 1;

            ChartsApi.SavaData(nodeData);
        });

    }

    EnterDesignMode() {
        super.EnterDesignMode();

        //todo:判断是否为cy绘图方式...
        if (this._menu) {
            this._menu.destroy();

            this._chartsInstance.fit();
        }
    }

    QuitDesignMode() {
        super.QuitDesignMode();

        //重新绑定右键菜单...
        //todo:判断是否为cy绘图方式...
        if (this.menu) {
            this.#contentmenuCy();
        }
    }

    Destroy() {
        super.Destroy();
        // 销毁时必须把运行时样式调度器一起停掉，避免图已销毁但后台 timer 还在继续跑。
        this.#clearTimedStyleScheduler();
        this._domNodePlugin = null;

        try {
            this._chartsInstance.destroy();
        }
        catch (err) {
            console.warn('cytoscape destroy err:' + err.message);
        }
    }

    /**
     * 切换布局方式
     * @returns
     */
    LoadLayoutSelect() {
        const layoutEle = $(`<div class="relation-select-pos">
                <select class="relation-select">
                    <option value="dagre">dagre布局</option>
                    <option value="d3">d3-force布局</option>
                </select>
        </div>`);
        let currentLayout = null;
        const eventOpt = {
            dagre: () => {
                return {
                    name: "dagre",
                    animate: true,
                    rankDir: 'RL',
                    nodeSep: 80,
                    rankSep: 80,
                    fit: true
                }
            },
            d3: () => {
                return {
                    name: 'd3-force',
                    animate: true,
                    fixedAfterDragging: true,
                    linkId: function id(d) {
                        return d.id;
                    },
                    linkDistance: 500,
                    manyBodyStrength: -2000,
                    ready: function () { },
                    stop: function () { },
                    tick: function (progress) {
                        // console.log('progress - ', progress);
                    },
                    randomize: false,
                    infinite: true,
                    fit: true
                    // 可继续补充更多参数
                };
            }
        }
        const modulePaths = {
            d3: [
                "/lib/cytoscape-1.0.0/layout/d3force/d3-dispatch.v1.min.js",
                "/lib/cytoscape-1.0.0/layout/d3force/d3-quadtree.v1.min.js",
                "/lib/cytoscape-1.0.0/layout/d3force/d3-timer.v1.min.js",
                "/lib/cytoscape-1.0.0/layout/d3force/d3-force.v2.min.js"
            ],
            dagre: [
                "/lib/cytoscape-1.0.0/layout/dagre/dagre.min.js",
            ]
        }
        const select = layoutEle.find('select');

        select.on("change", async (e) => {
            let val = e.currentTarget.value;
            let optionFun = eventOpt[val];
            await Promise.all(modulePaths[val].map(a => import(a)));
            if (val === "d3") {
                window['d3-force'] = d3;
                // 采用DynamicLoad.LoadScript方式，是因为当前js加载时this指向，采用import会导致this指向undefined
                DynamicLoad.LoadScript("/lib/cytoscape-1.0.0/layout/d3force/cytoscape-d3-force.js");
            } else if (val === "dagre") {
                DynamicLoad.LoadScript("/lib/cytoscape-1.0.0/layout/dagre/cytoscape-dagre.js");
            }
            if (currentLayout && typeof currentLayout.stop === 'function') {
                currentLayout.stop();
            }

            if (!document.contains(this._owner)) return;//如果容器被释放或移除，则不执行后续操作逻辑，比如页面被切换

            currentLayout = this._chartsInstance.layout(optionFun());
            currentLayout.run();

            setTimeout(() => {
                if (!document.contains(this._owner)) return

                if (this._chartsInstance.zoom() > 1) {
                    this._chartsInstance.zoom(1);
                    this._chartsInstance.center();
                }
            }, 50);

        });

        return layoutEle;
    }
}
