/*
 * @Description: 数据库图片组件
 */
//@ sourceURL=/HrsLabel/HrsImageDB.js;
class HrsImageDB extends ZLElement {

    //构造函数
    constructor() {
        super();

        // connectedCallback和constructor都是自定义元素的生命周期函数，但是它们的作用不同：
        // constructor是构造函数，在创建自定义元素时调用，用于初始化元素的状态和属性，通常只会执行一次。
        // connectedCallback是当自定义元素首次被插入文档DOM时调用的函数，用于进行元素的一些初始化操作，例如添加事件监听器、加载数据等。
        // 该函数可以在元素的生命周期中被调用多次，例如当元素从DOM中删除后又重新插入时也会被调用。
        // 因此，constructor用于初始化元素的状态和属性，而connectedCallback则用于初始化元素的操作和交互。

    }

    //文档销毁事件
    disconnectedCallback() {
        //连续两次设置组件的innerHTML属性，需要先清空
        this.#ready = false;
    }

    //初始化方法：元素首次添加到文档时触发
    connectedCallback() {
        if (!this.#ready) {
            this.innerHTML = `<div class="zl-file input-group">
            <span class="file-clear input-group-text" title="清空">
                <svg t="1735289006516" class="icon delete-svg" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="16305" width="18" height="18"><path d="M677.647059 256l0-90.352941c0-37.436235-23.461647-60.235294-61.771294-60.235294L408.094118 105.411765c-38.249412 0-61.741176 22.799059-61.741176 60.235294l0 90.352941-180.705882 0 0 60.235294 60.235294 0 0 512c0 54.272 33.972706 90.352941 90.352941 90.352941l391.529412 0c55.085176 0 90.352941-33.490824 90.352941-90.352941l0-512 60.235294 0 0-60.235294L677.647059 256zM406.588235 165.647059l210.823529 0-1.264941 90.352941L406.588235 256 406.588235 165.647059zM737.882353 858.352941l-451.764706 0 0-542.117647 451.764706 0L737.882353 858.352941zM466.823529 376.470588l-58.729412 0-1.505882 391.529412 60.235294 0L466.823529 376.470588zM617.411765 376.470588l-60.235294 0 0 391.529412 60.235294 0L617.411765 376.470588z" fill="currentColor" p-id="16306"></path></svg>
            </span>
            <input type="text" class="form-control form-control-lg upload-fileName" placeholder="文件名">
            <label class="browse btn btn-file">
                <svg t="1735288782447" class="icon edit-svg" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="15148" width="18" height="18"><path d="M881.322667 888.021333H142.677333a35.968 35.968 0 1 0 0 71.978667h738.645334a35.968 35.968 0 1 0 0-72.021333zM296.021333 770.005333l235.477334-99.712a33.109333 33.109333 0 0 0 10.24-6.826666l397.141333-397.184a72.234667 72.234667 0 0 0 0.213333-101.973334l-79.274666-79.317333a72.234667 72.234667 0 0 0-102.016 0.213333l-397.226667 397.226667a32 32 0 0 0-6.784 10.154667l-99.797333 235.434666a31.658667 31.658667 0 0 0 6.826666 35.072 31.573333 31.573333 0 0 0 35.2 6.912zM808.661333 136.106667l0.213334-0.213334 79.189333 79.189334-0.213333 0.213333L825.898667 277.333333l-79.189334-79.189333 61.994667-61.994667z m-391.68 391.68l278.784-278.784 79.189334 79.189333-278.784 278.826667-137.386667 58.197333 58.154667-137.386667z" fill="currentColor" p-id="15149"></path></svg>
                <input type="file" accept="image/*" class="zl-file-input" style="z-index: -1;">
            </label>
            </div>
            <div class="file-container" style=""></div>
            `;

            //1.文件选择框的事件
            let uploadFileInput = this.querySelector("input[type=file]");
            uploadFileInput.addEventListener("change", this.#SelectFile.bind(this)); //this是指当前自定义组件对象

            //设置文件名输入框不可编辑(用于必填验证)
            this.#uploadFileName = this.querySelector("input.upload-fileName");
            //设置焦点事件，设置为失去焦点
            this.#uploadFileName.onfocus = function (e) { this.blur() };

            //2.清除按钮的事件
            const clearButton = this.querySelector("span.file-clear");
            clearButton.addEventListener("click", this.#ClearFileContent.bind(this)); //this是指当前自定义组件对象

            //3.创建一个容器，用于存放图片预览和下载链接
            const container = this.querySelector(".file-container");
            //const container = document.createElement("div");
            //container.className = "file-container";
            //container.style.display = "flex";//设置后会导致不能换行显示图片或文件              
            //container.style.alignItems = "center";//不设置会导致在容器中有多个元素时不能正常显示
            //this.appendChild(container);

            this.#ready = true;
        }

        //先设置值，后面的预览和下载链接才能生效
        if (this.#value || this.getAttribute("value") != null) this.#f_value(this.#value || this.getAttribute("value"));
        this.#f_disabled(this.getAttribute("disabled"))

        //遍历所有属性，调用this.#SetAttribute方法来设置属性值
        for (let i = 0; i < this.attributes.length; i++) {
            let attr = this.attributes[i];
            //value属性除外，放到循环之后单独处理
            if (attr.name == "value" || attr.name == "disabled") continue;

            this.#SetAttribute(attr.name, attr.value);
        }
    }

    #ready = false;//是否已经初始化
    #value;//图片的二进制数据
    #uploadFileName;

    focus() {
        this.#uploadFileName.focus();
    }
    blur() {
        this.#uploadFileName.blur();
    }

    //执行清除文件内容的操作
    #ClearFileContent(event) {
        this.#ClearContent();
        this.querySelector("input[type=file]").value = "";
        this.#value = "";
        this.E_Change();
    }

    #ClearContent() {
        //清除当前自定义元素下的所有img元素和a元素
        this.querySelector(".file-container").innerHTML = "";
        this.#uploadFileName.value = "";
        this.querySelector("span.file-clear").setAttribute("disabled", "");

    }

    //点击按钮[选择文件]后
    #SelectFile(event) {
        const files = event.target.files;
        if (files.length > 0) {
            this.#ClearContent();
            this.querySelector("span.file-clear").removeAttribute("disabled");

            const reader = new FileReader();
            reader.addEventListener("load", (evt) => {
                this.#value = evt.target.result.split(",")[1];
                this.#uploadFileName.value = files[0].name;
                this.#CreateImage(evt.target.result);
                this.E_Change();
            });
            //读取文件内容,触发load事件,如果读取二进制数据则用readAsArrayBuffer(file);
            reader.readAsDataURL(files[0]);
        }
    }

