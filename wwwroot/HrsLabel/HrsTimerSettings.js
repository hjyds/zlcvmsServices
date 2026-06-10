/* *
 * 医学表达式标签：自定义复合标签
 * 作者：陈欣 *
 * 创建时间：2025-04-09
 */
//@ sourceURL=/HrsLabel/HrsCustomComposite.js;

class HrsTimerSettings extends HrsBaseElementCompositeTags {

    constructor() {
        super();
    }

    //根据复合标签的组成定义，创建标签HTML
    //初始化方法：元素首次添加到文档时触发
    //connectedCallback() {
    //    if (this._ready) return;
    //    this._ready = true;
    //    this._InitElementType();
    //    //获取复合标签的组成定义,当前无缓存，从服务获取
    //    if (this.dataset.compositeproprel) this._compositeproprel = JSON.parse(this.dataset.compositeproprel);
    //    this._elementDefine = this._GetElementDefine(this.getAttribute("data-datausetypeid"));
    //    this._F_InitDom();
    //}

    #showTextElement = null;//显示名称
    #containerElement = {};//容器元素
    #consistIds = { 间隔类型: "e4e3cf43-d334-43f2-82a7-6486ec4e6bb0", 间隔: "d9ccf901-077e-4c4a-9865-abaa5609302d", 执行时间点: "cd20f7d8-89bb-46ad-969c-15ee367d5145", 周几: "fd77187a-7412-4097-9ead-277efb71dbdf", 执行日: "fdd5c1fb-06c1-453a-8063-a6409eb73fda", 执行周: "c6f5f3c5-166c-4b5e-808f-b27096d62be3", 月类型: "f50c9623-cc4c-4744-bdf8-dd8cf8077aab", 月份: "e955c912-37fb-4192-b9e9-1e7320b7f5ac" };
    #intervalType = { 秒钟: "Second", 分钟: "Minute", 小时: "Hour", 每天: "Day", 每周: "Week", 每月: "Month" };
    //初始化DOM
    _F_InitDom() {
        this.innerHTML = "";
        //没有定义元素直接退出
        if (!this._elementDefine) return;
        let id = this.getAttribute("id") ?? guid();
        this._disabled = this.hasAttribute("disabled");

        if (!this._disabled) {
            let html = "";
            //批量创建元素,不创建execution_time元素(执行时间点)
            this._elementDefine.filter(m => m[this._columnTitle.组成编码] != "execution_time").sort((a, b) => a[this._columnTitle.序号] - b[this._columnTitle.序号]).forEach(define => {
                //创建元素
                html += `<div id="${id + "_" + define.resource_detail_id + "_container"}" class="element_container">${(() => {
                    //补充标签前缀文本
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
                        //设置属性，根据组合标签定义的属性设置
                        let attr = "";
                        for (let i = 0; i < this.attributes.length; i++) {
                            //检查哪些属性适合当前子元素使用
                            let attribute = this.attributes[i];
                            //排除value、id、data-id、disabled属性，后续单独处理
                            let excludeProps = ["data-compositeproprel", "value", "id", "data-id", "disabled", "class", "data-viewid", "data-setvalue","data-showname"];
                            if (excludeProps.includes(attribute.name)) continue;
                            //判断attribute的name是否存在.号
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
                            //设置常量value属性和强制只读
                            if (define[this._columnTitle.常量类型] == "固定常量")
                                attr += `value="${define[this._columnTitle.常量值]}" disabled="disabled"`;
                            else
                                attr += ` disabled="disabled"`;
                        } else if (define[this._columnTitle.组成性质] == this._compositeNature.变量) {
                            //设置变量的disabled属性
                            if (this.getAttribute("disabled") != null) attr += "disabled='disabled' ";
                        }
                        return attr;
                    })()} 
            data-id="${define.resource_detail_id}" data-code="${define[this._columnTitle.组成编码]}" data-showname="${define[this._columnTitle.组成名称]}" ${(() => {
                        //设置模式的文本提示
                        if (define[this._columnTitle.组成编码] == "url_name" && !this.getAttribute("placeholder.url_name")) return `placeholder="输入显示名称"`;
                        else if (define[this._columnTitle.组成编码] == "url" && !this.getAttribute("placeholder.url")) return `placeholder="输入URL绝对路径地址"`;
                        else return "";
                    })()
                    }></${define[this._columnTitle.标签名称]}>${(() => {
                        //补充标签后缀文本
                        let label = "";
                        if (define.resource_detail_id == this.#consistIds.间隔) { label = "<span class='endlabel'>秒钟执行一次</span>" }
                        else if (define.resource_detail_id == this.#consistIds.周几) { label = "<span class='endlabel'>执行</span>" }
                        return label;
                    })()}</div>`;
            });
            //补充创建execution_time元素(执行时间点)，单独放在最后，避免影响布局
            html += `<div class="executiontime" id="${id + "_" + this.#consistIds.执行时间点 + "_container"}" >
                        <div>执行时间点：<svg title="增加时间点" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" t="1747885615345" class="icon executiontimebtn" viewBox="0 0 1024 1024" version="1.1" p-id="6044" width="20" height="20"><path d="M749.714286 36.571429h-475.428572A237.714286 237.714286 0 0 0 36.571429 274.285714v475.428572A237.714286 237.714286 0 0 0 274.285714 987.428571h475.428572a237.714286 237.714286 0 0 0 237.714285-237.714285v-475.428572A237.714286 237.714286 0 0 0 749.714286 36.571429z m-475.428572 73.142857h475.428572c22.710857 0 43.776 4.022857 63.158857 12.068571 19.382857 8.045714 37.156571 20.077714 53.211428 36.132572 16.091429 16.091429 28.123429 33.792 36.169143 53.174857 8.045714 19.382857 12.032 40.484571 12.032 63.195428v475.428572c0 22.710857-4.022857 43.776-12.068571 63.158857a163.474286 163.474286 0 0 1-36.132572 53.211428 163.474286 163.474286 0 0 1-53.174857 36.169143c-19.382857 8.045714-40.484571 12.032-63.195428 12.032h-475.428572c-22.710857 0-43.776-4.022857-63.195428-12.068571a163.510857 163.510857 0 0 1-53.174857-36.132572 163.547429 163.547429 0 0 1-36.132572-53.174857A163.547429 163.547429 0 0 1 109.714286 749.714286v-475.428572c0-22.710857 4.022857-43.776 12.068571-63.195428 8.045714-19.382857 20.077714-37.12 36.132572-53.174857a163.474286 163.474286 0 0 1 53.174857-36.132572A163.474286 163.474286 0 0 1 274.285714 109.714286z m287.597715 232.740571v119.661714h119.661714a49.883429 49.883429 0 0 1 0 99.766858h-119.661714v119.661714a49.883429 49.883429 0 1 1-99.766858 0v-119.661714H342.454857a49.883429 49.883429 0 1 1 0-99.766858h119.661714V342.454857a49.883429 49.883429 0 1 1 99.766858 0z" fill="#626262" p-id="6045"></path></svg></div>
                        <div class="executiontimecontent" id="${id + "_" + this.#consistIds.执行时间点}" data-id="${this.#consistIds.执行时间点}">
                        </div>
                    </div>`;
            this.innerHTML = html;
            this.classList.add("composite-tags");  //属性都添加完成后再添加属性，避免被映射到所有子元素上
            this._elementDefine.forEach(define => {
                this._childrenElements[define.resource_detail_id] = this.querySelector(`[data-id='${define.resource_detail_id}']`);
                //变量子标签
                if (define[this._columnTitle.组成性质] == this._compositeNature.变量) {
                    this._variableElements[define.resource_detail_id] = this.querySelector(`[data-id='${define.resource_detail_id}']`);
                    this.#containerElement[define.resource_detail_id] = this.querySelector(`[id='${id + "_" + define.resource_detail_id + "_container"}']`);
                }
            });

            for (let key in this._variableElements) {
                //绑定change事件
                this._variableElements[key].addEventListener("change", (e) => {
                    e.stopPropagation();
                    // 如果是间隔类型，执行特殊处理
                    if (e.target.dataset.id == this.#consistIds.间隔类型) {
                        this.#IntervalTypeChange(e.target.value);
                    } else if (e.target.dataset.id == this.#consistIds.月类型) {
                        this.#MonthTypeChange(e.target.value);
                    }

                    // 设置_text值
                    this._SetText();
                    // 设置_value值
                    this._SetValue();
                    if (this._isTriggerValueChange) this.E_Change();
                });
                //绑定valuechange事件
                this._variableElements[key].addEventListener("valuechange", (e) => {
                    e.stopPropagation();
                    // 如果是间隔类型，执行特殊处理
                    if (e.target.dataset.id == this.#consistIds.间隔类型) {
                        this.#IntervalTypeChange(e.target.value);
                    } else if (e.target.dataset.id == this.#consistIds.月类型) {
                        this.#MonthTypeChange(e.target.value);
                    }
                    // 设置_text值
                    this._SetText();
                    // 设置_value值
                    this._SetValue();
                    if (this._isTriggerValueChange) this.E_CustomerEvent("valuechange");
                });
            }

            this.#containerElement[this.#consistIds.执行时间点].querySelector(".executiontimebtn").addEventListener("click", () => {
                this.#CreateExecutionTimeItem();
            });

        } else {
            //只读
            this.innerHTML = `<div class="compositevalue"></div>`;
            this.classList.add("composite-tags");  //属性都添加完成后再添加属性，避免被映射到所有子元素上
            this.#showTextElement = this.querySelector(".compositevalue");
            this.text = this._text;

        }

        //设置值
        if (this._value) {
            this._isTriggerValueChange = false;
            this._f_value(this._GetSaveValue());
            this._isTriggerValueChange = true;
        }
        else if (this.getAttribute("value") != null) {
            this._isTriggerValueChange = false;
            //只读时才设置默认值，避免表格中没有值时显示出默认值
            this._f_value(JSON.parse(this.getAttribute("value")));
            this._isTriggerValueChange = true;
        } else if (!this._disabled) {
            this.#IntervalTypeChange("Second");
        }
    }

    //设置_text值
    _SetText() {
        let text = "";

        const intervalType = this._variableElements[this.#consistIds.间隔类型].value;
        //Second|秒钟,Minute|分钟,Hour|小时,Day|每天,Week|每周,Month|每月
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
    //设置_value值
    _SetValue() {
        let value = {};
        for (let key in this._variableElements) {
            if (key == this.#consistIds.执行时间点) {
                //执行时间点特殊处理，获取所有时间点的值
                value[key] = this.#GetTimeItemValue();
            } else if (this._variableElements[key].value) { value[key] = this._variableElements[key].value; }
        }
        if (Object.keys(value).length === 0)
            this._value = null;
        else
            this._value = value;
    }

    _f_value(val) {
        //JSON对象入参才进行处理
        if (val) {
            this._value = this._GetElementValue(val);
            this._text = this._GetElementText(val);
        }
        //赋值时还没有放在dom上，内置进行初始化,只把value进行缓存
        if (!this._ready || this.innerHTML == "") return;

        //如果有映射关系，则将值映射到对应的子元素上
        if (!this._disabled) {
            if (val) {
                let value = this._GetElementValue(val);
                for (var key in value) {
                    if (this._variableElements[key]) {
                        this._variableElements[key].value = value[key];
                        //如果是执行时间点，还需要特殊处理
                        if (key == this.#consistIds.执行时间点) {
                            this.#SetTimeItemValue(value[key]);
                        }
                    }
                }
            } else {
                //传的空值，清空所有子元素的值
                for (var key in this._variableElements) {
                    this._variableElements[key].value = null;
                }
            }
            this._SetText();
            this._SetValue();

        } else {
            //只读
            this.text = this._GetElementText(val);
        }
        this.E_CustomerEvent("valuechange");
    }

    /**
     * 检查值是否有效
     * @returns true-有效，false-无效
     */
    CheckValue(curData) {
        let checkResult = true;
        //检查值是否有效
        if (this._disabled) {
            checkResult = true;
        } else {
            //检查值是否有效
            //if (this._variableElements[this.#consistIds.].value && !this._variableElements[this.#consistIds.URL地址].value) {
            //    checkResult = false;
            //    this.F_Prompt(this._variableElements[this.#consistIds.URL地址], `请填写URL地址！`);
            //}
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

    /**
     * 间隔类型值变化处理
     */
    #IntervalTypeChange(value) {
        //Second|秒钟,Minute|分钟,Hour|小时,Day|每天,Week|每周,Month|每月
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

    /**
     * 月类型值变化处理
     */
    #MonthTypeChange(value) {
        //天,周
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

    /**
     * 新增执行时间点项目
     */
    #CreateExecutionTimeItem(value) {
        let input = document.createElement("div");
        input.className = "executiontimeitem";
        input.innerHTML = `<input type="time"></input><svg t="1754464289762" class="icon deltime" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2507" width="16" height="16"><path d="M626.723881 334.476841 512 449.200722 397.275095 334.476841l-62.799278 62.799278 114.724905 114.724905L334.475817 626.723881l62.799278 62.799278 114.724905-114.724905 114.724905 114.724905 62.799278-62.799278L574.798255 512l114.724905-114.724905L626.723881 334.476841zM512 68.191078c-245.204631 0-443.808922 198.60429-443.808922 443.808922s198.60429 443.808922 443.808922 443.808922 443.808922-198.60429 443.808922-443.808922S757.203608 68.191078 512 68.191078zM512 867.046319c-195.71959 0-355.047342-159.327752-355.047342-355.047342s159.327752-355.047342 355.047342-355.047342 355.047342 159.327752 355.047342 355.047342S707.71959 867.046319 512 867.046319z" p-id="2508" fill="currentColor"></path></svg>`;
        if (value) input.querySelector("input").value = value;
        this._variableElements[this.#consistIds.执行时间点].appendChild(input);
        //添加删除事件
        input.querySelector(".deltime").addEventListener("click", () => {
            input.remove();
            //设置_text值
            this._SetText();
            this._SetValue();
        });
    }

    /**
     * 获取执行时间点值
     */
    #GetTimeItemValue() {
        let timePoints = [];
        let timePointElements = this._variableElements[this.#consistIds.执行时间点].querySelectorAll(".executiontimeitem input");
        if (timePointElements.length > 0) {
            timePointElements.forEach(element => { if (element.value) timePoints.push(element.value) });
        }
        return timePoints.join(",");
    }

    /**
     * 根据值设置执行时间点值
     */
    #SetTimeItemValue(value) {
        this._variableElements[this.#consistIds.执行时间点].innerHTML = "";
        if (value) {
            const timePoints = value.split(",");
            timePoints.forEach(timePoint => {
                this.#CreateExecutionTimeItem(timePoint);
            });
        }
    }
    /**
     * 将英文星期转换为中文星期
     */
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
