import { Startup } from "/runtime/utils/programhelper.js?v=[import-ver]"

import { PlatformHelper } from "/runtime/platform/platform.js?v=[import-ver]";

//页面特有模块引用
import { ResourceApi } from "/runtime/api/hrsqmapi.js?v=[import-ver]";
import { ElementFactory } from "/runtime/module/elementBase.js?v=[import-ver]";
import { DevMenuHelper } from "/runtime/utils/devmenuhelper.js?v=[import-ver]";

class VAR {
    static 序号 = "cb10a303-daa9-1019-a72e-036a091b4cb1";
    static 返回值名称 = "ae5aaee3-5a9d-9a3c-1273-42ce0374910b";
    static 备注 = "de72867d-4090-b85c-0b17-d10e8e9216af";
    static 执行条件 = "cb19dc3d-ae75-0d73-ac0c-aed479b79a06";
    static 操作Id = "be881637-6fb6-8339-c7a6-4745c77fa3df";
    static 操作名称 = "be881637-6fb6-8339-c7a6-4745c77fa3df_Name";
}

class 界面视图操作资源 {
    static 操作类型 = "d7bdb5fe-7909-42df-877e-aef99d96009b";
    static 操作图标 = "aead1075-8150-f7e4-b874-0d3e9bba85f0";
    static 权限性质 = "b177da0e-9b17-45ea-a8b0-95809d27a531";
    static 权限性质 = "b177da0e-9b17-45ea-a8b0-95809d27a531";
    static 禁用条件 = "dcb9139e-9e8d-35ed-d2e3-fa2a1c588646";
    static 操作提示 = "19d4e426-0f4d-4795-9f66-29f1ef8ebbae";
    static 失败提示 = "e82b5940-faa4-b3cf-9771-f011270cf84f";
    static 操作前提示 = "b3990321-2c3d-ffcf-a6a5-12c442c14f2c";
    static 操作备注 = "2fb56430-042b-459c-a65d-7382fc1e8ca0";
    static 是否跳转操作 = "4f5bdd5d-f34f-4f06-97ee-807524989eaf";
    static 操作应用列 = "e0e304b5-15c0-4e87-b326-b4c67ef716da";
}

class zlButtonOperCfg {
    _cfg = null;
    _componentList = [];
    _operDefineEle = null;
    _operDefineView = null;

    _stepDefineEle = null;
    _stepDefineView = null;
    _dxTable = null;
    _udsCode = null;
    _moveStepUpEle = null;
    _moveStepDownEle = null;

    constructor() {
        this._operDefineView = ResourceApi.GetResourceView('d72d5318-e012-b346-098a-6871bfbddcf7', false, "");
        if (this._operDefineView) {
            this._operDefineView.Opers = [];

            this._operDefineView.view_columns.forEach(column => {
                //序号，名称，操作位置，是否默认操作，是否新增操作
                if (["e8f776cd-dd0b-c57f-a700-533fc1eb8e90",
                    "d8379d9d-f24d-3ea0-3cbe-a7a00f299359",
                    "c7427e3d-9295-3666-7ed8-377548d5fef0",
                    "fd4c447b-8091-47d3-8740-46daaf37fefb",
                    "d0118da8-95f2-46af-9681-5141427a7a26",
                    "e3b446f3-842e-ee13-090b-ca44b8ba17ee",
                    "a49cfd4b-4166-a633-8ead-97596f23a978",
                    "c4f26ca7-631b-454c-82c2-6f4b06cb7022"].indexOf(column.column_id) >= 0) column.show_tag = false;
            });
        }

        //获取执行过程视图
        this._stepDefineView = ResourceApi.GetResourceView('c72ef0ce-2a61-ec6c-c5f1-bddbe5b4afa0', false, "");
        if (this._stepDefineView) {
            //this._stepDefineView.Opers = [];


        }

    }

    Init({ cfg, componentList, udsCode }) {
        this._cfg = cfg;
        this._udsCode = udsCode;
        this._componentList = componentList;
        this._operDefineEle = document.getElementById("operDefine");
        this._operDefineEle.View = this._operDefineView;
        this._operDefineEle.data = this.GetHrsOperDefin(this._cfg);
        this._stepDefineEle = document.getElementById("stepList");

        this.InitTable();
        this.InitStepMoveButtons();
    }

