import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { ElementFactory } from "/runtime/module/elementBase.js?v=[import-ver]";
import { RightClickMenu } from "/runtime/utils/extendtools.js?v=[import-ver]";
import { HtmlRender } from "/runtime/utils/corehelper.js?v=[import-ver]";
import { OperationExec } from "/runtime/operation/operation.js?v=[import-ver]"
import { FileApi } from "/runtime/api/doctreeapi.js?v=[import-ver]";
/**
 * 文档展现组件
 */
export class ZLDoc extends zlHrsElement {

    static props = {
    }

    static links = {
        css: ["/runtime/module/zldoc/zldoc.css?v=[import-ver]"],
        js: [],
    }

    #docList;
    #docContent;
    #headContent;
    #docTypeList = null;

    #option = {
        resTypeId: "",
        view: null,
        viewId: "",
        data: [],
        showTree: true,
        resourceTypeId: "", // 实际的资源类型
    };

    constructor() {
        super();
    }

    Render(event) {
        super.Render(event);

        if (this.isRender) {
            //已经进行了渲染，则判断是否属性发生了更改
            if (event.isPropMatch("xxx")) {
                //属性改变对应的处理...
            }

            return;

        }
    }

    get option() {
        return this.#option;
    }

    /**
     * 设置选项
     * @param {Object} value
     */
    set option(value) {
        this.#option = { ...this.#option, ...value };

        this.Init();
    }


    get View() {
        return this.#option.view;
    }

    set View(value) {
        this.#option.view = value;

        //todo:根据情况判断是否重载数据
    }

    get Data() {
        return this.#option.data;
    }

    /**
     * 设置组件的数据。
     * @param {any} value - 要设置的数据值。
     * @throws {Error} 如果视图未启用，则不执行任何操作。
     * 
     * @description 
     * 当视图可用时，将传入的数据值赋给组件的内部选项和组件本身。
     * 如果组件存在，则更新其数据属性。
     */
    set Data(value) {
        this.#option.data = value;

        //重新加载文档数据
        this.Init();
    }

    async Init() {
        await ElementFactory.LoadCustomElement([
            "zl-ckeditor",
            "zl-doctree",
            "zl-office",
            "zl-image",
            "zl-pdf",
            "zl-mind",
            "zl-flow",
            "zl-media",
            "zl-audio",
            "zl-text",
            "zl-codereader"
        ]);
        if (this.#option.showTree) {
            this.Container.innerHTML = `
            <zl-doctree class="zl-doc-tree-list"></zl-doctree>
            <div class="zl-doc-type-container">
                <div class="zl-doc-head">
                </div>
                <div class="zl-doc-content"></div>
            </div>
        `;

            this.#docList = this.Container.children[0];
            this.#headContent = this.Container.querySelector(".zl-doc-head");
            this.#docContent = this.Container.querySelector(".zl-doc-content");

            // 获取文档类别列表
            let docTypeList = await FileApi.GetDocTypeList();

            this.#docTypeList = docTypeList;
            //重新加载文档数据
            this.#loadDocList();
        }
        else {
            this.Container.innerHTML = `
            <div class="zl-doc-type-container zl-doc-type-container-notree">
                <div class="zl-doc-head">
                </div>
                <div class="zl-doc-content"></div>
            </div>
        `;
            this.#headContent = this.Container.querySelector(".zl-doc-head");
            this.#docContent = this.Container.querySelector(".zl-doc-content");

            let docData = {};
            if (this.#option.docData) {
                docData = this.#option.docData;
            }
            //虽然是resource_type_id，但是是文档的明细id
            else if (this.#option.resource_type_id) {
                docData = this.GetDetailData(this.#option.resource_type_id);
            }
            else {
                this.ClearContent();
                this.#notFindDoc("文件信息不存在");
                return;
            }
            if (!docData) {
                this.ClearContent();
                this.#notFindDoc("文件信息不存在");
                return;
            }
            this.loadDoc({ docData });
        }
    }

    GetDetailData(id) {
        let ret = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify({
            "source": "资源类型",
            "resTypeId": this.#option.resourceTypeId ? this.#option.resourceTypeId : "fe2fad99-ec9f-4a02-9a98-87232e237334",
            "matching": [{
                "relId": "resource_detail_id",
                "compare": "=",
                "val": id
            }]
        }), "", {

        });
        if (!ret.Success) {
            zlHint.ShowError(new Error(ret.Msg));
            return [];
        }
        const retData = ret.Data;
        if (retData.length > 0) return retData[0]
        return null;
    }

    loadDoc(treeData) {
        const docData = treeData?.docData
        if (!docData) {
            this.ClearContent();
            return;
        }
        this.#loadDocContent(docData);
    }

    //加载文档列表
    #loadDocList() {
        this.#docList.Init({
            nodeClick: (data) => {
                let { treeData } = data;
                this.loadDoc(treeData)
            },
            nameChange: (data) => {
                let { docData } = data;
                if (docData) {
                    let info = docData.files[0].file_name;
                    let ele = this.#headContent.querySelector(".zl-doc-head-info .zl-doc-head-info-title");
                    if (ele !== null) ele.innerText = info;
                }
            },
            ...this.#option,
            "docTypeList": this.#docTypeList
        })
    }

    /**
     * 支持编辑状态下按钮
     */
    #createHeaderEditBtns() {
        // 编辑按钮
        let editBtn = document.createElement('button');
        editBtn.className = "tools-btn";
        editBtn.innerHTML = `<svg t="1740363458209" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="1613" width="16" height="16"><path d="M509.714286 676.571429l66.285714-66.285714-86.857143-86.857143-66.285714 66.285714 0 32 54.857143 0 0 54.857143 32 0zM761.142857 265.142857q-9.142857-9.142857-18.857143 0.571429l-200 200q-9.714286 9.714286-0.571429 18.857143t18.857143-0.571429l200-200q9.714286-9.714286 0.571429-18.857143zM806.857143 604.571429l0 108.571429q0 68-48.285714 116.285714t-116.285714 48.285714l-475.428571 0q-68 0-116.285714-48.285714t-48.285714-116.285714l0-475.428571q0-68 48.285714-116.285714t116.285714-48.285714l475.428571 0q36 0 66.857143 14.285714 8.571429 4 10.285714 13.142857 1.714286 9.714286-5.142857 16.571429l-28 28q-8 8-18.285714 4.571429-13.142857-3.428571-25.714286-3.428571l-475.428571 0q-37.714286 0-64.571429 26.857143t-26.857143 64.571429l0 475.428571q0 37.714286 26.857143 64.571429t64.571429 26.857143l475.428571 0q37.714286 0 64.571429-26.857143t26.857143-64.571429l0-72q0-7.428571 5.142857-12.571429l36.571429-36.571429q8.571429-8.571429 20-4t11.428571 16.571429zM752 182.857143l164.571429 164.571429-384 384-164.571429 0 0-164.571429zM1005.714286 258.285714l-52.571429 52.571429-164.571429-164.571429 52.571429-52.571429q16-16 38.857143-16t38.857143 16l86.857143 86.857143q16 16 16 38.857143t-16 38.857143z" p-id="1614" fill="currentColor"></path></svg>编辑`;
        // 保存按钮
        let saveBtn = document.createElement('button');
        saveBtn.className = "tools-btn zl-primary";
        saveBtn.innerHTML = `<svg t="1740383896574" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="5813" width="16" height="16"><path d="M917.333333 0h-810.666666C46.933333 0 0 46.933333 0 106.666667v810.666666C0 977.066667 46.933333 1024 106.666667 1024h810.666666c59.733333 0 106.666667-46.933333 106.666667-106.666667v-810.666666C1024 46.933333 977.066667 0 917.333333 0zM247.466667 85.333333h529.066666v277.333334c0 17.066667-12.8 29.866667-29.866666 29.866666h-469.333334c-17.066667 0-29.866667-12.8-29.866666-29.866666V85.333333zM938.666667 917.333333c0 12.8-8.533333 21.333333-21.333334 21.333334h-810.666666c-12.8 0-21.333333-8.533333-21.333334-21.333334v-810.666666c0-12.8 8.533333-21.333333 21.333334-21.333334h72.533333v277.333334c0 55.466667 42.666667 98.133333 98.133333 98.133333h469.333334c55.466667 0 98.133333-42.666667 98.133333-98.133333V85.333333h72.533333c12.8 0 21.333333 8.533333 21.333334 21.333334v810.666666z" fill="currentColor" p-id="5814"></path><path d="M652.8 341.333333c25.6 0 42.666667-17.066667 42.666667-42.666666V170.666667c0-25.6-17.066667-42.666667-42.666667-42.666667s-42.666667 17.066667-42.666667 42.666667v128c0 25.6 17.066667 42.666667 42.666667 42.666666z" fill="currentColor" p-id="5815"></path></svg>保存`;
        // 取消按钮
        let closeBtn = document.createElement('button');
        closeBtn.className = "tools-btn";
        closeBtn.innerHTML = `<svg t="1740384171004" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="7739" width="16" height="16"><path d="M128 128a42.666667 42.666667 0 0 0-42.666667 42.666667v682.666666a42.666667 42.666667 0 0 0 42.666667 42.666667h426.666667v-85.333333H170.666667V213.333333h238.336l85.333333 85.333334H853.333333v213.333333h85.333334V256a42.666667 42.666667 0 0 0-42.666667-42.666667h-366.336l-85.333333-85.333333H128z m742.997333 640l90.538667 90.496-60.373333 60.330667-90.453334-90.453334-90.538666 90.453334-60.330667-60.330667L750.293333 768l-90.453333-90.496 60.330667-60.373333L810.666667 707.669333l90.496-90.538666 60.373333 60.373333-90.538667 90.453333z" fill="currentColor" p-id="7740"></path></svg>关闭`;
        // 下载按钮
        let unLoadBtn = document.createElement('button');
        unLoadBtn.className = "tools-btn";
        unLoadBtn.innerHTML = `<svg t="1743143991183" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="4544" width="16" height="16"><path d="M921.84736468 997.93033544H101.54506534c-24.68943392 0-44.71162586-20.00838352-44.71162584-44.71162585V631.455181c0-24.70324234 20.02219194-44.71162586 44.71162584-44.71162585s44.71162586 20.00838352 44.71162586 44.71162585v277.05190275h730.87904765V631.455181c0-24.70324234 20.02219194-44.71162586 44.71162583-44.71162585 24.68943392 0 44.71162586 20.00838352 44.71162586 44.71162585V953.21870959c0 24.70324234-20.02219194 44.71162586-44.71162586 44.71162585z" fill="currentColor" p-id="4545"></path><path d="M511.69621502 839.9897621c-24.68943392 0-44.71162586-20.00838352-44.71162585-44.71162585V70.54383027c0-24.70324234 20.02219194-44.71162586 44.71162585-44.71162586s44.71162586 20.00838352 44.71162585 44.71162586v724.73430598c0 24.70324234-20.02219194 44.71162586-44.71162585 44.71162585z" fill="currentColor" p-id="4546"></path><path d="M511.69621502 869.73307344c-14.37455297 0-27.92060144-6.93182094-36.30230524-18.61373431L323.62569491 639.87831001c-14.41597819-20.04980875-9.84539506-47.998027 10.21822209-62.41400518 20.02219194-14.37455297 47.94279339-9.85920347 62.3863884 10.21822208l115.47971803 160.70225499 115.45210121-160.68844659c14.443595-20.09123397 42.37800485-24.60658347 62.38638839-10.23203048 20.04980875 14.41597819 24.62039188 42.33657964 10.21822208 62.40019679l-151.75440644 211.2272207a44.65639221 44.65639221 0 0 1-36.31611365 18.64135112z" fill="currentColor" p-id="4547"></path></svg>下载`

        // 复制链接按钮
        let copyLinkBtn = document.createElement('button');
        copyLinkBtn.className = "tools-btn";
        copyLinkBtn.innerHTML = `<svg t="1745479583815" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="3489" width="16" height="16"><path d="M672 832 224 832c-52.928 0-96-43.072-96-96L128 160c0-52.928 43.072-96 96-96l448 0c52.928 0 96 43.072 96 96l0 576C768 788.928 724.928 832 672 832zM224 128C206.368 128 192 142.368 192 160l0 576c0 17.664 14.368 32 32 32l448 0c17.664 0 32-14.336 32-32L704 160c0-17.632-14.336-32-32-32L224 128z" fill="currentColor" p-id="3490"></path><path d="M800 960 320 960c-17.664 0-32-14.304-32-32s14.336-32 32-32l480 0c17.664 0 32-14.336 32-32L832 256c0-17.664 14.304-32 32-32s32 14.336 32 32l0 608C896 916.928 852.928 960 800 960z" fill="currentColor" p-id="3491"></path><path d="M544 320 288 320c-17.664 0-32-14.336-32-32s14.336-32 32-32l256 0c17.696 0 32 14.336 32 32S561.696 320 544 320z" fill="currentColor" p-id="3492"></path><path d="M608 480 288.032 480c-17.664 0-32-14.336-32-32s14.336-32 32-32L608 416c17.696 0 32 14.336 32 32S625.696 480 608 480z" fill="currentColor" p-id="3493"></path><path d="M608 640 288 640c-17.664 0-32-14.304-32-32s14.336-32 32-32l320 0c17.696 0 32 14.304 32 32S625.696 640 608 640z" fill="currentColor" p-id="3494"></path></svg>复制链接`

        // 讨论按钮
        let discussBtn;
        if (!window.HrsEnv?.Release) {
            discussBtn = document.createElement('button');
            discussBtn.className = "tools-btn";
            discussBtn.innerHTML = `<svg t="1741593091273" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="10613" width="20" height="20">
                            <path d="M832 128H192c-70.656 0-128 57.344-128 128v384c0 70.656 57.344 128 128 128h127.808v65.408c0 24 13.44 45.568 34.944 56.192 8.896 4.288 18.368 6.464 27.776 6.464 13.504 0 26.88-4.416 38.08-12.992L570.048 768H832c70.656 0 128-57.344 128-128V256c0-70.656-57.344-128-128-128z m64 512c0 35.392-28.608 64-64 64l-272.576-0.064c-7.04 0-13.888 2.304-19.456 6.592L383.744 833.472v-97.536c0-17.664-14.336-31.936-31.936-31.936H192c-35.392 0-64-28.608-64-64V256c0-35.392 28.608-64 64-64h640c35.392 0 64 28.608 64 64v384zM320 384c-35.392 0-64 28.608-64 64 0 35.392 28.608 64 64 64 35.392 0 64-28.608 64-64 0-35.392-28.608-64-64-64z m192 0c-35.392 0-64 28.608-64 64 0 35.392 28.608 64 64 64 35.392 0 64-28.608 64-64 0-35.392-28.608-64-64-64z m192 0c-35.392 0-64 28.608-64 64 0 35.392 28.608 64 64 64 35.392 0 64-28.608 64-64 0-35.392-28.608-64-64-64z" fill="currentColor" p-id="10614"></path>
                        </svg>讨论`;
        }

        saveBtn.style.display = "none";
        closeBtn.style.display = "none";

        let showEdit = () => {
            editBtn.style.display = "block";
            saveBtn.style.display = "none";
            closeBtn.style.display = "none";
        }

        let showSave = () => {
            editBtn.style.display = "none";
            saveBtn.style.display = "block";
            closeBtn.style.display = "block";
        }


        return { editBtn, saveBtn, closeBtn, showEdit, showSave, unLoadBtn, copyLinkBtn, discussBtn };
    }

    copyText(text) {
        const textField = document.createElement('textarea');
        $(textField).html(text);
        document.body.appendChild(textField);
        textField.select();

        try {
            document.execCommand('copy');
            return true;
        } catch (e) {
            return false;
        }
        finally {
            $(textField).remove();
        }
    }

    #cretateTitle() {
        let titleEle = document.createElement('div');
        titleEle.className = "zl-doc-head-info";
        titleEle.innerHTML = `
              <span class="zl-doc-head-info-title"></span>
              <span class="zl-doc-head-info-name"></span>
              创建于
              <span class="zl-doc-head-info-time"></span>
        `;

        let setTitle = (titleName, createName, createTime) => {
            titleEle.querySelector('.zl-doc-head-info-title').innerText = titleName;
            titleEle.querySelector('.zl-doc-head-info-name').innerText = createName;
            titleEle.querySelector('.zl-doc-head-info-time').innerText = new Date(createTime).Format("yyyy-MM-dd");
        }

        return { titleEle, setTitle };
    }

    #notFindDoc(Info = "未找到当前文档") {
        if (this.#headContent.style.display === "none" && this.#docContent.querySelector(".alert-error") !== null) {
            this.#docContent.querySelector('.info').innerText = Info;
            return;
        };
        this.#headContent.style.display = "none";
        this.#docContent.innerHTML = `<div class="alert alert-error" role="alert" style="height: 100%;width: 100%;margin: 0 auto;display: flex;align-items: center;justify-content: center;">
                        <div class="error-center" style="text-align: center;margin: auto;position: relative;top: -8px;">
                            <img src="/imags/pic_default.png">
                            <h4 class="alert-heading">404</h4>
                            <p class="info">
                                ${Info}
                            </p>
                        </div>
                    </div>`;
    }

    /**
     * 默认文档内容（当未设置展现的标签时）
     */
    #defaultDoc(Info = "") {
        this.#docContent.innerHTML = `<div class="alert alert-error" role="alert" style="height: 100%;width: 100%;margin: 0 auto;display: flex;align-items: center;justify-content: center;">
                        <div class="error-center" style="text-align: center;margin: auto;position: relative;top: -8px;">
                            <img src="/imags/nofile.png">
                            <h4 class="alert-heading">${Info}</h4>
                            <p class="info">
                                不支持该文档的预览
                            </p>
                        </div>
                    </div>`;
    }


    /**
     * 下载文档
     * @param {any} docInfo
     * @returns
     */
    async DownLoadDoc(files) {
        if (!files || files.length == 0) {
            zlHint.ShowWaring("未找到文件！")
            return;
        }
        let { id, file_path, file_name, file_type_id } = files[0];
        let fileType = await FileApi.GetDocTypeListByDocTypeId(file_type_id);
        if (!fileType) {
            zlHint.ShowWaring("未找到文件类型信息！")
            return;
        }
        let { "a6ab15c5-57b6-479b-b73a-2c774c2b90f2": suffix } = fileType;
        let filePathInfo = FileApi.GetFilePath(id, file_path);
        if (filePathInfo.isExists === false) {
            zlHint.ShowWaring("未找到文件！")
            return;
        }
        let filePath = filePathInfo.file;
        let aLink = document.createElement('a');
        aLink.href = HrsFile.CombineResPath(webapi.udsCode, filePath, encodeURIComponent(file_name) + "." + suffix);
        aLink.download = encodeURIComponent(file_name) + "." + suffix;
        aLink.click();
        aLink.remove();
    }

    ClearContent() {
        this.#headContent.style.display = "none";
        this.#headContent.innerHTML = "";
        this.#docContent.innerHTML = "";
    }

    //载入文档数据
    async #loadDocContent(docData) {
        const hasDisableDownloadOption = this.#option?.禁止下载 !== undefined && this.#option?.禁止下载 !== null;
        const hasDisableEditOption = this.#option?.禁止编辑 !== undefined && this.#option?.禁止编辑 !== null;
        const isReadOnlyByAuthority = docData?.authority_type?.toUpperCase?.() === "R";
        docData.canDownload = hasDisableDownloadOption ? !this.#option.禁止下载 : true;//下载不使用权限控制
        docData.canEdit = hasDisableEditOption ? !this.#option.禁止编辑 : (docData.canEdit ?? !isReadOnlyByAuthority);

        let { files, is_edit, resource_type_id, canDownload = true, canEdit = true } = docData;
        let allowEdit = is_edit !== false; // 判断是否支持编辑
        this.#headContent.innerHTML = ""; // 清空头部内容
        if (!files) {
            this.#notFindDoc();
            return;
        }
        if (files.length == 0) {
            return;
        }
        // 获取目录中文档信息
        let { id, file_type_id, file_path, file_name, creator_name, create_time } = files[0];
        // 获取文件类型信息
        let docInfo = await FileApi.GetDocTypeListByDocTypeId(file_type_id);
        if (!docInfo) {
            this.#notFindDoc("未找到当前文档类型");
            return;
        }
        const fileSaveType = webapi.fileSaveType;
        const fileQueryId = fileSaveType === "按结构存储" ? file_name : id;
        // 获取文件路径
        let docPath = FileApi.GetFilePath(fileQueryId, file_path);
        if (!docPath.isExists) {
            this.#notFindDoc();
            return;
        } else {
            this.#headContent.style.display = "";
        }

        let { "de78676c-9ba4-4095-89e3-7c5f414373d3": prview, "e8330b1c-43d3-4686-89e2-82695c34c3dd": editview, "a6ab15c5-57b6-479b-b73a-2c774c2b90f2": suffix } = docInfo;

        // 创建标题部分信息
        let { titleEle, setTitle } = this.#cretateTitle();
        setTitle(file_name, creator_name, create_time);
        this.#headContent.appendChild(titleEle);
        if (!prview) {
            let { unLoadBtn, discussBtn } = this.#createHeaderEditBtns();

            //增加下载按钮
            unLoadBtn.onclick = () => {
                this.DownLoadDoc(files);
            }

            //有权限才显示下载按钮
            if (canDownload) {
                this.#headContent.appendChild(unLoadBtn);
            }

            //增加讨论按钮
            const zldiscuss = document.querySelector('#zldiscuss');
            if (zldiscuss && zldiscuss.Show) {
                zldiscuss.LoadDiscuss(id, resource_type_id);
            }

            if (discussBtn) {
                discussBtn.onclick = () => {
                    if (!zldiscuss) return;
                    zldiscuss.LoadDiscuss(id, resource_type_id);
                    zldiscuss.Show = true;
                }

                this.#headContent.appendChild(discussBtn);
            }

            this.#defaultDoc(`${file_name}.${suffix}`);
            return;
        }
        let CoordinationId = "";
        if (prview === "zl-office") {
            let editState = FileApi.GetState(id);
            if (!editState.UserName) {
                editState = FileApi.SetState(id, file_path);
            }
            CoordinationId = editState.WorkKey;
        }
        let srcFile = HrsFile.CombineResPath(webapi.udsCode, docPath.file, file_name);//((docPath.remoteServer) ?? "") + ((docPath.accessMapDir) ?? "") + docPath.file;

        this.#docContent.innerHTML = `<${prview}></${prview}>`;

        let curContent = this.#docContent.children[0];
        curContent.Init({
            Id: id,
            DocPath: srcFile,
            StorageTag: file_path,
            Suffix: suffix,
            FileName: file_name,
            CoordinationId
        });

        let { editBtn, saveBtn, closeBtn, showEdit, showSave, unLoadBtn, copyLinkBtn, discussBtn } = this.#createHeaderEditBtns();

        const zldiscuss = document.querySelector('#zldiscuss');
        if (zldiscuss && zldiscuss.Show) {
            zldiscuss.LoadDiscuss(id, resource_type_id);
        }

        if (discussBtn) {
            this.#headContent.appendChild(discussBtn);
            discussBtn.onclick = () => {
                if (!zldiscuss) return;
                zldiscuss.LoadDiscuss(id, resource_type_id);
                zldiscuss.Show = true;
            }
        }

        if (prview === 'zl-image') {
            this.#headContent.appendChild(copyLinkBtn);
            copyLinkBtn.onclick = () => {
                let url = docPath.file;
                url = HrsFile.CombineResPath(webapi.udsCode, url)
                if (this.copyText(url)) {
                    layer.msg('复制成功');
                }
                else {
                    layer.prompt({
                        formType: 0,
                        title: '自动复制失败，请手动复制！',
                        value: url,
                        btn: []
                    })
                }
            }
        }

        if (allowEdit && curContent.AllowEdit === true && canEdit) {
            editBtn.onclick = () => {
                curContent.onlyRead = false;
                showSave();
            };
            saveBtn.onclick = async () => {
                let saveInfo = await curContent.fileBlob;
                if (saveInfo) {
                    await FileApi.UpdateFile(saveInfo, file_path);
                }
                FileApi.ClearState(id);
                showEdit();
                curContent.onlyRead = true;
            };
            closeBtn.onclick = () => {
                FileApi.ClearState(id);
                showEdit();
                curContent.onlyRead = true;
            };

            editview && this.#headContent.appendChild(editBtn);
            this.#headContent.appendChild(saveBtn);
            this.#headContent.appendChild(closeBtn);
        }

        unLoadBtn.onclick = () => {
            this.DownLoadDoc(files);
        }

        //有权限才显示下载按钮
        if (canDownload) {
            this.#headContent.appendChild(unLoadBtn);
        }
    }


    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-doc', ZLDoc);
    }
}

//zlHtmlElement.zlCustomRegister("zl-doc", ZLDoc);
