import { Cache } from "/runtime/utils/datacache.js?v=[import-ver]";

const pageTimeParKey = "ab71cc8f-a3fb-4c3c-bf3e-1cb0a6cb8d42";

// 页面基础Id
class QmNodeDefine {
    static "团队与页面关系Id" = "bff377c5-1237-531e-f8b4-e72b4fb8b90d";
    static "知识库与页面关系Id" = "b1b1fcd1-9539-41cb-b690-f0ea3b6341eb";
    static "团队资源类型Id" = "e86ba0aa-c81d-64b4-1683-131772ea2b28";
    static "团队视图Id" = "dbfefbc3-bdc5-41de-9029-7c657ec89817";
    static "知识库资源类型Id" = "baca18da-9699-fd2e-3d50-c1e2b15e8a3c";
    static "知识库视图Id" = "9629663a-b890-4307-a145-0576762d19c9";
    static "页面资源类型Id" = "c22a36b5-fe3d-165f-bfaa-b3e5b34199df";
    static "页面视图Id" = "7e144cb2-5d60-4bce-8ad2-3d5108dad409";
    static "知识库页面属性Id" = "b1b1fcd1-9539-41cb-b690-f0ea3b6341eb";
    static "团队页面属性Id" = "bff377c5-1237-531e-f8b4-e72b4fb8b90d";
}

class ResourceApi {
    
    /**
     * 根据资源类型id获取默认单记录视图
     * @param {any} resTypeId
     * @param {any} isSwitchDomain
     * @returns
     */
    static GetDefaultSingleViewByResTypeId(resTypeId, isSwitchDomain) {
        let ret = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify({
            "source": "资源类型",
            "viewId": "a8cb7d6c-cad9-407b-aeb2-29644f585473",
            "isOr": "false",
            "matching": [
                {
                    "relId": "dfa5a35e-e439-021e-b067-a810969ad86b",
                    "compare": "=",
                    "val": resTypeId
                },
                {
                    "relId": "d709545a-7ca4-4bb8-9a86-c20282b2fd04",
                    "compare": "=",
                    "val": "True"
                }
            ]
        }), "", {
            udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null
        });
        if (!ret.Success) {
            zlHint.ShowError(new Error(ret.Msg));
            return null;
        }
        return ret.Data[0];
    }

    static GetDefaultSingleViewByRelationResTypeId(relationResTypeId, isSwitchDomain) {
        let ret = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify({
            "source": "资源类型",
            "viewId": "a8cb7d6c-cad9-407b-aeb2-29644f585473",
            "isOr": "false",
            "matching": [
                {
                    "relId": "aa0f0b44-3b99-4538-84a2-1fd53741adeb",
                    "compare": "=",
                    "val": relationResTypeId
                },
                {
                    "relId": "d709545a-7ca4-4bb8-9a86-c20282b2fd04",
                    "compare": "=",
                    "val": "True"
                }
            ]
        }), "", {
            udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null
        });
        if (!ret.Success) {
            zlHint.ShowError(new Error(ret.Msg));
            return null;
        }
        return ret.Data[0];
    }

    static GetDetailResViewIsAllViewByResTypeId(id, isSwitchDomain) {
        let { Data, Success, Msg } = hrsGet("/api/FormalResourceView/GetDetailResViewIsAllViewByResTypeId?resTypeId=" + id, "", {
            udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
        });
        if (!Success) throw new Error("获取ALL视图信息出错" + Msg);
        return Data;
    }

    /**
     * 获取资源类型信息
     * @param {any} resTypeId 资源类型id
     * @param {any} isSwitchDomain 是否允许切圈标识
     * @returns
     */
    static GetResourceType(resTypeId, isSwitchDomain) {
        let resTypeInfo = Cache.getCache(resTypeId);
        if (resTypeInfo) return resTypeInfo;

        let { Data, Success, Msg } = hrsGet("/api/FormalResourceView/GetResViewsByResTypeId?resTypeId=" + this.ResTypeId, '',
            {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
            });
        if (!Success) throw new Error("获取资源类型信息出错" + Msg);
        if (!Data || Data.length <= 0) throw new Error("未查询到资源类型信息!");

        Cache.setCache(resTypeId, Data);

        return Data;
    }

    /**
     * 获取资源视图信息
     * @param {any} viewId 视图id
     * @param {any} isSwitchDomain 是否允许切圈标识
     */
    static GetResourceView(viewId, isSwitchDomain, resDetailId) {
        let resourceView = Cache.getCache(viewId);
        if (resourceView && !resDetailId) return resourceView;
        let { Data, Success, Msg } = hrsGet(`/api/FormalResourceView/GetResourceViewDataForSetUp?resViewId=${viewId}&source=资源类型&resDetailId=${resDetailId ?? ""}`, '',
            {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
            });
        if (!Success) throw new Error("获取视图信息出错" + Msg);
        if (!Data || Data.length <= 0) throw new Error("未查询到视图信息!");

        Cache.setCache(viewId, Data);

        return Data;
    }

    /**
     * 获取资源视图信息
     * @param {any} viewId 视图id
     * @param {any} isSwitchDomain 是否允许切圈标识
     */
    static async GetResourceViewAsync(viewId, isSwitchDomain, resDetailId, udsCode = "") {
        if (!udsCode) udsCode = (isSwitchDomain) ? webapi.sysSwitchUds : null;
        let resourceView = Cache.getCache(viewId);
        if (resourceView) return resourceView;

        let { Data, Success, Msg } = await asyncHrsGet(`/api/FormalResourceView/GetResourceViewDataForSetUp?resViewId=${viewId}&source=资源类型&resDetailId=${resDetailId ?? ""}`, '',
            {
                udsCode: udsCode,
            });

        if (!Success) {
            if (Msg === "abort") {
                throw new Error(Msg);
            }
            else {
                throw new Error("获取视图信息出错，" + Msg);
            }
        }
        else {
            if (!Data || Data.length <= 0) throw new Error("未查询到视图信息!");
        }

        Cache.setCache(viewId, Data);

        return Data;
    }

    /**
     * 获取资源视图信息
     * @param {any} resTypeId 资源类型id
     * @param {any} viewId 视图id
     * @param {any} matching 匹配条件
     * @param {any} isSwitchDomain 是否允许切圈标识
     */
    static GetResourceDetailRelByResTypeIdAndViewId({ resTypeId, viewId, matching = [], isSwitchDomain = false }) {
        if (!resTypeId || !viewId) {
            return [];
        }
        let para = {
            "resTypeId": resTypeId,
            "viewId": viewId,
            "row": 0,
            "source": "资源类型",
            "matching": matching
        }

        let detaInfo = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify(para), "",
            {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
            });
        if (!detaInfo.Success) {
            zlHint.ShowError("获取资源视图出错", new Error(detaInfo.Msg));
            return null;
        }
        return detaInfo.Data;
    }

    /**
     * 获取资源视图信息
     * @param {any} resTypeId 资源类型id
     * @param {any} viewId 视图id
     * @param {any} matching 匹配条件
     * @param {any} isSwitchDomain 是否允许切圈标识
     */
    static GetResourceDetailRelByResTypeIdAndViewIdCache({ resTypeId, viewId, matching = [], isSwitchDomain = false }) {

        if (!resTypeId || !viewId) {
            return [];
        }
        const key = resTypeId + "_" + viewId + "_" + JSON.stringify(matching) + isSwitchDomain === true ? webapi.sysSwitchUds : webapi.udsCode;
        if (Cache.getCache(key)) return Cache.getCache(key);
        let para = {
            "resTypeId": resTypeId,
            "viewId": viewId,
            "row": 0,
            "source": "资源类型",
            "matching": matching
        }

        let detaInfo = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify(para), "",
            {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
            });
        if (!detaInfo.Success) {
            zlHint.ShowError("获取资源视图出错",new Error(detaInfo.Msg));
            return null;
        }
        Cache.setCache(key, detaInfo.Data);
        return detaInfo.Data;
    }


    /**
     * 获取圈切换uds对象
     * @param {boolean} isSwitchDomain 是否切圈
     */
    static GetSwitchCondition(isSwitchDomain) {
        let switchCondition = null;
        if (isSwitchDomain) switchCondition = {
            udsCode: webapi.sysSwitchUds ?? webapi.udsCode,
        };
        return switchCondition;
    }
}

