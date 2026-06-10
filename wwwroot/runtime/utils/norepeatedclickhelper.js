import { HtmlRender } from "/runtime/utils/corehelper.js?v=[import-ver]";
export class NoRepeatedClickHelper { 

    static WaitTime = 1000;
    static RepeatedClassName = ['btn-', 'button', 'dx-button'];// 'layout', 'dx-treeview'
    static RepeatedTagName = ['button'];//, 'table'，'a',
    

    static isReg = false;
    static clickHandler = null;

    static RegNoRepeatedClick(tagNams, classNames) {

        if (tagNams?.length > 0) NoRepeatedClickHelper.RepeatedTagName.push(...tagNams);
        if (classNames?.length > 0) NoRepeatedClickHelper.RepeatedClassName.push(...classNames);
        

        if (NoRepeatedClickHelper.isReg) return;

        const ins = new NoRepeatedClickHelper();
        ins.#NoRepeatedClickProcess();

        NoRepeatedClickHelper.isReg = true;
    }

    static UnRegNoRepeatedClick() {
        if (!NoRepeatedClickHelper.isReg || !NoRepeatedClickHelper.clickHandler) return;

        // 精准解绑：只移除我们自己绑定的处理函数，不影响其他
        $("body").off("click", "*", NoRepeatedClickHelper.clickHandler);


        // 清空引用，便于GC回收
        NoRepeatedClickHelper.clickHandler = null;
        NoRepeatedClickHelper.isReg = false;
    }

    #NoRepeatedClickProcess() {
        let _this = this;

        //全局优化a标签和button按钮双击重复触发点击事件
        NoRepeatedClickHelper.clickHandler = async function () {
            try {
                let tagEle = _this.#isDealButtonQuicklyClick($(this));
                //防止按钮快速重复点击
                if (tagEle) {
                    tagEle = $(tagEle);

                    //记录当前元素原本的鼠标响应
                    let oldEvents = tagEle.css("pointer-events");
                    //当重复触发时,若鼠标响应还未恢复,不用重复调用延时恢复鼠标响应 主要排除程序中主动触发的点击事件
                    if (oldEvents != "none") {
                        //禁用当前元素的鼠标响应
                        tagEle.css("pointer-events", "none");
                        document.body.classList.add("render_progress");

                        const start = performance.now();

                        await HtmlRender.WaitUpdatingAsync(); 

                        setTimeout(function () {
                            document.body.classList.remove("render_progress");
                        }, 100);

                        let curLen = performance.now() - start + 100;
                        if (curLen <= NoRepeatedClickHelper.WaitTime) {
                            setTimeout(function () {
                                tagEle.css("pointer-events", oldEvents);
                            }, NoRepeatedClickHelper.WaitTime);
                        } else {
                            setTimeout(function () {
                                tagEle.css("pointer-events", oldEvents);
                            }, 100);
                        }
                    }
                }
            }
            catch (e) { zlHint.Error("标签防止重复点击出现错误", e); }
        };

        $("body").on("click", "*", NoRepeatedClickHelper.clickHandler);
    }

    /**
     * 当前传入点击对象是否处理重复点击事件
     * @param {any} _this 当前点击对象
     */
    #isDealButtonQuicklyClick(_this) {
     
        try {
            //获取当前元素的类型
            let eventEle = _this[0];

            ////仅处理元素绑定了click事件的情况
            //if (!$["_data"](eventEle, "events") || !$["_data"](eventEle, "events").click) {
            //    while (true) {
            //        eventEle = eventEle.parentElement;
            //        if (eventEle != null && $["_data"](eventEle, "events") && $["_data"](eventEle, "events").click) {
            //            break;
            //        }

            //        if (eventEle == null || eventEle.tagName.toLowerCase() == "body") return null;
            //    }
            //}

            let tagName = eventEle.tagName.toLowerCase();
            //当前点击类
            let c = _this.attr("class");
            //当前点击标签是否处理
            let hasTag = NoRepeatedClickHelper.RepeatedTagName.indexOf(tagName) >= 0;
            let hasClass = false;
            if (c) {
                NoRepeatedClickHelper.RepeatedClassName.forEach((item) => {
                    if (c.indexOf(item) >= 0) hasClass = true;
                });
            }
            //需要处理点击效果及防止重复点击
            if (hasClass || hasTag) { return eventEle; }
            else { return null; }
        }
        catch (e) { zlHint.Error("标签防止重复点击判断错误", e); }
    }
}