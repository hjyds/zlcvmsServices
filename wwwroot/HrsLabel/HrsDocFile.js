/*
 * @Description: 通用文件组件
 */
//@ sourceURL=/HrsLabel/GeneralFile.js;

//(async () => {
//    const { ElementFactory } = await import("/test/newlayout/module/elementBase.js?v=[import-ver]");
//    await ElementFactory.LoadCustomElement([
//        "zl-ckeditor",
//        "zl-doctree",
//        "zl-office",
//        "zl-doc",
//    ]);
//})()

class HrsDocFile extends ZLElement {
    //构造函数
    constructor() {
        super();
        this.#labelGuid = guid();
    }

    //文档销毁事件
    disconnectedCallback() {
        //连续两次设置组件的innerHTML属性，需要先清空
        this.#ready = false;
    }

    #labelGuid;

    #fileUpload; //文件上传控件
    #clearButton; //清除按钮
    #fileEdit; //内容编辑按钮
    #container; //文件容器
    #fileName; //文件名输入框
    #isDisabled = false; //是否禁用
    #fileTypeSel;//文件选择控件

    //初始化方法：元素首次添加到文档时触发
    connectedCallback() {

        if (this.#ready) return; //如果已加载，则不再执行
        this.#ready = true; //标记已加载
        this.#f_initDom();

    }

    #ready = false;//是否已加载
    #value; //值结构 [{"id":"","file_name":"","file_path":"","full_path":"",storage_location_id:""}]
    #allFileType; //所有文件类型列表
    #newFileType; //可新增的文件类型列表

    #f_initDom() {
        this.#isDisabled = this.hasAttribute("disabled");
        if (!this.#isDisabled) {

            //获取所有文件类型列表 a6ab15c5-57b6-479b-b73a-2c774c2b90f2  后缀名
            // de78676c-9ba4-4095-89e3-7c5f414373d3 预览标签
            this.#allFileType = webapi.GetDocTypeList().filter(m => m["de78676c-9ba4-4095-89e3-7c5f414373d3"]).map(m => m["a6ab15c5-57b6-479b-b73a-2c774c2b90f2"]);
            //获取可创建的文件类型列表 c405023a-c407-4af5-86ce-8c5f7cb1eb94  可创建
            this.#newFileType = webapi.GetDocTypeList().filter(m => m["c405023a-c407-4af5-86ce-8c5f7cb1eb94"] == "True").map(m => { return { [m["a6ab15c5-57b6-479b-b73a-2c774c2b90f2"]]: m["b7af2312-0d4a-408f-8f50-48b631d10719"] }; });


            //可编辑
            this.innerHTML = `
            <div class="zl-file input-group">
                <span class="file-clear input-group-text" title="清空">
                    <svg t="1735289006516" class="icon delete-svg" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="16305" width="18" height="18"><path d="M677.647059 256l0-90.352941c0-37.436235-23.461647-60.235294-61.771294-60.235294L408.094118 105.411765c-38.249412 0-61.741176 22.799059-61.741176 60.235294l0 90.352941-180.705882 0 0 60.235294 60.235294 0 0 512c0 54.272 33.972706 90.352941 90.352941 90.352941l391.529412 0c55.085176 0 90.352941-33.490824 90.352941-90.352941l0-512 60.235294 0 0-60.235294L677.647059 256zM406.588235 165.647059l210.823529 0-1.264941 90.352941L406.588235 256 406.588235 165.647059zM737.882353 858.352941l-451.764706 0 0-542.117647 451.764706 0L737.882353 858.352941zM466.823529 376.470588l-58.729412 0-1.505882 391.529412 60.235294 0L466.823529 376.470588zM617.411765 376.470588l-60.235294 0 0 391.529412 60.235294 0L617.411765 376.470588z" fill="currentColor" p-id="16306"></path></svg>
                </span>
                <span class="file-edit input-group-text" title="内容编辑">
                    <svg t="1735288782447" class="icon see-svg" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="15148" width="18" height="18"><path d="M881.322667 888.021333H142.677333a35.968 35.968 0 1 0 0 71.978667h738.645334a35.968 35.968 0 1 0 0-72.021333zM296.021333 770.005333l235.477334-99.712a33.109333 33.109333 0 0 0 10.24-6.826666l397.141333-397.184a72.234667 72.234667 0 0 0 0.213333-101.973334l-79.274666-79.317333a72.234667 72.234667 0 0 0-102.016 0.213333l-397.226667 397.226667a32 32 0 0 0-6.784 10.154667l-99.797333 235.434666a31.658667 31.658667 0 0 0 6.826666 35.072 31.573333 31.573333 0 0 0 35.2 6.912zM808.661333 136.106667l0.213334-0.213334 79.189333 79.189334-0.213333 0.213333L825.898667 277.333333l-79.189334-79.189333 61.994667-61.994667z m-391.68 391.68l278.784-278.784 79.189334 79.189333-278.784 278.826667-137.386667 58.197333 58.154667-137.386667z" fill="currentColor" p-id="15149"></path></svg>
                </span>
                <input type="text" class="form-control form-control-lg upload-fileName" style="display:block;">
                <div class="file-container" style="display:none;align-items:center;"></div>
                <label class="browse btn btn-file" title="选择文档">
                    <svg t="1747636910233" class="icon edit-svg" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="5685" width="18" height="18"><path d="M919.86 188h-469l-85.13-98.48a60.47 60.47 0 0 0-47-22.35H104.14c-52.62 0-95.43 43.77-95.43 97.56v694.53c0 53.8 42.81 97.57 95.43 97.57h815.72c52.62 0 95.43-43.77 95.43-97.57V285.6c0-53.8-42.81-97.6-95.43-97.6z m-815.72-40.82h205.68l92 106.39A40.8 40.8 0 0 0 433.06 268h486.8c8.51 0 15.43 7.88 15.43 17.56v85.08H88.71v-205.9c0-9.69 6.92-17.56 15.43-17.56z m815.72 729.65H104.14c-8.51 0-15.43-7.88-15.43-17.57V450.68h846.58v408.58c0 9.69-6.92 17.57-15.43 17.57z" fill="currentColor" p-id="5686"></path><path d="M890.29 590.5a15 15 0 0 0-15 15v213.71H778.1a15 15 0 0 0 0 30h102.19a25 25 0 0 0 25-25V605.5a15 15 0 0 0-15-15z" fill="currentColor" p-id="5687"></path><path d="M722.62 834.21m-15 0a15 15 0 1 0 30 0 15 15 0 1 0-30 0Z" fill="currentColor" p-id="5688"></path></svg>
                    <input type="file" class="zl-file-input" style="z-index: -1;display:none;" accept="${this.#allFileType.map(m => "." + m).join(",")}">
                </label>
            </div>
            `;

            //1.创建文件选择框
            this.#fileUpload = this.querySelector("input[type=file]");
            this.#fileUpload.addEventListener("change", this.#selectFile.bind(this)); //this是指当前自定义组件对象

            //设置文件内容编辑
            this.#fileEdit = this.querySelector("span.file-edit");
            this.#fileEdit.addEventListener("click", this.#editFileContent.bind(this)); //this是指当前自定义组件对象

            //设置文件名输入框不可编辑(用于必填验证)
            this.#fileName = this.querySelector("input.upload-fileName");
            this.#fileName.addEventListener("change", (e) => {
                e.stopPropagation();
                let fileName = e.target.value;
                if (!fileName) {
                    if (this.#value) {
                        this.#fileName.value = this.#value[0].file_name;
                        return;
                    }
                } else {
                    if (this.#value) {
                        let idx = fileName.lastIndexOf('.');
                        let nameWithoutExt = idx > 0 ? fileName.substring(0, idx) : fileName;
                        let newFileName = nameWithoutExt + "." + this.#value[0].file_type; //文件名不包含后缀名
                        this.#fileName.value = newFileName; //设置文件名输入框的值，不包含后缀名

                        this.#value[0].file_name = newFileName;
                        if (this.#value.file_data) this.#value.file_data.name = newFileName; //更新文件对象的name属性
                    } else {
                        //没有选择文件时，不允许设置文件名
                        this.#fileName.value = "";
                    }
                }

                this.E_Change();

            });

            //2.设置button的清除按钮
            this.#clearButton = this.querySelector("span.file-clear");
            this.#clearButton.addEventListener("click", this.#clearFileContent.bind(this)); //this是指当前自定义组件对象

            //遍历所有属性，调用this.#SetAttribute方法来设置属性值
            for (let i = 0; i < this.attributes.length; i++) {
                let attr = this.attributes[i];
                //value属性除外，放到循环之后单独处理
                if (attr.name == "value" || attr.name == "disabled") continue;

                this.#SetAttribute(attr.name, attr.value);
            }
        } else {
            //只读
            this.innerHTML = `
            <div class="zl-file input-group">
                <div class="file-container" style="display:flex;align-items:center;"></div>
            </div>
            `;
        }



