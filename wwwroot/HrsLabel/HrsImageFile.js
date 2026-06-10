/*
 * @Description: 图片文件组件
 */
//@ sourceURL=/HrsLabel/ImageFile.js;
class HrsImagefile extends ZLElement {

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

    #fileUpload; //文件上传控件
    #clearButton; //清除按钮
    #container; //文件容器
    #fileName; //文件名输入框
    #isDisabled = false; //是否禁用
    #isPreview = false; //是否预览图片

    //初始化方法：元素首次添加到文档时触发
    connectedCallback() {

        if (this.#ready) return; //如果已加载，则不再执行
        this.#ready = true; //标记已加载
        this.#f_initDom();
    }

    #ready = false;//是否已经初始化
    #value;
    #allFileType = ["jpg", "png", "gif", "bmp"]; //所有文件类型列表
    #f_initDom() {
        this.#isDisabled = this.hasAttribute("disabled");
        this.#isPreview = this.getAttribute("data-preview") == "True" || this.getAttribute("data-preview") == "true" ? true : false;
        if (!this.#isDisabled) {
            //可编辑
            this.innerHTML = `
            <div class="zl-file input-group">
                <span class="file-clear input-group-text" title="清空">
                    <svg t="1735289006516" class="icon delete-svg" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="16305" width="18" height="18"><path d="M677.647059 256l0-90.352941c0-37.436235-23.461647-60.235294-61.771294-60.235294L408.094118 105.411765c-38.249412 0-61.741176 22.799059-61.741176 60.235294l0 90.352941-180.705882 0 0 60.235294 60.235294 0 0 512c0 54.272 33.972706 90.352941 90.352941 90.352941l391.529412 0c55.085176 0 90.352941-33.490824 90.352941-90.352941l0-512 60.235294 0 0-60.235294L677.647059 256zM406.588235 165.647059l210.823529 0-1.264941 90.352941L406.588235 256 406.588235 165.647059zM737.882353 858.352941l-451.764706 0 0-542.117647 451.764706 0L737.882353 858.352941zM466.823529 376.470588l-58.729412 0-1.505882 391.529412 60.235294 0L466.823529 376.470588zM617.411765 376.470588l-60.235294 0 0 391.529412 60.235294 0L617.411765 376.470588z" fill="currentColor" p-id="16306"></path></svg>
                </span>
                <input type="text" class="form-control form-control-lg upload-fileName" placeholder="文件名" style="display:none;">
                <div class="file-container" style="display:flex;align-items:center;" tabindex="0" placeholder="粘贴或选择图片"><span style="font-size: 13px;color: #939393;padding-left: 6px;">粘贴或选择图片<span></div>
                <label class="browse btn btn-file">
                    <svg t="1735288782447" class="icon edit-svg" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="15148" width="18" height="18"><path d="M881.322667 888.021333H142.677333a35.968 35.968 0 1 0 0 71.978667h738.645334a35.968 35.968 0 1 0 0-72.021333zM296.021333 770.005333l235.477334-99.712a33.109333 33.109333 0 0 0 10.24-6.826666l397.141333-397.184a72.234667 72.234667 0 0 0 0.213333-101.973334l-79.274666-79.317333a72.234667 72.234667 0 0 0-102.016 0.213333l-397.226667 397.226667a32 32 0 0 0-6.784 10.154667l-99.797333 235.434666a31.658667 31.658667 0 0 0 6.826666 35.072 31.573333 31.573333 0 0 0 35.2 6.912zM808.661333 136.106667l0.213334-0.213334 79.189333 79.189334-0.213333 0.213333L825.898667 277.333333l-79.189334-79.189333 61.994667-61.994667z m-391.68 391.68l278.784-278.784 79.189334 79.189333-278.784 278.826667-137.386667 58.197333 58.154667-137.386667z" fill="currentColor" p-id="15149"></path></svg>
                    <input type="file" accept=".jpg,.png,.gif,.bmp" class="zl-file-input" style="z-index: -1;display:none;">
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
            this.#clearButton.addEventListener("click", this.#ClearFileContent.bind(this)); //this是指当前自定义组件对象

            //3.创建文件下载链接
            this.#container = this.querySelector(".file-container");
            this.#container.addEventListener("paste", (event) => {
                if (event.clipboardData && event.clipboardData.items) {
                    for (let i = 0; i < event.clipboardData.items.length; i++) {
                        const item = event.clipboardData.items[i];
                        if (item.type.indexOf("image") !== -1) {
                            const file = item.getAsFile();
                            if (file) {
                                // 构造一个模拟的事件对象，包含 target.files
                                const fakeEvent = {
                                    stopPropagation: () => { },
                                    target: { files: [file] }
                                };
                                this.#selectFile(fakeEvent);
                                event.preventDefault();
                                break;
                            }
                        }
                    }
                }
            });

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

            //3.创建文件下载链接
            this.#container = this.querySelector(".file-container");
        }

        //先设置值，后面的预览和下载链接才能生效
        if (this.#value || this.getAttribute("value") != null) this.#f_value(this.#value ?? this.getAttribute("value"));
    }

    focus() {
        //let input = this.querySelector("input.upload-fileName");
        //input.focus();
    }
    blur() {
        //let input = this.querySelector("input.upload-fileName");
        //input.blur();
    }

    //执行清除文件内容的操作
    #ClearFileContent(event) {
        event.stopPropagation(); //阻止事件冒泡
        this.#ClearContent();
        this.#fileUpload.value = null;
        this.E_Change();
    }

    #ClearContent() {
        //清除当前自定义元素下的所有img元素和a元素
        this.#container.innerHTML = "";
        if (!this.#isDisabled) {
            this.#fileName.value = "";
            this.#clearButton.setAttribute("disabled", "");
            this.#container.innerHTML = `<span style="font-size: 13px;color: #939393;padding-left: 6px;">粘贴或选择图片<span>`;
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
                this.#container.innerHTML = ""; //清空容器内容
            }

            if (nowFileNumber == 0) {
                this.#container.innerHTML = ""; //选择第一个文件时，清空容器内容
            }

            if (this.#value == null) this.#value = [];
            //遍历所有文件
            for (let i = 0; i < files.length; i++) {
                if (i == files.length - 1) this.#fileName.value = "共选择了" + files.length + "个文件";

                const ext = files[i].name.split('.').pop().toLowerCase();

                if (!this.#allFileType.includes(ext)) {
                    layer.msg(`仅允许选择 .jpg，.png，.gif，.bmp 文件`, { icon: 2, time: 3000 });
                    return;
                }

                let fileName = files[i].name;
                let fileInfo = { "id": "", "file_name": fileName, "file_data": files[i], "file_type": fileName.split(".").pop().toLowerCase(), "full_path": "", "new_id": guid() };
                this.#value.push(fileInfo);
                if (this.#isPreview)
                    this.#CreateImage(fileInfo);
                else
                    this.#CreateDownloadLink(fileInfo);
            }
            this.E_Change();
        }
    }

    #CreateImage(fileInfo) {

        const fileTag = document.createElement("div");
        let img = document.createElement("img");

        fileTag.appendChild(img);
        const fileId = fileInfo.id || fileInfo.new_id;
        fileTag.setAttribute("data-fileid", fileId);
        fileTag.classList.add("img-Preview-tag");

        img.classList.add("img-Preview");
        if (this.dataset.width) img.style.width = this.dataset.width + "px";
        if (this.dataset.height) img.style.height = this.dataset.height + "px";

        if (!fileInfo.full_path) {
            //没有地址，则用base64格式
            //let base64String = "data:image/jpeg;base64," + val;
            const reader = new FileReader();

            reader.addEventListener("load", (evt) => {
                //evt.target.result的内容示例：data:application/json;base64,ew0KICAgICJJ......
                img.setAttribute("src", evt.target.result);
            });
            reader.readAsDataURL(fileInfo.file_data);
            //读取文件内容,触发load事件,如果读取二进制数据则用readAsArrayBuffer(file);
            //let base64Data = btoa(String.fromCharCode(...new Uint8Array(fileInfo.fileData)));

        } else {
            img.setAttribute("src", fileInfo.full_path);
        }

        const self = this;
        img.crossOrigin = 'anonymous';//允许跨域，否则调用SetImageByElement会报错：Tainted canvases may not be exported
        img.addEventListener("dblclick", (event) => {
            const imgSrc = event.target.src;
            // 打开弹窗
            const layerIndex = layer.open({
                type: 1,
                title: false,
                closeBtn: 0,
                shade: [0.8, '#000'],
                shadeClose: true,
                area: ['90%', '90%'], // 弹窗尺寸
                content: `
            <div class="imgDiv" style="width: 100%; height: 100%; overflow: auto;display: flex;justify-content: center;align-items: center;">
                    <img src="${imgSrc}" style="width: 100%; height: 100%;object-fit: contain;" tabindex="0" data-fileid="${fileId}" data-rotation="1"> 
            </div>
            <svg style="position: absolute; right: 10px; top: 10px; cursor: pointer;" t="1742018540482" class="icon close" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="18457" xmlns:xlink="http://www.w3.org/1999/xlink" width="32" height="32">
                    <path d="M512 883.2A371.2 371.2 0 1 0 140.8 512 371.2 371.2 0 0 0 512 883.2z m0 64a435.2 435.2 0 1 1 435.2-435.2 435.2 435.2 0 0 1-435.2 435.2z" fill="#5A5A68" p-id="18458"></path>
                    <path d="M557.056 512l122.368 122.368a31.744 31.744 0 1 1-45.056 45.056L512 557.056l-122.368 122.368a31.744 31.744 0 1 1-45.056-45.056L466.944 512 344.576 389.632a31.744 31.744 0 1 1 45.056-45.056L512 466.944l122.368-122.368a31.744 31.744 0 1 1 45.056 45.056z" fill="currentColor" p-id="18459"></path>
                </svg>
                <button class="btn carousel-btn" >查看原图</button>
                ${(this.#value.length > 1 ? `<div class="carousel-svg" title="上一张"><svg style="left: 10px; top: 50%;position: absolute;" t="1780110721985" class="icon lastimg" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="6216" xmlns:xlink="http://www.w3.org/1999/xlink" width="80" height="80"><path d="M553.38 726.62L372.69 545.94c-18.72-18.72-18.72-49.16 0-67.88l180.69-180.69c12.5-12.5 32.75-12.5 45.25 0s12.5 32.75 0 45.25L429.25 512l169.38 169.38c12.5 12.5 12.5 32.75 0 45.25-6.25 6.25-14.44 9.38-22.62 9.38s-16.39-3.13-22.63-9.39zM417.62 523.31h0.31-0.31z" fill="currentColor" p-id="6217"></path><path d="M512 128c211.74 0 384 172.26 384 384S723.74 896 512 896 128 723.74 128 512s172.26-384 384-384m0-64C264.58 64 64 264.58 64 512s200.58 448 448 448 448-200.58 448-448S759.42 64 512 64z" fill="currentColor" p-id="6218"></path></svg></div>
                <div class="carousel-svg" title="下一张"><svg style="right: 10px; top: 50%;position: absolute;cursor: pointer;" t="1780110645239" class="icon nextimg" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="4391" xmlns:xlink="http://www.w3.org/1999/xlink" width="80" height="80"><path d="M448 736c-8.19 0-16.38-3.12-22.62-9.38-12.5-12.5-12.5-32.75 0-45.25L594.75 512 425.38 342.62c-12.5-12.5-12.5-32.75 0-45.25s32.75-12.5 45.25 0l180.69 180.69c18.72 18.72 18.72 49.16 0 67.88l-180.7 180.68c-6.24 6.26-14.43 9.38-22.62 9.38z m158.06-212.69h0.31-0.31z" fill="currentColor" p-id="4392"></path><path d="M512 128c211.74 0 384 172.26 384 384S723.74 896 512 896 128 723.74 128 512s172.26-384 384-384m0-64C264.58 64 64 264.58 64 512s200.58 448 448 448 448-200.58 448-448S759.42 64 512 64z" fill="currentColor" p-id="4393"></path></svg></div>` : '')}
                <div class="carousel-svg" title="向左旋转"><svg style="right: 200px; top: 10px;position: absolute;cursor: pointer;" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" t="1780711393429" class="icon left_rotation" viewBox="0 0 1102 1024" version="1.1" p-id="2770" width="32" height="32"><path d="M1091.35696766 440.62153453a517.09902792 517.09902792 0 0 0-51.91150093-184.26838205 486.70424283 486.70424283 0 0 0-113.78659851-149.18256478A456.77468517 456.77468517 0 0 0 759.92200114 13.27241292a449.67998348 449.67998348 0 0 0-285.33879478 4.53595668A478.02001866 478.02001866 0 0 0 340.63680177 90.46120992c-41.40514055 31.79046347-77.57648522 70.05532669-107.54481249 113.63152204a534.23486353 534.23486353 0 0 0-92.58003267 293.63533074L71.54215831 426.47090174a37.45071717 37.45071717 0 0 0-27.06066267-11.63065739 35.66734959 35.66734959 0 0 0-25.85882841 10.97158683c-14.42201512 14.88724158-14.11186416 39.38915925 0.65907057 54.66409003l136.46637998 141.00233667c7.24977619 7.52115853 16.86445327 11.63065739 27.06066267 11.6306574 9.80852119 0 18.99674044-3.87688612 25.82005978-10.97158683a37.21810345 37.21810345 0 0 0 7.21100757-10.58389861l124.29295889-128.40245775c14.3832465-14.88724158 14.11186416-39.42792886-0.65907056-54.66409003a37.45071717 37.45071717 0 0 0-27.06066366-11.66942602 35.66734959 35.66734959 0 0 0-25.85882742 10.97158683l-70.2491708 72.57530208A450.92058736 450.92058736 0 0 1 294.50186042 250.18890468 422.07655711 422.07655711 0 0 1 385.06591278 154.31351821a402.38197748 402.38197748 0 0 1 112.70107013-61.17725742 377.22098827 377.22098827 0 0 1 239.63031126-3.87688612 383.26893019 383.26893019 0 0 1 139.18020047 78.89462634 409.28283408 409.28283408 0 0 1 95.68154138 125.53356178c24.0366922 48.46107262 38.7688583 100.68272452 43.65373359 155.23050769a447.93538552 447.93538552 0 0 1-16.82568366 167.98546209 442.89543375 442.89543375 0 0 1-59.51019768 125.3784863 422.07655711 422.07655711 0 0 1-90.60282099 95.83661686 402.38197748 402.38197748 0 0 1-112.73983875 61.1772584 377.22098827 377.22098827 0 0 1-239.63031126 3.87688515 383.42400567 383.42400567 0 0 1-163.41073679-102.19470975 36.48149564 36.48149564 0 0 0-26.59543621-11.51435054 37.1405662 37.1405662 0 0 0-27.06066268 11.8245015 41.09498958 41.09498958 0 0 0-0.19384411 56.05976939 463.28785256 463.28785256 0 0 0 194.77474243 121.85051977 449.67998348 449.67998348 0 0 0 285.33879478-4.5359557 478.05878827 478.05878827 0 0 0 133.90763498-72.65284032c41.40514055-31.79046347 77.53771561-70.05532669 107.54481249-113.63152303a524.46511097 524.46511097 0 0 0 70.55932176-148.60103245c19.26812278-65.13168178 25.97513527-132.20180564 19.88842374-199.19439225z" p-id="2771"></path></svg></div>
                <div class="carousel-svg" title="向右旋转"><svg style="right: 150px; top: 10px;position: absolute;cursor: pointer;" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" t="1780711445534" class="icon right_rotation" viewBox="0 0 1102 1024" version="1.1" p-id="4586" width="32" height="32"><path d="M2.205517 455.488543c5.907636-65.771675 23.669926-128.74707 52.735493-187.193277A494.429707 494.429707 0 0 1 170.533745 116.744724 464.025077 464.025077 0 0 1 338.901357 21.356102a456.817761 456.817761 0 0 1 289.867982 4.607956 485.607638 485.607638 0 0 1 136.033153 73.80606c42.062365 32.295074 78.807858 71.167316 109.251873 115.435197a542.714782 542.714782 0 0 1 94.049557 298.296209l70.103941-72.427611a38.045173 38.045173 0 0 1 27.490198-11.815271c9.964212 0 19.298276 3.938424 26.269285 11.145739 14.650936 15.123547 14.335862 40.014384-0.669532 55.531773l-138.632513 143.240469a38.045173 38.045173 0 0 1-27.490197 11.815271 36.233498 36.233498 0 0 1-26.229902-11.145739 37.808867 37.808867 0 0 1-7.325468-10.751896l-126.265862-130.440592c-14.611552-15.123547-14.335862-40.053769 0.669532-55.531774a38.045173 38.045173 0 0 1 27.490197-11.854655c9.964212 0 19.298276 3.938424 26.269286 11.145739l71.364237 73.727291a458.078057 458.078057 0 0 0-79.398622-254.107095 428.776185 428.776185 0 0 0-92.040961-97.357833 408.768993 408.768993 0 0 0-114.489976-62.148326 383.208623 383.208623 0 0 0-243.433967-3.938424 389.352564 389.352564 0 0 0-141.389409 80.146922 415.779387 415.779387 0 0 0-97.200297 127.526159c-24.418227 49.230296-39.384237 102.280863-44.34665 157.694483a455.045471 455.045471 0 0 0 17.092759 170.651898 449.92552 449.92552 0 0 0 60.454803 127.368621c25.639138 37.336256 56.634532 70.103941 92.040961 97.357833 35.051971 26.938818 73.569754 47.851848 114.52936 62.148326a383.208623 383.208623 0 0 0 243.433967 3.938424 389.510101 389.510101 0 0 0 166.004558-103.816848 37.060567 37.060567 0 0 1 27.017586-11.697119c10.358054 0 20.125345 4.253498 27.490198 12.012193 15.005394 15.753695 15.084163 41.353449 0.196921 56.949606a470.641628 470.641628 0 0 1-197.866405 123.784656 456.817761 456.817761 0 0 1-289.867982-4.607956 485.647023 485.647023 0 0 1-136.033154-73.80606c-42.062365-32.295074-78.768473-71.167316-109.251873-115.435197a532.789954 532.789954 0 0 1-71.67931-150.95978c-19.573966-66.165518-26.387439-134.300247-20.204114-202.356208z" fill="#222222" p-id="4587"></path></svg></div>
        `,
                success: function (layero, index) {
                    // 为 SVG 元素添加点击事件，关闭弹窗
                    const svgElement = layero.find(".close")[0];
                    svgElement.addEventListener("click", () => {
                        layer.close(index);
                    });
                    const imgDivElement = layero.find(".imgDiv")[0];
                    const imgElement = layero.find("img")[0];
                    const btnElement = layero.find("button")[0];
                    const imgNextElement = layero.find(".nextimg")[0];
                    const imgLastElement = layero.find(".lastimg")[0];
                    const leftRotationElement = layero.find(".left_rotation")[0];
                    const rightRotationElement = layero.find(".right_rotation")[0];
                    const divHeight = layero.height();
                    let imgBigWidthHeight = null; // 用于存储原图的宽高信息
                    btnElement.addEventListener("click", () => {
                        if (imgElement.classList.contains("original")) {
                            // 如果已经是原图，进行缩放
                            imgElement.style.height = "100%";
                            imgElement.style.width = "100%";
                            imgElement.style.maxWidth = "";
                            imgElement.style.maxHeight = "";
                            imgElement.style.objectFit = "contain";
                            btnElement.textContent = "查看原图";
                            imgBigWidthHeight = null; // 清除原图的宽高信息
                            imgElement.classList.remove("original");
                            imgDivElement.style.display = "flex";
                            SetImgheight();
                            leftRotationElement.style.display = "";
                            rightRotationElement.style.display = "";
                        } else {
                            // 如果不是原图，显示原图
                            imgElement.style.width = "auto";
                            imgElement.style.height = "auto";
                            imgElement.style.objectFit = "none";
                            imgElement.style.maxWidth = "none";
                            imgElement.style.maxHeight = "none";
                            btnElement.textContent = "查看缩略图";
                            imgBigWidthHeight = { width: imgElement.width, height: imgElement.height }; // 获取原图的宽高}
                            imgElement.classList.add("original");
                            imgDivElement.style.display = "";
                            SetImgheight();
                            imgElement.setAttribute("data-rotation", 1);
                            leftRotationElement.style.display = "none";
                            rightRotationElement.style.display = "none";
                        }
                    });

                    // 添加键盘事件监听，按 ESC 键关闭弹窗
                    document.addEventListener("keydown", function escListener(e) {
                        if (e.key === "Escape") {
                            layer.close(index);
                            document.removeEventListener("keydown", escListener); // 移除事件监听
                        }
                    });
                    imgElement.focus(); // 设置焦点到按钮上
                    // 添加下一张图片和上一张图片的点击事件
                    if (imgNextElement && imgLastElement) {
                        imgNextElement.addEventListener("click", (e) => {
                            // TODO: 实现下一张图片的逻辑 
                            let currentFileId = imgElement.getAttribute("data-fileid");
                            //在 #value 中找到当前图片的索引 并找到下一张图片的索引,如果下一张图片索引超过数组长度，则回到第一张图片
                            let currentIndex = self.#value.findIndex(item => [item.id, item.new_id].includes(currentFileId));
                            let nextIndex = currentIndex + 1 < self.#value.length ? currentIndex + 1 : 0;
                            imgElement.src = self.#value[nextIndex].full_path || URL.createObjectURL(self.#value[nextIndex].file_data);
                            imgElement.setAttribute("data-fileid", self.#value[nextIndex].id || self.#value[nextIndex].new_id);

                        });
                        imgLastElement.addEventListener("click", (e) => {
                            // TODO: 实现上一张图片的逻辑
                            let currentFileId = imgElement.getAttribute("data-fileid");
                            let currentIndex = self.#value.findIndex(item => [item.id, item.new_id].includes(currentFileId));
                            let prevIndex = currentIndex - 1 >= 0 ? currentIndex - 1 : self.#value.length - 1;
                            imgElement.src = self.#value[prevIndex].full_path || URL.createObjectURL(self.#value[prevIndex].file_data);
                            imgElement.setAttribute("data-fileid", self.#value[prevIndex].id || self.#value[prevIndex].new_id);

                        });
                    }
                    //添加旋转事件
                    leftRotationElement.addEventListener("click", () => {
                        let rotationType = Number(imgElement.getAttribute("data-rotation")) - 1;
                        if (rotationType < 1) rotationType = 4;
                        imgElement.setAttribute("data-rotation", rotationType);
                        if (rotationType == 1) {
                            imgElement.style.transform = "rotate(0deg)";
                        }
                        else if (rotationType == 2) {
                            imgElement.style.transform = "rotate(90deg)";
                        }
                        else if (rotationType == 3) {
                            imgElement.style.transform = "rotate(180deg)";
                        }
                        else if (rotationType == 4) {
                            imgElement.style.transform = "rotate(270deg)";
                        }

                        SetImgheight();

                    });
                    rightRotationElement.addEventListener("click", () => {
                        let rotationType = Number(imgElement.getAttribute("data-rotation")) + 1;
                        if (rotationType > 4) rotationType = 1;
                        imgElement.setAttribute("data-rotation", rotationType);
                        if (rotationType == 1) {
                            imgElement.style.transform = "rotate(0deg)";
                        }
                        else if (rotationType == 2) {
                            imgElement.style.transform = "rotate(90deg)";
                        }
                        else if (rotationType == 3) {
                            imgElement.style.transform = "rotate(180deg)";
                        }
                        else if (rotationType == 4) {
                            imgElement.style.transform = "rotate(270deg)";
                        }

                        SetImgheight();

                    });
                    function SetImgheight() {
                        const rotationType = imgElement.getAttribute("data-rotation");
                        let isbig = imgElement.classList.contains("original");
                        if (isbig) {
                            //原图模式
                            imgElement.style.width = "auto";
                            imgElement.style.height = "auto";
                            imgElement.style.transform = "rotate(0deg)";
                        } else {
                            //缩略图模式
                            if (rotationType == "1" || rotationType == "3") {
                                imgElement.style.width = "100%";
                            } else {
                                imgElement.style.width = divHeight + "px";
                            }
                        }
                    };
                }
            });
        });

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

        if (this.getAttribute("data-adaptive")) {
            this.classList.add("img-adaptive");
        } else {
            this.classList.add("img-no-adaptive");
        }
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

    //支持jquery通过val()方法获取和设置值
    get value() {
        //let val = img.getAttribute("src");//其中是DataURL，而不是二进制数据
        return this.#value ?? null;
    }

    set value(val) {
        //如果val是数组，则取第一个元素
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
            //如果有值，则显示[清除]按钮并隐藏提示文字
            this.#container.innerHTML = ""; //清空容器内容
            for (let i = 0; i < val.length; i++) {
                if (!this.#isDisabled && i == val.length - 1) this.#fileName.value = "共计" + val.length + "个文件";
                if (this.#isPreview)
                    this.#CreateImage(val[i]);
                else
                    this.#CreateDownloadLink(val[i]);
            }
        }

        this.E_CustomerEvent("valuechange");
    }

    //设置是否禁用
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
        this.querySelector("input.upload-fileName").required = value == "required";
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

    static { customElements.define('hrs-imagefile', HrsImagefile); }
}

