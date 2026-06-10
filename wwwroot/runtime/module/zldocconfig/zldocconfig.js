import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { FileApi } from "/runtime/api/doctreeapi.js?v=[import-ver]";

export class zlDocconfig extends zlHrsElement {

    constructor() {
        super();
    }

    static links = {
        css: ["/runtime/module/zldocconfig/zldocconfig.css?v=[import-ver]"],
        js: [],
    }

    #option = {
        isTree: false,
        resTypeId: "",
        path: "",
    }

    #curDocType = null;
    #curDocName = "";

    set option(value) {
        this.#option = { ...this.#option, ...value };
    }

    #eles = {};
    #instance = {};

    connectedCallback() {
        this.Container.innerHTML = `
                <div class="file-edit-container">
                    <div class="file-edit-select">
                        <label class="file-edit-label">
                            <input type="radio" class="file-edit-radio" value="1" name="fileEditRadio" checked>上传
                        </label>
                        <label class="file-edit-label">
                            <input type="radio" class="file-edit-radio" value="2" name="fileEditRadio">创建
                        </label>
                    </div>
                    <div class="file-edit-option">
                        <div class="file-edit-option-upload" style="display:none;">
                            <div class="file-edit-upload-name">上传文件名称</div>
                            <div class="file-edit-upload-btn" title="上传文件">
                                <svg t="1750837581447" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2819" width="16" height="16"><path d="M558.545455 544.256V1024h-93.09091V544.256l-127.185454 90.856727-54.109091-75.752727L512 396.613818l227.84 162.746182-54.109091 75.752727L558.545455 544.256zM1024 558.545455c0 128.535273-104.192 232.727273-232.727273 232.727272h-139.636363v-93.090909h139.636363a139.636364 139.636364 0 0 0 16.756364-278.272l-44.450909-5.306182 3.584-44.660363c0.558545-6.888727 0.837818-13.847273 0.837818-20.852364 0-141.381818-114.618182-256-256-256a256.093091 256.093091 0 0 0-250.786909 204.334546l-5.678546 27.694545-27.22909 7.749818A186.274909 186.274909 0 0 0 93.090909 512a186.181818 186.181818 0 0 0 186.181818 186.181818h93.090909v93.090909h-93.090909C125.044364 791.272727 0 666.228364 0 512c0-116.177455 71.563636-218.298182 176.523636-259.770182A349.253818 349.253818 0 0 1 512 0c188.555636 0 342.178909 149.480727 348.858182 336.407273A232.866909 232.866909 0 0 1 1024 558.545455z" fill="currentColor" p-id="2820"></path></svg>
                            </div>
                        </div>
                        <div class="file-edit-option-create" style="display:none;">
                            <div class="file-edit-create-form">
                                文件名称:<input type="text" class="file-edit-create-input" placeholder="请输入文件名称">
                            </div>
                            <div class="file-edit-create-form">
                                文件类型:<div class="file-edit-create-select"></div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        this.#eles.uploadContainer = this.Container.querySelector('.file-edit-option-upload');
        this.#eles.uploadName = this.Container.querySelector('.file-edit-upload-name');
        this.#eles.uploadBtn = this.Container.querySelector('.file-edit-upload-btn');
        this.#eles.createContainer = this.Container.querySelector('.file-edit-option-create');
        this.#eles.createName = this.Container.querySelector('.file-edit-create-input');
        this.#eles.createSelect = this.Container.querySelector('.file-edit-create-select');
        this.#initDocTypeSelect();
        this.#initEvent();
    }

    /**
     * 创建文档类型选择下拉框
     */
    #initDocTypeSelect() {
        const typeDatas = FileApi.GetDocTypeListSync().filter(a => a["c405023a-c407-4af5-86ce-8c5f7cb1eb94"] === "True");
        const select = this.#eles.createSelect;
        this.#instance.typeSelect = $(select).dxSelectBox({
            showClearButton: true,
            displayExpr: 'detail_name',
            valueExpr: 'resource_detail_id',
            searchTimeout: 400,//指定在输入最后一个字符之后执行搜索之前的时间延迟（以毫秒为单位）。
            searchEnabled: true,
            noDataText: '',//无数据
            placeholder: "请选择",//输入提示
            opened: false,//默认不展开下拉列表
            value: "",
            dataSource: typeDatas,
        }).dxSelectBox("instance");
    }

    #initEvent() {
        let _this = this;
        const changeType = () => {
            let checkedVal = _this.querySelector('input[name="fileEditRadio"]:checked').value;
            if (checkedVal == 1) {
                _this.#eles.uploadContainer.style.display = 'block';
                _this.#eles.createContainer.style.display = 'none';
            } else {
                _this.#eles.uploadContainer.style.display = 'none';
                _this.#eles.createContainer.style.display = 'block';
            }
        }
        changeType();

        // 切换保存文件方式
        this.querySelectorAll('input[name="fileEditRadio"]').forEach((ele) => {
            ele.addEventListener('change', changeType);
        });

        // 上传操作
        this.#eles.uploadBtn.addEventListener('click', async () => {
            await _this.uploadDoc();
        })
    }

    /**上传文件 */
    async uploadDoc() {
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        let allDocType = await FileApi.GetDocTypeList();
        let accept = allDocType.map(a => "." + a["a6ab15c5-57b6-479b-b73a-2c774c2b90f2"]).join(",");
        // 设置系统级文件过滤
        fileInput.accept = accept;
        this.#instance.fileInfo = null;
        fileInput.onchange = async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            let fileName = file.name.substr(0, file.name.lastIndexOf("."));
            let fileType = file.name.substr(file.name.lastIndexOf(".") + 1).toLocaleLowerCase();
            if (!this.checkFile(fileType, fileName)) return;
            this.#instance.fileInfo = file;
            this.#eles.uploadName.innerText = file.name;
        }
        fileInput.click();
    }

    /**
     * 检验文件名称和类型
     * @param {any} type
     * @param {any} name
     */
    async checkFile(type, name) {
        if (!name) {
            layer.alert("文件名称不能为空");
            return false;
        }
        // 验证文件名是否包含非法字符
        const invalidChars = /[\\/:*?"<>|]/;
        if (invalidChars.test(name)) {
            layer.alert("文件名不能包含下列任何字符：\\ / : * ? \" < > |");
            return false;
        }
        let fileName = name;
        let fileType = type;

        let docType = await FileApi.GetDocTypeListBySuffix(fileType);
        if (!docType) {
            layer.alert("文件类型不支持");
            return false;
        }
        this.#curDocType = docType;
        this.#curDocName = fileName;
        return true;
    }

    /**
     * 保存创建的文件
     * @param {any} type
     * @param {any} name
     */
    async #saveCreate(type, name) {
        let check = await this.checkFile(type, name);
        if (!check) return;
        const isTree = this.#option.isTree;
        const storagePath = this.#option.path;
        let filename = "";
        if (isTree) {
            let docType = await FileApi.GetDocTypeListBySuffix(type);
            filename = `${this.#curDocName}.${docType["a6ab15c5-57b6-479b-b73a-2c774c2b90f2"]}`;
        }
        // 上传文件到服务器
        let ret = isTree ? await FileApi.CreateFileStorageTag(type, storagePath, filename) : await FileApi.CreateFile(type);
        let fileId = ret.fileId;
        let file_type_id = this.#curDocType.resource_detail_id;
        let file_path = ret.storageTag;
        let storage_location_id = ret.storageId;
        // 上传到资源
        return {
            id: fileId,
            file_type_id: file_type_id,
            source_type: "记录",
            source_data_id: "",
            file_name: isTree ? filename : this.#curDocName,
            file_path,
            storage_location_id,
            "SaveSign": 0
        }
    }

    async #saveUpload() {
        let file = this.#instance.fileInfo;
        if (!file) {
            layer.alert("请先选择文件");
            return;
        }
        const isTree = this.#option.isTree;
        const storagePath = this.#option.path;
        let ret = isTree ? await FileApi.AddFileStorageTag(file, storagePath, file.name) : await FileApi.AddFile(file);
        if (ret.Success == false) {
            layer.msg(ret.Msg);
            return;
        }
        ret = ret.Data;
        let fileId = ret.fileId;
        let file_type_id = this.#curDocType.resource_detail_id;
        let file_path = ret.storageTag;
        let storage_location_id = ret.storageId;
        // 上传到资源
        return {
            id: fileId,
            file_type_id: file_type_id,
            source_type: "记录",
            source_data_id: "",
            file_name: isTree ? file.name : this.#curDocName,
            file_path,
            storage_location_id,
            "SaveSign": 0
        }
    }

    async saveFile() {
        let checkedVal = this.querySelector('input[name="fileEditRadio"]:checked').value;
        if (checkedVal == 1) {
            return await this.#saveUpload();
        } else if (checkedVal == 2) {
            return await this.#saveCreate(this.#instance.typeSelect.option("selectedItem")['a6ab15c5-57b6-479b-b73a-2c774c2b90f2'], this.#eles.createName.value);
        }
    }


    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-docconfig', zlDocconfig);
    }
}

//zlHtmlElement.zlCustomRegister('zl-docconfig',
//    zlDocconfig
//)