        //3.创建文件下载链接
        this.#container = this.querySelector(".file-container");

        //先设置值，后面的预览和下载链接才能生效
        if (this.#value || this.getAttribute("value") != null) this.#f_value(this.#value ?? this.getAttribute("value"));
    }


    focus() {
        //this.#fileName.focus();
    }
    blur() {
        //this.#fileName.blur();
    }


    //执行清除文件内容的操作
    #clearFileContent(event) {
        event.stopPropagation(); //阻止事件冒泡
        this.#ClearContent();
        this.#fileUpload.value = "";//示例：'C:\\fakepath\\五彩池.png'
        this.E_Change();
    }

    #ClearContent() {
        //清除当前自定义元素下的所有img元素和a元素
        this.#container.innerHTML = "";
        if (!this.#isDisabled) {
            this.#fileName.value = "";
            this.#clearButton.setAttribute("disabled", "");
        }
        this.#value = null;
    }

    //点击按钮[选择文件]后
    #selectFile(event) {
        event.stopPropagation(); //阻止事件冒泡
        const files = event.target.files;
        if (files.length > 0) {
            //只支持一个文件，直接进行替换
            this.#ClearContent();
            //遍历所有文件
            if (this.#value == null) this.#value = [];

            for (let i = 0; i < files.length; i++) {
                const ext = files[i].name.split('.').pop().toLowerCase();
                if (!this.#allFileType.includes(ext)) {
                    layer.msg(`仅允许选择 ${this.#allFileType.map(m => "." + m).join(",")} 文件`, { icon: 2, time: 3000 });
                    return;
                }

                let fileName = files[i].name;
                if (i == files.length - 1) this.#fileName.value = files[i].name; //设置文件名输入框的值

                let fileInfo = { "id": "", "file_name": fileName, "file_data": files[i], "file_type": fileName.split(".").pop().toLowerCase(), "full_path": "", "new_id": guid() };
                this.#value.push(fileInfo);
                this.#CreateDownloadLink(fileInfo);
            }
            this.E_Change();
        }
    }

    //点击按钮[内容编辑]后
    #editFileContent(event) {

        const rect = this.getBoundingClientRect();
        if (!this.#fileTypeSel) {
            //根据#newFileType 的值，通过layer.open弹出一个选择文件类型的对话框,对话框的位置在当前自定义标签的下方，下方空间不够则在上方
            let fileTypeOptions = this.#newFileType.map(type => `<div class="doc-type-option"  value="${Object.keys(type)[0]}">${Object.values(type)[0]}</div>`).join("");
            this.#fileTypeSel = document.createElement("div");
            this.#fileTypeSel.innerHTML = `${fileTypeOptions}`;
            // 1. 先插入并设置样式
            this.appendChild(this.#fileTypeSel);
            this.#fileTypeSel.style.position = "fixed";
            this.#fileTypeSel.style.left = rect.left + "px";
            this.#fileTypeSel.style.minWidth = rect.width + "px";
            this.#fileTypeSel.style.display = "block";
            this.#fileTypeSel.classList.add("doc-type");

            this.#fileTypeSel.querySelectorAll(".doc-type-option").forEach(element => {
                element.addEventListener("click", (e) => {

                    let type = e.target.getAttribute("value");
                    let fileTypeData = webapi.GetDocTypeList().find(m => m["a6ab15c5-57b6-479b-b73a-2c774c2b90f2"] == type);
                    let fileData = fileTypeData["72929e8c-b1fd-4f01-a9c3-04bdd52d0cd2"][0]; //获取第一个文件类型数据
                    this.#fileName.value = fileData.file_name;
                    this.#fileName.style.display = "block";
                    //this.#openFileEditor([fileTypeData]);
                    this.#fileTypeSel.style.display = "none";

                    this.#value = [];
                    let DocPath = HrsFile.CombineResPathById(webapi.udsCode, fileData.id, fileData.file_path, fileData.file_name);

                    //通过fetch获取文件内容 是异步的，所以需要使用Promise
                    fetch(DocPath).then((res) => {
                        return res.blob();
                    }).then(blob => {
                        let file = new File([blob], this.#fileName.value, { type: this.#getMimeTypeByFileName(type) });
                        this.#value.push({ "id": "", "file_name": this.#fileName.value, "file_data": file, "file_type": type, "full_path": "", "new_id": guid() });
                        this.E_Change();
                    });

                });
            });



            //注册全局事件
            $(document).on("mousedown." + this.#labelGuid, this.#MouseDownEvent.bind(this));
        } else {
            if (this.#fileTypeSel.style.display == "block") {
                this.#fileTypeSel.style.display = "none";
                return;
            } else {
                this.#fileTypeSel.style.left = rect.left + "px";
                this.#fileTypeSel.style.minWidth = rect.width + "px";
                this.#fileTypeSel.style.display = "block";
            }
        }

        //计算 this.#fileTypeSel 的显示位置，this 下方空间满足时在下方显示，不满足时在上方显示
        // 2. 获取相关尺寸

        const selHeight = this.#fileTypeSel.offsetHeight;
        const windowHeight = window.innerHeight;
        const spaceBelow = windowHeight - rect.bottom;
        const spaceAbove = rect.top;

        // 3. 判断显示位置
        if (spaceBelow >= selHeight) {
            // 下方空间足够
            this.#fileTypeSel.style.top = (rect.bottom + 2) + "px";
        } else if (spaceAbove >= selHeight) {
            // 上方空间足够
            this.#fileTypeSel.style.top = (rect.top - selHeight - 2) + "px";
        } else {
            // 默认下方
            this.#fileTypeSel.style.top = (rect.bottom + 2) + "px";
        }

    }

    //根据类型获取文件的MIME类型
    #getMimeTypeByFileName(ext) {
        const mimeTypes = {
            'txt': 'text/plain',
            'pdf': 'application/pdf',
            'doc': 'application/msword',
            'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'xls': 'application/vnd.ms-excel',
            'xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'png': 'image/png',
            'jpg': 'image/jpeg',
            'jpeg': 'image/jpeg',
            'gif': 'image/gif',
            'flow': 'application/flow',
            'pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
            'zskmd': 'application/vnd.kde.kontour',
            'ckdoc': 'application/vnd.ckeditor',
            // ...可补充更多
        };
        return mimeTypes[ext] || 'application/octet-stream';
    }
    //判断是否标签之外点击
    #MouseDownEvent(e) {
        if (!this.#fileTypeSel) return;

        //标签外点击进行隐藏
        if (!this.contains(e.target)) {
            if (this.#fileTypeSel.style.display == "block") this.#fileTypeSel.style.display = "none";
        }

        //标签内点击进行屏蔽
        if (this.contains(e.target)) {
            //标签内非
            if (!e.target.closest('.doc-type') && !e.target.closest('.file-edit')) {
                if (this.#fileTypeSel.style.display == "block") this.#fileTypeSel.style.display = "none";
            }
        }
    }

    //支持jquery通过val()方法获取和设置值
    get value() {
        return this.#value ?? null;
    }

    set value(val) {
        if (val && typeof (val) == "string") val = JSON.parse(val);
        if ((this.#value ?? null) === (val ?? null)) return;
        this.#f_value(val);
    }

    //值结构 [{"id":"","file_name":"","file_path":"","full_path":"",storage_location_id:""}]
    #f_value(val, noEvent) {

        (val || []).forEach((item) => {
            if (item.id) item.full_path = HrsFile.CombineResPathById(webapi.udsCode, item.id, item.file_path, item.file_name); //如果没有full_path，则设置为空字符串

            item.file_type = item.file_name.split(".").pop().toLowerCase(); //获取文件类型后缀名
        });
        this.#value = val;
        if (!this.#ready) return;//可编辑表格在设置值时，元素还未初始化完成，不执行后续代码

        this.#ClearContent();
        this.#value = val; //清空后重新赋值
        if (val) {
            //如果有值，则显示[清除]按钮
            for (let i = 0; i < val.length; i++) {
                if (!this.#isDisabled && i == val.length - 1) this.#fileName.value = val[i].file_name;
                this.#CreateDownloadLink(val[i]);
            }
        }

        this.E_CustomerEvent("valuechange");
    }

    #CreateDownloadLink(fileInfo) {
        //fileId, fileUrl, fileName
        const fileTag = document.createElement("div");
        const downloadLink = document.createElement("a");

        fileTag.appendChild(downloadLink);
        fileTag.setAttribute("data-fileid", fileInfo.id ?? fileInfo.new_id);
        fileTag.classList.add("file-download-tag");

        downloadLink.className = "file-DownloadLink";
        downloadLink.textContent = fileInfo.file_name;


        downloadLink.setAttribute("target", "_blank");
        downloadLink.setAttribute("style", "text-decoration:underline;");

        downloadLink.download = fileInfo.file_name; //下载时缺省的文件名
        downloadLink.href = fileInfo.full_path ?? "";
        downloadLink.title = fileInfo.full_path ?? "";
        let fileCount = Number(this.getAttribute("data-files") ?? 0);
        if (!this.#isDisabled && fileCount > 1) {
            //编辑状态下，添加删除按钮
            const deleteButton = document.createElement("span");
            deleteButton.className = "file-detele";
            deleteButton.innerHTML = `<svg t="1735289006516" class="icon delete-svg" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="16305" width="18" height="18"><path d="M677.647059 256l0-90.352941c0-37.436235-23.461647-60.235294-61.771294-60.235294L408.094118 105.411765c-38.249412 0-61.741176 22.799059-61.741176 60.235294l0 90.352941-180.705882 0 0 60.235294 60.235294 0 0 512c0 54.272 33.972706 90.352941 90.352941 90.352941l391.529412 0c55.085176 0 90.352941-33.490824 90.352941-90.352941l0-512 60.235294 0 0-60.235294L677.647059 256zM406.588235 165.647059l210.823529 0-1.264941 90.352941L406.588235 256 406.588235 165.647059zM737.882353 858.352941l-451.764706 0 0-542.117647 451.764706 0L737.882353 858.352941zM466.823529 376.470588l-58.729412 0-1.505882 391.529412 60.235294 0L466.823529 376.470588zM617.411765 376.470588l-60.235294 0 0 391.529412 60.235294 0L617.411765 376.470588z" fill="currentColor" p-id="16306"></path></svg>`;

            //注册每个删除按钮的事件
            deleteButton.addEventListener("click", (element) => {
                let deleteFileId = fileTag.getAttribute("data-fileid");
                this.#value = this.#value.filter(item => !(item.id == deleteFileId || item.new_id == deleteFileId));
                fileTag.remove();
            });

            fileTag.appendChild(deleteButton);
        }


        this.#container.appendChild(fileTag);
    }

    #f_disabled(value) {
        this.#f_initDom();
    }

    //监听哪些属性变动
    static get observedAttributes() {
        return ["value", "disabled", "required", "data-files"];
    }

    //属性变动触发事件
    attributeChangedCallback(name, oldValue, newValue) {
        if (!this.#ready || oldValue === newValue) return;

        this.#SetAttribute(name, newValue);
    }

    #SetAttribute(name, newValue) {
        switch (name) {
            case "value": {
                this.#f_value(newValue);
                break;
            }
            case "disabled": {
                this.#f_disabled(newValue);
                break;
            }
            case "required": {
                this.#f_required(newValue)
                break;
            }
        }
    }


    //必填
    #f_required(value) {
        //为了保护用户隐私和安全，浏览器不允许通过 JavaScript 直接设置文件输入框的值,所以，修改时type为file的input是没有值的，所以必填加到了input.upload-fileName上
        this.#fileName.required = value == "required";
    }

    //检查文件名称后缀是否包含在所有文件类型中
    #CheckFileType(fileName) {
        if (!fileName) return false;
        let ext = fileName.split('.').pop().toLowerCase();
        if (this.#allFileType.includes(ext)) { return true; }
        else {
            this.F_Prompt(this, `输入项“${this.getAttribute("data-showname")}”文件后缀不在允许范围内，请检查！`);
            return false;
        }

    }

    CheckValue(curData) {
        let checkResult = true;
        let isRequired = this.getAttribute("required") == "required";
        if (isRequired && !this.#value) {
            checkResult = false;
            this.F_Prompt(this, `输入项“${this.getAttribute("data-showname")}”请设置值！`);
        }
        if (this.#value) {
            checkResult = this.#CheckFileType(this.#fileName.value);
        }

        return checkResult;
    }
    static { customElements.define('hrs-docfile', HrsDocFile); }
}