//页面相关API
class PageApi {
    static GetAITheme() {
        if (Cache.getCache("AITheme" + webapi.sysName)) {
            return Cache.getCache("AITheme" + webapi.sysName);
        }
        const ret = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify({
            "resTypeId": "c336f505-3338-4113-88f8-e243f2f43d04",
            "row": 0,
            "source": "资源类型",
            "matching": []
        }));
        if (!ret.Success) {
            zlHint.ShowError(new Error(ret.Msg));
            return [];
        }
        Cache.setCache("AITheme" + webapi.sysName, ret.Data);
        return ret.Data;
    }

    static GetRealtionGraphInfo(val, isSwitchDomain = false) {
        const para = {
            "resTypeId": "d29bf976-5df6-4299-a5ca-31cc48267725",
            "viewId": "2dcd14a1-8f14-4b89-834a-bfe91856fbbc",
            "row": 0,
            "source": "资源类型",
            "matching": [
                {
                    "relId": "resource_detail_id",
                    "compare": "=",
                    val
                }
            ]
        }
        let ret = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify(para), "", {
            udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null
        });
        if (!ret.Success) {
            zlHint.ShowError(new Error(ret.Msg));
            return null;
        }
        return ret.Data;
    }

    /**
     * 获取系统列表(不需要uds-code)
     */
    static GetSystemList() {
        let ret = hrsGet("/api/FormalResourceDetailRel/GetStaffCircleDefines");
        return ret.Data;
    }

    /**
     * 异步方式获取圈列表
     * @returns
     */
    static async AsyncGetSystemList(type = null) {
        let para = "";
        if (type !== null) {
            para = "?type=" + type;
        }
        let ret = await asyncHrsGet("/api/FormalResourceDetailRel/GetStaffCircleDefines" + para);
        return ret.Data;
    }

    /**
     * 获取资源视图信息
     * @param {any} resViewId 视图id
     * @param {any} showId 展现id
     * @param {any} isSwitchDomain 是否允许切圈标识
     * @param {any} resource_detail_id 资源明细id
     * @returns
     */
    static GetViewInfo(resViewId, showId, isSwitchDomain, resource_detail_id) {
        let relId = resource_detail_id ? `&resDetailId=${resource_detail_id}` : "";
        let viewInfo = hrsGet(`/api/FormalResourceView/GetResourceViewDataForSetUp?resViewId=${resViewId}&showId=${showId}${relId}`, '',
            {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
            });
        if (!viewInfo.Success) {
            zlHint.ShowError("未找到视图信息", new Error(viewInfo.Msg));
            return null;
        }
        return viewInfo.Data;
    }

    /**
    * 获取资源明细数据
    * @param {any} resTypeId 资源类型id
    * @param {any} viewId 视图id
    * @param {any} isSwitchDomain 是否允许切圈标识
    */
    static GetResourceDetailRelByResTypeIdAndViewId(resTypeId, viewId, detailId, isSwitchDomain) {
        if (!resTypeId || !viewId || !detailId) {
            return [];
        }
        let para = {
            "resTypeId": resTypeId,
            "viewId": viewId,
            "row": 0,
            "source": "资源类型",
            "matching": [
                {
                    "relId": "resource_detail_id",
                    "compare": "=",
                    "val": detailId
                }
            ]
        }
        let detaInfo = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify(para), "",
            {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
            });
        if (!detaInfo.Success) {
            zlHint.ShowError("获取资源明细出错",new Error(detaInfo.Msg));
            return null;
        }
        return detaInfo.Data;
    }

    /**
     * 获取知识库或者团队信息
     * @param {any} id
     * @param {any} type
     * @param {any} isSwitchDomain 是否允许切圈标识
     * @returns
     */
    static GetKnowLedgeOrTeamInfo(id, resType, isSwitchDomain) {
        //if (type !== "团队" && type !== "知识库") return null;
        let teamPara = {
            "resTypeId": resType,// type === "团队" ? QmNodeDefine.团队资源类型Id : QmNodeDefine.知识库资源类型Id,
            "viewId": QmNodeDefine.知识库资源类型Id === resType ? QmNodeDefine.知识库视图Id : QmNodeDefine.团队视图Id,
            "row": 0,
            "source": "资源类型",
            "matching": [
                {
                    "relId": "resource_detail_id",
                    "compare": "=",
                    "val": id
                }
            ]
        }
        let pageInfo = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify(teamPara), "",
            {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
            });
        if (!pageInfo.Success) {
            zlHint.ShowError(new Error(pageInfo.Msg));
            return null;
        }
        return pageInfo.Data;
    }

    /**
     * 查询当前知识库或者团队下的页面服务
     * @param {any} id
     * @param {any} type
     * @param {any} isSwitchDomain 是否允许切圈标识
     * @returns
     */
    static GetPageInfoByTeamIdOrKnowledgeId(id, isSwitchDomain) {
        if (id === null) return [];
        let teamPara = {
            "resTypeId": "c22a36b5-fe3d-165f-bfaa-b3e5b34199df",
            "viewId": "7e144cb2-5d60-4bce-8ad2-3d5108dad409",
            "row": 0,
            "source": "资源类型",
            "matching": [
                {
                    "relId": "resource_detail_id",
                    "compare": "=",
                    "val": id
                }
            ]
        }

        //let pageTime = sessionStorage.getItem(pageTimeParKey);
        //if (!pageTime) {
        //    if (HrsApp.PageUrlPar["time"]) {
        //        pageTime = HrsApp.PageUrlPar["time"];
        //        sessionStorage.setItem(pageTimeParKey, pageTime);
        //    }
        //}

        let options = {
            udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
        };

        //if (pageTime) {
        //    if (!options.headers) options.headers = {};

        //    options.headers[pageTimeParKey] = pageTime;
        //}

        let pageInfo = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify(teamPara), "", options);
        if (!pageInfo.Success) {
            zlHint.ShowError(new Error(pageInfo.Msg));
            return [];
        }
        return pageInfo.Data;
    }

    /**
     * 获取自定义页面信息
     * @param {any} id
     * @param {any} isSwitchDomain
     * @returns
     */
    static GetCustomPageInfoByPageId(id, isSwitchDomain) {
        if (id === null) return [];
        let teamPara = {
            "resTypeId": "d9d3a1ba-bb83-4013-b4aa-8613b9179885",
            "row": 0,
            "source": "资源类型",
            "matching": [
                {
                    "relId": "resource_detail_id",
                    "compare": "=",
                    "val": id
                }
            ]
        }
        let pageInfo = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify(teamPara), "",
            {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
            });
        if (!pageInfo.Success) {
            zlHint.ShowError(new Error(pageInfo.Msg));
            return [];
        }
        return pageInfo.Data;
    }


    /**
    * 获取页面信息
    * @param {any} resTypeId 资源类型id
    * @param {any} viewId 视图id
    * @param {any} resDetailId 明细id
    * @param {any} isSwitchDomain 是否允许切圈标识
    */
    static GetPageDetailInfo(resTypeId, viewId, resDetailId, isSwitchDomain) {
        if (resDetailId === null) return [];
        let teamPara = {
            "resTypeId": resTypeId,
            "viewId": viewId,
            "row": 0,
            "source": "资源类型",
            "matching": [
                {
                    "relId": "resource_detail_id",
                    "compare": "=",
                    "val": resDetailId
                }
            ]
        }

        //let pageTime = sessionStorage.getItem(pageTimeParKey);
        //if (!pageTime) {
        //    if (HrsApp.PageUrlPar["time"]) {
        //        pageTime = HrsApp.PageUrlPar["time"];
        //        sessionStorage.setItem(pageTimeParKey, pageTime);
        //    }
        //}

        let options = {
            udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
        };

        //if (pageTime) {
        //    if (!options.headers) options.headers = {};
        //    options.headers[pageTimeParKey] = pageTime;
        //}

        let pageInfo = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify(teamPara), "", options);
        if (!pageInfo.Success) {
            zlHint.ShowError(new Error(pageInfo.Msg));
            return [];
        }
        return pageInfo.Data;
    }

    /**
     * 检查id是否存在
     * @param {any} id
     * @param {any} type
     * @param {any} isSwitchDomain 是否允许切圈标识
     */
    static CheckPageInfoExist(id, type, isSwitchDomain) {
        let para = {
            "resTypeId": "c22a36b5-fe3d-165f-bfaa-b3e5b34199df",
            "typeRelId": type === "团队" ? "a98f5928-9981-1aa7-060e-15f70c24d68d" : "ada2a53c-c298-e2b1-db83-efc413cd2c62",
            "valDetailId": id
        }
        let pageInfo = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByTypeAndRelAndValId', JSON.stringify(para), '',
            {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
            });
        if (!pageInfo.Success) {
            zlHint.ShowError(new Error(pageInfo.Msg));
            return null;
        }
        return pageInfo.Data;
    }

    /**
     * 保存页面信息服务
     * @param {any} objInfo
     * @param {any} isSwitchDomain 是否允许切圈标识
     */
    static SavePageInfo(objInfo, isSwitchDomain) {
        let obj = {
            "resource_type_id": QmNodeDefine.页面资源类型Id,
            "save_sign": 0,
            "dea3c843-a699-04e2-7b33-ee528bb7fa17": "",
            "dea3c843-a699-04e2-7b33-ee528bb7fa17_Name": null,
            "d2ad5334-f545-01e1-2f33-734d6885e07d": "",
            "bdf6939a-6f5e-320d-3db5-3b2b8dccdacf": "",
            "f706530b-caf7-1323-1647-a82c51c8f86d": null,
            "b887a3ed-b4ce-892f-f1b7-5d9569f6d6cf": null,
            "resource_view_id": QmNodeDefine.页面视图Id,
            "source": "资源类型",
            ...objInfo,
            isReturnData: false
        }
        let ret = hrsPost('/API/FormalResourceDetail/SaveResourceDetail', JSON.stringify(obj), '',
            {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
            });
        if (!ret.Success) {
            zlHint.ShowError("保存设计信息错误", new Error(ret.Msg));
            return;
        }
        return ret.Success;
    }

    /**
     * 保存知识库数据
     * @param {any} objInfo
     * @param {any} isSwitchDomain 是否允许切圈标识
     * @returns
     */
    static SaveKnowLedgeInfo(objInfo, isSwitchDomain) {
        let obj = {
            "resource_detail_id": uuid(),
            "resource_type_id": QmNodeDefine.知识库资源类型Id,
            "resource_view_id": QmNodeDefine.知识库视图Id,
            "save_sign": 1,
            "source": "资源类型",
            ...objInfo,
            isReturnData: false
        }
        let ret = hrsPost('/API/FormalResourceDetail/SaveResourceDetail', JSON.stringify(obj), '',
            {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
            });
        if (!ret.Success) {
            zlHint.ShowError("保存知识库信息错误", new Error(ret.Msg));
        }
        return ret.Success;
    }

    /**
     * 保存团队数据
     * @param {any} objInfo
     * @param {any} isSwitchDomain 是否允许切圈标识
     * @returns
     */
    static SaveTeamInfo(objInfo, isSwitchDomain) {
        let obj = {
            "resource_detail_id": uuid(),
            "resource_type_id": QmNodeDefine.团队资源类型Id,
            "resource_view_id": QmNodeDefine.团队视图Id,
            "save_sign": 1,
            "source": "资源类型",
            ...objInfo,
            isReturnData: false
        }
        let ret = hrsPost('/API/FormalResourceDetail/SaveResourceDetail', JSON.stringify(obj), '',
            {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
            });
        if (!ret.Success) {
            zlHint.ShowError("保存团队信息错误", new Error(ret.Msg));
        }
        return ret.Success;
    }

    /**
     * 获取资源类型与页面的关系ID
     * @param {any} isSwitchDomain 是否允许切圈标识
     */
    static GetPagePropId(resTypeId, isSwitchDomain) {
        //a960cf2e-c8d0-14b9-14fc-446ac837ae62:公共属性 页面
        return resTypeId === QmNodeDefine.团队资源类型Id ? QmNodeDefine.团队页面属性Id : QmNodeDefine.知识库页面属性Id;
    }

    /**
     * 获取页面组件信息（部件信息资源化）
     * @param {any} pageId
     */
    static GetComponentInfos(pageId, isSwitchDomain) {
        let para = {
            "resTypeId": "c613effb-64df-41d0-b174-36a0779c1219",
            "viewId": "0f6e41a3-b843-4fde-888c-70d9dd60d7a3",
            "row": 0,
            "source": "资源类型",
            "matching": [
                {
                    "relId": "f2f1b252-d6c0-49f0-a009-6dcf68a4ee42",
                    "compare": "=",
                    "val": pageId
                }
            ]
        }
        let pageInfo = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify(para), "",
            {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
            });
        if (!pageInfo.Success) {
            zlHint.Error(pageInfo.Msg);
            return [];
        }
        return pageInfo.Data;
    }

    /**
     * 保存页面组件信息（部件信息资源化）
     * @param {any} infos
     * @param {any} isSwitchDomain
     */
    static SaveComponentInfos(infos, isSwitchDomain) {
        if (infos.length === 0) return []; //没有数据不需要保存
        let para = {
            resource_type_id: "c613effb-64df-41d0-b174-36a0779c1219",
            resource_view_id: "0f6e41a3-b843-4fde-888c-70d9dd60d7a3",
            resDetails: infos
        }
        let ret = hrsPost("/API/FormalResourceDetail/SaveResourceDetails", JSON.stringify(para), "",
            {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
            });
        if (!ret.Success) {
            zlHint.Error(ret.Msg);
            return [];
        }
        return ret.Data
    }

    /**
     * 删除页面组件信息（部件信息资源化）
     * @param {any} infos
     * @param {any} isSwitchDomain
     */
    static DeleteComponentInfos(pageId, isSwitchDomain) {
        let infos = PageApi.GetComponentInfos(pageId);
        if (infos.length === 0) return true; //没有数据不需要删除
        let para = {
            resource_view_id: "0f6e41a3-b843-4fde-888c-70d9dd60d7a3",
            resDetails: infos.map(a => ({ ...a, save_sign: "2" }))
        }
        let ret = hrsPost("/API/FormalResourceDetail/SaveResourceDetails", JSON.stringify(para), "",
            {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
            });
        if (!ret.Success) {
            zlHint.Error(ret.Msg);
            return false;
        }
        return true;
    }

    /**
     * 获取页面参数信息
     * @param {any} pageId
     * @param {any} isSwitchDomain
     */
    static GetPageParameterInfos(pageId, isSwitchDomain) {
        let para = {
            "resTypeId": "d962bb3c-fb58-4d41-b144-32f6ebfb0656",
            "viewId": "cce90b6c-2ea2-4f72-9dc8-fb650592afd1",
            "row": 0,
            "source": "资源类型",
            "matching": [
                {
                    "relId": "d54c9720-aefe-4e49-b96f-8a50e848953b",
                    "compare": "=",
                    "val": pageId
                }
            ]
        }
        let pageInfo = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify(para), "",
            {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
            });
        if (!pageInfo.Success) {
            zlHint.Error(pageInfo.Msg);
            return [];
        }
        return pageInfo.Data;
    }

    /**
     * 保存页面参数信息
     * @param {any} infos
     * @param {any} isSwitchDomain
     * @returns
     */
    static SavePageParameterInfos(infos, isSwitchDomain) {
        if (infos.length === 0) return []; //没有数据不需要保存
        let para = {
            "resource_view_id": "70a4ffc3-cd48-47f5-bf3f-77b1aa77e5b8",
            "resource_type_id": "d962bb3c-fb58-4d41-b144-32f6ebfb0656",
            resDetails: infos
        }
        let ret = hrsPost("/API/FormalResourceDetail/SaveResourceDetails", JSON.stringify(para), "",
            {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
            });
        if (!ret.Success) {
            zlHint.Error(ret.Msg);
            return [];
        }
        return ret.Data;
    }

    /**
     * 删除页面参数信息
     * @param {any} pageId
     * @param {any} isSwitchDomain
     * @returns
     */
    static DeletePageParameterInfos(pageId, isSwitchDomain) {
        let infos = PageApi.GetPageParameterInfos(pageId);
        if (infos.length === 0) return true; //没有数据不需要删除
        let para = {
            resource_view_id: "70a4ffc3-cd48-47f5-bf3f-77b1aa77e5b8",
            resDetails: infos.map(a => ({ ...a, save_sign: "2" }))
        }
        let ret = hrsPost("/API/FormalResourceDetail/SaveResourceDetails", JSON.stringify(para), "",
            {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
            });
        if (!ret.Success) {
            zlHint.Error(ret.Msg);
            return false;
        }
        return true;
    }


    /**
     * 获取外部数据源
     * @param {any} circleId
     * @param {any} isSwitchDomain
     */
    static async GetExternalDataSource(circleId, isSwitchDomain) {
        let para = {
            "resTypeId": "ba8aed19-05b8-4699-8dd7-5c568a739bba",//圈外部数据源(资源)
            "viewId": "872b3eaa-1d98-4416-a317-612c909d76d2",
            "matching": [
                {
                    "relId": "53ed47c1-a8ee-4b6b-893f-c22563c9eb73",
                    "compare": "=",
                    "val": circleId
                },
                {
                    "relId": "094705db-fcdf-4d25-babb-f5724ffdbf07",
                    "compare": "=",
                    "val": "True"
                }]
        }
        let pageInfo = await asyncHrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify(para), "",
            {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
            });
        if (!pageInfo.Success) {
            zlHint.Error(pageInfo.Msg);
            return [];
        }
        return pageInfo.Data;
    }
}


