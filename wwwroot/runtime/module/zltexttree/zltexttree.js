import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlDataElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { RightClickMenu } from "/runtime/utils/extendtools.js?v=[import-ver]";
import { OperationName, ParameterName, } from "/runtime/operation/operationdefine.js?v=[import-ver]";
import { publicConstVar } from "/runtime/utils/resconstvar.js?v=[import-ver]";
import { PageApi } from "/runtime/api/hrsqmapi.js?v=[import-ver]";

export class ZLTextTree extends zlDataElement {


    static props = {
    }

    static links = {
        css: ["/runtime/module/zltexttree/zltexttree.css?v=[import-ver]"],
        js: [],
    }
    #rightClickMenu = null;
    //显示字段
    #displayExpr = "";
    //唯一节点
    #idExpr = "resource_detail_id";
    //上级节点字段
    #parentIdExpr = "res_parent_id";
    #selectData = null; // 选中数据
    #treeInstance = null; // 树实例
    #option = {
        title: "目录",
        view: null,
        viewShow: null,
        prop: {},
        data: [], //this.#filterData ?? this.#showData,   //数据
        //editPermission: true,//表格管理全权限
        //editDataPower: true,//数据编辑权限
        //useAsComponent: true,   //是否以部件形式使用，作为部件使用时，不显示新增列按钮，不能粘贴数据的列表
        onSelectDataChanged: null,
        onClickEdit: null
    }

    set option(value) {
        this.#option = { ...this.#option, ...value };
        this.#option.data?.forEach((a) => {
            a.res_parent_id = null;
        })
        this.Init();
    }

    constructor() {
        super();
    }

    InitDom() {
        this.Container.innerHTML = `<div class="zl-texttree-container">
            <div class="zl-texttree-header">
                <div class="zl-texttree-header-edit" title="编辑模板">
                    <svg t="1740363458209" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="1613" width="16" height="16"><path d="M509.714286 676.571429l66.285714-66.285714-86.857143-86.857143-66.285714 66.285714 0 32 54.857143 0 0 54.857143 32 0zM761.142857 265.142857q-9.142857-9.142857-18.857143 0.571429l-200 200q-9.714286 9.714286-0.571429 18.857143t18.857143-0.571429l200-200q9.714286-9.714286 0.571429-18.857143zM806.857143 604.571429l0 108.571429q0 68-48.285714 116.285714t-116.285714 48.285714l-475.428571 0q-68 0-116.285714-48.285714t-48.285714-116.285714l0-475.428571q0-68 48.285714-116.285714t116.285714-48.285714l475.428571 0q36 0 66.857143 14.285714 8.571429 4 10.285714 13.142857 1.714286 9.714286-5.142857 16.571429l-28 28q-8 8-18.285714 4.571429-13.142857-3.428571-25.714286-3.428571l-475.428571 0q-37.714286 0-64.571429 26.857143t-26.857143 64.571429l0 475.428571q0 37.714286 26.857143 64.571429t64.571429 26.857143l475.428571 0q37.714286 0 64.571429-26.857143t26.857143-64.571429l0-72q0-7.428571 5.142857-12.571429l36.571429-36.571429q8.571429-8.571429 20-4t11.428571 16.571429zM752 182.857143l164.571429 164.571429-384 384-164.571429 0 0-164.571429zM1005.714286 258.285714l-52.571429 52.571429-164.571429-164.571429 52.571429-52.571429q16-16 38.857143-16t38.857143 16l86.857143 86.857143q16 16 16 38.857143t-16 38.857143z" p-id="1614" fill="currentColor"></path></svg>
                </div>
            </div>
            <div class="zl-texttree-main">
                <div class="zl-texttree-main-nav">
                    <div class="zl-texttree-main-nav-a">${this.#option.title}</div>
                </div>
                <div class="zl-texttree-main-content"></div>
            </div>
        </div>`;
        this.InitEvent();
    }

    InitEvent() {
        this.querySelector(".zl-texttree-header-edit").onclick = () => {
            layer.msg("你正在编辑当前资源模板")
            this.ClickEdit();
        }
    }

    SetEditBtn(show) {
        let editBtn = this.querySelector(".zl-texttree-header-edit");
        if (!show) {
            editBtn.style.display = "none"; // 隐藏编辑按钮
        } else {
            editBtn.style.display = "block"; // 显示编辑按钮
        }
    }

    // 初始化方法
    Init() {
        this.InitDom();
        let _this = this;
        _this.#displayExpr = _this.#option.view.view_columns.find(a => a.column_prop_id === "9c868ff1-7c12-0cdc-1490-86666d80841b")?.owner_resource_type_rel_id;
        try {
            let columns = [{
                dataField: _this.#displayExpr,
                caption: '',
                cellTemplate(container, options) {
                    let { data } = options;
                    let svg = `<svg t="1748248257804" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="4471" width="20" height="20"><path d="M730.975758 411.178757c-147.20669 0-271.166933 120.088052-271.166933 271.168979 0 151.08195 120.088052 271.167956 271.166933 271.167956 151.080927 0 271.166933-120.088052 271.166933-271.167956C1006.017952 531.266809 882.055662 411.178757 730.975758 411.178757L730.975758 411.178757zM730.975758 907.028938c-123.963313 0-224.680179-100.718913-224.680179-224.681202 0-123.96229 100.717889-224.680179 224.680179-224.680179 123.963313 0 224.680179 100.718913 224.680179 224.680179C955.655937 806.310026 854.938048 907.028938 730.975758 907.028938L730.975758 907.028938zM231.252363 248.480234l387.381771 0 0 61.980633L231.252363 310.460868 231.252363 248.480234 231.252363 248.480234 231.252363 248.480234zM231.252363 407.30452l309.905212 0 0 61.981656L231.252363 469.286176 231.252363 407.30452 231.252363 407.30452zM231.252363 589.374228l154.950048 0 0 61.97961L231.252363 651.353838 231.252363 589.374228 231.252363 589.374228 231.252363 589.374228zM421.069523 876.040157 149.901567 876.040157 149.901567 120.642684l623.685685 0 0 216.936821c15.493879 0 50.356898 3.870144 65.853847 3.870144L839.441099 89.655949c0-15.500019-15.498996-30.993898-30.992875-30.993898L115.039571 58.662051c-15.500019 0-30.993898 15.493879-30.993898 30.993898l0 821.24825c0 15.494902 15.493879 30.987758 30.993898 30.987758l344.769254 0C444.3129 922.522818 432.689165 891.535059 421.069523 876.040157L421.069523 876.040157 421.069523 876.040157zM885.925806 631.986745c-3.869121-11.618619-11.618619-15.494902-23.243377-19.36914l-73.601298-11.618619-34.860972-65.85487c-7.749498-19.36914-38.737256-19.36914-50.363038 0l-34.860972 65.85487-73.606415 11.618619c-11.618619 0-19.36914 7.748475-23.2444 19.36914-3.868097 11.623735 0 19.370163 7.749498 27.117614l54.231135 50.362015-7.744381 77.476559c0 11.618619 3.875261 19.36914 11.619642 27.117614 7.748475 7.743358 19.36914 7.743358 30.992875 3.869121l65.853847-34.861996 65.852824 34.861996c3.873214 3.874237 7.747451 3.874237 11.622712 3.874237 7.748475 0 11.618619-3.874237 15.494902-3.874237 7.748475-7.743358 11.622712-15.494902 11.622712-27.113521l-11.622712-73.605392 54.236252-50.356898C885.925806 655.230122 885.925806 643.61048 885.925806 631.986745L885.925806 631.986745zM773.588275 686.222997c-7.749498 7.744381-7.749498 15.494902-7.749498 23.243377l3.874237 34.863019-27.117614-19.36914c-3.874237-3.875261-7.744381-3.875261-11.618619-3.875261-3.875261 0-7.748475 0-11.622712 3.875261l-30.988782 15.493879 3.875261-30.987758c0-7.748475 0-19.36914-7.749498-23.243377l-23.243377-23.2444 34.867112-3.874237c7.743358 0 15.494902-7.748475 19.36914-15.493879l15.494902-30.992875 15.494902 30.992875c3.875261 7.743358 11.622712 11.618619 19.36914 15.493879l34.863019 3.874237L773.588275 686.222997 773.588275 686.222997z" fill="currentColor" p-id="4472"></path></svg>`
                    container.html(`<div class="text-tree-svg">${svg}${data[_this.#displayExpr]}</div>`);
                }
            }];
            let data = this.#GetSortData(this.#option.data);
            //先初始化树
            if (!this.#treeInstance) {
                this.#treeInstance = $(this.Container.querySelector('.zl-texttree-main-content')).dxTreeList({
                    dataSource: data,
                    keyExpr: _this.#idExpr,
                    parentIdExpr: _this.#parentIdExpr,
                    focusedRowEnabled: true,
                    autoExpandAll: false,//自动展开全部
                    columns: columns,
                    selection: {
                        mode: "none"
                    },
                    expandedRowKeys: [1],
                    showRowLines: true,
                    showBorders: true,
                    columnAutoWidth: true,
                    onFocusedRowChanged: function (e) {
                        let rowData = e.row;
                        let row;
                        if (rowData) {
                            row = rowData.data;
                        }
                        _this.ClickRowData(row);
                    }
                }).dxTreeList("instance");

                // 选中效果调整（写入数据，可以减少渲染）
                let docid = new URLSearchParams(location.search).get("fid");
                if (docid) {
                    //实现默认选中效果
                    this.#treeInstance.option("focusedRowKey", docid); // 假设docid是数字类型
                }
            }


            if (!this.#rightClickMenu) {
                this.#rightClickMenu = new RightClickMenu(this.ownerContextObj ?? this);
            }

            this.#rightClickMenu.Load({
                Opers: this.#option.view.Opers,
                viewReadOnly: this.#option.view.is_read_only, //视图只读
            });

        } catch (e) {
            zlHint.ShowError("文档树初始化失败！", e);
        }
    }

    #GetSortData(data) {
        const sortColumns = this.#option.view.view_columns.filter(m => m.column_sort_order).sort((a, b) => a.column_sort_priority - b.column_sort_priority);
        sortColumns.forEach(sortColumn => {
            data = this.SortData(data, sortColumn.owner_resource_type_rel_id, sortColumn.column_sort_order == "升序" ? 1 : -1);
        });
        return data;
    }

    changePageId(id) {
        const currentUrl = new URL(window.location.href);
        if (id == undefined) {
            currentUrl.searchParams.delete('fid');
        } else {
            currentUrl.searchParams.set('fid', id);
        }

        // 使用 history.replaceState 方法更新 URL，避免在历史记录中增加
        history.replaceState(null, '', currentUrl);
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
            return data;
        }
    }

    ClickRowData(row) {
        this.changePageId(row?.resource_detail_id);
        this.#selectData = row;
        typeof this.#option.onSelectDataChanged === 'function' && this.#option.onSelectDataChanged(row);
    }


    /**
     * 获取资源编辑权限
     * @returns {boolean} 返回当前权限状态
     * @description 获取当前对象的权限状态值
     */
    GetPowerState() {
        return this.#option.view.authority_type;
    }

    GetSelectData() {
        return [this.#selectData];
    }

    InsertRowData(data) {
        let ds = this.#treeInstance.getDataSource(); // 获取数据源
        ds.store().insert(data);
        ds.reload();
        let key = data[this.#parentIdExpr]
        // 展开后选中后，加载页面部件
        this.#treeInstance.expandRow(key)
            .then(() => {
                this.#treeInstance.option('focusedRowKey', data[this.#idExpr]);
                //this.#ClickRowData(data);
            });
    }

    UpdateRowData(detailData) {
        if (!detailData) return;

        // 获取数据源
        let allData = this.#treeInstance.option('dataSource');

        let key = detailData[this.#idExpr];

        // 查找需要更新的数据项
        let curData = allData.find(a => a[this.#idExpr] === key);
        if (!curData) return false;

        // 使用Object.assign合并数据，确保所有属性都被正确更新
        Object.assign(curData, detailData);

        // 更新TreeList的数据源
        this.#treeInstance.option('dataSource', allData);

        // 如果需要刷新指定行，可以使用repaintRows
        let rowIndex = this.#treeInstance.getRowIndexByKey(key);
        if (rowIndex >= 0) {
            this.#treeInstance.repaintRows([rowIndex]);
        }

        // 如果当前选中的是被更新的行，更新选中数据
        if (this.#selectData && this.#selectData[this.#idExpr] === key) {
            this.#selectData = curData;
        }

        return true;
    }

    /**
    * 删除数据
    * @param {*} key 要删除的数据的唯一标识
    * @returns 
    */
    DeleteByKey(key) {
        if (!key) return;
        let ds = this.#treeInstance.getDataSource(); // 获取数据源

        // 获取所有数据项
        let allData = this.#treeInstance.option('dataSource');

        // 找到要删除项的索引
        let index = allData.findIndex(item => item[this.#idExpr] === key);
        if (index === -1) return false;

        // 删除该项
        allData.splice(index, 1);

        // 找出所有以该节点为父节点的子节点
        let childItems = allData.filter(item => item[this.#parentIdExpr] === key);

        // 递归删除所有子节点
        childItems.forEach(child => {
            this.DeleteByKey(child[this.#idExpr]);
        });

        // 重新设置数据源并刷新
        this.#treeInstance.option('dataSource', allData);

        // 如果当前选中节点是被删除节点，清空选中状态
        if (this.#selectData && this.#selectData[this.#idExpr] === key) {
            this.#selectData = null;
        }

        return true;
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
                        this.DeleteByKey(deleteData[0][this.#idExpr]);
                        break;
                    }
                    // 新增
                    case "新增": {
                        let inInsertData = data["be81ec5c-225b-4ea3-a976-926c275f66a6"];
                        if (Array.isArray(inInsertData) && inInsertData.length > 0) {
                            inInsertData.forEach(i => {
                                this.InsertRowData(i);
                            })
                        }
                        if (!Array.isArray(inInsertData) && inInsertData) {
                            let detailData = PageApi.GetResourceDetailRelByResTypeIdAndViewId(this.#option.view.view_type_id, this.#option.view.view_id, inInsertData.resource_detail_id, this.AllowSwitchDomain);
                            if (detailData.length > 0) {
                                this.InsertRowData(detailData[0]);
                            }
                        }
                        break;
                    }
                    // 修改
                    case "修改": {
                        let inUpdateData = data["be81ec5c-225b-4ea3-a976-926c275f66a6"];
                        if (inUpdateData) {
                            let detailData = PageApi.GetResourceDetailRelByResTypeIdAndViewId(this.#option.view.view_type_id, this.#option.view.view_id, inUpdateData.resource_detail_id, this.AllowSwitchDomain);
                            if (detailData.length > 0) {
                                this.UpdateRowData(detailData[0]);
                            }
                        }
                        break;
                    }
                }
                break;
            }
        }
    }

    ClickEdit() {
        typeof this.#option.onClickEdit === 'function' && this.#option.onClickEdit();
    }

    static {
        //自动注册，必须放在类的最后
        zlHtmlElement.zlCustomRegister("zl-texttree", ZLTextTree);
    }
}

//zlHtmlElement.zlCustomRegister("zl-texttree", ZLTextTree);