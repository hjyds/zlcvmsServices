//@ sourceURL=/HrsMobileLabel/HrsMobileLabel.js
class HrsMobileBase extends HTMLElement {
    constructor() {
        super();
        this.#LoadDependFile();
    }
    static alreadyDependTag = [];
    get depend() {
        return [];
    }
    change() {
        const event = new Event('change', {
            bubbles: true,//事件是否冒泡
            cancelable: true,//事件能否被取消
            composed: true//事件是否会在影子DOM 根节点之外触发侦听器
        });
        this.dispatchEvent(event);
    }
    CheckValue() {
        return true;
    }
    valueChange() {
        const event = new Event('valuechange', {
            bubbles: true,//事件是否冒泡
            cancelable: true,//事件能否被取消
            composed: true//事件是否会在影子DOM 根节点之外触发侦听器
        });
        this.dispatchEvent(event);
    }
    IsValidDate(input) {
        if (!input) return false;
        if (input instanceof Date) {
            return !isNaN(input.getTime());
        }
        if (typeof input === 'number') {
            return !isNaN(new Date(input).getTime());
        }
        if (typeof input !== 'string') {
            return false;
        }
        const trimmedInput = input.trim();
        if (trimmedInput === '') return false;
        const patterns = [
            /^\d{4}-\d{2}-\d{2}$/,
            /^\d{4}\/\d{2}\/\d{2}$/,
            /^\d{4}\.\d{2}\.\d{2}$/,
            /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?(Z|[+-]\d{2}:\d{2})?$/,
            /^\d{4}-\d{2}-\d{2}\s\d{2}:\d{2}(:\d{2})?$/,
            /^\d{4}-W\d{2}$/,
            /^\d{2}:\d{2}(:\d{2})?$/,
            /^\d{1,2}\/\d{1,2}\/\d{4}$/,
            /^\d{1,2}-\d{1,2}-\d{4}$/,
            /^\d{4}$/,
            /^\d{4}-\d{2}$/,
        ];
        const matchesPattern = patterns.some(pattern => pattern.test(trimmedInput));
        if (/^\d{2}:\d{2}(:\d{2})?$/.test(trimmedInput)) {
            const timeParts = trimmedInput.split(':');
            const hours = parseInt(timeParts[0], 10);
            const minutes = parseInt(timeParts[1], 10);
            const seconds = timeParts[2] ? parseInt(timeParts[2], 10) : 0;
            return hours >= 0 && hours <= 23 &&
                minutes >= 0 && minutes <= 59 &&
                seconds >= 0 && seconds <= 59;
        }
        if (/^\d{4}-W\d{2}$/.test(trimmedInput)) {
            const [year, week] = trimmedInput.split('-W');
            const weekNum = parseInt(week, 10);
            const yearNum = parseInt(year, 10);
            return yearNum >= 1000 && yearNum <= 9999 &&
                weekNum >= 1 && weekNum <= 53;
        }
        if (!matchesPattern) {
            return false;
        }
        const date = new Date(trimmedInput);
        if (isNaN(date.getTime())) {
            return false;
        }
        if (/^\d{4}-\d{2}-\d{2}$/.test(trimmedInput)) {
            const [year, month, day] = trimmedInput.split('-').map(Number);
            return date.getFullYear() === year &&
                date.getMonth() === month - 1 &&
                date.getDate() === day;
        }
        if (/^\d{4}\/\d{2}\/\d{2}$/.test(trimmedInput)) {
            const [year, month, day] = trimmedInput.split('/').map(Number);
            return date.getFullYear() === year &&
                date.getMonth() === month - 1 &&
                date.getDate() === day;
        }
        if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(trimmedInput)) {
            const parts = trimmedInput.split('/').map(Number);
            const month = parts[0];
            const day = parts[1];
            const year = parts[2];
            return date.getFullYear() === year &&
                date.getMonth() === month - 1 &&
                date.getDate() === day;
        }
        return true;
    }
    #LoadDependFile() {
        if (HrsMobileBase.alreadyDependTag.indexOf(this.tagName) >= 0) return;
        if (this.depend.length == 0) return;
        HrsMobileBase.alreadyDependTag.push(this.tagName);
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
}
class HrsMobileBarCode extends HrsMobileBase {
    constructor() {
        super();
    }
    get depend() {
        return ['/lib/JsBarcode-3.11.5/JsBarcode.all.js'];
    }
    #isRendered = false;
    #property = {};
    set value(value) {
        this.setAttribute("value", value ?? "");
    }
    get value() {
        return this.#property.value;
    }
    set disabled(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.removeAttribute("disabled");
        } else {
            this.setAttribute("disabled", value);
        }
    }
    get disabled() {
        return this.#property.disabled;
    }
    set required(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.removeAttribute("required");
        } else {
            this.setAttribute("required", value);
        }
    }
    get required() {
        return this.#property.required;
    }
    set placeholder(value) {
        this.setAttribute("placeholder", value);
    }
    get placeholder() {
        return this.#property.placeholder;
    }
    set maxLength(value) {
        this.setAttribute("maxlength", value);
    }
    get maxLength() {
        return this.#property.maxLength;
    }
    set regexper(value) {
        this.setAttribute("data-regexper", value);
    }
    get regexper() {
        return this.#property.regexper;
    }
    set regexperPrompt(value) {
        this.setAttribute("data-regexper-prompt", value);
    }
    get regexperPrompt() {
        return this.#property.regexperPrompt;
    }
    set displayValue(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.removeAttribute("data-displayvalue");
        } else {
            this.setAttribute("data-displayvalue", value);
        }
    }
    get displayValue() {
        return this.#property.displayValue;
    }
    CheckValue() {
        if (this.#property.disabled) return true;
        if (this.#property.required && !this.#property.value) {//如果设置了必填，且值为空，则校验失败
            weui.topTips(`请填写【${this.getAttribute('data-showname')}】`);
            return false;
        } else if (this.#property.value && this.#property.regexper) {//如果值不为空，且设置了正则表达式，则校验正则表达式) {
            const pass = this.input.checkValidity();
            if (!pass) {
                weui.topTips(`请正确填写【${this.getAttribute('data-showname')}】`);
            }
            return pass;
        }
        return true;
    }
    connectedCallback() {
        this.#Render();
        this.#isRendered = true;
    }
    disconnectedCallback() {
        this.#isRendered = false;
    }
    adoptedCallback() {
    }
    static get observedAttributes() {
        return ["value", "disabled", "required", "placeholder", "maxlength", "data-regexper", "data-regexper-prompt", "data-displayvalue"];
    }
    attributeChangedCallback(name, oldValue, newValue) {
        switch (name) {
            case "value": {
                this.#property.value = newValue ?? "";
                if (this.#isRendered) {
                    if (this.#property.disabled) {
                        this.input.textContent = this.#property.value;
                    } else {
                        this.input.value = this.#property.value;
                    }
                }
                this.valueChange();
                break;
            }
            case "disabled": {
                if (newValue === null || newValue === false || newValue.toString().toLowerCase() === "false") {
                    this.#property.disabled = false;
                } else {
                    this.#property.disabled = true;
                }
                if (this.#isRendered) this.#Render();
                break;
            }
            case "required": {
                if (newValue === null || newValue === false || newValue.toString().toLowerCase() === "false") {
                    this.#property.required = false;
                } else {
                    this.#property.required = true;
                }
                if (this.#isRendered) this.input.required = this.#property.required;
                break;
            }
            case "placeholder": {
                this.#property.placeholder = newValue ?? "";
                if (this.#isRendered) this.input.placeholder = this.#property.placeholder;
                break;
            }
            case "maxlength": {
                this.#property.maxLength = newValue ?? "";
                if (this.#isRendered) this.input.maxLength = this.#property.maxLength;
                break;
            }
            case "data-regexper": {
                this.#property.regexper = newValue ?? "";
                if (this.#isRendered) this.input.pattern = this.#property.regexper;
                break;
            }
            case "data-regexper-prompt": {
                this.#property.regexperPrompt = newValue ?? "";
                break;
            }
            case "data-displayvalue": {
                if (newValue === null || newValue === false || newValue.toString().toLowerCase() === "false") {
                    this.#property.displayValue = false;
                } else {
                    this.#property.displayValue = true;
                }
                if (this.#isRendered) this.#Render();
                break;
            }
        }
    }
    #Render() {
        const _this = this;
        this.innerHTML = "";
        if (this.#property.disabled) {
            this.input = document.createElement('canvas');
            if (this.#property.value) {
                this.#CreateImgBarCode();
            }
        } else {
            this.input = document.createElement('input');
            this.input.classList.add("weui-input");
            if (this.#property.value) {
                this.input.value = this.#property.value;
            }
            if (this.#property.placeholder) {
                this.input.placeholder = this.#property.placeholder;
            }
            if (this.#property.maxLength) {
                this.input.maxLength = this.#property.maxLength;
            }
            if (this.#property.required) {
                this.input.required = true;
            }
            if (this.#property.regexper) {
                this.input.pattern = this.#property.regexper;
            }
            this.input.addEventListener("change", (e) => {
                e.stopPropagation();
                _this.#property.value = _this.input.value;
                _this.change();
            });
        }
        this.appendChild(this.input);
    }
    #CreateImgBarCode() {
        JsBarcode(this.input, this.#property.value, {
            format: "CODE128",
            displayValue: this.#property.displayValue,
            width: 1,
            height: 30,
            margin: 0
        });
    }
    static { customElements.define('hrs-mobile-barcode', HrsMobileBarCode); }
}
class HrsMobileSingle extends HrsMobileBase {
    constructor() {
        super();
    }
    #property = {
        value: false,
        text: "",
        showText: true,
        required: false,
        disabled: false
    }
    #isLoaded = false;
    connectedCallback() {
        this.#isLoaded = true;
        this.#Render();
    }
    disconnectedCallback() {
    }
    adoptedCallback() {
    }
    static get observedAttributes() {
        return ['disabled', 'value', 'required', 'data-text', 'data-showtext', 'data-unique'];
    }
    #Render() {
        let checkboxId = guid();
        this.Container = document.createElement("div");
        this.Container.className = "weui-cells_checkbox";
        const label = document.createElement("label");
        label.className = "weui-cell weui-cell_active weui-check__label";
        label.setAttribute("for", `pk_${checkboxId}`);
        const cellHd = document.createElement("div");
        cellHd.className = "weui-cell__hd";
        this.Checkbox = document.createElement("input");
        this.Checkbox.type = "checkbox";
        this.Checkbox.className = "weui-check";
        this.Checkbox.id = `pk_${checkboxId}`;
        const icon = document.createElement("i");
        icon.className = "weui-icon-checked";
        cellHd.appendChild(this.Checkbox);
        cellHd.appendChild(icon);
        label.appendChild(cellHd);
        this.CellBd = document.createElement("div");
        this.CellBd.className = "weui-cell__bd";
        this.TextLabel = document.createElement("p");
        this.TextLabel.textContent = "";
        this.CellBd.appendChild(this.TextLabel);
        label.appendChild(this.CellBd);
        this.Container.appendChild(label);
        this.Checkbox.addEventListener("change", (e) => {
            e.stopPropagation();
            this.#property.value = this.Checkbox.checked;
            this.change();
        });
        for (let i = 0; i < this.attributes.length; i++) {
            let attr = this.attributes[i];
            this.#SetAttribute(attr.name, attr.value);
        }
        this.append(this.Container);
    }
    focus() {
        this.Checkbox.focus();
    }
    blur() {
        this.Checkbox.blur();
    }
    get value() {
        if (this.#property.value === true) {
            return this.getAttribute("data-truevalue") ?? "True";
        } else {
            return this.getAttribute("data-falsevalue") ?? "False";
        }
    }
    set value(val) {
        const newValue = this.#parseValue(val);
        if (this.#property.value === newValue) return;
        this.#value(newValue);
        this.valueChange();
    }
    #parseValue(val) {
        if (typeof val === "boolean") {
            return val;
        }
        if (typeof val === "string") {
            const trueValue = this.getAttribute("data-truevalue") ?? "True";
            const falseValue = this.getAttribute("data-falsevalue") ?? "False";
            if (val === trueValue || val === "true" || val === "1") {
                return true;
            } else if (val === falseValue || val === "false" || val === "0") {
                return false;
            }
        }
        return false;
    }
    #value(val) {
        this.#property.value = val;
        if (!this.#isLoaded) return;
        this.Checkbox.checked = val;
        if (this.#property.required && !val) {
            this.Checkbox.required = true;
        } else {
            this.Checkbox.required = false;
        }
    }
    get disabled() {
        return this.#property.disabled;
    }
    set disabled(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.removeAttribute("disabled");
        } else {
            this.setAttribute("disabled", value);
        }
    }
    #disabled(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.#property.disabled = false;
        } else {
            this.#property.disabled = true;
        }
        if (!this.#isLoaded) return;
        if (this.#property.disabled) {
            this.Checkbox.disabled = true;
            this.Container.querySelector('label').classList.add('weui-cell_disabled');
        } else {
            this.Checkbox.disabled = false;
            this.Container.querySelector('label').classList.remove('weui-cell_disabled');
        }
    }
    get required() {
        return this.#property.required;
    }
    set required(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.removeAttribute("required");
        } else {
            this.setAttribute("required", value);
        }
    }
    #required(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.#property.required = false;
        } else {
            this.#property.required = true;
        }
        if (!this.#isLoaded) return;
        if (this.#property.required && !this.#property.value) {
            this.Checkbox.required = true;
        } else {
            this.Checkbox.required = false;
        }
    }
    get text() {
        return this.#property.text;
    }
    set text(value) {
        this.setAttribute("data-text", value);
    }
    #text(value) {
        this.#property.text = value;
        if (!this.#isLoaded) return;
        if (this.TextLabel) {
            this.TextLabel.textContent = value;
        }
    }
    get showText() {
        return this.#property.showText;
    }
    set showText(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
             this.removeAttribute("data-showtext");
        } else {
            this.setAttribute("data-showtext", true);
        }
    }
    #showText(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.#property.showText = false;
        } else {
            this.#property.showText = true;
        }
        if (!this.#isLoaded) return;
        if (this.CellBd) {
            if (this.#property.showText) {
                this.CellBd.style.display = "";
            } else {
                this.CellBd.style.display = "none";
            }
        }
    }
    #SetAttribute(name, newValue) {
        switch (name) {
            case "disabled": {
                this.#disabled(newValue);
                break;
            }
            case "value": {
                this.#value(this.#parseValue(newValue));
                break;
            }
            case "required": {
                this.#required(newValue);
                break;
            }
            case "data-text": {
                this.#text(newValue);
                break;
            }
            case "data-showtext": {
                this.#showText(newValue);
                break;
            }
        }
    }
    attributeChangedCallback(name, oldValue, newValue) {
        this.#SetAttribute(name, newValue);
    }
    static {
        customElements.define('hrs-mobile-boolsingle', HrsMobileSingle);
    }
}
class HrsMobileSwitch extends HrsMobileBase {
    constructor() {
        super();
    }
    #property = {
        value: null,
        required: false,
        disabled: false
    }
    #isLoaded = false;
    connectedCallback() {
        this.#isLoaded = true;
        this.#Render();
    }
    disconnectedCallback() {
    }
    adoptedCallback() {
    }
    static get observedAttributes() {
        return ['disabled', 'value', 'required'];
    }
    #Render() {
        this.Container = document.createElement("input");
        this.Container.setAttribute("aria-labelledby", "cb_txt");
        this.Container.className = "weui-switch";
        this.Container.type = "checkbox";
        this.Input = this.Container;
        this.Input.addEventListener("change", (e) => {
            e.stopPropagation();
        })
        this.Input.addEventListener("touchstart", (e) => {
            this.#property.value = e.target.checked;
            this.change();
        });
        for (let i = 0; i < this.attributes.length; i++) {
            let attr = this.attributes[i];
            this.#SetAttribute(attr.name, attr.value);
        }
        this.append(this.Container);
    }
    get value() {
        let val = this.#property.value;
        if (typeof val === "boolean") {
            if (val === true) {
                val = this.getAttribute("data-truevalue") ?? "True";
            } else {
                val = this.getAttribute("data-falsevalue") ?? "False";
            }
        }
        return val ?? null;
    }
    focus() {
        this.Input.focus();
    }
    blur() {
        this.Input.blur();
    }
    set value(val) {
        if ((this.#property.value ?? null) === (val ?? null)) return;
        this.#value(val);
        this.valueChange();
    }
    #value(val) {
        if (val && typeof val == "string") {
            if (val == (this.getAttribute("data-truevalue") ?? "True")) val = true;
            else if (val == (this.getAttribute("data-falsevalue") ?? "False")) val = false;
            else val = null;
        }
        this.#property.value = val;
        if (!this.#isLoaded) return;
        if (val === true) {
            this.Input.checked = true;
        } else if (val === false) {
            this.Input.checked = false;
        } else {
            this.Input.checked = false;
        }
        if (val !== null) {
            this.Input.required = false;
        } else if (this.#property.required) {
            this.Input.required = true;
            this.falseinput.required = true;
        }
    }
    #SetAttribute(name, newValue) {
        switch (name) {
            case "disabled": {
                this.#disabled(newValue);
                break;
            }
            case "value": {
                this.value = newValue;
                break;
            }
            case "required": {
                this.#required(newValue)
                break;
            }
        }
    }
    set disabled(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.removeAttribute("disabled");
        } else {
            this.setAttribute("disabled", true);
        }
    }
    get disabled() {
        return this.#property.disabled;
    }
    #disabled(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.#property.disabled = false;
        } else {
            this.#property.disabled = true;
        }
        if (!this.#isLoaded) return;
        const disabled = this.#property.disabled;
        if (disabled) {
            this.Input.disabled = true;
        } else {
            this.Input.disabled = false;
        }
    }
    set required(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.removeAttribute("required");
        } else {
            this.setAttribute("required", true);
        }
    }
    get required() {
        return this.#property.required;
    }
    #required(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.#property.required = false;
        } else {
            this.#property.required = true;
        }
        if (!this.#isLoaded) return;
        const required = this.#property.required;
        if (required) {
            this.Input.required = true;
        } else {
            this.Input.required = false;
        }
    }
    attributeChangedCallback(name, oldValue, newValue) {
        this.#SetAttribute(name, newValue);
    }
    static {
        customElements.define('hrs-mobile-boolswitch', HrsMobileSwitch);
    }
}
class HrsMobileDate extends HrsMobileBase {
    constructor() {
        super();
    }
    #isRendered = false;
    #property = {
        type: "date",
    };
    set type(value) {
        this.setAttribute("type", value);
    }
    get type() {
        return this.#property.type;
    }
    set value(value) {
        this.setAttribute("value", value ?? "");
    }
    get value() {
        return this.#property.value;
    }
    set disabled(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.removeAttribute("disabled");
        } else {
            this.setAttribute("disabled", true);
        }
    }
    get disabled() {
        return this.#property.disabled;
    }
    set required(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.removeAttribute("required");
        } else {
            this.setAttribute("required", true);
        }
    }
    get required() {
        return this.#property.required;
    }
    set max(value) {
        this.setAttribute("max", value);
    }
    get max() {
        return this.#property.max;
    }
    set min(value) {
        this.setAttribute("min", value);
    }
    get min() {
        return this.#property.min;
    }
    CheckValue() {
        if (this.#property.disabled) return true;
        if (this.#property.required && !this.#property.value) {//如果设置了必填，且值为空，则校验失败
            weui.topTips(`请填写【${this.getAttribute('data-showname')}】`);
            return false;
        } else if (this.#property.value && this.#property.regexper) {//如果值不为空，且设置了正则表达式，则校验正则表达式) {
            const pass = this.input.checkValidity();
            if (!pass) {
                weui.topTips(`请正确填写【${this.getAttribute('data-showname')}】`);
            }
            return pass;
        }
        return true;
    }
    connectedCallback() {
        this.#Render();
        this.#isRendered = true;
    }
    disconnectedCallback() {
        this.#isRendered = false;
    }
    adoptedCallback() {
    }
    static get observedAttributes() {
        return ["type", "value", "disabled", "required", "max", "min"];
    }
    attributeChangedCallback(name, oldValue, newValue) {
        switch (name) {
            case "type":
                if (["date", "month", "week", "time", "datetime-local"].includes(newValue)) {
                    this.#property.type = newValue;
                    if (this.#isRendered) this.#Render();   //修改类型需要重新渲染
                }
                break;
            case "value":
                if (newValue) {
                    this.#property.value = newValue;
                } else {
                    this.#property.value = "";
                }
                if (this.#isRendered) this.#FormatValue(newValue);
                this.valueChange();
                break;
            case "disabled":
                if (newValue === null || newValue === false || newValue.toString().toLowerCase() === "false") {
                    this.#property.disabled = false;
                } else {
                    this.#property.disabled = true;
                }
                if (this.#isRendered) this.#Render();
                break;
            case "required":
                if (newValue === null || newValue === false || newValue.toString().toLowerCase() === "false") {
                    this.#property.required = false;
                } else {
                    this.#property.required = true;
                }
                if (this.#isRendered) this.dateContainer.required = this.#property.required;
                if (this.#isRendered && this.timeContainer) this.timeContainer.required = this.#property.required;
                break;
            case "max":
                if (newValue) {
                    this.#property.max = newValue;
                } else {
                    this.#property.max = "";
                }
                break;
            case "min":
                if (newValue) {
                    this.#property.min = newValue;
                } else {
                    this.#property.min = "";
                }
                break;
        }
    }
    #Render() {
        const _this = this;
        this.innerHTML = "";
        if (this.#property.disabled) {
            this.dateContainer = document.createElement('div');
            this.dateContainer.classList.add("weui-input");
            this.appendChild(this.dateContainer);
        } else {
            this.dateContainer = document.createElement('input');
            this.dateContainer.classList.add("hrs-mobile-date-date");
            this.dateContainer.classList.add("weui-input");
            this.dateContainer.type = this.#property.type;
            this.appendChild(this.dateContainer);
            if (this.#property.required) {
                this.dateContainer.required = true;
            }
            const dateNow = new Date();
            if (this.#property.type == "date" || this.#property.type == "datetime-local") {
                this.dateContainer.type = "date";
                this.dateContainer.addEventListener("mousedown", (e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    const params = {
                        defaultValue: [],
                    }
                    if (_this.#property.value) {
                        const date = new Date(_this.#property.value);
                        params.defaultValue = [date.getFullYear(), date.getMonth() + 1, date.getDate()];
                    } else {
                        params.defaultValue = [dateNow.getFullYear(), dateNow.getMonth() + 1, dateNow.getDate()];
                    }
                    params.start = _this.#property.min || `${dateNow.getFullYear() - 120}-01-01`;
                    params.end = _this.#property.max || `${dateNow.getFullYear() + 20}-12-31`;
                    _this.#ShowDatePicker(params);
                });
            }
            if (this.#property.type == "datetime-local") {
                this.timeContainer = document.createElement('input');
                this.timeContainer.classList.add("weui-input");
                this.timeContainer.classList.add("hrs-mobile-date-time");
                this.timeContainer.type = "time";
                if (this.#property.disabled) {
                    this.timeContainer.disabled = true;
                }
                if (this.#property.required) {
                    this.timeContainer.required = true;
                }
                this.appendChild(this.timeContainer);
                const hourList = this.#GetHourList();
                const minuteList = this.#GetMinuteList();
                this.timeContainer.addEventListener("mousedown", (e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    const params = {
                        column: [hourList, minuteList],
                        defaultValue: []
                    }
                    if (_this.#property.value) {
                        const date = new Date(_this.#property.value);
                        params.defaultValue = [date.getHours().toString(), date.getMinutes().toString()];
                    } else {
                        params.defaultValue = [dateNow.getHours(), dateNow.getMinutes()];
                    }
                    _this.#ShowPicker(params);
                });
            }
            if (this.#property.type === "month") {
                const yearList = this.#GetYearList(dateNow);
                const monthList = this.#GetMonthList();
                this.dateContainer.addEventListener("mousedown", (e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    const params = {
                        column: [yearList, monthList],
                        defaultValue: []
                    }
                    if (_this.#property.value) {
                        params.defaultValue = _this.#property.value.split("-");
                    } else {
                        params.defaultValue = [dateNow.getFullYear().toString(), (dateNow.getMonth() + 1).toString()];
                    }
                    _this.#ShowPicker(params);
                });
            }
            if (this.#property.type === "week") {
                const yearList = this.#GetYearList(dateNow);
                const weekList = this.#GetWeekList(dateNow);
                this.dateContainer.addEventListener("mousedown", (e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    const params = {
                        column: [yearList, weekList],
                        defaultValue: []
                    }
                    if (_this.#property.value) {
                        params.defaultValue = _this.#property.value.split("-W");
                    } else {
                        params.defaultValue = [dateNow.getFullYear().toString(), _this.#GetWeek(dateNow).toString()];
                    }
                    _this.#ShowPicker(params);
                });
            }
            if (this.#property.type === "time") {
                const hourList = this.#GetHourList();
                const minuteList = this.#GetMinuteList();
                this.dateContainer.addEventListener("mousedown", (e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    const params = {
                        column: [hourList, minuteList],
                        defaultValue: []
                    }
                    if (_this.#property.value) {
                        params.defaultValue = _this.#property.value.split(":");
                    } else {
                        params.defaultValue = [dateNow.getHours(), dateNow.getMinutes()];
                    }
                    _this.#ShowPicker(params);
                });
            }
        }
        this.#FormatValue(this.#property.value);
    }
    #ShowDatePicker(params) {
        const _this = this;
        if (this.#property.disabled) {
            return;
        }
        weui.datePicker({
            id: Math.random().toString(36).substring(2),//随机id，让每次生成的picker都不一样，从而达到更新值的目录
            start: params.start,
            end: params.end,
            defaultValue: params.defaultValue,
            onConfirm: (values) => {
                _this.#PickerChange(values);
            }
        });
    }
    #ShowPicker(params) {
        const _this = this;
        if (this.#property.disabled) {
            return;
        }
        weui.picker(params.column[0], params.column[1], {
            id: Math.random().toString(36).substring(2),//随机id，让每次生成的picker都不一样，从而达到更新值的目录
            defaultValue: params.defaultValue,
            onConfirm: (values) => {
                _this.#PickerChange(values, false);
            }
        });
    }
    #PickerChange(values, isDatePicker = true) {
        let value = "";
        switch (this.#property.type) {
            case "date":
                value = `${values[0].value}-${values[1].value}-${values[2].value}`;
                break;
            case "month":
                value = `${values[0].value}-${values[1].value}`;
                break;
            case "week":
                value = `${values[0].value}-W${values[1].value}`;
                break;
            case "datetime-local":
                if (isDatePicker) {
                    this.#property.dateValue = `${values[0].value}-${values[1].value}-${values[2].value}`;
                } else {
                    this.#property.timeValue = `${values[0].value}:${values[1].value}`;
                }
                if (!this.#property.dateValue) {
                    const dateNow = new Date();
                    this.#property.dateValue = `${dateNow.getFullYear().toString()}-${(dateNow.getMonth() + 1).toString()}-${dateNow.getDate().toString()}`;
                }
                if (!this.#property.timeValue) {
                    const dateNow = new Date();
                    this.#property.timeValue = `${dateNow.getHours().toString()}:${dateNow.getMinutes().toString()}`;
                }
                value = `${this.#property.dateValue ?? ""} ${this.#property.timeValue}`
                break;
            case "time":
                value = `${values[0].value}:${values[1].value}`;
                break;
        }
        this.#FormatValue(value);
        this.change();
    }
    #GetYearList(dateNow) {
        const yearList = [];
        const nowYear = dateNow.getFullYear();
        let minYear = nowYear - 140;
        let maxYear = nowYear + 20;
        if (this.#property.min) {
            let minDate;
            if (this.#property.type === "week") {
                minYear = Number(this.#property.min.split("-W")[0]);
            } else {
                minDate = new Date(this.#property.min);
                minYear = minDate.getFullYear();
            }
        }
        if (this.#property.max) {
            let maxDate;
            if (this.#property.type === "week") {
                maxYear = Number(this.#property.max.split("-W")[0]);
            } else {
                maxDate = new Date(this.#property.max);
                maxYear = maxDate.getFullYear();
            }
        }
        for (let i = minYear; i <= maxYear; i++) {//一百多岁高龄
            const oneData = {
                label: i.toString() + "年",
                value: i.toString(),
            }
            yearList.push(oneData);
        }
        return yearList;
    }
    #GetMonthList(year) {
        const monthList = [];
        let minMonth = 1;
        let maxMonth = 12;
        if (this.#property.min) {
            const minDate = new Date(this.#property.min);
            minMonth = minDate.getMonth() + 1;
        }
        if (this.#property.max) {
            const maxDate = new Date(this.#property.max);
            maxMonth = maxDate.getMonth() + 1;
        }
        for (let i = minMonth; i <= maxMonth; i++) {
            const oneData = {
                label: i.toString() + "月",
                value: i.toString()
            };
            monthList.push(oneData);
        }
        return monthList;
    }
    #GetHourList() {
        const hourList = [];
        let minHour = 0;
        let maxHour = 23;
        if (this.#property.min) {
            let minDate;
            if (this.#property.type === "time") {
                minDate = new Date(`2000-01-01 ${this.#property.min}`);
            } else {
                minDate = new Date(this.#property.min);
            }
            minHour = minDate.getHours();
        }
        if (this.#property.max) {
            let maxDate;
            if (this.#property.type === "time") {
                maxDate = new Date(`2000-01-01 ${this.#property.max}`);
            } else {
                maxDate = new Date(this.#property.max);
            }
            maxHour = maxDate.getHours();
        }
        for (let i = minHour; i <= maxHour; i++) {
            const oneData = {
                label: i.toString() + "时",
                value: i.toString()
            };
            hourList.push(oneData);
        }
        return hourList;
    }
    #GetMinuteList() {
        const minuteList = [];
        let minMinute = 0;
        let maxMinute = 59;
        if (this.#property.min) {
            let minDate;
            if (this.#property.type === "time") {
                minDate = new Date(`2000-01-01 ${this.#property.min}`);
            } else {
                minDate = new Date(this.#property.min);
            }
            minMinute = minDate.getMinutes();
        }
        if (this.#property.max) {
            let maxDate;
            if (this.#property.type === "time") {
                maxDate = new Date(`2000-01-01 ${this.#property.max}`);
            } else {
                maxDate = new Date(this.#property.max);
            }
            maxMinute = maxDate.getMinutes();
        }
        for (let i = minMinute; i <= maxMinute; i++) {
            minuteList.push({
                label: i.toString() + "分",
                value: i.toString()
            });
        }
        return minuteList;
    }
    #GetWeekList() {
        const weekList = [];
        let minWeek = 1;
        if (this.#property.min) {
            minWeek = Number(this.#property.min.split('-W')[1]);
        }
        let maxWeek = 52;
        if (this.#property.max) {
            maxWeek = Number(this.#property.max.split('-W')[1]);
        }
        for (let i = minWeek; i <= maxWeek; i++) {
            weekList.push({
                label: i.toString() + "周",
                value: i.toString()
            });
        }
        return weekList;
    }
    #GetWeek(date) {
        const inputDate = date instanceof Date ? date : new Date(date);
        if (isNaN(inputDate.getTime())) {
            throw new Error('Invalid date');
        }
        const yearStart = new Date(inputDate.getFullYear(), 0, 1);
        const dayOfYear = Math.floor((inputDate - yearStart) / (1000 * 60 * 60 * 24)) + 1;
        const firstDayOfWeek = yearStart.getDay();
        const firstWeekDay = firstDayOfWeek === 0 ? 7 : firstDayOfWeek;
        const firstWeekDays = 8 - firstWeekDay;
        let weekNumber;
        if (dayOfYear <= firstWeekDays) {
            weekNumber = 1;
        } else {
            const remainingDays = dayOfYear - firstWeekDays;
            weekNumber = Math.ceil(remainingDays / 7) + 1;
        }
        return weekNumber;
    }
    #FormatValue(value) {
        if (value) {
            if (this.#property.type === "week") {
                this.#property.value = value;
                if (this.#property.disabled) {
                    this.dateContainer.textContent = this.#property.value;
                } else {
                    this.dateContainer.value = this.#property.value;
                    this.dateContainer.textContent = this.#property.value;
                }
            } else if (this.#property.type === "datetime-local") {
                this.#property.value = value;
                const date = new Date(value);
                const year = date.getFullYear();
                const month = date.getMonth() + 1;
                const day = date.getDate();
                const hours = date.getHours();
                const minute = date.getMinutes();
                if (this.#property.disabled) {
                    this.dateContainer.textContent = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')} ${hours.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
                } else {
                    this.dateContainer.value = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
                    this.timeContainer.value = `${hours.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
                }
            } else {
                const date = new Date(value);
                const year = date.getFullYear();
                const month = date.getMonth() + 1;
                const day = date.getDate();
                const hours = date.getHours();
                const minute = date.getMinutes();
                switch (this.#property.type) {
                    case "date":
                        this.#property.value = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
                        if (this.#property.disabled) {
                            this.dateContainer.textContent = this.#property.value;
                        } else {
                            this.dateContainer.value = this.#property.value;
                        }
                        break;
                    case "month":
                        this.#property.value = `${year}-${month.toString().padStart(2, '0')}`;
                        if (this.#property.disabled) {
                            this.dateContainer.textContent = this.#property.value;
                        } else {
                            this.dateContainer.value = this.#property.value;
                        }
                        break;
                    case "time":
                        this.#property.value = `${hours.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
                        if (this.#property.disabled) {
                            this.dateContainer.textContent = this.#property.value;
                        } else {
                            this.dateContainer.value = this.#property.value;
                        }
                        break;
                }
            }
        } else {
            if (this.#property.disabled) {
                this.dateContainer.textContent = "";
            } else {
                this.dateContainer.value = "";
                if (this.timeContainer) this.timeContainer.value = "";
            }
        }
    }
    static { customElements.define('hrs-mobile-date', HrsMobileDate); }
}
class HrsMobileInput extends HrsMobileBase {
    constructor() {
        super();
    }
    #isRendered = false;
    #property = {
        type: "text",
    };
    set type(value) {
        this.setAttribute("type", value);
    }
    get type() {
        return this.#property.type;
    }
    set value(value) {
        this.setAttribute("value", value ?? "");
    }
    get value() {
        return this.#property.value;
    }
    set disabled(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.removeAttribute("disabled");
        } else {
            this.setAttribute("disabled", true);
        }
    }
    get disabled() {
        return this.#property.disabled;
    }
    set required(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.removeAttribute("required");
        } else {
            this.setAttribute("required", true);
        }
    }
    get required() {
        return this.#property.required;
    }
    set placeholder(value) {
        this.setAttribute("placeholder", value);
    }
    get placeholder() {
        return this.#property.placeholder;
    }
    set maxLength(value) {
        this.setAttribute("maxlength", value);
    }
    get maxLength() {
        return this.#property.maxLength;
    }
    set regexper(value) {
        this.setAttribute("data-regexper", value);
    }
    get regexper() {
        return this.#property.regexper;
    }
    set regexperPrompt(value) {
        this.setAttribute("data-regexper-prompt", value);
    }
    get regexperPrompt() {
        return this.#property.regexperPrompt;
    }
    set min(value) {
        this.setAttribute("min", value);
    }
    get min() {
        return this.#property.min;
    }
    set max(value) {
        this.setAttribute("max", value);
    }
    get max() {
        return this.#property.max;
    }
    set precision(value) {
        this.setAttribute("data-precision", value);
    }
    get precision() {
        return this.#property.precision;
    }
    set thousandth(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.removeAttribute("data-thousandth");
        } else {
            this.setAttribute("data-thousandth", true);
        }
    }
    get thousandth() {
        return this.#property.thousandth;
    }
    CheckValue() {
        if (this.#property.disabled) return true;
        if (this.#property.required && !this.#property.value) {//如果设置了必填，且值为空，则校验失败
            weui.topTips(`请填写【${this.getAttribute('data-showname')}】`);
            return false;
        } else if (this.#property.value && this.#property.regexper) {//如果值不为空，且设置了正则表达式，则校验正则表达式) {
            const pass = this.input.checkValidity();
            if (!pass) {
                if (this.#property.regexperPrompt) {
                    weui.topTips(this.#property.regexperPrompt);
                } else {
                    weui.topTips(`请正确填写【${this.getAttribute('data-showname')}】`);
                }
            }
            return pass;
        }
        return true;
    }
    connectedCallback() {
        this.#Render();
        this.#isRendered = true;
    }
    disconnectedCallback() {
        this.#isRendered = false;
    }
    adoptedCallback() {
    }
    static get observedAttributes() {
        return ["type", "value", "disabled", "required", "placeholder", "maxlength", "data-regexper", "data-regexper-prompt", "min", "max", "data-thousandth", "data-precision"];
    }
    attributeChangedCallback(name, oldValue, newValue) {
        switch (name) {
            case "type": {
                if (["color", "email", "text", "tel", "password", "number"].includes(newValue)) {
                    this.#property.type = newValue;
                    if (this.#isRendered) this.#Render();   //修改类型需要重新渲染
                }
                break;
            }
            case "value": {
                this.#property.value = newValue ?? "";
                if (this.#isRendered) this.#Value();
                this.valueChange();
                break;
            }
            case "disabled": {
                if (newValue === null || newValue === false || newValue.toString().toLowerCase() === "false") {
                    this.#property.disabled = false;
                } else {
                    this.#property.disabled = true;
                }
                if (this.#isRendered) {
                    this.#Render();
                }
                break;
            }
            case "required": {
                if (newValue === null || newValue === false || newValue.toString().toLowerCase() === "false") {
                    this.#property.required = false;
                } else {
                    this.#property.required = true;
                }
                if (this.#isRendered && !this.#property.disabled) this.input.required = this.#property.required;
                break;
            }
            case "placeholder": {
                this.#property.placeholder = newValue ?? "";
                if (this.#isRendered && !this.#property.disabled) this.input.placeholder = this.#property.placeholder;
                break;
            }
            case "maxlength": {
                this.#property.maxLength = newValue ?? "";
                if (this.#isRendered && !this.#property.disabled) this.input.maxLength = this.#property.maxLength;
                break;
            }
            case "data-regexper": {
                this.#property.regexper = newValue ?? "";
                if (this.#isRendered && this.#property.type !== "email" && !this.#property.disabled) this.input.pattern = this.#property.regexper;
                break;
            }
            case "data-regexper-prompt": {
                this.#property.regexperPrompt = newValue ?? "";
                break;
            }
            case "min": {
                this.#property.min = newValue ?? "";
                if (this.#isRendered && !this.#property.disabled) this.input.min = this.#property.min;
                break;
            }
            case "max": {
                this.#property.max = newValue ?? "";
                if (this.#isRendered && !this.#property.disabled) this.input.max = this.#property.max;
                break;
            }
            case "data-thousandth": {
                if (newValue === null || newValue === false || newValue.toString().toLowerCase() === "false") {
                    this.#property.thousandth = false;
                } else {
                    this.#property.thousandth = true;
                }
                if (this.#isRendered) this.#Render();
                break;
            }
            case "data-precision": {
                this.#property.precision = newValue ?? "";
                if (this.#isRendered && this.#property.type === "number") {
                    this.input.value = this.#TruncateDecimal(this.input.value, Number(this.#property.precision));
                }
                break;
            }
        }
    }
    #Render() {
        const _this = this;
        this.innerHTML = "";
        if (this.#property.disabled) {
            if (this.#property.type === "password" || this.#property.type === "color") {
                this.input = document.createElement('input');
                this.input.type = this.#property.type;
                this.input.disabled = true;
            } else {
                this.input = document.createElement('div');
            }
        } else {
            this.input = document.createElement('input');
            this.input.type = this.#property.type;
            if (this.#property.placeholder) {
                this.input.placeholder = this.#property.placeholder;
            }
            if (this.#property.maxLength) {
                this.input.maxLength = this.#property.maxLength;
            }
            if (this.#property.type === "number") {
                if (this.#property.min) {
                    this.input.min = this.#property.min;
                }
                if (this.#property.max) {
                    this.input.max = this.#property.max;
                }
            }
            if (this.#property.required) {
                this.input.required = true;
            }
            if (this.#property.regexper && this.#property.type !== "email") {
                this.input.pattern = this.#property.regexper;
            }
        }
        this.input.classList.add("weui-input");
        this.#Value();
        this.appendChild(this.input);
        switch (this.type) {
            case "email":
                if (!this.#property.disabled) this.input.setCustomValidity("");
                break;
        }
        this.input.addEventListener("input", (e) => {
            e.stopPropagation();
            if (_this.#property.precision) {
                _this.input.value = _this.#TruncateDecimal(_this.input.value, Number(_this.#property.precision));
            }
        });
        this.input.addEventListener("change", (e) => {
            e.stopPropagation();
            if (_this.#property.type === "number") {
                if (_this.#property.max && Number(_this.input.value) > Number(_this.#property.max)) {
                    _this.input.value = _this.#property.max;
                }
                if (_this.#property.min && Number(_this.input.value) < Number(_this.#property.min)) {
                    _this.input.value = _this.#property.min;
                }
            }
            if (_this.#property.precision) {
                _this.input.value = _this.#TruncateDecimal(_this.input.value, Number(_this.#property.precision));
            }
            _this.#property.value = _this.input.value;
            _this.change();
        });
    }
    #Value() {
        let value = this.#property.value;
        if (this.#property.value || this.#property.value === "0" || this.#property.value === 0) {
            if (this.#property.type === "number") {
                if (this.#property.precision) {
                    value = Number(this.#property.value).toFixed(Number(this.#property.precision));
                }
                if (this.#property.thousandth) {
                    value = this.#GetThousandthVal(value);
                }
            }
        }
        if (this.#property.disabled) {
            if (this.#property.type === "password" || this.#property.type === "color") {
                this.input.value = value;
            } else {
                this.input.textContent = value;
            }
        } else {
            this.input.value = value;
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
    #TruncateDecimal(val, precision) {
        if (precision <= 0) {
            return Math.floor(val);
        }
        let factor = Math.pow(10, precision);
        return Math.floor(val * factor) / factor;
    }
    static { customElements.define('hrs-mobile-input', HrsMobileInput); }
}
class HrsMobileMultilineText extends HrsMobileBase {
    constructor() {
        super();
    }
    #isRendered = false;
    #property = {};
    set value(value) {
        this.setAttribute("value", value ?? "");
    }
    get value() {
        return this.#property.value;
    }
    set disabled(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.removeAttribute("disabled");
        } else {
            this.setAttribute("disabled", true);
        }
    }
    get disabled() {
        return this.#property.disabled;
    }
    set rows(value) {
        this.setAttribute("rows", value);
    }
    get rows() {
        return this.#property.rows;
    }
    set required(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.removeAttribute("required");
        } else {
            this.setAttribute("required", true);
        }
    }
    get required() {
        return this.#property.required;
    }
    set placeholder(value) {
        this.setAttribute("placeholder", value);
    }
    get placeholder() {
        return this.#property.placeholder;
    }
    set maxLength(value) {
        this.setAttribute("maxlength", value);
    }
    get maxLength() {
        return this.#property.maxLength;
    }
    set regexper(value) {
        this.setAttribute("data-regexper", value);
    }
    get regexper() {
        return this.#property.regexper;
    }
    set regexperPrompt(value) {
        this.setAttribute("data-regexper-prompt", value);
    }
    get regexperPrompt() {
        return this.#property.regexperPrompt;
    }
    CheckValue() {
        if (this.#property.disabled) return true;
        if (this.#property.required && !this.#property.value) {//如果设置了必填，且值为空，则校验失败
            weui.topTips(`请填写【${this.getAttribute('data-showname')}】`);
            return false;
        } else if (this.#property.value && this.#property.regexper) {//如果值不为空，且设置了正则表达式，则校验正则表达式) {
            const pass = this.input.checkValidity();
            if (!pass) {
                if (this.#property.regexperPrompt) {
                    weui.topTips(this.#property.regexperPrompt);
                } else {
                    weui.topTips(`请正确填写【${this.getAttribute('data-showname')}】`);
                }
            }
            return pass;
        }
        return true;
    }
    connectedCallback() {
        this.#Render();
        this.#isRendered = true;
    }
    disconnectedCallback() {
        this.#isRendered = false;
    }
    adoptedCallback() {
    }
    static get observedAttributes() {
        return ["value", "rows", "disabled", "required", "placeholder", "maxlength", "data-regexper", "data-regexper-prompt"];
    }
    attributeChangedCallback(name, oldValue, newValue) {
        switch (name) {
            case "value": {
                this.#property.value = newValue ?? "";
                if (this.#isRendered) {
                    if (this.#property.disabled) {
                        this.input.innerHTML = this.#property.value.replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\r?\n/g, "<br>");
                    } else {
                        this.input.value = this.#property.value;
                    }
                }
                this.valueChange();
                break;
            }
            case "rows": {
                this.#property.rows = newValue ?? "";
                if (this.#isRendered) this.input.rows = this.#property.rows;
                break;
            }
            case "disabled": {
                if (newValue === null || newValue === false || newValue.toString().toLowerCase() === "false") {
                    this.#property.disabled = false;
                } else {
                    this.#property.disabled = true;
                }
                if (this.#isRendered) {
                    this.#Render();
                }
                break;
            }
            case "required": {
                if (newValue === null || newValue === false || newValue.toString().toLowerCase() === "false") {
                    this.#property.required = false;
                } else {
                    this.#property.required = true;
                }
                if (this.#isRendered) this.input.required = this.#property.required;
                break;
            }
            case "placeholder": {
                this.#property.placeholder = newValue ?? "";
                if (this.#isRendered) this.input.placeholder = this.#property.placeholder;
                break;
            }
            case "maxlength": {
                this.#property.maxLength = newValue ?? "";
                if (this.#isRendered) this.input.maxLength = this.#property.maxLength;
                break;
            }
            case "data-regexper": {
                this.#property.regexper = newValue ?? "";
                if (this.#isRendered) this.input.pattern = this.#property.regexper;
                break;
            }
            case "data-regexper-prompt": {
                this.#property.regexperPrompt = newValue ?? "";
                break;
            }
        }
    }
    #Render() {
        const _this = this;
        this.innerHTML = "";
        if (this.#property.disabled) {
            this.input = document.createElement('div');
            if (this.#property.value) {
                this.input.innerHTML = this.#property.value.replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\r?\n/g, "<br>");
            }
        } else {
            this.input = document.createElement('textarea');
            this.input.classList.add("weui-textarea");
            if (this.#property.rows) {
                this.input.rows = this.#property.rows;
            }
            if (this.#property.value) {
                this.input.value = this.#property.value;
            }
            if (this.#property.placeholder) {
                this.input.placeholder = this.#property.placeholder;
            }
            if (this.#property.maxLength) {
                this.input.maxLength = this.#property.maxLength;
            }
            if (this.#property.required) {
                this.input.required = true;
            }
            if (this.#property.regexper) {
                this.input.pattern = this.#property.regexper;
            }
            this.input.addEventListener("change", (e) => {
                e.stopPropagation();
                _this.#property.value = _this.input.value;
                _this.change();
            });
        }
        this.appendChild(this.input);
    }
    static { customElements.define('hrs-mobile-multilinetext', HrsMobileMultilineText); }
}
class HrsMobileRangeNumber extends HrsMobileBase {
    constructor() {
        super();
    }
    #property = {
        value: 0,
        min: 0,
        max: 100,
        step: 1,
        precision: null, // null表示未设置，使用step自动推断
        disabled: false
    }
    #isLoaded = false;
    connectedCallback() {
        this.#isLoaded = true;
        this.#Render();
    }
    disconnectedCallback() {
    }
    adoptedCallback() {
    }
    static get observedAttributes() {
        return ["value", "disabled", "max", "min", "step", "data-precision", "data-unique"];
    }
    #Render() {
        const wrapper = document.createElement("div");
        wrapper.className = "weui-slider-box";
        const sliderBox = document.createElement("div");
        sliderBox.className = "weui-slider";
        const inner = document.createElement("div");
        inner.className = "weui-slider__inner";
        const track = document.createElement("div");
        track.className = "weui-slider__track";
        this.Track = track;
        const handler = document.createElement("div");
        handler.className = "weui-slider__handler";
        this.Handler = handler;
        inner.appendChild(track);
        inner.appendChild(handler);
        sliderBox.appendChild(inner);
        wrapper.appendChild(sliderBox);
        const valueDisplay = document.createElement("div");
        valueDisplay.className = "weui-slider-box__value";
        valueDisplay.textContent = "0";
        this.ValueDisplay = valueDisplay;
        wrapper.appendChild(valueDisplay);
        this.Input = document.createElement("input");
        this.Input.type = "hidden";
        wrapper.appendChild(this.Input);
        this.Container = wrapper;
        this.#bindEvents(sliderBox, inner);
        for (let i = 0; i < this.attributes.length; i++) {
            let attr = this.attributes[i];
            this.#SetAttribute(attr.name, attr.value);
        }
        this.append(this.Container);
    }
    #bindEvents(sliderBox, inner) {
        let startX = 0;
        let currentX = 0;
        let isDragging = false;
        const getPositionX = (e) => {
            return e.type.includes('mouse') ? e.clientX : e.touches[0].clientX;
        };
        const updateValue = (clientX) => {
            if (this.#property.disabled) return;
            const rect = inner.getBoundingClientRect();
            const offsetX = clientX - rect.left;
            const percentage = Math.max(0, Math.min(1, offsetX / rect.width));
            const range = this.#property.max - this.#property.min;
            const rawValue = this.#property.min + (range * percentage);
            const step = this.#property.step;
            let steppedValue = Math.round((rawValue - this.#property.min) / step) * step + this.#property.min;
            steppedValue = this.#applyPrecision(steppedValue);
            this.#property.value = Math.max(
                this.#property.min,
                Math.min(this.#property.max, steppedValue)
            );
            this.#updateUI();
            this.change();
        };
        const handleStart = (e) => {
            if (this.#property.disabled) return;
            isDragging = true;
            startX = getPositionX(e);
            currentX = startX;
            this.Handler.classList.add('weui-slider__handler_dragging');
            e.preventDefault();
        };
        const handleMove = (e) => {
            if (!isDragging || this.#property.disabled) return;
            currentX = getPositionX(e);
            updateValue(currentX);
            e.preventDefault();
        };
        const handleEnd = (e) => {
            if (!isDragging) return;
            isDragging = false;
            this.Handler.classList.remove('weui-slider__handler_dragging');
            this.valueChange();
        };
        this.Handler.addEventListener('mousedown', handleStart);
        document.addEventListener('mousemove', handleMove);
        document.addEventListener('mouseup', handleEnd);
        this.Handler.addEventListener('touchstart', handleStart, { passive: false });
        document.addEventListener('touchmove', handleMove, { passive: false });
        document.addEventListener('touchend', handleEnd);
        this.Handler.addEventListener('touchend', (e) => {
            if (isDragging) {
                e.stopPropagation();
            }
        })
    }
    #getEffectivePrecision() {
        if (this.#property.precision !== null) {
            return this.#property.precision;
        }
        const stepStr = this.#property.step.toString();
        const decimalIndex = stepStr.indexOf('.');
        if (decimalIndex === -1) {
            return 0;
        }
        return stepStr.length - decimalIndex - 1;
    }
    #applyPrecision(val) {
        const precision = this.#getEffectivePrecision();
        if (precision === 0) {
            return Math.round(val);
        }
        return parseFloat(val.toFixed(precision));
    }
    #formatValue(val) {
        const precision = this.#getEffectivePrecision();
        return val.toFixed(precision);
    }
    #updateUI() {
        if (!this.#isLoaded) return;
        const range = this.#property.max - this.#property.min;
        const percentage = ((this.#property.value - this.#property.min) / range) * 100;
        this.Track.style.width = percentage + '%';
        this.Handler.style.left = percentage + '%';
        this.Input.value = this.#property.value;
        if (this.ValueDisplay) {
            this.ValueDisplay.textContent = this.#formatValue(this.#property.value);
        }
    }
    get value() {
        return this.#property.value;
    }
    set value(val) {
        const numVal = parseFloat(val);
        if (isNaN(numVal)) return;
        if (this.#property.value === numVal) return;
        this.#value(numVal);
        this.valueChange();
    }
    #value(val) {
        const numVal = parseFloat(val);
        if (isNaN(numVal)) return;
        const step = this.#property.step;
        let steppedValue = Math.round((numVal - this.#property.min) / step) * step + this.#property.min;
        steppedValue = this.#applyPrecision(steppedValue);
        this.#property.value = Math.max(
            this.#property.min,
            Math.min(this.#property.max, steppedValue)
        );
        this.#updateUI();
    }
    get min() {
        return this.#property.min;
    }
    set min(val) {
        const numVal = parseFloat(val);
        if (isNaN(numVal)) return;
        this.setAttribute("min", val);
    }
    #min(val) {
        const numVal = parseFloat(val);
        if (isNaN(numVal)) return;
        this.#property.min = numVal;
        if (this.#property.value < numVal) {
            this.#property.value = numVal;
        }
        this.#updateUI();
    }
    get max() {
        return this.#property.max;
    }
    set max(val) {
        const numVal = parseFloat(val);
        if (isNaN(numVal)) return;
        this.setAttribute("max", val);
    }
    #max(val) {
        const numVal = parseFloat(val);
        if (isNaN(numVal)) return;
        this.#property.max = numVal;
        if (this.#property.value > numVal) {
            this.#property.value = numVal;
        }
        this.#updateUI();
    }
    get step() {
        return this.#property.step;
    }
    set step(val) {
        const numVal = parseFloat(val);
        if (isNaN(numVal) || numVal <= 0) return;
        this.setAttribute("step", val);
    }
    #step(val) {
        const numVal = parseFloat(val);
        if (isNaN(numVal) || numVal <= 0) return;
        this.#property.step = numVal;
        let steppedValue = Math.round((this.#property.value - this.#property.min) / numVal) * numVal + this.#property.min;
        steppedValue = this.#applyPrecision(steppedValue);
        this.#property.value = Math.max(
            this.#property.min,
            Math.min(this.#property.max, steppedValue)
        );
        this.#updateUI();
    }
    get precision() {
        return this.#property.precision;
    }
    set precision(val) {
        if (val === null || val === undefined || val === "") {
            this.removeAttribute("data-precision");
            return;
        }
        const numVal = parseInt(val);
        if (isNaN(numVal) || numVal < 0) return;
        this.setAttribute("data-precision", val);
    }
    #precision(val) {
        if (val === null || val === undefined || val === "") {
            this.#property.precision = null;
            this.#updateUI();
            return;
        }
        const numVal = parseInt(val);
        if (isNaN(numVal) || numVal < 0) {
            throw new Error(`precision属性值【${val}】无效，必须是非负整数`);
        }
        this.#property.precision = numVal;
        this.#property.value = this.#applyPrecision(this.#property.value);
        this.#updateUI();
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
        if (!this.#isLoaded) return;
        if (this.#property.disabled) {
            this.Container.classList.add('weui-slider-box_disabled');
            this.Input.disabled = true;
        } else {
            this.Container.classList.remove('weui-slider-box_disabled');
            this.Input.disabled = false;
        }
    }
    focus() {
        this.Handler.focus();
    }
    blur() {
        this.Handler.blur();
    }
    #SetAttribute(name, newValue) {
        switch (name) {
            case "disabled": {
                this.#disabled(newValue);
                break;
            }
            case "value": {
                this.#value(newValue);
                break;
            }
            case "max": {
                this.#max(newValue);
                break;
            }
            case "min": {
                this.#min(newValue);
                break;
            }
            case "step": {
                this.#step(newValue);
                break;
            }
            case "data-precision": {
                this.#precision(newValue);
                break;
            }
        }
    }
    attributeChangedCallback(name, oldValue, newValue) {
        this.#SetAttribute(name, newValue);
    }
    static {
        customElements.define('hrs-mobile-rangenumber', HrsMobileRangeNumber);
    }
}
class HrsMobileSelect extends HrsMobileBase {
    constructor() {
        super();
    }
    #isRendered = false;
    #property = {
        pickerData: []
    };
    set value(value) {
        if (this.#property.multiple) {
            if (!Array.isArray(value)) {
                this.setAttribute("value", JSON.stringify((value ?? "").split(",")));
            } else {
                this.setAttribute("value", JSON.stringify(value));
            }
        } else {
            this.setAttribute("value", JSON.stringify(value));
        }
    }
    get value() {
        if (Array.isArray(this.#property.value)) {
            return this.#property.value.join(",");
        } else {
            return this.#property.value;
        }
    }
    set text(value) {
        if (this.#property.multiple) {
            if (!Array.isArray(value)) {
                this.setAttribute("text", (value ?? "").split(","));
            } else {
                this.setAttribute("text", value);
            }
        } else {
            this.setAttribute("text", value);
        }
    }
    get text() {
        if (Array.isArray(this.#property.text)) {
            return this.#property.text.join(",");
        } else {
            return this.#property.text;
        }
    }
    set disabled(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.removeAttribute("disabled");
        } else {
            this.setAttribute("disabled", true);
        }
    }
    get disabled() {
        return this.#property.disabled;
    }
    set required(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.removeAttribute("required");
        } else {
            this.setAttribute("required", true);
        }
    }
    get required() {
        return this.#property.required;
    }
    set placeholder(value) {
        this.setAttribute("placeholder", value);
    }
    get placeholder() {
        return this.#property.placeholder;
    }
    set optionVertical(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.removeAttribute("option-vertical");
        } else {
            this.setAttribute("option-vertical", true);
        }
    }
    get optionVertical() {
        return this.#property.optionVertical;
    }
    set dataOptionVertical(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.removeAttribute("data-option-vertical");
        } else {
            this.setAttribute("data-option-vertical", true);
        }
    }
    get dataOptionVertical() {
        return this.#property.dataOptionVertical;
    }
    set disabledShowChecked(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.removeAttribute("data-disabled-show-checked");
        } else {
            this.setAttribute("data-disabled-show-checked", true);
        }
    }
    get disabledShowChecked() {
        return this.#property.disabledShowChecked;
    }
    set frontChecked(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.removeAttribute("data-front-checked");
        } else {
            this.setAttribute("data-front-checked", true);
        }
    }
    get frontChecked() {
        return this.#property.frontChecked;
    }
    set multiple(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.removeAttribute("multiple");
        } else {
            this.setAttribute("multiple", true);
        }
    }
    get multiple() {
        return this.#property.multiple;
    }
    set lineBreakButton(value) {
        if (value === null || value === false || value.toString().toLowerCase() === "false") {
            this.removeAttribute("data-line-break-button");
        } else {
            this.setAttribute("data-line-break-button", true);
        }
    }
    get lineBreakButton() {
        return this.#property.lineBreakButton;
    }
    option_value(value) {
        if (value && Array.isArray(value)) {
            this.#property.options = value ?? "";
            this.#property.pickerData = [];
            if (this.#property.options && this.#property.options.length > 0) {
                this.#property.options.forEach(item => {
                    if (item.resource_detail_id && item.detail_name) {
                        this.#property.pickerData.push({
                            value: item.resource_detail_id,
                            label: item.detail_name
                        });
                    } else {
                        throw new Error(`options属性值无效,每个选项必须包含resource_detail_id和detail_name属性`);
                    }
                });
            }
        } else {
            throw new Error(`options属性值无效,只接受数组`);
        }
        if (this.#isRendered) {
            if (this.#property.optionVertical) {//只有平铺的时候才重回，弹出的时候在点击时会自动重绘
                this.#Render();
            }
            this.#property.text = "";
            const findOption = this.#property.pickerData.find(m => m.value === this.#property.value);
            if (findOption) {
                this.#property.text = findOption.label;
            }
            if (!this.#property.optionVertical) this.input.textContent = this.#property.text;
        }
    }
    GetSelectItem() {
        if (this.#property.optionVertical && this.#property.multiple) {
            const rsData = [];
            this.#property.value.forEach(value => {
                const findDetail = this.#property.options.find(i => i.resource_detail_id === value);
                if (findDetail) {
                    rsData.push({
                        id: value,
                        name: findDetail.detail_name ?? "",
                        detail: findDetail
                    });
                }
            });
            return rsData;
        } else {
            if (this.#property.options && this.#property.options.length > 0) {
                const findDetail = this.#property.options.find(i => i.resource_detail_id === this.#property.value);
                if (findDetail) {
                    return {
                        id: this.#property.value,
                        name: findDetail.detail_name ?? "",
                        detail: findDetail
                    };
                }
            }
        }
    }
    GetAllItems() {
        return this.#property.options;
    }
    CheckValue() {
        if (this.#property.disabled) return true;
        if (this.#property.required && (!this.#property.value || this.#property.value.length === 0)) {//如果设置了必填，且值为空，则校验失败
            weui.topTips(`请填写【${this.getAttribute('data-showname')}】`);
            return false;
        } else if (this.#property.value && this.#property.regexper) {//如果值不为空，且设置了正则表达式，则校验正则表达式) {
            const pass = this.input.checkValidity();
            if (!pass) {
                weui.topTips(`请正确填写【${this.getAttribute('data-showname')}】`);
            }
            return pass;
        }
        return true;
    }
    connectedCallback() {
        this.#Render();
        this.#isRendered = true;
    }
    disconnectedCallback() {
        this.#isRendered = false;
    }
    adoptedCallback() {
    }
    static get observedAttributes() {
        return ["value", "text", "options", "disabled", "required", "placeholder", "option-vertical", "data-option-vertical", "data-disabled-show-checked", "data-front-checked", "multiple", "data-option-text-list", "data-option-code-list", "data-scroll-adsorption", "data-line-break-button"];
    }
    attributeChangedCallback(name, oldValue, newValue) {
        switch (name) {
            case "value": {
                if (this.#property.optionVertical) {
                    if (this.#property.multiple) {
                        try {
                            this.#property.value = JSON.parse(newValue) ?? [];
                        } catch (error) {
                            this.#property.value = newValue;
                        }
                        if (!Array.isArray(this.#property.value)) {
                            this.#property.value = [this.#property.value];
                        }
                        if (this.#isRendered) {
                            if (!this.#property.value || this.#property.value.length === 0) {
                                const findInputs = this.container.querySelectorAll(`input:checked`);
                                findInputs.forEach(item => {
                                    item.checked = false;
                                });
                            } else {
                                this.#property.value.forEach(oneValue => {
                                    const findInput = this.container.querySelector(`input[data-value="${oneValue}"]`);
                                    if (findInput) {
                                        findInput.checked = true;
                                    }
                                });
                            }
                        }
                    } else {
                        try {
                            this.#property.value = JSON.parse(newValue) ?? "";
                        } catch (error) {
                            this.#property.value = newValue;
                        }
                        if (this.#isRendered) {
                            if (!this.#property.value) {
                                const findInput = this.container.querySelector(`input:checked`);
                                if (findInput) {
                                    findInput.checked = false;
                                }
                            } else {
                                const findInput = this.container.querySelector(`input[data-value="${this.#property.value}"]`);
                                if (findInput) {
                                    findInput.checked = true;
                                }
                            }
                        }
                    }
                    if (this.#isRendered && (this.#property.frontChecked || this.#property.disabledShowChecked)) {
                        this.#Render();
                    }
                } else {
                    try {
                        this.#property.value = JSON.parse(newValue) ?? "";
                    } catch (error) {
                        this.#property.value = newValue;
                    }
                    const findOption = this.#property.pickerData.find(m => m.value === this.#property.value);
                    if (findOption) {
                        this.#property.text = findOption.label;
                    }
                    if (this.#isRendered) this.input.textContent = this.#property.text;
                }
                this.valueChange();
                break;
            }
            case "text": {
                this.#property.text = newValue ?? "";
                if (this.#isRendered && this.#property.optionVertical != true) this.input.textContent = this.#property.text;
                break;
            }
            case "disabled": {
                if (newValue === null || newValue === false || newValue.toString().toLowerCase() === "false") {
                    this.#property.disabled = false;
                } else {
                    this.#property.disabled = true;
                }
                if (this.#isRendered) {
                    if (this.#property.optionVertical) {
                        const itemDoms = this.container.querySelectorAll(".weui-check__label");
                        for (let item of itemDoms) {
                            if (this.#property.disabled) {
                                item.classList.add("weui-cell_disabled");
                            } else {
                                item.classList.remove("weui-cell_disabled");
                            }
                            const input = item.querySelector("input");
                            if (input) {
                                input.disabled = this.#property.disabled;
                            }
                        }
                        if (this.#property.frontChecked || this.#property.disabledShowChecked) {
                            this.#Render();
                        }
                    } else {
                        this.input.disabled = this.#property.disabled;
                    }
                }
                break;
            }
            case "required": {
                if (newValue === null || newValue === false || newValue.toString().toLowerCase() === "false") {
                    this.#property.required = false;
                } else {
                    this.#property.required = true;
                }
                if (this.#isRendered && this.#property.optionVertical != true) this.input.required = this.#property.required;
                break;
            }
            case "placeholder": {
                this.#property.placeholder = newValue ?? "";
                if (this.#isRendered && this.#property.optionVertical != true) this.input.placeholder = this.#property.placeholder;
                break;
            }
            case "option-vertical": {
                if (newValue === null || newValue === false || newValue.toString().toLowerCase() === "false") {
                    this.#property.optionVertical = false;
                } else {
                    this.#property.optionVertical = true;
                }
                if (this.#isRendered) this.#Render();
                break;
            }
            case "data-option-vertical": {
                if (newValue === null || newValue === false || newValue.toString().toLowerCase() === "false") {
                    this.#property.dataOptionVertical = false;
                } else {
                    this.#property.dataOptionVertical = true;
                }
                if (this.#isRendered) this.#Render();
                break;
            }
            case "data-disabled-show-checked": {
                if (newValue === null || newValue === false || newValue.toString().toLowerCase() === "false") {
                    this.#property.disabledShowChecked = false;
                } else {
                    this.#property.disabledShowChecked = true;
                }
                if (this.#isRendered) this.#Render();
                break;
            }
            case "data-front-checked": {
                if (newValue === null || newValue === false || newValue.toString().toLowerCase() === "false") {
                    this.#property.frontChecked = false;
                } else {
                    this.#property.frontChecked = true;
                }
                if (this.#isRendered) this.#Render();
                break;
            }
            case "multiple": {
                if (newValue === null || newValue === false || newValue.toString().toLowerCase() === "false") {
                    this.#property.multiple = false;
                } else {
                    this.#property.multiple = true;
                }
                if (this.#isRendered) this.#Render();
                break;
            }
            case "data-option-text-list":
            case "data-option-code-list": {
                if (!this.#property.options) this.#property.options = [];
                this.#property.pickerData = [];
                const arrOption = newValue.split(",");
                for (let item of arrOption) {
                    item = item.trim();
                    const subArrOption = item.split("|");
                    if (subArrOption.length === 2) {
                        const optionItem = {
                            value: subArrOption[0],
                            label: subArrOption[1]
                        }
                        this.#property.pickerData.push(optionItem);
                        const cacheOptionItem = {
                            resource_detail_id: subArrOption[0],
                            detail_name: subArrOption[1]
                        }
                        this.#property.options.push(cacheOptionItem);
                    } else {
                        const optionItem = {
                            value: item,
                            label: item
                        }
                        this.#property.pickerData.push(optionItem);
                        const cacheOptionItem = {
                            resource_detail_id: item,
                            detail_name: item
                        }
                        this.#property.options.push(cacheOptionItem);
                    }
                }
                break;
            }
            case "data-scroll-adsorption": {
                if (newValue === null || newValue === false || newValue.toString().toLowerCase() === "false") {
                    this.#property.scrollAdsorption = false;
                } else {
                    this.#property.scrollAdsorption = true;
                }
                if (this.#isRendered) this.#Render();
                break;
            }
            case "data-line-break-button": {
                if (newValue === null || newValue === false || newValue.toString().toLowerCase() === "false") {
                    this.#property.lineBreakButton = false;
                } else {
                    this.#property.lineBreakButton = true;
                }
                if (this.#isRendered) this.#Render();
                break;
            }
        }
    }
    #Render() {
        const _this = this;
        this.innerHTML = "";
        if (this.#property.optionVertical) {    //平铺显示，如果没有设置dataOptionVertical，则表示横向平铺
            this.container = document.createElement('div');
            if (this.#property.multiple) {
                this.container.classList.add("weui-cells_checkbox");
            } else {
                this.container.classList.add("weui-cells_radio");
            }
            if (this.#property.dataOptionVertical) { //如果设置了dataOptionVertical，则表示垂直平铺
                this.container.classList.add("hrs-select-option-vertical");
            } else {
                this.container.classList.add("hrs-select-option-horizontal");
                if (this.#property.lineBreakButton) {
                    const lineBreakButton = document.createElement('span');
                    lineBreakButton.classList.add("hrs-select-line-break-button");
                    lineBreakButton.innerHTML = `
                        <svg t="1770084355608" class="icon" viewBox="0 0 1708 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="7023" width="16" height="16"><path d="M1482.808812 41.990488a127.754923 127.754923 0 1 1 185.670489 175.450095l-723.944567 766.529541a127.754923 127.754923 0 0 1-185.670489 0l-723.944566-766.529541a127.754923 127.754923 0 0 1 185.670489-175.450095L851.69949 710.233908 1482.808812 41.990488z" fill="currentColor" p-id="7024"></path></svg>
                    `;
                    this.appendChild(lineBreakButton);
                    lineBreakButton.addEventListener("click", (e) => {
                        e.stopPropagation();
                        if (this.container.classList.contains("hrs-select-option-line-break")) {
                            this.container.classList.remove("hrs-select-option-line-break");
                            lineBreakButton.classList.remove("hrs-select-line-break-button-expend");
                        } else {
                            this.container.classList.add("hrs-select-option-line-break");
                            lineBreakButton.classList.add("hrs-select-line-break-button-expend");
                        }
                    });
                }
            }
            if (this.#property.frontChecked) {
                this.#property.pickerData.sort((a, b) => {
                    if ((this.#property.value ?? []).includes(a.value)) return -1;
                    if (!(this.#property.value ?? []).includes(b.value)) return 1;
                    return 0;
                });
            }
            let checkBoxName = Math.random().toString(36).substring(2);
            for (let i = 0; i < this.#property.pickerData.length; i++) {
                const item = this.#property.pickerData[i];
                if (this.#property.disabledShowChecked) {
                    if (this.#property.disabled) {
                        if (!(this.#property.value ?? []).includes(item.value)) {
                            continue;
                        }
                    }
                };
                let cell = document.createElement('label');
                cell.classList.add("weui-cell");
                cell.classList.add("weui-cell_active");
                cell.classList.add("weui-check__label");
                if (this.#property.disabled) {
                    cell.classList.add("weui-cell_disabled");
                }
                let cellInput;
                if (this.#property.multiple) {
                    const cellHd = document.createElement('div');
                    cellHd.classList.add("weui-cell__hd");
                    cell.appendChild(cellHd);
                    cellInput = document.createElement('input');
                    cellInput.classList.add("weui-check");
                    cellInput.setAttribute("data-value", item.value);
                    cellInput.type = "checkbox";
                    cellInput.name = checkBoxName;
                    cellInput.value = item.value;
                    if (this.#property.disabled) {
                        cellInput.disabled = true;
                    }
                    if ((this.#property.value ?? []).includes(item.value)) {
                        cellInput.checked = true;
                    }
                    cellHd.appendChild(cellInput);
                    const cellIcon = document.createElement('i');
                    cellIcon.classList.add("weui-icon-checked");
                    cellHd.appendChild(cellIcon);
                    const cellBd = document.createElement('div');
                    cellBd.classList.add("weui-cell__bd");
                    cell.appendChild(cellBd);
                    const cellP = document.createElement('p');
                    cellP.textContent = item.label;
                    cellBd.appendChild(cellP);
                } else {
                    const cellBd = document.createElement('div');
                    cellBd.classList.add("weui-cell__bd");
                    cell.appendChild(cellBd);
                    const cellP = document.createElement('p');
                    cellP.textContent = item.label;
                    cellBd.appendChild(cellP);
                    const cellFt = document.createElement('div');
                    cellFt.classList.add("weui-cell__ft");
                    cell.appendChild(cellFt);
                    cellInput = document.createElement('input');
                    cellInput.classList.add("weui-check");
                    cellInput.setAttribute("data-value", item.value);
                    cellInput.type = "radio";
                    cellInput.name = checkBoxName;
                    if (this.#property.disabled) {
                        cellInput.disabled = true;
                    }
                    if (this.#property.value == item.value) {
                        cellInput.checked = true;
                    }
                    cellFt.appendChild(cellInput);
                    const cellIcon = document.createElement('span');
                    cellIcon.classList.add("weui-icon-checked");
                    cellFt.appendChild(cellIcon);
                }
                cellInput.addEventListener("change", (e) => {
                    e.stopPropagation();
                    let checkedValues;
                    let checkedText;
                    if (_this.#property.multiple) {
                        checkedValues = [...this.container.querySelectorAll("input:checked")].map(m => m.getAttribute("data-value"));
                        const findOption = _this.#property.options.filter(m => checkedValues.includes(m.resource_detail_id));
                        if (findOption) {
                            checkedText = [];
                            findOption.forEach(m => {
                                checkedText.push(m.detail_name);
                            })
                        }
                    } else {
                        checkedValues = cellInput.checked ? item.value : "";
                        const findOption = _this.#property.options.find(m => m.resource_detail_id === checkedValues);
                        if (findOption) {
                            checkedText = findOption.detail_name;
                        }
                    }
                    _this.#property.value = checkedValues;
                    _this.#property.text = checkedText;
                    _this.change();
                });
                this.container.appendChild(cell);
            };
            this.appendChild(this.container);
            if (this.#property.dataOptionVertical) {
            } else {
                if (this.#property.scrollAdsorption) {
                    this.container.style.scrollSnapType = "x mandatory";
                    Array.from(this.container.children).forEach(child => {
                        child.style.scrollSnapAlign = "start";
                        child.style.scrollSnapStop = "always";
                        child.style.flexShrink = "0";
                    });
                }
                this.container.addEventListener('touchend', (e) => {
                    e.stopPropagation();
                })
            }
        } else {
            this.input = document.createElement('div');
            this.input.classList.add("weui-input");
            if (this.#property.value) {
                this.input.textContent = this.#property.text;
            }
            if (this.#property.placeholder) {
                this.input.placeholder = this.#property.placeholder;
            }
            if (this.#property.disabled) {
                this.input.disabled = true;
            }
            if (this.#property.required) {
                this.input.required = true;
            }
            this.input.addEventListener("mousedown", (e) => {
                e.stopPropagation();
                e.preventDefault();
                _this.#ShowPicker();
            });
            this.input.addEventListener("keydown", (e) => {
                e.stopPropagation();
                e.preventDefault();
            });
            this.input.addEventListener("focus", (e) => {
                e.stopPropagation();
                e.preventDefault();
                this.input.blur();
            });
            this.appendChild(this.input);
        }
    }
    #ShowPicker() {
        const _this = this;
        if (this.#property.disabled || _this.#property.pickerData.length === 0) {
            return;
        }
        const allowSearch = this.getAttribute("data-issearch") === "true";
        if (allowSearch === true) {
            const $container = $(`
            <div class="">
                <div class="weui-mask weui-animate-fade-in"></div>
                <div class="weui-half-screen-dialog weui-picker weui-animate-slide-up" role="dialog" aria-modal="true"
                    tabindex="-1">
                    <div class="weui-half-screen-dialog__hd">
                        <div class="weui-half-screen-dialog__hd__side"> <button class="weui-btn_icon weui-wa-hotarea">关闭<i
                                    class="weui-icon-close-thin"></i></button></div>
                        <div class="weui-half-screen-dialog__hd__main"> <strong class="weui-half-screen-dialog__title">
                                <div class="weui-packer__search">
                                    <input type="text" placeholder="请输入搜索内容" class="weui-picker__input">
                                    <div class="weui-picker__input-close">
                                        <svg xmlns="http://www.w3.org/2000/svg" xmlns:="" xlink="http://www.w3.org/1999/xlink"
                                            t="1748332221701" class="icon" viewBox="0 0 1024 1024" version="1.1" p-id="25736"
                                            width="20" height="20">
                                            <path
                                                d="M512 0C229.26222222 0 0 229.26222222 0 512s229.26222222 512 512 512 512-229.26222222 512-512S794.73777778 0 512 0z m0 921.6c-226.19022222 0-409.6-183.40977778-409.6-409.6s183.40977778-409.6 409.6-409.6 409.6 183.40977778 409.6 409.6-183.40977778 409.6-409.6 409.6z"
                                                fill="currentColor" p-id="25737"></path>
                                            <path
                                                d="M692.3 331.7c-17.5-17.5-46.1-17.5-63.6 0L512 448.4 395.3 331.7c-17.5-17.5-46.1-17.5-63.6 0s-17.5 46.1 0 63.6L448.4 512 331.7 628.7c-17.5 17.5-17.5 46.1 0 63.6s46.1 17.5 63.6 0L512 575.6l116.7 116.7c17.5 17.5 46.1 17.5 63.6 0s17.5-46.1 0-63.6L575.6 512l116.7-116.7c17.5-17.5 17.5-46.1 0-63.6z"
                                                fill="currentColor" p-id="25738"></path>
                                        </svg>
                                    </div>
                                </div>
                            </strong><span class="weui-half-screen-dialog__subtitle"></span>
                        </div>
                    </div>
                    <div class="weui-half-screen-dialog__bd">
                        <div class="weui-picker__bd" style="height: 280px;">
                            <div class="weui-picker__group" role="listbox" tabindex="0">
                                <div class="weui-picker__mask"></div>
                                <div class="weui-picker__indicator"></div>
                                <div class="weui-picker__content" style="transform: translate3d(0px, 112px, 0px);"></div>
                                <div class="weui-picker__empty">暂无匹配项</div>
                            </div>
                        </div>
                    </div>
                    <div class="weui-half-screen-dialog__ft">
                        <div class="weui-hidden_abs" id="weui-picker-aria-content"></div>
                        <a href="javascript:;" class="weui-btn weui-btn_primary weui-picker__btn" id="weui-picker-confirm" data-action="select"
                            role="button">确定</a>
                    </div>
                </div>
            </div>`);
            const container = $container[0];
            container.querySelector('.weui-mask').addEventListener('click', close);
            container.querySelector('.weui-btn_icon,.weui-wa-hotarea').addEventListener('click', close);
            function close() {
                container.querySelector('.weui-mask').removeEventListener('click', close);
                container.querySelector('.weui-btn_icon,.weui-wa-hotarea').removeEventListener('click', close);
                container.remove();
            }
            const pickerGroup = container.querySelector('.weui-picker__group');
            const picker = HrsMobileSelect.createSelftWeuiPicker(pickerGroup, {
                itemHeight: 56,
                visibleCount: 5,
                defaultIndex: 0,
                data: this.#property.pickerData
            });
            const oldValue = _this.#property.value;
            if (oldValue)
                picker.setValue(oldValue);
            const input = container.querySelector('.weui-picker__input');
            const filterData = () => {
                const val = input.value.trim();
                picker.filter(val);
            }
            input.addEventListener('input', filterData);
            container.querySelector('.weui-picker__input-close').addEventListener('click', () => {
                input.value = "";
                filterData();
            });
            container.querySelector('a').addEventListener('click', () => {
                const val = picker.getValue();
                const lable = picker.getLabel();
                _this.#property.value = val;
                _this.#property.text = lable;
                _this.input.textContent = lable;
                _this.change();
                picker.destroy();
                close();
            })
            document.body.appendChild(container);
        } else {
            weui.picker(this.#property.pickerData, {
                id: Math.random().toString(36).substring(2),//随机id，让每次生成的picker都不一样，从而达到更新值的目录
                defaultValue: [_this.#property.value],
                onConfirm: (values) => {
                    _this.#property.value = values[0].value;
                    _this.#property.text = values[0].label;
                    _this.input.textContent = values[0].label;
                    _this.change();
                }
            });
        }
    }
    static createSelftWeuiPicker(groupEl, options) {
        const contentEl = groupEl.querySelector('.weui-picker__content');
        const indicatorEl = groupEl.querySelector('.weui-picker__indicator');
        const emptyEl = groupEl.querySelector('.weui-picker__empty');
        if (!contentEl) {
            throw new Error('缺少 .weui-picker__content 容器');
        }
        const opts = Object.assign({
            data: [],
            itemHeight: 56,
            visibleCount: 5,
            defaultIndex: 0,
            friction: 0.94,
            outFriction: 0.72,
            damping: 0.30,
            snapDuration: 160,
            momentumLimit: 0.10,
            onChange: null
        }, options || {});
        const groupHeight = groupEl.clientHeight || (opts.itemHeight * opts.visibleCount);
        const baseOffset = (groupHeight - opts.itemHeight) / 2; // 280 => 112
        const state = {
            y: 0,
            startY: 0,
            startTranslate: 0,
            velocity: 0,
            lastMoveY: 0,
            lastMoveTime: 0,
            selectedIndex: 0,
            isDragging: false,
            isAnimating: false,
            rafId: 0
        };
        let rawData = Array.isArray(opts.data) ? opts.data.slice() : [];
        let currentData = rawData.slice();
        let items = [];
        let maxY = baseOffset;
        let minY = baseOffset;
        if (indicatorEl) {
            indicatorEl.style.top = baseOffset + 'px';
            indicatorEl.style.height = opts.itemHeight + 'px';
        }
        function clamp(num, min, max) {
            return Math.max(min, Math.min(max, num));
        }
        function normalizeItem(item) {
            if (typeof item === 'object' && item !== null) {
                return {
                    label: item.label ?? item.value ?? '',
                    value: item.value ?? item.label ?? ''
                };
            }
            return {
                label: item,
                value: item
            };
        }
        function getYByIndex(index) {
            return baseOffset - index * opts.itemHeight;
        }
        function getIndexByY(y) {
            return clamp(
                Math.round((baseOffset - y) / opts.itemHeight),
                0,
                Math.max(items.length - 1, 0)
            );
        }
        function updateSelected() {
            const index = getIndexByY(state.y);
            if (index !== state.selectedIndex) {
                state.selectedIndex = index;
                if (typeof opts.onChange === 'function' && items[index]) {
                    opts.onChange(items[index].__value, index, items[index]);
                }
            }
            for (let i = 0; i < items.length; i++) {
                const el = items[i];
                const d = Math.abs(i - index);
                el.style.opacity = d === 0 ? '1' : d === 1 ? '0.68' : d === 2 ? '0.38' : '0.2';
                el.style.transform = `scale(${d === 0 ? 1 : d === 1 ? 0.96 : 0.92})`;
            }
        }
        function setTransform(y) {
            state.y = y;
            contentEl.style.transform = `translate3d(0, ${y}px, 0)`;
            updateSelected();
        }
        function applyDamping(y) {
            if (y > maxY) return maxY + (y - maxY) * opts.damping;
            if (y < minY) return minY + (y - minY) * opts.damping;
            return y;
        }
        function stopAnimation() {
            state.isAnimating = false;
            if (state.rafId) {
                cancelAnimationFrame(state.rafId);
                state.rafId = 0;
            }
        }
        function animateTo(targetY, duration) {
            stopAnimation();
            state.isAnimating = true;
            const startY = state.y;
            const startTime = performance.now();
            const total = duration || opts.snapDuration;
            function easeOutCubic(t) {
                return 1 - Math.pow(1 - t, 3);
            }
            function step(now) {
                if (!state.isAnimating) return;
                const p = Math.min((now - startTime) / total, 1);
                const next = startY + (targetY - startY) * easeOutCubic(p);
                setTransform(next);
                if (p < 1) {
                    state.rafId = requestAnimationFrame(step);
                } else {
                    state.isAnimating = false;
                    setTransform(targetY);
                }
            }
            state.rafId = requestAnimationFrame(step);
        }
        function snapToNearest() {
            if (!items.length) return;
            const index = getIndexByY(state.y);
            animateTo(getYByIndex(index), opts.snapDuration);
        }
        function startMomentum(initialVelocity) {
            stopAnimation();
            state.isAnimating = true;
            let v = initialVelocity * 16;
            let last = performance.now();
            function step(now) {
                if (!state.isAnimating) return;
                const dt = now - last;
                last = now;
                const nextY = state.y + v * (dt / 16);
                if (nextY > maxY || nextY < minY) {
                    v *= opts.outFriction;
                } else {
                    v *= opts.friction;
                }
                setTransform(nextY);
                if (Math.abs(v) < 0.18) {
                    state.isAnimating = false;
                    snapToNearest();
                    return;
                }
                state.rafId = requestAnimationFrame(step);
            }
            state.rafId = requestAnimationFrame(step);
        }
        function getPoint(e) {
            if (e.touches && e.touches[0]) return e.touches[0];
            if (e.changedTouches && e.changedTouches[0]) return e.changedTouches[0];
            if (typeof e.clientY === 'number') return e;
            return null;
        }
        function onStart(e) {
            if (!items.length) return;
            const p = getPoint(e);
            if (!p) return;
            stopAnimation();
            state.isDragging = true;
            state.startY = p.clientY;
            state.startTranslate = state.y;
            state.lastMoveY = p.clientY;
            state.lastMoveTime = performance.now();
            state.velocity = 0;
        }
        function onMove(e) {
            if (!state.isDragging || !items.length) return;
            const p = getPoint(e);
            if (!p) return;
            e.preventDefault();
            const deltaY = p.clientY - state.startY;
            const nextY = applyDamping(state.startTranslate + deltaY);
            setTransform(nextY);
            const now = performance.now();
            const dy = p.clientY - state.lastMoveY;
            const dt = now - state.lastMoveTime || 1;
            state.velocity = dy / dt;
            state.lastMoveY = p.clientY;
            state.lastMoveTime = now;
        }
        function onEnd() {
            if (!state.isDragging || !items.length) return;
            state.isDragging = false;
            if (state.y > maxY || state.y < minY) {
                snapToNearest();
                return;
            }
            if (Math.abs(state.velocity) < opts.momentumLimit) {
                snapToNearest();
            } else {
                startMomentum(state.velocity);
            }
        }
        function showEmpty(show) {
            if (!emptyEl) return;
            emptyEl.classList.toggle('is-show', !!show);
        }
        function bind() {
            groupEl.addEventListener('touchstart', onStart, { passive: false });
            groupEl.addEventListener('touchmove', onMove, { passive: false });
            groupEl.addEventListener('touchend', onEnd, { passive: false });
            groupEl.addEventListener('touchcancel', onEnd, { passive: false });
            groupEl.addEventListener('mousedown', onStart);
            window.addEventListener('mousemove', onMove);
            window.addEventListener('mouseup', onEnd);
        }
        function unbind() {
            groupEl.removeEventListener('touchstart', onStart);
            groupEl.removeEventListener('touchmove', onMove);
            groupEl.removeEventListener('touchend', onEnd);
            groupEl.removeEventListener('touchcancel', onEnd);
            groupEl.removeEventListener('mousedown', onStart);
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onEnd);
        }
        function render(data, defaultIndex) {
            stopAnimation();
            contentEl.innerHTML = '';
            currentData = Array.isArray(data) ? data.slice() : [];
            const normalized = currentData.map(normalizeItem);
            if (!normalized.length) {
                items = [];
                maxY = baseOffset;
                minY = baseOffset;
                state.selectedIndex = 0;
                setTransform(baseOffset);
                showEmpty(true);
                return;
            }
            showEmpty(false);
            const frag = document.createDocumentFragment();
            items = normalized.map((item, index) => {
                const div = document.createElement('div');
                div.className = 'weui-picker__item';
                div.setAttribute('role', 'option');
                div.textContent = item.label;
                div.__value = item.value;
                div.__label = item.label;
                div.__index = index;
                frag.appendChild(div);
                return div;
            });
            contentEl.appendChild(frag);
            maxY = getYByIndex(0);
            minY = getYByIndex(Math.max(items.length - 1, 0));
            const startIndex = clamp(defaultIndex || 0, 0, Math.max(items.length - 1, 0));
            state.selectedIndex = startIndex;
            setTransform(getYByIndex(startIndex));
        }
        function setIndex(index, animate) {
            if (!items.length) return;
            const safeIndex = clamp(index, 0, Math.max(items.length - 1, 0));
            const y = getYByIndex(safeIndex);
            if (animate === false) {
                stopAnimation();
                setTransform(y);
            } else {
                animateTo(y, opts.snapDuration);
            }
        }
        function setValue(value, animate) {
            const index = items.findIndex(item => item.__value === value);
            if (index > -1) {
                setIndex(index, animate);
            }
        }
        function getValue() {
            const item = items[getIndexByY(state.y)];
            return item ? item.__value : undefined;
        }
        function getLabel() {
            const item = items[getIndexByY(state.y)];
            return item ? item.__label : undefined;
        }
        function getIndex() {
            return items.length ? getIndexByY(state.y) : -1;
        }
        function getCurrentData() {
            return currentData.slice();
        }
        function filter(keyword) {
            const q = String(keyword || '').trim().toLowerCase();
            const currentValue = getValue();
            const nextData = !q
                ? rawData.slice()
                : rawData.filter(item => {
                    const normalized = normalizeItem(item);
                    return String(normalized.label).toLowerCase().includes(q)
                });
            const normalizedList = nextData.map(normalizeItem);
            const keepIndex = normalizedList.findIndex(item => item.value === currentValue);
            render(nextData, keepIndex > -1 ? keepIndex : 0);
        }
        function setData(data, defaultIndex) {
            rawData = Array.isArray(data) ? data.slice() : [];
            render(rawData, defaultIndex || 0);
        }
        bind();
        render(rawData, opts.defaultIndex);
        return {
            render,
            filter,
            setData,
            setIndex,
            setValue,
            getValue,
            getIndex,
            getCurrentData,
            getLabel,
            destroy() {
                stopAnimation();
                unbind();
            }
        };
    }
    static { customElements.define('hrs-mobile-select', HrsMobileSelect); }
}
class HrsMobileTemperatureNumber extends HrsMobileBase {
    constructor() {
        super();
    }
    #property = {
        value: null,
        min: 35,
        max: 42,
        required: false,
        disabled: false
    }
    #isLoaded = false;
    #picker = null;
    connectedCallback() {
        this.#isLoaded = true;
        this.#Render();
    }
    disconnectedCallback() {
    }
    adoptedCallback() {
    }
    static get observedAttributes() {
        return ["value", "disabled", "max", "min", "required", "data-unique"];
    }
    #Render() {
        const wrapper = document.createElement("div");
        wrapper.className = "weui-cell weui-cell_select weui-cell_select-after";
        const cellBd = document.createElement("div");
        cellBd.className = "weui-cell__bd";
        this.DisplayInput = document.createElement("input");
        this.DisplayInput.className = "weui-input";
        this.DisplayInput.type = "text";
        this.DisplayInput.readOnly = true;
        this.DisplayInput.placeholder = "请选择体温";
        cellBd.appendChild(this.DisplayInput);
        wrapper.appendChild(cellBd);
        this.Input = document.createElement("input");
        this.Input.type = "hidden";
        wrapper.appendChild(this.Input);
        this.Container = wrapper;
        this.DisplayInput.addEventListener("mousedown", () => {
            if (!this.#property.disabled) {
                this.#showPicker();
            }
        });
        for (let i = 0; i < this.attributes.length; i++) {
            let attr = this.attributes[i];
            this.#SetAttribute(attr.name, attr.value);
        }
        if (this.#property.value) {
            this.DisplayInput.value = (this.#property.value).toFixed(1) + '℃';
            this.Input.value = this.#property.value;
        }
        this.append(this.Container);
    }
    #showPicker() {
        if (this.#property.disabled) return;
        const min = Math.floor(this.#property.min);
        const max = Math.floor(this.#property.max);
        let currentInt = Math.floor(this.#property.min);
        let currentDec = 0;
        if (this.#property.value !== null) {
            const val = parseFloat(this.#property.value);
            if (!isNaN(val)) {
                currentInt = Math.floor(val);
                currentDec = Math.round((val - currentInt) * 10);
            }
        }
        let integerButtons = '';
        for (let i = min; i <= max; i++) {
            const selected = (i === currentInt) ? 'selected' : '';
            integerButtons += `<button class="weui-grid temp-btn ${selected}" data-value="${i}">${i}</button>`;
        }
        let decimalButtons = '';
        for (let i = 0; i <= 9; i++) {
            const selected = (i === currentDec) ? 'selected' : '';
            decimalButtons += `<button class="weui-grid temp-btn ${selected}" data-value="${i}">.${i}</button>`;
        }
        const dialogHtml = `
            <div class="weui-half-screen-dialog" style="display: block;">
                <div class="weui-half-screen-dialog__hd">
                    <div class="weui-half-screen-dialog__hd__side">
                        <button class="weui-icon-btn temp-close-btn">
                            <i class="weui-icon-close-thin"></i>
                        </button>
                    </div>
                    <div class="weui-half-screen-dialog__hd__main">
                        <strong class="weui-half-screen-dialog__title">请选择</strong>
                    </div>
                    <div class="weui-half-screen-dialog__hd__side"></div>
                </div>
                <div class="weui-half-screen-dialog__bd">
                    <div class="temp-picker-container">
                        <div class="temp-row">
                            ${integerButtons}
                        </div>
                        <div class="temp-row">
                            ${decimalButtons}
                        </div>
                    </div>
                </div>
                <div class="weui-half-screen-dialog__ft">
                    <button class="weui-btn weui-btn_primary temp-confirm-btn">确定</button>
                </div>
            </div>
            <div class="weui-mask" style="display: block;"></div>
        `;
        const container = document.createElement('div');
        container.className = 'temp-picker-wrapper';
        container.innerHTML = dialogHtml;
        document.body.appendChild(container);
        let selectedInt = currentInt;
        let selectedDec = currentDec;
        const intBtns = container.querySelectorAll('.temp-row:first-child .temp-btn');
        const decBtns = container.querySelectorAll('.temp-row:last-child .temp-btn');
        const updateDecimalButtons = () => {
            if (selectedInt === max) {
                selectedDec = 0;
                decBtns.forEach(b => {
                    const dv = parseInt(b.dataset.value);
                    if (dv !== 0) {
                        b.classList.remove('selected');
                        b.classList.add('disabled');
                        b.disabled = true;
                    } else {
                        b.classList.add('selected');
                        b.classList.remove('disabled');
                        b.disabled = false;
                    }
                });
            } else {
                decBtns.forEach(b => {
                    b.classList.remove('disabled');
                    b.disabled = false;
                });
                decBtns.forEach(b => b.classList.remove('selected'));
                const sel = Array.from(decBtns).find(b => parseInt(b.dataset.value) === selectedDec);
                if (sel) sel.classList.add('selected');
            }
        };
        intBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                intBtns.forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                selectedInt = parseInt(btn.dataset.value);
                updateDecimalButtons();
            });
        });
        decBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                if (btn.disabled) return;
                decBtns.forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                selectedDec = parseInt(btn.dataset.value);
            });
        });
        updateDecimalButtons();
        container.querySelector('.temp-confirm-btn').addEventListener('click', () => {
            const finalValue = selectedInt + (selectedDec / 10);
            this.#property.value = finalValue;
            this.#updateDisplay();
            this.change();
            container.remove();
        });
        container.querySelector('.temp-close-btn').addEventListener('click', () => {
            container.remove();
        });
        container.querySelector('.weui-mask').addEventListener('click', () => {
            container.remove();
        });
        this.#picker = container;
    }
    #updateDisplay() {
        if (!this.#isLoaded) return;
        if (this.#property.value !== null) {
            const val = parseFloat(this.#property.value);
            if (!isNaN(val)) {
                this.DisplayInput.value = val.toFixed(1) + '℃';
                this.Input.value = val;
                if (this.#property.required) {
                    this.Input.required = false;
                }
            } else {
                this.DisplayInput.value = '';
                this.Input.value = '';
                if (this.#property.required) {
                    this.Input.required = true;
                }
            }
        } else {
            this.DisplayInput.value = '';
            this.Input.value = '';
            if (this.#property.required) {
                this.Input.required = true;
            }
        }
    }
    get value() {
        return this.#property.value;
    }
    set value(val) {
        if (val === null || val === undefined || val === "") {
            this.#property.value = null;
            this.#updateDisplay();
            this.valueChange();
            return;
        }
        const numVal = parseFloat(val);
        if (isNaN(numVal)) return;
        if (this.#property.value === numVal) return;
        this.#value(numVal);
        this.valueChange();
    }
    #value(val) {
        if (val === null || val === undefined || val === "") {
            this.#property.value = null;
            this.#updateDisplay();
            return;
        }
        const numVal = parseFloat(val);
        if (isNaN(numVal)) return;
        const clampedValue = Math.max(
            this.#property.min,
            Math.min(this.#property.max, numVal)
        );
        this.#property.value = Math.round(clampedValue * 10) / 10;
        this.#updateDisplay();
    }
    get min() {
        return this.#property.min;
    }
    set min(val) {
        const numVal = parseFloat(val);
        if (isNaN(numVal)) return;
        this.setAttribute("min", val);
    }
    #min(val) {
        const numVal = parseFloat(val);
        if (isNaN(numVal)) return;
        this.#property.min = numVal;
        if (this.#property.value !== null && this.#property.value < numVal) {
            this.#property.value = numVal;
            this.#updateDisplay();
        }
    }
    get max() {
        return this.#property.max;
    }
    set max(val) {
        const numVal = parseFloat(val);
        if (isNaN(numVal)) return;
        this.setAttribute("max", val);
    }
    #max(val) {
        const numVal = parseFloat(val);
        if (isNaN(numVal)) return;
        this.#property.max = numVal;
        if (this.#property.value !== null && this.#property.value > numVal) {
            this.#property.value = numVal;
            this.#updateDisplay();
        }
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
        if (!this.#isLoaded) return;
        if (this.#property.disabled) {
            this.DisplayInput.disabled = true;
            this.Input.disabled = true;
            this.Container.classList.add('weui-cell_disabled');
        } else {
            this.DisplayInput.disabled = false;
            this.Input.disabled = false;
            this.Container.classList.remove('weui-cell_disabled');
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
        if (!this.#isLoaded) return;
        this.#updateDisplay();
    }
    focus() {
        this.DisplayInput.focus();
    }
    blur() {
        this.DisplayInput.blur();
    }
    CheckValue() {
        if (this.#property.disabled) return true;
        if (this.#property.required && !this.#property.value) {//如果设置了必填，且值为空，则校验失败
            weui.topTips(`请填写体温数字`);
            return false;
        }
        return true;
    }
    #SetAttribute(name, newValue) {
        switch (name) {
            case "disabled": {
                this.#disabled(newValue);
                break;
            }
            case "value": {
                this.#value(newValue);
                break;
            }
            case "max": {
                this.#max(newValue);
                break;
            }
            case "min": {
                this.#min(newValue);
                break;
            }
            case "required": {
                this.#required(newValue);
                break;
            }
        }
    }
    attributeChangedCallback(name, oldValue, newValue) {
        this.#SetAttribute(name, newValue);
    }
    static {
        customElements.define('hrs-mobile-temperaturenumber', HrsMobileTemperatureNumber);
    }
}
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
    connectedCallback() {
        this.#Render();
        this.#isRendered = true;
    }
    disconnectedCallback() {
        this.#isRendered = false;
    }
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
    connectedCallback() {
        this.#Render();
        this.#isRendered = true;
    }
    disconnectedCallback() {
        this.#isRendered = false;
    }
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
