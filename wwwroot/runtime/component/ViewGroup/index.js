//=====================================
//创 建 人：CQS
//创建时间：2026-01-15 16:04:28
//功能说明：视图组部件
//=====================================
import { ButtonTool } from "/runtime/utils/extendtools.js?v=[import-ver]";
import { DynamicComponent, componentType } from "/runtime/component/baseComponent.js?v=[import-ver]";
import { zlForm } from "/runtime/module/zlform/zlform.js?v=[import-ver]";
import { HrsResource } from "/runtime/utils/hrsresource.js?v=[import-ver]";
export class ViewGroup extends DynamicComponent {
    constructor(options) {
        super(options);
    }
    LinkType = 3;//联动类型 0-不支持，1-双向支持，2-发起，3-接受
    IsGenerateDefName = true;//是否生成默认名称
    static baseDependencies = [
        "/runtime/component/ViewGroup/index.css?v=[import-ver]",
    ];

    static _propertiesDesInfo = [];

    ExtendTools() {
        const _this = this;
        return [
            ...super.ExtendTools(),
            {
                type: ButtonTool,
                caption: "",
                title: "配置属性",
                icon: `<svg t="1735540506723" class="icon" viewBox="0 0 1182 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="5282" width="16" height="16"><path d="M886.793615 0h-591.323944L0 512 295.613897 1024h591.323943L1182.647887 512z m-71.006948 897.754742H368.303474l-223.789671-387.581596 223.789671-387.533522h447.531268l223.741596 387.581597z" p-id="5283" fill="currentColor"></path><path d="M591.227793 512.384601m-162.013145 0a162.013146 162.013146 0 1 0 324.026291 0 162.013146 162.013146 0 1 0-324.026291 0Z" p-id="5284" fill="currentColor"></path></svg>`,
                onClick: () => {
                    _this.#ShowPropertyDialog();
                }
            }
        ];
    }

    /**
     * 设计态选择视图变化
     * @param {*} option 
     */
    PropertyChange(modifyProps, sourceProps) {
        super.PropertyChange(modifyProps, sourceProps);
        this.Render();
    }

    GetLinkFields(isParentLink = false) {
        let fields = super.GetLinkFields(isParentLink) ?? [];
        if (!isParentLink) {
            fields.push({
                field: "resource_detail_id",
                fieldName: "资源明细ID"
            });

            const resTypeId = this.Properties.GetValue("resTypeId") ?? "";
            if (!resTypeId) return [];
            //根据资源去查属性
            const dataIn = {
                "resTypeId": "c13874ed-fa78-b185-7baf-1b7a140c48fc",
                "viewId": "2b7e4ebf-d7ee-4efc-8a39-c3cadec165e7",
                "row": 0,
                "source": "资源类型",
                "matching": [
                    {
                        "relId": "7e4f0c66-2e94-492d-99b9-2fa74e06e00b",
                        "compare": "=",
                        "val": resTypeId
                    }
                ]
            }
            const data = HrsResource.QueryResourceData(dataIn, undefined, this.Properties.GetValue("udsCode")) ?? [];
            data.forEach(item => {
                fields.push({
                    field: item.resource_detail_id,
                    fieldName: item.detail_name
                });
            })
        }
        return fields;
    }

    GetCurrentData() {
        if (this.component) {
            return this.component.GetCurrentData();
        }
    }

    /**
     * 获取资源编辑权限
     * @returns {boolean} 返回当前权限状态
     * @description 获取当前对象的权限状态值
     */
    GetPowerState() {
        if (this.component) {
            return this.component.GetPowerState();
        }
    }

    /**渲染事件（执行html渲染） */
    Render() {
        super.Render();
        if (this.IsDesignMode == true) {
            this.LoadPlaceholder(this.component); //当没有配置展现时，显示一个预设图标
        } else {
            this.#Init();
        }
    }

    /**
     * 获取数据
     * @param {*} data 数据
     */
    LoadData(data) {

    }