    InitTable() {
        let _this = this;
        const ele = document.createElement("div");
        ele.classList.add(`RightClickMenu`);
        document.body.appendChild(ele);
        this._dxTable = $('#stepList').dxDataGrid({
            dataSource: this._cfg?.Operation ?? [],
            keyExpr: 'Id',
            height: '100%',
            showBorders: true,
            selection: {
                mode: 'single',
                showCheckBoxesMode: 'always'
            },
            //搜索工具栏
            searchPanel: {
                visible: true,
            },
            paging: {
                enabled: false
            },
            columns: [
                {
                    dataField: 'Sno',
                    caption: '序号',
                    sortOrder: 'asc',
                    sortIndex: 0
                },
                {
                    dataField: 'ContextObj',
                    caption: '组件',
                    cellTemplate: (container, options) => {
                        let row = options.data;
                        let item = _this._componentList.find(m => m.Id == row.ContextObj);
                        let showText = row.ContextObj;
                        if (item) {
                            showText = item.Name;
                        }
                        container.html(`<span>${showText}</span>`);
                    },
                },
                {
                    dataField: 'OperName',
                    caption: '操作过程',
                },
                {
                    dataField: 'RetValueName',
                    caption: '返回值名称',
                },
                {
                    dataField: 'UseMemo',
                    caption: '备注',
                },
            ],
            onContentReady(e) {
                _this.BindContextMenu($('#stepList .dx-datagrid-content'), ele);
            },
            onSelectionChanged(e) {
                _this.RefreshStepMoveButtons();
            },
        }).dxDataGrid("instance");


        //右键选中处理
        document.onmousedown = (e) => {
            if (e.buttons == 2) {
                let tr = e.target.closest("tr");
                if (tr) {
                    let uniqueId = tr.getAttribute("data-uniqueid");
                    if (!uniqueId) {
                        const index = (tr.ariaRowIndex ?? 0) - 1;
                        if (index > -1) {
                            uniqueId = _this._dxTable.getKeyByRowIndex(index);
                        }
                    }
                    if (uniqueId) {
                        this._dxTable.selectRows([uniqueId], false);
                    } else {
                        this._dxTable.selectRows([], false);
                    }
                }
            }
        };

    }
    /**
     * 绑定右键菜单
     * @param {any} container
     * @param {any} targetElement
     */
    BindContextMenu(container, targetElement) {
        let _this = this;
        let menuItems = [
            {
                text: "Add",
                caption: "新增",
                src: "/imags/新增.png",
                width: "20px",
                height: "20px",
                command: async function (e) {
                    const row = await _this.EditPanel();
                    _this.InsertOrUpdateStepRow(row);
                    layer.msg('新增成功');
                },
                showing: function (itemData, e, sharedData) {
                }
            },
            {
                text: "Update",
                caption: "修改",
                src: "/imags/修改.png",
                width: "20px",
                height: "20px",
                command: async function (e) {
                    let selected = _this._dxTable.getSelectedRowsData();
                    if (!selected || selected.length == 0) {
                        layer.msg('请先选择一条数据');
                        return;
                    }
                    selected = selected[0];
                    const row = await _this.EditPanel(selected);
                    _this.InsertOrUpdateStepRow(row, selected);
                    layer.msg('修改成功');
                },
                showing: function (itemData, e, sharedData) {
                    itemData.disabled = true;

                    let selected = _this._dxTable.getSelectedRowsData();
                    if (!selected || selected.length == 0) {
                        return;
                    }
                    itemData.disabled = false;
                }
            },
            {
                text: "Delete",
                caption: "删除",
                src: "/imags/删除.png",
                width: "20px",
                height: "20px",
                command: function (e) {
                    const selectedRows = _this._dxTable.getSelectedRowsData();

                    if (!selectedRows || selectedRows.length === 0) {
                        layer.msg('请先选择要删除的数据');
                        return;
                    }

                    layer.confirm(`您确定要删除选中的 ${selectedRows.length} 条数据吗？`, {
                        title: '删除确认',
                        icon: 3, // 询问图标
                        btn: ['确认删除', '取消'] // 按钮文本
                    },
                        async function (index) {
                            layer.close(index);

                            try {
                                const loadingIndex = layer.load(1, { shade: [0.1, '#fff'] });

                                _this.DeleteStepRows(selectedRows);

                                layer.close(loadingIndex);

                                layer.msg('删除成功');

                            } catch (error) {
                                // 异常处理
                                console.error("删除数据失败:", error);
                                layer.close(loadingIndex); // 确保即使失败也关闭加载提示
                                layer.msg('删除失败，请查看控制台日志');
                            }
                        });
                },
                showing: function (itemData, e, sharedData) {
                    const selectedRows = _this._dxTable.getSelectedRowsData();
                    itemData.disabled = !selectedRows || selectedRows.length === 0;
                }
            }];

        DevMenuHelper.DevBindContextMenu(targetElement, menuItems, container, 150, 'dxcontextmenu');
    }

