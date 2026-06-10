import { Startup } from "/runtime/utils/programhelper.js?v=[import-ver]";
import "/lib/markdown-it-14.1.0/dist/markdown-it.min.js";

class MarkdownItHelper {
    static markdownInstance = markdownit();

    static getHtml(text) {
        const html = MarkdownItHelper.markdownInstance.render(text);
        return MarkdownItHelper.replaceWithDivInHtml(html);
    }

    static replaceWithDivInHtml(str) {
        // 先处理掉HTML实体
        str = str.replace(/&lt;/g, '<').replace(/&gt;/g, '>');
        const regex = /<\|ref\|>(.*?)<\|\/ref\|>((?:<\|det\|>\[\[\d+\]\]<\|\/det\|>)+)/g;

        // 使用示例
        const convertedString = str.replace(regex, (match, text, detSequence) => {
            const numbers = detSequence.match(/\d+/g) || []; // 提取所有数字
            const idString = `[${numbers.join(',')}]`; // 格式化为数组字符串
            return `<div data-id="${idString}" class="ai-content-detail-tip"><svg t="1773647484145" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="11899" width="20" height="20"><path d="M379.6 960.2c-69.1 0-138.3-26.3-190.9-78.9-51-51-79.1-118.8-79.1-190.9s28.1-139.9 79.1-190.9l377.7-377.7C643.1 45 768 45 844.8 121.8 882 159 902.5 208.4 902.5 261c0 52.6-20.5 102-57.7 139.2L466 779c-48.3 48.3-126.8 48.3-175.1 0s-48.3-126.8 0-175.1l363.3-363.3c18.9-18.9 49.6-18.9 68.5 0s18.9 49.6 0 68.5L359.4 672.4c-10.5 10.5-10.5 27.6 0 38.1s27.6 10.5 38.1 0l378.7-378.8c39-39 39-102.4 0-141.4-18.9-18.9-44-29.3-70.7-29.3-26.7 0-51.8 10.4-70.7 29.3L257.2 568c-32.7 32.7-50.7 76.2-50.7 122.4s18 89.7 50.7 122.4c67.5 67.5 177.3 67.5 244.8 0l326-326c18.9-18.9 49.6-18.9 68.5 0s18.9 49.6 0 68.5l-326 326c-52.7 52.6-121.8 78.9-190.9 78.9z" fill="currentColor" p-id="11900"></path></svg>${text}</div>`;
        });
        return convertedString
    }
}

class Api {
    static isAllCircle() {
        let serach = new URLSearchParams(location.search);
        const searchvalue = serach.get("AllSystem");
        return searchvalue ? searchvalue.toLocaleLowerCase() === "true" : false;
    }

    static cachedContent = {};

    static abortController = null;

    static StopChatAnswer() {
        if (Api.abortController) {
            Api.abortController.abort();
        }
    }

    static GetAppsettingValue() {
        if (Api.cachedContent["VectorAIUrl"] === undefined) {
            const ret = hrsGet("/api/BaseManage/GetAppsettingValue?key=VectorAIUrl");
            const url = ret.Data;
            Api.cachedContent["VectorAIUrl"] = url;
        }
        return Api.cachedContent["VectorAIUrl"];
    }