class TeamApi {

    static CacheApiData = { };

    static GetTeamTreeData(isSwitchDomain) {
        let data = [];

        let apiData = hrsGet(`/api/DirectoryTree/GetDirectoryTreeViewAndData?sysId=c677436016b7a36a249511e6620359d0`, "",
            {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
            });
        if (apiData.Success) {
            let { Data: { Data: treeData, View: view } } = apiData;
            if (!Array.isArray(treeData))
                return [];
            data = treeData;
            return { data, view };
        }
        return { "data": [], view: null };
    }

    static async AsyncGetTeamTreeDataByUDS(isSwitchDomain) {
        let key = `AsyncGetTeamTreeDataByUDS_${isSwitchDomain ? webapi.sysSwitchUds : 'default'}`;
        if (this.CacheApiData[key]) {
            let { Data: { View: view, Oper: opers, Icon: icons, Structs: structs } } = this.CacheApiData[key];
            return { view, opers, icons, structs };
        }
        let apiData = await asyncHrsGet(`/api/DirectoryTree/GetCircleTreeStruct`, "",
            {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
                cache: false, // 防止复制新页卡缓存问题
            });
        if (apiData.Success) {
            this.CacheApiData[key] = apiData;
            let { Data: { View: view, Oper: opers, Icon: icons, Structs: structs } } = apiData;
            return { view, opers, icons, structs };
        }
        LayerErrMsg(apiData.Msg, "获取目录树视图跟数据报错", "/api/DirectoryTree/GetCircleTreeStruct", "");
        return new Promise((rec, rej) => {
            return { data: [], view: null, opers: [], icons: [], structs: [] };
            rec(1);
        })
    }