    //创建预览图片
    #CreateImage(base64String) {
        let containerDiv = document.createElement("div");
        containerDiv.classList.add("img-container");
        this.querySelector(".file-container").appendChild(containerDiv);


        let img = document.createElement("img");
        img.classList.add("img-Preview");
        img.setAttribute("src", base64String);
        img.crossOrigin = 'anonymous';//允许跨域，否则调用SetImageByElement会报错：Tainted canvases may not be exported
        img.addEventListener("dblclick", (event) => {
            let img = event.target;
            let layerIndex = layer.open({
                type: 1,
                title: false,
                closeBtn: 0,
                shade: [0.8, '#000'],
                shadeClose: true,
                area: ['90%', '90%'],
                content: `<img src="${img.src}" style="width:100%;height:100%;object-fit:contain;">`,
            });
        });
        containerDiv.appendChild(img);

        //单个图片文件，不提供删除按钮，避免重复功能
        //保存后，修改时this.#value的值是空(如果有值，则表示清空后重新上传了文件)，所以不支持删除
        // if (this.getAttribute("disabled") == null && this.#value) {
        //     let span = document.createElement("span");
        //     span.innerHTML = "×";
        //     span.title = "删除图片";

        //     span.classList.add("btn-remove-img");

        //     //定义点击事件，删除当前元素的父元素div
        //     span.addEventListener("click", (event) => {
        //         event.stopPropagation();
        //         this.querySelector("input[type=file]").value = ""
        //         this.#value = "";
        //         containerDiv.remove();
        //         if (this.querySelector(".file-container").children.length == 0) {
        //             this.querySelector("span.file-clear").setAttribute("disabled", "");
        //             this.#uploadFileName.value = "已清除图片";
        //         }
        //     });
        //     containerDiv.appendChild(span);
        // }

