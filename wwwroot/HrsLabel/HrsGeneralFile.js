/*
 * @Description: 通用文件组件
 */
//@ sourceURL=/HrsLabel/GeneralFile.js;
class HrsGeneralFile extends ZLElement {
    //构造函数
    constructor() {
        super();
    }

    //文档销毁事件
    disconnectedCallback() {
        //连续两次设置组件的innerHTML属性，需要先清空
        this.#ready = false;
    }

    #fileUpload; //文件上传控件
    #clearButton; //清除按钮
    #container; //文件容器
    #fileName; //文件名输入框
    #isDisabled = false; //是否禁用

    //初始化方法：元素首次添加到文档时触发
    connectedCallback() {

        if (this.#ready) return; //如果已加载，则不再执行
        this.#ready = true; //标记已加载
        this.#f_initDom();

    }

    #ready = false;//是否已加载
    #value; //值结构 [{"id":"","file_name":"","file_path":"","full_path":"",storage_location_id:""}]

    #f_initDom() {
        this.#isDisabled = this.hasAttribute("disabled");
        if (!this.#isDisabled) {
            //可编辑
            this.innerHTML = `
            <div class="zl-file input-group">
                <span class="file-clear input-group-text" title="清空">
                    <svg t="1735289006516" class="icon delete-svg" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="16305" width="18" height="18"><path d="M677.647059 256l0-90.352941c0-37.436235-23.461647-60.235294-61.771294-60.235294L408.094118 105.411765c-38.249412 0-61.741176 22.799059-61.741176 60.235294l0 90.352941-180.705882 0 0 60.235294 60.235294 0 0 512c0 54.272 33.972706 90.352941 90.352941 90.352941l391.529412 0c55.085176 0 90.352941-33.490824 90.352941-90.352941l0-512 60.235294 0 0-60.235294L677.647059 256zM406.588235 165.647059l210.823529 0-1.264941 90.352941L406.588235 256 406.588235 165.647059zM737.882353 858.352941l-451.764706 0 0-542.117647 451.764706 0L737.882353 858.352941zM466.823529 376.470588l-58.729412 0-1.505882 391.529412 60.235294 0L466.823529 376.470588zM617.411765 376.470588l-60.235294 0 0 391.529412 60.235294 0L617.411765 376.470588z" fill="currentColor" p-id="16306"></path></svg>
                </span>
                <input type="text" class="form-control form-control-lg upload-fileName" placeholder="文件名" style="display:none;">
                <div class="file-container" style="display:flex;align-items:center;"></div>
                <label class="browse btn btn-file">
                    <svg t="1735288782447" class="icon edit-svg" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="15148" width="18" height="18"><path d="M881.322667 888.021333H142.677333a35.968 35.968 0 1 0 0 71.978667h738.645334a35.968 35.968 0 1 0 0-72.021333zM296.021333 770.005333l235.477334-99.712a33.109333 33.109333 0 0 0 10.24-6.826666l397.141333-397.184a72.234667 72.234667 0 0 0 0.213333-101.973334l-79.274666-79.317333a72.234667 72.234667 0 0 0-102.016 0.213333l-397.226667 397.226667a32 32 0 0 0-6.784 10.154667l-99.797333 235.434666a31.658667 31.658667 0 0 0 6.826666 35.072 31.573333 31.573333 0 0 0 35.2 6.912zM808.661333 136.106667l0.213334-0.213334 79.189333 79.189334-0.213333 0.213333L825.898667 277.333333l-79.189334-79.189333 61.994667-61.994667z m-391.68 391.68l278.784-278.784 79.189334 79.189333-278.784 278.826667-137.386667 58.197333 58.154667-137.386667z" fill="currentColor" p-id="15149"></path></svg>
                    <input type="file" class="zl-file-input" style="z-index: -1;display:none;">
                </label>
            </div>
            `;

            //1.创建文件选择框
            this.#fileUpload = this.querySelector("input[type=file]");
            this.#fileUpload.addEventListener("change", this.#selectFile.bind(this)); //this是指当前自定义组件对象

            //设置文件名输入框不可编辑(用于必填验证)
            this.#fileName = this.querySelector("input.upload-fileName");
            this.#fileName.addEventListener("change", (e) => { e.stopPropagation(); });
            //该节点已隐藏，做为后续必填校验使用
            //fileName.onfocus = function (e) {
            //    this.blur();
            //};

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
        this.#fileUpload.value = null;//示例：'C:\\fakepath\\五彩池.png'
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
            let fileCount = Number(this.getAttribute("data-files") ?? 0);
            let nowFileNumber = this.#value?.length ?? 0;
            let allFileNumber = nowFileNumber + files.length;
            if (fileCount > 1 && allFileNumber > fileCount) {
                layer.msg("最多只允许选择" + fileCount + "个文件,当前共" + allFileNumber + "个。", { icon: 2, time: 3000 });
                return;
            } else if (fileCount <= 1) {
                //只支持一个文件，直接进行替换
                this.#ClearContent();
            }
            if (this.#value == null) this.#value = [];
            //遍历所有文件
            for (let i = 0; i < files.length; i++) {
                if (i == files.length - 1) this.#fileName.value = "共选择了" + allFileNumber + "个文件";

                let fileName = files[i].name;
                
                let fileInfo = { "id": "", "file_name": fileName, "file_data": files[i], "file_type": fileName.split(".").pop().toLowerCase(), "full_path": "", "new_id": guid() };
                this.#value.push(fileInfo);
                this.#CreateDownloadLink(fileInfo);
                

                //const reader = new FileReader();
                //reader.addEventListener("load", (evt) => {


                //});
                ////读取文件的二进制流
                //reader.readAsArrayBuffer(files[i]);
            }
            this.E_Change();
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
    #f_value(val) {
        if (val && typeof val == "string") val = JSON.parse(val); //如果是字符串，则尝试转换为对象
        else if (val == "") val = null; //如果是空字符串，则转换为null

        (val || []).forEach((item) => {
            if (item.id) item.full_path = HrsFile.CombineResPathById(item.uds_code || webapi.udsCode, item.id, item.file_path, item.file_name); //如果没有full_path，则设置为空字符串
        });
        this.#value = val;
        if (!this.#ready) return;//可编辑表格在设置值时，元素还未初始化完成，不执行后续代码

        this.#ClearContent();
        this.#value = val; //清空后重新赋值
        if (val) {
            //如果有值，则显示[清除]按钮
            for (let i = 0; i < val.length; i++) {
                if (!this.#isDisabled && i == val.length - 1) this.#fileName.value = "共计" + val.length + "个文件";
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
            deleteButton.innerHTML = `<svg t="1754464289762" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2507" width="16" height="16"><path d="M626.723881 334.476841 512 449.200722 397.275095 334.476841l-62.799278 62.799278 114.724905 114.724905L334.475817 626.723881l62.799278 62.799278 114.724905-114.724905 114.724905 114.724905 62.799278-62.799278L574.798255 512l114.724905-114.724905L626.723881 334.476841zM512 68.191078c-245.204631 0-443.808922 198.60429-443.808922 443.808922s198.60429 443.808922 443.808922 443.808922 443.808922-198.60429 443.808922-443.808922S757.203608 68.191078 512 68.191078zM512 867.046319c-195.71959 0-355.047342-159.327752-355.047342-355.047342s159.327752-355.047342 355.047342-355.047342 355.047342 159.327752 355.047342 355.047342S707.71959 867.046319 512 867.046319z" p-id="2508" fill="currentColor"></path></svg>`;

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
            case "data-files": {
                this.#f_files(newValue);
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

    #f_files(value) {
        if (Number(value) > 1) {
            this.#fileUpload.setAttribute('multiple', '');
        } else {
            this.#fileUpload.removeAttribute('multiple');
        }
    }


    //必填
    #f_required(value) {
        //为了保护用户隐私和安全，浏览器不允许通过 JavaScript 直接设置文件输入框的值,所以，修改时type为file的input是没有值的，所以必填加到了input.upload-fileName上
        this.#fileName.required = value == "required";
    }

    CheckValue(curData) {
        let checkResult = true;
        let isRequired = this.getAttribute("required") == "required";
        if (isRequired && !this.#value) {
            checkResult = false;
            this.F_Prompt(this, `输入项“${this.getAttribute("data-showname")}”请设置值！`);
        }
        return checkResult;
    }
    static { customElements.define('hrs-generalfile', HrsGeneralFile); }
}

