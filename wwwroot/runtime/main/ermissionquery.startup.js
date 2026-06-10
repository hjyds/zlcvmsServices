

import { Startup } from "/runtime/utils/programhelper.js?v=[import-ver]"

export class ErmissionqueryPage extends Startup {
    static _instance;

    static {
        if (!ErmissionqueryPage._instance) {
            ErmissionqueryPage._instance = new ErmissionqueryPage();
        }

        ErmissionqueryPage._instance.Start();
    }

    Start() {
        super.Start();



        window.onload = async function () {
            InitPage();
            /**搜索 */
            $("#queryData").click(function () {
                let res = resInstance.option("value") || "";
                let resObj = resObjInstance.option("value") || "";
                let userType = userTypeInstance.option("value") || "";
                let user = userInstance.option("value") || "";
                let tableData = hrsGet(`/api/Authority/GetAuthority?resOjbectTypeId=${res}&resOjbectId=${resObj}&userId=${userType}&userTypeId=${user}`, '')?.Data;
                if (Array.isArray(tableData) && tableData.length > 0) {
                    ermissionQueryTableInstance.option("dataSource", tableData);
                    return;
                }
                ermissionQueryTableInstance.option("dataSource", []);
            });
        }
        let resInstance = null;
        let resObjInstance = null;
        let userTypeInstance = null;
        let userInstance = null;
        let ermissionQueryTableInstance = null;

        /**初始化页面 */
        function InitPage() {
            let resData = hrsPost('/api/FormalResourceDetail/GetResourceDetailByDetailIds', JSON.stringify(["7aac8f4c-60de-42a1-ac2a-430d2ae362f3", "c22a36b5-fe3d-165f-bfaa-b3e5b34199df", "c02333dd-3328-b33e-6305-20e28b43ed27", "c8dc4683-4733-965b-1a34-c0851c336843"]), "")?.Data;
            /**加载授权资源 */
            resInstance = LoadSelect($("#resource"), resData, (e) => {
                let value = e.value;
                if (!value) {
                    resObjInstance.option("items", []);
                    return;
                }
                //查询授权资源对象
                let resObjData = hrsGet('/api/FormalResourceDetail/GetResourceTypeDetailByResourceTypeId?resourceTypeId=' + value, '')?.Data;
                if (!Array.isArray(resObjData)) {
                    resObjInstance.option("items", []);
                    return;
                }
                let dataSource = new DevExpress.data.DataSource({
                    store: {
                        type: 'array',
                        data: resObjData,
                        key: 'resource_detail_id',
                    },
                    paginate: true,
                    pageSize: 50,
                });
                resObjInstance.option("dataSource", dataSource);
            });

            /**加载授权资源对象 */
            resObjInstance = LoadSelect($("#resourceObj"), []);

            let udsData = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify({
                "resTypeId": "9d60ea62-1ff1-42b6-bf78-270d41c99ad4",
                "viewId": "a9511087-4459-43ba-bc04-adf87fc709b0",
                "row": 0,
                "matching": [
                    {
                        "relId": "a831504b-b043-4269-9bb7-66029c79b388",
                        "compare": "=",
                        "val": "6bc7a037-6bb1-4404-b17a-9162ba0a0815"
                    }
                ],
                "source": "资源类型"
            }), "")?.Data;
            let userTypeData = [];
            if (Array.isArray(udsData) && udsData.length > 0) {
                udsData = udsData[0];
                userTypeData = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify({
                    "source": "资源类型",
                    "viewId": "74a132d9-2421-4db2-b40c-62ac58fd9664",
                    "isOr": false,
                    "matching": [
                        {
                            "compare": "=",
                            "relId": "c6a2f630-b683-4a9e-8429-929d6630260d",
                            "val": udsData.resource_detail_id
                        }
                    ]
                }), "", { "udsCode": udsData["0fe38cd1-8773-40c6-8106-ef1b897b7e87"] })?.Data;
            }
            /**加载授权用户类型 */
            userTypeInstance = LoadSelectByRes($("#userType"), userTypeData, (e) => {
                let value = e.value;
                if (!value) {
                    userInstance.option("items", []);
                    return;
                }
                //查询授权资源对象
                let userData = hrsGet('/api/FormalResourceDetail/GetResourceTypeDetailByResourceTypeId?resourceTypeId=' + value, '', { "udsCode": udsData["0fe38cd1-8773-40c6-8106-ef1b897b7e87"] })?.Data;
                if (!Array.isArray(userData)) {
                    userInstance.option("items", []);
                    return;
                }
                let dataSource = new DevExpress.data.DataSource({
                    store: {
                        type: 'array',
                        data: userData,
                        key: 'resource_detail_id',
                    },
                    paginate: true,
                    pageSize: 50,
                });
                userInstance.option("dataSource", dataSource);
            });

