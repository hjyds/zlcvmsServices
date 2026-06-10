export class ChartsApi {

    //缓存
    static cache = {}; 
    /**
     * 要素类型
     * @param {any} graphicId
     */
    static GetElementTypeData(graphicId, filterResult = false) {
        if (!graphicId) return [];
        let ret = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify({
            "resTypeId": "b42c4bf7-197e-4d1e-ac7b-d99789d692e9",//detail_name:要素类型定义资源
            "viewId": "9e479cea-6b72-4ee3-8f30-456875ee976d",
            "row": 0,
            "source": "资源类型",
            "matching": [
                {
                    "relId": "8483b83d-0a7b-4616-b9b7-30a3e93946ac",
                    "compare": "=",
                    "val": graphicId
                }
            ]
        }), "", {
            udsCode: webapi.sysSwitchUds ?? webapi.udsCode,
        });
        if (!ret.Success) {
            zlHint.Error(ret.Msg);
            return []
        }

        if (filterResult) {
            return ret.Data.filter(a => a["6c101c0d-a1b2-4843-9c11-baa4dd85db17"] === "True");
        }
        else {
            return ret.Data;
        }
    }

    /**
     * 图形类型资源
     * @returns
     */
    static GetGraphicTypeData(id) {
        let matching = [];
        if (id) {
            matching.push({
                "relId": "resource_detail_id",
                "compare": "=",
                "val": id
            })
        }
        let ret = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify({
            "resTypeId": "bea94cbf-cc31-4769-a736-7509e58afb92",//detail_name:图形类型资源
            "viewId": "ce69b857-c618-481a-9f45-569e1c798f38",
            "row": 0,
            "source": "资源类型",
            "matching": matching,
        }), "", {
            udsCode: webapi.sysSwitchUds ?? webapi.udsCode,
        });
        if (!ret.Success) {
            zlHint.Error(ret.Msg);
            return []
        }
        return ret.Data;
    }


    /**
     * 获取对码数据
     * @param {any} nodeId
     * @returns
     */
    static GetRigthCodeData(nodeId) {
        if (!nodeId) return [];
        let ret = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify({
            "resTypeId": "d6caffd4-73cf-4e4d-acb6-b8546c83eec2",//detail_name:对码数据资源
            "viewId": "1457eee0-b265-42b6-adc2-35c8e059891f",
            "row": 0,
            "source": "资源类型",
            "matching": [
                {
                    "relId": "dae63d13-2d20-4ff5-80c6-0e58fea1c76a",
                    "compare": "=",
                    "val": nodeId
                }
            ]
        }), "", {
            udsCode: webapi.udsCode
        });
        if (!ret.Success) {
            zlHint.Error(ret.Msg);
            return []
        }
        return ret.Data;
    }


    /**
     * 根据框架获取对码数据
     * @param {any} nodeId
     * @returns
     */
    static GetRigthCodeDataByFramework(nodeId) {
        if (!nodeId) return [];
        let ret = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify({
            "resTypeId": "d6caffd4-73cf-4e4d-acb6-b8546c83eec2",//detail_name:对码数据资源
            "viewId": "1457eee0-b265-42b6-adc2-35c8e059891f",
            "row": 0,
            "source": "资源类型",
            "matching": [
                {
                    "relId": "fe2484a8-cb96-42a7-b45c-9504777b14c4",
                    "compare": "=",
                    "val": nodeId
                }
            ]
        }), "", {
            udsCode: webapi.udsCode
        });
        if (!ret.Success) {
            zlHint.Error(ret.Msg);
            return []
        }
        return ret.Data;
    }


    /**
     * 获取内容资源数据
     * @param {any} nodeId
     * @returns
     */
    static GetContentResourcesData(nodeId) {
        if (!nodeId) return [];
        let ret = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify({
            "resTypeId": "cedc5e71-919c-4bde-a8dc-18df15a98c32",//detail_name:内容资源
            "viewId": "1fe6c2df-56d8-4b7e-93a4-033ce816bc90",
            "row": 0,
            "source": "资源类型",
            "matching": [
                {
                    "relId": "101a6e23-fbea-4cbd-8043-7896d2d8112f",
                    "compare": "=",
                    "val": nodeId
                }
            ]
        }), "", {
            udsCode: webapi.udsCode
        });
        if (!ret.Success) {
            zlHint.Error(ret.Msg);
            return []
        }
        return ret.Data;
    }

    /**
      * 获取视图的展现类型
      * @returns 
      */
    static GetResourceDetailAndViewByViewIdAndShowId(resType) {
        let result = hrsGet('/api/FormalResourceDetail/GetResourceDetailAndViewByViewIdAndShowId?resId=' + resType, '', {
            udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
        });
        if (result.Success == false) {
            layer.alert(result.Msg);
            return;
        } else {
            return result.Data;
        };
    }


    /**
     * 插入通用图形实例
     * @param {any} para
     * @returns
     */
    static AddUniversalGraphicInstance(iid, para) {
        let id = iid;
        para = {
            ...{
                "save_sign": 0,
                "resource_view_id": "5a9259c3-7fed-450c-a0c8-731a3744bff5",
                "resource_type_id": "d29bf976-5df6-4299-a5ca-31cc48267725",//detail_name:通用图形实例
                "resource_detail_id": id,
                "source": "资源类型"
            },
            ...para
        }
        let ret = hrsPost('/api/FormalResourceDetail/SaveResourceDetail', JSON.stringify(para), "", {
            udsCode: webapi.udsCode
        });
        if (!ret.Success) {
            zlHint.Error(ret.Msg);
            return null;
        }
        return [ret.Data];
    }

    /**
     * 获取通用图形节点
     */
    static GetUniversalGraphicalNode(iid) {
        let id = iid;
        let ret = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify({
            "resTypeId": "f44cd32b-7847-41cc-99f5-ae4d71502a8e",//detail_name:通用图形节点实例
            "viewId": "b09c00f1-c132-4276-a48c-93b3a8dfe0e1",
            "row": 0,
            "source": "资源类型",
            "matching": [
                {
                    "relId": "af77a32f-fd0e-4ce3-9389-90a69fde43e9",
                    "compare": "=",
                    "val": id
                }
            ]
        }), "", {
            udsCode: webapi.udsCode
        });
        if (!ret.Success) {
            zlHint.Error(ret.Msg);
            return null;
        }
        return ret.Data;
    }

    /**
     * 插入通用图形节点
     * @param {any} paras
     * @returns
     */
    static AddUniversalGraphicalNode(data) {
        let ret = hrsPost('/api/FormalResourceDetail/SaveResourceDetails', JSON.stringify({ "resDetails": data, "resource_view_id": "b09c00f1-c132-4276-a48c-93b3a8dfe0e1" }), "", {
            udsCode: webapi.udsCode
        });

        if (!ret.Success) {
            zlHint.Error(ret.Msg);
            return null;
        } 

        return ret.Data;
    }

    /**
     * 插入通用图形与节点的关系
     * @param {any} paras
     * @returns
     */
    static AddTheRelationshipBetweenGeneralGraphicsAndNodes(data) {
        let ret = hrsPost('/api/FormalResourceDetail/SaveResourceDetails', JSON.stringify({ "resDetails": data, "resource_view_id": "a6fdc915-07e3-4874-acd1-2e8472360f32" }), "", {
            udsCode: webapi.udsCode
        });
        if (!ret.Success) {
            zlHint.Error(ret.Msg);
            return null;
        } 

        return ret.Data;
    }


    /**
     * 删除通用图形节点
     * @param {any} paras
     * @returns
     */
    static DeleteUniversalGraphicalNode(deleteData) {

        let ret = hrsPost('/api/FormalResourceDetail/SaveResourceDetails', JSON.stringify({ "resDetails": deleteData, "resource_view_id": "b09c00f1-c132-4276-a48c-93b3a8dfe0e1" }), "", {
            udsCode: webapi.udsCode
        });
        if (!ret.Success) {
            zlHint.Error(ret.Msg);
            return null;
        }

        return ret.Data;
    }

    /**
    * 删除通用图形与节点的关系
    * @param {any} paras
    * @returns
    */
    static DeleteTheRelationshipBetweenGeneralGraphicsAndNodes(deleteData) {

        let ret = hrsPost('/api/FormalResourceDetail/SaveResourceDetails', JSON.stringify({ "resDetails": deleteData, "resource_view_id": "a6fdc915-07e3-4874-acd1-2e8472360f32" }), "", {
            udsCode: webapi.udsCode
        });

        if (!ret.Success) {
            zlHint.Error(ret.Msg);
            return null;
        }

        return ret.Data;
    }

    /**
     * 插入节点与节点关系
     * @param {any} paras
     * @returns
     */
    static AddNodeToNodeRelationship(data) {
        let ret = hrsPost('/api/FormalResourceDetail/SaveResourceDetails', JSON.stringify({ "resDetails": data, "resource_view_id": "fd83e054-ea1b-4dc1-9ae5-ad9fbbacb222" }), "", {
            udsCode: webapi.udsCode
        });

        if (!ret.Success) {
            zlHint.Error(ret.Msg);
            return null;
        }
        return ret.Data;
    }

    /**
     * 获取节点与节点关系
     */
    static GetNodeToNodeRelationship(iid) {
        let id = iid;
        let ret = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify({
            "resTypeId": "ea5a1ede-9275-485c-ab91-5b9e2c2248a9",//detail_name:通用图形节点与节点的关系
            "viewId": "fd83e054-ea1b-4dc1-9ae5-ad9fbbacb222",
            "row": 0,
            "source": "资源类型",
            "matching": [
                {
                    "relId": "5b0753ee-a880-4ceb-8e65-df446fb0a3c5",
                    "compare": "=",
                    "val": id
                }
            ]
        }), "", {
            udsCode: webapi.udsCode
        });
        if (!ret.Success) {
            zlHint.Error(ret.Msg);
            return null;
        }
        return ret.Data;
    }


    /**
     * 删除节点与节点关系
     * @param {any} paras
     * @returns
     */
    static DeleteNodeToNodeRelationship(deleteData) {
        let ret = hrsPost('/api/FormalResourceDetail/SaveResourceDetails', JSON.stringify({ "resDetails": deleteData, "resource_view_id": "fd83e054-ea1b-4dc1-9ae5-ad9fbbacb222" }), "", {
            udsCode: webapi.udsCode
        });

        if (!ret.Success) {
            zlHint.Error(ret.Msg);
            return null;
        }

        return ret.Data;
    }

    static GetResourceView(resType) {
        let ret = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify({
            "resTypeId": "c8dc4683-4733-965b-1a34-c0851c336843",//detail_name:视图
            "viewId": "f2520851-9884-4386-a073-12e83f0959d3",
            "row": 0,
            "source": "资源类型",
            "matching": [
                {
                    "relId": "dfa5a35e-e439-021e-b067-a810969ad86b",
                    "compare": "=",
                    "val": resType
                }
            ]
        }), "", {
            udsCode: webapi.udsCode
        });
        if (ret.Success == false) {
            layer.alert(ret.Msg);
            return [];
        } else {
            return ret.Data;
        }
    }


    static GetResourceViewShow(viewId) {
        let ret = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify({
            "resTypeId": "f3973be8-a7d4-54ce-282a-18bf0c8221eb",//detail_name:视图展现
            "viewId": "bd6687a2-4313-4bad-a4bd-a3e9da4bde92",
            "row": 0,
            "source": "资源类型",
            "matching": [
                {
                    "relId": "eec4ddeb-d843-b576-87e4-fb4b9e4329b2",
                    "compare": "=",
                    "val": viewId
                }
            ]
        }), "", {
            udsCode: webapi.udsCode
        });
        if (ret.Success == false) {
            layer.alert(ret.Msg);
            return [];
        } else {
            return ret.Data;
        }
    }

    static GetResourceProp(resType) {
        let ret = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify({
            "resTypeId": "c13874ed-fa78-b185-7baf-1b7a140c48fc",//detail_name:资源与属性的关系
            "viewId": "2b7e4ebf-d7ee-4efc-8a39-c3cadec165e7",
            "row": 0,
            "source": "资源类型",
            "matching": [
                {
                    "relId": "7e4f0c66-2e94-492d-99b9-2fa74e06e00b",
                    "compare": "=",
                    "val": resType
                }
            ]
        }), "", {
            udsCode: webapi.udsCode
        });
        if (ret.Success == false) {
            layer.alert(ret.Msg);
            return [];
        } else {
            return ret.Data;
        }
    }

    static GetResourceProps(resTypes) {
        if (!Array.isArray(resTypes) || resTypes.length == 0) {
            return [];
        }
        let ret = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify({
            "resTypeId": "c13874ed-fa78-b185-7baf-1b7a140c48fc",//detail_name:资源与属性的关系
            "viewId": "2b7e4ebf-d7ee-4efc-8a39-c3cadec165e7",
            "row": 0,
            "source": "资源类型",
            "isOr": true,
            "matching": $.map(resTypes, (item)=>{
                return {
                    "relId": "7e4f0c66-2e94-492d-99b9-2fa74e06e00b",
                    "compare": "=",
                    "val": item
                }
            })
        }), "", {
            udsCode: webapi.udsCode
        });
        if (ret.Success == false) {
            layer.alert(ret.Msg);
            return [];
        } else {
            return ret.Data;
        }
    }

    /**
      * 获取视图的展现类型
      * @returns
      */
    static GetResourceDetailAndViewByViewIdAndShowId(resType) {
        let result = hrsGet('/api/FormalResourceDetail/GetResourceDetailAndViewByViewIdAndShowId?resId=' + resType, '', {
            udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
        });
        if (result.Success == false) {
            layer.alert(result.Msg);
            return;
        } else {
            return result.Data;
        };
    }

    static SavaData(para) {
        let ret = hrsPost('/api/FormalResourceDetail/SaveResourceDetail', JSON.stringify(para), "", {
            udsCode: webapi.udsCode
        });
        if (!ret.Success) {
            zlHint.Error(ret.Msg);
            return null;
        }
        return [ret.Data];
    }

    /**
     * 获取通用图形实例
     */
    static GetUniversalGraphicInstance(iid) {
        let id = iid;
        let ret = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify({
            "resTypeId": "d29bf976-5df6-4299-a5ca-31cc48267725",//detail_name:通用图形实例
            "viewId": "5a9259c3-7fed-450c-a0c8-731a3744bff5",
            "row": 0,
            "source": "资源类型",
            "matching": [
                {
                    "relId": "resource_detail_id",
                    "compare": "=",
                    "val": id
                }
            ]
        }), "", {
            udsCode: webapi.udsCode
        });
        if (!ret.Success) {
            zlHint.Error(ret.Msg);
            return null;
        }
        return ret.Data;
    }

    /**
     * 获取通用图形与节点的关系
     */
    static GetTheRelationshipBetweenGeneralGraphicsAndNodes(iid) {
        let id = iid;
        let ret = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify({
            "resTypeId": "af77a32f-fd0e-4ce3-9389-90a69fde43e9",//detail_name:通用图形实例与节点的关系
            "viewId": "c409324f-446c-47f0-a899-b1802912b6cb",
            "row": 0,
            "source": "资源类型",
            "matching": [
                {
                    "relId": "d4028b50-c16f-4a20-a6b5-d62515259ea5",
                    "compare": "=",
                    "val": id
                }
            ]
        }), "", {
            udsCode: webapi.udsCode
        });
        if (!ret.Success) {
            zlHint.Error(ret.Msg);
            return null;
        }
        return ret.Data;
    }

    /**
     * 获取结构数据
     * @param {*} resTypeId 
     * @returns 
     */
    static GetStructureList(resTypeId) {
        if (!resTypeId) return [];
        let ret = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify({
            "resTypeId": "c13874ed-fa78-b185-7baf-1b7a140c48fc",//detail_name:资源与属性的关系
            "viewId": "ecd16c8c-6d1b-44eb-876e-835bb9c44da6",
            "row": 0,
            "source": "资源类型",
            "matching": [
                {
                    "relId": "7e4f0c66-2e94-492d-99b9-2fa74e06e00b",
                    "compare": "=",
                    "val": resTypeId
                }
            ]
        }), "", {
            udsCode: webapi.udsCode
        });
        if (!ret.Success) {
            zlHint.Error(ret.Msg);
            return []
        }
        return ret.Data;
    }


    /**
     * 获取明细
     * @param {*} resTypeId 
     * @returns 
     */
    static GetDetailData(resTypeId) {
        if (!resTypeId) return [];
        // const viewId = this.GetAllViewIdData(resTypeId);
        let ret = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify({
            "resTypeId": resTypeId,
            // "viewId": viewId,
            "row": 0,
            "source": "资源类型",
        }), "", {
        });
        if (!ret.Success) {
            zlHint.Error(ret.Msg);
            return []
        }
        return ret.Data;
    }

    /**
     * 图形框架资源
     * @returns
     */
    static GetGraphicFrameworkData(id) {
        let matching = [];
        if (id) {
            matching.push({
                "relId": "resource_detail_id",
                "compare": "=",
                "val": id
            })
        }
        let ret = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify({
            "resTypeId": "b30b2183-b3b8-4572-84f5-3dc2bbd76ef2",//detail_name:图形框架资源
            "viewId": "4b009b22-c661-4e76-85ac-5c6cab3caab3",
            "row": 0,
            "source": "资源类型",
            "matching": matching,
        }), "", {
            udsCode: webapi.udsCode
        });
        if (!ret.Success) {
            zlHint.Error(ret.Msg);
            return []
        }
        return ret.Data;
    }

    /**
     * 图形明细数据
     * @returns
     */
    static GetDetailsData(viewId,typeId,id) {
        let matching = [];
        if (id) {
            matching.push({
                "relId": "resource_detail_id",
                "compare": "=",
                "val": id
            })
        }
        let ret = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify({
            "resTypeId": typeId,
            "viewId": viewId,
            "row": 0,
            "source": "资源类型",
            "matching": matching,
        }), "", {
            udsCode: webapi.udsCode
        });
        if (!ret.Success) {
            zlHint.Error(ret.Msg);
            return []
        }
        return ret.Data;
    }

    /**
   * 图形明细数据
   * @returns
   */
    static GetDetailsDatas(viewId, typeId, ids) {
        let matching = [];
        if (ids.length > 0) {
            ids.forEach(id => {
                matching.push({
                    "relId": "resource_detail_id",
                    "compare": "=",
                    "val": id
                })
            })
        }
        let ret = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify({
            "resTypeId": typeId,
            "viewId": viewId,
            "row": 0,
            isOr: true,
            "source": "资源类型",
            "matching": matching,
        }), "", {
            udsCode: webapi.udsCode
        });
        if (!ret.Success) {
            zlHint.Error(ret.Msg);
            return []
        }
        return ret.Data;
    }

    /**
     * 获取all视图
     * @param {*} resTypeId 
     * @returns 
     */
    static GetAllViewData(resTypeId) {
        if (!resTypeId) return {};
        let cacheKey = 'GetDetailResViewIsAllViewByResTypeId' + resTypeId;
        if (this.cache[cacheKey]) {
            return this.cache[cacheKey];
        }
        let ret = hrsGet('/api/FormalResourceView/GetDetailResViewIsAllViewByResTypeId?resTypeId=' + resTypeId, "", {
            udsCode: webapi.udsCode
        });
        if (!ret.Success) {
            zlHint.Error(ret.Msg);
            return {}
        }
        this.cache[cacheKey] = ret.Data;
        return ret.Data;
    }

    /**
     * 获取all视图id
     * @param {*} resTypeId 
     * @returns 
     */
    static GetAllViewIdData(resTypeId) {
        if (!resTypeId) return {};
        let ret = hrsGet('/api/FormalResourceView/GetResViewAllByResTypeId?resTypeId=' + resTypeId, "", {
            udsCode: webapi.UdsCode
        });
        if (!ret.Success) {
            zlHint.Error(ret.Msg);
            return {}
        }
        return ret.Data;
    }

    static GetOperation() {
        let ret = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify({
            "resTypeId": "e8ce92d5-eaac-4475-bf25-d5ecb9ebf4df",//detail_name:通用图形操作资源
            "viewId": "174a971b-bf1a-4f7d-8e89-dca3aab16ae7",
            "row": 0,
            "source": "资源类型",
            "matching": []
        }), "", {
            udsCode: webapi.udsCode
        });
        if (!ret.Success) {
            zlHint.Error(ret.Msg);
            return {}
        }
        return ret.Data;
    }

    /**
     * 获取条件样式
     * @returns
     */
    static GetExpStyle(id) {
        let matching = [];
        if (id) {
            matching.push({
                "relId": "5caf03e5-7691-40fb-beab-03922ff761ea",
                "compare": "=",
                "val": id
            })
        }
        else {
            return [];
        }
        let ret = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify({
            "resTypeId": "d83cbf7b-d58c-4132-bc96-aa4d7dfec5fe",
            "viewId": "ad7534f0-4d0c-4c72-93e4-da058c894f02",
            "row": 0,
            "source": "资源类型",
            "matching": matching
        }), "", {
            udsCode: webapi.udsCode
        });
        if (!ret.Success) {
            zlHint.Error(ret.Msg);
            return []
        }
        return ret.Data.sort((a, b) => {
            return b["3eb06ad3-6663-4723-8186-1580c651ebdf"] - a["3eb06ad3-6663-4723-8186-1580c651ebdf"];
        });
    }
}