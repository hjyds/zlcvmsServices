import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsElement } from "/runtime/module/elementBase.js?v=[import-ver]";

export class zlLink extends zlHrsElement {

    constructor() {
        super();
    }

    static links = {
        css: ["/runtime/module/zllink/zllink.css?v=[import-ver]"],
        js: [],
    };

    container = null;
    mainPartSelect = null;
    lowerPartSelect = null;
    tableInstance = null;
    /**
     * 联动的基础数据
     * {
     *  componentId: item.Id,
     *  componentName: item.Name,
     *  linkType: item.LinkType,
     *  linkFields: item.GetLinkFields(),//[{field:xxx,fieldName:xxx}]
     * }
     */
    linkBaseData = [];
    #dataChangeFun = () => { }
    /**
     * 联动的数据
     * {
     *  Id: 主键,
     *  MainPart: 部件,
     *  LinkField: 部件字段,
     *  LowerPart: 联动部件,
     *  ToLinkField: 联动部件字段,
     * }
     */
    linkData = [];

    setDataChange(dataChangeFun) {
        this.#dataChangeFun = dataChangeFun;
    }

    dataChange() {
        if (this.#dataChangeFun && typeof this.#dataChangeFun == 'function') {
            this.#dataChangeFun(this.linkData);
        }
    }

    onEditChange = null;

    connectedCallback() { }