    static GetTheme() {
        const isall = Api.isAllCircle();
        if (!isall) {
            const ret = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify({
                "resTypeId": "c336f505-3338-4113-88f8-e243f2f43d04",
                "row": 0,
                "source": "资源类型",
                "matching": []
            }));
            const datas = ret.Data;
            return datas.sort((a, b) => { return a["45c98823-0e71-4c4f-b7d3-ce7e78f0f764"] - b["45c98823-0e71-4c4f-b7d3-ce7e78f0f764"] });
        } else {
            const ret = hrsPost("/api/FormalResourceDetail/GetAllSystemResourceDetailByResIdAndViewId", JSON.stringify({
                "resTypeId": "c336f505-3338-4113-88f8-e243f2f43d04",
                "row": 0,
                "source": "资源类型",
                "matching": []
            }));
            return ret.Data.sort((a, b) => { return a["45c98823-0e71-4c4f-b7d3-ce7e78f0f764"] - b["45c98823-0e71-4c4f-b7d3-ce7e78f0f764"] });;
        }

    }

    static async GetChatReader({ userMsg, sessionId, themeid, file, prompt }) {
        const reqData = new FormData();
        reqData.append("sessionId", sessionId);
        reqData.append("themeid", themeid);
        if (userMsg) {
            reqData.append("userMsg", userMsg);
        }
        if (file) {
            file.forEach(f => {
                reqData.append("file", f);
            })
        }
        if (prompt) {
            reqData.append("prompt", prompt);
        }
        //创建取消控制器
        Api.abortController = new AbortController();
        try {
            const ip = Api.GetAppsettingValue();
            var url = ip + "/api/Chat/ChatWithAIStream";
            //var url = "http://192.168.34.21:5128/api/Chat/ChatWithAIStream";
            //var url = "http://192.168.32.57:5128/api/Chat/ChatWithAIStream";
            //var url = "https://aims.zlsoft.cn:5128/api/Chat/ChatWithAIStream";
            const userInfo = HrsApp.UserInfo;
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    authorization: HrsSecurity.GetTokenKey(),
                    uds_code: JSON.stringify({ "UdsCode": webapi.udsCode, "DataUdsCode": "" }),
                    staff_id: userInfo.staff_id,
                    staff_name: encodeURIComponent(userInfo.staff_name)
                },
                body: reqData,
                signal: Api.abortController.signal, //绑定取消信号
            });
            if (response.status !== 200) {
                throw new Error("出现错误，请稍后重试！");
            }
            const reader = response.body.getReader();
            return reader;
        } catch (ex) {
            throw new Error("出现错误，请稍后重试！");
        }

    }
    static async GetLastRelevantContent(sessionId, ids) {
        const ip = Api.GetAppsettingValue();
        var url = ip + "/api/Chat/GetRelevantContentByIds";
        //var url = "http://192.168.32.57:5128/api/Chat/GetLastRelevantContent?sessionId=" + sessionId;
        //var url = "http://192.168.32.57:5128/api/Chat/GetRelevantContentByIds";
        const userInfo = HrsApp.UserInfo;
        const response = await fetch(url, {
            method: 'Post',
            headers: {
                authorization: HrsSecurity.GetTokenKey(),
                uds_code: JSON.stringify({ "UdsCode": webapi.udsCode, "DataUdsCode": "" }),
                staff_id: userInfo.staff_id,
                staff_name: encodeURIComponent(userInfo.staff_name),
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                sessionId: sessionId,
                DocIds: ids
            }),
        });
        const data = await response.json();
        return data;
    }
}

class AddNewChat {
    #eles = {
        btn: document.querySelector(".header-add")
    }

    constructor({ onClickEvent }) {
        this.#eles.btn.addEventListener('click', () => {
            this.isNewAdd = true;
            typeof onClickEvent === "function" && onClickEvent();
        })
    }

    #isNewAdd = true;

    get isNewAdd() {
        return this.#isNewAdd;
    }

    set isNewAdd(val) {
        this.#isNewAdd = val;
    }
}

