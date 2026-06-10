"use strict";

//自定义脚本支持
export class HrsApp {

    static CreateUrlPar(url) {
        let urlPar = {};

        let curUrl = url;

        if (curUrl) {
            curUrl = curUrl + "?";
            curUrl = curUrl.substring(curUrl.indexOf("?") + 1).replaceAll("?", "&");
        }
        else {
            curUrl = window.location.search.substring(1);
        }

        if (curUrl) {
            let query = decodeURI(curUrl);
            let vars = query.split("&");

            for (let i = 0; i < vars.length; i++) {
                let pair = vars[i].split("=");

                let key = pair[0];
                let value = pair[1];

                try {
                    value = decodeURIComponent(pair[1]);

                } catch (e) {
                    value = pair[1];
                }

                urlPar[key] = value;
                urlPar[key.toLowerCase()] = value;
            }
        }

        if (window.HrsEnv?.Release) {
            //发布后页面
            if (!urlPar["id"] && !urlPar["pageid"]) {
                //不带query查询参数
                let pathPart = window.location.pathname;
                if (url) {
                    pathPart = new Url(url).pathname;
                }

                // 定义 UUID 正则
                const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
                const pathSegments = pathPart.split('/').filter(Boolean);
                const lastSegment = pathSegments[pathSegments.length - 1];

                if (lastSegment && uuidRegex.test(lastSegment)) {
                    // 如果路径末尾是 UUID，则覆盖或填充 id 和 pageid
                    // 优先保证路径里的 ID 权重最高
                    urlPar["id"] = lastSegment;
                    urlPar["pageid"] = lastSegment;
                }
            }

        }

        if (window.ViewBag) {
            return { ...window.ViewBag, ...urlPar }
        }
        else {
            return urlPar;
        }
    }

    /**
     * 页面URL
     */
    static get PageUrlPar() {
        return this.CreateUrlPar();
    }

    /**
     * 获取用户信息
     */
    static get UserInfo() {
        let user = {};

        let userInfo = HrsSecurity.GetUserInfo();
        if (userInfo && userInfo !="null") {
            user = JSON.parse(userInfo);
        }

        let token = HrsSecurity.GetTokenKey();
        if (token) user.token;

        return user;
    }
}

export class HrsRuningHelper {

    /**
     * 创建SignalR通信
     * @param {any} clientPath 通信唯一ID，客户端路径名称，clientPath定义的形式可以类似为 appid/groupid/msgtype/xxxx-xxx-xxx...
     * @param {any} recCb 消息接收处理回调  如function SignalrMsgRec(msg, conClientPath){...}
     * @param {any} onConSuccess客户端连接成功后的调用事件
     * @param {any} url websocket服务地址，默认使用当前系统的websocket服务
     * @param {any} clientDes 客户端描述信息
     * @returns 返回signalR客户端连接对象，支持SendMsg(clientPath,msg),BoradMsg(msg, matchClientPath)等接口调用
     */
    static CreateSignalR(clientPath, recCb, onConSuccess, url, clientDes) {
        HrsRuningHelper.LoadLibRes("signalr");
        DynamicLoad.LoadScript("/lib/signalr-client-1.0.0/signalrclient.js");

        let signalR = new SignalRClient(clientPath, recCb, onConSuccess, url, clientDes);
        return signalR;
    }

    /**
     * 载入库资源
     * @param {any} libName 资源库名称
     */
    static LoadLibRes(libName) {
        return ComponentThirdLibRes.LoadLibRes(libName);
    }

