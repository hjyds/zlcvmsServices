import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsDynamicComponent } from "/runtime/module/zlhrscomponentcore.js?v=[import-ver]";
//import { zlHrsElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { FileApi } from "/runtime/api/doctreeapi.js?v=[import-ver]";
import { EventHelper } from "/runtime/utils/corehelper.js?v=[import-ver]";

export class zlFlow extends zlHrsDynamicComponent {


    _option;
    _flowContainer;
    _waitPromise;
    _readOnly;

    static links = {
        css: [
            "/runtime/module/zldoclib-flow/zlflow.css?v=[import-ver]"],
        js: [],
    }
    static {
        zlHtmlElement.zlCustomRegister('zl-flow', zlFlow);
    }
    constructor() {
        super();
        this._waitPromise = Promise.withResolvers();
    }

    get AllowEdit() {
        return true;
    }
    /**
     * 渲染html
     */
    Render(event) {
        super.Render(event);

        if (this.isRender) {
            return;
        }

        this._flowContainer = document.createElement("iframe");
        this._flowContainer.classList.add("zl-flow-frame");
        this._flowContainer.setAttribute("src", "/lib/flowchart-1.0.0/index.html?demo=1&lang=zh&offline=1&dev=1&local=1&ui=default&preview=1&sketch=1");//preview模式
        //this._flowContainer.setAttribute("src", "/lib/flowchart-1.0.0/index.html?demo=1&lang=zh&offline=1&dev=1&ui=default&sketch=1");
        this.append(this._flowContainer);

        let _this = this;

        this._flowContainer.addEventListener('load', (e) => {
            this._waitPromise.resolve(1);
        });

        //超时自动解锁
        setTimeout(() => {
            this._waitPromise.resolve(1);
        }, 3000);
    }


    /**
     * {
            Id: "文件ID",
            DocPath: srcFile,
            StorageTag: "文件相对路径",
            Suffix: "文件扩展名称",
            FileName: "文件显示名称",
        }
     * @param {any} option
     */

    _flowContent;

    Init(option) {
        let _this = this;
        this._option = option;

        this._waitPromise.promise.then((par) => {
            //读取文件内容
            let fileContent = FileApi.GetFileContent(option.Id, option.StorageTag);

            this._flowContent = fileContent.content;

            this._flowContainer.contentWindow.FlowView(this._flowContent);
        });
    }

    get fileBlob() {
        let content = this._flowContainer.contentWindow.GetFlowData();
        this._flowContent = content;

        const blob = new Blob([content], { type: 'text/plain' });
        const file = new File([blob], this._option.Id);
        return file;
    }

    get onlyRead() {
        return this._readOnly;
    }

    set onlyRead(val) {
        if (this._readOnly === val) return;

        this._readOnly = val;
        this._waitPromise = Promise.withResolvers();

        if (val) {
            this.#reload(false);
        }
        else {
            this.#reload(true);
        }

    }

    #reload(isEdit) {
        let url = "/lib/flowchart-1.0.0/index.html?demo=1&lang=zh&offline=1&dev=1&local=1&ui=default&preview=1&sketch=1";
        if (isEdit) url = "/lib/flowchart-1.0.0/index.html?demo=1&lang=zh&offline=1&dev=1&ui=default&sketch=1";

        this._flowContainer.setAttribute("src", url);

        this._waitPromise.promise.then((par) => {
            //读取文件内容
            if (isEdit) {
                this._flowContainer.contentWindow.FlowEditor(this._flowContent);
            }
            else {
                this._flowContainer.contentWindow.FlowView(this._flowContent);
            }
        });
    }



    /**
     * 初始化组件参数
     * @param {any} option
     * @returns
     */
    async InitOption(option) {
        return new Promise(async (resolve, reject) => {
            try {
                await super.InitOption(option).catch(e => { throw e });

                //this.#container = option?.container;
                resolve();
            }
            catch (error) {
                reject(error);
            }
        });
    }


    async DataRender() {
        await super.DataRender();
    }


    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister("zl-flow", zlFlow);
    }

}

//zlHtmlElement.zlCustomRegister("zl-flow", zlFlow);