class FileManager {
    #eles = {
        container: document.querySelector(".input-file"),
        button: document.querySelector(".input-link-btn")
    }

    #option = {
        onFileChange: null
    }

    get container() {
        return this.#eles.container;
    }

    #file = []
    #imgUrls = [];
    constructor({ onFileChange }) {
        this.#option.onFileChange = onFileChange;
        this.#eles.button.addEventListener('click', () => {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = 'image/png, image/jpeg, .jpg';
            input.multiple = true;
            input.addEventListener('change', (event) => {
                const files = event.target.files;
                if (!files) return;
                this.addFiles(files);
            });
            input.click();
        });

        this.#eles.container.addEventListener('click', (e) => {
            const target = e.target.closest('.input-file-img');
            if (target) {
                ImageCheckManager.setUrl(target.src);
            }
        })

        // 添加拖放支持
        const dropZone = document.querySelector(".input-section");
        let dragCounter = 0;
        if (dropZone) {
            dropZone.addEventListener('dragenter', (e) => {
                e.preventDefault();
                e.stopPropagation();
                dragCounter++;
                if (dragCounter === 1) {
                    dropZone.classList.add('input-section-drag');
                }
            });

            dropZone.addEventListener('dragleave', (e) => {
                e.preventDefault();
                e.stopPropagation();
                dragCounter--;
                if (dragCounter === 0) {
                    dropZone.classList.remove('input-section-drag');
                }
            });

            dropZone.addEventListener('dragover', (e) => {
                e.preventDefault();
                e.stopPropagation();
            });

            dropZone.addEventListener('drop', (e) => {
                e.preventDefault();
                e.stopPropagation();
                dragCounter = 0;
                dropZone.classList.remove('input-section-drag');
                const files = e.dataTransfer.files;
                if (files && files.length > 0) {
                    this.addFiles(files);
                }
            });
        }
    }

    addFiles(files) {
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            // 图片的简单验证
            if (file.type.startsWith('image/')) {
                this.createFile(file);
            } else {
                layer.msg("目前只支持上传图片文件！");
            }
        }
    }

    createFile(file) {
        const url = URL.createObjectURL(file);
        const html = `<img src="${url}" class="input-file-img">
                    <div class="input-file-close">
                        <svg t="1765960156886" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="66797" width="16" height="16"><path d="M512 34.133333C247.466667 34.133333 34.133333 247.466667 34.133333 512s213.333333 477.866667 477.866667 477.866667 477.866667-213.333333 477.866667-477.866667S776.533333 34.133333 512 34.133333z m194.56 624.64c13.653333 13.653333 13.653333 34.133333 0 47.786667-6.826667 6.826667-15.36 10.24-23.893333 10.24s-17.066667-3.413333-23.893334-10.24L512 559.786667l-146.773333 146.773333c-13.653333 13.653333-35.84 13.653333-47.786667 0-13.653333-13.653333-13.653333-34.133333 0-47.786667l146.773333-146.773333-146.773333-146.773333c-13.653333-13.653333-13.653333-34.133333 0-47.786667 13.653333-13.653333 34.133333-13.653333 47.786667 0l146.773333 146.773333 146.773333-146.773333c13.653333-13.653333 34.133333-13.653333 47.786667 0 13.653333 13.653333 13.653333 34.133333 0 47.786667L559.786667 512l146.773333 146.773333z" fill="currentColor" p-id="66798"></path></svg>
                    </div>`;
        const temp = document.createElement('div');
        temp.className = 'input-file-list';
        temp.innerHTML = html;
        temp.querySelector('.input-file-close').addEventListener('click', () => {
            temp.remove();
            this.#file = this.#file.filter(f => f !== file);
            this.#imgUrls = this.#imgUrls.filter(u => u !== url);
            typeof this.#option.onFileChange === "function" && this.#option.onFileChange(this.#file);
        });
        this.container.appendChild(temp);
        this.#file.push(file);
        this.#imgUrls.push(url);
        typeof this.#option.onFileChange === "function" && this.#option.onFileChange(this.#file);
    }

    get value() {
        return this.#file;
    }

    get imgFilesUrls() {
        return this.#imgUrls;
    }

    // 获取所有图片的 blob URLs（用于缓存）
    getImageUrls() {
        return this.#imgUrls.slice();
    }

    reset() {
        this.container.innerHTML = "";
        this.#file = [];
        this.#imgUrls = [];
    }

    resetHtml() {
        this.container.innerHTML = "";
    }
}

class SearchManager {
    #eles = {
        container: document.querySelector(".input-box"),
        button: document.querySelector(".input-button,.input-send-btn"),
    }

    #searchStatus = 0; // 0-未搜索，1-搜索中

    get container() {
        return this.#eles.container;
    }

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

    constructor({ onEnterEvent, onValueChangeEvent, onPasteEvent }) {
        const changeEvent = () => {
            const val = this.value;
            const op = {
                isClear: true,
                isStop: false
            }
            if (this.#searchStatus === 1) {
                op.isStop = true;
            }
            typeof onEnterEvent === "function" && onEnterEvent(val, op);
            op.isClear && this.reset();
        }
        this.#eles.button.addEventListener('click', changeEvent);
        this.container.addEventListener('keydown', (e) => {
            if (e.key === "Enter" && e.shiftKey === false) {
                e.preventDefault();
                changeEvent(e);
            }
        });

        // 添加粘贴支持
        this.container.addEventListener('paste', (e) => {
            const items = (e.clipboardData || e.originalEvent.clipboardData).items;
            const files = [];
            for (let index in items) {
                const item = items[index];
                if (item.kind === 'file' && item.type.startsWith('image/')) {
                    files.push(item.getAsFile());
                }
            }
            if (files.length > 0) {
                e.preventDefault();
                typeof onPasteEvent === "function" && onPasteEvent(files);
            }
        });

        let isComposing = false;
        const handleInput = (val) => {
            typeof onValueChangeEvent === "function" && onValueChangeEvent(val);
        }
        this.container.addEventListener('compositionstart', () => {
            isComposing = true;
        });
        this.container.addEventListener('compositionend', (e) => {
            isComposing = false;
            handleInput(e.target.value);
        });
        this.container.addEventListener('input', (e) => {
            if (isComposing) return;
            handleInput(e.target.value);
        })
    }

    get value() {
        return this.container.value;
    }

    set value(val) {
        this.container.value = val;
    }

    setSureBtnEnabled(isEnabled) {
        this.#eles.button.classList.toggle('input-send-btn-hover', isEnabled);
    }

    reset() {
        this.container.value = "";
    }
}

