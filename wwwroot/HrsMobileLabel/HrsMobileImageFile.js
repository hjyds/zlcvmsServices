class HrsMobileImageFile extends HrsMobileBase {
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
                this.#createFile({ fileUrl: file.full_path });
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
            input.accept = "image/*";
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
                let fileUrl = URL.createObjectURL(file);
                this.#createFile({ fileUrl });
            }

            this.change();
        }
    }

    #clearFiles() {
        this.#property.value = [];
        this.querySelector('.weui-uploader__files').innerHTML = '';
        this.querySelector('.weui-uploader__input-box').style.display = '';
    }

    #createFile({ fileUrl }) {
        const ul = this.querySelector('.weui-uploader__files');
        const box = this.querySelector('.weui-uploader__input-box');
        box.style.display = 'none';
        const li = document.createElement('li');
        li.className = "weui-uploader__file";
        li.innerHTML = `<span class="weui-uploader__file__thumb" role="img" aria-label="图片标题" title="轻点两下查看大图" tabindex="0" style="background-image: url(${fileUrl});">
                    </span>
                    <span class="weui-uploader__file__delete" role="button" title="删除">
                        <i class="weui-icon-close"></i>
                    </span>`;
        li.querySelector('.weui-uploader__file__delete').addEventListener('click', (e) => {
            URL.revokeObjectURL(fileUrl); //释放对象URL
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
            weui.topTips(`请填写图片文件`);
            return false;
        }
        return true;
    }

    static { customElements.define('hrs-mobile-imagefile', HrsMobileImageFile); }
}