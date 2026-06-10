//=====================================
//创 建 人：WRQ
//创建时间：2026-01-05
//功能说明：移动端卡片
//=====================================
import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlDataElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { Marks } from "/runtime/utils/marks.js?v=[import-ver]";
import { RightClickMenu } from "/runtime/utils/extendtools.js?v=[import-ver]";
import { OperationName, ParameterName, } from "/runtime/operation/operationdefine.js?v=[import-ver]";
import { PageApi } from "/runtime/api/hrsqmapi.js?v=[import-ver]";
import { publicConstVar } from "/runtime/utils/resconstvar.js?v=[import-ver]";
import { Expression } from "/runtime/utils/expression.js?v=[import-ver]";
import { OperationExec } from "/runtime/operation/operation.js?v=[import-ver]";
export class zlMobileCard extends zlDataElement {
    constructor() {
        super();
    }

    static links = {
        css: ["/runtime/module/zlmobilecard/zlmobilecard.css?v=[import-ver]"],
        js: [],
    }

    #option = {
        view: undefined, //视图
        viewShow: undefined, //视图展示
        data: [],   // 数据
        onLinkTrigger: undefined,
    }

    #curSelectionData = null;

    IsMobile = true;

    /**
     * 设置选项
     * @param {Object} value
     */
    set option(value) {
        super.option = value;
        this.#option = { ...this.#option, ...value };
        this.#Init();
    }

    /**
    * 设置数据
    * @param {Array} value
    */
    set data(value) {
        if (!this.#option.view) return;
        this.#option.data = value;
        this.#BindData();
    }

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
        this.#Init();
    }

    /**
    * 获取当前视图
    * @returns {object} 视图对象
    */
    get View() {
        return this.#option.view;
    }

    get ResourceView() {
        return this.#option.view;
    }

    /**
      * 获取资源编辑权限
      * @returns {boolean} 返回当前权限状态
      * @description 获取当前对象的权限状态值
      */
    GetPowerState() {
        return this.#option.view.authority_type;
    }

    /**初始化 */
    #Init() {
        this.innerHTML = "";
        //工具栏
        this.$toolBar = $(`<div class="hrs-mobile-toolbar"></div>`);
        this.appendChild(this.$toolBar[0]);
        if (!this.toolBarMenu) {
            this.toolBarMenu = new RightClickMenu(this);
        }
        this.toolBarMenu.Load({
            Opers: this.#option.view.Opers,
            toolBarContainer: this.$toolBar, //工具栏容器
            viewReadOnly: this.#option.view.is_read_only, //视图只读
            isMobile: true,
        });
        this.container = document.createElement('div');
        this.container.classList.add("zl-mobile-card-container");
        this.appendChild(this.container);
        this.#BindData();
    }

    /**
     * 绑定数据
     */
    #BindData() {
        this.container.innerHTML = "";
        if (!this.#option.data || this.#option.data.length === 0) {
            return;
        }
        //对数据进行排序
        if (this.#option.data) {
            this.SortDataByView(this.#option.data, this.#option.view);
        }
        this.#option.data.forEach(rowData => {
            this.#AddRow(rowData);
        });
        OptionBuffer.RequestOptionBuffer();//从缓存中添加选项数据

        //刷新工具栏状态
        if (!this.toolBarMenu) {
            this.toolBarMenu = new RightClickMenu(this);
        }
        this.toolBarMenu.RefreshToolStates();
    }

    /**
     * 渲染数据卡片
     * @param {any} $container 数据卡片容器
     * @param {any} rowData 数据行数据
     * @param {any} isUpdate  是否更新行数据，默认false
     */
    #AddRow(rowData, isUpdate = false) {
        let $row;
        const $container = $(this.container);
        if (isUpdate) {
            const findRow = this.container.querySelector(`[data-resource-detail-id="${rowData.resource_detail_id}"]`);
            if (findRow) {
                $row = $(findRow);
            }
        } else {
            const marginVal = this.#option.viewShow.Prop["卡片间距"];
            const index = this.#option.data.findIndex(m => m.resource_detail_id === rowData.resource_detail_id);
            let marginStyle = '';
            if (marginVal && marginVal > 0 && this.#option.data.length > 1) {
                const marginValHalf = marginVal / 2;
                // 最后一行不需要下边距，第一行不需要上边距，所以每行的上边距和下边距都是间距的一半
                index !== (this.#option.data.length - 1) && (marginStyle += `margin-bottom: ${marginValHalf}px;`);
                index !== 0 && (marginStyle += `margin-top: ${marginValHalf}px;`);
            }
            $row = $(`<div class="weui-form-preview" data-resource-detail-id="${rowData.resource_detail_id}" ${marginStyle ? `style="${marginStyle}"` : ""}>
                            <div role="option" class="weui-form-preview__hd">
                                <div class="weui-form-preview__item">
                                    <label class="weui-form-preview__label"></label>
                                    <em class="weui-form-preview__value"></em>
                                </div>
                            </div>
                            <div role="option" class="weui-form-preview__bd">
                            </div>
                            <div class="weui-form-preview__ft">
                            </div>
                        </div>`);
            $row.on("touchstart", (e) => {
                this.#curSelectionData = rowData;
            });
            $container.append($row);

            const $btnContainer = $row.find('.weui-form-preview__ft');
            this.toolBarMenu.CreateDataItemBtn($row[0], $btnContainer[0], rowData, true);
        }
        const columnTitle = this.#option.viewShow.Prop["标题列"];
        if (columnTitle) {
            const findColumn = this.#option.view.view_columns.find(m => m.owner_resource_type_rel_id === columnTitle);
            const { column_display_name, column_display_name_exp } = findColumn;
            const value = rowData[columnTitle];
            let propName = column_display_name;
            const $label = $row.find('.weui-form-preview__label');
            if (column_display_name_exp) {
                const pars = OperationExec.GetExecutePars(this);
                propName = Expression.Execute(Expression.DecodeExpCode(column_display_name_exp), pars, null);
            }
            $label.text(propName);
            const $em = $row.find('.weui-form-preview__value');
            $em.text(value);
        } else {
            $row.find('.weui-form-preview__hd').remove();
        }
        const $body = $row.find('.weui-form-preview__bd');
        const coulumCount = this.#option.viewShow.Prop["分栏数"];
        if (coulumCount && coulumCount > 0) {
            $body.addClass(`weui-card-col-${coulumCount}`);
        }
        if ($body) {
            $body.html('');
            const hideTitle = this.#option.viewShow.Prop["隐藏标题"];
            // 加载列信息
            this.#option.view.view_columns.forEach(column => {
                const isHidden = column.show_tag === false;
                let propName = column.column_display_name;
                const propExpName = column.column_display_name_exp; //表达式名称
                if (propExpName) {
                    const pars = OperationExec.GetExecutePars(this);
                    propName = Expression.Execute(Expression.DecodeExpCode(propExpName), pars, null);
                }
                const $curItem = $(`<div class="weui-form-preview__item" ${isHidden ? `style="display: none"` : ``} >
                                    <label class="weui-form-preview__label"></label>
                                    <span class="weui-form-preview__value"></span>
                                </div>`);
                const $label = $curItem.find('.weui-form-preview__label');
                $label.text(propName);
                if (hideTitle) $label.addClass("weui-form-none");
                const $span = $curItem.find('.weui-form-preview__value');
                new Marks({
                    column: column,
                    view: this.#option.view,
                    data: rowData,
                    component: this,
                    allowSwitchDomain: this.AllowSwitchDomain,
                    disabled: true,
                    container: $span[0],
                })
                $body.append($curItem);
            })
        }

    }

    GetCurrentData() {
        return this.#curSelectionData;
    }

    /**
     * 新增数据行
     * @param {*} rowData 
     * @returns 
     */
    InsertRowData(rowData) {
        if (!rowData) return;
        this.#option.data.push(rowData);
        this.#AddRow(rowData);
    }

    /**
     * 更新数据行
     * @param {*} rowData 数据行数据
     * @returns 
     */
    UpdateRowData(rowData) {
        if (!rowData) return;
        if (!rowData.resource_detail_id) return;
        //更新数据
        let index = this.#option.data.findIndex(m => m.resource_detail_id === rowData.resource_detail_id);
        if (index >= 0) {
            this.#option.data[index] = rowData;
        }
        //更新DOM元素
        this.#AddRow(rowData, true);
    }

    /**
     * 删除数据行
     * @param {*} rowData 
     * @returns 
     */
    DeleteRowData(rowData) {
        if (!rowData) return;
        if (!rowData.resource_detail_id) return;
        let index = this.#option.data.findIndex(m => m.resource_detail_id === rowData.resource_detail_id);
        if (index >= 0) {
            this.#option.data.splice(index, 1);
        }
        const allCards = Array.from(this.container.querySelectorAll('.weui-form-preview'));

        const findEle = this.container.querySelector(`[data-resource-detail-id="${rowData.resource_detail_id}"]`);
        let isUpdateMargin = false;
        if (findEle === allCards[0] || findEle === allCards[allCards.length - 1]) {
            isUpdateMargin = true;
        }
        if (findEle) {
            findEle.remove();
        }
        // 处理删除后可能导致的间隔状态变化
        const marginVal = this.#option.viewShow.Prop["卡片间距"];
        if (marginVal && marginVal > 0 && isUpdateMargin) {
            const marginValHalf = marginVal / 2;
            if (allCards.length === 1) {
                allCards[0].style.marginBottom = '';
                allCards[0].style.marginTop = '';
            } else if (allCards.length > 1) {
                allCards[0].style.marginBottom = `${marginValHalf}px`;
                allCards[0].style.marginTop = '';
                allCards[allCards.length - 1].style.marginBottom = '';
                allCards[allCards.length - 1].style.marginTop = `${marginValHalf}px`;
            }
        }
    }

    async TriggerAction(action, data) {
        switch (action.OperId) {
            // case OperationName.RenameDetail: {

            //     break;
            // }
            case "bec69e2e-0e59-6982-d832-693702375d71":    //关闭弹窗
                if (this.#option.onResult) {
                    layer.closeAll();
                    this.#option.onResult(result);
                } else {
                    parent?.layer?.closeAll();
                }
                break;
            case OperationName.UpdateDetail: {
                switch (data[ParameterName["数据更新方式"]]) {
                    // 删除
                    case "删除": {
                        //如果存在文件，还需要删除对应的文件
                        // const deleteData = this.GetSelectData();
                        let deleteData = data["be81ec5c-225b-4ea3-a976-926c275f66a6"];
                        if (!Array.isArray(deleteData)) {
                            deleteData = [deleteData];
                        }
                        //删除文件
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
                            // 资源明细数据（待删除的整体数据）
                            this.DeleteRowData(oneData);
                        });


                        break;
                    }
                    // 新增
                    case "新增": {
                        let inInsertData = data["be81ec5c-225b-4ea3-a976-926c275f66a6"];
                        if (inInsertData) {
                            if (!Array.isArray(inInsertData)) {
                                //修改的单记录视图和列表视图可以不一致，所以列也不一致，所以单记录视图返回的数据结构在表格中是不能直接使用的，可能会多节点，或者少节点，所以要重新去查
                                let detailData = PageApi.GetResourceDetailRelByResTypeIdAndViewId(this.#option.view.view_type_id, this.#option.view.view_id, inInsertData.resource_detail_id, this.AllowSwitchDomain);
                                if (detailData.length > 0) {
                                    this.InsertRowData(detailData[0]);
                                }
                            } else if (Array.isArray(inInsertData)) {
                                inInsertData.forEach(oneData => {
                                    let detailData = PageApi.GetResourceDetailRelByResTypeIdAndViewId(this.#option.view.view_type_id, this.#option.view.view_id, oneData.resource_detail_id, this.AllowSwitchDomain);
                                    if (detailData.length > 0) {
                                        this.InsertRowData(detailData[0]);
                                    }
                                });
                            }
                        }
                        break;
                    }
                    // 修改
                    case "修改": {
                        let inUpdateData = data["be81ec5c-225b-4ea3-a976-926c275f66a6"];
                        if (inUpdateData) {
                            if (!Array.isArray(inUpdateData)) {
                                //修改的单记录视图和列表视图可以不一致，所以列也不一致，所以单记录视图返回的数据结构在表格中是不能直接使用的，可能会多节点，或者少节点，所以要重新去查
                                let detailData = PageApi.GetResourceDetailRelByResTypeIdAndViewId(this.#option.view.view_type_id, this.#option.view.view_id, inUpdateData.resource_detail_id, this.AllowSwitchDomain);
                                if (detailData.length > 0) {
                                    this.UpdateRowData(detailData[0]);
                                }
                            } else if (Array.isArray(inUpdateData)) {
                                inUpdateData.forEach(oneData => {
                                    let detailData = PageApi.GetResourceDetailRelByResTypeIdAndViewId(this.#option.view.view_type_id, this.#option.view.view_id, oneData.resource_detail_id, this.AllowSwitchDomain);
                                    if (detailData.length > 0) {
                                        this.UpdateRowData(detailData[0]);
                                    }
                                })
                            }
                        }
                        break;
                    }
                }
                break;
            }
        }
    }

    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-mobilecard', zlMobileCard);
    }
}