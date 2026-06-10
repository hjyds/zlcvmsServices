import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsDynamicComponent } from "/runtime/module/zlhrscomponentcore.js?v=[import-ver]";
//import { zlHtmlElement, zlHrsElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { FileApi } from "/runtime/api/doctreeapi.js?v=[import-ver]";
import { EventHelper } from "/runtime/utils/corehelper.js?v=[import-ver]";

export class zlMedia extends zlHrsDynamicComponent {

    _option;
    _readOnly;
    _videoContainer;

    static links = {
        css: [
            "/runtime/module/zldoclib-media/zlmedia.css?v=[import-ver]"],
        js: [],
    }
    static {
        zlHtmlElement.zlCustomRegister('zl-media', zlMedia);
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

        this._videoContainer = document.createElement("video");

        this._videoContainer.classList.add("zl-media-video");

        this._videoContainer.setAttribute("controls", "");
        this._videoContainer.setAttribute("autoplay", "");
        this._videoContainer.setAttribute("playsinline", "");

        this.appendChild(this._videoContainer);
         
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

        this._videoContainer.setAttribute("src", option.DocPath);
    }
     

    get onlyRead() {
        return this._readOnly;
    }

    set onlyRead(val) {
        if (this._readOnly === val) return;

        this._readOnly = val;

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

    Unload() {
        super.Unload();

        this._videoContainer.pause();
    }

    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister("zl-media", zlMedia);
    }

}

//zlHtmlElement.zlCustomRegister("zl-media", zlMedia);