    /**
     * 创建容器
     */
    #CreateContainer() {
        if (this.container) return;
        this.container = $("<div></div>");
        this.container.addClass("zl-link-container");
        //将container插入为第一个子元素
        this.container.appendTo(this);
        this.container.html(`
            <div class="zl-table"></div>
            `);
    }

    Init({ linkBaseData, linkData, onEditChange, componentInstanceList }) {
        this.componentInstanceList = componentInstanceList;
        this.linkBaseData = linkBaseData;
        this.linkData = JSON.parse(JSON.stringify(linkData)) || [];
        this.onEditChange = onEditChange;
        // this.linkData.forEach(item => {
        //     item.LinkField = item.LinkField.split(",");
        //     item.ToLinkField = item.ToLinkField.split(",");
        // });
        this.#CreateContainer();
        this.#InitTable();
    }

    GetData() {
        let data = this.linkData;
        // data.forEach(item => {
        //     item.LinkField = item.LinkField.join(",");
        //     item.ToLinkField = item.ToLinkField.join(",");
        // });
        return data;
    }


    #InitTable() {
        let table = this.container.find(".zl-table");
        let _this = this;

        // 移除原有的新增按钮相关代码
        // this.container.find('.zl-link-add-btn').remove();
        // let $addBtn = $('<button type="button" class="zl-link-add-btn" style="margin-bottom:10px;float:right;">新增</button>');
        // $addBtn.on('click', function () {
        //     _this.showCustomAddDialog();
        // });
        // this.container.prepend($addBtn);

        let dxConfig = {
            dataSource: _this.linkData,
            columns: [
                {
                    dataField: "MainPart",
                    caption: "部件",
                    width: 150,
                    cellTemplate: (container, options) => {
                        let row = options.data;
                        let componentId = row?.MainPart;
                        let showText = "";
                        if (componentId) {
                            showText = _this.linkBaseData.find(
                                m => m.componentId === componentId,
                            )?.componentName;
                        }
                        container.html(`<span>${showText}</span>`);
                    },
                },
                {
                    dataField: "LinkField",
                    caption: "部件字段",
                    cellTemplate: (container, options) => {
                        let row = options.data;
                        if (row.LinkFieldType == 1 && row.LinkFieldExp) {
                            let obj = JSON.parse(decodeURIComponent(row.LinkFieldExp));
                            container.html(`<span>${obj?.display}</span>`);
                            return;
                        }
                        let id = row?.LinkField || [];
                        let field = _this.linkBaseData
                            .find(m => m.componentId === row.MainPart)
                            ?.linkFields(true).find(m => m.field === id);
                        container.html(`<span>${field?.fieldName}</span>`);
                    },
                },
                {
                    dataField: "LowerPart",
                    caption: "联动部件",
                    width: 150,
                    cellTemplate: (container, options) => {
                        let row = options.data;
                        let componentId = row?.LowerPart;
                        let showText = "";
                        if (componentId) {
                            showText = _this.linkBaseData.find(
                                m => m.componentId === componentId,
                            )?.componentName;
                        }
                        container.html(`<span>${showText}</span>`);
                    },
                },
                {
                    dataField: "ToLinkField",
                    caption: "联动部件字段",
                    cellTemplate: (container, options) => {
                        let row = options.data;
                        let fieldNames = [];
                        const getFieldName = (id) => {
                            const fields = _this.linkBaseData.find(m => m.componentId === row.LowerPart)
                                ?.linkFields() || [];
                            fields.unshift({
                                field: "ab71cc8f-a3fb-4c3c-bf3e-1cb0a6cb8d42",
                                fieldName: "资源时间点"
                            });
                            let field = fields
                                .find(m => m.field === id);
                            return field?.fieldName;
                        }
                        if (row.LinkFieldType == 1) {
                            for (let i = 0; i < row.ToLinkFieldArr.length; i++) {
                                let id = row.ToLinkFieldArr[i];
                                fieldNames.push(getFieldName(id));
                            }
                        }
                        else {
                            let id = row?.ToLinkField || '';
                            fieldNames = [getFieldName(id)];
                        }

                        fieldNames = fieldNames.filter(m => m);
                        container.html(`<span>${fieldNames.join(',')}</span>`);
                    },
                },
                {
                    caption: "多值联动方式",
                    width: 140,
                    cellTemplate: function (container, options) {
                        const isOr = options.data?.linkConditionType == 2 ? "或者" : "并且";
                        container.text(isOr);
                    }
                },
                {
                    caption: "操作",
                    type: "buttons",
                    width: 140,
                    cellTemplate: function (container, options) {
                        $('<a href="javascript:void(0)" style="margin-right:8px;">编辑</a>')
                            .on('click', function () {
                                _this.showCustomEditDialog(options.data);
                            })
                            .appendTo(container);
                        $('<a href="javascript:void(0)" style="color:red;">删除</a>')
                            .on('click', function () {
                                layer.confirm('确定要删除该联动配置吗？', { icon: 3, title: '提示' }, function (index) {
                                    // 删除数据
                                    let idx = _this.linkData.findIndex(item => item.Id === options.data.Id);
                                    if (idx !== -1) {
                                        _this.linkData.splice(idx, 1);
                                        _this.tableInstance.refresh();
                                        _this.dataChange();
                                    }
                                    layer.close(index);
                                });
                            })
                            .appendTo(container);
                    }
                }
            ],
            editing: {
                mode: "popup",
                allowUpdating: false, // 禁用dx自带编辑
                allowDeleting: true,
                allowAdding: false, // 禁用dx自带新增
            },
            selection: {
                mode: "single",
            },
            searchPanel: {
                visible: true,
            },
            allowColumnReordering: true,
            columnAutoWidth: true,
            allowColumnResizing: true,
            height: "100%",
            noDataText: "没有任何数据",
            hoverStateEnabled: true,
            showBorders: true,
            onToolbarPreparing: function (e) {
                e.toolbarOptions.items.push({
                    location: "after",
                    widget: "dxButton",
                    options: {
                        text: "新增",
                        icon: "add",
                        type: "default",
                        stylingMode: "contained",
                        onClick: function () {
                            _this.showCustomAddDialog();
                        }
                    }
                });
            }
        };
        this.tableInstance = table
            .dxDataGrid(dxConfig)
            .dxDataGrid("instance");
    }

    showCustomDialog(rowData, title, onSave) {
        let _this = this;
        let expressionEle = null;
        // 构建弹窗HTML，两行四列布局，表达式联动按钮放右上角
        let html = `
            <div style="position:relative;">
                <div id="zl-link-add-expr-switch">
                    <label class="zl-link-add-expr-switch-label">
                        <input type="checkbox" id="zl-link-add-expr-mode">表达式联动
                    </label>
                </div>
                <div class="zl-link-add-form">
                    <div class="zl-link-add-row">
                        <div class="zl-link-row">
                            <label>部件：</label>
                            <div id="zl-link-add-mainpart"></div>
                        </div>
                        <div class="zl-link-row zl-link-add-linkfield-normal">
                            <label id="zl-link-add-linkfield-label">部件字段：</label>
                            <div id="zl-link-add-linkfield" ></div>
                        </div>
                        <div class="zl-link-row zl-link-add-linkfield-expr" style="display:none;">
                            <label id="zl-link-add-linkfield-label">部件字段(表达式)：</label>
                            <div id="zl-link-add-linkfield-multi" >
                                <hrs-expressiontext class="Data" placeholder="请输入表达式返回数组" type="text" data-id="cb19dc3d-ae75-0d73-ac0c-aed479b79a06" data-showname="部件字段(表达式)" 
                                    data-environment="b2dcaada-721c-4094-ab80-b1cc8c19df4a" 
                                    data-environment-component="e73a6c2d-c9a4-4b15-b564-80c4c831c8e2,d8527313-93d1-47a5-a0d9-6899bbd37a71,c71b97d2-9cb1-4b04-8e02-25358415956d,e8b1d7d8-067f-4209-ad09-3912aacef9a6,dbca1e1b-7765-4a8f-abb3-2337f555bf25,dcf96ba4-2d1a-475e-9960-f73e5081eb50,a9770b75-a6ed-4958-afb7-594d74d9f0ca,d61943d0-b0f7-4e40-b954-d5d2682ac4ef,bd1803d6-cdfd-496a-894b-a229f82c0b2c"
                                >
                                </hrs-expressiontext>
                            </div>
                        </div>
                    </div>
                    <div class="zl-link-add-row">
                        <div class="zl-link-row">
                            <label>联动部件：</label>
                            <div id="zl-link-add-lowerpart" ></div>
                        </div>
                        <div class="zl-link-row zl-link-add-tolinkfield-normal">
                            <label id="zl-link-add-tolinkfield-label">联动部件字段：</label>
                            <div id="zl-link-add-tolinkfield" ></div>
                        </div>
                        <div class="zl-link-row zl-link-add-expr--div">
                            <label id="zl-link-add-tolinkfield-label">多值联动方式：</label>
                            <label class="zl-link-add-expr--label">
                                <input type="radio" name="addExprRadio" class="zl-link-add-expr--radio mulValuesLink" value="1" checked="true">
                                并且
                            </label>
                                <label class="zl-link-add-expr--label">
                                <input type="radio" name="addExprRadio" class="zl-link-add-expr--radio mulValuesLink" value="2">
                                或者
                            </label>
                        </div>
                         <div class="zl-link-row zl-link-add-tolinkfield-multi-div" style="display:none;">
                            <label id="zl-link-add-tolinkfield-label">联动部件字段(多选)：</label>
                            <div id="zl-link-add-tolinkfield-multi" ></div>
                        </div>
                    </div>
                    <div style="color:red;min-height:20px;" id="zl-link-add-err"></div>
                </div>
            </div>`;
        layer.open({
            type: 1,
            title: title,
            area: ['650px', '340px'],
            shadeClose: false,
            content: html,
            zIndex: 103,
            btn: ['保存', '取消'],
            yes: function (index, layero) {
                // 校验和收集数据
                let mainPart = layero.find("#zl-link-add-mainpart").dxSelectBox("instance").option("value");
                let linkField = layero.find("#zl-link-add-linkfield").dxSelectBox("instance").option("value");
                let lowerPart = layero.find("#zl-link-add-lowerpart").dxSelectBox("instance").option("value");
                let toLinkField = layero.find("#zl-link-add-tolinkfield").dxSelectBox("instance").option("value");
                let toLinkFieldMulti = layero.find("#zl-link-add-tolinkfield-multi").dxTagBox("instance").option("value");
                let isExpr = layero.find('#zl-link-add-expr-mode').prop('checked');
                const expValue = expressionEle.value;
                let linkConditionType = layero.find('input.mulValuesLink:checked').val();
                // 校验
                if (!mainPart) return layer.msg('请选择部件');
                if (!lowerPart) return layer.msg('请选择联动部件');
                if (isExpr) {
                    if (!expValue) return layer.msg('请输入表达式');
                    if (!toLinkFieldMulti || toLinkFieldMulti.length == 0) return layer.msg('请选择联动部件字段');
                }
                else {
                    if (!linkField) return layer.msg('请选择部件字段');
                    if (!toLinkField) return layer.msg('请选择联动部件字段');
                }
                // 新增或编辑
                if (rowData) {
                    rowData.MainPart = mainPart;
                    rowData.LinkField = linkField;
                    rowData.LowerPart = lowerPart;
                    rowData.ToLinkField = toLinkField;
                    rowData.LinkFieldType = isExpr ? 1 : 0;
                    rowData.ToLinkFieldArr = toLinkFieldMulti;
                    rowData.LinkFieldExp = expValue;
                    rowData.linkConditionType = linkConditionType;
                    onSave && onSave(rowData, false);
                } else {
                    let newRow = {
                        Id: guid(),
                        MainPart: mainPart,
                        LinkField: linkField,
                        LowerPart: lowerPart,
                        ToLinkField: toLinkField,
                        LinkFieldType: isExpr ? 1 : 0,
                        ToLinkFieldArr: toLinkFieldMulti,
                        LinkFieldExp: expValue,
                        linkConditionType: linkConditionType,
                    };
                    onSave && onSave(newRow, true);
                }
                layer.close(index);
            },
            btn2: function (index, layero) {
                // 取消
                layer.close(index);
            },
            success: function (layero, index) {
                let $mainPart = layero.find('#zl-link-add-mainpart');
                let $mainField = layero.find('#zl-link-add-linkfield');
                let $lowerPart = layero.find('#zl-link-add-lowerpart');
                let $lowerField = layero.find('#zl-link-add-tolinkfield');
                let $lowerFieldMulti = layero.find('#zl-link-add-tolinkfield-multi');
                let linkWayRadios = layero.find('input.mulValuesLink');
                expressionEle = layero.find('hrs-expressiontext')[0];

                let isExpr = rowData && rowData.LinkFieldType === 1;
                layero.find('#zl-link-add-expr-mode').prop('checked', isExpr);
                _this.switchLinkType(layero, isExpr);

                let mainPartInstance = null;
                let mainFieldInstance = $mainField.dxSelectBox({
                    dataSource: [],
                    searchEnabled: true,
                    displayExpr: "fieldName",
                    valueExpr: "field",
                    placeholder: "请选择联动字段",
                    value: null,
                    onValueChanged: function (e) {
                        mainFieldChange({
                            MainPart: mainPartInstance.option("value"),
                            LinkField: e.value,
                            LowerPart: lowerPartInstance.option("value"),
                            ToLinkField: lowerFieldInstance.option("value"),
                        })
                    }
                }).dxSelectBox('instance');

                let lowerPartInstance = null;

                let lowerFieldInstance = $lowerField.dxSelectBox({
                    dataSource: [],
                    searchEnabled: true,
                    displayExpr: "fieldName",
                    valueExpr: "field",
                    placeholder: "请选择被联动字段",
                    value: null
                }).dxSelectBox('instance');
                let lowerFieldMultiInstance = $lowerFieldMulti.dxTagBox({
                    dataSource: [],
                    searchEnabled: true,
                    displayExpr: "fieldName",
                    valueExpr: "field",
                    placeholder: "请选择被联动字段(可多选)",
                    value: []
                }).dxTagBox('instance');

                const mainFieldChange = (row) => {
                    // 如果是表达式联动模式，不处理
                    if (layero.find('#zl-link-add-expr-mode').prop('checked')) return;
                    const mainPartId = row.MainPart;
                    // 刷新联动部件
                    let lowerData = _this.linkBaseData.filter(m => (m.linkType == 1 || m.linkType == 3) && m.componentId != mainPartId && m.canLowerPart(mainPartId, row.LinkField));
                    lowerPartInstance.option({
                        dataSource: lowerData,
                        value: row.LowerPart ? row.LowerPart : null
                    });
                    lowerPartChange(row);
                }


                const mainPartChange = (row) => {
                    const mainPartId = row.MainPart;
                    const componentItem = _this.componentInstanceList.find(m => m.Id == mainPartId);
                    if (componentItem) {
                        const viewId = componentItem.Resource?.ViewId;
                        expressionEle.value = row.LinkFieldExp ?? ''
                        //设置表达式资源类型
                        if (viewId) {
                            //expressionEle.setAttribute("data-resourcetypeid", resTypeId);
                            expressionEle.setAttribute("data-viewid", viewId);
                            const udsCodeId = componentItem.Resource.UdsCodeId;
                            //存在圈id，并且和本圈不一样，就是跨圈。
                            if(udsCodeId && udsCodeId != webapi.udsCodeId) {
                                expressionEle.setAttribute("data-udscodeid", udsCodeId);
                            }
                        } else {
                            expressionEle.removeAttribute("data-resourcetypeid");
                        }
                    }
                    // 设置多值联动
                    linkWayRadios.each((index, ele) => {
                        if (row.linkConditionType == $(ele).val()) {
                            $(ele).prop('checked', true);
                        }
                    })
                    // 刷新部件字段
                    let base = _this.linkBaseData.find(m => m.componentId == mainPartId);
                    let fields = base && base.linkFields ? base.linkFields(true) : [];
                    // 去重

                    let uniqueMap = new Map(fields.map(item => [item.field, item]));
                    fields = Array.from(uniqueMap.values());
                    //赋值
                    mainFieldInstance.option({
                        dataSource: fields,
                        value: row.LinkField ? row.LinkField : null
                    });
                    // 如果是表达式联动模式，刷新联动部件和联动字段
                    if (layero.find('#zl-link-add-expr-mode').prop('checked')) {
                        // 刷新联动部件
                        let lowerData = _this.linkBaseData.filter(m => (m.linkType == 1 || m.linkType == 3) && m.componentId != mainPartId);
                        lowerPartInstance.option({
                            dataSource: lowerData,
                            value: row.LowerPart ? row.LowerPart : null
                        });
                        lowerPartChange(row);
                    }
                    else {
                        if (row.LinkField) {
                            mainFieldChange(row);
                        }
                    }
                }

                // 渲染主部件 dxSelectBox
                mainPartInstance = $mainPart.dxSelectBox({
                    dataSource: _this.linkBaseData.filter(m => m.linkType == 1 || m.linkType == 2),
                    searchEnabled: true,
                    displayExpr: "componentName",
                    valueExpr: "componentId",
                    placeholder: "请选择联动部件",
                    value: rowData ? rowData.MainPart : null,
                    onValueChanged: function (e) {
                        mainPartChange({
                            MainPart: e.value,
                            LinkField: null,
                            LowerPart: null,
                            ToLinkField: null,
                            ToLinkFieldArr: []
                        });
                    }
                }).dxSelectBox("instance");

                const lowerPartChange = (row) => {
                    const lowerPartId = row.LowerPart;

                    let base = _this.linkBaseData.find(m => m.componentId == lowerPartId && m.canLowerPart(row.MainPart, row.LinkField));
                    let fields = (base && base.linkFields) ? base.linkFields() : [];
                    fields.unshift({
                        field: "ab71cc8f-a3fb-4c3c-bf3e-1cb0a6cb8d42",
                        fieldName: "资源时间点"
                    });
                    // 去重
                    let uniqueMap = new Map(fields.map(item => [item.field, item]));
                    fields = Array.from(uniqueMap.values());

                    lowerFieldInstance.option({
                        dataSource: fields,
                        value: row.ToLinkField ? row.ToLinkField : null
                    });

                    lowerFieldMultiInstance.option({
                        dataSource: fields,
                        value: row.ToLinkFieldArr ? row.ToLinkFieldArr : []
                    });
                }
                // 渲染联动部件 dxSelectBox
                lowerPartInstance = $lowerPart.dxSelectBox({
                    dataSource: [],
                    searchEnabled: true,
                    displayExpr: "componentName",
                    valueExpr: "componentId",
                    placeholder: "请选择",
                    value: rowData ? rowData.LowerPart : null,
                    onValueChanged: function (e) {
                        lowerPartChange({
                            MainPart: mainPartInstance.option("value"),
                            LinkField: mainFieldInstance.option("value"),
                            LowerPart: e.value,
                        });
                    }
                }).dxSelectBox("instance");

                layero.find('#zl-link-add-expr-mode').change(function () {
                    let isExpr = $(this).prop('checked');
                    _this.switchLinkType(layero, isExpr);
                    let currentMainPart = mainPartInstance.option("value");
                    if (currentMainPart) {
                        mainPartChange({
                            MainPart: currentMainPart,
                            LinkField: mainFieldInstance.option("value"),
                            LowerPart: lowerPartInstance.option("value"),
                            ToLinkField: lowerFieldInstance.option("value"),
                            ToLinkFieldArr: lowerFieldMultiInstance.option("value"),
                            LinkFieldExp: expressionEle.value,
                            linkConditionType: layero.find('input.mulValuesLink:checked').val()
                        });
                    }
                });


                if (rowData)
                    mainPartChange(rowData)
            }
        });
    }

    switchLinkType(layero, isExpr) {
        if (isExpr) {
            layero.find('.zl-link-add-linkfield-expr').show();
            layero.find('.zl-link-add-tolinkfield-multi-div').show();
            layero.find('.zl-link-add-linkfield-normal').hide();
            layero.find('.zl-link-add-tolinkfield-normal').hide();
        } else {
            layero.find('.zl-link-add-linkfield-expr').hide();
            layero.find('.zl-link-add-tolinkfield-multi-div').hide();
            layero.find('.zl-link-add-linkfield-normal').show();
            layero.find('.zl-link-add-tolinkfield-normal').show();
        }
    }

    showCustomAddDialog() {
        this.showCustomDialog(null, '新增联动', (newRow, isAdd) => {
            if (isAdd) {
                this.linkData.push(newRow);
            }
            // this.tableInstance.option("dataSource", this.linkData);
            this.tableInstance.refresh();
            this.dataChange();
        });
    }

    showCustomEditDialog(rowData) {
        this.showCustomDialog(rowData, '编辑联动', (editRow, isAdd) => {
            this.tableInstance.refresh();
            this.dataChange();
        });
    }

    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-link', zlLink);
    }
}

//zlHtmlElement.zlCustomRegister(
//    "zl-link",
//    zlLink
//);
