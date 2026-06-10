

import { Startup } from "/runtime/utils/programhelper.js?v=[import-ver]"

export class ErmissionPage extends Startup {
    static _instance;

    static {
        if (!ErmissionPage._instance) {
            ErmissionPage._instance = new ErmissionPage();
        }

        ErmissionPage._instance.Start();
    }

    Start() {
        super.Start();

        window.onload = async function () {

        }
        window.objcet_id = "";
        window.objcet_type_id = "";
        window.treeInstance = null;
        window.tableInstance = null;
        window.treeData = GetOrganization();
        /**初始化表格 */
        window.InitTable = function (id, resTypeId) {
            objcet_id = id;
            objcet_type_id = resTypeId;
            //右键菜单生成区域
            const ele = document.createElement("div");
            ele.classList.add(`RightClickMenu`);
            document.body.appendChild(ele);
            InitEditStatu();
            //获取表格数据
            let tableData = GetAuthorityByResOjbectId(id);
            tableInstance = $('#ermissionTable').dxDataGrid({
                dataSource: tableData,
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
                        dataField: 'user_name',
                        caption: '用户名',
                    },
                    {
                        dataField: 'user_type_name',
                        caption: '用户类型',
                    }
                ],
                onContentReady(e) {
                    BindContextMenu($('#ermissionTable .dx-datagrid-content'), ele);
                },
            }).dxDataGrid("instance");
        }

        /**
         * 初始化编辑状态
         */
        function InitEditStatu() {
            let isEdit = getQueryVariable("isEdit");
            switch (isEdit) {
                case "0": {
                    $(".erm-checkbox").css("display", "none");
                    break;
                }
                case "1": {
                    $("#edit").attr("checked", true);
                    break;
                }
            }
        }

        /**
         * 保存编辑状态
         */
        window.SaveEditChange = function () {
            let check = $(".erm-checkbox");
            if (check.css("display") != "none") {
                let statu = $("#edit").prop("checked");
                let para = {
                    "resource_detail_id": window.objcet_id,
                    "resource_type_id": "7aac8f4c-60de-42a1-ac2a-430d2ae362f3",
                    "57350357-2601-4410-af53-455a0425c731": statu,
                    "save_sign": "1"
                };
                let ret = hrsPost('/api/FormalResourceDetail/SaveResourceDetail', JSON.stringify(para), '');
                if (!ret.Success) {
                    layer.msg("只允许本人编辑保存失败");
                }
            }
        }

        /**
         * 根据资源对象ID获取权限信息
         * @param {any} infoId
         * @returns
         */
        function GetAuthorityByResOjbectId(infoId) {
            let ret = hrsGet(`/api/Authority/GetAuthorityByResOjbectId?resOjbectId=${infoId}&resId=${objcet_type_id}`, '');
            if (!ret.Success) {
                zlHint.ShowError("根据资源对象ID获取权限信息失败", new Error(ret.Msg));
                return [];
            }
            return ret.Data;
        }

        /**
         * 获取组织
         * @param {any} infoId
         * @returns
         */
        function GetOrganization() {
            let ret = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify({
                "viewId": "fbd08e93-3e2b-40c3-941f-c8f78c5152ec",
                "udsCodeId": "15184db3-452d-40c6-927f-47b67d1c23d5"
            }), '');
            if (!ret.Success) {
                zlHint.ShowError("获取组织信息失败", new Error(ret.Msg));
                return [];
            }
            return ret.Data;
        }

        /**
         * 新增权限信息
         * @param {any} type
         * @param {any} selectData
         * @returns
         */
        function InsertAuthoritys(type) {
            let data = treeInstance.getSelectedRowsData();
            if (data.length == 0) {
                layer.msg("请选择用户");
                return false;
            }
            let paras = GetApiParas(type, data);
            let ret = hrsPost('/api/Authority/InsertAuthoritys', JSON.stringify(paras), '');
            if (!ret.Success) {
                zlHint.ShowError("保存权限失败", new Error(ret.Msg));
            }
            InitTable(objcet_id, objcet_type_id);
            return ret.Success;
        }

        /**
         * 根据角色ID删除权限信息
         * @param {any} id
         * @returns
         */
        function DeleteAuthority(id) {
            let ret = hrsGet('/api/Authority/DeleteAuthority?id=' + id, '');
            if (!ret.Success) {
                zlHint.ShowError("删除权限失败", new Error(ret.Msg));
            }
            return ret.Success;
        }

        /**
         * 获取服务入参
         * @param {any} type
         * @param {any} data
         */
        function GetApiParas(type, data) {
            let paras = [];
            for (var i = 0; i < data.length; i++) {
                let d = data[i];
                paras.push({
                    "id": uuid(),
                    "resource_object_id": window.objcet_id,
                    "user_id": d.resource_detail_id,
                    "user_type_id": d.resource_type_id,
                    "authority_type": type,
                    "resource_id": objcet_type_id,
                    "creator_name": HrsSecurity.User().staff_name
                });
            }
            return paras;
        }

        function OpenAddUser(ele, selectData) {
            let data = treeData;
            let cloneData = JSON.parse(JSON.stringify(data));
            if (Array.isArray(selectData) && selectData.length > 0) {
                cloneData = cloneData.filter(selectedItem => {
                    const item = selectData.find(d => d["user_id"] === selectedItem["resource_detail_id"]);
                    if (item) {
                        return false;
                    }
                    return true;
                });
            }
            treeInstance = ele.dxDataGrid({
                dataSource: cloneData,
                selection: {
                    mode: 'multiple',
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
                keyExpr: "resource_detail_id",
                allowColumnReordering: true,
                rowAlternationEnabled: true,
                showBorders: true,
                width: '100%',
                height: "100%",
                // 添加虚拟滚动配置
                scrolling: {
                    mode: "virtual", // 启用虚拟滚动
                    rowRenderingMode: "virtual", // 行渲染模式
                    useNative: false, // 是否使用原生滚动，根据需求设置
                    prerenderedRowCount: 20, // 预渲染的行数
                    showScrollbar: "always" // 滚动条显示方式
                },
                columns: [
                    {
                        dataField: '9c868ff1-7c12-0cdc-1490-86666d80841b',
                        caption: '名称',
                    },
                    {
                        dataField: '856bc80f-c515-461e-8a8e-7f17a7cfd763',
                        caption: '账号',
                    }
                ],
                onContentReady(e) {

                },
            }).dxDataGrid("instance");
        }

        /**
         * 绑定右键菜单
         * @param {any} container
         * @param {any} targetElement
         */
        function BindContextMenu(container, targetElement) {
            let menuItems = [];
            // A19112903 特殊处理，不允许添加管理组和编辑组成员
            if (window.objcet_type_id !== "9d60ea62-1ff1-42b6-bf78-270d41c99ad4") {
                menuItems = [{
                    id: "copyUser",
                    beginGroup: false,
                    caption: "复制上级权限",
                    icon: '<svg t="1750299095673" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="12680" width="32" height="32"><path d="M890.197333 41.984H347.178667C296.832 41.984 256 81.194667 256 129.536v75.861333h86.016V156.928c0-16.128 13.610667-29.184 30.378667-29.184h492.16c16.768 0 30.378667 13.056 30.378666 29.184v539.349333c0 7.68-3.2 15.061333-8.96 20.437334a30.378667 30.378667 0 0 1-21.461333 8.149333H733.866667v85.12h156.245333c50.133333 0 90.88-38.826667 91.178667-86.954667V129.536C981.333333 81.194667 940.501333 41.984 890.197333 41.984z" fill="currentColor" p-id="12681"></path><path d="M676.864 214.016H133.845333C83.498667 214.016 42.666667 253.226667 42.666667 301.568v75.861333h86.016V328.96c0-16.128 13.610667-29.184 30.378666-29.184h492.16c16.768 0 30.378667 13.056 30.378667 29.184v539.349333c0 7.68-3.2 15.061333-8.96 20.437334a30.378667 30.378667 0 0 1-21.461333 8.149333H520.533333v85.12h156.245334c50.133333 0 90.88-38.826667 91.178666-86.954667V301.568c0.042667-48.341333-40.789333-87.552-91.093333-87.552z" fill="currentColor" p-id="12682"></path><path d="M42.709333 301.568v593.493333c0.298667 48.128 41.045333 86.954667 91.178667 86.954667H546.133333v-85.12H159.445333a30.378667 30.378667 0 0 1-21.461333-8.149333 27.946667 27.946667 0 0 1-8.96-20.437334V328.96c0-16.128 13.610667-29.184 30.378667-29.184h492.16c16.768 0 30.378667 13.056 30.378666 29.184v48.469333H768V301.568c0-48.341333-40.832-87.552-91.178667-87.552H133.802667c-50.304 0-91.136 39.210667-91.093334 87.552z" fill="currentColor" p-id="12683"></path><path d="M256 384.682667h298.666667a42.666667 42.666667 0 0 1 0 85.333333H256a42.666667 42.666667 0 0 1 0-85.333333zM256 555.349333h298.666667a42.666667 42.666667 0 0 1 0 85.333334H256a42.666667 42.666667 0 0 1 0-85.333334zM256 726.016h298.666667a42.666667 42.666667 0 0 1 0 85.333333H256a42.666667 42.666667 0 0 1 0-85.333333z" fill="currentColor" p-id="12684"></path></svg>',
                    text: "复制上级权限",
                    execute: function () {
                        layer.confirm('确认复制上级权限？', {
                            btn: ['是', '否'] //按钮
                        }, function (index) {
                            let ret = hrsPost('/api/Authority/CopyParentAuthority', JSON.stringify({
                                "resource_object_id": window.objcet_id,
                                "resource_id": window.objcet_type_id
                            }), '');
                            if (!ret.Success) {
                                zlHint.ShowError("复制失败", new Error(ret.Msg));
                            }
                            InitTable(objcet_id, objcet_type_id);
                            layer.msg("复制上级权限成功!");
                        }, function (index) {
                            //点击否的回调函数
                            layer.close(index);
                        });
                    }
                }];
            }
            menuItems.push(...[{
                id: "addUser1",
                beginGroup: false,
                caption: "添加",
                icon: '<svg t="1750298973277" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="7549" width="32" height="32"><path d="M109.4 66.8c27-8.2 56.2 2.2 71.8 25.8l330.8 496 330.8-496c15.6-23.4 44.8-34 71.8-25.8S960 99.8 960 128v768c0 35.4-28.6 64-64 64s-64-28.6-64-64V339.4L565.2 739.6c-11.8 17.8-31.8 28.4-53.2 28.4s-41.4-10.6-53.2-28.4L192 339.4V896c0 35.4-28.6 64-64 64S64 931.4 64 896V128c0-28.2 18.4-53 45.4-61.2z" p-id="7550" fill="currentColor"></path></svg>',
                text: "添加管理组成员",
                execute: function () {
                    let nowData = tableInstance.option("dataSource");
                    layer.open({
                        type: 1,
                        moveOut: true,
                        title: "添加用户",
                        shade: 0.3,
                        zIndex: 9,
                        area: ['60vw', '80vh'],
                        btn: ["添加管理组成员"],
                        content: `<div class="zl-layui"><div id="tree" style="width:100%;heigth:100%;"></div></div>`,
                        success: function (layero) {
                            let zlForm = layero.find("#tree");
                            OpenAddUser(zlForm, nowData);
                        },
                        btn1: function (index, layero) {
                            let ret = InsertAuthoritys("M");
                            if (ret) {
                                layer.close(index);
                            }
                        }
                    });
                }
            }, {
                id: "addUser2",
                beginGroup: false,
                caption: "添加",
                icon: '<svg t="1750299003397" class="icon" viewBox="0 0 1152 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="9808" width="32" height="32"><path d="M41.6813 68c33-12.4 70 4.4 82.4 37.4l220.4 588L514.6813 110c8-27.4 33-46 61.4-46s53.4 18.8 61.4 46l170.2 583.4L1028.0813 105.6c12.4-33 49.2-49.8 82.4-37.4s49.8 49.4 37.4 82.4l-288 768c-9.6 25.8-34.8 42.6-62.4 41.4s-51.4-19.6-59-46L576.0813 356.6 413.4813 914c-7.8 26.4-31.6 45-59 46s-52.6-15.6-62.4-41.4L4.0813 150.4c-12.4-33 4.4-70 37.6-82.4z" p-id="9809" fill="currentColor"></path></svg>',
                text: "添加编辑组成员",
                execute: function () {
                    let nowData = tableInstance.option("dataSource");
                    layer.open({
                        type: 1,
                        moveOut: true,
                        title: "添加用户",
                        shade: 0.3,
                        zIndex: 9,
                        area: ['60vw', '80vh'],
                        btn: ["添加编辑组成员"],
                        content: `<div class="zl-layui"><div id="tree" style="width:100%;heigth:100%;"></div></div>`,
                        success: function (layero) {
                            let zlForm = layero.find("#tree");
                            OpenAddUser(zlForm, nowData);
                        },
                        btn1: function (index, layero) {
                            let ret = InsertAuthoritys("W");
                            if (ret) {
                                layer.close(index);
                            }
                        }
                    });
                }
            }, {
                id: "addUser3",
                beginGroup: false,
                caption: "添加",
                icon: '<svg t="1750299034026" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="11234" width="32" height="32"><path d="M319.9337 64C249.3337 64 191.9337 121.4 191.9337 192v704c0 35.4 28.6 64 64 64s64-28.6 64-64V640h190.6l205 292.8c20.2 29 60.2 36 89.2 15.8s36-60.2 15.8-89.2l-168.4-240.4C757.5337 576.2 831.9337 472.8 831.9337 352c0-159-129-288-288-288H319.9337z m224 448H319.9337V192h224c88.4 0 160 71.6 160 160s-71.6 160-160 160z" p-id="11235" fill="currentColor"></path></svg>',
                text: "添加访问组成员",
                execute: function () {
                    let nowData = tableInstance.option("dataSource");
                    layer.open({
                        type: 1,
                        moveOut: true,
                        title: "添加用户",
                        shade: 0.3,
                        zIndex: 9,
                        area: ['60vw', '80vh'],
                        btn: ["添加访问组成员"],
                        content: `<div class="zl-layui"><div id="tree" style="width:100%;heigth:100%;"></div></div>`,
                        success: function (layero) {
                            let zlForm = layero.find("#tree");
                            OpenAddUser(zlForm, nowData);
                        },
                        btn1: function (index, layero) {
                            let ret = InsertAuthoritys("R");
                            if (ret) {
                                layer.close(index);
                            }
                        }
                    });
                }
            }, {
                id: "delUser",
                beginGroup: false,
                caption: "删除",
                icon: '<svg t="1750299162072" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="17164" width="32" height="32"><path d="M886.57464889 232.96227555H137.42535111c-24.46677333 0-44.27320889-19.22389333-44.27320889-43.10812444s19.80643555-43.10812445 44.27320889-43.10812444h308.16483556V104.22044445c0-23.88423111 19.80643555-43.10812445 44.27320888-43.10812445h44.2732089c24.46677333 0 44.27320889 19.22389333 44.27320888 43.10812445v43.10812444h308.16483556c24.46677333 0 44.27320889 19.22389333 44.27320889 43.10812444s-19.80643555 42.52558222-44.27320889 42.52558222zM446.17272889 318.59598222v429.33361778H357.62631111V318.59598222h88.54641778z m220.20096 0v429.33361778h-87.96387556V318.59598222h87.96387556z m-440.98446222 515.54986667c0 23.88423111 19.80643555 43.10812445 44.27320888 43.10812444h484.6751289c24.46677333 0 44.27320889-19.22389333 44.27320888-43.10812444V318.59598222h87.96387556v558.07544889c0 47.18592-39.61287111 85.63370667-87.96387556 85.63370667H225.38922667c-48.93354667 0-87.96387555-38.44778667-87.96387556-85.63370667V318.59598222h87.96387556v515.54986667z" p-id="17165" fill="currentColor"></path></svg>',
                text: "删除",
                execute: function () {
                    layer.confirm('确认删除当前权限用户？', {
                        btn: ['是', '否'] //按钮
                    }, function (index) {
                        let selectData = tableInstance.getSelectedRowsData()
                        if (selectData.length == 0) {
                            layer.msg("请选择需要删除的用户");
                            return;
                        }
                        let id = selectData[0].id;
                        let ret = DeleteAuthority(id);
                        if (!ret) {
                            return;
                        }
                        let z_index = tableInstance.getRowIndexByKey(id);
                        tableInstance.deleteRow(z_index);
                        layer.msg("删除成功!");
                    }, function (index) {
                        //点击否的回调函数
                        layer.close(index);
                    });
                }
            }]);
            $(targetElement).dxContextMenu({
                dataSource: menuItems,
                width: 200,
                target: $(container),
                onItemClick: function (e) {
                    e.component.hide();
                    let item = e.itemData;
                    if (item.items && item.items.length > 0) return;  //有下级时，不响应上级操作
                    if (item) {
                        item.execute();
                    }
                },

                onShowing: function (e) {

                },
            });
        }

    }


}