    /**
     * 提前启动网页助手
     * @param {any} webHelperUrl 网页组件服务地址
     * @param {any} rptServerUrl 报表服务器地址
     * @param {any} timeout 超时时间
     */
    static async WebHelperStart(webHelperUrl, rptServerUrl, callTimeout) {
        try {
            if (!window.zlWebProxyHelper) DynamicLoad.LoadScript("/runtime/utils/zlwebplugin.js?v=[import-ver]");
        }
        catch (err) {
            HrsMsg.ShowError("网页组件载入错误", err);
        }

        if (!zlWebProxyHelper.connected) {
            //初始化网页助手链接处理
            let webHelperInfo;
            if (webHelperUrl || rptServerUrl) {
                webHelperInfo = {
                    webHelperUrl: webHelperUrl,
                    rptServerUrl: rptServerUrl
                }
            }
            else {
                webHelperInfo = zlGet("/api/webhelper/GetWebHelperInfo", '');
                if (!webHelperInfo.Success) {
                    HrsMsg.ShowError(webHelperInfo.Msg);
                    return;
                }

                webHelperInfo = webHelperInfo.Data;
            }

            let timeout = 30;
            if (!Number.isNaN(Number(callTimeout))) timeout = Number(callTimeout);

            if (timeout == 0) timeout = null;

            if (!webHelperInfo.rptServerUrl) webHelperInfo.rptServerUrl = null;
            if (!webHelperInfo.webHelperUrl) webHelperInfo.webHelperUrl = null;

            zlWebProxyHelper.info = webHelperInfo;
            zlWebProxyHelper.initial('zlhrs', null, timeout, webHelperInfo.rptServerUrl, null, webHelperInfo.webHelperUrl);

            //初始化事件
            zlWebProxyHelper.onClientClosed = function () {
                zlHint.Log('网页组件链接断开');
            }

            zlWebProxyHelper.onupgrading = function () {
                zlHint.Log('网页组件正在升级');
            }

            zlWebProxyHelper.onupgraded = function (state) {
                //升级状态，0-升级失败，1-升级完成。
                zlHint.Log('网页组件升级完成' + state);
            }

            //链接成功后执行命令    
            zlWebProxyHelper.onClientConnected = async function () {
                zlHint.Log('网页组件链接成功');
            }
        }
    }

    /**
     * 网页助手调用,对网页中助手zlWebProxyHelper.execute的调用包装
    * @param {string} cmd 要调用的接口。格式：组件类型.接口名称
    * @param {any} par 目标方法输入参数
    * @param {object} extend 和业务调用无关的扩展参数，可以不传参或传空值，用于控制命令如何执行。目前支持的扩展参数：Level：日志等级；Mode：是否队列模式；timeoutSecond：超时时间(秒)，优先级高于初始化方法设置的超时时间；Tag：任意值。
    * @return {Promise} 返回 Promise 对象
     * @param {any} timeout 超时时间
     * @returns
     */
    static async WebHelperCall(cmd, par, extend, callTimeout, webHelperUrl, rptServerUrl) {
        try {
            if (!window.zlWebProxyHelper) DynamicLoad.LoadScript("/runtime/utils/zlwebplugin.js?v=[import-ver]");
        }
        catch (err) {
            HrsMsg.ShowError("网页组件载入错误", err);
        }

        let executeCmd = async function () {
            try {
                return await zlWebProxyHelper.execute(cmd, par, extend);
            }
            catch (err) {
                HrsMsg.ShowError("网页组件调用错误", err);
            }
        }

        let result = null;
        let waitInstance = $.Deferred();

        if (webHelperUrl && rptServerUrl) {
            if (zlWebProxyHelper.info?.webHelperUrl != webHelperUrl || zlWebProxyHelper.info?.rptServerUrl != rptServerUrl) {
                //如果url不同，则重新初始化...
                //需要网页助手支持...
                //debugger;
            }
        }

        if (!zlWebProxyHelper.connected) {
            let webHelperInfo;
            if (webHelperUrl || rptServerUrl) {
                webHelperInfo = {
                    webHelperUrl: webHelperUrl,
                    rptServerUrl: rptServerUrl
                }
            }
            else {
                //初始化网页助手链接处理
                webHelperInfo = zlGet("/api/webhelper/GetWebHelperInfo", '');
                if (!webHelperInfo.Success) {
                    HrsMsg.ShowError(webHelperInfo.Msg);
                    return;
                }

                webHelperInfo = webHelperInfo.Data;
            }

            let timeout = 30;
            if (!Number.isNaN(Number(callTimeout))) timeout = Number(callTimeout);

            if (timeout == 0) timeout = null;

            if (!webHelperInfo.rptServerUrl) webHelperInfo.rptServerUrl = null;
            if (!webHelperInfo.webHelperUrl) webHelperInfo.webHelperUrl = null;

            zlWebProxyHelper.info = webHelperInfo;
            zlWebProxyHelper.initial('zlhrs', null, timeout, webHelperInfo.rptServerUrl, null, webHelperInfo.webHelperUrl);

            //初始化事件
            zlWebProxyHelper.onClientClosed = function () {
                zlHint.Log('网页组件链接断开');
            }

            zlWebProxyHelper.onupgrading = function () {
                zlHint.Log('网页组件正在升级');
            }

            zlWebProxyHelper.onupgraded = function (state) {
                //升级状态，0-升级失败，1-升级完成。
                zlHint.Log('网页组件升级完成' + state);
            }

            //链接成功后执行命令    
            zlWebProxyHelper.onClientConnected = async function () {
                zlHint.Log('网页组件链接成功');

                result = await executeCmd();

                zlWebProxyHelper.onClientConnected = null;
                waitInstance.resolve(1);
            }
        }
        else {
            result = await executeCmd();
            waitInstance.resolve(1);
        }


        await waitInstance.promise();

        return result;
    }