    async #Init() {
        this.Container.innerHTML = "";

    }

    /**
     * 展示属性配置弹窗
     */
    #ShowPropertyDialog() {
        const _this = this;
        this.$modalContainer = $(this.Container).find(".modal");
        if (!this.$modalContainer || this.$modalContainer.length == 0) {
            this.$modalContainer = $(`
            <div class="modal fade" tabindex="-1" aria-hidden="true">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="zl-modal-header">
                            配置属性
                        </div>
                        <div class="zl-modal-body">
                            <div class="zl-modal-forms">
                                <div class="zl-overlay">
                                    <div class="zl-qmlist-mark-item">
                                        <label class="zl-modal-label zl-qmlist-mark-label">资源类型</label>
                                        <div class="zl-modal-input resType"></div>
                                    </div>
                                    <div class="zl-qmlist-mark-item">
                                        <label class="zl-modal-label zl-qmlist-mark-label">视图组</label>
                                        <div class="zl-modal-input resView"></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="zl-modal-footer">
                            <button type="button" class="zl-btn zl-modal-save zl-primary">保存</button>
                            <button type="button" class="zl-btn zl-modal-cancel">取消</button>
                        </div>
                    </div>
                </div>
            </div>`);
        }
        this.Container.appendChild(this.$modalContainer[0]);
        this.$modalContainer.modal("show");

        const saveEvent = (e) => {
            const resTypeId = this.$resTypeSelectBoxInstance.option("value");
            const resViewId = this.$resViewSelectBoxInstance.option("value");
            this.Properties.SetValue("resTypeId", resTypeId);
            this.Properties.SetValue("resViewId", resViewId);
            this.Properties.SetValue("udsCode", this.usdCode);
            this.$modalContainer.modal("hide");
        }

        const closeEvent = (e) => {
            this.$modalContainer.modal("hide");
        }

        this.$modalContainer.find(".zl-modal-save").on("click", saveEvent);
        this.$modalContainer.find(".zl-modal-cancel").on("click", closeEvent);

        const resTypeId = this.Properties.GetValue("resTypeId") ?? ""
        //获取资源类型
        let $resTypeEle = this.$modalContainer.find(".resType");
        this.$resTypeSelectBoxInstance = $resTypeEle.dxSelectBox({
            showClearButton: true,
            searchTimeout: 400,//指定在输入最后一个字符之后执行搜索之前的时间延迟（以毫秒为单位）。
            searchEnabled: true,
            noDataText: '',//无数据
            placeholder: "请选择",//输入提示
            opened: false,//默认不展开下拉列表
            displayExpr: 'resource_name',
            valueExpr: 'resource_type_id',
            value: resTypeId,
            dataSource: new DevExpress.data.DataSource({
                store: {
                    type: "array",
                    key: "resource_type_id",
                    data: this.#GetResourceByUdsCodeId(),
                    name: "resource_name",
                }
            }),
            onValueChanged: (data) => {
                const viewData = _this.#GetResourceDetailRelByResTypeIdAndViewId(data.value);
                if (viewData) {
                    _this.$resViewSelectBoxInstance.option("dataSource", viewData);
                }
            }
        }).dxSelectBox("instance");

        const resViewId = this.Properties.GetValue("resViewId") ?? ""
        let $resViewEle = this.$modalContainer.find(".resView");
        this.$resViewSelectBoxInstance = $resViewEle.dxSelectBox({
            showClearButton: true,
            searchTimeout: 400,//指定在输入最后一个字符之后执行搜索之前的时间延迟（以毫秒为单位）。
            searchEnabled: true,
            noDataText: '',//无数据
            placeholder: "请选择",//输入提示
            opened: false,//默认不展开下拉列表
            displayExpr: 'detail_name',
            valueExpr: 'resource_detail_id',
            value: resViewId,
            dataSource: [],
        }).dxSelectBox("instance");

        if (resTypeId) {
            const viewData = _this.#GetResourceDetailRelByResTypeIdAndViewId(resTypeId);
            if (viewData) {
                _this.$resViewSelectBoxInstance.option("dataSource", viewData);
            }
        }
    }

    /**
     * 获取资源类型
     * @returns 
     */
    #GetResourceByUdsCodeId() {
        let udsCodeId = webapi.udsCodeId;
        let result = hrsGet(`/api/FormalResourceType/GetResourceByUdsCodeId?udsCodeId=${udsCodeId}&isLoadCommonData=true`, '');
        if (result.Success == false) {
            zlHint.ShowError("获取资源失败", `/api/FormalResourceType/GetResourceByUdsCodeId?udsCodeId=${udsCodeId}&isLoadCommonData=true`, new Error(result.Msg));
            return;
        } else {
            this.resourceTypeData = result.Data;
            return result.Data;
        };
    }

    /**
     * 根据资源类型获取视图组
     * @returns 
     */
    #GetResourceDetailRelByResTypeIdAndViewId(resTypeId) {
        if (!resTypeId) return;
        const findResType = this.resourceTypeData.find(m => m.resource_type_id === resTypeId);
        if (!findResType) return;
        const udsData = webapi.GetCircleDefinition();
        if (!udsData) return;
        const findUds = udsData.find(m => m.resource_detail_id === findResType.uds_code_id);
        if (!findUds) return;
        this.usdCode = findUds["0fe38cd1-8773-40c6-8106-ef1b897b7e87"];
        const dataIn = {
            resTypeId: "ae23b08a-b251-401f-b868-0b089b1bb46b",
            viewId: "b51f4f74-d42b-424f-b192-f5e35e9f0aa1",
            row: 0,
            source: "资源类型",
            matching: [
                {
                    relId: "8136f982-b3c4-4080-a2ff-a7dca7ad9487",
                    compare: "=",
                    val: resTypeId
                }
            ]
        }
        return HrsResource.QueryResourceData(dataIn, undefined, this.usdCode);
    }

    /**
     * 重构联动
     * @param {*} field 
     * @param {*} value 
     * @param {*} option 
     * @param {*} linkConditionType 
     * @returns 
     */
    async LinkRefresh(field, value, option, linkConditionType) {
        const ViewGroupId = this.Properties.GetValue("resViewId");
        const matchings = [];
        const arrField = field.split(",");
        const arrValue = value.split("&NbSP");
        if (arrField.length !== arrValue.length) {
            throw new Error("获取视图组数据错误，字段和值的数量不一致");
        }
        arrField.forEach((oneField, index) => {
            matchings.push({
                compare: "=",
                relId: oneField,
                val: arrValue[index]
            })
        });
        const dataIn = {
            ViewGroupId: ViewGroupId,
            Matchings: matchings
        }
        let result = hrsPost('/api/FormalResourceDetail/GetResourceDetailAndViewByViewGroup', JSON.stringify(dataIn), '', {
            udsCode: this.Properties.GetValue("udsCode"),
        });
        if (result.Success == false) {
            zlHint.ShowError(`获取视图组明细失败`, `/api/FormalResourceDetail/GetResourceDetailAndViewByViewGroup`, JSON.stringify(dataIn), new Error(result.Msg));
            return;
        };
        this.#BindData(result.Data);
    }

    /**
     * 展示数据
     * @param {*} data 
     */
    #BindData(data) {
        this.Container.innerHTML = "";
        this.component = document.createElement('zl-form');
        this.Container.appendChild(this.component);
        this.component.ownerContextObj = this;
        if (data.View) {
            const ViewShows = data.View.ViewShows;
            if (ViewShows.length > 0) {
                const findShow = ViewShows.find(m => m.ViewShowType === "zl-form");
                if (findShow) {
                    const prop = findShow.Prop;
                    const option = {
                        view: data.View,
                        viewShow: findShow,    //展现
                        prop: prop,    //展现属性
                        data: data.Data,
                        isMobile: this.Owner?._pageInfo?.ismobile, //是否是移动端表单, 
                    }
                    this.component.option = option;
                }
            }
        }
    }
}