        if (this.getAttribute("data-fitstyle")) {
            let value = this.getAttribute("data-fitstyle");
            // fill：强制填充父容器，可能会导致图片的比例失真。
            // contain：缩放元素，保证元素的内容全部都在容器中，可能会有留白。
            // cover：缩放元素，保证元素的内容全部填充容器，可能会被裁剪。
            // none：保持元素原有的尺寸。
            // scale-down：与none或contain中的较小值相同。
            if (["拉伸", "缩小", "裁剪", "原始", "其他"].includes(value)) {
                let fitstyle = [
                    { 拉伸: "fill" },
                    { 缩小: "contain" },
                    { 裁剪: "cover" },
                    { 原始: "none" },
                    { 其他: "scale-down" },
                ];
                let fitstyleValue = fitstyle.find(
                    (item) => Object.keys(item)[0] === value
                );
                if (fitstyleValue == undefined) return;
                img.style.objectFit = Object.values(fitstyleValue)[0];
            }
        }
    }

    //获取图片的二进制数据
    get value() {
        return this.#value;
    }


    //传入的是二进制的图片数据
    set value(val) {
        this.#f_value(val);
    }

    //设置图片文件的值,传入的是二进制数据
    #f_value(val) {
        let changed = this.#value !== val;
        this.#value = val;
        if (!this.#ready) return;//可编辑表格在设置值时，元素还未初始化完成，不执行后续代码

        this.#ClearContent();

        //如果允许下载，则显示下载链接，否则显示文件名        
        if (val) {
            //如果有值，则显示[清除]按钮
            if (!this.getAttribute("disabled")) this.querySelector("span.file-clear").removeAttribute("disabled");
            this.#uploadFileName.value = "已设置图片";//用于保存时的必填检查

            //将val中存储的二进制数据转换为base64数据
            let base64String = "data:image/jpeg;base64," + val;
            this.#CreateImage(base64String);

        }
        if (changed) this.E_CustomerEvent("valuechange");
    }

    //设置是否禁用
    #f_disabled(value) {
        const zlfile = this.querySelector(".zl-file");
        const uploadFileInput = this.querySelector("input[type=file]");

        if (value == "disabled" || eval(value) || value == "") {
            zlfile.style.display = "none";

            uploadFileInput.style.display = "none";
        } else {
            zlfile.style.display = "";
            uploadFileInput.style.display = "";
        }
    }


    //监听哪些属性变动
    static get observedAttributes() {
        return ["value", "disabled", "required", "placeholder"];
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
            case "placeholder": {
                this.#f_placeholder(newValue)
                break;
            }
        }
    }

    //必填
    #f_required(value) {
        //为了保护用户隐私和安全，浏览器不允许通过 JavaScript 直接设置文件输入框的值,所以，修改时type为file的input是没有值的，所以必填加到了input.upload-fileName上
        this.#uploadFileName.required = value == "required";
    }

    //提示字
    #f_placeholder(value) {
        this.#uploadFileName.setAttribute("placeholder", value ?? "");
    }

    /**
     * 检查值是否有效
     * @returns true-有效，false-无效
     */
    CheckValue(curData) {
        let checkResult = false;
        if (this.#value) {
            checkResult = true;
        }
        else {
            checkResult = true;
        }
        return checkResult;
    }

    static { customElements.define('hrs-imagedb', HrsImageDB); }
}

