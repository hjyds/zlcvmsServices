//=====================================
//创 建 人：吴瑞强
//创建时间：2025-12-26
//功能说明：数字范围标签
//=====================================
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
        return ["value", "disabled", "max", "min", "step", "data-precision", "data-unique"];
    }

    #Render() {
        // 创建容器
        const wrapper = document.createElement("div");
        wrapper.className = "weui-slider-box";

        // 创建slider容器
        const sliderBox = document.createElement("div");
        sliderBox.className = "weui-slider";

        // 创建slider内部容器
        const inner = document.createElement("div");
        inner.className = "weui-slider__inner";

        // 创建轨道
        const track = document.createElement("div");
        track.className = "weui-slider__track";
        this.Track = track;

        // 创建滑块
        const handler = document.createElement("div");
        handler.className = "weui-slider__handler";
        this.Handler = handler;

        inner.appendChild(track);
        inner.appendChild(handler);
        sliderBox.appendChild(inner);
        wrapper.appendChild(sliderBox);

        // 创建数值显示区域
        const valueDisplay = document.createElement("div");
        valueDisplay.className = "weui-slider-box__value";
        valueDisplay.textContent = "0";
        this.ValueDisplay = valueDisplay;
        wrapper.appendChild(valueDisplay);

        // 创建隐藏的input用于表单验证
        this.Input = document.createElement("input");
        this.Input.type = "hidden";
        wrapper.appendChild(this.Input);

        this.Container = wrapper;

        // 绑定事件
        this.#bindEvents(sliderBox, inner);

        // 初始化属性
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

            // 根据步长计算最终值
            const step = this.#property.step;
            let steppedValue = Math.round((rawValue - this.#property.min) / step) * step + this.#property.min;

            // 应用精度处理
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

        //// 点击直接定位
        //inner.addEventListener('touchstart', (e) => {
        //    if (this.#property.disabled) return;
        //    updateValue(getPositionX(e));
        //    this.valueChange();
        //});

        // 鼠标事件
        this.Handler.addEventListener('mousedown', handleStart);
        document.addEventListener('mousemove', handleMove);
        document.addEventListener('mouseup', handleEnd);

        // 触摸事件
        this.Handler.addEventListener('touchstart', handleStart, { passive: false });
        document.addEventListener('touchmove', handleMove, { passive: false });
        document.addEventListener('touchend', handleEnd);
        this.Handler.addEventListener('touchend', (e) => {
            if (isDragging) {
                e.stopPropagation();
            }
        })
    }

    /**
     * 获取实际使用的精度值
     */
    #getEffectivePrecision() {
        if (this.#property.precision !== null) {
            return this.#property.precision;
        }

        // 如果未设置精度，根据step自动推断
        const stepStr = this.#property.step.toString();
        const decimalIndex = stepStr.indexOf('.');
        if (decimalIndex === -1) {
            return 0;
        }
        return stepStr.length - decimalIndex - 1;
    }

    /**
     * 应用精度处理
     */
    #applyPrecision(val) {
        const precision = this.#getEffectivePrecision();
        if (precision === 0) {
            return Math.round(val);
        }
        return parseFloat(val.toFixed(precision));
    }

    /**
     * 根据精度格式化数值（仅用于显示）
     */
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

        // 应用精度后的值
        this.Input.value = this.#property.value;

        // 更新数值显示（带精度格式化）
        if (this.ValueDisplay) {
            this.ValueDisplay.textContent = this.#formatValue(this.#property.value);
        }
    }

    get value() {
        // 返回带精度的值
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

        // 根据步长调整值
        const step = this.#property.step;
        let steppedValue = Math.round((numVal - this.#property.min) / step) * step + this.#property.min;

        // 应用精度处理
        steppedValue = this.#applyPrecision(steppedValue);

        // 限制在min和max范围内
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

        // 确保value不小于min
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

        // 确保value不大于max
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

        // 重新调整当前值以符合新的步长和精度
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

        // 重新应用精度到当前值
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

    /**
     * 属性变化时的处理
     */
    attributeChangedCallback(name, oldValue, newValue) {
        this.#SetAttribute(name, newValue);
    }

    static {
        customElements.define('hrs-mobile-rangenumber', HrsMobileRangeNumber);
    }
}