    static async AsyncGetAllTeamTreeDataByUDS(isSwitchDomain) {
        let key = `AsyncGetAllTeamTreeDataByUDS_${isSwitchDomain ? webapi.sysSwitchUds : 'default'}`;
        if (this.CacheApiData[key]) {
            return this.CacheApiData[key];
        }
        let apiData = await asyncHrsGet(`/api/DirectoryTree/GetAllCircleTreeStruct`, "");
        if (apiData.Success) {
            this.CacheApiData[key] = apiData.Data;
            return this.CacheApiData[key];
        }
        LayerErrMsg(apiData.Msg, "获取目录树视图跟数据报错", "`/api/DirectoryTree/GetAllCircleTreeStruct", "");
        return new Promise((rec, rej) => {
            return { data: [], view: null, opers: [], icons: [], structs:[] };
            rec(1);
        })
    }

    static async GetTeamTreeDataByUDS(isSwitchDomain) {
        let apiData = await hrsGet(`/api/DirectoryTree/GetCircleTreeViewAndData`, "",
            {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
            });
        if (apiData.Success) {
            let { Data: { Data: treeData, View: view, Oper: opers, Icon: icons, Structs: structs } } = apiData;
            return { "data": treeData, view, opers, icons, structs };
        }
        LayerErrMsg(apiData.Msg, "获取目录树视图跟数据报错", "/api/DirectoryTree/GetCircleTreeViewAndData", "");
        return { "data": [], view: null, opers: [], icons: [], structs:[] };
    }

