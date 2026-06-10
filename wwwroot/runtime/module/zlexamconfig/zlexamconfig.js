import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsElement } from "/runtime/module/elementBase.js?v=[import-ver]";

export class zlExamconfig extends zlHrsElement {

    constructor() {
        super();
    }

    contianer = null;

    eles = {
        resTypEle: null,
        resViewEle: null,
        resDisplayEle: null
    }

    instances = {
        resTypeEleInstance: null,
        resViewEleInstance: null,
        resDisplayEleInstance: null,
    }

    /**dx选项默认配置 */
    dxDefaultConfig = {
        showClearButton: true,
        displayExpr: 'name',
        valueExpr: 'id',
        searchTimeout: 400,//指定在输入最后一个字符之后执行搜索之前的时间延迟（以毫秒为单位）。
        searchEnabled: true,
        noDataText: '',//无数据
        placeholder: "请选择",//输入提示
        opened: false,//默认不展开下拉列表
        value: "",
        dataSource: [],
        onValueChanged(data) {

        }
    }
    connectedCallback() {
        let _this = this;
        this.contianer = $(`<div class="modal fade" tabindex="-1" aria-hidden="true">
                        <div class="modal-dialog">
                            <div class="modal-content">
                                <div class="zl-modal-header">
                                    考试专用部件配置
                                </div>
                                <div class="zl-modal-body">
                                    <div class="zl-modal-forms">
                                        <div class="zl-overlay">
                                            <div class="zl-qmlist-mark-item">
                                                <label class="zl-modal-label zl-qmlist-mark-label">考试定义</label>
                                                <div class="zl-modal-input resType"></div>
                                            </div>
                                            <div class="zl-qmlist-mark-item">
                                                <label class="zl-modal-label zl-qmlist-mark-label">考试定义视图</label>
                                                <div class="zl-modal-input resView"></div>
                                            </div>
                                            <div class="zl-qmlist-mark-item">
                                                <label class="zl-modal-label zl-qmlist-mark-label">试题</label>
                                                <div class="zl-modal-input viewDisplay"></div>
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
        this.eles.resTypEle = this.contianer.find('.resType');
        this.eles.resViewEle = this.contianer.find('.resView');
        this.eles.resDisplayEle = this.contianer.find('.viewDisplay');

        this.#LoadResType();
        this.#LoadResTypeView();

        const saveEvent = (e) => {
            this.onSave(this.value);
            this.Close();
        }

        const closeEvent = (e) => {
            this.onClose();
            this.Close();
        }

        this.contianer.find(".zl-modal-save").on("click", saveEvent);
        this.contianer.find(".zl-modal-cancel").on("click", closeEvent);

        this.contianer.on("hide.bs.modal", (e) => {
            this.remove();
        })

        $(this).append(this.contianer);


    }

    onSave(obj) { };

    onClose() { };

    set value(obj) {
        let { examSetId, examSetViewId, questionsSettingId } = obj;
        this.instances.resTypeEleInstance.option("value", examSetId);
        this.instances.resViewEleInstance.option("value", examSetViewId);
        this.instances.resDisplayEleInstance.option("value", questionsSettingId);
    }

    get value() {
        return {
            examSetId: this.instances.resTypeEleInstance.option("value"),
            examSetViewId: this.instances.resViewEleInstance.option("value"),
            questionsSettingId: this.instances.resDisplayEleInstance.option("value")
        }
    }

    Open() {
        this.contianer.modal("show");
    }

    Close() {
        this.contianer.modal("hide");
    }

    remove() {
        super.remove();
    }

    #GetResourceByUdsCodeId(udsCodeId) {
        return hrsGet(`/api/FormalResourceType/GetResourceByUdsCodeId?udsCodeId=${udsCodeId}&isLoadCommonData=true`, '', {
            udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
        });
    }

    #GetResViewsByResTypeId(resTypeId) {
        if (!resTypeId) return { Success: true, Data: [] };
        return hrsGet('/api/FormalResourceView/GetResViewsByResTypeId?resTypeId=' + resTypeId, '', {
            udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
        });
    }

    #GetResourceViewDataForSetUp(viewId) {
        if (!viewId) return { Success: true, Data: [] }
        return hrsGet(`/api/FormalResourceView/GetResourceViewDataForSetUp?resViewId=${viewId}&source=%E8%B5%84%E6%BA%90%E7%B1%BB%E5%9E%8B`, '', {
            udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
        });
    }

    /**加载初始化资源类型选项 */
    #LoadResType() {
        let udsCodeId = webapi.udsCodeId;
        let _this = this;
        let { Data, Success } = _this.#GetResourceByUdsCodeId(udsCodeId);
        if (!Success) throw new Error("获取资源类型出错");
        _this.instances.resTypeEleInstance = $(_this.eles.resTypEle).dxSelectBox({
            ..._this.dxDefaultConfig,
            displayExpr: 'resource_name',
            valueExpr: 'resource_type_id',
            dataSource: new DevExpress.data.DataSource({
                store: {
                    type: "array",
                    key: "resource_type_id",
                    data: Data,
                    name: "resource_name",
                }
            }),
            onValueChanged: (data) => {
                let { Data, Success } = _this.#GetResViewsByResTypeId(data.value);
                if (!Success) throw new Error("获取资源类型视图出错");
                _this.instances.resViewEleInstance.option("dataSource", Data);
            }
        }).dxSelectBox("instance");

        _this.instances.resDisplayEleInstance = $(_this.eles.resDisplayEle).dxSelectBox({
            ..._this.dxDefaultConfig,
            displayExpr: 'resource_name',
            valueExpr: 'resource_type_id',
            dataSource: new DevExpress.data.DataSource({
                store: {
                    type: "array",
                    key: "resource_type_id",
                    data: Data,
                    name: "resource_name",
                }
            }),
        }).dxSelectBox("instance");
    }

    /**加载初始化资源视图选项 */
    #LoadResTypeView() {
        let _this = this;
        _this.instances.resViewEleInstance = $(_this.eles.resViewEle).dxSelectBox({
            ..._this.dxDefaultConfig,
            displayExpr: 'view_name',
            valueExpr: 'view_id',
            dataSource: []
        }).dxSelectBox("instance");
    }

    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-examconfig', zlExamconfig);
    }
}

//zlHtmlElement.zlCustomRegister("zl-examconfig",
//    zlExamconfig
//)