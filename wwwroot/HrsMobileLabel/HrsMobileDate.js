
//=====================================
//创 建 人：CQS
//创建时间：2025-12-26 10:10:12
//功能说明：日期标签，支持设置各种日期格式，包括：date:yyyy-mm-dd;  month:yyyy-mm;  week:yyyy-Www; time:hh:mm:ss;datetime-local:yyyy-mm-dd hh:mm:ss;
//=====================================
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