    static GetFileServer(isSwitchDomain) {
        if (window.fileServerAddr) {
            return window.fileServerAddr;
        }
        let ret = hrsGet("/api/FormalCommonProp/GetFileServerAddr", "",
            {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
            });
        if (!ret.Success) {
            LayerErrMsg(ret.Msg, "获取文件服务器失败", "/api/FormalCommonProp/GetFileServerAddr", "");
            return "";
        }
        window.fileServerAddr = ret.Data;
        return window.fileServerAddr;
    }

    /**
     * 获取名称与资源类型之间的关系
     * @param {any} param0
     * @returns
     */
    static GetResourceTypeRelByResTypeIdAndRelResTypeId(resId, isSwitchDomain) {
        let para = {
            "resTypeId": "c13874ed-fa78-b185-7baf-1b7a140c48fc",//资源与属性的关系(资源关系)
            "viewId": "d34de4c4-ff7a-464d-8a1d-fbf12b8a6040",
            "source": "资源类型",
            "isOr": false,
            "matching": [
                {
                    "compare": "=",
                    "relId": "7e4f0c66-2e94-492d-99b9-2fa74e06e00b",
                    "val": resId
                },
                {
                    "compare": "=",
                    "relId": "c752436e-0bed-46f9-97a6-d50b8df7fcce",
                    "val": "9c868ff1-7c12-0cdc-1490-86666d80841b"
                }
            ]
        }
        let ret = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify(para), '',
            {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
            });
        if (!ret.Success) {
            LayerErrMsg(ret.Msg, "获取名称与资源类型之间的关系", "/api/FormalResourceTypeRel/GetResourceDetailRelByResTypeIdAndViewId", "");
            return;
        }
        return ret.Data;
    }

    static GetCircleSameLevelDataAndParents(para) {
        let key = "GetCircleSameLevelDataAndParents" + JSON.stringify(para);
        if (this.CacheApiData[key]) {
            return this.CacheApiData[key];
        }
        let ret = zlPost('/api/DirectoryTree/GetCircleSameLevelDataAndParents', JSON.stringify(para), "");
        if (ret.Success) {
            this.CacheApiData[key] = ret.Data;
            return ret.Data;
        }
        return [];
    }

    static GetAllCircleSameLevelDataAndParents(para) {
        let key = JSON.stringify(para);
        if (this.CacheApiData[key]) {
            return this.CacheApiData[key];
        }
        let ret = zlPost('/api/DirectoryTree/GetAllCircleSameLevelDataAndParents', JSON.stringify(para), "");
        if (ret.Success) {
            this.CacheApiData[key] = ret.Data;
            return ret.Data;
        }
        return [];
    }

    static GetCircleChildData(para) {
        let key = "GetCircleChildData"+ JSON.stringify(para);
        if (this.CacheApiData[key]) {
            return this.CacheApiData[key];
        }
        let ret = zlPost('/api/DirectoryTree/GetCircleChildData', JSON.stringify(para), "");
        if (ret.Success) {
            this.CacheApiData[key] = ret.Data;
            return ret.Data;
        }
        return [];
    }

    static GetAllCircleChildData(para) {
        let key = JSON.stringify(para);
        if (this.CacheApiData[key]) {
            return this.CacheApiData[key];
        }
        let ret = zlPost('/api/DirectoryTree/GetAllCircleChildData', JSON.stringify(para), "");
        if (ret.Success) {
            this.CacheApiData[key] = ret.Data;
            return ret.Data;
        }
        return [];
    }

    static GetAllCircleInfo() {
        let key = "GetAllCircleInfo";
        if (this.CacheApiData[key]) {
            return this.CacheApiData[key];
        }
        let para = {
            resTypeId:"9d60ea62-1ff1-42b6-bf78-270d41c99ad4",
            viewId:"548fdb3d-30dd-4c92-9074-b46593651844",
            source:"资源类型"
        };
        let ret = zlPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify(para), "");
        if (ret.Success) {
            this.CacheApiData[key] = ret.Data;
            return ret.Data;
        }
        return [];
    }

}