    /**
     * 设置窗口数据
     * @param {any} data 带设置的数据
     * @param {any} name 窗口名称，如果没有设置则默认使用window.name
     */
    static SetWindowData(data, name) {
        let root = HrsRuningHelper.GetRootWindow();

        root.windowData = root.windowData || {};
        let curName = name;
        if (!curName) curName = window.name;

        root.windowData[curName] = data;
    }

    /**
     * 获取窗口数据
     * @param {any} name
     * @returns
     */
    static GetWindowData(name) {
        let root = HrsRuningHelper.GetRootWindow();

        root.windowData = root.windowData || {};
        return root.windowData[name];
    }

    /**
     * 关闭当前窗口
     * @param {any} retData 返回数据
     * @param {any} isContinue 是否继续后续操作，默认值为true ，false则中断后续操作执行
     */
    static CloseCurrentWindow(retData, isContinue) {
        let curName = window.name;

        HrsRuningHelper.SetWindowData(retData, curName + "_data");

        if (isContinue != false) isContinue = true;
        HrsRuningHelper.SetWindowData(isContinue, curName + "_close_state");

        parent.layer.close(parent.layer.getFrameIndex(curName));
    }


    /**
     * 关闭指定窗口
     * @param {any} name 待关闭窗口的名称
     * @param {any} retData 返回数据
     * @param {any} isContinue 是否继续后续操作，默认值为true ，false则中断后续操作执行
     */
    static CloseWindow(name, retData, isContinue) {
        let curName = name;
        if (!curName) curName = window.name;

        HrsRuningHelper.SetWindowData(retData, curName + "_data");

        if (isContinue != false) isContinue = true;
        HrsRuningHelper.SetWindowData(isContinue, curName + "_close_state");

        parent.layer.close(parent.layer.getFrameIndex(curName));
    }

    /**
     * 获取页面打印样式
     * @returns
     */
    static #GetPrintStyles() {
        let stys = document.styleSheets;
        let $style = $("<style id='bundleCss'></style>");
        for (let i = 0; i < stys.length; i++) {
            let curStyle = stys[i];
            if (curStyle.href) {
                let rules = curStyle.cssRules;
                for (let j = 0; j < rules.length - 1; j++) {
                    let curRule = rules[j];
                    $style.append(curRule.cssText);
                }
            }
        }

        return $style[0].outerHTML;
    }

    /**
     * 获取待打印的HTML元素对象
     * @param {any} selector 待打印的元素选择器
     * @param {any} isOuter 是否包含元素自身
     * @returns
     */
    static GetPrintHtmlObj(selector, isOuter) {
        let $print;

        if (isOuter) {
            $print = $(selector)[0].outerHTML;
        }
        else {
            $print = $(selector)[0].innerHTML;
        }

        let $html = $("<html></html>");
        $html.append(document.head.outerHTML);


        let $body = $("<body></body>");
        $body.append(HrsRuningHelper.#GetPrintStyles());

        $body.append($print);

        $html.append($body);

        $html.find("link").remove();
        $html.find("script").remove();

        $html.find("header").remove();
        $html.find(".footer").remove();

        return $html;
    }

    /**
     * 获取待打印的HTML内容
     * @param {any} selector 待打印的元素选择器
     * @param {any} isOuter 是否包含元素自身
     * @returns
     */
    static GetPrintHtml(selector, isOuter) {
        let ret = HrsRuningHelper.GetPrintHtmlObj(selector, isOuter);

        return ret[0]?.outerHTML;
    }

    /**
     * 获取根级窗口
     */
    static GetRootWindow() {
        let root = window
        while (root !== root.parent) {
            try {
                if (root.parent.origin != root.origin) break;
            }
            catch (err) {
                break;
            }
            root = root.parent;
        }

        return root;
    }
}

