import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsElement } from "/runtime/module/elementBase.js?v=[import-ver]";
//import { cyrelnetwork } from "/lib/cytoscape-1.0.0/cyrelnetwork.js?v=[import-ver]"
import { MsgNotify } from "/runtime/utils/msgnotify.js?v=[import-ver]"

export class zlRelationDiagram extends zlHrsElement {

    constructor() {
        super();
    }

    static links = {
        css: ["/runtime/module/zlreldiagram/zlreldiagram.css?v=[import-ver]", "/lib/cytoscape-1.0.0/cyrelnetwork.css"],
        js: ["/lib/cytoscape-1.0.0/cytoscape.min.js", "/lib/cytoscape-1.0.0/cytoscape-navigator.js", "/lib/cytoscape-1.0.0/cytoscape-context-menus.js", "/lib/cytoscape-1.0.0/cytoscape-node-html.js"],
    };

    nodeType = {
        "关系": 1,
        "属性关系": 2
    }

    #events = {
        GetResourceDetailRelByResTypeIdAndViewId(id) {
            let ret = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify({
                "viewId": "7bd92dff-dc21-4d48-8a99-7262c66ec095",
                "isOr": false,
                "matching": [
                    {
                        "compare": "=",
                        "relId": "resource_detail_id",
                        "val": id
                    }
                ],
                "source": "资源类型"
            }), "", {
                udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
            });
            return ret.Data;
        },
        SaveResourceDetail({ resource_detail_id, info }) {
            let ret = hrsPost("/API/FormalResourceDetail/SaveResourceDetail", JSON.stringify({
                "bc2cf07d-3733-565f-9895-bee2a05909a3": info,
                "resource_view_id": "7bd92dff-dc21-4d48-8a99-7262c66ec095",
                "resource_type_id": "ab124f86-2586-4c3f-b262-6dfc3c8452e8",
                "save_sign": 1,
                "resource_detail_id": resource_detail_id,
                "source": "资源类型"
            }), "", {
                udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
            });
            layer.msg("保存成功")
        },
        /**
        * 获取关联的资源类型
        * @param {any} resource_type_id
        * @returns
        */
        getBeResourceType: (resource_type_id) => {
            let ret = hrsGet(`/api/FormalResourceType/GetResourceTypeRelByResTypeId?resTypeId=${resource_type_id}`, "", {
                udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
            });
            return ret.Data;
        },
        /**
         * 获取属性关系
         * @param {any} resTypeId
         */
        GetOptionPropResourceByResTypeId(resTypeId) {
            let ret = hrsGet("/api/FormalResourceType/GetOptionPropResourceByResTypeId?resTypeId=" + resTypeId, "", {
                udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
            });
            return ret.Data;
        },
        /**
         * 获取结构属性
         * @param {any} resTypeId
         * @returns
         */
        GetPropStructByTypeId(resTypeId) {
            let ret = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify({
                "resTypeId": "105655e7-ead7-4f41-9519-bbf18c656bd7",
                "viewId": "fc369f23-f9b2-62d4-0122-0b595c5be945",
                "row": 0,
                "source": "资源类型",
                "matching": [
                    {
                        "relId": "c13874ed-fa78-b185-7baf-1b7a140c48fc",
                        "compare": "=",
                        "val": resTypeId
                    }
                ]
            }), "", {
                udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
            });
            return ret.Data;
        },
        /**
         * 获取视图列表
         * @param {any} resId
         * @returns
         */
        async GetResViewListByResTypeId(resId) {
            if (!resId) return;
            let result = await asyncHrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify({
                "resTypeId": "c8dc4683-4733-965b-1a34-c0851c336843",
                "viewId": "a6ea9dfe-4fc2-d1d6-1b60-925aaf2c53f2",
                "row": 0,
                "source": "资源类型",
                "matching": [
                    {
                        "relId": "dfa5a35e-e439-021e-b067-a810969ad86b",
                        "compare": "=",
                        "val": resId
                    }
                ]
            }), "", {
                udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
            });
            //let result = await asyncHrsGet('/api/FormalResourceView/GetResViewListByResTypeId?resTypeId=' + resId, '');
            if (result.Success == false) {
                layer.alert(result.Msg);
                return;
            } else {
                return result.Data;
            };
        },
        /**
         * 获取视图展现列表
         * @param {any} viewId
         * @returns
         */
        async GetResourceDetailAndViewByViewIdAndShowId(viewId) {
            let result = await asyncHrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify({
                "resTypeId": "f3973be8-a7d4-54ce-282a-18bf0c8221eb",
                "viewId": "b82894ec-0a1e-02ca-0d6a-b5e13ee495ea",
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
                udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
            });
            //let result = await asyncHrsGet('/api/FormalResourceDetail/GetResourceDetailAndViewByViewIdAndShowId?viewId=' + viewId, '',{
            //    udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
            //});
            if (result.Success == false) {
                layer.alert(result.Msg);
                return;
            } else {
                return result.Data;
            };
        }
    }

    #myChart;
    #modify = false;
    #id;

    get Chart() {
        return this.#myChart;
    }

    disconnectedCallback() {
        if (!this.#modify) return;
        let res = confirm("当前页面信息变化，是否保存信息");
        if (res) {
            this.#modify = false;
            this.#events.SaveResourceDetail({
                resource_detail_id: this.#id,
                info: JSON.stringify(this.GetData())
            })
        }
    }

    GetCurrentData() {
        return null;
    }

    async TriggerAction(action, data) {
        switch (action.OperId) {
        }
    }

    Init({ id, name }) {
        this.#id = id;
        this.#InitDom(id);
        this.#InitTableEvent();


    }

    /**
     * 初始化dom
     */
    #InitDom(id) {
        let linkdata = this.#events.GetResourceDetailRelByResTypeIdAndViewId(id);

        if (linkdata) {
            try {
                linkdata = JSON.parse(linkdata[0]["bc2cf07d-3733-565f-9895-bee2a05909a3"]);
            } catch (e) {

            }
        }


        const _this = this;
        _this.innerHTML = "";
        const container = $(`<div tabindex="0"></div>`);
        _this.$container = container;
        container.addClass("zl-reldiagram-container").css("position", "relative");
        _this.appendChild(_this.$container[0]);

        _this.appendChild(
            $(`<div class="relation-bottom-side relation-bottom-hide">
                        <div class="relation-bottom-title">                        
                            <div class="relation-arrow-btn">视图展现<svg t="1737372271230" class="icon relation-arrow-svg" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="7572" width="8" height="8"><path d="M512 950.855L0 73.141h1024z" fill="currentColor" p-id="7573"></path></svg></div>
                            <div class="relation-arrow--drop"></div>
                        </div>
                        <div class="relation-bottom-body">
                            <ul class="nav nav-tabs switch_card" role="tablist">
                            </ul>
                            <div class="tab-content relation-bottom-tab">
                            </div>
                        </div>
                    </div>`)[0],
        );
        _this.appendChild(
            $(`<div class="relation-btn">                   
                    <div class="reldiagram-btn" id="saveBtnRelation" title="保存节点">
                        <svg t="1737035554359" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="13819" width="20" height="20"><path d="M772 96c86.4 0 156 69.6 156 156v520c0 86.4-69.6 156-156 156h-520C165.6 928 96 858.4 96 772v-520C96 165.6 165.6 96 252 96h520z m0 78.4h-16v195.2c0 21.6-17.6 39.2-39.2 39.2H307.2c-21.6 0-39.2-17.6-39.2-39.2V174.4h-16c-42.4 0-76.8 33.6-78.4 76.8v521.6c0 42.4 33.6 77.6 76.8 78.4h521.6c42.4 0 77.6-33.6 78.4-76.8V252c0-42.4-34.4-76.8-76.8-77.6h-1.6z m-85.6 0H337.6v164.8h348.8V174.4z m-73.6 43.2c5.6 0 11.2 4.8 11.2 10.4v47.2c0 5.6-4.8 11.2-11.2 11.2h-47.2c-5.6 0-11.2-4.8-11.2-11.2v-47.2c0-5.6 4.8-11.2 10.4-11.2h48z" fill="currentColor" p-id="13820"></path></svg>    
                    </div>                   
                    <div class="reldiagram-btn reldiagram-btn-side" id="foldRightSider">
                        <div class="fixed-outline" title="折叠侧边栏">
                            <svg t="1738921083739" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="4510" width="20" height="20"><path d="M517.319805 831.562927a45.955122 45.955122 0 0 1-32.593171-13.486829 45.980098 45.980098 0 0 1 0-65.161366l243.612098-243.612098-243.612098-243.612097a45.980098 45.980098 0 0 1 0-65.161366 45.980098 45.980098 0 0 1 65.186342 0l276.180292 276.205268a45.980098 45.980098 0 0 1 0 65.161366L549.912976 818.101073c-8.99122 8.966244-20.779707 13.461854-32.593171 13.461854z" p-id="4511" fill="currentColor"></path><path d="M233.447024 831.562927a45.980098 45.980098 0 0 1-32.59317-78.62322l243.612097-243.637073-243.612097-243.612097a45.980098 45.980098 0 0 1 0-65.161366 45.980098 45.980098 0 0 1 65.186341 0L542.220488 476.734439a45.980098 45.980098 0 0 1 0 65.161366L266.01522 818.101073c-8.966244 8.966244-20.779707 13.461854-32.568196 13.461854z" p-id="4512" fill="currentColor"></path></svg>
                        </div>
                        <div class="fixed-fill" title="展开侧边栏">
                            <svg t="1738921083739" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="4510" width="20" height="20"><path d="M517.319805 831.562927a45.955122 45.955122 0 0 1-32.593171-13.486829 45.980098 45.980098 0 0 1 0-65.161366l243.612098-243.612098-243.612098-243.612097a45.980098 45.980098 0 0 1 0-65.161366 45.980098 45.980098 0 0 1 65.186342 0l276.180292 276.205268a45.980098 45.980098 0 0 1 0 65.161366L549.912976 818.101073c-8.99122 8.966244-20.779707 13.461854-32.593171 13.461854z" p-id="4511" fill="currentColor"></path><path d="M233.447024 831.562927a45.980098 45.980098 0 0 1-32.59317-78.62322l243.612097-243.637073-243.612097-243.612097a45.980098 45.980098 0 0 1 0-65.161366 45.980098 45.980098 0 0 1 65.186341 0L542.220488 476.734439a45.980098 45.980098 0 0 1 0 65.161366L266.01522 818.101073c-8.966244 8.966244-20.779707 13.461854-32.568196 13.461854z" p-id="4512" fill="currentColor"></path></svg>
                        </div>
                    </div>
                </div>`)[0],
        );
        _this.appendChild(
            $(`<div class="relation-right-side rightsider">
                        <div class="relation-right-side">                        
                            <div class="relation-right-side-div">
                                <div class="accordion" id="accordionRelation">
                                    <div class="card">
                                        <div class="card-header" id="headingOne">
                                            <h2 class="mb-0">
                                                <div class="btn btn-link btn-block text-left" type="button" data-toggle="collapse" data-target="#collapseOne" aria-expanded="true" aria-controls="collapseOne">
                                                    关系<svg t="1737372271230" class="icon relation-arrow-svg" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="7572" width="10" height="10"><path d="M512 950.855L0 73.141h1024z" fill="currentColor" p-id="7573"></path></svg>
                                                </div>
                                            </h2>
                                        </div>
                                        <div id="collapseOne" class="collapse show" aria-labelledby="headingOne" data-parent="">
                                            <div class="card-body">
                                                <table class="table relationTable">
                                                    <thead>
                                                    <tr>
                                                        <th></th>
                                                        <th>关系</th>
                                                        <th>资源类型</th>
                                                    </tr>
                                                    </thead>
                                                    <tbody></tbody>
                                                </table>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="card">
                                        <div class="card-header" id="headingThree">
                                            <h2 class="mb-0">
                                                <div class="btn btn-link btn-block text-left" type="button" data-toggle="collapse" data-target="#collapseThree" aria-expanded="true" aria-controls="collapseThree">
                                                    属性结构<svg t="1737372271230" class="icon relation-arrow-svg" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="7572" width="10" height="10"><path d="M512 950.855L0 73.141h1024z" fill="currentColor" p-id="7573"></path></svg>
                                                </div>
                                            </h2>
                                        </div>
                                        <div id="collapseThree" class="collapse show" aria-labelledby="headingThree" data-parent="">
                                            <div class="card-body">
                                                <table class="table propStructTable">
                                                    <thead>
                                                    <tr>
                                                        <th style="min-width:72px;">属性名称</th>
                                                        <th style="min-width:72px;">使用类型</th>
                                                        <th style="min-width:72px;">属性模板</th>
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
                                                        </tr>
                                                        </thead>
                                                        <tbody></tbody>
                                                    </table>
                                                </div>
                                                <div class="table-head">展现</div>
                                                <div class="view-exhibit-50">
                                                    <table class="table exhibitTable">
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
                    </div>`)[0],
        );


        MsgNotify.MsgIns.RegSubscribe({
            msgPath: "theme",
            subKey: "zlreldiagram",
            callback: (msg) => {
                _this.#myChart.ThemeChange();
            },
        });

        _this.#myChart = new cyrelnetwork();
        _this.#myChart.ThemeColor({
            nodeBgColor: "",
            nodeTextColor: "",
            linkTextColor: "",
            linkLineColor: "",


            selectTextColor: "",
            selectBgColor: "",
            selectBorderColor: "",
        });

        _this.#myChart.Init(_this.$container[0], {
            miniMap: true,
            menu: {
                node: [
                    {
                        id: "changeNodeColor",
                        name: "更改颜色",
                        onClick: (event) => {
                            this.ChangeSelectNodeColor();
                        },
                    },
                    {
                        id: "selectdetial",
                        name: "查看明细",
                        onClick: (event) => {
                            if (!this.#myChart.SelectNodes || this.#myChart.SelectNodes.length <= 0) {
                                layer.msg("请选择节点！");
                                return;
                            }
                            let selectData = this.#myChart.SelectNodes[0].data("data");
                            let { typeId, id } = selectData;
                            let ret = hrsGet(`/api/FormalResourceView/GetDetailResViewIsAllViewByResTypeId?resTypeId=${typeId}`, "", {
                                udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
                            });
                            if (!ret.Success) {
                                layer.msg("获取资源视图失败：" + ret.Msg);
                                return;
                            }
                            let viewData = ret.Data;
                            if (!Array.isArray(viewData.ViewShows) || viewData.ViewShows.length == 0) {
                                layer.msg("当前视图没有默认展现！");
                                return;
                            }
                            if (viewData && Array.isArray(viewData.ViewShows) && viewData.ViewShows.length > 0) {
                                let ViewShows = viewData.ViewShows[0];
                                let { ViewShowId } = ViewShows;
                                selectData.ViewShowId = ViewShowId;
                                let parentInfo = this.#GetParentInfo()
                                let matching = [];
                                if (parentInfo) {
                                    let { node, link } = parentInfo;
                                    if (node && link)
                                        matching.push({
                                            "relId": link,
                                            "compare": "=",
                                            "val": node
                                        });
                                }
                                //获取数据
                                let para = {
                                    "resTypeId": typeId,
                                    "viewId": viewData.view_id,
                                    "row": 0,
                                    "source": "资源类型",
                                    "matching": matching
                                }
                                let ret = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify(para), "", {
                                    udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
                                });
                                let data;
                                if (!ret.Success) {
                                    layer.msg("获取资源明细失败：" + ret.Msg);
                                    data = [];
                                }
                                data = ret.Data;
                                //展示页卡
                                this.#CratePage({
                                    view: viewData,
                                    showData: data,
                                    viewShow: ViewShows
                                });
                                let titleEle = this.querySelector('.relation-bottom-side');
                                if (titleEle.className.includes("relation-bottom-hide")) titleEle.className = titleEle.className.replace("relation-bottom-hide", "relation-bottom-show");
                            }
                        },
                    },
                    //{
                    //    id: "setCurLine",
                    //    name: "设置当前行",
                    //    onClick: (event) => {
                    //        let curData = event.target.data('data'); // 获取选中数据
                    //        let { ViewShowId } = curData;
                    //        if (!ViewShowId) return zlHint.ShowWaring("未找到视图展现信息！");
                    //        let viewShowEle = this.querySelector(`.relation-bottom-body #abc_${ViewShowId.replaceAll("-", "")}`);
                    //        if (viewShowEle.classList.contains("show") === false) return zlHint.ShowWaring("请选择对应的视图展现页卡，并选择一条数据！");
                    //        let selectListEle = viewShowEle.querySelector('zl-qmlist');
                    //        let showNameColumn = selectListEle.GetViewInfo().view_columns.find(a => a.rel_resource_type_rel_id === "9c868ff1-7c12-0cdc-1490-86666d80841b")
                    //        if (!showNameColumn) return zlHint.ShowWaring("未找到名称属性！");
                    //        let listSeletedData = selectListEle.GetCurrentData();
                    //        if (!listSeletedData) return zlHint.ShowWaring("未找到选中数据！");
                    //        this.#myChart.BindAttachInfo(curData.id, listSeletedData, showNameColumn.owner_resource_type_rel_id);
                    //    },
                    //}
                ],
                edge: [
                    {
                        id: "changeEdgeColor",
                        name: "更改颜色",
                        onClick: (event) => {
                            let edgeData = event.target.data("data");

                            _this.ChangeEdgeColor(edgeData);
                        },
                    }
                ],
            },
            nodePositionChange: (event) => {
                this.#modify = true;
            },
            nodeKeyDown: (event) => {
                event.preventDefault();
                if (event.key === 'Delete') {
                    if (!this.#myChart.SelectNodes || this.#myChart.SelectNodes.length <= 0) return;
                    layer.confirm("确认删除节点？", {
                        btn: ["节点删除", "级联删除", "取消"],
                        icon: 'warning',
                        yes: function (index) {
                            // 确认删除当前节点
                            _this.#modify = true;
                            _this.#myChart.DelNodeById(_this.#myChart.SelectNodes[0].id(), false);

                            if (_this.#myChart.Nodes.length <= 0) _this.#myChart.AddMainNode();

                            layer.close(index);
                        },
                        btn2: function (index) {
                            // 确认删除子节点
                            _this.#modify = true;
                            _this.#myChart.DelNodeById(_this.#myChart.SelectNodes[0].id(), true);

                            if (_this.#myChart.Nodes.length <= 0) _this.#myChart.AddMainNode();

                            layer.close(index);
                        }
                    })
                }
            },
            nodeClick: (nodeEle) => {
                this.selectData = nodeEle.target.data("data");
                let selectTypeId = this.selectData.typeId;
                if (selectTypeId) {
                    _this.#ChangeRelationTable(selectTypeId);
                    _this.#ChangePropStructTable(selectTypeId);
                    _this.#ChangeViewTable(this.selectData);
                    return;
                }

                const setrelationModal = document.createElement("zl-setrelation");
                $(document.body).append(setrelationModal);
                setrelationModal.Init({ type: 1 });
                setrelationModal.onSave = (data) => {

                    if (!this.selectData.id) {
                        const pos = nodeEle.target.position();

                        let nodeData = {
                            id: uuid(),
                            name: data.resource_type_name,
                            typeId: data.resource_type_id,
                            x: pos.x,
                            y: pos.y,
                        }

                        this.selectData = nodeData;
                        this.#myChart.BindMainNode(nodeData);

                        this.#modify = true;
                    }
                };
            },
            nodeDblClick: (nodeEle) => {

            },
            edgeDblClick: (edgeEle) => {
                let edgeData = edgeEle.target.data("data");

                _this.ChangeEdgeColor(edgeData);
            }
        })

        if (!linkdata || linkdata.data?.length <= 0) {
            _this.#myChart.AddMainNode();
        }
        else {
            _this.#myChart.LoadData(linkdata.data, linkdata.links);
        }

        _this.querySelector('#saveBtnRelation').onclick = function () {
            _this.#modify = false;
            _this.#events.SaveResourceDetail({
                resource_detail_id: id,
                info: JSON.stringify(_this.GetData())
            })
        };

        const rightSider = $(_this.querySelector(".rightsider"));

        _this.querySelector('#foldRightSider').onclick = function () {
            rightSider.toggleClass("relation-right-hide");
            //myChart.resize();
        };

        let startSpliterSign = 0; // 是否开启拖动分割标识 0-未开启，1-开启
        // 拖动视图展现高度变化
        let spliterDom = _this.querySelector('.relation-arrow--drop');
        let canvasDom = _this.querySelector('.zl-reldiagram-container');
        let viewDisplayDom = _this.querySelector(".relation-bottom-side");
        let startHeight = 0; // 初始距离容器顶部高度
        let startY = 0; // 初始话鼠标距离顶部高度
        let containerHeight = _this.clientHeight;
        let h = ""
        // 初始化下侧折叠
        _this.querySelector('.relation-arrow-btn').onclick = function () {
            let className = this.parentElement.parentElement.className;
            if (className.includes("relation-bottom-hide")) {
                this.parentElement.parentElement.className = className.replace("relation-bottom-hide", "relation-bottom-show");
                canvasDom.style.flexBasis = h;
            } else {
                this.parentElement.parentElement.className = className.replace("relation-bottom-show", "relation-bottom-hide");
                canvasDom.style.flexBasis = "";
            }
        }

        spliterDom.onmousedown = function (event) {
            startSpliterSign = 1;
            startY = event.y
            startHeight = viewDisplayDom.clientHeight;
        }

        document.addEventListener('mousemove', function (event) {
            if (startSpliterSign !== 1) return;

            event.preventDefault();
            event.stopPropagation();

            let clientHeight = (startY - event.y + startHeight);
            if (clientHeight <= 100) {
                clientHeight = 100;
            } else if (clientHeight > containerHeight - 100) {
                clientHeight = containerHeight - 100;
            }
            viewDisplayDom.style.height = clientHeight + "px";
            h = `calc(100% - ${clientHeight}px)`;
            canvasDom.style.flexBasis = h;
        });

        document.addEventListener('mouseup', function () {
            if (startSpliterSign === 1) {
                // 需要更新视图展现中表格的效果
                let alllist = this.querySelectorAll('.relation-bottom-tab zl-qmlist');
                alllist.forEach(a => {
                    a.$dxTable.updateDimensions();
                })
            }
            startSpliterSign = 0;
        })

        // 关闭页卡
        _this.addEventListener("click", function (e) {
            if (e.target.classList.contains("nav-link-close")) {
                let parent = $(e.target).parent();
                let contentId = parent.attr("href");
                let content = $(contentId);
                content.remove();
                parent.parent().remove();
                if ($(".nav-link.active").length == 0) {
                    let li = $(".switch_card").find(".nav-item");
                    li.length > 0 && li.eq(0).find(".nav-link").click();
                }
            }
            if (e.target.classList.contains("nav-link-all")) {
                let viewId = $(e.target).attr("viewid");
                let viewShowId = $(e.target).attr("viewshowid");
                let showName = $(e.target).attr("showname");
                if (viewId && viewShowId) {
                    //打开新页卡
                    window.open(`/html/MaximizingDisplayRes.html?viewId=${viewId}&viewShowId=${viewShowId}&showName=${showName}`, '_blank');
                }
            }
        })
    }

    ChangeSelectNodeColor() {
        let _this = this;
        if (!_this.#myChart.SelectNodes || _this.#myChart.SelectNodes.length <= 0) {
            layer.msg("请选择节点！");
            return;
        }

        layer.open({
            type: 1,
            title: "更改颜色",
            shade: 0.3, //不显示遮罩
            area: ['400px', '300px'], //宽高
            content: `<div class="edit-color">
                            <div class="edit-color-left">
                                <div class="edit-color-row">
                                    <div class="edit-color-label">前景色:</div>
                                    <div class="edit-color-col">
                                        <input type="color" id="fontColor" class="edit-color-input" value="${_this.selectData?.color ? _this.selectData.color : "#ffffff"}">
                                    </div>
                                </div>
                                <div class="edit-color-row">
                                    <div class="edit-color-label">背景色:</div>
                                    <div class="edit-color-col">
                                        <input type="color" id="bacColor" class="edit-color-input" value="${_this.selectData?.bgColor ? _this.selectData.bgColor : "#657ecb"}">
                                    </div>
                                </div>
                            </div>
                            <div class="edit-color-right">
                                <div class="edit-color-template" style="
                                    background-color: ${_this.#myChart.SelectNodes[0].data().bgColor ? _this.#myChart.SelectNodes[0].data().bgColor : "#657ecb"};
                                    color: ${_this.#myChart.SelectNodes[0].data().color ? _this.#myChart.SelectNodes[0].data().color : "#ffffff"};
                                ">资源</div>
                            </div>
                        </div>`,
            btn: ["确定", "取消"],
            success: function (layero, index) {
                let data = _this.#myChart.SelectNodes[0].data("data");
                layero.find("#fontColor").change(function () {
                    let color = $(this).val();
                    layero.find(".edit-color-template").css({ color });
                })
                layero.find("#bacColor").change(function () {
                    let bgColor = $(this).val();
                    layero.find(".edit-color-template").css({ backgroundColor: bgColor });
                });

                if (data.color) $("#fontColor").val(data.color);
                if (data.bgColor) $("#bacColor").val(data.bgColor);
            },
            yes: function (index, layero) {
                let color = layero.find("#fontColor").val();
                let bgColor = layero.find("#bacColor").val();

                _this.#modify = true;
                _this.#myChart.ChangeSelectNodeStyle(color, bgColor);

                layer.close(index);
            }
        });
    }

    ChangeEdgeColor(edgeData) {
        let _this = this;
        layer.open({
            type: 1,
            title: "更改颜色",
            shade: 0.3, //不显示遮罩
            area: ['400px', '300px'], //宽高
            content: `<div class="edit-color">
                            <div class="edit-line-left">
                                <div class="edit-color-row">
                                    <div class="edit-color-label">字体颜色:</div>
                                    <div class="edit-color-col">
                                        <input type="color" class="edit-color-input linkcolor" value="#333">
                                    </div>
                                </div>
                                <div class="edit-color-row">
                                    <div class="edit-color-label">线条颜色:</div>
                                    <div class="edit-color-col">
                                        <input type="color" class="edit-color-input linkbgcolor" value="#333">
                                    </div>
                                </div>
                            </div>
                            <div class="edit-line-right">
                                <div class="edit-color-row">
                                    <div class="edit-color-label">效果:</div>
                                    <div class="edit-color-col">
                                        <div class="edit-line-template">
                                    <span class="line-block linkResult">关系</span>
                                </div>
                                    </div>
                                </div>
                            </div>
                        </div>`,
            btn: ["确定", "取消"],
            success: function (layero, index) {
                $('.linkcolor').on('change', function () {
                    $(".linkResult").css("color", this.value);
                })
                $('.linkbgcolor').on('change', function () {
                    $(".linkResult").css("border-bottom-color", this.value);
                })
                edgeData.color && $('.linkcolor').val(edgeData.color);
                edgeData.lineColor && $('.linkbgcolor').val(edgeData.lineColor);
                edgeData.lineColor && $(".linkResult").css("border-bottom-color", edgeData.lineColor).css("color", edgeData.lineColor);
            },
            yes: function (index, layero) {
                layer.close(index);

                edgeData.color = $('.linkcolor').val();
                edgeData.lineColor = $('.linkbgcolor').val();

                _this.#modify = true;
                _this.#myChart.ChangeLinkStyleById(edgeData.id, edgeData.color, edgeData.lineColor);

            }
        });
    }

    /**
     * 创建页卡
     * @param {any} data
     */
    #CratePage(data) {
        if (!data) return;
        let { view, showData, viewShow } = data;
        let { view_name } = view;
        let { ViewShowId, ViewShowName, ViewShowType } = viewShow;
        let eleId = "abc_" + ViewShowId.replaceAll("-", "");
        let titleTag = $(".switch_card").find(`a[href="#${eleId}"]`);
        // 设置选中函数，直接通过样式处理，避免通过点击方式触发选中带来的时间差，影响实际高度，导致页卡下表格虚拟滚动失败
        const showSelected = (eleId) => {
            let showAEle = this.querySelector(`.switch_card [href="#${eleId}"]`);
            if (!showAEle) return false;
            // 去除原本选中效果
            let oldAEle = this.querySelector('.switch_card .active');
            if (oldAEle === showAEle || oldAEle) {
                oldAEle.classList.remove("active");
                let oldContEle = this.querySelector('.active');
                oldContEle.classList.remove('active');
                oldContEle.classList.remove('show');
            }
            // 添加新的选中效果
            let showContEle = this.querySelector(`.relation-bottom-tab #${eleId}`);
            showAEle.classList.add('active');
            showContEle.classList.add('active');
            showContEle.classList.add('show');
        }
        if (titleTag.length > 0) {
            showSelected(eleId);
            $(".relation-bottom-tab").find(`#${eleId}`).find("zl-qmlist")[0].data = showData;
            return;
        }
        // 创建页卡
        $(".switch_card").append(`<li class="nav-item" role="presentation">
                <a class="nav-link" data-toggle="tab" href="#${eleId}" role="tab">${view_name}<span class="exhibitName">${ViewShowName}</span>
                <svg t="1738742126491" viewid="${view.view_id}" viewshowid="${ViewShowId}" showname="${view_name}_${ViewShowName}" class="icon nav-link-all" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2454" width="16" height="16"><path d="M981.333333 682.666667c-25.6 0-42.666667 17.066667-42.666666 42.666666v192c0 12.8-8.533333 21.333333-21.333334 21.333334H725.333333c-25.6 0-42.666667 17.066667-42.666666 42.666666s17.066667 42.666667 42.666666 42.666667h192c59.733333 0 106.666667-46.933333 106.666667-106.666667V725.333333c0-25.6-17.066667-42.666667-42.666667-42.666666zM298.666667 938.666667H106.666667c-12.8 0-21.333333-8.533333-21.333334-21.333334V725.333333c0-25.6-17.066667-42.666667-42.666666-42.666666s-42.666667 17.066667-42.666667 42.666666v192C0 977.066667 46.933333 1024 106.666667 1024H298.666667c25.6 0 42.666667-17.066667 42.666666-42.666667s-17.066667-42.666667-42.666666-42.666666zM917.333333 0H725.333333c-25.6 0-42.666667 17.066667-42.666666 42.666667s17.066667 42.666667 42.666666 42.666666h192c12.8 0 21.333333 8.533333 21.333334 21.333334V298.666667c0 25.6 17.066667 42.666667 42.666666 42.666666s42.666667-17.066667 42.666667-42.666666V106.666667C1024 46.933333 977.066667 0 917.333333 0zM42.666667 341.333333c25.6 0 42.666667-17.066667 42.666666-42.666666V106.666667c0-12.8 8.533333-21.333333 21.333334-21.333334H298.666667c25.6 0 42.666667-17.066667 42.666666-42.666666s-17.066667-42.666667-42.666666-42.666667H106.666667C46.933333 0 0 46.933333 0 106.666667V298.666667c0 25.6 17.066667 42.666667 42.666667 42.666666z" fill="currentColor" p-id="2455"></path><path d="M183.466667 277.333333v469.333334c0 51.2 42.666667 98.133333 98.133333 98.133333h469.333333c51.2 0 98.133333-42.666667 98.133334-98.133333v-469.333334c0-51.2-42.666667-98.133333-98.133334-98.133333h-469.333333c-55.466667 4.266667-98.133333 46.933333-98.133333 98.133333z m597.333333 0v469.333334c0 17.066667-12.8 34.133333-34.133333 34.133333h-469.333334c-17.066667 0-34.133333-12.8-34.133333-34.133333v-469.333334c0-17.066667 12.8-34.133333 34.133333-34.133333h469.333334c17.066667 4.266667 34.133333 17.066667 34.133333 34.133333z" fill="currentColor" p-id="2456"></path></svg>
                <svg t="1737424562104" class="icon nav-link-close" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2452" width="16" height="16"><path d="M1023.997 114.97 911.408 2.388 516.149 397.629 118.5 0 5.91 112.585l397.649 397.629L7.107 906.648l112.587 112.59 396.454-396.439 395.259 395.249 112.59-112.59L628.738 510.214 1023.997 114.97z" fill="currentColor" p-id="2453"></path></svg></a>
            </li>`);
        // 创建内容
        $(".relation-bottom-tab").append(`<div class="tab-pane fade" id="${eleId}">
                <div class="relation-bottom-row">
                    
                </div>
            </div>`);
        showSelected(eleId);
        let viewShowListContainer = this.querySelector(`#${eleId}`).querySelector(".relation-bottom-row");
        if (viewShowListContainer) {
            if (ViewShowType == "zl-qmlist") {
                viewShowListContainer.innerHTML = `<zl-qmlist view-show-id="${ViewShowId}"></zl-qmlist>`;
                let showDom = viewShowListContainer.querySelector("zl-qmlist");
                if (showDom) {
                    const findViewShow = view.ViewShows?.find(item => item.ViewShowId == ViewShowId);
                    if (findViewShow) {
                        const prop = findViewShow.Prop;
                        if (prop) {
                            const option = {
                                view: view,
                                viewShow: findViewShow,
                                editInTable: prop.表内编辑,
                                rowAlternationEnabled: prop.表格渐变行,
                                allowColumnDragging: prop.分组方式,
                                groupColumn: prop.分组列,
                                search: prop.是否搜索,
                                noDataText: prop.无数据文本,
                                virtualScroll: true,
                                multipleSelection: prop.允许多选,
                                export: prop.允许下载,
                                showName: false,
                                data: showData,   //数据
                                useAsComponent: true,   //是否以部件形式使用，作为部件使用时，不显示新增列按钮，不能粘贴数据的列表
                                onColumnChange: function () {
                                }
                            }
                            showDom.option = option;
                        }
                    }
                }
            } else if (ViewShowType == "zl-form") {
                viewShowListContainer.innerHTML = `<zl-form view-show-id="${ViewShowId}"></zl-form>`;
                let showDom = viewShowListContainer.querySelector("zl-form");
                if (showDom) {
                    showDom.view_display_id = ViewShowId;
                    showDom.view = view;
                    showDom.data = showData.length > 0 ? showData[0] : showData;
                }
            } else if (ViewShowType == "zl-calendar") {
                viewShowListContainer.innerHTML = `<zl-calendar view-show-id="${view}"></zl-calendar>`;
                let showDom = viewShowListContainer.querySelector("zl-calendar");
                if (showDom) {
                    const findViewShow = view.ViewShows?.find(item => item.ViewShowId == ViewShowId);
                    if (findViewShow) {
                        const prop = findViewShow.Prop;
                        if (prop) {
                            const option = {
                                view: view,
                                viewShow: findViewShow,
                                showType: prop.日历日期显示范围 == "ace60be0-b9db-4fac-3488-18bfb61c7c37" ? "week" : "month",  //显示类型 month-月 week-周
                                dateColumnId: prop.日历日期,   //日期列Id
                                textColumnId: prop.日历显示内容,  //显示文本列Id
                                data: showData    //数据
                            }
                            showDom.option = option;
                        }
                    }
                }
            } else if (ViewShowType == "zl-schedule") {
                viewShowListContainer.innerHTML = `<zl-schedule view-show-id="${ViewShowId}"></zl-schedule>`;
                let showDom = viewShowListContainer.querySelector("zl-schedule");
                if (showDom) {
                    const findViewShow = view.ViewShows?.find(item => item.ViewShowId == ViewShowId);
                    if (findViewShow) {
                        const prop = findViewShow.Prop;
                        if (prop) {
                            const option = {
                                view: view, //视图
                                viewShow: findViewShow, //视图展示
                                dataSColumnId: prop.日程开始日期列, // 任务开始时间列id
                                dataEColumnId: prop.日程结束日期列, // 任务结束时间列id
                                groupColumnId: prop.日程分组列, // 组列分组列id
                                titleColumnId: prop.日程标题列, // 任务标题列id
                                data: showData,   // 数据
                            }
                            showDom.option = option;
                        }
                    }

                }
            } else if (ViewShowType == "zl-gantt") {
                viewShowListContainer.innerHTML = `<zl-gantt view-show-id="${ViewShowId}"></zl-gantt>`;
                let showDom = viewShowListContainer.querySelector("zl-gantt");
                if (showDom) {
                    const findViewShow = view.ViewShows?.find(item => item.ViewShowId == ViewShowId);
                    if (findViewShow) {
                        const prop = findViewShow.Prop;
                        if (prop) {
                            const option = {
                                view: view, //视图
                                viewShow: findViewShow, //视图展示
                                columns: [prop.甘特标题列],    //附加列
                                dataSColumnId: prop.甘特开始日期列, //开始日期
                                dataEColumnId: prop.甘特截止日期列, //结束日期
                                dataPColumnId: prop.甘特进度列, //完成百分比
                                dataPreColumnId: prop.甘特前置列, //前置任务
                                data: showData,   // 数据
                            }
                            showDom.option = option;
                        }
                    }
                }
            }
        }
    }

    /**初始化表格事件 */
    #InitTableEvent() {
        let relationTableTbody = this.querySelector('.relationTable tbody');
        // 初始化变量来存储上一次点击的时间
        let lastClickTime = 0;
        // 设置一个双击的最大时间间隔（毫秒）
        const doubleClickThreshold = 300; // 300毫秒
        const selectedSign = "select-row";
        relationTableTbody.addEventListener('click', (event) => {
            const currentTime = new Date().getTime();
            // 检查这次点击和上次点击之间的时间差
            if (currentTime - lastClickTime < doubleClickThreshold) {
                let target = event.target;
                let targetTr = $(target).parents("tr")[0];
                if (!targetTr) return;
                let a = targetTr.data;
                let Id = this.selectData.typeId;
                if (targetTr.classList.contains(selectedSign)) {
                    let links = this.#myChart.Links.filter(x => x.source == this.selectData.id || x.target == this.selectData.id);
                    if (links.length <= 0) return;

                    if (links.length == 1) {
                        layer.msg("不允许删除最后一条关系");
                        return;
                    }

                    layer.confirm("确认删除关系？", {
                        btn: ["确认", "取消"],
                        icon: 'warning',
                        yes: (index) => {
                            this.#modify = true;
                            this.#myChart.DelEdgeByName(this.selectData.id, a.rel_name) && targetTr.classList.remove(selectedSign);
                            layer.close(index);
                        },
                    });
                } else {
                    let isNextRelation = a.rel_resource_type_or_other_id === Id;
                    let key = isNextRelation ? a.resource_type_or_other_id : a.rel_resource_type_or_other_id;
                    let name = isNextRelation ? a.resource_type_or_other_name : a.rel_resource_type_or_other_name;

                    // 添加新的节点
                    const newNode = {
                        name: name ?? `未知的类型`,
                        id: uuid(),
                        typeId: key,
                    };

                    let lineColor;
                    if (a.isPropRelation) lineColor = "#d9b048";

                    let linkId = a.resource_type_rel_id ?? uuid();
                    this.#modify = true;
                    this.#myChart.AppendNodeRel(this.selectData, newNode, "typeId", linkId, a["rel_name"] ?? "未知关系", lineColor);

                    targetTr.className = selectedSign
                }
            }

            // 更新上次点击的时间
            lastClickTime = currentTime;
        });
    }

    /**
     * 改变关系表格数据
     * @param {any} Id
     */
    #ChangeRelationTable(Id) {
        let data = this.#events.getBeResourceType(Id).map(a => ({ ...a, isPropRelation: false }));
        let optionData = this.#events.GetOptionPropResourceByResTypeId(Id).map(a => ({ ...a, isPropRelation: true }));
        data = [...data, ...optionData]

        let tbody = this.querySelector('.relationTable tbody');
        let reNode = this.#myChart.GetData();
        let links = reNode.links;
        let curselectId = this.selectData.id;
        // 查找关联关系
        let reLinks = links.filter(a => a.source === curselectId || a.target === curselectId);
        tbody.innerHTML = "";
        data.forEach((a) => {
            let isNextRelation = a.rel_resource_type_or_other_id === Id;
            let name = isNextRelation ? a.resource_type_or_other_name : a.rel_resource_type_or_other_name
            let isSelected = reLinks.find(d => d.id === a.resource_type_rel_id) !== undefined;
            let tr = document.createElement('tr');
            tr.className = isSelected ? "select-row" : "";
            tr.innerHTML = `
                    <td>${(isNextRelation && a.isPropRelation === false) ?
                    `<svg t="1737354866512" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="8468" width="24" height="24"><path d="M910.413168 512L625.947377 341.333333l28.433771 85.301314-312.899562 85.365353 312.899562 85.365353L625.947377 682.666667zM625.947377 1024z m-191.287555-36.951094l42.522577-105.537962A398.328956 398.328956 0 0 1 625.947377 113.799124V0a512 512 0 0 0-191.287555 987.048906z" fill="#21a027" p-id="8469"></path></svg>` :
                    `<svg t="1737354720619" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="5921" width="24" height="24"><path d="M113.490452 512L397.956243 341.333333l-28.433771 85.365354 312.899562 85.301313-312.899562 85.365353 28.433771 85.301314-284.465791-170.666667z m284.465791 512z m191.287554-36.951094l-42.522576-105.537962A398.328956 398.328956 0 0 0 397.956243 113.799124V0a512 512 0 0 1 191.287554 987.048906z" fill="#b29826" p-id="5922"></path></svg>`}
                    </td>
                    <td>${a.rel_name}</td>
                    <td>${name}</td>`
            tr.data = a;
            tbody.append(tr);
        })
    }

    /**
     * 改变属性结构表格
     * @param {any} Id
     */
    #ChangePropStructTable(Id) {
        let data = this.#events.GetPropStructByTypeId(Id);
        let tbody = this.querySelector('.propStructTable tbody');
        const isNull = (val) => {
            return val ?? ""
        }
        tbody.innerHTML = "";
        data.forEach((a) => {
            let tr = document.createElement('tr');
            tr.innerHTML = `
                    <td>${isNull(a["a69669d5-13b4-401f-87f1-380e77cc1174"])}</td>
                    <td>${isNull(a["d83d09e7-9b4d-df11-b1a7-9997e7637eca_Name"])}</td>
                    <td>${isNull(a["ea77caf3-a115-5949-0d24-0c83812a1a79_Name"])}</td>
                    <td>${isNull(a["6cc1ce92-524f-4d33-b41a-a35086390eae"])}</td>`
            tr.data = a;
            tbody.append(tr);
        })
    }

    /**
     * 改变视图表格数据
     * @param {any} selectData
     */
    async #ChangeViewTable(selectData) {
        let typeId = selectData.typeId;
        let data = await this.#events.GetResViewListByResTypeId(typeId);
        if (selectData != this.selectData) return;

        let tbody = this.querySelector('.viewTable tbody');
        tbody.innerHTML = "";
        this.querySelector('.exhibitTable tbody').innerHTML = "";
        if (!data) return;
        data.forEach((a) => {
            let tr = document.createElement('tr');
            tr.innerHTML = `
                    <td>${a["ff42312a-f224-533f-dd0c-a5a0aa744ff1"]}</td>`
            tr.data = a;
            tr.onclick = () => {
                tr.className = "select-row";
                selectData.viewId = a.resource_detail_id;
                //移出其他选中
                $(tr).siblings().removeClass("select-row");
                this.#ChangeExhibitTable(selectData, a.resource_detail_id)
            }
            tbody.append(tr);
            if (a.view_id === selectData.viewId) {
                tr.onclick();
            }
        })
    }

    async #ChangeExhibitTable(selectData, viewId) {
        //let viewId = view.view_id;
        let exhibitData = await this.#events.GetResourceDetailAndViewByViewIdAndShowId(viewId);
        if (selectData != this.selectData) return;

        let viewShow = exhibitData;
        //let showData = exhibitData;
        let tbody = this.querySelector('.exhibitTable tbody');
        tbody.innerHTML = "";
        if (!viewShow) {
            selectData.viewShowId = '';
            //this.#CratePage(null);
            return;
        }
        viewShow.forEach((a) => {
            let tr = document.createElement('tr');
            tr.innerHTML = `
                    <td>${a["ca6d4802-7c37-7ea1-7991-8f45d832a5c4"]}</td>`
            tr.data = a;


            //const onClick = (tr, isAuto) => {
            //    tr.className = "select-row";
            //    selectData.viewShowId = a.ViewShowId;
            //    //移出其他选中
            //    $(tr).siblings().removeClass("select-row");
            //    this.#CratePage({
            //        view: exhibitData.View,
            //        showData,
            //        viewShow: a
            //    });
            //    if (!isAuto) {
            //        let titleEle = this.querySelector('.relation-bottom-side');
            //        if (titleEle.className.includes("relation-bottom-hide")) titleEle.className = titleEle.className.replace("relation-bottom-hide", "relation-bottom-show");
            //    }
            //}
            //// 初始化变量来存储上一次点击的时间
            //let lastClickTime = 0;
            //// 设置一个双击的最大时间间隔（毫秒）
            //const doubleClickThreshold = 300; // 300毫秒
            //tr.onclick = (e) => {
            //    const currentTime = new Date().getTime();
            //    // 检查这次点击和上次点击之间的时间差
            //    if (currentTime - lastClickTime < doubleClickThreshold) {
            //        onClick(tr)
            //    }
            //    // 更新上次点击的时间
            //    lastClickTime = currentTime;
            //}
            tbody.append(tr);
            //if (a.ViewShowId === selectData.viewShowId) {
            //    //onClick(tr, true)
            //}
        });
    }

    GetData() {
        let currentOption = this.#myChart.GetData();

        let seriesData = currentOption.data;
        let seriesLinks = currentOption.links;

        //for (let data of seriesData) delete data.attachInfo;

        //数据处理

        return {
            data: seriesData,
            links: seriesLinks
        }
    }

    getRandomInt(min, max) {
        // 生成随机整数，包含 min 和 max
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    /**
     * 获取父级节点及关系连线数据
     * 如果多条返回null
     */
    #GetParentInfo() {
        return null;
        /**因为关系图观察数据不便，后改为单独查看界面 */
        //let belinkLength = this.#myChart.SelectNodes[0].incomers('edge').length;
        //if (belinkLength > 1 || belinkLength === 0) {
        //    belinkLength > 1 && zlHint.ShowWaring("当前节点存在多条关系，仅查看所有明细");
        //    return null;
        //}
        //let info = this.#myChart.SelectNodes[0].incomers('node')[0].data()?.data?.attachInfo;
        //if (!info) return null;

        //return {
        //    node: info.info.resource_detail_id,
        //    link: this.#myChart.SelectNodes[0].incomers('edge')[0].data().id
        //}
    }

    static {
        import("/lib/cytoscape-1.0.0/cyrelnetwork.js?v=[import-ver]").then((module) => {
            //自动注册，必须放在类的最后面
            zlHtmlElement.zlCustomRegister("zl-reldiagram", zlRelationDiagram);
        });

    }
}

//zlHtmlElement.zlCustomRegister(
//    "zl-reldiagram",
//    zlRelationDiagram
//);
