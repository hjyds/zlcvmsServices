import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { ElementRegister } from "/runtime/module/elementInfo.js?v=[import-ver]";
import { Expression } from "/runtime/utils/expression.js?v=[import-ver]"
import { publicConstVar } from "/runtime/utils/resconstvar.js?v=[import-ver]"
import { Marks } from "/runtime/utils/marks.js?v=[import-ver]";
import { ResourceApi } from "/runtime/api/hrsqmapi.js?v=[import-ver]";

/**
 * @extends zlHtmlElement
 */
class zlHrsElement extends zlHtmlElement {

    static props = {
        id: "",
    }
    constructor() {
        super();

        //this.id = uuid();
    }

    #ownerContextObj;

    get AllowSwitchDomain() {
        return this.#ownerContextObj?.AllowSwitchDomain || this.dataset.allowswitchdomain == "true";
    }

    /**
         * 获取所在上下文对象
         * @type {BaseComponent}
         */
    get ownerContextObj() {
        return this.#ownerContextObj;
    }

    set ownerContextObj(value) {
        this.#ownerContextObj = value;
    }

    Render(event) {
        super.Render(event);

        if (this.isRender) {
            return;
        }

        if (this.id) this.setAttribute("id", this.id);
    }

    /**
     * 获取当前行明细
     * @returns
     */
    GetCurrentData() {
        return null;
    }

    //触发操作
    async TriggerAction(action, data, exeState) {

    }
}

class zlDataElement extends zlHrsElement {
    //记录上次查询的值，在重绘之后还原
    beforeValue = {
        service: {}, //服务端条件
        location: {},//本地过滤条件
    };

    #view;
    #uuidRegex = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
    #CacheGetShowTextMakes = {};    //获取数据显示文本而创建的标签缓存，避免重复创建标签

    /**
     * 设置属性
     *  @param {object} value 
     */
    set option(value) {
        //将prop中的column_id转换为owner_resource_type_rel_id
        if (!value) return;
        if (!value.prop || !value.view) return;
        this.#view = value.view;
        this.#ConvertPropId(value.prop, value.view);
    }

    /**
     * 设置视图
     * @param {object} value 视图对象
     */
    set View(value) {
        this.#view = value;
        if (value) {
            const viewShow = value.ViewShows.find(m => m.isMasterShow === true);
            if (viewShow) {
                const prop = viewShow.Prop;
                this.#ConvertPropId(prop, value);
            } else {
                throw new Error("列表视图没有配置主展现");
            }
        }
    }

    get View() {
        return this.#view;
    }

    GetCurrentColumn() {

    }