    /**
     * 初始化操作过程上移和下移按钮。
     */
    InitStepMoveButtons() {
        this._moveStepUpEle = document.getElementById("moveStepUp");
        this._moveStepDownEle = document.getElementById("moveStepDown");

        this._moveStepUpEle?.addEventListener("click", () => {
            this.MoveSelectedStepRow(-1);
        });
        this._moveStepDownEle?.addEventListener("click", () => {
            this.MoveSelectedStepRow(1);
        });
        this.RefreshStepMoveButtons();
    }

    /**
     * 根据当前选中行刷新上移和下移按钮状态。
     */
    RefreshStepMoveButtons() {
        if (!this._dxTable) return;

        if (this._moveStepUpEle) {
            this._moveStepUpEle.disabled = !this.CanMoveSelectedStepRow(-1);
        }
        if (this._moveStepDownEle) {
            this._moveStepDownEle.disabled = !this.CanMoveSelectedStepRow(1);
        }
    }

    /**
     * 获取操作过程行唯一键。
     * @param {any} row 操作过程行
     * @returns {string|null}
     */
    GetStepRowKey(row) {
        return row?.Id ?? null;
    }

    /**
     * 获取当前操作过程列表数据。
     * @returns {Array}
     */
    GetStepRows() {
        const rows = this._dxTable?.option("dataSource") ?? [];
        return Array.isArray(rows) ? rows : [];
    }

    /**
     * 获取按序号升序排列后的操作过程列表。
     * @param {Array} rows 操作过程列表
     * @returns {Array}
     */
    GetOrderedStepRows(rows) {
        return [...(rows ?? [])].map((row, index) => ({ row, index })).sort((a, b) => {
            const snoA = Number(a.row?.Sno);
            const snoB = Number(b.row?.Sno);
            const orderA = Number.isFinite(snoA) ? snoA : Number.MAX_SAFE_INTEGER;
            const orderB = Number.isFinite(snoB) ? snoB : Number.MAX_SAFE_INTEGER;
            return orderA - orderB || a.index - b.index;
        }).map(item => item.row);
    }

    /**
     * 刷新操作过程表格并同步配置数据源。
     * @param {Array} rows 操作过程列表
     * @param {string|null} selectedKey 需要重新选中的行键
     */
    RefreshStepTable(rows, selectedKey = null) {
        this._cfg.Operation = rows;
        this._dxTable.option("dataSource", rows);
        this._dxTable.refresh();
        if (selectedKey) {
            this._dxTable.selectRows([selectedKey], false);
        }
        this.RefreshStepMoveButtons();
    }

    /**
     * 新增或更新操作过程。
     * @param {any} row 新增或更新后的操作过程行
     * @param {any} oldRow 更新前的操作过程行
     */
    InsertOrUpdateStepRow(row, oldRow = null) {
        const oldKey = this.GetStepRowKey(oldRow);
        const newKey = this.GetStepRowKey(row);
        const rows = this.GetStepRows().filter(item => {
            const itemKey = this.GetStepRowKey(item);
            if (oldKey) return itemKey !== oldKey;
            if (newKey) return itemKey !== newKey;
            return item !== oldRow && item !== row;
        });

        rows.push(row);
        this.RefreshStepTable(rows, newKey);
    }

    /**
     * 删除操作过程。
     * @param {Array} selectedRows 待删除行
     */
    DeleteStepRows(selectedRows) {
        const selectedKeys = new Set((selectedRows ?? []).map(row => this.GetStepRowKey(row)).filter(Boolean));
        const rows = this.GetStepRows().filter(row => {
            const rowKey = this.GetStepRowKey(row);
            return rowKey ? !selectedKeys.has(rowKey) : !selectedRows.includes(row);
        });

        this.RefreshStepTable(rows);
    }

