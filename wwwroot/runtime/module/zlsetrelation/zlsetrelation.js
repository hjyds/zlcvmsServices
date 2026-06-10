import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsElement } from "/runtime/module/elementBase.js?v=[import-ver]";

export class zlSetRelation extends zlHrsElement {
    constructor() {
        super();
    }

    contianer = null;

    eles = {
        relation: null,
        relationName: null
    }

    instances = {
        relationInstance: null,
    }

    #events = {
        /**
         * 获取系统下资源类型
         * @returns
         */
        getResourceType: () => {
            let ret = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify(
                {
                    "viewId": "ebdedbe5-5913-4f2b-9c3e-34f56ae52bcf",
                    "isOr": false,
                    "matching": [
                        {
                            "compare": "=",
                            "relId": "2cf911b3-5613-4b6b-a2a1-e0b6d7576c71",
                            "val": webapi.sysId
                        }
                    ],
                    "source": "资源类型"
                }
            ), "", {
                udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
            });
            return ret.Data;
        },
        /**
         * 获取关联的资源类型
         * @param {any} resource_type_id
         * @returns
         */
        getBeResourceType: (resource_type_id) => {
            let ret = hrsGet(`/api/FormalResourceType/GetResourceTypeRelByResTypeId?resTypeId=${resource_type_id}`, "", {
                udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
            });
            return ret.Data;
        }
    }

    /**dx选项默认配置 */
    dxDefaultConfig = {
        showClearButton: true,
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
        this.contianer = $(`
                    <div class="modal fade" tabindex="-1" aria-hidden="true">
                        <div class="modal-dialog">
                            <div class="modal-content">
                                <div class="zl-modal-header">
                                    资源类型
                                </div>
                                <div class="zl-modal-body">
                                    <div class="zl-qmlist-mark-item">
                                        <div class="zl-modal-label relationName">
                                            资源类型
                                        </div>
                                        <div class="zl-modal-input relation"></div>
                                    </div>
                                </div>
                                <div class="zl-modal-footer">
                                    <button type="button" class="zl-btn zl-modal-save zl-primary">保存</button>
                                    <button type="button" class="zl-btn zl-modal-cancel">取消</button>
                                </div>
                            </div>
                        </div>
                    </div>`);
        this.eles.relation = this.contianer.find('.relation');
        this.eles.relationName = this.contianer.find('.relationName');

        const saveEvent = (e) => {
            this.onSave(this.value);
            closeEvent(e);
        }

        const closeEvent = (e) => {
            this.onClose();
            this.Close();
        }

        this.contianer.find(".zl-modal-save").on("click", saveEvent);
        this.contianer.find(".zl-modal-cancel").on("click", closeEvent);

        $(this).append(this.contianer);
    }

    Init({ type, Id }) {
        let config = null;
        if (type === 1) {
            // 资源类型
            config = {
                displayExpr: '801da9e1-4f3f-4d87-ba40-1d81e8a5ae5b',
                valueExpr: 'resource_detail_id',
                dataSource: this.#events.getResourceType()
            }
            this.eles.relationName.text("资源类型");
        } else if (type === 2) {
            let data = this.#events.getBeResourceType(Id);
            data = data.map((a) => {
                let isNextRelation = a.rel_resource_type_or_other_id === Id;
                let key = isNextRelation ? a.resource_type_or_other_id : a.rel_resource_type_or_other_id;
                let name = isNextRelation ? a.resource_type_or_other_name : a.rel_resource_type_or_other_name
                return {
                    key,
                    name,
                    rel_name: a.rel_name
                }
            })
            // 被关联资源类型
            config = {
                displayExpr: "name",
                valueExpr: "key",
                dataSource: data
            }
            this.eles.relationName.text("关联资源类型");
        }
        this.Open();
        let dxConf = {
            ...this.dxDefaultConfig, ...config
        }
        this.instances.relationInstance = $(this.eles.relation).dxSelectBox(dxConf).dxSelectBox("instance");
    }

    Open() {
        this.contianer.modal("show");
    }

    Close() {
        this.contianer.modal("hide");
        this.remove();
    }

    remove() {
        super.remove();
    }

    onSave(obj) { };

    onClose() { };

    get value() {
        let _this = this;
        return {
            resource_type_id: _this.instances.relationInstance.option("value"),
            resource_type_name: _this.instances.relationInstance.option("text"),
            resource_rel_type_name: _this.instances.relationInstance.option("selectedItem")["rel_name"]
        }
    }

    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-setrelation', zlSetRelation);
    }

}

//zlHtmlElement.zlCustomRegister("zl-setrelation",
//    zlSetRelation
//)