/**
 * 知识库服务
 */
class KnowledgeApi {
    static GetResourceDetailRelByResTypeIdAndViewId = async (id, isSwitchDomain) => {
        let needChange = Cache.getCache('treeKnowledgeChange');
        let knowledgeInfosKey = `knowledgeCom_GetResourceDetailRelByResTypeIdAndViewId_${id}`;
        let knowledgeInfos = Cache.getCache(knowledgeInfosKey);
        // 如果目录树没有切换，同时存在缓存数据，则读取缓存
        if (needChange === false && knowledgeInfos) {
            return knowledgeInfos;
        }
        let para = {
            resTypeId: QmNodeDefine.知识库资源类型Id,
            isOr: true,
            viewId: QmNodeDefine.知识库视图Id,
            matching: [
                {
                    compare: "=",
                    relId: "bf5e0ed0-927c-4d78-73b2-a93feb3bfcd3",
                    val: id,
                },
            ],
            source: "资源类型",
        };
        let ret = await asyncHrsPost(
            "/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId",
            JSON.stringify(para),
            "",
            {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
            }
        );
        Cache.setCache(knowledgeInfosKey, ret.Data);
        Cache.setCache("treeKnowledgeChange", false);
        return ret.Data;
    }
    static GetPositiveResourceDetailRelByResTypeRelId = async (id, isSwitchDomain) => {
        let needChange = Cache.getCache('treeDocumentChange');
        let documentInfosKey = `knowledgeCom_GetPositiveResourceDetailRelByResTypeRelId_${id}`;
        let documentInfos = Cache.getCache(documentInfosKey);
        // 如果目录树没有切换，同时存在缓存数据，则读取缓存
        if (needChange === false && documentInfos) {
            return documentInfos;
        }
        let ret = await asyncHrsGet(
            "/api/FormalResourceDetailRel/GetPositiveResourceDetailRelByResTypeRelId?resTypeRelId=" + id,
            "",
            {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
            }
        );
        Cache.setCache(documentInfosKey, ret.Data);
        Cache.setCache("treeDocumentChange", false);
        return ret.Data;
    }
}


