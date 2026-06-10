//@ sourceURL=/HrsLabel/HrsLabel.js
class ZLElement extends HTMLElement {
    static alreadyDependTag = [];
    _resource_detail_id = "";
    constructor() {
        super();
        this.#f_LoadDependFile();
    }
    get depend() {
        return [];
    }
    #f_LoadDependFile() {
        if (ZLElement.alreadyDependTag.indexOf(this.tagName) >= 0) return;
        if (this.depend.length == 0) return;
        ZLElement.alreadyDependTag.push(this.tagName);
        this.depend.forEach(dependItem => {
            if (!dependItem) return;
            if (dependItem.endsWith(".js")) {
                DynamicLoad.LoadScript(dependItem);
            }
            else if (dependItem.endsWith(".css")) {
                DynamicLoad.LoadStyles(dependItem);
            }
            else if (dependItem.indexOf(".") < 0) {
                ComponentThirdLibRes.LoadLibRes(dependItem);
                if (dependItem == "devexpress") {
                    const lang = navigator.language
                    DevExpress.localization.locale(lang);
                }
            }
        });
    }
    E_Change() {
        const event = new Event('change', {
            bubbles: true,//事件是否冒泡
            cancelable: true,//事件能否被取消
            composed: true//事件是否会在影子DOM 根节点之外触发侦听器
        });
        this.dispatchEvent(event);
    }
    E_CustomerEvent(eventName) {
        const event = new Event(eventName, {
            bubbles: true,//事件是否冒泡
            cancelable: true,//事件能否被取消
            composed: true//事件是否会在影子DOM 根节点之外触发侦听器
        });
        this.dispatchEvent(event);
    }
    F_Wheel(input, value) {
        if (value != "true") {
            input.onwheel = function (e) {
                e.preventDefault();
            };
        } else {
            input.onwheel = null;
        }
    }
    F_Prompt(element, msgText, promptTime) {
        layer.tips(`
        <style>
        .zl-display-type {display: flex;align-items: center;}
        .zl-display-type-font {
            width: calc(100% - 24px);
            padding: 0 8px;
            max-width: calc(100% - 24px);
        }
        .layui-layer-content:has(.zl-display-type) {
            background-color: var(--ContentAccent1) !important;
        }
        .zl-display-type + i.layui-layer-TipsB {
            border-right-color: var(--ContentAccent1) !important;
        }
        </style>
        <div class="zl-display-type">
        <div class="zl-display-type-svg">
            <svg t="1750142830726" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="15307" width="24" height="24"><path d="M42.666667 938.666667c-14.933333 0-29.866667-8.533333-36.266667-21.333334s-8.533333-29.866667 0-42.666666l469.333333-812.8c8.533333-12.8 21.333333-21.333333 36.266667-21.333334s29.866667 8.533333 36.266667 21.333334l469.333333 812.8c8.533333 12.8 8.533333 29.866667 0 42.666666-8.533333 12.8-21.333333 21.333333-36.266667 21.333334H42.666667zM512 168.533333L117.333333 853.333333h791.466667L512 168.533333z" fill="currentColor" p-id="15308"></path><path d="M512 704c-23.466667 0-42.666667 19.2-42.666667 42.666667s19.2 42.666667 42.666667 42.666666 42.666667-19.2 42.666667-42.666666-19.2-42.666667-42.666667-42.666667M512 362.666667c-23.466667 0-42.666667 19.2-42.666667 42.666666v213.333334c0 23.466667 19.2 42.666667 42.666667 42.666666s42.666667-19.2 42.666667-42.666666V405.333333c0-23.466667-19.2-42.666667-42.666667-42.666666" fill="currentColor" p-id="15309"></path></svg>
        </div>
        <div  class="zl-display-type-font">${msgText}</div></div>`, element, {
            tips: [3, 'var(--TileText)'],
            tipsMore: false,
            time: promptTime ?? 3000,
            area: 'auto'
        });
    }
    F_CreatePickerItems(items) {
        const pickerColumns = this.querySelectorAll('.picker-column');
        const pickerContents = this.querySelectorAll('.picker-content');
        let index = 0;
        for (let i = 0; i < items.length; i++) {
            let item = items[i];
            let listData = [];
            for (let j = item.min; j <= item.max; j++) listData.push({ id: j, name: j });
            this["itemPicker" + (i + 1)] = new mSelectBase({
                pickerColumn: pickerColumns[index],
                pickerContent: pickerContents[index],
                list: listData
            });
            index++;
            new mSelectBase({
                pickerColumn: pickerColumns[index],
                pickerContent: pickerContents[index],
                fixed: true,
                list: [{ id: item.unit, name: item.unit }]
            });
            index++;
        }
    }
    F_Get2PickerHtml(columnAmount = 4) {
        let picker_column = "";
        for (let i = 0; i < columnAmount; i++) {
            picker_column += `<div class="picker-column"><ul class="picker-content"></ul></div>`;
        }
        let htmlText = `<div role="button" class="select-body">
                            <div class="weui-cell__bd"><input type="text" class="weui-number"></input></div>
                        </div>
                        <div hidden class="m-select-mask">
                            <div class="slide-box">
                                <h4>滑动选择</h4>
                                <div class="picker-group">`+ picker_column + `</div>
                                <button class="btn btn-sure" type="button">确定</button>
                            </div>
                        </div>`;
        return htmlText;
    }
    F_InitSlideMask() {
        this.mask = this.querySelector('.m-select-mask');
        this.slide = this.querySelector('.slide-box');
        let inputEle = this.querySelector(".weui-number");
        if (inputEle) inputEle.onfocus = function () { this.blur(); };
        else {
            inputEle = this.querySelector(".weui-mselect");
            if (inputEle) inputEle.onfocus = function () { this.blur(); };
        }
        let _this = this;
        let selectBody = this.querySelector('.select-body');
        selectBody.addEventListener('click', function () {
            if (_this.getAttribute("disabled") != null) return;
            _this.mask.hidden = false;
            _this.mask.classList.add('fade-in');
            _this.slide.classList.add('slide-up');
        });
        this.mask.addEventListener('click', function (e) {
            if (e.target.className.includes('m-select-mask')) {
                _this.mask.classList.remove('fade-in');
                _this.mask.classList.add('fade-out');
                _this.slide.classList.remove('slide-up');
                _this.slide.classList.add('slide-down');
            }
        });
        this.mask.addEventListener('animationend', function (e) {
            if (e.target.className.includes('fade-out')) {
                _this.mask.hidden = true;
                _this.mask.classList.remove('fade-out');
                _this.slide.classList.remove('slide-down');
            }
        });
    }
    F_Init2NumberUnit() {
        this.innerHTML = `<input type="text" disabled="disabled" />
                          <div class="input-container" >
                              <input />
                              <span class="mx-1"></span>
                              <input />
                              <span class="mx-1"></span>
                          </div>`;
        this.showInput = this.querySelector("input:nth-child(1)");
        this.editDiv = this.querySelector(".input-container");
        this.input1 = this.editDiv.querySelector("input:nth-child(1)");
        this.span1 = this.editDiv.querySelector("span:nth-child(2)");
        this.input2 = this.editDiv.querySelector("input:nth-child(3)");
        this.span2 = this.editDiv.querySelector("span:nth-child(4)");
        this.input1.onkeypress = function (e) { KeypressWholeNumber(e) }
        this.input2.onkeypress = function (e) { KeypressWholeNumber(e) }
        this.input1.onkeydown = function (e) {
            if (e.keyCode == 13) {
                e.stopPropagation();
                e.target.nextElementSibling.nextElementSibling.focus();
            }
        }
    }
    F_SetNumberAttr(input, min, max) {
        const attributes = {
            type: "number",
            min: min,
            max: max,
            title: "最大值" + min,
            oninput: "if(value>" + max + ")value=" + max,
        };
        Object.assign(input, attributes);
    }
    F_TransValue2Number(val, unit1, unit2) {
        let val1 = 0, val2 = 0;
        if (val.indexOf(unit1) > 0) {
            val1 = val.substring(0, val.indexOf(unit1));
            val = val.substring(val.indexOf(unit1) + 1);
        }
        if (val.indexOf(unit2) > 0) {
            val2 = val.substring(0, val.indexOf(unit2));
        }
        return [val1, val2];
    }
    F_TransValue2Text(val1, val2, unit1, unit2) {
        let val = "";
        if (parseInt(val1) > 0 || parseInt(val2) > 0) {
            if (parseInt(val1) > 0) val = val1 + unit1;
            if (parseInt(val2) > 0) val += val2 + unit2;
        }
        return val;
    }
    F_UniqueCheck(val, inputItem) {
        let result = true;
        if (val && inputItem && this.getAttribute("data-viewid")) {
            let isSel = this.nodeName == "HRS-SELECT-VIEW";
            let uniqueCheck = [];
            if (!Array.isArray(val)) {
                val = [val];
            } else if (val.length == 0) {
                return result;
            }
            val.forEach(item => {
                uniqueCheck.push({ "resource_type_rel_id": this.dataset.id, "val": (!isSel ? item : ""), "val_resource_detail_id": (isSel ? item : "") });
            });
            let parData = [{
                "source": "资源类型", "resource_detail_id": this._resource_detail_id ?? "", "resource_view_id": this.getAttribute("data-viewid"),
                "unique_check": uniqueCheck
            }];
            let url = '/api/FormalResourceDetailRel/CheckResourceDetailRelByResTypeRelIds';
            let ret = hrsPost(url, JSON.stringify(parData), "");
            if (!ret.Success) {
                if (ret.Msg) layer.alert(ret.Msg);
            } else if (!ret.Data) {
                this.F_Prompt(inputItem, "输入值重复，请检查后重新输入！");
                inputItem.focus();
                result = false;
            }
        }
        return result;
    }
    set resource_detail_id(val) {
        this._resource_detail_id = val;
    }
    get resource_detail_id() {
        return this._resource_detail_id;
    }
    F_UploadFile(file) {
        return new Promise((resolve, reject) => {
            var formData = new FormData();
            formData.append("file", file);
            let token = HrsSecurity.GetTokenKey();
            let result = {
                Success: false,
                Code: "",
                Data: undefined,
                Msg: "",
            }
            $.ajax({
                url: '/api/HrsFileServer/SaveFile',
                type: 'post',
                contentType: false,
                processData: false,
                data: formData,
                beforeSend: function (xhr) {
                    xhr.setRequestHeader("Authorization", "Bearer " + token);
                },
                success: function (ret) {
                    result = ret;
                    resolve(result)
                },
                error: function (err) {
                    resolve(result);
                }
            })
        });
    }
    F_DeleteFile(fileId, storageTag) {
        let ret = hrsGet(`/api/HrsFileServer/DeleteFile?fileName=${fileId}&storageTag=${storageTag}`);
        return ret.Data;
    }
    F_GetFilePath(fileId, storageTag) {
        let ret = hrsGet(`/api/HrsFileServer/GetFile?fileId=${fileId}&storageTag=${storageTag}`);
        return ret.Data;
    }
    CheckValue(curData) {
        let checkResult = true;
        return checkResult;
    }
}
class HrsBarCode extends ZLElement {
    constructor() {
        super();
    }
    get depend() {
        return ['/lib/JsBarcode-3.11.5/JsBarcode.all.js'];
    }
    #isunque = false; //唯一性校验标志
    get value() {
        return this.#value ?? null;
    }
    set value(val) {
        if ((this.#value ?? null) === (val ?? null)) return;
        this.#f_value(val);
    }
    #f_value(val) {
        this.#value = val;
        if (!this.#ready) return;
        this.body.value = val;
        this.#f_disabled(this.getAttribute("disabled"));
        this.E_CustomerEvent("valuechange");
    }
    disconnectedCallback() {
        this.#ready = false;
    }
    connectedCallback() {
        if (!this.#ready) {
            this.innerHTML = `<input type="text" autocomplete="off" />`;
            this.body = this.firstElementChild;
            this.#isunque = this.getAttribute("data-unique")?.toLocaleLowerCase() == "true"; //唯一性校验标志
            this.body.addEventListener("change", (e) => {
                e.stopPropagation();
                this.#f_disabled(this.getAttribute("disabled"));
                e.currentTarget.value = e.currentTarget.value.replace(/[^a-zA-Z0-9]/g, ''); //清楚非字母和数字的值
                this.#value = e.currentTarget.value;
                this.E_Change();
            });
            this.#ready = true;
        }
        if (this.#value || this.#value === 0) {
            this.#f_value(this.#value);
        }
        else if (this.getAttribute("value") != null) {
            this.#value = null;
            this.#f_value(this.getAttribute("value"));
        }
        for (let i = 0; i < this.attributes.length; i++) {
            let attr = this.attributes[i];
            if (attr.name == "value" || attr.name == "disabled") continue;
            this.#SetAttribute(attr.name, attr.value);
        }
        this.#f_disabled(this.getAttribute("disabled"));
        if (this.getAttribute("data-regexper") && !$(this).is(":disabled")) this.#f_regexper(this.getAttribute("data-regexper"));
        if (this.#isunque && !this.hasAttribute("disabled")) {
            this.body.addEventListener("change", (e) => {
                this.F_UniqueCheck(e.target.value, e.target);
            });
        }
    }
    #ready = false;
    #value;
    static get observedAttributes() {
        return ["value", "disabled", "required", "placeholder", "maxlength", "data-regexper", "data-unique"];
    }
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
            case "placeholder": {
                this.#f_placeholder(newValue);
                break;
            }
            case "required": {
                this.#f_required(newValue);
                break;
            }
            case "maxlength": {
                this.#f_maxlength(newValue);
                break;
            }
            case "data-regexper": {
                this.#f_regexper(newValue);
                break;
            }
            case "data-unique": {
                this.#isunque = newValue?.toLocaleLowerCase() == "true"; //唯一性校验标志
                break;
            }
        }
    }
    focus() {
        this.body.focus();
    }
    blur() {
        this.body.blur();
    }
    #f_disabled(value) {
        if (value != null) {
            this.body.style.display = "none";
            this.#f_displayBarCode(this.body.value);
            this.body.removeAttribute("placeholder");
        }
        else {
            this.body.style.display = "";
            if (this.getAttribute("data-preview") == "true") this.#f_displayBarCode(this.body.value);
            else {
                let barcode = this.querySelector("img");
                if (barcode) barcode.style.display = "none";
            }
        }
    }
    #f_displayBarCode(value) {
        let codeEle;
        if (this.body.nextSibling == null) {
            let eleType = this.getAttribute("data-imageType") ? this.getAttribute("data-imageType") : "img";
            codeEle = document.createElement(eleType); //支持img,svg,canvas
            codeEle.setAttribute("class", "mt-1");
            this.appendChild(codeEle);
        } else {
            codeEle = this.body.nextSibling;
            codeEle.src = "";
        }
        if (value) {
            let height = this.getAttribute("height") ? this.getAttribute("height") : 30;
            let width = this.getAttribute("width") ? this.getAttribute("width") : 1;
            let codeName = this.getAttribute("data-codename") ? this.getAttribute("data-codename") : "CODE128";
            let displayValue = this.getAttribute("data-displayvalue") ? this.getAttribute("data-displayvalue") : true;
            $(codeEle).JsBarcode(value, {
                format: codeName,
                displayValue: displayValue,
                width: width,
                height: height,
                margin: 0
            });
        }
    }
    #f_placeholder(value) {
        if (this.getAttribute("disabled") == null) this.body.setAttribute("placeholder", value ?? "");
    }
    #f_required(value) {
        if (value) {
            this.body.required = value == "required";
        }
    }
    #f_maxlength(value) {
        if (value) {
            this.body.maxLength = value;
        }
    }
    #f_regexper(value) {
        let _this = this;
        this.onblur = function (event) {
            let val = event.target.value;
            if (val != "" && value) {
                let regexp = new RegExp(value);
                if (!regexp.test(val)) {
                    this.body.setAttribute("pattern", value);
                    let prompt = this.getAttribute("data-regexper-prompt");
                    if (!prompt) prompt = "条码输入内容不符合要求!";
                    this.body.setCustomValidity(prompt);
                    event.stopPropagation();
                    if (this.getAttribute("data-holdfocus")) event.target.focus();
                } else {
                    this.body.setCustomValidity("");
                }
            }
        };
    }
    CheckValue(curData) {
        let checkResult = true;
        if (this.#value) {
            if (this.#isunque) {
                checkResult = this.F_UniqueCheck(this.#value, this.body);
            };
        }
        let isRequired = this.getAttribute("required") == "required";
        if (isRequired && !this.#value) {
            checkResult = false;
            this.F_Prompt(this.body ?? this, `输入项“${this.getAttribute("data-showname")}”请设置值！`);
        }
        return checkResult;
    }
    static { customElements.define('hrs-barcode', HrsBarCode); }
}
class HrsBoolSingle extends ZLElement {
    #value;
    #ready = false;
    constructor() {
        super();
    }
    get value() {
        let val = this.#value;
        if (typeof (val) === "boolean") {
            if (val) {
                val = this.getAttribute("data-truevalue") ?? "True";
            } else {
                val = this.getAttribute("data-falsevalue") ?? "False";
            }
        }
        return val ?? null;
    }
    set value(val) {
        if ((this.#value ?? null) === (val ?? null)) return;
        this.#f_value(val);
    }
    focus() {
        this.trueinput.focus();
    }
    blur() {
        this.trueinput.blur();
    }
    disconnectedCallback() {
        this.#ready = false;
    }
    connectedCallback() {
        if (!this.#ready) {
            let groupid = guid();//当name相同时，才能实现一组radio点击只选中其中一个
            this.innerHTML = `<input class="mr-1" type="radio" name="${groupid}" id="pk${groupid}true" />
                        <label class="mr-1" for="pk${groupid}true" >是</label>
                        <input class="mr-1" type="radio" name="${groupid}" id="pk${groupid}false" />
                        <label class="mx-1" for="pk${groupid}false" >否</label>`;
            let labels = this.querySelectorAll(`label`);
            this.trueinput = this.querySelector(`#pk${groupid}true`);
            this.trueLabel = labels[0];
            this.falseinput = this.querySelector(`#pk${groupid}false`);
            this.falseLabel = labels[1];
            let that = this;
            this.trueinput.onclick = function (e) {
                if (that.#value === true && this.value === "on") {
                    this.checked = false;
                    that.#value = "";
                } else {
                    that.#value = true;
                }
                e.stopPropagation();
                that.E_Change();
            };
            this.trueinput.onchange = function (e) {
                e.stopPropagation();
            };
            this.falseinput.onclick = function (e) {
                if (that.#value === false && this.value === "on") {
                    this.checked = false;
                    that.#value = "";
                } else {
                    that.#value = false;
                }
                e.stopPropagation();
                that.E_Change();
            };
            this.falseinput.onchange = function (e) {
                e.stopPropagation();
            };
            this.#ready = true;
        }
        this.classList.add("zl-fixed-pos");
        for (let i = 0; i < this.attributes.length; i++) {
            let attr = this.attributes[i];
            if (attr.name == "value") continue;
            this.#SetAttribute(attr.name, attr.value);
        }
        if (this.#value != undefined) {
            this.#f_value(this.#value);
        }
        else if (this.getAttribute("value") != null) {
            this.#f_value(eval(this.getAttribute("value").toLowerCase()));
        }
        else this.#f_value();//未设置缺省值时，两个都不选中
    }
    static get observedAttributes() {
        return ['disabled', 'value', 'required', 'data-truetext', 'data-falsetext'];
    }
    attributeChangedCallback(name, oldValue, newValue) {
        if (!this.#ready || oldValue === newValue) return;
        this.#SetAttribute(name, newValue);
    }
    #SetAttribute(name, newValue) {
        switch (name) {
            case "disabled": {
                this.#f_disabled(newValue)
                break;
            }
            case "value": {
                this.#f_value(newValue)
                break;
            }
            case "data-truetext": {
                this.#f_truetext(newValue)
                break;
            }
            case "data-falsetext": {
                this.#f_falsetext(newValue)
                break;
            }
            case "required": {
                this.#f_required(newValue)
                break;
            }
        }
    }
    #f_disabled(value) {
        if (value != null) {
            this.trueinput.setAttribute("disabled", "disabled");
            this.falseinput.setAttribute("disabled", "disabled");
        }
        else {
            this.trueinput.removeAttribute("disabled");
            this.falseinput.removeAttribute("disabled");
        }
    }
    #f_value(val) {
        if (val && typeof val == "string") {
            if (val == (this.getAttribute("data-truevalue") ?? "True")) val = true;
            else if (val == (this.getAttribute("data-falsevalue") ?? "False")) val = false;
            else val = null;
        }
        try {
            if (val === 'true' || val === true) {
                this.#value = true;
            } else if (val === 'false' || val === false) {
                this.#value = false;
            } else if (val === 'null' || val === null) {
                this.#value = null;
            } else {
                this.#value = null;
            }
        } catch (e) {
            this.#value = null;
        }
        if (!this.#ready) return;
        if (this.#value === true) {
            $(this.trueinput).prop("checked", true)
            this.trueinput.setAttribute("checked", "");
            $(this.falseinput).prop("checked", false)
        }
        else if (this.#value === false) {
            $(this.falseinput).prop("checked", true)
            this.falseinput.setAttribute("checked", "");
            $(this.trueinput).prop("checked", false)
        } else {
            $(this.trueinput).prop("checked", false)
            $(this.falseinput).prop("checked", false)
        }
        if (this.#value === true || this.#value === false) {
            this.trueinput.removeAttribute("required");
            this.falseinput.removeAttribute("required");
        } else if (this.getAttribute("required") != null) {
            this.trueinput.required = true;
            this.falseinput.required = true;
        }
        this.E_CustomerEvent("valuechange");
    }
    #f_truetext(value) {
        this.trueLabel.innerText = value ?? '是';
    }
    #f_falsetext(value) {
        this.falseLabel.innerText = value ?? '否';
    }
    #f_required(value) {
        this.falseinput.required = value == "required";
        this.trueinput.required = value == "required";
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
    static { customElements.define('hrs-boolsingle', HrsBoolSingle); }
}
class HrsBaseElementCompositeTags extends ZLElement {
    constructor() {
        super();
    }
    _elementType;
    _singeElementType
    _elementDefine;
    _ready = false;;
    _text;
    _value;
    _childrenElements = {};
    _variableElements = {};
    _columnTitle = {
        "标签名称": "b6b7221d-6370-34d0-197e-3ea4160c9a1a",
        "序号": "a84a867c-7d7c-9a2b-5eed-d56eb67b1e38",
        "使用类型": "fb49f0b4-a148-d9de-12fd-b4f9f391050f",
        "组成性质": "dcba9ece-a74f-ad94-f076-09803c80dec9",
        "输入类型": "dc7a4b20-aeda-dd2e-8bf3-8e04f65b56c4",
        "常量值": "bac01d9d-d13c-915d-2cca-46b0f3beabd7",
        "组成编码": "ad574670-580f-78a3-c777-32e4159f5859",
        "所属数据类型": "c7dcc487-3c2e-4d25-8b62-37f2d07d1b62",
        "常量类型": "e3ddefa5-01cf-ec31-65ee-465062eed8ef",
        "组成名称": "b51d4a82-ba7a-8085-73b1-7ff4d4b49379"
    };
    _compositeNature = {
        "变量": "变量",
        "常量": "常量",
    };
    _compositeproprel = null;
    _disabled = false;
    _isTriggerValueChange = true;
    disconnectedCallback() {
        this._ready = false;
    }
    connectedCallback() {
        if (this._ready) return;
        this._ready = true;
        this._InitElementType();
        if (this.dataset.compositeproprel) this._compositeproprel = JSON.parse(this.dataset.compositeproprel);
        this._elementDefine = this._GetElementDefine(this._elementType.GetDetailId(this.tagName.toLowerCase()));
        this._F_InitDom();
    }
    set value(val) {
        if (!val) val = null;
        if (typeof val === "string") {
            try {
                val = JSON.parse(val);
            } catch (e) {
                console.error("Invalid JSON string:", val);
                return;
            }
        }
        if (typeof val == "object") {
            if (JSON.stringify(this._value ?? null) === JSON.stringify(val ?? null)) return;
            this._f_value(val);
        }
    }
    _f_value(val) {
        if (val) {
            this._value = this._GetElementValue(val);
            this._text = this._GetElementText(val);
        }
        if (!this._ready || this.innerHTML == "") return;
        if (!this._disabled) {
            if (val) {
                let value = this._GetElementValue(val);
                for (var key in value) {
                    if (this._variableElements[key]) {
                        this._variableElements[key].value = value[key];
                    }
                }
            } else {
                for (var key in this._variableElements) {
                    this._variableElements[key].value = null;
                }
            }
            this._SetText();
            this._SetValue();
        } else {
            this.text = this._GetElementText(val);
        }
        this.E_CustomerEvent("valuechange");
    }
    _GetElementValue(val) {
        let value = {};
        if (!this._compositeproprel && this.dataset.compositeproprel) this._compositeproprel = JSON.parse(this.dataset.compositeproprel);
        if (this._compositeproprel) {
            for (var key in this._compositeproprel) {
                value[key] = val[this._compositeproprel[key]];
            }
        } else {
            value = val;
        }
        return value;
    }
    _GetElementText(val) {
        let value = val?.[this.dataset.id];
        if (!value) { value = val?.[this.dataset.id.split("_")[1]]; } //选项属性特性处理
        return value ?? "";
    }
    _GetSaveValue() {
        let value = {};
        if (this._compositeproprel) {
            for (var key in this._compositeproprel) {
                value[this._compositeproprel[key]] = this._value[key];
            }
        } else {
            value = this._value;
        }
        value[this.dataset.id] = this._text;
        return value;
    }
    get value() {
        let value = null;
        if (!this._disabled) {
            if (!this._value) this._SetValue();
            if (this._value) {
                value = this._GetSaveValue();
            }
        } else {
            value = this._value;
        }
        return value ?? null;
    }
    get text() {
        if (!this._text && !this._disabled) this._SetText();
        return this._text;
    }
    set text(text) {
        this._text = text ?? "";
        if (this._disabled) {
            this.querySelector(".compositevalue").innerHTML = this._text;
        }
    }
    static get observedAttributes() {
        return ['value', 'required', 'disabled'];
    }
    attributeChangedCallback(name, oldValue, newValue) {
        if (!this._ready || oldValue === newValue) return;
        this._SetAttribute(name, newValue);
    }
    _SetAttribute(name, newValue) {
        switch (name) {
            case "value": {
                this._f_value(JSON.parse(newValue));
                break;
            }
            case "disabled": {
                this._f_disabled(newValue);
                break;
            }
            case "required": {
                this._f_required(newValue);
                break;
            }
        }
    }
    focus() {
        this._variableElements[Object.keys(this._variableElements)[0]].focus();
    }
    blur() {
        this._variableElements[Object.keys(this._variableElements).pop()].blur();
    }
    _InitElementType() {
        this._elementType = window._elementType;
        this._singeElementType = window._singeElementType;
    }
    _GetElementDefine(detailId) {
        let data = webapi.GetCompositeLabelConsist().filter(m => m[this._columnTitle.所属数据类型] == detailId);
        data.forEach(n => {
            n[this._columnTitle.标签名称] = this._singeElementType.find(m => m.resource_detail_id == n[this._columnTitle.使用类型])[this._columnTitle.标签名称];
            n[this._columnTitle.输入类型] = this._singeElementType.find(m => m.resource_detail_id == n[this._columnTitle.使用类型])[this._columnTitle.输入类型];
        });
        return data;
    }
    _F_InitDom() {
        this.innerHTML = "";
        if (!this._elementDefine) return;
        let id = this.getAttribute("id") ?? guid();
        this._disabled = this.hasAttribute("disabled");
        if (!this._disabled) {
            let html = "";
            this._elementDefine.sort((a, b) => a[this._columnTitle.序号] - b[this._columnTitle.序号]).forEach(define => {
                html += `<${define[this._columnTitle.标签名称]} id="${id + "_" + define.resource_detail_id}"
            ${(() => { if (define[this._columnTitle.输入类型]) return `type="${define[this._columnTitle.输入类型]}"`; else return ""; })()}
            ${(() => {
                        let attr = "";
                        for (let i = 0; i < this.attributes.length; i++) {
                            let attribute = this.attributes[i];
                            let excludeProps = ["data-compositeproprel", "value", "id", "data-id", "disabled", "class", "data-viewid", "data-setvalue" , "data-showname"];
                            if (excludeProps.includes(attribute.name)) continue;
                            if (attribute.name.includes(".")) {
                                let name = attribute.name.split(".")[0];
                                let code = attribute.name.split(".")[1];
                                if (define[this._columnTitle.组成编码] == code) {
                                    attr += `${name}="${attribute.value}" `;
                                }
                            } else {
                                attr += `${attribute.name}="${attribute.value}" `;
                            }
                        }
                        if (define[this._columnTitle.组成性质] == this._compositeNature.常量) {
                            if (define[this._columnTitle.常量类型] == "固定常量")
                                attr += `value="${define[this._columnTitle.常量值]}" disabled="disabled"`;
                            else
                                attr += ` disabled="disabled"`;
                        } else if (define[this._columnTitle.组成性质] == this._compositeNature.变量) {
                            if (this.getAttribute("disabled") != null) attr += "disabled='disabled' ";
                        }
                        return attr;
                    })()}
            data-id="${define.resource_detail_id}" data-code="${define[this._columnTitle.组成编码]}" data-showname="${define[this._columnTitle.组成名称]}"></${define[this._columnTitle.标签名称]}>`;
            });
            this.innerHTML = html;
            this.classList.add("composite-tags");  //属性都添加完成后再添加属性，避免被映射到所有子元素上
            this._elementDefine.forEach(define => {
                this._childrenElements[define.resource_detail_id] = this.querySelector(`[data-id='${define.resource_detail_id}']`);
                if (define[this._columnTitle.组成性质] == this._compositeNature.变量) {
                    this._variableElements[define.resource_detail_id] = this.querySelector(`[data-id='${define.resource_detail_id}']`);
                }
            });
            for (let key in this._variableElements) {
                this._variableElements[key].addEventListener("change", (e) => {
                    e.stopPropagation();
                    this._SetText();
                    this._SetValue();
                    if (this._isTriggerValueChange) this.E_Change();
                });
                this._variableElements[key].addEventListener("valuechange", (e) => {
                    e.stopPropagation();
                    this._SetText();
                    this._SetValue();
                    if (this._isTriggerValueChange) this.E_CustomerEvent("valuechange");
                });
            }
        } else {
            this.innerHTML = `<div class="compositevalue"></div>`;
            this.classList.add("composite-tags");  //属性都添加完成后再添加属性，避免被映射到所有子元素上
            this.text = this._text;
        }
        if (this._value) {
            this._isTriggerValueChange = false;
            this._f_value(this._GetSaveValue());
            this._isTriggerValueChange = true;
        }
        else if (this.getAttribute("value") ?? "" != "") {
            this._isTriggerValueChange = false;
            this._f_value(JSON.parse(this.getAttribute("value")));
            this._isTriggerValueChange = true;
        }
    }
    _SetText() {
        let text = "";
        let isNull = true;
        for (let key in this._variableElements) {
            if (this._variableElements[key].value) isNull = false;
        }
        if (!isNull) {
            for (let key in this._childrenElements) {
                text += this._childrenElements[key].value;
            }
        }
        this._text = text;
    }
    _SetValue() {
        let value = {};
        for (let key in this._variableElements) {
            if (this._variableElements[key].value) value[key] = this._variableElements[key].value;
        }
        if (Object.keys(value).length === 0)
            this._value = null;
        else
            this._value = value;
    }
    _f_disabled(value) {
        this._F_InitDom();
    }
    _f_required(value) {
        if (value) {
            for (let key in this._variableElements) {
                this._variableElements[key].setAttribute("required", value);
            }
        }
    }
    CheckValue(curData) {
        let checkResult = true;
        let isRequired = this.getAttribute("required") == "required";
        if (isRequired && !this._value) {
            checkResult = false;
            this.F_Prompt(this.input ?? this, `输入项“${this.getAttribute("data-showname")}”请设置值！`);
        }
        return checkResult;
    }
    static {
        const _columnTitle = {
            "标签名称": "b6b7221d-6370-34d0-197e-3ea4160c9a1a",
            "数据基类": "ba0d9bf3-4a5c-9e6f-f166-956db165d2c7",
        };
        const _columnTitleValue = {
            "数据基类": {
                "复合": "755de9e3-d5cc-4c7b-b081-b82143d2bfc5",
            }
        }
        let res = webapi.GetLabelDataType();
        window._elementType = {
            data: res.filter(m => m[_columnTitle.数据基类] == _columnTitleValue.数据基类.复合),
            GetDetailId: function (name) { return this.data.find(n => n[_columnTitle.标签名称] == name)?.resource_detail_id }
        };
        window._singeElementType = res.filter(m => m[_columnTitle.数据基类] != _columnTitleValue.数据基类.复合);
        const excludedTags = ["hrs-menstrualhistory", "hrs-url", "hrs-timersettings"];
        window._elementType.data.forEach(n => {
            if (n[_columnTitle.标签名称] && !excludedTags.includes(n[_columnTitle.标签名称])) {
                const className = `Hrs${n[_columnTitle.标签名称].split('-')[1]}`;
                const classObj = new Function('superClass', `
                return class ${className} extends superClass {
                    constructor() {
                        super();
                    }
                }
            `)(HrsBaseElementCompositeTags);
                customElements.define(n[_columnTitle.标签名称], classObj);
            }
        });
    }
}
class HrsBoolSwitch extends ZLElement {
    constructor() {
        super();
    }
    #ready = false;
    #value;
    disconnectedCallback() {
        this.#ready = false;
    }
    connectedCallback() {
        if (!this.#ready) {
            let varid = guid();
            this.innerHTML = `<input id="sw_${varid}" class="switch-an" type="checkbox" name="sw_${varid}"/>
                              <label id="lab_${varid}" for="sw_${varid}"></label>`;
            this.switchinput = this.querySelector(`#sw_${varid}`);
            this.switchlab = this.querySelector(`#lab_${varid}`);
            let that = this;
            this.switchinput.onclick = function (e) {
                that.#value = that.switchinput.checked;
                e.stopPropagation();
                that.E_Change();
            }
            this.switchinput.onchange = function (e) {
                e.stopPropagation();
            }
            this.#ready = true;
        }
        this.classList.add("zl-fixed-pos");
        for (let i = 0; i < this.attributes.length; i++) {
            let attr = this.attributes[i];
            if (attr.name == "value") continue;
            this.#SetAttribute(attr.name, attr.value);
        }
        if (this.#value != undefined) {
            this.#f_value(this.#value);
        }
        else if (this.getAttribute("value") != null) {
            this.#f_value(eval(this.getAttribute("value").toLowerCase()));
        }
        else this.#f_value(false);
    }
    static get observedAttributes() {
        return ['value', 'disabled', "required"];
    }
    attributeChangedCallback(name, oldValue, newValue) {
        if (!this.#ready || oldValue === newValue) return;
        this.#SetAttribute(name, newValue);
    }
    #SetAttribute(name, newValue) {
        switch (name) {
            case "value": {
                if (newValue && typeof newValue == "string") newValue = newValue.toLowerCase();
                this.#f_value(eval(newValue))
                break;
            }
            case "disabled": {
                this.#f_disabled(newValue)
                break;
            }
            case "required": {
                this.#f_required(newValue)
                break;
            }
        }
    }
    #f_disabled(value) {
        if (value != null) {
            this.switchinput.setAttribute("disabled", "disabled");
            this.switchlab.setAttribute("disabled", "disabled");
        } else {
            this.switchinput.removeAttribute("disabled");
            this.switchlab.removeAttribute("disabled");
        }
    }
    get value() {
        let val = this.#value;
        if (typeof (val) === "boolean") {
            if (val) {
                val = this.getAttribute("data-truevalue") ?? "True";
            } else {
                val = this.getAttribute("data-falsevalue") ?? "False";
            }
        }
        return val ?? null;
    }
    set value(val) {
        if ((this.#value ?? null) === (val ?? null)) return; //值未变更，不处理
        this.#f_value(val);
    }
    focus() {
        this.switchinput.focus();
    }
    blur() {
        this.switchinput.blur();
    }
    #f_value(val) {
        if (val && typeof val == "string") {
            if (val == (this.getAttribute("data-truevalue") ?? "True")) val = true;
            else if (val == (this.getAttribute("data-falsevalue") ?? "False")) val = false;
            else val = null;
        }
        try {
            this.#value = eval(val);
        } catch (e) {
            this.#value = null;
        }
        if (!this.#ready) return;
        if (this.#value === true)
            this.switchinput.checked = true;
        else
            this.switchinput.checked = false; //空字符是false
        this.E_CustomerEvent("valuechange");
    }
    #f_required(value) {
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
    static { customElements.define('hrs-boolswitch', HrsBoolSwitch); }
}
class HrsCodeText extends ZLElement {
    constructor() {
        super();
    }
    get depend() {
        return ["monacoEditor"];
    }
    #value = "";
    #ready = false;
    #expTextEle = null;//表达式文本框html元素
    #defineValue = "[已设置代码]";//默认值"
    #preview = false;//预览模式，默认false
    #disabled = false;//是否禁用
    #monaco = null;//monaco编辑器对象
    disconnectedCallback() {
        this.#ready = false;
    }
    connectedCallback() {
        if (!this.#ready) {
            this.#preview = this.getAttribute("data-code-preview")?.toLowerCase() == "true";
            this.#disabled = this.getAttribute("disabled") != null;
            if (this.#preview) {
                this.innerHTML = `<div class="code codeEditor" style="height:calc(100vh - 100px);"></div>`;
                DynamicLoad.LoadScript("/lib/monaco-0.52.2/min/vs/loader.js");
                DynamicLoad.LoadStyles("/lib/monaco-0.52.2/min/vs/editor/editor.main.css");
                let setting = {
                    value: this.#value || this.getAttribute("value"),
                    language: this.getAttribute("data-code-language") || "javascript", //默认javascript
                    readOnly: this.#disabled //只读模式
                }
                this.#initMonaco(setting.value, setting.language, setting.readOnly);
            } else {
                this.innerHTML = `<input type="text" class="form-control code-text" readonly ></input>
                                    <button class="code-edit" type="button">
                                        <svg t="1735288782447" class="icon edit-svg" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="15148" width="18" height="18"><path d="M881.322667 888.021333H142.677333a35.968 35.968 0 1 0 0 71.978667h738.645334a35.968 35.968 0 1 0 0-72.021333zM296.021333 770.005333l235.477334-99.712a33.109333 33.109333 0 0 0 10.24-6.826666l397.141333-397.184a72.234667 72.234667 0 0 0 0.213333-101.973334l-79.274666-79.317333a72.234667 72.234667 0 0 0-102.016 0.213333l-397.226667 397.226667a32 32 0 0 0-6.784 10.154667l-99.797333 235.434666a31.658667 31.658667 0 0 0 6.826666 35.072 31.573333 31.573333 0 0 0 35.2 6.912zM808.661333 136.106667l0.213334-0.213334 79.189333 79.189334-0.213333 0.213333L825.898667 277.333333l-79.189334-79.189333 61.994667-61.994667z m-391.68 391.68l278.784-278.784 79.189334 79.189333-278.784 278.826667-137.386667 58.197333 58.154667-137.386667z" fill="currentColor" p-id="15149"></path></svg>
                                    </button>
                                    <button class="code-see" type="button">
                                        <svg t="1749799677864" class="icon see-svg" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2505" width="18" height="18"><path d="M512 832c-156.448 0-296.021333-98.730667-418.410667-291.605333a52.938667 52.938667 0 0 1 0-56.789334C215.978667 290.730667 355.552 192 512 192c156.448 0 296.021333 98.730667 418.410667 291.605333a52.938667 52.938667 0 0 1 0 56.789334C808.021333 733.269333 668.448 832 512 832z m0-576c-129.514667 0-249.461333 83.850667-360.117333 256C262.538667 684.149333 382.485333 768 512 768c129.514667 0 249.461333-83.850667 360.117333-256C761.461333 339.850667 641.514667 256 512 256z m0 405.333333c-83.210667 0-150.666667-66.858667-150.666667-149.333333S428.789333 362.666667 512 362.666667s150.666667 66.858667 150.666667 149.333333S595.210667 661.333333 512 661.333333z m0-64c47.552 0 86.101333-38.208 86.101333-85.333333S559.552 426.666667 512 426.666667c-47.552 0-86.101333 38.208-86.101333 85.333333s38.549333 85.333333 86.101333 85.333333z" fill="currentColor" p-id="2506"></path></svg>
                                    </button>
                                    `;
                $(this.querySelector(".code-edit")).click(() => {
                    parent.layer.open({
                        title: "代码编辑",
                        btn: ["确定", "取消"],
                        area: ['60vw', '85vh'],//宽高
                        type: 2,
                        content: "/HrsLabelPage/zlCodeEditor/CodeEditor.html",
                        success: (layero, index) => {
                            var iframeWin = parent.window[layero.find('iframe')[0]['name']];
                            let setting = {
                                value: this.#value ?? "",
                                language: this.getAttribute("data-code-language") || "javascript", //默认javascript
                                readOnly: false //只读模式
                            }
                            iframeWin.InitEditor(setting);
                            layer.iframeAuto(index);
                        },
                        yes: (index, layero) => {
                            var iframeWin = parent.window[layero.find('iframe')[0]['name']];
                            let codeData = iframeWin.GetCodeContent();
                            $(this.#expTextEle).val(codeData ? this.#defineValue : "");
                            if (this.#value !== codeData) {
                                this.#value = codeData;
                                this.E_Change();
                            }
                            parent.layer.close(index);
                        },
                        end: () => {
                        }
                    });
                });
                $(this.querySelector(".code-see")).click(() => {
                    parent.layer.open({
                        title: "代码查看",
                        btn: ["取消"],
                        area: ['60vw', '85vh'],//宽高
                        type: 2,
                        content: "/HrsLabelPage/zlCodeEditor/CodeEditor.html",
                        success: (layero, index) => {
                            var iframeWin = parent.window[layero.find('iframe')[0]['name']];
                            let setting = {
                                value: this.#value ?? "",
                                language: this.getAttribute("data-code-language") || "javascript", //默认javascript
                                readOnly: true //只读模式
                            }
                            iframeWin.InitEditor(setting);
                            layer.iframeAuto(index);
                        },
                        yes: (index, layero) => {
                            parent.layer.close(index);
                        },
                        end: () => {
                        }
                    });
                });
            }
            this.#ready = true;
        }
        if (!this.#preview) {
            this.#expTextEle = this.querySelector(".code-text");
            if (this.#value || this.getAttribute("value") != null) {
                this.#f_value(this.#value || this.getAttribute("value"));
            }
            if (this.getAttribute("disabled") != null) {
                $(this.querySelector(".code-edit")).hide();
                $(this.querySelector(".code-see")).show();
            } else {
                $(this.querySelector(".code-see")).hide();
            }
        }
        if (this.getAttribute("required") != null) this.#f_required(this.getAttribute("required"));
    }
    static get observedAttributes() {
        return ["value", "disabled", "required", "data-code-language"];
    }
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
                this.#f_required(newValue);
                break;
            }
            case "data-code-language": {
                this.#f_setLanguage(newValue);
                break;
            }
        }
    };
    #f_required(value) {
        if (!this.#preview) this.#expTextEle.required = value == "required";
    }
    #f_setLanguage(newLanguage) {
        if (this.#preview && this.#monaco && this.#monaco.getModel()) {
            monaco.editor.setModelLanguage(this.#monaco.getModel(), newLanguage);
        }
    }
    #f_disabled(value) {
        this.#disabled = value != null;
        if (this.#preview) {
            if (!this.#monaco) return;
            this.#monaco.updateOptions({ readOnly: this.#disabled });
        } else {
            if (value != null) {
                $(this.querySelector(".code-edit")).hide();
                $(this.querySelector(".code-see")).show();
            } else {
                $(this.querySelector(".code-edit")).show();
                $(this.querySelector(".code-see")).hide();
            }
        }
    }
    #f_value(val) {
        this.#value = val;
        if (!this.#ready) return;
        if (this.#preview) {
            if (!this.#monaco) return;
            this.#monaco.setValue(val ?? "");
            const lineCount = this.#monaco.getModel().getLineCount();
            const lineHeight = this.#monaco.getOption(monaco.editor.EditorOption.lineHeight) || 20;
            const extraHeight = 20;
            const editorHeight = lineCount * lineHeight + extraHeight;
            const editorDom = this.querySelector('.codeEditor');
            if (editorDom) {
                editorDom.style.height = `${editorHeight}px`;
                this.#monaco.layout();
            }
        } else {
            $(this.#expTextEle).val(val ? this.#defineValue : "");
        }
        this.E_CustomerEvent("valuechange");
    };
    get value() {
        if (!this.#disabled && this.#preview && this.#monaco) this.#value = this.#monaco.getValue();
        let val = this.#value;
        return val ?? null;
    }
    set value(val) {
        if ((this.#value ?? null) === (val ?? null)) return;
        this.#f_value(val);
    }
    get editorInstance() {
        return this.#monaco;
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
    #initMonaco(value, language, readOnly) {
        if (window.define) delete define.amd;
        require.config({
            baseUrl: window.location.origin + '/lib/monaco-0.52.2/min',
            paths: { 'vs': window.location.origin + '/lib/monaco-0.52.2/min/vs' },
            'vs/nls': {
                availableLanguages: { '*': 'zh-cn' } // 强制使用中文语言包
            }
        });
        require(['vs/editor/editor.main'], () => {
            try {
                delete define.amd;//处理amd定义冲突
                if (language == "javascript") {
                    monaco.languages.typescript.javascriptDefaults.setCompilerOptions({
                        target: monaco.languages.typescript.ScriptTarget.ES6,
                        allowNonTsExtensions: true,
                        module: monaco.languages.typescript.ModuleKind.ES2015,
                        noEmit: true,
                        checkJs: true, // 启用对 JavaScript 文件的类型检查
                        allowJs: true,
                    });
                }
                let codeTheme = "";
                if (IsDarkTheme()) codeTheme = "vs-dark";
                this.#monaco = monaco.editor.create(this.querySelector('.codeEditor'), {
                    value: value,
                    language: language,
                    readOnly: this.#disabled, // 是否只读
                    sandbox: false,
                    externalScripts: [],
                    suggest: { showMethods: true },  // 启用方法建议
                    hover: { enabled: true },        // 启用悬停提示
                    quickSuggestions: true,           // 实时建议
                    theme: codeTheme,
                    minimap: { enabled: false },      // 关闭右侧迷你地图（代码预览）
                    scrollBeyondLastLine: false, // 核心：禁止滚动到代码外的空白区域
                });
                this.#monaco.addAction({
                    id: 'fold-current',
                    label: '折叠当前区域',
                    contextMenuGroupId: 'outline',
                    contextMenuOrder: 990,
                    run: function (editor) {
                        editor.trigger('', 'editor.fold');
                    }
                });
                this.#monaco.addAction({
                    id: 'unfold-current',
                    label: '展开当前区域',
                    contextMenuGroupId: 'outline',
                    contextMenuOrder: 991,
                    run: function (editor) {
                        editor.trigger('', 'editor.unfold');
                    }
                });
                this.#monaco.addAction({
                    id: 'fold-all',
                    label: '折叠所有',
                    contextMenuGroupId: 'outline',
                    contextMenuOrder: 992,
                    run: function (editor) {
                        editor.trigger('', 'editor.foldAll');
                    }
                });
                this.#monaco.addAction({
                    id: 'unfold-all',
                    label: '展开所有',
                    contextMenuGroupId: 'outline',
                    contextMenuOrder: 993,
                    run: function (editor) {
                        editor.trigger('', 'editor.unfoldAll');
                    }
                });
                if (this.#ready && this.#value) {
                    this.#f_value(this.#value);
                }
            }
            catch (e) {
                console.error("编辑器初始化异常", e);
            }
        });
    };
    static { customElements.define('hrs-codetext', HrsCodeText); }
}
class HrsCustomComposite extends HrsBaseElementCompositeTags {
    constructor() {
        super();
    }
    connectedCallback() {
        if (this._ready) return;
        this._ready = true;
        this._InitElementType();
        if (this.dataset.compositeproprel) this._compositeproprel = JSON.parse(this.dataset.compositeproprel);
        this._elementDefine = this._GetElementDefine(this.getAttribute("data-datausetypeid"));
        this._F_InitDom();
    }
    static { customElements.define('hrs-customcomposite', HrsCustomComposite); }
}
class HrsDocFile extends ZLElement {
    constructor() {
        super();
        this.#labelGuid = guid();
    }
    disconnectedCallback() {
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
            this.#allFileType = webapi.GetDocTypeList().filter(m => m["de78676c-9ba4-4095-89e3-7c5f414373d3"]).map(m => m["a6ab15c5-57b6-479b-b73a-2c774c2b90f2"]);
            this.#newFileType = webapi.GetDocTypeList().filter(m => m["c405023a-c407-4af5-86ce-8c5f7cb1eb94"] == "True").map(m => { return { [m["a6ab15c5-57b6-479b-b73a-2c774c2b90f2"]]: m["b7af2312-0d4a-408f-8f50-48b631d10719"] }; });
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
            this.#fileUpload = this.querySelector("input[type=file]");
            this.#fileUpload.addEventListener("change", this.#selectFile.bind(this)); //this是指当前自定义组件对象
            this.#fileEdit = this.querySelector("span.file-edit");
            this.#fileEdit.addEventListener("click", this.#editFileContent.bind(this)); //this是指当前自定义组件对象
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
                        this.#fileName.value = "";
                    }
                }
                this.E_Change();
            });
            this.#clearButton = this.querySelector("span.file-clear");
            this.#clearButton.addEventListener("click", this.#clearFileContent.bind(this)); //this是指当前自定义组件对象
            for (let i = 0; i < this.attributes.length; i++) {
                let attr = this.attributes[i];
                if (attr.name == "value" || attr.name == "disabled") continue;
                this.#SetAttribute(attr.name, attr.value);
            }
        } else {
            this.innerHTML = `
            <div class="zl-file input-group">
                <div class="file-container" style="display:flex;align-items:center;"></div>
            </div>
            `;
        }
        this.#container = this.querySelector(".file-container");
        if (this.#value || this.getAttribute("value") != null) this.#f_value(this.#value ?? this.getAttribute("value"));
    }
    focus() {
    }
    blur() {
    }
    #clearFileContent(event) {
        event.stopPropagation(); //阻止事件冒泡
        this.#ClearContent();
        this.#fileUpload.value = "";//示例：'C:\\fakepath\\五彩池.png'
        this.E_Change();
    }
    #ClearContent() {
        this.#container.innerHTML = "";
        if (!this.#isDisabled) {
            this.#fileName.value = "";
            this.#clearButton.setAttribute("disabled", "");
        }
        this.#value = null;
    }
    #selectFile(event) {
        event.stopPropagation(); //阻止事件冒泡
        const files = event.target.files;
        if (files.length > 0) {
            this.#ClearContent();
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
    #editFileContent(event) {
        const rect = this.getBoundingClientRect();
        if (!this.#fileTypeSel) {
            let fileTypeOptions = this.#newFileType.map(type => `<div class="doc-type-option"  value="${Object.keys(type)[0]}">${Object.values(type)[0]}</div>`).join("");
            this.#fileTypeSel = document.createElement("div");
            this.#fileTypeSel.innerHTML = `${fileTypeOptions}`;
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
                    this.#fileTypeSel.style.display = "none";
                    this.#value = [];
                    let DocPath = HrsFile.CombineResPathById(webapi.udsCode, fileData.id, fileData.file_path, fileData.file_name);
                    fetch(DocPath).then((res) => {
                        return res.blob();
                    }).then(blob => {
                        let file = new File([blob], this.#fileName.value, { type: this.#getMimeTypeByFileName(type) });
                        this.#value.push({ "id": "", "file_name": this.#fileName.value, "file_data": file, "file_type": type, "full_path": "", "new_id": guid() });
                        this.E_Change();
                    });
                });
            });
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
        const selHeight = this.#fileTypeSel.offsetHeight;
        const windowHeight = window.innerHeight;
        const spaceBelow = windowHeight - rect.bottom;
        const spaceAbove = rect.top;
        if (spaceBelow >= selHeight) {
            this.#fileTypeSel.style.top = (rect.bottom + 2) + "px";
        } else if (spaceAbove >= selHeight) {
            this.#fileTypeSel.style.top = (rect.top - selHeight - 2) + "px";
        } else {
            this.#fileTypeSel.style.top = (rect.bottom + 2) + "px";
        }
    }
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
        };
        return mimeTypes[ext] || 'application/octet-stream';
    }
    #MouseDownEvent(e) {
        if (!this.#fileTypeSel) return;
        if (!this.contains(e.target)) {
            if (this.#fileTypeSel.style.display == "block") this.#fileTypeSel.style.display = "none";
        }
        if (this.contains(e.target)) {
            if (!e.target.closest('.doc-type') && !e.target.closest('.file-edit')) {
                if (this.#fileTypeSel.style.display == "block") this.#fileTypeSel.style.display = "none";
            }
        }
    }
    get value() {
        return this.#value ?? null;
    }
    set value(val) {
        if (val && typeof (val) == "string") val = JSON.parse(val);
        if ((this.#value ?? null) === (val ?? null)) return;
        this.#f_value(val);
    }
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
            for (let i = 0; i < val.length; i++) {
                if (!this.#isDisabled && i == val.length - 1) this.#fileName.value = val[i].file_name;
                this.#CreateDownloadLink(val[i]);
            }
        }
        this.E_CustomerEvent("valuechange");
    }
    #CreateDownloadLink(fileInfo) {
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
            const deleteButton = document.createElement("span");
            deleteButton.className = "file-detele";
            deleteButton.innerHTML = `<svg t="1735289006516" class="icon delete-svg" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="16305" width="18" height="18"><path d="M677.647059 256l0-90.352941c0-37.436235-23.461647-60.235294-61.771294-60.235294L408.094118 105.411765c-38.249412 0-61.741176 22.799059-61.741176 60.235294l0 90.352941-180.705882 0 0 60.235294 60.235294 0 0 512c0 54.272 33.972706 90.352941 90.352941 90.352941l391.529412 0c55.085176 0 90.352941-33.490824 90.352941-90.352941l0-512 60.235294 0 0-60.235294L677.647059 256zM406.588235 165.647059l210.823529 0-1.264941 90.352941L406.588235 256 406.588235 165.647059zM737.882353 858.352941l-451.764706 0 0-542.117647 451.764706 0L737.882353 858.352941zM466.823529 376.470588l-58.729412 0-1.505882 391.529412 60.235294 0L466.823529 376.470588zM617.411765 376.470588l-60.235294 0 0 391.529412 60.235294 0L617.411765 376.470588z" fill="currentColor" p-id="16306"></path></svg>`;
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
    static get observedAttributes() {
        return ["value", "disabled", "required", "data-files"];
    }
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
    #f_required(value) {
        this.#fileName.required = value == "required";
    }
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
class HrsGeneralFile extends ZLElement {
    constructor() {
        super();
    }
    disconnectedCallback() {
        this.#ready = false;
    }
    #fileUpload; //文件上传控件
    #clearButton; //清除按钮
    #container; //文件容器
    #fileName; //文件名输入框
    #isDisabled = false; //是否禁用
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
            this.#fileUpload = this.querySelector("input[type=file]");
            this.#fileUpload.addEventListener("change", this.#selectFile.bind(this)); //this是指当前自定义组件对象
            this.#fileName = this.querySelector("input.upload-fileName");
            this.#fileName.addEventListener("change", (e) => { e.stopPropagation(); });
            this.#clearButton = this.querySelector("span.file-clear");
            this.#clearButton.addEventListener("click", this.#clearFileContent.bind(this)); //this是指当前自定义组件对象
            for (let i = 0; i < this.attributes.length; i++) {
                let attr = this.attributes[i];
                if (attr.name == "value" || attr.name == "disabled") continue;
                this.#SetAttribute(attr.name, attr.value);
            }
        } else {
            this.innerHTML = `
            <div class="zl-file input-group">
                <div class="file-container" style="display:flex;align-items:center;"></div>
            </div>
            `;
        }
        this.#container = this.querySelector(".file-container");
        if (this.#value || this.getAttribute("value") != null) this.#f_value(this.#value ?? this.getAttribute("value"));
    }
    focus() {
    }
    blur() {
    }
    #clearFileContent(event) {
        event.stopPropagation(); //阻止事件冒泡
        this.#ClearContent();
        this.#fileUpload.value = null;//示例：'C:\\fakepath\\五彩池.png'
        this.E_Change();
    }
    #ClearContent() {
        this.#container.innerHTML = "";
        if (!this.#isDisabled) {
            this.#fileName.value = "";
            this.#clearButton.setAttribute("disabled", "");
        }
        this.#value = null;
    }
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
                this.#ClearContent();
            }
            if (this.#value == null) this.#value = [];
            for (let i = 0; i < files.length; i++) {
                if (i == files.length - 1) this.#fileName.value = "共选择了" + allFileNumber + "个文件";
                let fileName = files[i].name;
                let fileInfo = { "id": "", "file_name": fileName, "file_data": files[i], "file_type": fileName.split(".").pop().toLowerCase(), "full_path": "", "new_id": guid() };
                this.#value.push(fileInfo);
                this.#CreateDownloadLink(fileInfo);
            }
            this.E_Change();
        }
    }
    get value() {
        return this.#value ?? null;
    }
    set value(val) {
        if (val && typeof (val) == "string") val = JSON.parse(val);
        if ((this.#value ?? null) === (val ?? null)) return;
        this.#f_value(val);
    }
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
            for (let i = 0; i < val.length; i++) {
                if (!this.#isDisabled && i == val.length - 1) this.#fileName.value = "共计" + val.length + "个文件";
                this.#CreateDownloadLink(val[i]);
            }
        }
        this.E_CustomerEvent("valuechange");
    }
    #CreateDownloadLink(fileInfo) {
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
            const deleteButton = document.createElement("span");
            deleteButton.className = "file-detele";
            deleteButton.innerHTML = `<svg t="1754464289762" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2507" width="16" height="16"><path d="M626.723881 334.476841 512 449.200722 397.275095 334.476841l-62.799278 62.799278 114.724905 114.724905L334.475817 626.723881l62.799278 62.799278 114.724905-114.724905 114.724905 114.724905 62.799278-62.799278L574.798255 512l114.724905-114.724905L626.723881 334.476841zM512 68.191078c-245.204631 0-443.808922 198.60429-443.808922 443.808922s198.60429 443.808922 443.808922 443.808922 443.808922-198.60429 443.808922-443.808922S757.203608 68.191078 512 68.191078zM512 867.046319c-195.71959 0-355.047342-159.327752-355.047342-355.047342s159.327752-355.047342 355.047342-355.047342 355.047342 159.327752 355.047342 355.047342S707.71959 867.046319 512 867.046319z" p-id="2508" fill="currentColor"></path></svg>`;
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
    static get observedAttributes() {
        return ["value", "disabled", "required", "data-files"];
    }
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
    #f_required(value) {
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
class HrsImageDB extends ZLElement {
    constructor() {
        super();
    }
    disconnectedCallback() {
        this.#ready = false;
    }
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
            let uploadFileInput = this.querySelector("input[type=file]");
            uploadFileInput.addEventListener("change", this.#SelectFile.bind(this)); //this是指当前自定义组件对象
            this.#uploadFileName = this.querySelector("input.upload-fileName");
            this.#uploadFileName.onfocus = function (e) { this.blur() };
            const clearButton = this.querySelector("span.file-clear");
            clearButton.addEventListener("click", this.#ClearFileContent.bind(this)); //this是指当前自定义组件对象
            const container = this.querySelector(".file-container");
            this.#ready = true;
        }
        if (this.#value || this.getAttribute("value") != null) this.#f_value(this.#value || this.getAttribute("value"));
        this.#f_disabled(this.getAttribute("disabled"))
        for (let i = 0; i < this.attributes.length; i++) {
            let attr = this.attributes[i];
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
    #ClearFileContent(event) {
        this.#ClearContent();
        this.querySelector("input[type=file]").value = "";
        this.#value = "";
        this.E_Change();
    }
    #ClearContent() {
        this.querySelector(".file-container").innerHTML = "";
        this.#uploadFileName.value = "";
        this.querySelector("span.file-clear").setAttribute("disabled", "");
    }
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
            reader.readAsDataURL(files[0]);
        }
    }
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
        if (this.getAttribute("data-fitstyle")) {
            let value = this.getAttribute("data-fitstyle");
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
    get value() {
        return this.#value;
    }
    set value(val) {
        this.#f_value(val);
    }
    #f_value(val) {
        let changed = this.#value !== val;
        this.#value = val;
        if (!this.#ready) return;//可编辑表格在设置值时，元素还未初始化完成，不执行后续代码
        this.#ClearContent();
        if (val) {
            if (!this.getAttribute("disabled")) this.querySelector("span.file-clear").removeAttribute("disabled");
            this.#uploadFileName.value = "已设置图片";//用于保存时的必填检查
            let base64String = "data:image/jpeg;base64," + val;
            this.#CreateImage(base64String);
        }
        if (changed) this.E_CustomerEvent("valuechange");
    }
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
    static get observedAttributes() {
        return ["value", "disabled", "required", "placeholder"];
    }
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
    #f_required(value) {
        this.#uploadFileName.required = value == "required";
    }
    #f_placeholder(value) {
        this.#uploadFileName.setAttribute("placeholder", value ?? "");
    }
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
class HrsInput extends ZLElement {
    constructor() {
        super();
    }
    #element;//标签核心元素
    #value;//标签当前值
    #urlText = null;
    #setingValue = false;
    #ready = false;
    #dateType = ["date", "datetime-local", "month", "week", "datetime", "time"];
    #inputType = ["checkbox", "radio", "range", "color", "password"];
    static #inputAttributeDefine = ["value", "autocomplete", "disabled", "max", "maxlength", "min", "placeholder", "required", "step"];
    static #inputAttributeUsed = ["type", "checked", "name", "pattern", "readonly"];
    #isTriggerValueChange = true;
    #isFormattedValue = true;
    disconnectedCallback() {
        this.#ready = false;
        this.#value = undefined;
    }
    #isUniqueCheck = false;//是否正在检查唯一性
    connectedCallback() {
        if (!this.#ready) {
            if (this.#element) {
                this.#ready = true;
                return;
            }
            let dateType = this.getAttribute("of-datetime-local");
            if (dateType && this.getAttribute("type") == "text") {
                this.setAttribute("type", dateType);
                this.removeAttribute("of-datetime-local");
            }
            if (this.getAttribute("type") == "checkbox") {
                this.classList.add("zl-fixed-pos");
            }
            this.#ResetElement(true);//里面this.#ready = true
            this.#isUniqueCheck = this.getAttribute("data-unique")?.toLocaleLowerCase() == "true";
        }
    }
    #ResetElement(init, disabledValue) {
        let inputType = this.getAttribute("type");
        let disabled = init ? this.hasAttribute("disabled") : disabledValue != null;
        this.innerHTML = "";//第一次时清除内容以避免外部整体加载
        if (!disabled) {
            this.#element = document.createElement("input");
        } else {
            if (this.#inputType.includes(inputType)) {
                this.#element = document.createElement("input");
            }
            else if (inputType == "url") {
                this.#element = document.createElement("a");
                this.#element.target = "_blank";
            }
            else {
                this.#element = document.createElement("div");
            }
        }
        this.appendChild(this.#element);
        this.#ready = true;
        if (init) {
            if ((inputType == "checkbox" || inputType == "radio") && this.hasAttribute("checked")) {
                this.#value = true;
            } else if (this.hasAttribute("value") && this.getAttribute("value") != "") {//只有属性名与值为""一样
                this.#value = this.getAttribute("value");
            }
            if (inputType == "range" && (this.#value == undefined || this.#value == null || this.#value == "")) {
                this.#value = this.getAttribute("min") || 0;
            }
        } else {
        }
        let inputAttributes = [...HrsInput.#inputAttributeDefine, ...HrsInput.#inputAttributeUsed];
        for (let i = 0; i < this.attributes.length; i++) {
            let attr = this.attributes[i];
            if (this.#element.tagName == "INPUT") {
                if (inputAttributes.includes(attr.name)) {
                    this.#element.setAttribute(attr.name, attr.value);
                }
            }
            if (!["value", "disabled"].includes(attr.name)) {//排开特定属性处理
                this.#SetAttribute(attr.name, attr.value);
            }
        }
        if (this.#element.tagName == "INPUT" && this.#dateType.includes(inputType)) {
            if (!this.#element.getAttribute("max")) {
                if (inputType == "datetime-local")
                    this.#element.setAttribute("max", "3000-01-01T00:00");
                else if (inputType == "date")
                    this.#element.setAttribute("max", "3000-01-01");
            }
            if (inputType == "datetime-local" || inputType == "datetime") {
                this.#element.setAttribute("step", "60");
            }
        }
        if (!disabled) {
            $(this.#element).off("change.init");
            $(this.#element).on("change.init", (e) => {
                this.#value = this.#element.value;
                if (this.#value) {
                    let valid = this.#element.reportValidity();
                    if (!valid) {
                        if (this.#element.getAttribute("pattern")) {
                            let prompt = this.getAttribute("data-regexper-prompt");
                            if (!prompt) prompt = "输入内容不符合要求，请检查!";
                            this.#element.setCustomValidity(prompt);
                        }
                    }
                    else if (this.#isUniqueCheck) {
                        this.F_UniqueCheck(e.target.value, e.target);
                    }
                }
                e.stopPropagation();
                const event = new Event('change', {
                    bubbles: true,//事件是否冒泡
                    cancelable: true,//事件能否被取消
                    composed: true//事件是否会在影子DOM 根节点之外触发侦听器
                });
                this.dispatchEvent(event)
            });
            $(this.#element).off("input.init");
            $(this.#element).on("input.init", (e) => {//屏蔽函数内调用者this
                if (this.#element.tagName != "INPUT") return;
                this.#element.setCustomValidity("");
                let valid = this.#element.checkValidity();
                if (!valid) {
                    if (this.#element.getAttribute("pattern")) {
                        let prompt = this.getAttribute("data-regexper-prompt");
                        if (!prompt) prompt = "输入内容不符合要求，请检查!";
                        this.#element.setCustomValidity(prompt);
                    }
                }
                if (this.getAttribute("type") == "range") {
                    this.#element.title = this.#element.value;
                    const value = this.#element.value;
                    const max = this.#element.max;
                    this.#element.style.setProperty('--progress', `${(value / max) * 100}%`);
                }
            });
            $(this.#element).off("blur.init");
            $(this.#element).on("blur.init", (e) => {
                if (this.#element.tagName != "INPUT") return;
                if (this.#isThousandthChange) {
                    this.#element.dispatchEvent(new Event('change'));
                    this.#isThousandthChange = false;
                }
                let valid = this.#element.checkValidity();
                if (!valid && this.getAttribute("data-holdfocus") == "true") {
                    this.#element.focus();
                }
            });
            if (this.#element.getAttribute("pattern")) {
                let prompt = this.getAttribute("data-regexper-prompt");
                if (prompt) this.#element.title = prompt;
            }
            if (inputType == "number") {
                $(this.#element).off("keypress.init");
                $(this.#element).on("keypress.init", KeypressPureNumber);
            };
        }
        let value = this.#value;
        this.#value = undefined;
        this.value = value;//执行时会触发对this.#value赋值
        this.#SetAlign();
    }
    #GetDateShowValue(value, dateType, dateformat) {
        let dateValue = "";
        if (value) {
            if (dateType == "week") {
                let arrVal = value.split("-W");
                if (arrVal.length > 1) dateValue = arrVal[0] + "年第" + arrVal[1] + "周";
            } else if (dateType == "month") {
                dateValue = new Date(value).Format("yyyy年MM月");
            } else if (dateformat) {
                if (dateType == "time") {
                    if (value.includes(" ") || value.includes("T")) {
                        dateValue = new Date(value).Format(dateformat);
                    } else {
                        dateValue = value;
                    }
                } else {
                    dateValue = new Date(value).Format(dateformat);
                    if (dateValue.includes(" 08") && !value.includes(" 08") && !value.includes("T08")) {
                        dateValue = dateValue.replace(" 08", " 00");
                    }
                }
            } else {
                dateValue = value.replace("T", " ");
            }
        }
        return dateValue;
    }
    set value(val) {
        if (this.#setingValue) return;
        if ((this.#value ?? null) === (val ?? null)) return;
        this.#value = val;
        if (!this.#ready) return;
        if (this.#isFormattedValue) val = this.#SetValueFormat(val);
        this.#value = val;
        let inputType = this.getAttribute("type");
        if (inputType == "checkbox" || inputType == "radio") {
            if (val && typeof val == "string") {
                if (val == (this.getAttribute("data-truevalue") ?? "True")) val = true;
                else if (val == (this.getAttribute("data-falsevalue") ?? "False")) val = false;
                else val = null;
            }
            this.#element.checked = val ?? false;
        }
        else if (this.#dateType.includes(inputType)) {
            let dataFormat = "";
            if (inputType == "datetime-local") {
                dataFormat = "yyyy-MM-dd HH:mm:ss";
            } else if (inputType == "date") {
                dataFormat = "yyyy-MM-dd";
            } else if (inputType == "time") {
                dataFormat = "HH:mm:ss";
            } else if (inputType == "month") {
                dataFormat = "yyyy-MM";
            }
            if (inputType == "week") {
            }
            else if (inputType == "time") {
                if (val) {
                    if (val.includes(" ") || val.includes("T")) {
                        val = new Date(val).Format(dataFormat);
                    }
                }
            }
            else if (inputType == "month") {
                if (val) val = new Date(val).Format(dataFormat);
            }
            else if (dataFormat && val) {
                let newVal = new Date(val).Format(dataFormat);
                if (newVal.includes(" 08") && !val.includes(" 08") && !val.includes("T08")) {
                    newVal = newVal.replace(" 08", " 00");
                }
                if (this.#element.tagName == "INPUT" && inputType == "datetime-local") {
                    newVal = newVal.toString().replace(" ", "T");
                }
                val = newVal;
            }
            if (this.#element.tagName == "INPUT") {
                this.#element.value = val ?? "";
                this.#element.title = this.#GetDateShowValue(val, inputType, dataFormat);
            } else {
                this.#element.innerText = this.#GetDateShowValue(val, inputType, dataFormat);
                this.#element.title = this.#element.innerText;
            }
        }
        else if (inputType == "number") {
            if (this.getAttribute("data-precision") && (val || val === 0)) {
                if (typeof val !== "string") val = val.toString();
                val = Number(val.replace(/[^\d.-]/g, "")).toFixed(this.getAttribute("data-precision"));
                this.#value = val;
            }
            if (this.getAttribute("data-thousandth")?.toLowerCase() == "true") {
                val = this.#GetThousandthVal(val);
            }
            if (this.#element.tagName == "INPUT") {
                this.#element.value = val ?? "";
            } else {
                this.#element.innerText = val ?? "";
            }
            this.#element.title = val ?? "";
        }
        else if (inputType == "url") {
            if (this.#element.tagName == "A") {
                if (val && !val.startsWith("http") && !val.startsWith("/")) {
                    this.#element.href = "//" + val;
                } else {
                    this.#element.href = val;
                }
                if (!this.#element.innerHTML) {
                    this.#element.innerHTML = this.#urlText ?? (val ?? "");
                }
                this.#element.title = this.#element.innerHTML;
            } else {
                this.#element.value = val ?? "";
                this.#element.title = this.#element.value;
            }
        }
        else {
            if (inputType == "color") {
                if (val && val[0] != "#") val = this.#ConvertColorToHex(val);
            }
            else if (inputType == "text") {
                if (val == "guid") val = createGuid();
            }
            else if (inputType == "range" && (val == undefined || val == null || val == "")) {
                val = this.getAttribute("min") || 0;
            }
            if (this.#element.tagName == "INPUT") {
                this.#element.value = val ?? "";
            } else {
                this.#element.innerText = val ?? "";
            }
            this.#element.title = val ?? "";
            if (inputType == "range") {
                const value = this.#element.value;
                const max = this.#element.max;
                this.#element.style.setProperty('--progress', `${(value / max) * 100}%`);
            }
        }
        if (this.#element.tagName == "INPUT") {
            this.#setingValue = true;
            if (inputType == "checkbox" || inputType == "radio") {
                if (val) {
                    this.#element.setAttribute("checked", "");
                } else {
                    this.#element.removeAttribute("checked");
                }
            }
            else {
                this.#element.setAttribute("value", val);
            }
            this.#setingValue = false;
        }
        this.dispatchEvent(new Event('valuechange', { bubbles: true, cancelable: true }));
    }
    url_text(val) {
        if (val == undefined) {
            val = this.#value ?? "";
        }
        if (this.#element && this.#element.tagName == "A") {
            this.#element.innerHTML = val;
        } else {
            this.#urlText = val;
        }
    }
    get value() {
        if (!this.#ready) return this.#GetValueFormat(this.#value);
        let inputType = this.getAttribute("type");
        if (inputType == "checkbox" || inputType == "radio") {
            let val = this.#element.checked;
            if (val) {
                val = this.getAttribute("data-truevalue") ?? "True";
            } else {
                val = this.getAttribute("data-falsevalue") ?? "False";
            }
            return val;
        } else if (inputType == "color") {
            return this.#element.value;
        } else {
            let val;
            if (this.#element.tagName == "INPUT") {
                val = this.#element.value;
            } else {
                val = this.#value;
            }
            if ((inputType == "number" || inputType == "text") && this.getAttribute("data-thousandth") == "true") {
                if (val) val = val.toString().replace(/[^\d.-]/g, "");
                val = (val == undefined || val == null || val == "") ? "" : Number(val);
            } else if (this.#dateType.includes(inputType)) {
                if (val) val = val.toString().replace("T", " ");
                if (val && inputType == "datetime-local") val = new Date(val).Format("yyyy-MM-dd HH:mm:ss");
            }
            return this.#GetValueFormat(val) ?? null;
        }
    }
    set checked(val) {
        this.value = val;
    }
    get checked() {
        if (!this.#ready) return !!this.#value;
        let inputType = this.getAttribute("type");
        if (inputType == "checkbox" || inputType == "radio") {
            let val = this.#element.checked;
            if (val) {
                val = this.getAttribute("data-truevalue");
            } else {
                val = this.getAttribute("data-falsevalue");
            }
            return val;
        } else {
            return false;
        }
    }
    static get observedAttributes() {
        let cssAttributes = [
            'data-align',
            'data-fontsize', 'data-fontweight', 'data-fontitalic',
            'data-color', 'data-backgroundcolor',
            'data-border', 'data-bordercolor', 'data-borderwidth', 'data-shape'
        ];
        let attributes = [
            'value', 'disabled', 'min', 'max',
            'data-regexper', 'data-precision', 'data-thousandth',
            'data-holdfocus', 'data-wheel', 'data-unique'
        ];
        attributes = [...new Set([...attributes, ...this.#inputAttributeDefine, ...this.#inputAttributeUsed])]
        return attributes;
    }
    attributeChangedCallback(name, oldValue, newValue) {
        if (!this.#ready || oldValue === newValue) return;
        if (this.#element.tagName == "INPUT") {
            let inputAttributes = [...HrsInput.#inputAttributeDefine, ...HrsInput.#inputAttributeUsed];
            if (inputAttributes.includes(name)) {
                this.#element.setAttribute(name, newValue);
            }
        }
        this.#SetAttribute(name, newValue);
    }
    #SetAttribute(name, newValue) {
        switch (name) {
            case "value": {
                this.value = newValue;
                break;
            }
            case "disabled": {
                this.#isFormattedValue = false;
                this.#ResetElement(false, newValue);
                this.#isFormattedValue = true;
                break;
            }
            case "max": {
                this.#SetMax(newValue)
                break;
            }
            case "min": {
                this.#SetMin(newValue)
                break;
            }
            case "data-regexper": {
                if (newValue) {
                    this.#element.setAttribute("pattern", newValue);
                } else {
                    this.#element.removeAttribute("pattern");
                }
                break;
            }
            case "data-wheel": {
                this.#SetWheel(newValue);
                break;
            }
            case "data-align": {
                this.#SetAlign(newValue)
                break;
            }
            case "data-precision": {
                this.#SetPrecision(newValue)
                break;
            }
            case "data-thousandth": {
                this.#SetThousandth(newValue)
                break;
            }
            case "data-fontsize": {
                if (newValue) {
                    if (isNaN(Number(newValue))) {
                        this.#element.style.fontSize = newValue;
                    } else {
                        this.#element.style.fontSize = newValue + "px";
                    }
                }
                break;
            }
            case "data-fontweight": {
                if (newValue) {
                    this.#element.style.fontWeight = newValue == "true" ? "bold" : "normal";
                }
                break;
            }
            case "data-fontitalic": {
                if (newValue) {
                    this.#element.style.fontStyle = newValue == "true" ? "italic" : "normal";
                }
                break;
            }
            case "data-color": {
                if (newValue) {
                    this.#element.style.color = newValue;
                }
                break;
            }
            case "data-backgroundcolor": {
                if (newValue && this.#element.tagName != "A") {
                    this.#element.style.backgroundColor = newValue;
                }
                break;
            }
            case "data-bordercolor": {
                if (newValue && this.#element.tagName != "A") {
                    this.#element.style.borderColor = newValue;
                }
                break;
            }
            case "data-borderwidth": {
                if (newValue && this.#element.tagName != "A") {
                    this.#element.style.borderWidth = newValue + "px";
                }
                break;
            }
            case "data-border": {
                this.#SetBorder(newValue);
                break;
            }
            case "data-shape": {
                if (newValue) this.#SetShape(newValue);
                break;
            }
            case "data-unique": {
                this.#isUniqueCheck = newValue?.toLocaleLowerCase() == "true";
                break;
            }
        }
    }
    #SetBorder(value) {
        if (this.hasAttribute("disabled")) {
            if (value != "true") {
                this.#element.style.border = "none";
            } else if (this.#element.tagName == "INPUT") {
                if (this.#element.style.border != "") {
                    this.#element.style.border = "";
                }
            } else if (this.#element.tagName == "DIV") {
                if (this.#element.style.border != "") {
                    this.#element.style.border = "";
                }
            } else if (this.#element.tagName == "A") {
            }
        }
    }
    #SetMax(value) {
        if (this.hasAttribute("disabled")) return;
        if (value || value == 0) {
            $(this.#element).off("blur.max");
            $(this.#element).on("blur.max", (e) => {
                let callFunc = this.#InputBlur.bind(this);
                callFunc(e, value, "max");
            });
        }
    }
    #SetMin(value) {
        if (this.hasAttribute("disabled")) return;
        if (value || value == 0) {
            $(this.#element).off("blur.min");
            $(this.#element).on("blur.min", (e) => {
                let callFunc = this.#InputBlur.bind(this);
                callFunc(e, value, "min");
            });
        }
    }
    #InputBlur(e, value, func) {
        let val = e ? e.target.value : this.#element.value;
        if (val == "") return;
        if (func == "max") {
            if (Number(val) > Number(value)) {
                if (e.target == this.#element) {
                    this.value = value;
                } else {
                    e.target.value = value;
                }
            }
        } else if (func == "min") {
            if (Number(val) < Number(value)) {
                if (e.target == this.#element) {
                    this.value = value;
                } else {
                    e.target.value = value;
                }
            }
        } else if (func == "precision") {
            let v = e.target.value;//这个不触发get value
            if (v) {
                this.value = Number(v.replace(/[^\d.-]/g, "")).toFixed(value);
            }
        }
    }
    #SetShape(value) {
        let disabled = this.hasAttribute("disabled");
        let shape = [{ "圆形": "shape-circle" }, { "圆环": "shape-ring" }, { "正方形": "shape-square" }, { "左三角": "shape-triangle-left" }, { "右三角": "shape-triangle-right" }]
        for (let i = 0; i < shape.length; i++) {
            if (Object.keys(shape[i])[0] == value) {
                if (disabled || true)
                    this.#element.classList.add(shape[i][value]);
                else
                    this.#element.classList.remove(shape[i][value]);
                break;
            }
        }
    }
    #SetWheel(value) {
        if (this.#element && this.#element.tagName == "INPUT" && this.getAttribute("type") == "number") {
            if (value == "true") {
                this.onwheel = null;
            } else {
                this.onwheel = function (e) {
                    e.preventDefault();
                };
            }
        }
    }
    #SetPrecision(value) {
        if (this.hasAttribute("disabled")) return;
        if (value == "0") {
            this.#element.removeAttribute("step")
        } else {
            if (this.getAttribute("type") == "range") {
                this.#element.setAttribute("step", Number(value));
            } else {
                if (value == "1") {
                    this.#element.setAttribute("step", "0.1");
                } else {
                    this.#element.setAttribute("step", "0." + '0'.repeat(Number(value) - 1) + "1");
                }
            }
        }
        $(this.#element).off("blur.precision");
        $(this.#element).on("blur.precision", (e) => {
            if (this.getAttribute("data-thousandth")?.toLocaleLowerCase() == "true") return;
            let callFunc = this.#InputBlur.bind(this);
            callFunc(e, value, "precision");
        });
    }
    #SetAlign(value) {
        let inputType = this.getAttribute("type");
        if (inputType == "checkbox") {
            if (!value) value = "center";//缺省中间对齐
            if ($(this).siblings().length == 2) {
                if (value == "left") {
                    $(this).parent().css("justify-content", "flex-start");
                } else if (value == "right") {
                    $(this).parent().css("justify-content", "flex-end");
                } else {
                    $(this).parent().css("justify-content", "space-between");
                }
            } else {
                $(this).parent().css("text-align", value);
            }
        } else {
            if (!value) value = "left";
            if (this.#element.tagName == "INPUT") {
                $(this.#element).css("text-align", value);
            } else if (this.#element.tagName == "DIV") {
                $(this.#element).css("text-align", value);
            } else if (this.#element.tagName == "A") {
                $(this.#element).css({ "display": "block", "text-align": value });
            }
        }
    }
    #isThousandthChange = false;
    #SetThousandth(value) {
        if (this.#element.tagName == "INPUT") {
            if (value == "true") {
                if (this.#element.getAttribute("type") != "text") {
                    this.#element.setAttribute("type", "text");//因为要显示千分位的逗号，所以转换为文本型
                }
                $(this.#element).off("keyup.thousandth");
                $(this.#element).on("keyup.thousandth", () => {
                    if (!this.getAttribute("data-thousandth") || this.getAttribute("data-thousandth") === "false" || !this.#element.value) return;
                    let event = window.event;
                    if (event) {
                        if (event.keyCode == 37 | event.keyCode == 39) return;
                    }
                });
                $(this.#element).off("input.thousandth");
                $(this.#element).on("input.thousandth", () => {
                    if (this.#element.type == "number") { this.#isThousandthChange = false; return; }
                    const el = this.#element;
                    const oldVal = el.value || "";
                    let selStart = null;
                    try { selStart = el.selectionStart; } catch (e) { selStart = null; }
                    const prefix = oldVal.substring(0, selStart ?? oldVal.length);
                    const prefixFiltered = prefix.replace(/[^\d.-]/g, "");
                    let newVal = oldVal ? oldVal.toString().replace(/[^\d.-]/g, "") : oldVal;
                    if (this.#value != newVal) {
                        this.#isThousandthChange = true;
                    }
                    el.value = newVal;
                    try {
                        const pos = prefixFiltered.length;
                        if (typeof el.setSelectionRange === "function") {
                            el.setSelectionRange(pos, pos);
                        }
                    } catch (ex) {
                    }
                    try {
                        el.type = "number";
                    } catch (ex) {
                    }
                });
                $(this.#element).off("blur.thousandth");
                $(this.#element).on("blur.thousandth", () => {
                    this.#element.type = "text";
                    var val = this.#GetThousandthVal(this.#element.value);
                    this.value = val;
                });
            } else {
                $(this.#element).off("keyup.thousandth");
                $(this.#element).off("input.thousandth");
                $(this.#element).off("blur.thousandth");
            }
        }
    }
    #GetThousandthVal(val) {
        var newVal = val;
        if (newVal) {
            newVal = newVal.toString().replace(/[^\d.-]/g, "").
                replace(/^\./g, "").replace(/\.{2,}/g, ".");
            let prec = parseInt(this.getAttribute("data-precision"));
            if (isNaN(prec)) {
                prec = 0;
            }
            if (prec > 0) {
                newVal = newVal.replace(".", "$#$").replace(/\./g, "").replace("$#$", ".");
                let re = new RegExp("^(\\-)*(\\d+)\\.(\\d{" + prec + "}).*$");
                newVal = newVal.replace(re, '$1$2.$3');
            } else {
                newVal = newVal.replace(".", "$#$").replace(/\./g, "").replace("$#$", ".");
                newVal = newVal.replace(/^(\-)*(\d+)\..*$/, '$1$2');
            }
        }
        if (newVal) {
            let num = newVal;
            if (num.indexOf(".") == -1) {
                newVal = (num || 0).toString().replace(/(\d)(?=(?:\d{3})+$)/g, '$1,');
            } else {
                var arr = num.split(".");
                newVal = (arr[0] || 0).toString().replace(/(\d)(?=(?:\d{3})+$)/g, '$1,') + "." + arr[1];
            }
        }
        return newVal;
    }
    #ConvertColorToHex(colorValue) {
        var blue = (colorValue & 0xFF0000) >> 16;
        var green = (colorValue & 0x00FF00) >> 8;
        var red = colorValue & 0x0000FF;
        var strColor = "#" + ((1 << 24) + (red << 16) + (green << 8) + blue).toString(16).slice(1).toUpperCase();
        return strColor;
    }
    focus() {
        $(this).find('input').focus();
    }
    blur() {
        $(this).find('input').blur();
    }
    CheckValue(curData) {
        let checkResult = true;
        if (this.#value) {
            if (this.#isUniqueCheck) {
                checkResult = this.F_UniqueCheck(this.#value, this.querySelector('input'));
            };
        }
        let isRequired = this.hasAttribute("required");
        if (isRequired && (!this.#value && this.getAttribute("type") != "number" || !this.#value && this.#value !== 0 && this.getAttribute("type") == "number")) {
            checkResult = false;
            this.F_Prompt(this.querySelector('input'), `输入项“${this.getAttribute("data-showname")}”请设置值！`);
        }
        return checkResult;
    }
    #GetValueFormat(value) {
        if (!value) return value; // 如果值为空，直接返回
        let type = this.getAttribute("type");
        if (type === "month" && value) {
            return `${value}-01`;
        } else if (type === "week" && value) {
            const [year, week] = value.split("-W");
            const firstDayOfYear = new Date(year, 0, 1);
            const dayOfWeek = firstDayOfYear.getDay(); // 获取第一天是星期几
            const offset = (dayOfWeek === 0 ? 6 : dayOfWeek - 1); // 计算第一天到最近的星期一的偏移量
            const daysToAdd = (week - 1) * 7 - offset; // 计算到目标周的天数
            const firstDayOfWeek = new Date(firstDayOfYear.setDate(firstDayOfYear.getDate() + daysToAdd));
            return firstDayOfWeek.Format("yyyy-MM-dd"); // 返回日期部分
        } else if (type === "time" && value) {
            return `1900-01-01 ${value}`;
        } else if (type == "number") {
            if (value === "") return null; // 空字符串转换为null
            return Number(value); // 转换为数字类型
        }
        return value;
    }
    #SetValueFormat(value) {
        if (!value) return value; // 如果值为空，直接返回
        let type = this.getAttribute("type");
        if (type === "month" && value) {
            return value.slice(0, 7);
        } else if (type === "week" && value) {
            const date = new Date(value);
            const year = date.getFullYear();
            const firstDayOfYear = new Date(year, 0, 1);
            const dayOfWeek = firstDayOfYear.getDay(); // 获取第一天是星期几
            const offset = (dayOfWeek === 0 ? 6 : dayOfWeek - 1); // 计算第一天到最近的星期一的偏移量
            const dayOfYear = Math.floor((date - firstDayOfYear) / (24 * 60 * 60 * 1000)) + 1;
            let week = Math.ceil((dayOfYear + offset) / 7);
            const lastDayOfYear = new Date(year, 11, 31); // 当年的最后一天
            const lastDayOfWeek = (lastDayOfYear.getDay() === 0 ? 7 : lastDayOfYear.getDay()); // 最后一天是星期几
            const totalDaysInYear = Math.floor((lastDayOfYear - firstDayOfYear) / (24 * 60 * 60 * 1000)) + 1;
            const totalWeeks = Math.ceil((totalDaysInYear + offset - lastDayOfWeek) / 7);
            if (week > totalWeeks) {
                week = 1;
                return `${year + 1}-W${week.toString().padStart(2, "0")}`;
            } else if (week === 0) {
                const prevYear = year - 1;
                const prevYearLastDay = new Date(prevYear, 11, 31);
                const prevYearFirstDay = new Date(prevYear, 0, 1);
                const prevYearOffset = (prevYearFirstDay.getDay() === 0 ? 6 : prevYearFirstDay.getDay() - 1);
                const prevYearTotalDays = Math.floor((prevYearLastDay - prevYearFirstDay) / (24 * 60 * 60 * 1000)) + 1;
                const prevYearTotalWeeks = Math.ceil((prevYearTotalDays + prevYearOffset - lastDayOfWeek) / 7);
                return `${prevYear}-W${prevYearTotalWeeks.toString().padStart(2, "0")}`;
            }
            return `${year}-W${week.toString().padStart(2, "0")}`;
        } else if (type === "time" && value) {
            value = value.replaceAll("T", " ");
            return value.split(" ")[1];
        }
        return value;
    }
    static { //注册标签
        customElements.define("hrs-input", HrsInput);
    }
}
class HrsMenstrualHistory extends HrsBaseElementCompositeTags {
    constructor() {
        super();
    }
    #isDisabled = false;
    #columnTitle = {
        月经史不详: "ab8be948-7b0c-7d88-47ce-2df72cb4e25f",
        绝经不详: "a5742f9b-1365-b172-acba-0e3179c12201",
        绝经年龄: "fbd09a52-948f-b210-a42c-f3a5cd00b16e",
        末次月经日期: "cc991411-c5c6-8c4a-685e-421a34cd0c77",
        月经不详: "bb46b23b-d617-7dc6-59a2-1dcf3a3eaf77",
        初潮年龄: "facbfd34-0553-1f03-0366-e934ccbf27d3",
        月经持续天数下限: "abab0510-67bd-bcc0-8cae-09d717615cf1",
        月经持续天数上限: "b6233c1f-66b9-db43-1678-f26b52c25a0d",
        月经间隔天数下限: "fdf0ae13-f276-e6a5-3e76-6ab562219ccc",
        月经间隔天数上限: "bfedfa84-8e2d-49aa-f0ff-52ce0f42fe2d"
    }
    _F_InitDom() {
        this.#isDisabled = this.hasAttribute("disabled");
        let id = this.getAttribute("id") ?? guid();
        if (!this.#isDisabled) {
            this.innerHTML = `<div  style="line-height: normal; width: 452px; height: 70px; position: relative;">
                                <span  style="height: 24px;position: absolute;top: 33px;">
                                    <hrs-select-code data-code="menarche_unknown" style="display:flex;flex-direction: column; align-items: stretch;line-height: 2;" value="年龄"></hrs-select-code>
                                </span>
                                <span  style="width: 180px;height: 70px;background: url(/imags/HrsMedicalExpression/月经史.png);left: 22px;position: absolute;display: flex;flex-direction: column;" class="menarche_age">
                                    <span class="continue"  style="margin-top: 8px;margin-left: 50px; display: flex;height: 24px;">
                                        <hrs-input data-code="lower_menstrual_days"  value="4"></hrs-input>&nbsp;~&nbsp;<hrs-input  data-code="upper_menstrual_days"  value="5"></hrs-input>
                                    </span>
                                    <span class="age"  style="margin-left: 3px;">
                                        <hrs-input data-code="menarche_age"  value="14"></hrs-input>
                                    </span>
                                    <span class="cycle"  style="margin-left: 50px; display: flex;">
                                        <hrs-input data-code="lower_menstrual_between"  value="26"></hrs-input>&nbsp;~&nbsp;<hrs-input  data-code="upper_menstrual_between"  value="28"></hrs-input>
                                    </span>
                                </span>
                                <span  style="position: absolute;top: 7px;left: 193px;">
                                    <hrs-select-code data-code="menopausal_unknown" style="display:flex;flex-direction: column; align-items: stretch;" value="年龄"></hrs-select-code>
                                </span>
                                <span  style="display: flex;height: 63px;position: absolute;left: 218px;flex-wrap: wrap;">
                                    <span  style="display: flex;width: 180px;height: 24px;flex-wrap: nowrap;align-items: center;padding-top: 7px;margin-top: 1px;">
                                        <hrs-input data-code="menopausal_age" style="width:40px;" value="50"></hrs-input>
                                        <hrs-input data-code="menopausal_age_unit"></hrs-input>
                                    </span>
                                    <span  style="display: flex;">
                                        <hrs-input data-code="menopausal_date" disabled></hrs-input>
                                    </span>
                                </span>
                                <span  style="display: flex;align-items: center;right: 0; position: absolute; top: 33px;">
                                    <hrs-input data-code="henstrual_history_unknown" style="display: flex;"></hrs-input>
                                    <span style="position: relative;left: -10px;">月经史不详</span>
                                </span>
                            </div>`;
        } else {
            this.#SetReadonlyInnerHTML();
        }
        if (!this._elementDefine) return;
        this._elementDefine.forEach(define => {
            let datacode = define[this._columnTitle.组成编码];
            let element = this.querySelector(`[data-code='${datacode}']`);
            if (!element) return;
            element.setAttribute("id", id + "_" + define.resource_detail_id);
            element.setAttribute("data-id", define.resource_detail_id);
            this["_" + datacode] = element;
            this._childrenElements[define.resource_detail_id] = element;
            if (define[this._columnTitle.组成性质] == this._compositeNature.变量) {
                this._variableElements[define.resource_detail_id] = element;
            }
            if (define[this._columnTitle.输入类型]) element.setAttribute("type", define[this._columnTitle.输入类型]);
            for (let i = 0; i < this.attributes.length; i++) {
                let attribute = this.attributes[i];
                if (attribute.name == "value" || attribute.name == "id" || attribute.name == "data-id" || attribute.name == "disabled" || attribute.name == "class") continue;
                if (attribute.name.includes(".")) {
                    let name = attribute.name.split(".")[0];
                    let code = attribute.name.split(".")[1];
                    if (datacode == code) {
                        element.setAttribute(name, attribute.value);
                        if (name == "data-option-text-list") element.option_value(JSON.parse(attribute.value));
                    }
                } else {
                    element.setAttribute(attribute.name, attribute.value);
                }
            }
            if (define[this._columnTitle.组成性质] == this._compositeNature.常量) {
                element.value = define[this._columnTitle.常量值];
                element.setAttribute("disabled", "disabled");
            } else if (define[this._columnTitle.组成性质] == this._compositeNature.变量) {
                if (this.getAttribute("disabled") != null) element.setAttribute("disabled", "disabled");
            }
        });
        this.classList.add("composite-tags");
        this.#BindEvent();
        if (this._value) {
            this.value = this._value;
        }
        else if (this.getAttribute("value") != null) {
            this.value = JSON.parse(this.getAttribute("value"));
        }
    }
    _SetText() {
        let text = "";
        if (this._variableElements[this.#columnTitle.月经史不详]?.value) {
            text = "月经史不详";
        } else {
            switch (this._variableElements[this.#columnTitle.月经不详]?.value) {
                case "不详":
                    text += "初潮不详";
                    break;
                default:
                    text += "初潮年龄：" + this._variableElements[this.#columnTitle.初潮年龄]?.value + "岁";
            }
            text += "，月经持续天数：" + this._variableElements[this.#columnTitle.月经持续天数下限].value + "～" + this._variableElements[this.#columnTitle.月经持续天数上限].value + "天";
            text += "，月经间隔天数：" + this._variableElements[this.#columnTitle.月经间隔天数下限].value + "～" + this._variableElements[this.#columnTitle.月经间隔天数上限].value + "天";
            switch (this._variableElements[this.#columnTitle.绝经不详]?.value) {
                case "不详":
                    text += "，末次月经不详";
                    break;
                case "年龄":
                    text += "，绝经年龄：" + this._variableElements[this.#columnTitle.绝经年龄].value + "岁";
                    break;
                case "日期":
                    text += "，末次月经日期：" + this._variableElements[this.#columnTitle.末次月经日期].value;
            }
        }
        this._text = text;
    }
    _f_disabled(value) {
        this.removeEventListener("change", this._handleChange);
        this.removeEventListener("valuechange", this._handleValueChange);
        this._F_InitDom();
    }
    _f_required(value) {
    }
    #SetReadonlyInnerHTML() {
        if (!this._value) {
            this.innerHTML = `<div style="display:flex;">
                                <span class="age menarche_age" style="display: flex;align-items: center;">
                                        <hrs-input data-code="menarche_age" disabled ></hrs-input><span style="margin-left: 3px;">岁</span>
                                </span>
                                <span style="width: 148px;display: flex;flex-direction: column;margin-left: 4px;" class="menarche_age">
                                    <span style="height: 29px;width:143px;display: flex;border-bottom:1px solid black;margin-bottom: 5px;padding-left: 4px;">
                                        <hrs-input data-code="lower_menstrual_days"  disablde></hrs-input>&nbsp;~&nbsp;<hrs-input  data-code="upper_menstrual_days"  disabled></hrs-input><span style="margin-left: 3px;">天</span>
                                    </span>
                                    <span style="height: 24px;width:143px;display: flex;padding-left: 4px;">
                                        <hrs-input data-code="lower_menstrual_between"  disabled></hrs-input>&nbsp;~&nbsp;<hrs-input  data-code="upper_menstrual_between" disablde></hrs-input><span style="margin-left: 3px;">天</span>
                                    </span>
                                </span>
                                <span  style="display: flex;flex-wrap: wrap;align-items: center;">
                                    <hrs-input data-code="menopausal_age" disabled"></hrs-input>
                                    <hrs-input data-code="menopausal_age_unit" disabled></hrs-input>
                                </span>
                              </div>`
        }
        else if (this._value[this.#columnTitle.月经史不详]) {
            this.innerHTML = `<div>月经史不详</div>`;
        } else {
            this.innerHTML = `<div style="display:flex;">
                                <span class="age menarche_age" style="display: flex;align-items: center;">
                                        ${(() => {
                    let text = "";
                    if (this._value[this.#columnTitle.月经不详] == "不详") {
                        text = `<zl-singleoptionflat data-code="menarche_unknown" disabled></zl-singleoptionflat>`;
                    } else {
                        text = `<hrs-input data-code="menarche_age" disabled ></hrs-input><span style="margin-left: 3px;">岁</span>`;
                    }
                    return text;
                })()}
                                </span>
                                <span style="width: 148px;display: flex;flex-direction: column;margin-left: 4px;" class="menarche_age">
                                    <span style="height: 29px;width:143px;display: flex;border-bottom:1px solid black;margin-bottom: 5px;padding-left: 4px;">
                                        <hrs-input data-code="lower_menstrual_days"  disablde></hrs-input>&nbsp;~&nbsp;<hrs-input  data-code="upper_menstrual_days"  disabled></hrs-input><span style="margin-left: 3px;">天</span>
                                    </span>
                                    <span style="height: 24px;width:143px;display: flex;padding-left: 4px;">
                                        <hrs-input data-code="lower_menstrual_between"  disabled></hrs-input>&nbsp;~&nbsp;<hrs-input  data-code="upper_menstrual_between" disablde></hrs-input><span style="margin-left: 3px;">天</span>
                                    </span>
                                </span>
                                <span  style="display: flex;flex-wrap: wrap;align-items: center;">
                                     ${(() => {
                    let text = "";
                    if (this._value[this.#columnTitle.绝经不详] == "不详") {
                        text = `<zl-singleoptionflat data-code="menopausal_unknown"></zl-singleoptionflat>`;
                    } else if (this._value[this.#columnTitle.绝经不详] == "年龄") {
                        text = `<hrs-input data-code="menopausal_age" disabled"></hrs-input>
                                    <hrs-input data-code="menopausal_age_unit" disabled></hrs-input>`;
                    } else if (this._value[this.#columnTitle.绝经不详] == "日期") {
                        text = `<hrs-input data-code="menopausal_date" disabled></hrs-input>`;
                    }
                    return text;
                })()}
                                </span>
                              </div>`;
        }
    }
    _handleChange = (e) => {
        e.stopPropagation();
        this._SetText();
        this._SetValue();
        this.E_Change();
    }
    _handleValueChange = (e) => {
        e.stopPropagation();
        this._SetText();
        this._SetValue();
    }
    #BindEvent() {
        this.addEventListener("change", this._handleChange);
        this.addEventListener("valuechange", this._handleValueChange);
        const _that = this;
        if (this._henstrual_history_unknown) this._henstrual_history_unknown.onchange = function (e) {
            _that.#HenstrualHistoryUnkonwnChange(this.value);
        };
        if (this._menarche_unknown) this._menarche_unknown.onchange = function (e) {
            if (!this.value) this.value = "不详";
            _that.#MenarcheUnkonwnChange(this.value, _that._henstrual_history_unknown.value);
            if (_that._henstrual_history_unknown.value) {
                _that._henstrual_history_unknown.value = null;
                _that.#MenopausalUnkonwnChange("年龄");
                _that._menopausal_unknown.value = "年龄";
            }
        };
        if (this._menopausal_unknown) this._menopausal_unknown.onchange = function (e) {
            if (!this.value) this.value = "不详";
            _that.#MenopausalUnkonwnChange(this.value);
            if (_that._henstrual_history_unknown.value) {
                _that._henstrual_history_unknown.value = null;
                _that.#MenarcheUnkonwnChange("年龄", true);
                _that._menarche_unknown.value = "年龄";
            }
        };
    }
    #MenarcheUnkonwnChange(value, isAll = false) {
        if (value == "不详") {
            this._menarche_age.setAttribute("disabled", "disabled");
            this._menarche_age.value = '';
            if (isAll) {
                this._lower_menstrual_days.setAttribute("disabled", "disabled");
                this._upper_menstrual_days.setAttribute("disabled", "disabled");
                this._lower_menstrual_between.setAttribute("disabled", "disabled");
                this._upper_menstrual_between.setAttribute("disabled", "disabled");
                this._lower_menstrual_days.value = '';
                this._upper_menstrual_days.value = '';
                this._lower_menstrual_between.value = '';
                this._upper_menstrual_between.value = '';
            }
        } else {
            this._menarche_age.removeAttribute("disabled");
            if (this._menarche_age.getAttribute("value")) this._menarche_age.value = this._menarche_age.getAttribute("value");
            if (isAll) {
                this._lower_menstrual_days.removeAttribute("disabled");
                this._upper_menstrual_days.removeAttribute("disabled");
                this._lower_menstrual_between.removeAttribute("disabled");
                this._upper_menstrual_between.removeAttribute("disabled");
                if (this._lower_menstrual_days.getAttribute("value")) this._lower_menstrual_days.value = this._lower_menstrual_days.getAttribute("value");
                if (this._upper_menstrual_days.getAttribute("value")) this._upper_menstrual_days.value = this._upper_menstrual_days.getAttribute("value");
                if (this._lower_menstrual_between.getAttribute("value")) this._lower_menstrual_between.value = this._lower_menstrual_between.getAttribute("value");
                if (this._upper_menstrual_between.getAttribute("value")) this._upper_menstrual_between.value = this._upper_menstrual_between.getAttribute("value");
            }
        }
    }
    #MenopausalUnkonwnChange(value) {
        if (value == "不详") {
            this._menopausal_age.setAttribute("disabled", "disabled");
            this._menopausal_date.setAttribute("disabled", "disabled");
            this._menopausal_age.value = '';
            this._menopausal_date.value = '';
        } else if (value == "年龄") {
            this._menopausal_age.removeAttribute("disabled");
            this._menopausal_date.setAttribute("disabled", "disabled");
            if (this._menopausal_age.getAttribute("value")) this._menopausal_age.value = this._menopausal_age.getAttribute("value");
            this._menopausal_date.value = '';
        } else if (value == "日期") {
            this._menopausal_age.setAttribute("disabled", "disabled");
            this._menopausal_date.removeAttribute("disabled");
            this._menopausal_age.value = '';
            if (this._menopausal_date.getAttribute("value")) this._menopausal_date.value = this._menopausal_date.getAttribute("value");
        }
    }
    #HenstrualHistoryUnkonwnChange(value) {
        if (value) {
            this.#MenarcheUnkonwnChange("不详", true);
            this._menarche_unknown.value = "";
            this.#MenopausalUnkonwnChange("不详");
            this._menopausal_unknown.value = "";
        } else {
            this.#MenarcheUnkonwnChange("年龄", true);
            this._menarche_unknown.value = "年龄";
            this.#MenopausalUnkonwnChange("年龄");
            this._menopausal_unknown.value = "年龄";
        }
    }
    CheckValue(curData) {
        let checkResult = true;
        let isRequired = this.getAttribute("required") == "required";
        if (isRequired && !this._value) {
            checkResult = false;
            this.F_Prompt(this, `输入项“${this.getAttribute("data-showname")}”请设置值！`);
        }
        return checkResult;
    }
    static { customElements.define('hrs-menstrualhistory', HrsMenstrualHistory); }
}
class HrsMultilineText extends ZLElement {
    constructor() {
        super();
    }
    disconnectedCallback() {
        this.#ready = false;
    }
    connectedCallback() {
        if (this.#ready) return;
        this.#ready = true;
        this.#f_initDom();
    }
    #value;//当文档未加载完成时，先将值存储到这里，用于取值时返回
    #ready = false;
    #isDisabled = false;//是否禁用
    #isTriggerValueChange = true;
    #f_initDom() {
        this.innerHTML = "";
        this.#isDisabled = this.hasAttribute("disabled");
        if (!this.#isDisabled) {
            this.textarea = document.createElement("textarea"); // 创建textarea标签
            for (let i = 0; i < this.attributes.length; i++) {
                let attr = this.attributes[i];
                if (attr.name == "data-regexper" || attr.name == "disabled" || attr.name == "value") continue;
                this.#SetAttribute(attr.name, attr.value);
            }
            if (this.getAttribute("data-regexper") && !this.textarea.disabled) this.#f_boundFuncOnBlur(this.#f_regexper_blur);
            this.textarea.addEventListener("change", (e) => {
                e.stopPropagation();
                this.#value = this.textarea.value;
                this.textarea.innerHTML = this.#value.replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\r?\n/g, "<br>");
                this.E_Change();
            });
        } else {
            let rows = this.getAttribute("rows");
            if (rows) {
                this.textarea = document.createElement("textarea"); // 创建textarea标签
                this.textarea.rows = rows;
                this.textarea.disabled = true;
            } else {
                this.textarea = document.createElement("div"); // 只读状态创建div标签;
            }
            this.textarea.classList.add("td-word");//支持多行文本的自动高度
        }
        this.appendChild(this.textarea);
        if (this.#value) {
            this.#SetValue(this.#value);
        }
        else if (this.getAttribute("value") != null) {
            this.#SetValue(this.getAttribute("value"));
        }
    }
    #f_disabled(val) {
        this.#f_initDom();
    }
    #f_boundFuncOnBlur(func) {
        this.textarea.addEventListener("change", func);
    }
    #f_regexper_blur(e) {
        let value = this.getAttribute("data-regexper");
        let val = this.#value;
        if (val !== "" && value !== "") {
            let regexp = new RegExp(value);
            if (!regexp.test(val)) {
                this.setAttribute("pattern", value);
                let prompt = this.getAttribute("data-regexper-prompt");
                if (!prompt) prompt = "输入内容不符合要求(通用输入框)!";
                this.setCustomValidity(prompt);
                this.textarea.title = prompt;
                if (this.getAttribute("data-holdfocus")) this.textarea.focus();
            } else {
                this.setCustomValidity("");
                this.textarea.title = "";
                this.removeAttribute("pattern");
            }
        } else if (value) {
            this.setCustomValidity("");
            this.textarea.title = "";
            this.removeAttribute("pattern");
        }
    }
    set value(val) {
        if ((this.#value ?? null) === (val ?? null)) return;
        this.#SetValue(val);
    }
    get value() {
        return this.#value ?? null;
    }
    static get observedAttributes() {
        return ['value', 'data-holdfocus', 'disabled', 'placeholder', 'rows', 'maxlength'];
    }
    attributeChangedCallback(name, oldValue, newValue) {
        if (!this.#ready || oldValue === newValue) return;
        this.#SetAttribute(name, newValue);
    }
    #SetAttribute(name, newValue) {
        switch (name) {
            case "value": {
                this.#SetValue(newValue);
                break;
            }
            case "disabled": {
                this.#f_disabled(newValue)
                break;
            }
            case "rows": {
                if (newValue) this.textarea.rows = newValue;
                break;
            }
            case "placeholder": {
                if (newValue) this.textarea.placeholder = newValue;
                break;
            }
            case "maxlength": {
                if (newValue) this.textarea.maxLength = newValue;
                break;
            }
        }
    }
    #SetValue(val) {
        val = val ?? "";
        this.#value = val;
        if (!this.#ready) return; //文档未加载完成时，先存储值
        let rows = this.getAttribute("rows");
        if ((this.textarea.value ?? "") !== val && (!this.#isDisabled || rows)) {
            this.textarea.value = val;
            this.textarea.innerHTML = val.replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\r?\n/g, "<br>");
        } else if (this.#isDisabled && !rows) {
            let innerHTML = val.replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\r?\n/g, "<br>");
            if (this.textarea.innerHTML != innerHTML) {
                this.textarea.innerHTML = innerHTML;
            }
        }
        this.E_CustomerEvent("valuechange");
    }
    focus() {
        $(this).find('textarea').focus();
    }
    blur() {
        $(this).find('textarea').blur();
    }
    CheckValue(curData) {
        let checkResult = true;
        let isRequired = this.getAttribute("required") == "required";
        if (isRequired && !this.#value) {
            checkResult = false;
            this.F_Prompt(this.textarea, `输入项“${this.getAttribute("data-showname")}”请设置值！`);
        }
        return checkResult;
    }
    static { customElements.define('hrs-multilinetext', HrsMultilineText); }
}
class HrsRatio extends ZLElement {
    constructor() {
        super();
    }
    disconnectedCallback() {
        this.#ready = false;
    }
    connectedCallback() {
        if (this.#ready) return;
        this.#ready = true;
        this.#f_initDom();
    }
    #value;//当文档未加载完成时，先将值存储到这里，用于取值时返回
    #ready = false;
    #isDisabled = false;//是否禁用
    #f_initDom() {
        this.innerHTML = "";
        this.#isDisabled = this.hasAttribute("disabled");
        if (!this.#isDisabled) {
            this.innerHTML = `<div><input type="number" /><span></span></div>`;
            this.ratio = this.querySelector("input"); // 创建ratio标签
            this.unit = this.querySelector("span"); // 创建单位标签
            this.#SetValueUnit(); // 设置单位
            let skipProp = ["disabled", "value"];
            for (let i = 0; i < this.attributes.length; i++) {
                let attr = this.attributes[i];
                if (skipProp.includes(attr.name)) continue;
                this.#SetAttribute(attr.name, attr.value);
            }
            this.ratio.addEventListener("change", (e) => {
                e.stopPropagation();
                this.#value = this.ratio.value;
                this.E_Change();
            });
            this.ratio.addEventListener("change", () => {
                let val = this.ratio.value;
                if (val) {
                    let precision = this.getAttribute("data-precision");
                    if (precision) {
                        val = Number(val.replace(/[^\d.-]/g, "")).toFixed(precision);
                        this.ratio.value = val;
                        this.#value = val; // 更新#value
                    }
                    let max = this.getAttribute("max");
                    let min = this.getAttribute("min");
                    if (max && val > Number(max)) {
                        val = max;
                        this.ratio.value = val;
                        this.#value = val; // 更新#value
                    } else if (min && val < Number(min)) {
                        val = min;
                        this.ratio.value = val;
                        this.#value = val; // 更新#value
                    }
                    if (!this.#f_regexper_blur()) {
                        this.F_Prompt(this.ratio, this.ratio.title);
                    }
                }
            });
        } else {
            this.ratio = document.createElement("div"); // 只读状态创建div标签;
            this.ratio.classList.add("td-word");//支持多行文本的自动高度
            this.appendChild(this.ratio);
        }
        if (this.#value) {
            this.#SetValue(this.value);
        }
        else if (this.getAttribute("value") != null) {
            this.#SetValue(this.getAttribute("value"));
        }
    }
    #f_disabled(val) {
        this.#f_initDom();
    }
    #f_regexper_blur(e) {
        let value = this.getAttribute("data-regexper");
        let val = this.#value;
        if (val && value) {
            let regexp = new RegExp(value);
            if (!regexp.test(val)) {
                this.setAttribute("pattern", value);
                let prompt = this.getAttribute("data-regexper-prompt");
                if (!prompt) prompt = "输入内容不符合要求!";
                this.ratio.setCustomValidity(prompt);
                this.ratio.title = prompt;
                if (this.getAttribute("data-holdfocus")) this.ratio.focus();
                return false;
            } else {
                this.ratio.setCustomValidity("");
                this.ratio.title = "";
                this.removeAttribute("pattern");
                return true;
            }
        } else if (value) {
            this.ratio.setCustomValidity("");
            this.ratio.title = "";
            this.removeAttribute("pattern");
            return true;
        }
        return true;
    }
    set value(val) {
        if ((this.#value ?? null) === (val ?? null)) return;
        this.#SetValue(val);
    }
    get value() {
        let value = this.#value;
        let type = this.getAttribute("data-ratiotype");
        if (value) {
            value = parseFloat(value);
            if (type == "百分比") value = (value / 100);
            else if (type == "千分比") value = (value / 1000);
        }
        return value ?? null;
    }
    static get observedAttributes() {
        return ['value', 'max', 'disabled', 'placeholder', 'min', 'data-regexper'];
    }
    attributeChangedCallback(name, oldValue, newValue) {
        if (!this.#ready || oldValue === newValue) return;
        this.#SetAttribute(name, newValue);
    }
    #SetAttribute(name, newValue) {
        switch (name) {
            case "value": {
                this.#SetValue(newValue);
                break;
            }
            case "disabled": {
                this.#f_disabled(newValue)
                break;
            }
            case "placeholder": {
                if (newValue) this.ratio.placeholder = newValue;
                break;
            }
            case "max": {
                if (newValue) this.ratio.max = newValue;
                break;
            }
            case "min": {
                if (newValue) this.ratio.min = newValue;
                break;
            }
            case "data-regexper": {
                if (newValue) {
                    this.ratio.setAttribute("pattern", newValue);
                } else {
                    this.ratio.removeAttribute("pattern");
                }
                break;
            }
        }
    }
    #SetValue(val) {
        val = val ?? "";
        let type = this.getAttribute("data-ratiotype");
        let unit = "%";
        if (val) {
            val = parseFloat(val);
            if (type == "百分比") { val = (val * 100); }
            else if (type == "千分比") {
                val = (val * 1000);
                unit = "‰";
            }
            let precision = this.getAttribute("data-precision");
            if (precision) {
                val = Number(val.toString().replace(/[^\d.-]/g, "")).toFixed(precision);
            }
        }
        this.#value = val;
        if (!this.#ready) return; //文档未加载完成时，先存储值
        if ((this.ratio.value ?? "") !== val && !this.#isDisabled) {
            this.ratio.value = val;
            this.unit.innerHTML = "%";
        } else if (this.#isDisabled) {
            this.ratio.innerHTML = val + unit;
        }
        this.E_CustomerEvent("valuechange");
    }
    #SetValueUnit() {
        let type = this.getAttribute("data-ratiotype");
        if (type == "百分比") {
            this.unit.innerHTML = "%";
        } else if (type == "千分比") {
            this.unit.innerHTML = "‰";
        }
    }
    focus() {
        $(this.ratio).focus();
    }
    blur() {
        $(this.ratio).blur();
    }
    CheckValue(curData) {
        let checkResult = true;
        let isRequired = this.getAttribute("required") == "required";
        if (isRequired && !this.#value) {
            checkResult = false;
            this.F_Prompt(this.ratio, `输入项“${this.getAttribute("data-showname")}”请设置值！`);
        }
        if (checkResult) {
            if (!this.#f_regexper_blur()) {
                checkResult = false;
                this.F_Prompt(this.ratio, this.ratio.title);
            }
        }
        return checkResult;
    }
    static { customElements.define('hrs-ratio', HrsRatio); }
}
class HrsSVG extends ZLElement {
    constructor() {
        super();
    }
    disconnectedCallback() {
        this.#ready = false;
    }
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
            this.#uploadFileInput = this.querySelector("input[type=file]");
            this.#uploadFileInput.addEventListener("change", this.#SelectFile.bind(this)); //this是指当前自定义组件对象
            this.#uploadFilePreview = this.querySelector(".file-container");
            const clearButton = this.querySelector("span.file-clear");
            clearButton.addEventListener("click", this.#ClearFileContent.bind(this)); //this是指当前自定义组件对象
            this.#uploadFileSelect = this.querySelector("span.file-select");
            this.#uploadFileSelect.addEventListener("click", this.#SelectFileByIcon.bind(this)); // this是指当前自定义组件对象
            for (let i = 0; i < this.attributes.length; i++) {
                let attr = this.attributes[i];
                if (attr.name == "value" || attr.name == "disabled") continue;
                this.#SetAttribute(attr.name, attr.value);
            }
        } else {
            this.innerHTML = `<div class="file-container"></div>`;
            this.#uploadFilePreview = this.querySelector(".file-container");
        }
        if (this.#value) {
            this.#f_value(this.#value);
        }
        else if (this.getAttribute("value") != null) {
            this.#f_value(this.getAttribute("value"));
        }
    }
    focus() {
    }
    blur() {
    }
    #ClearFileContent(event) {
        this.#ClearContent();
        this.#uploadFileInput.value = "";
        this.#value = "";
        this.E_Change();
    }
    #ClearContent() {
        this.#uploadFilePreview.innerHTML = "";
        this.querySelector("span.file-clear")?.setAttribute("disabled", "");
    }
    #SelectFile(event) {
        const files = event.target.files;
        if (files.length > 0) {
            this.#ClearContent();
            this.querySelector("span.file-clear").removeAttribute("disabled");
            const file = files[0];
            const reader = new FileReader();
            reader.addEventListener("load", (evt) => {
                const result = evt.target.result;
                const svgCode = result;
                this.#value = svgCode; // 将 SVG 文件内容转换为 base64 编码
                this.#CreateSVGElement(svgCode);
                this.E_Change();
            });
            reader.readAsText(file); // 读取 SVG 文件内容为文本
        }
    }
    #CreateSVGElement(svgCode) {
        try {
            const parser = new DOMParser();
            const svgDoc = parser.parseFromString(svgCode, "image/svg+xml");
            const svgElement = svgDoc.documentElement;
            if (svgElement.getElementsByTagName("parsererror").length > 0) {
                svgElement = svgElement.getElementsByTagName("parsererror")[0];
            }
            this.#uploadFilePreview.appendChild(svgElement);
        } catch (e) {
            console.warn("SVG文件解析失败", e);
            console.warn("SVG文件内容", svgCode);
        };
    }
    #SelectFileByIcon(event) {
        parent.layer.open({
            title: "图标选择",
            btn: ["确定", "取消"],
            area: ['600px', '450px'],//宽高
            type: 2,
            content: "/HrsLabelPage/zlIcon/IconSelect.html",
            success: (layero, index) => {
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
            }
        });
    }
    get value() {
        return this.#value ?? null;
    }
    set value(val) {
        if ((this.#value ?? null) === (val ?? null)) return;
        this.#f_value(val);
    }
    #f_value(val) {
        this.#value = val;
        if (!this.#ready) return;//可编辑表格在设置值时，元素还未初始化完成，不执行后续代码
        this.#ClearContent();
        if (val) {
            if (!this.#isDisabled) this.querySelector("span.file-clear").removeAttribute("disabled");
            this.#CreateSVGElement(val);
        }
        this.E_CustomerEvent("valuechange");
    }
    #f_disabled(value) {
        this.#f_initDom();
    }
    static get observedAttributes() {
        return ["value", "disabled", "required", "placeholder"];
    }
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
    #f_required(value) {
        this.#uploadFilePreview.required = value == "required";
    }
    #f_placeholder(value) {
        this.#uploadFilePreview.setAttribute("placeholder", value ?? "");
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
    static { customElements.define('hrs-svg', HrsSVG); }
}
class HrsSelectCode extends ZLElement {
    constructor() {
        super();
        this.#labelGuid = guid();
    }
    get depend() {
        return ["devexpress"];
    }
    #labelGuid;
    #optionStyle;
    #ready = false;
    #firstShow = false;
    #dontBlur = false;
    #dontSelectionChanged = false;
    #dontValueChange = false;
    #inputInterval;
    #lastInputTime;
    #lastInputValue;
    #lastSearchText;
    #lastHeight;
    #value;
    #text;
    #optionValue = [];//选项值域明细
    #columns = [{ dataField: "code", caption: "编码" }, { dataField: "name", caption: "名称" }];
    #dataSource = [];//Dx数据源：自行实现的过滤后的数据
    #isShowCode = true;
    disconnectedCallback() {
        this.#ready = false;
        if (this.dxTable) {
            if (window.DevExpress && DevExpress.ui.dxDataGrid.getInstance(this.dxTable)) {
                if (document.childElementCount > 0) $(this.dxTable).dxDataGrid("instance").dispose();
            }
            $(document).off("mousedown." + this.#labelGuid);
        }
    }
    connectedCallback() {
        if (!this.#ready) {
            if (this.input) {
                this.#ready = true;
                return;
            }
            if (this.getAttribute("data-show-code")?.toLowerCase() == "false") {
                this.#isShowCode = false;
                this.#columns = [{ dataField: "name", caption: "名称" }];
            }
            this.classList.add("hrs-select");
            this.#ResetElement(true);
        }
    }
    #ResetElement(init, skipOption) {
        this.#optionStyle = this.getAttribute("data-option-style");
        if (this.#optionStyle == null) {
            this.setAttribute("data-option-style", "下拉选择");//为了样式
            this.#optionStyle = "下拉选择";
        }
        if (!skipOption) {
            let optionValue = this.getAttribute("data-option-code-list");
            this.#SetOptionValue(optionValue);
        }
        if (this.dxTable && window.DevExpress && DevExpress.ui.dxDataGrid.getInstance(this.dxTable)) {
            $(this.dxTable).dxDataGrid("instance").dispose();
        }
        this.innerHTML = "";
        this.input = undefined;
        this.btnPopup = undefined;
        this.btnClear = undefined;
        this.dxTable = undefined;
        this.valueContent = undefined;
        if (this.#optionStyle == "下拉选择") {
            this.#ResetElementDropDown();
        } else if (this.#optionStyle == "平铺选择") {
            this.#ResetElementFlat();
        }
        this.#ready = true;
        if (init) {
            if (this.hasAttribute("value") && this.getAttribute("value") != "") {//只有属性名与值为""一样
                this.#value = this.getAttribute("value");
            }
            if (this.hasAttribute("text") && this.getAttribute("text") != "") {
                this.#text = this.getAttribute("text");
            }
        } else {
        }
        for (let i = 0; i < this.attributes.length; i++) {
            let attr = this.attributes[i];
            if (!["value", "text", "disabled", "data-option-style", "multiple", "data-option-code-list"].includes(attr.name)) {
                this.#SetAttribute(attr.name, attr.value);
            }
        }
        let tempText = this.#text;
        if (this.#value || this.#value === 0 || this.#value === "0") {
            let value = this.#value;
            this.#value = null;
            this.value = value;//执行时会触发对this.#value赋值
        }
        if (tempText) this.#text = tempText;//重置赋值时强制保留原显示文本，可能值域被切换了
        if (this.#text || this.#text === 0 || this.#text === "0") {
            let text = this.#text;
            this.#text = null;
            this.text = text;//执行时会触发对this.#text赋值
        }
    }
    #ResetElementFlat() {
        let disabled = this.hasAttribute("disabled");
        let isVertical = this.hasAttribute("data-option-vertical") && this.getAttribute("data-option-vertical").toString().toLowerCase() == "true";
        let multiple = !(!this.hasAttribute("multiple") || this.getAttribute("multiple").toString().toLowerCase() == "false");
        if (!this.#optionValue) this.#SetOptionValue(this.getAttribute("data-option-code-list"));
        let html = "";
        if (this.#optionValue) {
            for (let i = 0; i < this.#optionValue.length; i++) {
                html += `<label><input type="${multiple ? "checkbox" : "radio"}" name="op_${this.#labelGuid}" id="op_${this.#optionValue[i].code}"
                            value="${this.#optionValue[i].code}" ${disabled ? 'disabled="disablde"' : ''}>${this.#optionValue[i].name ?? ""}</label>`;
            };
        } else {
            html += `<label><input type="${multiple ? "checkbox" : "radio"}" name="op_${this.#labelGuid}" ${disabled ? 'disabled="disablde"' : ''}></label>`;
        }
        this.innerHTML = html;
        if (isVertical) this.classList.add("hrs-select-vertical");//垂直排列
        if (!disabled) {
            let inputs = this.querySelectorAll("input");
            this.input = inputs[0];//记录第一个
            inputs.forEach(input => {
                $(input).on("click", (e) => {
                    if (e.target.type == "radio" && e.target.value == this.#value) {
                        e.target.checked = false;
                    }
                    let arrValue = [];
                    let inputsChecked = this.querySelectorAll("input:checked");
                    inputsChecked.forEach(i => { arrValue.push(i.value); });
                    this.#dontValueChange = true;
                    this.value = arrValue.join(",");
                    this.#dontValueChange = false;
                    e.stopPropagation();
                    this.E_Change();
                });
                $(input).on("change", (e) => { e.stopPropagation(); }); //阻止事件冒泡，避免触发当前元素的change事件
            });
        }
    }
    #ResetElementDropDown() {
        let disabled = this.hasAttribute("disabled");
        if (disabled) {
            this.innerHTML = `<div></div>`;
            this.input = this.querySelector("div");
        } else {
            this.innerHTML = `<div class="dx-table-base"></div>
                                <div class="value-content"></div>
                                <input type="text" placeholder="">
                                <div class="btn-clear"></div>
                                <div class="btn-popup"></div>`;
            this.input = this.querySelector("input[type='text']");
            this.btnPopup = this.querySelector(".btn-popup");
            this.btnClear = this.querySelector(".btn-clear");
            this.dxTable = this.querySelector(".dx-table-base");
            this.valueContent = this.querySelector(".value-content");
            $(document).on("mousedown." + this.#labelGuid, this.#MouseDownEvent.bind(this));
            $(this.input).on("change", (e) => { e.stopPropagation(); });
            $(this.dxTable).on("change", (e) => { e.stopPropagation(); });
            $(this.dxTable).on("valuechange", (e) => { e.stopPropagation(); });
            $(this).on("valuechange", (e) => {
                if (e.target != e.currentTarget) {
                    e.stopImmediatePropagation();
                }
            });
            $(this.btnClear).on("click", (e) => {
                if (!this.valueContent.innerHTML) return;
                this.input.value = "";
                this.#dontValueChange = true;
                this.value = "";
                this.text = "";
                this.#dontValueChange = false;
                this.E_Change();
                this.input.focus();
                this.input.placeholder = this.getAttribute("placeholder") ?? " ";
                if (!$(this.dxTable).is(":hidden")) {
                    this.#RefrehDropDownbyInput();
                }
            });
            $(this.input).on("blur", (e) => {
                if (this.input.type != "text") return;
                if (this.#dontBlur) {
                    this.#dontBlur = false;
                    return;
                }
                clearInterval(this.#inputInterval);
            });
            $(this.input).on("focus", (e) => {
                if (this.input.type != "text") return;
                this.#inputInterval = setInterval(() => {
                    if (this.#lastInputTime && new Date() - this.#lastInputTime > 300) {
                        if (!this.#lastInputValue || this.input.value.trim() != this.#lastInputValue.trim()) {
                            this.#lastInputTime = undefined;
                            this.#lastInputValue = this.input.value;
                            if (!(this.input.value == "" && $(this.dxTable).is(":hidden"))) {
                                this.#RefrehDropDownbyInput();
                            }
                        }
                    } else {
                        this.#lastInputValue = undefined;
                    }
                }, 10);
            });
            $(this.input).on("input", (e) => {
                this.#lastInputTime = new Date();
            });
            $(this.input).on("keydown", (e) => {
                if (this.input.type != "text" || !this.dxTable) return;
                if ($(this.dxTable).is(":hidden")) {
                    if (e.keyCode == 13 || e.keyCode == 9) {
                        if (!e.target.value && this.hasAttribute("required")) {
                            e.preventDefault();
                            e.stopPropagation();
                        }
                    }
                    else if (e.keyCode == 32) {
                        this.btnPopup.click();
                        e.preventDefault();
                        e.stopPropagation();
                    }
                }
                else {
                    if (e.keyCode == 27) {
                        this.dxTable.style.display = "none";
                        e.preventDefault();
                        e.stopPropagation();
                    }
                    else if (e.keyCode == 32) {
                        let multiple = !(!this.hasAttribute("multiple") || this.getAttribute("multiple").toString().toLowerCase() == "false");
                        if (multiple) {
                            this.#SelectPendingRow(true);
                        } else {
                            this.dxTable.style.display = "none";
                        }
                        e.preventDefault();
                        e.stopPropagation();
                    }
                    else if (e.keyCode == 38) {
                        this.#MovePendingSelectRow(-1);
                        e.preventDefault();
                        e.stopPropagation();
                    }
                    else if (e.keyCode == 40) {
                        this.#MovePendingSelectRow(1);
                        e.preventDefault();
                        e.stopPropagation();
                    }
                    else if (e.keyCode == 13) {
                        this.#SelectPendingRow(false);
                        this.dxTable.style.display = "none";
                        e.preventDefault();
                        e.stopPropagation();
                    }
                }
            });
            $(this.input).on("click", (e) => {
                if (this.input.type != "text") return;
                if (this.dxTable && this.dxTable.style.display == "block") {
                    this.dxTable.style.display = "none";
                } else {
                    if (this.input.selectionEnd == this.input.selectionStart) {
                        this.btnPopup.click();
                        e.stopPropagation();
                    }
                }
            });
            $(this.valueContent).on("click", (e) => {
                if (this.input.type != "text") return;
                if (this.dxTable && this.dxTable.style.display == "block") {
                    this.dxTable.style.display = "none";
                } else {
                    if (this.input.selectionEnd == this.input.selectionStart) {
                        this.btnPopup.click();
                        e.stopPropagation();
                    }
                }
            });
            $(this.btnPopup).on("click", (e) => {
                if (this.dxTable && this.dxTable.style.display == "block") {
                    this.dxTable.style.display = "none";
                    this.input.focus();
                    return;
                }
                this.#RefrehDropDownbyInput();
            });
        }
    }
    #RowSelect(rowIndex) {
        if (!this.dxTable) return;
        let dxTable = $(this.dxTable).dxDataGrid("instance");
        let rowKey = dxTable.getKeyByRowIndex(rowIndex);
        let checked = dxTable.getSelectedRowKeys().includes(rowKey);
        if (!checked) {
            dxTable.selectRows([rowKey], true);
        } else {
            dxTable.deselectRows([rowKey]);
        }
    }
    #MouseDownEvent(e) {
        if (!this.dxTable) return;
        if (!this.contains(e.target)) {
            if (this.dxTable.style.display == "block") this.dxTable.style.display = "none";
            this.input.value = "";//清空输入框
        }
        if (this.contains(e.target) && e.target != this.input) {
            this.#dontBlur = true;
        }
        if (this.dxTable.contains(e.target)) {
            setTimeout(() => { this.input.focus(); }, 10);//异步才能有效定位
        }
    }
    #RefrehDropDownbyInput() {
        if (this.#optionStyle != "下拉选择") return;
        let inputText = this.input.value.trim();//中文输入时可能有临时空格
        let searchText;
        const inputMinLength = 1;//指定输入文本最小长度
        if (inputText == "" || inputText == (this.#text ?? "") || inputText.length < inputMinLength) {
            searchText = "";
        } else {
            searchText = inputText;
        }
        this.dxTable.classList.add("dx-table-base");
        let { popupLeft, popupTop, popupWidth, popupHeight } = {};
        let firstShow = false;
        if ($(this.dxTable).is(":hidden")) {
            $(this.dxTable).find(".dx-pending-row").removeClass("dx-pending-row");
            ({ popupWidth, popupHeight } = this.#GetPopupWindowRect());
            popupHeight = this.#lastHeight ? this.#lastHeight : popupHeight;
            $(this.dxTable).css({ left: 0, top: 0, width: popupWidth, height: popupHeight, display: "block", opacity: 0 });
            firstShow = true;
        }
        if (!DevExpress.ui.dxDataGrid.getInstance(this.dxTable)) {
            let option = this.#GetDxTableInitOption();
            $(this.dxTable).dxDataGrid(option);
            firstShow = true;
        }
        let dxTable = $(this.dxTable).dxDataGrid("instance");
        const selectedKeys = dxTable.getSelectedRowKeys();
        this.#dataSource.sort((a, b) => {
            const aSelected = selectedKeys.includes(a.resource_detail_id) ? 1 : 0;
            const bSelected = selectedKeys.includes(b.resource_detail_id) ? 1 : 0;
            return bSelected - aSelected; // 已选的排在前面
        });
        if (searchText != this.#lastSearchText) {
            dxTable.searchByText(searchText);
            this.#lastSearchText = searchText;
        }
        setTimeout(() => {
            $(this.dxTable).css({ display: "block" });//延迟后可能被其他事件隐藏了
            ({ popupLeft, popupTop, popupWidth, popupHeight } = this.#GetPopupWindowRect());
            if (firstShow) this.#firstShow = true;//最后显示时才设置
            $(this.dxTable).css({ left: popupLeft, top: popupTop, width: popupWidth, height: popupHeight, display: "block", opacity: 1 });
            dxTable.refresh();
            this.#lastHeight = popupHeight;
        }, 100);
    }
    #GetDxTableInitOption() {
        let multiple = !(!this.hasAttribute("multiple") || this.getAttribute("multiple").toString().toLowerCase() == "false");
        let option = {
            keyExpr: "code",
            dataSource: this.#dataSource,
            columns: this.#columns,
            selection: {
                mode: multiple ? 'multiple' : 'single',
                showCheckBoxesMode: 'always'
            },
            showRowLines: false,//是否显示表格行线
            showColumnLines: true,//是否显示表格列线
            showColumnHeaders: this.#isShowCode,//是否显示列头
            searchPanel: {
                visible: false,
                searchVisibleColumnsOnly: true,//仅搜索可见列的内容
                placeholder: "搜索",
            },
            filterRow: {
                visible: false,
                applyFilter: 'auto',
                showOperationChooser: false,
            },
            sorting: {
                ascendingText: '排序升序',
                clearText: '清除排序',
                descendingText: '排序降序',
                mode: 'multiple'
            },
            allowColumnReordering: true,//列拖动
            allowColumnResizing: true,//列调整宽度 --- 必须 列自动宽度 生效
            columnAutoWidth: true,//列自动宽度
            columnMinWidth: 50,//列最小宽度
            wordWrapEnabled: false,//允许列头换行
            scrolling: {
                mode: this.#dataSource.length > 200 ? 'virtual' : 'standard',
                preloadEnabled: true,
                rowRenderingMode: this.#dataSource.length > 200 ? 'virtual' : 'standard'
            },
            paging: {
                enabled: false
            },
            noDataText: "",//无数据提示文本
            rowAlternationEnabled: false,//渐变行
            hoverStateEnabled: true,
            showBorders: true,//显示表格边框
            editing: {
                confirmDelete: false
            }
        }
        option.dataRowTemplate = ($dxRowContainer, dxData) => {
            let { columns, data } = dxData;
            let html = "<tr class='dx-row'>";
            for (let i = 0; i < columns.length; i++) {
                if (columns[i].type == "selection") {
                    html += `<td style='text-align: center; vertical-align: middle; line-height: 0;'><input type='checkbox' ${dxData.isSelected ? "checked" : ""} class='dx-row-select' style='width: 16px;height: 16px; pointer-events: none;'></td>`;
                    columns[i].width = 32;
                } else {
                    let value = data[columns[i].dataField] ?? "";
                    let cellHtml = `<hrs-input type="text" id="${guid()}" value="${value}" disabled></hrs-input>`;
                    html += "<td>" + cellHtml + "</td>";
                }
            }
            html += "</tr>";
            $dxRowContainer.html(html);
        };
        option.onSelectionChanged = (e) => {
            e.currentDeselectedRowKeys.forEach((key) => {
                let rowIndex = e.component.getRowIndexByKey(key);
                if (rowIndex > -1) {
                    let $row = e.component.getRowElement(rowIndex);
                    $row.find(".dx-row-select").prop("checked", false);
                }
            });
            e.currentSelectedRowKeys.forEach((key) => {
                let rowIndex = e.component.getRowIndexByKey(key);
                if (rowIndex > -1) {
                    let $row = e.component.getRowElement(rowIndex);
                    $row.find(".dx-row-select").prop("checked", true);
                }
            });
            $(this.dxTable).find(".dx-pending-row").removeClass("dx-pending-row");
            if (this.#dontSelectionChanged) return;
            this.#dontValueChange = true;
            this.value = e.selectedRowKeys.join(",");
            this.#dontValueChange = false;
            if (!multiple) {
                this.dxTable.style.display = "none";
            }
            this.input.value = "";
            if (this.#value) this.input.placeholder = " "; else this.input.placeholder = this.getAttribute("placeholder") ?? " ";
            this.input.focus();
            this.E_Change();
        };
        option.onRowClick = (e) => {
            if (multiple) this.#RowSelect(e.rowIndex);
        }
        option.onRowDblClick = (e) => {
            this.dxTable.style.display = "none";
            this.input.focus();
        };
        option.onContentReady = async (e) => {
            let keys = !this.#value ? [] : this.#value.split(",")
            if (!this.#ArraysEqual(e.component.getSelectedRowKeys(), keys)) {
                this.#dontSelectionChanged = true;//这里避免触发onSelectionChanged事件值改变
                e.component.clearSelection();
                await e.component.selectRows(keys, false);
                this.#dontSelectionChanged = false;
            }
            if (this.#firstShow) {
                this.#firstShow = false;
                if (keys.length > 0) {
                    e.component.navigateToRow(keys[0]);
                }
                this.#MovePendingSelectRow(1);
            }
            if (this.#optionStyle == "下拉选择") {
                this.input.focus();
            } else if (this.#optionStyle == "弹出选择") {
                e.component.focus();
            }
        };
        return option;
    }
    #GetPopupWindowRect(useParentRect) {
        let rect = this.getBoundingClientRect();
        let left = rect.left;
        let top = rect.top + rect.height;
        let windowHeight = document.body.clientHeight;
        if (window.frameElement != null && useParentRect) {
            let iframeRect = window.frameElement.getBoundingClientRect();
            top = iframeRect.top + top;
            left = iframeRect.left + left;
            windowHeight = window.parent.document.body.clientHeight;
        }
        const needHeightMin = 200;
        let needHeight;
        if (this.#optionValue.length == 0) {
            needHeight = (this.#columns.length > 1 ? 2 : 1) * 31;
        }
        else if (this.#dataSource.length == 0) {
            needHeight = (this.#columns.length > 1 ? 2 : 1) * 31;
        }
        else if (this.dxTable && DevExpress.ui.dxDataGrid.getInstance(this.dxTable) && !$(this.dxTable).is(":hidden")) {
            let headHeight = $(this.dxTable).find(".dx-datagrid-headers table").height() ?? 0;
            let bodyHeight = $(this.dxTable).find(".dx-datagrid-rowsview table").height() ?? 0;
            if (headHeight == 0 && bodyHeight == 0) {
                needHeight = 31;
            } else {
                needHeight = headHeight + (bodyHeight == 0 ? headHeight : bodyHeight) + 3;
            }
            let freeSpace = $(this.dxTable).find("tbody.dx-freespace-row");
            if (freeSpace.length > 0) needHeight -= freeSpace.height();
        }
        else {
            needHeight = (Math.max(this.#dataSource.length, 1) + (this.#columns.length > 1 ? 1 : 0)) * 31 + 3;
        }
        let popupWidth = rect.width;
        let popupHeight;
        if (windowHeight - top >= needHeight || windowHeight - top >= needHeightMin || windowHeight - top >= rect.top) {
            popupHeight = Math.min(windowHeight - top - 10, needHeight);
        } else {
            popupHeight = Math.min(rect.top - 10, needHeight);
            top = rect.top - popupHeight;
        }
        return { popupLeft: left, popupTop: top, popupWidth: popupWidth, popupHeight: popupHeight };
    }
    #RestoreInputText() {
        if (this.input.value != (this.#text ?? "")) {
            this.input.value = this.#text ?? "";
            if (this.input.clientWidth < this.input.scrollWidth) {
                this.input.selectionStart = 0;
                this.input.selectionEnd = 0;
            }
            this.#dataSource = [...this.#optionValue];
            if (this.dxTable) {
                this.dxTable.style.display = "none";
            }
        }
    }
    #ArraysEqual(arr1, arr2) {
        if (arr1.length != arr2.length) return false;
        let sortedArr1 = arr1.slice().sort();
        let sortedArr2 = arr2.slice().sort();
        if (sortedArr1.join(",") !== sortedArr2.join(",")) return false;
        return true;
    }
    #SelectPendingRow(switchSelStatus) {
        let $row = $(this.dxTable).find(".dx-pending-row");
        if ($row.length == 0) return;
        let multiple = !(!this.hasAttribute("multiple") || this.getAttribute("multiple").toString().toLowerCase() == "false");
        let dxTable = $(this.dxTable).dxDataGrid("instance");
        let rowIndex = $(this.dxTable).find(".dx-data-row").index($row);
        let key = dxTable.getKeyByRowIndex(rowIndex);
        if (multiple && switchSelStatus) {
            this.#RowSelect(rowIndex);
            $row.addClass("dx-pending-row");//继续保持待选状态
        } else {
            dxTable.selectRows([key], multiple);//多选时为追加选择
        }
    }
    async #MovePendingSelectRow(direction) {
        if (direction != 1 && direction != -1) return;
        if (!this.dxTable) return;
        if (!DevExpress.ui.dxDataGrid.getInstance(this.dxTable)) return;
        if ($(this.dxTable).is(":hidden")) return;
        let dxTable = $(this.dxTable).dxDataGrid("instance");
        let dataSource = dxTable.getDataSource();
        let filter = dxTable.getCombinedFilter();
        let sort = dataSource.sort();
        let data;
        await dataSource.store().load({ filter: filter, sort: sort }).then((dataResult) => {
            data = dataResult;
        });
        if (data.length == 0) return;
        let visibleRows = this.#GetVisibleRows();
        let baseRow = visibleRows.find(row => row.pendingRow);
        if (!baseRow) {
            baseRow = visibleRows.find(row => row.isSelected);
            if (!baseRow) {
                if (direction == 1) {
                    baseRow = visibleRows[0];
                }
                else if (direction == -1) {
                    baseRow = visibleRows[visibleRows.length - 1];
                }
            }
            dxTable.getRowElement(baseRow.rowIndex).addClass("dx-pending-row");
            await dxTable.navigateToRow(baseRow.key);
        }
        else {
            let dataIndex = baseRow.dataIndex;
            dataIndex = (direction == 1) ? dataIndex + 1 : dataIndex - 1;
            if (dataIndex >= 0 && dataIndex < data.length) {
                dxTable.getRowElement(baseRow.rowIndex).removeClass("dx-pending-row");
                if (dxTable.option().scrolling.mode == "virtual") {
                    await dxTable.navigateToRow(data[dataIndex].code);
                } else {
                    dxTable.navigateToRow(data[dataIndex].code);
                }
                let nextIndex = dxTable.getRowIndexByKey(data[dataIndex].code);
                dxTable.getRowElement(nextIndex).addClass("dx-pending-row");
            }
        }
    }
    #GetVisibleRows() {
        let dxTable = $(this.dxTable).dxDataGrid("instance");
        let scrollable = dxTable.getScrollable();//这个对象是不变的
        let scrollTop = scrollable.scrollTop();
        let clientHeight = scrollable.clientHeight();
        let rows = dxTable.getVisibleRows();
        let visibleRows = [];
        rows.forEach((row) => {
            let $row = dxTable.getRowElement(row.rowIndex);
            let rowTop = $row[0].offsetTop;
            let rowHeight = $row.height();
            if (rowTop + rowHeight > scrollTop && rowTop < scrollTop + clientHeight) {
                row.pendingRow = $row.hasClass("dx-pending-row");
                visibleRows.push(row);
            }
        });
        return visibleRows;
    }
    #SetOptionValue(val) {
        let newVal;
        if (!val) return false;
        if (Array.isArray(val)) {
            newVal = val;
        } else {
            newVal = decodeURIComponent(val);
            try {
                newVal = JSON.parse(newVal);
                if (!Array.isArray(newVal)) newVal = [];
            } catch (e) {
                let arrVal = newVal.split(",");
                newVal = [];
                arrVal.forEach(i => {
                    let arrItem = i.split("|");
                    if (arrItem.length == 2) {
                        newVal.push({ code: arrItem[0], name: arrItem[1] });
                    }
                });
            }
        }
        if (this.#optionValue && newVal.length == this.#optionValue.length && newVal.every((v, i) => v === this.#optionValue[i])) return false;
        this.#optionValue = newVal;
        this.#dataSource = [...this.#optionValue];
        return true;
    }
    option_value(val, loadData) {
        if (!this.#SetOptionValue(val)) return;
        if (!this.#ready) return;
        if (this.dxTable && DevExpress.ui.dxDataGrid.getInstance(this.dxTable)) {
            $(this.dxTable).dxDataGrid("instance").dispose();
        }
        if (!loadData) {
            if (this.#optionStyle == "平铺选择") {
                this.#ResetElement(false, true);
            }
            if (this.#value) {
                let tempValue = this.#value;
                this.#value = "";
                this.#dontValueChange = true;
                this.value = tempValue;
                this.#dontValueChange = false;
            }
        }
    }
    get text() {
        return this.#text;
    }
    set text(val) {
        if (this.#text === val) return;
        if (this.#value && !val) return; //有value值，传text进来时是错误的逻辑，不处理
        this.#text = val;
        if (!this.#ready) return;
        if (this.input) {
            if (this.input.tagName == "INPUT") {
                if (this.#optionStyle == "平铺选择") {
                } else {
                    this.#SetTextTab();
                }
            } else {
                this.input.innerText = val ?? "";
                this.input.title = val ?? "";
            }
        }
    }
    #SetTextTab() {
        const isMultiple = this.getAttribute("multiple")?.toLowerCase() == "true";
        this.valueContent.innerHTML = "";
        if (this.#text) {
            this.#text.split(",").forEach(m => {
                let tag = document.createElement("div");
                tag.innerHTML = m;
                tag.classList.add("tag-text");
                this.valueContent.appendChild(tag);
                this.valueContent.classList.add("have-value");
            });
        } else {
            this.valueContent.classList.remove("have-value");
        }
    }
    get value() {
        return this.#value ?? null;
    }
    set value(val) {
        if ((this.#value ?? null) === (val ?? null)) return; //相同或赋无效值都不处理
        this.#value = val;
        if (!this.#ready) return;
        if (!this.#value) {
            if (this.#optionStyle == "平铺选择") {
                let inputs = this.querySelectorAll("input");
                inputs.forEach(i => {
                    i.checked = false;
                    i.removeAttribute("checked");
                });
            }
            this.text = "";
        } else {
            let arrVal = this.#value.split(",");
            if (this.#optionStyle == "平铺选择") {
                let inputs = this.querySelectorAll("input");
                inputs.forEach(i => {
                    i.checked = arrVal.includes(i.value);
                    if (i.checked) {
                        i.setAttribute("checked", "");
                    } else {
                        i.removeAttribute("checked");
                    }
                });
            }
            if (this.#optionValue.length > 0) {
                let arrData = this.#optionValue.filter(i => arrVal.includes(i.code));
                this.text = arrData.map(i => i.name).join(",");//中文逗号
            }
        }
        if (this.input && this.#optionStyle == "下拉选择" && !this.hasAttribute("disabled")) {
            if (this.#value) this.input.placeholder = " "; else this.input.placeholder = this.getAttribute("placeholder") ?? " ";
        }
        if (!this.#dontValueChange) this.E_CustomerEvent("valuechange");
    }
    GetSelectItem = function () {
        let multiple = !(!this.hasAttribute("multiple") || this.getAttribute("multiple").toString().toLowerCase() == "false");
        if (!this.#value) {
            return multiple ? [] : null;
        } else {
            let arrVal = this.#value.split(",");
            let arrData = this.#optionValue.filter(i => arrVal.includes(i.code));
            let arrItem = arrData.map(i => {
                return {
                    id: i.code,
                    name: i.name,
                    detail: i
                };
            });
            return multiple ? arrItem : arrItem[0];
        }
    }
    GetAllItem() {
        return this.#optionValue.map(i => {
            return {
                id: i.code,
                name: i.name,
                detail: i
            };
        });
    }
    static get observedAttributes() {
        return [
            "value",//缺省值
            "text",
            "disabled",
            "placeholder",
            "data-option-style",
            "multiple",
            "data-option-code-list"
        ];
    }
    attributeChangedCallback(name, oldValue, newValue) {
        if (!this.#ready || oldValue === newValue) return;
        this.#SetAttribute(name, newValue, oldValue);
    }
    #SetAttribute(name, newValue, oldValue) {
        this.#optionStyle = this.getAttribute("data-option-style");
        if (this.#optionStyle == null) {
            this.setAttribute("data-option-style", "下拉选择");//为了样式
            this.#optionStyle = "下拉选择";
        }
        switch (name) {
            case "value": {
                this.value = newValue;
                break;
            }
            case "text": {
                this.text = newValue;
                break;
            }
            case "disabled": {
                this.#ResetElement();
                break;
            }
            case "placeholder": {
                if (!this.hasAttribute("disabled") && this.input && this.input.type == "text" && !this.#value) {
                    this.input.placeholder = newValue ? newValue : " ";
                }
                break;
            }
            case "data-option-style": {
                this.#ResetElement();
                break;
            }
            case "multiple": {
                let changed = false;
                if ((oldValue == "true" || oldValue == "") && (newValue == "false" || newValue == null)) {
                    changed = true;
                    if (this.#value) this.#value = this.#value.split(",")[0];
                    if (this.#text) this.#text = this.#text.split(",")[0];
                } else if ((oldValue == "false" || oldValue == null) && (newValue == "true" || newValue == "")) {
                    changed = true;
                }
                if (changed) {
                    if (this.#optionStyle == "下拉选择" || this.#optionStyle == "弹出选择") {
                        if (this.dxTable && DevExpress.ui.dxDataGrid.getInstance(this.dxTable)) {
                            $(this.dxTable).dxDataGrid("instance").dispose();
                        }
                    } else if (this.#optionStyle == "平铺选择") {
                        this.#ResetElement();
                    } else if (this.#optionStyle == "滑动选择") {
                    }
                }
                break;
            }
            case "data-option-code-list": {
                if (this.#SetOptionValue(newValue)) {
                    if (this.#optionStyle == "下拉选择" || this.#optionStyle == "弹出选择") {
                        if (this.dxTable && DevExpress.ui.dxDataGrid.getInstance(this.dxTable)) {
                            $(this.dxTable).dxDataGrid("instance").dispose();
                        }
                    } else if (this.#optionStyle == "平铺选择") {
                        this.#ResetElement(false, true);
                    } else if (this.#optionStyle == "滑动选择") {
                    }
                }
                break;
            }
        }
    }
    focus = function () {
        if (!this.hasAttribute("disable") && this.input) this.input.focus();
    }
    blur = function () {
        if (!this.hasAttribute("disable") && this.input) this.input.blur();
    }
    CheckValue(curData) {
        let checkResult = true;
        if (this.#value) {
            if (this.getAttribute("data-unique")?.toLocaleLowerCase() == "true") {
                checkResult = this.F_UniqueCheck(this.#value.split(","), this.input);
            }
        }
        let isRequired = this.getAttribute("required") == "required";
        if (isRequired && !this.#value) {
            checkResult = false;
            this.F_Prompt(this.input ?? this, `输入项“${this.getAttribute("data-showname")}”请设置值！`);
        }
        return checkResult;
    }
    static { //注册标签
        customElements.define("hrs-select-code", HrsSelectCode); }
}
class HrsSelectDetailSimple extends ZLElement {
    constructor() {
        super();
        this.#labelGuid = guid();
    }
    get depend() {
        return ["devexpress"];
    }
    HRS_GUID = {
        RES_NAME_PROP: "9c868ff1-7c12-0cdc-1490-86666d80841b", //名称属性模板
        SORT_ASC: "升序",
    };
    #labelGuid;
    #optionStyle;
    #ready = false;
    #firstShow = false;
    #dontBlur = false;
    #dontSelectionChanged = false;
    #dontValueChange = false;
    #inputInterval;
    #lastInputTime;
    #lastInputValue;
    #lastSearchText;
    #lastWidth;
    #lastHeight;
    #value;
    #text;
    #optionValue = []; //选项值域明细
    #view; //视图定义数据
    #nameCol; //视图名称列
    #columns = []; //Dx表格列
    #dataSource = []; //Dx数据源：自行实现的过滤后的数据
    #isMultiple = false; //是否多选
    #virtualSortField;  //虚拟排序字段
    disconnectedCallback() {
        this.#ready = false;
        if (this.dxTable) {
            if (window.DevExpress && DevExpress.ui.dxDataGrid.getInstance(this.dxTable)) {
                if (document.childElementCount > 0) $(this.dxTable).dxDataGrid("instance").dispose();
            }
            $(document).off("mousedown." + this.#labelGuid);
        }
    }
    connectedCallback() {
        if (!this.#ready) {
            if (this.input) {
                this.#ready = true;
                return;
            }
            this.classList.add("hrs-select");
            this.#isMultiple = this.getAttribute("multiple")?.toLowerCase() == "true";
            this.#ResetElement(true);
        }
    }
    #ResetElement(init) {
        this.#optionStyle = this.getAttribute("data-option-style");
        if (this.#optionStyle == null) {
            this.setAttribute("data-option-style", "下拉选择"); //为了样式
            this.#optionStyle = "下拉选择";
        }
        this.#LoadViewDefineData();
        if (this.dxTable && window.DevExpress && DevExpress.ui.dxDataGrid.getInstance(this.dxTable)) {
            $(this.dxTable).dxDataGrid("instance").dispose();
        }
        this.innerHTML = "";
        this.input = undefined;
        this.btnPopup = undefined;
        this.btnClear = undefined;
        this.dxTable = undefined;
        this.valueContent = undefined;
        if (this.#optionStyle == "下拉选择") {
            this.#ResetElementDropDown();
        }
        this.#ready = true;
        if (init) {
            if (this.hasAttribute("value") && this.getAttribute("value") != "") {
                this.#value = this.getAttribute("value");
            }
            if (this.hasAttribute("text") && this.getAttribute("text") != "") {
                this.#text = this.getAttribute("text");
            }
        } else {
        }
        for (let i = 0; i < this.attributes.length; i++) {
            let attr = this.attributes[i];
            if (!["value", "text", "disabled", "data-option-style", "multiple", "data-option-view"].includes(attr.name)) {
                this.#SetAttribute(attr.name, attr.value);
            }
        }
        let tempText = this.#text;
        if (this.#value || this.#value === 0 || this.#value === "0") {
            let value = this.#value;
            this.#value = null;
            this.value = value; //执行时会触发对this.#value赋值
        }
        if (tempText) this.#text = tempText; //重置赋值时强制保留原显示文本，可能值域被切换了
        if (this.#text || this.#text === 0 || this.#text === "0") {
            let text = this.#text;
            this.#text = null;
            this.text = text; //执行时会触发对this.#text赋值
        }
    }
    #ResetElementDropDown() {
        let disabled = this.hasAttribute("disabled");
        if (disabled) {
            this.innerHTML = `<div></div>`;
            this.input = this.querySelector("div");
        } else {
            this.innerHTML = `<div class="dx-table-base"></div>
                                 <div class="value-content"></div>
                                <input type="text" placeholder="">
                                <div class="btn-clear"></div>
                                <div class="btn-popup"></div>`;
            this.input = this.querySelector("input[type='text']");
            this.btnPopup = this.querySelector(".btn-popup");
            this.btnClear = this.querySelector(".btn-clear");
            this.dxTable = this.querySelector(".dx-table-base");
            this.valueContent = this.querySelector(".value-content");
            $(document).on("mousedown." + this.#labelGuid, this.#MouseDownEvent.bind(this));
            $(this.input).on("change", (e) => {
                e.stopPropagation();
                this.#RestoreInputText();
            });
            $(this.dxTable).on("change", (e) => { e.stopPropagation(); });
            $(this.dxTable).on("valuechange", (e) => { e.stopPropagation(); });
            $(this).on("valuechange", (e) => {
                if (e.target != e.currentTarget) {
                    e.stopImmediatePropagation();
                }
            });
            $(this.btnClear).on("click", (e) => {
                if (!this.valueContent.innerHTML) return;
                this.input.value = "";
                this.#dontValueChange = true;
                this.value = "";
                this.text = "";
                this.#dontValueChange = false;
                this.E_Change();
                this.input.focus();
                this.input.placeholder = this.getAttribute("placeholder") ?? " ";
                if (!$(this.dxTable).is(":hidden")) {
                    this.#RefrehDropDownbyInput();
                }
            });
            $(this.input).on("blur", (e) => {
                if (this.input.type != "text") return;
                if (this.#dontBlur) {
                    this.#dontBlur = false;
                    return;
                }
                clearInterval(this.#inputInterval);
            });
            $(this.input).on("focus", (e) => {
                if (this.input.type != "text") return;
                this.#inputInterval = setInterval(() => {
                    if (this.#lastInputTime && new Date() - this.#lastInputTime > 300) {
                        if (!this.#lastInputValue || this.input.value.trim() != this.#lastInputValue.trim()) {
                            this.#lastInputTime = undefined;
                            this.#lastInputValue = this.input.value;
                            if (!(this.input.value == "" && $(this.dxTable).is(":hidden"))) {
                                this.#RefrehDropDownbyInput();
                            }
                        }
                    } else {
                        this.#lastInputValue = undefined;
                    }
                }, 10);
            });
            $(this.input).on("input", (e) => {
                this.#lastInputTime = new Date();
            });
            $(this.input).on("keydown", (e) => {
                if (this.input.type != "text" || !this.dxTable) return;
                if ($(this.dxTable).is(":hidden")) {
                    if (e.keyCode == 13 || e.keyCode == 9) {
                        if (!e.target.value && this.hasAttribute("required")) {
                            e.preventDefault();
                            e.stopPropagation();
                        }
                    }
                    else if (e.keyCode == 32) {
                        this.btnPopup.click();
                        e.preventDefault();
                        e.stopPropagation();
                    }
                }
                else {
                    if (e.keyCode == 27) {
                        this.dxTable.style.display = "none";
                        e.preventDefault();
                        e.stopPropagation();
                    }
                    else if (e.keyCode == 32) {
                        let multiple = !(!this.hasAttribute("multiple") || this.getAttribute("multiple").toString().toLowerCase() == "false");
                        if (multiple) {
                            this.#SelectPendingRow(true);
                        } else {
                            this.dxTable.style.display = "none";
                        }
                        e.preventDefault();
                        e.stopPropagation();
                    }
                    else if (e.keyCode == 38) {
                        this.#MovePendingSelectRow(-1);
                        e.preventDefault();
                        e.stopPropagation();
                    } else if (e.keyCode == 40) {
                        this.#MovePendingSelectRow(1);
                        e.preventDefault();
                        e.stopPropagation();
                    }
                    else if (e.keyCode == 13) {
                        this.#SelectPendingRow(false);
                        this.dxTable.style.display = "none";
                        e.preventDefault();
                        e.stopPropagation();
                        if (this.input.value) {
                            this.#RestoreInputText();
                        }
                    }
                }
            });
            $(this.input).on("click", (e) => {
                if (this.input.type != "text") return;
                if (this.dxTable && this.dxTable.style.display == "block") {
                    this.dxTable.style.display = "none";
                } else {
                    if (this.input.selectionEnd == this.input.selectionStart) {
                        this.btnPopup.click();
                        e.stopPropagation();
                    }
                }
            });
            $(this.valueContent).on("click", (e) => {
                if (this.input.type != "text") return;
                if (this.dxTable && this.dxTable.style.display == "block") {
                    this.dxTable.style.display = "none";
                } else {
                    if (this.input.selectionEnd == this.input.selectionStart) {
                        this.btnPopup.click();
                        e.stopPropagation();
                    }
                }
            });
            $(this.btnPopup).on("click", (e) => {
                if (this.dxTable && this.dxTable.style.display == "block") {
                    this.dxTable.style.display = "none";
                    this.input.focus();
                    return;
                }
                this.#RefrehDropDownbyInput();
            });
        }
    }
    #LoadViewDefineData(viewData) {
        let disabled = this.hasAttribute("disabled");
        if (viewData) {
            this.#view = viewData;
            this.#nameCol = this.#view.view_columns.find((col) => col.column_prop_id == this.HRS_GUID.RES_NAME_PROP);
        }
        this.#columns = [];
        if (this.#optionStyle == "下拉选择" || this.#optionStyle == "弹出选择") {
            if (!disabled && this.#view) {
                $.map(
                    this.#view.view_columns.filter((col) => col.col_type === "1"),
                    (col) => {
                        if (col.show_tag === false && !col.column_sort_order) return;
                        let dataType = col.data_use_type_id;
                        let dataField = col.owner_resource_type_rel_id + (dataType == "fad0a247-7b65-cb52-f666-7a42a94115e1" ? "_Name" : "");
                        let result = this.#columns.find((c) => c.dataField == dataField);
                        if (!result) {
                            let colData = {
                                dataField: dataField,
                                caption: col.column_display_name,
                                Item: col, //列原始数据
                                visible: col.show_tag
                            };
                            if (col.column_sort_order) {
                                if (col.column_sort_order == this.HRS_GUID.SORT_ASC) {
                                    colData.sortOrder = "asc";
                                } else {
                                    colData.sortOrder = "desc";
                                }
                                colData.sortIndex = Number(col.column_sort_priority) + 1;
                            }
                            this.#columns.push(colData);
                        }
                    }
                );
                let dataField = uuid();
                this.#virtualSortField = dataField;
                let col = {
                    "column_id": '',
                    "column_pid": null,
                    "column_sno": 99,
                    "column_source": "虚拟属性",
                    "column_rel_id": null,
                    "column_prop_id": "",
                    "column_prop_name": "",
                    "column_display_name": "虚拟选择排序",
                    "column_display_name_exp": "",
                    "data_use_type_id": "a2a4f88d-6205-030f-0866-1deb79f58dd5",
                    "data_base_type_id": "b4009c86-e597-099b-f74a-8442749747e5",
                    "column_sort_priority": "0",
                    "column_sort_order": "降序",
                    "owner_resource_type_rel_id": dataField,
                    "col_type": "1",
                    "relation_resource_rel": null,
                    "relation_resource_column": null,
                    "OpView_Id": null,
                    "OpIcon_Id": null,
                    "OpView_Data_Source": null,
                    "show_tag": false,
                    "col_combined_attribute_list": [],
                    "view_id": "",
                    "column_label_html": `<hrs-input class='Data' type='text' id='${dataField}' data-column_id='' data-id='${dataField}' data-showname='虚拟选择排序' maxlength='255' data-holdfocus='False' data-unique='false' ></hrs-input>`,
                    "deco_prop": null,
                    "column_prop_remark": null,
                    "comb_res_prop_id": null,
                    "IsDetailed": false,
                    "Now_View_ID": ""
                };
                this.#columns.push({
                    dataField: dataField,
                    caption: col.column_display_name,
                    Item: col,
                    sortOrder: "desc",
                    sortIndex: 0,
                    visible: false // 隐藏虚拟列
                });
            }
        }
    }
    #RowSelect(rowIndex) {
        if (!this.dxTable) return;
        let dxTable = $(this.dxTable).dxDataGrid("instance");
        let rowKey = dxTable.getKeyByRowIndex(rowIndex);
        let checked = dxTable.getSelectedRowKeys().includes(rowKey);
        if (!checked) {
            dxTable.selectRows([rowKey], true);
        } else {
            dxTable.deselectRows([rowKey]);
        }
    }
    #MouseDownEvent(e) {
        if (!this.dxTable) return;
        if (!this.contains(e.target)) {
            if (this.dxTable.style.display == "block") this.dxTable.style.display = "none";
            this.#RestoreInputText();
        }
        if (this.contains(e.target) && e.target != this.input) {
            this.#dontBlur = true;
        }
        if (this.dxTable.contains(e.target)) {
            setTimeout(() => {
                this.input.focus();
            }, 10);
        }
    }
    #RefrehDropDownbyInput() {
        if (this.#optionStyle != "下拉选择") return;
        if (!this.#view) {
            layer.msg("没有指定选项视图。");
            this.input.focus();
            return;
        }
        if (this.#columns.length == 0) {
            layer.msg("选择视图中没有设置显示列。");
            this.input.focus();
            return;
        }
        if (!this.#nameCol) {
            layer.msg("选择视图中缺少名称列。");
            this.input.focus();
            return;
        }
        let inputText = this.input.value.trim(); //中文输入时可能有临时空格
        let searchText;
        const inputMinLength = 1; //指定输入文本最小长度
        if (inputText == "" || inputText == (this.#text ?? "") || inputText.length < inputMinLength) {
            searchText = "";
        } else {
            searchText = inputText;
        }
        this.dxTable.classList.add("dx-table-base");
        let { popupLeft, popupTop, popupWidth, popupHeight } = {};
        let firstShow = false;
        if ($(this.dxTable).is(":hidden")) {
            $(this.dxTable).find(".dx-pending-row").removeClass("dx-pending-row");
            ({ popupWidth, popupHeight } = this.#GetPopupWindowRect());
            popupWidth = this.#lastWidth ? this.#lastWidth : popupWidth;
            popupHeight = this.#lastHeight ? this.#lastHeight : popupHeight;
            $(this.dxTable).css({ left: 0, top: 0, width: popupWidth, height: popupHeight, display: "block", opacity: 0 });
            firstShow = true;
        }
        if (!DevExpress.ui.dxDataGrid.getInstance(this.dxTable)) {
            let option = this.#GetDxTableInitOption();
            $(this.dxTable).dxDataGrid(option);
            firstShow = true;
        }
        let dxTable = $(this.dxTable).dxDataGrid("instance");
        dxTable.option("dataSource", this.#dataSource);
        if (searchText != this.#lastSearchText) {
            dxTable.searchByText(searchText);
            this.#lastSearchText = searchText;
        }
        setTimeout(() => {
            $(this.dxTable).css({ display: "block" }); //延迟后可能被其他事件隐藏了
            ({ popupLeft, popupTop, popupWidth, popupHeight } = this.#GetPopupWindowRect());
            if (firstShow) this.#firstShow = true; //最后显示时才设置
            $(this.dxTable).css({ left: popupLeft, top: popupTop, width: popupWidth, height: popupHeight, display: "block", opacity: 1 });
            dxTable.refresh();
            this.#lastWidth = popupWidth;
            this.#lastHeight = popupHeight;
        }, 100);
    }
    #GetDxTableInitOption() {
        let multiple = !(!this.hasAttribute("multiple") || this.getAttribute("multiple").toString().toLowerCase() == "false");
        if (this.#columns.length == 1) {
            this.dxTable.classList.add("dx-table-simple");
        } else {
            this.dxTable.classList.remove("dx-table-simple");
        }
        let option = {
            keyExpr: "resource_detail_id",
            dataSource: this.#dataSource,
            columns: this.#columns,
            selection: {
                mode: multiple ? "multiple" : "single",
                showCheckBoxesMode: "always",
            },
            showRowLines: true, //是否显示表格行线
            showColumnLines: true, //是否显示表格列线
            showColumnHeaders: this.#columns.filter(m => m.visible).length > 1,//是否显示列头
            searchPanel: {
                visible: false,
                searchVisibleColumnsOnly: true, //仅搜索可见列的内容
                placeholder: "搜索",
            },
            filterRow: {
                visible: false,
                applyFilter: "auto",
                showOperationChooser: false,
            },
            sorting: {
                ascendingText: "排序升序",
                clearText: "清除排序",
                descendingText: "排序降序",
                mode: "multiple",
            },
            allowColumnReordering: true, //列拖动
            allowColumnResizing: true, //列调整宽度 --- 必须 列自动宽度 生效
            columnAutoWidth: true, //列自动宽度
            columnMinWidth: 50, //列最小宽度
            wordWrapEnabled: false, //允许列头换行
            scrolling: {
                mode: this.#dataSource.length > 200 ? "virtual" : "standard",
                preloadEnabled: true,
                rowRenderingMode: this.#dataSource.length > 200 ? "virtual" : "standard",
            },
            paging: {
                enabled: false,
            },
            noDataText: "", //无数据提示文本
            rowAlternationEnabled: false, //渐变行
            hoverStateEnabled: true,
            showBorders: true, //显示表格边框
            editing: {
                confirmDelete: false,
            },
        };
        option.dataRowTemplate = ($dxRowContainer, dxData) => {
            let { columns, data } = dxData;
            let html = "<tr class='dx-row'>";
            for (let i = 0; i < columns.length; i++) {
                if (columns[i].type == "selection") {
                    html += `<td style='text-align: center; vertical-align: middle; line-height: 0;'><input type='checkbox' ${dxData.isSelected ? "checked" : ""} class='dx-row-select' style='width: 16px;height: 16px; pointer-events: none;'></td>`;
                    columns[i].width = 32;
                } else {
                    let viewCol = columns[i].Item;
                    let value = data[viewCol.owner_resource_type_rel_id] ?? "";
                    html += "<td>" + this.#GetColHtml(viewCol, value) + "</td>";
                }
            }
            html += "</tr>";
            $dxRowContainer.html(html);
            for (let i = 0; i < columns.length; i++) {
                let viewCol = columns[i].Item;
                if (viewCol && viewCol.data_base_type_id == "c863c7d2-85c4-4871-1bf7-73cdf6dcad83") {
                    let $select = $dxRowContainer.find(`[data-id="${viewCol.owner_resource_type_rel_id}"]`);
                    if ($select.length > 0) {
                        if (data[viewCol.owner_resource_type_rel_id + "_Name"] == null) {
                            $select[0].text = data[viewCol.owner_resource_type_rel_id];
                        } else {
                            $select[0].text = data[viewCol.owner_resource_type_rel_id + "_Name"];
                        }
                    }
                }
            }
        };
        option.onSelectionChanged = (e) => {
            if (this.#virtualSortField) {
                this.#dataSource.forEach(row => {
                    row[this.#virtualSortField] = "";
                });
                e.selectedRowKeys.forEach(key => {
                    let row = this.#dataSource.find(r => r.resource_detail_id === key);
                    if (row) row[this.#virtualSortField] = "1";
                });
                let dxTable = $(this.dxTable).dxDataGrid("instance");
                dxTable.option("dataSource", this.#dataSource);
            }
            e.currentDeselectedRowKeys.forEach((key) => {
                let rowIndex = e.component.getRowIndexByKey(key);
                if (rowIndex > -1) {
                    let $row = e.component.getRowElement(rowIndex);
                    $row.find(".dx-row-select").prop("checked", false);
                }
            });
            e.currentSelectedRowKeys.forEach((key) => {
                let rowIndex = e.component.getRowIndexByKey(key);
                if (rowIndex > -1) {
                    let $row = e.component.getRowElement(rowIndex);
                    $row.find(".dx-row-select").prop("checked", true);
                }
            });
            $(this.dxTable).find(".dx-pending-row").removeClass("dx-pending-row");
            if (this.#dontSelectionChanged) return;
            this.#dontValueChange = true;
            this.value = e.selectedRowKeys.join(",");
            this.#dontValueChange = false;
            if (!multiple) {
                this.dxTable.style.display = "none";
            }
            this.input.value = "";
            if (this.#value) this.input.placeholder = " "; else this.input.placeholder = this.getAttribute("placeholder") ?? " ";
            this.input.focus();
            this.E_Change();
        };
        option.onRowClick = (e) => {
            if (multiple) this.#RowSelect(e.rowIndex);
        };
        option.onRowDblClick = (e) => {
            this.dxTable.style.display = "none";
            this.input.focus();
        };
        option.onContentReady = async (e) => {
            let keys = !this.#value ? [] : this.#value.split(",");
            if (!this.#ArraysEqual(e.component.getSelectedRowKeys(), keys)) {
                this.#dontSelectionChanged = true; //这里避免触发onSelectionChanged事件值改变
                e.component.clearSelection();
                await e.component.selectRows(keys, false);
                this.#dontSelectionChanged = false;
            }
            if (this.#firstShow) {
                this.#firstShow = false;
                if (keys.length > 0) {
                    e.component.navigateToRow(keys[0]);
                }
                this.#MovePendingSelectRow(1);
            }
            if (this.#optionStyle == "下拉选择") {
                this.input.focus();
            } else if (this.#optionStyle == "弹出选择") {
                e.component.focus();
            }
        };
        return option;
    }
    #GetColHtml(viewCol, value) {
        let resHtml = $(viewCol.column_label_html);
        if (value) {
            if (typeof value == "object") value = JSON.stringify(value);
            resHtml.attr("value", value);
        }
        resHtml.attr("disabled", "disabled");
        resHtml.removeClass("Data");
        return resHtml[0].outerHTML;
    }
    #GetPopupWindowRect(useParentRect) {
        let rect = this.getBoundingClientRect();
        let left = rect.left;
        let top = rect.top + rect.height;
        let windowWidth = document.body.clientWidth;
        let windowHeight = document.body.clientHeight;
        if (window.frameElement != null && useParentRect) {
            let iframeRect = window.frameElement.getBoundingClientRect();
            top = iframeRect.top + top;
            left = iframeRect.left + left;
            windowWidth = window.parent.document.body.clientWidth;
            windowHeight = window.parent.document.body.clientHeight;
        }
        const needWidthMin = 500;
        const needHeightMin = 245;
        let needWidth;
        let needHeight;
        if (this.#optionValue.length == 0) {
            needWidth = this.#columns.length > 0 ? this.#columns.length * 100 : rect.width;
            if (this.#columns.length > 0) {
                if (!(!this.hasAttribute("multiple") || this.getAttribute("multiple").toString().toLowerCase() == "false")) {
                    needWidth += 32; //多选时有选择列
                }
            }
            needHeight = (this.#columns.length > 1 ? 2 : 1) * 31;
        }
        else if (this.#dataSource.length == 0) {
            needWidth = this.#lastWidth;
            needHeight = (this.#columns.length > 1 ? 2 : 1) * 31;
        }
        else if (this.dxTable && DevExpress.ui.dxDataGrid.getInstance(this.dxTable) && !$(this.dxTable).is(":hidden")) {
            needWidth = $(this.dxTable).find(".dx-datagrid-rowsview table").width() + 5;
            let headHeight = $(this.dxTable).find(".dx-datagrid-headers table").height() ?? 0;
            let bodyHeight = $(this.dxTable).find(".dx-datagrid-rowsview table").height() ?? 0;
            if (headHeight == 0 && bodyHeight == 0) {
                needHeight = 31;
            } else {
                needHeight = headHeight + (bodyHeight == 0 ? headHeight : bodyHeight) + 3;
            }
            if (needWidth > this.clientWidth) {
                needHeight += 10;
            }
            let freeSpace = $(this.dxTable).find("tbody.dx-freespace-row");
            if (freeSpace.length > 0) needHeight -= freeSpace.height();
        }
        else {
            needWidth = this.#columns.length > 0 ? this.#columns.length * 100 : rect.width;
            if (this.#columns.length > 0) {
                if (!(!this.hasAttribute("multiple") || this.getAttribute("multiple").toString().toLowerCase() == "false")) {
                    needWidth += 32; //多选时有选择列
                }
            }
            needHeight = (Math.max(this.#dataSource.length, 1) + (this.#columns.length > 1 ? 1 : 0)) * 31 + 3;
        }
        let popupWidth;
        if (this.#columns.length == 1) {
            popupWidth = rect.width;
        } else {
            if (windowWidth - left >= needWidth || windowWidth - left >= needWidthMin || windowWidth - left >= rect.right) {
                popupWidth = Math.max(Math.min(windowWidth - left - 10, needWidth), rect.width);
            } else {
                popupWidth = Math.max(Math.min(rect.right - 10, needWidth), rect.width);
                left = rect.right - popupWidth;
            }
        }
        let popupHeight;
        if (windowHeight - top >= needHeight || windowHeight - top >= needHeightMin || windowHeight - top >= rect.top) {
            popupHeight = Math.min(windowHeight - top - 10, needHeight);
        } else {
            popupHeight = Math.min(rect.top - 10, needHeight);
            top = rect.top - popupHeight;
        }
        return { popupLeft: left, popupTop: top, popupWidth: popupWidth, popupHeight: popupHeight };
    }
    #RestoreInputText() {
        if (!this.input.value) return;
        let textValue = this.#text?.split(",").filter(m => m != "") ?? [];
        let value = this.input.value.trim();
        let textIds = this.#value?.split(",").filter(m => m != "") ?? [];
        let textId = this.#optionValue.find(m => this.#GetSelectItemName(m) == value)?.resource_detail_id ?? uuid();
        if (!this.#isMultiple) {
            textValue = [];
            textIds = [];
        }
        textIds.push(textId);
        textValue.push(value);
        this.#value = textIds.join(",");
        this.#text = textValue.join(",");
        if (this.input.tagName == "INPUT") {
            this.#SetTextTab();
        }
        this.input.value = "";
        this.E_Change();
    }
    #ArraysEqual(arr1, arr2) {
        if (arr1.length != arr2.length) return false;
        let sortedArr1 = arr1.slice().sort();
        let sortedArr2 = arr2.slice().sort();
        if (sortedArr1.join(",") !== sortedArr2.join(",")) return false;
        return true;
    }
    #SelectPendingRow(switchSelStatus) {
        let $row = $(this.dxTable).find(".dx-pending-row");
        if ($row.length == 0) return;
        let multiple = !(!this.hasAttribute("multiple") || this.getAttribute("multiple").toString().toLowerCase() == "false");
        let dxTable = $(this.dxTable).dxDataGrid("instance");
        let rowIndex = $(this.dxTable).find(".dx-data-row").index($row);
        let key = dxTable.getKeyByRowIndex(rowIndex);
        if (multiple && switchSelStatus) {
            this.#RowSelect(rowIndex);
            $row.addClass("dx-pending-row"); //继续保持待选状态
        } else {
            dxTable.selectRows([key], multiple); //多选时为追加选择
        }
    }
    async #MovePendingSelectRow(direction) {
        if (direction != 1 && direction != -1) return;
        if (!this.dxTable) return;
        if (!DevExpress.ui.dxDataGrid.getInstance(this.dxTable)) return;
        if ($(this.dxTable).is(":hidden")) return;
        let dxTable = $(this.dxTable).dxDataGrid("instance");
        let dataSource = dxTable.getDataSource();
        let filter = dxTable.getCombinedFilter();
        let sort = dataSource.sort();
        let data;
        await dataSource
            .store()
            .load({ filter: filter, sort: sort })
            .then((dataResult) => {
                data = dataResult;
            });
        if (data.length == 0) return;
        let visibleRows = this.#GetVisibleRows();
        let baseRow = visibleRows.find((row) => row.pendingRow);
        if (!baseRow) {
            baseRow = visibleRows.find((row) => row.isSelected);
            if (!baseRow) {
                if (direction == 1) {
                    baseRow = visibleRows[0];
                }
                else if (direction == -1) {
                    baseRow = visibleRows[visibleRows.length - 1];
                }
            }
            dxTable.getRowElement(baseRow.rowIndex).addClass("dx-pending-row");
            await dxTable.navigateToRow(baseRow.key);
        } else {
            let dataIndex = baseRow.dataIndex;
            dataIndex = direction == 1 ? dataIndex + 1 : dataIndex - 1;
            if (dataIndex >= 0 && dataIndex < data.length) {
                dxTable.getRowElement(baseRow.rowIndex).removeClass("dx-pending-row");
                if (dxTable.option().scrolling.mode == "virtual") {
                    await dxTable.navigateToRow(data[dataIndex].resource_detail_id);
                } else {
                    dxTable.navigateToRow(data[dataIndex].resource_detail_id);
                }
                let nextIndex = dxTable.getRowIndexByKey(data[dataIndex].resource_detail_id);
                dxTable.getRowElement(nextIndex).addClass("dx-pending-row");
            }
        }
    }
    #GetVisibleRows() {
        let dxTable = $(this.dxTable).dxDataGrid("instance");
        let scrollable = dxTable.getScrollable(); //这个对象是不变的
        let scrollTop = scrollable.scrollTop();
        let clientHeight = scrollable.clientHeight();
        let rows = dxTable.getVisibleRows();
        let visibleRows = [];
        rows.forEach((row) => {
            let $row = dxTable.getRowElement(row.rowIndex);
            let rowTop = $row[0].offsetTop;
            let rowHeight = $row.height();
            if (rowTop + rowHeight > scrollTop && rowTop < scrollTop + clientHeight) {
                row.pendingRow = $row.hasClass("dx-pending-row");
                visibleRows.push(row);
            }
        });
        return visibleRows;
    }
    get view() {
        return this.#view;
    }
    set view(val) {
        this.#LoadViewDefineData(val);
    }
    option_value(val, loadData, isAdd = false) {
        if (!val) return false;
        if (isAdd) {
            let arrData = Array.isArray(val) ? val : [];
            this.#optionValue = [...new Set([...this.#optionValue, ...arrData])];
        } else {
            if (this.#optionValue && val && val.length == this.#optionValue.length && val.every((v, i) => v === this.#optionValue[i]) && this.#optionValue.length == (this.#dataSource ?? []).length) return;
            this.#optionValue = Array.isArray(val) ? val : [];
        }
        this.#dataSource = [...this.#optionValue];
        if (!this.#ready) return;
        if (!loadData) {
            if (this.#optionStyle == "下拉选择" || this.#optionStyle == "弹出选择") {
                if (this.dxTable && DevExpress.ui.dxDataGrid.getInstance(this.dxTable)) {
                    $(this.dxTable).dxDataGrid("instance").dispose();
                }
            }
            if (this.#value) {
                let tempValue = this.#value;
                this.#value = "";
                this.#dontValueChange = true;
                this.value = tempValue;
                this.#dontValueChange = false;
            }
        }
    }
    get text() {
        return this.#text;
    }
    set text(val) {
        if (this.#text === val) return;
        if (this.#value && !val) return; //有value值，传text进来时是错误的逻辑，不处理
        this.#text = val;
        if (!this.#ready) return;
        if (this.input) {
            if (this.input.tagName == "INPUT") {
                this.#SetTextTab();
            } else {
                this.input.innerText = val ?? "";
                this.input.title = val ?? "";
            }
        }
    }
    #SetTextTab() {
        const isMultiple = this.#isMultiple;
        this.valueContent.innerHTML = "";
        if (this.#text) {
            this.#text.split(",").forEach(m => {
                let tag = document.createElement("div");
                tag.innerHTML = m;
                tag.classList.add("tag-text");
                this.valueContent.appendChild(tag);
                this.valueContent.classList.add("have-value");
            });
        } else {
            this.valueContent.classList.remove("have-value");
        }
    }
    get value() {
        if (!this.#value || !this.#text) return ""; //没有值域时直接返回空字符串
        let valueArr = this.#value.split(",");
        let textArr = this.#text.split(",");
        let value = "";
        for (let i = 0; i < valueArr.length; i++) {
            if (i == 0) value = {};
            value[valueArr[i]] = textArr[i];
        }
        if (value) value = JSON.stringify(value);
        return value ?? null;
    }
    set value(val) {
        if ((this.#value ?? null) === (val ?? null)) return; //相同或赋无效值都不处理
        this.#value = val;
        if (!this.#ready) return;
        if (!this.#value || (this.#view && !this.#nameCol)) {
            this.text = "";
        } else {
            let arrVal = this.#value.split(",");
            if (this.#optionValue.length > 0) {
                let arrText = [];
                let arrData = this.#optionValue.filter((i) => arrVal.includes(i.resource_detail_id));
                arrData.forEach((i) => {
                    if (this.#GetSelectItemName(i)) {
                        arrText.push(this.#GetSelectItemName(i));
                    }
                });
                this.text = arrText.join(","); //中文逗号
            }
        }
        if (this.input && this.#optionStyle == "下拉选择" && !this.hasAttribute("disabled")) {
            if (this.#value) this.input.placeholder = " "; else this.input.placeholder = this.getAttribute("placeholder") ?? " ";
        }
        if (!this.#dontValueChange) this.E_CustomerEvent("valuechange");
    }
    GetSelectItem() {
        let multiple = !(!this.hasAttribute("multiple") || this.getAttribute("multiple").toString().toLowerCase() == "false");
        if (!this.#value) {
            return multiple ? [] : null;
        } else {
            let arrVal = this.#value.split(",");
            let arrData = this.#optionValue.filter((i) => arrVal.includes(i.resource_detail_id));
            let arrItem = arrData.map((i) => {
                return {
                    id: i.resource_detail_id,
                    name: this.#nameCol ? this.#GetSelectItemName(i) : "",
                    detail: i,
                };
            });
            return multiple ? arrItem : arrItem[0];
        }
    }
    GetAllItem() {
        return this.#optionValue.map((i) => {
            return {
                id: i.resource_detail_id,
                name: this.#nameCol ? this.#GetSelectItemName(i) : "",
                detail: i,
            };
        });
    }
    static get observedAttributes() {
        return [
            "value", //缺省值
            "text",
            "disabled",
            "placeholder",
            "data-option-style",
            "multiple",
        ];
    }
    attributeChangedCallback(name, oldValue, newValue) {
        if (!this.#ready || oldValue === newValue) return;
        this.#SetAttribute(name, newValue, oldValue);
    }
    #SetAttribute(name, newValue, oldValue) {
        this.#optionStyle = this.getAttribute("data-option-style");
        if (this.#optionStyle == null) {
            this.setAttribute("data-option-style", "下拉选择"); //为了样式
            this.#optionStyle = "下拉选择";
        }
        switch (name) {
            case "value": {
                this.value = newValue;
                break;
            }
            case "text": {
                this.text = newValue;
                break;
            }
            case "disabled": {
                this.#ResetElement();
                break;
            }
            case "placeholder": {
                if (!this.hasAttribute("disabled") && this.input && this.input.type == "text" && !this.#value) {
                    this.input.placeholder = newValue ? newValue : " ";
                }
                break;
            }
            case "data-option-style": {
                this.#ResetElement();
                break;
            }
            case "multiple": {
                this.#isMultiple = this.getAttribute("multiple")?.toLowerCase() == "true";
                let changed = false;
                if ((oldValue == "true" || oldValue == "") && (newValue == "false" || newValue == null)) {
                    changed = true;
                    if (this.#value) this.#value = this.#value.split(",")[0];
                    if (this.#text) this.#text = this.#text.split(",")[0];
                } else if ((oldValue == "false" || oldValue == null) && (newValue == "true" || newValue == "")) {
                    changed = true;
                }
                if (changed) {
                    if (this.#optionStyle == "下拉选择" || this.#optionStyle == "弹出选择") {
                        if (this.dxTable && DevExpress.ui.dxDataGrid.getInstance(this.dxTable)) {
                            $(this.dxTable).dxDataGrid("instance").dispose();
                        }
                    }
                }
                break;
            }
        }
    }
    focus = function () {
        if (!this.hasAttribute("disable") && this.input) this.input.focus();
    };
    blur = function () {
        if (!this.hasAttribute("disable") && this.input) this.input.blur();
    };
    CheckValue(curData) {
        let checkResult = true;
        let isRequired = this.getAttribute("required") == "required";
        if (isRequired && !this.#value) {
            checkResult = false;
            this.F_Prompt(this.input ?? this, `输入项“${this.getAttribute("data-showname")}”请设置值！`);
        }
        return checkResult;
    }
    #GetSelectItemName(item) {
        if (!item) return "";
        return item.detail_name ?? item[this.#nameCol.owner_resource_type_rel_id];
    }
    static { //注册标签
        customElements.define("hrs-select-detail-simple", HrsSelectDetailSimple);
    }
}
class HrsSelectFk extends ZLElement {
    #value;//input输入框的当前值
    constructor() {
        super();
    }
    get value() {
        return this.#value ?? null;
    }
    set value(val) {
        if ((this.#value ?? null) === (val ?? null)) return;
        this.#f_value(val);
    }
    disconnectedCallback() {
        this.#ready = false;
        this.#value = undefined;
    }
    connectedCallback() {
        if (!this.#ready) {
            let _this = this;
            this.innerHTML = "";
            this.body = document.createElement("input");
            this.body.setAttribute("type", "text");
            this.appendChild(this.body);
            this.body.onblur = function (event) {
                let val = event.target.value;
                $(_this).attr("value", val)//会触发attributeChangedCallback，用于attr("value")方式
            };
            this.body.onkeyup = function (event) {
                let val = event.target.value;
                $(_this).attr("value", val)//会触发attributeChangedCallback，用于attr("value")方式
            };
            this.body.onfocus = function (event) {
                if (event.target.value.length > 0) event.target.select();
            };
            this.#ready = true;
        }
        for (let i = 0; i < this.attributes.length; i++) {
            let attr = this.attributes[i];
            if (attr.name == "value") continue;
            this.#SetAttribute(attr.name, attr.value);
        }
        if (this.#value || this.getAttribute("value") != null) this.#f_value(this.#value || this.getAttribute("value"));
    }
    #ready = false;
    static get observedAttributes() {
        return ['value', 'disabled', "required", "placeholder", "data-holdfocus"];
    }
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
                this.#f_disabled(newValue)
                break;
            }
            case "placeholder": {
                this.#f_placeholder(newValue)
                break;
            }
            case "required": {
                this.#f_required(newValue)
                break;
            }
        }
    }
    focus() {
        this.body.focus();
    }
    blur() {
        this.body.blur();
    }
    #f_disabled(value) {
        if (value != null) {
            this.body.setAttribute("disabled", true);
            this.body.removeAttribute("placeholder");
        }
        else {
            this.body.removeAttribute("disabled");
        }
    }
    #f_placeholder(value) {
        if (this.getAttribute("disabled") == null) this.body.setAttribute("placeholder", value ? value : "");
    }
    #f_required(value) {
        if (value) {
            this.body.required = value == "required";
        }
    }
    #f_value(val) {
        this.#value = val;
        if (!this.#ready) return;
        this.body.value = val;
        this.body.setAttribute("value", val);
        this.E_CustomerEvent("valuechange");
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
    static { customElements.define('hrs-select-fk', HrsSelectFk); }
}
class HrsSelectSimple extends ZLElement {
    constructor() {
        super();
        this.#labelGuid = guid();
    }
    get depend() {
        return ["devexpress"];
    }
    #labelGuid;
    #optionStyle;
    #ready = false;
    #firstShow = false;
    #dontBlur = false;
    #dontSelectionChanged = false;
    #dontValueChange = false;
    #inputInterval;
    #lastInputTime;
    #lastInputValue;
    #lastSearchText;
    #lastHeight;
    #value;
    #text;
    #optionValue = [];//选项值域明细
    #columns = [{ dataField: "text", caption: "文本" }];
    #dataSource = [];//Dx数据源：自行实现的过滤后的数据
    disconnectedCallback() {
        this.#ready = false;
        if (this.dxTable) {
            if (window.DevExpress && DevExpress.ui.dxDataGrid.getInstance(this.dxTable)) {
                if (document.childElementCount > 0) $(this.dxTable).dxDataGrid("instance").dispose();
            }
            $(document).off("mousedown." + this.#labelGuid);
        }
    }
    connectedCallback() {
        if (!this.#ready) {
            if (this.input) {
                this.#ready = true;
                return;
            }
            this.classList.add("hrs-select");
            this.#ResetElement(true);
        }
    }
    #ResetElement(init, skipOption) {
        this.#optionStyle = this.getAttribute("data-option-style");
        if (this.#optionStyle == null) {
            this.setAttribute("data-option-style", "下拉选择");//为了样式
            this.#optionStyle = "下拉选择";
        }
        if (!skipOption) {
            let optionValue = this.getAttribute("data-option-text-list");
            this.#SetOptionValue(optionValue);
        }
        if (this.dxTable && window.DevExpress && DevExpress.ui.dxDataGrid.getInstance(this.dxTable)) {
            $(this.dxTable).dxDataGrid("instance").dispose();
        }
        this.innerHTML = "";
        this.input = undefined;
        this.btnPopup = undefined;
        this.btnClear = undefined;
        this.dxTable = undefined;
        this.valueContent = undefined;
        if (this.#optionStyle == "下拉选择") {
            this.#ResetElementDropDown();
        } else if (this.#optionStyle == "平铺选择") {
            this.#ResetElementFlat();
        }
        this.#ready = true;
        if (init) {
            if (this.hasAttribute("value") && this.getAttribute("value") != "") {//只有属性名与值为""一样
                this.#value = this.getAttribute("value");
            }
            if (this.hasAttribute("text") && this.getAttribute("text") != "") {
                this.#text = this.getAttribute("text");
            }
        } else {
        }
        for (let i = 0; i < this.attributes.length; i++) {
            let attr = this.attributes[i];
            if (!["value", "text", "disabled", "data-option-style", "multiple", "data-option-text-list"].includes(attr.name)) {
                this.#SetAttribute(attr.name, attr.value);
            }
        }
        let tempText = this.#text;
        if (this.#value || this.#value === 0 || this.#value === "0") {
            let value = this.#value;
            this.#value = null;
            this.value = value;//执行时会触发对this.#value赋值
        }
        if (tempText) this.#text = tempText;//重置赋值时强制保留原显示文本，可能值域被切换了
        if (this.#text || this.#text === 0 || this.#text === "0") {
            let text = this.#text;
            this.#text = null;
            this.text = text;//执行时会触发对this.#text赋值
        }
    }
    #ResetElementFlat() {
        let disabled = this.hasAttribute("disabled");
        let isVertical = this.hasAttribute("data-option-vertical") && this.getAttribute("data-option-vertical").toString().toLowerCase() == "true";
        let multiple = !(!this.hasAttribute("multiple") || this.getAttribute("multiple").toString().toLowerCase() == "false");
        if (!this.#optionValue) this.#SetOptionValue(this.getAttribute("data-option-text-list"));
        let html = "";
        if (this.#optionValue) {
            for (let i = 0; i < this.#optionValue.length; i++) {
                html += `<label><input type="${multiple ? "checkbox" : "radio"}" name="op_${this.#labelGuid}" id="op_${this.#optionValue[i].text}"
                            value="${this.#optionValue[i].text}" ${disabled ? 'disabled="disablde"' : ''}>${this.#optionValue[i].text ?? ""}</label>`;
            };
        } else {
            html += `<label><input type="${multiple ? "checkbox" : "radio"}" name="op_${this.#labelGuid}" ${disabled ? 'disabled="disablde"' : ''}></label>`;
        }
        this.innerHTML = html;
        if (isVertical) this.classList.add("hrs-select-vertical");//垂直排列
        if (!disabled) {
            let inputs = this.querySelectorAll("input");
            this.input = inputs[0];//记录第一个
            inputs.forEach(input => {
                $(input).on("click", (e) => {
                    if (e.target.type == "radio" && e.target.value == this.#value) {
                        e.target.checked = false;
                    }
                    let arrValue = [];
                    let inputsChecked = this.querySelectorAll("input:checked");
                    inputsChecked.forEach(i => { arrValue.push(i.value); });
                    this.#dontValueChange = true;
                    this.value = arrValue.join(",");
                    this.#dontValueChange = false;
                    e.stopPropagation();
                    this.E_Change();
                });
                $(input).on("change", (e) => { e.stopPropagation(); }); //阻止事件冒泡，避免触发当前元素的change事件
            });
        }
    }
    #ResetElementDropDown() {
        let disabled = this.hasAttribute("disabled");
        if (disabled) {
            this.innerHTML = `<div></div>`;
            this.input = this.querySelector("div");
        } else {
            this.innerHTML = `<div class="dx-table-base"></div>
                                <div class="value-content"></div>
                                <input type="text" placeholder="">
                                <div class="btn-clear"></div>
                                <div class="btn-popup"></div>`;
            this.input = this.querySelector("input[type='text']");
            this.btnPopup = this.querySelector(".btn-popup");
            this.btnClear = this.querySelector(".btn-clear");
            this.dxTable = this.querySelector(".dx-table-base");
            this.valueContent = this.querySelector(".value-content");
            $(document).on("mousedown." + this.#labelGuid, this.#MouseDownEvent.bind(this));
            $(this.input).on("change", (e) => { e.stopPropagation(); });
            $(this.dxTable).on("change", (e) => { e.stopPropagation(); });
            $(this.dxTable).on("valuechange", (e) => { e.stopPropagation(); });
            $(this).on("valuechange", (e) => {
                if (e.target != e.currentTarget) {
                    e.stopImmediatePropagation();
                }
            });
            $(this.btnClear).on("click", (e) => {
                if (!this.valueContent.innerHTML) return;
                this.input.value = "";
                this.#dontValueChange = true;
                this.value = "";
                this.text = "";
                this.#dontValueChange = false;
                this.E_Change();
                this.input.focus();
                this.input.placeholder = this.getAttribute("placeholder") ?? " ";
                if (!$(this.dxTable).is(":hidden")) {
                    this.#RefrehDropDownbyInput();
                }
            });
            $(this.input).on("blur", (e) => {
                if (this.input.type != "text") return;
                if (this.#dontBlur) {
                    this.#dontBlur = false;
                    return;
                }
                clearInterval(this.#inputInterval);
            });
            $(this.input).on("focus", (e) => {
                if (this.input.type != "text") return;
                this.#inputInterval = setInterval(() => {
                    if (this.#lastInputTime && new Date() - this.#lastInputTime > 300) {
                        if (!this.#lastInputValue || this.input.value.trim() != this.#lastInputValue.trim()) {
                            this.#lastInputTime = undefined;
                            this.#lastInputValue = this.input.value;
                            if (!(this.input.value == "" && $(this.dxTable).is(":hidden"))) {
                                this.#RefrehDropDownbyInput();
                            }
                        }
                    } else {
                        this.#lastInputValue = undefined;
                    }
                }, 10);
            });
            $(this.input).on("input", (e) => {
                this.#lastInputTime = new Date();
            });
            $(this.input).on("keydown", (e) => {
                if (this.input.type != "text" || !this.dxTable) return;
                if ($(this.dxTable).is(":hidden")) {
                    if (e.keyCode == 13 || e.keyCode == 9) {
                        if (!e.target.value && this.hasAttribute("required")) {
                            e.preventDefault();
                            e.stopPropagation();
                        }
                    }
                    else if (e.keyCode == 32) {
                        this.btnPopup.click();
                        e.preventDefault();
                        e.stopPropagation();
                    }
                }
                else {
                    if (e.keyCode == 27) {
                        this.dxTable.style.display = "none";
                        e.preventDefault();
                        e.stopPropagation();
                    }
                    else if (e.keyCode == 32) {
                        let multiple = !(!this.hasAttribute("multiple") || this.getAttribute("multiple").toString().toLowerCase() == "false");
                        if (multiple) {
                            this.#SelectPendingRow(true);
                        } else {
                            this.dxTable.style.display = "none";
                        }
                        e.preventDefault();
                        e.stopPropagation();
                    }
                    else if (e.keyCode == 38) {
                        this.#MovePendingSelectRow(-1);
                        e.preventDefault();
                        e.stopPropagation();
                    }
                    else if (e.keyCode == 40) {
                        this.#MovePendingSelectRow(1);
                        e.preventDefault();
                        e.stopPropagation();
                    }
                    else if (e.keyCode == 13) {
                        this.#SelectPendingRow(false);
                        this.dxTable.style.display = "none";
                        e.preventDefault();
                        e.stopPropagation();
                    }
                }
            });
            $(this.input).on("click", (e) => {
                if (this.input.type != "text") return;
                if (this.dxTable && this.dxTable.style.display == "block") {
                    this.dxTable.style.display = "none";
                } else {
                    if (this.input.selectionEnd == this.input.selectionStart) {
                        this.btnPopup.click();
                        e.stopPropagation();
                    }
                }
            });
            $(this.valueContent).on("click", (e) => {
                if (this.input.type != "text") return;
                if (this.dxTable && this.dxTable.style.display == "block") {
                    this.dxTable.style.display = "none";
                } else {
                    if (this.input.selectionEnd == this.input.selectionStart) {
                        this.btnPopup.click();
                        e.stopPropagation();
                    }
                }
            });
            $(this.btnPopup).on("click", (e) => {
                if (this.dxTable && this.dxTable.style.display == "block") {
                    this.dxTable.style.display = "none";
                    this.input.focus();
                    return;
                }
                this.#RefrehDropDownbyInput();
            });
        }
    }
    #RowSelect(rowIndex) {
        if (!this.dxTable) return;
        let dxTable = $(this.dxTable).dxDataGrid("instance");
        let rowKey = dxTable.getKeyByRowIndex(rowIndex);
        let checked = dxTable.getSelectedRowKeys().includes(rowKey);
        if (!checked) {
            dxTable.selectRows([rowKey], true);
        } else {
            dxTable.deselectRows([rowKey]);
        }
    }
    #MouseDownEvent(e) {
        if (!this.dxTable) return;
        if (!this.contains(e.target)) {
            if (this.dxTable.style.display == "block") this.dxTable.style.display = "none";
            this.input.value = "";//清空输入框
        }
        if (this.contains(e.target) && e.target != this.input) {
            this.#dontBlur = true;
        }
        if (this.dxTable.contains(e.target)) {
            setTimeout(() => { this.input.focus(); }, 10);//异步才能有效定位
        }
    }
    #RefrehDropDownbyInput() {
        if (this.#optionStyle != "下拉选择") return;
        let inputText = this.input.value.trim();//中文输入时可能有临时空格
        let searchText;
        const inputMinLength = 1;//指定输入文本最小长度
        if (inputText == "" || inputText == (this.#text ?? "") || inputText.length < inputMinLength) {
            searchText = "";
        } else {
            searchText = inputText;
        }
        this.dxTable.classList.add("dx-table-base");
        let { popupLeft, popupTop, popupWidth, popupHeight } = {};
        let firstShow = false;
        if ($(this.dxTable).is(":hidden")) {
            $(this.dxTable).find(".dx-pending-row").removeClass("dx-pending-row");
            ({ popupWidth, popupHeight } = this.#GetPopupWindowRect());
            popupHeight = this.#lastHeight ? this.#lastHeight : popupHeight;
            $(this.dxTable).css({ left: 0, top: 0, width: popupWidth, height: popupHeight, display: "block", opacity: 0 });
            firstShow = true;
        }
        if (!DevExpress.ui.dxDataGrid.getInstance(this.dxTable)) {
            let option = this.#GetDxTableInitOption();
            $(this.dxTable).dxDataGrid(option);
            firstShow = true;
        }
        let dxTable = $(this.dxTable).dxDataGrid("instance");
        const selectedKeys = dxTable.getSelectedRowKeys();
        this.#dataSource.sort((a, b) => {
            const aSelected = selectedKeys.includes(a.resource_detail_id) ? 1 : 0;
            const bSelected = selectedKeys.includes(b.resource_detail_id) ? 1 : 0;
            return bSelected - aSelected; // 已选的排在前面
        });
        if (searchText != this.#lastSearchText) {
            dxTable.searchByText(searchText);
            this.#lastSearchText = searchText;
        }
        setTimeout(() => {
            $(this.dxTable).css({ display: "block" });//延迟后可能被其他事件隐藏了
            ({ popupLeft, popupTop, popupWidth, popupHeight } = this.#GetPopupWindowRect());
            if (firstShow) this.#firstShow = true;//最后显示时才设置
            $(this.dxTable).css({ left: popupLeft, top: popupTop, width: popupWidth, height: popupHeight, display: "block", opacity: 1 });
            dxTable.refresh();
            this.#lastHeight = popupHeight;
        }, 100);
    }
    #GetDxTableInitOption() {
        let multiple = !(!this.hasAttribute("multiple") || this.getAttribute("multiple").toString().toLowerCase() == "false");
        let option = {
            keyExpr: "text",
            dataSource: this.#dataSource,
            columns: this.#columns,
            selection: {
                mode: multiple ? 'multiple' : 'single',
                showCheckBoxesMode: 'always'
            },
            showRowLines: false,//是否显示表格行线
            showColumnLines: false,//是否显示表格列线
            showColumnHeaders: false,//是否显示列头
            searchPanel: {
                visible: false,
                searchVisibleColumnsOnly: true,//仅搜索可见列的内容
                placeholder: "搜索",
            },
            filterRow: {
                visible: false,
                applyFilter: 'auto',
                showOperationChooser: false,
            },
            sorting: {
                ascendingText: '排序升序',
                clearText: '清除排序',
                descendingText: '排序降序',
                mode: 'multiple'
            },
            allowColumnReordering: true,//列拖动
            allowColumnResizing: true,//列调整宽度 --- 必须 列自动宽度 生效
            columnAutoWidth: true,//列自动宽度
            columnMinWidth: 50,//列最小宽度
            wordWrapEnabled: false,//允许列头换行
            scrolling: {
                mode: this.#dataSource.length > 200 ? 'virtual' : 'standard',
                preloadEnabled: true,
                rowRenderingMode: this.#dataSource.length > 200 ? 'virtual' : 'standard'
            },
            paging: {
                enabled: false
            },
            noDataText: "",//无数据提示文本
            rowAlternationEnabled: false,//渐变行
            hoverStateEnabled: true,
            showBorders: true,//显示表格边框
            editing: {
                confirmDelete: false
            }
        }
        option.dataRowTemplate = ($dxRowContainer, dxData) => {
            let { columns, data } = dxData;
            let html = "<tr class='dx-row'>";
            for (let i = 0; i < columns.length; i++) {
                if (columns[i].type == "selection") {
                    html += `<td style='text-align: center; vertical-align: middle; line-height: 0;'><input type='checkbox' ${dxData.isSelected ? "checked" : ""} class='dx-row-select' style='width: 16px;height: 16px; pointer-events: none;'></td>`;
                    columns[i].width = 32;
                } else {
                    let value = data[columns[i].dataField] ?? "";
                    let cellHtml = `<hrs-input type="text" id="${guid()}" value="${value}" disabled></hrs-input>`;
                    html += "<td>" + cellHtml + "</td>";
                }
            }
            html += "</tr>";
            $dxRowContainer.html(html);
        };
        option.onSelectionChanged = (e) => {
            e.currentDeselectedRowKeys.forEach((key) => {
                let rowIndex = e.component.getRowIndexByKey(key);
                if (rowIndex > -1) {
                    let $row = e.component.getRowElement(rowIndex);
                    $row.find(".dx-row-select").prop("checked", false);
                }
            });
            e.currentSelectedRowKeys.forEach((key) => {
                let rowIndex = e.component.getRowIndexByKey(key);
                if (rowIndex > -1) {
                    let $row = e.component.getRowElement(rowIndex);
                    $row.find(".dx-row-select").prop("checked", true);
                }
            });
            $(this.dxTable).find(".dx-pending-row").removeClass("dx-pending-row");
            if (this.#dontSelectionChanged) return;
            this.#dontValueChange = true;
            this.value = e.selectedRowKeys.join(",");
            this.#dontValueChange = false;
            if (!multiple) {
                this.dxTable.style.display = "none";
            }
            this.input.value = "";
            if (this.#value) this.input.placeholder = " "; else this.input.placeholder = this.getAttribute("placeholder") ?? " ";
            this.input.focus();
            this.E_Change();
        };
        option.onRowClick = (e) => {
            if (multiple) this.#RowSelect(e.rowIndex);
        }
        option.onRowDblClick = (e) => {
            this.dxTable.style.display = "none";
            this.input.focus();
        };
        option.onContentReady = async (e) => {
            let keys = !this.#value ? [] : this.#value.split(",")
            if (!this.#ArraysEqual(e.component.getSelectedRowKeys(), keys)) {
                this.#dontSelectionChanged = true;//这里避免触发onSelectionChanged事件值改变
                e.component.clearSelection();
                await e.component.selectRows(keys, false);
                this.#dontSelectionChanged = false;
            }
            if (this.#firstShow) {
                this.#firstShow = false;
                if (keys.length > 0) {
                    e.component.navigateToRow(keys[0]);
                }
                this.#MovePendingSelectRow(1);
            }
            if (this.#optionStyle == "下拉选择") {
                this.input.focus();
            } else if (this.#optionStyle == "弹出选择") {
                e.component.focus();
            }
        };
        return option;
    }
    #GetPopupWindowRect(useParentRect) {
        let rect = this.getBoundingClientRect();
        let left = rect.left;
        let top = rect.top + rect.height;
        let windowHeight = document.body.clientHeight;
        if (window.frameElement != null && useParentRect) {
            let iframeRect = window.frameElement.getBoundingClientRect();
            top = iframeRect.top + top;
            left = iframeRect.left + left;
            windowHeight = window.parent.document.body.clientHeight;
        }
        const needHeightMin = 200;
        let needHeight;
        if (this.#optionValue.length == 0) {
            needHeight = (this.#columns.length > 1 ? 2 : 1) * 31;
        }
        else if (this.#dataSource.length == 0) {
            needHeight = (this.#columns.length > 1 ? 2 : 1) * 31;
        }
        else if (this.dxTable && DevExpress.ui.dxDataGrid.getInstance(this.dxTable) && !$(this.dxTable).is(":hidden")) {
            let headHeight = $(this.dxTable).find(".dx-datagrid-headers table").height() ?? 0;
            let bodyHeight = $(this.dxTable).find(".dx-datagrid-rowsview table").height() ?? 0;
            if (headHeight == 0 && bodyHeight == 0) {
                needHeight = 31;
            } else {
                needHeight = headHeight + (bodyHeight == 0 ? headHeight : bodyHeight) + 3;
            }
            let freeSpace = $(this.dxTable).find("tbody.dx-freespace-row");
            if (freeSpace.length > 0) needHeight -= freeSpace.height();
        }
        else {
            needHeight = (Math.max(this.#dataSource.length, 1) + (this.#columns.length > 1 ? 1 : 0)) * 31 + 3;
        }
        let popupWidth = rect.width;
        let popupHeight;
        if (windowHeight - top >= needHeight || windowHeight - top >= needHeightMin || windowHeight - top >= rect.top) {
            popupHeight = Math.min(windowHeight - top - 10, needHeight);
        } else {
            popupHeight = Math.min(rect.top - 10, needHeight);
            top = rect.top - popupHeight;
        }
        return { popupLeft: left, popupTop: top, popupWidth: popupWidth, popupHeight: popupHeight };
    }
    #RestoreInputText() {
        if (this.input.value != (this.#text ?? "")) {
            this.input.value = this.#text ?? "";
            if (this.input.clientWidth < this.input.scrollWidth) {
                this.input.selectionStart = 0;
                this.input.selectionEnd = 0;
            }
            this.#dataSource = [...this.#optionValue];
            if (this.dxTable) {
                this.dxTable.style.display = "none";
            }
        }
    }
    #ArraysEqual(arr1, arr2) {
        if (arr1.length != arr2.length) return false;
        let sortedArr1 = arr1.slice().sort();
        let sortedArr2 = arr2.slice().sort();
        if (sortedArr1.join(",") !== sortedArr2.join(",")) return false;
        return true;
    }
    #SelectPendingRow(switchSelStatus) {
        let $row = $(this.dxTable).find(".dx-pending-row");
        if ($row.length == 0) return;
        let multiple = !(!this.hasAttribute("multiple") || this.getAttribute("multiple").toString().toLowerCase() == "false");
        let dxTable = $(this.dxTable).dxDataGrid("instance");
        let rowIndex = $(this.dxTable).find(".dx-data-row").index($row);
        let key = dxTable.getKeyByRowIndex(rowIndex);
        if (multiple && switchSelStatus) {
            this.#RowSelect(rowIndex);
            $row.addClass("dx-pending-row");//继续保持待选状态
        } else {
            dxTable.selectRows([key], multiple);//多选时为追加选择
        }
    }
    async #MovePendingSelectRow(direction) {
        if (direction != 1 && direction != -1) return;
        if (!this.dxTable) return;
        if (!DevExpress.ui.dxDataGrid.getInstance(this.dxTable)) return;
        if ($(this.dxTable).is(":hidden")) return;
        let dxTable = $(this.dxTable).dxDataGrid("instance");
        let dataSource = dxTable.getDataSource();
        let filter = dxTable.getCombinedFilter();
        let sort = dataSource.sort();
        let data;
        await dataSource.store().load({ filter: filter, sort: sort }).then((dataResult) => {
            data = dataResult;
        });
        if (data.length == 0) return;
        let visibleRows = this.#GetVisibleRows();
        let baseRow = visibleRows.find(row => row.pendingRow);
        if (!baseRow) {
            baseRow = visibleRows.find(row => row.isSelected);
            if (!baseRow) {
                if (direction == 1) {
                    baseRow = visibleRows[0];
                }
                else if (direction == -1) {
                    baseRow = visibleRows[visibleRows.length - 1];
                }
            }
            dxTable.getRowElement(baseRow.rowIndex).addClass("dx-pending-row");
            await dxTable.navigateToRow(baseRow.key);
        }
        else {
            let dataIndex = baseRow.dataIndex;
            dataIndex = (direction == 1) ? dataIndex + 1 : dataIndex - 1;
            if (dataIndex >= 0 && dataIndex < data.length) {
                dxTable.getRowElement(baseRow.rowIndex).removeClass("dx-pending-row");
                if (dxTable.option().scrolling.mode == "virtual") {
                    await dxTable.navigateToRow(data[dataIndex].text);
                } else {
                    dxTable.navigateToRow(data[dataIndex].text);
                }
                let nextIndex = dxTable.getRowIndexByKey(data[dataIndex].text);
                dxTable.getRowElement(nextIndex).addClass("dx-pending-row");
            }
        }
    }
    #GetVisibleRows() {
        let dxTable = $(this.dxTable).dxDataGrid("instance");
        let scrollable = dxTable.getScrollable();//这个对象是不变的
        let scrollTop = scrollable.scrollTop();
        let clientHeight = scrollable.clientHeight();
        let rows = dxTable.getVisibleRows();
        let visibleRows = [];
        rows.forEach((row) => {
            let $row = dxTable.getRowElement(row.rowIndex);
            let rowTop = $row[0].offsetTop;
            let rowHeight = $row.height();
            if (rowTop + rowHeight > scrollTop && rowTop < scrollTop + clientHeight) {
                row.pendingRow = $row.hasClass("dx-pending-row");
                visibleRows.push(row);
            }
        });
        return visibleRows;
    }
    #SetOptionValue(val) {
        let newVal;
        if (!val) val = [];
        if (Array.isArray(val)) {
            newVal = val;
        } else {
            try { newVal = decodeURIComponent(val); } catch (e) {
                newVal = val;
            }
            try {
                newVal = JSON.parse(newVal);
                if (typeof newVal == "number") newVal = [newVal.toString()];
                else if (!Array.isArray(newVal)) newVal = [];
            } catch (e) {
                newVal = newVal.split(",");
                if (!Array.isArray(newVal)) newVal = [newVal];
            }
        }
        newVal = newVal.map(i => { return { "text": i } });
        if (this.#optionValue && newVal.length == this.#optionValue.length && newVal.every((v, i) => v === this.#optionValue[i])) return false;
        this.#optionValue = newVal;
        this.#dataSource = [...this.#optionValue];
        return true;
    }
    option_value(val, loadData) {
        if (!this.#SetOptionValue(val)) return;
        if (!this.#ready) return;
        if (this.dxTable && DevExpress.ui.dxDataGrid.getInstance(this.dxTable)) {
            $(this.dxTable).dxDataGrid("instance").dispose();
        }
        if (!loadData) {
            if (this.#optionStyle == "平铺选择") {
                this.#ResetElement(false, true);
            }
            if (this.#value) {
                let tempValue = this.#value;
                this.#value = "";
                this.#dontValueChange = true;
                this.value = tempValue;
                this.#dontValueChange = false;
            }
        }
    }
    get text() {
        return this.#text;
    }
    set text(val) {
        if (this.#text === val) return;
        if (this.#value && !val) return; //有value值，传text进来时是错误的逻辑，不处理
        this.#text = val;
        if (!this.#ready) return;
        if (this.input) {
            if (this.input.tagName == "INPUT") {
                if (this.#optionStyle == "平铺选择") {
                } else {
                    this.#SetTextTab();
                }
            } else {
                this.input.innerText = val ?? "";
                this.input.title = val ?? "";
            }
        }
    }
    #SetTextTab() {
        const isMultiple = this.getAttribute("multiple")?.toLowerCase() == "true";
        this.valueContent.innerHTML = "";
        if (this.#text) {
            this.#text.split(",").forEach(m => {
                let tag = document.createElement("div");
                tag.innerHTML = m;
                tag.classList.add("tag-text");
                this.valueContent.appendChild(tag);
                this.valueContent.classList.add("have-value");
            });
        } else {
            this.valueContent.classList.remove("have-value");
        }
    }
    get value() {
        return this.#value ?? null;
    }
    set value(val) {
        if ((this.#value ?? null) === (val ?? null)) return; //相同或赋无效值都不处理
        this.#value = val;
        if (!this.#ready) return;
        if (!this.#value) {
            if (this.#optionStyle == "平铺选择") {
                let inputs = this.querySelectorAll("input");
                inputs.forEach(i => {
                    i.checked = false;
                    i.removeAttribute("checked");
                });
            }
            this.text = "";
        } else {
            let arrVal = this.#value.split(",");
            if (this.#optionStyle == "平铺选择") {
                let inputs = this.querySelectorAll("input");
                inputs.forEach(i => {
                    i.checked = arrVal.includes(i.value);
                    if (i.checked) {
                        i.setAttribute("checked", "");
                    } else {
                        i.removeAttribute("checked");
                    }
                });
            }
            this.text = this.#value;
        }
        if (this.input && this.#optionStyle == "下拉选择" && !this.hasAttribute("disabled")) {
            if (this.#value) this.input.placeholder = " "; else this.input.placeholder = this.getAttribute("placeholder") ?? " ";
        }
        if (!this.#dontValueChange) this.E_CustomerEvent("valuechange");
    }
    GetSelectItem = function () {
        let multiple = !(!this.hasAttribute("multiple") || this.getAttribute("multiple").toString().toLowerCase() == "false");
        if (!this.#value) {
            return multiple ? [] : null;
        } else {
            let arrVal = this.#value.split(",");
            let arrData = this.#optionValue.filter(i => arrVal.includes(i.text));
            let arrItem = arrData.map(i => {
                return {
                    id: i.text,
                    name: i.text,
                    detail: i
                };
            });
            return multiple ? arrItem : arrItem[0];
        }
    }
    GetAllItem() {
        return this.#optionValue.map(i => {
            return {
                id: i.text,
                name: i.text,
                detail: i
            };
        });
    }
    static get observedAttributes() {
        return [
            "value",//缺省值
            "text",
            "disabled",
            "placeholder",
            "data-option-style",
            "multiple",
            "data-option-text-list"
        ];
    }
    attributeChangedCallback(name, oldValue, newValue) {
        if (!this.#ready || oldValue === newValue) return;
        this.#SetAttribute(name, newValue, oldValue);
    }
    #SetAttribute(name, newValue, oldValue) {
        this.#optionStyle = this.getAttribute("data-option-style");
        if (this.#optionStyle == null) {
            this.setAttribute("data-option-style", "下拉选择");//为了样式
            this.#optionStyle = "下拉选择";
        }
        switch (name) {
            case "value": {
                this.value = newValue;
                break;
            }
            case "text": {
                this.text = newValue;
                break;
            }
            case "disabled": {
                this.#ResetElement();
                break;
            }
            case "placeholder": {
                if (!this.hasAttribute("disabled") && this.input && this.input.type == "text" && !this.#value) {
                    this.input.placeholder = newValue ? newValue : " ";
                }
                break;
            }
            case "data-option-style": {
                this.#ResetElement();
                break;
            }
            case "multiple": {
                let changed = false;
                if ((oldValue == "true" || oldValue == "") && (newValue == "false" || newValue == null)) {
                    changed = true;
                    if (this.#value) this.#value = this.#value.split(",")[0];
                    if (this.#text) this.#text = this.#text.split(",")[0];
                } else if ((oldValue == "false" || oldValue == null) && (newValue == "true" || newValue == "")) {
                    changed = true;
                }
                if (changed) {
                    if (this.#optionStyle == "下拉选择" || this.#optionStyle == "弹出选择") {
                        if (this.dxTable && DevExpress.ui.dxDataGrid.getInstance(this.dxTable)) {
                            $(this.dxTable).dxDataGrid("instance").dispose();
                        }
                    } else if (this.#optionStyle == "平铺选择") {
                        this.#ResetElement();
                    } else if (this.#optionStyle == "滑动选择") {
                    }
                }
                break;
            }
            case "data-option-text-list": {
                if (this.#SetOptionValue(newValue)) {
                    if (this.#optionStyle == "下拉选择" || this.#optionStyle == "弹出选择") {
                        if (this.dxTable && DevExpress.ui.dxDataGrid.getInstance(this.dxTable)) {
                            $(this.dxTable).dxDataGrid("instance").dispose();
                        }
                    } else if (this.#optionStyle == "平铺选择") {
                        this.#ResetElement(false, true);
                    } else if (this.#optionStyle == "滑动选择") {
                    }
                }
                break;
            }
        }
    }
    focus = function () {
        if (!this.hasAttribute("disable") && this.input) this.input.focus();
    }
    blur = function () {
        if (!this.hasAttribute("disable") && this.input) this.input.blur();
    }
    CheckValue(curData) {
        let checkResult = true;
        if (this.#value) {
            if (this.getAttribute("data-unique")?.toLocaleLowerCase() == "true") {
                checkResult = this.F_UniqueCheck(this.#value.split(","), this.input);
            }
        }
        let isRequired = this.getAttribute("required") == "required";
        if (isRequired && !this.#value) {
            checkResult = false;
            this.F_Prompt(this.input ?? this, `输入项“${this.getAttribute("data-showname")}”请设置值！`);
        }
        return checkResult;
    }
    static { //注册标签
        customElements.define("hrs-select-simple", HrsSelectSimple);
    }
}
class HrsSelectView extends ZLElement {
    constructor() {
        super();
        this.#labelGuid = guid(); // 每个实例的唯一标识
    }
    get depend() {
        return ["devexpress"];
    }
    HRS_GUID = {
        RES_NAME_PROP: "9c868ff1-7c12-0cdc-1490-86666d80841b",//名称属性模板
        SORT_ASC: "升序"
    }
    #labelGuid;
    #optionStyle;
    #ready = false;
    #firstShow = false;
    #dontBlur = false;
    #dontSelectionChanged = false;
    #dontValueChange = false;
    #inputInterval;
    #lastInputTime;
    #lastInputValue;
    #lastSearchText;
    #lastWidth;
    #lastHeight;
    #value;
    #text;
    #textIcon;
    #optionValue = [];//选项值域明细
    #view;//视图定义数据
    #nameCol;//视图名称列
    #columns = [];//Dx表格列
    #dataSource = [];//Dx数据源：自行实现的过滤后的数据
    #virtualSortField;  //虚拟排序字段
    disconnectedCallback() {
        this.#ready = false;
        if (this.dxTable) {
            if (window.DevExpress && DevExpress.ui.dxDataGrid.getInstance(this.dxTable)) {
                if (document.childElementCount > 0) $(this.dxTable).dxDataGrid("instance").dispose();
            }
            $(document).off("mousedown." + this.#labelGuid);
        }
    }
    connectedCallback() {
        if (!this.#ready) {
            if (this.input) {
                this.#ready = true;
                return;
            }
            this.classList.add("hrs-select");
            this.#ResetElement(true);
        }
    }
    #ResetElement(init) {
        this.#optionStyle = this.getAttribute("data-option-style");
        if (this.#optionStyle == null) {
            this.setAttribute("data-option-style", "下拉选择");//为了样式
            this.#optionStyle = "下拉选择";
        }
        this.#LoadViewDefineData();
        if (this.dxTable && window.DevExpress && DevExpress.ui.dxDataGrid.getInstance(this.dxTable)) {
            $(this.dxTable).dxDataGrid("instance").dispose();
        }
        this.innerHTML = "";
        this.input = undefined;
        this.btnPopup = undefined;
        this.btnClear = undefined;
        this.dxTable = undefined;
        this.valueContent = undefined;
        if (this.#optionStyle == "下拉选择") {
            this.#ResetElementDropDown();
        } else if (this.#optionStyle == "平铺选择") {
            this.#ResetElementFlat();
        }
        this.#ready = true;
        if (init) {
            if (this.hasAttribute("value") && this.getAttribute("value") != "") {//只有属性名与值为""一样
                this.#value = this.getAttribute("value");
            }
            if (this.hasAttribute("text") && this.getAttribute("text") != "") {
                this.#text = this.getAttribute("text");
            }
        } else {
        }
        for (let i = 0; i < this.attributes.length; i++) {
            let attr = this.attributes[i];
            if (!["value", "text", "disabled", "data-option-style", "multiple", "data-option-view"].includes(attr.name)) {
                this.#SetAttribute(attr.name, attr.value);
            }
        }
        let tempText = this.#text;
        let tempTextIcon = this.#textIcon;
        if (this.#value || this.#value === 0 || this.#value === "0") {
            let value = this.#value;
            this.#value = null;
            this.value = value;//执行时会触发对this.#value赋值
        }
        if (tempText) this.#text = tempText;//重置赋值时强制保留原显示文本，可能值域被切换了
        if (tempTextIcon) this.#textIcon = tempTextIcon;//重置赋值时强制保留原显示文本，可能值域被切换了
        let disabled = this.hasAttribute("disabled");
        if (this.#text || this.#text === 0 || this.#text === "0") {
            let text = this.#text;
            this.#text = null;
            this.text = text;//执行时会触发对this.#text赋值
        }
        if (this.#view) {
            let view = this.#view;
            this.#view = null;
            this.view = view;//执行时会触发对this.#view赋值
        }
    }
    #ResetElementFlat() {
        let disabled = this.hasAttribute("disabled");
        let isVertical = this.hasAttribute("data-option-vertical") && this.getAttribute("data-option-vertical").toString().toLowerCase() == "true";
        let multiple = !(!this.hasAttribute("multiple") || this.getAttribute("multiple").toString().toLowerCase() == "false");
        if (disabled) {
            this.innerHTML = `<div></div>`;
            this.input = this.querySelector("div");
            this.valueContent = this.querySelector("div");
        } else {
            let html = "";
            let iconCol = this.getAttribute("data-option-svg");
            if (this.#optionValue) {
                for (let i = 0; i < Math.min(this.#optionValue.length, 50); i++) {
                    html += `<label ${iconCol ? `class="tag-lab"` : ""}><input type="${multiple ? "checkbox" : "radio"}" name="op_${this.#labelGuid}" id="op_${this.#optionValue[i].resource_detail_id}"
                            value="${this.#optionValue[i].resource_detail_id}">${iconCol ? `<div class="tag-svg">${this.#optionValue[i][iconCol]}</div>` : this.#GetSelectItemName(this.#optionValue[i])
                        }</label >`;
                };
            } else {
                html += `<label><input type="${multiple ? "checkbox" : "radio"}" name="op_${this.#labelGuid}"></label>`;
            }
            this.innerHTML = html;
            let inputs = this.querySelectorAll("input");
            this.input = inputs[0];//记录第一个
            if (isVertical) this.classList.add("hrs-select-vertical");//垂直排列
            inputs.forEach(input => {
                $(input).on("click", (e) => {
                    if (e.target.type == "radio" && e.target.value == this.#value) {
                        e.target.checked = false;
                    }
                    let arrValue = [];
                    let inputsChecked = this.querySelectorAll("input:checked");
                    inputsChecked.forEach(i => { arrValue.push(i.value); });
                    this.#dontValueChange = true;
                    this.value = arrValue.join(",");
                    this.#dontValueChange = false;
                    e.stopPropagation();
                    this.E_Change();
                });
                $(input).on("change", (e) => { e.stopPropagation(); }); //阻止事件冒泡，避免触发当前元素的change事件
            });
        }
    }
    #ResetElementDropDown() {
        let disabled = this.hasAttribute("disabled");
        if (disabled) {
            this.innerHTML = `<div></div>`;
            this.input = this.querySelector("div");
            this.valueContent = this.querySelector("div");
        } else {
            this.innerHTML = `<div class="dx-table-base"></div>
                                <div class="value-content"></div>
                                <input type="text" placeholder="">
                                <div class="btn-clear"></div>
                                <div class="btn-popup"></div>`;
            this.input = this.querySelector("input[type='text']");
            this.btnPopup = this.querySelector(".btn-popup");
            this.btnClear = this.querySelector(".btn-clear");
            this.dxTable = this.querySelector(".dx-table-base");
            this.valueContent = this.querySelector(".value-content");
            $(document).on("mousedown." + this.#labelGuid, this.#MouseDownEvent.bind(this));
            $(this.input).on("change", (e) => { e.stopPropagation(); });
            $(this.dxTable).on("change", (e) => { e.stopPropagation(); });
            $(this.dxTable).on("valuechange", (e) => { e.stopPropagation(); });
            $(this).on("valuechange", (e) => {
                if (e.target != e.currentTarget) {
                    e.stopImmediatePropagation();
                }
            });
            $(this.btnClear).on("click", (e) => {
                if (!this.valueContent.innerHTML) return;
                this.input.value = "";
                this.#dontValueChange = true;
                this.value = "";
                this.text = "";
                this.#dontValueChange = false;
                this.E_Change();
                this.input.focus();
                this.input.placeholder = this.getAttribute("placeholder") ?? " ";
                if (!$(this.dxTable).is(":hidden")) {
                    this.#RefrehDropDownbyInput();
                }
            });
            $(this.input).on("blur", (e) => {
                if (this.input.type != "text") return;
                if (this.#dontBlur) {
                    this.#dontBlur = false;
                    return;
                }
                clearInterval(this.#inputInterval);
            });
            $(this.input).on("focus", (e) => {
                if (this.input.type != "text") return;
                this.#inputInterval = setInterval(() => {
                    if (this.#lastInputTime && new Date() - this.#lastInputTime > 300) {
                        if (!this.#lastInputValue || this.input.value.trim() != this.#lastInputValue.trim()) {
                            this.#lastInputTime = undefined;
                            this.#lastInputValue = this.input.value;
                            if (!(this.input.value == "" && $(this.dxTable).is(":hidden"))) {
                                this.#RefrehDropDownbyInput();
                            }
                        }
                    } else {
                        this.#lastInputValue = undefined;
                    }
                }, 10);
            });
            $(this.input).on("input", (e) => {
                this.#lastInputTime = new Date();
            });
            $(this.input).on("keydown", (e) => {
                if (this.input.type != "text" || !this.dxTable) return;
                if ($(this.dxTable).is(":hidden")) {
                    if (e.keyCode == 13 || e.keyCode == 9) {
                        if (!e.target.value && this.hasAttribute("required")) {
                            e.preventDefault();
                            e.stopPropagation();
                        }
                    }
                    else if (e.keyCode == 32) {
                        this.btnPopup.click();
                        e.preventDefault();
                        e.stopPropagation();
                    }
                }
                else {
                    if (e.keyCode == 27) {
                        this.dxTable.style.display = "none";
                        e.preventDefault();
                        e.stopPropagation();
                    }
                    else if (e.keyCode == 32) {
                        let multiple = !(!this.hasAttribute("multiple") || this.getAttribute("multiple").toString().toLowerCase() == "false");
                        if (multiple) {
                            this.#SelectPendingRow(true);
                        } else {
                            this.dxTable.style.display = "none";
                        }
                        e.preventDefault();
                        e.stopPropagation();
                    }
                    else if (e.keyCode == 38) {
                        this.#MovePendingSelectRow(-1);
                        e.preventDefault();
                        e.stopPropagation();
                    }
                    else if (e.keyCode == 40) {
                        this.#MovePendingSelectRow(1);
                        e.preventDefault();
                        e.stopPropagation();
                    }
                    else if (e.keyCode == 13) {
                        this.#SelectPendingRow(false);
                        this.dxTable.style.display = "none";
                        e.preventDefault();
                        e.stopPropagation();
                    }
                }
            });
            $(this.input).on("click", (e) => {
                if (this.input.type != "text") return;
                if (this.dxTable && this.dxTable.style.display == "block") {
                    this.dxTable.style.display = "none";
                } else {
                    if (this.input.selectionEnd == this.input.selectionStart) {
                        this.btnPopup.click();
                        e.stopPropagation();
                    }
                }
            });
            $(this.valueContent).on("click", (e) => {
                if (this.input.type != "text") return;
                if (this.dxTable && this.dxTable.style.display == "block") {
                    this.dxTable.style.display = "none";
                } else {
                    if (this.input.selectionEnd == this.input.selectionStart) {
                        this.btnPopup.click();
                        e.stopPropagation();
                    }
                }
            });
            $(this.btnPopup).on("click", (e) => {
                if (this.dxTable && this.dxTable.style.display == "block") {
                    this.dxTable.style.display = "none";
                    this.input.focus();
                    return;
                }
                this.#RefrehDropDownbyInput();
            });
        }
    }
    #LoadViewDefineData(viewData) {
        let disabled = this.hasAttribute("disabled");
        if (viewData) {
            this.#view = viewData;
            this.#nameCol = this.#view.view_columns.find((col) => col.column_prop_id == this.HRS_GUID.RES_NAME_PROP);
        }
        this.#columns = [];
        if (this.#optionStyle == "下拉选择" || this.#optionStyle == "弹出选择") {
            if (!disabled && this.#view) {
                $.map(this.#view.view_columns.filter(col => col.col_type === "1"), col => {
                    if (col.show_tag === false && !col.column_sort_order) return;
                    let dataType = col.data_use_type_id;
                    let dataField = col.owner_resource_type_rel_id + (dataType == "fad0a247-7b65-cb52-f666-7a42a94115e1" ? "_Name" : "");
                    let result = this.#columns.find(c => c.dataField == dataField);
                    if (!result) {
                        let colData = {
                            dataField: dataField,
                            caption: col.column_display_name,
                            Item: col,//列原始数据
                            visible: col.show_tag
                        }
                        if (col.column_sort_order) {
                            if (col.column_sort_order == this.HRS_GUID.SORT_ASC) {
                                colData.sortOrder = "asc";
                            } else {
                                colData.sortOrder = "desc";
                            }
                            colData.sortIndex = Number(col.column_sort_priority) + 1;
                        }
                        this.#columns.push(colData);
                    }
                });
                let dataField = uuid();
                this.#virtualSortField = dataField;
                let col = {
                    "column_id": '',
                    "column_pid": null,
                    "column_sno": 99,
                    "column_source": "虚拟属性",
                    "column_rel_id": null,
                    "column_prop_id": "",
                    "column_prop_name": "",
                    "column_display_name": "虚拟选择排序",
                    "column_display_name_exp": "",
                    "data_use_type_id": "a2a4f88d-6205-030f-0866-1deb79f58dd5",
                    "data_base_type_id": "b4009c86-e597-099b-f74a-8442749747e5",
                    "column_sort_priority": "0",
                    "column_sort_order": "降序",
                    "owner_resource_type_rel_id": dataField,
                    "col_type": "1",
                    "relation_resource_rel": null,
                    "relation_resource_column": null,
                    "OpView_Id": null,
                    "OpIcon_Id": null,
                    "OpView_Data_Source": null,
                    "show_tag": false,
                    "col_combined_attribute_list": [],
                    "view_id": "",
                    "column_label_html": `<hrs-input class='Data' type='text' id='${dataField}' data-column_id='' data-id='${dataField}' data-showname='虚拟选择排序' maxlength='255' data-holdfocus='False' data-unique='false' ></hrs-input>`,
                    "deco_prop": null,
                    "column_prop_remark": null,
                    "comb_res_prop_id": null,
                    "IsDetailed": false,
                    "Now_View_ID": ""
                };
                this.#columns.push({
                    dataField: dataField,
                    caption: col.column_display_name,
                    Item: col,
                    sortOrder: "desc",
                    sortIndex: 0,
                    visible: false // 隐藏虚拟列
                });
            }
        }
    }
    #RowSelect(rowIndex) {
        if (!this.dxTable) return;
        let dxTable = $(this.dxTable).dxDataGrid("instance");
        let rowKey = dxTable.getKeyByRowIndex(rowIndex);
        let checked = dxTable.getSelectedRowKeys().includes(rowKey);
        if (!checked) {
            dxTable.selectRows([rowKey], true);
        } else {
            dxTable.deselectRows([rowKey]);
        }
    }
    #MouseDownEvent(e) {
        if (!this.dxTable) return;
        if (!this.contains(e.target)) {
            if (this.dxTable.style.display == "block") this.dxTable.style.display = "none";
            this.input.value = "";//清空输入框
        }
        if (this.contains(e.target) && e.target != this.input) {
            this.#dontBlur = true;
        }
        if (this.dxTable.contains(e.target)) {
            setTimeout(() => { this.input.focus(); }, 10);//异步才能有效定位
        }
    }
    #RefrehDropDownbyInput() {
        if (this.#optionStyle != "下拉选择") return;
        if (!this.#view) {
            layer.msg("没有指定选项视图。");
            this.input.focus();
            return;
        }
        if (this.#columns.length == 0) {
            layer.msg("选择视图中没有设置显示列。");
            this.input.focus();
            return;
        }
        if (!this.#nameCol) {
            layer.msg("选择视图中缺少名称列。");
            this.input.focus();
            return;
        }
        let inputText = this.input.value.trim();//中文输入时可能有临时空格
        let searchText;
        const inputMinLength = 1;//指定输入文本最小长度
        if (inputText == "" || inputText == (this.#text ?? "") || inputText.length < inputMinLength) {
            searchText = "";
        } else {
            searchText = inputText;
        }
        this.dxTable.classList.add("dx-table-base");
        let { popupLeft, popupTop, popupWidth, popupHeight } = {};
        let firstShow = false;
        if ($(this.dxTable).is(":hidden")) {
            $(this.dxTable).find(".dx-pending-row").removeClass("dx-pending-row");
            ({ popupWidth, popupHeight } = this.#GetPopupWindowRect());
            popupWidth = this.#lastWidth ? this.#lastWidth : popupWidth;
            popupHeight = this.#lastHeight ? this.#lastHeight : popupHeight;
            $(this.dxTable).css({ left: 0, top: 0, width: popupWidth, height: popupHeight, display: "block", opacity: 0 });
            firstShow = true;
        }
        if (!DevExpress.ui.dxDataGrid.getInstance(this.dxTable)) {
            let option = this.#GetDxTableInitOption();
            $(this.dxTable).dxDataGrid(option);
            firstShow = true;
        }
        let dxTable = $(this.dxTable).dxDataGrid("instance");
        dxTable.option("dataSource", this.#dataSource);
        if (searchText != this.#lastSearchText) {
            dxTable.searchByText(searchText);
            this.#lastSearchText = searchText;
        }
        setTimeout(() => {
            $(this.dxTable).css({ display: "block" });//延迟后可能被其他事件隐藏了
            ({ popupLeft, popupTop, popupWidth, popupHeight } = this.#GetPopupWindowRect());
            if (firstShow) this.#firstShow = true;//最后显示时才设置
            $(this.dxTable).css({ left: popupLeft, top: popupTop, width: popupWidth, height: popupHeight, display: "block", opacity: 1 });
            dxTable.refresh();
            this.#lastWidth = popupWidth;
            this.#lastHeight = popupHeight;
        }, 100);
    }
    #GetDxTableInitOption() {
        let multiple = !(!this.hasAttribute("multiple") || this.getAttribute("multiple").toString().toLowerCase() == "false");
        if (this.#columns.length == 1) {
            this.dxTable.classList.add("dx-table-simple");
        } else {
            this.dxTable.classList.remove("dx-table-simple");
        }
        let option = {
            keyExpr: "resource_detail_id",
            dataSource: this.#dataSource,
            columns: this.#columns,
            selection: {
                mode: multiple ? 'multiple' : 'single',
                showCheckBoxesMode: 'always'
            },
            showRowLines: true,//是否显示表格行线
            showColumnLines: true,//是否显示表格列线
            showColumnHeaders: this.#columns.filter(m => m.visible).length > 1,//是否显示列头
            searchPanel: {
                visible: false,
                searchVisibleColumnsOnly: true,//仅搜索可见列的内容
                placeholder: "搜索",
            },
            filterRow: {
                visible: false,
                applyFilter: 'auto',
                showOperationChooser: false,
            },
            sorting: {
                ascendingText: '排序升序',
                clearText: '清除排序',
                descendingText: '排序降序',
                mode: 'multiple'
            },
            allowColumnReordering: true,//列拖动
            allowColumnResizing: true,//列调整宽度 --- 必须 列自动宽度 生效
            columnAutoWidth: true,//列自动宽度
            columnMinWidth: 50,//列最小宽度
            wordWrapEnabled: false,//允许列头换行
            scrolling: {
                mode: this.#dataSource.length > 200 ? 'virtual' : 'standard',
                preloadEnabled: true,
                rowRenderingMode: this.#dataSource.length > 200 ? 'virtual' : 'standard'
            },
            paging: {
                enabled: false
            },
            noDataText: "",//无数据提示文本
            rowAlternationEnabled: false,//渐变行
            hoverStateEnabled: true,
            showBorders: true,//显示表格边框
            editing: {
                confirmDelete: false
            }
        }
        option.dataRowTemplate = ($dxRowContainer, dxData) => {
            let { columns, data } = dxData;
            let html = "<tr class='dx-row'>";
            for (let i = 0; i < columns.length; i++) {
                if (columns[i].type == "selection") {
                    html += `<td style='text-align: center; vertical-align: middle; line-height: 0;'><input type='checkbox' ${dxData.isSelected ? "checked" : ""} class='dx-row-select' style='width: 16px;height: 16px; pointer-events: none;'></td>`;
                    columns[i].width = 32;
                } else {
                    let viewCol = columns[i].Item;
                    let value = data[viewCol.owner_resource_type_rel_id] ?? "";
                    html += "<td>" + this.#GetColHtml(viewCol, value) + "</td>";
                }
            }
            html += "</tr>";
            $dxRowContainer.html(html);
            for (let i = 0; i < columns.length; i++) {
                let viewCol = columns[i].Item;
                if (viewCol && viewCol.data_base_type_id == "c863c7d2-85c4-4871-1bf7-73cdf6dcad83") {
                    let $select = $dxRowContainer.find(`[data-id="${viewCol.owner_resource_type_rel_id}"]`);
                    if ($select.length > 0) {
                        if (data[viewCol.owner_resource_type_rel_id + "_Name"] == null) {
                            $select[0].text = data[viewCol.owner_resource_type_rel_id];
                        } else {
                            $select[0].text = data[viewCol.owner_resource_type_rel_id + "_Name"];
                        }
                    }
                }
            }
        };
        option.onSelectionChanged = (e) => {
            if (this.#virtualSortField) {
                this.#dataSource.forEach(row => {
                    row[this.#virtualSortField] = "";
                });
                e.selectedRowKeys.forEach(key => {
                    let row = this.#dataSource.find(r => r.resource_detail_id === key);
                    if (row) row[this.#virtualSortField] = "1";
                });
                let dxTable = $(this.dxTable).dxDataGrid("instance");
                dxTable.option("dataSource", this.#dataSource);
            }
            e.currentDeselectedRowKeys.forEach((key) => {
                let rowIndex = e.component.getRowIndexByKey(key);
                if (rowIndex > -1) {
                    let $row = e.component.getRowElement(rowIndex);
                    $row.find(".dx-row-select").prop("checked", false);
                }
            });
            e.currentSelectedRowKeys.forEach((key) => {
                let rowIndex = e.component.getRowIndexByKey(key);
                if (rowIndex > -1) {
                    let $row = e.component.getRowElement(rowIndex);
                    $row.find(".dx-row-select").prop("checked", true);
                }
            });
            $(this.dxTable).find(".dx-pending-row").removeClass("dx-pending-row");
            if (this.#dontSelectionChanged) return;
            this.#dontValueChange = true;
            this.value = e.selectedRowKeys.join(",");
            this.#dontValueChange = false;
            if (!multiple) {
                this.dxTable.style.display = "none";
            }
            this.input.value = "";
            if (this.#value) this.input.placeholder = " "; else this.input.placeholder = this.getAttribute("placeholder") ?? " ";
            this.input.focus();
            this.E_Change();
        };
        option.onRowClick = (e) => {
            if (multiple) this.#RowSelect(e.rowIndex);
        }
        option.onRowDblClick = (e) => {
            this.dxTable.style.display = "none";
            this.input.focus();
        };
        option.onContentReady = async (e) => {
            let keys = !this.#value ? [] : this.#value.split(",")
            if (!this.#ArraysEqual(e.component.getSelectedRowKeys(), keys)) {
                this.#dontSelectionChanged = true;//这里避免触发onSelectionChanged事件值改变
                e.component.clearSelection();
                await e.component.selectRows(keys, false);
                this.#dontSelectionChanged = false;
            }
            if (this.#firstShow) {
                this.#firstShow = false;
                if (keys.length > 0) {
                    e.component.navigateToRow(keys[0]);
                }
                this.#MovePendingSelectRow(1);
            }
            if (this.#optionStyle == "下拉选择") {
                this.input.focus();
            } else if (this.#optionStyle == "弹出选择") {
                e.component.focus();
            }
        };
        return option;
    }
    #GetColHtml(viewCol, value) {
        let resHtml = $(viewCol.column_label_html);
        if (value) {
            if (typeof value == "object") value = JSON.stringify(value);
            resHtml.attr("value", value);
        }
        resHtml.attr("disabled", "disabled");
        resHtml.removeClass("Data");
        return resHtml[0].outerHTML;
    }
    #GetPopupWindowRect(useParentRect) {
        let rect = this.getBoundingClientRect();
        let left = rect.left;
        let top = rect.top + rect.height;
        let windowWidth = document.body.clientWidth;
        let windowHeight = document.body.clientHeight;
        if (window.frameElement != null && useParentRect) {
            let iframeRect = window.frameElement.getBoundingClientRect();
            top = iframeRect.top + top;
            left = iframeRect.left + left;
            windowWidth = window.parent.document.body.clientWidth;
            windowHeight = window.parent.document.body.clientHeight;
        }
        const needWidthMin = 500;
        const needHeightMin = 245;
        let needWidth;
        let needHeight;
        if (this.#optionValue.length == 0) {
            needWidth = this.#columns.length > 0 ? this.#columns.length * 100 : rect.width;
            if (this.#columns.length > 0) {
                if (!(!this.hasAttribute("multiple") || this.getAttribute("multiple").toString().toLowerCase() == "false")) {
                    needWidth += 32;//多选时有选择列
                }
            }
            needHeight = (this.#columns.length > 1 ? 2 : 1) * 31;
        }
        else if (this.#dataSource.length == 0) {
            needWidth = this.#lastWidth;
            needHeight = (this.#columns.length > 1 ? 2 : 1) * 31;
        }
        else if (this.dxTable && DevExpress.ui.dxDataGrid.getInstance(this.dxTable) && !$(this.dxTable).is(":hidden")) {
            needWidth = $(this.dxTable).find(".dx-datagrid-rowsview table").width() + 5;
            let headHeight = $(this.dxTable).find(".dx-datagrid-headers table").height() ?? 0;
            let bodyHeight = $(this.dxTable).find(".dx-datagrid-rowsview table").height() ?? 0;
            if (headHeight == 0 && bodyHeight == 0) {
                needHeight = 31;
            } else {
                needHeight = headHeight + (bodyHeight == 0 ? headHeight : bodyHeight) + 3;
            }
            if (needWidth > this.clientWidth) {
                needHeight += 10;
            }
            let freeSpace = $(this.dxTable).find("tbody.dx-freespace-row");
            if (freeSpace.length > 0) needHeight -= freeSpace.height();
        }
        else {
            needWidth = this.#columns.length > 0 ? this.#columns.length * 100 : rect.width;
            if (this.#columns.length > 0) {
                if (!(!this.hasAttribute("multiple") || this.getAttribute("multiple").toString().toLowerCase() == "false")) {
                    needWidth += 32;//多选时有选择列
                }
            }
            needHeight = (Math.max(this.#dataSource.length, 1) + (this.#columns.length > 1 ? 1 : 0)) * 31 + 3;
        }
        let popupWidth;
        if (this.#columns.length == 1) {
            popupWidth = rect.width;
        } else {
            if (windowWidth - left >= needWidth || windowWidth - left >= needWidthMin || windowWidth - left >= rect.right) {
                popupWidth = Math.max(Math.min(windowWidth - left - 10, needWidth), rect.width);
            } else {
                popupWidth = Math.max(Math.min(rect.right - 10, needWidth), rect.width);
                left = rect.right - popupWidth;
            }
        }
        let popupHeight;
        if (windowHeight - top >= needHeight || windowHeight - top >= needHeightMin || windowHeight - top >= rect.top) {
            popupHeight = Math.min(windowHeight - top - 10, needHeight);
        } else {
            popupHeight = Math.min(rect.top - 10, needHeight);
            top = rect.top - popupHeight;
        }
        return { popupLeft: left, popupTop: top, popupWidth: popupWidth, popupHeight: popupHeight };
    }
    #RestoreInputText() {
        if (this.input.value != (this.#text ?? "")) {
            this.input.value = this.#text ?? "";
            if (this.input.clientWidth < this.input.scrollWidth) {
                this.input.selectionStart = 0;
                this.input.selectionEnd = 0;
            }
            this.#dataSource = [...this.#optionValue];
            if (this.dxTable) {
                this.dxTable.style.display = "none";
            }
        }
    }
    #ArraysEqual(arr1, arr2) {
        if (arr1.length != arr2.length) return false;
        let sortedArr1 = arr1.slice().sort();
        let sortedArr2 = arr2.slice().sort();
        if (sortedArr1.join(",") !== sortedArr2.join(",")) return false;
        return true;
    }
    #SelectPendingRow(switchSelStatus) {
        let $row = $(this.dxTable).find(".dx-pending-row");
        if ($row.length == 0) return;
        let multiple = !(!this.hasAttribute("multiple") || this.getAttribute("multiple").toString().toLowerCase() == "false");
        let dxTable = $(this.dxTable).dxDataGrid("instance");
        let rowIndex = $(this.dxTable).find(".dx-data-row").index($row);
        let key = dxTable.getKeyByRowIndex(rowIndex);
        if (multiple && switchSelStatus) {
            this.#RowSelect(rowIndex);
            $row.addClass("dx-pending-row");//继续保持待选状态
        } else {
            dxTable.selectRows([key], multiple);//多选时为追加选择
        }
    }
    async #MovePendingSelectRow(direction) {
        if (direction != 1 && direction != -1) return;
        if (!this.dxTable) return;
        if (!DevExpress.ui.dxDataGrid.getInstance(this.dxTable)) return;
        if ($(this.dxTable).is(":hidden")) return;
        let dxTable = $(this.dxTable).dxDataGrid("instance");
        let dataSource = dxTable.getDataSource();
        let filter = dxTable.getCombinedFilter();
        let sort = dataSource.sort();
        let data;
        await dataSource.store().load({ filter: filter, sort: sort }).then((dataResult) => {
            data = dataResult;
        });
        if (data.length == 0) return;
        let visibleRows = this.#GetVisibleRows();
        let baseRow = visibleRows.find(row => row.pendingRow);
        if (!baseRow) {
            baseRow = visibleRows.find(row => row.isSelected);
            if (!baseRow) {
                if (direction == 1) {
                    baseRow = visibleRows[0];
                }
                else if (direction == -1) {
                    baseRow = visibleRows[visibleRows.length - 1];
                }
            }
            dxTable.getRowElement(baseRow.rowIndex).addClass("dx-pending-row");
            await dxTable.navigateToRow(baseRow.key);
        }
        else {
            let dataIndex = baseRow.dataIndex;
            dataIndex = (direction == 1) ? dataIndex + 1 : dataIndex - 1;
            if (dataIndex >= 0 && dataIndex < data.length) {
                dxTable.getRowElement(baseRow.rowIndex).removeClass("dx-pending-row");
                if (dxTable.option().scrolling.mode == "virtual") {
                    await dxTable.navigateToRow(data[dataIndex].resource_detail_id);
                } else {
                    dxTable.navigateToRow(data[dataIndex].resource_detail_id);
                }
                let nextIndex = dxTable.getRowIndexByKey(data[dataIndex].resource_detail_id);
                dxTable.getRowElement(nextIndex).addClass("dx-pending-row");
            }
        }
    }
    #GetVisibleRows() {
        let dxTable = $(this.dxTable).dxDataGrid("instance");
        let scrollable = dxTable.getScrollable();//这个对象是不变的
        let scrollTop = scrollable.scrollTop();
        let clientHeight = scrollable.clientHeight();
        let rows = dxTable.getVisibleRows();
        let visibleRows = [];
        rows.forEach((row) => {
            let $row = dxTable.getRowElement(row.rowIndex);
            let rowTop = $row[0].offsetTop;
            let rowHeight = $row.height();
            if (rowTop + rowHeight > scrollTop && rowTop < scrollTop + clientHeight) {
                row.pendingRow = $row.hasClass("dx-pending-row");
                visibleRows.push(row);
            }
        });
        return visibleRows;
    }
    get view() {
        return this.#view;
    }
    set view(val) {
        if (this.#view === val) return;//相同或赋无效值都不处理
        this.#view = val;
        if (!this.#ready) return;
        this.#LoadViewDefineData(val);
    }
    option_value(val, loadData, isAdd = false) {
        if (!val) return false;
        if (isAdd) {
            let arrData = Array.isArray(val) ? val : [];
            this.#optionValue = [...new Set([...this.#optionValue, ...arrData])];
        }
        else {
            if (this.#optionValue && val && val.length == this.#optionValue.length && val.every((v, i) => v === this.#optionValue[i]) && this.#optionValue.length == (this.#dataSource ?? []).length) return;
            this.#optionValue = Array.isArray(val) ? val : [];
        }
        this.#dataSource = [...this.#optionValue];
        if (!this.#ready) return;
        if (!loadData) {
            if (this.#optionStyle == "下拉选择" || this.#optionStyle == "弹出选择") {
                if (this.dxTable && DevExpress.ui.dxDataGrid.getInstance(this.dxTable)) {
                    $(this.dxTable).dxDataGrid("instance").dispose();
                }
            } else if (this.#optionStyle == "平铺选择") {
                this.#ResetElement();
            } else if (this.#optionStyle == "滑动选择") {
            }
            if (this.#value) {
                let tempValue = this.#value;
                this.#value = "";
                this.#dontValueChange = true;
                this.value = tempValue;
                this.#dontValueChange = false;
            }
            if (this.#text && this.getAttribute("data-option-svg") && this.valueContent) {
                this.#SetTextTab();
            }
        }
    }
    get text() {
        return this.#text;
    }
    set text(val) {
        if (this.#text === val) return;
        if (this.#value && !val) return; //有value值，传text进来时是错误的逻辑，不处理
        this.#text = val;
        if (!this.#ready) return;
        if (this.input) {
            if (this.input.tagName == "INPUT") {
                if (this.#optionStyle == "平铺选择") {
                } else {
                    this.#SetTextTab();
                }
            } else {
                if (!this.getAttribute("data-option-svg")) {
                    this.input.innerText = val ?? "";
                    this.input.title = val ?? "";
                } else {
                    this.#SetTextTab();
                }
            }
        }
    }
    get textIcon() {
        return this.#textIcon;
    }
    set textIcon(val) {
        if (!this.getAttribute("data-option-svg")) return; //没有图标列时不处理
        if (this.#textIcon == val) return;
        if (this.#value && !val) return; //有value值，传text进来时是错误的逻辑，不处理
        if (this.input) {
            this.input.innerHTML = "";
            this.input.title = "";
            let values = val.split(",");
            let text = this.#text?.split(",") ?? [];
            values.forEach((m, i) => {
                let tag = document.createElement("div");
                tag.innerHTML = m;
                tag.classList.add("tag-svg");
                tag.title = text[i] ?? "";
                this.input.appendChild(tag);
            });
        }
    }
    #SetTextTab() {
        let iconCol = this.getAttribute("data-option-svg");
        if (iconCol && this.#optionValue.length == 0) return;
        this.valueContent.innerHTML = "";
        if (this.#text) {
            let iconArr = [];
            this.#text.split(",").forEach(m => {
                let tag = document.createElement("div");
                if (iconCol) {
                    let svgText = this.#optionValue.find(n => this.#GetSelectItemName(n) == m)[iconCol];
                    tag.innerHTML = svgText;
                    tag.classList.add("tag-svg");
                    tag.title = m;
                    iconArr.push(svgText);
                }
                else {
                    tag.innerHTML = m;
                    tag.classList.add("tag-text");
                }
                this.valueContent.appendChild(tag);
                this.valueContent.classList.add("have-value");
            });
            if (iconArr.length > 0) {
                this.#textIcon = iconArr.join(",");
            } else {
                this.#textIcon = "";
            }
        } else {
            this.valueContent.classList.remove("have-value");
        }
    }
    get value() {
        return this.#value ?? null;
    }
    set value(val) {
        if ((this.#value ?? null) === (val ?? null)) return; //相同或赋无效值都不处理
        this.#value = val;
        if (!this.#ready) return;
        let disabled = this.hasAttribute("disabled");
        if (!this.#value || (this.#view && !this.#nameCol)) {
            if (this.#optionStyle == "平铺选择" && !disabled) {
                let inputs = this.querySelectorAll("input");
                inputs.forEach(i => {
                    i.checked = false;
                    i.removeAttribute("checked");
                });
            }
            this.text = "";
        }
        else {
            let arrVal = this.#value.split(",");
            if (this.#optionStyle == "平铺选择" && !disabled) {
                let inputs = this.querySelectorAll("input");
                inputs.forEach(i => {
                    i.checked = arrVal.includes(i.value);
                    if (i.checked) {
                        i.setAttribute("checked", "");
                    } else {
                        i.removeAttribute("checked");
                    }
                });
            }
            if (this.#optionValue.length > 0) {
                let arrText = [];
                let arrData = this.#optionValue.filter(i => arrVal.includes(i.resource_detail_id));
                arrData.forEach(i => {
                    if (this.#GetSelectItemName(i)) {
                        arrText.push(this.#GetSelectItemName(i));
                    }
                });
                this.text = arrText.join(",");//中文逗号
            }
        }
        if (this.input && this.#optionStyle == "下拉选择" && !this.hasAttribute("disabled")) {
            if (this.#value) this.input.placeholder = " "; else this.input.placeholder = this.getAttribute("placeholder") ?? " ";
        }
        if (!this.#dontValueChange) this.E_CustomerEvent("valuechange");
    }
    GetSelectItem() {
        let multiple = !(!this.hasAttribute("multiple") || this.getAttribute("multiple").toString().toLowerCase() == "false");
        if (!this.#value) {
            return multiple ? [] : null;
        } else {
            let arrVal = this.#value.split(",");
            let arrData = this.#optionValue.filter(i => arrVal.includes(i.resource_detail_id));
            let arrItem = arrData.map(i => {
                return {
                    id: i.resource_detail_id,
                    name: this.#nameCol ? this.#GetSelectItemName(i) : "",
                    detail: i
                };
            });
            return multiple ? arrItem : arrItem[0];
        }
    }
    GetAllItem() {
        return this.#optionValue.map(i => {
            return {
                id: i.resource_detail_id,
                name: this.#nameCol ? this.#GetSelectItemName(i) : "",
                detail: i
            }
        });
    }
    static get observedAttributes() {
        return [
            "value",//缺省值
            "text",
            "disabled",
            "placeholder",
            "data-option-style",
            "multiple",
        ];
    }
    attributeChangedCallback(name, oldValue, newValue) {
        if (!this.#ready || oldValue === newValue) return;
        this.#SetAttribute(name, newValue, oldValue);
    }
    #SetAttribute(name, newValue, oldValue) {
        this.#optionStyle = this.getAttribute("data-option-style");
        if (this.#optionStyle == null) {
            this.setAttribute("data-option-style", "下拉选择");//为了样式
            this.#optionStyle = "下拉选择";
        }
        switch (name) {
            case "value": {
                this.value = newValue;
                break;
            }
            case "text": {
                this.text = newValue;
                break;
            }
            case "disabled": {
                this.#ResetElement();
                break;
            }
            case "placeholder": {
                if (!this.hasAttribute("disabled") && this.input && this.input.type == "text" && !this.#value) {
                    this.input.placeholder = newValue ? newValue : " ";
                }
                break;
            }
            case "data-option-style": {
                this.#ResetElement();
                break;
            }
            case "multiple": {
                let changed = false;
                if ((oldValue == "true" || oldValue == "") && (newValue == "false" || newValue == null)) {
                    changed = true;
                    if (this.#value) this.#value = this.#value.split(",")[0];
                    if (this.#text) this.#text = this.#text.split(",")[0];
                } else if ((oldValue == "false" || oldValue == null) && (newValue == "true" || newValue == "")) {
                    changed = true;
                }
                if (changed) {
                    if (this.#optionStyle == "下拉选择" || this.#optionStyle == "弹出选择") {
                        if (this.dxTable && DevExpress.ui.dxDataGrid.getInstance(this.dxTable)) {
                            $(this.dxTable).dxDataGrid("instance").dispose();
                        }
                    } else if (this.#optionStyle == "平铺选择") {
                        this.#ResetElement();
                    } else if (this.#optionStyle == "滑动选择") {
                    }
                }
                break;
            }
        }
    }
    focus = function () {
        if (!this.hasAttribute("disable") && this.input) this.input.focus();
    }
    blur = function () {
        if (!this.hasAttribute("disable") && this.input) this.input.blur();
    }
    CheckValue(curData) {
        let checkResult = true;
        if (this.#value && curData) {
            let inputItem = this.input;
            if (this.getAttribute("data-option-checkrel")) {
                let checkInput = { "resDetailId": curData[this.getAttribute("data-option-checkrel")], "relDetailId": this.#value, "udsId": this.getAttribute("data-option-source") }
                let relCheckResult = hrsPost("/api/FormalResourceDetailRel/CheckDetailIsExistRel", JSON.stringify(checkInput), "");
                if (relCheckResult.Data) {
                    checkResult = false;
                    this.F_Prompt(inputItem, `所选值【${this.#text}】与【${curData[this.getAttribute("data-option-checkrel") + "_Name"]}】已存在关系！`);
                    inputItem.focus();
                }
            }
            if (this.getAttribute("data-unique")?.toLocaleLowerCase() == "true") {
                checkResult = this.F_UniqueCheck(this.#value.split(","), inputItem);
            }
        }
        let isRequired = this.getAttribute("required") == "required";
        if (isRequired && !this.#value) {
            checkResult = false;
            this.F_Prompt(this.input ?? this, `输入项“${this.getAttribute("data-showname")}”请设置值！`);
        }
        return checkResult;
    }
    #GetSelectItemName(item) {
        if (!item) return "";
        return item.detail_name ?? item[this.#nameCol.owner_resource_type_rel_id];
    }
    static { //注册标签
        customElements.define("hrs-select-view", HrsSelectView); }
}
class HrsTextIDNumber extends ZLElement {
    #value;//input输入框的当前值
    constructor() {
        super();
    }
    get value() {
        return this.#value ?? null;
    }
    set value(val) {
        if ((this.#value ?? null) === (val ?? null)) return;
        this.#f_value(val);
    }
    disconnectedCallback() {
        this.#ready = false;
        this.#value = undefined;
    }
    connectedCallback() {
        if (!this.#ready) {
            let _this = this;
            this.innerHTML = "";
            this.body = document.createElement("input");
            this.body.setAttribute("type", "text");
            this.body.setAttribute("autocomplete", "off");
            this.body.setAttribute("maxlength", "18");
            this.appendChild(this.body);
            this.body.onblur = function (event) {
                let val = event.target.value;
                $(_this).attr("value", val)//会触发attributeChangedCallback，用于attr("value")方式
                let result = _this.#checkID(val);
                if (result != "无需验证" && result != "验证通过") {
                    let msgText = result + ",请检查身份证号的格式!";
                    _this.F_Prompt(this, msgText);
                    if (_this.getAttribute("data-holdfocus")) {
                        event.stopPropagation();
                        event.target.focus();
                    }
                }
            };
            this.body.oninput = function (event) {
                if (!this.value) return;
                var p = /^[0-9]+[Xx]?$/;
                if (!p.test(this.value)) {
                    this.value = _this.#value ?? "";
                }
            };
            this.body.onkeyup = function (event) {
                let val = event.target.value;
                $(_this).attr("value", val)//会触发attributeChangedCallback，用于attr("value")方式
            };
            this.body.onfocus = function (event) {
                if (event.target.value.length > 0) event.target.select();
            };
            this.#ready = true;
        }
        for (let i = 0; i < this.attributes.length; i++) {
            let attr = this.attributes[i];
            if (attr.name == "value") continue;
            this.#SetAttribute(attr.name, attr.value);
        }
        if (this.#value || this.getAttribute("value") != null) this.#f_value(this.#value || this.getAttribute("value"));
    }
    #ready = false;
    static get observedAttributes() {
        return ['value', 'disabled', "required", "placeholder", "data-holdfocus"];
    }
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
                this.#f_disabled(newValue)
                break;
            }
            case "placeholder": {
                this.#f_placeholder(newValue)
                break;
            }
            case "required": {
                this.#f_required(newValue)
                break;
            }
        }
    }
    focus() {
        this.body.focus();
    }
    blur() {
        this.body.blur();
    }
    #f_disabled(value) {
        if (value != null) {
            this.body.setAttribute("disabled", true);
            this.body.removeAttribute("placeholder");
        }
        else {
            this.body.removeAttribute("disabled");
        }
    }
    #f_placeholder(value) {
        if (this.getAttribute("disabled") == null) this.body.setAttribute("placeholder", value ? value : "");
    }
    #f_required(value) {
        if (value) {
            this.body.required = value == "required";
        }
    }
    #f_value(val) {
        this.#value = val;
        if (!this.#ready) return;
        this.body.value = val;
        this.body.setAttribute("value", val);
        this.E_CustomerEvent("valuechange");
    }
    #checkAddress(val) {
        var pattern = /^[1-9][0-9]/;
        var provs = { 11: "北京", 12: "天津", 13: "河北", 14: "山西", 15: "内蒙古", 21: "辽宁", 22: "吉林", 23: "黑龙江 ", 31: "上海", 32: "江苏", 33: "浙江", 34: "安徽", 35: "福建", 36: "江西", 37: "山东", 41: "河南", 42: "湖北 ", 43: "湖南", 44: "广东", 45: "广西", 46: "海南", 50: "重庆", 51: "四川", 52: "贵州", 53: "云南", 54: "西藏 ", 61: "陕西", 62: "甘肃", 63: "青海", 64: "宁夏", 65: "新疆", 71: "中国台湾", 81: "中国香港", 82: "中国澳门" };
        if (pattern.test(val)) {
            if (provs[val]) {
                return true;
            }
        }
        return false;
    }
    #checkCode(val) {
        var p = /^[1-9]\d{5}(18|19|20)\d{2}((0[1-9])|(1[0-2]))(([0-2][1-9])|10|20|30|31)\d{3}[0-9Xx]$/;
        var factor = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
        var parity = [1, 0, 'X', 9, 8, 7, 6, 5, 4, 3, 2];
        var code = val.substring(17);
        if (p.test(val)) {
            var sum = 0;
            for (var i = 0; i < 17; i++) {
                sum += val[i] * factor[i];
            }
            if (parity[sum % 11] == code.toUpperCase()) {
                return true;
            }
        }
        return false;
    }
    #checkDate(val) {
        var pattern = /^(18|19|20)\d{2}((0[1-9])|(1[0-2]))(([0-2][1-9])|10|20|30|31)$/;
        if (pattern.test(val)) {
            var year = val.substring(0, 4);
            var month = val.substring(4, 6);
            var date = val.substring(6, 8);
            var date2 = new Date(year + "-" + month + "-" + date);
            if (date2 && date2.getMonth() == (parseInt(month) - 1)) {
                return true;
            }
        }
        return false;
    }
    #checkID(val) {
        if (!val) return "无需验证";
        if (this.#checkCode(val)) {
            var date = val.substring(6, 14);
            if (this.#checkDate(date)) {
                if (this.#checkAddress(val.substring(0, 2))) {
                    return "验证通过";
                }
                return "省级地址验证失败";
            }
            return "出生日期验证失败";
        }
        return "校验码验证失败";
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
    static { customElements.define('hrs-textidnumber', HrsTextIDNumber); }
}
class HrsUrl extends HrsBaseElementCompositeTags {
    constructor() {
        super();
    }
    #showTextElement = null;//显示名称
    #consistIds = { 显示名称: "aafd5ed2-b468-c04d-e3c7-a8b8f9cc9a12", URL地址: "ae526b07-f22a-6664-45f3-2c6f79fe56e0" };
    _F_InitDom() {
        this.innerHTML = "";
        if (!this._elementDefine) return;
        let id = this.getAttribute("id") ?? guid();
        this._disabled = this.hasAttribute("disabled");
        if (!this._disabled) {
            let html = "";
            this._elementDefine.sort((a, b) => a[this._columnTitle.序号] - b[this._columnTitle.序号]).forEach(define => {
                html += `<${define[this._columnTitle.标签名称]} id="${id + "_" + define.resource_detail_id}"
            ${(() => { if (define[this._columnTitle.输入类型]) return `type="${define[this._columnTitle.输入类型]}"`; else return ""; })()}
            ${(() => {
                        let attr = "";
                        for (let i = 0; i < this.attributes.length; i++) {
                            let attribute = this.attributes[i];
                            let excludeProps = ["data-compositeproprel", "value", "id", "data-id", "disabled", "class", "data-viewid", "data-setvalue"];
                            if (excludeProps.includes(attribute.name)) continue;
                            if (attribute.name.includes(".")) {
                                let name = attribute.name.split(".")[0];
                                let code = attribute.name.split(".")[1];
                                if (define[this._columnTitle.组成编码] == code) {
                                    attr += `${name}="${attribute.value}" `;
                                }
                            } else {
                                attr += `${attribute.name}="${attribute.value}" `;
                            }
                        }
                        if (define[this._columnTitle.组成性质] == this._compositeNature.常量) {
                            if (define[this._columnTitle.常量类型] == "固定常量")
                                attr += `value="${define[this._columnTitle.常量值]}" disabled="disabled"`;
                            else
                                attr += ` disabled="disabled"`;
                        } else if (define[this._columnTitle.组成性质] == this._compositeNature.变量) {
                            if (this.getAttribute("disabled") != null) attr += "disabled='disabled' ";
                        }
                        return attr;
                    })()}
            data-id="${define.resource_detail_id}" data-code="${define[this._columnTitle.组成编码]}" ${(() => {
                        if (define[this._columnTitle.组成编码] == "url_name" && !this.getAttribute("placeholder.url_name")) return `placeholder="输入显示名称"`;
                        else if (define[this._columnTitle.组成编码] == "url" && !this.getAttribute("placeholder.url")) return `placeholder="输入URL绝对路径地址"`;
                        else return "";
                    })()
                    }></${define[this._columnTitle.标签名称]}>`;
            });
            this.innerHTML = html;
            this.classList.add("composite-tags");  //属性都添加完成后再添加属性，避免被映射到所有子元素上
            this._elementDefine.forEach(define => {
                this._childrenElements[define.resource_detail_id] = this.querySelector(`[data-id='${define.resource_detail_id}']`);
                if (define[this._columnTitle.组成性质] == this._compositeNature.变量) {
                    this._variableElements[define.resource_detail_id] = this.querySelector(`[data-id='${define.resource_detail_id}']`);
                }
            });
            for (let key in this._variableElements) {
                this._variableElements[key].addEventListener("change", (e) => {
                    e.stopPropagation();
                    this._SetText();
                    this._SetValue();
                    if (this._isTriggerValueChange) this.E_Change();
                });
                this._variableElements[key].addEventListener("valuechange", (e) => {
                    e.stopPropagation();
                    this._SetText();
                    this._SetValue();
                    if (this._isTriggerValueChange) this.E_CustomerEvent("valuechange");
                });
            }
        } else {
            this.innerHTML = `<a class="compositevalue" target="_blank" style="display:none;"></a>`;
            this.classList.add("composite-tags");  //属性都添加完成后再添加属性，避免被映射到所有子元素上
            this.#showTextElement = this.querySelector(".compositevalue");
            this.text = this._text;
        }
        if (this._value) {
            this._isTriggerValueChange = false;
            this._f_value(this._GetSaveValue());
            this._isTriggerValueChange = true;
        }
        else if (this.getAttribute("value") != null) {
            this._isTriggerValueChange = false;
            this._f_value(JSON.parse(this.getAttribute("value")));
            this._isTriggerValueChange = true;
        }
    }
    _SetText() {
        let text = "";
        let isNull = true;
        for (let key in this._variableElements) {
            if (this._variableElements[key].value) isNull = false;
        }
        if (!isNull) {
            for (let key in this._childrenElements) {
                text += "&jg;" + this._childrenElements[key].value;
            }
            text = text.substring(4);
        }
        this._text = text;
    }
    set text(text) {
        this._text = text ?? "";
        if (this._disabled) {
            let showName = this._text.split("&jg;");
            this.#showTextElement.innerHTML = (showName[0] || showName[1]) ?? "";
            this.#showTextElement.setAttribute("href", showName[1] ?? "");
            if (showName[1]) { this.#showTextElement.style.display = "block"; } else {
                this.#showTextElement.style.display = "none";
            }
        }
    }
    CheckValue(curData) {
        let checkResult = true;
        if (this._disabled) {
            checkResult = true;
        } else {
            if (this._variableElements[this.#consistIds.显示名称].value && !this._variableElements[this.#consistIds.URL地址].value) {
                checkResult = false;
                this.F_Prompt(this._variableElements[this.#consistIds.URL地址], `请填写URL地址！`);
            }
        }
        let isRequired = this.getAttribute("required") == "required";
        if (isRequired && !this._value) {
            checkResult = false;
            this.F_Prompt(this._variableElements[this.#consistIds.URL地址], `输入项“${this.getAttribute("data-showname")}”请设置值！`);
        }
        return checkResult;
    }
    static { customElements.define('hrs-url', HrsUrl); }
}
class HrsVariable extends ZLElement {
    #element;
    #value;
    #text;
    #ready = false;
    static #attributes = [
        "data-variable-type",
        'value', 'disabled', "required", "placeholder", 'data-holdfocus',
        'min', 'max', 'data-regexper', 'data-precision', 'data-thousandth', 'data-wheel',
        "type", "checked", "name", "pattern", "readonly", "autocomplete", "maxlength", "step",
        'data-truetext', 'data-falsetext', 'rows', "text", "multiple",
        "data-option-style", "data-option-code-list", "data-option-text-list", "data-option-view"
    ];
    constructor() {
        super();
    }
    get depend() {
        return [];
    }
    disconnectedCallback() {
        this.#ready = false;
    }
    connectedCallback() {
        if (!this.#ready) {
            if (this.#element) {
                this.#ready = true;
                return;
            }
            this.#ResetElement();
        }
    }
    #ResetElement() {
        this.innerHTML = "";
        let dataType = this.getAttribute("data-variable-type");
        if (dataType) {
            this.#element = document.createElement(dataType);
            if (this.hasAttribute("type")) {
                this.#element.setAttribute("type", this.getAttribute("type"));
            }
            if (this.hasAttribute("disabled")) {
                this.#element.setAttribute("disabled", this.getAttribute("disabled"));
            }
            this.appendChild(this.#element);
            this.#ready = true;
            for (let i = 0; i < this.attributes.length; i++) {
                let attr = this.attributes[i];
                if (!["data-variable-type", "type", "disabled"].includes(attr.name) && HrsVariable.#attributes.includes(attr.name)) {
                    this.#element.setAttribute(attr.name, attr.value);
                }
            }
            let tempText = this.#text;
            if (this.#value) this.#element.value = this.#value;
            if (tempText) this.#element.text = tempText;
        }
    }
    static get observedAttributes() {
        return HrsVariable.#attributes;
    }
    attributeChangedCallback(name, oldValue, newValue) {
        if (!this.#ready || oldValue === newValue) return;
        if (name == "data-variable-type") {
            this.removeAttribute("value");
            this.#element.removeAttribute("value");
            this.#element.value = null;
            this.#ResetElement();
        } else {
            if (newValue == null) {
                this.#element.removeAttribute(name);
            } else {
                this.#element.setAttribute(name, newValue);
            }
        }
    }
    set value(val) {
        if (this.#ready) {
            this.#element.value = val;
        } else {
            this.#value = val;
        }
    }
    get value() {
        if (this.#ready) {
            return this.#element.value ?? null;
        } else {
            return this.#value ?? null;
        }
    }
    set text(val) {
        if (this.#ready) {
            this.#element.text = val;
        } else {
            this.#text = val;
        }
    }
    get text() {
        if (this.#ready) {
            return this.#element.text;
        } else {
            return this.#text;
        }
    }
    set checked(val) {
        if (this.#ready) {
            this.#element.checked = val;
        } else {
            this.#value = val;
        }
    }
    get checked() {
        if (this.#ready) {
            return this.#element.checked;
        } else {
            return this.#value;
        }
    }
    set SetEnvironmentData(val) {
        if (!this.#ready) return;
        this.#element.SetEnvironmentData = val;
    }
    set SetExpSetting(val) {
        if (!this.#ready) return;
        this.#element.SetExpSetting = val;
    }
    url_text(val) {
        if (!this.#ready) return;
        this.#element.url_text(val);
    }
    option_value(val, loadData) {
        if (!this.#ready) return;
        this.#element.option_value(val, loadData);
    }
    GetAllItem() {
        if (!this.#ready) return;
        return this.#element.GetAllItem();
    }
    GetSelectItem() {
        if (!this.#ready) return;
        return this.#element.GetSelectItem();
    }
    focus() {
        if (!this.#ready) return;
        this.#element.focus();
    }
    blur() {
        if (!this.#ready) return;
        this.#element.blur();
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
    static { //注册标签
        customElements.define("hrs-variable", HrsVariable);
    }
}
class HrsExpressionText extends ZLElement {
    constructor() {
        super();
    }
    get depend() {
        return ["monacoEditor"];
    }
    #value = "";
    #ready = false;
    #expTextEle = null;//表达式文本框html元素
    #environmentData = null;//允许调用者传入环境数据
    #expSetting = {};//表达式配置
    #extension = null;//扩展配置
    disconnectedCallback() {
        this.#ready = false;
    }
    connectedCallback() {
        if (!this.#ready) {
            this.innerHTML = `
            <input type="text" class="form-control expression-text" readonly data-express=""></input>
            <button class="px-2 expression-edit" type="button"><svg t="1735288782447" class="icon edit-svg" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="15148" width="18" height="18"><path d="M881.322667 888.021333H142.677333a35.968 35.968 0 1 0 0 71.978667h738.645334a35.968 35.968 0 1 0 0-72.021333zM296.021333 770.005333l235.477334-99.712a33.109333 33.109333 0 0 0 10.24-6.826666l397.141333-397.184a72.234667 72.234667 0 0 0 0.213333-101.973334l-79.274666-79.317333a72.234667 72.234667 0 0 0-102.016 0.213333l-397.226667 397.226667a32 32 0 0 0-6.784 10.154667l-99.797333 235.434666a31.658667 31.658667 0 0 0 6.826666 35.072 31.573333 31.573333 0 0 0 35.2 6.912zM808.661333 136.106667l0.213334-0.213334 79.189333 79.189334-0.213333 0.213333L825.898667 277.333333l-79.189334-79.189333 61.994667-61.994667z m-391.68 391.68l278.784-278.784 79.189334 79.189333-278.784 278.826667-137.386667 58.197333 58.154667-137.386667z" fill="currentColor" p-id="15149"></path></svg></button>
            `;
            $(this.querySelector(".expression-edit")).click(() => {
                let expressData = $(this.#expTextEle).attr("data-express");
                if (expressData) {
                    expressData = JSON.parse(decodeURIComponent(expressData));
                }
                let resource = this.#f_GetResource();
                let expSetting = this.#f_GEtexpSetting();
                let extension = this.#f_Getextension();
                parent.layer.open({
                    title: expSetting.title ?? (this.getAttribute("data-expression-language") == "html" ? "HTML表达式编辑" : "表达式编辑"),
                    btn: ["确定", "取消"],
                    area: ['60vw', '85vh'],//宽高
                    type: 2,
                    content: "/zlExpressEditor/ExpressEditor.html?g_needLoadzlExpressEditor=true",
                    success: (layero, index) => {
                        var iframeWin = parent.window[layero.find('iframe')[0]['name']];
                        let expressionConsists = this.getAttribute("data-environment-component");
                        if (this.getAttribute("data-resourcetypeid")) {
                            if (!expressionConsists.split(",").includes("fd4cc534-0a2e-4dc4-877f-ee10aae023b5")) {
                                expressionConsists += ",fd4cc534-0a2e-4dc4-877f-ee10aae023b5"; //添加资源属性
                            }
                        }
                        let setting = {
                            showParameterResource: expSetting.showParameterResource ?? false,
                            showFunctionResource: false,
                            returnType: expSetting.returnType ?? "string",
                            resource: resource,
                            value: expressData?.code,
                            partResourceTabName: expSetting.partResourceTabName ?? "资源及属性",
                            useCommonFunctions: true,
                            optionViewId: this.getAttribute("data-optionviewid"),
                            optionViewDataSourceId: this.getAttribute("data-optionviewdatasourceid"),
                            viewId: !this.getAttribute("data-resourcetypeid") ? this.getAttribute("data-viewid") : null,
                            resourceTypeId: this.getAttribute("data-resourcetypeid"),
                            expressionConsists: expressionConsists,
                            udsCode: webapi.sysSwitchUds ?? webapi.udsCode,
                            matchings: this.getAttribute("data-matchings") ? JSON.parse(this.getAttribute("data-matchings")) : null,
                            language: this.getAttribute("data-expression-language"),
                            udsCodeId: this.getAttribute("data-udscodeid")
                        }
                        iframeWin.InitEditor(setting);
                        layer.iframeAuto(index);
                    },
                    yes: (index, layero) => {
                        var iframeWin = parent.window[layero.find('iframe')[0]['name']];
                        expressData = iframeWin.GetFullJsCode();
                        let editorValue = expressData.display;
                        if (editorValue && editorValue.includes("'")) {
                            let linesWithSingleQuote = [];
                            let lines = editorValue.split('\n');
                            lines.forEach((line, index) => {
                                if (line.includes("'")) {
                                    linesWithSingleQuote.push(index + 1); // 行号从1开始
                                }
                            });
                            let message = '检测到表达式中包含单引号，可能会导致执行异常，是否继续保存？\n';
                            message += '含有单引号的行号【' + linesWithSingleQuote.join(', ') + "】";
                            parent.layer.confirm(message, {
                                title: '提示',
                                btn: ['继续', '取消']
                            }, function (i, e) {
                                $(this.#expTextEle).val(editorValue);
                                let data_express = editorValue ? encodeURIComponent(JSON.stringify(expressData)) : "";
                                if ($(this.#expTextEle).attr("data-express") !== data_express) {
                                    $(this.#expTextEle).attr("data-express", data_express);
                                    this.#value = data_express;
                                    this.E_Change();
                                }
                                parent.layer.close(i)
                                parent.layer.close(index);
                            }.bind(this), function () {
                            });
                        } else {
                            $(this.#expTextEle).val(editorValue);
                            let data_express = editorValue ? encodeURIComponent(JSON.stringify(expressData)) : "";
                            if ($(this.#expTextEle).attr("data-express") !== data_express) {
                                $(this.#expTextEle).attr("data-express", data_express);
                                this.#value = data_express;
                                this.E_Change();
                            }
                            parent.layer.close(index);
                        }
                    },
                    end: () => {
                    }
                });
            });
            this.#ready = true;
        }
        this.#expTextEle = this.querySelector(".expression-text");
        if (this.#value || this.getAttribute("value") != null) {
            this.#f_value(this.#value || this.getAttribute("value"));
        }
        if (this.getAttribute("disabled") != null) {
            $(this.querySelector(".expression-edit")).hide();
        }
        if (this.getAttribute("required") != null) this.#f_required(this.getAttribute("required"));
        if (this.getAttribute("placeholder")) this.#f_placeholder(this.getAttribute("placeholder"));
    }
    static get observedAttributes() {
        return ["value", "disabled", "required", "placeholder"];
    }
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
                if (newValue != null) {
                    $(this.querySelector(".expression-edit")).hide();
                } else {
                    $(this.querySelector(".expression-edit")).show();
                }
                break;
            }
            case "required": {
                this.#f_required(newValue);
                break;
            }
            case "placeholder": {
                this.#f_placeholder(newValue);
                break;
            }
        }
    };
    #f_required(value) {
        this.#expTextEle.removeAttribute("readonly");
        this.#expTextEle.style.pointerEvents = "none";
        this.#expTextEle.style.backgroundColor = "#d8e7e5";
        this.#expTextEle.required = value == "required";
    }
    #f_value(val) {
        this.#value = val;
        if (!this.#ready) return;
        $(this.#expTextEle).attr("data-express", val);
        if (val) val = JSON.parse(decodeURIComponent(val)).display;
        $(this.#expTextEle).val(val);
        this.E_CustomerEvent("valuechange");
    };
    get value() {
        let val = $(this.#expTextEle).attr("data-express");
        return val ?? null;
    }
    set value(val) {
        if ((this.#value ?? null) === (val ?? null)) return;
        this.#f_value(val);
    }
    set SetEnvironmentData(val) {
        this.#environmentData = val;
    }
    set SetExpSetting(val) {
        this.#expSetting = val;
    }
    set SetExtension(val) {
        this.#extension = val;
    }
    #f_placeholder(value) {
        if (this.getAttribute("disabled") == null) this.#expTextEle.setAttribute("placeholder", value ?? "");
    }
    #f_GetResource() {
        if (this.#environmentData instanceof Array) {
            return this.#environmentData;
        }
        let resource = [];
        return resource;
    }
    #f_GEtexpSetting() {
        let expSetting = {};
        if (this.#expSetting instanceof Object) {
            expSetting = this.#expSetting;
        }
        return expSetting;
    }
    #f_Getextension() {
        if (this.getAttribute("data-environment-component")) return null;
        if (this.#extension instanceof Array) {
            return this.#extension;
        }
        let extension = [
            {
                "id": "HrsDate",
                "name": "HrsDate",
                "children": [
                    {
                        "id": "当前日期",
                        "name": "当前日期",
                        "title": "static get 当前日期() ",
                        "_path": "HrsDate.当前日期",
                        "iconSkin": "property_icon",
                        "nodetype": "property"
                    },
                    {
                        "id": "当前日期时间",
                        "name": "当前日期时间",
                        "title": "static get 当前日期时间() ",
                        "_path": "HrsDate.当前日期时间",
                        "iconSkin": "property_icon",
                        "nodetype": "property"
                    },
                    {
                        "id": "分加减",
                        "name": "分加减",
                        "title": "static get 分加减() ",
                        "_path": "HrsDate.分加减",
                        "iconSkin": "method_icon",
                        "nodetype": "method"
                    },
                    {
                        "id": "时加减",
                        "name": "时加减",
                        "title": "static get 时加减() ",
                        "_path": "HrsDate.时加减",
                        "iconSkin": "method_icon",
                        "nodetype": "method"
                    },
                    {
                        "id": "天加减",
                        "name": "天加减",
                        "title": "static get 天加减() ",
                        "_path": "HrsDate.天加减",
                        "iconSkin": "method_icon",
                        "nodetype": "method"
                    },
                    {
                        "id": "月加减",
                        "name": "月加减",
                        "title": "static get 月加减() ",
                        "_path": "HrsDate.月加减",
                        "iconSkin": "method_icon",
                        "nodetype": "method"
                    }
                ],
                "iconSkin": "class_icon",
                "nodetype": "class"
            },
            {
                "id": "HrsExt",
                "name": "HrsExt",
                "children": [
                    {
                        "id": "Guid",
                        "name": "Guid",
                        "title": "static get Guid()",
                        "_path": "HrsExt.Guid",
                        "iconSkin": "property_icon",
                        "nodetype": "property"
                    }
                ],
                "iconSkin": "class_icon",
                "nodetype": "class"
            },
            {
                "id": "HrsUser",
                "name": "HrsUser",
                "children": [
                    {
                        "id": "当前操作员ID",
                        "name": "当前操作员ID",
                        "title": "static 当前操作员ID() ",
                        "_path": "HrsUser.当前操作员ID",
                        "iconSkin": "property_icon",
                        "nodetype": "property"
                    }
                ],
                "iconSkin": "class_icon",
                "nodetype": "class"
            }
        ];
        return extension;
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
    static { customElements.define('hrs-expressiontext', HrsExpressionText); }
}
class HrsImagefile extends ZLElement {
    constructor() {
        super();
    }
    disconnectedCallback() {
        this.#ready = false;
    }
    #fileUpload; //文件上传控件
    #clearButton; //清除按钮
    #container; //文件容器
    #fileName; //文件名输入框
    #isDisabled = false; //是否禁用
    #isPreview = false; //是否预览图片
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
            this.#fileUpload = this.querySelector("input[type=file]");
            this.#fileUpload.addEventListener("change", this.#selectFile.bind(this)); //this是指当前自定义组件对象
            this.#fileName = this.querySelector("input.upload-fileName");
            this.#fileName.addEventListener("change", (e) => { e.stopPropagation(); });
            this.#clearButton = this.querySelector("span.file-clear");
            this.#clearButton.addEventListener("click", this.#ClearFileContent.bind(this)); //this是指当前自定义组件对象
            this.#container = this.querySelector(".file-container");
            this.#container.addEventListener("paste", (event) => {
                if (event.clipboardData && event.clipboardData.items) {
                    for (let i = 0; i < event.clipboardData.items.length; i++) {
                        const item = event.clipboardData.items[i];
                        if (item.type.indexOf("image") !== -1) {
                            const file = item.getAsFile();
                            if (file) {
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
            for (let i = 0; i < this.attributes.length; i++) {
                let attr = this.attributes[i];
                if (attr.name == "value" || attr.name == "disabled") continue;
                this.#SetAttribute(attr.name, attr.value);
            }
        } else {
            this.innerHTML = `
            <div class="zl-file input-group">
                <div class="file-container" style="display:flex;align-items:center;"></div>
            </div>
            `;
            this.#container = this.querySelector(".file-container");
        }
        if (this.#value || this.getAttribute("value") != null) this.#f_value(this.#value ?? this.getAttribute("value"));
    }
    focus() {
    }
    blur() {
    }
    #ClearFileContent(event) {
        event.stopPropagation(); //阻止事件冒泡
        this.#ClearContent();
        this.#fileUpload.value = null;
        this.E_Change();
    }
    #ClearContent() {
        this.#container.innerHTML = "";
        if (!this.#isDisabled) {
            this.#fileName.value = "";
            this.#clearButton.setAttribute("disabled", "");
            this.#container.innerHTML = `<span style="font-size: 13px;color: #939393;padding-left: 6px;">粘贴或选择图片<span>`;
        }
        this.#value = null;
    }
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
                this.#ClearContent();
                this.#container.innerHTML = ""; //清空容器内容
            }
            if (nowFileNumber == 0) {
                this.#container.innerHTML = ""; //选择第一个文件时，清空容器内容
            }
            if (this.#value == null) this.#value = [];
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
            const reader = new FileReader();
            reader.addEventListener("load", (evt) => {
                img.setAttribute("src", evt.target.result);
            });
            reader.readAsDataURL(fileInfo.file_data);
        } else {
            img.setAttribute("src", fileInfo.full_path);
        }
        const self = this;
        img.crossOrigin = 'anonymous';//允许跨域，否则调用SetImageByElement会报错：Tainted canvases may not be exported
        img.addEventListener("dblclick", (event) => {
            const imgSrc = event.target.src;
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
                    document.addEventListener("keydown", function escListener(e) {
                        if (e.key === "Escape") {
                            layer.close(index);
                            document.removeEventListener("keydown", escListener); // 移除事件监听
                        }
                    });
                    imgElement.focus(); // 设置焦点到按钮上
                    if (imgNextElement && imgLastElement) {
                        imgNextElement.addEventListener("click", (e) => {
                            let currentFileId = imgElement.getAttribute("data-fileid");
                            let currentIndex = self.#value.findIndex(item => [item.id, item.new_id].includes(currentFileId));
                            let nextIndex = currentIndex + 1 < self.#value.length ? currentIndex + 1 : 0;
                            imgElement.src = self.#value[nextIndex].full_path || URL.createObjectURL(self.#value[nextIndex].file_data);
                            imgElement.setAttribute("data-fileid", self.#value[nextIndex].id || self.#value[nextIndex].new_id);
                        });
                        imgLastElement.addEventListener("click", (e) => {
                            let currentFileId = imgElement.getAttribute("data-fileid");
                            let currentIndex = self.#value.findIndex(item => [item.id, item.new_id].includes(currentFileId));
                            let prevIndex = currentIndex - 1 >= 0 ? currentIndex - 1 : self.#value.length - 1;
                            imgElement.src = self.#value[prevIndex].full_path || URL.createObjectURL(self.#value[prevIndex].file_data);
                            imgElement.setAttribute("data-fileid", self.#value[prevIndex].id || self.#value[prevIndex].new_id);
                        });
                    }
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
                            imgElement.style.width = "auto";
                            imgElement.style.height = "auto";
                            imgElement.style.transform = "rotate(0deg)";
                        } else {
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
            const deleteButton = document.createElement("span");
            deleteButton.className = "file-detele";
            deleteButton.innerHTML = `<svg t="1754464289762" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2507" width="16" height="16"><path d="M626.723881 334.476841 512 449.200722 397.275095 334.476841l-62.799278 62.799278 114.724905 114.724905L334.475817 626.723881l62.799278 62.799278 114.724905-114.724905 114.724905 114.724905 62.799278-62.799278L574.798255 512l114.724905-114.724905L626.723881 334.476841zM512 68.191078c-245.204631 0-443.808922 198.60429-443.808922 443.808922s198.60429 443.808922 443.808922 443.808922 443.808922-198.60429 443.808922-443.808922S757.203608 68.191078 512 68.191078zM512 867.046319c-195.71959 0-355.047342-159.327752-355.047342-355.047342s159.327752-355.047342 355.047342-355.047342 355.047342 159.327752 355.047342 355.047342S707.71959 867.046319 512 867.046319z" p-id="2508" fill="currentColor"></path></svg>`;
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
            const deleteButton = document.createElement("span");
            deleteButton.className = "file-detele";
            deleteButton.innerHTML = `<svg t="1754464289762" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2507" width="16" height="16"><path d="M626.723881 334.476841 512 449.200722 397.275095 334.476841l-62.799278 62.799278 114.724905 114.724905L334.475817 626.723881l62.799278 62.799278 114.724905-114.724905 114.724905 114.724905 62.799278-62.799278L574.798255 512l114.724905-114.724905L626.723881 334.476841zM512 68.191078c-245.204631 0-443.808922 198.60429-443.808922 443.808922s198.60429 443.808922 443.808922 443.808922 443.808922-198.60429 443.808922-443.808922S757.203608 68.191078 512 68.191078zM512 867.046319c-195.71959 0-355.047342-159.327752-355.047342-355.047342s159.327752-355.047342 355.047342-355.047342 355.047342 159.327752 355.047342 355.047342S707.71959 867.046319 512 867.046319z" p-id="2508" fill="currentColor"></path></svg>`;
            deleteButton.addEventListener("click", (element) => {
                let deleteFileId = fileTag.getAttribute("data-fileid");
                this.#value = this.#value.filter(item => !(item.id == deleteFileId || item.new_id == deleteFileId));
                fileTag.remove();
            });
            fileTag.appendChild(deleteButton);
        }
        this.#container.appendChild(fileTag);
    }
    get value() {
        return this.#value ?? null;
    }
    set value(val) {
        if (val && typeof (val) == "string") val = JSON.parse(val);
        if ((this.#value ?? null) === (val ?? null)) return;
        this.#f_value(val);
    }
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
    #f_disabled(value) {
        this.#f_initDom();
    }
    static get observedAttributes() {
        return ["value", "disabled", "required", "data-files"];
    }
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
    #f_required(value) {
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
class HrsTimerSettings extends HrsBaseElementCompositeTags {
    constructor() {
        super();
    }
    #showTextElement = null;//显示名称
    #containerElement = {};//容器元素
    #consistIds = { 间隔类型: "e4e3cf43-d334-43f2-82a7-6486ec4e6bb0", 间隔: "d9ccf901-077e-4c4a-9865-abaa5609302d", 执行时间点: "cd20f7d8-89bb-46ad-969c-15ee367d5145", 周几: "fd77187a-7412-4097-9ead-277efb71dbdf", 执行日: "fdd5c1fb-06c1-453a-8063-a6409eb73fda", 执行周: "c6f5f3c5-166c-4b5e-808f-b27096d62be3", 月类型: "f50c9623-cc4c-4744-bdf8-dd8cf8077aab", 月份: "e955c912-37fb-4192-b9e9-1e7320b7f5ac" };
    #intervalType = { 秒钟: "Second", 分钟: "Minute", 小时: "Hour", 每天: "Day", 每周: "Week", 每月: "Month" };
    _F_InitDom() {
        this.innerHTML = "";
        if (!this._elementDefine) return;
        let id = this.getAttribute("id") ?? guid();
        this._disabled = this.hasAttribute("disabled");
        if (!this._disabled) {
            let html = "";
            this._elementDefine.filter(m => m[this._columnTitle.组成编码] != "execution_time").sort((a, b) => a[this._columnTitle.序号] - b[this._columnTitle.序号]).forEach(define => {
                html += `<div id="${id + "_" + define.resource_detail_id + "_container"}" class="element_container">${(() => {
                    let label = "";
                    if (define.resource_detail_id == this.#consistIds.间隔) { label = "<span class='startlabel'>每隔：</span>" }
                    else if (define.resource_detail_id == this.#consistIds.周几) { label = "<span class='startlabel'>周几：</span>" }
                    else if (define.resource_detail_id == this.#consistIds.月份) { label = "<span class='startlabel'>月份：</span>" }
                    else if (define.resource_detail_id == this.#consistIds.执行周) { label = "<span class='startlabel'>执行周：</span>" }
                    else if (define.resource_detail_id == this.#consistIds.执行日) { label = "<span class='startlabel'>执行日：</span>" }
                    return label;
                })()}<${define[this._columnTitle.标签名称]} id="${id + "_" + define.resource_detail_id}"
            ${(() => { if (define[this._columnTitle.输入类型]) return `type="${define[this._columnTitle.输入类型]}"`; else return ""; })()}
            ${(() => {
                        let attr = "";
                        for (let i = 0; i < this.attributes.length; i++) {
                            let attribute = this.attributes[i];
                            let excludeProps = ["data-compositeproprel", "value", "id", "data-id", "disabled", "class", "data-viewid", "data-setvalue","data-showname"];
                            if (excludeProps.includes(attribute.name)) continue;
                            if (attribute.name.includes(".")) {
                                let name = attribute.name.split(".")[0];
                                let code = attribute.name.split(".")[1];
                                if (define[this._columnTitle.组成编码] == code) {
                                    attr += `${name}="${attribute.value}" `;
                                }
                            } else {
                                attr += `${attribute.name}="${attribute.value}" `;
                            }
                        }
                        if (define[this._columnTitle.组成性质] == this._compositeNature.常量) {
                            if (define[this._columnTitle.常量类型] == "固定常量")
                                attr += `value="${define[this._columnTitle.常量值]}" disabled="disabled"`;
                            else
                                attr += ` disabled="disabled"`;
                        } else if (define[this._columnTitle.组成性质] == this._compositeNature.变量) {
                            if (this.getAttribute("disabled") != null) attr += "disabled='disabled' ";
                        }
                        return attr;
                    })()}
            data-id="${define.resource_detail_id}" data-code="${define[this._columnTitle.组成编码]}" data-showname="${define[this._columnTitle.组成名称]}" ${(() => {
                        if (define[this._columnTitle.组成编码] == "url_name" && !this.getAttribute("placeholder.url_name")) return `placeholder="输入显示名称"`;
                        else if (define[this._columnTitle.组成编码] == "url" && !this.getAttribute("placeholder.url")) return `placeholder="输入URL绝对路径地址"`;
                        else return "";
                    })()
                    }></${define[this._columnTitle.标签名称]}>${(() => {
                        let label = "";
                        if (define.resource_detail_id == this.#consistIds.间隔) { label = "<span class='endlabel'>秒钟执行一次</span>" }
                        else if (define.resource_detail_id == this.#consistIds.周几) { label = "<span class='endlabel'>执行</span>" }
                        return label;
                    })()}</div>`;
            });
            html += `<div class="executiontime" id="${id + "_" + this.#consistIds.执行时间点 + "_container"}" >
                        <div>执行时间点：<svg title="增加时间点" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" t="1747885615345" class="icon executiontimebtn" viewBox="0 0 1024 1024" version="1.1" p-id="6044" width="20" height="20"><path d="M749.714286 36.571429h-475.428572A237.714286 237.714286 0 0 0 36.571429 274.285714v475.428572A237.714286 237.714286 0 0 0 274.285714 987.428571h475.428572a237.714286 237.714286 0 0 0 237.714285-237.714285v-475.428572A237.714286 237.714286 0 0 0 749.714286 36.571429z m-475.428572 73.142857h475.428572c22.710857 0 43.776 4.022857 63.158857 12.068571 19.382857 8.045714 37.156571 20.077714 53.211428 36.132572 16.091429 16.091429 28.123429 33.792 36.169143 53.174857 8.045714 19.382857 12.032 40.484571 12.032 63.195428v475.428572c0 22.710857-4.022857 43.776-12.068571 63.158857a163.474286 163.474286 0 0 1-36.132572 53.211428 163.474286 163.474286 0 0 1-53.174857 36.169143c-19.382857 8.045714-40.484571 12.032-63.195428 12.032h-475.428572c-22.710857 0-43.776-4.022857-63.195428-12.068571a163.510857 163.510857 0 0 1-53.174857-36.132572 163.547429 163.547429 0 0 1-36.132572-53.174857A163.547429 163.547429 0 0 1 109.714286 749.714286v-475.428572c0-22.710857 4.022857-43.776 12.068571-63.195428 8.045714-19.382857 20.077714-37.12 36.132572-53.174857a163.474286 163.474286 0 0 1 53.174857-36.132572A163.474286 163.474286 0 0 1 274.285714 109.714286z m287.597715 232.740571v119.661714h119.661714a49.883429 49.883429 0 0 1 0 99.766858h-119.661714v119.661714a49.883429 49.883429 0 1 1-99.766858 0v-119.661714H342.454857a49.883429 49.883429 0 1 1 0-99.766858h119.661714V342.454857a49.883429 49.883429 0 1 1 99.766858 0z" fill="#626262" p-id="6045"></path></svg></div>
                        <div class="executiontimecontent" id="${id + "_" + this.#consistIds.执行时间点}" data-id="${this.#consistIds.执行时间点}">
                        </div>
                    </div>`;
            this.innerHTML = html;
            this.classList.add("composite-tags");  //属性都添加完成后再添加属性，避免被映射到所有子元素上
            this._elementDefine.forEach(define => {
                this._childrenElements[define.resource_detail_id] = this.querySelector(`[data-id='${define.resource_detail_id}']`);
                if (define[this._columnTitle.组成性质] == this._compositeNature.变量) {
                    this._variableElements[define.resource_detail_id] = this.querySelector(`[data-id='${define.resource_detail_id}']`);
                    this.#containerElement[define.resource_detail_id] = this.querySelector(`[id='${id + "_" + define.resource_detail_id + "_container"}']`);
                }
            });
            for (let key in this._variableElements) {
                this._variableElements[key].addEventListener("change", (e) => {
                    e.stopPropagation();
                    if (e.target.dataset.id == this.#consistIds.间隔类型) {
                        this.#IntervalTypeChange(e.target.value);
                    } else if (e.target.dataset.id == this.#consistIds.月类型) {
                        this.#MonthTypeChange(e.target.value);
                    }
                    this._SetText();
                    this._SetValue();
                    if (this._isTriggerValueChange) this.E_Change();
                });
                this._variableElements[key].addEventListener("valuechange", (e) => {
                    e.stopPropagation();
                    if (e.target.dataset.id == this.#consistIds.间隔类型) {
                        this.#IntervalTypeChange(e.target.value);
                    } else if (e.target.dataset.id == this.#consistIds.月类型) {
                        this.#MonthTypeChange(e.target.value);
                    }
                    this._SetText();
                    this._SetValue();
                    if (this._isTriggerValueChange) this.E_CustomerEvent("valuechange");
                });
            }
            this.#containerElement[this.#consistIds.执行时间点].querySelector(".executiontimebtn").addEventListener("click", () => {
                this.#CreateExecutionTimeItem();
            });
        } else {
            this.innerHTML = `<div class="compositevalue"></div>`;
            this.classList.add("composite-tags");  //属性都添加完成后再添加属性，避免被映射到所有子元素上
            this.#showTextElement = this.querySelector(".compositevalue");
            this.text = this._text;
        }
        if (this._value) {
            this._isTriggerValueChange = false;
            this._f_value(this._GetSaveValue());
            this._isTriggerValueChange = true;
        }
        else if (this.getAttribute("value") != null) {
            this._isTriggerValueChange = false;
            this._f_value(JSON.parse(this.getAttribute("value")));
            this._isTriggerValueChange = true;
        } else if (!this._disabled) {
            this.#IntervalTypeChange("Second");
        }
    }
    _SetText() {
        let text = "";
        const intervalType = this._variableElements[this.#consistIds.间隔类型].value;
        if (intervalType == this.#intervalType.秒钟) {
            text = `每隔${this._variableElements[this.#consistIds.间隔].value}秒钟执行一次`;
        } else if (intervalType == this.#intervalType.分钟) {
            text = `每隔${this._variableElements[this.#consistIds.间隔].value}分钟执行一次`;
        } else if (intervalType == this.#intervalType.小时) {
            text = `每隔${this._variableElements[this.#consistIds.间隔].value}小时执行一次`;
        } else if (intervalType == this.#intervalType.每天) {
            text = `每隔${this._variableElements[this.#consistIds.间隔].value}天的${this.#GetTimeItemValue()}点执行`;
        } else if (intervalType == this.#intervalType.每周) {
            text = `每隔${this._variableElements[this.#consistIds.间隔].value}周，在${this.#GetChineseWeek(this._variableElements[this.#consistIds.周几].value)}的${this.#GetTimeItemValue()}点执行`;
        } else if (intervalType == this.#intervalType.每月) {
            let monthType = this._variableElements[this.#consistIds.月类型].value;
            if (monthType == "天") {
                text = `${this._variableElements[this.#consistIds.月份].value}月的${this._variableElements[this.#consistIds.执行日].value}日的${this.#GetTimeItemValue()}点执行`;
            } else if (monthType == "周") {
                text = `${this._variableElements[this.#consistIds.月份].value}月的第${this._variableElements[this.#consistIds.执行周].value}周的${this.#GetChineseWeek(this._variableElements[this.#consistIds.周几].value)}的${this.#GetTimeItemValue()}点执行`;
            }
        }
        this._text = text;
    }
    _SetValue() {
        let value = {};
        for (let key in this._variableElements) {
            if (key == this.#consistIds.执行时间点) {
                value[key] = this.#GetTimeItemValue();
            } else if (this._variableElements[key].value) { value[key] = this._variableElements[key].value; }
        }
        if (Object.keys(value).length === 0)
            this._value = null;
        else
            this._value = value;
    }
    _f_value(val) {
        if (val) {
            this._value = this._GetElementValue(val);
            this._text = this._GetElementText(val);
        }
        if (!this._ready || this.innerHTML == "") return;
        if (!this._disabled) {
            if (val) {
                let value = this._GetElementValue(val);
                for (var key in value) {
                    if (this._variableElements[key]) {
                        this._variableElements[key].value = value[key];
                        if (key == this.#consistIds.执行时间点) {
                            this.#SetTimeItemValue(value[key]);
                        }
                    }
                }
            } else {
                for (var key in this._variableElements) {
                    this._variableElements[key].value = null;
                }
            }
            this._SetText();
            this._SetValue();
        } else {
            this.text = this._GetElementText(val);
        }
        this.E_CustomerEvent("valuechange");
    }
    CheckValue(curData) {
        let checkResult = true;
        if (this._disabled) {
            checkResult = true;
        } else {
        }
        let isRequired = this.getAttribute("required") == "required";
        if (isRequired) {
            let type = this._value[this.#consistIds.间隔类型];
            if (!type) {
                checkResult = false;
                this.F_Prompt(this._variableElements[this.#consistIds.间隔], `输入项“${this._variableElements[this.#consistIds.间隔].getAttribute("data-showname")}”请设置值！`);
            }
            else if (!this._value[this.#consistIds.间隔] && [this.#intervalType.秒钟, this.#intervalType.分钟, this.#intervalType.小时, this.#intervalType.每天, this.#intervalType.每周].includes(type)) {
                checkResult = false;
                this.F_Prompt(this._variableElements[this.#consistIds.间隔], `输入项“${this._variableElements[this.#consistIds.间隔].getAttribute("data-showname")}”请设置值！`);
            } else if (!this._value[this.#consistIds.执行时间点] && [this.#intervalType.每天, this.#intervalType.每周, this.#intervalType.每月].includes(type)) {
                checkResult = false;
                this.F_Prompt(this._variableElements[this.#consistIds.执行时间点], `输入项“${this._variableElements[this.#consistIds.执行时间点].getAttribute("data-showname")}”请设置值！`);
            } else if (!this._value[this.#consistIds.周几] && (type == this.#intervalType.每周 || type == this.#intervalType.每月 && this._value[this.#consistIds.月类型] == "周")) {
                checkResult = false;
                this.F_Prompt(this._variableElements[this.#consistIds.周几], `输入项“${this._variableElements[this.#consistIds.周几].getAttribute("data-showname")}”请设置值！`);
            } else if (!this._value[this.#consistIds.月份] &&  type == this.#intervalType.每月 ) {
                checkResult = false;
                this.F_Prompt(this._variableElements[this.#consistIds.月份], `输入项“${this._variableElements[this.#consistIds.月份].getAttribute("data-showname")}”请设置值！`);
            } else if (!this._value[this.#consistIds.月类型] && type == this.#intervalType.每月) {
                checkResult = false;
                this.F_Prompt(this._variableElements[this.#consistIds.月类型], `输入项“${this._variableElements[this.#consistIds.月类型].getAttribute("data-showname")}”请设置值！`);
            } else if (!this._value[this.#consistIds.执行日] && type == this.#intervalType.每月 && this._value[this.#consistIds.月类型] == "天") {
                checkResult = false;
                this.F_Prompt(this._variableElements[this.#consistIds.执行日], `输入项“${this._variableElements[this.#consistIds.执行日].getAttribute("data-showname")}”请设置值！`);
            }
        }
        return checkResult;
    }
    #IntervalTypeChange(value) {
        if (value == this.#intervalType.秒钟) {
            this.#containerElement[this.#consistIds.间隔].style.display = "flex";
            this.#containerElement[this.#consistIds.周几].style.display = "none";
            this.#containerElement[this.#consistIds.执行周].style.display = "none";
            this.#containerElement[this.#consistIds.执行日].style.display = "none";
            this.#containerElement[this.#consistIds.执行时间点].style.display = "none";
            this.#containerElement[this.#consistIds.月份].style.display = "none";
            this.#containerElement[this.#consistIds.月类型].style.display = "none";
            this.#containerElement[this.#consistIds.间隔].querySelector(".endlabel").textContent = "秒钟执行一次";
        } else if (value == this.#intervalType.分钟) {
            this.#containerElement[this.#consistIds.间隔].style.display = "flex";
            this.#containerElement[this.#consistIds.周几].style.display = "none";
            this.#containerElement[this.#consistIds.执行周].style.display = "none";
            this.#containerElement[this.#consistIds.执行日].style.display = "none";
            this.#containerElement[this.#consistIds.执行时间点].style.display = "none";
            this.#containerElement[this.#consistIds.月份].style.display = "none";
            this.#containerElement[this.#consistIds.月类型].style.display = "none";
            this.#containerElement[this.#consistIds.间隔].querySelector(".endlabel").textContent = "分钟执行一次";
        } else if (value == this.#intervalType.小时) {
            this.#containerElement[this.#consistIds.间隔].style.display = "flex";
            this.#containerElement[this.#consistIds.周几].style.display = "none";
            this.#containerElement[this.#consistIds.执行周].style.display = "none";
            this.#containerElement[this.#consistIds.执行日].style.display = "none";
            this.#containerElement[this.#consistIds.执行时间点].style.display = "none";
            this.#containerElement[this.#consistIds.月份].style.display = "none";
            this.#containerElement[this.#consistIds.月类型].style.display = "none";
            this.#containerElement[this.#consistIds.间隔].querySelector(".endlabel").textContent = "小时执行一次";
        } else if (value == this.#intervalType.每天) {
            this.#containerElement[this.#consistIds.间隔].style.display = "flex";
            this.#containerElement[this.#consistIds.周几].style.display = "none";
            this.#containerElement[this.#consistIds.执行周].style.display = "none";
            this.#containerElement[this.#consistIds.执行日].style.display = "none";
            this.#containerElement[this.#consistIds.执行时间点].style.display = "flex";
            this.#containerElement[this.#consistIds.月份].style.display = "none";
            this.#containerElement[this.#consistIds.月类型].style.display = "none";
            this.#containerElement[this.#consistIds.间隔].querySelector(".endlabel").textContent = "天执行一次";
        } else if (value == this.#intervalType.每周) {
            this.#containerElement[this.#consistIds.间隔].style.display = "flex";
            this.#containerElement[this.#consistIds.周几].style.display = "flex";
            this.#containerElement[this.#consistIds.执行周].style.display = "none";
            this.#containerElement[this.#consistIds.执行日].style.display = "none";
            this.#containerElement[this.#consistIds.执行时间点].style.display = "flex";
            this.#containerElement[this.#consistIds.月份].style.display = "none";
            this.#containerElement[this.#consistIds.月类型].style.display = "none";
            this.#containerElement[this.#consistIds.间隔].querySelector(".endlabel").textContent = "周";
        } else if (value == this.#intervalType.每月) {
            this.#containerElement[this.#consistIds.间隔].style.display = "none";
            this.#containerElement[this.#consistIds.周几].style.display = "none";
            this.#containerElement[this.#consistIds.执行周].style.display = "none";
            this.#containerElement[this.#consistIds.执行日].style.display = "flex";
            this.#containerElement[this.#consistIds.执行时间点].style.display = "flex";
            this.#containerElement[this.#consistIds.月份].style.display = "flex";
            this.#containerElement[this.#consistIds.月类型].style.display = "flex";
        }
    }
    #MonthTypeChange(value) {
        if (value == "周") {
            this.#containerElement[this.#consistIds.周几].style.display = "flex";
            this.#containerElement[this.#consistIds.执行周].style.display = "flex";
            this.#containerElement[this.#consistIds.执行日].style.display = "none";
        } else if (value == "天") {
            this.#containerElement[this.#consistIds.周几].style.display = "none";
            this.#containerElement[this.#consistIds.执行周].style.display = "none";
            this.#containerElement[this.#consistIds.执行日].style.display = "flex";
        }
    }
    #CreateExecutionTimeItem(value) {
        let input = document.createElement("div");
        input.className = "executiontimeitem";
        input.innerHTML = `<input type="time"></input><svg t="1754464289762" class="icon deltime" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2507" width="16" height="16"><path d="M626.723881 334.476841 512 449.200722 397.275095 334.476841l-62.799278 62.799278 114.724905 114.724905L334.475817 626.723881l62.799278 62.799278 114.724905-114.724905 114.724905 114.724905 62.799278-62.799278L574.798255 512l114.724905-114.724905L626.723881 334.476841zM512 68.191078c-245.204631 0-443.808922 198.60429-443.808922 443.808922s198.60429 443.808922 443.808922 443.808922 443.808922-198.60429 443.808922-443.808922S757.203608 68.191078 512 68.191078zM512 867.046319c-195.71959 0-355.047342-159.327752-355.047342-355.047342s159.327752-355.047342 355.047342-355.047342 355.047342 159.327752 355.047342 355.047342S707.71959 867.046319 512 867.046319z" p-id="2508" fill="currentColor"></path></svg>`;
        if (value) input.querySelector("input").value = value;
        this._variableElements[this.#consistIds.执行时间点].appendChild(input);
        input.querySelector(".deltime").addEventListener("click", () => {
            input.remove();
            this._SetText();
            this._SetValue();
        });
    }
    #GetTimeItemValue() {
        let timePoints = [];
        let timePointElements = this._variableElements[this.#consistIds.执行时间点].querySelectorAll(".executiontimeitem input");
        if (timePointElements.length > 0) {
            timePointElements.forEach(element => { if (element.value) timePoints.push(element.value) });
        }
        return timePoints.join(",");
    }
    #SetTimeItemValue(value) {
        this._variableElements[this.#consistIds.执行时间点].innerHTML = "";
        if (value) {
            const timePoints = value.split(",");
            timePoints.forEach(timePoint => {
                this.#CreateExecutionTimeItem(timePoint);
            });
        }
    }
    #GetChineseWeek(week) {
        if (!week) return null;
        let chineseWeek = week.split(",");
        chineseWeek.forEach((item, index) => {
            if (item == "Monday") chineseWeek[index] = "星期一";
            else if (item == "Tuesday") chineseWeek[index] = "星期二";
            else if (item == "Wednesday") chineseWeek[index] = "星期三";
            else if (item == "Thursday") chineseWeek[index] = "星期四";
            else if (item == "Friday") chineseWeek[index] = "星期五";
            else if (item == "Saturday") chineseWeek[index] = "星期六";
            else if (item == "Sunday") chineseWeek[index] = "星期日";
        });
        return chineseWeek.join(",");
    }
    static { customElements.define('hrs-timersettings', HrsTimerSettings); }
}
class HrsSelectPopup extends ZLElement {
    constructor() {
        super();
        this.#labelGuid = guid(); // 每个实例的唯一标识
    }
    get depend() {
        return ["devexpress"];
    }
    HRS_GUID = {
        RES_NAME_PROP: "9c868ff1-7c12-0cdc-1490-86666d80841b",//名称属性模板
        SORT_ASC: "升序"
    }
    #labelGuid;
    #ready = false;
    #dontSelectionChanged = false;
    #dontValueChange = false;
    #value;
    #text;
    disconnectedCallback() {
        this.#ready = false;
    }
    connectedCallback() {
        if (!this.#ready) {
            if (this.input) {
                this.#ready = true;
                return;
            }
            this.classList.add("hrs-select");
            this.#ResetElement(true);
        }
    }
    #ResetElement(init) {
        this.innerHTML = "";
        this.input = undefined;
        this.btnPopup = undefined;
        this.btnClear = undefined;
        this.dxTable = undefined;
        this.valueContent = undefined;
        this.#ResetElementPopup();
        this.#ready = true;
        if (init) {
            if (this.hasAttribute("value") && this.getAttribute("value") != "") {//只有属性名与值为""一样
                this.#value = this.getAttribute("value");
            }
            if (this.hasAttribute("text") && this.getAttribute("text") != "") {
                this.#text = this.getAttribute("text");
            }
        } else {
        }
        for (let i = 0; i < this.attributes.length; i++) {
            let attr = this.attributes[i];
            if (!["value", "text", "disabled", "data-option-style", "multiple", "data-option-view"].includes(attr.name)) {
                this.#SetAttribute(attr.name, attr.value);
            }
        }
        let tempText = this.#text;
        if (this.#value || this.#value === 0 || this.#value === "0") {
            let value = this.#value;
            this.#value = null;
            this.value = value;//执行时会触发对this.#value赋值
        }
        if (tempText) this.#text = tempText;//重置赋值时强制保留原显示文本，可能值域被切换了
        let disabled = this.hasAttribute("disabled");
        if (this.#text || this.#text === 0 || this.#text === "0") {
            let text = this.#text;
            this.#text = null;
            this.text = text;//执行时会触发对this.#text赋值
        }
    }
    #ResetElementPopup() {
        let disabled = this.hasAttribute("disabled");
        if (disabled) {
            this.innerHTML = `<div></div>`;
            this.input = this.querySelector("div");
            this.valueContent = this.querySelector("div");
        } else {
            this.innerHTML = `<div class="value-content"></div>
                                <div class="btn-clear"></div>
                                <div class="btn-popup"></div>`;
            this.input = this.querySelector(".value-content");
            this.btnPopup = this.querySelector(".btn-popup");
            this.btnClear = this.querySelector(".btn-clear");
            this.valueContent = this.querySelector(".value-content");
            this.setAttribute("data-option-style", "下拉选择");
            $(this.input).on("change", (e) => { e.stopPropagation(); });
            $(this).on("valuechange", (e) => {
                if (e.target != e.currentTarget) {
                    e.stopImmediatePropagation();
                }
            });
            $(this.btnClear).on("click", (e) => {
                if (!this.valueContent.innerHTML) return;
                this.input.value = "";
                this.#dontValueChange = true;
                this.value = "";
                this.text = "";
                this.#dontValueChange = false;
                this.E_Change();
            });
            $(this.valueContent).on("click", (e) => {
                this.btnPopup.click();
                e.stopPropagation();
            });
            $(this.btnPopup).on("click", (e) => {
                this.#RefrehDropDownbyInput();
            });
        }
    }
    #RefrehDropDownbyInput() {
        let url = this.#DecodeExpCode(this.getAttribute("data-popup-url"));
        let resData = this.classObj?.component?.GetCurrentData();
        let viewInfo = this.classObj?.component?.View;
        url = this.#Execute(url, { resData , viewInfo }, null);
        let { popupLeft, popupWidth, popupHeight, popupTop } = this.#GetPopupWindowRect();
        parent.layer.open({
            btn: ["确定", "取消"],
            area: [popupWidth + "px", popupHeight + "px"],//宽高
            offset: [popupTop, popupLeft],//坐标
            type: 2,
            title: false,
            keyboard: true,
            shade: 0.3, // 遮罩层透明度，可选
            shadeClose: true, // 点击遮罩层关闭弹窗
            content: url,
            closeBtn: 0, // 额外确认：关闭按钮也隐藏（title:false后默认已隐藏）
            success: (layero, index) => {
            },
            yes: (index, layero) => {
                var iframeWin = parent.window[layero.find('iframe')[0]['name']];
                let selData = iframeWin.GetSelectValue();
                let multiple = !(!this.hasAttribute("multiple") || this.getAttribute("multiple").toString().toLowerCase() == "false");
                let value = "";
                let text = "";
                if (multiple) {
                    value = selData.map(m => m.resource_detail_id).join(",");
                    text = selData.map(m => m.detail_name).join(",");
                } else {
                    value = selData?.resource_detail_id ?? "";
                    text = selData?.detail_name ?? "";
                }
                if (this.#value !== value) {
                    this.#value = value;
                    this.text = text;
                    this.E_Change();
                }
                parent.layer.close(index);
            },
            end: () => {
            }
        });
    }
    #GetPopupWindowRect(useParentRect) {
        let rect = this.getBoundingClientRect();
        let left = rect.left;
        let top = rect.top + rect.height;
        let windowWidth = document.body.clientWidth;
        let windowHeight = document.body.clientHeight;
        if (window.frameElement != null && useParentRect) {
            let iframeRect = window.frameElement.getBoundingClientRect();
            top = iframeRect.top + top;
            left = iframeRect.left + left;
            windowWidth = window.parent.document.body.clientWidth;
            windowHeight = window.parent.document.body.clientHeight;
        }
        let itemWidth = this.getAttribute("data-page-width");
        let itemHeight = this.getAttribute("data-page-height") || "300";
        const needWidthMin = rect.width;
        const needHeightMin = Number(itemHeight);
        let needWidth = itemWidth == null || Number(itemWidth) < needWidthMin ? needWidthMin : Number(itemWidth);
        let needHeight = itemHeight == null || Number(itemHeight) < needHeightMin ? needHeightMin : Number(itemHeight);
        let popupWidth;
        if (windowWidth - left >= needWidth || windowWidth - left >= needWidthMin || windowWidth - left >= rect.right) {
            popupWidth = Math.max(Math.min(windowWidth - left - 10, needWidth), rect.width);
        } else {
            popupWidth = Math.max(Math.min(rect.right - 10, needWidth), rect.width);
            left = rect.right - popupWidth;
        }
        let popupHeight;
        if (windowHeight - top >= needHeight || windowHeight - top >= needHeightMin || windowHeight - top >= rect.top) {
            popupHeight = Math.min(windowHeight - top - 10, needHeight);
        } else {
            popupHeight = Math.min(rect.top - 10, needHeight);
            top = rect.top - popupHeight;
        }
        return { popupLeft: left, popupTop: top, popupWidth: popupWidth, popupHeight: popupHeight };
    }
    #DecodeExpCode(expression) {
        let decodeStr = expression;
        try {
            decodeStr = decodeURIComponent(expression);
            let expressionStatment = JSON.parse(decodeStr);
            return expressionStatment.code;
        }
        catch (err) {
            throw new Error(`表达式代码转换错误：${err.message}, 表达式内容：` + decodeStr, err);
        }
    }
    #Execute(express, pars, context) {
        try {
            let { resData, viewInfo } = pars;
            let expressEnv = this.#resetViewEnv(resData, viewInfo);
            let varEnv = this.#resetVarEnv();
            const func = this.#GetExecuteFunc(express, null, false, context);
            return func(expressEnv, varEnv, null, context);
        }
        catch (err) {
            throw new Error(`表达式执行错误： ${err.message}, 执行语句：` + express, err);
        }
    }
    #resetViewEnv(resData, viewInfo) {
        let expressData = {};//字段
        if (resData) {
            for (let key of Object.keys(resData)) {
                expressData["_" + key.replaceAll("-", "_")] = resData[key];
            }
        }
        let viewId = "";
        let resource_type_id = "";
        if (viewInfo) {
            viewId = viewInfo.view_id;
            resource_type_id = viewInfo.view_type_id;
        }
        let 资源字段 = expressData ;
        return {
            字段: expressData,
            当前行明细() {
                return resData;
            },
            资源字段: 资源字段,
            资源变量: {
                "resource_detail_id": resData?.resource_detail_id,
                "resource_type_id": resource_type_id,
                "resource_view_id": viewId,
                "resource_data": resData
            },
        };
    }
    #GetExecuteFunc(express, varDefine, isAsyncFunc, context) {
        if (express.search("return") === -1) {
            const retStatment = isAsyncFunc ? "" : "return ";
            express = `${retStatment} ${express.trim()?.replaceAll(".字段.", ".字段._").replaceAll(".资源字段.", ".资源字段._")};`;
        }
        else {
            express = express.replaceAll(".字段.", ".字段._").replaceAll(".资源字段.", ".资源字段._");
        }
        if (localStorage["nodebugger"] === 'true') {
            express = express.replaceAll("debugger", "");
        }
        if (varDefine) {
            const expressCode = isAsyncFunc ? `return (async(组件资源,环境变量,retData, context)=>{let ${varDefine};\r\n ${express}})(组件资源,环境变量,retData, context)` : `let ${varDefine}; \r\n ${express}`;
            return new Function(['组件资源', '环境变量', 'retData', 'context'], expressCode);
        }
        else {
            const expressCode = isAsyncFunc ? `return (async(组件资源,环境变量,retData, context)=>{${express}})(组件资源,环境变量,retData, context)` : `${express}`;
            return new Function(['组件资源', '环境变量', 'retData', 'context'], expressCode);
        }
    }
    #resetVarEnv() {
        return {
            d5edfbb5_5697_424b_aa2f_e8f07837691b: HrsSecurity.User().staff_id,//当前登录人员ID
            fbaa9166_cf33_446e_840c_6a626fb7148a: new Date().Format("yyyy-MM-dd hh:mm:ss"),//当前时间
        }
    }
    get text() {
        return this.#text;
    }
    set text(val) {
        if (this.#text === val) return;
        this.#text = val;
        if (!this.#ready) return;
        if (this.input) {
            if (!this.hasAttribute("disabled"))
                this.#SetTextTab();
            else
                this.input.innerText = val ?? "";
        }
    }
    get value() {
        return this.#value ?? null;
    }
    set value(val) {
        if ((this.#value ?? null) === (val ?? null)) return; //相同或赋无效值都不处理
        this.#value = val;
        if (!this.#ready) return;
        let disabled = this.hasAttribute("disabled");
        if (!this.#value) {
            this.text = "";
        }
        if (!this.#dontValueChange) this.E_CustomerEvent("valuechange");
    }
    static get observedAttributes() {
        return [
            "value",//缺省值
            "text",
            "disabled",
            "placeholder",
            "multiple",
        ];
    }
    attributeChangedCallback(name, oldValue, newValue) {
        if (!this.#ready || oldValue === newValue) return;
        this.#SetAttribute(name, newValue, oldValue);
    }
    #SetAttribute(name, newValue, oldValue) {
        switch (name) {
            case "value": {
                this.value = newValue;
                break;
            }
            case "text": {
                this.text = newValue;
                break;
            }
            case "disabled": {
                this.#ResetElement();
                break;
            }
            case "placeholder": {
                if (!this.hasAttribute("disabled") && this.input && this.input.type == "text" && !this.#value) {
                    this.input.placeholder = newValue ? newValue : " ";
                }
                break;
            }
                break;
        }
    }
    #SetTextTab() {
        this.valueContent.innerHTML = "";
        if (this.#text) {
            this.#text.split(",").forEach(m => {
                let tag = document.createElement("div");
                tag.innerHTML = m;
                tag.classList.add("tag-text");
                this.valueContent.appendChild(tag);
                this.valueContent.classList.add("have-value");
            });
        } else {
            this.valueContent.classList.remove("have-value");
        }
    }
    focus = function () {
        if (!this.hasAttribute("disable") && this.input) this.input.focus();
    }
    blur = function () {
        if (!this.hasAttribute("disable") && this.input) this.input.blur();
    }
    CheckValue(curData) {
        let checkResult = true;
        if (this.#value && curData) {
            let inputItem = this.input;
            if (this.getAttribute("data-option-checkrel")) {
                let checkInput = { "resDetailId": curData[this.getAttribute("data-option-checkrel")], "relDetailId": this.#value, "udsId": this.getAttribute("data-option-source") }
                let relCheckResult = hrsPost("/api/FormalResourceDetailRel/CheckDetailIsExistRel", JSON.stringify(checkInput), "");
                if (relCheckResult.Data) {
                    checkResult = false;
                    this.F_Prompt(inputItem, `所选值【${this.#text}】与【${curData[this.getAttribute("data-option-checkrel") + "_Name"]}】已存在关系！`);
                    inputItem.focus();
                }
            }
            if (this.getAttribute("data-unique")?.toLocaleLowerCase() == "true") {
                checkResult = this.F_UniqueCheck(this.#value.split(","), inputItem);
            }
        }
        let isRequired = this.getAttribute("required") == "required";
        if (isRequired && !this.#value) {
            checkResult = false;
            this.F_Prompt(this.input ?? this, `输入项“${this.getAttribute("data-showname")}”请设置值！`);
        }
        return checkResult;
    }
    static { //注册标签
        customElements.define("hrs-select-popup", HrsSelectPopup);
    }
}
