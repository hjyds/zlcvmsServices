import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { DocApi, FileApi } from "/runtime/api/doctreeapi.js?v=[import-ver]";
import { DevMenuHelper } from "/runtime/utils/devmenuhelper.js?v=[import-ver]";
export class ZLDocTree extends zlHrsElement {

    static props = {
    }

    static links = {
        css: ["/runtime/module/zldoctree/zldoctree.css?v=[import-ver]"],
        js: [],
    }

    //显示字段
    #displayExpr = "";
    //唯一节点
    #idExpr = "";
    //上级节点字段
    #parentIdExpr = "";
    //图标字段
    #iconExpr = "";
    #nodeClick = null;

    //权限 M W R
    #power_state = null;

    #treeInstance = null;
    #docData;
    #initStatu;
    #docTypeList;
    #selectData = null;

    //todo:通用目录资源类型
    #treeDirResType = "f6e1649d-fe78-4c7b-8348-3fbcf4bcc2c5";
    //todo:通用目录视图
    #treeDirViewId = "907a2e34-468b-4bd7-b6b5-bc0b2b66b786";
    //todo:通用目录关系
    #treeDicrelationship = "d6eb2b60-ee8c-41b7-8e2b-c8346fec713d";
    //文档库资源类型ID
    #resTypeId;

    //文档显示字段
    #docDisNameId;
    //文档所属目录
    #docListId;

    constructor() {
        super();
    }

