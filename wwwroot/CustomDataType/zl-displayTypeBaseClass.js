//@ sourceURL=/CustomDataType/zl-displayTypeBaseClass.js;
class ZLElement extends HTMLElement {
    static alreadyDependTag = [];
    _resource_detail_id = "";
    constructor() {
        super();

        this.#f_LoadDependFile();
    }

    /**
     * 标签的依赖资源接口(定义一个空的，避免每个标签去定义该方法)
     */
    get depend() {
        return [];
    }

    /**
     * 根据标签的定义配置，加载依赖文件
     */
    #f_LoadDependFile() {
        //如果该标签已经载入，则不进行后续判断处理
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
                    //加载dx的语言包
                    const lang = navigator.language
                    DevExpress.localization.locale(lang);
                }
            }
        });
    }

    /**
     * 产生一个change事件
     */
    E_Change() {
        const event = new Event('change', {
            //这三个属性的默认值都是 false
            bubbles: true,//事件是否冒泡
            cancelable: true,//事件能否被取消
            composed: true//事件是否会在影子DOM 根节点之外触发侦听器
        });
        //这里的this是继续类的实例，不是当前基类
        this.dispatchEvent(event);
    }

    /**
     * 产生一个自定义事件
     */
    E_CustomerEvent(eventName) {
        const event = new Event(eventName, {
            //这三个属性的默认值都是 false
            bubbles: true,//事件是否冒泡
            cancelable: true,//事件能否被取消
            composed: true//事件是否会在影子DOM 根节点之外触发侦听器
        });
        //这里的this是继续类的实例，不是当前基类
        this.dispatchEvent(event);
    }
    /**
     * 对输入元素设置允许或禁用数值输入框的滚轮事件
     * @param {object} input 输入元素对象
     * @param {string} value 字符true表示允许滚轮事件，否则表示禁用滚轮事件
     */
    F_Wheel(input, value) {
        if (value != "true") {
            input.onwheel = function (e) {
                e.preventDefault();
            };
        } else {
            input.onwheel = null;
        }
    }

    /**
     * 在指定的元素旁边提示信息
     * @param {object} element 提示信息显示位置计算的基准元素
     * @param {text} msgText 提示信息
     * @param {number} promptTime 提示信息显示的时间，单位：毫秒
     */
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
            //上右下左四个方向，通过1-4进行方向设定,3-在元素的下面出现
            //tips: [3, '#f7f8db']，
            //不指定背景色，采用统一的样式
            tipsMore: false,
            //是否允许显示多个提示,不会销毁之前的tips层
            time: promptTime ?? 3000,
            //tips显示时间
            area: 'auto'
            //宽高，默认为'auto'，可以设置为['auto','auto']，或者[‘120px’,‘120px’]
        });
    }

    /**
     * 创建一组滑动下拉选项
     * @param {array} items 每个元素包含min,max,unit三个属性的数组，例：[{ min: this.#min1, max: this.#max1, unit: this.#unit1 }]
     */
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

    /**
     * 获取一个html字符串，用于创建一个滑动选择器
     * @param {number} columnAmount 滑动选择器的列数
     * @returns {string} 返回一个html字符串
     */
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
    /**
     * 初始化滑动选择器的遮罩层和滑动选择器
     */
    F_InitSlideMask() {
        this.mask = this.querySelector('.m-select-mask');
        this.slide = this.querySelector('.slide-box');

        //设置输入框不可编辑(仅用于必填验证)
        let inputEle = this.querySelector(".weui-number");
        if (inputEle) inputEle.onfocus = function () { this.blur(); };
        else {
            inputEle = this.querySelector(".weui-mselect");
            //下拉多选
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

    /**
     * 初始化两个输入框和两个单位的元素，以及一个用于显示组合文字的元素，例如：1岁2月，21周3天
     */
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

        //限制只允许输入整数，避免输入e+-
        this.input1.onkeypress = function (e) { KeypressWholeNumber(e) }
        this.input2.onkeypress = function (e) { KeypressWholeNumber(e) }

        //定位到下一个输入框
        this.input1.onkeydown = function (e) {
            if (e.keyCode == 13) {
                e.stopPropagation();
                e.target.nextElementSibling.nextElementSibling.focus();
            }
        }
    }

    /**
     * 对数字型的input设置最大值和最小值属性
     * @param {object} input 
     * @param {number} min 
     * @param {number} max 
     */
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


    /**
     * 从带有两个单位的字符型数字中提取两个数字，例如：1岁2月，提取出1和2
     * @param {string} val 带有两个单位的字符型数字
     * @param {string} unit1 第1个单位
     * @param {string} unit2 第2个单位
     * @returns {array} [val1,val2]含有两个数字的数组
     */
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

    /**
     * 将两个数字和两个单位拼接成一个字符串，例如：1岁2月
     * @param {number} val1 第1个数字
     * @param {number} val2 第2个数字
     * @param {string} unit1 第1个单位
     * @param {string} unit2 第2个单位
     * @returns 
     */
    F_TransValue2Text(val1, val2, unit1, unit2) {
        let val = "";
        //如果值为0则返回空字符串

        if (parseInt(val1) > 0 || parseInt(val2) > 0) {
            if (parseInt(val1) > 0) val = val1 + unit1;
            if (parseInt(val2) > 0) val += val2 + unit2;
        }
        return val;
    }

    /**
     * 值唯一校验
     * @param {string} val 需要校验的值
     * @param {dom} inputItem 输入数据的组件（消息附着的DOM）
     * @returns 
     */
    F_UniqueCheck(val, inputItem) {
        let result = true;
        if (val && inputItem && this.getAttribute("data-viewid")) {
            //如果值为空，则不进行唯一性校验
            //编辑状态时，焦点一般都在当前行上，获取当前行的数据可以得到资源明细id 否则要区分单记录和表格部件
            //[{"source":"ZLHIS字典","resource_detail_id": "","resource_view_id":"","unique_check": [{"resource_type_rel_id": "c5c0bfc3dae089d394292fd4f8b4cb14","val": "1","val_resource_detail_id": "" }]}]
            let isSel = this.nodeName == "HRS-SELECT-VIEW";

            let uniqueCheck = [];
            //如果val 不是数组，则转换为数组
            if (!Array.isArray(val)) {
                val = [val];
            } else if (val.length == 0) {
                //如果val是空数组，则不进行唯一性校验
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
                //服务端返回错误信息
                if (ret.Msg) layer.alert(ret.Msg);
            } else if (!ret.Data) {
                //有重复值
                this.F_Prompt(inputItem, "输入值重复，请检查后重新输入！");
                inputItem.focus();
                result = false;
            }
        }
        return result;
    }

    /**
     * 设置记录ID
     */
    set resource_detail_id(val) {
        this._resource_detail_id = val;
    }

    get resource_detail_id() {
        return this._resource_detail_id;
    }

    /**
     * 上传文件
     * @param {any} file 文件数据
     */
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
    /**
     * 删除文件
     * @param {any} fileId
     * @param {any} storageTag
     * @returns
     */
    F_DeleteFile(fileId, storageTag) {
        let ret = hrsGet(`/api/HrsFileServer/DeleteFile?fileName=${fileId}&storageTag=${storageTag}`);
        return ret.Data;
    }

    /**
     * 获取文件完整路径
     * @param {any} fileId
     * @param {any} storageTag
     * @returns
     */
    F_GetFilePath(fileId, storageTag) {
        let ret = hrsGet(`/api/HrsFileServer/GetFile?fileId=${fileId}&storageTag=${storageTag}`);
        return ret.Data;
    }

    /**
     * 检查值是否有效
     * @returns true-有效，false-无效
     */
    CheckValue(curData) {
        let checkResult = true;
        return checkResult;
    }
    
}