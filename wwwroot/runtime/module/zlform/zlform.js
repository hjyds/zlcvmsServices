//=====================================
//创 建 人：CQS
//创建时间：2025-02-26 11:49:11
//功能说明：自动单记录
//=====================================
import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlDataElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { RightClickMenu } from "/runtime/utils/extendtools.js?v=[import-ver]";
import { HtmlRender } from "/runtime/utils/corehelper.js?v=[import-ver]";
import { ReletionLinkChange } from "/runtime/utils/relation.js?v=[import-ver]";
import { DataProperty } from "/runtime/utils/componentCommon.js?v=[import-ver]";
import { SingleRecord } from "/runtime/utils/singleRecord.js?v=[import-ver]";
import { PageApi } from '/runtime/api/hrsqmapi.js?v=[import-ver]';
import { Expression } from "/runtime/utils/expression.js?v=[import-ver]"
import { OperationName, ParameterName, } from "/runtime/operation/operationdefine.js?v=[import-ver]";
import { Marks } from "/runtime/utils/marks.js?v=[import-ver]";
import { publicConstVar } from "/runtime/utils/resconstvar.js?v=[import-ver]"

export class zlForm extends zlDataElement {

    constructor() {
        super();
    }

    static links = {
        css: ["/runtime/module/zlform/zlform.css?v=[import-ver]"],
        js: [],
    }

    #componentSingleRecord = undefined;
    #rightClickMenu = null;