    // 初始化方法
    Init({ resource_type_id: resTypeId, power_state, nodeClick, docTypeList, nameChange }) {
        let _this = this;
        _this.#power_state = power_state;
        try {
            //控制首级操作
            if (_this.#power_state !== "R") {
                $(this.Container).find(".header-info-position").css("display", "block");
            }
            DocApi.DirResTypeId = _this.#treeDirResType;
            DocApi.DirViewId = _this.#treeDirViewId;
            DocApi.LeftRefId = "dff06f36-4f7f-4fc2-b74b-201a0daaf0ee";
            _this.#docTypeList = docTypeList;
            let docTreeData = [];
            this.nameChange = nameChange;
            //todo:通用目录显示名称
            _this.#displayExpr = "cf08b577-46ae-4ed2-a3b0-a2c0aad4795e";
            DocApi.DirDisplayNameId = _this.#displayExpr;
            //todo:通用目录上级节点
            _this.#parentIdExpr = "d97b8ee5-1675-48fd-b192-da29dfd8e81a";
            DocApi.DirParentId = _this.#parentIdExpr;
            _this.#iconExpr = "";
            _this.#idExpr = "resource_detail_id";
            _this.#docData = docTreeData;
            _this.#nodeClick = nodeClick;
            //文档目录公共属性ID
            let docListPropId = "b8d91b85-4d67-4d2b-994b-1d3a6c171e23";
            //文档名称公共属性ID
            let docDisNamePropId = "9c868ff1-7c12-0cdc-1490-86666d80841b";
            _this.#resTypeId = resTypeId;
            //获取通用目录
            let generalList = zlPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify({
                "resTypeId": _this.#treeDirResType,
                "viewId": _this.#treeDirViewId,
                "row": 0,
                "source": "资源类型",
                "matching": [{ "relId": _this.#treeDicrelationship, "compare": "=", "val": resTypeId }]
            }), "").Data;
            DocApi.DirDocListId = _this.#treeDicrelationship;
            //文档视图
            let docView = zlGet('/api/FormalResourceView/GetDetailResViewIsAllViewByResTypeId?resTypeId=' + resTypeId, "").Data;
            DocApi.DocResTypeId = resTypeId;
            //文档列表
            let docList = zlPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify({
                "resTypeId": resTypeId,
                "viewId": docView.view_id,
                "row": 0,
                "source": "资源类型",
                "matching": []
            }), "").Data;
            DocApi.DocViewId = docView.view_id;
            //文档所属目录
            _this.#docListId = docView.view_columns.find(item => item.column_prop_id == docListPropId).owner_resource_type_rel_id;
            DocApi.DocListId = _this.#docListId;
            //文档显示名称
            _this.#docDisNameId = docView.view_columns.find(item => item.column_prop_id == docDisNamePropId).owner_resource_type_rel_id;
            DocApi.DocDisplayNameId = _this.#docDisNameId;
            for (var i = 0; i < generalList.length; i++) {
                let d = generalList[i];
                docTreeData.push(d);
                let docs = docList.filter(item => {
                    return item[_this.#docListId] == d.resource_detail_id;
                });
                for (var j = 0; j < docs.length; j++) {
                    let doc = docs[j];
                    docTreeData.push(_this.#DocumentDataConversion(doc, d.resource_detail_id));
                }
            }
            //没有目录的文档
            let docs = docList.filter(item => {
                return item[_this.#docListId] == null;
            });
            docTreeData.push(...docs.map(doc => {
                return _this.#DocumentDataConversion(doc);
            }));
            let columns = [{
                dataField: _this.#displayExpr,
                caption: '',
                width: 218,
                cellTemplate(container, options) {
                    let { data } = options;
                    let svg = "";
                    if (data.docData) {
                        if (Array.isArray(data.docData.files) && data.docData.files.length > 0) {
                            let file = data.docData.files[0];
                            let fileType = _this.#docTypeList.find(item => item.resource_detail_id == file.file_type_id);
                            if (fileType) {
                                svg = fileType["ac3d214d-cf23-4291-9784-eef92a414fbb"];
                            }
                        }
                    } else {
                        //目录
                        svg = '<svg t="1743067641311" class="icon icon-fill-none" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="12901" width="16" height="16" xmlns:xlink="http://www.w3.org/1999/xlink"><path d="M0 128a51.2 51.2 0 0 1 51.2-51.2h350.24a51.2 51.2 0 0 1 47.0592 31.0336L473.6 166.4h499.2a51.2 51.2 0 0 1 51.2 51.2v537.6a51.2 51.2 0 0 1-51.2 51.2H51.2a51.2 51.2 0 0 1-51.2-51.2V128z" fill="#FFA000" p-id="12902"></path><path d="M89.6 249.6m51.2 0l742.4 0q51.2 0 51.2 51.2l0 460.8q0 51.2-51.2 51.2l-742.4 0q-51.2 0-51.2-51.2l0-460.8q0-51.2 51.2-51.2Z" fill="#FFFFFF" p-id="12903"></path><path d="M0 332.8m51.2 0l921.6 0q51.2 0 51.2 51.2l0 512q0 51.2-51.2 51.2l-921.6 0q-51.2 0-51.2-51.2l0-512q0-51.2 51.2-51.2Z" fill="#FFCA28" p-id="12904"></path></svg>';
                    }
                    container.html(`<div class="doc-tree-svg">${svg}${data[_this.#displayExpr]}</div>`);
                }
            }];

            let btns = [];

            if (_this.#power_state !== "R") {
                btns.push({
                    icon: '<svg t="1743150990089" class="icon doc-tree-tools" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="5693" width="16" height="16"><path d="M543.978319 543.978319l352.427678 0c17.665335 0 31.975249-14.312984 31.975249-31.978319 0-17.665335-14.308891-31.978319-31.975249-31.978319L543.978319 480.021681l0-352.426655c0-17.665335-14.312984-31.975249-31.978319-31.975249-17.665335 0-31.978319 14.308891-31.978319 31.975249l0 352.426655-352.426655 0c-17.665335 0-31.975249 14.310937-31.975249 31.976272 0 8.833179 3.577478 16.829294 9.363252 22.615067 5.785773 5.785773 13.778818 9.365298 22.611997 9.365298l352.426655 0 0 352.426655c0 8.833179 3.578502 16.826224 9.364275 22.611997s13.781888 9.363252 22.615067 9.363252c17.665335 0 31.977295-14.308891 31.977295-31.975249L543.978319 543.978319z" fill="currentColor" p-id="5694"></path></svg>',
                    hint: "新增",
                    visible: function (e) {
                        return e.row.data.docData === undefined;
                    },
                    onClick: function (e) {
                        //判断是否为自己创建的文档
                        $("#BindAddContextMenu4Temp").dxContextMenu({
                            position: {
                                my: 'top left',//菜单的那个位置覆盖 四个角落 类似于大调
                                at: "bottom left",//菜单的内部的那个方向 类似于微调
                                offset: "-10 10",//左 上 偏移 微微调
                                of: e.event.target
                            }
                        });
                        $("#BindAddContextMenu4Temp").dxContextMenu("show");
                    }
                });
            }

            btns.push({
                icon: '<svg t="1743065084609" class="icon doc-tree-tools" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2630" width="16" height="16"><path d="M512 298.6496a85.3504 85.3504 0 1 0 0-170.6496 85.3504 85.3504 0 0 0 0 170.6496z" fill="currentColor" p-id="2631"></path><path d="M512 512m-85.3504 0a85.3504 85.3504 0 1 0 170.7008 0 85.3504 85.3504 0 1 0-170.7008 0Z" fill="currentColor" p-id="2632"></path><path d="M512 896a85.3504 85.3504 0 1 0 0-170.7008 85.3504 85.3504 0 0 0 0 170.7008z" fill="currentColor" p-id="2633"></path></svg>',
                hint: "更多",
                visible: function (e) {
                    let isVisible = false;
                    let row = e.row.data;
                    if (row.docData) {
                        row = row.docData;
                    }
                    if (row.is_edit) {
                        isVisible = true;
                    }
                    else {
                        isVisible = false;
                    }
                    return isVisible;
                },
                onClick: function (e) {
                    //判断是否为自己创建的文档
                    $("#MoreContextMenu4Temp").dxContextMenu({
                        position: {
                            my: 'top left',//菜单的那个位置覆盖 四个角落 类似于大调
                            at: "bottom left",//菜单的内部的那个方向 类似于微调
                            offset: "-10 10",//左 上 偏移 微微调
                            of: e.event.target
                        }
                    });
                    $("#MoreContextMenu4Temp").dxContextMenu("show");
                }
            });


            const moreWidth = 25 * btns.length;
            if (btns.length > 0) {
                columns.push({
                    type: 'buttons',
                    cssClass: 'text-right',
                    width: moreWidth,
                    buttons: btns
                });
            }
            //设置宽度
            columns[0].width = 298 - moreWidth;

            //先初始化树
            if (!this.#treeInstance) {
                this.#treeInstance = $(this.Container).find(".docTree").dxTreeList({
                    dataSource: [],
                    keyExpr: _this.#idExpr,
                    parentIdExpr: _this.#parentIdExpr,
                    focusedRowEnabled: true,
                    autoExpandAll: false,//自动展开全部
                    columns: columns,
                    selection: {
                        mode: "none"
                    },
                    expandedRowKeys: [1],
                    showRowLines: true,
                    showBorders: true,
                    columnAutoWidth: true,
                    // onRowClick: function (e) {
                    //     let { data } = e;
                    //     _this.#ClickRowData(data);
                    // },
                    onFocusedRowChanged: function (e) {
                        let rowData = e.row;
                        let row;
                        if (rowData) {
                            row = rowData.data;
                        }
                        _this.#ClickRowData(row);
                    }
                }).dxTreeList("instance");
                _this.#BindMoreContextMenu4Temp();
                _this.#BindAddContextMenu4Temp();
                _this.#BindAllContextMenu4Temp();
            }

            if (Array.isArray(docTreeData) && docTreeData.length == 0) {

                return;
            }

            if (this.#treeInstance) {
                // 选中效果调整（写入数据，可以减少渲染）
                let docid = new URLSearchParams(location.search).get("fid");
                if (docid) {
                    //实现默认选中效果
                    this.#treeInstance.option("focusedRowKey", docid); // 假设docid是数字类型
                }
                _this.#treeInstance.option("dataSource", docTreeData);
                let teamNode = docTreeData.filter((item) => !item[_this.#parentIdExpr]);
                _this.#treeInstance.option("expandedRowKeys", teamNode.map(item => {
                    return item[_this.#idExpr];
                }));
            }

            // 初始化时更新按钮状态
            this.UpdateBtnStatus();
        } catch (e) {
            zlHint.ShowError("文档树初始化失败！", e);
        }
    }

    /**
     * 文档数据转化
     * @param {any} doc
     */
    #DocumentDataConversion(doc, topId = null) {
        let _this = this;
        let obj = {};
        obj[_this.#idExpr] = doc.resource_detail_id;
        obj[_this.#displayExpr] = doc[_this.#docDisNameId];
        obj[_this.#parentIdExpr] = topId || doc[_this.#docListId];
        obj["docData"] = doc;
        return obj;
    }

    #BindMoreContextMenu4Temp() {
        this.Container.appendChild(document.createElement("div")).id = "MoreContextMenu4Temp";
        let { operMenu } = this.#getMenus();
        operMenu.splice(1, 0, { text: '-' });
        DevMenuHelper.DevBindContextMenu("#MoreContextMenu4Temp", operMenu, null, 150, '');
    }

    #BindAddContextMenu4Temp() {
        this.Container.appendChild(document.createElement("div")).id = "BindAddContextMenu4Temp";
        let { addMenu } = this.#getMenus();
        DevMenuHelper.DevBindContextMenu("#BindAddContextMenu4Temp", addMenu, null, 150, '');
    }

    #BindAllContextMenu4Temp() {
        let _this = this;
        this.Container.appendChild(document.createElement("div")).id = "BindAllContextMenu4Temp";
        let { operMenu, addMenu } = this.#getMenus();
        let menuItems = [];
        if (this.#power_state !== "R") {
            addMenu.forEach(meun => {
                meun.showing = function (itemData, e, sharedData) {
                    let selectData = _this.#selectData;
                    if (selectData.docData) {
                        selectData = selectData.docData;
                    }
                    if (selectData && selectData.resource_type_id !== "f6e1649d-fe78-4c7b-8348-3fbcf4bcc2c5") {
                        itemData.visible = false;
                    } else {
                        itemData.visible = true;
                    }
                }
            })
            menuItems.push(...addMenu);
        }
        menuItems.push(...operMenu);
        DevMenuHelper.DevBindContextMenu("#BindAllContextMenu4Temp", menuItems, $(this.Container).find(".docTree"), 150, 'dxcontextmenu');
    }

    #getMenus() {
        let _this = this;
        const operMenu = [{
            text: "Rename",
            caption: "重命名",
            src: "/imags/修改.png",
            width: "20px",
            height: "20px",
            command: function (e) {
                let selected = _this.#selectData;
                if (!selected) {
                    layer.msg('请先选择一条数据');
                    return;
                }
                _this.TreeItemRename(selected)
            },
            showing: function (itemData, e, sharedData) {
                itemData.disabled = true;

                let selected = _this.#selectData;
                if (!selected) {
                    return;
                }
                itemData.disabled = false;
            }
        },
        {
            text: "TreeItemDelete",
            caption: "删除",
            src: "/imags/删除.png",
            width: "20px",
            height: "20px",
            command: function (e) {
                let selected = _this.#selectData;
                if (!selected) {
                    layer.msg('请先选择一条数据');
                    return;
                }
                _this.TreeItemDelete(selected)
            },
            showing: function (itemData, e, sharedData) {
                itemData.disabled = true;
                let selected = _this.#selectData;
                if (!selected) {
                    return;
                }
                itemData.disabled = false;
            }
        }];

