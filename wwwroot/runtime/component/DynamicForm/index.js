//=====================================
//创 建 人：tyl
//创建时间：2026-01-22
//功能说明：动态表单部件
//=====================================
import { ButtonTool } from "/runtime/utils/extendtools.js?v=[import-ver]";
import { DynamicComponent } from "/runtime/component/baseComponent.js?v=[import-ver]";
import { zlDataElement, ElementFactory } from "/runtime/module/elementBase.js?v=[import-ver]";

export class DynamicForm extends DynamicComponent {
    constructor(options) {
        super(options);
    }

    LinkType = 3; //联动类型 0-不支持，1-双向支持，2-发起，3-接受
    IsGenerateDefName = true; //是否生成默认名称

    static baseDependencies = [
        "/runtime/component/DynamicForm/index.css?v=[import-ver]",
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

    GetCurrentData() {
        if (this.component) {
            return this.component.GetCurrentData();
        }
    }

    /**
     * 获取资源编辑权限
     * @returns {boolean} 返回当前权限状态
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
     * @param {*} ret 数据
     */
    async LoadData(ret) {
        let { struct: view, data } = ret;
        if (!view || !data) {
            return;
        }
        let viewShow = view.ViewShows[0];
        if (!viewShow) return;
        await ElementFactory.LoadCustomElement([viewShow.ViewShowType]);
        this.component = document.createElement(viewShow.ViewShowType);
        this.Container.appendChild(this.component);
        this.component.ownerContextObj = this;
        const option = {
            view: view,
            viewShow: viewShow,
            prop: viewShow.Prop,
            useAsComponent: false,   //是否以部件形式使用，作为部件使用时，不显示新增列按钮，不能粘贴数据的列表
            onSelectDataChanged: null,
            onLinkTrigger: this.onLinkTrigger,
            onDataLoaded: this.onDataLoaded,
            data: data,
            showName: "",
            showAllBtn: "",//作为部件使用时，显示“全部查看”按钮
            showToolBtn: "",//是否显示自定义操作
            isMobile: this.Owner?._pageInfo?.ismobile, //是否是移动端表单
        }

        this.component.option = option;
    }

    async #Init() {
        this.Container.innerHTML = "";
    }

    async onLinkTrigger() {

    }

    async onDataLoaded() {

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
                            配置表单服务
                        </div>
                        <div class="zl-modal-body">
                            <div class="zl-modal-forms">
                                <div class="zl-overlay">
                                    <div class="zl-qmlist-mark-item">
                                        <label class="zl-modal-label zl-qmlist-mark-label">表单服务</label>
                                        <div class="zl-modal-input formService"></div>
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
            const formServiceId = this.$formServiceSelectBoxInstance.option("value");
            const formServiceDetail = this.$formServiceSelectBoxInstance.option("selectedItem");
            this.Properties.SetValue("formServiceId", formServiceId);
            this.Properties.SetValue("formServiceDetail", formServiceDetail);
            this.$modalContainer.modal("hide");
        }

        const closeEvent = (e) => {
            this.$modalContainer.modal("hide");
        }

        this.$modalContainer.find(".zl-modal-save").on("click", saveEvent);
        this.$modalContainer.find(".zl-modal-cancel").on("click", closeEvent);

        const formServiceId = this.Properties.GetValue("formServiceId") ?? "";

