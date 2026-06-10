//=====================================
//创 建 人：CQS
//创建时间：2025-12-26 11:17:06
//功能说明：下拉单选
//=====================================
class HrsMobileSelect extends HrsMobileBase {
    constructor() {
        super();
    }

    #isRendered = false;
    #property = {
        pickerData: []
    };

    /**
     * 输入值
     */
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

    /**
     * 选项文本
     */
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

    /**
     * 是否禁用
     */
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

    /**
     * 必填
     */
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

    /**
     * 输入提示信息
     */
    set placeholder(value) {
        this.setAttribute("placeholder", value);
    }
    get placeholder() {
        return this.#property.placeholder;
    }

    /**
     * 是否平铺显示
     */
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

    /**
     * 是否垂直显示选项
     */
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

    /**
     * 是否在禁用状态下显示已选项
     */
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

    /**
     * 是否将选中项靠前显示
     */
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

    /**
     * 是否支持多选
     */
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

    /**
     * 是否显示选项手动换行按钮
     */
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

    /**
     * 设置选项值
     * @param {*} value 选项数据，格式为[{text:"选项1",value:"1"},{text:"选项2",value:"2"}]
     */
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
            //通过值去查找对应的文本
            const findOption = this.#property.pickerData.find(m => m.value === this.#property.value);
            if (findOption) {
                this.#property.text = findOption.label;
            }
            if (!this.#property.optionVertical) this.input.textContent = this.#property.text;
        }
    }

    /**
     * 获取选中项
     * @returns 选中项数组或对象
     */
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

    /**
     * 获取所有选项
     * @returns 选项数组
     */
    GetAllItems() {
        return this.#property.options;
    }

    /**
     * 校验输入值是否有效
     * @returns {boolean} 是否有效
     */
    CheckValue() {
        //如果是只读，则不进行校验，直接返回true
        //如果设置了必填，且值为空，则校验失败
        //如果值不为空，且设置了正则表达式，则校验正则表达式
        //如果没有设置必填，且值为空，则校验通过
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

    /**
     * 元素被移动到新文档时的处理
     */
    adoptedCallback() {
    }

    //允许监测变化的属性列表
    static get observedAttributes() {
        return ["value", "text", "options", "disabled", "required", "placeholder", "option-vertical", "data-option-vertical", "data-disabled-show-checked", "data-front-checked", "multiple", "data-option-text-list", "data-option-code-list", "data-scroll-adsorption", "data-line-break-button"];
    }

    /**
     * 属性变化时的处理
     */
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
                    //通过值去查找对应的文本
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

    /**
     * 渲染元素
     */
    #Render() {
        const _this = this;
        this.innerHTML = "";
        if (this.#property.optionVertical) {    //平铺显示，如果没有设置dataOptionVertical，则表示横向平铺
            //平铺多选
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

                //手动换行按钮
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

            //选中项靠前
            if (this.#property.frontChecked) {
                this.#property.pickerData.sort((a, b) => {
                    if ((this.#property.value ?? []).includes(a.value)) return -1;
                    if (!(this.#property.value ?? []).includes(b.value)) return 1;
                    return 0;
                });
            }

            //添加选项
            let checkBoxName = Math.random().toString(36).substring(2);
            for (let i = 0; i < this.#property.pickerData.length; i++) {
                const item = this.#property.pickerData[i];

                //如果禁用显示已选项，且当前项不是已选项，则跳过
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
                    //#region 多选图标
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
                    //#endregion

                    //#region 多选文本
                    const cellBd = document.createElement('div');
                    cellBd.classList.add("weui-cell__bd");
                    cell.appendChild(cellBd);

                    const cellP = document.createElement('p');
                    cellP.textContent = item.label;
                    cellBd.appendChild(cellP);
                    //#endregion
                } else {
                    //#region 单选文本
                    const cellBd = document.createElement('div');
                    cellBd.classList.add("weui-cell__bd");
                    cell.appendChild(cellBd);

                    const cellP = document.createElement('p');
                    cellP.textContent = item.label;
                    cellBd.appendChild(cellP);
                    //#endregion

                    //#region 单选图标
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
                    //#endregion
                }

                cellInput.addEventListener("change", (e) => {
                    e.stopPropagation();
                    //获取所有勾选的项目的值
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
                //横向平铺滑动时每次只能滑动一个选项
                if (this.#property.scrollAdsorption) {
                    this.container.style.scrollSnapType = "x mandatory";
                    Array.from(this.container.children).forEach(child => {
                        child.style.scrollSnapAlign = "start";
                        child.style.scrollSnapStop = "always";
                        child.style.flexShrink = "0";
                    });
                }
                // 防止滚动穿透
                this.container.addEventListener('touchend', (e) => {
                    e.stopPropagation();
                })
            }
        } else {
            //弹出单选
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
            //触发值改变事件
            this.input.addEventListener("mousedown", (e) => {
                e.stopPropagation();
                e.preventDefault();
                _this.#ShowPicker();
            });
            //禁止输入内容
            this.input.addEventListener("keydown", (e) => {
                e.stopPropagation();
                e.preventDefault();
            });
            //禁止获取焦点
            this.input.addEventListener("focus", (e) => {
                e.stopPropagation();
                e.preventDefault();
                this.input.blur();
            });
            this.appendChild(this.input);
        }
    }

    /**
      * 显示选择器
      */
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
                        //|| String(normalized.value).toLowerCase().includes(q);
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