//乔妹列表相关服务
class QmListAPI {

    /**
     * 通过资源类型获取资源视图信息
     */
    static GetResourceDetailRelByResTypeIdAndViewId(resId, isSwitchDomain) {
        if (!resId) return;
        let par = {
            "resTypeId": "c8dc4683-4733-965b-1a34-c0851c336843",
            "source": "资源类型",
            "matching": [
                {
                    "relId": "dfa5a35e-e439-021e-b067-a810969ad86b",
                    "compare": "=",
                    "val": resId
                }
            ]
        }

        let result = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify(par), '',
            {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
            });
        if (result.Success == false) {
            layer.zlHint.ShowError(new Error(result.Msg));
            return;
        } else {
            return result.Data;
        };
    }

    /**
     * 通过视图ID获取视图展现列表
     * @param {*} viewId 
     * @returns 
     */
    static GetResourceDetailAndViewByViewIdAndShowId(viewId, isSwitchDomain) {
        let result = hrsGet('/api/FormalResourceDetail/GetResourceDetailAndViewByViewIdAndShowId?viewId=' + viewId, '',
            {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
            });
        if (result.Success == false) {
            layer.zlHint.ShowError(new Error(result.Msg));
            return;
        } else {
            return result.Data
        };
    }
}

// 权限服务
class Power {
    /**
     * 获取页面编辑权限
     * @param {any} id
     * @returns
     */
    static GetEditPagePower(id) {
        if ((id ?? "").startsWith("多资源视图")) return null;
        let powerInfo = Cache.getCache(`powerInfo_${id}`);
        if (powerInfo !== null) {
            return powerInfo;
        }
        let ret = hrsGet(`/api/Authority/GetAuthorityByResOjbectIdAndUserId?resOjbectId=${id}`, '');
        if (!ret.Success) {
            zlHint.ShowError("获取页面编辑权限错误", new Error(ret.Msg));
            return;
        }
        Cache.setCache(`powerInfo_${id}`, ret.Data);
        return ret.Data;
    }
}

/**
 * HRS标准概念
 */