    /**
     * 将column_id转换为owner_resource_type_rel_id
     * @param {*} prop 属性配置信息
     * @param {*} convertPropertyList 需要转换的 属性，不是所有GUID都需要转换，所以需要指定转换那些
     */
    #ConvertPropId(prop, view) {
        if (!prop) return;
        for (let key in prop) {
            const subValue = prop[key];
            if (subValue) {
                if (typeof subValue === "string") {
                    const arrValues = subValue.split(",");
                    let newSubValue = "";
                    arrValues.forEach(arrValue => {
                        if (this.#uuidRegex.test(arrValue)) {
                            const findColumn = view.view_columns.find(m => m.column_id === arrValue);
                            if (findColumn) {
                                newSubValue += `,${findColumn.owner_resource_type_rel_id}`;
                            }
                        }
                    });
                    if (newSubValue) {
                        prop[key] = newSubValue.substring(1);
                    }
                } else if (Array.isArray(subValue)) {
                    //参数中的数组也要转换
                    subValue.forEach(oneSubValue => {
                        this.#ConvertPropId(oneSubValue, view)
                    });
                }
            }
        }
    }

    /**
     * 计算列表列宽
     * @param {*} $dxTable dx列表对象
     * @param {*} data 需要计算列宽的数据
     * @param {*} containerWidth 总的容器宽度，用来控制最大列宽
     * @param {*} view 视图明细
     * @param {*} disabled 是否只读
     * @param {*} groupColumnId 分组列id
     * @param {*} storageKey 缓存到storage中的key
     * @param {*} titleAddWidth 列头附加宽度
     * @param {*} isGroupBlock 是否分组块显示
     * @param {*} multipleSelect 是否允许多选
     * @returns 
     */
    CalculateColumnWidth($dxTable, data, containerWidth, view, disabled, groupColumnId, storageKey, titleAddWidth = 0, isGroupBlock = false, multipleSelect = false) {
        if (containerWidth <= 0) return;
        const colWidth = {};

        let storageColumnWidth
        if (storageKey) {
            storageColumnWidth = localStorage.getItem(storageKey);;
            if (storageColumnWidth) {
                storageColumnWidth = JSON.parse(storageColumnWidth);
            }
        }

        let columns = view.view_columns;
        let showCountColumn = 0;
        let maxGroupWidth = 0;//最大分组宽度
        const calculateData = [];
        for (let i = 0; i < columns.length; i++) {
            let diffTitleWidth = titleAddWidth;
            const column = columns[i];
            if (storageColumnWidth && storageColumnWidth[column.owner_resource_type_rel_id]) {
                colWidth[column.owner_resource_type_rel_id] = {
                    width: 0,
                    valueWidth: 0,
                    titleWidth: 0
                };
                colWidth[column.owner_resource_type_rel_id].width = storageColumnWidth[column.owner_resource_type_rel_id];
                if (column.owner_resource_type_rel_id !== groupColumnId) {
                    showCountColumn++;
                }
            } else {
                if (column.show_tag !== false) {
                    colWidth[column.owner_resource_type_rel_id] = {
                        width: 0,
                        valueWidth: 0,
                        titleWidth: 0
                    };
                    //列头文本
                    let title = column.column_display_name;
                    if (column.column_display_name_exp) {
                        title = Expression.ExecuteViewColumnExpression(column.column_display_name_exp, view, column.owner_resource_type_rel_id);
                    }
                    if ($dxTable) {
                        diffTitleWidth += 40;//40是20的列头的内边距+20的下拉按钮宽度
                        //排序图标宽度
                        if ($dxTable.columnOption(column.owner_resource_type_rel_id, "sortOrder")) {
                            diffTitleWidth += 30;
                        }
                        //多列排序时的序号宽度
                        const $orderIndex = $dxTable._$element.find(".dx-header-row").find(`td[col-key="${column.owner_resource_type_rel_id}"]`).find(".dx-sort-index-icon");
                        if ($orderIndex.length > 0) {
                            diffTitleWidth += 15;
                        }
                        //过滤图标宽度
                        const $filterIcon = $dxTable._$element.find(".dx-header-row").find(`td[col-key="${column.owner_resource_type_rel_id}"]`).find(".dx-header-filter-empty");
                        if ($filterIcon.length == 0) {
                            diffTitleWidth += 15;
                        }
                    }
                    const titleWidth = this.#TextWidth(title) + diffTitleWidth;
                    colWidth[column.owner_resource_type_rel_id].width = titleWidth;
                    colWidth[column.owner_resource_type_rel_id].titleWidth = titleWidth;

                    if (column.owner_resource_type_rel_id !== groupColumnId) {
                        showCountColumn++;
                    }

                    let maxValueWidth = 0;//最大内容宽度
                    data.forEach(oneData => {
                        let completionData = true;
                        if (oneData.resource_detail_id && calculateData.indexOf(oneData.resource_detail_id) > -1) {
                            completionData = false;
                        } else {
                            completionData = true;
                            calculateData.push(oneData.resource_detail_id);
                        }
                        //获取每一行对应列数据的宽度
                        const textWidth = this.#TextWidth(oneData[column.owner_resource_type_rel_id] ?? "", column, true, oneData, view, disabled, completionData) + 15; //15是内容td的内边距
                        //获取所有数据中的最大宽度
                        if (maxValueWidth < textWidth) {
                            maxValueWidth = textWidth;
                        }
                        colWidth[column.owner_resource_type_rel_id].valueWidth = maxValueWidth;

                        //获取分组列的宽度，因为可能出现分组列很长，但是内容列很短，导致分组内容显示不全的问题
                        if (groupColumnId && column.owner_resource_type_rel_id == groupColumnId) {
                            let groupWidth = 0;
                            if (title) {
                                groupWidth = this.#TextWidth(`${title}：${oneData[groupColumnId]}`) + 10; //10是边框和边距
                            } else {
                                groupWidth = this.#TextWidth(oneData[groupColumnId]) + 10;
                            }
                            if (maxGroupWidth < groupWidth) {
                                maxGroupWidth = groupWidth;
                            }
                        }
                    });
                    //内容长度
                    if (colWidth[column.owner_resource_type_rel_id].width < maxValueWidth) {
                        colWidth[column.owner_resource_type_rel_id].width = maxValueWidth;
                    }
                }
            }
        };

        let tableColumns = [];
        let lastColumnKey = "";
        if ($dxTable) {
            tableColumns = $dxTable.option("columns");
            if (!tableColumns || tableColumns.length == 0) return;
            const showColumns = tableColumns.filter(m => m.Item.show_tag != false && m.Item.owner_resource_type_rel_id !== groupColumnId);
            if (showColumns.length == 0) return;
            const lastColumn = showColumns[showColumns.length - 1];
            lastColumnKey = lastColumn.Item.owner_resource_type_rel_id;
        }

        //分组长度
        if (groupColumnId) {
            let totalWidth = 0;
            for (const field in colWidth) {
                if (field !== groupColumnId) {
                    totalWidth += colWidth[field].width;
                }
            }

            if (totalWidth < maxGroupWidth && $dxTable) {
                if (Object.keys(colWidth).length > 1 && $dxTable) {
                    let remainingWidth = maxGroupWidth;
                    if (!lastColumnKey) return;
                    for (const field in colWidth) {
                        if (field !== lastColumnKey && field !== groupColumnId) {
                            remainingWidth -= colWidth[field].width;
                        }
                    }
                    if (remainingWidth > 0) {
                        if (storageColumnWidth && storageColumnWidth[lastColumnKey]) {
                            //自己拖动过列宽就不管了
                        } else {
                            colWidth[lastColumnKey].width = remainingWidth;
                        }
                    }
                } else {
                    for (const field in colWidth) {
                        if (storageColumnWidth && storageColumnWidth[field]) {
                            //自己拖动过列宽就不管了
                        } else {
                            colWidth[field].width = maxGroupWidth;
                        }
                    }
                }
            }
        }

        //减去分组列的宽度
        if (groupColumnId) {
            containerWidth -= 31;
        }
        //减去图片列的宽度
        const findIconColumn = tableColumns.find(m => m.dataField == "icon");
        if (findIconColumn) {
            containerWidth -= 32;
        }

        if (Object.keys(colWidth).length === 1) {
            for (const field in colWidth) {
                if (storageColumnWidth && storageColumnWidth[field]) {

                } else {
                    colWidth[field].width = containerWidth;
                }
            }
        } else {
            for (const field in colWidth) {
                if (storageColumnWidth && storageColumnWidth[field]) {

                } else {
                    if (field !== groupColumnId) {
                        if (showCountColumn >= 3) {
                            if (colWidth[field].width > containerWidth / 3) {
                                colWidth[field].width = containerWidth / 3;
                            }
                        } else {
                            if (colWidth[field].width > containerWidth / showCountColumn) {
                                colWidth[field].width = containerWidth / showCountColumn;
                            }
                        }
                    }
                }

            }
        }

        if ($dxTable) {
            $dxTable.beginUpdate();
            //修改特殊列，不管是否开启，都是存在的，只是没有显示
            $dxTable.columnOption(-2, "width", 30); //多选列
            $dxTable.columnOption(-1, "width", 30); //分组列

            const keys = Object.keys(colWidth)
            for (let i = 0; i < keys.length; i++) {
                let field = keys[i];
                if (field !== groupColumnId) {  //分组列不用设置宽度
                    $dxTable.columnOption(field, "width", colWidth[field].width);
                }
            };
            $dxTable.endUpdate();
        }

        return colWidth;
    }

    static testDiv;
    /**
     * 计算文本宽度
     * @param {any} text
     * @returns
     */
    #TextWidth(text, column, blnValue, data, view, disabled, completionData) {
        if (!zlDataElement.testDiv) {
            zlDataElement.testDiv = document.createElement('div');
            zlDataElement.testDiv.className = "dx-widget";
            zlDataElement.testDiv.style.visibility = 'hidden';
            zlDataElement.testDiv.style.whiteSpace = 'nowrap';
            zlDataElement.testDiv.style.overflow = 'hidden';
            zlDataElement.testDiv.style.position = 'fixed';
            zlDataElement.testDiv.style.top = '-1000px';
            zlDataElement.testDiv.style.left = '-1000px';
            document.body.appendChild(zlDataElement.testDiv);
        }
        let width = 0;
        if (blnValue == true) {
            zlDataElement.testDiv.innerHTML = "";
            new Marks({
                column: column,
                view: view,
                data: data,
                component: this,
                allowSwitchDomain: this.AllowSwitchDomain,
                disabled: true,
                completionData: completionData,
                container: zlDataElement.testDiv,
            })
            width = zlDataElement.testDiv.offsetWidth;
            if (disabled === false) {
                let blnFind = false;
                let addWidth = 0;
                let minWidth = 0;
                switch (column.data_base_type_id) {
                    case publicConstVar.数据基类.选项:
                        blnFind = true;
                        addWidth = 80;
                        break;
                    case publicConstVar.数据基类.复合:
                        blnFind = true;
                        addWidth = 80;
                        break
                    case publicConstVar.数据基类.文件:
                        blnFind = true;
                        addWidth = 64;
                        break
                }
                switch (column.data_use_type_id) {
                    case publicConstVar.数据类型.时间:
                        blnFind = true;
                        addWidth = 35;
                        minWidth = 91;
                        break;
                    case publicConstVar.数据类型.日期:
                        blnFind = true;
                        addWidth = 30;
                        minWidth = 125;
                        break;
                    case publicConstVar.数据类型.月:
                        blnFind = true;
                        addWidth = 20;
                        minWidth = 116;
                        break;
                    case publicConstVar.数据类型.周:
                        blnFind = true;
                        addWidth = 40;
                        minWidth = 150;
                        break;
                    case publicConstVar.数据类型.SVG文本:
                        blnFind = true;
                        addWidth = 96;
                        break;
                }
                width = Math.max(width + addWidth, minWidth);
            }
        } else {
            zlDataElement.testDiv.innerHTML = text;
            width = zlDataElement.testDiv.offsetWidth;
        }

        return width
    }

    /**
     * 显示资源描述信息
     * @param {HTMLElement} container - 容器元素,用于放置资源描述项
     * @param {Object} view - 视图对象,包含描述属性配置
     * @description 根据视图配置在容器中创建并显示资源描述项,包括名称和值两部分,支持按sno排序
     */
    ShowResourceDescribe(container, view,) {
        if (!container || !view) return;
        if (view.is_show_desc_prop != true) return;
        container.innerHTML = '';
        const descProps = view.descProps;
        if (!descProps) return;
        //排序
        descProps.sort((a, b) => {
            return a.sno - b.sno;
        });

        descProps.forEach(descProp => {
            const itemContainer = document.createElement('div');
            itemContainer.className = 'zl-resource-describe-item';

            const name = document.createElement('div');
            name.className = 'zl-resource-describe-name';
            name.textContent = descProp.name;
            itemContainer.appendChild(name);

            const value = document.createElement('div');
            value.className = 'zl-resource-describe-value';
            value.innerHTML = descProp.html;
            itemContainer.appendChild(value);

            const mark = value.firstElementChild;
            mark.setAttribute("disabled", "disabled");
            if (descProp.value_text) mark.text = descProp.value_text;

            container.appendChild(itemContainer);
        });
    }

    /**
     * 创建服务端数据过滤栏和切片器本地过滤栏
     * @param {*} container 容器 
     * @param {*} view 视图
     * @param {*} data 所有数据
     * @param {*} reLoad 是否重新加载
     * @param {*} linkMatching 联动条件
     * @param {*} callBack 回调函数
     * @returns 
     */
    CreateDataFilter(option) {
        const { container, view, data, reLoad, component, linkMatching = [], callBack } = option;
        const _this = this;
        //创建服务端数据过滤栏
        if (reLoad !== true) {//重新初始化时，不用重新初始化服务过滤，因为服务过滤项的条件值不会随数据变化
            if (view.view_query_filter_list && view.view_query_filter_list.length > 0) {
                const serviceFilterContainer = document.createElement('div');
                serviceFilterContainer.className = 'zl-data-service-filter-container';
                container.appendChild(serviceFilterContainer);
                this.#CreateServiceFilter(serviceFilterContainer, view, reLoad, linkMatching, callBack);

                //查询按钮
                const filterBtn = document.createElement("button");
                filterBtn.className = `zl-btn zl-primary view-filter-button`;
                filterBtn.textContent = "查询";
                container.appendChild(filterBtn);
                filterBtn.onclick = function () {
                    _this.GetServiceFilterData(serviceFilterContainer, view, view.view_query_filter_list, JSON.parse(JSON.stringify(linkMatching)), callBack);
                }

                //联动和筛选栏都同事存在时，出发联动的时候要一起出发筛选
                this.RequestLinkData = function (field, value, option, linkConditionType, exeState) {
                    exeState.useCusLoad = true;
                    filterBtn.click();
                }
            };
        }
        if (view.column_filter_position_list && view.column_filter_position_list.length > 0) {
            let localFilterContainer = container.querySelector(".zl-data-local-filter-container");
            if (!localFilterContainer) {
                localFilterContainer = document.createElement('div');
                localFilterContainer.className = 'zl-data-local-filter-container';
                container.appendChild(localFilterContainer);
            }
            this.#CreateLocalFilter(localFilterContainer, view, data, reLoad, component, callBack);
        }
    }

    //#region 服务端数据过滤栏
    /**
     * 创建服务端数据过滤栏
     * @param {*} container 容器 
     * @param {*} view 视图
     * @param {*} reLoad 是否重新加载
     * @param {*} linkMatching 联动条件
     * @param {*} callBack 回调函数
     * @returns 
     */
    #CreateServiceFilter(container, view, reLoad, linkMatching, callBack) {
        const filterList = view.view_query_filter_list;
        if (reLoad) {
            if (!filterList || filterList.length == 0) return;
        }

        //排序
        filterList.sort(function (a, b) {
            return a.filter_no - b.filter_no;
        });

        let blnHasDefaultValue = false;
        filterList.forEach(item => {
            //分组容器
            const filterGroup = document.createElement('div');
            filterGroup.classList.add('zl-filter-group');
            filterGroup.setAttribute("filter_resource_detail_rel_id", item.resource_detail_rel_id);//过滤条件的明细ID
            filterGroup.setAttribute("filter_resource_type_rel_id", item.resource_type_rel_id);
            container.appendChild(filterGroup);

            const $mark = $(item.filter_label_html);
            const mark = $mark[0];

            //名称
            const name = document.createElement("span")
            name.textContent = item.filter_name;
            name.classList.add('zl-filter-name');
            filterGroup.appendChild(name);

            //必填
            if (mark.hasAttribute("required")) {
                const requiredDom = $(`<span title="必填项目" class="quer-pos" value="">*</span>`);
                filterGroup.appendChild(requiredDom[0]);
            }

            if (item.data_base_type_id === publicConstVar.数据基类.是否) {
                const trueContainer = document.createElement("span");
                trueContainer.classList.add('zl-filter-item');
                trueContainer.classList.add('zl-filter-item-bool');

                //默认值
                const defaultValueExp = mark.getAttribute("data-setvalue");
                if (defaultValueExp) {
                    blnHasDefaultValue = true;
                    let defaultValue = Expression.ExecuteViewColumnExpression(defaultValueExp, view, item.resource_type_rel_id);
                    if (defaultValue === true || (typeof defaultValue === "string" && defaultValue.toLowerCase() === "true")) {
                        if (!this.beforeValue.service[item.resource_detail_rel_id + "_true"]) {
                            this.beforeValue.service[item.resource_detail_rel_id + "_true"] = true;
                        }
                    } else if (defaultValue === false || (typeof defaultValue === "string" && defaultValue.toLowerCase() === "false")) {
                        if (!this.beforeValue.service[item.resource_detail_rel_id + "_false"]) {
                            this.beforeValue.service[item.resource_detail_rel_id + "_false"] = true;
                        }
                    }
                }

                const trueMark = document.createElement("input");
                trueMark.type = "checkbox";
                trueMark.className = "Data zl-filter-item zl-filter-item-true";
                trueMark.setAttribute("data-filter-sign", item.filter_sign);
                trueMark.setAttribute("data-truevalue", mark.getAttribute("data-truevalue"));
                trueMark.setAttribute("data-falsevalue", mark.getAttribute("data-falsevalue"));
                trueMark.checked = this.beforeValue.service[item.resource_detail_rel_id + "_true"];
                trueContainer.appendChild(trueMark);
                const trueText = document.createElement("span");
                trueText.textContent = mark.getAttribute("data-truetext") ?? "是";
                trueContainer.appendChild(trueText);
                filterGroup.appendChild(trueContainer);
                trueMark.onchange = function (e) {
                    if (trueMark.checked) {
                        falseMark.checked = false;
                    }
                }

                const falseContainer = document.createElement("span");
                falseContainer.classList.add('zl-filter-item');
                falseContainer.classList.add('zl-filter-item-bool');
                const falseMark = document.createElement("input");
                falseMark.type = "checkbox";
                falseMark.className = "Data zl-filter-item zl-filter-item-false";
                falseMark.setAttribute("data-filter-sign", item.filter_sign);
                falseMark.checked = this.beforeValue.service[item.resource_detail_rel_id + "_false"];
                falseContainer.appendChild(falseMark);
                const falseText = document.createElement("span");
                falseText.textContent = mark.getAttribute("data-falsetext") ?? "否";
                falseContainer.appendChild(falseText);
                filterGroup.appendChild(falseContainer);
                falseMark.onchange = function (e) {
                    if (falseMark.checked) {
                        trueMark.checked = false;
                    }
                }
            } else if (item.data_use_type_id === publicConstVar.数据类型.视图选项 || item.data_use_type_id === publicConstVar.数据类型.明细简单选项) {
                if (item.OpView_Id) {
                    const viewInfo = webapi.GetResourceViewDataForSetUp(item.OpView_Id, "", "", "", item.OpView_Data_Source);
                    mark.view = viewInfo;
                }

                //默认值
                const defaultValueExp = mark.getAttribute("data-setvalue");
                if (defaultValueExp) {
                    blnHasDefaultValue = true;
                    let defaultValue = Expression.ExecuteViewColumnExpression(defaultValueExp, view, item.resource_type_rel_id);
                    if (!this.beforeValue.service[item.resource_detail_rel_id]) {
                        this.beforeValue.service[item.resource_detail_rel_id] = defaultValue;
                    }
                }

                mark.className = "Data zl-filter-item";
                mark.setAttribute("data-filter-sign", item.filter_sign);
                if (item.dataAuthorityFilter?.DetailRelId) mark.setAttribute("data-authority-filter", true);
                mark.removeAttribute("disabled");
                filterGroup.appendChild(mark);
                OptionBuffer.RequestOptionBufferNoCache(
                    [
                        {
                            "key": item.resource_type_rel_id,
                            "option": {
                                "columnId": item.resource_type_rel_id,
                                "OpView_Id": item.OpView_Id,
                                "OpView_Data_Source": item.OpView_Data_Source,
                                "newOption": true,
                                "DataAuthorityFilter": item.dataAuthorityFilter
                            },
                            callBack: function (optionDatas) {
                                try {
                                    if (optionDatas) {
                                        mark.option_value(optionDatas);
                                    }
                                } catch (e) {
                                    zlHint.Error("选项下拉初始化异常 ", item, e);
                                }
                            }
                        }
                    ]
                )
                mark.value = this.beforeValue.service[item.resource_detail_rel_id];
            } else {
                mark.className = "Data zl-filter-item";
                mark.setAttribute("data-filter-sign", item.filter_sign);
                mark.removeAttribute("disabled");
                filterGroup.appendChild(mark);
                //默认值
                const defaultValueExp = mark.getAttribute("data-setvalue");
                if (defaultValueExp) {
                    blnHasDefaultValue = true;
                    let defaultValue = Expression.ExecuteViewColumnExpression(defaultValueExp, view, item.resource_type_rel_id);
                    if (!this.beforeValue.service[item.resource_detail_rel_id]) {
                        this.beforeValue.service[item.resource_detail_rel_id] = defaultValue;
                    }
                }
                mark.value = this.beforeValue.service[item.resource_detail_rel_id];
            }
        })

        //设置了默认值之后自动执行查询
        if (blnHasDefaultValue && !this?.ownerContextObj?._lastLinkParent) {
            Promise.resolve().then(() => {
                this.GetServiceFilterData(container, view, view.view_query_filter_list, JSON.parse(JSON.stringify(linkMatching)), callBack);
            })
        }
    }

    /**
     * 查询服务端数据
     * @param {*} container 
     * @param {*} view 
     * @param {*} filterList 过滤条件
     * @param {*} matching 联动条件
     * @param {*} callBack 
     * @returns 
     */
    GetServiceFilterData(container, view, filterList, matching, callBack) {
        const viewSelectOptions = {};
        const filterGroups = container.querySelectorAll(".zl-filter-group");
        if (filterGroups.length === 0) return;
        for (let filterGroup of filterGroups) {
            const owner_resource_type_rel_id = filterGroup.getAttribute("filter_resource_type_rel_id");
            const filter_resource_detail_rel_id = filterGroup.getAttribute("filter_resource_detail_rel_id");//过滤条件的明细ID

            const findFilter = filterList.find(m => m.resource_detail_rel_id == filter_resource_detail_rel_id);
            if (findFilter) {
                const $mark = $(findFilter.filter_label_html);
                const findFilterMark = $mark[0];
                if (findFilter.data_base_type_id === publicConstVar.数据基类.是否) {
                    const trueDom = filterGroup.querySelector(".zl-filter-item-true");
                    const trueValue = trueDom.getAttribute("data-truevalue");
                    const falseDom = filterGroup.querySelector(".zl-filter-item-false");
                    this.beforeValue.service[filter_resource_detail_rel_id + "_true"] = trueDom.checked;
                    this.beforeValue.service[filter_resource_detail_rel_id + "_false"] = falseDom.checked;
                    if (trueDom.checked) {
                        matching.push({
                            "relId": owner_resource_type_rel_id,
                            "isOr": false,
                            "compare": "=",
                            "val": trueValue
                        });
                    } else if (falseDom.checked) {
                        matching.push({
                            "relId": owner_resource_type_rel_id,
                            "isOr": false,
                            "compare": "<>",
                            "val": trueValue
                        });
                    } else {
                        //必填校验
                        if (findFilterMark.hasAttribute("required")) {
                            zlHint.ShowInfo(`请设置【${findFilter.filter_name}】的值`);
                            return;
                        }
                    }
                } else if (findFilter.data_use_type_id === publicConstVar.数据类型.视图选项 || findFilter.data_use_type_id === publicConstVar.数据类型.明细简单选项) {
                    const mark = filterGroup.querySelector(".Data");
                    const value = mark.value;
                    if (!value) {   //没有设置过滤条件时，这根据选项的值去查询数据
                        //必填校验
                        if (findFilterMark.hasAttribute("required")) {
                            zlHint.ShowInfo(`请设置【${findFilter.filter_name}】的值`);
                            return;
                        }
                        const dataAuthorityFilter = mark.getAttribute("data-authority-filter");
                        if (dataAuthorityFilter == "true") {
                            const optionData = mark.GetAllItem();
                            viewSelectOptions[owner_resource_type_rel_id] = optionData;
                            let matchValue = "";
                            if (optionData.length === 0) return;   //如果没有选项值，说明没有查看对应选项值数据的权限，不查询数据
                            optionData.forEach(oneOption => {
                                matchValue += `,${oneOption.id}`;
                            });
                            if (matchValue) {
                                matchValue = matchValue.substring(1);
                                matching.push({
                                    "relId": owner_resource_type_rel_id,
                                    "isOr": true,
                                    "compare": mark.getAttribute("data-filter-sign"),
                                    "val": matchValue
                                });
                            }
                        }
                    } else {
                        this.beforeValue.service[filter_resource_detail_rel_id] = value;
                        matching.push({
                            "relId": owner_resource_type_rel_id,
                            "isOr": false,
                            "compare": mark.getAttribute("data-filter-sign"),
                            "val": value
                        });
                    }
                } else {
                    const mark = filterGroup.querySelector(".Data");
                    const value = mark.value;
                    if (value) {
                        this.beforeValue.service[filter_resource_detail_rel_id] = value;
                        matching.push({
                            "relId": owner_resource_type_rel_id,
                            "isOr": false,
                            "compare": mark.getAttribute("data-filter-sign"),
                            "val": value
                        });
                    } else {
                        //必填校验
                        if (findFilterMark.hasAttribute("required")) {
                            zlHint.ShowInfo(`请设置【${findFilter.filter_name}】的值`);
                            return;
                        }
                    }
                }
            }
        }

        //联动条件
        if (this.ownerContextObj) {
            const linkConfig = this.ownerContextObj?._lastLinkParent?.ele?._linkCfgs;
            if (linkConfig && linkConfig.length > 0) {
                const parentData = this.ownerContextObj.GetParentLinkData();
                if (parentData && Array.isArray(parentData)) {
                    for (let i = 0; i < parentData.length; i++) {
                        matching.push({
                            "relId": parentData[i].key,
                            "isOr": false,
                            "compare": "=",
                            "val": parentData[i].value
                        });
                    }
                }
            }
        }

        let filterData = webapi.GetResData(view.view_type_id, view.view_id, null, matching, view.source, this.AllowSwitchDomain);

        if (callBack) callBack(filterData, "server");
    }
    //#endregion

    //#region  日期切片本地过滤
    #CreateLocalFilter(container, view, data, reLoad, component, callBack) {
        const _this = this;
        // if (!data || data.length === 0) return;
        if (!data) data = component.optionData;
        const filterList = view.column_filter_position_list;
        if (reLoad) {
            if (!filterList || filterList.length == 0) return;
        }
        container.innerHTML = "";

        //处理数据
        let textColumns = [];
        let selectColumns = [];
        let dateColumns = [];
        filterList.forEach(item => {
            const columnData = view.view_columns.find(x => x.owner_resource_type_rel_id == item.resource_type_rel_id);
            if (columnData) {
                if (columnData.data_base_type_id === publicConstVar.数据基类.日期 && item.time_slicing_range) {
                    dateColumns.push(columnData.owner_resource_type_rel_id);
                }
                if (columnData.data_base_type_id === publicConstVar.数据基类.文本) {
                    textColumns.push(columnData.owner_resource_type_rel_id);
                }
                if (columnData.data_base_type_id === publicConstVar.数据基类.选项) {
                    selectColumns.push(columnData.owner_resource_type_rel_id);
                }
            }
        });
        const filterDate = {};
        data.forEach(oneData => {
            dateColumns.forEach(owner_resource_type_rel_id => {
                const value = oneData[owner_resource_type_rel_id];
                if (!filterDate[owner_resource_type_rel_id]) {
                    filterDate[owner_resource_type_rel_id] = [];
                }
                if (filterDate[owner_resource_type_rel_id].indexOf(value) == -1 && value) {
                    filterDate[owner_resource_type_rel_id].push(value);
                }
            });
            textColumns.forEach(owner_resource_type_rel_id => {
                const value = oneData[owner_resource_type_rel_id];
                if (!filterDate[owner_resource_type_rel_id]) {
                    filterDate[owner_resource_type_rel_id] = [];
                }
                if (filterDate[owner_resource_type_rel_id].indexOf(value) == -1 && value) {
                    filterDate[owner_resource_type_rel_id].push(value);
                }
            });
            selectColumns.forEach(owner_resource_type_rel_id => {
                const value = oneData[owner_resource_type_rel_id];
                if (!filterDate[owner_resource_type_rel_id]) {
                    filterDate[owner_resource_type_rel_id] = [];
                }
                if (value) {
                    const findDate = filterDate[owner_resource_type_rel_id].find(m => m.value == value);
                    if (!findDate) {
                        filterDate[owner_resource_type_rel_id].push({
                            text: oneData[owner_resource_type_rel_id + "_Name"],
                            value: oneData[owner_resource_type_rel_id]
                        });
                    }
                } else {
                    const findDate = filterDate[owner_resource_type_rel_id].find(m => m.text == `<空>`);
                    if (!findDate) {
                        filterDate[owner_resource_type_rel_id].push({
                            text: `<空>`,
                            value: ""
                        });
                    }
                }
            });
        });

        //排序
        filterList.sort(function (a, b) {
            return a.filter_no - b.filter_no;
        });

        filterList.forEach(item => {
            const columnData = view.view_columns.find(x => x.owner_resource_type_rel_id == item.resource_type_rel_id);
            if (!columnData) return;

            //分组容器
            const filterGroup = document.createElement('div');
            filterGroup.classList.add('zl-filter-group');
            filterGroup.setAttribute("data-id", columnData.owner_resource_type_rel_id);
            filterGroup.setAttribute("filter_resource_detail_rel_id", item.resource_detail_rel_id);//过滤条件的明细ID
            if (item.time_slicing_range) filterGroup.setAttribute("time_slicing_range", item.time_slicing_range);
            container.appendChild(filterGroup);

            //名称
            const name = document.createElement("span")
            name.textContent = item.filter_name;
            name.classList.add('zl-filter-name');
            filterGroup.appendChild(name);

            if (columnData.data_base_type_id === publicConstVar.数据基类.日期) {
                //切片
                if (item.time_slicing_range) {
                    const dataDate = [];
                    const findFilterDate = filterDate[columnData.owner_resource_type_rel_id] ?? [];
                    findFilterDate.forEach(oneData => {
                        let date = {};
                        if (item.time_slicing_range === "年") {
                            date.text = new Date(oneData).getFullYear();
                            date.order = new Date(oneData).getFullYear();
                            date.value = new Date(oneData).getFullYear();
                        } else if (item.time_slicing_range === "月") {
                            date.text = new Date(oneData).getFullYear() + "-" + (new Date(oneData).getMonth() + 1).toString().padStart(2, '0');
                            date.order = new Date(oneData).getFullYear() + (new Date(oneData).getMonth() + 1).toString().padStart(2, '0');
                            date.value = new Date(oneData).getFullYear() + "-" + (new Date(oneData).getMonth() + 1).toString().padStart(2, '0');
                        } else if (item.time_slicing_range === "日") {
                            date.text = new Date(oneData).getFullYear() + "-" + (new Date(oneData).getMonth() + 1).toString().padStart(2, '0') + "-" + new Date(oneData).getDate();
                            date.order = new Date(oneData).getFullYear() + (new Date(oneData).getMonth() + 1).toString().padStart(2, '0') + new Date(oneData).getDate();
                            date.value = new Date(oneData).getFullYear() + "-" + (new Date(oneData).getMonth() + 1).toString().padStart(2, '0') + "-" + new Date(oneData).getDate();
                        } else if (item.time_slicing_range === "季") {
                            date.text = new Date(oneData).getFullYear() + "-Q" + Math.ceil((new Date(oneData).getMonth() + 1) / 3);
                            date.order = new Date(oneData).getFullYear() + Math.ceil((new Date(oneData).getMonth() + 1) / 3).toString();
                            date.value = new Date(oneData).getFullYear() + "-Q" + Math.ceil((new Date(oneData).getMonth() + 1) / 3);
                        } else if (item.time_slicing_range === "周") {
                            const value = new Date(oneData).getFullYear() + "-W" + _this.#GetWeekNumber(oneData);
                            const weekDateRange = this.#GetWeekDateRange(value);
                            const weekDateStart = `${weekDateRange.dateStart.getMonth() + 1}/${weekDateRange.dateStart.getDate()}`;
                            const weekDateEnd = `${weekDateRange.dateEnd.getMonth() + 1}/${weekDateRange.dateEnd.getDate()}`;
                            date.text = `${value}(${weekDateStart} - ${weekDateEnd})`;
                            date.order = new Date(oneData).getFullYear() + _this.#GetWeekNumber(oneData).toString();
                            date.value = value;
                        }
                        const findDate = dataDate.find(m => m.value == date.value);
                        if (!findDate) {
                            dataDate.push(date);
                        }
                    });

                    //排序
                    dataDate.sort((a, b) => {
                        return Number(a.order) - Number(b.order);
                    });
                    const dateElement = document.createElement("div");
                    dateElement.className = "Data zl-filter-item";
                    dateElement.setAttribute("data-filter-sign", item.filter_sign);
                    dateElement.setAttribute("data-id", columnData.owner_resource_type_rel_id);
                    dateElement.setAttribute("data-type", "date");
                    filterGroup.appendChild(dateElement);
                    $(dateElement).dxSelectBox({
                        dataSource: dataDate,
                        displayExpr: 'text',
                        valueExpr: 'value',
                        value: this.beforeValue.location[item.resource_detail_rel_id + "_" + item.time_slicing_range],
                        searchEnabled: true,
                        showClearButton: true,
                        onValueChanged: function (e) {
                            _this.GetLocalFilterData(container, view, data, component, callBack);
                        }
                    }).dxSelectBox('instance');
                } else {
                    //非切片，显示日期范围
                    filterGroup.setAttribute("range", true);
                    //开始日期
                    const startMarkClass = new Marks({
                        column: columnData,
                        view: view,
                        data: {},
                        component: this,
                        allowSwitchDomain: this.AllowSwitchDomain,
                        disabled: false,
                    })

                    startMarkClass.mark.className = "Data zl-filter-item zl-filter-item-start";
                    startMarkClass.mark.setAttribute("data-filter-sign", item.filter_sign);
                    startMarkClass.mark.removeAttribute("disabled");
                    startMarkClass.mark.value = this.beforeValue.location[item.resource_detail_rel_id + "_start"];
                    startMarkClass.mark.setAttribute("data-type", "date");
                    filterGroup.appendChild(startMarkClass.mark);
                    startMarkClass.mark.onchange = function (e) {
                        _this.GetLocalFilterData(container, view, data, component, callBack);
                    }

                    //中间的横线
                    const middleLine = document.createElement("span");
                    middleLine.classList.add('zl-filter-middle-line');
                    middleLine.textContent = "-";
                    filterGroup.appendChild(middleLine);
                    //结束日期
                    const endMarkClass = new Marks({
                        column: columnData,
                        view: view,
                        data: {},
                        component: this,
                        allowSwitchDomain: this.AllowSwitchDomain,
                        disabled: false,
                    })
                    endMarkClass.mark.className = "Data zl-filter-item zl-filter-item-end";
                    endMarkClass.mark.setAttribute("data-filter-sign", item.filter_sign);
                    endMarkClass.mark.removeAttribute("disabled");
                    endMarkClass.mark.value = this.beforeValue.location[item.resource_detail_rel_id + "_end"];
                    endMarkClass.mark.setAttribute("data-type", "date");
                    filterGroup.appendChild(endMarkClass.mark);
                    endMarkClass.mark.onchange = function (e) {
                        _this.GetLocalFilterData(container, view, data, component, callBack);
                    }
                }
            } else if (columnData.data_base_type_id === publicConstVar.数据基类.文本) {
                const findFilterDate = filterDate[columnData.owner_resource_type_rel_id] ?? [];
                const dateElement = document.createElement("div");
                dateElement.className = "Data zl-filter-item";
                dateElement.setAttribute("data-filter-sign", item.filter_sign);
                dateElement.setAttribute("data-id", columnData.owner_resource_type_rel_id);
                dateElement.setAttribute("data-type", "text");
                filterGroup.appendChild(dateElement);
                $(dateElement).dxSelectBox({
                    dataSource: findFilterDate,
                    searchEnabled: true,
                    value: this.beforeValue.location[item.resource_detail_rel_id],
                    showClearButton: true,
                    onValueChanged: function (e) {
                        _this.GetLocalFilterData(container, view, data, component, callBack);
                    }
                }).dxSelectBox('instance');
            } else if (columnData.data_base_type_id === publicConstVar.数据基类.是否) {
                const trueContainer = document.createElement("span");
                trueContainer.classList.add('zl-filter-item');
                trueContainer.classList.add('zl-filter-item-bool');

                const trueClass = new Marks({
                    column: columnData,
                    view: view,
                    data: {},
                    component: this,
                    allowSwitchDomain: this.AllowSwitchDomain,
                    disabled: false,
                })

                const trueMark = document.createElement("input");
                trueMark.type = "checkbox";
                trueMark.className = "Data zl-filter-item zl-filter-item-true";
                trueMark.setAttribute("data-filter-sign", item.filter_sign);
                trueMark.setAttribute("data-id", columnData.owner_resource_type_rel_id);
                trueMark.setAttribute("data-truevalue", trueClass.mark.getAttribute("data-truevalue"));
                trueMark.setAttribute("data-falsevalue", trueClass.mark.getAttribute("data-falsevalue"));
                trueMark.checked = this.beforeValue.location[item.resource_detail_rel_id + "_true"];
                trueMark.setAttribute("data-type", "bool");
                trueContainer.appendChild(trueMark);
                const trueText = document.createElement("span");
                trueText.textContent = "是";
                trueContainer.appendChild(trueText);
                filterGroup.appendChild(trueContainer);
                trueMark.onchange = function (e) {
                    if (trueMark.checked) {
                        falseMark.checked = false;
                    }
                    _this.GetLocalFilterData(container, view, data, component, callBack);
                }

                const falseContainer = document.createElement("span");
                falseContainer.classList.add('zl-filter-item');
                falseContainer.classList.add('zl-filter-item-bool');
                const falseMark = document.createElement("input");
                falseMark.type = "checkbox";
                falseMark.className = "Data zl-filter-item zl-filter-item-false";
                falseMark.setAttribute("data-filter-sign", item.filter_sign);
                falseMark.setAttribute("data-id", columnData.owner_resource_type_rel_id);
                falseMark.checked = this.beforeValue.location[item.resource_detail_rel_id + "_false"];
                falseMark.setAttribute("data-type", "bool");
                falseContainer.appendChild(falseMark);
                const falseText = document.createElement("span");
                falseText.textContent = "否";
                falseContainer.appendChild(falseText);
                filterGroup.appendChild(falseContainer);
                falseMark.onchange = function (e) {
                    if (falseMark.checked) {
                        trueMark.checked = false;
                    }
                    _this.GetLocalFilterData(container, view, data, component, callBack);
                }
            } else if (columnData.data_base_type_id === publicConstVar.数据基类.数字) {
                const startMarkClass = new Marks({
                    column: columnData,
                    view: view,
                    data: {},
                    component: this,
                    allowSwitchDomain: this.AllowSwitchDomain,
                    disabled: false,
                })
                startMarkClass.mark.className = "Data zl-filter-item zl-filter-item-start";
                startMarkClass.mark.setAttribute("data-filter-sign", item.filter_sign);
                startMarkClass.mark.removeAttribute("disabled");
                startMarkClass.mark.value = this.beforeValue.location[item.resource_detail_rel_id + "_start"];
                startMarkClass.mark.setAttribute("data-type", "number");
                filterGroup.appendChild(startMarkClass.mark);
                startMarkClass.mark.onchange = function (e) {
                    _this.GetLocalFilterData(container, view, data, component, callBack);
                }

                //中间的横线
                const middleLine = document.createElement("span");
                middleLine.classList.add('zl-filter-middle-line');
                middleLine.textContent = "-";
                filterGroup.appendChild(middleLine);

                const endMarkClass = new Marks({
                    column: columnData,
                    view: view,
                    data: {},
                    component: this,
                    allowSwitchDomain: this.AllowSwitchDomain,
                    disabled: false,
                })
                endMarkClass.mark.className = "Data zl-filter-item zl-filter-item-end";
                endMarkClass.mark.setAttribute("data-filter-sign", item.filter_sign);
                endMarkClass.mark.removeAttribute("disabled");
                endMarkClass.mark.value = this.beforeValue.location[item.resource_detail_rel_id + "_end"];
                endMarkClass.mark.setAttribute("data-type", "number");
                filterGroup.setAttribute("range", true);
                filterGroup.appendChild(endMarkClass.mark);
                endMarkClass.mark.onchange = function (e) {
                    _this.GetLocalFilterData(container, view, data, component, callBack);
                }
            } else if (columnData.data_base_type_id === publicConstVar.数据基类.选项) {
                const markClass = new Marks({
                    column: columnData,
                    view: view,
                    data: {},
                    component: this,
                    allowSwitchDomain: this.AllowSwitchDomain,
                    disabled: true,
                    getSelectOption: false
                })
                markClass.mark.className = "Data zl-filter-item";
                markClass.mark.setAttribute("data-filter-sign", item.filter_sign);
                markClass.mark.setAttribute("data-type", "text");
                if (item.dataAuthorityFilter?.DetailRelId) markClass.mark.setAttribute("data-authority-filter", true);
                markClass.mark.removeAttribute("disabled");
                markClass.mark.classObj.GetSelectMarkView();
                filterGroup.appendChild(markClass.mark);

                const optionValue = filterDate[columnData.owner_resource_type_rel_id] ?? [];
                if (columnData.data_use_type_id === publicConstVar.数据类型.视图选项 || columnData.data_use_type_id === publicConstVar.数据类型.明细简单选项) {
                    let filter = "";
                    const addedFilter = [];
                    let blnHasEmptyOption = false;
                    const markView = markClass.mark.view;
                    let optionFilterKey = "resource_detail_id";
                    if (markView) {
                        const findFilterColumn = markView.view_columns.find(m => m.IsDetailed == true || m.IsDetailed == "true" || m.IsDetailed == "True");
                        if (findFilterColumn) {
                            optionFilterKey = findFilterColumn.owner_resource_type_rel_id;
                        }
                    }
                    optionValue.forEach(optionValueItem => {
                        if (optionValueItem.text !== "<空>" && optionValueItem.value != "") {
                            const arrayOptionValueItem = optionValueItem.value.split(",");
                            arrayOptionValueItem.forEach(oneArr => {
                                if (addedFilter.indexOf(oneArr) == -1) {
                                    addedFilter.push(oneArr);
                                    filter = filter + ` || ${optionFilterKey}=${oneArr}`;
                                }
                            });
                        } else {
                            blnHasEmptyOption = true;
                        }
                    })
                    if (filter) {
                        filter = filter.substring(4);
                        OptionBuffer.RequestOptionBufferNoCache(
                            [
                                {
                                    "key": columnData.column_id,
                                    "option": {
                                        "columnId": columnData.column_id,
                                        "OpView_Id": columnData.OpView_Id,
                                        "OpView_Data_Source": columnData.OpView_Data_Source,
                                        "newOption": true,
                                        "Filter": filter,
                                        "DataAuthorityFilter": item.dataAuthorityFilter
                                    },
                                    callBack: function (optionDatas) {
                                        try {
                                            if (optionDatas) {
                                                if (blnHasEmptyOption == true) {
                                                    const selectView = markClass.mark.view;
                                                    if (selectView) {
                                                        const addOption = {
                                                            resource_detail_id: uuid(),
                                                        };
                                                        const findNameColumn = selectView.view_columns.find(m => m.column_prop_id == publicConstVar.其他.名称公共数据ID)
                                                        if (findNameColumn) {
                                                            const findEmptyOption = optionDatas.find(m => m[findNameColumn.owner_resource_type_rel_id] === "<空>");
                                                            if (!findEmptyOption) {
                                                                addOption[findNameColumn.owner_resource_type_rel_id] = "<空>";
                                                            }
                                                        } else {
                                                            const findEmptyOption = optionDatas.find(m => m[selectView.view_columns[0].owner_resource_type_rel_id] === "<空>");
                                                            if (!findEmptyOption) {
                                                                addOption[selectView.view_columns[0].owner_resource_type_rel_id] = "<空>";
                                                            }
                                                        }
                                                        optionDatas.push(addOption);
                                                    }
                                                }
                                                markClass.mark.option_value(optionDatas);
                                                markClass.mark.value = _this.beforeValue.location[item.resource_detail_rel_id];
                                            }
                                        } catch (e) {
                                            zlHint.Error("选项下拉初始化异常 ", columnData, e);
                                        }
                                    }
                                }
                            ]
                        )
                    } else {
                        if (blnHasEmptyOption == true) {
                            let optionDatas = [];
                            const selectView = markClass.mark.view;
                            if (selectView) {
                                const addOption = {
                                    resource_detail_id: uuid(),
                                };
                                const findNameColumn = selectView.view_columns.find(m => m.column_prop_id == publicConstVar.其他.名称公共数据ID)
                                if (findNameColumn) {
                                    addOption[findNameColumn.owner_resource_type_rel_id] = "<空>";
                                } else {
                                    addOption[selectView.view_columns[0].owner_resource_type_rel_id] = "<空>";
                                }
                                optionDatas.push(addOption);
                            }
                            markClass.mark.option_value(optionDatas);
                            markClass.mark.value = _this.beforeValue.location[item.resource_detail_rel_id];
                        }
                    }
                } else if (columnData.data_use_type_id === publicConstVar.数据类型.简单选项) {
                    let optionList = markClass.mark.getAttribute("data-option-text-list");
                    optionList = optionList.split(",");
                    const bindOption = [];
                    optionValue.forEach(option => {
                        const arrayOption = option.value.split(",");
                        const addedOption = [];
                        arrayOption.forEach(oneArray => {
                            if (optionList.indexOf(oneArray) > -1) {
                                if (addedOption.indexOf(oneArray) == -1) {
                                    addedOption.push(oneArray);
                                    bindOption.push(oneArray);
                                };
                            }
                        });

                    });
                    markClass.mark.option_value(bindOption);
                } else if (columnData.data_use_type_id === publicConstVar.数据类型.编码选项) {
                    let optionList = markClass.mark.getAttribute("data-option-code-list");
                    optionList = optionList.split(",");
                    const bindOption = [];
                    optionValue.forEach(option => {
                        const arrayOption = option.value.split(",");
                        const addedOption = [];
                        arrayOption.forEach(oneArray => {
                            optionList.forEach(item => {
                                const subItem = item.split("|");
                                if (arrayOption.indexOf(subItem[0]) > -1) {
                                    if (addedOption.indexOf(subItem[0]) == -1) {
                                        addedOption.push(subItem[0]);
                                        bindOption.push({
                                            code: subItem[0],
                                            name: subItem[1]
                                        });
                                    }
                                }
                            });
                        });
                    })
                    markClass.mark.option_value(bindOption);
                }
                markClass.mark.value = this.beforeValue.location[item.resource_detail_rel_id];
                markClass.mark.onchange = function (e) {
                    _this.GetLocalFilterData(container, view, data, component, callBack);
                }
            } else {
                const markClass = new Marks({
                    column: columnData,
                    view: view,
                    data: {},
                    component: this,
                    allowSwitchDomain: this.AllowSwitchDomain,
                    disabled: false,
                })
                markClass.mark.className = "Data zl-filter-item";
                markClass.mark.setAttribute("data-filter-sign", item.filter_sign);
                markClass.mark.removeAttribute("disabled");
                filterGroup.appendChild(markClass.mark);
                markClass.mark.value = this.beforeValue.location[item.resource_detail_rel_id];
                markClass.mark.setAttribute("data-type", "text");
                markClass.mark.onchange = function (e) {
                    _this.GetLocalFilterData(container, view, data, component, callBack);
                }
            }
        })
        Promise.resolve().then(() => {
            _this.GetLocalFilterData(container, view, data, component, callBack);
        })

    }

    /**
     * 将日期转换为周
     * @param {*} date 
     * @returns 
     */
    #GetWeekNumber(date) {
        // 如果传入的参数是字符串，则转换为Date对象
        if (typeof date === 'string') {
            date = new Date(date);
        }

        // 获取年份的第一天（1月1日）
        const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
        // 计算第一天是星期几（0代表星期日，1代表星期一，...，6代表星期六）
        const dayOfWeek = firstDayOfYear.getDay() || 7; // 如果getDay()返回0，则认为是星期日，将其视为7

        // 计算传入日期与年初相差的天数（包括这一天）
        const daysDiff = (date - firstDayOfYear) / (24 * 60 * 60 * 1000); // 转换为天数

        // 计算这是年的第几周（ISO周数）
        const weekNumber = Math.ceil((daysDiff + dayOfWeek) / 7);
        return weekNumber;
    }

    /**
     * 将周转换为时间范围
     * @param {*} weekString 周字符串
     * @returns 
     */
    #GetWeekDateRange(weekString) {
        // 解析年份和周数
        const [year, week] = weekString.split('-W').map(Number);

        // 验证周数范围 (1-53)
        if (week < 1 || week > 53) {
            throw new Error('不是有效的日期范围');
        }

        // 创建一个简单的日期对象，设置为该年的1月4日（ISO周定义的关键日期）
        const date = new Date(Date.UTC(year, 0, 4, 0, 0, 0, 0));

        // 获取1月4日是星期几 (0=周日, 1=周一, ..., 6=周六)
        const dayOfWeek = date.getUTCDay();

        // 计算该年第一周的周一
        const firstWeekMonday = new Date(date);
        firstWeekMonday.setUTCDate(4 - (dayOfWeek === 0 ? 7 : dayOfWeek) + 1);

        // 计算目标周的周一
        const targetWeekMonday = new Date(firstWeekMonday);
        targetWeekMonday.setUTCDate(firstWeekMonday.getUTCDate() + (week - 1) * 7);

        // 计算目标周的周日
        const targetWeekSunday = new Date(targetWeekMonday);
        targetWeekSunday.setUTCDate(targetWeekMonday.getUTCDate() + 6);

        return {
            dateStartSting: targetWeekMonday.toLocaleDateString(),
            dateEndString: targetWeekSunday.toLocaleDateString(),
            dateStart: targetWeekMonday,
            dateEnd: targetWeekSunday,
        };
    }

    GetLocalFilterData(container, view, data, component, callBack) {
        let matching = [];
        if (!data || data.length === 0) {
            if (component) {
                data = component.optionData;
            }
        }
        const viewSelectOptions = {};
        const filterGroups = container.querySelectorAll(".zl-filter-group");
        if (filterGroups.length === 0) return;
        for (let filterGroup of filterGroups) {
            const owner_resource_type_rel_id = filterGroup.getAttribute("data-id");
            const filter_resource_detail_rel_id = filterGroup.getAttribute("filter_resource_detail_rel_id");//过滤条件的明细ID
            const timeSlicingRange = filterGroup.getAttribute("time_slicing_range");
            if (timeSlicingRange) {//切片器
                const marks = filterGroup.querySelectorAll(".Data");
                for (let mark of marks) {
                    const value = $(mark).dxSelectBox('instance').option("value");
                    let dataType = mark.getAttribute("data-type");
                    this.beforeValue.location[filter_resource_detail_rel_id + "_" + timeSlicingRange] = value;
                    if (value) {
                        let dateStart = "";
                        let dateEnd = "";
                        if (timeSlicingRange == "年") {
                            dateStart = value + "-01-01 00:00:00";
                            dateEnd = value + "-12-31 23:59:59";
                        } else if (timeSlicingRange == "月") {
                            dateStart = value + "-01 00:00:00";
                            const year = new Date(value).getFullYear();
                            const month = new Date(value).getMonth() + 1;
                            const monthLastDate = new Date(year, month, 0).getDate();
                            dateEnd = `${year}-${month}-${monthLastDate} 23:59:59`;
                        } else if (timeSlicingRange == "日") {
                            dateStart = value + " 00:00:00";
                            dateEnd = value + " 23:59:59";
                        } else if (timeSlicingRange == "季") {
                            const splitDate = value.split("-");
                            const year = splitDate[0];
                            const quarter = splitDate[1];
                            switch (quarter) {
                                case "Q1":
                                    dateStart = `${year}-01-01 00:00:00`;
                                    dateEnd = `${year}-03-31 23:59:59`;
                                    break;
                                case "Q2":
                                    dateStart = `${year}-04-01 00:00:00`;
                                    dateEnd = `${year}-06-30 23:59:59`;
                                    break;
                                case "Q3":
                                    dateStart = `${year}-07-01 00:00:00`;
                                    dateEnd = `${year}-09-30 23:59:59`;
                                    break;
                                case "Q4":
                                    dateStart = `${year}-10-01 00:00:00`;
                                    dateEnd = `${year}-12-31 23:59:59`;
                                    break;
                            }
                        } else if (timeSlicingRange == "周") {
                            const weekDateRange = this.#GetWeekDateRange(value);
                            dateStart = weekDateRange.dateStartSting + " 00:00:00";
                            dateEnd = weekDateRange.dateEndString + " 23:59:59";
                        }
                        matching.push({
                            "relId": owner_resource_type_rel_id,
                            "isOr": false,
                            "compare": ">=",
                            "val": dateStart,
                            "dataType": dataType
                        });
                        matching.push({
                            "relId": owner_resource_type_rel_id,
                            "isOr": false,
                            "compare": "<=",
                            "val": dateEnd,
                            "dataType": dataType
                        });
                    }
                }
            } else {
                let range = false;
                if (filterGroup.getAttribute("range") === "true") {
                    range = true; //范围
                }
                if (range === false) {
                    const findColumn = view.view_columns.find(m => m.owner_resource_type_rel_id == owner_resource_type_rel_id);
                    if (findColumn) {
                        if (findColumn.data_base_type_id === publicConstVar.数据基类.是否) {
                            const trueDom = filterGroup.querySelector(".zl-filter-item-true");
                            const trueValue = trueDom.getAttribute("data-truevalue");
                            const falseValue = trueDom.getAttribute("data-falsevalue");
                            const falseDom = filterGroup.querySelector(".zl-filter-item-false");
                            this.beforeValue.location[filter_resource_detail_rel_id + "_true"] = trueDom.checked;
                            this.beforeValue.location[filter_resource_detail_rel_id + "_false"] = falseDom.checked;
                            if (trueDom.checked) {
                                matching.push({
                                    "relId": owner_resource_type_rel_id,
                                    "isOr": false,
                                    "compare": "=",
                                    "val": trueValue,
                                    "dataType": "bool",
                                    "trueValue": trueValue,
                                    "falseValue": falseValue,
                                });
                            } else if (falseDom.checked) {
                                matching.push({
                                    "relId": owner_resource_type_rel_id,
                                    "isOr": false,
                                    "compare": "=",
                                    "val": falseValue,
                                    "dataType": "bool",
                                    "trueValue": trueValue,
                                    "falseValue": falseValue,
                                });
                            }
                        } else if (findColumn.data_base_type_id === publicConstVar.数据基类.文本) {
                            const mark = filterGroup.querySelector(".Data");
                            const value = $(mark).dxSelectBox('instance').option("value");
                            this.beforeValue.location[filter_resource_detail_rel_id] = value;
                            if (value) {
                                matching.push({
                                    "relId": owner_resource_type_rel_id,
                                    "isOr": false,
                                    "compare": mark.getAttribute("data-filter-sign"),
                                    "val": value,
                                    "dataType": mark.getAttribute("data-type")
                                });
                            }
                        } else {
                            const mark = filterGroup.querySelector(".Data");
                            if (findColumn.data_use_type_id === publicConstVar.数据类型.视图选项 || findColumn.data_use_type_id === publicConstVar.数据类型.明细简单选项) {
                                const dataAuthorityFilter = mark.getAttribute("data-authority-filter");
                                if (dataAuthorityFilter == "true") {
                                    const optionData = mark.GetAllItem();
                                    viewSelectOptions[owner_resource_type_rel_id] = optionData;
                                }
                            }
                            const value = mark.value;
                            const text = mark.text;
                            this.beforeValue.location[filter_resource_detail_rel_id] = value;
                            if (text === "<空>") {
                                matching.push({
                                    "relId": owner_resource_type_rel_id,
                                    "isOr": false,
                                    "compare": mark.getAttribute("data-filter-sign"),
                                    "val": "<空>",
                                    "dataType": mark.getAttribute("data-type")
                                });
                            } else {
                                if (value) {
                                    matching.push({
                                        "relId": owner_resource_type_rel_id,
                                        "isOr": false,
                                        "compare": mark.getAttribute("data-filter-sign"),
                                        "val": value,
                                        "dataType": mark.getAttribute("data-type")
                                    });
                                }
                            }
                        }
                    }
                } else {
                    const startMark = filterGroup.querySelector(".zl-filter-item-start");
                    const endMark = filterGroup.querySelector(".zl-filter-item-end");
                    const startValue = startMark.value;
                    const endValue = endMark.value;
                    this.beforeValue.location[filter_resource_detail_rel_id + "_start"] = startValue;
                    if (startValue) {
                        matching.push({
                            "relId": owner_resource_type_rel_id,
                            "isOr": false,
                            "compare": ">=",
                            "val": startValue,
                            "dataType": startMark.getAttribute("data-type")
                        });
                    }
                    this.beforeValue.location[filter_resource_detail_rel_id + "_end"] = endValue;
                    if (endValue) {
                        matching.push({
                            "relId": owner_resource_type_rel_id,
                            "isOr": false,
                            "compare": "<=",
                            "val": endValue,
                            "dataType": endMark.getAttribute("data-type")
                        });
                    }
                }
            }
        }

        //联动条件
        if (this.ownerContextObj) {
            const linkConfig = this.ownerContextObj?._lastLinkParent?.ele?._linkCfgs;
            if (linkConfig && linkConfig.length > 0) {
                const parentData = this.ownerContextObj.GetParentLinkData();
                if (parentData && Array.isArray(parentData)) {
                    for (let i = 0; i < parentData.length; i++) {
                        matching.push({
                            "relId": parentData[i].key,
                            "compare": "=",
                            "val": parentData[i].value
                        });
                    }
                }
            }
        }

        let rsData = data.filter(function (item) {
            let isMatch = true
            for (let i = 0; i < matching.length; i++) {
                const oneMatching = matching[i];
                if (oneMatching.compare == ">=") {
                    if (oneMatching.dataType == "date") {
                        if (new Date(item[oneMatching.relId]) < new Date(oneMatching.val)) {
                            isMatch = false;
                            break;
                        }
                    } else if (oneMatching.dataType == "number") {
                        if (Number(item[oneMatching.relId]) < Number(oneMatching.val)) {
                            isMatch = false;
                            break;
                        }
                    }
                } else if (oneMatching.compare == "<=") {
                    if (oneMatching.dataType == "date") {
                        if (new Date(item[oneMatching.relId]) > new Date(oneMatching.val)) {
                            isMatch = false;
                            break;
                        }
                    } else if (oneMatching.dataType == "number") {
                        if (Number(item[oneMatching.relId]) > Number(oneMatching.val)) {
                            isMatch = false;
                            break;
                        }
                    }
                } else if (oneMatching.compare.trim() == "=") {
                    if (oneMatching.dataType == "bool") {
                        if (oneMatching.val == oneMatching.falseValue) {
                            if (item[oneMatching.relId] != oneMatching.falseValue && item[oneMatching.relId]) {
                                isMatch = false;
                                break;
                            }
                        } else if (oneMatching.val == oneMatching.trueValue) {
                            if (item[oneMatching.relId] != oneMatching.trueValue) {
                                isMatch = false;
                                break;
                            }
                        }
                    } else {
                        const findColumn = view.view_columns.find(m => m.owner_resource_type_rel_id === oneMatching.relId);
                        if (findColumn) {
                            if (findColumn.data_base_type_id === publicConstVar.数据基类.选项) {
                                if (oneMatching.val == "<空>") {
                                    if (item[oneMatching.relId]) {
                                        isMatch = false;
                                    }
                                } else {
                                    const arrayItem = (item[oneMatching.relId] || "").split(",");
                                    const arrayValues = (oneMatching.val || "").split(",");
                                    let blnFind = false;
                                    for (let i = 0; i < arrayItem.length; i++) {
                                        const findValue = arrayValues.find(m => m == arrayItem[i]);
                                        if (findValue) {
                                            blnFind = true;
                                            break;
                                        }
                                    }
                                    if (blnFind == false) {
                                        isMatch = false;
                                        break;
                                    }
                                }
                            } else {
                                if (item[oneMatching.relId] != oneMatching.val) {
                                    isMatch = false;
                                    break;
                                }
                            }
                        }
                    }
                } else if (oneMatching.compare.trim() == "包含") {
                    if ((item[oneMatching.relId] ?? "").indexOf(oneMatching.val ?? "") == -1) {
                        isMatch = false;
                        break;
                    }
                }
            }
            if (isMatch == true) {
                return item;
            }
        })
        //根据选项权限，对数据进行二次过滤
        for (let key in viewSelectOptions) {
            const optionData = viewSelectOptions[key];
            const findColumn = view.view_columns.find(m => m.owner_resource_type_rel_id === key);
            if (findColumn) {
                if (findColumn.data_base_type_id === publicConstVar.数据基类.选项) {
                    rsData = rsData.filter(function (dataItem) {
                        if (!dataItem[key]) {
                            const findOption = optionData.find(m => m.name == "<空>");
                            if (findOption) {
                                return dataItem;
                            }
                        } else {
                            const arrayDataItem = (dataItem[key] || "").split(",");
                            for (let i = 0; i < optionData.length; i++) {
                                const findOption = optionData.find(m => arrayDataItem.indexOf(m.id) > -1)
                                if (findOption) {
                                    return dataItem;
                                }
                            };
                        }

                    })
                } else {
                    rsData = rsData.filter(function (dataItem) {
                        for (let i = 0; i < optionData.length; i++) {
                            const findOption = optionData.find(m => m.id == dataItem[key])
                            if (findOption) {
                                return dataItem;
                            }
                        };
                    })
                }
            }
        }
        if (callBack) callBack(rsData, "local");
    }
    //#endregion

    /**
     * 根据视图对数据排序
     * @param {*} data 需要排序的数据
     * @param {*} view 视图信息
     */
    SortDataByView(data, view) {
        const sortColumns = view.view_columns.filter(m => m.column_sort_order);
        sortColumns.sort((a, b) => {
            return Number(b.column_sort_priority) - Number(a.column_sort_priority);
        })
        sortColumns.forEach(sortColumn => {
            data = this.SortData(data, sortColumn.owner_resource_type_rel_id, sortColumn.column_sort_order === "降序" ? -1 : 1);
        });
    }

    /**
     * 对数排序
     * @param {*} data 需要排序的数据
     * @param {*} owner_resource_type_rel_id 排序的列
     * @param {*} order 排序方式，1=正序，-1=倒序
     * @returns 
     */
    SortData(data, owner_resource_type_rel_id, order) {
        const _this = this;
        data.sort(function (a, b) {
            let valueA = a[owner_resource_type_rel_id];
            let valueB = b[owner_resource_type_rel_id];
            if ((valueA === null || valueA === undefined || valueA === "") && valueB) return 1 * order;
            if (valueA && (valueB === null || valueB === undefined || valueB === "")) return -1 * order;
            if (valueB === 0 && (valueA === null || valueA === undefined || valueA === "")) return -1 * order;
            if (valueA === 0 && (valueB === null || valueB === undefined || valueB === "")) return 1 * order;
            if (_this.IsNumeric(valueA) && _this.IsNumeric(valueB)) {
                return (Number(valueA) - Number(valueB)) * order;
            } else {
                let dateA;
                let dateB;
                try {
                    dateA = new Date(valueA);
                    dateB = new Date(valueB);
                } catch (error) {
                }
                if (dateA instanceof Date && dateB instanceof Date && dateA.toString() != 'Invalid Date' && dateB.toString() != 'Invalid Date') {
                    if (dateA > dateB) {
                        return 1 * order;
                    }
                    if (dateA < dateB) {
                        return -1 * order;
                    }
                    return 0;
                } else {
                    if (!valueA) valueA = "";
                    if (!valueB) valueB = "";
                    return (valueA.toString().localeCompare(valueB.toString())) * order;
                }
            }
        })
        return data;
    }

    IsNumeric = function (n) {
        return !isNaN(parseFloat(n)) && isFinite(n);
    }

    /**
     * 显示列修饰属性
     * @param {object} view 视图信息
     * @param {jqElement} $container 容器，列表为列头中的tbody，因为修饰属性时插在列头上的
     * @param {number} emptyColumnCount 前面空闲的列数，比如表格开启了多选、分组、图片，这些列是不需要处理修饰属性的
     * @param {array} emptyColumnKeys 不处理修饰属性的列的owner_resource_type_rel_id，emptyColumnCount是在最前面添加空列，一些中间的列也不需要处理时，比如分组列，则传入此参数
     * @param {boolean} disabled 修饰属性是否只读
     */
    ShowColumnProperty(view, $container, emptyColumnCount, emptyColumnKeys, disabled = true) {
        const _this = this;
        //获取修饰属性配置信息
        if (!this.columnPropertyView && view.resource_view_type != "多资源统计视图" && view.resource_view_type != "多资源纵向界面视图") {
            this.columnPropertyView = this.#GetDecoViewIdByResTypeId(view);
        }

        $container.find(".view-table-table-header-property-row").remove();
        $container.find(".view-table-table-header-property-collapse-row").remove();
        const columnPropertyData = this.#GetColumnPropertyData(view, emptyColumnKeys);
        let showColumnId = [];
        const propertyRowClass = _this.columnPropertyHide == true ? "view-table-table-header-property-row-hide" : "view-table-table-header-property-row-show";
        const hideBtnRotate = _this.columnPropertyHide == true ? 0 : "180";
        const viewColumns = this.$dxTable.getVisibleColumns();
        columnPropertyData.forEach(oneData => {
            const $propertyRow = $(`<tr class="view-table-table-header-property-row ${propertyRowClass}"></tr>`);
            for (let i = 0; i < emptyColumnCount; i++) {
                const $groupColumn = $(`<td class="view-table-table-header-property-value"></td>`);
                $propertyRow.append($groupColumn);
            };
            viewColumns.forEach(viewColumn => {
                if (viewColumn.Item && viewColumn.Item.show_tag !== false && emptyColumnKeys.indexOf(viewColumn.Item.owner_resource_type_rel_id) == -1) {
                    const $propertyValueTd = $(`<td class="view-table-table-header-property-value"></td>`);
                    const findPropertyColumn = _this.columnPropertyView.view_columns.find(m => m.owner_resource_type_rel_id == oneData[viewColumn.dataField].id);
                    if (findPropertyColumn) {
                        const markData = {};
                        markData[findPropertyColumn.owner_resource_type_rel_id] = oneData[viewColumn.dataField].value;
                        const markClass = new Marks({
                            column: findPropertyColumn,
                            view: _this.columnPropertyView,
                            data: markData,
                            component: this,
                            allowSwitchDomain: this.AllowSwitchDomain,
                            container: $propertyValueTd[0],
                            disabled: disabled,
                            onChange: function (e) {
                                //更新视图中的修饰属性数据，避免推出编辑态时重绘修饰属性时值还是之前的
                                const deco_prop = viewColumn.Item.deco_prop ?? [];
                                const findDeco = deco_prop.find(m => m.id == findPropertyColumn.owner_resource_type_rel_id);
                                if (findDeco) {
                                    findDeco.value = markData[findPropertyColumn.owner_resource_type_rel_id];
                                }
                                _this.#SaveColumnPropertyDecoData(viewColumn.Item.owner_resource_type_rel_id, findPropertyColumn.owner_resource_type_rel_id, view, markData);
                            }
                        })
                    } else {
                        $propertyValueTd.html(oneData[viewColumn.dataField]);
                    }

                    $propertyRow.append($propertyValueTd);
                    if (showColumnId.indexOf(viewColumn.Item.owner_resource_type_rel_id) == -1) {
                        showColumnId.push(viewColumn.Item.owner_resource_type_rel_id);
                    }
                };
            });
            $container.append($propertyRow);
        });

        //创建折叠按钮
        const btnWidth = $container.width();
        const $collapseRow = $(`<tr class="view-table-table-header-property-collapse-row"></tr>`);
        const $collapseCell = $(`<td class="view-table-table-header-property-collapse-cell" colspan="${showColumnId.length + emptyColumnCount}"></td>`);
        const $collapseButton = $(`<button class="view-table-table-header-property-collapse-button" data-hide="true" style="width:${btnWidth}px;"></button>`);
        const $btnSvg = $(`<svg t="1739513664650" class="icon" viewBox="0 0 1034 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2390" width="16" height="16"><path d="M905.191956 206.759169H129.383107c-45.539559 0-71.687792 51.828938-44.637896 88.463181L472.649636 820.435613c22.185368 30.033178 67.090423 30.033178 89.275791 0l387.904424-525.213263c27.049897-36.634243 0.901663-88.463181-44.637895-88.463181z" p-id="2391" fill="currentColor"></path></svg>`);
        $btnSvg.css("transform", `rotate(${hideBtnRotate}deg)`);
        $collapseButton.append($btnSvg);
        $collapseCell.append($collapseButton);
        $collapseRow.append($collapseCell);
        $container.append($collapseRow);

        $collapseButton.click(function (e) {
            e.preventDefault();
            const $findRow = $container.find(".view-table-table-header-property-row");
            if (_this.columnPropertyHide == true) {
                //显示
                $findRow.addClass("view-table-table-header-property-row-show");
                $findRow.removeClass("view-table-table-header-property-row-hide");
                $btnSvg.css("transform", "rotate(180deg)");
                _this.columnPropertyHide = false;
            } else {
                //隐藏
                $findRow.addClass("view-table-table-header-property-row-hide");
                $findRow.removeClass("view-table-table-header-property-row-show");
                $btnSvg.css("transform", "rotate(0deg)");
                _this.columnPropertyHide = true;
            }
        });

        //因为在列头上添加了一个按钮行，所以表格数据行整体被向下挤了一段高度，所以要在底部占位行中减去这个高度，不然始终表格会有纵向滚动条，因为原本底部占位行的高度加上数据行的高度是刚好等于表格的高度，手动添加了按钮行，按钮行加上数据行再加上底部占位行的总高度就大于了表格高度，所以会出现纵向滚动条
        const $freeSpaceRow = this.$dxTableContainer.find(".dx-freespace-row");
        if ($freeSpaceRow.length > 0) {
            let addRowHeight = $collapseRow.height();
            const $propertyRows = $container.find(".view-table-table-header-property-row");
            for (let propertyRow of $propertyRows) {
                addRowHeight += $(propertyRow).height();
            }
            const freeSpaceRowHeight = $freeSpaceRow.height();
            if (freeSpaceRowHeight >= addRowHeight) {
                $freeSpaceRow.css("height", (freeSpaceRowHeight - addRowHeight) + "px");
            }
        }
    }

    /**
    * 根据资源类型获取视图ID
    * @returns 
    */
    #GetDecoViewIdByResTypeId(view) {
        let result = hrsGet(`/api/FormalResourceView/GetDecoViewIdByResTypeId?resTypeId=${view.view_type_id}`, '', {
            udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
        });
        if (result.Success == false) {
            zlHint.ShowError("获取视图ID失败", '/api/FormalResourceView/GetDecoViewIdByResTypeId', `resTypeId=${view.view_type_id}`, new Error(result.Msg));
            return;
        } else {
            const columnPropertyViewId = result.Data;
            if (!columnPropertyViewId) return;
            return ResourceApi.GetResourceView(columnPropertyViewId, this.AllowSwitchDomain);
        };
    }

    /**
     * 重组修饰属性的数据，将列中修饰属性改为行方式
     * @param {*} view 视图信息
     * @param {array} emptyColumnKeys 不需要处理修饰属性的列的owner_resource_type_rel_id 
     * @returns 
     */
    #GetColumnPropertyData(view, emptyColumnKeys) {
        const columnPropertyData = [];
        if (view.is_show_deco_prop !== true) return columnPropertyData;
        //先补齐结构
        const viewColumns = this.$dxTable.getVisibleColumns();
        // const viewColumns=this.$dxTable.option("columns");
        viewColumns.forEach((viewColumn, index) => {
            if (viewColumn.Item && emptyColumnKeys.indexOf(viewColumn.Item.owner_resource_type_rel_id) == -1) {//分组列不会显示在列头上，所以也不需要显示修饰属性
                if (this.columnPropertyView) {
                    const showDecoProp = [];
                    const deco_prop = viewColumn.Item.deco_prop ?? [];
                    const decoColumns = this.columnPropertyView.view_columns ?? [];
                    decoColumns.forEach(decoColumn => {
                        let findDecoProp = deco_prop.find(m => m.id == decoColumn.owner_resource_type_rel_id);
                        //补充修饰属性视图中存在，但是列信息中不存在的修饰属性
                        if (!findDecoProp) {
                            const oneColumn = {
                                html: decoColumn.column_label_html,
                                id: decoColumn.owner_resource_type_rel_id,
                                name: decoColumn.column_prop_name,
                                sno: decoColumn.column_sno,
                                value: ""
                            }
                            deco_prop.push(oneColumn);
                        }

                        //剔除视图中存在，但是修饰属性视图中不存在的列
                        findDecoProp = deco_prop.find(m => m.id == decoColumn.owner_resource_type_rel_id);
                        if (findDecoProp) {
                            showDecoProp.push(findDecoProp);
                        }
                    });
                    viewColumn.Item.deco_prop = showDecoProp;
                }
            }
        });

        let titleColumnProps = [];
        let firstShowColumnInfo;
        for (let viewColumn of viewColumns) {
            if (viewColumn.Item && emptyColumnKeys.indexOf(viewColumn.Item.owner_resource_type_rel_id) == -1) {//分组列不会显示在列头上，所以也不需要显示修饰属性
                if (!firstShowColumnInfo) firstShowColumnInfo = viewColumn.Item;
                if (viewColumn.Item.deco_prop && viewColumn.Item.deco_prop.length > 0) {
                    const columnProps = viewColumn.Item.deco_prop;
                    columnProps.forEach(columnProp => {
                        const findItem = titleColumnProps.find(m => m.id == columnProp.id);
                        if (!findItem) {
                            titleColumnProps.push(columnProp);
                            let oneData = {
                                resource_detail_id: columnProp.id,
                            };
                            oneData[firstShowColumnInfo.owner_resource_type_rel_id] = columnProp.name;
                            columnPropertyData.push(oneData);
                        }
                    });
                }
            }
        }

        let showColumnIndex = 0;
        viewColumns.forEach(viewColumn => {
            if (viewColumn.Item && emptyColumnKeys.indexOf(viewColumn.Item.owner_resource_type_rel_id) == -1) {//分组列不会显示在列头上，所以也不需要显示修饰属性
                if (showColumnIndex > 0) {
                    const decoProps = viewColumn.Item.deco_prop ?? [];
                    decoProps.forEach(decoProp => {
                        let findData = columnPropertyData.find(m => m.resource_detail_id == decoProp.id);
                        findData[viewColumn.Item.owner_resource_type_rel_id] = {
                            id: decoProp.id,
                            value: decoProp.value,
                        };
                    });
                }
                showColumnIndex++;
            }
        });
        return columnPropertyData;
    }

    /**
     * 保存列修饰属性数据
     * @param {*} owner_resource_type_rel_id 
     * @param {*} property_owner_resource_type_rel_id 
     * @param {*} view 
     * @param {*} data 
     * @returns 
     */
    #SaveColumnPropertyDecoData(owner_resource_type_rel_id, property_owner_resource_type_rel_id, view, data) {
        if (!data) return;
        data.save_sign = 1;
        if (!data.resource_detail_id) {
            data.resource_detail_id = owner_resource_type_rel_id;
        }
        data["7e4f0c66-2e94-492d-99b9-2fa74e06e00b"] = view.view_type_id;
        data.resource_type_id = "c13874ed-fa78-b185-7baf-1b7a140c48fc";
        data.resource_view_id = this.columnPropertyView.view_id;
        let result = hrsPost('/api/FormalResourceDetail/SaveResourceDetail', JSON.stringify(data), '', {
            udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
        });
        if (result.Success == false) {
            zlHint.ShowError("保存列修饰属性数据失败", '/api/FormalResourceDetail/SaveResourceDetail', JSON.stringify(data), new Error(result.Msg));
            return;
        } else {
            const rsData = result.Data;
            delete data.save_sign;
            const fincColumn = view.view_columns.find(m => m.owner_resource_type_rel_id == owner_resource_type_rel_id);
            if (fincColumn) {
                const deco_prop = fincColumn.deco_prop ?? [];
                const find_deco_prop = deco_prop.find(m => m.id == property_owner_resource_type_rel_id);
                if (find_deco_prop) {
                    find_deco_prop.value = rsData[property_owner_resource_type_rel_id];
                }
            }
        };
    }

    /**数据改变隐藏讨论 */
    ZLDiscussHide() {
        const zldiscuss = document.querySelector('#zldiscuss');
        if (zldiscuss) zldiscuss.Show = false;
    }

    /**
     * 获取标签的显示文本，某些场景下不需要创建标签，但是需要获取标签的显示文本，比如交叉表、统计图等
     * @param {*} owner_resource_type_rel_id 
     * @param {*} data 
     */
    GetShowText(view, owner_resource_type_rel_id, data) {
        let showText = "";
        const findColumn = view.view_columns.find(m => m.owner_resource_type_rel_id == owner_resource_type_rel_id);
        if (findColumn) {
            //文件类型的不去获取显示文本
            if (findColumn.data_base_type_id === publicConstVar.数据基类.文件) {
                const fileData = data[owner_resource_type_rel_id];
                if (fileData) {
                    let fileName = "";
                    fileData.forEach(fileData => {
                        fileName += fileData.file_name;
                    });
                    if (fileName) {
                        showText = fileName;
                    }
                }
            }
        }
        if (data.hasOwnProperty(`${owner_resource_type_rel_id}_Name`)) {
            showText = data[`${owner_resource_type_rel_id}_Name`];
        } else {
            if (this.#CacheGetShowTextMakes[owner_resource_type_rel_id]) {
                this.#CacheGetShowTextMakes[owner_resource_type_rel_id].value = data[owner_resource_type_rel_id];
                showText = this.#CacheGetShowTextMakes[owner_resource_type_rel_id].textContent

                //复选框的是否类型没有显示值，所以是否类型都使用存储值作为显示文本
                const findColumn = view.view_columns.find(m => m.owner_resource_type_rel_id == owner_resource_type_rel_id);
                if (findColumn) {
                    if (findColumn.data_base_type_id === publicConstVar.数据基类.是否) {
                        showText = data[owner_resource_type_rel_id];
                    }
                }
            } else {
                if (findColumn) {
                    let markContainer = document.createElement("div");
                    markContainer.style.position = "fixed";
                    markContainer.style.left = "-9999px";
                    markContainer.style.top = "-9999px";
                    document.body.appendChild(markContainer);
                    const mark = new Marks(
                        {
                            column: findColumn,
                            view: view,
                            data: JSON.parse(JSON.stringify(data)),
                            component: this,
                            container: markContainer,
                            disabled: true,
                            completionData: false
                        }
                    );
                    this.#CacheGetShowTextMakes[owner_resource_type_rel_id] = mark.mark;
                    showText = markContainer.firstChild.textContent;
                    if (!showText) {
                        showText = data[owner_resource_type_rel_id];
                    }
                }
            }
        }
        return showText;
    }

    /**
     * 从数据中获取选项类型的文本
     * @param {*} params {
     *  column:列对象，可以与owner_resource_type_rel_id二选一
     *  owner_resource_type_rel_id:可以与column二选一
     *  data:数据对象
     * }
     * @returns 选项类型的文本
     */
    GetShowTextFormData(params) {
        let { column, owner_resource_type_rel_id, data } = params;
        if (!column && owner_resource_type_rel_id) {
            column = this.#view.view_columns.find(m => m.owner_resource_type_rel_id == owner_resource_type_rel_id);
        }
        if (column) {
            if (column.data_use_type_id === publicConstVar.数据类型.视图选项 || column.data_use_type_id === publicConstVar.数据类型.弹出选项) {
                return data[column.owner_resource_type_rel_id + "_Name"] ?? "";
            } else {
                return data[column.owner_resource_type_rel_id] ?? "";
            }
        } else if (owner_resource_type_rel_id) {
            return data[owner_resource_type_rel_id] ?? "";
        }
        return "";
    }
}