class ImageCheckManager {
    constructor() {
        document.querySelector('.input-file-content-close').addEventListener('click', () => {
            const container = document.querySelector('.input-file-tip');
            container.querySelector('img').src = "";
            container.style.display = "";

        })
    }

    static setUrl(url) {
        const container = document.querySelector('.input-file-tip');
        container.querySelector('img').src = url;
        container.style.display = "flex";
    }
}

class ContentManager {
    #questionList = [];
    #answerList = [];
    #eles = {
        container: document.querySelector(".main"),
        content: document.querySelector(".content"),
    }
    #event = {
        onClickDetailEvent: null
    }
    reset() {
        this.container.innerHTML = `<div class="main-default">今天有什么可以帮到你？</div>`;
        this.#questionList = [];
        this.#answerList = [];
    }

    // 获取当前对话内容的HTML
    getCacheContent() {
        return this.container.innerHTML;
    }

    // 恢复缓存的对话内容
    restoreContent(html) {
        if (html && html.trim() !== '') {
            this.container.innerHTML = html;
            this.scrollToBottom();
        } else {
            this.reset();
        }
    }

    // 收集当前所有response的detail数据
    collectAllDetails() {
        const details = {};
        const responseElements = this.container.querySelectorAll('.response-content');
        responseElements.forEach((element) => {
            const guid = element.getAttribute('data-guid');
            if (guid && element.detailData) {
                details[guid] = element.detailData;
            }
        });
        return details;
    }

    // 恢复所有的detail数据到对应的DOM元素
    restoreAllDetails(details) {
        if (!details || typeof details !== 'object') return;
        const responseElements = this.container.querySelectorAll('.response-content');
        responseElements.forEach(element => {
            const guid = element.getAttribute('data-guid');
            if (guid && details[guid]) {
                element.detailData = details[guid];
            }
            // 重新绑定点击事件
            element.addEventListener('click', (e) => {
                if (e.target.closest('.ai-content-detail-tip')) {
                    const detailEvent = this.#event.onClickDetailEvent;
                    typeof detailEvent === "function" && detailEvent.call(this, e.target);
                }
            })
        });
    }

    get container() {
        return this.#eles.container;
    }

    constructor({ onClickDetailEvent = null }) {
        this.#event.onClickDetailEvent = onClickDetailEvent;
        this.container.addEventListener('click', (e) => {
            const target = e.target.closest('.query-title-img-size');
            if (target) {
                ImageCheckManager.setUrl(target.src);
            }
        })
    }

    scrollToBottom() {
        this.#eles.content.scrollTo({
            top: this.#eles.content.scrollHeight,
            behavior: 'smooth' // 启用平滑滚动，提升用户体验
        })
    }

    createQuestionItem(text, imgUrls) {
        let html = ``;
        if (Array.isArray(imgUrls) && imgUrls.length > 0) {
            html += `<div class="query-title-img">
                ${imgUrls.map(url => `<img src="${url}" class="query-title-img-size">`).join("")}
            </div>`;
        }
        if (text) {
            html += `<div class="query-title">${text}</div>`;
        }
        const temp = document.createElement('div');
        temp.className = 'query-section';
        temp.innerHTML = html;
        this.container.appendChild(temp);
        this.scrollToBottom();
    }

    createAnswerItem() {
        if (this.container.querySelector(".main-default")) {
            this.container.querySelector(".main-default").remove();
        }
        // 生成唯一的guid
        const guid = uuid();
        const html = `<div class="response-img">
                            <img src="/imags/hj.png" class="response-img-hj"/>
                        </div>
                        <div class="response-section">
                            <div class="cause-item">
                                <div class="cause-item-content">
                                    思考中<span class="cursor-base"></span>
                                </div>
                            </div>
                        </div>`;
        const temp = document.createElement('div');
        temp.className = 'response-content';
        temp.setAttribute('data-guid', guid);
        temp.innerHTML = html;
        temp.addEventListener('click', (e) => {
            if (e.target.closest('.ai-content-detail-tip')) {
                const detailEvent = this.#event.onClickDetailEvent;
                if (e.target.tagName == "svg") {
                    typeof detailEvent === "function" && detailEvent.call(this, e.target.parentElement);
                } else {
                    typeof detailEvent === "function" && detailEvent.call(this, e.target);
                }
            }
        })
        this.container.appendChild(temp);
        return temp;
    }

    error(text, temp) {
        const itemElE = temp.querySelector('.cause-item-content');
        itemElE.innerHTML = text;
    }

    async createAnswers(reader, temp, procesPromptManager) {
        const itemElE = temp.querySelector('.cause-item-content');
        const decoder = new TextDecoder();
        let text = "";
        let buffer = "";
        let index = 0;
        while (true) {
            const { done, value } = await reader.read();
            if (done) {
                index = 0;
                this.scrollToBottom();
                break;
            }
            buffer += decoder.decode(value, { stream: true });
            const events = buffer.split("\n\n");
            buffer = events.pop() || ""; // 最后一部分可能是残缺的，保留在 buffer 中等待下一次数据到来时继续拼接
            for (let i = 0; i < events.length; i++) {
                const line = events[i].trim();
                if (!line.startsWith("data:")) continue;

                const payload = line.slice(5).trim();
                if (!payload) continue;
                if (payload === "[DONE]") {
                    continue;
                }
                try {
                    const eventData = JSON.parse(payload);
                    if (eventData.type === 'message') {
                        procesPromptManager.show = false;
                        text += eventData.content || '';
                        const html = MarkdownItHelper.getHtml(text);

                        itemElE.innerHTML = html;
                    } else if (eventData.type === 'status') {
                        procesPromptManager.show = true;
                        procesPromptManager.value = eventData.message || '';
                    }
                }
                catch (ex) {
                    console.error('SSE 事件解析失败:', ex, payload);
                    throw new Error("数据解析失败，请稍后重试！");
                }
            }
            if (index % 8 === 0) { // 每接收5次数据就滚动到底部，保持最新内容可见
                this.scrollToBottom();
            }
        }
        buffer += decoder.decode();
    }

    setDetail(temp, data) {
        temp.detailData = data;
    }
}

