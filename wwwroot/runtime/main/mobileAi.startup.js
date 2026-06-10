
import { Startup } from "/runtime/utils/programhelper.js?v=[import-ver]";
import { PlatformHelper } from "/runtime/platform/platform.js?v=[import-ver]";
//页面特有模块引用
import { ElementFactory } from "/runtime/module/elementBase.js?v=[import-ver]";


export class AiDashboardPage extends Startup {
    static _instance;

    #eles = {
        container: document.querySelector(".input-box"),
        button: document.querySelector(".input-button,.input-send-btn"),
        retMainContainer: document.querySelector(".main")
    }
    #searchStatus = 0; // 0-未搜索，1-搜索中
    #isPc = false;
    #option = null;

    /**搜索状态 */
    set searchStatus(value) {
        this.#searchStatus = value;
        if (value === 0) {
            this.#eles.button.innerHTML = `<svg t="1765940117179" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="22018" width="20" height="20">
                        <path d="M24.6272 399.36L965.4784 7.3216a29.2352 29.2352 0 0 1 39.6288 34.0992l-234.3424 937.472a29.2352 29.2352 0 0 1-47.104 15.36l-203.4688-169.5744a29.2352 29.2352 0 0 0-39.424 1.8432L376.3712 930.816a29.2352 29.2352 0 0 1-49.8688-20.6336v-220.4672c0-7.7312 3.072-15.2064 8.5504-20.6848l424.448-424.448-501.0944 375.9104a29.2352 29.2352 0 0 1-36.2496-0.9728L17.2032 448.8192A29.2352 29.2352 0 0 1 24.576 399.36z" fill="currentColor" p-id="22019"></path>
                    </svg>`;
        } else if (value === 1 || value === 2) {
            this.#eles.button.innerHTML = `<svg t="1769391340593" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="4800" width="20" height="20"><path d="M128 128m53.333333 0l661.333334 0q53.333333 0 53.333333 53.333333l0 661.333334q0 53.333333-53.333333 53.333333l-661.333334 0q-53.333333 0-53.333333-53.333333l0-661.333334q0-53.333333 53.333333-53.333333Z" fill="currentColor" p-id="4801"></path></svg>`;
        }
    }

    static {
        if (!AiDashboardPage._instance) {
            AiDashboardPage._instance = new AiDashboardPage();            
        }

        AiDashboardPage._instance.Start();
    }

    setSureBtnEnabled(isEnabled) {
        this.#eles.button.classList.toggle('input-send-btn-hover', isEnabled);
    }

    reset() {
        this.#eles.container.value = "";
    }

    Start() {
        this.#option = {
            sessionId: uuid(),
            staffName: encodeURI(HrsApp.UserInfo.staff_name),
            userMsg:""
        }
        let _this = this;
        let body = document.querySelector("body");
        let isPc = getQueryVariable("pc") === "true" ? true : false;
        if (isPc) {
            body.classList.add("pc-container");
            this.#isPc = true;
        } else {
            body.classList.add("mobile-container");
        }
        super.Start();
        window.onload = async function () {
            await PlatformHelper.WaitPlatformLoad();
            //配置依赖模块读取
            let modules = [
                "zl-container"//容器部件
            ];
            const circleTreeAsync = [];
            circleTreeAsync.push(ElementFactory.LoadCustomElement(modules));

            //加载页面所需元素和数据
            await Promise.all(circleTreeAsync);

            const changeEvent = async () => {
                let problem = _this.#eles.container.value;
                if (problem == "" || _this.#searchStatus !== 0) return; // 防止重复点击

                if ($(_this.#eles.retMainContainer).find(`.main-default`).length > 0) {
                    $(_this.#eles.retMainContainer).find(`.main-default`).remove();
                }

                _this.searchStatus = 1;
                _this.setSureBtnEnabled(false);

                $(_this.#eles.retMainContainer).append(`
                <div class="query-section">
                    <div class="query-title">${problem}</div>
                </div>`);

                let containerEle = $(`
                    <div class="response-content">
                         <div class="response-img">
                            <img src="/imags/hj.png" class="response-img-hj"/>
                        </div>
                        <div class="response-section">
                            <div class="cause-item">
                                <div class="loading-placeholder">
                                    <div class="loading-spinner"></div> </div>
                                <zl-container class="container-item" style="display:none;"></zl-container>
                            </div>
                        </div>
                    </div>`);

                $(_this.#eles.retMainContainer).append(containerEle);

                try {
                    await _this.#LoadQueryResult(containerEle, problem);
                    // ✨ 第一次滚动：插入 loading 状态后，让视图滚下去看到 loading
                    setTimeout(() => {
                        let scrollTarget = document.querySelector(".content");
                        scrollTarget.scrollTo({ top: scrollTarget.scrollHeight, behavior: "smooth" });
                    }, 50);
                    if (_this.#isPc) {
                        await _this.#LoadThinkResult();
                    }
                } catch (e) {
                    console.error("加载失败", e);
                } finally {
                    _this.searchStatus = 0;
                    _this.setSureBtnEnabled(true);
                    _this.#eles.container.value = "";
                }
            };
            _this.#eles.button.addEventListener('click', changeEvent);
            _this.#eles.container.addEventListener('keydown', (e) => {
                if (e.key === "Enter" && e.shiftKey === false) {
                    e.preventDefault();
                    changeEvent(e);
                }
            });

        }
    }

    /**
     * 加载查询结果 (异步化)
     */
    async #LoadQueryResult(containerEle, msg) {
        const container = containerEle.find(".container-item");
        const placeholder = containerEle.find(".loading-placeholder");

        this.#option.userMsg = msg;

        try {
            let ret = await asyncHrsPost("/api/Chat/ChatWithAIResDefine", JSON.stringify(this.#option), this.#getAppsettingValue(), {
                udsCode: webapi.sysUdsCode
            });

            let d = JSON.parse(ret);
            if (!d?.ID) {
                placeholder.html("未找到对应展现！");
                return;
            }

            // 继续异步获取明细
            let url = `/api/FormalResourceDetail/GetResourceDetailAndViewByViewIdAndShowId?resId=${d.资源ID}`;
            if (d.视图ID) url += `&viewId=${d.视图ID}`;

            let result = zlGet(url, '', { udsCode: d.隔离圈编码 });
            let view = result.Data.View;
            let data = result.Data.Data ?? [];
            let showData = view.ViewShows.find(m => m.ViewShowId == d.展现ID);
            data.forEach(oneData => {
                if (!oneData.resource_detail_id) {
                    oneData.resource_detail_id = uuid();
                }
            });

            let option = {
                view: view,
                viewShow: showData,
                prop: showData.Prop,
                useAsComponent: false,   //是否以部件形式使用，作为部件使用时，不显示新增列按钮，不能粘贴数据的列表
                data: data ?? [],
                showName: "",
                showAllBtn: false,//作为部件使用时，显示“全部查看”按钮
                showToolBtn: false,//是否显示自定义操作
                isMobile: true, //是否是移动端表单
            };
            // 填充数据并显示组件
            container[0].option = option;

            // 移除动画，显示结果
            placeholder.remove();
            container.show();
            // ✨ 第二次滚动：组件完全显示并撑开高度后，再次滚动到底部
            setTimeout(() => {
                let scrollTarget = document.querySelector(".content");
                scrollTarget.scrollTo({ top: scrollTarget.scrollHeight, behavior: "smooth" });
            }, 50);

        } catch (error) {
            placeholder.html("未找到对应展现!");
        }
    }

    /**加载思考过程 */
    #LoadThinkResult() {
        let ret = zlGet(`/api/Chat/GetChatWithAIProc?sessionId=${this.#option.sessionId}`, this.#getAppsettingValue(), {
            udsCode: webapi.sysUdsCode
        });
        let listEle = $(".ai-side-list");
        listEle.html("");
        try {
            let d = ret;
            if (Array.isArray(d) && d.length > 0) {
                d.forEach(item => {
                    try {
                        switch (item.chatrole) {
                            case "user": {
                                listEle.append(`<div class="ai-side-header">用户提问</div><div class="ai-side-content">
                                        ${item.chatcontent}
                                    </div>`);
                                break;
                            }
                            case "tool": {
                                let chatcontent = JSON.parse(item.chatcontent);
                                if (Array.isArray(chatcontent)) {
                                    let h = `<div class="ai-side-header">思考过程</div><div class="ai-side-content">
                                        ${$.map(chatcontent, (chatItem) => {
                                        let html = "";
                                        for (const key in chatItem) {
                                            html += `<div class="ai-side-row">
                                                        <div class="ai-side-kay">${key}</div>
                                                        <div class="ai-side-value">${chatItem[key]}</div>
                                                    </div>`;
                                        }
                                        return html;
                                    }).join(``)}
                                    </div>`;
                                    listEle.append(h);
                                }
                                break;
                            }
                            case "assistant": {
                                let chatcontent = JSON.parse(item.chatcontent);
                                let html = `<div class="ai-side-header">查询结果</div><div class="ai-side-content">`;
                                for (const key in chatcontent) {
                                    html += `<div class="ai-side-row">
                                                <div class="ai-side-kay">${key}</div>
                                                <div class="ai-side-value">${chatcontent[key]}</div>
                                            </div>`;
                                }
                                html += `</div>`;
                                listEle.append(html);
                                break;
                            }
                        }
                    } catch (e) {
                        listEle.append(`<div class="ai-side-content">
                            ${item.chatcontent}
                        </div>`);
                    }
                });
            }
        } catch (error) {

        }
    }
    #ip = null;
    #getAppsettingValue() {
        //return "http://192.168.32.57:5128";
        if (this.#ip) {
            return this.#ip;
        }
        const ret = hrsGet("/api/BaseManage/GetAppsettingValue?key=VectorAIUrl");
        const url = ret.Data;
        this.#ip = url;
        return this.#ip;
    }
}