class HrsMobileGeneralFile extends HrsMobileBase {
    #property = {
        value: [],
        required: false,
        disabled: false
    };

    constructor() {
        super();
    }

    set value(val) {
        if (val && typeof (val) == "string") val = JSON.parse(val);
        this.#value(val);
    }

    get value() {
        return this.#property.value;
    }

    #value(val) {
        if (val && typeof val == "string") val = JSON.parse(val); //如果是字符串，则尝试转换为对象
        else if (val == "") val = null; //如果是空字符串，则转换为null
        (val || []).forEach((item) => {
            if (item.id) item.full_path = HrsFile.CombineResPathById(item.uds_code ?? webapi.udsCode, item.id, item.file_path, item.file_name); //如果没有full_path，则设置为空字符串
        });
        this.#property.value = val;
        if (!this.#isRendered) return;
        this.#clearFiles();
        this.#property.value = val;
        if (val) {
            val.forEach(file => {
                this.#createFile({ fileName: file.file_name });
            })
        }
        this.valueChange();
    }

    #isRendered = false;

    #Render() {
        const _this = this;
        _this.innerHTML = ``;
        const div = document.createElement('div');
        div.className = "container";
        const ul = document.createElement('ul');
        ul.className = "weui-uploader__files";
        div.appendChild(ul);
        const uploadDiv = document.createElement('div');
        uploadDiv.className = "weui-uploader__input-box";
        uploadDiv.addEventListener('click', () => {
            if (this.#property.disabled) return;
            const input = document.createElement('input');
            input.className = "weui-uploader__input";
            input.type = "file";
            input.addEventListener('change', _this.#changeEvent.bind(_this));
            input.click();
        });
        div.appendChild(uploadDiv);
        _this.appendChild(div);
    }

    #changeEvent(event) {
        event.stopPropagation();
        const files = event.target.files;
        if (this.#property.value === null) {
            this.#property.value = [];
        }
        if (files.length > 0) {
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                let fileName = file.name;
                let fileInfo = { "id": "", "file_name": fileName, "file_data": file, "file_type": fileName.split(".").pop().toLowerCase(), "full_path": "", "new_id": guid() };
                this.#property.value.push(fileInfo);
                this.#createFile({ fileName });
            }

            this.change();
        }
    }

    #clearFiles() {
        this.#property.value = [];
        this.querySelector('.weui-uploader__files').innerHTML = '';
        this.querySelector('.weui-uploader__input-box').style.display = '';
    }

    #createFile({ fileName }) {
        const ul = this.querySelector('.weui-uploader__files');
        const box = this.querySelector('.weui-uploader__input-box');
        box.style.display = 'none';
        const li = document.createElement('li');
        li.className = "weui-uploader__file";
        li.innerHTML = `<span class="weui-uploader__file__thumb" role="img" aria-label="图片标题" title="轻点两下查看大图" tabindex="0" style="">
                        <span class="weui-uploader__file__thumb__svg"><svg t="1774943382361" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="18622" width="32" height="32"><path d="M662.528 0H137.728c-15.872 0-25.6 12.8-25.6 35.328v953.344c0 6.656 12.8 19.456 25.6 19.456h722.944c15.872 0 25.6-12.8 25.6-19.456V233.472c0-12.8-3.072-15.872-3.072-19.456L671.744 6.144c0-6.144-3.072-6.144-9.216-6.144z" fill="#E7EFF1" p-id="18623"></path><path d="M864.256 1004.544H140.8c-15.872 0-25.6-12.8-25.6-25.6v-275.456h777.728v275.456c-3.072 12.8-16.384 25.6-28.672 25.6z" fill="#34B4C8" p-id="18624"></path><path d="M671.744 0v217.6h217.6L671.744 0z" fill="#CAD5D9" p-id="18625"></path><path d="M304.128 415.744l22.528-22.528 169.472 105.472L665.6 393.728l22.528 22.528L496.128 537.6 304.128 415.744z" fill="#87D8E5" p-id="18626"></path><path d="M304.128 345.6l192-121.856 192 121.856-192 124.928-192-124.928z" fill="#64C5D4" p-id="18627"></path><path d="M496.128 566.272L665.6 460.8l22.528 22.528-192 124.928-192-124.928 22.528-22.528 169.472 105.472z" fill="#87D8E5" p-id="18628"></path><path d="M299.52 791.04v-22.016h77.312v-20.992h36.864v20.992h77.312v22.016h-24.576c-9.728 42.496-26.112 74.752-50.176 96.768 20.48 13.824 46.08 25.088 75.776 32.768v19.456c-40.96-10.24-73.216-22.016-96.768-36.352-23.552 13.824-55.808 26.112-96.768 36.352v-19.456c28.672-7.168 53.76-18.432 75.776-32.768-23.552-21.504-40.448-53.248-51.2-96.768h-23.552z m95.744 78.848c18.944-19.456 31.232-46.08 36.864-78.848H358.4c5.632 34.304 17.92 60.416 36.864 78.848zM531.456 940.544v-116.736c-5.632 2.56-12.288 5.12-19.968 6.656v-17.408c17.92-10.752 29.696-32.256 35.328-64.512h31.232c-5.12 18.944-10.24 34.304-15.872 45.568v146.944h-30.72z m37.888-107.52v-18.432c12.288-12.8 18.432-31.744 18.432-56.32h29.184c-0.512 7.68-1.536 15.36-3.584 22.016h16.896V747.52h31.744v32.768h40.96v20.992h-40.96v52.736h47.104v20.992h-47.104v66.56h-31.744v-66.56h-60.416v-20.992h60.416v-52.736h-23.552c-6.656 12.8-18.944 23.552-37.376 31.744z" fill="#FFFFFF" p-id="18629"></path></svg></span>
                        <span class="weui-uploader__file__thumb__text">${fileName}</span>
                    </span>
                    <span class="weui-uploader__file__delete" role="button" title="删除">
                        <i class="weui-icon-close"></i>
                    </span>`;
        li.querySelector('.weui-uploader__file__delete').addEventListener('click', (e) => {
            this.#clearFiles();
        })
        ul.appendChild(li);
    }

    /**
    * 元素被插入DOM时的处理
    */
    connectedCallback() {
        this.#Render();
        this.#isRendered = true;
    }

    /**
    * 元素被移除DOM时的处理
    */
    disconnectedCallback() {
        this.#isRendered = false;
    }

    //允许监测变化的属性列表
    static get observedAttributes() {
        return ["value", "disabled", "required"];
    }

    attributeChangedCallback(name, oldValue, newValue) {
        switch (name) {
            case "disabled": {
                this.#disabled(newValue);
                break;
            }
            case "value": {
                this.#value(newValue);
                break;
            }
            case "required": {
                this.#required(newValue);
                break;
            }
        }
    }

    get required() {
        return this.#property.required;
    }

    set required(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.removeAttribute("required");
        } else {
            this.setAttribute("required", true);
        }
    }

    #required(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.#property.required = false;
        } else {
            this.#property.required = true;
        }
        if (!this.#isRendered) return;
    }

    get disabled() {
        return this.#property.disabled;
    }

    set disabled(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.removeAttribute("disabled");
        } else {
            this.setAttribute("disabled", true);
        }
    }

    #disabled(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.#property.disabled = false;
        } else {
            this.#property.disabled = true;
        }
        if (!this.#isRendered) return;
        const delEle = this.querySelector('.weui-uploader__file__delete');
        if (!delEle) return;
        if (this.#property.disabled) {
            delEle.style.display = 'none';
        } else {
            delEle.style.display = '';
        }
    }

    CheckValue() {
        if (this.#property.disabled) return true;
        const value = this.#property.value ?? [];
        if (this.#property.required && value.length === 0) {//如果设置了必填，且值为空，则校验失败
            weui.topTips(`请填写文件`);
            return false;
        }
        return true;
    }


    static { customElements.define('hrs-mobile-generalfile', HrsMobileGeneralFile); }
}