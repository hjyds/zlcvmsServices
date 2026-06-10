
import { Startup } from "/runtime/utils/programhelper.js?v=[import-ver]"

import { PlatformHelper } from "/runtime/platform/platform.js?v=[import-ver]";

//页面特有的引用
import { ElementFactory } from "/runtime/module/elementBase.js?v=[import-ver]";

export class DatapermissionPage extends Startup {
    static _instance;
    #zlHeader;

    static {
        if (!DatapermissionPage._instance) {
            DatapermissionPage._instance = new DatapermissionPage();
        }

        DatapermissionPage._instance.Start();
    }

    /**
     * 获取资源列表
     * @returns
     */
    GetOrgFuncResourceList() {
        let ret = hrsGet('/api/FormalResourceDetail/GetOrgFuncResourceList', '');
        if (!ret.Success) {
            zlHint.ShowError("获取资源列表失败", new Error(ret.Msg));
            return [];
        }
        return ret.Data;
    }

    async LoadCustomElement() {
        let modules = [
            "zl-header",
            "zl-rightpage"
        ];

        //加载页面必须的元素
        await ElementFactory.LoadCustomElement(modules);
    }

    Start() {
        super.Start();
        let _this = this;
        window.onload = async function () {
            await _this.LoadCustomElement();
            //获取头部对象
            _this.#zlHeader = document.getElementById("header");


            let regButtons = [];
            regButtons.push({
                key: "zlAiChat",
                type: "ButtonTool",
                class: "header-tools-notice",
                title: "中联智能AI",
                icon: `<svg t="1766111537450" class="icon" viewBox="0 0 1042 1024" version="1.1" xmlns=" http://www.w3.org/2000/svg " p-id="29951" width="18" height="18"><path d="M343.771 875.886h-179.2V694.857c0-1.828-1.828-1.828-3.657-1.828H87.771c-1.828 0-3.657 1.828-3.657 1.828v219.429c0 21.943 18.286 38.4 40.229 38.4H343.77c1.829 0 3.658-1.829 3.658-1.829v-73.143s-1.829-1.828-3.658-1.828zM928.914 71.314H709.486c-1.829 0-3.657 1.829-3.657 1.829v73.143c0 1.828 1.828 1.828 3.657 1.828h179.2v181.029c0 1.828 1.828 1.828 3.657 1.828h73.143c1.828 0 3.657-1.828 3.657-1.828V109.714c0-20.114-18.286-38.4-40.229-38.4z m36.572 621.715h-73.143c-1.829 0-3.657 1.828-3.657 1.828v181.029h-179.2c-1.829 0-3.657 1.828-3.657 1.828v73.143c0 1.829 1.828 1.829 3.657 1.829h219.428c21.943 0 40.229-18.286 40.229-38.4V694.857s-1.829-1.828-3.657-1.828zM87.77 332.8h73.143c1.829 0 3.657-1.829 3.657-1.829V149.943h179.2c1.829 0 3.658-1.829 3.658-1.829V74.971c0-1.828-1.829-1.828-3.658-1.828H124.343c-21.943 0-40.229 18.286-40.229 38.4V330.97c1.829 0 1.829 1.829 3.657 1.829z m394.972-42.057H378.514c-1.828 0-1.828 0-1.828 1.828l-140.8 440.686v1.829l1.828 1.828h89.6c1.829 0 1.829 0 1.829-1.828l31.086-111.543H497.37l31.086 111.543c0 1.828 1.829 1.828 1.829 1.828h93.257s1.828 0 1.828-1.828v-1.829l-140.8-440.686c0-1.828-1.828-1.828-1.828-1.828z m-54.857 74.971c5.485 18.286 9.143 36.572 14.628 54.857 7.315 27.429 14.629 56.686 21.943 84.115l12.8 43.885h-96.914l12.8-43.885c10.971-43.886 23.771-93.257 34.743-138.972zM766.17 733.257V292.571c0-1.828-1.828-1.828-3.657-1.828h-87.771c-1.829 0-3.657 1.828-3.657 1.828v440.686c0 1.829 1.828 1.829 3.657 1.829h87.771c1.829 0 3.657 0 3.657-1.829z" p-id="29952" fill="currentColor"></path></svg>
                        <span class="header-tools-notice-num"></span>`,
                onClick: function () {
                    const url = `/aiserarch?AllSystem=true`;
                    window.open(url, '_blank');
                }
            });

            _this.#zlHeader?.RegExtTool(regButtons);
            window.resTypes = _this.GetOrgFuncResourceList();
            // 渲染手风琴
            _this.RenderAccordion(window.resTypes);
        }
    }