class ThemeManager {
    #eles = {
        container: document.querySelector(".theme-list"),
    }

    #themes = [];
    #currentThemeId = null;
    #sessionIds = {}; // 存储每个主题的 sessionId
    #contentCache = {}; // 存储每个主题的对话内容
    #imageUrlsCache = {}; // 存储每个主题的图片 URLs
    #detailCache = {}; // 存储每个主题的 detail 数据
    #isNewAddPromptCache = {}; // 存储每个主题是否需要新的 prompt

    get container() {
        return this.#eles.container;
    }

    #init() {
        const data = Api.GetTheme();
        this.#themes = data;

        // 初始化每个主题的 sessionId 和 isNewAddPromptCache
        data.forEach(theme => {
            this.#sessionIds[theme.resource_detail_id] = uuid();
            this.#isNewAddPromptCache[theme.resource_detail_id] = true; // 默认都需要 prompt
        });

        // 渲染主题列表
        this.#renderThemeList();

        // 默认选中第一个主题（不触发回调）
        if (data.length > 0) {
            this.#currentThemeId = data[0].resource_detail_id;
            const selectedItem = this.container.querySelector(`[data-theme-id="${this.#currentThemeId}"]`);
            if (selectedItem) {
                selectedItem.classList.add('active');
            }
        }
    }

    #renderThemeList() {
        this.container.innerHTML = this.#themes.map(theme =>
            `<div class="theme-item" data-theme-id="${theme.resource_detail_id}">
                ${theme["05b0e93e-4769-4de4-8b50-dea3868a6404"]}
            </div>`
        ).join("");

        // 注意：不在这里绑定事件，由外部通过setOnThemeChange设置
    }

    // 设置主题切换回调
    setOnThemeChange(callback) {
        this.container.querySelectorAll('.theme-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const themeId = e.currentTarget.getAttribute('data-theme-id');
                this.selectTheme(themeId, callback);
            });
        });
    }

    selectTheme(themeId, onThemeChange) {
        // 如果是同一个主题，不做处理
        if (this.#currentThemeId === themeId) {
            return;
        }

        const oldThemeId = this.#currentThemeId;

        // 更新选中状态
        this.container.querySelectorAll('.theme-item').forEach(item => {
            item.classList.remove('active');
        });
        const selectedItem = this.container.querySelector(`[data-theme-id="${themeId}"]`);
        if (selectedItem) {
            selectedItem.classList.add('active');
        }

        // 回调通知主题切换，传递旧主题ID和新主题ID（在更改 currentThemeId 之前）
        if (typeof onThemeChange === 'function') {
            onThemeChange(oldThemeId, themeId);
        }

        // 最后才更改当前主题ID
        this.#currentThemeId = themeId;
    }

    constructor() {
        this.#init();
    }

    get value() {
        return this.#currentThemeId;
    }

    get theme() {
        return this.#themes.find(t => t.resource_detail_id === this.#currentThemeId)
    }

    get sessionId() {
        return this.#sessionIds[this.#currentThemeId] || uuid();
    }

    get prompt() {
        const theme = this.#themes.find(t => t.resource_detail_id === this.#currentThemeId);
        return theme ? theme["d896c0fb-a91b-45ec-bbcb-66170de4a7c9"] : "";
    }

    // 获取当前主题是否需要 prompt（首次问答）
    get isNewAdd() {
        return this.#isNewAddPromptCache[this.#currentThemeId] !== false;
    }

    // 设置当前主题的 isNewAdd 状态
    set isNewAdd(value) {
        if (this.#currentThemeId) {
            this.#isNewAddPromptCache[this.#currentThemeId] = value;
        }
    }

    // 更新当前主题的 sessionId（点击新话题时）
    refreshCurrentSessionId() {
        if (this.#currentThemeId) {
            this.#sessionIds[this.#currentThemeId] = uuid();
            this.#isNewAddPromptCache[this.#currentThemeId] = true; // 新话题需要 prompt
        }
    }

    // 保存主题的对话内容
    saveContent(content, themeId) {
        const targetThemeId = themeId || this.#currentThemeId;
        if (targetThemeId) {
            this.#contentCache[targetThemeId] = content;
        }
    }

    // 保存主题的图片 URLs
    saveImageUrls(urls, themeId) {
        const targetThemeId = themeId || this.#currentThemeId;
        if (targetThemeId) {
            this.#imageUrlsCache[targetThemeId] = urls || [];
        }
    }

    // 保存当前主题的对话内容
    saveCurrentContent(content) {
        this.saveContent(content, this.#currentThemeId);
    }

    // 获取指定主题的对话内容
    getThemeContent(themeId) {
        return this.#contentCache[themeId] || '';
    }

    // 获取指定主题的图片 URLs
    getThemeImageUrls(themeId) {
        return this.#imageUrlsCache[themeId] || [];
    }

    // 保存主题的 detail 数据
    saveDetails(details, themeId) {
        const targetThemeId = themeId || this.#currentThemeId;
        if (targetThemeId) {
            this.#detailCache[targetThemeId] = details || [];
        }
    }

    // 获取指定主题的 detail 数据
    getThemeDetails(themeId) {
        return this.#detailCache[themeId] || [];
    }

    // 清除当前主题的缓存
    clearCurrentCache() {
        if (this.#currentThemeId) {
            delete this.#contentCache[this.#currentThemeId];
            // 也清除图片 URLs 缓存
            delete this.#imageUrlsCache[this.#currentThemeId];
            // 清除 detail 数据缓存
            delete this.#detailCache[this.#currentThemeId];
            // 重置 isNewAdd 为 true，因为是新话题
            this.#isNewAddPromptCache[this.#currentThemeId] = true;
        }
    }

    tips() {
        zlHint.ShowHint("请选择左侧对话列表")
    }
}