    #option = {
        view: undefined,    //视图明细
        viewShow: undefined,    //展现
        prop: {},
        data: {},   //数据
        onLinkTrigger: undefined,   //触发联动事件
        btnPara: undefined, //按钮参数
        onResult: undefined,    //操作结果
        onDataLoaded: undefined,//数据加载完成事件
        type: "",   //表单类型
        customView: [],  //通过自定义设置的属性特性，优先级比视图中html中的属性特性更高
        isMobile: false, //是否是移动端表单
    }

    /**
     * 设置属性
     *  @param {object} value
     */
    set option(value) {
        super.option = value;
        this.#option = { ...this.#option, ...value };
        if (this.#option.isMobile !== null && this.#option.isMobile !== undefined) this.IsMobile = this.#option.isMobile;
        if (!this.#option.data) {
            this.#option.data = { save_sign: 0 };
        } else {
            if (Array.isArray(this.#option.data)) {
                if (this.#option.data.length > 0) {
                    this.#option.data = this.#option.data[0];
                } else {
                    this.#option.data = { save_sign: 0 };
                }
            }
        }
        this.#Init();
    }

    /**
     * 设置数据
     * @param {Array} value 
     */
    set data(value) {
        if (!this.#option.view) return;

        let data;
        if (Array.isArray(value)) {
            data = value[0];
        } else {
            data = value;
        }
        if (!data) {
            data = { save_sign: 0 };
        }

        //根据数据明细ID再去查一下视图，用来获取是否设置了数据属性
        if (this.#option.view?.is_show_detail_prop == true && data.resource_detail_id) {
            this.#option.view = PageApi.GetViewInfo(this.#option.view.view_id, this.#option.viewShow.ViewShowId, this.AllowSwitchDomain, data.resource_detail_id);
            this.#Init();
        }

        HtmlRender.Start();
        try {
            this.#option.data = data;
            this.#componentSingleRecord.SetData(JSON.parse(JSON.stringify(data ?? {})));

            let disabled = false;
            if (this.#option.view.is_read_only == "True") {
                disabled = true;
            }
            if (this.#option.view.authority_type == "R") {
                disabled = true;
            }
            if (data && data.is_edit == false) {
                disabled = true;
            } else {
                if (data && data.authority_type == "R") {
                    disabled = true;
                }
            }
            this.disabled = disabled;

            if (this.#option.onDataLoaded) {
                this.#option.onDataLoaded();
            }
        }
        catch (e) {
            console.warn("zlform部件赋值data出错，建议检查传入数据", e);
        }
        finally {
            HtmlRender.End();
        }
        this.#CreateToolbar();//数据变化时，要重新创建工具栏，因为工具栏中的表达式可能会根据数据状态改变
        if (this.#option.onLinkTrigger) {
            this.#option.onLinkTrigger(this.#option.data);
        }
    }

    /**
     * 获取数据
     * @returns {Array}
     */
    get data() {
        const data = this.#componentSingleRecord.GetData();
        //上级关系数据
        if (this.ownerContextObj && this.ownerContextObj.HasParentLink && this.ownerContextObj.HasParentLink()) {
            const linkValue = this.ownerContextObj.GetParentLinkData();
            if (linkValue && Array.isArray(linkValue)) {
                for (let i = 0; i < linkValue.length; i++) {
                    data[linkValue[i].key] = linkValue[i].value;
                }
            }
        }

        for (let key in data) {
            this.#option.data[key] = data[key];
        }
        return this.#option.data;
    }

    /**
     * 获取视图信息
     */
    get ResourceView() {
        return this.#option.view;
    }

    /**
     * 获取当前视图的所有列
     * @returns {Array} 列集合
     */
    get ViewCols() {
        return this.#option.view.view_columns;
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

    /**
     * 设置数据加载完成回调
     *  @param {function} value 回调函数
     */
    set onDataLoaded(value) {
        this.#option.onDataLoaded = value;
    }

    /**
     * 设置组件的禁用状态
     *
     * @param {boolean} value - 是否禁用组件，true 表示禁用，false 表示启用
     */
    set disabled(value) {
        if (!this.#componentSingleRecord) return;
        this.#componentSingleRecord.SetDisabled(value); //设置单击录的只读状态
        this.#CreateToolbar();
    }

    /**
     * 校验所有必填项是否都已经填写
     * @returns true=校验通过，false=校验不通过
     */
    reportValidity() {
        for (let i = 0; i < this.#option.view.view_columns.length; i++) {
            const column = this.#option.view.view_columns[i];
            if (column.column_source !== "选项属性") {  //选项属性不校验
                if (column.show_tag != false) {
                    const findMark = this.recordContainer.querySelector(`.Data[data-id="${column.owner_resource_type_rel_id}"]`);
                    if (findMark) {
                        const check = findMark.CheckValue();
                        if (!check) {
                            return false;
                        }
                    }
                }
            }
        };
        return true;
    }

    /**
     * 获取待保存的数据，调用此方法如果存在文件类型，则会自动上传文件
     * @returns 
     */
    GetSaveData() {
        //处理data节点为空的时候
        if (!this.#option.data) {
            this.#option.data = {};
        }
        //如果存在文件类型，则需要把文件改为修改状态
        const files = this.#option.data["files"];
        if (files && Array.isArray(files)) {
            files.forEach(file => {
                file.SaveSign = 1; //标记文件为修改状态
            });
        }
        let data = this.#componentSingleRecord.GetData();
        const viewColumns = this.#option.view.view_columns;
        for (let key in data) {
            const findColumn = viewColumns.find(m => m.owner_resource_type_rel_id === key);
            if (findColumn) {
                if (findColumn?.data_base_type_id == publicConstVar.数据基类.文件) {
                    const fileValues = data[key];
                    const markClass = new Marks();
                    data[key] = markClass.UpdateFile(this.#option.data[key], fileValues);
                }
            }
        }

        for (let key in data) {
            this.#option.data[key] = data[key];
        }

        if (this.#option.btnPara) {
            if (this.#option.btnPara['a7e0e788-ab12-d7cf-53d1-ae2ab24d2224'] == "c4ed56bd-7d44-d013-a2e9-0730caa4f5e1") {
                if (this.#option.type == "资源明细") {
                    //====新增操作====
                    //上级关系
                    if (this.#option.btnPara['efbaf1b9-b882-b36c-e84e-164276c4aae7']) {
                        this.#option.data[this.#option.btnPara['efbaf1b9-b882-b36c-e84e-164276c4aae7']] = this.#option.btnPara['ac6ada40-3962-6511-b939-55e0c5890c7c'];
                    }

                    //视图ID
                    if (!this.#option.data["resource_view_id"]) this.#option.data["resource_view_id"] = this.#option.btnPara['ec18fefb-2013-d2d7-3651-8124762d350f'];
                    //资源类型ID
                    if (!this.#option.data["resource_type_id"]) this.#option.data["resource_type_id"] = this.#option.btnPara['c86eacf5-26b8-1bc2-c897-0d40ea4ed53d'];
                    //更新状态
                    this.#option.data["save_sign"] = 0;
                    //资源明细ID
                    if (!this.#option.data["resource_detail_id"]) this.#option.data["resource_detail_id"] = uuid();
                    //数据源
                    if (!this.#option.data["source"]) this.#option.data["source"] = "资源类型";
                    //上级关系数据
                    if (this.ownerContextObj.GetParentLinkData) {
                        const linkValue = this.ownerContextObj.GetParentLinkData();
                        if (linkValue && Array.isArray(linkValue)) {
                            for (let i = 0; i < linkValue.length; i++) {
                                if (!this.#option.data[linkValue[i].key]) this.#option.data[linkValue[i].key] = linkValue[i].value;
                            }
                        }
                    }
                } else if (this.#option.type == "资源") {
                    //====新增操作====
                    //模板ID==外部已赋值
                    //data['be60498a-c622-2b97-0b5e-ff7f9944437d'] = this.#option.btnPara['c1b65826-d49d-bbed-352e-c200f69a3650'];
                    //资源类型名称
                    if (!this.#option.data["resource_name"]) this.#option.data["resource_name"] = this.#option.data['801da9e1-4f3f-4d87-ba40-1d81e8a5ae5b'];
                    //资源类型备注
                    if (!this.#option.data["note"]) this.#option.data["note"] = this.#option.data['666a6baa-19f5-4a78-8239-2658aa89d512'];
                    //更新状态
                    this.#option.data["save_sign"] = 0;
                    //资源明细ID
                    if (!this.#option.data["resource_detail_id"]) this.#option.data["resource_detail_id"] = uuid();
                    //关系ID
                    if (this.#option.btnPara['efbaf1b9-b882-b36c-e84e-164276c4aae7']) {
                        this.#option.data["resource_type_rel_id"] = this.#option.btnPara['efbaf1b9-b882-b36c-e84e-164276c4aae7'];
                    }

                    //关系明细ID
                    this.#option.data["rel_resource_detail_id"] = this.#option.btnPara['ac6ada40-3962-6511-b939-55e0c5890c7c'];
                }
            } else {
                if (this.#option.type == "资源明细") {
                    //====修改操作====
                    //关系
                    if (this.#option.btnPara['efbaf1b9-b882-b36c-e84e-164276c4aae7']) {
                        this.#option.data[this.#option.btnPara['efbaf1b9-b882-b36c-e84e-164276c4aae7']] = this.#option.btnPara['ac6ada40-3962-6511-b939-55e0c5890c7c'];
                    }

                    //视图ID
                    if (!this.#option.data["resource_view_id"]) this.#option.data["resource_view_id"] = this.#option.btnPara['ec18fefb-2013-d2d7-3651-8124762d350f'];

                    //更新状态
                    this.#option.data["save_sign"] = 1;
                    //数据源
                    if (!this.#option.data["source"]) this.#option.data["source"] = "资源类型";
                    //上级关系数据
                    if (this.ownerContextObj.GetParentLinkData) {
                        const linkValue = this.ownerContextObj.GetParentLinkData();
                        if (linkValue && Array.isArray(linkValue)) {
                            for (let i = 0; i < linkValue.length; i++) {
                                if (!this.#option.data[linkValue[i].key]) this.#option.data[linkValue[i].key] = linkValue[i].value;
                            }
                        }
                    }
                } else if (this.#option.type == "资源") {
                    //====修改操作====
                    //模板ID==外部已赋值
                    //data['be60498a-c622-2b97-0b5e-ff7f9944437d'] = this.#option.btnPara['c1b65826-d49d-bbed-352e-c200f69a3650'];
                    //资源类型名称
                    if (!this.#option.data["resource_name"]) this.#option.data["resource_name"] = this.#option.data['801da9e1-4f3f-4d87-ba40-1d81e8a5ae5b'];
                    //资源类型备注
                    if (!this.#option.data["note"]) this.#option.data["note"] = this.#option.data['666a6baa-19f5-4a78-8239-2658aa89d512'];
                    //更新状态
                    this.#option.data["save_sign"] = 1;

                    //视图ID
                    if (!this.#option.data["resource_view_id"]) this.#option.data["resource_view_id"] = this.#option.btnPara['ec18fefb-2013-d2d7-3651-8124762d350f'];

                    //关系ID
                    if (this.#option.btnPara['efbaf1b9-b882-b36c-e84e-164276c4aae7']) {
                        this.#option.data["resource_type_rel_id"] = this.#option.btnPara['efbaf1b9-b882-b36c-e84e-164276c4aae7'];
                    }

                    //关系明细ID
                    this.#option.data["rel_resource_detail_id"] = this.#option.btnPara['ac6ada40-3962-6511-b939-55e0c5890c7c'];
                }
            }
        } else {
            if (this.#option.data?.resource_detail_id) {
                //修改
                if (!this.#option.data["resource_view_id"]) this.#option.data["resource_view_id"] = this.#option.view.view_id;
                if (!this.#option.data["save_sign"] && this.#option.data["save_sign"] != 0) this.#option.data["save_sign"] = 1;
                if (!this.#option.data["source"]) this.#option.data["source"] = "资源类型";
            } else {
                //新增
                if (!this.#option.data["resource_view_id"]) this.#option.data["resource_view_id"] = this.#option.view.view_id;
                if (!this.#option.data["resource_type_id"]) this.#option.data["resource_type_id"] = this.#option.view.view_type_id;
                this.#option.data["save_sign"] = 0;
                if (!this.#option.data["resource_detail_id"]) this.#option.data["resource_detail_id"] = uuid();
                if (!this.#option.data["source"]) this.#option.data["source"] = "资源类型";
                //上级关系数据
                if (this.ownerContextObj && this.ownerContextObj.GetParentLinkData) {
                    const linkValue = this.ownerContextObj.GetParentLinkData();
                    if (linkValue && Array.isArray(linkValue)) {
                        for (let i = 0; i < linkValue.length; i++) {
                            if (!this.#option.data[linkValue[i].key]) this.#option.data[linkValue[i].key] = linkValue[i].value;
                        }
                    }
                }
            }
        }
        return this.#option.data;
    }

    GetCurrentData() {
        return this.data;
    }

    /**
     * 获取资源编辑权限
     * @returns {boolean} 返回当前权限状态
     * @description 获取当前对象的权限状态值
     */
    GetPowerState() {
        return this.#option.view.authority_type;
    }

    Dispose() {
        super.Dispose();
        this.#rightClickMenu?.RemoveMenu();
        this.#rightClickMenu = null;
    }

    /**
     * 触发操作
     * @param {object} action 操作对象
     * @param {object} data 数据对象
     * @returns {Promise} Promise对象
     * @description
     *  1. 关闭弹窗
     *  2. 如果有回调函数，回调result
     */
    async TriggerAction(action, data) {
        let result = data["result"];
        if (result === false) {
            return;
        }
        switch (action.OperId) {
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
                        this.data = undefined;
                        break;
                    }
                    case "新增":
                    case "修改": {
                        this.data = data["be81ec5c-225b-4ea3-a976-926c275f66a6"];
                        delete this.#option.data.save_sign;
                        break;
                    }
                }
                break;
            }
        }
    }

    /**
     * 初始化
     */
    #Init() {
        this.innerHTML = '';
        this.container = document.createElement('div');
        this.container.className = 'zl-form-container';

        //底部按钮容器
        this.buttonContainer = document.createElement('div');
        this.buttonContainer.className = 'zl-form-button-container view-table-toolbar-hide';
        this.buttonContent = document.createElement('div');
        this.buttonContent.className = 'zl-form-button-content';
        this.buttonContainer.appendChild(this.buttonContent);

        //如果设置按钮位置是在左上或者右上，则将按钮容器放到form上面
        if ((this.#option.prop.按钮位置 ?? "").indexOf("上") > -1) {
            this.container.appendChild(this.buttonContainer);
        }

        //资源说明部分
        if (this.#option.view && this.#option.view.descProps) {
            this.resourceDescriptionContainer = document.createElement('div');
            this.resourceDescriptionContainer.className = 'zl-form-resource-description-container';
            this.container.appendChild(this.resourceDescriptionContainer);
            this.ShowResourceDescribe(this.resourceDescriptionContainer, this.#option.view);
        }

        //数据展示部分
        this.form = document.createElement("form");
        this.container.appendChild(this.form);
        this.recordContainer = document.createElement('div');
        this.recordContainer.className = `zl-form-record-container${this.#option.isMobile ? " weui-form" : ""}`;
        this.form.appendChild(this.recordContainer);

        //如果设置按钮位置是在左下或者右下，则将按钮容器放到form下面
        if ((this.#option.prop.按钮位置 ?? "").indexOf("上") == -1) {
            this.container.appendChild(this.buttonContainer);
        }

        //将container插入为第一个子元素
        this.appendChild(this.container);
        let diffheight = 0
        if (this.#option.view && this.#option.view.descProps) {
            diffheight = this.resourceDescriptionContainer.clientHeight;
            // 重新计算表格高度
            this.form.setAttribute("style", `--tableheight:${diffheight}px`);
        }
        this.#InitDom();

        //处理单记录条件属性
        let _this = this;
        const marks = this.container.querySelectorAll(".Data");
        for (let mark of marks) {
            mark.addEventListener("change", function (e) {
                const target = e.target;
                const columnId = target.getAttribute("data-id");
                _this.#ChangeDataShow(columnId, target.value);
            })

            mark.addEventListener("valuechange", function (e) {
                const target = e.target;
                const columnId = target.getAttribute("data-id");
                _this.#ChangeDataShow(columnId, target.value);
                //todo:cdan添加，初始部件赋值调用该方法，用以触发选项联动逻辑（5.10）
                //_this.reletionLinkChange.SetOptionFilter(columnId)
            })
        }
    }

    /**
     * 初始化dom
     */
    #InitDom() {
        if (!this.#option.view) return;
        const _this = this;
        let data = {};
        if (Array.isArray(this.#option.data)) {
            data = this.#option.data[0];
        } else {
            data = this.#option.data;
        }
        let disabled = false;
        if (this.#option.view.is_read_only == "True") {
            disabled = true;
        }
        if (this.#option.view.authority_type == "R") {
            disabled = true;
        }
        if (data && data.is_edit == false) {
            disabled = true;
        } else {
            if (data && data.authority_type == "R") {
                disabled = true;
            }
        }
        this.disabled = disabled;


        //处理联动填充
        if (this.reletionLinkChange) {
            this.reletionLinkChange.columns = this.#option.view.view_columns;
        } else {
            this.reletionLinkChange = new ReletionLinkChange({
                container: $(this),
                columns: this.#option.view.view_columns,
                blnKeyEvent: true,  //不响应公共的回车事件，因为表格自己进行了处理
                isLoadedExec: false, // 因为ExecuteChange已经默认执行了，不需要加载时注册统一执行
                component: this
            })
        }

        this.recordContainer.innerHTML = "";
        //todo:(临时处理)2025-05-17处理选项切圈问题，为何this.AllowSwitchDomain的值与this.ownerContextObj.AllowSwitchDomain不一致
        this.#componentSingleRecord = new SingleRecord(JSON.parse(JSON.stringify(data ?? {})), false, this, this.AllowSwitchDomain);
        this.#componentSingleRecord.CreateDomsByColumns(disabled, this.#option.prop.分栏数 ?? 1, this.#option.view, this.recordContainer, this.#option.prop.项目间上下间距, this.#option.customView, this.#option.prop.标签位置, this.#option.prop.是否按属性分组显示, this.#option.isMobile, this.#option.prop.移动端单记录_固定显示列, this.#option.prop.移动端单记录_按组滚动);

        //隐藏有上级的属性
        let nextColumns = this.ViewCols.filter(item => item.column_pid != null);
        for (let col of nextColumns) {
            this.container.querySelector(`.Data[data-id="${col.owner_resource_type_rel_id}"]`).parentElement.parentElement.style.display = "none";
        }

        this.#ChangeDataShow();

        //初始化菜单
        this.#CreateToolbar();

        //新增数据属性的按钮
        if (this.#option.view.is_show_detail_prop == true && !disabled) {
            const addPropertyBtn = document.createElement('div');
            addPropertyBtn.title = "添加明细属性";
            addPropertyBtn.className = 'zl-form-add-property-btn';
            addPropertyBtn.innerHTML = `<svg t="1732176180462" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="4178" width="16" height="16"><path d="M544 213.333V480h266.667v64H544v266.667h-64V544H213.333v-64H480V213.333z" p-id="4179" fill="currentColor"></path></svg>添加明细属性`;
            this.recordContainer.appendChild(addPropertyBtn);
            addPropertyBtn.onclick = function (e) {
                e.stopPropagation();
                _this.#EditDataProperty();
            }

            //修改数据属性的按钮
            const $editBtns = $(this.recordContainer).find(".record-input-edit");
            $editBtns.click(function (e) {
                e.preventDefault();
                const owner_resource_type_rel_id = $(this).parent().parent().attr("data-owner-id");
                if (owner_resource_type_rel_id) {
                    const findColumn = _this.#option.view.view_columns.find(item => item.owner_resource_type_rel_id == owner_resource_type_rel_id);
                    if (findColumn) {
                        _this.#EditDataProperty(findColumn);
                    }
                }
            });

            //删除数据属性的按钮
            const $deleteBtns = $(this.recordContainer).find(".record-input-delete");
            $deleteBtns.click(function (e) {
                e.preventDefault();
                const owner_resource_type_rel_id = $(this).parent().parent().attr("data-owner-id");
                if (owner_resource_type_rel_id) {
                    const findColumn = _this.#option.view.view_columns.find(item => item.owner_resource_type_rel_id == owner_resource_type_rel_id);
                    if (findColumn) {
                        const displayName = findColumn.column_display_name_exp ? Expression.ExecuteViewColumnExpression(findColumn.column_display_name_exp, _this.#option.view, findColumn.owner_resource_type_rel_id) : findColumn.column_display_name
                        layer.confirm(`删除属性会同时删除属性值，确定要删除【${displayName}】属性吗？`, {
                            btn: ['确定', '取消']
                        }, function (index, layero) {
                            layer.close(index);
                            //先删除对应的数据
                            if (_this.#option.data[owner_resource_type_rel_id]) {
                                let saveData = JSON.parse(JSON.stringify(_this.#option.data));
                                saveData[owner_resource_type_rel_id] = "";
                                saveData.save_sign = 1;
                                let result = hrsPost('/api/FormalResourceDetail/SaveResourceDetail', JSON.stringify(saveData), "", {
                                    udsCode: (_this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
                                });
                                if (result.Success == false) {
                                    zlHint.ShowError("删除属性值失败", '/api/FormalResourceDetail/SaveResourceDetail', JSON.stringify(saveData), new Error(result.Msg));
                                    return;
                                };
                            }
                            //再删除属性
                            _this.#DeleteDataProperty(findColumn);
                        });
                    }
                }
            });
        }
    }

    /**
     * 编辑数据属性
     * @param {*} column 不传标识新增，传入标识修改
     */
    #EditDataProperty(column) {
        const _this = this;
        layer.open({
            type: 1,
            moveOut: true,
            title: '属性编辑',
            shade: 0.3,
            area: ['500px'],
            zIndex: 11,
            // btn: ['确定', '取消'],
            content: `<div class="zl-form-add-property-content"></div>`,
            success: function (layero, index) {
                let save_sign = 0;
                if (column) {
                    save_sign = 1;
                }
                let $content = layero.find('.zl-form-add-property-content');
                const addProperty = new DataProperty({
                    type: "resourceProperty",
                    container: $content,
                    view: _this.#option.view,
                    viewShow: _this.#option.viewShow,
                    column: column,
                    component: _this,
                    save_sign: save_sign,
                    data: _this.#option.data,
                    okCallBack: function () {
                        layer.close(index);
                        //重新获取视图，并更新界面
                        let viewInfo = PageApi.GetViewInfo(_this.#option.view.view_id, _this.#option.viewShow.ViewShowId, this.AllowSwitchDomain, _this.#option.data.resource_detail_id);
                        if (viewInfo) {
                            _this.#option.view = viewInfo;
                            _this.#Init();
                        }
                    },
                    cancelCallBack: function () {
                        layer.close(index);
                    }
                });
                addProperty.Init();

                //计算layer的高度与位置，让layer的高度与内容高度相同，且位置居中
                const singleRecordHeight = $content.height();
                const layerContent = layero.find(".layui-layer-content");
                if (layerContent.length > 0) {
                    const height = singleRecordHeight + 20;
                    const oldTop = parseInt(layero.css("top"));
                    if (height > window.innerHeight - 50) {
                        layerContent.css("height", window.innerHeight - 50 + 'px');
                        layero.css("top", "5px");
                    } else {
                        layerContent.css("height", height + 'px');
                        const newTop = oldTop - Math.ceil(height / 2);
                        layero.css("top", newTop + "px");
                    }
                }
            }
        });
    }

    /**
     * 删除数据属性
     * @param {*} column 
     */
    #DeleteDataProperty(column) {
        const _this = this;
        const addProperty = new DataProperty({
            type: "resourceProperty",
            view: this.#option.view,
            column: column,
            component: this,
            save_sign: 2,
            data: this.#option.data,
            okCallBack: function () {
                //重新获取视图，并更新界面
                let viewInfo = PageApi.GetViewInfo(_this.#option.view.view_id, _this.#option.viewShow.ViewShowId, this.AllowSwitchDomain, _this.#option.data.resource_detail_id);
                if (viewInfo) {
                    _this.#option.view = viewInfo;
                    _this.#Init();
                }
            }
        });
        addProperty.DeleteProperty();
    }


    /**
     * 创建工具栏
     */
    #CreateToolbar() {
        if (this.buttonContent) this.buttonContent.innerHTML = "";
        if (this.#option.viewShow) {
            this.buttonContainer.style.display = "flex";
            if ((this.#option.prop.按钮位置 ?? "").indexOf("右") > -1) {  //居右
                this.buttonContainer.style.justifyContent = "flex-end";
            } else if ((this.#option.prop.按钮位置 ?? "").indexOf("左") > -1) { //居左
                this.buttonContainer.style.justifyContent = "flex-start";
            }

            this.#rightClickMenu = new RightClickMenu(this);
            this.#rightClickMenu.Load({
                Opers: this.#option.view.Opers,
                toolBarContainer: $(this.buttonContent), //工具栏容器
                viewReadOnly: this.#option.view.is_read_only, //视图只读
            });
        }
    }

    /**
     * 数据改变时，改变列的显示状态
     * @param {string} columnId - 列ID
     * @param {string} value - 值
     */
    #ChangeDataShow(columnId, value) {
        //当前已经传入属性
        if (columnId) {
            let column = this.View.view_columns.find(item => item.owner_resource_type_rel_id == columnId);
            let relatedColumns = this.View.view_columns.filter(item => item.column_pid == column.column_id);
            for (let relatedColumn of relatedColumns) {
                let relatedEle = this.container.querySelector(`.Data[data-id="${relatedColumn.owner_resource_type_rel_id}"]`);
                if (value === true || value === "true") {
                    relatedEle.parentElement.parentElement.style.display = "block";
                } else {
                    relatedEle.parentElement.parentElement.style.display = "none";
                    //清空值
                    relatedEle.value = "";
                }
            }
            return;
        }
        //没有传入属性对视图所有的进行处理
        let columns = this.View.view_columns.filter(item => item.column_pid != null);
        for (let col of columns) {
            let colEle = this.container.querySelector(`.Data[data-id="${col.owner_resource_type_rel_id}"]`);
            let relatedColumn = this.View.view_columns.find(item => item.column_id == col.column_pid);
            if (relatedColumn) {
                let relatedEle = this.container.querySelector(`.Data[data-id="${relatedColumn.owner_resource_type_rel_id}"]`);
                if (relatedEle != null) {
                    let value = relatedEle.value;
                    if (value === true || value === "true") {
                        colEle.parentElement.parentElement.style.display = "block";
                    } else {
                        colEle.parentElement.parentElement.style.display = "none";
                    }
                }
            }
        }

    }

    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-form', zlForm);
    }
}

//zlHtmlElement.zlCustomRegister('zl-form',
//    zlForm
//)