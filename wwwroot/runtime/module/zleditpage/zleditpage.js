import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsElement, ElementFactory } from "/runtime/module/elementBase.js?v=[import-ver]";
import { zlCktext } from "/runtime/module/zlcktext/zlcktext.js?v=[import-ver]";
import { HtmlRender } from "/runtime/utils/corehelper.js?v=[import-ver]";
import { ResourceApi } from "/runtime/api/hrsqmapi.js?v=[import-ver]";
import { FileApi } from "/runtime/api/doctreeapi.js?v=[import-ver]";
import { publicConstVar } from "/runtime/utils/resconstvar.js?v=[import-ver]";
import { ReletionLinkChange } from "/runtime/utils/relation.js?v=[import-ver]";
import { Marks } from "/runtime/utils/marks.js?v=[import-ver]";

/** 
 * 页面内容元素
 * @extends zlHrsElement
 */
export class ZLEditPage extends zlHrsElement {

    #obsGroup;
    static links = {
        css: [
            "/runtime/layout/layoutbase.css?v=[import-ver]",
            "/runtime/module/zleditpage/zleditpage.css?v=[import-ver]"
        ],
        js: [
            "/lib/html2canvas-1.4.2/html2canvas.min.js",
            "/lib/htmldocx-5.37.0/html-docx.min.js",
        ],
    }

    #isContentChangsed = false; // 内容是否发生变化

    /**
     * 内容区域
     */
    #container;

    /**
     * 时候编辑状态
     */
    #isEdit = false;

    /**
     * files节点第0条数据
     */
    #currentFileData;
    /**
     * 内容数据,file的数据
     */
    #currentContentData;

    #openType;

    /**
     * 明细数据，可能是资源类型的这条数据的明细，也可能是资源类型下的明细的明细数据
     */
    #saveDetailData;

    #useTypeId;

    #modelResTypeId; // 模板的资源类型ID
    #modelResViewId;
    #modelResDetailId;
    /**模板的明细数据：这个只可能是资源类型的明细数据 */
    #moldelData;