/**
 * 服务相关处理接口
 */
export class HrsServer {

    /**
     * 服务器日期
     */
    static get ServerDate() {
        return webapi.ServerDate;
    }

    /**
     * POST方式接口调用
     * @param {any} url 接口地址
     * @param {any} data 接口数据
     * @returns
     */
    static Post(url, data, option) {
        return hrsPost(url, data, "", option);
    }

    /**
     * Get方式接口调用
     * @param {any} url 接口地址
     * @returns
     */
    static Get(url, option) {
        return hrsGet(url, '', option);
    }
}

/**
 * 消息提示相关处理
 */
export class HrsMsg {
    /**
     * 弹出错误信息并输出控制台错误
     */
    static ShowError(...args) {
        window.zlHint.ShowError(...args);
    }

    /**
     * 弹出警告信息并输出控制台警告
     * @param {...any} args
     */
    static ShowWaring(...args) {
        window.zlHint.ShowWaring(...args);
    }

    /**
     * 弹出提示信息并输入控制台日志
     * @param {...any} args
     */
    static ShowInfo(...args) {
        window.zlHint.ShowInfo(...args);
    }

    /**
     * 仅输出控制台错误
     * @param {...any} args
     */
    static Error(...args) {
        window.zlHint.Error(...args);
    }

    /**
     * 仅输出控制台警告
     * @param {...any} args
     */
    static Waring(...args) {
        window.zlHint.Waring(...args);
    }

    /**
     * 仅输出控制台日志
     * @param {...any} args
     */
    static Log(...args) {
        window.zlHint.Log(...args);
    }

    /**
     * 弹出提示框
     * @param {any} hint
     */
    static Alert(msg) {
        layer.alert(msg);
    }

    /**
     * 弹出确认框
     * @param {any} title
     * @param {any} option
     * @param {any} func1
     * @param {any} func2
     * @param {any} func3
     * @param {any} func4
     * @param {any} func5
     */
    static Confirm(title, option, func1, func2, func3, func4, func5) {
        layer.confirm(title, option, func1, func2, func3, func4, func5);
    }

}

export class HrsDate {
    /**
     * 获取当前客户端时间对象
     * 
     * @returns
     */
    static NowDate() {
        return new zlDate();
    }

    /**
     * 格式化天数
     * @param {any} days 天数
     * @param {any} fmt 1-周，2-周天，3-月，4-月周天，5-月天，6-岁月
     * @returns {y:xx,m:xx,w:xx,d:xx}
     */
    static FormatDay(days, fmt) {
        return zlDate.FormatDay(days, fmt);
    }

    /**
     * 格式化日期
     * @param {any} curDate 需要格式化的日期
     * @param {any} fmt 格式字符串 
     * yyyy|YYYY 四位年 yy|YY两位年 
     * M月 MM两位月，不足两位前面补0
     * w|W周 
     * d|D天数 dd|DD两位天数，不足两位前面补0
     * h|H小时
     * hh|HH两位小时，不足两位前面补0
     * m分钟
     * mm两位分钟
     * s|S秒
     * ss|SS两位秒数
     */
    static FormatDate(curDate, fmt) {
        return zlDate.FormatDate(curDate, fmt);
    }

    static get 当前日期() {
        return new zlDate().当前日期;
    }

    static get 当前日期时间() {
        return new zlDate().当前日期时间;
    }

    static get 当天开始时间() {
        return new zlDate().当天开始时间;
    }

    static get 当天结束时间() {
        return new zlDate().当天结束时间;
    }


    static get 前一天开始时间() {
        return new zlDate().前一天开始时间;
    }

    static get 前一天结束时间() {
        return new zlDate().前一天结束时间;
    }

    static get 前一天同时间() {
        return new zlDate().前一天同时间;
    }

    static get 后一天同时间() {
        return new zlDate().后一天同时间;
    }

    static get 后一天结束时间() {
        return new zlDate().后一天结束时间;
    }

    static get 后一天日期() {
        return new zlDate().后一天日期;
    }

    static get 前一周日期() {
        return new zlDate().前一周日期;
    }

    static get 前一月日期() {
        return new zlDate().前一月日期;
    }