        const addMenu = [{
            text: "AddCkeditor",
            caption: "新建富文本",
            template: function (item, index, e) {
                e.html(`<div><svg t="1743055129414" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="13815" width="16" height="16"><path d="M636.8 0.96L928 287.36V1024H96V0.96h540.8zM732.672 727.68H317.632a30.016 30.016 0 0 0-29.632 30.272c0 16.768 13.248 30.336 29.632 30.336h414.976a30.016 30.016 0 0 0 29.696-30.336 30.016 30.016 0 0 0-29.696-30.272zM501.632 349.12h-225.92a26.368 26.368 0 0 0-26.112 26.624c0 14.72 11.648 26.688 26.048 26.688l78.272 0.128v239.872c0 14.72 11.648 26.688 26.048 26.688a26.368 26.368 0 0 0 26.048-26.688V402.56l95.616-0.128a26.368 26.368 0 0 0 26.112-26.688 26.368 26.368 0 0 0-26.112-26.624z m231.04 216.96H515.2a29.504 29.504 0 0 0-25.664 15.104 30.912 30.912 0 0 0 0 30.336 29.504 29.504 0 0 0 25.6 15.168h217.408c10.624 0 20.416-5.76 25.728-15.168a30.912 30.912 0 0 0 0-30.336 29.504 29.504 0 0 0-25.728-15.168z m0-161.728H594.24a29.504 29.504 0 0 0-25.664 15.168 30.912 30.912 0 0 0 0 30.336 29.504 29.504 0 0 0 25.664 15.168h138.304c10.624 0 20.416-5.76 25.664-15.168a30.912 30.912 0 0 0 0-30.336 29.504 29.504 0 0 0-25.6-15.168z" fill="#8067F3" p-id="13816"></path><path d="M636.992 0l290.688 286.528H636.992z" fill="#FFFFFF" p-id="13817"></path></svg>
                <span class="menuCaption" style="padding-left:2px;">${item.caption}</span>
                </div>`);
            },
            width: "20px",
            height: "20px",
            command: function (e) {
                let selected = _this.#selectData;
                _this.CreateFile("ckdoc");
            }
        },
        {
            text: "AddWord",
            caption: "新建Word",
            template: function (item, index, e) {
                e.html(`<div><svg t="1743055062515" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="11044" width="16" height="16"><path d="M981.333333 276.053333V981.333333a42.666667 42.666667 0 0 1-42.666666 42.666667H85.333333a42.666667 42.666667 0 0 1-42.666666-42.666667V42.666667a42.666667 42.666667 0 0 1 42.666666-42.666667h619.946667z" fill="#4C98FC" p-id="11045"></path><path d="M705.28 233.386667V0L981.333333 276.053333H747.946667a42.666667 42.666667 0 0 1-42.666667-42.666666z" fill="#A5D1FD" p-id="11046"></path><path d="M281.813333 821.333333m0-26.666666l0-330.666667q0-26.666667 26.666667-26.666667l0 0q26.666667 0 26.666667 26.666667l0 330.666667q0 26.666667-26.666667 26.666666l0 0q-26.666667 0-26.666667-26.666666Z" fill="#FFFFFF" p-id="11047"></path><path d="M270.714615 794.58437m18.85618-18.856181l203.646753-203.646753q18.856181-18.856181 37.712362 0l0 0q18.856181 18.856181 0 37.712362l-203.646753 203.646753q-18.856181 18.856181-37.712362 0l0 0q-18.856181-18.856181 0-37.712362Z" fill="#FFFFFF" p-id="11048"></path><path d="M511.989199 553.286667m18.856181 18.856181l203.646753 203.646753q18.856181 18.856181 0 37.712362l0 0q-18.856181 18.856181-37.712362 0l-203.646753-203.646753q-18.856181-18.856181 0-37.712362l0 0q18.856181-18.856181 37.712362 0Z" fill="#FFFFFF" p-id="11049"></path><path d="M688.853333 821.333333m0-26.666666l0-330.666667q0-26.666667 26.666667-26.666667l0 0q26.666667 0 26.666667 26.666667l0 330.666667q0 26.666667-26.666667 26.666666l0 0q-26.666667 0-26.666667-26.666666Z" fill="#FFFFFF" p-id="11050"></path></svg>
                <span class="menuCaption" style="padding-left:2px;">${item.caption}</span>
                </div>`);
            },
            width: "20px",
            height: "20px",
            command: function (e) {
                let selected = _this.#selectData;
                _this.CreateFile("docx");
            }
        },
        {
            text: "AddExcel",
            caption: "新建Excel",
            template: function (item, index, e) {
                e.html(`<div><svg t="1743054978748" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="5449" width="16" height="16"><path d="M100.5056 0C80.7936 0 61.5936 19.456 61.5936 38.4v947.2c0 19.456 19.712 38.4 38.912 38.4h817.8688c19.72224 0 38.912-19.456 38.912-38.4V224.256L730.5216 0.512H100.5056V0z" fill="#62C322" p-id="5450"></path><path d="M736.22528 0v179.2c0 19.456 19.712 38.4 38.912 38.4h182.15936L736.21504 0z" fill="#A0DD78" p-id="5451"></path><path d="M356.864 430.08h68.096l89.088 132.096L603.136 430.08h68.096l-123.904 176.64L679.936 795.648h-68.096L514.048 650.752 416.256 795.648H348.16l131.584-188.928z" fill="#FFFFFF" p-id="5452"></path></svg>
                <span class="menuCaption" style="padding-left:2px;">${item.caption}</span>
                </div>`);
            },
            width: "20px",
            height: "20px",
            command: function (e) {
                let selected = _this.#selectData;
                _this.CreateFile("xlsx");
            }
        },
        {
            text: "AddPPT",
            caption: "新建PPT",
            src: "/imags/删除.png",
            width: "20px",
            height: "20px",
            template: function (item, index, e) {
                e.html(`<div><svg t="1743063749548" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="3635" width="16" height="16" xmlns:xlink="http://www.w3.org/1999/xlink"><path d="M967.111111 281.6V910.222222c0 62.577778-51.2 113.777778-113.777778 113.777778H170.666667c-62.577778 0-113.777778-51.2-113.777778-113.777778V113.777778c0-62.577778 51.2-113.777778 113.777778-113.777778h514.844444L967.111111 281.6z" fill="#F16C41" p-id="3636"></path><path d="M685.511111 224.711111V0L967.111111 281.6H742.4c-31.288889 0-56.888889-25.6-56.888889-56.888889" fill="#CD4B29" p-id="3637"></path><path d="M525.880889 648.135111a88.32 88.32 0 0 1-68.750222-32.995555 87.04 87.04 0 0 1-19.626667-55.381334c0-21.048889 7.253333-40.248889 19.626667-55.381333a88.234667 88.234667 0 0 1 68.750222-32.995556 88.490667 88.490667 0 0 1 88.376889 88.376889 88.519111 88.519111 0 0 1-88.376889 88.376889m0-235.690667c-24.945778 0-48.327111 6.087111-68.750222 17.294223a143.075556 143.075556 0 0 0-58.88 56.945777v146.119112a143.132444 143.132444 0 0 0 58.88 56.974222c20.423111 11.178667 43.804444 17.265778 68.750222 17.265778a147.342222 147.342222 0 0 0 147.285333-147.285334 147.342222 147.342222 0 0 0-147.285333-147.342222" fill="#FFFFFF" p-id="3638"></path><path d="M398.222222 824.888889h58.908445V412.444444H398.222222z" fill="#FFFFFF" p-id="3639"></path></svg>
                <span class="menuCaption" style="padding-left:2px;">${item.caption}</span>
                </div>`);
            },
            command: function (e) {
                let selected = _this.#selectData;
                _this.CreateFile("pptx");
            }
        },
        {
            text: "AddMind",
            caption: "新建思维导图",
            src: "/imags/删除.png",
            width: "20px",
            height: "20px",
            template: function (item, index, e) {
                e.html(`<div><svg t="1743047332819" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="10202" width="16" height="16"><path d="M134.144151 0.00041a49.27486 49.27486 0 0 0-35.921905 15.359993C88.883369 24.986 83.353771 37.724555 82.821292 51.200389v921.599631c0 13.557755 5.570558 26.542069 15.400954 35.839986 9.461756 9.707516 22.405111 15.237114 35.921905 15.359994h752.434899c13.598715 0.04096 26.583029-5.488638 35.921906-15.359994 9.707516-9.379836 15.278074-22.282231 15.400954-35.839986V290.160934L647.167946 0.00041H134.144151z" fill="#FF1B4D" p-id="10203"></path><path d="M937.90191 293.806372h-240.517024a53.084139 53.084139 0 0 1-51.52766-51.855339V0.00041l292.044684 293.805962z" fill="#FFBBC0" p-id="10204"></path><path d="M258.007142 389.120254h180.551607s9.625596 121.487311 95.150042 140.656584c21.094392 6.143998 43.704303 4.341758 63.528935-5.242878a87.777245 87.777245 0 0 0 20.193272-74.46525c0-2.785279 6.635517-1.679359 6.635517-1.67936h137.215945s15.032314 83.804126-42.762223 100.18812c-21.708791 6.553597-44.195822 10.280956-66.846693 11.182076a18.472953 18.472953 0 0 0-18.513912 8.970236s-4.833278 7.987197 13.885434 16.957433c22.773751 10.813436 128.163789 67.256293 142.049223 165.887934 0 4.628478 2.047999 20.684792 2.047999 20.684792h-182.271927s9.297916-47.718381-40.345584-106.741718a160.890816 160.890816 0 0 0-112.803794-51.199979c-15.933434 0-80.936928 16.015354-81.633248 82.903007v11.550715H225.976434s-13.516795-80.486368 86.835166-109.567956c52.019179-14.704634 103.833558-18.636793 104.611798-29.409268 1.474559-25.14943-86.466525-41.369583-127.016909-96.501722a162.365375 162.365375 0 0 1-32.440307-83.967966V389.120254z" fill="#FFFFFF" p-id="10205"></path></svg>
                <span class="menuCaption" style="padding-left:2px;">${item.caption}</span>
                </div>`);
            },
            command: function (e) {
                let selected = _this.#selectData;
                _this.CreateFile("zskmd");
            }
        },
        {
            text: "AddFlow",
            caption: "新建流程图",
            src: "/imags/删除.png",
            width: "20px",
            height: "20px",
            template: function (item, index, e) {
                e.html(`<div><svg t="1649660667250" class="icon icon-fill-none" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="1803" xmlns:xlink="http://www.w3.org/1999/xlink" width="16" height="16"><defs><style type="text/css"></style></defs><path d="M983.964 953.145 846.307 953.145c-21.721 0-39.33-17.575-39.33-39.249L806.977 796.141c0-21.677 17.609-39.249 39.33-39.249l39.33 0L885.637 580.263c0-21.679-17.607-39.251-39.33-39.251L531.664 541.012l0 215.88 39.332 0c21.721 0 39.33 17.572 39.33 39.249l0 117.756c0 21.674-17.609 39.249-39.33 39.249L433.34 953.146c-21.723 0-39.33-17.575-39.33-39.249L394.01 796.141c0-21.677 17.607-39.249 39.33-39.249l39.33 0 0-215.88L177.693 541.012c-21.721 0-39.33 17.572-39.33 39.251l0 176.629 39.33 0c21.721 0 39.33 17.572 39.33 39.249l0 117.756c0 21.674-17.609 39.249-39.33 39.249L40.036 953.146c-21.721 0-39.33-17.575-39.33-39.249L0.706 796.141c0-21.677 17.609-39.249 39.33-39.249l39.33 0L79.366 560.636c0-43.355 35.219-78.502 78.663-78.502L472.67 482.134 472.67 266.257l-39.33 0c-21.723 0-39.33-17.575-39.33-39.253L394.01 109.252c0-21.679 17.607-39.251 39.33-39.251l137.657 0c21.721 0 39.33 17.572 39.33 39.251l0 117.751c0 21.679-17.609 39.253-39.33 39.253l-39.332 0 0 215.878 334.309 0c43.441 0 78.66 35.147 78.66 78.502l0 196.255 39.33 0c21.721 0 39.33 17.572 39.33 39.249l0 117.756C1023.294 935.571 1005.684 953.145 983.964 953.145z" p-id="1804" fill="#1296db"></path></svg>
                <span class="menuCaption" style="padding-left:2px;">${item.caption}</span>
                </div>`);
            },
            command: function (e) {
                let selected = _this.#selectData;
                _this.CreateFile("zskmd");
            }
        },
        {
            text: "UnLoadFile",
            caption: "上传文件",
            template: function (item, index, e) {
                e.html(`<div><svg t="1743047441368" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="19248" width="16" height="16"><path d="M969.130667 950.869333A73.344 73.344 0 0 1 896 1024h-768a73.344 73.344 0 0 1-73.130667-73.173333V73.130667A73.344 73.344 0 0 1 127.957333 0h585.173334l256 256z" fill="#427EE5" p-id="19249"></path><path d="M782.464 261.248a74.837333 74.837333 0 0 1-74.666667-74.666667V0l261.248 261.248z" fill="#B3CBF5" p-id="19250"></path><path d="M661.248 417.109333l-52.266667 192.213334-67.2-192.213334h-59.733333l-67.2 192.213334-52.266667-192.213334H293.546667l84.010666 298.666667h67.072l67.285334-194.176 69.034666 194.090667h67.2l83.84-298.666667z" fill="#427EE5" p-id="19251"></path><path d="M344.832 589.098667h90.282667v109.738666a48.981333 48.981333 0 0 0 48.938666 48.938667h56.149334a48.938667 48.938667 0 0 0 48.853333-48.938667v-109.738666h89.813333a28.885333 28.885333 0 0 0 21.546667-48.085334l-167.850667-167.850666a28.8 28.8 0 0 0-42.666666 1.962666l-161.322667 161.237334a28.928 28.928 0 0 0 16.085333 52.821333z" fill="#FFFFFF" p-id="19252"></path></svg>
                <span class="menuCaption" style="padding-left:2px;">${item.caption}</span>
                </div>`);
            },
            width: "20px",
            height: "20px",
            command: function (e) {
                let selected = _this.#selectData;
                _this.UploadFile()
            }
        },
        {
            text: "AddFiles",
            caption: "新建目录",
            template: function (item, index, e) {
                e.html(`<div><svg t="1743067641311" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="12901" width="16" height="16" xmlns:xlink="http://www.w3.org/1999/xlink"><path d="M0 128a51.2 51.2 0 0 1 51.2-51.2h350.24a51.2 51.2 0 0 1 47.0592 31.0336L473.6 166.4h499.2a51.2 51.2 0 0 1 51.2 51.2v537.6a51.2 51.2 0 0 1-51.2 51.2H51.2a51.2 51.2 0 0 1-51.2-51.2V128z" fill="#FFA000" p-id="12902"></path><path d="M89.6 249.6m51.2 0l742.4 0q51.2 0 51.2 51.2l0 460.8q0 51.2-51.2 51.2l-742.4 0q-51.2 0-51.2-51.2l0-460.8q0-51.2 51.2-51.2Z" fill="#FFFFFF" p-id="12903"></path><path d="M0 332.8m51.2 0l921.6 0q51.2 0 51.2 51.2l0 512q0 51.2-51.2 51.2l-921.6 0q-51.2 0-51.2-51.2l0-512q0-51.2 51.2-51.2Z" fill="#FFCA28" p-id="12904"></path></svg>
                <span class="menuCaption" style="padding-left:2px;">${item.caption}</span>
                </div>`);
            },
            width: "20px",
            height: "20px",
            command: function (e) {
                let selected = _this.#selectData;
                _this.AddDocCatalogue();
            }
        }];
        return { operMenu, addMenu };
    }


    UnLoadDoc(docInfo) {
        let { docData: { files } } = docInfo;
        if (!files || files.length == 0) {
            zlHint.ShowWaring("未找到文件！")
            return;
        }
        let { id, file_path, file_name } = files[0];
        let filePathInfo = FileApi.GetFilePath(id, file_path);
        if (filePathInfo.isExists === false) {
            zlHint.ShowWaring("未找到文件！")
            return;
        }
        let filePath = filePathInfo.file;
        let aLink = document.createElement('a');
        aLink.href = filePath;
        aLink.download = file_name;
        aLink.click();
        aLink.remove();
    }

    /**
     * 删除数据
     * @param {*} row 
     */
    TreeItemDelete(row) {
        //询问是否删除
        layer.confirm(`确定要删除数据【${row[this.#displayExpr]}】吗？`, {
            btn: ['确定', '取消'], //按钮
            title: '提示'
        }, (index) => {
            // 确认删除
            const resourceDetailId = row.resource_detail_id;
            if (!resourceDetailId) {
                layer.msg('无效的删除对象');
                return;
            }

            // 调用API删除数据
            const result = DocApi.DeleteDocCatalogue(row);
            if (result) {
                // 从树中删除数据
                this.DeleteByKey(resourceDetailId);
                this.#ClickRowData(null);
                layer.msg('删除成功');
            }
            layer.close(index);
        });
    }


    /**
     * 重命名数据
     * @param {*} row 
     */
    TreeItemRename(row) {
        layer.prompt({
            title: '请输入新名称',
            formType: 0,
            value: row[this.#displayExpr], // 默认显示当前名称
            maxLength: 50, // 增加长度限制
        }, (value, index) => {
            if (!value) {
                layer.msg("名称不能为空");
                return;
            }

            // 验证名称是否包含非法字符
            const invalidChars = /[\\/:*?"<>|]/;
            if (invalidChars.test(value)) {
                layer.alert("名称不能包含下列任何字符：\\ / : * ? \" < > |");
                return;
            }

            let updatePara;
            if (row.docData) {
                updatePara = row.docData;
                updatePara[this.#docDisNameId] = value;
                row[this.#displayExpr] = value;
                row.docData[this.#docDisNameId] = value
                if (Array.isArray(row.docData.files) && row.docData.files.length > 0) {
                    row.docData.files[0].file_name = value;
                }
            }
            else {
                updatePara = { ...row }
                updatePara[this.#displayExpr] = value;
                row[this.#displayExpr] = value;
            }

            // 调用API更新名称
            const result = DocApi.UpdateName(updatePara);
            if (result) {
                this.UpdateByKey({
                    key: row.resource_detail_id,
                    data: row
                });
                typeof this.nameChange === "function" && this.nameChange(row);
                layer.close(index);
                layer.msg('重命名成功');
            }
        });
    }

    AllData() {
        return this.#treeInstance.option("dataSource");
    }

    IsAppend(resID) {
        let allData = this.AllData();
        return allData.findIndex(a => a[this.#idExpr] === resID) === -1;
    }

    CurrentLineDetail() {
        return this.#selectData;
    }

    /**
     * 根据key定位选中行
     * @param {any} mainDeatil 
     */
    SelectItemByKey(key) {
        let treeInstance = this.#treeInstance;
        return treeInstance.expandRow(key)
            .then(() => {
                treeInstance.unselectAll();
                treeInstance.selectItem(key);
                let allData = treeInstance.option("dataSource");
                let selectItems = allData.filter(a => a[this.#idExpr] === key);
                if (selectItems.length > 0) {
                    this.#ClickRowData(selectItems[0]);
                }
            });
    }

    /**
   * 插入一行数据到列表
   * @param {any} mainDeatil 待插入的数据
   */
    AppendData(data) {
        let ds = this.#treeInstance.getDataSource(); // 获取数据源
        ds.store().insert(data);
        ds.reload();
        let key = data[this.#parentIdExpr]
        // 展开后选中后，加载页面部件
        this.#treeInstance.expandRow(key)
            .then(() => {
                this.#treeInstance.option('focusedRowKey', data[this.#idExpr]);
                //this.#ClickRowData(data);
            });
    }

    /**
     * 通过唯一键更新数据
     * @param {*} para {key:唯一键,data:新的数据}
     */
    UpdateByKey(para) {
        let { data: detailData, key } = para;
        if (!detailData) return;

        // 获取数据源
        let allData = this.#treeInstance.option('dataSource');

        // 查找需要更新的数据项
        let curData = allData.find(a => a[this.#idExpr] === key);
        if (!curData) return false;

        // 使用Object.assign合并数据，确保所有属性都被正确更新
        Object.assign(curData, detailData);

        // 更新TreeList的数据源
        this.#treeInstance.option('dataSource', allData);

        // 如果需要刷新指定行，可以使用repaintRows
        let rowIndex = this.#treeInstance.getRowIndexByKey(key);
        if (rowIndex >= 0) {
            this.#treeInstance.repaintRows([rowIndex]);
        }

        // 如果当前选中的是被更新的行，更新选中数据
        if (this.#selectData && this.#selectData[this.#idExpr] === key) {
            this.#selectData = curData;
        }

        return true;
    }

    /**
    * 删除数据
    * @param {*} key 要删除的数据的唯一标识
    * @returns 
    */
    DeleteByKey(key) {
        if (!key) return;
        let ds = this.#treeInstance.getDataSource(); // 获取数据源

        // 获取所有数据项
        let allData = this.#treeInstance.option('dataSource');

        // 找到要删除项的索引
        let index = allData.findIndex(item => item[this.#idExpr] === key);
        if (index === -1) return false;

        // 删除该项
        allData.splice(index, 1);

        // 找出所有以该节点为父节点的子节点
        let childItems = allData.filter(item => item[this.#parentIdExpr] === key);

        // 递归删除所有子节点
        childItems.forEach(child => {
            this.DeleteByKey(child[this.#idExpr]);
        });

        // 重新设置数据源并刷新
        this.#treeInstance.option('dataSource', allData);

        // 如果当前选中节点是被删除节点，清空选中状态
        if (this.#selectData && this.#selectData[this.#idExpr] === key) {
            this.#selectData = null;
        }

        return true;
    }

    /**
     * 获取当前行明细Id
      */
    CurrentLineDetailId() {
        let selected = this.#treeInstance.getSelectedNodeKeys();
        return selected.length > 0 ? selected[0] : null;
    }

    /**
     * 更新按钮状态
     */
    UpdateBtnStatus() {
        return;
        const selected = this.#selectData;
        const createFileButtons = this.Container.querySelectorAll('.createFile');
        const uploadFileButton = this.Container.querySelector('.uploadFile');
        const addDocCatalogueButton = this.Container.querySelector('.addDocCatalogue');

        //没选中情况
        if (!selected) {
            // 没选中情况：全部不禁用
            createFileButtons.forEach(btn => {
                btn.classList.remove('disabled');
                btn.style.opacity = '1';
                btn.style.pointerEvents = 'auto';
            });

            uploadFileButton.classList.remove('disabled');
            uploadFileButton.style.opacity = '1';
            uploadFileButton.style.pointerEvents = 'auto';

            addDocCatalogueButton.classList.remove('disabled');
            addDocCatalogueButton.style.opacity = '1';
            addDocCatalogueButton.style.pointerEvents = 'auto';
        }
        //文件类型
        else if (selected.docData) {
            // 文件类型：全部禁用
            createFileButtons.forEach(btn => {
                btn.classList.add('disabled');
                btn.style.opacity = '0.5';
                btn.style.pointerEvents = 'none';
            });

            uploadFileButton.classList.add('disabled');
            uploadFileButton.style.opacity = '0.5';
            uploadFileButton.style.pointerEvents = 'none';

            addDocCatalogueButton.classList.add('disabled');
            addDocCatalogueButton.style.opacity = '0.5';
            addDocCatalogueButton.style.pointerEvents = 'none';
        }
        //文件夹类型
        else {
            // 文件夹类型：全部不禁用
            createFileButtons.forEach(btn => {
                btn.classList.remove('disabled');
                btn.style.opacity = '1';
                btn.style.pointerEvents = 'auto';
            });

            uploadFileButton.classList.remove('disabled');
            uploadFileButton.style.opacity = '1';
            uploadFileButton.style.pointerEvents = 'auto';

            addDocCatalogueButton.classList.remove('disabled');
            addDocCatalogueButton.style.opacity = '1';
            addDocCatalogueButton.style.pointerEvents = 'auto';
        }
    }

    Render(event) {
        super.Render(event);
        if (this.isRender) {
            //已经进行了渲染，则判断是否属性发生了更改
            if (event.isPropMatch("xxx")) {
                //属性改变对应的处理...
            }

            return;

        }
        this.Container.innerHTML = `<div class="zl-document-container">
            <div class="zl-document-header">
                <div class="header-info-position dropdown" style="display:none;">
                  <div class="dropdown-toggle" role="button" data-toggle="dropdown" aria-expanded="false">
                    <svg t="1743064311868" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="10671" width="20" height="20"><path d="M926.3 337.9c-22.6-53.3-54.8-101.2-96-142.3-41.1-41.1-89-73.4-142.3-96-55.2-23.4-113.9-35.2-174.3-35.2S394.6 76.2 339.3 99.6c-53.3 22.6-101.2 54.8-142.3 96-41.1 41.1-73.4 89-96 142.3-23.4 55.2-35.2 113.9-35.2 174.3 0 60.4 11.8 119.1 35.2 174.3 22.6 53.3 54.8 101.2 96 142.3 41.1 41.1 89 73.4 142.3 96 55.2 23.4 113.9 35.2 174.3 35.2s119.1-11.8 174.3-35.2c53.3-22.6 101.2-54.8 142.3-96 41.1-41.1 73.4-89 96-142.3 23.4-55.2 35.2-113.9 35.2-174.3 0.1-60.4-11.8-119.1-35.1-174.3zM513.7 879.1c-202.3 0-366.9-164.6-366.9-366.9s164.6-366.9 366.9-366.9c202.3 0 366.9 164.6 366.9 366.9S716 879.1 513.7 879.1z" fill="currentColor" p-id="10672"></path><path d="M695.7 469.2h-139v-139c0-23.6-19.3-43-43-43-23.6 0-43 19.3-43 43v139h-139c-23.6 0-43 19.3-43 43s19.3 43 43 43h139v139c0 23.7 19.3 43 43 43 23.6 0 43-19.3 43-43v-139h139c23.6 0 43-19.3 43-43s-19.4-43-43-43z" fill="currentColor" p-id="10673"></path></svg>
                  </div>
                  <div class="dropdown-menu">
                    <div class="header-info-name createFile" data-type="ckdoc"><svg t="1743055129414" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="13815" width="16" height="16"><path d="M636.8 0.96L928 287.36V1024H96V0.96h540.8zM732.672 727.68H317.632a30.016 30.016 0 0 0-29.632 30.272c0 16.768 13.248 30.336 29.632 30.336h414.976a30.016 30.016 0 0 0 29.696-30.336 30.016 30.016 0 0 0-29.696-30.272zM501.632 349.12h-225.92a26.368 26.368 0 0 0-26.112 26.624c0 14.72 11.648 26.688 26.048 26.688l78.272 0.128v239.872c0 14.72 11.648 26.688 26.048 26.688a26.368 26.368 0 0 0 26.048-26.688V402.56l95.616-0.128a26.368 26.368 0 0 0 26.112-26.688 26.368 26.368 0 0 0-26.112-26.624z m231.04 216.96H515.2a29.504 29.504 0 0 0-25.664 15.104 30.912 30.912 0 0 0 0 30.336 29.504 29.504 0 0 0 25.6 15.168h217.408c10.624 0 20.416-5.76 25.728-15.168a30.912 30.912 0 0 0 0-30.336 29.504 29.504 0 0 0-25.728-15.168z m0-161.728H594.24a29.504 29.504 0 0 0-25.664 15.168 30.912 30.912 0 0 0 0 30.336 29.504 29.504 0 0 0 25.664 15.168h138.304c10.624 0 20.416-5.76 25.664-15.168a30.912 30.912 0 0 0 0-30.336 29.504 29.504 0 0 0-25.6-15.168z" fill="#8067F3" p-id="13816"></path><path d="M636.992 0l290.688 286.528H636.992z" fill="#FFFFFF" p-id="13817"></path></svg>新建富文本</div>
                    <div class="header-info-name createFile" data-type="docx"><svg t="1743055062515" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="11044" width="16" height="16"><path d="M981.333333 276.053333V981.333333a42.666667 42.666667 0 0 1-42.666666 42.666667H85.333333a42.666667 42.666667 0 0 1-42.666666-42.666667V42.666667a42.666667 42.666667 0 0 1 42.666666-42.666667h619.946667z" fill="#4C98FC" p-id="11045"></path><path d="M705.28 233.386667V0L981.333333 276.053333H747.946667a42.666667 42.666667 0 0 1-42.666667-42.666666z" fill="#A5D1FD" p-id="11046"></path><path d="M281.813333 821.333333m0-26.666666l0-330.666667q0-26.666667 26.666667-26.666667l0 0q26.666667 0 26.666667 26.666667l0 330.666667q0 26.666667-26.666667 26.666666l0 0q-26.666667 0-26.666667-26.666666Z" fill="#FFFFFF" p-id="11047"></path><path d="M270.714615 794.58437m18.85618-18.856181l203.646753-203.646753q18.856181-18.856181 37.712362 0l0 0q18.856181 18.856181 0 37.712362l-203.646753 203.646753q-18.856181 18.856181-37.712362 0l0 0q-18.856181-18.856181 0-37.712362Z" fill="#FFFFFF" p-id="11048"></path><path d="M511.989199 553.286667m18.856181 18.856181l203.646753 203.646753q18.856181 18.856181 0 37.712362l0 0q-18.856181 18.856181-37.712362 0l-203.646753-203.646753q-18.856181-18.856181 0-37.712362l0 0q18.856181-18.856181 37.712362 0Z" fill="#FFFFFF" p-id="11049"></path><path d="M688.853333 821.333333m0-26.666666l0-330.666667q0-26.666667 26.666667-26.666667l0 0q26.666667 0 26.666667 26.666667l0 330.666667q0 26.666667-26.666667 26.666666l0 0q-26.666667 0-26.666667-26.666666Z" fill="#FFFFFF" p-id="11050"></path></svg>新建Word</div>
                    <div class="header-info-name createFile" data-type="xlsx"><svg t="1743054978748" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="5449" width="16" height="16"><path d="M100.5056 0C80.7936 0 61.5936 19.456 61.5936 38.4v947.2c0 19.456 19.712 38.4 38.912 38.4h817.8688c19.72224 0 38.912-19.456 38.912-38.4V224.256L730.5216 0.512H100.5056V0z" fill="#62C322" p-id="5450"></path><path d="M736.22528 0v179.2c0 19.456 19.712 38.4 38.912 38.4h182.15936L736.21504 0z" fill="#A0DD78" p-id="5451"></path><path d="M356.864 430.08h68.096l89.088 132.096L603.136 430.08h68.096l-123.904 176.64L679.936 795.648h-68.096L514.048 650.752 416.256 795.648H348.16l131.584-188.928z" fill="#FFFFFF" p-id="5452"></path></svg>新建Excel</div>
                    <div class="header-info-name createFile" data-type="pptx"><svg t="1743063749548" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="3635" width="16" height="16" xmlns:xlink="http://www.w3.org/1999/xlink"><path d="M967.111111 281.6V910.222222c0 62.577778-51.2 113.777778-113.777778 113.777778H170.666667c-62.577778 0-113.777778-51.2-113.777778-113.777778V113.777778c0-62.577778 51.2-113.777778 113.777778-113.777778h514.844444L967.111111 281.6z" fill="#F16C41" p-id="3636"></path><path d="M685.511111 224.711111V0L967.111111 281.6H742.4c-31.288889 0-56.888889-25.6-56.888889-56.888889" fill="#CD4B29" p-id="3637"></path><path d="M525.880889 648.135111a88.32 88.32 0 0 1-68.750222-32.995555 87.04 87.04 0 0 1-19.626667-55.381334c0-21.048889 7.253333-40.248889 19.626667-55.381333a88.234667 88.234667 0 0 1 68.750222-32.995556 88.490667 88.490667 0 0 1 88.376889 88.376889 88.519111 88.519111 0 0 1-88.376889 88.376889m0-235.690667c-24.945778 0-48.327111 6.087111-68.750222 17.294223a143.075556 143.075556 0 0 0-58.88 56.945777v146.119112a143.132444 143.132444 0 0 0 58.88 56.974222c20.423111 11.178667 43.804444 17.265778 68.750222 17.265778a147.342222 147.342222 0 0 0 147.285333-147.285334 147.342222 147.342222 0 0 0-147.285333-147.342222" fill="#FFFFFF" p-id="3638"></path><path d="M398.222222 824.888889h58.908445V412.444444H398.222222z" fill="#FFFFFF" p-id="3639"></path></svg>新建PPT</div>
                    <div class="header-info-name createFile" data-type="zskmd"><svg t="1743047332819" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="10202" width="16" height="16"><path d="M134.144151 0.00041a49.27486 49.27486 0 0 0-35.921905 15.359993C88.883369 24.986 83.353771 37.724555 82.821292 51.200389v921.599631c0 13.557755 5.570558 26.542069 15.400954 35.839986 9.461756 9.707516 22.405111 15.237114 35.921905 15.359994h752.434899c13.598715 0.04096 26.583029-5.488638 35.921906-15.359994 9.707516-9.379836 15.278074-22.282231 15.400954-35.839986V290.160934L647.167946 0.00041H134.144151z" fill="#FF1B4D" p-id="10203"></path><path d="M937.90191 293.806372h-240.517024a53.084139 53.084139 0 0 1-51.52766-51.855339V0.00041l292.044684 293.805962z" fill="#FFBBC0" p-id="10204"></path><path d="M258.007142 389.120254h180.551607s9.625596 121.487311 95.150042 140.656584c21.094392 6.143998 43.704303 4.341758 63.528935-5.242878a87.777245 87.777245 0 0 0 20.193272-74.46525c0-2.785279 6.635517-1.679359 6.635517-1.67936h137.215945s15.032314 83.804126-42.762223 100.18812c-21.708791 6.553597-44.195822 10.280956-66.846693 11.182076a18.472953 18.472953 0 0 0-18.513912 8.970236s-4.833278 7.987197 13.885434 16.957433c22.773751 10.813436 128.163789 67.256293 142.049223 165.887934 0 4.628478 2.047999 20.684792 2.047999 20.684792h-182.271927s9.297916-47.718381-40.345584-106.741718a160.890816 160.890816 0 0 0-112.803794-51.199979c-15.933434 0-80.936928 16.015354-81.633248 82.903007v11.550715H225.976434s-13.516795-80.486368 86.835166-109.567956c52.019179-14.704634 103.833558-18.636793 104.611798-29.409268 1.474559-25.14943-86.466525-41.369583-127.016909-96.501722a162.365375 162.365375 0 0 1-32.440307-83.967966V389.120254z" fill="#FFFFFF" p-id="10205"></path></svg>新建思维导图</div>
                    <div class="header-info-name createFile" data-type="flow"><svg t="1649660667250" class="icon icon-fill-none" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="1803" xmlns:xlink="http://www.w3.org/1999/xlink" width="16" height="16"><defs><style type="text/css"></style></defs><path d="M983.964 953.145 846.307 953.145c-21.721 0-39.33-17.575-39.33-39.249L806.977 796.141c0-21.677 17.609-39.249 39.33-39.249l39.33 0L885.637 580.263c0-21.679-17.607-39.251-39.33-39.251L531.664 541.012l0 215.88 39.332 0c21.721 0 39.33 17.572 39.33 39.249l0 117.756c0 21.674-17.609 39.249-39.33 39.249L433.34 953.146c-21.723 0-39.33-17.575-39.33-39.249L394.01 796.141c0-21.677 17.607-39.249 39.33-39.249l39.33 0 0-215.88L177.693 541.012c-21.721 0-39.33 17.572-39.33 39.251l0 176.629 39.33 0c21.721 0 39.33 17.572 39.33 39.249l0 117.756c0 21.674-17.609 39.249-39.33 39.249L40.036 953.146c-21.721 0-39.33-17.575-39.33-39.249L0.706 796.141c0-21.677 17.609-39.249 39.33-39.249l39.33 0L79.366 560.636c0-43.355 35.219-78.502 78.663-78.502L472.67 482.134 472.67 266.257l-39.33 0c-21.723 0-39.33-17.575-39.33-39.253L394.01 109.252c0-21.679 17.607-39.251 39.33-39.251l137.657 0c21.721 0 39.33 17.572 39.33 39.251l0 117.751c0 21.679-17.609 39.253-39.33 39.253l-39.332 0 0 215.878 334.309 0c43.441 0 78.66 35.147 78.66 78.502l0 196.255 39.33 0c21.721 0 39.33 17.572 39.33 39.249l0 117.756C1023.294 935.571 1005.684 953.145 983.964 953.145z" p-id="1804" fill="#1296db"></path></svg>新建流程图</div>
                    <div class="header-info-name uploadFile"><svg t="1743047441368" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="19248" width="16" height="16"><path d="M969.130667 950.869333A73.344 73.344 0 0 1 896 1024h-768a73.344 73.344 0 0 1-73.130667-73.173333V73.130667A73.344 73.344 0 0 1 127.957333 0h585.173334l256 256z" fill="#427EE5" p-id="19249"></path><path d="M782.464 261.248a74.837333 74.837333 0 0 1-74.666667-74.666667V0l261.248 261.248z" fill="#B3CBF5" p-id="19250"></path><path d="M661.248 417.109333l-52.266667 192.213334-67.2-192.213334h-59.733333l-67.2 192.213334-52.266667-192.213334H293.546667l84.010666 298.666667h67.072l67.285334-194.176 69.034666 194.090667h67.2l83.84-298.666667z" fill="#427EE5" p-id="19251"></path><path d="M344.832 589.098667h90.282667v109.738666a48.981333 48.981333 0 0 0 48.938666 48.938667h56.149334a48.938667 48.938667 0 0 0 48.853333-48.938667v-109.738666h89.813333a28.885333 28.885333 0 0 0 21.546667-48.085334l-167.850667-167.850666a28.8 28.8 0 0 0-42.666666 1.962666l-161.322667 161.237334a28.928 28.928 0 0 0 16.085333 52.821333z" fill="#FFFFFF" p-id="19252"></path></svg>上传文件</div>
                    <div class="header-info-name addDocCatalogue"><svg t="1743067641311" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="12901" width="16" height="16" xmlns:xlink="http://www.w3.org/1999/xlink"><path d="M0 128a51.2 51.2 0 0 1 51.2-51.2h350.24a51.2 51.2 0 0 1 47.0592 31.0336L473.6 166.4h499.2a51.2 51.2 0 0 1 51.2 51.2v537.6a51.2 51.2 0 0 1-51.2 51.2H51.2a51.2 51.2 0 0 1-51.2-51.2V128z" fill="#FFA000" p-id="12902"></path><path d="M89.6 249.6m51.2 0l742.4 0q51.2 0 51.2 51.2l0 460.8q0 51.2-51.2 51.2l-742.4 0q-51.2 0-51.2-51.2l0-460.8q0-51.2 51.2-51.2Z" fill="#FFFFFF" p-id="12903"></path><path d="M0 332.8m51.2 0l921.6 0q51.2 0 51.2 51.2l0 512q0 51.2-51.2 51.2l-921.6 0q-51.2 0-51.2-51.2l0-512q0-51.2 51.2-51.2Z" fill="#FFCA28" p-id="12904"></path></svg>新建目录</div>
                  </div>
                </div>         
            </div>
            <div class="zl-document-main">
                <div class="zl-document-main-nav">
                    <div class="zl-document-main-nav-a">目录</div>
                </div>
                <div class="zl-document-main-list docTree">
                </div>
            </div>
        </div>`;

        this.#initEvent()
    }

    /**
     * 初始化事件
     */
    #initEvent() {
        this.Container.querySelector('.addDocCatalogue').onclick = () => {
            this.#selectData = null;
            this.AddDocCatalogue();
        }

        this.Container.querySelector('.uploadFile').onclick = () => {
            this.#selectData = null;
            this.UploadFile();
        }

        this.Container.querySelectorAll('.createFile').forEach(item => item.onclick = (e) => {
            this.#selectData = null;
            const type = e.target.dataset.type;
            this.CreateFile(type);
        });
    }

    #ClickRowData(itemData) {
        this.changePageId(itemData?.resource_detail_id);
        this.#selectData = itemData;
        this.#nodeClick({ treeData: itemData });
        // 更新按钮状态
        this.UpdateBtnStatus();
    }

    /**
     * 添加目录
     */
    AddDocCatalogue() {
        layer.prompt({
            title: '请输入目录名称',
            formType: 0,
            maxLength: 50, // 增加长度限制
        }, (value, index) => {
            if (!value) {
                layer.alert("目录名称不能为空");
                return;
            }

            // 验证目录名是否包含非法字符
            const invalidChars = /[\\/:*?"<>|]/;
            if (invalidChars.test(value)) {
                layer.alert("目录名不能包含下列任何字符：\\ / : * ? \" < > |");
                return;
            }

            const retData = DocApi.SaveDocCatalogue(value, this.#selectData?.resource_detail_id, this.#resTypeId);
            if (retData) {
                retData.is_edit = true;
                this.AppendData(retData);
                layer.close(index);
            }
        });
    }

    /**
     * 上传文件
     */
    async UploadFile() {
        let input = document.createElement('input');
        input.type = 'file';
        input.style.display = 'none';

        let allDocType = await FileApi.GetDocTypeList();
        let accept = allDocType.map(a => "." + a["a6ab15c5-57b6-479b-b73a-2c774c2b90f2"]).join(",");

        // 设置系统级文件过滤
        input.accept = accept;
        // 添加事件监听
        input.addEventListener('change', async (e) => {
            let file = e.target.files[0];
            if (!file) return;

            let fileName = file.name.substr(0, file.name.lastIndexOf("."));

            // 验证文件名是否包含非法字符
            const invalidChars = /[\\/:*?"<>|]/;
            if (invalidChars.test(fileName)) {
                layer.alert("文件名不能包含下列任何字符：\\ / : * ? \" < > |");
                return;
            }

            // 限制文件名长度
            if (fileName.length > 50) {
                fileName = fileName.substring(0, 50);
            }
            let fileType = file.name.substr(file.name.lastIndexOf(".") + 1).toLocaleLowerCase();
            let docType = await FileApi.GetDocTypeListBySuffix(fileType);
            if (!docType) {
                layer.alert("文件类型不支持");
                return;
            }
            let docListId = this.#selectData?.resource_detail_id;

            const index = layer.load(1, {
                shade: false,
                success: function (layero) {
                    layero.find('.layui-layer-content').after('<div class="layer-load" style="font-weight:bold;">上 传 中...</div>');
                    layero.find('.layer-load').css({
                        transform: 'translateX(-50%) translateY(10px)',
                        position: 'absolute',
                        width: 'max-content',
                        left: '50%'
                    })
                }
            });

            // 上传文件到服务器
            let ret = await FileApi.AddFile(file);
            if (ret.Success == false) {
                layer.msg(ret.Msg);
                layer.close(index);
                return;
            }
            layer.close(index);
            ret = ret.Data;
            let fileId = ret.fileId;
            let file_type_id = docType.resource_detail_id;
            let file_path = ret.storageTag;
            let storage_location_id = ret.storageId;

            let docRes = DocApi.InsertDocument(fileName, docListId, {
                fileId, file_type_id, file_path, storage_location_id
            });
            if (docRes === false) return;
            docRes.is_edit = true;
            this.AppendData(this.#DocumentDataConversion(docRes));
            input = null;
        });
        input.click()
    }

    changePageId(id) {
        const currentUrl = new URL(window.location.href);
        if (id == undefined) {
            currentUrl.searchParams.delete('fid');
        } else {
            currentUrl.searchParams.set('fid', id);
        }

        // 使用 history.replaceState 方法更新 URL，避免在历史记录中增加
        history.replaceState(null, '', currentUrl);
    }

    /**
     * 创建文件
     * @param {string} type 
     */
    CreateFile(type) {
        layer.prompt({
            title: '请输入文件名称',
            formType: 0,
            maxLength: 50, // 增加长度限制
        }, async (value, index) => {
            if (!value) {
                layer.alert("文件名称不能为空");
                return;
            }

            // 验证文件名是否包含非法字符
            const invalidChars = /[\\/:*?"<>|]/;
            if (invalidChars.test(value)) {
                layer.alert("文件名不能包含下列任何字符：\\ / : * ? \" < > |");
                return;
            }

            let fileName = value;
            let fileType = type;
            let docType = await FileApi.GetDocTypeListBySuffix(fileType);
            if (!docType) {
                layer.alert("文件类型不支持");
                return;
            }
            let docListId = this.#selectData?.resource_detail_id;
            // 上传文件到服务器
            let ret = await FileApi.CreateFile(fileType);
            let fileId = ret.fileId;
            let file_type_id = docType.resource_detail_id;
            let file_path = ret.storageTag;
            let storage_location_id = ret.storageId;
            let docRes = DocApi.InsertDocument(fileName, docListId, {
                fileId, file_type_id, file_path, storage_location_id
            });
            if (docRes === false) return;
            docRes.is_edit = true;
            this.AppendData(this.#DocumentDataConversion(docRes));
            layer.close(index);
        });
    }

    GetViewInfo() {

    }

    GetCurrentData() {
        return this.#selectData;
    }


    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-doctree', ZLDocTree);
    }
}

//zlHtmlElement.zlCustomRegister("zl-doctree", ZLDocTree);