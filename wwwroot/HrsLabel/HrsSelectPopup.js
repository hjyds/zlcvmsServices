//@ sourceURL=/HrsLabel/HrsSelectView.js;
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

    //卸载
    disconnectedCallback() {
        this.#ready = false;
    }

    //加载
    //表格中会重复触发connectedCallback/disconnectedCallback事件
    connectedCallback() {
        if (!this.#ready) {
            if (this.input) {
                this.#ready = true;
                return;
            }
            //统一类
            this.classList.add("hrs-select");

            //里面this.#ready = true
            this.#ResetElement(true);

            //todo：测试用
            //this.#LoadResDetailData();
        }
    }

    //重新构建标签内容
    #ResetElement(init) {

        //重新构建标签内容

        this.innerHTML = "";
        this.input = undefined;
        this.btnPopup = undefined;
        this.btnClear = undefined;
        this.dxTable = undefined;
        this.valueContent = undefined;

        this.#ResetElementPopup();
        this.#ready = true;

        //获取标签原始值
        if (init) {
            if (this.hasAttribute("value") && this.getAttribute("value") != "") {//只有属性名与值为""一样
                this.#value = this.getAttribute("value");
            }
            if (this.hasAttribute("text") && this.getAttribute("text") != "") {
                this.#text = this.getAttribute("text");
            }
        } else {
            //保持现有值不变
        }

        //遍历并设置属性
        for (let i = 0; i < this.attributes.length; i++) {
            let attr = this.attributes[i];

            //排开赋值及涉及支持切换的属性
            if (!["value", "text", "disabled", "data-option-style", "multiple", "data-option-view"].includes(attr.name)) {
                this.#SetAttribute(attr.name, attr.value);
            }
        }

        //设置标签值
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

    //重新构建标签内容-弹出选择
    #ResetElementPopup() {
        //是否禁用
        let disabled = this.hasAttribute("disabled");

        //重新构建标签内容
        if (disabled) {
            this.innerHTML = `<div></div>`;
            this.input = this.querySelector("div");
            this.valueContent = this.querySelector("div");
        } else {
            //placeholder缺省有个空格是为了匹配:placeholder-shown伪类
            //注意dom顺序：清除按钮在input后面
            this.innerHTML = `<div class="value-content"></div>
                                <div class="btn-clear"></div>
                                <div class="btn-popup"></div>`;
            //input 和 内容显示保持一致
            this.input = this.querySelector(".value-content");
            this.btnPopup = this.querySelector(".btn-popup");
            this.btnClear = this.querySelector(".btn-clear");
            this.valueContent = this.querySelector(".value-content");

            //编辑状态，强制给this，添加一个 data-option-style="下拉选择" 属性，兼容选择按钮样式显示
            this.setAttribute("data-option-style", "下拉选择");

            //监听内部的change和valuechange事件,阻止事件冒泡，避免触发当前元素的change事件
            $(this.input).on("change", (e) => { e.stopPropagation(); });

            $(this).on("valuechange", (e) => {
                if (e.target != e.currentTarget) {
                    // •    阻止事件冒泡到父元素。
                    // •	阻止当前元素上其他事件监听器的执行。
                    e.stopImmediatePropagation();
                }
            });
            //其他内部事件注册
            //清除按钮点击事件
            $(this.btnClear).on("click", (e) => {
                if (!this.valueContent.innerHTML) return;
                this.input.value = "";

                this.#dontValueChange = true;
                this.value = "";
                this.text = "";
                this.#dontValueChange = false;

                //触发change事件
                this.E_Change();

            });

            //选择值区域点击事件
            $(this.valueContent).on("click", (e) => {  
                this.btnPopup.click();
                e.stopPropagation();
            });
            //弹出选择事件
            $(this.btnPopup).on("click", (e) => {
                this.#RefrehDropDownbyInput();
            });

        }

    }

    //根据输入文本匹配并刷新显示下拉选择器
    #RefrehDropDownbyInput() {

        let url = this.#DecodeExpCode(this.getAttribute("data-popup-url"));
        //.code.replace(/^"|"$/g, '');
        let resData = this.classObj?.component?.GetCurrentData();
        let viewInfo = this.classObj?.component?.View;
        url = this.#Execute(url, { resData , viewInfo }, null);
        //位置计算
        //top 输入高度+输入框高度，left 输入框左边距
        let { popupLeft, popupWidth, popupHeight, popupTop } = this.#GetPopupWindowRect();

        parent.layer.open({
            btn: ["确定", "取消"],
            area: [popupWidth + "px", popupHeight + "px"],//宽高
            offset: [popupTop, popupLeft],//坐标
            type: 2,
            title: false,
            // allow keyboard closing via ESC
            keyboard: true,
            shade: 0.3, // 遮罩层透明度，可选
            shadeClose: true, // 点击遮罩层关闭弹窗
            content: url,
            closeBtn: 0, // 额外确认：关闭按钮也隐藏（title:false后默认已隐藏）
            success: (layero, index) => {
                //var iframeWin = parent.window[layero.find('iframe')[0]['name']];
                //layer.iframeAuto(index);
            },
            yes: (index, layero) => {
                var iframeWin = parent.window[layero.find('iframe')[0]['name']];
                let selData = iframeWin.GetSelectValue();

                let multiple = !(!this.hasAttribute("multiple") || this.getAttribute("multiple").toString().toLowerCase() == "false");
                let value = "";
                let text = "";
                if (multiple) {
                    //多选
                    value = selData.map(m => m.resource_detail_id).join(",");
                    text = selData.map(m => m.detail_name).join(",");
                } else {
                    //单选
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
                // window.parent.$(".layui-layer-btn0").show();
                // window.parent.$(".layui-layer-btn1").show();
            }
        });

    }

    //获取弹出界面的坐标
    #GetPopupWindowRect(useParentRect) {
        //获取this.选项元素本身的坐标
        let rect = this.getBoundingClientRect();
        let left = rect.left;
        let top = rect.top + rect.height;

        let windowWidth = document.body.clientWidth;
        let windowHeight = document.body.clientHeight;

        //如果是在弹出界面或iframe中，则使用父页面的layer，避免弹出界面被遮挡
        if (window.frameElement != null && useParentRect) {
            let iframeRect = window.frameElement.getBoundingClientRect();
            top = iframeRect.top + top;
            left = iframeRect.left + left;

            windowWidth = window.parent.document.body.clientWidth;
            windowHeight = window.parent.document.body.clientHeight;
        }

        let itemWidth = this.getAttribute("data-page-width");
        let itemHeight = this.getAttribute("data-page-height") || "300";
        //数据所需要的合适宽高：
        const needWidthMin = rect.width;
        const needHeightMin = Number(itemHeight);

        let needWidth = itemWidth == null || Number(itemWidth) < needWidthMin ? needWidthMin : Number(itemWidth);
        let needHeight = itemHeight == null || Number(itemHeight) < needHeightMin ? needHeightMin : Number(itemHeight);

        //弹出界面的宽高
        //满足数据需要的合适宽高时，优先朝右/下弹出，否则朝较大空间方向弹出
        //最大宽高根据数据需要的合适宽高限制
        //最窄与input一样宽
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
    //获取表达式中的代码内容，表达式格式：encodeURIComponent(JSON.stringify({code:"代码内容",otherProp:xxx}))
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
    /**
     * 执行表达式
     * @param {any} express 表达式代码
     * @param {any} resData 资源明细数据
     * @returns 返回执行结果数据
     */
    #Execute(express, pars, context) {

        try {
            //debugger;
            let { resData, viewInfo } = pars;
            //表达式环境对象
            let expressEnv = this.#resetViewEnv(resData, viewInfo);
            //配置环境变量对象
            let varEnv = this.#resetVarEnv();

            const func = this.#GetExecuteFunc(express, null, false, context);

            return func(expressEnv, varEnv, null, context);
        }
        catch (err) {
            throw new Error(`表达式执行错误： ${err.message}, 执行语句：` + express, err);
        }
    }

    //配置视图环境
    #resetViewEnv(resData, viewInfo) {
        //debugger;
        let expressData = {};//字段

        if (resData) {
            //转换key，将类似于a-b-c转换成a_b_c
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



        //debugger;
        let 资源字段 = expressData ;

        //表达式环境对象
        return {
            //保留部分，兼容以前的表达式环境对象设置
            字段: expressData,
            当前行明细() {
                return resData;
            },
            //新的表达式对象环境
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
            //兼容guid数字打头时，使用“字段.8xxxx-...”方式执行报错问题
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

    //val格式："text"或"text1,text2,text3"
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
        //text就单纯赋值和显示，不影响value
    }
    get value() {
        return this.#value ?? null;
    }

    //val格式："id"或"id1,id2,id3"
    set value(val) {
        if ((this.#value ?? null) === (val ?? null)) return; //相同或赋无效值都不处理
        this.#value = val;
        if (!this.#ready) return;

        let disabled = this.hasAttribute("disabled");
        //let required = !(this.getAttribute("required") == null || this.getAttribute("required") == "false");

        if (!this.#value) {
            //单记录清空时没有调用text方法
            //没有名称列定义也无法确定显示文本
            this.text = "";
        }

        //通过代码改变值才触发valuechange，界面操作改变值时仅触发change事件
        if (!this.#dontValueChange) this.E_CustomerEvent("valuechange");
    }

    //监听属性
    static get observedAttributes() {
        //todo：
        //data-unique：单选后检查处理
        //data-option-view

        return [
            "value",//缺省值
            "text",
            "disabled",
            "placeholder",
            "multiple",
        ];
    }

    //属性变化
    attributeChangedCallback(name, oldValue, newValue) {
        //可能先设置属性，再加载组件，所以需要判断是否存在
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
                //placeholder缺省有个空格是为了匹配:placeholder-shown伪类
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
            //有显示值

            this.#text.split(",").forEach(m => {
                let tag = document.createElement("div");

                //显示文本
                tag.innerHTML = m;
                tag.classList.add("tag-text");

                this.valueContent.appendChild(tag);
                this.valueContent.classList.add("have-value");
            });
        } else {
            //没有显示值
            this.valueContent.classList.remove("have-value");
        }
    }

    focus = function () {
        if (!this.hasAttribute("disable") && this.input) this.input.focus();
    }

    blur = function () {
        if (!this.hasAttribute("disable") && this.input) this.input.blur();
    }

    /**
     * 检查值是否有效
     * @param {*} curData 当前行数据
     * @returns true-有效，false-无效
     */
    CheckValue(curData) {
        let checkResult = true;
        if (this.#value && curData) {
            let inputItem = this.input;
            if (this.getAttribute("data-option-checkrel")) {
                //关系唯一校验  检查两个资源明细是否存在关系（跨关系）
                let checkInput = { "resDetailId": curData[this.getAttribute("data-option-checkrel")], "relDetailId": this.#value, "udsId": this.getAttribute("data-option-source") }
                let relCheckResult = hrsPost("/api/FormalResourceDetailRel/CheckDetailIsExistRel", JSON.stringify(checkInput), "");
                if (relCheckResult.Data) {
                    //有关系，给与提示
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