            /**加载授权用户 */
            userInstance = LoadSelect($("#user"), []);

            ermissionQueryTableInstance = $('#ermissionQueryTable').dxDataGrid({
                dataSource: [],
                selection: {
                    mode: 'single',
                },
                paging: {
                    pageSize: 0,
                },
                pager: {
                    visible: false,
                    showPageSizeSelector: true,
                },
                remoteOperations: false,
                searchPanel: {
                    visible: true,
                    highlightCaseSensitive: true,
                },
                groupPanel: { visible: false },
                grouping: {
                    autoExpandAll: true,
                },
                // 编辑时配置
                editing: {
                    confirmDelete: false
                },
                keyExpr: "id",
                allowColumnReordering: true,
                rowAlternationEnabled: true,
                showBorders: true,
                width: '100%',
                columns: [
                    {
                        dataField: 'authority_type',
                        caption: '用户分组',
                        groupIndex: 0,
                        groupCellTemplate: function (container, options) {
                            let groupValue = options.value;
                            let groupName = "";
                            switch (groupValue) {
                                case "M": {
                                    groupName = "管理组";
                                    break;
                                }
                                case "W": {
                                    groupName = "编辑组";
                                    break;
                                }
                                case "R": {
                                    groupName = "访问组";
                                    break;
                                }
                            }
                            let itemCount = options.data?.items?.length | options.data?.collapsedItems?.length;
                            container.html(`
                    <div style="display: flex; align-items: center;">
                        <span style="font-weight: bold; color: #007bff;">${groupName}</span>
                        <span style="margin-left: 10px; color: #6c757d;">(${itemCount} 个用户)</span>
                    </div>`);
                        }
                    },
                    {
                        dataField: 'resource_object_type_name',
                        caption: '资源对象类型',
                    },
                    {
                        dataField: 'resource_object_name',
                        caption: '资源对象',
                    },
                    {
                        dataField: 'user_type_name',
                        caption: '用户类型',
                    },
                    {
                        dataField: 'user_name',
                        caption: '用户名',
                    },
                    {
                        dataField: 'creator_name',
                        caption: '创建人',
                    },
                    {
                        dataField: 'create_time',
                        caption: '创建时间',
                    }
                ],
                onContentReady(e) {
                },
            }).dxDataGrid("instance");
        }

        /**
         * 加载选项
         * @param {any} ele
         * @param {any} data
         * @param {any} changeEvent
         * @returns
         */
        function LoadSelect(ele, data, changeEvent = null) {
            const dataSource = new DevExpress.data.DataSource({
                store: {
                    type: 'array',
                    data: data,
                    key: 'resource_detail_id',
                },
                paginate: true,
                pageSize: 50,
            });
            return $(ele).dxSelectBox({
                dataSource: dataSource,
                displayExpr: 'detail_name',
                valueExpr: 'resource_detail_id',
                searchEnabled: true,
                showClearButton: true,
                value: null,
                virtualModeEnabled: true,
                onValueChanged(e) {
                    typeof changeEvent === "function" ?
                        changeEvent(e) : null;
                }
            }).dxSelectBox('instance');;
        }

        /**
        * 根据资源加载选项
        * @param {any} ele
        * @param {any} data
        * @param {any} changeEvent
        * @returns
        */
        function LoadSelectByRes(ele, data, changeEvent = null) {
            const dataSource = new DevExpress.data.DataSource({
                store: {
                    type: 'array',
                    data: data,
                    key: '1799666d-f34f-4f4b-a322-70073903c205',
                },
                paginate: true,
                pageSize: 50,
            });
            return $(ele).dxSelectBox({
                dataSource: dataSource,
                displayExpr: '1799666d-f34f-4f4b-a322-70073903c205_Name',
                valueExpr: '1799666d-f34f-4f4b-a322-70073903c205',
                searchEnabled: true,
                showClearButton: true,
                value: null,
                virtualModeEnabled: true,
                onValueChanged(e) {
                    typeof changeEvent === "function" ?
                        changeEvent(e) : null;
                }
            }).dxSelectBox('instance');;
        }

    }


}