    static get 前一季日期() {
        return new zlDate().前一季日期;
    }

    static get 前一年日期() {
        return new zlDate().前一年日期;
    }

    static get 下一周日期() {
        return new zlDate().下一周日期;
    }

    static get 下一月日期() {
        return new zlDate().下一月日期;
    }

    static get 下一季日期() {
        return new zlDate().下一季日期;
    }

    static get 下一年日期() {
        return new zlDate().下一年日期;
    }

    static get 本月初时间() {
        return new zlDate().本月初时间;
    }

    static get 本月末时间() {
        return new zlDate().本月末时间;
    }

    static get 上月初时间() {
        return new zlDate().上月初时间;
    }

    static get 上月末时间() {
        return new zlDate().上月末时间;
    }

    static get 本年初时间() {
        return new zlDate().本年初时间;
    }

    static get 本年末时间() {
        return new zlDate().本年末时间;
    }

    static get 上年初时间() {
        return new zlDate().上年初时间;
    }

    static get 上年末时间() {
        return new zlDate().上年末时间;
    }


    static 分加减(minutes, type = "日期时间") {
        return new zlDate().分加减(minutes, type);
    }

    static 时加减(hours, type = "日期时间") {
        return new zlDate().时加减(hours, type);
    }

    static 天加减(days, type = "日期时间") {
        return new zlDate().天加减(days, type);
    }

    static 周加减(weeks, type = "日期时间") {
        return new zlDate().周加减(weeks, type);
    }

    static 月加减(months, type = "日期时间") {
        return new zlDate().月加减(months, type);
    }

    static 年加减(years, type = "日期时间") {
        return new zlDate().年加减(years, type);
    }

    static 格式化当前日期时间(fmt) {
        return new zlDate().format(fmt);
    }
}

export class HrsExt {
    /**
     * 获取GUID数据
     */
    static get Guid() {
        return guid();
    }

    /**
     * 创建guid
     * @param {any} fmt fmt如果包含l表示首字符为字母,包含s表示启用"-"分隔，包含"f"表示启用"{}"形式,包含"u"表示转换为大写
     * @returns
     */
    static NewGuid(fmt) {
        return createGuid(fmt);
    }

    ///**
    // * 获取拼音简码
    // * @param {any} str 待转换的字符串
    // * @param {any} useSplit 是否启用分隔
    // * @param {any} useUpper 是否转为大写
    // */
    //static PinYinCode(str, useSplit, useUpper) {
    //    DynamicLoad.LoadScript("/Common/PinYin.js", "1.0");

    //    if (!useSplit) {
    //        useSplit = "";
    //    }
    //    else {
    //        useSplit = " ";
    //    }

    //    useUpper = useUpper ? useUpper : false; 

    //    return getPinYinFirstChar(str, useSplit, useUpper);
    //}

    ///**
    // * 获取五笔简码
    // * @param {any} str 待转换的字符串
    // * @param {any} useSplit 是否启用分隔
    // * @param {any} useUpper 是否转为大写
    // */
    //static WuBiCode(str, useSplit, useUpper) {
    //    DynamicLoad.LoadScript("/Common/PinYin.js","1.0");

    //    if (!useSplit) {
    //        useSplit = "";
    //    }
    //    else {
    //        useSplit = " ";
    //    }

    //    useUpper = useUpper ? useUpper : false;

    //    return makeWb(str, useSplit, useUpper);
    //}

    /**
     * 日期字符串转日期类型
     * @param {any} str 字符串日期
     * @returns
     */
    static StrToDate(str) {
        return Date.StringToDate(str);
    }

}


export class HrsUser{
    /**
     * 获取当前操作员的ID
     */
    static get 当前操作员ID(){
        return  HrsSecurity.User().staff_id;
    }
}

//window.HrsDialog = zlMsgBox;//这句会造成服务后端载入脚本环境时产生异常

export class CustomScriptEnv {
    static RegisterGlobalObj() {
        window.HrsApp = HrsApp;
        window.HrsRuningHelper = HrsRuningHelper;
        window.HrsServer = HrsServer;
        window.HrsMsg = HrsMsg;
        window.HrsDate = HrsDate;
        window.HrsExt = HrsExt;
        window.HrsUser = HrsUser;
    }

    static {
        CustomScriptEnv.RegisterGlobalObj();
    }
}