class ContentSourceDetailManager{
    #eles = {
        container: null,
        closeBtn: null,
        bodyContent: null
    }

    get container() {
        return this.#eles.container;
    }

    constructor() {
        this.#eles.container = document.querySelector(".sidebar");
        this.#eles.closeBtn = this.#eles.container.querySelector(".sidebar-close");
        this.#eles.bodyContent = this.#eles.container.querySelector(".sidebar-body");
        this.#eles.shawdow = this.#eles.container.querySelector(".sidebar-page");
        this.#eventInit();
    }

    open() {
        this.container.style.display = "";
    }

    close() {
        this.container.style.display = "none";
        this.#eles.bodyContent.innerHTML = "";
    }

    #eventInit() {
        this.#eles.closeBtn.addEventListener('click', () => {
            this.close();
        });
        this.#eles.shawdow.addEventListener('click', (e) => {
            this.close();
        });
    }

    loadDetail(datas, detailName) {
        this.#eles.bodyContent.innerHTML = "";
        if (!Array.isArray(datas) || datas.length === 0) return;
        const bodyEle = this.#eles.bodyContent;
        if (detailName) {
            const detailNameEle = this.#eles.container.querySelector(".sidebar-detail-name");
            detailNameEle.innerHTML = detailName;
        }
        datas.forEach(data => {
            const formEle = document.createElement('div');
            formEle.className = "sidebar-form";
            for (let key in data) {
                if (key === "detail_name" || key === "resource_detail_id"
                    || key === "资源明细ID" || key === "resource_view_id" || key === "resource_type_id" || key === "文档ID") continue;
                if (data[key] === null || data[key] === undefined) continue;
                const itemEle = document.createElement('div');
                itemEle.className = "sidebar-item";
                const nameEle = document.createElement('div');
                nameEle.className = "sidebar-label";
                nameEle.innerHTML = key + "：";
                const valueEle = document.createElement('div');
                valueEle.className = "sidebar-value";

                const val = data[key];

                const renderFileItem = (item) => {
                    const uds = webapi.udsCode;
                    const filePath = item.file_path;
                    const fileName = item.file_name;
                    const id = item.id;
                    const href = `/FileRoute?udsCode=${uds}&filePath=ServerFile/${filePath}/${id}&fileAlias=${fileName}`;
                    const a = document.createElement('a');
                    a.href = href;
                    a.innerHTML = fileName || '下载文件';
                    a.target = '_blank';
                    if (fileName) a.setAttribute('download', fileName);
                    a.className = 'sidebar-file-link';
                    const wrap = document.createElement('div');
                    wrap.appendChild(a);
                    valueEle.appendChild(wrap);
                };

                if (Array.isArray(val)) {
                    // 可能是文件列表
                    val.forEach(item => {
                        if (item && (item.file_name || item.fileAlias)) {
                            renderFileItem(item);
                        } else {
                            const p = document.createElement('div');
                            try { p.innerHTML = JSON.stringify(item); } catch (e) { p.innerHTML = String(item); }
                            valueEle.appendChild(p);
                        }
                    });
                } else if (typeof val === 'object') {
                    // 单个文件对象或其他对象
                    if (val.file_name || val.fileAlias) {
                        renderFileItem(val);
                    } else {
                        try {
                            valueEle.innerHTML = JSON.stringify(val);
                        } catch (e) {
                            valueEle.innerHTML = String(val);
                        }
                    }
                } else {
                    valueEle.innerHTML = val || "";
                }

                itemEle.appendChild(nameEle);
                itemEle.appendChild(valueEle);
                formEle.appendChild(itemEle);
            }
            bodyEle.appendChild(formEle);
        })
    }
}

