/*
 * @Description: 数据库图片组件
 */
//@ sourceURL=/HrsLabel/HrsImageDB.js;
class HrsSVG extends ZLElement {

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
        if (this.#ready) return;
        this.#ready = true;

        this.#f_initDom();
    }

    #ready = false;//是否已经初始化
    #value; //svg图片文本
    #uploadFilePreview; //上传文件预览
    #isDisabled = false;//是否禁用
    #uploadFileInput;//上传文件的input元素
    #uploadFileSelect;//选择文件按钮

    #f_initDom() {
        this.innerHTML = "";
        this.#isDisabled = this.hasAttribute("disabled");

        if (!this.#isDisabled) {
            this.innerHTML = `<div class="zl-file input-group">
                                <span class="file-clear input-group-text" title="清空">
                                    <svg t="1735289006516" class="icon delete-svg" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="16305" width="18" height="18"><path d="M677.647059 256l0-90.352941c0-37.436235-23.461647-60.235294-61.771294-60.235294L408.094118 105.411765c-38.249412 0-61.741176 22.799059-61.741176 60.235294l0 90.352941-180.705882 0 0 60.235294 60.235294 0 0 512c0 54.272 33.972706 90.352941 90.352941 90.352941l391.529412 0c55.085176 0 90.352941-33.490824 90.352941-90.352941l0-512 60.235294 0 0-60.235294L677.647059 256zM406.588235 165.647059l210.823529 0-1.264941 90.352941L406.588235 256 406.588235 165.647059zM737.882353 858.352941l-451.764706 0 0-542.117647 451.764706 0L737.882353 858.352941zM466.823529 376.470588l-58.729412 0-1.505882 391.529412 60.235294 0L466.823529 376.470588zM617.411765 376.470588l-60.235294 0 0 391.529412 60.235294 0L617.411765 376.470588z" fill="currentColor" p-id="16306"></path></svg>
                                </span>
                                <div class="file-container"></div>
                                <span class="file-select" title="选择图标" style="padding:0px 5px;">
                                    <svg t="1747636910233" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="5685" width="18" height="18"><path d="M919.86 188h-469l-85.13-98.48a60.47 60.47 0 0 0-47-22.35H104.14c-52.62 0-95.43 43.77-95.43 97.56v694.53c0 53.8 42.81 97.57 95.43 97.57h815.72c52.62 0 95.43-43.77 95.43-97.57V285.6c0-53.8-42.81-97.6-95.43-97.6z m-815.72-40.82h205.68l92 106.39A40.8 40.8 0 0 0 433.06 268h486.8c8.51 0 15.43 7.88 15.43 17.56v85.08H88.71v-205.9c0-9.69 6.92-17.56 15.43-17.56z m815.72 729.65H104.14c-8.51 0-15.43-7.88-15.43-17.57V450.68h846.58v408.58c0 9.69-6.92 17.57-15.43 17.57z" fill="currentColor" p-id="5686"></path><path d="M890.29 590.5a15 15 0 0 0-15 15v213.71H778.1a15 15 0 0 0 0 30h102.19a25 25 0 0 0 25-25V605.5a15 15 0 0 0-15-15z" fill="currentColor" p-id="5687"></path><path d="M722.62 834.21m-15 0a15 15 0 1 0 30 0 15 15 0 1 0-30 0Z" fill="currentColor" p-id="5688"></path></svg>
                                </span>
                                <label class="browse btn btn-file">
                                    <svg t="1735288782447" class="icon edit-svg" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="15148" width="18" height="18"><path d="M881.322667 888.021333H142.677333a35.968 35.968 0 1 0 0 71.978667h738.645334a35.968 35.968 0 1 0 0-72.021333zM296.021333 770.005333l235.477334-99.712a33.109333 33.109333 0 0 0 10.24-6.826666l397.141333-397.184a72.234667 72.234667 0 0 0 0.213333-101.973334l-79.274666-79.317333a72.234667 72.234667 0 0 0-102.016 0.213333l-397.226667 397.226667a32 32 0 0 0-6.784 10.154667l-99.797333 235.434666a31.658667 31.658667 0 0 0 6.826666 35.072 31.573333 31.573333 0 0 0 35.2 6.912zM808.661333 136.106667l0.213334-0.213334 79.189333 79.189334-0.213333 0.213333L825.898667 277.333333l-79.189334-79.189333 61.994667-61.994667z m-391.68 391.68l278.784-278.784 79.189334 79.189333-278.784 278.826667-137.386667 58.197333 58.154667-137.386667z" fill="currentColor" p-id="15149"></path></svg>
                                    <input type="file" accept="image/svg+xml" class="zl-file-input" style="z-index: -1;display:none;">
                                </label>
                              </div>`;

            //1.文件选择框的事件
            this.#uploadFileInput = this.querySelector("input[type=file]");
            this.#uploadFileInput.addEventListener("change", this.#SelectFile.bind(this)); //this是指当前自定义组件对象

            this.#uploadFilePreview = this.querySelector(".file-container");

            //2.清除按钮的事件
            const clearButton = this.querySelector("span.file-clear");
            clearButton.addEventListener("click", this.#ClearFileContent.bind(this)); //this是指当前自定义组件对象

            //3.选择文件按钮的事件
            this.#uploadFileSelect = this.querySelector("span.file-select");
            this.#uploadFileSelect.addEventListener("click", this.#SelectFileByIcon.bind(this)); // this是指当前自定义组件对象


            //遍历所有属性，调用this.#SetAttribute方法来设置属性值
            for (let i = 0; i < this.attributes.length; i++) {
                let attr = this.attributes[i];
                //value属性除外，放到循环之后单独处理
                if (attr.name == "value" || attr.name == "disabled") continue;

                this.#SetAttribute(attr.name, attr.value);
            }

        } else {
            //只读模式
            this.innerHTML = `<div class="file-container"></div>`;
            this.#uploadFilePreview = this.querySelector(".file-container");
        }

        //先设置默认值，因为#f_disabled中会取值
        //不直接给Textarea赋值而是触发set value事件处理
        if (this.#value) {
            this.#f_value(this.#value);
        }
        else if (this.getAttribute("value") != null) {
            //只读时才设置默认值，避免表格中没有值时显示出默认值
            this.#f_value(this.getAttribute("value"));
        }
    }

