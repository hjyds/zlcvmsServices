import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsDynamicComponent } from "/runtime/module/zlhrscomponentcore.js?v=[import-ver]";
//import { zlHtmlElement, zlHrsElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { FileApi } from "/runtime/api/doctreeapi.js?v=[import-ver]";
import { EventHelper } from "/runtime/utils/corehelper.js?v=[import-ver]";

export class zlAudio extends zlHrsDynamicComponent {


    _option;
    _readOnly;
    _audioContainer;
    _soundCanvas;
    _soundCtx;

    _audioContext;
    _analyser;
    _source;
    _dataArray;
    _audioBuffer;
    _isAnalyzing = false;
    _bufferLength = 0;

    static links = {
        css: [
            "/runtime/module/zldoclib-audio/zlAudio.css?v=[import-ver]"],
        js: [],
    }
    static {
        zlHtmlElement.zlCustomRegister('zl-audio', zlAudio);
    }
    constructor() {
        super();
        this._waitPromise = Promise.withResolvers();
    }

    /**
     * 渲染html
     */
    Render(event) {
        super.Render(event);

        if (this.isRender) {
            return;
        }
        let _this = this;
        this._soundCanvas = document.createElement("canvas");
        this._soundCanvas.classList.add("zl-media-audio-canvas");
        this.appendChild(this._soundCanvas);

        this._soundCtx = this._soundCanvas.getContext("2d");

        this._audioContainer = document.createElement("audio");

        this._audioContainer.classList.add("zl-media-audio");

        this._audioContainer.setAttribute("controls", "");
        this._audioContainer.setAttribute("autoplay", "");
        this._audioContainer.setAttribute("playsinline", "");

        this.appendChild(this._audioContainer);

        this._soundCanvas.width = this._soundCanvas.clientWidth * 2;
        this._soundCanvas.height = this._soundCanvas.clientHeight * 2;

        // 事件监听
        this._audioContainer.addEventListener('play', () => {
            if (!_this._audioContext) {
                _this.#initAudioContext();
                _this.#connectAudioNodes();
            }
            _this._isAnalyzing = true;
            _this.#drawWaveform();
        });

        this._audioContainer.addEventListener('pause', () => {
            _this._isAnalyzing = false;
        });
         
    }

            // 初始化音频上下文和分析器
    #initAudioContext() {
        this._audioContext = new (window.AudioContext || window.webkitAudioContext)();
        this._analyser = this._audioContext.createAnalyser();
        this._analyser.fftSize = 2048; // 设置FFT大小（影响数据精度）
        this._bufferLength = this._analyser.frequencyBinCount;
        this._dataArray = new Float32Array(this._bufferLength);
    }

    // 连接音频路由
    #connectAudioNodes() {
        // 创建媒体元素源节点
        this._source = this._audioContext.createMediaElementSource(this._audioContainer);
        // 构建音频处理链：音频源 → 分析器 → 输出
        this._source.connect(this._analyser);
        this._analyser.connect(this._audioContext.destination);
    }

        // 绘制波形
    #drawWaveform() {
        if (!this._isAnalyzing) return;

        requestAnimationFrame(() => {
            this.#drawWaveform();
        });

        this._analyser.getFloatTimeDomainData(this._dataArray);

        this._soundCtx.clearRect(0, 0, this._soundCanvas.width, this._soundCanvas.height);
        this._soundCtx.beginPath();
        const sliceWidth = this._soundCanvas.width * 1.0 / this._bufferLength;
        let x = 0;

        for (let i = 0; i < this._bufferLength; i++) {
            const v = this._dataArray[i] * 200; // 放大振幅
            const y = this._soundCanvas.height / 2 + v;
            if (i === 0) {
                this._soundCtx.moveTo(x, y);
            } else {
                this._soundCtx.lineTo(x, y);
            }
            x += sliceWidth;
        }
        this._soundCtx.lineTo(this._soundCanvas.width, this._soundCanvas.height / 2);
        this._soundCtx.strokeStyle = '#43525d';
        this._soundCtx.lineWidth = 1;
        this._soundCtx.stroke();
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

        this._audioContainer.setAttribute("src", option.DocPath);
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

        this._audioContainer.pause();
    }


    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister("zl-audio", zlAudio);
    }
}

//zlHtmlElement.zlCustomRegister("zl-audio", zlAudio);