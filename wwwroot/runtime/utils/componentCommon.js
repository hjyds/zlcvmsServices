//=====================================
//创 建 人：CQS
//创建时间：2025-05-28 17:49:59
//功能说明：部件公共方法，有些方法可能在部件中使用，也可能在组件中使用，就写在这里
//=====================================

"use strict";
import { publicConstVar } from "/runtime/utils/resconstvar.js?v=[import-ver]"
import { SingleRecord } from "/runtime/utils/singleRecord.js?v=[import-ver]";

/**
 * 编辑资源属性
 */
class DataProperty {
    constructor(option) {
        this.#option = option;
        this.#dataTypeBase = webapi.GetDataTypeBaseNew();
    }
    #option = {
        type: "", //viewProperty-视图属性，resourceProperty-资源明细附加属性
        container: undefined,//容器（jquery对象）,
        view: undefined,//视图信息
        viewShow: undefined,//视图展现
        column: undefined,//修改列时传入的需要修改的列的信息
        component: undefined,//组件对象
        data: undefined,//数据,编辑资源明细属性时传入的单个资源明细数据
        save_sign: undefined,//保存标记
        okCallBack: undefined,//回调函数
        cancelCallBack: undefined,//回调函数
    };

    //数据类型转换规则
    #dataTypeConvert = {
        "c76fb98e-3b17-bbb5-85e8-5ec248c8ae56": [    //数字
            "b4009c86-e597-099b-f74a-8442749747e5", //文本
            "c0cbab8a-f85a-e02e-332c-359a446c2780"  //是否
        ],
        "b4009c86-e597-099b-f74a-8442749747e5": [    //文本
            "c76fb98e-3b17-bbb5-85e8-5ec248c8ae56", //数字
            "c0cbab8a-f85a-e02e-332c-359a446c2780",  //是否
            "c863c7d2-85c4-4871-1bf7-73cdf6dcad83"  //选项
        ],
        "f1b2189e-9b02-8ae9-9f81-608df49a1e29": [    //日期
            "c76fb98e-3b17-bbb5-85e8-5ec248c8ae56", //数字
            "b4009c86-e597-099b-f74a-8442749747e5", //文本
        ],
        "c863c7d2-85c4-4871-1bf7-73cdf6dcad83": [    //选项
            "b4009c86-e597-099b-f74a-8442749747e5", //文本
        ],
        "c0cbab8a-f85a-e02e-332c-359a446c2780": [    //是否
            "c76fb98e-3b17-bbb5-85e8-5ec248c8ae56", //数字
            "b4009c86-e597-099b-f74a-8442749747e5", //文本
        ]
    }

    //数据类型
    #dataTypeBase = [];
    #attributeProperties;//选项视图属性
    #compositeLabelConsist;//复合属性组成

    /**
     * 初始化属性编辑器
     */
    Init() {
        let _this = this;

        if (_this.#option.view.is_show_deco_prop == true && this.#option.type == "viewProperty") {
            this.columnPropertyView = this.#GetDecoViewIdByResTypeId();
        }

        //获取默认列名
        let defaultColumnNames = "新增列";
        let addIndex = 0;
        const viewColumns = this.#option.view.view_columns;
        let findColumn = viewColumns.find(m => m.column_display_name == defaultColumnNames);
        while (findColumn) {
            addIndex++;
            defaultColumnNames = "新增列" + addIndex;
            findColumn = viewColumns.find(m => m.column_display_name == defaultColumnNames);
        }

        this.#option.container.html("");
        let $markContainer = $('<div class="zl-qmlist-mark-container"></div>');
        let html = `
                    <div class="zl-qmlist-mark-item-group">
                        <span class="zl-qmlist-mark-item-group-title">基础<span class="zl-qmlist-uneditable-label" style="display: none;">（公共属性不能修改基础属性）</span></span>
                        <div class="zl-qmlist-mark-item">
                            <span class="zl-modal-label zl-qmlist-mark-label">列名</span>
                            <input type="text" class="Data zl-modal-input zl-qmlist-mark-input column-name" value="${defaultColumnNames}" placeholder="请输入列名"/>
                        </div>
                        <div class="zl-qmlist-mark-item">
                            <span class="zl-modal-label zl-qmlist-mark-label">数据基类</span>
                            <div class="zl-qmlist-mark-input base-data-type"></div>
                        </div>
                        <div class="zl-qmlist-mark-item">
                            <span class="zl-modal-label zl-qmlist-mark-label">数据类型</span>
                            <div class="zl-qmlist-mark-input use-data-type"></div>
                        </div>
                    </div>`;
        //选项值域设置
        html = html + `
                    <div class="zl-qmlist-mark-item-group zl-qmlist-mark-table-item-group">
                         <span class="zl-qmlist-mark-item-group-title">选项值域</span>
                        <div class="zl-qmlist-mark-table-item">
                            <div class="zl-qmlist-option-container">
                                <table class="zl-qmlist-option-table">
                                </table>
                            </div>

                            <div class="zl-qmlist-mark-item cascading-deletion-container">
                                <span class="zl-modal-label zl-qmlist-mark-label">是否级联删除</span>
                                <input type="checkbox" class="Data zl-modal-input zl-qmlist-mark-input cascading-deletion">
                            </div>
                            <div class="zl-qmlist-mark-item cascading-deletion-container">
                                <span class="zl-modal-label zl-qmlist-mark-label">级联删除方式</span>
                                <div class="Data zl-modal-input zl-qmlist-mark-input cascading-deletion-type"></div>
                            </div>
                            <div class="zl-qmlist-mark-item open-url-container">
                                <span class="zl-modal-label zl-qmlist-mark-label">弹出URL</span>
                                <div class="Data zl-modal-input zl-qmlist-mark-input open-url"></div>
                            </div>

                            <span class="zl-qmlist-option-add">+ 添加选项</span>
                        </div>
                    </div>`;
        //复合属性组成中的定义常量
        html = html + `
                    <div class="zl-qmlist-mark-item-group zl-qmlist-mark-composite-label-consist-group" style="display: none;">
                        <span class="zl-qmlist-mark-item-group-title zl-qmlist-mark-composite-label-consist-title">复合组成常量</span>
                        <div class="zl-qmlist-mark-composite-label-consist">
                            
                        </div>
                    </div>`;
        //其他属性特性
        html = html + `
                    <div class="zl-qmlist-mark-item-group zl-qmlist-mark-more-property-group" style="display: none;">
                        <span class="zl-qmlist-mark-item-group-title zl-qmlist-mark-more-property-group-title">更多选项</span>
                        <div class="zl-qmlist-mark-more-property">
                            
                        </div>
                    </div>`;
        //修饰属性设置
        if (this.columnPropertyView) {
            html = html + `
                    <div class="zl-qmlist-mark-item-group">
                        <span class="zl-qmlist-mark-item-group-title">修饰属性</span>
                        <div class="zl-qmlist-mark-deco-prop-item">
                            <div class="zl-qmlist-deco-prop-container">
    
                            </div>
                        </div>
                    </div>`;
        }

        $markContainer.html(html);
        this.#option.container.append($markContainer);
        let $btnContainer = $('<div class="zl-qmlist-btn-container"></div>');
        html = `
                <button class="zl-btn zl-primary zl-qmlist-mark-btn-save">保存</button>
                <button class="zl-btn zl-qmlist-mark-btn-cancel">取消</button>
                `
        $btnContainer.html(html);
        this.#option.container.append($btnContainer);

        let $uneditable = $markContainer.find(".zl-qmlist-uneditable-label");
        let $columnNameDom = $markContainer.find(".column-name");
        let $baseDataTypeDom = $markContainer.find(".base-data-type");
        let $useDataTypeDom = $markContainer.find(".use-data-type");
        let $optionTableContainer = $markContainer.find(".zl-qmlist-mark-table-item-group");
        let $morePropertyTitle = $markContainer.find(".zl-qmlist-mark-more-property-group-title");
        let $morePropertyContainer = $markContainer.find(".zl-qmlist-mark-more-property");
        let $compositeLabelConsistContainer = $markContainer.find(".zl-qmlist-mark-composite-label-consist-group")
        let $optionTable = $markContainer.find(".zl-qmlist-option-table");
        let $openUrlContainer = $markContainer.find(".open-url-container");

        let $decoPropTableContainer = $markContainer.find(".zl-qmlist-deco-prop-container");
        let $btnSave = $btnContainer.find(".zl-qmlist-mark-btn-save");
        let $btnCancel = $btnContainer.find(".zl-qmlist-mark-btn-cancel");

        //设置数据类型基类的备选值
        let optionValues = [];
        this.#dataTypeBase.forEach(dataTypeBse => {
            optionValues.push(
                {
                    id: dataTypeBse.resource_detail_id,
                    name: dataTypeBse["d3005dc9-4cc5-e016-1d22-60df31d82cac"]//数据类型名称列
                }
            )
        });
        let $useDataType;
        let hasData;
        let isPublicProperty = false;//是否是公共属性
        if (this.#option.column) {
            //判断当前属性是否是公共属性或者超属性
            const propertyType = _this.#GetColumnType(this.#option.column.column_prop_id);
            if (propertyType && propertyType.length > 0) {
                if (propertyType[0][publicConstVar.其他.公共属性列] == "True" || propertyType[0][publicConstVar.其他.超属性列] == "True") {
                    isPublicProperty = true;
                    $markContainer.find(".Data").attr("disabled", "disabled");
                    //没有修饰属性时，隐藏保存按钮
                    if (_this.columnPropertyView) {
                        $btnSave.show();
                    } else {
                        $btnSave.hide();
                    }
                    $uneditable.show();
                } else {
                    $markContainer.find(".Data").removeAttr("disabled");
                    $uneditable.hide();
                }
            }
            //判断当前列是否存在数据,如果存在数据，则需要校验是否能够转换，若没有数据，则可以随意转换
            hasData = _this.#CheckIsExistValueByResIdAndPropId(_this.#option.view.view_type_id, this.#option.column.owner_resource_type_rel_id);
            if (hasData == true) {
                //修改列时，基类只展示能够相互转换的基类
                const convert = _this.#dataTypeConvert[this.#option.column.data_base_type_id];
                if (convert) {
                    optionValues = optionValues.filter(function (item) {
                        return convert.indexOf(item.id) != -1 || item.id == _this.#option.column.data_base_type_id; //有数据时才校验是否能够转换类型，否则可以随意切换基类类型
                    })
                } else {
                    //否则不能切换数据基类
                    optionValues = optionValues.filter(function (item) {
                        return item.id == _this.#option.column.data_base_type_id;
                    })
                }
            }
        };
        const $dataType = $baseDataTypeDom.dxSelectBox({
            dataSource: optionValues,
            displayExpr: 'name',
            valueExpr: 'id',
            searchEnabled: true,
            disabled: isPublicProperty,
            onValueChanged: function (e) {
                const baseDataTypeId = e.value;
                let columnData;
                let textToSelect = false;
                let useDataTypeValue;
                if (baseDataTypeId == _this.#option.column?.data_base_type_id) {
                    useDataTypeValue = _this.#option.column?.data_use_type_id;
                }
                if (_this.#option.column) {
                    //判断是否能够转换类型
                    if (baseDataTypeId != _this.#option.column?.data_base_type_id) {
                        if (hasData == true) {
                            const convert = _this.#dataTypeConvert[_this.#option.column.data_base_type_id];
                            if (convert) {
                                layer.confirm(`变更数据类型可能会导致原有数据丢失，确定要继续？`, {
                                    btn: ['确定', '取消']
                                }, function (index, layero) {
                                    layer.close(index);
                                    //如果是文本转选项，则需要获取当前列所有的数据，作为选项的备选数据
                                    if (_this.#option.column.data_base_type_id == publicConstVar.数据基类.文本 && baseDataTypeId == publicConstVar.数据基类.选项) {
                                        textToSelect = true;
                                        columnData = _this.#GetDistinctValueByResIdAndPropId(_this.#option.view.view_type_id, _this.#option.column.owner_resource_type_rel_id);
                                    }
                                    let useDataType = webapi.GetDataTypeNew(baseDataTypeId);
                                    if (textToSelect == true) {
                                        useDataType = useDataType.filter(m => m.resource_detail_id == publicConstVar.数据类型.简单选项 || m.resource_detail_id == publicConstVar.数据类型.编码选项);
                                    }
                                    $useDataType = _this.#ShowUseDataType(useDataType, $dataType, $useDataTypeDom, $useDataType, $optionTableContainer, $morePropertyContainer, $compositeLabelConsistContainer, useDataTypeValue, columnData, isPublicProperty, hasData);
                                }, function (index, layero) {
                                    $dataType.option("value", _this.#option.column.data_base_type_id);
                                    $useDataType.option("value", _this.#option.column.data_use_type_id);
                                    layer.close(index);
                                });
                            }
                        }
                    }
                }

                //获取复合属性的组成
                if (baseDataTypeId == publicConstVar.数据基类.复合) {
                    _this.#compositeLabelConsist = webapi.GetCompositeLabelConsist();
                }

                let useDataType = webapi.GetDataTypeNew(baseDataTypeId);
                if (textToSelect == true) {
                    useDataType = useDataType.filter(m => m.resource_detail_id == publicConstVar.数据类型.简单选项);
                }
                $useDataType = _this.#ShowUseDataType(useDataType, $dataType, $useDataTypeDom, $useDataType, $optionTableContainer, $morePropertyContainer, $compositeLabelConsistContainer, useDataTypeValue, columnData, isPublicProperty, hasData);
            }
        }).dxSelectBox('instance');

        //数据类型选择基类，选择基类之后，使用该基类下的默认属性类型
        const useDataType = webapi.GetDataTypeNew(publicConstVar.数据基类.文本);
        $useDataType = _this.#ShowUseDataType(useDataType, $dataType, $useDataTypeDom, $useDataType, $optionTableContainer, $morePropertyContainer, $compositeLabelConsistContainer, publicConstVar.数据类型.单行文本, undefined, isPublicProperty, hasData);

        //修改时赋值
        if (this.#option.column) {
            $columnNameDom.val(this.#option.column.column_display_name);
            $dataType.option("value", this.#option.column.data_base_type_id);
            $useDataType.option("value", this.#option.column.data_use_type_id);
        } else {
            $dataType.option("value", publicConstVar.数据基类.文本);
        }

        //修饰属性相关
        if (this.columnPropertyView) {
            this.#ChangeColumnPropertyData($decoPropTableContainer);
        }

        //隐藏显示更多选项
        $morePropertyTitle.click(function (e) {
            e.preventDefault();
            if ($morePropertyContainer.is(":hidden")) {
                $morePropertyContainer.show();
            } else {
                $morePropertyContainer.hide();
            }
        });

        //名称设置默认焦点并全选内容
        if (!this.#option.column) {
            setTimeout(() => {
                $columnNameDom.focus();
                $columnNameDom.select();
            }, 200);
        }

        //保存数据
        $btnSave.click(function (e) {
            e.preventDefault();
            let owner_resource_type_rel_id = "";
            if (_this.#option.column) {
                owner_resource_type_rel_id = _this.#option.column.owner_resource_type_rel_id;
            } else {
                owner_resource_type_rel_id = uuid();
            }
            if (isPublicProperty != true) {
                const dataTypeBase = $dataType.option("value");
                const useDataTypeID = $useDataType.option("value");

                let dataIn = {
                    ColumnName: $columnNameDom.val(),
                    DataUseTypeId: useDataTypeID,
                    ResourceTypeId: _this.#option.view.view_type_id,
                    ResRelPropId: owner_resource_type_rel_id,
                    SaveSign: _this.#option.save_sign,
                    LabelExtraInfos: []
                }

                if (_this.#option.type == "viewProperty") {
                    dataIn.DataSource = 0;
                    dataIn.ViewIds = _this.#GetSaveColumnViewIds();
                } else if (_this.#option.type == "resourceProperty") {
                    dataIn.DataSource = 7;
                    dataIn.ResourceDetailId = _this.#option.data.resource_detail_id
                }

                if (!dataIn.ColumnName) {
                    layer.msg("请输入列名");
                    $columnNameDom.focus();
                    return;
                }

                if (!dataIn.DataUseTypeId) {
                    layer.msg("请选择数据类型");
                    $dataType.focus();
                    return;
                }

                if (_this.#option.column) {
                    dataIn.ColumnId = _this.#option.column.column_id;
                    dataIn.ColumnSno = _this.#option.column.column_sno;
                    dataIn.PropId = _this.#option.column.column_prop_id;
                }

                //修饰属性
                if (_this.#option.view.is_show_deco_prop == true) {
                    const saveDecoProp = [];
                    const decoProp = _this.columnPropertySingleRecord.GetData();
                    if (saveDecoProp) {
                        for (let key in decoProp) {
                            saveDecoProp.push(
                                {
                                    id: key,
                                    value: decoProp[key] ?? ""
                                }
                            )
                        }
                    }
                    dataIn.deco_prop = saveDecoProp;
                }

                //选项值域
                if (dataTypeBase == publicConstVar.数据基类.选项) {
                    //获取选项值
                    let optionData = "";
                    let $trs = $optionTable.find("tr");
                    for (let tr of $trs) {
                        const optionCode = $(tr).find(".zl-qmlist-option-item-code").val();
                        const optionName = $(tr).find(".zl-qmlist-option-item-name").val();
                        if (useDataTypeID == publicConstVar.数据类型.简单选项) {
                            if (!optionName) {
                                layer.msg("请输入选项名称");
                                $(tr).find(".zl-qmlist-option-item-name").focus();
                                return;
                            }
                            optionData += optionName + ",";
                        } else if (useDataTypeID == publicConstVar.数据类型.编码选项) {
                            if (!optionCode) {
                                layer.msg("请输入选项编码");
                                $(tr).find(".zl-qmlist-option-item-code").focus();
                                return;
                            }
                            if (!optionName) {
                                layer.msg("请输入选项名称");
                                $(tr).find(".zl-qmlist-option-item-name").focus();
                                return;
                            }
                            optionData += `${optionCode}|${optionName},`
                        } else if (useDataTypeID == publicConstVar.数据类型.视图选项 || useDataTypeID == publicConstVar.数据类型.弹出选项) {
                            const OptionViewId = $(tr).find(".zl-qmlist-option-item-view").dxSelectBox('instance').
                                option("value");
                            if (!OptionViewId) {
                                layer.msg("请选择选项视图");
                                $(tr).find(".zl-qmlist-option-item-view").dxSelectBox('instance').focus();
                                return;
                            } else {
                                dataIn.LabelExtraInfos.push({
                                    SaveSign: _this.#option.save_sign,
                                    ExtraId: "dd79fbe7-2c65-a6ca-3f89-67dc95296a03",
                                    ExtraValue: $(tr).find(".zl-qmlist-option-item-view").dxSelectBox('instance').
                                        option("value")
                                })
                            }
                            const dataSource = $(tr).find(".zl-qmlist-option-item-view").dxSelectBox('instance').option("dataSource");
                            if (dataSource.length > 0) {
                                const findOption = dataSource.find(m => m.resource_detail_id == dataIn.OptionViewId);
                                if (findOption) {
                                    dataIn.LabelExtraInfos.push({
                                        SaveSign: _this.#option.save_sign,
                                        ExtraId: "ea4c6974-7eaa-442a-af2c-6436f97150cd",
                                        ExtraValue: findOption.udsCodeId
                                    })
                                }
                            }
                            if (useDataTypeID == publicConstVar.数据类型.视图选项) {
                                //级联删除
                                const cascadingDeletion = $markContainer.find(".cascading-deletion").is(":checked");
                                const cascadingDeletionType = $markContainer.find(".cascading-deletion-type").dxSelectBox('instance').option("value");
                                if (cascadingDeletion == true && !cascadingDeletionType) {
                                    layer.msg("请选择级联删除方式");
                                    $markContainer.find(".cascading-deletion-type").dxSelectBox('instance').focus();
                                    return;
                                }
                                dataIn.ResPropInfo = {};
                                dataIn.ResPropInfo[publicConstVar.其他.是否级联删除] = cascadingDeletion;
                                dataIn.ResPropInfo[publicConstVar.其他.级联删除方式] = cascadingDeletionType;
                            } else if (useDataTypeID == publicConstVar.数据类型.弹出选项) {
                                const openUrl = $openUrlContainer.find(`#${publicConstVar.其他.弹出URL属性}`).val();
                                if (!openUrl) {
                                    layer.msg("请输入弹出URL");
                                    $openUrlContainer.find(`#${publicConstVar.其他.弹出URL属性}`).focus();
                                    return;
                                }
                                dataIn.LabelExtraInfos.push({
                                    SaveSign: _this.#option.save_sign,
                                    ExtraId: publicConstVar.其他.弹出URL属性,
                                    ExtraValue: openUrl
                                })
                            }
                        }
                    }
                    if (optionData.length > 0) {
                        optionData = optionData.substring(0, optionData.length - 1);
                        if (useDataTypeID == publicConstVar.数据类型.简单选项) {
                            dataIn.LabelExtraInfos.push({
                                SaveSign: _this.#option.save_sign,
                                ExtraId: "3aaaa25e-ed01-4625-a418-6dc519ae12f6",
                                ExtraValue: optionData
                            })
                        } else if (useDataTypeID == publicConstVar.数据类型.编码选项) {
                            dataIn.LabelExtraInfos.push({
                                SaveSign: _this.#option.save_sign,
                                ExtraId: "c77fcc7d-0578-478a-8049-b6cc34611b90",
                                ExtraValue: optionData
                            })
                        }
                    }

                } else if (dataTypeBase == publicConstVar.数据基类.复合) {
                    //复合数据类型组成中的定义常量单位
                    const compositeLabelConsistValue = [];
                    const $compositeLabelConsistInputs = $compositeLabelConsistContainer.find(".zl-qmlist-mark-composite-label-consist-input");
                    if ($compositeLabelConsistInputs.length > 0) {
                        for (let compositeLabelConsistInput of $compositeLabelConsistInputs) {
                            compositeLabelConsistValue.push({
                                Id: compositeLabelConsistInput.getAttribute("resource_detail_id"),
                                Value: compositeLabelConsistInput.value.trim()
                            });
                        }
                    }
                    dataIn.CompoundDataTypeValues = compositeLabelConsistValue;
                }
                let result = hrsPost('/api/FormalResourceView/SaveResourcePageViewColumns', JSON.stringify([dataIn]), '', {
                    udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
                });
                if (result.Success == false) {
                    layer.alert(result.Msg);
                    return;
                };
                _this.#option.container.hide();
                let rsColumnIds = result.Data;
                if (rsColumnIds.length > 0) {
                    const rsColumn = rsColumnIds[0];
                    //清空选项缓存，避免修改之后不生效
                    if ([publicConstVar.数据类型.简单选项, publicConstVar.数据类型.编码选项, publicConstVar.数据类型.视图选项, publicConstVar.数据类型.明细简单选项].indexOf(dataIn.DataUseTypeId) > -1) {
                        let findOptionBuffer = OptionBuffer._options.find(m => m.key == rsColumn.ColumnId);
                        if (findOptionBuffer) {
                            findOptionBuffer.data = undefined;
                        }
                        for (let key in webapi.cache_json) {
                            if (webapi.cache_json[key].hasOwnProperty(rsColumn.ColumnId)) {
                                delete webapi.cache_json[key]
                            }
                        }
                    }
                }
            }


            //触发事件
            if (_this.#option.okCallBack) {
                _this.#option.okCallBack();
            }
        });

        //关闭侧边栏
        $btnCancel.click(function (e) {
            e.preventDefault();
            if (_this.#option.cancelCallBack) {
                _this.#option.cancelCallBack();
            }
        });
    }

    /**
     * 删除属性
     * @returns 
     */
    DeleteProperty() {
        if (!this.#option.column) {
            layer.msg("请先选择要删除的属性");
            return;
        }
        let dataIn = {
            ResourceTypeId: this.#option.view.view_type_id,
            ResRelPropId: this.#option.column.owner_resource_type_rel_id,
            SaveSign: this.#option.save_sign,
            ColumnId: this.#option.column.column_id,
            ColumnSno: this.#option.column.column_sno,
            PropId: this.#option.column.column_prop_id,
            DataSource: 7,
            ResourceDetailId: this.#option.data.resource_detail_id
        }

        if (this.#option.type == "viewProperty") {
            dataIn.DataSource = 0;
            dataIn.ViewIds = this.#GetSaveColumnViewIds();
        } else if (this.#option.type == "resourceProperty") {
            dataIn.DataSource = 7;
            dataIn.ResourceDetailId = this.#option.data.resource_detail_id
        }

        let result = hrsPost('/api/FormalResourceView/SaveResourcePageViewColumns', JSON.stringify([dataIn]), '', {
            udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
        });
        if (result.Success == false) {
            layer.alert(result.Msg);
            return;
        };

        //触发事件
        if (this.#option.okCallBack) {
            this.#option.okCallBack();
        }
    }

    /**
     * 根据资源类型关系ID获取列类型
     *
     * @param {string} rel_resource_type_rel_id 资源类型关系ID
     * @returns {any} 返回列类型数据
     */
    #GetColumnType(rel_resource_type_rel_id) {
        let dataIn = {
            viewId: "a3cc9f8b-ba34-4594-82df-8eb6246f4279",//属性结构_ALL视图
            source: "资源类型",
            isOr: true,
            matching: [
                {
                    compare: "=",
                    relId: "resource_detail_id",
                    val: rel_resource_type_rel_id,
                },
            ],
        };
        let result = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify(dataIn), '');
        if (result.Success == false) {
            layer.alert(result.Msg);
            return;
        } else {
            return result.Data;
        };
    }

    /**
     * 检查指定资源下的指定属性是否存在数据
     *
     * @param {number} resource_type_id 资源类型ID
     * @param {number} owner_resource_type_rel_id 资源类型关系ID
     * @returns {any} 有数据返回True,无数据返回False
     */
    #CheckIsExistValueByResIdAndPropId(resource_type_id, owner_resource_type_rel_id) {
        let result = hrsGet(`/api/FormalResourceDetailRel/CheckIsExistValueByResIdAndPropId?resId=${resource_type_id}&resPropId=${owner_resource_type_rel_id}`, '');
        if (result.Success == false) {
            layer.alert(result.Msg);
            return;
        } else {
            return result.Data;
        };
    }

    /**
     * 获取指定资源下指定属性的值
     *
     * @param {number} resource_type_id 资源类型ID
     * @param {number} owner_resource_type_rel_id 资源类型关联ID
     * @returns {any} 返回数据
     */
    #GetDistinctValueByResIdAndPropId(resource_type_id, owner_resource_type_rel_id) {
        let result = hrsGet(`/api/FormalResourceDetailRel/GetDistinctValueByResIdAndPropId?resId=${resource_type_id}&resPropId=${owner_resource_type_rel_id}`, '');
        if (result.Success == false) {
            layer.alert(result.Msg);
            return;
        } else {
            return result.Data;
        };
    }

    /**
     * 根据useDataType数组，生成选项表
     *
     * @param {Array} useDataType 数据类型数组
     * @param {jQuery} $dataTypeDom jQuery对象，表示数据类型的选择框
     * @param {jQuery} $useDataTypeDom jQuery对象，表示使用数据类型的选择框
     * @param {jQuery} $useDataType 使用数据类型的选择框实例
     * @param {jQuery} $optionTableContainer jQuery对象，表示选项表的容器
     * @param {jQuery} $morePropertyContainer jQuery对象，表示更多选项的容器
     * @param {jQuery} $compositeLabelConsistContainer jQuery对象，表示复合属性的组成容器
     * @param {string} value 当前选中的数据类型ID
     * @param {Object} columnData 列数据
     * @param {boolean} isPublicProperty 是否为公共属性
     * @param {boolean} hasData 当前列是否存在数据，复合数据类型如果存在数据，则不允许切换数据类型
     * @returns {jQuery} 使用数据类型的选择框实例
     */
    #ShowUseDataType(useDataType, $dataTypeDom, $useDataTypeDom, $useDataType, $optionTableContainer, $morePropertyContainer, $compositeLabelConsistContainer, value, columnData, isPublicProperty, hasData) {
        const _this = this;
        const $optionTable = $optionTableContainer.find(".zl-qmlist-option-table");
        const $btnAddOption = $optionTableContainer.find(".zl-qmlist-option-add");
        const $cascadingDeletionContainer = $optionTableContainer.find(".cascading-deletion-container");
        const $cascadingDeletion = $optionTableContainer.find(".cascading-deletion");
        const $cascadingDeletionType = $optionTableContainer.find(".cascading-deletion-type");
        const $openUrlContainer = $optionTableContainer.find(".open-url-container");
        const $openUrl = $optionTableContainer.find(".open-url");
        //新增行
        let AddTableRow = function (rowData, showDeleteBtn = true) {
            const useDataTypeID = $useDataType.option("value");
            let blnShowCode = false;
            let blnShowName = false;
            let blnShowCircle = false;
            let blnShowView = false;
            if (useDataTypeID == publicConstVar.数据类型.编码选项) {
                blnShowCode = true;
            }
            if (useDataTypeID == publicConstVar.数据类型.简单选项 || useDataTypeID == publicConstVar.数据类型.编码选项) {
                blnShowName = true;
            }
            if (useDataTypeID == publicConstVar.数据类型.视图选项 || useDataTypeID == publicConstVar.数据类型.明细简单选项 || useDataTypeID == publicConstVar.数据类型.弹出选项) {
                // blnShowCircle = true;
                blnShowView = true;
            }

            let trHtml = `<tr>
                                <td style="width:100px;${blnShowCode ? '' : 'display: none;'}">
                                    <input type="text" class="zl-qmlist-option-item zl-qmlist-option-item-code" value="${rowData ? rowData.code : ""}" placeholder="选项编码" ${isPublicProperty ? "disabled" : ""}>
                                </td>
                                <td style="width:auto;${blnShowName ? '' : 'display: none;'}">
                                    <input type="text" class="zl-qmlist-option-item zl-qmlist-option-item-name" value="${rowData ? rowData.name : ""}" placeholder="选项名称" ${isPublicProperty ? "disabled" : ""}>
                                </td>
                                <td style="width:150px;${blnShowCircle ? '' : 'display: none;'}">
                                    <div class="zl-qmlist-option-item zl-qmlist-option-item-circle">
                                </td>
                                <td style="width:auto;${blnShowView ? '' : 'display: none;'}">
                                    <div class="zl-qmlist-option-item zl-qmlist-option-item-view">
                                </td>`
            if (showDeleteBtn == true && isPublicProperty != true) {
                trHtml += `<td style="width:30px;text-align: center;">
                                  <span class="zl-qmlist-option-delete">
                                      <svg t="1732272729902" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="3168" width="16" height="16"><path d="M781.28 851.36a58.56 58.56 0 0 1-58.56 58.56H301.28a58.72 58.72 0 0 1-58.56-58.56V230.4h538.56z m-421.6-725.92a11.84 11.84 0 0 1 12-12h281.28a11.84 11.84 0 0 1 12 12V160H359.68zM956.8 160H734.72v-34.56a81.76 81.76 0 0 0-81.76-81.76H371.68a82.08 82.08 0 0 0-81.76 81.76V160H67.2a35.36 35.36 0 0 0 0 70.56h105.12v620.8a128.96 128.96 0 0 0 128.96 128.96h421.44a128.96 128.96 0 0 0 128.96-128.96V230.4H956.8a35.2 35.2 0 0 0 35.2-35.2 34.56 34.56 0 0 0-35.2-35.2zM512 804.16a35.2 35.2 0 0 0 35.2-35.36V393.92a35.2 35.2 0 1 0-70.4 0V768.8a35.2 35.2 0 0 0 35.2 35.36m-164.32 0a35.36 35.36 0 0 0 35.36-35.36V393.92a35.36 35.36 0 1 0-70.56 0V768.8a36.32 36.32 0 0 0 35.2 35.36m328.64 0a35.36 35.36 0 0 0 35.2-35.36V393.92a35.36 35.36 0 1 0-70.56 0V768.8a35.36 35.36 0 0 0 35.36 35.36" fill="currentColor" p-id="3169"></path></svg>
                                  </span>
                              </td>`
            }
            trHtml += ` </tr>`

            let $tr = $(trHtml);
            $optionTable.append($tr);
            const $code = $tr.find(".zl-qmlist-option-item-code");
            const $name = $tr.find(".zl-qmlist-option-item-name");
            const $circle = $tr.find(".zl-qmlist-option-item-circle");
            const $view = $tr.find(".zl-qmlist-option-item-view");
            if (useDataTypeID == publicConstVar.数据类型.视图选项 || useDataTypeID == publicConstVar.数据类型.弹出选项) {
                let viewOptionList;
                let displayExpr;
                if (useDataTypeID == publicConstVar.数据类型.视图选项 || useDataTypeID == publicConstVar.数据类型.弹出选项) {
                    viewOptionList = _this.#attributeProperties.find(m => m[publicConstVar.资源属性.数据类型属性名称ID列] == publicConstVar.其他.视图选项选项视图列).view_option_list;
                    displayExpr = publicConstVar.其他.视图选项选项视图列名称;
                }
                // else if (useDataTypeID == publicConstVar.数据类型.明细简单选项) {
                //     const findAttributeProperties = _this.#attributeProperties.find(m => m[publicConstVar.资源属性.数据类型属性名称ID列] == publicConstVar.其他.明细简单选项选项视图列);
                //     if (viewOptionList) {
                //         viewOptionList = findAttributeProperties.view_option_list;
                //     }
                //     displayExpr = publicConstVar.其他.明细简单选项选项视图列名称;
                // }
                //初始化圈选择
                // $circle.dxSelectBox({
                //     dataSource: _this.#attributeProperties.find(m => m[publicConstVar.资源属性.数据类型属性名称ID列] == publicConstVar.其他.视图选型选项来源列).view_option_list,
                //     displayExpr: 'df16a9b8-8f3f-41f1-bc2a-dff9a0dc0a8b',
                //     valueExpr: 'resource_detail_id',
                //     value: rowData.OptionViewUdsSource,
                //     searchEnabled: true,
                //     disabled:isPublicProperty,
                // }).dxSelectBox('instance');
                //初始化选项视图选择
                $view.dxSelectBox({
                    dataSource: viewOptionList,
                    displayExpr: displayExpr,
                    valueExpr: 'resource_detail_id',
                    value: rowData.OptionViewId,
                    searchEnabled: true,
                    disabled: isPublicProperty,
                }).dxSelectBox('instance');
            }
            let $btnDeleteOption = $tr.find(".zl-qmlist-option-delete");
            $btnDeleteOption.click(function (e) {
                e.preventDefault();
                $(this).parent().parent().remove();
            });

            //设置默认焦点和回车跳转
            if ($name[0].style.display != "none") {
                $name.focus();
                $name.keydown(function (e) {
                    if (e.keyCode == 13) {
                        $(this).blur();
                        $code.focus();
                    }
                });
            }
            if ($code[0].style.display != "none") {
                $code.focus();
                $code.keydown(function (e) {
                    if (e.keyCode == 13) {
                        $(this).blur();
                        $name.focus();
                    }
                });
            }
        }

        //获取选项值域
        let GetSimpleSelectOption = function (useDataTypeId, columnData) {
            if (!_this.#option.column) return [
                {
                    code: "",
                    name: "",
                    OptionViewId: ""
                }
            ];

            let optionValue = [];
            const $selectMark = $(_this.#option.column.column_label_html);
            if (useDataTypeId == publicConstVar.数据类型.简单选项) {
                //columnData为当前资源的当前列的数据，如果不为空，则表示是在切换数据类型，文本转选项
                if (columnData) {
                    columnData.forEach(element => {
                        optionValue.push({
                            name: element
                        });
                    });
                } else {
                    const markOptionList = $selectMark.attr("data-option-text-list");
                    if (markOptionList) {
                        const optionList = markOptionList.split(",");
                        optionList.forEach(option => {
                            optionValue.push({
                                name: option
                            });
                        });
                    }
                }
            } else if (useDataTypeId == publicConstVar.数据类型.编码选项) {
                //columnData为当前资源的当前列的数据，如果不为空，则表示是在切换数据类型，文本转选项
                if (columnData) {
                    columnData.forEach(element => {
                        optionValue.push({
                            code: element ?? "",
                            name: element ?? ""
                        });
                    });
                } else {
                    const markOptionList = $selectMark.attr("data-option-code-list");
                    if (markOptionList) {
                        const optionList = markOptionList.split(",");
                        optionList.forEach(option => {
                            const codeValue = option.split("|");
                            optionValue.push({
                                code: codeValue[0] ?? "",
                                name: codeValue[1] ?? "",
                            });
                        });
                    }
                }
            } else if (useDataTypeId == publicConstVar.数据类型.视图选项 || useDataTypeId == publicConstVar.数据类型.明细简单选项 || useDataTypeId == publicConstVar.数据类型.弹出选项) {
                const valueID = $selectMark.attr("data-option-view");
                optionValue.push({
                    // OptionViewUdsSource: ,
                    OptionViewId: valueID
                });
            }

            //如果没有选项，则新增一个空的行
            if (optionValue.length == 0) {
                AddTableRow();
            }
            return optionValue;
        }

        let useOptionValues = [];
        useDataType.forEach(dataTypeBse => {
            if (isPublicProperty == true || ($dataTypeDom.option("value") == publicConstVar.数据基类.复合 && hasData == true)) {
                //公共属性不能修改数据类型
                if (dataTypeBse.resource_detail_id == value) {
                    useOptionValues.push(
                        {
                            id: dataTypeBse.resource_detail_id,
                            name: dataTypeBse[publicConstVar.资源属性.数据类型名称列ID]//数据类型名称列
                        }
                    )
                }
            } else {
                useOptionValues.push(
                    {
                        id: dataTypeBse.resource_detail_id,
                        name: dataTypeBse[publicConstVar.资源属性.数据类型名称列ID]//数据类型名称列
                    }
                )
            }
        });
        if ($useDataType) $useDataTypeDom.dxSelectBox("dispose")
        $useDataType = $useDataTypeDom.dxSelectBox({
            dataSource: useOptionValues,
            displayExpr: 'name',
            valueExpr: 'id',
            searchEnabled: true,
            disabled: isPublicProperty,
            onValueChanged: function (e) {
                $optionTableContainer.hide();
                $compositeLabelConsistContainer.hide();
                $openUrlContainer.hide();
                $btnAddOption.hide();
                const useDataTypeId = e.value;
                if ($dataTypeDom.option("value") == publicConstVar.数据基类.选项) { //选项基类ID
                    _this.#GetViewOption(useDataTypeId);
                    let attributeProperties = _this.#attributeProperties;
                    attributeProperties = _this.#attributeProperties.filter(m => m[publicConstVar.资源属性.数据类型属性名称ID列] !== publicConstVar.其他.视图选型选项来源列 && m[publicConstVar.资源属性.数据类型属性名称ID列] !== publicConstVar.其他.视图选项选项视图列 && m[publicConstVar.资源属性.数据类型属性名称ID列] !== publicConstVar.其他.弹出URL属性);
                    let showDeleteBtn = true; //是否显示删除按钮，服务试图有且只有一个选项，不显示删除按钮
                    if (useDataTypeId == publicConstVar.数据类型.视图选项 || isPublicProperty == true) {
                        //隐藏 添加选项按钮和删除选项按钮
                        $cascadingDeletionContainer.show();
                        showDeleteBtn = false;
                        $cascadingDeletionType.dxSelectBox({
                            dataSource: [{
                                name: "清空",
                            }, {
                                name: "删除",
                            }],
                            displayExpr: 'name',
                            valueExpr: 'name',
                            searchEnabled: true,
                            disabled: isPublicProperty
                        })

                        //查询级联删除值
                        if (_this.#option.column) {
                            let dataIn = {
                                "resTypeId": "c8e743fc-30d2-476b-b397-926c1f3a5053",
                                "source": "资源类型",
                                "matching": [
                                    {
                                        compare: "=",
                                        relId: "799dd276-076a-43b2-bd14-a1710587d4e3",
                                        val: _this.#option.view.view_type_id,
                                    },
                                    {
                                        compare: "=",
                                        relId: "693dca37-09d0-4d7b-a128-d437d5fd94ab",
                                        val: _this.#option.column.owner_resource_type_rel_id,
                                    }
                                ]
                            };
                            let result = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify(dataIn), '');
                            if (result.Success == false) {
                                layer.alert(result.Msg);
                                return;
                            } else {
                                let cascadingDeletion = result.Data;
                                if (cascadingDeletion.length > 0) {
                                    cascadingDeletion = cascadingDeletion[0];
                                    $cascadingDeletion.prop("checked", cascadingDeletion[publicConstVar.其他.是否级联删除] == "True" || cascadingDeletion[publicConstVar.其他.是否级联删除] == true ? true : false);
                                    $cascadingDeletionType.dxSelectBox('instance').option("value", cascadingDeletion[publicConstVar.其他.级联删除方式])
                                }
                            };
                        }
                    } else if (useDataTypeId == publicConstVar.数据类型.弹出选项) {
                        const rulProp = _this.#attributeProperties.find(m => m[publicConstVar.资源属性.数据类型属性名称ID列] == publicConstVar.其他.弹出URL属性);
                        $openUrlContainer.show();
                        $cascadingDeletionContainer.hide();
                        $openUrl.html(rulProp.valueLabel);
                        if (_this.#option.column) {//修改时赋值
                            const $urlMark = $(_this.#option.column.column_label_html)
                            const dataPopupUrl = $urlMark.attr("data-popup-url");
                            if (dataPopupUrl) {
                                $openUrlContainer.find(`#${publicConstVar.其他.弹出URL属性}`).val(dataPopupUrl);
                            }
                        }
                    } else {
                        $btnAddOption.show();
                        $cascadingDeletionContainer.hide();
                        showDeleteBtn = true;
                    }
                    $optionTable.html("");
                    //加载选项值域
                    if (useDataTypeId !== publicConstVar.数据类型.明细简单选项) {
                        $optionTableContainer.show();
                    }

                    //获取选项值
                    let optionData = GetSimpleSelectOption(useDataTypeId, columnData);
                    optionData.forEach(oneOption => {
                        AddTableRow(oneOption, showDeleteBtn);
                    });

                    //创建属性特性
                    let html = "";
                    attributeProperties.forEach(attribute => {
                        html += `<div class="zl-qmlist-mark-item">
                                    <span class="zl-modal-label zl-qmlist-mark-label">${attribute["d80a3923-d297-b9e6-75f0-cf76adc9671b_Name"]}</span>  
                                    ${attribute.valueLabel}
                                </div>`;
                    });
                    $morePropertyContainer.html(html);
                } else if ($dataTypeDom.option("value") == publicConstVar.数据基类.复合) {
                    //复合数据类型的组成中如果存在定义常量，则需要放到界面上进行录入
                    //获取复合属性的组成
                    const findCompositeLabelConsist = _this.#compositeLabelConsist.filter(m => m[publicConstVar.资源属性.复合属性关联组成资源列ID] == useDataTypeId);
                    //获取组成中的定义常量
                    const varConsts = findCompositeLabelConsist.filter(m => m[publicConstVar.资源属性.复合属性组成变量类型] == "定义常量");
                    //展示定义常量
                    if (varConsts.length > 0) {
                        let compositeLabelConsistValues = [];
                        if (_this.#option.column) {
                            compositeLabelConsistValues = _this.#GetCompositeLabelConsistValue(_this.#option.column.column_prop_id);
                        }
                        let html = "";
                        varConsts.forEach(varConst => {
                            const findValue = compositeLabelConsistValues.find(m => m[publicConstVar.资源属性.复合属性组成] == varConst.resource_detail_id);
                            let value = "";
                            if (findValue) {
                                value = findValue[publicConstVar.资源属性.复合属性组成值]
                            }
                            html += `<div class="zl-qmlist-mark-item">
                                        <span class="zl-modal-label zl-qmlist-mark-label">${varConst[publicConstVar.资源属性.复合属性组成名称]}</span>
                                        <input type="text" class="Data zl-modal-input column-name zl-qmlist-mark-composite-label-consist-input" resource_detail_id="${varConst.resource_detail_id}" value="${value ?? ''}" />
                                    </div>`;
                        });
                        const $compositeLabelConsist = $compositeLabelConsistContainer.find(".zl-qmlist-mark-composite-label-consist");
                        $compositeLabelConsistContainer.show();
                        $compositeLabelConsist.html(html);
                    }
                }
            }
        }).dxSelectBox('instance');
        if (value) {
            $useDataType.option("value", value);
        } else {
            const findUseDataType = useDataType.find(m => m[publicConstVar.资源属性.数据基类默认使用类型列ID] == "True");
            if (findUseDataType) {
                $useDataType.option("value", findUseDataType.resource_detail_id);
            }
        }

        //添加选项值
        if ($btnAddOption.length > 0) {
            $btnAddOption[0].onclick = function (e) {
                e.preventDefault();
                AddTableRow();
            }
        }

        return $useDataType;
    }

    /**
     * 编辑列时，获取对应列的修饰属性的视图以及展示在侧边栏
     * @param {*} $container 容器
     */
    #ChangeColumnPropertyData($container) {
        //重新组装列上的deco_prop数据，用来给单记录赋值
        const data = {};
        const deco_props = this.#option.column?.deco_prop ?? [];
        deco_props.forEach(deco_prop => {
            data[deco_prop.id] = deco_prop.value;
            if (deco_prop.value_text) {
                data[deco_prop.id + "_Name"] = deco_prop.value_text;
            }
        });

        $container[0].innerHTML = "";
        this.columnPropertySingleRecord = new SingleRecord(data, false, this.#option.component, this.#option.component.AllowSwitchDomain);
        this.columnPropertySingleRecord.CreateDomsByColumns(this.columnPropertyView.is_read_only == "True", undefined, this.columnPropertyView, $container[0]);
        OptionBuffer.RequestOptionBuffer();//从缓存中添加选项数据
    }

    /**
    * 获取视图选项
    *
    * 通过向指定的API发送POST请求，获取符合特定条件的标签属性数据，并将其设置为类的视图选项。
    */
    #GetViewOption(useDataTypeId) {
        const dataIn = {
            "setTime": 0,
            "parentId": "",
            "dataUseTypeId": useDataTypeId,
            "editType": 1
        }
        let result = hrsPost('/api/DataType/GetLabelAttrByCondition', JSON.stringify(dataIn), '');
        if (result.Success == false) {
            layer.alert(result.Msg);
            return;
        } else {
            this.#attributeProperties = result.Data;
        };
    }


    /**
     * 获取保存列的视图ID
     * @returns 视图列表
     */
    #GetSaveColumnViewIds() {
        const saveViews = [this.#option.view.view_id];
        const opers = this.#option.view.Opers ?? [];
        opers.forEach(oper => {
            const operation = oper.Operation;
            if (operation && operation.length > 0) {
                operation.forEach(op => {
                    const paras = op.Paras ?? [];
                    if (paras && paras.length > 0) {
                        paras.forEach(para => {
                            const paraName = para.Name;
                            if (paraName && paraName == publicConstVar.其他.自定义操作中的视图ID列ID) {//这个ID的参数表示的视图ID
                                if (para.Value && saveViews.indexOf(para.Value) == -1) {
                                    saveViews.push(para.Value);
                                }
                            }
                        });
                    }
                });
            }
        });
        return saveViews;
    }

    /**
     * 获取复合属性组成定义常量的值
     * @param {*} rel_resource_type_rel_id 
     * @returns 
     */
    #GetCompositeLabelConsistValue(rel_resource_type_rel_id) {
        let dataIn = {
            "resTypeId": "f42c909b-5d21-48f7-b259-0717c3f735d7",//存放复合属性组成定义变量值的资源ID
            "source": "资源类型",
            "isOr": true,
            "matching": [
                {
                    "compare": "=",
                    "relId": "f72cd2d1-e406-43a8-8c22-097aa24b5305",
                    "val": rel_resource_type_rel_id
                }
            ]
        };
        let result = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify(dataIn), '');
        if (result.Success == false) {
            layer.alert(result.Msg);
            return;
        } else {
            return result.Data;
        };
    }

    /**
     * 根据资源类型获取视图ID
     * @returns 
     */
    #GetDecoViewIdByResTypeId() {
        let result = hrsGet(`/api/FormalResourceView/GetResViewByResIdAndViewType?resTypeId=${this.#option.view.view_type_id}&viewType=修饰视图`, '');
        if (result.Success == false) {
            layer.alert(result.Msg);
            return;
        } else {
            return result.Data;
        };
    }


}

export { DataProperty };