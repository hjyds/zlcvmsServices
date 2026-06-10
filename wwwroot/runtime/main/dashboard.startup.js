
import { Startup } from "/runtime/utils/programhelper.js?v=[import-ver]"

import { PlatformHelper } from "/runtime/platform/platform.js?v=[import-ver]";

//页面特有模块引用
import { ElementFactory } from "/runtime/module/elementBase.js?v=[import-ver]";
import { TeamApi } from "/runtime/api/hrsqmapi.js?v=[import-ver]";
import { PageHelper } from "/runtime/main/pagehelper.js?v=[import-ver]";
import { OperationExec } from "/runtime/operation/operation.js?v=[import-ver]"


export class DashboardPage extends Startup {
    static _instance;

    static {
        if (!DashboardPage._instance) {
            DashboardPage._instance = new DashboardPage();            
        }

        DashboardPage._instance.Start();
    }

    Start() {
        super.Start();

        //默认树结构视图
        const defTreeView = {
            "source": "资源类型",
            "view_id": null,
            "view_name": "树结构视图",
            "is_read_only": "True",
            "is_sys_res": null,
            "is_all_view": "True",
            "is_default_view": false,
            "remark": "",
            "view_type_id": null,
            "view_type_name": null,
            "view_columns": [
                {
                    "column_id": "unique_id",
                    "column_pid": null,
                    "column_sno": 1,
                    "column_source": "资源属性",
                    "column_rel_id": null,
                    "column_prop_id": "unique_id",
                    "column_prop_name": "唯一ID",
                    "column_display_name": "唯一ID",
                    "column_display_name_exp": null,
                    "data_use_type_id": "a2a4f88d-6205-030f-0866-1deb79f58dd5",
                    "data_base_type_id": "b4009c86-e597-099b-f74a-8442749747e5",
                    "column_sort_priority": null,
                    "column_sort_order": null,
                    "owner_resource_type_rel_id": "unique_id",
                    "resource_prop_id": null,
                    "col_type": null,
                    "relation_resource_rel": null,
                    "relation_resource_column": null,
                    "OpView_Id": null,
                    "OpIcon_Id": null,
                    "OpView_Data_Source": null,
                    "show_tag": null,
                    "col_combined_attribute_list": null,
                    "view_id": null,
                    "column_label_html": "<hrs-input class='Data' type='text' id='unique_id' data-column_id='unique_id' data-id='unique_id' data-showname='唯一ID' maxlength='255' data-holdfocus='False' data-unique='False'     ></hrs-input>",
                    "deco_prop": null,
                    "column_prop_remark": null,
                    "comb_res_prop_id": null,
                    "IsDetailed": false,
                    "resource_id": null,
                    "prop_group": null
                },
                {
                    "column_id": "parent_unique_id",
                    "column_pid": null,
                    "column_sno": 2,
                    "column_source": "资源属性",
                    "column_rel_id": null,
                    "column_prop_id": "parent_unique_id",
                    "column_prop_name": "上级唯一ID",
                    "column_display_name": "上级唯一ID",
                    "column_display_name_exp": null,
                    "data_use_type_id": "a2a4f88d-6205-030f-0866-1deb79f58dd5",
                    "data_base_type_id": "b4009c86-e597-099b-f74a-8442749747e5",
                    "column_sort_priority": null,
                    "column_sort_order": null,
                    "owner_resource_type_rel_id": "parent_unique_id",
                    "resource_prop_id": null,
                    "col_type": null,
                    "relation_resource_rel": null,
                    "relation_resource_column": null,
                    "OpView_Id": null,
                    "OpIcon_Id": null,
                    "OpView_Data_Source": null,
                    "show_tag": null,
                    "col_combined_attribute_list": null,
                    "view_id": null,
                    "column_label_html": "<hrs-input class='Data' type='text' id='parent_unique_id' data-column_id='parent_unique_id' data-id='parent_unique_id' data-showname='上级唯一ID' maxlength='255' data-holdfocus='False' data-unique='False'     ></hrs-input>",
                    "deco_prop": null,
                    "column_prop_remark": null,
                    "comb_res_prop_id": null,
                    "IsDetailed": false,
                    "resource_id": null,
                    "prop_group": null
                },
                {
                    "column_id": "resource_detail_id",
                    "column_pid": null,
                    "column_sno": 3,
                    "column_source": "资源属性",
                    "column_rel_id": null,
                    "column_prop_id": "resource_detail_id",
                    "column_prop_name": "资源明细ID",
                    "column_display_name": "资源明细ID",
                    "column_display_name_exp": null,
                    "data_use_type_id": "a2a4f88d-6205-030f-0866-1deb79f58dd5",
                    "data_base_type_id": "b4009c86-e597-099b-f74a-8442749747e5",
                    "column_sort_priority": null,
                    "column_sort_order": null,
                    "owner_resource_type_rel_id": "resource_detail_id",
                    "resource_prop_id": null,
                    "col_type": null,
                    "relation_resource_rel": null,
                    "relation_resource_column": null,
                    "OpView_Id": null,
                    "OpIcon_Id": null,
                    "OpView_Data_Source": null,
                    "show_tag": null,
                    "col_combined_attribute_list": null,
                    "view_id": null,
                    "column_label_html": "<hrs-input class='Data' type='text' id='resource_detail_id' data-column_id='resource_detail_id' data-id='resource_detail_id' data-showname='资源明细ID' maxlength='255' data-holdfocus='False' data-unique='False'     ></hrs-input>",
                    "deco_prop": null,
                    "column_prop_remark": null,
                    "comb_res_prop_id": null,
                    "IsDetailed": false,
                    "resource_id": null,
                    "prop_group": null
                },
                {
                    "column_id": "par_resource_detail_id",
                    "column_pid": null,
                    "column_sno": 4,
                    "column_source": "资源属性",
                    "column_rel_id": null,
                    "column_prop_id": "par_resource_detail_id",
                    "column_prop_name": "上级资源明细ID",
                    "column_display_name": "上级资源明细ID",
                    "column_display_name_exp": null,
                    "data_use_type_id": "a2a4f88d-6205-030f-0866-1deb79f58dd5",
                    "data_base_type_id": "b4009c86-e597-099b-f74a-8442749747e5",
                    "column_sort_priority": null,
                    "column_sort_order": null,
                    "owner_resource_type_rel_id": "par_resource_detail_id",
                    "resource_prop_id": null,
                    "col_type": null,
                    "relation_resource_rel": null,
                    "relation_resource_column": null,
                    "OpView_Id": null,
                    "OpIcon_Id": null,
                    "OpView_Data_Source": null,
                    "show_tag": null,
                    "col_combined_attribute_list": null,
                    "view_id": null,
                    "column_label_html": "<hrs-input class='Data' type='text' id='par_resource_detail_id' data-column_id='par_resource_detail_id' data-id='par_resource_detail_id' data-showname='上级资源明细ID' maxlength='255' data-holdfocus='False' data-unique='False'     ></hrs-input>",
                    "deco_prop": null,
                    "column_prop_remark": null,
                    "comb_res_prop_id": null,
                    "IsDetailed": false,
                    "resource_id": null,
                    "prop_group": null
                },
                {
                    "column_id": "resource_type_id",
                    "column_pid": null,
                    "column_sno": 5,
                    "column_source": "资源属性",
                    "column_rel_id": null,
                    "column_prop_id": "resource_type_id",
                    "column_prop_name": "资源类型ID",
                    "column_display_name": "资源类型ID",
                    "column_display_name_exp": null,
                    "data_use_type_id": "a2a4f88d-6205-030f-0866-1deb79f58dd5",
                    "data_base_type_id": "b4009c86-e597-099b-f74a-8442749747e5",
                    "column_sort_priority": null,
                    "column_sort_order": null,
                    "owner_resource_type_rel_id": "resource_type_id",
                    "resource_prop_id": null,
                    "col_type": null,
                    "relation_resource_rel": null,
                    "relation_resource_column": null,
                    "OpView_Id": null,
                    "OpIcon_Id": null,
                    "OpView_Data_Source": null,
                    "show_tag": null,
                    "col_combined_attribute_list": null,
                    "view_id": null,
                    "column_label_html": "<hrs-input class='Data' type='text' id='resource_type_id' data-column_id='resource_type_id' data-id='resource_type_id' data-showname='资源类型ID' maxlength='255' data-holdfocus='False' data-unique='False'     ></hrs-input>",
                    "deco_prop": null,
                    "column_prop_remark": null,
                    "comb_res_prop_id": null,
                    "IsDetailed": false,
                    "resource_id": null,
                    "prop_group": null
                },
                {
                    "column_id": "detail_name",
                    "column_pid": null,
                    "column_sno": 6,
                    "column_source": "资源属性",
                    "column_rel_id": null,
                    "column_prop_id": "detail_name",
                    "column_prop_name": "资源名称",
                    "column_display_name": "资源名称",
                    "column_display_name_exp": null,
                    "data_use_type_id": "a2a4f88d-6205-030f-0866-1deb79f58dd5",
                    "data_base_type_id": "b4009c86-e597-099b-f74a-8442749747e5",
                    "column_sort_priority": null,
                    "column_sort_order": null,
                    "owner_resource_type_rel_id": "detail_name",
                    "resource_prop_id": null,
                    "col_type": null,
                    "relation_resource_rel": null,
                    "relation_resource_column": null,
                    "OpView_Id": null,
                    "OpIcon_Id": null,
                    "OpView_Data_Source": null,
                    "show_tag": null,
                    "col_combined_attribute_list": null,
                    "view_id": null,
                    "column_label_html": "<hrs-input class='Data' type='text' id='detail_name' data-column_id='detail_name' data-id='detail_name' data-showname='资源名称' maxlength='255' data-holdfocus='False' data-unique='False'     ></hrs-input>",
                    "deco_prop": null,
                    "column_prop_remark": null,
                    "comb_res_prop_id": null,
                    "IsDetailed": false,
                    "resource_id": null,
                    "prop_group": null
                },
                {
                    "column_id": "resource_detail_sno",
                    "column_pid": null,
                    "column_sno": 7,
                    "column_source": "资源属性",
                    "column_rel_id": null,
                    "column_prop_id": "resource_detail_sno",
                    "column_prop_name": "序号",
                    "column_display_name": "序号",
                    "column_display_name_exp": null,
                    "data_use_type_id": "b5b1f033-90ca-d9b5-b2da-2a7e645f2b8b",
                    "data_base_type_id": "c76fb98e-3b17-bbb5-85e8-5ec248c8ae56",
                    "column_sort_priority": null,
                    "column_sort_order": null,
                    "owner_resource_type_rel_id": "resource_detail_sno",
                    "resource_prop_id": null,
                    "col_type": null,
                    "relation_resource_rel": null,
                    "relation_resource_column": null,
                    "OpView_Id": null,
                    "OpIcon_Id": null,
                    "OpView_Data_Source": null,
                    "show_tag": null,
                    "col_combined_attribute_list": null,
                    "view_id": null,
                    "column_label_html": "<hrs-input class='Data' type='number' id='resource_detail_sno' data-column_id='resource_detail_sno' data-id='resource_detail_sno' data-showname='序号' data-wheel='False' data-holdfocus='False' maxlength='18' data-precision='0' data-unique='False' data-thousandth='False'     ></hrs-input>",
                    "deco_prop": null,
                    "column_prop_remark": null,
                    "comb_res_prop_id": null,
                    "IsDetailed": false,
                    "resource_id": null,
                    "prop_group": null
                },
                {
                    "column_id": "resource_type_rel_id",
                    "column_pid": null,
                    "column_sno": 8,
                    "column_source": "资源属性",
                    "column_rel_id": null,
                    "column_prop_id": "resource_type_rel_id",
                    "column_prop_name": "关系ID",
                    "column_display_name": "关系ID",
                    "column_display_name_exp": null,
                    "data_use_type_id": "a2a4f88d-6205-030f-0866-1deb79f58dd5",
                    "data_base_type_id": "b4009c86-e597-099b-f74a-8442749747e5",
                    "column_sort_priority": null,
                    "column_sort_order": null,
                    "owner_resource_type_rel_id": "resource_type_rel_id",
                    "resource_prop_id": null,
                    "col_type": null,
                    "relation_resource_rel": null,
                    "relation_resource_column": null,
                    "OpView_Id": null,
                    "OpIcon_Id": null,
                    "OpView_Data_Source": null,
                    "show_tag": null,
                    "col_combined_attribute_list": null,
                    "view_id": null,
                    "column_label_html": "<hrs-input class='Data' type='text' id='resource_type_rel_id' data-column_id='resource_type_rel_id' data-id='resource_type_rel_id' data-showname='关系ID' maxlength='255' data-holdfocus='False' data-unique='False'     ></hrs-input>",
                    "deco_prop": null,
                    "column_prop_remark": null,
                    "comb_res_prop_id": null,
                    "IsDetailed": false,
                    "resource_id": null,
                    "prop_group": null
                }
            ],
            "resource_view_type": "界面视图",
            "is_show_detail_prop": false,
            "res_type_rel_list": null,
            "view_condition_list": null,
            "view_query_filter_list": null,
            "column_filter_position_list": null,
            "ViewShows": [
                {
                    "ViewShowId": "f0f03645-d804-4a04-a69d-5f1053ada298",
                    "ViewShowType": "zl-tree",
                    "ViewShowTypeId": null,
                    "ViewShowName": "目录树",
                    "ViewShowAdditives": [],
                    "isMasterShow": true,
                    "Prop": {
                        "名称列": "detail_name",
                        "图标列": "",
                        "主节点": "unique_id",
                        "上级节点": "parent_unique_id",
                        "是否默认显示根": true
                    },
                    "DefaultEditShape": "ef82ecc0-a2f5-c85c-59de-22c69f6c3931"
                }
            ],
            "is_show_deco_prop": false,
            "is_show_desc_prop": false,
            "is_discuss": false,
            "descProps": null,
            "authority_type": null,
            "view_column_icon_list": null,
            "Opers": null,
            "DetailedSource": null,
            "IsolatedStorage": null,
            "resource_category_id": null,
            "uds_code_id": null,
            "ResourceStorageType": null,
            "AftercombineMainResId": null,
            "AftercombineMainResUdsId": null,
            "IsAftercombineInheritMainDetail": null
        };


        let curNodeId = "";
        window.onload = async function () {

            await PlatformHelper.WaitPlatformLoad();

            //临时通过url参数隐藏状态栏
            const hideUrl = () => {
                let url = new URL(window.location.href);
                let hideStatus = url.searchParams.get("hide_status");
                if (hideStatus === "true") {
                    let contentTop = document.querySelector(".zl-content-box-top");
                    if (!contentTop) return;
                    contentTop.classList.add("zl-hide");
                    if (document.querySelector(".zl-content-side")) document.querySelector(".zl-content-side").classList.add("zl-hide");
                    if (document.querySelector(".zl-bar")) document.querySelector(".zl-bar").classList.add("zl-hide");
                    if (document.querySelector(".zl-header")) document.querySelector(".zl-header").classList.add("zl-hide");
                } else {
                }
            };
            hideUrl();

            const pageHelper = new PageHelper({
                NoRepeatedClick: true,
                UseDiscuss: true,
            });

            const circleTreeAsync = [];

            //配置树形数据读取
            let id = HrsApp.PageUrlPar.id;
            let ret;
            if (id) {
                circleTreeAsync.push((async () => {
                    ret = await asyncHrsGet(`/api/DirectoryTree/GetCircleTreeDataByDetailId?detailId=${id}`, "")
                })());
            }

            //配置依赖模块读取
            let modules = [
                "zl-header",//顶部页头
                "zl-bar",//左侧工具栏
                "zl-form",//单记录显示
                "zl-content-header",//页面区域头部
                "zl-teamtree",//左侧树形列表
                "zl-link",//联动配置组件
                "zl-resconfig",//展现配置
                "zl-discuss"
            ];

            if (window.HrsEnv?.Release) {
                modules = [
                    "zl-header",//顶部页头
                    "zl-form",//单记录显示
                    "zl-content-header",//页面区域头部
                    "zl-teamtree",//左侧树形列表
                ];
            }

            circleTreeAsync.push(ElementFactory.LoadCustomElement(modules));

            let isFirstLoad = false;
            //目录树节点点击事件

            const nodeClick = (nodeId, pageData, option) => {
                if (isFirstLoad) {
                    console.clear();
                    AbortXHR();
                }

                //节点id如果相同，则不处理
                if (curNodeId == nodeId) return;

                curNodeId = nodeId;

                if (nodeId !== "清空") isFirstLoad = true;
                if (window.define) delete define.amd;
                const newOption = Object.assign({
                    allowReadOnlaySwitchCircle: true
                }, option);
                pageHelper.LoadNodeContent(pageData, newOption);//.bind(pageHelper);
            };

            let zl_teamtree = document.getElementsByTagName("zl-teamtree")[0];
            //初始化目录树
            const initTree = async (opData) => {
                if (opData) {
                    let data = [];
                    if (Array.isArray(opData)) {
                        data.push(...opData);
                    } else {
                        data = [opData];
                    }
                    let view = defTreeView;
                    let opers = [];
                    let icons = [];
                    let structs = [];
                    zl_teamtree.Init({
                        data,
                        view,
                        opers,
                        icons,
                        structs,
                        nodeClick
                    });
                } else {
                    if (window.isLevelLoad == "True") {
                        let requestData = TeamApi.AsyncGetTeamTreeDataByUDS();
                        let { view, opers, icons, structs } = await requestData;
                        if (!view) return;

                        zl_teamtree.Init({
                            view,
                            opers,
                            icons,
                            structs,
                            nodeClick
                        });
                    } else {
                        let requestData = TeamApi.GetTeamTreeDataByUDS();
                        let { data, view, opers, icons, structs } = await requestData;
                        if (!view) return;

                        zl_teamtree.Init({
                            data,
                            view,
                            opers,
                            icons,
                            structs,
                            nodeClick
                        });
                    }

                    document.querySelector(".zl-content-side").classList.add("zl-tree-inited");
                }
            }

            //处理外部数据源请求地址
            if (ViewBag?.externalDataSources === true) {
                let ret = hrsGet(`/api/FormalResourceDetail/GetDynamicUnisourceAddress?unifyAccountId=${HrsSecurity.User().id}&udsCodeId=${ViewBag?.udsCodeId}`, "");
                if (ret.Success) {
                    let d = ret.Data;
                    ViewBag.outsideUdsCode = d.ExternalUdsCode;
                    ViewBag.outsideSource = d.UnisourceAddress;
                }
            }

            //加载页面所需元素和数据
            await Promise.all(circleTreeAsync);

            //判断是否需要隐藏左侧目录树
            if (id) {
                let { Data: { Data: pageData, Oper: opers, View, Structs, Icon, Msg } } = ret;
                if (Msg) {
                    layer.msg(Msg);
                }
                if (Array.isArray(pageData) && pageData.length == 1) {
                    pageData = pageData[0];
                    if (!pageData) throw new Error("当前页面信息获取失败!");
                    //修改页面标题
                    document.title = pageData["detail_name"];
                    $('.content-header-img-name-text').text(pageData["detail_name"]);
                    try {
                        let clickOper = opers?.find(m => m.IsDefaultOper);
                        //默认操作
                        if (!clickOper) {
                            await initTree();
                        } else {
                            if (document.querySelector(".zl-content-side")) document.querySelector(".zl-content-side").classList.add("zl-hide");
                            pageData.parent_unique_id = null;
                            await initTree(pageData);
                            OperationExec.Call(clickOper, zl_teamtree);
                        }
                    } catch (e) {
                        await initTree();
                    }
                } else if (Array.isArray(pageData) && pageData.length > 1) {
                    zl_teamtree.Init({
                        data: pageData,
                        view: View,
                        opers: opers,
                        icons: Icon,
                        structs: Structs,
                        nodeClick
                    });
                } else {
                    await initTree();
                }
            } else {
                await initTree();
            }

            document.querySelector(".function-dropdown").onclick = function (e) {
                e.stopPropagation();
                if (document.querySelector(".zl-content-side").classList.contains("zl-hide")) {
                    document.querySelector(".zl-content-side").classList.remove("zl-hide");

                    //如果已经初始化过了，就不再初始化
                    if (!document.querySelector(".zl-content-side").classList.contains("zl-tree-inited")) {
                        initTree();
                    }
                }
                else {
                    if (document.querySelector(".zl-content-side")) document.querySelector(".zl-content-side").classList.add("zl-hide");
                }
            }
            if (!window.HrsEnv?.Release) {
                let zl_bar = document.getElementsByTagName("zl-bar")[0];
                zl_bar.Init({
                    "ClickEvent": (link) => {
                        let urlcode = link.url;
                        if (!urlcode) {
                            layer.msg("页面链接不合法！");
                            return;
                        }
                        let openType = link.打开位置;
                        switch (openType) {
                            case "新页卡":
                                window.open(urlcode);
                                break;
                            default:
                                //调整为只能左侧边栏打开
                                sideLayer.open({
                                    title: link.detail_name,
                                    type: 2,
                                    content: urlcode,
                                    posType: SidePosType.documentLeft
                                });
                                break;
                        }
                    }
                });
            }
            else {
                document.getElementById("bar")?.remove();
            }

            pageHelper.Init();
        }
    }


}