    focus() {

    }
    blur() {

    }

    //执行清除文件内容的操作
    #ClearFileContent(event) {
        this.#ClearContent();
        this.#uploadFileInput.value = "";
        this.#value = "";
        this.E_Change();
    }

    #ClearContent() {
        //清除当前自定义元素下的所有img元素和a元素
        this.#uploadFilePreview.innerHTML = "";
        this.querySelector("span.file-clear")?.setAttribute("disabled", "");
    }

    //点击按钮[选择文件]后
    #SelectFile(event) {
        const files = event.target.files;
        if (files.length > 0) {
            this.#ClearContent();
            this.querySelector("span.file-clear").removeAttribute("disabled");

            const file = files[0];
            const reader = new FileReader();
            reader.addEventListener("load", (evt) => {
                const result = evt.target.result;
                // 获取 SVG 文件的原生代码
                const svgCode = result;
                this.#value = svgCode; // 将 SVG 文件内容转换为 base64 编码
                this.#CreateSVGElement(svgCode);
                this.E_Change();

            });
            // 读取文件内容, 触发 load 事件
            reader.readAsText(file); // 读取 SVG 文件内容为文本
        }
    }

    // 创建 SVG 元素
    #CreateSVGElement(svgCode) {
        try {
            const parser = new DOMParser();
            const svgDoc = parser.parseFromString(svgCode, "image/svg+xml");
            const svgElement = svgDoc.documentElement;

            if (svgElement.getElementsByTagName("parsererror").length > 0) {
                svgElement = svgElement.getElementsByTagName("parsererror")[0];
            }
            //双击图片方法查看，暂时不用

            this.#uploadFilePreview.appendChild(svgElement);
        } catch (e) {
            console.warn("SVG文件解析失败", e);
            console.warn("SVG文件内容", svgCode);
        };
    }

    //点击选择文件按钮，从图标库中选择图标
    #SelectFileByIcon(event) {
        parent.layer.open({
            title: "图标选择",
            btn: ["确定", "取消"],
            area: ['600px', '450px'],//宽高
            type: 2,
            content: "/HrsLabelPage/zlIcon/IconSelect.html",
            success: (layero, index) => {
                //var iframeWin = parent.window[layero.find('iframe')[0]['name']]; 
            },
            yes: (index, layero) => {
                var iframeWin = parent.window[layero.find('iframe')[0]['name']];
                let svgCode = iframeWin.GetSelectIcon();
                this.#ClearContent();
                this.querySelector("span.file-clear").removeAttribute("disabled");
                this.#value = svgCode;
                this.#CreateSVGElement(svgCode);
                this.E_Change();

                parent.layer.close(index);
            },
            end: () => {
                // window.parent.$(".layui-layer-btn0").show();
                // window.parent.$(".layui-layer-btn1").show();
            }
        });
    }

    //获取图片的二进制数据
    get value() {
        return this.#value ?? null;
    }


    //传入的是二进制的图片数据
    set value(val) {
        if ((this.#value ?? null) === (val ?? null)) return;
        this.#f_value(val);
    }

    //设置图片文件的值,传入的是二进制数据
    #f_value(val) {
        this.#value = val;
        if (!this.#ready) return;//可编辑表格在设置值时，元素还未初始化完成，不执行后续代码

        this.#ClearContent();

        //如果允许下载，则显示下载链接，否则显示文件名        
        if (val) {
            //如果有值，则显示[清除]按钮
            if (!this.#isDisabled) this.querySelector("span.file-clear").removeAttribute("disabled");

            this.#CreateSVGElement(val);

        }
        this.E_CustomerEvent("valuechange");
    }

    //设置是否禁用
    #f_disabled(value) {
        //禁用和可编辑实现方式不一样，需要重新初始化标签内容
        this.#f_initDom();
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
        //为了保护用户隐私和安全，浏览器不允许通过 JavaScript
        this.#uploadFilePreview.required = value == "required";
    }

    //提示字
    #f_placeholder(value) {
        this.#uploadFilePreview.setAttribute("placeholder", value ?? "");
    }

    /**
     * 检查值是否有效
     * @returns true-有效，false-无效
     */
    CheckValue(curData) {
        let checkResult = true;
        let isRequired = this.getAttribute("required") == "required";
        if (isRequired && !this.#value) {
            checkResult = false;
            this.F_Prompt(this, `输入项“${this.getAttribute("data-showname")}”请设置值！`);
        }
        return checkResult;
    }

    static { customElements.define('hrs-svg', HrsSVG); }
}

