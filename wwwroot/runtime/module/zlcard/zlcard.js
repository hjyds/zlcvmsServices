import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlDataElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { ResourceApi } from "/runtime/api/hrsqmapi.js?v=[import-ver]";
import { RightClickMenu } from "/runtime/utils/extendtools.js?v=[import-ver]";
import { OperationName, ParameterName, } from "/runtime/operation/operationdefine.js?v=[import-ver]";
import { HtmlRender } from "/runtime/utils/corehelper.js?v=[import-ver]";
import { SingleRecord } from "/runtime/utils/singleRecord.js?v=[import-ver]";
import { publicConstVar } from "/runtime/utils/resconstvar.js?v=[import-ver]"
import { Marks } from "/runtime/utils/marks.js?v=[import-ver]";

export class zlCard extends zlDataElement {

    constructor() {
        super();
    }

    static links = {
        css: [`/runtime/module/zlcard/zlcard.css?v=[import-ver]`],
        js: [],
    };

    $container = null;
    #rightClickMenu = null;
    #isMultipleSelect = false;

    #cache = {
        selectRows: null
    }

    //配置
    #option = {
        data: [],
        view: undefined,//视图
        viewShow: undefined,//视图展现
        prop: {
            分组块显示: false,
            行卡片数: 4,
            分组列: undefined,
        },
        showName: true, //是否显示表格名称
        onColumnChange: undefined,   //列改变事件
        onSelectDataChanged: undefined,//选择行改变事件
        onLinkTrigger: undefined,   //触发联动事件
        onDataLoaded: undefined,//数据加载完成事件
        onDataChanged: undefined,//数据改变事件
        onHeaderFilter: undefined,   //点击列头数据筛选事件
        useAsComponent: false,   //是否以部件形式使用，作为部件使用时，不显示新增列按钮，不能粘贴数据的列表
    }

    /**
     * 设置选项
     * @param {Object} value
     */
    set option(value) {
        super.option = value;
        this.#option = { ...this.#option, ...value };
        this.#InitDom();
    }

    /**
     * 设置数据
     * @param {Array} value 
     */
    set data(value) {
        if (!this.#option.view) return;
        if (!Array.isArray(value)) return;
        this.setData = true;
        HtmlRender.Start();
        try {
            this.#option.data = value;
            this.#SyncSelectRowsCache();
            this.#InitCard(this.#option.data);
            this.#CreateFilterRow(true)
            this.#CreateToolBar();
            this.dataLoaded = false;
        }
        finally {
            HtmlRender.End();
        }
    }


    /**
     * 获取数据
     * @returns {Array}
     */
    get data() {
        return this.#option.data;
    }

    /**
     * 设置视图
     * @param {object} value 视图对象
     */
    set View(value) {
        super.View = value;
        this.#option.view = value;
        if (value && value.ViewShows) {
            this.#option.viewShow = value.ViewShows.find(m => m.isMasterShow === true);
            if (this.#option.viewShow) {
                this.#option.prop = this.#option.viewShow.Prop;
            } else {
                if (value.ViewShows.length > 0) {
                    this.#option.viewShow = value.ViewShows[0];
                    this.#option.prop = this.#option.viewShow.Prop;
                } else {
                    this.innerHTML = '';
                    throw new Error("视图没有配置展现");
                }
            }
        } else {
            this.innerHTML = '';
            return;
        }
        this.Init();
    }

    /**
     * 获取当前视图
     * @returns {object} 视图对象
     */
    get View() {
        return this.#option.view;
    }


    /**
     * 设置列变化回调
     *  @param {function} value 回调函数，回调函数带一个参数，参数为列对象
     */
    set onColumnChange(value) {
        this.#option.onColumnChange = value;
    }

    /**
     * 设置选择数据变化回调
     *  @param {function} value 回调函数，回调函数带一个参数，参数为当前选择的数据
     */
    set onSelectDataChanged(value) {
        this.#option.onSelectDataChanged = value;
    }

    /**
     * 设置数据加载完成回调
     *  @param {function} value 回调函数
     */
    set onDataLoaded(value) {
        this.#option.onDataLoaded = value;
    }

    /**
     * 设置数据变更事件处理函数
     * @param {Function} value - 数据变更时的回调函数
     * @description 当列表数据发生变化时触发的事件处理器
     */
    set onDataChanged(value) {
        this.#option.onDataChanged = value;
    }

    get isDisplayBlock() {
        return (this.#option.prop["分组列"] && (this.#option.prop["分组块显示"] ?? false))
    }

    /*
    * 组件被移除后进行对应的对象或相关元素的释放销毁
    */
    Dispose() {
        super.Dispose();
        this.#rightClickMenu?.RemoveMenu();
        this.#rightClickMenu = null;
    }

    /**
     * 获取当前选择行数据
     * @returns {object} 选择的数据
    */
    GetCurrentData() {
        let selectData = this.GetSelectData();
        if (selectData && selectData.length > 0) {
            let data = selectData[0];
            data = JSON.parse(JSON.stringify(data));
            const ownerContextObj = this.ownerContextObj;
            if (ownerContextObj && ownerContextObj.GetParentLinkData) {
                const linkValue = ownerContextObj.GetParentLinkData();
                if (linkValue && Array.isArray(linkValue)) {
                    for (let i = 0; i < linkValue.length; i++) {
                        data[linkValue[i].key] = linkValue[i].value;
                    }
                }
            }
            return data;
        }
    }

    /**
     * 获取资源编辑权限
     * @returns {boolean} 返回当前权限状态
     * @description 获取当前对象的权限状态值
     */
    GetPowerState() {
        return this.#option.view.authority_type;
    }

    /**
  * 根据给定的索引选择行。
  * 
  * @param {number} index - 要选择的行的索引。
  * @returns {void}
  */
    SelectRowByIndex(index) {
        if (!this.#option.data || index < 0 || index >= this.#option.data.length) return;
        const item = this.#option.data[index];
        if (!item.resource_detail_id) return;

        this.SelectRowByKey(item.resource_detail_id);
    }

    /**
     * 根据资源详细 ID 选择行。
     * 
     * @param {string|number} resource_detail_id - 资源详细 ID，用于选择特定行。
     */
    SelectRowByKey(resource_detail_id) {

        if (!this.#isMultipleSelect) {
            this.$cardList.find('.zl-card-checkbox').prop('checked', false);
        }

        if (resource_detail_id) {
            const $checkbox = this.$cardList.find(`input[data-id="${resource_detail_id}"]`);
            $checkbox.prop('checked', true);
        }
        this.#cache.selectRows = null;
        this.GetSelectData();
    }

    /**
     * 根据资源详细 ID 数组选择多行。
     * 
     * @param {Array<string|number>} resource_detail_ids - 资源详细 ID 数组，用于选择多行。
     */
    SelectRowsByKey(resource_detail_ids) {
        if (!Array.isArray(resource_detail_ids) || resource_detail_ids.length === 0) return;

        if (!this.#isMultipleSelect) {
            this.$cardList.find('.zl-card-checkbox').prop('checked', false);
            // 如果不允许多选，只选择第一个
            const $checkbox = this.$cardList.find(`.zl-card-checkbox[data-id="${resource_detail_ids[0]}"]`);
            $checkbox.prop('checked', true);
        } else {
            resource_detail_ids.forEach(id => {
                const $checkbox = this.$cardList.find(`.zl-card-checkbox[data-id="${id}"]`);
                $checkbox.prop('checked', true);
            });
        }
        this.#cache.selectRows = null;
        this.GetSelectData();
    }

    /**
     * 根据指定字段和值选择行。
     * 
     * @param {string} field - 要匹配的字段名。
     * @param {any} value - 要匹配的字段值。
     * 
     * @returns {void} 
     * 
     * 如果未找到匹配项或匹配项的长度大于0，函数将直接返回。
     * 如果找到的项没有 resource_detail_id，函数也将返回。
     * 否则，将通过 resource_detail_id 选择相应的行。
     */
    SelectRowByField(field, value) {
        let item = this.#option.data.find((item) => { return item[field] == value });
        if (!item || item.length > 0) return;
        if (!item.resource_detail_id) return;
        this.SelectRowByKey(item.resource_detail_id);
    }

    /**
     * 根据指定字段和值选择多行。
     * 
     * @param {string} field - 要匹配的字段名。
     * @param {Array<any>} values - 要匹配的字段值数组。
     * 
     * @returns {void} 
     * 
     * 如果未找到匹配项或匹配项的长度为0，函数将直接返回。
     * 如果找到的项没有 resource_detail_id，函数也将返回。
     * 否则，将通过 resource_detail_id 选择相应的行。
     */
    SelectRowsByField(field, values) {
        if (!Array.isArray(values)) return;
        let items = this.#option.data.filter((item) => { return values.includes(item[field]) });
        if (!items || items.length === 0) return;

        const selectIds = [];
        items.forEach(item => {
            if (item.resource_detail_id) {
                selectIds.push(item.resource_detail_id);
            }
        });

        if (selectIds.length === 0) return;

        if (!this.#isMultipleSelect) {
            this.$cardList.find('.zl-card-checkbox').prop('checked', false);
            // 如果不允许多选，只选择第一个
            const $checkbox = this.$cardList.find(`.zl-card-checkbox[data-id="${selectIds[0]}"]`);
            $checkbox.prop('checked', true);
        } else {
            selectIds.forEach(id => {
                const $checkbox = this.$cardList.find(`.zl-card-checkbox[data-id="${id}"]`);
                $checkbox.prop('checked', true);
            });
        }
        this.#cache.selectRows = null;
        this.GetSelectData();

        // 触发选择变化事件
        if (this.#option.onSelectDataChanged) {
            const selectedData = this.GetSelectData();
            this.#option.onSelectDataChanged(selectedData);
        }
        this.#CreateToolBar();
    }

    /**
     * 获取当前选择的数据，多选时会返回多行数据，单选时会返回一行数据
     * @returns {Array} 选择的数据（数组）
     */
    GetSelectData() {
        this.#SyncSelectRowsCache();
        if (this.#cache.selectRows && this.#cache.selectRows.length > 0) return this.#cache.selectRows;
        const selectedData = [];
        this.$cardList.find('.zl-card-item .zl-card-checkbox:checked').each((index, element) => {
            const id = $(element).data('id');
            const item = this.#option.data.find(item => item.resource_detail_id == id);
            if (item) {
                selectedData.push(item);
            }
        });
        this.#cache.selectRows = selectedData;
        return selectedData;
    }

    #SyncSelectRowsCache() {
        if (!Array.isArray(this.#cache.selectRows) || this.#cache.selectRows.length === 0) {
            this.#cache.selectRows = null;
            return;
        }

        const selectedData = this.#cache.selectRows.map((item) => {
            const key = item?.resource_detail_id;
            if (key == null) return null;
            return this.#option.data.find(dataItem => dataItem.resource_detail_id == key) ?? null;
        }).filter(Boolean);

        this.#cache.selectRows = selectedData.length > 0 ? selectedData : null;
    }

    /**
     * 根据ID数组取消选中
     * @returns {ids} 选择的数据（数组）
     */
    DeSelectData(ids) {
        if (!Array.isArray(ids)) return;
        this.#cache.selectRows = null;
        this.GetSelectData();
        this.$cardList.find('.zl-card-item .zl-card-checkbox').each((index, element) => {
            const $checkbox = $(element);
            const id = $checkbox.data('id');
            if (ids.includes(id)) {
                $checkbox.prop('checked', false);
            }
        });
    }

    /**
     * 重新加载整个列表，而不只是从新加载数据
     * 通过调用私有方法 #InitDom 重新初始化页面DOM结构
     * @private
     * @function ReLoadDom
     */
    ReLoadDom() {
        this.#InitDom();
    }

    async TriggerAction(action, data) {
        switch (action.OperId) {
            // case OperationName.RenameDetail: {

            //     break;
            // }
            case OperationName.UpdateDetail: {
                switch (data[ParameterName["数据更新方式"]]) {
                    // 删除
                    case "删除": {
                        //如果存在文件，还需要删除对应的文件
                        const deleteData = this.GetSelectData();
                        deleteData.forEach(oneData => {
                            for (let key in oneData) {
                                const findColumn = this.#option.view.view_columns.find(m => m.owner_resource_type_rel_id === key);
                                if (findColumn) {
                                    if (findColumn?.data_base_type_id == publicConstVar.数据基类.文件) {
                                        const markClass = new Marks();
                                        let fileValues = oneData[key];
                                        if (fileValues) {
                                            if (typeof fileValues == "string") fileValues = JSON.parse(fileValues);
                                            if (fileValues.length > 0) {
                                                fileValues.forEach(oneFile => {
                                                    markClass.DeleteFile(oneFile.fileId, oneFile.storageTag);
                                                });
                                            }
                                        }
                                    }
                                }
                            }
                        });

                        // 资源明细数据（待删除的整体数据）
                        this.DeleteRowData();
                        break;
                    }
                    // 新增
                    case "新增": {
                        let inInsertData = data["be81ec5c-225b-4ea3-a976-926c275f66a6"];
                        this.InsertRowData(inInsertData);
                        break;
                    }
                    // 修改
                    case "修改": {
                        let inUpdateData = data["be81ec5c-225b-4ea3-a976-926c275f66a6"];
                        this.UpdateRowData(inUpdateData);
                        break;
                    }
                }
                break;
            }
        }
    }

    /**初始化事件 */
    #InitEvent() {

    }

    /**
    * 初始化dom
    */
    #InitDom() {
        this.innerHTML = "";
        this.$container = $(`<div></div>`);
        this.$container.addClass("zl-card-container");
        this.appendChild(this.$container[0]);
        this.$container.css("position", "relative");

        //表格名称
        if (this.#option.showName && !this.#option.prop.隐藏展现名称 && this.#option.viewShow.ViewShowName) {
            this.$tableNameContainer = $(`<div class="zl-card-table-name">${this.#option.viewShow.ViewShowName}</div>`);
            this.$container.append(this.$tableNameContainer);
        }

        //工具栏
        this.$toolbarContainer = $(`<div class="zl-card-toolbar-container"></div>`);
        this.$container.append(this.$toolbarContainer);
        this.$toolBar = $(`<div class="zl-card-toolbar"></div>`);
        this.$toolbarContainer.append(this.$toolBar);

        //资源说明部分
        if (this.#option.view.descProps) {
            this.$resourceDescriptionContainer = $(`<div class="zl-card-resource-description"></div>`);
            this.$container.append(this.$resourceDescriptionContainer);
        }

        //过滤栏
        if (this.#option.view.view_query_filter_list && this.#option.view.view_query_filter_list.length > 0 || this.#option.view.column_filter_position_list && this.#option.view.column_filter_position_list.length > 0) {
            this.$filterContainer = $(`<div class="zl-card-filter-container"></div>`);
            this.$container.append(this.$filterContainer);
        }

        //修改列的侧边栏
        this.$container.append(this.$columnEditSidebarContainer);

        // 配置分组块显示
        let isDisplayBlock = this.isDisplayBlock ? "zl-card-ground" : "";
        //数据展示部分
        this.$dataContainer = $(`<div class="zl-card-data-container ${isDisplayBlock}"></div>`);
        this.$container.append(this.$dataContainer);

        //表格容器
        this.$cardList = $(`<div class="zl-card-list"></div>`);
        // this.$cardRow = $(`<div class="zl-card-row"></div>`);
        // this.$cardList.append(this.$cardRow);
        this.$dataContainer.append(this.$cardList);

        //右键菜单
        this.$contextMenu = $(`<div id="tableContextMenu_${this._id}"></div>`);
        this.$container.append(this.$contextMenu);

        //初始化菜单
        this.#rightClickMenu = new RightClickMenu(this.ownerContextObj ?? this);

        //创建过滤器
        this.#CreateFilterRow();
        this.#ChangeView();
    }

    #ChangeView() {
        if (!this.#option.view) return;
        let diffHeight = 0;
        //显示资源说明
        if (this.#option.view.descProps) {
            this.ShowResourceDescribe(this.$resourceDescriptionContainer[0], this.#option.view);
            //重新计算表格容器的高度
            const descriptionContainerHeight = this.$resourceDescriptionContainer.height();
            diffHeight = descriptionContainerHeight;
        }
        this.$dataContainer.attr("style", `--tableheight:${diffHeight}px`);

        //获取修饰属性配置信息
        if (this.#option.view.is_show_deco_prop == true && !this.columnPropertyView) {
            this.columnPropertyView = this.#GetDecoViewIdByResTypeId();
        }

        this.#InitCard(this.#option.data);

        this.#CreateToolBar();
    }

    #CreateToolBar() {
        if (this.#option.viewShow && this.#option.showToolBtn !== false) {
            this.#rightClickMenu.Load({
                Opers: this.#option.view.Opers,
                toolBarContainer: this.$toolBar, //工具栏容器
                appendBtn: [],
                appendBtnPosition: "before",    //before=在前面，after=在后面
                viewReadOnly: this.#option.view.is_read_only, //视图只读
            });
        }
    }

    #groupBy(array, keyOrFn) {
        return array.reduce((accumulator, current) => {
            let val;
            if (typeof keyOrFn === 'function') {
                val = keyOrFn(current);
            }
            else {
                val = current[keyOrFn]
                if (!val) {
                    val = 'N/A';
                }
            }
            if (!accumulator[val]) {
                accumulator[val] = [];
            }
            accumulator[val].push(current);
            return accumulator;
        }, {});
    }

    #generateSoftRandomColor() {
        let min, max;

        // 根据模式设置颜色的亮暗范围
        if (IsDarkTheme()) {
            // 深色模式：选择较暗的颜色范围
            // 避免太黑 (如 0) 或太亮
            min = 30;  // 最小值
            max = 100; // 最大值
        } else {
            // 浅色模式（默认）：选择较亮的颜色范围
            // 这是你原始的逻辑
            min = 150; // 最小值
            max = 220; // 最大值
        }

        // 随机生成红、绿、蓝三个分量
        // (max - min + 1) 是为了确保 max 值也可能被选中
        const r = Math.floor(Math.random() * (max - min + 1) + min);
        const g = Math.floor(Math.random() * (max - min + 1) + min);
        const b = Math.floor(Math.random() * (max - min + 1) + min);

        // 返回 RGB 颜色字符串
        return `rgb(${r}, ${g}, ${b})`;
    }

    #InitCard(nowData) {
        this.$cardList.html('');
        let selectCard = null;
        if (this.isDisplayBlock) {
            this.$cardList.addClass("zl-card-column");
            this.$cardList.removeClass("zl-card-justify");
            const key = this.#option.prop["分组列"];
            const nullKey = 'N/A';
            const gData = this.#groupBy(nowData, (item) => {
                let val = item[key + "_Name"];
                if (!val) val = item[key];
                if (!val) val = nullKey;
                return val;
            });
            const cardLength = Object.keys(gData).length;
            const nvlArr = gData[nullKey] ?? [];
            delete gData[nullKey];

            const createRow = (showTitle, data) => {
                if (!data || data.length === 0) return;
                data = this.#GetSortData(data);
                const $row = $(`<div class="zl-card-row"></div>`);
                const fragment = document.createDocumentFragment();
                fragment.appendChild($(`<div class="zl-card-group"><div class="zl-card-group-name" style="background-color:${this.#generateSoftRandomColor()}">${showTitle}</div><span class="zl-card-group-num" data-num="${data.length}">${data.length}项</span></div>`)[0])
                for (const item of data) {
                    const $recordContainer = this.#CreateCardElement(item);
                    if (!selectCard) {
                        selectCard = $recordContainer[0];
                    }
                    fragment.appendChild($recordContainer[0]);
                }
                $row.append(fragment);
                $row.css({
                    'flex-grow': '0',
                    'flex-shrink': '0',
                    'flex-basis': `${100 / cardLength}%`,
                    'position': 'relative'
                });
                return $row;
            }

            for (const key in gData) {
                const arr = gData[key];
                const $row = createRow(key, arr);
                if ($row)
                    this.$cardList.append($row);
            }

            if (nvlArr.length > 0) {
                const $row = createRow('其他', nvlArr);
                if ($row)
                    this.$cardList.append($row);
            }
        }
        else {
            this.$cardList.removeClass("zl-card-column");
            this.$cardList.addClass("zl-card-justify");

            const $row = $(`<div class="zl-card-row"></div>`);
            const fragment = document.createDocumentFragment();
            let data = nowData ?? [];
            data = this.#GetSortData(data);
            let seletId = null;
            if (this.#cache.selectRows && this.#cache.selectRows.length > 0) {
                seletId = this.#cache.selectRows[0]["resource_detail_id"];
            }
            for (let i = 0; i < data.length; i++) {
                const item = data[i];
                const $recordContainer = this.#CreateCardElement(item);
                fragment.appendChild($recordContainer[0]);
                if (seletId && item.resource_detail_id == seletId) {
                    selectCard = $recordContainer[0];
                } else {
                    if (!selectCard) {
                        selectCard = $recordContainer[0];
                    }
                }
            }
            $row.append(fragment);

            this.$cardList.append($row);
            OptionBuffer.RequestOptionBuffer();//从缓存中添加选项数据
        }

        if (nowData && nowData.length > 0) {
            $(selectCard).click();
        }
        else {
            this.#cache.selectRows = null;
            if (this.#option.onLinkTrigger) {
                this.#option.onLinkTrigger();
            }
            if (this.#option.onSelectDataChanged) {
                this.#option.onSelectDataChanged();
            }
        }

        //触发数据加载完成事件
        if (this.#option.onDataLoaded) {
            this.#option.onDataLoaded();
        }
        this.dataLoaded = true;

        //右键选中处理
        this.onmousedown = (e) => {
            if (e.buttons == 2) {
                const cardItem = e.target.closest(".zl-card-item");
                if (cardItem) {
                    const uniqueId = $(cardItem).find('.zl-card-checkbox').data('id');
                    if (uniqueId) {
                        this.SelectRowByKey(uniqueId);
                    } else {
                        this.SelectRowByKey(null);
                    }
                }
            }
        };
    }

    #GetSortData(data) {
        const sortColumns = this.#option.view.view_columns.filter(m => m.column_sort_order).sort((a, b) => a.column_sort_priority - b.column_sort_priority);
        sortColumns.forEach(sortColumn => {
            data = this.SortData(data, sortColumn.owner_resource_type_rel_id, sortColumn.column_sort_order == "升序" ? 1 : -1);
        });
        return data;
    }

    /**
     * 根据资源类型获取视图ID
     * @returns 
     */
    #GetDecoViewIdByResTypeId() {
        let result = hrsGet(`/api/FormalResourceView/GetDecoViewIdByResTypeId?resTypeId=${this.#option.view.view_type_id}`, '', {
            udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
        });
        if (result.Success == false) {
            zlHint.ShowError("获取视图ID失败", '/api/FormalResourceView/GetDecoViewIdByResTypeId', `resTypeId=${this.#option.view.view_type_id}`, new Error(result.Msg));
            return;
        } else {
            const columnPropertyViewId = result.Data;
            if (!columnPropertyViewId) return;
            return ResourceApi.GetResourceView(columnPropertyViewId, this.AllowSwitchDomain);
        };
    }

    /**
     * 初始化过滤行
     * reLoad      是否重新加载
     */
    #CreateFilterRow(reLoad) {
        const _this = this;
        if (this.#option.view.view_query_filter_list && this.#option.view.view_query_filter_list.length > 0 || this.#option.view.column_filter_position_list && this.#option.view.column_filter_position_list.length > 0) {
            this.CreateDataFilter({
                container: this.$filterContainer[0],
                view: this.#option.view,
                data: this.#option.data,
                reLoad: reLoad,
                callBack: function (data) {
                    _this.#option.data = data;
                    _this.#InitCard(data);

                    if (_this.#option.onHeaderFilter) {
                        _this.#option.onHeaderFilter(_this, data)
                    }
                }
            })
        }
    }

    /**
     * 创建单个卡片元素
     * @private
     * @param {Object} item 数据项
     * @returns {jQuery} 卡片元素
     */
    #CreateCardElement(item) {
        const _this = this;
        const $recordContainer = $('<div>').addClass('zl-card-item');
        const h = this.#option.prop["卡片高度"];
        const intH = parseInt(h);
        if (intH > 0) {
            $recordContainer.css({
                height: `${intH}px`,
                overflow: "overlay"
            });
        }

        // 添加选择框容器
        const $selectBox = $('<div>').addClass('zl-card-select-box');
        const $checkbox = $('<input>').attr({
            type: 'checkbox',
            'data-id': item.resource_detail_id
        }).addClass('zl-card-checkbox');
        $selectBox.append($checkbox);
        $recordContainer.append($selectBox);

        const componentSingleRecord = new SingleRecord(item, false, this, this.AllowSwitchDomain);
        componentSingleRecord.CreateDomsByColumns(true, 1, this.#option.view, $recordContainer[0]);

        if (!this.isDisplayBlock) {
            $recordContainer.css({
                'flex-grow': '0',
                'flex-shrink': '0',
                'flex-basis': `calc(${100 / this.#option.prop.行卡片数}% - 12px)`,
                'position': 'relative'
            });
        }

        // 添加选择框样式
        $selectBox.css({
            'position': 'absolute',
            'top': '0px',
            'left': '0px',
            'z-index': '1',
            'opacity': this.#isMultipleSelect ? '1' : '0'
        });

        // 点击事件处理
        $recordContainer.click((e) => {
            e.stopPropagation();
            if (!this.#isMultipleSelect) {
                this.$cardList.find('.zl-card-checkbox').prop('checked', false);
                $checkbox.prop('checked', true);
            } else {
                const curData = $checkbox.prop('checked');
                $checkbox.prop('checked', !curData);
            }
            let oldData = this.#cache.selectRows;
            this.#cache.selectRows = null;
            let newData = this.GetSelectData();
            //触发联动
            if (this.#option.onLinkTrigger) {
                this.setData = false;
                this.#option.onLinkTrigger(item);
            }
            if (this.#option.onSelectDataChanged) {
                if (JSON.stringify(oldData) !== JSON.stringify(newData)) {
                    this.#option.onSelectDataChanged(newData);
                }
            }
            this.#CreateToolBar();
            _this?.ZLDiscussHide();
        });

        return $recordContainer;
    }

    /**
     * 更新数据并刷新视图
     * @private
     * @param {Function} updateDataFn - 更新数据的函数
     */
    #UpdateDataAndRefresh(updateDataFn) {
        HtmlRender.Start();
        try {
            updateDataFn();
            this.#CreateFilterRow(true);
            this.#CreateToolBar();

            if (this.#option.onDataChanged) {
                this.#option.onDataChanged(this, this.#option.data);
            }
        } finally {
            OptionBuffer.RequestOptionBuffer();//从缓存中添加选项数据
            HtmlRender.End();
        }
    }

    /**
     * 插入一行数据到列表
     * @param {any} detailData 待插入的数据
     */
    InsertRowData(detailData) {
        if (!detailData) return;

        this.#UpdateDataAndRefresh(() => {
            this.#option.data.push(detailData);

            if (this.isDisplayBlock) {
                this.#InitCard(this.#option.data);
            }
            else {
                const $card = this.#CreateCardElement(detailData);
                this.$cardList.find('.zl-card-row').append($card);
            }

            this.SelectRowByKey(detailData.resource_detail_id);
        });
    }

    /**
     * 更新行数据
     * @param {Object} rowData 要更新的数据
     */
    UpdateRowData(rowData) {
        if (!rowData || !rowData.resource_detail_id) return;

        this.#UpdateDataAndRefresh(() => {
            const key = rowData.resource_detail_id;
            const curData = this.#option.data.find(m => m.resource_detail_id === key);
            if (!curData) return;

            // 更新数据
            Object.keys(rowData).forEach(key => {
                curData[key] = rowData[key];
            });

            if (this.isDisplayBlock) {
                this.#InitCard(this.#option.data);
            }
            else {
                // 更新卡片内容
                const $card = this.$cardList.find(`.zl-card-item:has(input[data-id="${key}"])`);
                if ($card.length > 0) {
                    const $newCard = this.#CreateCardElement(curData);
                    $card.replaceWith($newCard);
                }
            }

            this.SelectRowByKey(key);
        });
    }

    /**
     * 删除行数据
     */
    DeleteRowData() {
        const detailData = this.GetCurrentData();
        if (!detailData) return;

        this.#UpdateDataAndRefresh(() => {
            const key = detailData.resource_detail_id;
            const index = this.#option.data.findIndex(item => item.resource_detail_id === key);
            if (index > -1) {
                this.#option.data.splice(index, 1);
                // 移除对应的卡片元素
                const $removeCard = this.$cardList.find(`.zl-card-item:has(input[data-id="${key}"])`)
                if (this.isDisplayBlock) {
                    const $row = $removeCard.parent();
                    //小于两个了，说明需要删除分组
                    if ($row.find('.zl-card-item').length < 2) {
                        $row.remove();
                    }
                    else {
                        const $num = $row.find('.zl-card-group-num');
                        let num = $num.data('num');
                        num--;
                        if (num > 0) {
                            $num.data('num', num);
                            $num.text(num + '项');
                            $removeCard.remove();
                        }
                        else {
                            $row.remove();
                        }
                    }
                }
                else {
                    $removeCard.remove();
                }
            }

            // 清除选中状态缓存
            this.#cache.selectRows = null;
            this.GetSelectData();
        });
    }

    static {
        //自动注册，必须放在类的最后
        zlHtmlElement.zlCustomRegister('zl-card', zlCard);
    }
}

//zlHtmlElement.zlCustomRegister(
//    "zl-card",
//    zlCard
//);
