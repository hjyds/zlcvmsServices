//=====================================
//创 建 人：CQS
//创建时间：2026-03-05 10:24:22
//功能说明：移动端图标列表
//=====================================
import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlDataElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { Marks } from "/runtime/utils/marks.js?v=[import-ver]";
import { RightClickMenu } from "/runtime/utils/extendtools.js?v=[import-ver]";
import { OperationName, ParameterName, } from "/runtime/operation/operationdefine.js?v=[import-ver]";
import { PageApi } from "/runtime/api/hrsqmapi.js?v=[import-ver]";
import { publicConstVar } from "/runtime/utils/resconstvar.js?v=[import-ver]"
import { OperationExec } from "/runtime/operation/operation.js?v=[import-ver]"
export class zlMobileIcoList extends zlDataElement {
    constructor() {
        super();
    }

    static links = {
        css: ["/runtime/module/zlmobileIcolist/zlmobileIcolist.css?v=[import-ver]"],
        js: [],
    }
    #selectedData = null;//当前选中数据
    IsMobile=true;

    #option = {
        view: undefined, //视图
        viewShow: undefined, //视图展示
        data: [],   // 数据
        onLinkTrigger: undefined,
    }
    #themeColor = [];
    #主题颜色名称列 = "79f47fe7-1e0a-40a0-ad3c-afa2d6d46dfd";

    /**
     * 设置选项
     * @param {Object} value
     */
    set option(value) {
        super.option = value;
        this.#option = { ...this.#option, ...value };
        this.#GetThemeColor();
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

    /**
     * 获取主题颜色
     */
    #GetThemeColor() {
        const dataIn = {
            "resTypeId": "a2b99944-0c5a-45ba-92ce-d95904689281",
            "viewId": "4c0ae4a2-0a1a-43df-ae2d-f2529bb6fc47",
            "row": 0,
            "source": "资源类型",
            "matching": []
        }
        let result = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify(dataIn), '');
        if (result.Success == false) {
            zlHint.ShowError(提示内容, api, 参数, new Error(result.Msg));
            return;
        };
        this.#themeColor = result.Data ?? [];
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
        this.container.classList.add("zl-mobile-ico-list-container");
        if (this.#option.prop.移动端列表_折叠分组 === true) {
            this.container.classList.add("zl-mobile-ico-list-container-accordion");
        }
        this.appendChild(this.container);
        if (this.#option.data && this.#option.data.length > 0) {
            this.#BindData();
        }
    }

    /**
     * 绑定数据
     */
    #BindData() {
        this.container.innerHTML = "";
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
                const $groupContainer = $(`<div class="weui-cells weui-cell_swiped zl-mobile-ico-list-group-content"></div>`);
                if (this.#option.prop.移动端列表_折叠分组 === true) {
                    $groupContainer.addClass("zl-mobile-ico-list-group-content-collapse");
                }
                this.container.appendChild($groupContainer[0]);

                group.data.forEach(rowData => {
                    this.#RenderRow($groupContainer, rowData);
                });

                $groupRow.click(function (e) {
                    e.preventDefault();
                    $groupContainer.toggleClass("zl-mobile-ico-list-group-content-collapse");
                });
            });
        } else {
            //渲染数据行
            const $groupContainer = $(`<div class="weui-cells weui-cell_swiped zl-mobile-ico-list-group-content"></div>`);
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
            urlExp = OperationExec.Expression(this.#option.prop.移动端列表_跳转表达式, this.ownerContextObj??this, rowData)
        }
        let $row;
        if (isUpdate === true) {
            const findRow = this.container.querySelector(`[data-resource-detail-id="${rowData.resource_detail_id}"]`);
            if (findRow) {
                $row = $(findRow);
            }
        } else {
            let showText = "";
            const findTitleColumn = this.#option.view.view_columns.find(m => m.owner_resource_type_rel_id === this.#option.prop.移动端列表_标题列);
            if (findTitleColumn) {
                showText = this.GetShowTextFormData({
                    column: findTitleColumn,
                    owner_resource_type_rel_id: findTitleColumn.owner_resource_type_rel_id,
                    data: rowData
                })
            }

            $row = $(`
                <div class="zl-mobile-icon-list-item" data-resource-detail-id="${rowData.resource_detail_id}">${showText}</div>
            `);

            //获取数据主题颜色
            const themeColor = this.#GetDataThemeColor(rowData);
            if (themeColor) {
                if (themeColor.移动端图标列表_形状) {
                    switch (themeColor.移动端图标列表_形状) {
                        case "矩形":
                            $row.addClass("zl-mobile-icon-list-item-rect");
                            break;
                        case "圆形":
                            $row.addClass("zl-mobile-icon-list-item-circle");
                            break;
                        case "圆角矩形":
                            $row.addClass("zl-mobile-icon-list-item-rect-radius");
                            break;
                        default:
                            $row.addClass("zl-mobile-icon-list-item-circle");
                            break;
                    }
                }
                if (themeColor.移动端图标列表_背景色) {
                    const findColor = this.#themeColor.find(m => m.resource_detail_id === themeColor.移动端图标列表_背景色);
                    if (findColor) {
                        $row.css("background-color", `var(--${findColor[this.#主题颜色名称列]})`);
                    }
                }
                if (themeColor.移动端图标列表_前景色) {
                    const findColor = this.#themeColor.find(m => m.resource_detail_id === themeColor.移动端图标列表_前景色);
                    if (findColor) {
                        $row.css("color", `var(--${findColor[this.#主题颜色名称列]})`);
                    }
                }
            }
            $row.on('touchstart', (e) => {
                this.#selectedData = rowData;
            })
            $container.append($row);
        }

        //点击跳转
        if (urlExp) {
            $row.click(function (e) {
                e.preventDefault();
                window.location.href = urlExp;
            });
        }
    }

    /**
     * 获取数据主题颜色
     * @param {*} rowData 匹配的设置信息
     * @returns 
     */
    #GetDataThemeColor(rowData) {
        let blnFindTheme = false;
        let resData;

        //根据统计条件获取颜色
        const hasExpData = this.#option.prop.形状设置.filter(m => m.统计条件);
        if (hasExpData.length > 0) {
            for (let i = 0; i < hasExpData.length; i++) {
                const item = hasExpData[i];
                let result = OperationExec.Expression(item.统计条件, this.ownerContextObj??this, rowData);
                if (result === true) {
                    resData = item;
                    blnFindTheme = true;
                    break;
                }
            };
        }

        //没有设置统计条件的，作为默认颜色
        if (!blnFindTheme) {
            resData = this.#option.prop.形状设置.find(m => !m.统计条件);
        }

        return resData;
    }


    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-mobileicolist', zlMobileIcoList);
    }

}