    /**
     * 判断当前选中操作过程是否可以上下移动。
     * @param {number} offset 移动方向
     * @returns {boolean}
     */
    CanMoveSelectedStepRow(offset) {
        const selected = this._dxTable.getSelectedRowsData();
        if (!selected || selected.length === 0) return false;

        const selectedKey = this.GetStepRowKey(selected[0]);
        const rows = this.GetOrderedStepRows(this.GetStepRows());
        const index = rows.findIndex(row => this.GetStepRowKey(row) === selectedKey);
        const targetIndex = index + offset;
        return index >= 0 && targetIndex >= 0 && targetIndex < rows.length;
    }

    /**
     * 上下移动当前选中的操作过程，并只交换相邻行序号。
     * @param {number} offset 移动方向
     */
    MoveSelectedStepRow(offset) {
        const selected = this._dxTable.getSelectedRowsData();
        if (!selected || selected.length === 0) {
            layer.msg('请先选择一条数据');
            return;
        }

        const selectedKey = this.GetStepRowKey(selected[0]);
        const rows = this.GetOrderedStepRows(this.GetStepRows());
        const index = rows.findIndex(row => this.GetStepRowKey(row) === selectedKey);
        const targetIndex = index + offset;
        if (index < 0 || targetIndex < 0 || targetIndex >= rows.length) return;

        [rows[index].Sno, rows[targetIndex].Sno] = [rows[targetIndex].Sno, rows[index].Sno];
        this.RefreshStepTable(rows, selectedKey);
    }

    EditPanel(row) {
        const _this = this;
        const { promise, resolve } = Promise.withResolvers();
        const { promise: selectCompoentPromise, resolve: selectCompoentResolve } = Promise.withResolvers();
        let iframeWindow;
        let selectIns;
        window.iframeIoad = (e) => {
        }
        layer.open({
            type: 1,
            moveOut: true,
            title: "新增",
            shade: 0.3,
            area: ['600px', '520px'],
            btn: ["确定", "取消"],
            zIndex: 9,
            content: `<div class="zl-button-oper-conainer">
                            <div class="zl-button-select-conainer">
                                <label class="zl-label">组件选择：</label>
                                <div class="zl-select"></div>
                            </div>
                            <div class="zl-button-iframe-conainer">
                                <iframe onload="iframeIoad(event)"></iframe>
                            </div>
                        </div>`,
            success: async function (layero, index) {
                const selectEle = layero.find('.zl-select');
                const iframeEle = layero.find('iframe')[0];
                const initIframe = async (comId) => {
                    const { promise: iframePromise, resolve: iframeResolve } = Promise.withResolvers();
                    window.iframeIoad = (e) => {
                        iframeResolve(e.target);
                    }
                    iframeEle.src = `/sys/pageViewById?pageid=f217acf4-c981-4ad8-b800-5f9c3124a757&_t=${new Date().getTime()}`;
                    const iframeObj = await iframePromise;
                    iframeWindow = iframeObj.contentWindow;
                    while (true) {
                        if (iframeWindow.Load) {
                            let para = {};
                            if (row) {
                                para = _this.GetHrsStepRow(row)
                            }
                            else {
                                para.saveSign = 0;
                                para.udscode = _this._udsCode;
                            }
                            para.viewId = _this._componentList.find(m => m.Id == comId)?.Resource?.ViewId
                            iframeWindow.Load(para);
                            break;
                        }
                        await new Promise(res => setTimeout(res, 100));
                    }
                }
                selectIns = $(selectEle).dxSelectBox({
                    dataSource: _this._componentList.filter(m => m.Resource),
                    value: row ? row.ContextObj : null,
                    valueExpr: 'Id',
                    displayExpr: 'Name',
                    placeholder: '请选择组件',
                    searchEnabled: true,
                    onValueChanged: function (e) {
                        initIframe(e.value);
                    }
                }).dxSelectBox("instance");

                if (row) {
                    initIframe(row.ContextObj);
                }
            },
            yes: function (index, layero) {
                const contextObj = selectIns.option('value');
                if (!contextObj) {
                    layer.msg('请选择组件');
                    return;
                }
                const opData = iframeWindow.SaveOperateProcessData();
                if (row) {
                    opData.operateProcessData["resource_detail_id"] = row.Id;
                }
                row = _this.GetSaveStepRow({
                    ...opData,
                    contextObj
                })
                layer.close(index);
                resolve(row);
            }
        });
        return promise;
    }