class ProcesPromptManager {
    #eles = {
        container: null
    }

    constructor() {
        this.#eles.container = document.querySelector(".ready-info");
    }

    set show(value) {
        if (value) {
            this.#eles.container.style.display = "";
        } else {
            this.#eles.container.style.display = "none";
        }
    }

    set value(val) {
        this.#eles.container.innerText = val;
    }
}

export class AisearchPage extends Startup {
    static _instance;

    static {
        if (!AisearchPage._instance) {
            AisearchPage._instance = new AisearchPage();
        }
        AisearchPage._instance.Start();
    }
    Start() {
        super.Start();
        const imageCheckManager = new ImageCheckManager();
        const themeManager = new ThemeManager();
        const contentManager = new ContentManager({
            onClickDetailEvent: async (detailData) => {
                const ids = detailData.getAttribute('data-id');
                const jIdS = JSON.parse(ids);
                const detailName = detailData.innerText;
                const info = await Api.GetLastRelevantContent(themeManager.sessionId, jIdS);
                if (info.length === 0) return;
                contentSourceDetailManager.open();
                contentSourceDetailManager.loadDetail(info, detailName);
            }
        });
        const contentSourceDetailManager = new ContentSourceDetailManager();
        const procesPromptManager = new ProcesPromptManager();
        let fileManager, searchManager, addNewChat;

        // 设置主题切换回调
        themeManager.setOnThemeChange((oldThemeId, newThemeId) => {
            // 保存旧主题的对话内容和图片（指定 oldThemeId）
            if (oldThemeId) {
                const currentContent = contentManager.getCacheContent();
                themeManager.saveContent(currentContent, oldThemeId);
                // 保存当前的图片 URLs
                const currentImageUrls = fileManager.getImageUrls();
                themeManager.saveImageUrls(currentImageUrls, oldThemeId);
                // 保存当前的 detail 数据
                const currentDetails = contentManager.collectAllDetails();
                themeManager.saveDetails(currentDetails, oldThemeId);
                // 清楚侧边栏内容
                contentSourceDetailManager.close();
            }

            // 恢复新主题的对话内容
            const cachedContent = themeManager.getThemeContent(newThemeId);
            contentManager.restoreContent(cachedContent);
            // 恢复新主题的 detail 数据
            const cachedDetails = themeManager.getThemeDetails(newThemeId);
            contentManager.restoreAllDetails(cachedDetails);

            // 重置输入框和文件
            fileManager.reset();
            searchManager.reset();
            searchManager.setSureBtnEnabled(false);
        });

        fileManager = new FileManager({
            onFileChange: (files) => {
                let isEnabled = false;
                if (files.length > 0) {
                    isEnabled = true;
                }
                const val = searchManager.value;
                if (val && val.trim() != "") {
                    isEnabled = true;
                }
                searchManager.setSureBtnEnabled(isEnabled);
            }
        });
        addNewChat = new AddNewChat({
            onClickEvent: () => {
                // 点击新话题时，刷新当前主题的 sessionId
                themeManager.refreshCurrentSessionId();
                // 清除当前主题的缓存
                themeManager.clearCurrentCache();
                contentManager.reset();
                fileManager.reset();
                searchManager.reset();
                searchManager.setSureBtnEnabled(false);
            }
        });
        let isStop = false;
        searchManager = new SearchManager({
            onEnterEvent: async (text, option) => {
                let isNext = true;
                if (option.isStop) {
                    isStop = true;
                    Api.StopChatAnswer();
                    return;
                }
                if ((!text || text.trim() == "") && fileManager.value.length === 0) {
                    isNext = false;
                }
                if (isNext === false) {
                    return;
                }
                if (!themeManager.value) {
                    themeManager.tips();
                    option.isClear = false;
                    return;
                }
                contentManager.createQuestionItem(text, fileManager.imgFilesUrls);
                const itemElE = contentManager.createAnswerItem();
                contentManager.scrollToBottom();
                const para = {
                    userMsg: text,
                    sessionId: themeManager.sessionId,
                    themeid: themeManager.value,
                    file: fileManager.value
                };
                // 使用 themeManager.isNewAdd 判断当前主题是否首次问答
                if (themeManager.isNewAdd) {
                    para.prompt = themeManager.prompt;
                    // 发送后设置为 false，表示已经不是首次了
                    themeManager.isNewAdd = false;
                }
                const isall = Api.isAllCircle();
                if (isall) {
                    webapi.udsCode = themeManager.theme.udsCode;
                }

                try {
                    searchManager.searchStatus = 1;
                    fileManager.resetHtml();
                    const reader = await Api.GetChatReader(para);
                    procesPromptManager.value = "正在准备请求...";
                    procesPromptManager.show = true;
                    await contentManager.createAnswers(reader, itemElE, procesPromptManager);
                } catch (ex) {
                    option.isStop = true;
                    if (isStop) {
                        isStop = false;
                        contentManager.error("已暂停生成", itemElE);
                    } else {
                        contentManager.error("出现错误，请稍后重试！", itemElE);
                    }
                } finally {
                    procesPromptManager.show = false;
                    fileManager.reset();
                    // 保存当前对话内容和图片到缓存
                    const currentContent = contentManager.getCacheContent();
                    themeManager.saveCurrentContent(currentContent);
                    const currentImageUrls = fileManager.getImageUrls();
                    themeManager.saveImageUrls(currentImageUrls);
                    searchManager.searchStatus = 0;
                    searchManager.setSureBtnEnabled(false);
                }
                try {
                    if (option.isStop) { return }
                    // 保存 detail 数据到缓存
                    const currentDetails = contentManager.collectAllDetails();
                    themeManager.saveDetails(currentDetails);
                } catch (ex) {

                }
            },
            onValueChangeEvent: (val) => {
                let isEnabled = false;
                if (val && val.trim() != "") {
                    isEnabled = true;
                }
                if (fileManager.value.length > 0) {
                    isEnabled = true;
                }
                searchManager.setSureBtnEnabled(isEnabled);
            },
            onPasteEvent: (files) => {
                fileManager.addFiles(files);
            }
        });
    }
}