class HrsStandardConcept {
    /**
     * 获取标准概念列表
     */
    static GetStandardConceptList() {
        let oldInfo = Cache.getCache(`standardConcept`);
        if (oldInfo !== null) {
            return oldInfo;
        }
        let ret = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify({
            "resTypeId": "e916d24e-c4df-480b-ab70-5011c632bdd0",
            "viewId": "4c61ebc2-826c-425a-8e96-7342a4890e19",
            "row": 0,
            "source": "资源类型",
            "matching": []
        }), "", {
            udsCode: webapi.sysUdsCode,
            noCalcUdsCode: true
        });
        let result = []
        if (!ret.Success) {
            zlHint.Error("获取标准概念列表错误:" + ret.Msg);
        } else {
            result = ret.Data;
            // 说明没有权限
            if (!Array.isArray(result)) {
                result = [];
            }
        }
        result = result.reduce((p, c) => {
            p[c.resource_detail_id] = c;
            return p;
        }, {})
        Cache.setCache(`standardConcept`, result);
        return result;
    }

    /**
     * 保存标准概念
     * @param {any} resource_detail_id
     * @returns
     */
    static SaveStandardConcept(resource_detail_id) {
        let ret = hrsPost("/api/ResourceDetailAftercombineRel/SaveResourceDetailAftercombinRel", JSON.stringify({
            resource_detail_id,
            aftercombine_resource_id: "e916d24e-c4df-480b-ab70-5011c632bdd0"
        }), "", {
            udsCode: webapi.sysUdsCode,
            noCalcUdsCode: true
        })
        if (!ret.Success) {
            zlHint.Error("保存失败:" + ret.Msg);
            return false;
        }
        // 去除缓存的标准概念
        Cache.removeCache("standardConcept");
        return ret.Data;
    }

    /**获取是否新手模式 */
    static IsNewHand() {
        return false;
        //if (window.HrsEnv?.Release) return;

        //let isnew = Cache.getCache(`isNewHand`);
        //if (isnew !== null) {
        //    return isnew;
        //}
        //let ret = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify({
        //    "resTypeId": "f5eebe2a-41b8-46f8-a25f-f8723b3f4e95",
        //    "viewId": "d6c18715-b2d7-4305-8661-5babede23049",
        //    "row": 0,
        //    "source": "资源类型",
        //    "matching": [],
        //    "skip": 0,
        //    "take": 1
        //}), "", {
        //    udsCode: webapi.orgUdsCode,
        //    noCalcUdsCode: true
        //})
        //let result = false;
        //if (!ret.Success) {
        //    zlHint.Error("获取标准概念列表错误:" + ret.Msg);
        //} else {
        //    if (ret.Data.length > 0) {
        //        result = ret.Data[0]["b34eb2f1-6b04-4ffa-96a8-c3959300983c"] === "True";
        //    }
        //}
        //Cache.setCache(`isNewHand`, result);
        //return result;
    }

    /**
     * 获取标准概念
     */
    static GetStandardConceptById(resDelId) {
        return HrsStandardConcept.GetStandardConceptList()[resDelId]
    }

    static GetReadOnlyViewInfo(viewId, resDetailId) {
        let { Data, Success, Msg } = hrsGet(`/api/FormalResourceView/GetResourceViewDataForSetUp?resViewId=${viewId}&source=资源类型&resDetailId=${resDetailId ?? ""}`, '',
            {
                udsCode: webapi.sysUdsCode,
                noCalcUdsCode: true
            });
        if (!Success) throw new Error("获取视图信息出错" + Msg);
        if (!Data || Data.length <= 0) throw new Error("未查询到视图信息!");
        return Data;
    }

    static GetEditViewInfo(resViewId, showId, resource_detail_id) {
        let viewInfo = hrsGet(`/api/FormalResourceView/GetResourceViewDataForSetUp?resViewId=${resViewId}&showId=${showId}&resDetailId=${resource_detail_id}`, '',
            {
                udsCode: webapi.sysUdsCode,
                noCalcUdsCode: true
            });
        if (!viewInfo.Success) {
            zlHint.ShowError(new Error(viewInfo.Msg));
            return null;
        }
        return viewInfo.Data;
    }

    static GetPropValueObjectList() {
        let oldInfo = Cache.getCache(`PropValueObject`);
        if (oldInfo !== null) {
            return oldInfo;
        }
        let para = {
            "resTypeId": "faadf681-1068-469f-9d49-b19269acea4d",
            "viewId": "38212981-9f1e-4789-9a72-eecc56b56093",
            "row": 0,
            "source": "资源类型",
            "matching": []
        };
        let ret = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify(para), "", {
            udsCode: webapi.sysUdsCode,
            noCalcUdsCode: true
        });
        let result = []
        if (!ret.Success) {
            zlHint.Error("获取属性取值对象列表错误:" + ret.Msg);
        } else {
            result = ret.Data;
        }
        result = Object.groupBy(result, (a) => {
            return a["ce623978-c0af-4c1b-b33c-51f65a088909"]
        });
        Cache.setCache(`PropValueObject`, result);
        return result;
    }

    static GetPropValueObjectById(id, val) {
        let info = HrsStandardConcept.GetPropValueObjectList();
        val = val || false;
        return info.find(a => a["ce623978-c0af-4c1b-b33c-51f65a088909"] === id && a["4a256a68-3e1f-4a8f-82ab-d587580e8bd4"] === val.toString());
    }

    static GetPropValueObjectById(id) {
        let info = HrsStandardConcept.GetPropValueObjectList();
        return info[id];
    }
}

export { QmNodeDefine, ResourceApi, PageApi, TeamApi, KnowledgeApi, QmListAPI, Power, HrsStandardConcept };