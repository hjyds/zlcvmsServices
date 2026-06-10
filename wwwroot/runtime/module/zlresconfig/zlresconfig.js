import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsElement } from "/runtime/module/elementBase.js?v=[import-ver]";

export class zlResconfig extends zlHrsElement {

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

    opts = {};


    set mobile(val) {
        this.opts.isMobile = val;
    }

    get mobile() {
        return this.opts.isMobile;
    }

    /**当前资源类型行 */
    #currentResTypeRow = null;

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
                                    展现配置
                                </div>
                                <div class="zl-modal-body">
                                    <div class="zl-modal-forms">
                                        <div class="zl-overlay">
                                            <div class="zl-qmlist-mark-item" id="resType">
                                                <label class="zl-modal-label zl-qmlist-mark-label">资源类型</label>
                                                <div class="zl-modal-input resType"></div>
                                            </div>
                                            <div class="zl-qmlist-mark-item" id ="resView">
                                                <label class="zl-modal-label zl-qmlist-mark-label">资源视图</label>
                                                <div class="zl-modal-input resView"></div>
                                            </div>
                                            <div class="zl-qmlist-mark-item" id="resDisplay">
                                                <label class="zl-modal-label zl-qmlist-mark-label">视图展现</label>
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
        this.#LoadResDisplay();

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
        let { resTypeId, resViewId, resDisplayId } = obj;
        this.instances.resTypeEleInstance.option("value", resTypeId);
        this.instances.resViewEleInstance.option("value", resViewId);
        this.instances.resDisplayEleInstance.option("value", resDisplayId);
    }

    get value() {
        return {
            resTypeId: this.instances.resTypeEleInstance.option("value"),
            resTypeName: this.instances.resTypeEleInstance.option("text"),
            resViewId: this.instances.resViewEleInstance.option("value"),
            resViewName: this.instances.resViewEleInstance.option("text"),
            resDisplayId: this.instances.resDisplayEleInstance.option("value"),
            resUdsCodeId: this.#currentResTypeRow?.uds_code_id ?? "",
            displayType: this.instances.resDisplayEleInstance.option("text"),
            isSystemResource: this.instances.resTypeEleInstance.option('selectedItem').is_sys_res === true ? true : false,
            noAutoLoadData: (this.instances.resDisplayEleInstance.option("selectedItem")?.Prop?.数据不加载) ?? false,//不载入初始数据
        }
    }

    Open(opts) {
        this.opts = opts ?? {
            useDisplaySetting:false,
        }

        if (this.opts.useDisplaySetting === false) {
            this.contianer.find("#resDisplay")[0].style.display = "none";
        }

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

    #GetResViewsByResTypeId(resTypeId, isMobile, udsCodeId) {
        udsCodeId = udsCodeId ?? "";
        if (!resTypeId) return { Success: true, Data: [] };
        let url = `/api/FormalResourceView/GetResViewsByResTypeId?resTypeId=${resTypeId}`;
        if (isMobile) {
            url += `&isMobile=true`;
        }
        return hrsGet(url, '', {
            udsCode: webapi.calcUdsCode({
                useUdsCodeId: udsCodeId,
                isSwitchCircle: this.AllowSwitchDomain
            })
        });
    }

    #GetResourceViewDataForSetUp(viewId, udsCodeId) {
        udsCodeId = udsCodeId ?? "";
        if (!viewId) return { Success: true, Data: [] }
        return hrsGet(`/api/FormalResourceView/GetResourceViewDataForSetUp?resViewId=${viewId}&source=%E8%B5%84%E6%BA%90%E7%B1%BB%E5%9E%8B`, '', {
            udsCode: webapi.calcUdsCode({
                useUdsCodeId: udsCodeId,
                isSwitchCircle: this.AllowSwitchDomain
            })
        });
    }

    /**加载初始化资源类型选项 */
    #LoadResType() {
        let udsCodeId = webapi.udsCodeId;
        let _this = this;
        
        let { Data: sysData, Success, Msg } = _this.#GetResourceByUdsCodeId(udsCodeId);
        if (!Success) throw new Error("获取资源类型出错，" + Msg);
        
        _this.instances.resTypeEleInstance = $(_this.eles.resTypEle).dxSelectBox({
            ..._this.dxDefaultConfig,
            displayExpr: 'resource_name',
            valueExpr: 'resource_type_id',
            dataSource: new DevExpress.data.DataSource({
                store: {
                    type: "array",
                    key: "resource_type_id",
                    data: sysData,
                    name: "resource_name",
                }
            }),
            onValueChanged: (data) => {
                _this.#currentResTypeRow = sysData.find(m => m.resource_type_id === data.value);
                if (!_this.#currentResTypeRow) {
                    _this.instances.resViewEleInstance.option("dataSource", []);
                    _this.instances.resDisplayEleInstance.option("dataSource", []);
                    return;
                }
                let { Data, Success, Msg } = (_this.opts.onCustomViewSetting) ? _this.opts.onCustomViewSetting(_this.#currentResTypeRow.resource_type_id, _this.mobile, _this.#currentResTypeRow.uds_code_id): _this.#GetResViewsByResTypeId(_this.#currentResTypeRow.resource_type_id, _this.mobile, _this.#currentResTypeRow.uds_code_id);
                if (!Success) throw new Error("获取资源类型视图出错，" + Msg);
                _this.instances.resViewEleInstance.option("dataSource", Data);
                if (Data.length <= 0) {
                    _this.instances.resViewEleInstance.option("placeholder", "无可选视图");
                    _this.instances.resDisplayEleInstance.option("placeholder", "无可选展现");
                }
                else {
                    _this.instances.resViewEleInstance.option("placeholder", "请选择");
                    _this.instances.resDisplayEleInstance.option("placeholder", "请选择");
                }

                _this.instances.resDisplayEleInstance.option("dataSource", []);
            }
        }).dxSelectBox("instance");
    }

    /**加载初始化资源视图选项 */
    #LoadResTypeView() {
        let _this = this;
        _this.instances.resViewEleInstance = $(_this.eles.resViewEle).dxSelectBox({
            ..._this.dxDefaultConfig,
            displayExpr: 'view_name',
            valueExpr: 'view_id',
            dataSource: [],
            onValueChanged(data) {
                if (!_this.#currentResTypeRow) {
                    _this.instances.resDisplayEleInstance.option('dataSource', []);
                    return;
                }

                if (_this.opts.useDisplaySetting === false) return;

                let { Data, Success, Msg } = _this.#GetResourceViewDataForSetUp(data.value, _this.#currentResTypeRow.uds_code_id);
                if (!Success) throw new Error("获取资源类型视图详情出错，" + Msg);
                let { ViewShows } = Data;
                if (!Array.isArray(ViewShows)) {
                    ViewShows = []
                }
                _this.instances.resDisplayEleInstance.option('dataSource', ViewShows);
                if (ViewShows.length <= 0) {
                    _this.instances.resDisplayEleInstance.option("placeholder", "无可选展现");
                }
                else {
                    _this.instances.resDisplayEleInstance.option("placeholder", "请选择");
                }
            }
        }).dxSelectBox("instance");
    }

    /**加载初始化视图展现选项 */
    #LoadResDisplay() {
        let _this = this;
        _this.instances.resDisplayEleInstance = $(_this.eles.resDisplayEle).dxSelectBox({
            ..._this.dxDefaultConfig,
            displayExpr: 'ViewShowName',
            valueExpr: 'ViewShowId',
            dataSource: []
        }).dxSelectBox("instance");
    }

    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-resconfig', zlResconfig);
    }
}

//zlHtmlElement.zlCustomRegister("zl-resconfig",
//    zlResconfig
//)