class zlDocBaseElement extends zlHrsElement {
    static props = {

    }
    constructor() {
        super();
    }

    Render(event) {
        super.Render(event);
    }

    /**
     * 获取当前行明细
     * @returns
     */
    GetCurrentData() {
        return null;
    }

    //触发操作
    async TriggerAction(action, data, exeState) {
        super.TriggerAction(action, data, exeState);
    }

    Edit() {

    }

    Save() {

    }
}

class ElementFactory {
    static _loadedCustomEle = new Map();

    //导入自定义标签脚本
    static async ImportScripts(scriptInfos, successCb) {

        return Promise.all(scriptInfos.map(scriptItem => {

            let script = scriptItem.script;

            //包模式,从打包后的文件中导入
            if (window.HrsEnv.Package == true) {
                script = HrsEnv.PackagePath;
            }

            return import(script)
                .then(module => {
                    ElementFactory._loadedCustomEle.set(scriptItem.label, module);

                    //console.log(`Script ${script} loaded successfully`, module);
                    if (successCb) successCb(scriptItem, module);
                })
                .catch(error => {
                    zlHint.Error(`Failed to load script ${script}`, error);
                });
        })
        );
    }

    //标签是否已经加载
    static IsLoadedLabel(label) {
        return (ElementFactory._loadedCustomEle.get(label)) ? true : false;
    }

    static get ElementList() {
        return ElementRegister.Elements;
    }

    //获取注册的label信息
    static GetLabelInfo(label) {
        return ElementRegister.Elements.find((x) => x.label == label);
    }

    //载入自定义标签
    static async LoadCustomElement(labels) {
        if (!labels) return;
        let scripts = [];

        for (let item of labels) {
            if (ElementFactory.IsLoadedLabel(item)) continue;

            const eleInfo = ElementRegister.Elements.find((x) => x.label == item);

            if (eleInfo) {
                scripts.push({
                    label: item,
                    class: eleInfo.class,
                    script: eleInfo.path// + "?ver=" + eleInfo.ver
                });
            }
        }

        return ElementFactory.ImportScripts(scripts);

        ////let ret = ElementFactory.ImportScripts(scripts, (info, module) => {
        //let ret = await ElementFactory.ImportScripts(scripts, (info, module) => {        
        //    zlHtmlElement.zlCustomRegister(info.label, module[info.class]);
        //});

        //return ret;
    }
}


export { ElementFactory, zlHrsElement, zlDataElement, zlDocBaseElement };
