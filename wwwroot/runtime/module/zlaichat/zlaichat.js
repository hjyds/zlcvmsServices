//=====================================
//创 建 人：CQS
//创建时间：2025-04-01 16:08:48
//功能说明：AI对话
//=====================================
import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { HtmlRender } from "/runtime/utils/corehelper.js?v=[import-ver]";
import { AiChatApi } from "/runtime/api/aichatApi.js?v=[import-ver]";

export class zlAiChat extends zlHrsElement {

    constructor() {
        super();
    }

    static links = {
        css: ["/runtime/module/zlaichat/zlaichat.css"],
        js: ["/lib/markdown-it-14.1.0/dist/markdown-it.min.js"],
    }

    #option = {
        view: undefined,
        viewShow: undefined,
        prop: {

        },
        onLinkTrigger: undefined,   //触发联动事件
        data: [],   //数据
        showName: true, //是否显示表格名称
    }

    #columnWidth;   //列宽
    #aiModelInfo = null; //AI模型信息
    #curModelId = undefined; // 当前选择的模型id
    #hideSession = false; // 是否隐藏会话列表
    #api = null; // api集合
    #markdown = null; // markDonw转换Html器
    #chooseToken = null; // 选择的会话token
    #oldSession = []; // 记录历史会话内容
    /**
     * 设置选项
     * @param {Object} value
     */
    set option(value) {
        let { curModelId, hideSession } = value;
        this.#curModelId = curModelId;
        this.#hideSession = hideSession;
        this.#option = { ...this.#option, ...value };
        this.#api = new AiChatApi(this.#option);
        this.#Init();
    }

    get Api() {
        return this.#api;
    }

    /**
    * 设置数据
    * @param {Array} value
    */
    set data(value) {
        if (!this.#option.view) return;
        HtmlRender.Start();
        try {
            this.#option.data = value;
            // this.#BindData();
        }
        finally {
            HtmlRender.End();
        }
    }

    GetCurrentData() {

    }

    /**
     * 获取资源编辑权限
     * @returns {boolean} 返回当前权限状态
     * @description 获取当前对象的权限状态值
     */
    GetPowerState() {
        return this.#option.view.authority_type;
    }

    /**
     * 初始化dom结构
     */
    #Init() {
        if (window.HrsEnv?.Release) {
            layer.msg("发布环境不支持关系图");
            return;
        }
        let leftHideStyle = this.#hideSession ? `style="display: none"` : "";
        let rightHideStyle = this.#hideSession ? `style="flex: 0 0 100%;max-width: 100%;"` : "";
        let rightTitle = this.#hideSession ? `<img src="/imags/ai.webp" class="zl-ai-img">中联AI` : `新对话`;
        let html = `<div class="zl-ai-container">
                <div class="zl-ai-left" ${leftHideStyle}>
                    <div class="zl-ai-header">
                        <img src="/imags/ai.webp" class="zl-ai-img">中联AI
                    </div>
                    <div class="zl-ai-tools">
                        <div class="zl-ai-tools-add">
                            <svg t="1743582432214" class="icon" viewBox="0 0 1088 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="5655" width="16" height="16"><path d="M612.016748 0.015201a42.713725 42.713725 0 0 1 0 85.326113H231.241368a141.011029 141.011029 0 0 0-105.846942 45.601842 154.286232 154.286232 0 0 0-43.777768 110.660469v426.681234a154.184894 154.184894 0 0 0 43.828437 110.66047 141.061698 141.061698 0 0 0 105.796273 45.601842h81.576628a41.801688 41.801688 0 0 1 40.788314 42.612387v46.919229l134.525434-66.224008a220.358234 220.358234 0 0 1 98.44931-23.054265h270.266916a141.011029 141.011029 0 0 0 105.796273-45.601842 154.438238 154.438238 0 0 0 43.777768-110.660469V497.73397a40.838983 40.838983 0 1 1 81.576629 0v170.601558a238.142952 238.142952 0 0 1-67.693401 171.006907 217.875467 217.875467 0 0 1-163.457269 70.936198h-270.266916a141.416379 141.416379 0 0 0-63.639904 14.896602l-192.54111 94.9025a39.268253 39.268253 0 0 1-39.217584-2.634773 43.220412 43.220412 0 0 1-18.950099-36.025455v-70.936199h-40.534971a217.875467 217.875467 0 0 1-163.457268-70.936198A238.142952 238.142952 0 0 1 0.04003 668.487534V241.755631a238.142952 238.142952 0 0 1 67.744069-170.905569 217.875467 217.875467 0 0 1 163.457269-70.936199z m285.619536 0a41.75102 41.75102 0 0 1 40.534971 42.612387v113.903268h108.836396a42.713725 42.713725 0 0 1 0 85.326113H938.424598v113.751261a40.838983 40.838983 0 1 1-81.576628 0V241.755631h-108.836396a42.713725 42.713725 0 0 1 0-85.326113h108.836396V42.57692a41.700351 41.700351 0 0 1 40.534971-42.612388z" fill="currentColor" p-id="5656"></path></svg>新建对话
                        </div>
                    </div>
                    <div class="zl-ai-sider">
                        <div class="zl-ai-sider-ul">
                        </div>
                    </div>
                </div>
                <div class="zl-ai-right" ${rightHideStyle}>
    
                <div class="zl-ai-header">
                    ${rightTitle}
                </div>
                <div class="zl-ai-content">
                    ${this.#createDefaultContent()}
                </div>
                <div class="zl-ai-fotter">
                    <div class="zl-ai-fotter-value">
                        <textarea class="zl-ai-textarea" placeholder="有问题，尽管问，Shift+Enter换行"></textarea>
                        <div class="zl-ai-select">
                <div class="zl-ai-select-value">
                    <span class="zl-ai-select-name">
                        
            </span><span class="zl-ai-select-icon">
                        <svg t="1743566157290" class="icon" viewBox="0 0 1026 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2491" width="16" height="16"><path d="M506.368 806.912c-3.584-0.512-7.168-1.024-10.752-2.048-9.216-2.048-17.408-7.168-24.064-13.312l-3.072-3.072-389.632-404.992c-12.288-12.8-18.432-27.136-17.408-45.056 1.024-31.232 28.672-56.832 58.368-54.272 14.336 1.024 26.624 7.68 36.864 17.92L506.88 666.624c1.024 1.024 1.536 2.048 3.584 4.096 1.024-2.048 1.536-3.584 2.56-4.608 116.736-121.856 233.984-243.2 350.72-365.056 9.728-9.728 20.992-16.896 34.304-18.432 0.512 0 0.512-0.512 1.024-0.512h11.776c0.512 0 1.024 0.512 2.048 0.512 22.016 3.584 39.424 19.456 45.056 41.984l2.048 8.704v12.288c-0.512 0-0.512 0.512-0.512 1.024-1.536 14.336-8.192 26.112-18.432 35.84-25.6 26.112-50.688 52.736-76.288 79.36-103.936 108.032-208.384 216.064-312.32 324.608-5.632 6.144-12.288 11.264-19.968 13.824-7.168 2.56-14.336 4.608-21.504 6.656h-4.608z" p-id="2492" fill="currentColor"></path></svg>
                    </span>
                </div>
                <div class="zl-ai-select-list">
                </div>
    
            </div>
            <div class="zl-ai-send"><svg t="1743573860923" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="6333" width="18" height="18"><path d="M473.238185 488.459864l-231.459583-34.482349a93.796246 93.796246 0 0 1-74.060763-59.991326L69.168336 129.778762c-9.036817-24.227798 2.867304-51.350528 26.589588-60.579727a45.091988 45.091988 0 0 1 36.533055 1.686409l799.10902 398.580834c22.809495 11.377118 32.270984 39.486316 21.131273 62.781882-4.493338 9.397021-11.930727 16.991999-21.131273 21.581527L132.290979 952.410522c-22.810518 11.377118-50.332339 1.715061-61.47205-21.581528a47.851844 47.851844 0 0 1-1.650593-37.311791l98.54541-264.196171a93.797269 93.797269 0 0 1 74.060763-59.992349l231.463676-34.482349c12.809747-1.908466 21.645996-13.839193 19.737529-26.647917a23.451108 23.451108 0 0 0-19.737529-19.738553z" fill="currentColor" p-id="6334"></path></svg></div>
                    </div>
                </div>

            </div>
            </div>`;
        this.#markdown = markdownit();
        this.innerHTML = html;
        this.#BindData();
    }

    /**
     * 加载AI模型选择
     */
    #LoadAiChoose() {
        let aiType = this.Api.GetAiType();
        let eleContainer = this.querySelector(".zl-ai-select");
        if (eleContainer) {
            let listEle = eleContainer.querySelector('.zl-ai-select-list'); // 模型选项容器
            let selectEle = eleContainer.querySelector('.zl-ai-select-value'); // 选项容器
            listEle.innerHTML = "";
            let selectEvent = () => {
                let state = window.getComputedStyle(listEle).display === "none";
                listEle.style.display = state ? "block" : "none";
            }
            // 选择模型事件
            let listEvent = (e) => {
                let data = e.currentTarget.data;
                let sedEle = listEle.querySelector('.ai-select');
                if (sedEle) {
                    sedEle.classList.remove('ai-select');
                }
                e.currentTarget.classList.add('ai-select');
                selectEle.querySelector('.zl-ai-select-name').innerText = data.detail_name;
                this.#aiModelInfo = data;
                selectEvent();
            }
            aiType.forEach((item, index) => {
                let eleItem = document.createElement('div');
                eleItem.className = "zl-ai-select-item";
                eleItem.innerHTML = `<div class="zl-ai-select-item-title">${item.detail_name}</div>`;
                eleItem.data = item;
                eleItem.onclick = listEvent;
                listEle.appendChild(eleItem);
                if ((!this.#curModelId && index === 0) || (this.#curModelId && this.#curModelId === item.resource_detail_id)) {
                    selectEle.querySelector('.zl-ai-select-name').innerText = item.detail_name;
                    eleItem.classList.add('ai-select');
                    this.#aiModelInfo = item;
                }
            });
            selectEle.onclick = (e) => {
                e.stopPropagation();
                selectEvent();
            };
        }
    }

    /**
     * 发送消息
     */
    #SendMessage() {
        let sendEle = this.querySelector('.zl-ai-send');
        let msgEle = this.querySelector('.zl-ai-textarea');

        let sendEvent = async () => {
            this.#removeDefault();
            let { "cdacce71-9ca1-4956-87da-2487257ec9d5": aiUrl, "9001e54a-5f2d-4459-83f9-0c367375a7c9": model, resource_detail_id, detail_name: modelName } = this.#aiModelInfo;
            let askMsg = msgEle.value;
            if (!askMsg) return layer.msg("发送的消息不能为空");
            let container = this.querySelector('.zl-ai-content');
            let askEle = this.#CreateAskEle(askMsg);
            container.appendChild(askEle);
            container.scrollTop = container.scrollHeight;
            this.querySelector('.zl-ai-textarea').value = "";
            const [ele, setEle, endLoading] = this.#CreateAiAnswerEleFlow(modelName);
            container.appendChild(ele);
            let msgStr = '';
            this.Api.SendAiMsg({
                aiUrl: aiUrl,
                model: model,
                modelId: resource_detail_id,
                oldData: this.#oldSession,
                msg: askMsg,
                token: this.#chooseToken,
                fnStart: () => {
                    endLoading();
                },
                fnProcess: (content) => {
                    msgStr += content
                    setEle(msgStr);
                    container.scrollTop = container.scrollHeight;
                },
                fnEnd: ({
                    TokenData,
                    TokenTitle: tokenTitle,
                    Token: token,
                    Msg: paraMsg,
                    ReplyMsg: paraReplyMessage
                }) => {
                    endLoading();
                    this.#chooseToken = token;
                    const assistant = paraReplyMessage[this.Api.displayName]

                    this.#oldSession.push({ "role": "user", "content": askMsg });
                    this.#oldSession.push({ "role": "assistant", "content": assistant });
                    if (TokenData) {
                        let ele = this.#CreateSessionEle(TokenData);
                        let sedEle = this.querySelector('.zl-ai-sider .ai-select');
                        if (sedEle) {
                            sedEle.classList.remove('ai-select');
                        }
                        ele.classList.add('ai-select');
                        this.querySelector('.zl-ai-sider .zl-ai-sider-ul').appendChild(ele);
                    }
                },
                fnError: (err) => {
                    layer.msg('模型服务器无响应');
                    endLoading();
                }
            });
        }
        if (sendEle) {
            sendEle.onclick = sendEvent;
        }
        if (msgEle) {
            msgEle.onkeydown = (e) => {
                if (e.keyCode === 13 && e.shiftKey === false) {
                    e.preventDefault();
                    sendEvent();
                }
            }
        }
    }

    /**
     * 加载历史会话
     */
    #LoadSession() {
        if (this.#hideSession === true) return;
        let data = this.Api.ReadAllCurrentSessions();
        //时间倒叙
        data = data.sort((a, b) => {
            const dateA = new Date(a["9bda6931-c53b-4ac4-803c-5c52c14bc7c7"].replace(/-/g, '/'));
            const dateB = new Date(b["9bda6931-c53b-4ac4-803c-5c52c14bc7c7"].replace(/-/g, '/'));
            return dateB - dateA;
        });

        let container = this.querySelector('.zl-ai-sider .zl-ai-sider-ul');
        container.innerHTML = "";
        let eletFragment = document.createDocumentFragment(); // 创建虚拟容器，防止反复追加子节点
        data.forEach(item => {
            eletFragment.appendChild(this.#CreateSessionEle(item));
        })
        container.appendChild(eletFragment);
    }

    /**
     * 创建会话内容
     * @param {any} item
     * @returns
     */
    #CreateSessionEle(item) {
        let stringTitle = item.detail_name;
        let title = document.createElement('div');
        title.className = "zl-ai-sider-li";
        title.innerText = stringTitle;
        title.data = item;
        title.onclick = (e) => {
            let sedEle = this.querySelector('.zl-ai-sider .ai-select');
            if (sedEle) {
                sedEle.classList.remove('ai-select');
            }
            e.currentTarget.classList.add('ai-select');

            let data = e.currentTarget.data;
            this.#chooseToken = data.resource_detail_id;
            this.querySelector('.zl-ai-right .zl-ai-header').innerText = data.detail_name;
            this.#LoadSessionDetail(data.resource_detail_id);
        }
        return title;
    }

    /**
     * 加载绘画明细
     */
    #LoadSessionDetail(id) {
        this.#oldSession = [];
        let data = this.Api.ReadTheCurrentSessionMessage(id);
        data.sort((a, b) => {
            const dateA = new Date(a["55759d24-1f10-453a-bb5d-d4d3b4403aaa"].replace(/-/g, '/'));
            const dateB = new Date(b["55759d24-1f10-453a-bb5d-d4d3b4403aaa"].replace(/-/g, '/'));
            const aIsAi = a[this.Api.isAi] === "True";
            const bIsAi = b[this.Api.isAi] === "True";
            // 首先比较时间
            if (dateA < dateB) {
                return -1; // a 在 b 之前
            } else if (dateA > dateB) {
                return 1;  // a 在 b 之后
            } else {
                // 如果时间相同，则比较 是不是Ai,Ai的数据排在后面
                if (aIsAi && !bIsAi) {
                    return 1; // a是ai，认为 b 更小 （a-b=1,那么就是 a大些,所以返回1)
                } else if (!aIsAi && bIsAi) {
                    return -1;  // b是Ai，认为 a 更小 (a-b=-1 那么就是 a小些，所以返回-1)
                } else {
                    return 0;  // bfc 值也相同，保持原顺序
                }
            }
        });
        let container = this.querySelector('.zl-ai-content');
        container.innerHTML = "";
        let eletFragment = document.createDocumentFragment(); // 创建虚拟容器，防止反复追加子节点

        data.forEach((item) => {
            let isAsk = item[this.Api.isAi] === "False";
            let content = item[this.Api.displayName];
            let model = this.Api.aiModelNameIndex[item[this.Api.aiModel]];
            eletFragment.appendChild(isAsk ? this.#CreateAskEle(content) : this.#CreateAiAnswerEle(content, model));
            let msg;
            if (isAsk) {
                msg = { "role": "user", "content": content }
            }
            else {
                msg = { "role": "assistant", "content": content }
            }
            this.#oldSession.push(msg);
        })
        container.appendChild(eletFragment);
        container.scrollTop = container.scrollHeight;
    }

    /**
     * 创建问标签
     * @param {any} msgString
     * @returns
     */
    #CreateAskEle(msgString) {
        let askEleCon = document.createElement('div');
        askEleCon.className = "zl-ai-ask-row";
        askEleCon.innerHTML = `<div class="zl-ai-ask-user">
                                        <div class="zl-ai-ask">${msgString}</div>
                                    </div>
                                    <div class="zl-ai-ask-img">
                                        <svg t="1743647376593" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="10294" width="32" height="32"><path d="M512 0C229.12 0 0 229.12 0 512s229.12 512 512 512 512-229.12 512-512S794.88 0 512 0zM213.76 810.24s-0.853333-79.36 16.64-96c17.493333-16.213333 34.986667-74.24 127.573333-87.893333 92.586667-13.226667 64.853333-61.44 67.84-59.733334-0.426667-18.346667-0.853333-14.08-0.853333-14.08s-37.12-20.906667-51.2-60.586666c-29.866667-11.946667-26.026667-19.2-28.586667-34.56 0 0-8.96-61.44 11.093334-60.16 0 0 11.093333 0 8.106666-14.08-1.28-23.893333-0.853333-68.266667 0.853334-83.626667 1.706667-15.786667 13.653333-58.026667 46.933333-64.426667 33.706667-6.4 20.053333-0.426667 31.146667-1.706666 11.093333-1.706667 8.106667-10.666667 28.586666-10.666667L529.066667 213.333333c20.906667 0 48.213333 28.586667 59.306666 29.866667 11.093333 1.706667 14.08-2.56 37.12 1.706667 33.706667 6.4 31.146667 51.2 32.853334 66.986666 1.706667 15.786667 2.56 59.733333-0.426667 74.24-3.413333 14.08 6.826667 11.093333 6.826667 11.093334 20.906667-0.426667 14.506667 61.866667 14.506666 61.866666-3.84 15.786667-12.373333 17.92-34.56 31.573334-14.08 39.68-45.653333 64-45.653333 64s-0.853333 1.706667-1.28 8.96c0.426667 2.986667-28.16 49.92 61.44 62.72 92.586667 13.226667 111.36 71.253333 128.853333 87.893333 17.493333 16.213333 21.76 96.426667 21.76 96.426667l-596.053333-0.426667z" p-id="10295" fill="currentColor"></path></svg>
                                    </div>`;
        return askEleCon;
    }

    /**
     * 创建AI回答标签
     * @param {any} msgString
     * @param {any} modelString
     * @returns
     */
    #CreateAiAnswerEle(msgString, modelString) {
        let anwEle = document.createElement('div');
        let auuid = "a_" + uuid();
        let { thinkContents, otherParts } = this.#TranformAnswerInfo(msgString);
        let showThink = thinkContents[0] && thinkContents[0].trim() !== "";
        let thinkInfo = showThink ? this.TranformMarkdownToHtml(thinkContents[0].trim() ? thinkContents[0] : "") : "";
        let answerInfo = this.TranformMarkdownToHtml(otherParts);
        anwEle.className = "zl-ai-message-row";
        anwEle.innerHTML = `<div class="zl-ai-message-img">
                                    <div class="zl-ai-message-svg">
                                        <svg t="1743645042911" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="3495" width="32" height="32"><path d="M512 0c282.8288 0 512 229.1712 512 512s-229.1712 512-512 512S0 794.8288 0 512 229.1712 0 512 0z m-40.192 219.648L256 768h67.584l58.368-153.6h251.904l58.368 153.6h68.352L544.768 219.648H471.808zM401.92 561.408L507.136 287.232h3.072l103.68 274.176H401.92z" fill="currentColor" p-id="3496"></path></svg>
                                    </div>
                                </div>
                                <div class="zl-ai-message-info">
                                     <div class="zl-ai-message-name">${modelString}</div>
                                     <div class="zl-ai-message">
                                        <div class="zl-ai-message-header">
                                             ${showThink ? `<div class="zl-ai-message-time" data-toggle="collapse" data-target="#${auuid}" aria-expanded="true" aria-controls="${auuid}">已深度思考</div>
                                             <div class="width collapse show" id="${auuid}" style="">
                                                ${thinkInfo}
                                             </div>` : ``}
                                        </div>
                                        <div class="zl-ai-message-body">
                                            ${answerInfo}
                                        </div>
                                    </div>
                                </div>`
        return anwEle;
    }

    /**
    * 创建AI回答标签 流式
    * @param {any} modelString
    * @returns
    */
    #CreateAiAnswerEleFlow(modelString) {
        let anwEle = document.createElement('div');
        anwEle.className = "zl-ai-message-row";
        anwEle.innerHTML = `<div class="zl-ai-message-img">
                                    <div class="zl-ai-message-svg">
                                        <svg t="1743645042911" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="3495" width="32" height="32"><path d="M512 0c282.8288 0 512 229.1712 512 512s-229.1712 512-512 512S0 794.8288 0 512 229.1712 0 512 0z m-40.192 219.648L256 768h67.584l58.368-153.6h251.904l58.368 153.6h68.352L544.768 219.648H471.808zM401.92 561.408L507.136 287.232h3.072l103.68 274.176H401.92z" fill="currentColor" p-id="3496"></path></svg>
                                    </div>
                                </div>
                                <div class="zl-ai-message-info">
                                        <div class="zl-ai-message-name">${modelString}
                                            <div class="loader-container">
                                                <div class="loader six"><span></span></div>
                                            </div>
                                        </div>
                                        <div class="zl-ai-message">
                                        <div class="zl-ai-message-header">
                                               
                                        </div>
                                        <div class="zl-ai-message-body">
                                        </div>
                                    </div>
                                </div>`;
        const msgBody = anwEle.querySelector('.zl-ai-message-body');
        const loading = anwEle.querySelector('.loader-container');
        return [anwEle, (msg) => {
            let answerInfo = this.TranformMarkdownToHtml(msg);
            msgBody.innerHTML = answerInfo;
        }, () => {
            if (loading) {
                loading.style.display = 'none';
            }
        }];
    }

    /**
     * 加载新建对话
     */
    #LoadCreateSession() {
        let btn = this.querySelector('.zl-ai-tools-add');
        btn.onclick = () => {
            this.#CreateSession();
        }
    }

    /**
     * 创建默认内容
     * @returns
     */
    #createDefaultContent() {
        return `<div class="zl-ai-content-default">
                Hi~ 我是中联AI，你身边的智能伙伴！能为你答疑解惑、辅助创作、处理难题。让我陪你高效生活，畅享便捷~
            </div>`;
    }

    /**
     * 移除默认内容
     */
    #removeDefault() {
        let defaultEle = this.querySelector('.zl-ai-content .zl-ai-content-default');
        if (defaultEle) {
            defaultEle.remove();
        }
    }

    /**
     * 创建会话
     */
    #CreateSession() {
        this.#oldSession = [];
        this.#chooseToken = null;
        this.querySelector('.zl-ai-content').innerHTML = this.#createDefaultContent();
        let sedEle = this.querySelector('.zl-ai-sider .ai-select');
        if (sedEle) {
            sedEle.classList.remove('ai-select');
        }
        this.querySelector('.zl-ai-right .zl-ai-header').innerText = "新对话";
    }

    /**
     * 绑定数据到界面
     */
    #BindData() {
        this.#LoadCreateSession();
        this.#LoadSession();
        this.#LoadAiChoose();
        this.#SendMessage();
    }

    #TranformAnswerInfo(input) {
        // 提取所有<think>内容
        const thinkMatches = input.match(/<think>(.*?)<\/think>/gs);
        const thinkContents = thinkMatches ? thinkMatches.map(m => m.replace(/<\/?think>/g, '')) : [];

        // 移除所有<think>标签及其内容
        const otherParts = input.replace(/<think>.*?<\/think>/gs, '');
        return {
            thinkContents,
            otherParts
        }
    }

    /**
     * 转换markdown字符为html
     * @param {any} markdownString
     * @returns
     */
    TranformMarkdownToHtml(markdownString) {
        var md = this.#markdown;// 不需要new关键字，因为markdown-it不支持ES6类语法。直接调用函数即可。
        if (!md) {
            md = (this.#markdown = markdownit());
        }
        const htmlContent = md.render(markdownString);
        return htmlContent;
    }

    static {
        //自动注册，必须放在类的最后
        zlHtmlElement.zlCustomRegister('zl-aichat', zlAiChat);
    }
}

//zlHtmlElement.zlCustomRegister('zl-aichat',
//    zlAiChat
//)