    GetCfg() {
        const operDefinRow = this._operDefineEle.GetCurrentData();
        if (!operDefinRow) {
            layer.msg('请填写必填项')
            return;
        }
        const saveOperDefin = this.GetSaveOperDefin(operDefinRow);

        const ops = this.GetOrderedStepRows(this._dxTable.option("dataSource"));
        saveOperDefin.Operation = ops;
        return saveOperDefin;
    }

    /**
     * 根据保存的配置构造hrs的数据，获取hrs界面需要的数据
     * @param {any} cfg
     * @returns
     */
    GetHrsOperDefin(cfg) {
        if (!cfg) return { save_sign: 0 };
        const hrsOperDefin = {
            save_sign: 1,
            [界面视图操作资源.操作类型]: cfg.type,
            [界面视图操作资源.操作图标]: cfg.Icon,
            [界面视图操作资源.权限性质]: cfg.AuthorityMode,
            [界面视图操作资源.禁用条件]: cfg.DisableCondition,
            [界面视图操作资源.操作提示]: cfg.OperDescription,
            [界面视图操作资源.失败提示]: cfg.ErrorTips,
            [界面视图操作资源.操作前提示]: cfg.BeforeTips,
            [界面视图操作资源.操作备注]: cfg.Remark,
            [界面视图操作资源.是否跳转操作]: cfg.IsLinkOper ? 'True' : "False",
            [界面视图操作资源.操作应用列]: cfg.OperViewColumnId,
        };

        return hrsOperDefin;
    }

    /**
     * 根据hrs数据，构造保存配置
     * @param {any} operDefinRow
     * @returns
     */
    GetSaveOperDefin(operDefinRow) {
        const saveOperDefin = {
            type:operDefinRow[界面视图操作资源.操作类型],
            Icon: operDefinRow[界面视图操作资源.操作图标],
            AuthorityMode: operDefinRow[界面视图操作资源.权限性质],
            DisableCondition: operDefinRow[界面视图操作资源.禁用条件],
            OperDescription: operDefinRow[界面视图操作资源.操作提示],
            ErrorTips: operDefinRow[界面视图操作资源.失败提示],
            BeforeTips: operDefinRow[界面视图操作资源.操作前提示],
            Remark: operDefinRow[界面视图操作资源.操作备注],
            IsLinkOper: operDefinRow[界面视图操作资源.是否跳转操作] === 'True' ? true : false,
            OperViewColumnId: operDefinRow[界面视图操作资源.操作应用列],
        };
        return saveOperDefin;
    }

    /**
     * 根据保存的过程定义 ，获取hrs界面需要的数据
     * @param {any} op
     * @returns
     */
    GetHrsStepRow(row) {
        if (!row) {
            return {
                saveSign: 0
            }
        }
        const paras = row.Paras ?? [];
        const data2 = {
            save_sign: 1,
            "e44e68e5-e62d-4345-87ec-ce9706d9c550": row.Id,
            "save_sign": 0,
            "resource_type_id": "beb06f58-6da4-9f0d-1f13-381a669e8ee6",
            "resource_detail_id": "ebdf0548-80d2-4acb-9eb3-df3630281812",
        };

        for (let p of paras) {
            data2[p.Name] = p.Value;
        }

        const retJson = {
            saveSign: 1,
            udscode: this._udsCode,
            data1: {
                "save_sign": 1,
                "resource_detail_id": row.Id,
                "resource_type_id": "c915ed8e-9d1f-eeac-21d8-2d71f19bce73",
                "resource_view_id": "a6659ce6-5d7e-c9e3-c903-ec9486eedb4f",
                [VAR.操作Id]: row.OperId,
                [VAR.操作名称]: row.OperName,
                [VAR.序号]: row.Sno,
                [VAR.执行条件]: row.RunExpress,
                [VAR.返回值名称]: row.RetValueName,
                [VAR.备注]: row.UseMemo,
            },
            data2: data2
        }
        return retJson;
    }

