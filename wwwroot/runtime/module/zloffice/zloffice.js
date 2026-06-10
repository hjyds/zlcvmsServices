import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { HrsResource } from "/runtime/utils/hrsresource.js?v=[import-ver]";
import { FileApi } from "/runtime/api/doctreeapi.js?v=[import-ver]";

export class zlOffice extends zlHrsElement {

    constructor() {
        super();
    }

    static links = {
        css: [
            "/runtime/module/zloffice/zloffice.css?v=[import-ver]",
        ],
        js: [],
    };

    AllowEdit = true;

    #container = null;
    #isEdit = false;
    set onlyRead(val) {
        if (val == !this.#isEdit) return;
        this.#isEdit = !val;
        this.#InitOnlyoffice();
    }

    set coordinationId(val) {
        this.#options.coordinationId = val;
    }

    //配置
    #options = {};

    #onlyofficeConfig = {
        resourceUrl:
            "https://docs.zsk.zlsoft.com:8444/web-apps/apps/api/documents/api.js",
        callbackUrl: "/api/OnlyOfficeProxy/OnlyOfficeWebEditor",
        //callbackUrl: "http://192.168.32.41:8889/api/OnlyOfficeProxy/OnlyOfficeWebEditor",
        id: "zl-office-" + this.#randomString(6),
    };

    #onlyofficeInstance = null;

    connectedCallback() { }

    /**
     * 创建容器
     */
    #CreateContainer() {
        if (this.#container) return;
        this.#container = document.createElement("div");
        this.#container.classList.add("zl-office-container");
        //将container插入为第一个子元素
        this.insertBefore(this.#container, this.firstChild);
    }

    async Init({
        Id,
        DocPath,
        FileName,
        Suffix,
        StorageTag,
        CoordinationId
    }) {
        this.#options.id = Id;
        this.#options.docPath = DocPath;
        this.#options.suffix = Suffix;
        this.#options.fileName = FileName;
        this.#options.coordinationId = CoordinationId;
        this.#options.userId = HrsSecurity.User().account;
        this.#options.userName = HrsSecurity.User().staff_name;
        this.#options.storageTag = StorageTag;
        this.#CreateContainer();
        await this.#InitDom();
    }

    /**初始化事件 */
    #InitEvent() {
        this.#container.onclick = e => {
            const target = e.target;
            const classList = e.target.classList || [];
        };
    }

    /**初始化onlyoffice */
    async #InitOnlyoffice() {
        this.#onlyofficeConfig.id = "zl-office-" + this.#randomString(6);
        this.#container.innerHTML = `<div id="${this.#onlyofficeConfig.id
            }" class="zl-office-container"></div>`;

        if (typeof DocsAPI === "undefined") {
            await this.#loadJS(this.#onlyofficeConfig.resourceUrl);
        }

        let documentType = "";
        switch (this.#options.suffix) {
            case "doc":
                documentType = "word";
                break;
            case "ppt":
                documentType = "slide";
                break;
            case "xls":
                documentType = "cell";
                break;
            case "docx":
                documentType = "word";
                break;
            case "pptx":
                documentType = "slide";
                break;
            case "xlsx":
                documentType = "cell";
                break;
            default:
        }

        let mode = "view";
        if (this.#isEdit) {
            mode = "edit";
        }
        let key = this.#options.coordinationId;
        if (this.#options.coordinationId) {
            key = this.#options.id + "zl2onlyo" + this.#options.storageTag + "zl2onlyo" + this.#options.coordinationId + "zl2onlyo" + webapi.udsCode;
        }

        let type = "desktop";
        if (
            /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
                navigator.userAgent,
            )
        ) {
            type = "mobile";
        }
        const host = location.origin;
        //const host = "http://192.168.32.41:8889";// location.origin;
        //debugger;
        const url = host + this.#options.docPath;
        const callBack = host + this.#onlyofficeConfig.callbackUrl;

        const config = {
            height: "100%",
            width: "100%",
            documentType: documentType,
            type: type,
            document: {
                fileType: this.#options.suffix,
                key: key,
                title: this.#options.fileName,
                url: url,
                permissions: {
                    reader: true,
                    download: false,
                    edit: true, //编辑
                    print: true,
                    review: true,
                    rename: false,
                    changeHistory: true,
                    fillForms: true,
                    comment: true, //讨论
                },
            },
            editorConfig: {
                mode: mode,
                canAutosave: true,
                canCoAuthoring: true,
                callbackUrl: callBack,
                createUrl: "",
                lang: "zh-CN",
                location: "zh-CN",
                user: {
                    id: this.#options.userId,
                    firstname: this.#options.userName,
                    name: this.#options.userName,
                },
                customization: {
                    chat: true,
                    comments: true,
                    goback: false,
                    compactToolbar: true,
                    about: false,
                    leftMenu: true,
                    rightMenu: false,
                    toolbar: true,
                    header: false,
                    autosave: true,
                    showReviewChanges: true,
                    forcesave: false,
                    logo: {
                        visible: false,
                    },
                },
            },
            events: {
                onAppReady: function () { },
                onDownloadAs: (event) => {
                    const fileType = event.data.fileType
                    const url = event.data.url
                    console.log(`ONLYOFFICE Document Editor create file: ${url}`);
                }
            },
        };
        const token = FileApi.GetOnlyOfficeToken(config);
        config.token = token;

        // const config = this.#onlyofficeConfig.config;
        this.#onlyofficeInstance = new DocsAPI.DocEditor(
            this.#onlyofficeConfig.id,
            config,
        );
    }

    /**初始化dom */
    async #InitDom() {
        await this.#InitOnlyoffice();
        this.#InitEvent();
    }

    #randomString(length) {
        return Math.random()
            .toString(36)
            .substring(2, 2 + length);
    }

    #loadJS(url, async = true) {
        return new Promise((resolve, reject) => {
            let scriptEle = document.createElement("script");

            scriptEle.setAttribute("src", url);
            scriptEle.setAttribute("type", "text/javascript");
            scriptEle.setAttribute("async", async);

            document.body.appendChild(scriptEle);

            // success event
            scriptEle.addEventListener("load", () => {
                console.log("File loaded");
                resolve();
            });
            // error event
            scriptEle.addEventListener("error", ev => {
                console.log("Error on loading file", ev);
                reject();
            });
        });
    }


    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-office', zlOffice);
    }
}

//zlHtmlElement.zlCustomRegister(
//    "zl-office",
//    zlOffice
//);
