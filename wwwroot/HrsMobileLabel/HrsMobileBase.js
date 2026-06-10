class HrsMobileBase extends HTMLElement {
    constructor() {
        super();
        this.#LoadDependFile();
    }

    static alreadyDependTag = [];

    /**
     * 标签的依赖资源接口(定义一个空的，避免每个标签去定义该方法)
     */
    get depend() {
        return [];
    }

    /**
     * 触发change事件
     */
    change() {
        const event = new Event('change', {
            //这三个属性的默认值都是 false
            bubbles: true,//事件是否冒泡
            cancelable: true,//事件能否被取消
            composed: true//事件是否会在影子DOM 根节点之外触发侦听器
        });
        //这里的this是继续类的实例，不是当前基类
        this.dispatchEvent(event);
    }

    CheckValue() {
        return true;
    }

    /**
     * 触发valuechange事件
     */
    valueChange() {
        const event = new Event('valuechange', {
            //这三个属性的默认值都是 false
            bubbles: true,//事件是否冒泡
            cancelable: true,//事件能否被取消
            composed: true//事件是否会在影子DOM 根节点之外触发侦听器
        });
        //这里的this是继续类的实例，不是当前基类
        this.dispatchEvent(event);
    }

    /**
     * 检查参数是否为有效日期
     * @param {any} input - 可以是Date对象、字符串、数字时间戳
     * @param {Object} options - 配置选项
     * @param {boolean} options.strict - 是否严格模式（默认false）
     * @param {boolean} options.requireFullDate - 是否要求完整的日期格式（默认false）
     * @param {number} options.minYear - 允许的最小年份（默认0）
     * @param {number} options.maxYear - 允许的最大年份（默认9999）
     * @returns {boolean}
     */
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

    /**
     * 根据标签的定义配置，加载依赖文件
     */
    #LoadDependFile() {
        //如果该标签已经载入，则不进行后续判断处理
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
                    //加载dx的语言包
                    const lang = navigator.language
                    DevExpress.localization.locale(lang);
                }
            }
        });
    }
}