    /**
     * 根据hrs的过程定义 ，获取保存的数据
     * @param {any} op
     * @returns
     */
    GetSaveStepRow({ operateProcessData, operateProcessParmData, contextObj, internalServiceView }) {
        let saveRow = {};
        //去掉不需要保存的字段 最后一个是关系字段
        const { resource_detail_id: _1, resource_type_id: _2, save_sign: _3,
            'e44e68e5-e62d-4345-87ec-ce9706d9c550': _4,
            'ed376a61-23c5-9713-c9fe-e6966426c892': _5,
            ...saveProcessData } = operateProcessParmData;

        const pArr = Object.entries(saveProcessData)
            .filter(([name, value]) => !name.endsWith("_Name"))
            .filter(([name, value]) => value !== null && value !== undefined && value !== "");
        if (internalServiceView && Array.isArray(internalServiceView.view_columns) && internalServiceView.view_columns.length > 0) {
            const viewColumns = internalServiceView.view_columns;
            for (const pItem of pArr) {
                const id = pItem[0];
                const col = viewColumns.find(m => m.owner_resource_type_rel_id == id);
                if (col) {
                    pItem[2] = col.data_use_type_id;
                    pItem[3] = col.column_display_name;
                }
            }
            //获取内部操作id
            const operId = operateProcessParmData["df9c7504-0bc7-4c9e-8793-5042521b833b"];
            const para = {
                "resTypeId": "e70de067-5da8-4ffe-b4c0-e5caa5138c13",
                "viewId": "e356f685-dfe8-4713-b307-5b2e58444bb5",
                "row": 0,
                "source": "资源类型",
                "matching": [
                    {
                        "relId": "resource_detail_id",
                        "compare": "=",
                        "val": operId
                    }
                ]
            }
            const ret = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify(para));
            if (ret.Success && ret.Data && ret.Data.length > 0) {
                const data = ret.Data[0];
                saveRow["ApiUrl"] = data["2ba9d0e6-1fe2-4dca-96c8-f7207a6d323c"];
                saveRow["ApiType"] = data["113242e8-6c51-4e34-922c-3531fe894dcb"];
                saveRow["IsApiInputArray"] = data["cbba031f-4d4f-47bf-b03d-94b42b139387"];
                saveRow["IsCheckData"] = data["e7674bf0-9ddd-4bd8-8430-39c1d56f93b4"];
            }
        }
        saveRow = {
            "Id": operateProcessData["resource_detail_id"],
            "OperId": operateProcessData[VAR.操作Id],
            "OperName": operateProcessData[VAR.操作名称],
            "Sno": operateProcessData[VAR.序号],
            "RunExpress": operateProcessData[VAR.执行条件],
            "RetValueName": operateProcessData[VAR.返回值名称],
            "UseMemo": operateProcessData[VAR.备注],
            "ContextObj": contextObj,
            "Paras": pArr.map(([Name, Value, ValueUseTypeId, DisplayName]) => ({ Name, Value, ValueUseTypeId, DisplayName })),
            ...saveRow,
        }
        return saveRow;
    }
}


export class ZlbuttonOperCfgPage extends Startup {
    static _instance;

    static {
        if (!ZlbuttonOperCfgPage._instance) {
            ZlbuttonOperCfgPage._instance = new ZlbuttonOperCfgPage();
        }

        ZlbuttonOperCfgPage._instance.Start();
    }

    Start() {
        super.Start();

        let buttonOperCfg;


        window.onload = async function () {
            await PlatformHelper.WaitPlatformLoad();

            buttonOperCfg = new zlButtonOperCfg();
            //获取操作配置
            window.GetCfg = buttonOperCfg.GetCfg.bind(buttonOperCfg);
        }

        //初始化操作配置
        window.InitCfg = async function ({ webApiEnv, cfg, componentList, udsCode }) {
            webapi.circleType = webApiEnv.circleType;
            webapi.udsCode = webApiEnv.udsCode;
            webapi.udsCodeId = webApiEnv.udsCodeId;
            webapi.isDevelop = webApiEnv.isDevelop;
            webapi.sysId = webApiEnv.sysId;
            webapi.sysName = webApiEnv.sysName;
            webapi.sysUdsCode = webApiEnv.sysUdsCode;
            webapi.sysSwitchUds = webApiEnv.sysSwitchUds;
            webapi.orgUdsCode = webApiEnv.orgUdsCode;
            webapi.theme = webApiEnv.theme;



            await ElementFactory.LoadCustomElement([
                "zl-form"
            ]);
            if (cfg) {
                cfg = JSON.parse(JSON.stringify(cfg));
            }
            else {
                cfg = {};
            }
            buttonOperCfg.Init({ cfg, componentList, udsCode });
        }

    }
}


