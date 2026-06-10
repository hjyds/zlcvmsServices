//=====================================
//创 建 人：吴瑞强
//创建时间：2025-12-26
//功能说明：体温数字
//=====================================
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

    /**
     * 元素被插入DOM时的处理
     */
    connectedCallback() {
        this.#isLoaded = true;
        this.#Render();
    }

    /**
     * 元素被移除DOM时的处理
     */
    disconnectedCallback() {
    }

    /**
     * 元素被移动到新文档时的处理
     */
    adoptedCallback() {
    }

    //允许监测变化的属性列表
    static get observedAttributes() {
        return ["value", "disabled", "max", "min", "required", "data-unique"];
    }

    #Render() {
        // 创建容器
        const wrapper = document.createElement("div");
        wrapper.className = "weui-cell weui-cell_select weui-cell_select-after";

        // 创建显示区域
        const cellBd = document.createElement("div");
        cellBd.className = "weui-cell__bd";

        // 创建显示input
        this.DisplayInput = document.createElement("input");
        this.DisplayInput.className = "weui-input";
        this.DisplayInput.type = "text";
        this.DisplayInput.readOnly = true;
        this.DisplayInput.placeholder = "请选择体温";

        cellBd.appendChild(this.DisplayInput);
        wrapper.appendChild(cellBd);

        // 创建隐藏的input用于表单验证
        this.Input = document.createElement("input");
        this.Input.type = "hidden";
        wrapper.appendChild(this.Input);

        this.Container = wrapper;

        // 绑定点击事件
        this.DisplayInput.addEventListener("mousedown", () => {
            if (!this.#property.disabled) {
                this.#showPicker();
            }
        });

        // 初始化属性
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

    /**
     * 显示picker
     */
    #showPicker() {
        if (this.#property.disabled) return;

        const min = Math.floor(this.#property.min);
        const max = Math.floor(this.#property.max);

        // 解析当前值
        let currentInt = Math.floor(this.#property.min);
        let currentDec = 0;
        if (this.#property.value !== null) {
            const val = parseFloat(this.#property.value);
            if (!isNaN(val)) {
                currentInt = Math.floor(val);
                currentDec = Math.round((val - currentInt) * 10);
            }
        }

        // 创建选择器HTML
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

        // 创建容器并添加到body
        const container = document.createElement('div');
        container.className = 'temp-picker-wrapper';
        container.innerHTML = dialogHtml;
        document.body.appendChild(container);

        let selectedInt = currentInt;
        let selectedDec = currentDec;

        const intBtns = container.querySelectorAll('.temp-row:first-child .temp-btn');
        const decBtns = container.querySelectorAll('.temp-row:last-child .temp-btn');

        // helper: enable/disable decimal buttons based on selectedInt
        const updateDecimalButtons = () => {
            // 当选中最大整数时，强制小数为0，并禁用其它小数按钮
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
                // 保证当前的小数按钮被选中
                decBtns.forEach(b => b.classList.remove('selected'));
                const sel = Array.from(decBtns).find(b => parseInt(b.dataset.value) === selectedDec);
                if (sel) sel.classList.add('selected');
            }
        };

        // 绑定整数按钮事件
        intBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                intBtns.forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                selectedInt = parseInt(btn.dataset.value);
                // 更新小数按钮状态
                updateDecimalButtons();
            });
        });

        // 绑定小数按钮事件
        decBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // 忽略被禁用的按钮
                if (btn.disabled) return;
                decBtns.forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                selectedDec = parseInt(btn.dataset.value);
            });
        });

        // 初始更新小数按钮（如果当前整数已是最大值则会强制小数为0）
        updateDecimalButtons();

        // 绑定确定按钮事件
        container.querySelector('.temp-confirm-btn').addEventListener('click', () => {
            const finalValue = selectedInt + (selectedDec / 10);
            this.#property.value = finalValue;
            this.#updateDisplay();
            this.change();
            container.remove();
        });

        // 绑定关闭按钮事件
        container.querySelector('.temp-close-btn').addEventListener('click', () => {
            container.remove();
        });

        // 绑定遮罩关闭事件
        container.querySelector('.weui-mask').addEventListener('click', () => {
            container.remove();
        });

        this.#picker = container;
    }

    /**
     * 更新显示
     */
    #updateDisplay() {
        if (!this.#isLoaded) return;

        if (this.#property.value !== null) {
            const val = parseFloat(this.#property.value);
            if (!isNaN(val)) {
                this.DisplayInput.value = val.toFixed(1) + '℃';
                this.Input.value = val;

                // 更新必填验证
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

        // 限制在min和max范围内，保留一位小数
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

        // 确保value不小于min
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

        // 确保value不大于max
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

    /**
     * 属性变化时的处理
     */
    attributeChangedCallback(name, oldValue, newValue) {
        this.#SetAttribute(name, newValue);
    }

    static {
        customElements.define('hrs-mobile-temperaturenumber', HrsMobileTemperatureNumber);
    }
}


