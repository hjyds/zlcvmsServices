import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { OperationExec } from "/runtime/operation/operation.js?v=[import-ver]"

export class zlDragdatalist extends zlHrsElement {

    constructor() {
        super();
    }

    static links = {
        css: ["/runtime/module/zldragdatalist/zldragdatalist.css?v=[import-ver]"],
        js: [],
    }

    #data;
    #dataType = {
        "单行文本": {
            "DataUseTypeId": "a2a4f88d-6205-030f-0866-1deb79f58dd5",
            "DataUseTypeLable": "hrs-input",
            "DataUseInputType": "text"
        },
        "日期时间": {
            "DataUseTypeId": "c60522ce-ce20-271c-f771-9e0431de6d7d",
            "DataUseTypeLable": "hrs-input",
            "DataUseInputType": "datetime-local"
        },
        "复选框模式": {
            "DataUseTypeId": "0f04e0e7-01a0-d1fb-0e56-002c5224817b",
            "DataUseTypeLable": "hrs-input",
            "DataUseInputType": "checkbox"
        },
        "普通数字": {
            "DataUseTypeId": "b5b1f033-90ca-d9b5-b2da-2a7e645f2b8b",
            "DataUseTypeLable": "hrs-input",
            "DataUseInputType": "number"
        },
        "带选择器颜色": {
            "DataUseTypeId": "d7dd312e-b2ac-adec-0f96-688bf344f312",
            "DataUseTypeLable": "hrs-input",
            "DataUseInputType": "color"
        }
    }

    //右键菜单配置信息
    #rightBtnConfig = [
        {
            "Id": "81f8deb7-5d29-23e9-ec74-ca8c85497c8c",//JSON新增
            "Name": "新增",//操作名称
            "BeforeTips": null,//操作提示
            "SuccessTips": null,//成功提示
            "ErrorTips": null,//错误提示
            "DisableCondition": null,//禁用表达式
            "HideCondition": null,//隐藏表达式
            "Icon": "",//操作图标
            "OperGroupId": null,//操作组（目前未设置）
            "OperSno": 1,//操作序号
            "Operation": [//操作过程
                {
                    "OperId": "e3b9257c-c274-4139-f090-def3d341b429",//【编辑资源明细显示】
                    "Type": null,
                    "Sno": 1,//序号
                    "Paras": [//过程参数
                        {
                            "Name": "f03bb50d-5b0b-fdd5-5034-8994f9ff783c",//【编辑位置】
                            "Value": "侧边栏"//侧边栏
                        },
                        {
                            "Name": "6082d312-5ea5-f41a-de63-36e303e695f4",//【字段信息】
                            "Value": "{\"display\":\"result\",\"code\":\"组件资源.当前列信息()\"}"//部件字段
                        }
                    ],
                    "RunExpress": null,
                    "RetValueName": "result",//操作过程返回值
                    "UseMemo": null
                },
                {
                    "OperId": "92540286-4f98-0067-d2e0-f35076ca6d2c",//【更新明细显示】
                    "Type": null,
                    "Sno": 2,//序号
                    "Paras": [
                        {
                            "Name": "be81ec5c-225b-4ea3-a976-926c275f66a6",//【资源明细内容-表达式】
                            "Value": "{\"display\":\"result\",\"code\":\"result\"}"//表达式：result
                        }
                    ],
                    "RunExpress": null,
                    "RetValueName": null,
                    "UseMemo": null
                }
            ],
            "pid": null,
            "Position": "右键菜单",//菜单位置
            "IsSingleClick": null,
            "IsDoubleClick": null,
            "IsSelectClick": null
        },
        {
            "Id": "de260ea1-5f95-9bba-6cfa-ddbd8642bf0e",//JSON修改
            "Name": "修改",
            "BeforeTips": null,
            "SuccessTips": null,
            "ErrorTips": null,
            "DisableCondition": null, //禁用条件
            "HideCondition": null,
            "Icon": "",
            "OperGroupId": null,
            "OperSno": 2,
            "Operation": [
                {
                    "OperId": "e3b9257c-c274-4139-f090-def3d341b429", //【编辑资源明细显示】
                    "Type": null,
                    "Sno": 1,//序号
                    "Paras": [//过程参数
                        {
                            "Name": "f03bb50d-5b0b-fdd5-5034-8994f9ff783c",//【编辑位置】
                            "Value": "侧边栏"//侧边栏
                        },
                        {
                            "Name": "6082d312-5ea5-f41a-de63-36e303e695f4",//【字段信息】
                            "Value": "{\"display\":\"result\",\"code\":\"组件资源.当前列信息()\"}"//部件字段
                        },
                        {
                            "Name": "be81ec5c-225b-4ea3-a976-926c275f66a6", //【资源明细内容-表达式】
                            "Value": "{\"display\":\"result\",\"code\":\"组件资源.当前行明细()\"}"
                        }
                    ],
                    "RunExpress": null,
                    "RetValueName": "result",
                    "UseMemo": null
                },
                {
                    "OperId": "ee4651f8-7e40-11d9-8ee4-3c3ed9c525be", //【更新明细显示】
                    "Type": null,
                    "Sno": 2,
                    "Paras": [
                        {
                            "Name": "be81ec5c-225b-4ea3-a976-926c275f66a6", //【资源明细内容-表达式】
                            "Value": "{\"display\":\"result\",\"code\":\"result\"}" //表达式：result
                        }
                    ],
                    "RunExpress": null,
                    "RetValueName": null,
                    "UseMemo": null
                }
            ],
            "pid": null,
            "Position": "右键菜单",
            "IsSingleClick": null,
            "IsDoubleClick": null,
            "IsSelectClick": null
        },
        {
            "Id": "97fa1464-f3b1-96d7-6e01-6c5fbb6af74a",//JSON删除
            "Name": "删除",
            "BeforeTips": "确认要删除当前记录？",
            "SuccessTips": null,
            "ErrorTips": null,
            "DisableCondition": null,//禁用表达式
            "HideCondition": null,
            "Icon": "",
            "OperGroupId": null,
            "OperSno": 3,
            "Operation": [
                {
                    "OperId": "8f47c756-b7eb-ba51-ddbe-7bef888c7c8e", //删除明细显示
                    "Type": null,
                    "Sno": 1,//过程序号
                    "Paras": [
                        {
                            "Name": "be81ec5c-225b-4ea3-a976-926c275f66a6", //【资源明细内容-表达式】
                            "Value": "{\"display\":\"result\",\"code\":\"组件资源.当前行明细()\"}"//result
                        }
                    ],
                    "RunExpress": null,
                    "RetValueName": null,
                    "UseMemo": null
                }
            ],//菜单位置
            "pid": null,
            "Position": "右键菜单",
            "IsSingleClick": null,
            "IsDoubleClick": null,
            "IsSelectClick": null
        }
    ]

    /**
     * 设置数据
     * @param {Array} value 
     */
    set data(value) {
        this.#data = value;
        this.#InitDom();
    }

    /**
     * 获取数据
     * @returns {Array}
     */
    get data() {
        return this.#data;
    }

    /**
     * 获取当前行明细
     * @returns 
     */
    GetCurrentData() {
        let selectData = this.$dxTable.getSelectedRowsData();
        if (selectData && selectData.length > 0) {
            let data = this.$dxTable.getSelectedRowsData()[0];
            data = JSON.parse(JSON.stringify(data));
            return data;
        }
    }

    /**
     * 获取列信息
     * @returns 
     */
    GetColumns() {
        return this.$dxTable.option("columns");
    }

    /**
     * 插入一行数据到列表
     * @param {any} detailData 待插入的数据
     */
    InsertRowData(detailData) {
        if (!detailData) return;
        let mainItem;
        let ds = this.$dxTable.getDataSource();
        if (Array.prototype.isPrototypeOf(detailData)) {
            detailData.forEach(function (item, idx) {
                ds.store().insert(item);
            });
            mainItem = detailData[0];
        }
        else {
            mainItem = detailData;
            if (Array.isArray(mainItem) && mainItem.length > 0) {
                mainItem = mainItem[0];
            }
            ds.store().insert(mainItem);
        }
        this.$dxTable.getDataSource().reload();
        let _this = this;
        let key = this.$dxTable.option().keyExpr;
        if (key) {
            setTimeout(function () {
                _this.$dxTable.selectRows([mainItem[key]]);
                _this.$dxTable.navigateToRow(mainItem[key]);
            }, 10);
        }
    }

    /**
     * 更新行数据
     */
    UpdateRowData(rowData) {
        if (!rowData) return;
        let key = this.$dxTable.getSelectedRowKeys()[0];
        let curData = this.$dxTable.getSelectedRowsData()[0]
        if (!curData) return;
        let updateKeys = Object.keys(rowData);
        updateKeys.forEach(function (item, idx) {
            curData[item] = rowData[item];
        });
        let index = this.$dxTable.getRowIndexByKey(key);
        this.$dxTable.repaintRows([index]);
    }

    /**
     * 删除行数据
     */
    DeleteRowData(detailData) {
        if (!detailData) return;
        let index = this.$dxTable.getRowIndexByKey(detailData['resource_detail_id']);
        this.$dxTable.deleteRow(index);
    }

    #InitDom() {
        const _this = this;
        this.$container = $(`<div style="width:100%;height:calc(100vh - 100px);cursor: pointer;"></div>`);
        this.appendChild(this.$container[0]);

        // this.$toolbarContainer = $(`<div style="position: relative;top: 35px;z-index:999"></div>`);
        // this.$btnEditInTable = $(`<div class="dx-button-content"><i class="dx-icon dx-svg-icon"><svg t="1736582477944" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="6402" width="16" height="16"><path d="M896 128H128c-35.2 0-64 28.8-64 64v640c0 35.2 28.8 64 64 64h768c35.2 0 64-28.8 64-64V192c0-35.2-28.8-64-64-64zM352 832H128V672h224v160z m0-224H128V448h224v160z m0-224H128V224h224v160z m256 448H416V672h192v160z m0-224H416V448h192v160z m0-224H416V224h192v160z m288 448H672V672h224v160z m0-224H672V448h224v160z m0-224H672V224h224v160z" fill="currentColor" p-id="6403"></path></svg></i><span class="dx-button-text">在网格视图中编辑</span></div>`);
        // this.$toolbarContainer.append(this.$btnEditInTable);
        // this.$container.append(this.$toolbarContainer);
        this.$dataContainer = $(`<div style="width:100%;height:calc(100% - 40px);"></div>`);
        this.$container.append(this.$dataContainer);
        this.$rightBtnContainer = $(`<div></div>`);
        this.$container.append(this.$rightBtnContainer);
        this.#InitTable();

        // this.$btnEditInTable.click(function (e) {
        //     e.preventDefault();
        //     if (_this?.editInTable == true) {
        //         _this.editInTable = false;
        //         this.querySelector(".dx-button-text").textContent = "在网格视图中编辑";
        //     } else {
        //         _this.editInTable = true;
        //         this.querySelector(".dx-button-text").textContent = "退出网格视图编辑";
        //     }

        //     _this.#InitTable();
        // });


    }

    #InitTable() {
        const _this = this;
        this.$dataContainer.html("");
        const $dataContainer = $(`<div style="width:100%;height:100%;"></div>`);
        this.$dataContainer.append($dataContainer);
        this.#data.forEach(oneData => {
            if (!oneData.resource_detail_id) {
                oneData.resource_detail_id = guid();
            }
        });

        let option = {
            dataSource: this.#data,
            keyExpr: "resource_detail_id",
            selection: {
                mode: "single",
                showCheckBoxesMode: 'always'
            },
            // groupPanel: {//分组面板控制
            //     visible: true,
            //     allowColumnDragging: true,
            //     expandMode: "rowClick",
            //     emptyPanelText: "拖动列到此处进行分组"
            // },
            // paging: {
            //     enabled: false
            // },
            // 编辑时配置
            editing: {
                confirmDelete: false
            },
            searchPanel: {
                visible: true,
                placeholder: "搜索"
            },
            scrolling: {
                mode: 'virtual'
            },
            allowColumnReordering: true,
            allowColumnResizing: true,
            columnResizingMode: "widget",
            columnAutoWidth: true,
            height: "100%",
            noDataText: "无数据",
            rowAlternationEnabled: true,
            cacheEnabled: true,
            hoverStateEnabled: false,
            focusedRowEnabled: true,
            showBorders: true,
            columns: this.#GetTableColumns(),
            onContentReady(e) {
                //初始化右键菜单
                _this.#GetRightBtnInfo();
            }
        }
        this.$dxTable = $dataContainer.dxDataGrid(option).dxDataGrid("instance");

        //右键选中处理
        this.onmousedown = function (e) {
            if (e.buttons == 2) {
                let tr = e.target.closest("tr");
                if (tr) {
                    let uniqueId = tr.getAttribute("data-uniqueid");
                    if (uniqueId) {
                        _this.$dxTable.selectRows([uniqueId], false);
                    }
                }
            }
        };
    }

    /**
     * 获取表格的列
     */
    #GetTableColumns() {
        const _this = this;
        let columns = [];
        if (this.#data && this.#data.length > 0) {
            let colData = this.#data[0];
            for (let key in colData) {
                if (key != "resource_detail_id") {
                    columns.push(
                        {
                            dataField: key,
                            caption: key,
                            dataType: this.#GetDataType(key),
                            cellTemplate: (tdDom, tdMsg) => {
                                tdDom[0].parentElement.setAttribute('data-uniqueid', tdMsg.key);
                                const { column, data } = tdMsg;
                                const dataType = column.dataType;
                                const $mark = $(`<${dataType.DataUseTypeLable} type="${dataType.DataUseInputType}" value="${data[column.dataField]}" ${_this.editInTable == true ? "" : 'disabled="disabled"'}><${dataType.DataUseTypeLable}>`);
                                tdDom.append($mark);
                            },
                        }
                    )
                }
            }
        }
        return columns;
    }

    /**
     * 获取数据类型
     * @param {*} dataField 
     */
    #GetDataType(dataField) {
        for (let i = 0; i < this.#data.length; i++) {
            const oneData = this.#data[i];
            if (oneData[dataField]) {
                let type;
                if (!isNaN(Number(oneData[dataField])) && !isNaN(parseFloat(oneData[dataField]))) {
                    type = this.#dataType.普通数字;
                } else if (typeof oneData[dataField] === 'boolean') {
                    type = this.#dataType.复选框模式;
                } else {
                    if (this.#IsColor(oneData[dataField])) {
                        type = this.#dataType.带选择器颜色;
                    } else if (this.#IsDate(oneData[dataField])) {
                        type = this.#dataType.日期时间;
                    } else {
                        type = this.#dataType.单行文本;
                    }
                }
                return type;
            }
        };
    }

    /**
     * 判断数据是否是颜色类型
     * @param {*} color 
     * @returns 
     */
    #IsColor(color) {
        // 十六进制颜色验证
        const hexPattern = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
        if (hexPattern.test(color)) {
            return true;
        }

        // RGB颜色验证
        const rgbPattern = /^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/;
        const rgbMatch = rgbPattern.exec(color);
        if (rgbMatch &&
            rgbMatch[1] >= 0 && rgbMatch[1] <= 255 &&
            rgbMatch[2] >= 0 && rgbMatch[2] <= 255 &&
            rgbMatch[3] >= 0 && rgbMatch[3] <= 255) {
            return true;
        }

        // RGBA颜色验证
        const rgbaPattern = /^rgba\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*([01]|0\.\d+)\s*\)$/;
        const rgbaMatch = rgbaPattern.exec(color);
        if (rgbaMatch &&
            rgbaMatch[1] >= 0 && rgbaMatch[1] <= 255 &&
            rgbaMatch[2] >= 0 && rgbaMatch[2] <= 255 &&
            rgbaMatch[3] >= 0 && rgbaMatch[3] <= 255 &&
            (rgbaMatch[4] === '0' || rgbaMatch[4] === '1' || (rgbaMatch[4] >= 0 && rgbaMatch[4] <= 1))) {
            return true;
        }

        return false;
    }

    #IsDate(str) {
        // 匹配YYYY-MM-DD格式的日期
        // 匹配其他可能的日期格式（这里仅作为一个简单示例）
        // 可以根据需要添加更多正则表达式

        // 如果字符串匹配YYYY-MM-DD格式，则尝试解析
        if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(str) || /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(str) || /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(str) || /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(str)) {
            const date = new Date(str);
            // 检查Date对象是否为有效日期
            return !isNaN(date);
        }
        // 如果需要支持更多日期格式，可以在这里添加更多的逻辑

        // 如果不匹配，返回false
        return false;
    }

    #GetRightBtnInfo() {
        const contextButtons = [];
        this.#rightBtnConfig.forEach(oper => {
            const icon = oper.Icon || (["新增", "修改", "删除"].includes(oper.Name) ? `/imags/${oper.Name}.png` : "/imags/默认.png");
            let oneOper = {
                id: oper.Id,
                beginGroup: false,
                caption: oper.Name,
                text: oper.Name,
                src: icon,
                data: oper,
                showing: true,
                // disable: getDisableHandler(oper),
            }

            contextButtons.push(oneOper);
        });

        this.#BindContextMenu(contextButtons);
    }

    /**
     * 绑定右键菜单
     */
    #BindContextMenu(menuItems) {
        let _this = this;
        _this.$rightBtnContainer.dxContextMenu({
            dataSource: menuItems,
            width: 200,
            target: _this.$dataContainer,
            itemTemplate: function (itemData, itemIndex, itemElement) {
                let menuCaption = itemData.caption;
                //菜单标题
                if (!menuCaption) {
                    menuCaption = itemData.text;
                }
                let template = "";

                if (menuCaption == "-") {
                    template = $('<div class="menuCaption" style="width:100%;height:1px;background-color:var(--Lines);" disabled="true"></div>');
                }
                else {
                    template = $('<div title="' + (itemData?.title ?? "") + '" id="' + itemData.text + '"></div>');
                    let hasIcon = false;

                    //图片类
                    if (itemData.icon) {
                        template.append('<span class="' + itemData.icon + '"></span>');
                        hasIcon = true;
                    }

                    //iconHtml类
                    if (itemData.iconHtml) {
                        template.append(itemData.iconHtml);
                        hasIcon = true;
                    }

                    //图片路径
                    if (itemData.src) {
                        try {
                            let src = JSON.parse(itemData.src);
                            let fileurl = TeamApi.GetFileServer();
                            if (Array.isArray(src) && src.length > 0) {
                                template.append('<img src="' + fileurl + "/File?fileid=" + src[0].fileid + '">');
                                hasIcon = true;
                            }
                        } catch (ex) {
                            //默认图标
                            template.append('<img src="' + itemData.src + '">');
                            hasIcon = true;
                        }
                    }

                    template.append('<span class="menuCaption">' + menuCaption + '</span>');

                    if (itemData.items && itemData.items.length > 0) {
                        template.append("<span>&emsp;▶</span>");
                    }
                }
                return template;
            },
            onItemClick: function (e) {
                e.component.hide();
                let item = e.itemData;
                if (item.items && item.items.length > 0) return;  //有下级时，不响应上级操作
                if (item) {
                    //新操作调用方式
                    OperationExec.Call(item.data, _this);
                }
            },

            // onShowing: function (e) {
            //     if (!menuItems) return;

            //     if (!_this.#showingMenu) {
            //         _this.#showingMenu = true;
            //         menuItems.forEach(function (item, idx) {
            //             if (typeof (item.showing) == "function") item.showing(item, e);

            //             if (typeof (item.disable) == "function") item.disable(item, e);
            //         });
            //         e.component.getDataSource().reload().then(() => {
            //             setTimeout(() => {
            //                 _this.#showingMenu = false;
            //             }, 100);
            //         })
            //     }

            // },
        });
    }

    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-dragdatalist', zlDragdatalist);
    }
}

//用于测试
//zlHtmlElement.zlCustomRegister('zl-dragdatalist',
//    zlDragdatalist
//)