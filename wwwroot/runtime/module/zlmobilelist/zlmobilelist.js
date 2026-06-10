//=====================================
//创 建 人：CQS
//创建时间：2026-01-04 15:35:12
//功能说明：移动端列表
//=====================================
import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlDataElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { Marks } from "/runtime/utils/marks.js?v=[import-ver]";
import { RightClickMenu } from "/runtime/utils/extendtools.js?v=[import-ver]";
import { OperationName, ParameterName, } from "/runtime/operation/operationdefine.js?v=[import-ver]";
import { PageApi } from "/runtime/api/hrsqmapi.js?v=[import-ver]";
import { publicConstVar } from "/runtime/utils/resconstvar.js?v=[import-ver]"
import { OperationExec } from "/runtime/operation/operation.js?v=[import-ver]"
export class zlMobileList extends zlDataElement {
    constructor() {
        super();
    }

    static links = {
        css: ["/runtime/module/zlmobilelist/zlmobilelist.css?v=[import-ver]"],
        js: [],
    }

    #selectedData = null;//当前选中数据
    IsMobile = true;
    #option = {
        view: undefined, //视图
        viewShow: undefined, //视图展示
        data: [],   // 数据
        onLinkTrigger: undefined,
    }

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

    GetCurrentData() {
        return this.#selectedData;
    }

    /**
     * 获取资源编辑权限
     * @returns {boolean} 返回当前权限状态
     * @description 获取当前对象的权限状态值
     */
    GetPowerState() {
        return this.#option.view.authority_type;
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

    /**
     * 新增数据行
     * @param {*} rowData 
     * @returns 
     */
    InsertRowData(rowData) {
        if (!rowData) return;
        this.#option.data.push(rowData);
        this.#BindData();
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
        this.#RenderRow(this.container, rowData, true);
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
        this.#BindData();
    }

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
        });

        this.container = document.createElement('div');
        this.container.classList.add("zl-mobile-list-container");
        if (this.#option.prop.移动端列表_折叠分组 === true) {
            this.container.classList.add("zl-mobile-list-container-accordion");
        }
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

        //处理分组
        if (this.#option.prop.分组列) {
            const groupInfo = [];
            this.#option.data.forEach(oneData => {
                let groupName = this.GetShowTextFormData({
                    owner_resource_type_rel_id: this.#option.prop.分组列,
                    data: oneData,
                })
                const groupValue = oneData[this.#option.prop.分组列];
                if (!groupInfo.find(m => m.groupName === groupName)) {
                    groupInfo.push({
                        groupName: groupName ?? "未分组",
                        data: this.#option.data.filter(m => m[this.#option.prop.分组列] === groupValue),
                    });
                }
            });

            groupInfo.forEach(group => {
                //渲染分组行
                const $groupRow = $(`<div class="weui-cells__title">${group.groupName}</div>`);
                this.container.appendChild($groupRow[0]);

                //渲染数据行
                const $groupContainer = $(`<div class="weui-cells weui-cell_swiped"></div>`);
                if (this.#option.prop.移动端列表_折叠分组 === true) {
                    $groupContainer.addClass("zl-mobile-list-group-content-collapse");
                }
                this.container.appendChild($groupContainer[0]);

                group.data.forEach(rowData => {
                    this.#RenderRow($groupContainer, rowData);
                });

                $groupRow.click(function (e) {
                    e.preventDefault();
                    $groupContainer.toggleClass("zl-mobile-list-group-content-collapse");
                });
            });
        } else {
            //渲染数据行
            const $groupContainer = $(`<div class="weui-cells weui-cell_swiped"></div>`);
            this.container.appendChild($groupContainer[0]);

            this.#option.data.forEach(rowData => {
                this.#RenderRow($groupContainer, rowData);
            });
        }

        //刷新工具栏状态
        if (!this.toolBarMenu) {
            this.toolBarMenu = new RightClickMenu(this);
        }
        this.toolBarMenu.RefreshToolStates();
    }

    /**
     * 渲染数据行
     * @param {*} $container 数据行容器
     * @param {*} rowData 数据行数据
     * @param {*} isUpdate 是否更新行数据，默认false
     */
    #RenderRow($container, rowData, isUpdate = false) {
        //执行跳转表达式
        let urlExp = "";
        if (this.#option.prop.移动端列表_跳转表达式) {
            urlExp = OperationExec.Expression(this.#option.prop.移动端列表_跳转表达式, this.ownerContextObj ?? this, rowData)
        }
        let $row;
        if (isUpdate === true) {
            const findRow = this.container.querySelector(`[data-resource-detail-id="${rowData.resource_detail_id}"]`);
            if (findRow) {
                $row = $(findRow);
            }
        } else {
            if (this.#option.prop.移动端列表_说明列纵置) {
                $row = $(`
                    <div class="weui-cell weui-cell_swiped" data-resource-detail-id="${rowData.resource_detail_id}">
                        <div role="option" class="weui-cell__bd zl-mobile-list-row-content">
                            <div class="weui-cell ${urlExp ? "weui-cell_access" : ""}">
                                <div class="weui-cell__hd zl-mobile-list-row-icon"></div>
                                <div class="weui-cell__bd weui-cell__ft zl-mobile-list-row-title-content">
                                    <div class="zl-mobile-list-row-title">
                                    </div>
                                    <div class="weui-cell__desc zl-mobile-list-row-desc"></div>
                                </div>
                            </div>
                        </div>
                    </div>
            `);
            } else {
                $row = $(`
                    <div class="weui-cell weui-cell_swiped" data-resource-detail-id="${rowData.resource_detail_id}">
                        <div role="option" class="weui-cell__bd zl-mobile-list-row-content">
                            <div class="weui-cell ${urlExp ? "weui-cell_access" : ""}">
                                <div class="weui-cell__hd zl-mobile-list-row-icon"></div>
                                <div class="weui-cell__bd zl-mobile-list-row-title">
                                </div>
                                <div class="weui-cell__ft zl-mobile-list-row-desc"></div>
                            </div>
                        </div>
                    </div>
                `);
            }
            $row.on('touchstart', (e) => {
                this.#selectedData = rowData;
            })

            $container.append($row);
        }

        //图标
        const $iconContainer = $row.find(".zl-mobile-list-row-icon");
        if (this.#option.view.view_column_icon_list && this.#option.view.view_column_icon_list.length > 0) {
            const view_column_icon_list = this.#option.view.view_column_icon_list;
            let iconHtml = ``;
            view_column_icon_list.forEach(iconInfo => {
                const findColumn = this.#option.view.view_columns.find(m => m.column_id == iconInfo.column_id);
                if (findColumn) {
                    const dataIconValue = rowData[findColumn.owner_resource_type_rel_id];
                    if (dataIconValue) {
                        if (findColumn.data_base_type_id == publicConstVar.数据基类.选项) {    //选项存在多选的情况
                            const arrDataIconValue = dataIconValue.split(",");
                            if (arrDataIconValue.indexOf(iconInfo.option_value) > -1) {
                                iconHtml += `<div  class="view-table-cell-icon-list-item">${iconInfo.option_value_icon ?? ""}</div>`;
                            }
                        } else {
                            if ((dataIconValue == "True" || dataIconValue == true ? true : false) == (iconInfo.option_value == "True" || iconInfo.option_value == true ? true : false)) {
                                iconHtml += `<div  class="view-table-cell-icon-list-item">${iconInfo.option_value_icon ?? ""}</div>`;
                            }
                        }
                    }
                }
            })
            $iconContainer.html(iconHtml);
        }

        //替换标题文字
        const $title = $row.find(".zl-mobile-list-row-title");
        $title.html("");
        const findTitleColumn = this.#option.view.view_columns.find(m => m.owner_resource_type_rel_id === this.#option.prop.移动端列表_标题列);
        if (findTitleColumn) {
            new Marks({
                column: findTitleColumn,
                view: this.#option.view,
                data: rowData,
                component: this,
                allowSwitchDomain: this.AllowSwitchDomain,
                disabled: true,
                container: $title[0],
            })
        }

        //替换说明文字
        const $desc = $row.find(".zl-mobile-list-row-desc");
        $desc.html("");
        const findDescColumn = this.#option.view.view_columns.find(m => m.owner_resource_type_rel_id === this.#option.prop.移动端列表_说明列);
        if (findDescColumn) {
            new Marks({
                column: findDescColumn,
                view: this.#option.view,
                data: rowData,
                component: this,
                allowSwitchDomain: this.AllowSwitchDomain,
                disabled: true,
                container: $desc[0],
            })
        }

        //点击跳转
        const $rowContent = $row.find(".zl-mobile-list-row-content");
        if (urlExp && $rowContent.length > 0) {
            $rowContent.click(function (e) {
                e.preventDefault();
                window.location.href = urlExp;
            });
        }

        //创建操作菜单
        const $dataContent = $row.find(".zl-mobile-list-row-content");
        this.toolBarMenu.CreateDataItemBtn($dataContent[0], undefined, rowData);
    }


    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-mobilelist', zlMobileList);
    }

}