        // 获取表单服务列表
        let $formServiceEle = this.$modalContainer.find(".formService");
        this.$formServiceSelectBoxInstance = $formServiceEle.dxSelectBox({
            showClearButton: true,
            searchTimeout: 400,
            searchEnabled: true,
            noDataText: '',
            placeholder: "请选择表单服务",
            opened: false,
            displayExpr: 'ServiceName',
            valueExpr: 'ServiceId',
            value: formServiceId,
            dataSource: new DevExpress.data.DataSource({
                store: {
                    type: "array",
                    key: "ServiceId",
                    data: this.#GetFormServiceList(),
                    name: "ServiceName",
                }
            }),
        }).dxSelectBox("instance");
    }

    /**
     * 获取表单服务列表
     * @returns {Array} 表单服务列表
     */
    #GetFormServiceList() {
        const retData = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify({
            "resTypeId": "c873a893-6f7f-4778-a1da-09371f6dcb61",
            "viewId": "90eb64a6-a5f2-41e5-b9d0-34c3f5886d3a",
            "row": 0,
            "source": "资源类型",
            "matching": []
        }), '');
        if (!retData.Success) {
            return [];
        }
        return $.map(retData.Data, (item) => {
            return {
                ServiceId: item.resource_detail_id,
                ServiceName: item.detail_name,
                Detail: item
            }
        });
    }

    /**
     * 获取服务参数
     * @param {any} serviceId
     */
    #GetFormServiceParas(serviceId) {
        const retData = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify({
            "resTypeId": "b04c1bac-f2c0-4772-a6b6-5576b69910bb",
            "viewId": "e1d5a4e0-bb00-4b79-b693-d00f24ab4619",
            "row": 0,
            "source": "资源类型",
            "matching": [
                {
                    "relId": "bec3ee3b-c311-4312-87de-96ad062f30d1",
                    "compare": "=",
                    "val": serviceId
                }
            ]
        }), '');
        if (!retData.Success) {
            return [];
        }
        return $.map(retData.Data, (item) => {
            return {
                ParaId: item.detail_name,
                ParaName: item.detail_name,
                Detail: item
            }
        });
    }

    /**
     * 根据UdsCode获取WebApi
     * @param {any} udsCode
     * @returns
     */
    #GetUrlByUdsCode(udsCode) {
        let ret = zlGet(`/api/FormalResourceDetail/GetUdsAgentInfo?udsCode=${udsCode}`, "");
        if (!ret.Success) {
            console.error("根据UdsCode获取WebApi地址失败:" + ret.Msg);
            return "";
        }
        return ret.Data["BaseUrl"];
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
        const formServiceId = this.Properties.GetValue("formServiceId");
        const formServiceDetail = this.Properties.GetValue("formServiceDetail");
        const { Detail: detail } = formServiceDetail;
        const udsCode = detail["9ed2e713-a535-4da4-94b3-2225b7cd9e96"];
        const apiUrl = this.#GetUrlByUdsCode(udsCode); // 接口地址
        const action = detail["a3169452-2d08-4579-ac80-f4ff85ff5216"];
        const method = (detail["44d91136-0bb7-4e50-a984-4c26aed1bd59"]).toUpperCase(); // 请求类型
        const headerRaw = detail["2e87b732-6eb0-4c79-a3df-fe082f0240fd"]; // 请求头JSON

        if (!apiUrl) {
            console.error("接口地址(apiUrl)为空");
            return;
        }
        if (!method) {
            console.error("接口请求类型为空");
            return;
        }
        let queryParams = {};
        let dataMatch = this.GetDataMatch(field, value);
        dataMatch.forEach(dm => {
            queryParams[dm.relId] = dm.val;
        });
        let headers = {
            "Content-Type": "application/json"
        };
        try {
            if (headerRaw) {
                const customHeaders = JSON.parse(headerRaw);
                headers = { ...headers, ...customHeaders };
            }
        } catch (e) {
            console.error("解析请求头 JSON 失败", e);
        }

        try {
            let responseData;
            let url = "";
            if (action.startsWith("/")) {
                url = `${apiUrl}${action}`;
            } else {
                url = `${apiUrl}/${action}`;
            }
            if (method === "GET") {
                // 构建带参数的 URL
                const urlObj = new URL(url, window.location.origin);
                Object.keys(queryParams).forEach(key => urlObj.searchParams.append(key, queryParams[key]));

                const response = await fetch(urlObj.toString(), {
                    method: "GET",
                    headers: headers
                });
                responseData = await response.json();
            } else {
                const response = await fetch(url, {
                    method: "POST",
                    headers: headers,
                    body: JSON.stringify(queryParams)
                });
                responseData = await response.json();
            }
            if (responseData) {
                this.LoadData(responseData);
            }
        } catch (error) {
            console.error("动态表单联动接口调用失败:", error);
        }
    }

    //获取数据匹配条件
    GetDataMatch(field, value) {
        let match = [];
        //分解入参值，并保存
        if (value) {
            let fields = field.split(",");
            let values = ((value !== null && value !== undefined) ? String(value).split("&NbSP") : ''.split('&NbSP'));

            if (fields.length == values.length) {
                for (var i = 0; i < fields.length; i++) {
                    match.push({
                        "relId": fields[i],
                        "compare": "=",
                        "val": values[i]
                    })
                }
            }
        }

        return match;
    }

    /**
     * 重构联动字段
     * @param {any} isParentLink
     * @returns
     */
    GetLinkFields(isParentLink = false) {
        let fields = super.GetLinkFields(isParentLink) ?? [];
        let fieldDatas = this.#GetFormServiceParas(this.Properties.GetValue("formServiceId"));
        fieldDatas.forEach(fd => {
            fields.push({
                field: fd.ParaId,
                fieldName: fd.ParaName,
            });
        });
        return fields;
    }

}