    /**
     * 渲染手风琴结构
     * @param {Array} data - 资源列表数据
     */
    RenderAccordion(data) {
        // 按圈名称分组
        const groupedData = this.GroupByUdsCode(data);

        // 获取容器
        const container = document.getElementById('accordionContainer');
        if (!container) {
            console.error('未找到 accordionContainer 容器');
            return;
        }

        // 清空容器
        container.innerHTML = '';

        // 遍历分组，生成手风琴
        let index = 0;
        for (const [udsCodeName, resources] of Object.entries(groupedData)) {
            const cardId = `collapse${index}`;
            const headingId = `heading${index}`;

            // 创建手风琴项
            const cardHtml = `
                <div class="card">
                    <div class="card-header" id="${headingId}">
                        <button class="btn btn-link" type="button" data-toggle="collapse" 
                                data-target="#${cardId}" aria-expanded="${index === 0}" 
                                aria-controls="${cardId}">
                            ${udsCodeName}
                        </button>
                    </div>
                    <div id="${cardId}" class="collapse ${index === 0 ? 'show' : ''}" 
                         aria-labelledby="${headingId}" data-parent="#accordionContainer">
                        <div class="card-body">
                            ${this.RenderResourceItems(resources)}
                        </div>
                    </div>
                </div>
            `;

            container.innerHTML += cardHtml;
            index++;
        }

        // 绑定资源项点击事件
        this.BindResourceClickEvents();
    }

    /**
     * 按圈名称分组数据
     * @param {Array} data - 原始数据
     * @returns {Object} - 分组后的数据，键为圈名称，值为资源数组
     */
    GroupByUdsCode(data) {
        const grouped = {};

        data.forEach(item => {
            const udsCodeName = item.UdsCodeName || '未分组';

            if (!grouped[udsCodeName]) {
                grouped[udsCodeName] = [];
            }

            grouped[udsCodeName].push(item);
        });

        return grouped;
    }

    /**
     * 渲染资源项列表
     * @param {Array} resources - 资源数组
     * @returns {String} - HTML 字符串
     */
    RenderResourceItems(resources) {
        return resources.map(resource => {
            return `<div class="resource-item" data-resource-id="${resource.ResourceId}" data-uds-code="${resource.UdsCode}">
                        ${resource.ResourceName}
                    </div>`;
        }).join('');
    }

    /**
     * 绑定资源项点击事件
     */
    BindResourceClickEvents() {
        const resourceItems = document.querySelectorAll('.resource-item');

        resourceItems.forEach(item => {
            item.addEventListener('click', (e) => {
                document.querySelectorAll(".active").forEach(el => el.classList.remove("active"));
                e.currentTarget.classList.add("active")
                const resourceId = e.currentTarget.getAttribute('data-resource-id');
                const udsCode = e.currentTarget.getAttribute('data-uds-code');
                this.OnResourceClick(resourceId, udsCode);
            });
        });
    }

    /**
     * 资源项点击处理（待实现）
     * @param {String} resourceId - 资源ID
     * @param {String} udsCode - 圈编码
     */
    OnResourceClick(resourceId, udsCode) {
        // TODO: 等待下一步指示实现
        const rightPage = document.querySelector("zl-rightpage#viewContent");
        webapi.udsCode = udsCode;
        rightPage.option = {
            resource_type_id: resourceId,
            view_id: null,
            detailId: null
        }
    }


}
