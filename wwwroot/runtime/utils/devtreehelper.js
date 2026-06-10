export class DevTreeHelper {


    static DevGetNodeKeys(node) {
        let keys = [];
        keys.push(node.key);
        node.children.forEach(function (item) {
            keys = keys.concat(this.DevGetNodeKeys(item));
        });
        return keys;
    }

    /**
     * 展开所有
     * @param {any} treeTag
     * @param {any} key
     */
    static DevExpandAll(treeTag) {
        this.ExpandCollapseAll(treeTag, true);
    }

    /**
     * 展开折叠所有
     * @param {any} treeTag
     * @param {any} key
     */
    static DevCollapseAll(treeTag) {
        this.ExpandCollapseAll(treeTag, false);
    }

    /**
     * 展开折叠所有
     * @param {any} treeTag
     * @param {any} key
     */
    static ExpandCollapseAll(treeTag, collapseed) {
        let treeList = this.DevTreeList(treeTag);
        if (!treeList) return;

        let keys = this.DevGetNodeKeys(treeList.__root);
        treeList.beginUpdate();
        keys.forEach(function (key) {
            collapseed ? treeList.expandRow(key) : treeList.collapseRow(key);
        });
        treeList.endUpdate();
    }


    /**
     * 定位行
     * @param {any} treeTag
     * @param {any} key
     */
    static DevLocationRow(treeTag, key, locateChangeHandle) {
        let ins = this.DevTreeList(treeTag);
        if (!ins) return;

        if (key) {
            let rowIndex = ins.getRowIndexByKey(key);
            if (rowIndex > -1) {
                let row = ins.getRowElement(rowIndex);
                ins.focus(row);
            }
            //ins.selectRows([key]);
        }
        else {
            setTimeout(function () {
                let root = ins.getRootNode();
                if (!root) return;

                root = root.children[0];

                if (!root) return;
                let rootKey = root.key;

                ins.selectRows(rootKey);

                $(treeTag)[0].focusedData = root.data;

                if (typeof (locateChangeHandle) == "function") {

                    locateChangeHandle(root.data);
                }

            }, 50);
        }
    }

    /**
    * 展开指定的节点
    * @param {any} treeTag 树
    * @param {any} key 指定节点
    */
    static DevExpendNode(treeTag, key) {
        if (!key) return;
        let ins = this.DevTreeList(treeTag);
        if (!ins) return;

        let rowIndex = ins.getRowIndexByKey(key);
        if (rowIndex < 0) {
            let root = ins.getRootNode();
            let cNode = ins.getNodeByKey(key);
            let pNode = cNode;
            let pNodes = [];
            while (pNode && pNode != root) {
                pNode = pNode.parent;
                if (pNode) {
                    pNodes.unshift(pNode);
                }
            }
            pNodes.unshift(root);

            pNodes.forEach(node => {
                if (node == cNode.parent) {
                    ins.expandRow(node.key).then(function (e) {
                        ins.option("focusedRowKey", key);
                    });
                }
                else {
                    ins.expandRow(node.key);
                }
            });
        }
        else {
            ins.option("focusedRowKey", key);
        }
    }

    /**
     * 隐藏列头
     * @param {any} treeTag
     */
    static DevHiddenHead(treeTag) {
        $(treeTag).find(",.dx-treelist-headers").css({
            height: "0px",
            overflow: "hidden",
            border: "0px"
        });
    }


    static DevTreeListInitByIdAndPid(treeTag, bindColumns, event) {
        this.DevTreeListInit(treeTag, "Id", "Pid", bindColumns, event);
    }

    /**
     * 初始化devTreeList,非多选，非自动展开
     * @param {any} treeTag
     * @param {any} bindColumns
     * 
     * @param {any} event:rowChangedHandle, dblClickHandle, dragHandle, rowRenderHandle
     */
    static DevTreeListInit(treeTag, keyName, parentKeyName, bindColumns, event) {

        let dragCfg = null;
        if (event && typeof (event.dragEnd) == "function") {
            dragCfg = {
                allowRecordering: true,
                allowDropInsideItem: true,
                showDragIcons: false,
                onDragChange: function (e) {
                    let ins = $(treeTag).dxTreeList("instance");

                    let visibleRows = ins.getVisibleRows(),
                        sourceNode = ins.getNodeByKey(e.itemData.Id),
                        targetNode = visibleRows[e.toIndex].node;

                    while (targetNode && targetNode.data) {
                        if (targetNode.data.Id === sourceNode.data.Id) {
                            e.cancel = true;
                            break;
                        }
                        targetNode = targetNode.parent;
                    }
                },
                onReorder: function (e) {
                    let visibleRows = e.component.getVisibleRows();
                    if (e.dropInsideItem) {
                        event.dragEnd(e, e.itemData, visibleRows[e.toIndex].key);
                    }
                    e.component.refresh();
                }
            }
        }

        $(treeTag)[0].focusedData = null;

        $(treeTag).dxTreeList({
            dataSource: [],
            rootValue: -1,
            keyExpr: keyName,
            parentIdExpr: parentKeyName,
            columnAutoWidth: true,
            cellHintEnabled: true,
            height: '100%',
            showRowLines: false,
            showBorders: false,
            focusedRowEnabled: true,
            //focusedStateEnabled:false,
            columnResizingMode: "widget",
            allowColumnReordering: false,
            allowColumnResizing: false,
            allowRecursiveNodeChecking: true,//设置选中
            //autoNavigateToFocusedRow:false,
            autoExpandAll: true,
            //activeStateEnabled:true,
            dateSerializationFormat: "yyyy-MM-dd HH:mm",
            noDataText: "无数据载入...",

            rowDragging: dragCfg,
            scrolling: {
                mode: "standard",
                preloadEnabled: false,
            },
            loadPanel: {
                enabled: true,
                text: "载入中..."
            },
            searchPanel: {
                visible: true,
                width: 150,
                placeholder: "快速检索...",
            },
            headerFilter: {
                visible: true,
                allowSearch: true,
            },
            selection: {
                mode: "single",
            },
            stateStoring: {
                enabled: true,
                type: "custom",
                storageKey: treeTag,
                customSave: function (state) {
                    localStorage[treeTag] = JSON.stringify({
                        columns: state.columns,
                        filterPanel: state.filterPanel,
                        //focusedRowKey: undefined,
                        //selectedRowKeys:[],
                    });
                },
                customLoad: function () {
                    try {
                        return JSON.parse(localStorage[treeTag]);
                    }
                    catch {
                        return null;
                    }
                }
            },
            columnChooser: {
                allowSearch: true,
                enabled: true,
                title: "列显示配置",
            },
            columns: bindColumns,
            /*onToolBarPreparing: function (e) {
    
            },*/
            onFocusedRowChanged: function (e) {
                let rowData = e.row && e.row.data;

                if (rowData) {
                    $(treeTag)[0].focusedData = rowData;

                    if (event && typeof (event.rowChanged) == "function") event.rowChanged(rowData, e);
                }
            },
            //onSelectionChanged: function (e) {
            //    if (typeof (rowChangedHandle) == "function") rowChangedHandle(e);
            //},
            onRowDblClick: function (e) {
                if (event && typeof (event.dblClick) == "function") event.dblClick(e);
            },
            onRowPrepared: function (e) {
                if (event && typeof (event.rowRender) == "function") event.rowRender(e);
            },
            /*
            onContentReady: function (e) {
                if (event && typeof (event.contentReady) == "function") event.contentReady(e);
            }*/
            onNodesInitialized: function (e) {
                if (event && typeof (event.nodesInitialized) == "function") event.nodesInitialized(e);
            }

        });

        $(treeTag + " .dx-loadpanel-content").css("display", "none");
    }

    static DevTreeListSubTable(treeTag, keyName, parentKeyName, bindColumns, event) {

        let dragCfg = null;
        if (event && typeof (event.dragEnd) == "function") {
            dragCfg = {
                allowRecordering: true,
                allowDropInsideItem: true,
                showDragIcons: false,
                onDragChange: function (e) {
                    let ins = $(treeTag).dxTreeList("instance");

                    let visibleRows = ins.getVisibleRows(),
                        sourceNode = ins.getNodeByKey(e.itemData.Id),
                        targetNode = visibleRows[e.toIndex].node;

                    while (targetNode && targetNode.data) {
                        if (targetNode.data.Id === sourceNode.data.Id) {
                            e.cancel = true;
                            break;
                        }
                        targetNode = targetNode.parent;
                    }
                },
                onReorder: function (e) {
                    let visibleRows = e.component.getVisibleRows();
                    if (e.dropInsideItem) {
                        event.dragEnd(e, e.itemData, visibleRows[e.toIndex].key);
                    }
                    e.component.refresh();
                }
            }
        }

        $(treeTag)[0].focusedData = null;

        $(treeTag).dxTreeList({
            dataSource: [],
            rootValue: -1,
            keyExpr: keyName,
            parentIdExpr: parentKeyName,
            columnAutoWidth: true,
            cellHintEnabled: true,
            height: '100%',
            showRowLines: false,
            showBorders: false,
            focusedRowEnabled: true,
            //focusedStateEnabled:false,
            columnResizingMode: "widget",
            allowColumnResizing: true,
            allowRecursiveNodeChecking: true,//设置选中
            //autoNavigateToFocusedRow:false,
            autoExpandAll: true,//自动展开全部
            //activeStateEnabled:true,
            dateSerializationFormat: "yyyy-MM-dd HH:mm",
            noDataText: "无数据载入...",

            rowDragging: dragCfg,
            loadPanel: {
                enabled: false,
                text: "载入中..."
            },
            headerFilter: {
                visible: true,
                allowSearch: true,
            },
            selection: {
                mode: "single",
            },
            stateStoring: {
                enabled: true,
                type: "custom",
                storageKey: treeTag,
                customSave: function (state) {
                    localStorage[treeTag] = JSON.stringify({
                        columns: state.columns,
                        filterPanel: state.filterPanel,
                        //focusedRowKey: undefined,
                        //selectedRowKeys:[],
                    });
                },
                customLoad: function () {
                    try {
                        return JSON.parse(localStorage[treeTag]);
                    }
                    catch {
                        return null;
                    }
                }
            },
            columns: bindColumns,
            /*onToolBarPreparing: function (e) {
    
            },*/
            onFocusedRowChanged: function (e) {
                let rowData = e.row && e.row.data;

                if (rowData) {
                    $(treeTag)[0].focusedData = rowData;

                    if (event && typeof (event.rowChanged) == "function") event.rowChanged(rowData, e);
                }
            },
            //onSelectionChanged: function (e) {
            //    if (typeof (rowChangedHandle) == "function") rowChangedHandle(e);
            //},
            onRowDblClick: function (e) {
                if (event && typeof (event.dblClick) == "function") event.dblClick(e);
            },
            onRowPrepared: function (e) {
                if (event && typeof (event.rowRender) == "function") event.rowRender(e);
            },
            /*
            onContentReady: function (e) {
                if (event && typeof (event.contentReady) == "function") event.contentReady(e);
            }*/
            onNodesInitialized: function (e) {
                if (event && typeof (event.nodesInitialized) == "function") event.nodesInitialized(e);
            }

        });

        $(treeTag + " .dx-loadpanel-content").css("display", "none");
    }

    /**
     * 绑定数据
     * @param {any} treeTag
     * @param {any} bindData
     */
    static DevBindData(treeTag, bindData) {
        $(treeTag)[0].focusedData = null;

        let ins = $(treeTag).dxTreeList("instance");
        if (!ins) return;

        //首次加载数据时，清除上次选中的焦点行状态

        ins.focusedRowIndex = -1;
        ins.focusedRowKey = null;

        ins.option({
            "dataSource": bindData,
            "focusedRowKey": null,
            "focusedRowIndex": -1,
        });

    }

    /**
     * 获取TreeList实例
     * @param {any} treeTag
     */
    static DevTreeList(treeTag) {
        return $(treeTag).dxTreeList("instance");
    }

    /**
     * 获取加载数量
     * @param {any} treeTag
     */
    static DevDataRowCount(treeTag) {
        let ins = this.DevTreeList(treeTag);
        if (!ins) return 0;

        return ins.getDataSource().totalCount();
    }

    /**
     * 获取返回数据
     * @param {any} treeTag
     */
    static DevGetData(treeTag) {
        let ins = this.DevTreeList(treeTag);
        if (!ins) return 0;

        return ins.getDataSource().store()._array;
    }

    /**
     * 展开根节点
     * @param {any} treeTag
     */
    static DevExpandRootNode(treeTag) {
        setTimeout(function () {
            let ins = DevTreeList(treeTag);
            if (!ins) return;

            let rootNode = ins.getRootNode();
            if (rootNode) {
                let key = rootNode.children[0].key;
                ins.expandRow(key);
            }
        }, 50);
    }


    /**
     * 更新数据
     * @param {any} treeTag
     * @param {any} key
     * @param {any} detailData
     */
    static DevUpdateData(treeTag, key, detailData) {
        let ins = this.DevTreeList(treeTag);
        if (!ins) return;

        let ds = ins.getDataSource();

        let curData = ins.getNodeByKey(key).data;
        if (!curData) return;

        let updateKeys = Object.keys(detailData);

        updateKeys.forEach(function (item, idx) {
            curData[item] = detailData[item];
        });

        let index = ins.getRowIndexByKey(key);
        ins.repaintRows([index]);
    }

    /**
     * 刷新数据
     * @param {any} treeTag
     */
    static DevRefreshData(treeTag) {
        let ins = this.DevTreeList(treeTag);
        if (!ins) return;

        ins.getDataSource().reload();
    }

    /**
     * 刷新被改变的数据
     * @param {any} treeData
     */
    static DevRefreshUpdateData(treeTag, key) {
        let ins = this.DevTreeList(treeTag);
        if (!ins) return;

        if (key) {
            let index = ins.getRowIndexByKey(key);
            ins.repaintRows([index]);
        }
        else {
            ins.refresh(true);
        }
    }

    /**
     * 载入节点数据
     * @param {any} treeTag
     * @param {any} rootTypeId
     * @param {any} subTypeId
     * @param {any} nodeId
     */
    static DevLoadNodeData(treeTag, rootTypeId, subTypeId, nodeId) {
        let ins = $(treeTag).dxTreeList("instance");
        if (!ins) return;

        let curNode = ins.getNodeByKey(nodeId);

        if (!curNode) return;

        if (curNode.children.length > 1) return;

        //判断是否存在临时节点
        let tmpId = "";
        if (curNode.children.length == 1) {
            if (!curNode.children[0].tempTag) return;
            tmpId = curNode.children[0].tempTag;
        }

        //删除临时数据
        let ds = ins.getDataSource();
        if (tmpId) {
            ds.store().remove(tmpId);
        }

        //查询节点数据
        let ret = hrsGet(`/api/ResourceDetail/ResourceUnionQuery?dataResTypeId=${rootTypeId}&relResTypeId=${subTypeId}&detailId=${nodeId}`, "");
        if (!ret.Success) {
            LayerErrMsg(ret.Msg, "获取节点信息失败", '/api/ResourceDetail/ResourceUnionQuery', `dataResTypeId=${rootTypeId}&relResTypeId=${subTypeId}&detailId=${nodeId}`);
            ds.reload();
            return;
        }

        //插入节点数据
        this.DevInsertData(treeTag, ret.Data);

        ds.reload();
    }

    /**
     * 读取根资源节点数据
     * @param {any} treeTag
     * @param {any} rootResTypeId
     */
    static DevLoadRootData(treeTag, rootResTypeName) {
        let ins = $(treeTag).dxTreeList("instance");
        if (!ins) return;

        let ret = hrsGet(`/api/ResourceDetail/GetResourceData?resourceName=${rootResTypeName}`, "");
        if (!ret.Success) {
            LayerErrMsg(ret.Msg, "读取根资源节点数据失败", '/api/ResourceDetail/GetResourceData', `resourceName=${rootResTypeName}`);
            return;
        }

        //插入节点数据
        this.DevInsertData(treeTag, ret.Data);
        let ds = ins.getDataSource();
        ds.reload();
    }

    /**
     * 加载节点数据
     * @param {any} row 父级数据
     * @param {any} treeTag jq对象
     * @param {any} rootResTypeName 节点资源类型
     * @param {any} rootResTypeId 节点资源类型ID
     * @param {any} relId 关系ID
     * @param {any} relrow 关系行数据
     * @param {any} rootConfig 节点资源配置
     */
    static DevLoadRootDatas(row, treeTag, rootResTypeName, rootResTypeId, relId, relrow, rootConfig) {
        let disPlayName = rootConfig?.DisplayName;
        let pid = row?.Id;
        let ins = $(treeTag).dxTreeList("instance");
        if (!ins) return;
        //加载资源类型节点
        let ds = ins.getDataSource();
        let curNode = ins.getNodeByKey(pid);
        if (curNode) {
            if (curNode.children.length > 1) return;
            //判断是否存在临时节点
            let tmpId = "";
            if (curNode.children.length == 1) {
                if (!curNode.children[0].data.tempTag) return;
                tmpId = curNode.children[0].data.tempTag;
            }
            if (tmpId) {
                ds.store().remove("v_" + curNode.data.Id);
                ds.reload();
            }
        }
        let ret = null;
        if (pid) {
            //关系 有才进去
            let data = [];
            if (relId) {
                if ((relId == rootResTypeId) && relrow) {
                    data = [relrow];
                }
                else if (!relrow) {
                    data = [];
                }
                else {
                    data = webapi.ResourceUnionQuery(relId, rootResTypeId, relrow.Id, rootConfig.ViewId);
                }
                ret = { "Data": data }
            } else {
                ret = hrsGet(`/api/ResourceDetail/ResourceUnionQuery?dataResTypeId=${row.ResTypeId}&relResTypeId=${rootResTypeId}&detailId=${row.ResId}&viewId=${rootConfig.ViewId}`, "");
                if (!ret.Success) {
                    LayerErrMsg(ret.Msg, `获取资源"${row.Name}"下级资源类型"${rootResTypeName}"数据失败：${ret.Msg}`, '/api/ResourceDetail/ResourceUnionQuery', `dataResTypeId=${row.ResTypeId}&relResTypeId=${rootResTypeId}&detailId=${row.ResId}&viewId=${rootConfig.ViewId}`);
                    return;
                }
            }
        } else {
            //关系 有才进去
            let data = [];
            if (relId) {
                if ((relId == rootResTypeId) && relrow) {
                    data = [relrow];
                } else if (!relrow) {
                    data = [];
                } else {
                    data = webapi.ResourceUnionQuery(relId, rootResTypeId, relrow.Id, rootConfig.ViewId);
                }
                ret = { "Data": data }
            } else {
                ret = hrsGet(`/api/ResourceDetail/GetResourceData?resourceName=${rootResTypeName}`, "");
                if (!ret.Success) {
                    LayerErrMsg(ret.Msg, "读取根资源节点数据失败", '/api/ResourceDetail/GetResourceData', `resourceName=${rootResTypeName}`);
                    return;
                }
            }
        }
        let typeId = guid();
        let dStore = ds.store();
        if (ret.Data.length == 0) {
            //dStore.insert({
            //    "Pid": pid,
            //    "Name": rootResTypeName,
            //    "Id": typeId,
            //    "Type": "ResType",
            //    "ResTypeId": rootResTypeId
            //});
        } else {
            dStore.insert({
                "Pid": pid,
                "Name": rootResTypeName,
                "Id": typeId,
                "ResourceTypeName": rootResTypeName,
                "ResourceTypeId": typeId,
                "Type": "ResType",
                "ResTypeId": rootResTypeId,
                "IsNotShowDetail": rootConfig.IsNotShowDetail
            });
            let inx = 1;
            let ruleStatus = false;
            let rule;
            //查看是否更改显示名称规则
            if (disPlayName) {
                if (disPlayName != "Name") {
                    let rules = JSON.parse(disPlayName);
                    if (rules.length > 0) {
                        //默认读取第一条规则
                        rule = rules[0];
                        ruleStatus = true;
                    }
                }
            }
            //查看是否展示明细
            if (!rootConfig.IsNotShowDetail) {
                ret.Data.forEach(function (item, idx) {
                    let aData = {};
                    let _guid = guid();
                    //显示字段规则
                    if (ruleStatus) {
                        if (rule) {
                            let variables = rule.variables;
                            let text = rule.rules;
                            text = text.replace("=", "");
                            for (let i = 0; i < variables.length; i++) {
                                let variableField = variables[i].field;
                                let variableVariablesName = variables[i].variablesName;
                                text = text.replace(variableVariablesName, item[variableField] ? item[variableField] : "");
                            }
                            item.resName = item.Name;
                            item.Name = text;
                        }
                    }
                    $.extend(aData, item);
                    aData.Id = _guid;
                    aData.ResId = item.Id;
                    aData.Name = item.Name;
                    aData.Pid = typeId;
                    aData.Type = "DetailType";
                    aData.ResTypeId = rootResTypeId;
                    if (!aData.Name) {
                        aData.Name = rootResTypeName + inx;
                        inx++;
                    }
                    dStore.insert(aData);
                    //插入虚拟节点
                    let vData = {};
                    vData.Id = "v_" + _guid;
                    vData.Pid = _guid;
                    vData.tempTag = guid();
                    vData.Name = "";
                    dStore.insert(vData);
                });
            }
        }
        ds.reload();
        ins.expandRow(pid);
    }



    /**
     * 获取焦点行数据
     * @param {any} treeTag
     */
    static DevFocusedDatas(treeTag) {
        let fData = $(treeTag)[0].focusedData;

        if (!fData) return [];
        return [fData];
    }

    /**
     * 获取当前数据
     * @param {any} treeTag
     */
    static DevCurrentDatas(treeTag) {
        let cData = this.DevFocusedDatas(treeTag);

        if (cData.length > 0) return cData;

        return this.DevSelectDatas(treeTag);
    }

    /**
     * 获取选中节点的数据
     * @param {any} treeTag
     */
    static DevSelectDatas(treeTag) {
        let ins = $(treeTag).dxTreeList("instance");
        if (!ins) return [];

        return ins.getSelectedRowsData();
    }



    /**
     * 插入范围数据
     * @param {any} treeTag
     * @param {any} detailData 插入到明细数据
     * @param {any} insertVirual 是否插入虚拟节点
     * @param {any} syncRefresh 是否同步刷新
     */
    static DevInsertData(treeTag, detailData, insertVirual, syncRefresh) {
        let ins = $(treeTag).dxTreeList("instance");
        if (!ins) return;

        let ds = ins.getDataSource();

        let option = ins.option();
        let pidName = option.parentIdExpr;
        let idName = option.keyExpr;

        if (Array.prototype.isPrototypeOf(detailData)) {

            detailData.forEach(function (item, idx) {
                ds.store().insert(item);

                //插入虚拟节点
                if (insertVirual == true || insertVirual == 1) {
                    let vData = {};
                    vData[idName] = "v_" + item[idName];
                    vData[pidName] = item[idName];
                    vData.tempTag = item[idName];
                    vData.Name = "";
                    ds.store().insert(vData);
                }
            });
        }
        else {
            let item = detailData;

            ds.store().insert(item);

            //插入虚拟节点
            if (insertVirual == true || insertVirual == 1) {
                let vData = {};
                vData[idName] = "v_" + item[idName];
                vData[pidName] = item[idName];

                vData.tempTag = item[idName];

                ds.store().insert(vData);
            }
        }

        if (syncRefresh == false || syncRefresh == 0) return;

        this.DevRefreshData(treeTag);
    }

    /**
     * 插入数据到指定节点
     * @param {any} treeTag
     * @param {any} detailData
     * @param {any} nodeId
     */
    static DevInsertDataToNode(treeTag, detailData, nodeId) {
        let ins = $(treeTag).dxTreeList("instance");
        if (!ins) return;

        let ds = ins.getDataSource();

        let option = ins.option();

        let pidName = option.parentIdExpr;
        let idName = option.keyExpr;

        detailData.forEach(function (item, idx) {
            item[pidName] = nodeId;
            ds.store().insert(item);

            //插入虚拟节点
            let vData = {};
            vData[idName] = "v_" + item[idName];
            vData[pidName] = item[idName];
            vData.tempTag = item[idName];

            ds.store().insert(item);
        });
    }

    /**
     * 获取选中节点关键值
     * @param {any} treeTag
     */
    static DevSelectKeys(treeTag) {
        let ins = $(treeTag).dxTreeList("instance");
        if (!ins) return [];

        return ins.getSelectedRowKeys();
    }

    /**
     * 获取选中节点
     * @param {any} treeTag
     */
    static DevSelectNodes(treeTag) {
        let ins = $(treeTag).dxTreeList("instance");
        if (!ins) return [];

        let keys = ins.getSelectedRowKeys();
        let nodes = [];

        keys.forEach(function (key, idx) {
            nodes.push(ins.getNodeByKey(key));
        });

        return nodes;
    }

    /**
     * 滚动条定位
     * @param {any} treeTag
     * @param {any} instance
     */
    static DevScrollBy(treeTag, instance) {
        let ins = this.DevTreeList(treeTag);
        if (!ins) return;

        let scroll = ins.getScrollable();
        if (scroll) scroll.scrollBy(instance);
    }
}