    /**页面配置 */
    #pageConfig = {
        "纸张类型": "A4",
    };
    get ModelData() {
        if (!this.#moldelData) {
            this.#moldelData = this.GetModelData(this.#modelResDetailId);
        }
        return this.#moldelData;
    }

    #fnSaveDetailData;// 保存明细数据的回调函数
    #fnQuitEdit; // 退出编辑的回调函数
    #fnActiveEdit;// 激活编辑的回调函数

    displayDiv = null; // 新增展示div引用

    get AllowSwitchDomain() {
        return true;
    }

    constructor() {
        super();
    }

    /**
     * 渲染
     */
    Render(event) {
        super.Render(event);

        if (this.isRender) {
            if (event.isPropMatch("onlyread")) {
                //...
            }
            return;
        }

        let toolBar = "";
        if (!this.onlyread) {
            //<!--div class="tools-svg-select"><svg t="1730777969637" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="3739" width="16" height="16"><path d="M150.3 305.16c14.72-14.72 38.3-15.61 54.08-2.03l2.19 2.03L544.11 642.7l337.54-337.54c14.72-14.74 38.32-15.62 54.1-2.03l2.17 2.03c14.72 14.72 15.61 38.3 2.03 54.08l-2.03 2.19L586.3 713.04c-22.34 22.33-58.22 23.38-81.83 2.39l-2.55-2.39-351.64-351.63c-15.53-15.53-15.53-40.72 0-56.25h0.02z" p-id="3740" fill="currentColor"></path></svg></div-->
            toolBar = `
                    <div class="zl-tools">
                        <div class="zl-tool" id="configBar" >
                            <button class="tools-btn tools-design" id="editBtn" style="display: none;">
                                <div class="tools-edit-svg"><svg t="1740363458209" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="1613" width="16" height="16"><path d="M509.714286 676.571429l66.285714-66.285714-86.857143-86.857143-66.285714 66.285714 0 32 54.857143 0 0 54.857143 32 0zM761.142857 265.142857q-9.142857-9.142857-18.857143 0.571429l-200 200q-9.714286 9.714286-0.571429 18.857143t18.857143-0.571429l200-200q9.714286-9.714286 0.571429-18.857143zM806.857143 604.571429l0 108.571429q0 68-48.285714 116.285714t-116.285714 48.285714l-475.428571 0q-68 0-116.285714-48.285714t-48.285714-116.285714l0-475.428571q0-68 48.285714-116.285714t116.285714-48.285714l475.428571 0q36 0 66.857143 14.285714 8.571429 4 10.285714 13.142857 1.714286 9.714286-5.142857 16.571429l-28 28q-8 8-18.285714 4.571429-13.142857-3.428571-25.714286-3.428571l-475.428571 0q-37.714286 0-64.571429 26.857143t-26.857143 64.571429l0 475.428571q0 37.714286 26.857143 64.571429t64.571429 26.857143l475.428571 0q37.714286 0 64.571429-26.857143t26.857143-64.571429l0-72q0-7.428571 5.142857-12.571429l36.571429-36.571429q8.571429-8.571429 20-4t11.428571 16.571429zM752 182.857143l164.571429 164.571429-384 384-164.571429 0 0-164.571429zM1005.714286 258.285714l-52.571429 52.571429-164.571429-164.571429 52.571429-52.571429q16-16 38.857143-16t38.857143 16l86.857143 86.857143q16 16 16 38.857143t-16 38.857143z" p-id="1614" fill="currentColor"></path></svg></div>
                                <div class="tools-text">编辑</div>                                
                            </button>
                            <button class="tools-btn tools-save zl-primary" id="saveDetailBtn" style="display: none;">
                                <div class="tools-edit-svg"><svg t="1740383896574" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="5813" width="16" height="16"><path d="M917.333333 0h-810.666666C46.933333 0 0 46.933333 0 106.666667v810.666666C0 977.066667 46.933333 1024 106.666667 1024h810.666666c59.733333 0 106.666667-46.933333 106.666667-106.666667v-810.666666C1024 46.933333 977.066667 0 917.333333 0zM247.466667 85.333333h529.066666v277.333334c0 17.066667-12.8 29.866667-29.866666 29.866666h-469.333334c-17.066667 0-29.866667-12.8-29.866666-29.866666V85.333333zM938.666667 917.333333c0 12.8-8.533333 21.333333-21.333334 21.333334h-810.666666c-12.8 0-21.333333-8.533333-21.333334-21.333334v-810.666666c0-12.8 8.533333-21.333333 21.333334-21.333334h72.533333v277.333334c0 55.466667 42.666667 98.133333 98.133333 98.133333h469.333334c55.466667 0 98.133333-42.666667 98.133333-98.133333V85.333333h72.533333c12.8 0 21.333333 8.533333 21.333334 21.333334v810.666666z" fill="currentColor" p-id="5814"></path><path d="M652.8 341.333333c25.6 0 42.666667-17.066667 42.666667-42.666666V170.666667c0-25.6-17.066667-42.666667-42.666667-42.666667s-42.666667 17.066667-42.666667 42.666667v128c0 25.6 17.066667 42.666667 42.666667 42.666666z" fill="currentColor" p-id="5815"></path></svg></div>
                                <div class="tools-text">保存</div>                                
                            </button>
                            <button class="tools-btn" id="exportWordBtn" style="display: none;">
                                <div class="tools-edit-svg"><svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" t="1747885626818" class="icon" viewBox="0 0 1024 1024" version="1.1" p-id="6542" width="16" height="16"><path d="M658.285714 36.571429h-256a109.714286 109.714286 0 0 0 0 219.428571h256a109.714286 109.714286 0 0 0 0-219.428571z m292.571429 109.714285c-24.393143-24.393143-60.964571-36.571429-109.714286-36.571428-20.48 0-36.571429 16.091429-36.571428 36.571428s16.091429 36.571429 36.571428 36.571429c24.393143 0 42.678857 6.107429 54.857143 18.285714 12.178286 12.178286 18.285714 30.464 18.285714 54.857143v585.142857c0 24.393143-6.107429 42.678857-18.285714 54.857143-12.178286 12.178286-30.464 18.285714-54.857143 18.285714H182.857143c-24.393143 0-42.678857-6.107429-54.857143-18.285714-12.178286-12.178286-18.285714-30.464-18.285714-54.857143V256c0-24.393143 6.107429-42.678857 18.285714-54.857143 12.178286-12.178286 30.464-18.285714 54.857143-18.285714h18.285714c20.48 0 36.571429-16.091429 36.571429-36.571429s-16.091429-36.571429-36.571429-36.571428H182.857143c-48.749714 0-85.321143 12.178286-109.714286 36.571428-24.393143 24.393143-36.571429 60.964571-36.571428 109.714286v585.142857c0 48.749714 12.178286 85.321143 36.571428 109.714286 24.393143 24.393143 60.964571 36.571429 109.714286 36.571428h658.285714c48.749714 0 85.321143-12.178286 109.714286-36.571428 24.393143-24.393143 36.571429-60.964571 36.571428-109.714286V256c0-48.749714-12.178286-85.321143-36.571428-109.714286zM402.285714 109.714286h256c12.178286 0 21.321143 3.035429 27.428572 9.142857 6.107429 6.107429 9.142857 15.250286 9.142857 27.428571s-3.035429 21.321143-9.142857 27.428572c-6.107429 6.107429-15.250286 9.142857-27.428572 9.142857h-256c-12.178286 0-21.321143-3.035429-27.428571-9.142857-6.107429-6.107429-9.142857-15.250286-9.142857-27.428572s3.035429-21.321143 9.142857-27.428571c6.107429-6.107429 15.250286-9.142857 27.428571-9.142857z m-182.857143 292.571428h585.142858c20.48 0 36.571429 16.091429 36.571428 36.571429s-16.091429 36.571429-36.571428 36.571428H219.428571c-20.48 0-36.571429-16.091429-36.571428-36.571428s16.091429-36.571429 36.571428-36.571429z m0 146.285715h585.142858c20.48 0 36.571429 16.091429 36.571428 36.571428s-16.091429 36.571429-36.571428 36.571429H219.428571c-20.48 0-36.571429-16.091429-36.571428-36.571429s16.091429-36.571429 36.571428-36.571428z m0 146.285714h384c20.48 0 36.571429 16.091429 36.571429 36.571428s-16.091429 36.571429-36.571429 36.571429H219.428571c-20.48 0-36.571429-16.091429-36.571428-36.571429s16.091429-36.571429 36.571428-36.571428z" fill="currentColor" p-id="6543"></path></svg></div>
                                <div class="tools-text">导出Word</div>
                            </button>
                            <button class="tools-btn" id="editDetailFile" style="display: none;">
                                <div class="tools-edit-svg"><svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" t="1747885626818" class="icon" viewBox="0 0 1024 1024" version="1.1" p-id="6542" width="16" height="16"><path d="M658.285714 36.571429h-256a109.714286 109.714286 0 0 0 0 219.428571h256a109.714286 109.714286 0 0 0 0-219.428571z m292.571429 109.714285c-24.393143-24.393143-60.964571-36.571429-109.714286-36.571428-20.48 0-36.571429 16.091429-36.571428 36.571428s16.091429 36.571429 36.571428 36.571429c24.393143 0 42.678857 6.107429 54.857143 18.285714 12.178286 12.178286 18.285714 30.464 18.285714 54.857143v585.142857c0 24.393143-6.107429 42.678857-18.285714 54.857143-12.178286 12.178286-30.464 18.285714-54.857143 18.285714H182.857143c-24.393143 0-42.678857-6.107429-54.857143-18.285714-12.178286-12.178286-18.285714-30.464-18.285714-54.857143V256c0-24.393143 6.107429-42.678857 18.285714-54.857143 12.178286-12.178286 30.464-18.285714 54.857143-18.285714h18.285714c20.48 0 36.571429-16.091429 36.571429-36.571429s-16.091429-36.571429-36.571429-36.571428H182.857143c-48.749714 0-85.321143 12.178286-109.714286 36.571428-24.393143 24.393143-36.571429 60.964571-36.571428 109.714286v585.142857c0 48.749714 12.178286 85.321143 36.571428 109.714286 24.393143 24.393143 60.964571 36.571429 109.714286 36.571428h658.285714c48.749714 0 85.321143-12.178286 109.714286-36.571428 24.393143-24.393143 36.571429-60.964571 36.571428-109.714286V256c0-48.749714-12.178286-85.321143-36.571428-109.714286zM402.285714 109.714286h256c12.178286 0 21.321143 3.035429 27.428572 9.142857 6.107429 6.107429 9.142857 15.250286 9.142857 27.428571s-3.035429 21.321143-9.142857 27.428572c-6.107429 6.107429-15.250286 9.142857-27.428572 9.142857h-256c-12.178286 0-21.321143-3.035429-27.428571-9.142857-6.107429-6.107429-9.142857-15.250286-9.142857-27.428572s3.035429-21.321143 9.142857-27.428571c6.107429-6.107429 15.250286-9.142857 27.428571-9.142857z m-182.857143 292.571428h585.142858c20.48 0 36.571429 16.091429 36.571428 36.571429s-16.091429 36.571429-36.571428 36.571428H219.428571c-20.48 0-36.571429-16.091429-36.571428-36.571428s16.091429-36.571429 36.571428-36.571429z m0 146.285715h585.142858c20.48 0 36.571429 16.091429 36.571428 36.571428s-16.091429 36.571429-36.571428 36.571429H219.428571c-20.48 0-36.571429-16.091429-36.571428-36.571429s16.091429-36.571429 36.571428-36.571428z m0 146.285714h384c20.48 0 36.571429 16.091429 36.571429 36.571428s-16.091429 36.571429-36.571429 36.571429H219.428571c-20.48 0-36.571429-16.091429-36.571428-36.571429s16.091429-36.571429 36.571428-36.571428z" fill="currentColor" p-id="6543"></path></svg></div>
                                <div class="tools-text">配置文档</div>
                            </button>
                        </div>
                        <div id="designBar" style="display: none;">
                        <div style="position: absolute;left: 12px;top: 10px;color: var(--ContentAccent4);">输入"/"解锁更多功能 <span class="type-tips"></span></div>
                        <div class="lay_toolbar">
                                <button class="tools-btn" id="pageSetting">
                                    <div class="tools-edit-svg"><svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" t="1747885626818" class="icon" viewBox="0 0 1024 1024" version="1.1" p-id="6542" width="16" height="16"><path d="M658.285714 36.571429h-256a109.714286 109.714286 0 0 0 0 219.428571h256a109.714286 109.714286 0 0 0 0-219.428571z m292.571429 109.714285c-24.393143-24.393143-60.964571-36.571429-109.714286-36.571428-20.48 0-36.571429 16.091429-36.571428 36.571428s16.091429 36.571429 36.571428 36.571429c24.393143 0 42.678857 6.107429 54.857143 18.285714 12.178286 12.178286 18.285714 30.464 18.285714 54.857143v585.142857c0 24.393143-6.107429 42.678857-18.285714 54.857143-12.178286 12.178286-30.464 18.285714-54.857143 18.285714H182.857143c-24.393143 0-42.678857-6.107429-54.857143-18.285714-12.178286-12.178286-18.285714-30.464-18.285714-54.857143V256c0-24.393143 6.107429-42.678857 18.285714-54.857143 12.178286-12.178286 30.464-18.285714 54.857143-18.285714h18.285714c20.48 0 36.571429-16.091429 36.571429-36.571429s-16.091429-36.571429-36.571429-36.571428H182.857143c-48.749714 0-85.321143 12.178286-109.714286 36.571428-24.393143 24.393143-36.571429 60.964571-36.571428 109.714286v585.142857c0 48.749714 12.178286 85.321143 36.571428 109.714286 24.393143 24.393143 60.964571 36.571429 109.714286 36.571428h658.285714c48.749714 0 85.321143-12.178286 109.714286-36.571428 24.393143-24.393143 36.571429-60.964571 36.571428-109.714286V256c0-48.749714-12.178286-85.321143-36.571428-109.714286zM402.285714 109.714286h256c12.178286 0 21.321143 3.035429 27.428572 9.142857 6.107429 6.107429 9.142857 15.250286 9.142857 27.428571s-3.035429 21.321143-9.142857 27.428572c-6.107429 6.107429-15.250286 9.142857-27.428572 9.142857h-256c-12.178286 0-21.321143-3.035429-27.428571-9.142857-6.107429-6.107429-9.142857-15.250286-9.142857-27.428572s3.035429-21.321143 9.142857-27.428571c6.107429-6.107429 15.250286-9.142857 27.428571-9.142857z m-182.857143 292.571428h585.142858c20.48 0 36.571429 16.091429 36.571428 36.571429s-16.091429 36.571429-36.571428 36.571428H219.428571c-20.48 0-36.571429-16.091429-36.571428-36.571428s16.091429-36.571429 36.571428-36.571429z m0 146.285715h585.142858c20.48 0 36.571429 16.091429 36.571428 36.571428s-16.091429 36.571429-36.571428 36.571429H219.428571c-20.48 0-36.571429-16.091429-36.571428-36.571429s16.091429-36.571429 36.571428-36.571428z m0 146.285714h384c20.48 0 36.571429 16.091429 36.571429 36.571428s-16.091429 36.571429-36.571429 36.571429H219.428571c-20.48 0-36.571429-16.091429-36.571428-36.571429s16.091429-36.571429 36.571428-36.571428z" fill="currentColor" p-id="6543"></path></svg></div>
                                    <div class="tools-text">纸张设置</div>
                                </button>
                                <button class="tools-btn zl-primary" id="saveBtn"><svg t="1740383896574" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="5813" width="16" height="16"><path d="M917.333333 0h-810.666666C46.933333 0 0 46.933333 0 106.666667v810.666666C0 977.066667 46.933333 1024 106.666667 1024h810.666666c59.733333 0 106.666667-46.933333 106.666667-106.666667v-810.666666C1024 46.933333 977.066667 0 917.333333 0zM247.466667 85.333333h529.066666v277.333334c0 17.066667-12.8 29.866667-29.866666 29.866666h-469.333334c-17.066667 0-29.866667-12.8-29.866666-29.866666V85.333333zM938.666667 917.333333c0 12.8-8.533333 21.333333-21.333334 21.333334h-810.666666c-12.8 0-21.333333-8.533333-21.333334-21.333334v-810.666666c0-12.8 8.533333-21.333333 21.333334-21.333334h72.533333v277.333334c0 55.466667 42.666667 98.133333 98.133333 98.133333h469.333334c55.466667 0 98.133333-42.666667 98.133333-98.133333V85.333333h72.533333c12.8 0 21.333333 8.533333 21.333334 21.333334v810.666666z" fill="currentColor" p-id="5814"></path><path d="M652.8 341.333333c25.6 0 42.666667-17.066667 42.666667-42.666666V170.666667c0-25.6-17.066667-42.666667-42.666667-42.666667s-42.666667 17.066667-42.666667 42.666667v128c0 25.6 17.066667 42.666667 42.666667 42.666666z" fill="currentColor" p-id="5815"></path></svg>保存</button>
                                <button class="tools-btn" id="cancelBtn"><svg t="1740384171004" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="7739" width="16" height="16"><path d="M128 128a42.666667 42.666667 0 0 0-42.666667 42.666667v682.666666a42.666667 42.666667 0 0 0 42.666667 42.666667h426.666667v-85.333333H170.666667V213.333333h238.336l85.333333 85.333334H853.333333v213.333333h85.333334V256a42.666667 42.666667 0 0 0-42.666667-42.666667h-366.336l-85.333333-85.333333H128z m742.997333 640l90.538667 90.496-60.373333 60.330667-90.453334-90.453334-90.538666 90.453334-60.330667-60.330667L750.293333 768l-90.453333-90.496 60.330667-60.373333L810.666667 707.669333l90.496-90.538666 60.373333 60.373333-90.538667 90.453333z" fill="currentColor" p-id="7740"></path></svg>关闭</button>
                                <button class="tools-btn" id="clearBtn"><svg t="1740384210949" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="8889" width="16" height="16"><path d="M951.168 383.872c-5.056-7.936-12.16-14.336-20.672-18.56l-125.696-61.76 85.056-166.144c6.08-11.904 5.12-26.24-2.56-39.36-6.336-10.688-16.832-20.032-29.504-26.304-12.736-6.208-26.624-8.832-39.232-7.36-15.36 1.792-27.712 9.664-33.792 21.568l-84.992 165.952L564.544 185.472l0.064-0.256L558.72 182.656C557.888 182.208 557.12 181.888 556.224 181.504L556.032 181.44C555.52 181.184 555.072 180.992 554.624 180.864l0 0c-0.64-0.256-1.28-0.512-1.856-0.704L547.392 177.92 547.136 178.496c0 0-0.064 0-0.064 0L546.24 178.304C545.408 178.112 544.64 177.984 544 177.856 543.296 177.728 542.528 177.664 541.568 177.536L538.88 177.28c-0.512-0.064-1.088-0.064-1.92-0.064l-1.152 0c-0.64 0-1.344 0-1.728 0-1.088 0-2.112 0.064-2.88 0.128C530.432 177.408 529.6 177.472 528.832 177.536 528.064 177.664 527.232 177.792 525.376 178.112L521.792 178.944C521.024 179.136 520.32 179.328 519.296 179.648L518.528 179.904c-0.64 0.192-1.216 0.448-1.728 0.64C516.352 180.736 515.776 180.864 515.264 181.12l-5.312 2.56C509.376 184 508.8 184.32 507.968 184.832L504 187.52c-0.64 0.448-1.28 0.96-1.984 1.536C501.504 189.504 500.992 189.952 500.288 190.592 499.584 191.168 498.88 191.808 498.496 192.256 497.792 192.96 497.088 193.664 496.512 194.368 495.872 195.008 495.36 195.584 495.04 196.032 494.4 196.736 493.888 197.504 493.312 198.272 492.736 199.04 492.224 199.808 491.904 200.256 491.52 200.832 491.136 201.472 490.816 202.048l-0.384 0.64c-0.448 0.704-0.832 1.408-1.088 1.92l0 0c-22.208 42.24-50.56 82.56-84.224 119.872C404.608 325.056 404.032 325.632 403.84 325.888 382.272 349.632 358.4 372.288 332.864 393.408c-67.712 55.872-146.88 100.8-235.52 133.568-20.672 7.68-34.304 27.968-33.28 49.472C63.232 594.816 72.704 612.096 88.768 621.696l544.64 325.44c4.8 2.88 10.048 4.928 15.552 6.144 7.744 4.352 16.576 6.656 25.536 6.656 13.632 0 26.496-5.12 36.224-14.464 78.336-75.136 139.84-159.616 182.912-250.944C937.344 601.856 959.68 506.88 960 412.352 960.064 402.176 956.992 392.32 951.168 383.872zM636.992 742.016 636.992 742.016c9.856-9.472 15.424-22.08 15.552-35.584 0.192-13.504-5.056-26.304-14.784-35.904-19.904-19.904-52.736-20.288-73.152-0.768l-75.84 72.512-102.016-60.992 60.288-41.344c11.328-7.744 18.88-19.264 21.312-32.576 2.432-13.312-0.64-26.752-8.576-37.888-16.32-22.784-48.64-28.352-72.064-12.352l-97.28 66.688L223.168 583.552c64.32-31.36 123.584-69.248 176.448-112.832 18.88-15.616 36.928-31.936 53.696-48.512l359.36 200.64c-4.096 9.92-8.448 19.776-12.992 29.376-32.832 69.696-78.336 135.232-135.36 194.88l-84.48-50.496L636.992 742.016zM855.552 441.728c-1.664 27.136-5.568 54.656-11.584 82.112l-322.048-179.84c12.16-16.064 23.616-32.64 34.176-49.472L855.552 441.728z" p-id="8890" fill="currentColor"></path></svg>清除</button>
                            </div>
                        </div>
                    </div>
            `;
        }

        //配置页面工具栏按钮
        this.Container.innerHTML = `${toolBar}
                    <div class="zl-module">
                        <div class="page-container">
                            <!-- 主要内容区域 -->
                            <div class="row mx-0 hide-component" id="container">
                             
                            </div>
                        </div>
                    </div>
        `;

        if (!this.onlyread) {
            this.#initEvent();
        }

        this.#container = this.Container.querySelector('#container');
        this.#Init();
    }

    /**
     * 卸载
     */
    Dispose() {
        this.Container.innerHTML = "";
        if (this.component) this.component.Unload();
        this.component = null;
    }

    #view;
    get View() {
        if (!this.#view) {
            this.#view = this.GetAllViewInfo();
        }
        return this.#view;
    }

    #Init() {
        const componentName = "zl-cktext"
        if (this.component) {
            this.component.Unload();
        }
        this.#container.innerHTML = "";
        this.component = document.createElement(componentName);
        this.#obsGroup = this.component.ObsId;

        this.#container.appendChild(this.component);
        this.#initComponent();
        this.component.registerContentChange(() => {
            this.#isContentChangsed = true; // 标记内容已更改
        });

        this.hideDiv = document.createElement('div');
        this.hideDiv.className = 'zl-hide-div';
        this.#container.appendChild(this.hideDiv);

        // 新增展示div，平级于zl-text
        this.displayDiv = document.createElement('div');
        this.displayDiv.className = 'zl-display-div';
        this.#container.appendChild(this.displayDiv);
        // 初始显示：展示div显示，zl-text隐藏
        this.component.style.display = 'none';
        this.displayDiv.style.display = '';
    }

    /**
     * 通过模型的方式打开
     * @param {any} param0
     */
    async LoadModelPage({ resDetailId, onQuitEdit, onActiveEdit }) {
        this.#modelResDetailId = resDetailId;
        this.#modelResTypeId = "7aac8f4c-60de-42a1-ac2a-430d2ae362f3";
        this.#modelResViewId = "adb08333-6968-41c5-c824-27786f9145ee";
        this.#openType = "模版打开"
        this.#saveDetailData = this.ModelData;// this.GetModelData(resDetailId);
        this.#modelResTypeId = resDetailId;

        this.#useTypeId = resDetailId;

        this.#fnQuitEdit = onQuitEdit;
        this.#fnActiveEdit = onActiveEdit;
        if (!this.#saveDetailData) {
            zlHint.ShowError("获取资源类型数据失败");
            return;
        }
        this.#moldelData = this.#saveDetailData;
        this.#LoadContent();
    }

    /**
     * 通过明细的方式打开
     * @param {any} param0
     */
    async LoadDetailPage({ detailData, resTypeId, resViewId, resDetailId, onSaveDetailData, onActiveEdit, readonly }) {
        this.#modelResDetailId = resDetailId;
        this.#modelResTypeId = resTypeId;
        this.#modelResViewId = resViewId;
        if (!detailData) {
            this.#saveDetailData = this.GetData(resDetailId);
        } else {
            this.#saveDetailData = detailData;
        }
        this.#fnSaveDetailData = onSaveDetailData;
        this.#fnActiveEdit = onActiveEdit;

        this.#useTypeId = this.#saveDetailData.resource_type_id;
        this.#modelResDetailId = this.#saveDetailData.resource_type_id;
        this.#openType = readonly ? "预览打开" : "编辑打开";

        this.#LoadContent();
    }

    async LoadEditePage({ detailData, resTypeId, resViewId, resDetailId, useTypeId, onSaveDetailData, onActiveEdit, openType }) {
        if (detailData) {
            this.#saveDetailData = detailData;
        }
        else {
            this.#saveDetailData = this.GetModelData(resDetailId);
        }

        this.#modelResDetailId = this.#saveDetailData.resource_detail_id;
        this.#modelResTypeId = this.#saveDetailData.resource_type_id;
        this.#modelResViewId = resViewId;

        this.#useTypeId = useTypeId;
    }

    removeZeroWidthChars(str) {
        // 匹配零宽空格、零宽非连接符、零宽连接符、BOM等
        return str.replace(/[\u200B-\u200D\uFEFF]/g, '');
    }

    #LoadContent() {
        this.#initOpenType();
        this.QuitEdit();
        let textContent = "";
        if (this.#saveDetailData && this.#saveDetailData.files && this.#saveDetailData.files.length > 0) {
            this.#currentFileData = this.#saveDetailData.files[0];
            const ret = FileApi.GetFileContent(this.#currentFileData.id, this.#currentFileData.file_path);
            textContent = ret.content ?? "";
            textContent = this.removeZeroWidthChars(textContent); // 移除零宽字符
            this.#pageConfig = this.GetPaperConfig(textContent);
        }
        else {
            // 如果没有文件数据，则尝试从模型数据中获取内容,this.#currentFileData 不能赋值，不然保存就保存这个了
            this.#currentFileData = null;
            const modelData = this.ModelData;
            if (modelData && modelData.files && modelData.files.length > 0) {
                const currentFileData = modelData.files[0];
                const ret = FileApi.GetFileContent(currentFileData.id, currentFileData.file_path);
                textContent = ret.content ?? "";
                textContent = this.removeZeroWidthChars(textContent); // 移除零宽字符
                textContent = this.SetPaperConfig(textContent, {
                    ...this.#pageConfig,
                    纸张类型: 'FillPage'
                });
                //先保存一次模板
                this.CreateFile(textContent);
                this.OnSaveDetailData(this.#saveDetailData);
            }
        }
        this.#currentContentData = textContent;

        this.component.Init(this.#currentContentData);
        this.#isContentChangsed = false; // 重置内容变化状态
        this.#paginateHtmlContent();
    }

    /**
     * 保存明细数据事件
     * @param {any} detailData
     */
    OnSaveDetailData(detailData) {
        if (typeof this.#fnSaveDetailData === 'function') {
            this.#fnSaveDetailData(detailData);
        }
    }

    _configRegex = "<!--页面配置\\((.*?)\\)-->"
    /**
     * 从HTML内容中获取“页面配置”
     * @param {string} content 包含HTML的字符串
     * @returns {object} 解析出的配置对象。如果未找到或解析失败，则返回空对象 {}
     */
    GetPaperConfig(content) {
        if (typeof content !== 'string' || !content) {
            return {};
        }
        const newRegex = new RegExp(this._configRegex, 'g');
        const match = newRegex.exec(content);

        if (match && match[1]) {
            try {
                const base64String = match[1].trim();
                const jsonString = decodeURIComponent(base64String);
                const configObject = JSON.parse(jsonString);
                return configObject;
            } catch (error) {
                console.error("解析“页面配置”失败:", error);
                return {};
            }
        }
        return {}
    }

    /**
     * 设置纸张配置
     * @param {any} content
     * @param {any} config
     * @returns
     */
    SetPaperConfig(content, config) {
        let newContent = (typeof content === 'string') ? content : '';
        const jsonString = JSON.stringify(config || {});
        const base64String = encodeURIComponent(jsonString);
        const newRegex = new RegExp(this._configRegex, 'g');

        // 我们生成一个标准、带空格的格式，更美观
        const newConfigComment = `<!--页面配置(${base64String})-->`;;

        if (newRegex.test(newContent)) {
            return newContent.replace(newRegex, newConfigComment);
        } else {
            return newContent + newConfigComment;
        }
    }

    /**退出编辑事件 */
    OnQuitEdit() {
        if (typeof this.#fnQuitEdit === 'function') {
            this.#fnQuitEdit();
        }
    }

    /**退出编辑事件 */
    OnActiveEdit() {
        if (typeof this.#fnActiveEdit === 'function') {
            this.#fnActiveEdit();
        }
    }

    ReloadData(data) {
        if (!data) return;
        OptionBuffer.RequestOptionBuffer();
        this.#ReloadPropData(data);

        const id = data.resource_detail_id;
        if (!id) return;
        this.#ReloadDocContainerData(id);
    }

    GetDetailData() {
        const $container = $(this.displayDiv);
        const data = {};
        // 获取所有Data类的元素
        const dataElements = $container.find('.embedded-docproperty-container .Data');

        // 使用常规for循环遍历元素
        for (let i = 0; i < dataElements.length; i++) {
            const element = dataElements[i];
            const $element = $(element);
            const key = $element.attr('data-id');

            if (key) {
                if ($element.attr('type') === 'checkbox') {
                    data[key] = element.checked;
                } else {
                    // 获取选项的显示文本
                    const findColumn = this.View.view_columns.find(m => m.owner_resource_type_rel_id == key);
                    if (findColumn) {
                        if ((findColumn.data_use_type_id == publicConstVar.数据类型.视图选项 ||
                            findColumn.data_use_type_id == publicConstVar.数据类型.明细简单选项 ||
                             findColumn.data_use_type_id == publicConstVar.数据类型.弹出选项)) {
                            // 对于选项类型，同时保存值和显示文本
                            data[key] = $element.val();
                            data[key + "_Name"] = $element.text();
                        } else {
                            data[key] = $element.val();
                        }
                    } else {
                        data[key] = $element.val();
                    }
                }
            }
        }

        // 如果有resource_detail_id，添加到数据中
        if (this.data && this.data.resource_detail_id) {
            data.resource_detail_id = this.data.resource_detail_id;
        }

        return data;
    }

    /**
     * 加载属性数据
     * @param {*} data 
     */
    #ReloadPropData(data) {
        if (!data) {
            this.data = {};
            data = {}; // 确保后续逻辑中 data 是一个对象而不是 null
        } else {
            this.data = data;
        }

        const $container = $(this.displayDiv);
        // 1. 先找到界面上所有 'embedded-docproperty-container' 下的 '.Data' 元素
        const $allDataElements = $container.find('.embedded-docproperty-container .Data');

        // 2. 遍历所有找到的界面元素
        $allDataElements.each((index, element) => {
            const $findDom = $(element);
            const key = $findDom.data('id'); // 获取元素的 data-id 作为 key

            // 3. 检查传入的 data 对象中是否存在这个 key
            if (data.hasOwnProperty(key)) {
                // 如果存在，走之前的设置值逻辑
                if ($findDom.attr("type") == "checkbox") {
                    $findDom[0].checked = data[key];
                } else {
                    // 选项赋值text
                    const findColumn = this.View.view_columns.find(m => m.owner_resource_type_rel_id == key);
                    if (findColumn) {
                        if ((findColumn.data_use_type_id == publicConstVar.数据类型.视图选项 || findColumn.data_use_type_id == publicConstVar.数据类型.明细简单选项 || findColumn.data_use_type_id == publicConstVar.数据类型.弹出选项) && data.hasOwnProperty(key + "_Name")) { //视图选项才有_Name节点
                            $findDom[0].text = data[key + "_Name"];
                        }
                    }

                    $findDom.val(data[key]);

                    // 添加resource_detail_id属性
                    if (this.data.resource_detail_id) {
                        $findDom[0].resource_detail_id = this.data.resource_detail_id;
                    }
                }
            } else {
                // 4. 如果 data 中不存在这个 key，就把值设置为空
                if ($findDom.attr("type") == "checkbox") {
                    $findDom[0].checked = false;
                } else {
                    // 检查是否是带text属性的特殊选项，如果是也清空
                    if ($findDom[0].hasOwnProperty('text')) {
                        $findDom[0].text = '';
                    }
                    $findDom.val(''); // 其他类型的输入框直接清空值
                }
            }
        });
    }

    /**
     * 加载文档数据
     * @param {*} data 
     */
    #ReloadDocContainerData(value) {
        const $container = $(this.displayDiv);
        const docs = $container.find('.embedded-doc-container zl-doccontainer');
        for (let i = 0; i < docs.length; i++) {
            const doc = docs[i];
            const relId = doc.getAttribute("resrelid");
            doc.ReloadData(relId, value, this.#openType == "预览打开");
        }
    }

    #initComponent() {
        this.component.registerBlot('docproperty', {
            className: 'embedded-docproperty-container',
            tagName: 'span',
            cleanContent: (node) => {
                node.innerHTML = "";
            },
            createContent: (value, node, mode) => {
                const defaultProps = {
                    id: "",
                    width: '200px',
                };
                let { id, width } = { ...defaultProps, ...value };

                node.setAttribute('data-id', id);
                node.setAttribute('contenteditable', 'false');
                node.setAttribute('data-width', width);
                node.style.display = 'inline-block';
                node.style.width = width;

                const findColumn = this.View.view_columns.find(m => m.owner_resource_type_rel_id == id);
                if (!findColumn) {
                    throw new Error(`视图中找不到对应的列，id: ${id}`);
                }
                const markClass = new Marks({
                    column: findColumn,
                    view: this.View,
                    data: {},
                    component: this,
                    disabled: false,
                })

                const right = $(`<span class="embedded-doc-split-right"></span>`);
                if (mode == "预览") {
                    return markClass.mark;
                }

                return [markClass.mark, right[0]]
            },
            getValue: (node) => {
                const defaultProps = {
                    id: "",
                    width: '200px',
                };
                return {
                    id: node.getAttribute('data-id') || defaultProps.id,
                    width: node.getAttribute('data-width') || defaultProps.width,
                };
            }
        });

        this.component.registerBlot('doccontainer', {
            className: 'embedded-doc-container',
            tagName: 'div',
            cleanContent: (node) => {
                node.innerHTML = ""; // 清除内容
            },
            createContent: (value, node, mode) => {
                const defaultProps = {
                    id: "",
                    restypeid: "",
                    resrelid: "",
                    resviewid: "",
                    resdisplayid: "",
                    width: '100%',
                    height: '450px'
                };
                const { id, restypeid, resrelid, resviewid, resdisplayid, width, height } = { ...defaultProps, ...value };

                node.setAttribute('data-restypeid', restypeid);
                node.setAttribute('data-resrelid', resrelid);
                node.setAttribute('data-resviewid', resviewid);
                node.setAttribute('data-resdisplayid', resdisplayid);
                node.setAttribute('data-width', width);
                node.setAttribute('data-height', height);
                node.style.width = width;
                node.style.height = height;

                const divs = $('<div>').html(`<zl-doccontainer id="${id}" restypeid="${restypeid}" resrelid="${resrelid}" resviewid="${resviewid}" resdisplayid="${resdisplayid}"></zl-doccontainer>
                           <div class="embedded-doc-split-right"></div>
                           <div class="embedded-doc-split-bottom"></div>`).children().get();
                if (mode == "预览") {
                    return divs[0]; // 返回第一个div作为预览内容
                }
                return divs; // 返回所有div作为编辑内容
            },
            getValue: (node) => {
                const defaultProps = {
                    id: "",
                    restypeid: "",
                    resrelid: "",
                    resviewid: "",
                    resdisplayid: "",
                    width: '100%',
                    height: '450px'
                };
                return {
                    id: node.getAttribute("id") || defaultProps.id,
                    restypeid: node.getAttribute('data-restypeid') || defaultProps.restypeid,
                    resrelid: node.getAttribute('data-resrelid') || defaultProps.resrelid,
                    resviewid: node.getAttribute('data-resviewid') || defaultProps.resviewid,
                    resdisplayid: node.getAttribute('data-resdisplayid') || defaultProps.resdisplayid,
                    width: node.getAttribute('data-width') || defaultProps.width,
                    height: node.getAttribute('data-height') || defaultProps.height
                };
            }
        });

        this.component.registerCommand({
            text: "插入属性",
            icon: "hierarchy",
            handler: async (selection, ctx) => {
                const dialogContent = `
                    <div class="font-edit-pop-title">插入属性</div>
                    <div class="font-edit-pop-search">
                        <input type="text" placeholder="搜索..." class="font-edit-pop-input search-input">
                    </div>
                    <div class="property-container" style="max-height: 250px; overflow-y: auto; margin-bottom: 10px; border: 1px solid var(--DisabledLines); border-radius: 4px; padding: 5px;"></div>
                    <div class="font-edit-pop-btn">
                        <button class="zl-btn cancel-btn">取消</button>
                        <button class="zl-btn zl-primary confirm-btn" disabled>确定</button>
                    </div>
                `;

                ctx.showPopup({
                    selection,
                    popupHeight: 350,
                    width: 350,
                    content: dialogContent,
                    onSuccess: async (layero, layerIndex) => {
                        const $searchInput = $(layero).find('.search-input');
                        const $propertyContainer = $(layero).find('.property-container');
                        const $confirmBtn = $(layero).find('.confirm-btn');
                        const $cancelBtn = $(layero).find('.cancel-btn');
                        let selectedItem = null;
                        let propertyData = [];

                        // 自动聚焦搜索框
                        setTimeout(() => $searchInput.focus(), 0);

                        const renderPropertyItems = (items, searchTerm = '') => {
                            $propertyContainer.empty();

                            if (!items || items.length === 0) {
                                $propertyContainer.html('<div style="padding: 10px; color: var(--SubtleBodyText);">无数据</div>');
                                return;
                            }

                            let filteredItems = items;
                            if (searchTerm) {
                                filteredItems = items.filter(item =>
                                    item.column_display_name.toLowerCase().includes(searchTerm.toLowerCase())
                                );
                            }

                            if (filteredItems.length === 0) {
                                $propertyContainer.html('<div style="padding: 10px; color: var(--SubtleBodyText);">未找到匹配项</div>');
                                return;
                            }

                            const $list = $('<div class="property-items-list"></div>').appendTo($propertyContainer);

                            filteredItems.forEach((item, index) => {
                                $('<div>')
                                    .addClass('property-item')
                                    .attr('data-id', item.owner_resource_type_rel_id)
                                    .attr('data-html', item.column_label_html)
                                    .css({
                                        padding: '8px 12px',
                                        cursor: 'pointer',
                                        borderBottom: index < filteredItems.length - 1 ? '1px solid var(--DisabledLines)' : 'none',
                                        backgroundColor: selectedItem === item.owner_resource_type_rel_id ? 'var(--NavigationHover)' : ''
                                    })
                                    .html(`<span class="font-pop-color">${item.column_display_name}</span>`)
                                    .on('click', function () {
                                        selectedItem = {
                                            id: item.owner_resource_type_rel_id,
                                            html: decodeURIComponent(item.column_label_html)
                                        };
                                        $(this).siblings().css('backgroundColor', '');
                                        $(this).css('backgroundColor', 'var(--NavigationHover)');
                                        $confirmBtn.prop('disabled', false);
                                    })
                                    .appendTo($list);
                            });
                        };

                        // 加载属性数据
                        try {
                            $propertyContainer.html('<div style="padding: 10px; text-align: center;">加载中...</div>');
                            const result = await hrsGet(`/api/FormalResourceView/GetDetailResViewIsAllViewByResTypeId?resTypeId=${this.#useTypeId}`, '', {
                                udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
                            });
                            if (result.Success && result.Data && result.Data.view_columns) {
                                propertyData = result.Data.view_columns;
                                // 排除掉已经存在的属性
                                this.#container.querySelectorAll('.embedded-docproperty-container').forEach(existingProp => {
                                    const id = existingProp.dataset.id;
                                    if (!id) return;
                                    propertyData = propertyData.filter(item => item.owner_resource_type_rel_id !== id);
                                });
                                renderPropertyItems(propertyData);
                            } else {
                                throw new Error("获取属性数据失败");
                            }
                        } catch (error) {
                            console.error("获取属性数据失败:", error);
                            $propertyContainer.html('<div style="padding: 10px; color: var(--ErrorText);">数据加载失败</div>');
                        }

                        // 搜索功能
                        $searchInput.on('input', function () {
                            const searchTerm = $(this).val().trim();
                            renderPropertyItems(propertyData, searchTerm);
                            selectedItem = null;
                            $confirmBtn.prop('disabled', true);
                        });

                        // 处理确认按钮点击
                        $confirmBtn.on('click', () => {
                            if (selectedItem) {
                                layer.close(layerIndex);
                                ctx.insertEmbed(selection.index - 1, 'docproperty', selectedItem);
                            }
                        });

                        // 处理取消按钮点击
                        $cancelBtn.on('click', () => {
                            layer.close(layerIndex);
                        });

                        // 处理键盘事件
                        $(layero).on('keydown', (e) => {
                            switch (e.keyCode) {
                                case 13:  // Enter
                                    e.preventDefault();
                                    if (!$confirmBtn.prop('disabled')) {
                                        $confirmBtn.click();
                                    }
                                    break;
                                case 27:  // ESC
                                    e.preventDefault();
                                    $cancelBtn.click();
                                    break;
                            }
                        });
                    }
                });
            }
        });

        this.component.registerCommand({
            text: "插入展现",
            icon: "hierarchy",
            handler: async (selection, ctx) => {
                const dialogContent = `
                        <div class="zl-modal-forms">
                            <div class="zl-overlay">
                                <div class="zl-qmlist-mark-item">
                                    <label class="zl-modal-label zl-qmlist-mark-label">资源类型</label>
                                    <div class="zl-modal-input resType"></div>
                                </div>
                                <div class="zl-qmlist-mark-item">
                                    <label class="zl-modal-label zl-qmlist-mark-label">资源视图</label>
                                    <div class="zl-modal-input resView"></div>
                                </div>
                                <div class="zl-qmlist-mark-item">
                                    <label class="zl-modal-label zl-qmlist-mark-label">视图展现</label>
                                    <div class="zl-modal-input viewDisplay"></div>
                                </div>
                            </div>
                        </div>
                        <div class="font-edit-pop-btn">
                            <button class="zl-btn cancel-btn">取消</button>
                            <button class="zl-btn zl-primary confirm-btn">确定</button>
                        </div>
                    `;

                // 加载自定义元素
                await ElementFactory.LoadCustomElement([
                    "zl-resconfig"
                ]);

                ctx.showPopup({
                    selection,
                    popupHeight: 255,
                    width: 350,
                    content: dialogContent,
                    onSuccess: (layero, layerIndex) => {
                        const $confirmBtn = $(layero).find('.confirm-btn');
                        const $cancelBtn = $(layero).find('.cancel-btn');

                        const dxDefaultConfig = {
                            showClearButton: true,
                            displayExpr: 'name',
                            valueExpr: 'id',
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

                        let resTypEle = $(layero).find('.resType');
                        let resViewEle = $(layero).find('.resView');
                        let resDisplayEle = $(layero).find('.viewDisplay');

                        // 初始化时禁用确定按钮
                        $confirmBtn.prop('disabled', true);

                        // 检查所有字段是否已选择
                        const checkFormValid = () => {
                            const resTypeValue = resTypeEleInstance.option("selectedItem").resTypeId;
                            const resRelValue = resTypeEleInstance.option('value');
                            const resViewValue = resViewEleInstance.option('value');
                            const resDisplayValue = resDisplayEleInstance.option('value');
                            $confirmBtn.prop('disabled', !resTypeValue || !resViewValue || !resDisplayValue || !resRelValue);
                        };

                        let resTypeEleInstance = LoadResType.call(this);
                        let resViewEleInstance = LoadResTypeView.call(this);
                        let resDisplayEleInstance = LoadResDisplay.call(this);

                        function LoadResType() {
                            let sysId = webapi.sysId;
                            let { Data, Success } = GetResourceTypeBySysId.call(this, sysId);
                            if (!Success) throw new Error("获取资源类型出错");
                            let newData = Data.map((item) => {
                                let resTypeId = item["799dd276-076a-43b2-bd14-a1710587d4e3"];
                                let resTypeName = item["799dd276-076a-43b2-bd14-a1710587d4e3_Name"];
                                let resourceTypeId = this.#useTypeId;
                                if (resTypeId === resourceTypeId) {
                                    resTypeId = item["fb669814-bcad-428b-a083-374432af7f6c"];
                                    resTypeName = item["fb669814-bcad-428b-a083-374432af7f6c_Name"];
                                }
                                resTypeName += `(${item["detail_name"]})`;
                                return {
                                    ...item,
                                    resTypeName,
                                    resTypeId
                                }
                            });

                            return $(resTypEle).dxSelectBox({
                                ...dxDefaultConfig,
                                displayExpr: 'resTypeName',
                                valueExpr: 'resource_detail_id',
                                dataSource: new DevExpress.data.DataSource({
                                    store: {
                                        type: "array",
                                        key: "resource_detail_id",
                                        data: newData,
                                        name: "resTypeName",
                                    }
                                }),
                                onValueChanged: (data) => {
                                    let resTypeId = data.component.option("selectedItem").resTypeId;
                                    let { Data, Success } = GetResViewsByResTypeId.call(this, resTypeId)
                                    if (!Success) throw new Error("获取资源类型视图出错");
                                    resViewEleInstance.option("dataSource", Data);
                                    resDisplayEleInstance.option("dataSource", []);
                                    // 清空其他下拉框的值
                                    resViewEleInstance.option("value", "");
                                    resDisplayEleInstance.option("value", "");
                                    checkFormValid();
                                }
                            }).dxSelectBox("instance");
                        }

                        function LoadResTypeView() {
                            return $(resViewEle).dxSelectBox({
                                ...dxDefaultConfig,
                                displayExpr: 'view_name',
                                valueExpr: 'view_id',
                                dataSource: [],
                                onValueChanged(data) {
                                    let { Data, Success } = GetResourceViewDataForSetUp.call(this, data.value);
                                    if (!Success) throw new Error("获取资源类型视图详情出错");
                                    let { ViewShows } = Data;
                                    if (!Array.isArray(ViewShows)) {
                                        ViewShows = []
                                    }
                                    resDisplayEleInstance.option('dataSource', ViewShows);
                                    // 清空展现下拉框的值
                                    resDisplayEleInstance.option("value", "");
                                    checkFormValid();
                                }
                            }).dxSelectBox("instance");
                        }

                        function LoadResDisplay() {
                            return $(resDisplayEle).dxSelectBox({
                                ...dxDefaultConfig,
                                displayExpr: 'ViewShowName',
                                valueExpr: 'ViewShowId',
                                dataSource: [],
                                onValueChanged(data) {
                                    checkFormValid();
                                }
                            }).dxSelectBox("instance");
                        }

                        function GetResourceTypeBySysId() {
                            let resourceId = this.#useTypeId;
                            let match = [
                                {
                                    compare: "=",
                                    relId: "799dd276-076a-43b2-bd14-a1710587d4e3", //【资源关系】的{资源}属性ID
                                    val: resourceId,
                                },
                                {
                                    compare: "=",
                                    relId: "fb669814-bcad-428b-a083-374432af7f6c", //【资源关系】的{关联资源}属性ID
                                    val: resourceId,
                                },
                            ];

                            let inputData = {
                                viewId: "0db817c6-e29e-4e4a-8905-cdbf6a066e30",
                                isOr: true,
                                matching: match,
                                source: "资源类型",
                            };
                            return hrsPost(`/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId`, JSON.stringify(inputData), "", {
                                udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
                            });
                        }

                        function GetResViewsByResTypeId(resTypeId) {
                            if (!resTypeId) return { Success: true, Data: [] };
                            return hrsGet('/api/FormalResourceView/GetResViewsByResTypeId?resTypeId=' + resTypeId, '', {
                                udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
                            });
                        }

                        function GetResourceViewDataForSetUp(viewId) {
                            if (!viewId) return { Success: true, Data: [] }
                            return hrsGet(`/api/FormalResourceView/GetResourceViewDataForSetUp?resViewId=${viewId}&source=%E8%B5%84%E6%BA%90%E7%B1%BB%E5%9E%8B`, '', {
                                udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
                            });
                        }

                        // 处理确认按钮点击
                        $confirmBtn.on('click', () => {
                            layer.close(layerIndex);
                            let info = {
                                id: uuid(),
                                restypeid: resTypeEleInstance.option("selectedItem").resTypeId,
                                resrelid: resTypeEleInstance.option('value'),
                                resviewid: resViewEleInstance.option('value'),
                                resdisplayid: resDisplayEleInstance.option('value')
                            }
                            ctx.insertEmbed(selection.index, 'doccontainer', info);

                            let insertDocContainer = this.Container.querySelector(`#${info.id}`);
                            if (insertDocContainer) {
                                $(insertDocContainer).css("pointer-events", "none");

                                HtmlRender.RegVisibleObserver(insertDocContainer, (entryItem, visibleState) => {
                                    entryItem.IntersectionObserverChanged(visibleState);
                                }, this.#obsGroup);
                            }

                            // 设置光标位置到插入内容的末尾
                            //this.#editorInstance._quillInstance.setSelection(selection.index + 2, 0);
                        });

                        // 处理取消按钮点击
                        $cancelBtn.on('click', () => {
                            layer.close(layerIndex);
                        });

                        // 处理键盘事件
                        $(document).on('keydown.doccontainer', (e) => {
                            switch (e.keyCode) {
                                case 38: // 上箭头
                                    e.preventDefault();
                                    break;
                                case 40: // 下箭头
                                    e.preventDefault();
                                    break;
                                case 13:  // Enter
                                    e.preventDefault();
                                    if (!$confirmBtn.prop('disabled')) {
                                        $confirmBtn.click();
                                    }
                                    break;
                                case 27:  // ESC
                                    e.preventDefault();
                                    $cancelBtn.click();
                                    break;
                            }
                        });
                    },
                    onEnd: () => {
                        $(document).off('.doccontainer');
                    }
                });
            }
        });
    }

    #initOpenType() {
        switch (this.#openType) {
            case "预览打开":
                this.Container.querySelector('#editBtn').style.display = 'none';
                this.Container.querySelector('#saveDetailBtn').style.display = 'none';
                this.Container.querySelector('#exportWordBtn').style.display = '';
                this.Container.querySelector('#editDetailFile').style.display = 'none';
                break;
            case "编辑打开":
                this.Container.querySelector('#editBtn').style.display = 'none';
                this.Container.querySelector('#saveDetailBtn').style.display = '';
                this.Container.querySelector('#exportWordBtn').style.display = '';
                this.Container.querySelector('#editDetailFile').style.display = '';
                this.Container.querySelector(".type-tips").textContent = "当前是编辑明细文档";
                break;
            case "模版打开":
                this.Container.querySelector('#editBtn').style.display = '';
                this.Container.querySelector('#saveDetailBtn').style.display = 'none';
                this.Container.querySelector('#exportWordBtn').style.display = 'none';
                this.Container.querySelector('#editDetailFile').style.display = 'none';
                this.Container.querySelector(".type-tips").textContent = "当前是编辑资源模板";
                break;
        }
    }

    // 屏幕分页函数
    #paginateHtmlContent() {
        // 渲染到displayDiv而不是zl-text
        if (!this.displayDiv) return;
        //const htmlDiv = $(this.#currentContentData).find(".html")[0] //this.component.querySelector('.html');
        //if (!htmlDiv) return;
        const contentNodes = Array.from($(this.#currentContentData));
        if (!this.#pageConfig.纸张类型) {
            this.#pageConfig = {
                ...this.#pageConfig,
                纸张类型: "A4"
            }
        }

        // 清空展示div
        this.displayDiv.innerHTML = '';

        if (this.#pageConfig.纸张类型 !== 'A4') {
            const htmlEle = document.createElement("div");
            htmlEle.className = 'fill-page';
            contentNodes.forEach(a => {
                htmlEle.append(a.cloneNode(true));
            })
            this.displayDiv.appendChild(htmlEle);
            this.component.RenderNodes(this.displayDiv, "预览");
            this.component.registerVisibleObserver($(this.displayDiv));
            this.ReloadData(this.#saveDetailData);
            return;
        }
        const pageHeightPx = 1123;

        // 临时测量容器（不要加a4-page class）
        const tempPage = document.createElement('div');
        tempPage.className = 'a4-page';
        tempPage.style.opacity = '0';
        tempPage.style.zIndex = '-1';
        this.displayDiv.appendChild(tempPage);

        let currentPage = document.createElement('div');
        currentPage.className = 'a4-page';
        this.displayDiv.appendChild(currentPage);

        let pageCount = 1; // 当前页码

        for (let node of contentNodes) {
            tempPage.appendChild(node.cloneNode(true));
            if (this.hasVerticalScrollbar(tempPage) && currentPage.childNodes.length > 0) {
                // 新建一页，当前节点放到新页
                currentPage = document.createElement('div');
                currentPage.className = 'a4-page';
                this.displayDiv.appendChild(currentPage);
                tempPage.innerHTML = '';
                tempPage.appendChild(node.cloneNode(true));
            }
            const newNode = node.cloneNode(true);
            //if (node && node.classList) {
            //    const list = [...node.classList]
            //    if (list.includes('embedded-doc') || list.includes('embedded-doc-container')) {
            //        newNode.querySelector('.embedded-doc-split-right')?.remove();
            //        newNode.querySelector('.embedded-doc-split-bottom')?.remove();
            //    }
            //}
            currentPage.appendChild(newNode);
        }

        tempPage.remove();

        // 添加页码
        const pages = this.displayDiv.querySelectorAll('.a4-page');
        const totalPages = pages.length;
        pages.forEach((page, index) => {
            const pageNumber = document.createElement('div');
            pageNumber.className = 'page-number';
            pageNumber.textContent = `${index + 1}/${totalPages}`;
            page.appendChild(pageNumber);
        });
        console.log('最终页数:', totalPages);
        this.component.RenderNodes(this.displayDiv, "预览");
        this.component.registerVisibleObserver($(this.displayDiv));

        this.ReloadData(this.#saveDetailData);
        if (!this.reletionLinkChange) {
            //处理联动填充
            this.reletionLinkChange = new ReletionLinkChange({
                container: $(this.displayDiv),
                columns: this.View.view_columns,
                blnKeyEvent: false,  //不响应公共的回车事件，因为表格自己进行了处理
                isLoadedExec: false, // 因为ExecuteChange已经默认执行了，不需要加载时注册统一执行
                component: this
            })
        } else {
            this.reletionLinkChange.columns = this.View.view_columns;
        }
    }

    hasVerticalScrollbar(element) {
        if (!element) {
            return false;
        }
        return element.scrollHeight > element.clientHeight;
    }

    /**
     * 获取传入的资源类型ID的数据
     * @param {any} id
     * @returns
     */
    GetData(id) {
        let retData = ResourceApi.GetResourceDetailRelByResTypeIdAndViewId({
            "resTypeId": this.#modelResTypeId,
            "viewId": this.#modelResViewId,
            "row": 0,
            "source": "资源类型",
            "matching": [
                {
                    "relId": "resource_detail_id",
                    "compare": "=",
                    "val": id
                }
            ],
            isSwitchDomain: this.AllowSwitchDomain
        });
        return retData[0];
    }

    /**
     * 获取资源资源类型的这条数据的明细数据
     * @param {any} id
     * @returns
     */
    GetModelData(id) {
        let retData = ResourceApi.GetResourceDetailRelByResTypeIdAndViewId({
            "resTypeId": "7aac8f4c-60de-42a1-ac2a-430d2ae362f3",
            "viewId": "adb08333-6968-41c5-c824-27786f9145ee",
            "row": 0,
            "source": "资源类型",
            "matching": [
                {
                    "relId": "resource_detail_id",
                    "compare": "=",
                    "val": id
                }
            ],
            isSwitchDomain: this.AllowSwitchDomain
        });
        return retData[0];
    }

    /**
     * 获取all视图信息
     * @param {any} id
     */
    GetAllViewInfo(id) {
        id = id || this.#useTypeId;
        let viewInfo = hrsGet(`/api/FormalResourceView/GetDetailResViewIsAllViewByResTypeId?resTypeId=${id}`, '', {
            udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
        });
        if (!viewInfo.Success) {
            zlHint.Error(viewInfo.Msg);
            return
        }
        return viewInfo.Data;
    }

    GetViewData(resTypeId, resViewId) {
        let para = {
            "resTypeId": resTypeId,
            "viewId": resViewId,
            "row": 0,
            "source": "资源类型"
        };
        let ret = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify(para), '', {
            udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
        });
        if (!ret.Success) {
            zlHint.Error(ret.Msg);
            return []
        }
        return ret.Data;
    }

    /**
     * 文件保存，2026-01-06 修改，调整为更新文件，而不是删除文件在新增，因为现在后端文件不做删除处理。
     * @returns
     */
    SaveFileData() {
        let content = this.component.GetData();
        content = this.SetPaperConfig(content, this.#pageConfig);
        // 更新文件内容
        if (this.#currentFileData) {
            const retData = FileApi.UpdateFileContent({
                "fileId": this.#currentFileData.id,
                "storageTag": this.#currentFileData.file_path,
                "content": content
            });
            if (!retData) {
                layer.msg("保存文件失败");
                return false;
            }
            this.#currentContentData = content;

            //保存文档资源关系
            this.SaveDocResourcesRel();

            return true;
        }
        else {
            this.CreateFile(content);
            return true;
        }
    }

    /**
     * 创建文件
     * @param {any} content
     * @returns
     */
    CreateFile(content) {
        content = this.SetPaperConfig(content, this.#pageConfig);
        // 创建文件
        const resource_detail_id = this.#saveDetailData.resource_detail_id;
        const resource_type_id = this.#saveDetailData.resource_type_id;
        const { fileId, storageTag, storageId, fullPath } = FileApi.CreateHtml({
            "Content": content
        });

        let para = {
            "save_sign": 1,
            "resource_type_id": resource_type_id,//资源类型
            "resource_detail_id": resource_detail_id,
            "source": "资源类型"
        };

        //文件字段
        para.files = [{
            id: fileId,//文件ID
            file_type_id: "e3b72c15-5a1b-4143-bd55-63a9a33d62cf",//文件类型ID
            source_type: "记录",//文档来源类型
            source_data_id: resource_detail_id,//数据明细ID
            file_name: fileId,//文件标题
            file_path: storageTag,//文件相对路径
            storage_location_id: storageId,//存储位置ID
            SaveSign: 0
        }]

        let ret = hrsPost("/api/FormalResourceDetail/SaveResourceDetail", JSON.stringify(para), "", {
            udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
        });
        if (!ret.Success) {
            layer.msg("保存文件失败");
            return false;
        }
        this.#currentContentData = content;
        this.#currentFileData = para.files[0];
        this.#saveDetailData = {
            ...this.#saveDetailData,
            ...para
        }

        //保存文档资源关系
        this.SaveDocResourcesRel();
    }

    /**
     * 保存文档资源关系
     */
    SaveDocResourcesRel() {
        const doccontainerResources = this.GetDocContainerResources();
        const docpropertyResources = this.GetDocPropertyResources();

        let docResData = this.GetDocResourcesData();
        let saveDocResData;
        if (docResData) {
            saveDocResData = {
                ...docResData,
                "b734adac-d534-4908-88d3-b5bc4ef927fa": this.#saveDetailData.detail_name,//名称
                "save_sign": 1,
            }
            if (docResData["b734adac-d534-4908-88d3-b5bc4ef927fa"] != this.#saveDetailData.detail_name) {
                let ret = hrsPost("/api/FormalResourceDetail/SaveResourceDetail", JSON.stringify(saveDocResData), "", {
                    udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
                });
                if (!ret.Success) {
                    layer.msg("保存结构数据失败");
                    return false;
                }
            }
        }
        else {
            saveDocResData = {
                "resource_detail_id": uuid(),
                "resource_view_id": "0308e7da-328c-426a-b9ed-3f7910fab49f",
                "resource_type_id": "ef179e3d-7577-40f0-b83d-dfc1ef5c5287",
                "source": "资源类型",
                "b734adac-d534-4908-88d3-b5bc4ef927fa": this.#saveDetailData.detail_name,//名称
                "59ce053a-b668-4617-aa55-051b92962d22": this.#saveDetailData.resource_detail_id,//文档资源明细
                "7e768140-90a4-4a2e-a189-965ccd7fd2a0": this.#saveDetailData.resource_type_id,//文档资源类型
                "save_sign": 0,
            }
            let ret = hrsPost("/api/FormalResourceDetail/SaveResourceDetail", JSON.stringify(saveDocResData), "", {
                udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
            });
            if (!ret.Success) {
                layer.msg("保存结构数据失败");
                return false;
            }
        }


        //删除old数据
        this.DeleteDocResourcesDataDetails(saveDocResData.resource_detail_id);

        const saveData = [];
        if (doccontainerResources && doccontainerResources.length > 0) {
            for (let i = 0; i < doccontainerResources.length; i++) {
                const item = doccontainerResources[i];
                saveData.push({
                    "save_sign": 0,
                    "a1a48527-9dbe-4bf8-ae9b-98c9aac60d3d": saveDocResData.resource_detail_id,//上级关系id
                    "238af28c-4f4d-48b7-8713-3fe09827c885": item.resviewid,//资源视图
                    "f8752ef6-66cd-4fe5-850c-4e3e581e6454": item.resdisplayid,//展现
                    "a1da7959-d6a1-4259-8b2d-0691e40c83a4": item.componentid,//部件
                    "7aed6db7-e923-41f5-90f0-25fd80b82eb0": item.restypeid,//资源类型
                    "0c1738b0-f1f7-4c50-ba02-a1ab272f3e4a": item.resrelid,//关系ID
                    "a2a0b206-1cf1-4a2b-b591-862692375042": "",//视图属性
                    "c82560a0-9f1c-41b0-8890-a90674e94d5e": "展现",
                    "resource_view_id": "bc165223-c0fa-46d7-9c99-23e4ebfd23ac",
                    "resource_type_id": "c50bd1df-8720-415a-8ef8-5b7ae6abab01",
                    "resource_detail_id": uuid(),
                    "source": "资源类型"
                });
            }
        }
        if (docpropertyResources && docpropertyResources.length > 0) {
            for (let i = 0; i < docpropertyResources.length; i++) {
                const item = docpropertyResources[i];
                saveData.push({
                    "save_sign": 0,
                    "a1a48527-9dbe-4bf8-ae9b-98c9aac60d3d": saveDocResData.resource_detail_id,//上级关系id
                    "238af28c-4f4d-48b7-8713-3fe09827c885": this.#saveDetailData.resource_view_id,//资源视图
                    "f8752ef6-66cd-4fe5-850c-4e3e581e6454": "",//展现
                    "0c1738b0-f1f7-4c50-ba02-a1ab272f3e4a": "",//关系ID
                    "a1da7959-d6a1-4259-8b2d-0691e40c83a4": item.componentid,//部件
                    "7aed6db7-e923-41f5-90f0-25fd80b82eb0": this.#saveDetailData.resource_type_id,//资源类型
                    "a2a0b206-1cf1-4a2b-b591-862692375042": item.propid,//视图属性
                    "c82560a0-9f1c-41b0-8890-a90674e94d5e": "属性",
                    "resource_view_id": "bc165223-c0fa-46d7-9c99-23e4ebfd23ac",
                    "resource_type_id": "c50bd1df-8720-415a-8ef8-5b7ae6abab01",
                    "resource_detail_id": uuid(),
                    "source": "资源类型"
                });
            }
        }

        if (saveData.length == 0) return;
        let para = {
            "resource_view_id": "bc165223-c0fa-46d7-9c99-23e4ebfd23ac",
            "resDetails": saveData,
            "save_sign": 0,
        };

        let ret = hrsPost("/api/FormalResourceDetail/SaveResourceDetails", JSON.stringify(para), "", {
            udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
        });
        if (!ret.Success) {
            layer.msg("保存结构数据失败");
            return false;
        }

    }

    /**
     * 获取文档的数据
     * @returns
     */
    GetDocResourcesData() {
        let inputData = {
            viewId: "0308e7da-328c-426a-b9ed-3f7910fab49f",
            matching: [{
                compare: "=",
                relId: "59ce053a-b668-4617-aa55-051b92962d22",
                val: this.#saveDetailData.resource_detail_id,
            }],
            source: "资源类型",
        };
        const ret = hrsPost(`/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId`, JSON.stringify(inputData), "", {
            udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
        });
        if (!ret.Success) {
            layer.msg("获取结构数据失败");
            return false;
        }
        if (ret.Data && ret.Data.length > 0) {
            return ret.Data[0];
        }
        return null;
    }

    /**
     * 删除文档部件明细
     * @param {any} parId
     * @returns
     */
    DeleteDocResourcesDataDetails(parId) {
        let inputData = {
            viewId: "bc165223-c0fa-46d7-9c99-23e4ebfd23ac",
            isOr: true,
            matching: [{
                compare: "=",
                relId: "a1a48527-9dbe-4bf8-ae9b-98c9aac60d3d",
                val: parId,
            }],
            source: "资源类型",
        };
        let ret = hrsPost(`/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId`, JSON.stringify(inputData), "", {
            udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
        });
        if (!ret.Success) {
            layer.msg("获取结构数据失败");
            return false;
        }
        if (ret.Data && ret.Data.length > 0) {
            const deleteData = [];
            for (let i = 0; i < ret.Data.length; i++) {
                const item = ret.Data[i];
                deleteData.push({
                    "resource_view_id": item.resource_view_id,
                    "resource_type_id": item.resource_type_id,
                    "resource_detail_id": item.resource_detail_id,
                    "source": "资源类型",
                    "save_sign": 2,
                });
            }
            let para = {
                "resource_view_id": "bc165223-c0fa-46d7-9c99-23e4ebfd23ac",
                "resDetails": deleteData,
                "save_sign": 2,
            };
            ret = hrsPost("/api/FormalResourceDetail/SaveResourceDetails", JSON.stringify(para), "", {
                udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
            });
        }
    }

    /**
     * 收集doccontainer资源信息
     */
    GetDocContainerResources() {
        const resources = [];
        const doccontainers = this.#container.querySelectorAll('zl-cktext .embedded-doc-container');
        doccontainers.forEach(container => {
            const restypeid = container.getAttribute('data-restypeid');
            const resrelid = container.getAttribute('data-resrelid');
            const resviewid = container.getAttribute('data-resviewid');
            const resdisplayid = container.getAttribute('data-resdisplayid');
            const componentid = container.getAttribute('id');

            if (restypeid && resrelid && resviewid && resdisplayid && componentid) {
                resources.push({
                    componentid,
                    restypeid,
                    resrelid,
                    resviewid,
                    resdisplayid
                });
            }
        });
        return resources;
    }

    /**
     * 收集docproperty资源信息
     */
    GetDocPropertyResources() {
        const properties = [];
        const docproperties = this.#container.querySelectorAll('zl-cktext .embedded-docproperty-container');
        docproperties.forEach(property => {
            const propid = property.getAttribute('data-id');
            const componentid = property.getAttribute('id');
            if (propid && componentid) {
                properties.push({
                    propid,
                    componentid
                });
            }
        });
        return properties;
    }

    /**保存明细 */
    SaveDetailBtn() {
        const getData = this.GetDetailData();
        const doccontainerResources = this.GetDocContainerResources();
        const docpropertyResources = this.GetDocPropertyResources();
        const para = {
            ...this.data,
            ...getData,
            save_sign: 1,
            doccontainer_resources: doccontainerResources,
            docproperty_resources: docpropertyResources
        }
        const savePara = { ...para };
        delete savePara.files; // 删除file字段，避免重复提交
        let ret = hrsPost("/api/FormalResourceDetail/SaveResourceDetail", JSON.stringify(savePara), "", {
            udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
        });
        if (!ret.Success) {
            layer.msg("保存数据失败");
            return false;
        }
        this.data = para;
        this.#saveDetailData = para;
        this.OnSaveDetailData(para);
        return true;
    }

    /** 退出编辑*/
    QuitEdit() {
        if (!this.#isEdit) return;
        this.#isEdit = false;
        // 隐藏设计工具栏
        const designBar = this.Container.querySelector('#designBar');
        if (designBar) {
            designBar.style.display = "none";
        }

        // 显示配置工具栏
        this.Container.querySelectorAll('.zl-tool')?.forEach((item) => {
            item.style.display = "";
        });

        // 隐藏组件编辑视图
        let container = this.Container.querySelector('#container');
        if (container) {
            container.classList.remove("show-component");
            container.classList.add("hide-component");
        }

        //this.component.SetData(this.#currentContentData);
        this.component.LeaveDesign();

        // 切换显示：展示div显示，zl-text隐藏
        if (this.displayDiv) this.displayDiv.style.display = '';
        if (this.component) this.component.style.display = 'none';
        // Update pagination after leaving design mode
        this.#paginateHtmlContent();

        this.OnQuitEdit();

        if (this.#openType === "预览打开" && this.#saveDetailData) {
            this.ReloadData(this.#saveDetailData);
        }
    }

    /**进入编辑 */
    ActiveEdit() {
        if (this.#isEdit) return;
        this.#isEdit = true;
        let container = this.Container.querySelector('#container');
        if (container) {
            container.classList.remove("hide-component");
            container.classList.add("show-component");
        }

        this.Container.querySelectorAll('.zl-tool')?.forEach((item) => {
            item.style.display = "none";
        });

        // 显示设计工具栏
        const designBar = this.Container.querySelector('#designBar');
        if (designBar) {
            designBar.style.display = "block";
        }

        // 切换显示：编辑时zl-text显示，展示div隐藏
        if (this.displayDiv) this.displayDiv.style.display = 'none';
        if (this.component) this.component.style.display = '';
        this.component.ActiveDesign(this.#currentContentData);

        let isFullPage = this.#pageConfig.纸张类型 === "FillPage";
        this.component.classList.toggle("ck-fill-page", isFullPage);

        this.OnActiveEdit();
    }

    //初始化事件
    #initEvent() {
        const editBtn = this.Container.querySelector("#editBtn");
        editBtn.addEventListener("click", () => {
            this.ActiveEdit();
            // this.component.querySelector('.ql-editor').classList.add('edit-page');
        });

        // 取消按钮
        const cancelBtn = this.Container.querySelector("#cancelBtn");
        cancelBtn?.addEventListener("click", () => {
            if (this.#isContentChangsed) {
                // 提示
                layer.confirm('确定要取消编辑吗？', {
                    btn: ['确定', '取消'] // 按钮
                }, (index, layero) => {
                    layer.close(index);
                    this.QuitEdit();
                });
            }
            else {
                this.QuitEdit();
            }
        });

        // 保存文件按钮
        const saveBtn = this.Container.querySelector("#saveBtn");
        saveBtn?.addEventListener("click", () => {
            if (this.SaveFileData()) {
                this.OnSaveDetailData(this.#saveDetailData);
                layer.msg('保存成功');
                this.#isContentChangsed = false;
                this.QuitEdit();
            }
        });

        // 清除按钮
        const clearBtn = this.Container.querySelector("#clearBtn");
        clearBtn?.addEventListener("click", () => {
            this.component.Clear();
        });

        // 保存明细
        const saveDetailBtn = this.Container.querySelector("#saveDetailBtn");
        saveDetailBtn?.addEventListener("click", () => {
            if (this.SaveDetailBtn()) {
                layer.msg('保存成功');
            }
        });

        // 导出word
        const exportWordBtn = this.Container.querySelector("#exportWordBtn");
        exportWordBtn?.addEventListener("click", () => {
            this.ExportToWord();
        });

        // 编辑文件 配置文档 进入编辑态
        const editDetailFile = this.Container.querySelector("#editDetailFile");
        editDetailFile?.addEventListener("click", () => {
            this.ActiveEdit();
        });

        // 编辑文件 配置文档 进入编辑态
        const pageSetting = this.Container.querySelector("#pageSetting");
        pageSetting?.addEventListener("click", () => {
            sideLayer.open({
                posType: 1,
                type: 1,
                content: `
                    <div class="zl-layui">
                        <zl-form class="zl-form" data-allowswitchdomain="undefined">
                            <div class="zl-form-container">
                                <form>
                                    <div class="zl-form-record-container">
                                        <div class="single-record " id="a039a904-470e-4da8-b774-e8ba7a97be2d"
                                            style="display: flex;flex-wrap: wrap;">
                                            <div class="record-item" data-owner-id="4da89e62-28d4-4560-8131-d3967d1dc47c"
                                                style="width: 100%; height: auto;position: relative;">
                                                <div class="record-label " title=""
                                                    style="width: 100px; font-size: 14px; align-items: center; justify-content: flex-start;color: var(--StrongBodyText);">
                                                    A4纸张效果展示
                                                </div>
                                                <div class="record-input" style="width: calc(100% - 100px);">
                                                    <input type="checkbox" class="paperSetting">
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </form>
                                <div class="zl-form-button-container view-table-toolbar-show" style="display: flex;">
                                    <div class="zl-form-button-content">
                                        <div class="dx-widget dx-button dx-button-mode-text dx-button-normal dx-button-has-text dx-button-has-icon view-table-toolbar-item"
                                            role="button" aria-label="保存" tabindex="0">
                                            <div class="dx-button-content">
                                                <span class="dx-button-text">保存</span>
                                            </div>
                                        </div>
                                        <div class="dx-widget dx-button dx-button-mode-text dx-button-normal dx-button-has-text dx-button-has-icon view-table-toolbar-item"
                                            role="button" aria-label="取消" tabindex="0">
                                            <div class="dx-button-content">
                                                <span class="dx-button-text">取消</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </zl-form>
                    </div>`,
                success: (layero, index) => {
                    let $paperSetting = $(layero).find('.paperSetting');
                    let isCheck = this.#pageConfig.纸张类型 !== "FillPage";
                    $paperSetting.prop("checked", isCheck); // 设置初始状态
                    let $saveBtn = $(layero).find('.zl-form-button-container .dx-button').eq(0);
                    let $cancelBtn = $(layero).find('.zl-form-button-container .dx-button').eq(1);
                    $saveBtn.on("click", () => {
                        let isChecked = $paperSetting.prop("checked");
                        this.#pageConfig = {
                            ...this.#pageConfig,
                            "纸张类型": isChecked ? "A4" : "FillPage"
                        }
                        let isFullPage = this.#pageConfig.纸张类型 === "FillPage";
                        this.querySelector('zl-cktext').classList.toggle("ck-fill-page", isFullPage);
                        layer.close(index);
                    })

                    $cancelBtn.on("click", () => {
                        layer.close(index);
                    })
                }
            })
        });
    }


    async ExportToWord() {
        await this.TakeVisibleObserver();
        const detailData = this.#saveDetailData;
        const $display = $(this.displayDiv);
        const name = this.#saveDetailData.detail_name;
        let content = this.component.RenderNodes("<div>" + this.#currentContentData + "</div>", (blot, value, node) => {
            switch (blot.className) {
                // 处理属性容器
                case 'embedded-docproperty-container': {
                    const span = document.createElement('span');
                    const { id, width } = value;
                    let v = detailData[id + "_Name"];
                    if (!v) {
                        v = detailData[id];
                    }
                    if (v == null || v == undefined) {
                        v = "";
                    }
                    span.innerText = v;
                    node.style.width = width || '200px';
                    node.style.textDecoration = 'underline'; // 添加下划线样式
                    return span;
                }
                // 处理doc容器
                case 'embedded-doc-container': {
                    const { resdisplayid, resrelid, restypeid, resviewid, width, height } = value;
                    const $container = $display.find(`.embedded-doc-container[data-resdisplayid="${resdisplayid}"][data-resrelid="${resrelid}"][data-restypeid="${restypeid}"][data-resviewid="${resviewid}"]`)
                    const qmlist = $container.find('zl-qmlist')[0];
                    if (!qmlist) {
                        const div = document.createElement('div');
                        div.innerHTML = "不支持的类型";
                        div.style.width = width || '100%';
                        div.style.height = height || '100px';
                        div.style.textAlign = 'center';
                        div.style.border = '1px solid #ccc';
                        return div;
                    }
                    const columns = qmlist.$dxTable.option("columns").filter(m => m.visible);
                    const data = qmlist.$dxTable.option("dataSource");
                    const table = $(`<table style="width: 100%; border-collapse: collapse; border: 1px solid #ccc;"></table>`);
                    const thead = $('<thead></thead>');
                    const headRow = $('<tr></tr>');
                    columns.forEach(col => {
                        const th = $(`<th style="border-collapse: collapse; border: 1px solid #ccc;">${col.caption}</th>`);
                        headRow.append(th);
                    });
                    thead.append(headRow);
                    table.append(thead);

                    const tbody = $('<tbody></tbody>');
                    table.append(tbody);
                    data.forEach((row, index) => {
                        const tr = $('<tr></tr>');
                        columns.forEach(col => {
                            let v = row[col.dataField + "_Name"] || '';
                            if (!v) {
                                v = row[col.dataField] || '';
                            }
                            if (col.Item.data_base_type_id === publicConstVar.数据基类.文件) {
                                if (col.Item.data_use_type_id === publicConstVar.数据类型.图片文件) {
                                    let fileArr = v || [];
                                    v = '';
                                    for (let file of fileArr) {
                                        const img = this.displayDiv.querySelector(`img[src="${file.full_path}"]`);
                                        let width = '100px';
                                        let height = '100px';
                                        if (img) {
                                            width = img.width + 'px';
                                            height = img.height + 'px';
                                        }
                                        const fileName = file.file_name || ''; // 文件名
                                        const fullPath = location.origin + file.full_path;
                                        v = v + `<img src="${fullPath}" alt="${fileName}" style="width: ${width}; height: ${height}" />`; // 图片链接
                                    }
                                }
                                else {
                                    const fileArr = JSON.parse(v || '[]');
                                    v = '';
                                    for (let file of fileArr) {
                                        const fileName = file.fileName || ''; // 文件名
                                        const fullPath = location.origin + file.fullPath;
                                        v = v + `<a href="${fullPath}" target="_blank">${fileName}</a>`; // 文件链接
                                    }
                                }
                            }
                            const td = $(`<td style="border-collapse: collapse; border: 1px solid #ccc;">${v}</td>`);
                            tr.append(td);
                        });
                        tbody.append(tr);
                    });
                    table.append(tbody);

                    return table[0];
                }
            }
        });

        this.hideDiv.appendChild(content);

        const html = `<!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Document</title>
        </head>
        <body>
            ${content.outerHTML}
        </body>
        </html>`;
        const blob = htmlDocx.asBlob(html);
        // 创建临时URL
        const downloadUrl = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = downloadUrl;
        // 设置下载的文件名。可以从响应头解析，也可写死。
        // 例如从 Content-Disposition 头解析：attachment;filename=report.docx
        link.download = name + '.docx';
        document.body.appendChild(link);
        link.click(); // 触发下载
        document.body.removeChild(link);
        // 释放URL对象
        window.URL.revokeObjectURL(downloadUrl);
        this.hideDiv.innerHTML = '';
        //exportWord(content, {
        //    fileName: name,
        //    toImg: [],
        //    success: () => {
        //        this.hideDiv.innerHTML = ''; // 清空隐藏div内容
        //    }
        //})
    }

    async Delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async TakeVisibleObserver() {
        console.time("TakeVisibleObserver");
        HtmlRender.TakeVisibleObserver(true, this.#obsGroup, false);
        await this.Delay(1000);
        console.timeEnd("TakeVisibleObserver");
    }


    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-editpage', ZLEditPage);
    }
}


//zlHtmlElement.zlCustomRegister("zl-editpage", ZLEditPage);