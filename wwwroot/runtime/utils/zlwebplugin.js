/** 全局单实例对象，用于调网页组件接口(基于WebSocket)。 */
let zlWebProxyHelper = new ZLWebProxyHelper();

//网页组件前端js的内部版本号
const zlWebProxyVersion = '3.1.9';

/**
* 文件说明：调网页组件接口(基于WebSocket)
* 作者姓名：向中燕
* 创建日期：2021年08月02日
*/
function ZLWebProxyHelper() {

    if (this === window) { throw new Error('ZLWebProxyHelper 不能当函数执行，需要通过 new 关键字创建对象。'); }
    if (ZLWebProxyHelper._created == true) { throw new Error('请使用全局单实例对象 zlWebProxyHelper'); }
    ZLWebProxyHelper._created = true;

    //调网页组件的通信代理
    this._zlWebProxy;

    this._systemCode;
    this._lowestVersion;

    /** 事件委托：响应服务端推送的一般性事件消息。参数1：事件消息，参数2：事件类型 */
    this._onRemoteEvent;
    //事件委托：客户端连接成功
    this._onClientConnected;
    //事件委托：客户端连接断开
    this._onClientClosed;
    //事件委托：正在升级
    this._onUpgrading;
    //事件委托：升级完成。参数1：升级状态，0-升级失败，1-升级完成。
    this._onUpgraded;

    //处理离线状态的界面工具栏
    this._stateToolBar;

    //通知信息
    this._noticeBar;

    this.clientClosedEventHasBeenTriggered = false;

    /**
     * 初始化
     * @param {string} systemCode 业务系统编码。用于区分接入网页组件的业务系统，注意避免使用过于简短或者太泛化的名称，以免和其它业务系统的编码重复。
     * @param {number} lowestVersion 网页组件要求的最低版本号，可传入空值。
     * @param {number} timeoutSecond 调服务接口的超时时间(秒)，空值表示不启用超时检查。
     * @param {string} rptServerUrl 报表服务器地址：http://<IP地址>:端口。如果不使用报表服务相关功能，可以传入空值。
     * @param {string} appendUrl 直接追加到url末尾的扩展参数，可传入空值。
     * @param {string} serverUrl 网页组件的服务端url。用于网页组件未安装时，主动提示用户下载安装文件。可传入空值，禁用该功能。
     * @param {string} pluginNames 依赖的插件名称，多个插件用分隔符“|”。传入该参数，可以使网页组件客户端提前加载插件，提高首次调用性能。
     * @param {boolean} disableToolBar 是否禁用状态工具栏，该工具栏用于网页组件未连接时显示警告信息，并请提供快速启动操作。
     * @return {void}
     */
    this.initial = function (systemCode, lowestVersion, timeoutSecond, rptServerUrl, appendUrl = null, serverUrl = null, pluginNames = null, disableToolBar = false) {
        //AIO
        if (this._isAIO) {
            let command = {
                MsgType: "AIO",
                Action: "initzlwebplugin",
                Pars: {
                    systemCode: systemCode,
                    lowestVersion: lowestVersion,
                    timeoutSecond: timeoutSecond,
                    rptServerUrl: rptServerUrl,
                    appendUrl: appendUrl,
                    serverUrl: serverUrl,
                    pluginNames: pluginNames,
                    disableToolBar: disableToolBar
                }
            };
            window.aioExtend(command)
        }
        else {
            //非AIO浏览器
            if (this._zlWebProxy != null) {
                console.info('ZLWebProxyHelper.Initial() 不需要重复执行，已忽略本次调用。');
                return;
            }

            if (systemCode == null || systemCode == '') { throw new Error('systemCode 参数不能传入空值'); }
            this._systemCode = systemCode;

            if (lowestVersion == undefined || lowestVersion == '') { lowestVersion = null; }
            this._lowestVersion = lowestVersion;
            this.webToolServerUrl = serverUrl;

            //拼接到url中的初始参数
            let newAppendUrl = '/' + systemCode;

            if (pluginNames != null && pluginNames != '') {
                newAppendUrl = this._addParamToUrl(newAppendUrl, 'pluginNames', pluginNames);
            }

            if (rptServerUrl != null && rptServerUrl != '') {
                if (!rptServerUrl.startsWith('http://') && !rptServerUrl.startsWith('https://')) {
                    throw new Error('报表服务器地址 rptServerUrl 参数值格式错误。应传入 http:// 或 https:// 开头的 url 字符。');
                }
                newAppendUrl = this._addParamToUrl(newAppendUrl, 'rptServer', rptServerUrl);
            }
            if (appendUrl != null && appendUrl != '') {
                newAppendUrl = newAppendUrl + '&' + appendUrl;
            }
            //创建通信代理
            this._zlWebProxy = new ZLWebProxy(newAppendUrl, timeoutSecond);

            this._zlWebProxy.onClientConnected = this._clientConnected.bind(this);
            this._zlWebProxy.onClientClosed = this._clientClosed.bind(this);
            //订阅远程事件消息
            this._zlWebProxy.onHandleRemoteMsg = this._handleRemoteMsg.bind(this);
            //初始化界面工具栏
            if (disableToolBar !== true)
                this._stateToolBar = new ZLWebProxyStateToolBar(this.webToolServerUrl, this.startWebToolClient.bind(this), this.installWebToolClient.bind(this));
            if (this._stateToolBar == null) console.warn('网页组件[js version ' + zlWebProxyVersion + ']，未启用状态工具栏。该工具栏用于网页组件未连接时显示警告信息，并请提供快速启动操作。');

            console.info('网页组件[js version ' + zlWebProxyVersion + ']，正在连接...');
            //尝试连接网页组件
            this._zlWebProxy.tryOpen();

            let timerStart = setTimeout(function () {
                clearTimeout(timerStart);

                if (!this._isAIO) {
                    if (this._zlWebProxy !== null && this._zlWebProxy.connected === true)
                        return;
                    if (this.onClientClosed != null && !this.clientClosedEventHasBeenTriggered) {
                        this.clientClosedEventHasBeenTriggered = true;
                        this.onClientClosed();
                    }
                }
            }.bind(this), 6 * 1000);
        }
    }

    this._addParamToUrl = function (oldUrl, paramName, paramValue) {

        let newUrl = oldUrl;
        if (newUrl.indexOf('?') < 0) { newUrl += '?'; }

        //如果url中已有'?'，但不是在末尾，说明已存在其它参数，要加分隔符。
        if (!newUrl.endsWith('?')) {
            newUrl += '&';
        }

        newUrl += paramName;
        newUrl += '=';
        newUrl += paramValue;
        return newUrl;
    }

    /**
    * 调网页组件的接口
    * @param {string} actionName 要调用的接口。格式：组件类型.接口名称
    * @param {any} inputParam 目标方法输入参数
    * @param {object} extendParam 和业务调用无关的扩展参数，可以不传参或传空值，用于控制命令如何执行。目前支持的扩展参数：Level：日志等级；Mode：是否队列模式；timeoutSecond：超时时间(秒)，优先级高于初始化方法设置的超时时间；Tag：任意值。
    * @return {Promise} 返回 Promise 对象
    */
    this.execute = function (actionName, inputParam, extendParam) {
        if (this._isAIO) {
            return new Promise(async (resolve, reject) => {
                try {
                    let data = {};
                    let index = actionName.indexOf('.');
                    if (index >= 0) {
                        //解析组件类型和接口名称
                        data.MsgType = actionName.substr(0, index);
                        data.Action = actionName.substr(index + 1);
                    }
                    else {
                        data.Action = actionName;
                    }
                    data.Pars = inputParam;
                    this._appendExtendParam(data, extendParam);
                    let result = await window.aioExtend(data, true);

                    //判断返回是完整消息内容
                    if (result && result.success !== undefined && result.result !== undefined && result.detail !== undefined) {
                        if (result.success) {
                            resolve(result.result);
                        }
                        else {
                            reject(new zlWebPluginError(result.warning_msg ? result.warning_msg : result.error_msg, result.detail, result.helper_msg, null, result.warning_msg));
                        }
                    }
                    else {
                        resolve(result);
                    }
                } catch (e) {
                    let inputParamStr = '';
                    try {
                        if (typeof inputParam !== 'string')
                            inputParamStr = JSON.stringify(inputParam);
                        else
                            inputParamStr = inputParam;
                    } catch {
                        inputParamStr = '<入参 inputParam 无法序列化为字符串>';
                        try {
                            console.info(inputParam);
                        } catch {
                        }
                    }
                    console.error('执行网页组件命令发生了异常。actionName：' + actionName + '\r\ninputParam：' + inputParamStr);

                    if (e.constructor === Error)
                        reject(e);
                    else if (typeof e == "object" && e.success != undefined)
                        reject(new zlWebPluginError(`${e.error_msg}`, e.detail, e.helper_msg, e.error_code, e.warning));
                    else
                        reject(new Error(e));
                }
            });
        }
        else {
            if (this._zlWebProxy == null) {
                return new Promise(function (resolve, reject) { reject(new Error('zlWebProxyHelper没有初始化，请执行 zlWebProxyHelper.initial()。')); });
            }

            if (extendParam == null) { extendParam = {}; }
            if (!(extendParam instanceof Object) || extendParam instanceof Array) {
                return new Promise(function (resolve, reject) { reject(new Error('extendParam 参数值应传入json对象')); });
            }

            extendParam.BizCode = this._systemCode;
            extendParam.Ver = this._lowestVersion;

            return this._zlWebProxy.execute(actionName, inputParam, extendParam);
        }
    }

    /**
     * 调用网页组件接口（回调函数方式）
     * @param {object} callbackPara 一张纸病历系统的特殊处理，可传入空值。把接口返回值经过特殊的预处理并且与callbackPara对象合并后，再传入 successCallback 回调函数。
     */
    this.Exec = function (pars, successCallback, errorCallback, callbackPara) {

        let params = JSON.parse(pars);
        let actionName = params.Action || params.action;
        let inputParam = params.Pars || params.pars;
        //启用兼容模式获取接口返回值
        params.compatibleMode = true;

        try {
            this.execute(actionName, inputParam, params).then(function (data) {

                //接口执行成功
                //todo：对一张纸系统硬编码的数据预处理逻辑，处理逻辑应该由调用方传入委托方法。
                if (callbackPara != null) {

                    data = data[0];
                    let result = callbackPara;
                    result.msgout = data;

                    if (typeof data == "boolean") {
                        result.msgout = data == true ? 1 : 0;
                    }
                    else if (zlnvl(data).toLowerCase() == "false" || zlnvl(data).toLowerCase() == "true") {
                        result.msgout = zlnvl(data).toLowerCase() == "true" ? 1 : 0;
                    }

                    if (successCallback != null) { successCallback(result); }
                }
                else {
                    if (successCallback != null) { successCallback(data[1], data[2]); }
                }
            }.bind(this)).catch(function (error) {
                //接口执行出错
                let errormsg = error;
                if (error instanceof Error) { errormsg = error.message; }
                if (errorCallback)
                    errorCallback(errormsg, error);
            }.bind(this));
        } catch (ex) {
            if (errorCallback)
                errorCallback(ex.message, ex);
        }
    };

    //将扩展参数 extendParam，合并到data对象。
    this._appendExtendParam = function (data, extendParam) {

        if (extendParam == null) { return; }
        if (!(extendParam instanceof Object) || extendParam instanceof Array) {
            throw new Error("extendParam 参数值应传入一个json对象");
        }

        let attrNames = Object.keys(extendParam);
        for (let attrName of attrNames) {
            if (attrName.toLowerCase() == 'msgid')
                continue;

            data[attrName] = extendParam[attrName];
        }
    }

    /**
     * 检查主版本是否满足依赖版本：
     */
    this.getMainVersion = function () {
        try {
            return this.execute("Common.getmainver")
        } catch (e) {
            throw e;
        }
    }

    /**
     * 检查Html打印依赖环境
     */
    this.checkHtmlPrintENV = function () {
        try {
            return this.execute("Common.checkhtmlprintenv");
        } catch (e) {
            throw e;
        }
    }

    this._clientConnected = function () {
        //标记网页组件客户端已经安装
        localStorage.setItem('zlWebToolInstalled', true);

        try {
            if (this._stateToolBar != null)
                this._stateToolBar.hideToolBar();
        }
        catch (ex) {
            console.error(ex);
        }

        if (this._isUpgrading == true) {
            this._isUpgrading = false;

            if (this.onUpgraded != null) {
                this.onUpgraded(1);
            }
        }

        this.clientClosedEventHasBeenTriggered = false;

        if (this.onClientConnected != null) {
            this.onClientConnected();
        }
    }

    this._clientClosed = function () {

        try {
            if (this._stateToolBar != null) {
                if (this._noticeBar != null) {
                    this._noticeBar._clickCloseBtnHandler();
                }
                this._stateToolBar.showToolBar();
            }
        }
        catch (ex) {
            console.error(ex);
        }

        if (this.onClientClosed != null && !this.clientClosedEventHasBeenTriggered) {
            this.clientClosedEventHasBeenTriggered = true;
            this.onClientClosed();
        }
    }

    //处理远程消息中的事件消息
    this._handleRemoteMsg = function (data) {

        if (data == null || data.action == null) { return; }
        if (data.action == 'beupgrade') {

            if (this.onUpgrading != null) {
                this._isUpgrading = true;
                this.onUpgrading();
            }
        }
        else if (data.action == 'upgraded') {

            if (this.onUpgraded != null) {
                this.onUpgraded(data.success ? 1 : 0);
            }
        }
        else if (data.action == 'activepush') {
            //处理连接成功推送环境检查信息
            if (data.tag == "_opencheckenv") {

                if (this._noticeBar == undefined) {
                    this._noticeBar = new ZLWebProxyStateNoticeBar();
                }
                this._noticeBar.showMsg(data.result, 0);
                return;
            }

            if (this.onRemoteEvent != null) {
                let eventType = null;
                if (data != null) { eventType = data.tag; }
                this.onRemoteEvent(data, eventType);
            }
        }
    }

    //是否AIO浏览器
    this._isAIO = window.aioVersion != undefined;

    /**
     * 检查服务地址是否有效
     * @param {any} serverUrl
     */
    this._checkServerUrlUsable = function () {
        let result = false;
        let serverUrl = this.webToolServerUrl;
        if (serverUrl && serverUrl.length > 0) {
            if (!serverUrl.endsWith('/')) {
                serverUrl += '/';
            }
            //todo：判断服务地址是否有效
            //result = true;
        }
        return result;
    }

    this.startWebToolClient = function () {
        if (typeof CEFAPI != "undefined") {
            CEFAPI.trigger("zlcs", "zlcs://start");
        }
        else {
            this._startBtnClicked = true;
            let a = document.createElement('a');
            a.href = "zlcs://start";
            a.click();
        }
    }

    //事件：安装网页组件
    this.installWebToolClient = function () {
        if (this.webToolServerUrl == null || this.webToolServerUrl == '') {
            alert("本系统没有配置网页组件升级服务地址\r\n请联系管理员获取安装包");
            return;
        }

        let installed = localStorage.getItem("zlWebToolInstalled");
        if (installed === 'true') {
            let msg = '网页组件已安装，建议点击“启动网页组件”按钮。\r\n确定要重新安装？';
            if (this._startBtnClicked === true) {
                msg = '网页组件已安装，确定要重新安装？';
            }
            if (confirm(msg) == false) { return; }
        }
        let url = ``;
        if (this._isWindows() === true) {
            url = this.webToolServerUrl + "/webplugin/中联网页组件-引导程序.exe?v=" + (new Date()).getTime();
        }
        else {
            url = this.webToolServerUrl + "/webplugin/zlwebtool.deb?v=" + (new Date()).getTime();
        }
        if (typeof CEFAPI != "undefined") {
            CEFAPI.trigger("zlcs", url);
        }
        else {
            let a = document.createElement('a');
            a.href = url
            a.click();
        }
    }

    //当前运行环境是否 Windows 操作系统
    this._isWindows = function () {
        return navigator.userAgent.match(/Windows/i) ? true : false;
    }
}

//** 事件委托：响应服务端推送的一般性事件消息。参数1：事件消息，参数2：事件类型 */
Object.defineProperty(ZLWebProxyHelper.prototype, 'onRemoteEvent', {
    get() {
        if (this._isAIO)
            return window.aioExtend.onRemoteEvent;
        else
            return this._onRemoteEvent;
    },
    set(value) {
        if (this._isAIO)
            window.aioExtend.onRemoteEvent = value;
        else
            this._onRemoteEvent = value;
    }
})
//事件委托：客户端连接成功
Object.defineProperty(ZLWebProxyHelper.prototype, 'onClientConnected', {
    get() {
        if (this._isAIO)
            return window.aioExtend.onClientConnected;
        else
            return this._onClientConnected;
    },
    set(value) {
        if (this._isAIO)
            window.aioExtend.onClientConnected = value;
        else
            this._onClientConnected = value;
    }
})
//事件委托：客户端连接断开
Object.defineProperty(ZLWebProxyHelper.prototype, 'onClientClosed', {
    get() {
        if (this._isAIO)
            return window.aioExtend.onClientClosed;
        else
            return this._onClientClosed;
    },
    set(value) {
        if (this._isAIO)
            window.aioExtend.onClientClosed = value;
        else
            this._onClientClosed = value;
    }
})
//事件委托：正在升级
Object.defineProperty(ZLWebProxyHelper.prototype, 'onUpgrading', {
    get() {
        if (this._isAIO)
            return window.aioExtend.onUpgrading;
        else
            return this._onUpgrading;
    },
    set(value) {
        if (this._isAIO)
            window.aioExtend.onUpgrading = value;
        else
            this._onUpgrading = value;
    }
})
//事件委托：升级完成。参数1：升级状态，0-升级失败，1-升级完成。
Object.defineProperty(ZLWebProxyHelper.prototype, 'onUpgraded', {
    get() {
        if (this._isAIO)
            return window.aioExtend.onUpgraded;
        else
            return this._onUpgraded;
    },
    set(value) {
        if (this._isAIO)
            window.aioExtend.onUpgraded = value;
        else
            this._onUpgraded = value;
    }
})

//当前连接状态
Object.defineProperty(ZLWebProxyHelper.prototype, 'connected', {
    get() {
        if (this._isAIO) {
            return window.aioExtend.connected;
        }
        else {
            if (this._zlWebProxy == null) { return false; }
            return this._zlWebProxy.connected;
        }
    }
})

//是否正在升级
Object.defineProperty(ZLWebProxyHelper.prototype, 'isUpgrading', {
    get() {
        if (this._isAIO) {
            return window.aioExtend.isUpgrading;
        }
        else {
            if (this._isUpgrading == null) { return false; }
            return this._isUpgrading;
        }
    }
})

/**
 * 网页组件的前端通信代理。负责调度备用端口，和管理连接状态，不包含网页组件的业务处理。
 * @param {string} appendUrl 追加到url末尾的扩展参数
 * @param {number} executeTimeoutSecond 调服务接口的超时时间(秒)，空值表示不启用超时检查。
 */
function ZLWebProxy(appendUrl, executeTimeoutSecond) {

    if (this === window) { throw new Error('ZLWebProxy 不能当函数执行，需要通过 new 关键字创建对象。'); }
    //当前连接对象
    this._zlWebSocket = null;

    //网页组件的备用端口列表。代理服务启动时，将选取其中一个没有被其它进程占用的端口。
    this._portList = [8770, 8780, 8790];

    //如果有值，表示正在尝试连接备用端口号。用 Date 值，记录发起重试时的时间戳。
    this._tryOpenRunning = null;

    //事件委托：客户端连接成功
    this.onClientConnected;
    //事件委托：客户端连接断开
    this.onClientClosed;
    //事件委托：处理收到的远程消息
    this.onHandleRemoteMsg;

    //尝试连接备用端口列表。同时对多个端口发出连接请求，取最先连接成功的端口。
    this.tryOpen = function () {
        //已经存在运行中的 WebSocket。要再次执行 this.tryOpen，需要先执行 this.close，重置相关状态。
        if (this._zlWebSocket != null) { return; }
        //正在执行端口重试操作，避免同时发起多轮端口重试操作。
        if (this._tryOpenRunning != null) { return; }

        //发起调用时，记录时间戳。表示端口重试操作正在执行。
        let timeStamp = new Date();
        this._tryOpenRunning = timeStamp;

        //首先尝试最近连接成功的端口
        let lastPort = this._getLastPort();
        if (lastPort == null) { lastPort = this._portList[0]; }
        let url = this._getUrl(lastPort);
        let firstSocket = new ZLWebSocket(url, executeTimeoutSecond);

        firstSocket.openAsync(5).then(function () {
            //校验时间戳，判断本轮端口连接操作是否作废。
            if (this._tryOpenRunning != timeStamp) {
                firstSocket.close();
                return;
            }

            //连接成功后，将临时的 firstSocket 设置为正式生效的对象。
            this._setSuccessWebSocket(firstSocket, lastPort);

        }.bind(this)).catch(function (ex) {
            //连接失败
            firstSocket.close();
            //校验时间戳，判断本轮端口连接操作是否作废。
            if (this._tryOpenRunning != timeStamp) { return; }

            //同时对各个备用端口发起连接请求。
            for (let port of this._portList) {
                this._tryOpenOnePort(port, timeStamp);
            }

        }.bind(this));
    }

    //异步连接指定端口，直到连接成功。
    this._tryOpenOnePort = function (port, timeStamp) {

        if (port == null) { throw new Error('输入参数 port 不能传入空值'); }
        if (timeStamp == null) { throw new Error('输入参数 timeStamp 不能传入空值'); }

        let url = this._getUrl(port);
        let tempSocket = new ZLWebSocket(url, executeTimeoutSecond);

        tempSocket.openAsync(5).then(function () {
            //校验时间戳，判断本轮端口连接操作是否作废。
            if (this._tryOpenRunning != timeStamp) {
                tempSocket.close();
                return;
            }

            //连接成功后，将临时的 tempSocket 设置为正式生效的对象。
            this._setSuccessWebSocket(tempSocket, port);

        }.bind(this)).catch(function (ex) {
            //连接失败
            tempSocket.close();
            //校验时间戳，判断本轮端口连接操作是否作废。
            if (this._tryOpenRunning != timeStamp) { return; }
            //是否已经有其它端口连接成功
            if (this._zlWebSocket != null) { return; }

            //间隔 1 秒后继续重试
            let timerID = setTimeout(function () {
                clearTimeout(timerID);
                //递归调用点
                this._tryOpenOnePort(port, timeStamp);
            }.bind(this), 1 * 1000);

        }.bind(this));
    }

    //将连接成功的临时 WebSocket 对象，转为正式使用的对象。
    this._setSuccessWebSocket = function (successWebSocket, port) {

        //重置时间戳，使其它正在运行的端口重试操作，作废。并且重新开放对 tryOpen 的调用。
        this._tryOpenRunning = null;

        //已经存在连接成功的 WebSocket 
        if (this._zlWebSocket != null) {
            successWebSocket.close();
            return;
        }
        this._zlWebSocket = successWebSocket;
        this._saveSuccessPort(port);

        //注册相关事件
        this._zlWebSocket.onClientClosed = this._clientClosed.bind(this);
        this._zlWebSocket.onHandleRemoteMsg = function (data) {
            if (this.onHandleRemoteMsg != null) { this.onHandleRemoteMsg(data); }
        }.bind(this);

        //再次校验连接状态
        let timerID = setTimeout(function () {
            clearTimeout(timerID);
            if (this.connected === true) {
                console.info('网页组件[js version ' + zlWebProxyVersion + ']，连接成功：' + this._zlWebSocket.url);
                //触发事件：连接成功
                if (this.onClientConnected != null) { this.onClientConnected(); }
            }
            else {
                //重新开始执行端口重试
                this.close();
                this.tryOpen();
            }
        }.bind(this), 0);
    }

    //关闭连接
    this.close = function () {

        this._tryOpenRunning = null;
        if (this._zlWebSocket != null) {

            let webSocket = this._zlWebSocket;
            this._zlWebSocket = null;

            //先 close()，使 onClientClosed 事件触发，再反注册。
            webSocket.close();
            webSocket.onClientClosed = null;
            webSocket.onClientConnected = null;
            webSocket.onHandleRemoteMsg = null;
        }
    }

    //响应事件：_zlWebSocket 断开连接
    this._clientClosed = function () {

        //this._zlWebSocket == null，表示主动执行 this.close 导致的连接关闭，不触发自动重连。
        if (this._zlWebSocket != null) {

            this.close();
            //开始尝试连接备用端口
            this.tryOpen();
            console.info("网页组件，正在重连。");
        }

        //触发事件
        if (this.onClientClosed != null) {
            this.onClientClosed();
        }
    }

    //将端口号，转换为调 WebSocket 服务的 Url。
    this._getUrl = function (port) {
        let url = 'ws://127.0.0.1:' + port;
        if (appendUrl == null || appendUrl == '') {
            return url;
        }

        if (!appendUrl.startsWith('/') && !appendUrl.startsWith('\\')) {
            url += '/';
        }

        url += appendUrl;
        return url;
    }

    //记录最近一次连接成功的端口号
    this._saveSuccessPort = function (port) {
        if (port == null || port == '') {
            localStorage.removeItem('zlWebToolPort');
            return;
        }
        localStorage.setItem('zlWebToolPort', port);
    }

    //获取最近连接成功的端口号
    this._getLastPort = function () {
        try {
            let port = localStorage.getItem('zlWebToolPort');
            if (port == null || port == '') { return null; }
            port = Number(port);
            if (Number.isNaN(port) || port < 0 || port > 65535) { return null; }
            return port;
        }
        catch (ex) {
            console.error(ex);
            return null;
        }
    }

    //调用转发
    this.execute = function (actionName, inputParam, extendParam) {
        return this._zlWebSocket.execute(actionName, inputParam, extendParam);
    }
}

//当前连接状态
Object.defineProperty(ZLWebProxy.prototype, 'connected', {
    get() {
        if (this._zlWebSocket == null) { return false; }
        return this._zlWebSocket.connected;
    }
})

/** 封装对 WebSocket 的调用，一个 ZLWebSocket 实例只映射一个服务端口。只负责连接，和消息收/发。*/
function ZLWebSocket(url, executeTimeoutSecond) {

    if (this === window) { throw new Error('ZLWebSocket 不能当函数执行，需要通过 new 关键字创建对象。'); }
    this._webSocket = null;

    //调服务端方法的超时时间(秒)。空值表示不启用超时检查
    this._executeTimeoutSecond = null;

    //事件委托：客户端连接成功
    this.onClientConnected;
    //事件委托：关闭事件
    this.onClientClosed;
    //事件委托：处理收到的远程消息
    this.onHandleRemoteMsg;

    //检查超时时间
    this._checkTimeout = function (second) {
        if (second == null || second == '') { return; }
        let value = Number(second);
        if (isNaN(value)) {
            throw new Error('超时时间参数，不是有效的数字：' + second);
        }
        else if (value < 1 || value > 180) {
            throw new Error('超时时间参数,有效值范围：1 - 180秒');
        }
    }

    this._initial = function () {

        let WebSocket = window.WebSocket || window.MozWebSocket;
        if (WebSocket == null) { throw new Error('浏览器不支持 WebSocket'); }

        if (url == null || url == '') { throw new Error('url 参数是空值'); }
        this.url = url;

        if (executeTimeoutSecond != null && executeTimeoutSecond != '') {
            this._checkTimeout(executeTimeoutSecond);
            this._executeTimeoutSecond = executeTimeoutSecond;
        }
    }
    //初始化
    this._initial();

    //打开连接。timeoutSecond：连接超时时间(秒)
    this.openAsync = function (timeoutSecond) {

        //标记是否执行过openAsync方法
        this._opened = true;
        return this._openAsyncCore(timeoutSecond).then(function () {
            //_webSocket 连接成功后，重新注册事件。
            this._webSocket.onerror = this._onError.bind(this);
            this._webSocket.onclose = this._onClose.bind(this);
            this._webSocket.onmessage = this._onMessage.bind(this);
            this._webSocket.onopen = null;
            //触发事件
            if (this.onClientConnected != null) { this.onClientConnected(); }
        }.bind(this));
    }

    //打开连接。timeoutSecond：超时时间(秒)
    this._openAsyncCore = function (timeoutSecond) {

        if (this._webSocket != null) {
            return new Promise(function (resolve, reject) { reject(new Error('连接已存在，禁止重复执行 openAsync。')); });
        }

        if (timeoutSecond == null) { timeoutSecond = 3; }
        if (timeoutSecond <= 0) { timeoutSecond = 1; }
        if (timeoutSecond > 60) { timeoutSecond = 60; }

        return new Promise(function (resolve, reject) {

            let WebSocket = window.WebSocket || window.MozWebSocket;
            this._webSocket = new WebSocket(this.url);
            let isTimeoutHandled = false;

            //超时检查
            if (this._connectTimmerID != null) { clearTimeout(this._connectTimmerID); }
            this._connectTimmerID = setTimeout(function () {

                clearTimeout(this._connectTimmerID);
                delete this._connectTimmerID;
                if (this.connected === true) { return; }

                isTimeoutHandled = true;
                this.close();
                reject(new Error('连接超时：' + this.url));
            }.bind(this), timeoutSecond * 1000);

            //连接失败
            this._webSocket.onerror = function () {

                //连接超时后强制close，会触发onerror事件。忽略这个onerror事件。
                if (isTimeoutHandled === true) { return; }

                clearTimeout(this._connectTimmerID);
                delete this._connectTimmerID;
                this.close();
                reject(new Error('连接失败：' + this.url));
            }.bind(this);

            //连接成功
            this._webSocket.onopen = function () {

                clearTimeout(this._connectTimmerID);
                delete this._connectTimmerID;
                resolve();
            }.bind(this);
        }.bind(this));
    }

    //关闭连接
    this.close = function () {

        if (this._webSocket != null) {

            let wSocket = this._webSocket;
            this._webSocket = null;

            //先close()，使 onclose 事件触发，再反注册事件。
            wSocket.close();
            wSocket.onclose = null;
            wSocket.onerror = null;
            wSocket.onopen = null;
            wSocket.onmessage = null;
        }

        //释放超时定时器
        if (this._connectTimmerID != null) {
            clearTimeout(this._connectTimmerID);
            delete this._connectTimmerID;
        }

        //释放超时定时器
        for (let attrName in this._msgHandlerCache) {
            let timerID = this._msgHandlerCache[attrName].timerID;
            if (timerID == null) { continue; }
            clearTimeout(timerID);
        }
        //清除消息处理器
        this._msgHandlerCache = {};
    }

    //响应 onerror 事件
    this._onError = function (event) {
        console.error('连接出错：' + this.url);
    }

    //响应 onclose 事件
    this._onClose = function (event) {
        console.error('连接已关闭：' + this.url);
        //触发连接关闭事件
        if (this.onClientClosed != null) {
            this.onClientClosed();
        }
    }

    //#region ========== 调用WebSocket服务接口  ==========

    //异步消息处理器。key：消息的唯一标识，value：暂存Promise对象的resolve和reject。
    this._msgHandlerCache = {};

    /**
     * 调用WebSocket服务接口
     * @param {string} actionName 要调用的接口。格式：组件类型.接口名称
     * @param {any} inputParam 目标方法输入参数
     * @param {object} extendParam 和业务调用无关的扩展参数，可传入空值。
     * @return {Promise} 返回 Promise 对象
     */
    this.execute = function (actionName, inputParam, extendParam) {

        if (ZLWebSocket.Debug === true || ZLWebSocket.Debug === 1) { console.info('调网页组件接口：' + actionName); }
        let newMsgID = this._newGUID();
        //组装要 send 的消息对象
        let data = {};
        data.MsgId = newMsgID;

        let index = actionName.indexOf('.');
        if (index >= 0) {
            //解析组件类型和接口名称
            data.MsgType = actionName.substr(0, index);
            data.Action = actionName.substr(index + 1);
        }
        else {
            data.Action = actionName;
        }
        data.Pars = inputParam;
        this._appendExtendParam(data, extendParam);
        data = JSON.stringify(data);

        let compatibleMode = false;
        //使用兼容模式输出接口返回值
        if (extendParam.compatibleMode === true) {
            compatibleMode = true;
        }

        return new Promise(function (resolve, reject) {

            if (actionName == null || actionName == '' || actionName.constructor != String) {
                reject(new Error('actionName 参数值无效'));
                return;
            }
            if (!(this._opened === true)) {
                reject(new Error('网页组件未打开连接：' + this.url));
                return;
            }
            if (this.connected == false) {
                reject(new Error('网页组件未连接成功：' + this.url));
                return;
            }

            if (this._msgHandlerCache[newMsgID] != null) {
                reject(new Error('消息ID值重复：' + newMsgID));
                return;
            }

            //超时检查
            let timerID = null;
            let second = this._getTimeoutFromExtendParam(extendParam);
            if (second != null && second != '') {
                timerID = setTimeout(function () {
                    clearTimeout(timerID);
                    if (this._msgHandlerCache[newMsgID] == null) { return; }
                    delete this._msgHandlerCache[newMsgID];

                    //通知后续函数链执行异常处理，但服务端的接口方法可能没有终止运行。
                    reject(new Error('接口“' + handler.actionName + '”执行超时'));
                }.bind(this), second * 1000);
            }

            //创建异步消息处理器
            let handler = {};
            handler.id = newMsgID;
            handler.actionName = actionName;
            handler.resolve = resolve;
            handler.reject = reject;
            handler.timerID = timerID;
            handler.compatibleMode = compatibleMode;
            this._msgHandlerCache[newMsgID] = handler;

            //通知WebSocket服务端执行接口方法
            this._webSocket.send(data);
        }.bind(this)).catch(function (ex) {
            console.error('调网页组件接口出错[' + actionName + ']');
            if (ex.warn != null) {
                if (ex.warn) {
                    console.warn(ex.toString());
                }
                else {
                    console.error(ex.toString());
                }
            }
            else
                console.error(ex);
            throw ex;
        }.bind(this));
    }

    this._getTimeoutFromExtendParam = function (extendParam) {

        if (extendParam == null) { return this._executeTimeoutSecond; }
        let newTimeout = extendParam.timeoutSecond;
        if (newTimeout !== undefined) {
            this._checkTimeout(newTimeout);
            return newTimeout;
        }

        return this._executeTimeoutSecond;
    }

    //处理异步消息
    this._onMessage = function (response) {

        if (ZLWebSocket.Debug === true || ZLWebSocket.Debug === 1) {
            console.info('收到WebSocket消息：');
            console.info(response);
        }
        if (response == null || response.data == null || response.data == '') { return; }

        let data = JSON.parse(response.data);
        //触发事件
        try {
            if (this.onHandleRemoteMsg != null) {
                this.onHandleRemoteMsg(data);
            }
        }
        catch (ex) {
            console.error(ex);
        }

        //取出异步消息处理器
        let handler = this._msgHandlerCache[data.msg_id];
        if (handler == null) { return; }
        delete this._msgHandlerCache[data.msg_id];
        //释放检查超时的定时器
        if (handler.timerID != null) { clearTimeout(handler.timerID); }

        //执行后续函数链(resolve/reject)
        if (data.success === true || data.success === 1) {

            let result = data.result;
            //兼容模式。(老版本代码对外输出了最底层的websocket消息)
            if (handler.compatibleMode === true) {
                result = [];
                result[0] = data.result;
                result[1] = data;
                result[2] = response;
            }

            //异常
            if (data.warning && data.error_msg) {
                console.warn('调网页组件接口[' + data.action + ']警告：' + data.error_msg);
            }
            handler.resolve(result);
        }
        else {
            handler.reject(new zlWebPluginError(`${data.error_msg}`, data.detail, data.helper_msg, data.error_code, data.warning));
        }
    }

    //将扩展参数 extendParam，合并到data对象。
    this._appendExtendParam = function (data, extendParam) {

        if (extendParam == null) { return; }
        if (!(extendParam instanceof Object) || extendParam instanceof Array) {
            throw new Error("extendParam 参数值应传入一个json对象");
        }

        let attrNames = Object.keys(extendParam);
        for (let attrName of attrNames) {
            if (attrName.toLowerCase() == 'msgid')
                continue;

            data[attrName] = extendParam[attrName];
        }
    }

    //生成一个GUID字符串
    this._newGUID = function () {
        return (this._s4() + this._s4() + "-" + this._s4() + "-" + this._s4() + "-" + this._s4() + "-" + this._s4() + this._s4() + this._s4());
    }

    this._s4 = function () {
        return (((1 + Math.random()) * 0x10000) | 0).toString(16).substring(1);
    }

    //#endregion 调用服务端方法
}

//当前连接状态
Object.defineProperty(ZLWebSocket.prototype, 'connected', {
    get() {
        if (this._webSocket == null) { return false; }
        return this._webSocket.readyState == WebSocket.OPEN;
    }
})

//静态属性：打开调试模式
ZLWebSocket.Debug = false;

//#region ========== 访问读卡器  ==========

function CardReader() {

    if (this === window) { throw new Error('CardReader 不能当函数执行，需要通过 new 关键字创建对象。'); }

    //记录调读卡器接口所需的参数
    this._param;

    /**
     * 尝试访问读卡器，直到读取到卡片信息，或触发超时异常。不传 timeout 表示无限期等待，直到取到卡片信息。可以主动调 close() 终止读卡。
     * @param {string} actionName 要调用的设备接口。格式：类型名称.接口名称
     * @param {any} inputParam 目标方法输入参数
     * @param {any} timeoutSecond 本次调用的超时时间(秒)。有效值范围：10 - 600 秒。缺省为空值，表示无超时期限，直到读到卡片信息或主动调close()为止。
     */
    this.tryReadAsync = function (actionName, inputParam, timeoutSecond) {

        return new Promise(function (resolve, reject) {

            if (this._param != null) {
                reject('正在读卡，请勿重复调用。');
                return;
            }

            if (timeoutSecond != null && (timeoutSecond < 10 || timeoutSecond > 600)) {
                reject('timeoutSecond 参数值无效：' + timeoutSecond + '。有效值范围：10 - 600 秒，或传空值。');
                return;
            }

            this._param = {};
            this._param.resolve = resolve;
            this._param.actionName = actionName;
            this._param.inputParam = inputParam;

            //启动检查超时的定时器
            if (timeoutSecond != null) {
                let timerID = setTimeout(function () {

                    clearTimeout(timerID);

                    if (this._param == null) { return; }
                    this.close();
                    reject('读卡超时');
                }.bind(this), timeoutSecond * 1000);
                this._param.timerID = timerID;
            }

            //开始读卡
            this._readCore();
        }.bind(this));
    }

    //尝试访问读卡器
    this._readCore = function (delaySecond = 0) {

        //读卡间隔时间
        if (delaySecond < 0) { delaySecond = 0; }
        if (delaySecond > 3000) { delaySecond = 3000; }

        //间隔 1 秒访问一次读卡器
        let timerID = setTimeout(function () {

            clearTimeout(timerID);
            if (this._param == null) { return; }

            let currentParam = this._param;
            zlWebProxyHelper.execute(this._param.actionName, this._param.inputParam, null)
                .then(function (data) {
                    //注意：异步调用需要检查上下文环境是否已经发生了变化
                    if (this._param == null || this._param != currentParam) { return; }
                    if (data != null) {
                        //读取到了卡片信息，结束读卡并触发后续 Promise 函数链。
                        this._param.resolve(data);
                        this.close();
                    }
                    else {
                        //未取到值，继续尝试读卡。
                        this._readCore(1000);
                    }
                }.bind(this))
                .catch(function (ex) {

                    console.info(ex);
                    if (this._param == null) { return; }
                    //调用出错，继续尝试读卡。
                    this._readCore(1000);
                }.bind(this));

        }.bind(this), delaySecond);
    }

    /** 停止读卡 */
    this.close = function () {

        try {
            if (this._param != null && this._param.timerID != null) { clearTimeout(this._param.timerID); }
        }
        finally {
            this._param = null;
        }
    }
}

//#endregion 访问读卡器

//#region ========== 兼容老版本接口  ==========

/** 请使用全局单实例对象 zlWebProxyHelper 替换 zlWebPlugin。zlWebProxyHelper.execute()将返回Promise。*/
function zlWebPlugin(businessCode, relyVer, reconnect = true, checkSetup = true, ckzlcs = false, serverUrl = "http://192.168.0.190:8210", urltag = "", rptServer = null, disableToolBar = false, pluginNames = null) {
    console.warn('网页组件js，请使用全局单实例对象 zlWebProxyHelper 替换 zlWebPlugin。zlWebProxyHelper.execute()将返回Promise。');
    if (this === window) { throw new Error('zlWebPlugin 不能当函数执行，需要通过 new 关键字创建对象。'); }
    //初始化
    if (!(ckzlcs == true)) { serverUrl = null; }
    zlWebProxyHelper.initial(businessCode, relyVer, null, rptServer, urltag, serverUrl, pluginNames, disableToolBar);

    /**
     * 请使用全局单实例对象 zlWebProxyHelper 替换 zlWebPlugin。zlWebProxyHelper.execute()将返回Promise。
     * @param {object} callbackPara 一张纸病历系统的特殊处理，可传入空值。把接口返回值经过特殊的预处理并且与callbackPara对象合并后，再传入 successCallback 回调函数。
     */
    this.Exec = function (pars, successCallback, errorCallback, callbackPara) {

        let params = JSON.parse(pars);
        let actionName = params.Action || params.action;
        let inputParam = params.Pars || params.pars;
        //启用兼容模式获取接口返回值
        params.compatibleMode = true;

        try {
            zlWebProxyHelper.execute(actionName, inputParam, params).then(function (data) {

                //接口执行成功
                //todo：对一张纸系统硬编码的数据预处理逻辑，处理逻辑应该由调用方传入委托方法。
                if (callbackPara != null) {

                    data = data[0];
                    let result = callbackPara;
                    result.msgout = data;

                    if (typeof data == "boolean") {
                        result.msgout = data == true ? 1 : 0;
                    }
                    else if (zlnvl(data).toLowerCase() == "false" || zlnvl(data).toLowerCase() == "true") {
                        result.msgout = zlnvl(data).toLowerCase() == "true" ? 1 : 0;
                    }

                    if (successCallback != null) { successCallback(result); }
                }
                else {
                    if (successCallback != null) { successCallback(data[1], data[2]); }
                }
            }.bind(this)).catch(function (error) {
                //接口执行出错
                if (error instanceof Error) { error = error.message; }
                if (errorCallback)
                    errorCallback(error);
            }.bind(this));
        } catch (ex) {
            if (errorCallback)
                errorCallback(ex.message);
        }
    };

    //zlWebProxyHelper 断线后会自动重连，不需要实现该方法。
    this.Reconnect = function () { }

    /**
    * 打印报表
    * @param {any} rpt 报表参数
    * @param {any} successCallback 成功回调
    * @param {any} errorCallback 失败回调
    */
    this.PrintRpt = function (rpt, successCallback, errorCallback) {
        //新接口调用方法： zlWebProxyHelper.execute('rptprint', rpt).then().catch()
        if (rpt) {
            let msg = { "Action": "rptprint", "Pars": JSON.stringify(rpt) };
            this.Exec(JSON.stringify(msg), successCallback, errorCallback);
        }
    }

    //item 只允许是空值，或函数类型，否则抛出异常。
    this._checkFunc = function (item) {
        if (item == null) { return; }
        if (typeof (item) != 'function') { throw new error('参数应设置一个函数'); }
    }
}

Object.defineProperty(zlWebPlugin.prototype, 'RunState', { get() { return zlWebProxyHelper.connected; } })
Object.defineProperty(zlWebPlugin.prototype, 'UpgradeState', { get() { return zlWebProxyHelper.isUpgrading; } })

//事件委托：正在升级
Object.defineProperty(zlWebPlugin.prototype, 'onupgrading', { set(value) { this._checkFunc(value); zlWebProxyHelper.onUpgrading = value; } })
//事件委托：升级完成
Object.defineProperty(zlWebPlugin.prototype, 'onupgraded', { set(value) { this._checkFunc(value); zlWebProxyHelper.onUpgraded = value; } })
//事件委托：客户端连接成功
Object.defineProperty(zlWebPlugin.prototype, 'onclientopen', { set(value) { this._checkFunc(value); zlWebProxyHelper.onClientConnected = value; } })
//事件委托：客户端连接断开
Object.defineProperty(zlWebPlugin.prototype, 'onclientclose', { set(value) { this._checkFunc(value); zlWebProxyHelper.onClientClosed = value; } })
//事件委托：响应服务端推送的一般性事件消息。参数1：消息内容，参数2：事件类型
Object.defineProperty(zlWebPlugin.prototype, 'onactivepush', { set(value) { this._checkFunc(value); zlWebProxyHelper.onRemoteEvent = value; } })

//[已废除]事件委托：当所有端口连接失败
Object.defineProperty(zlWebPlugin.prototype, 'onAllPortFailed', { set(value) { } })
//[已废除] 事件委托：下载安装引导程序前触发
Object.defineProperty(zlWebPlugin.prototype, 'oninstallcheck', { set(value) { } })
//[已废除] 事件委托：一些特定的异常。参数1：异常类型，0-浏览器不支持WebSocket，1- 组件安装检查 ，2-组件版本过低。(新接口出错时，直接抛出异常。不再需要 onerror 事件)
Object.defineProperty(zlWebPlugin.prototype, 'onerror', { set(value) { } })

//#endregion 兼容老版本接口

//#region  ========== 自定义异常 ==========

function zlWebPluginError(message, detil, helper_msg, error_code, warn = false) {
    this.message = message;
    this.detil = detil;
    this.error_code = error_code;
    this.helper_msg = helper_msg;
    this.warn = warn;
    this.name = "zlWebPluginError";
}
zlWebPluginError.prototype = new Error();
zlWebPluginError.prototype.constructor = zlWebPluginError;
zlWebPluginError.prototype.toString = function () {
    return `Error:${this.message}${this.error_code ? `错误码：${this.error_code}` : ""}${this.detil ? `，详情：${this.detil}` : ""}；${this.helper_msg ? `(${this.helper_msg})` : ""}`;
}

//#endregion  ========== 自定义异常 ==========

//#region  ========== 处理未连接的状态 ==========

//界面工具条，用于显示离线状态，和用户操作：启动，安装。
function ZLWebProxyStateToolBar(serverUrl, funcStartWebToolClient, funcInstallWebToolClient) {

    if (this === window) { throw new Error('ZLWebProxyStateToolBar 不能当函数执行，需要通过 new 关键字创建对象。'); }

    //ToolBar 的当前显示状态。连接成功时显示，断开连接时隐藏。
    this._visible = false;
    //执行延迟隐藏的计时器
    this._timerID = null;

    //工具条是否以精简模式显示
    this._isSimpleBar = false;
    //网页组件服务地址
    this._serverUrl = serverUrl;

    //事件：点击主图标。使工具条在精简模式，和完整模式之间切换。
    this._clickIconHandler = function () {
        if (this._isSimpleBar === true) {
            this._changeToFullBar();
        }
        else {
            this._changeToSimpleBar();
        }
    }

    this.tryStartWebToolClient = funcStartWebToolClient;
    this._installWebToolClient = funcInstallWebToolClient;

    //事件：点击关闭按钮，使工具条切换为精简模式。
    this._clickCloseBtnHandler = function () {
        this._changeToSimpleBar();
    }

    //隐藏工具栏
    this.hideToolBar = function () {
        this._visible = false;
        this._setToolBarTitle('网页组件 - 已连接');
        //加载 icon
        this._setToolBarIcon(this.iconTypeEnum.success);
        //按钮可用性
        this._setBtnEnable(false);

        //延迟 3 秒后隐藏
        this._timerID = setTimeout(function () {
            if (this._timerID != null) { clearTimeout(this._timerID); }
            this._timerID = null;
            //在等待隐藏期间，重新调了显示方法。
            if (this._visible === true) { return; }
            let toolBar = document.getElementsByClassName('zlWebProxy_toolBar');
            if (toolBar == null || toolBar.length == 0) { return; }
            toolBar = toolBar[0];
            toolBar.style.display = 'none';
        }.bind(this), 3 * 1000);
    }

    //显示工具栏
    this.showToolBar = function () {
        this._visible = true;
        //关闭延迟隐藏定时器
        if (this._timerID != null) { clearTimeout(this._timerID); }
        this._timerID = null;

        this._createToolBar();
        this._checkWebToolIsInstalled();
        this._setToolBarTitle('网页组件 - 未连接');
        //加载 icon
        this._setToolBarIcon(this.iconTypeEnum.warn);
        //按钮可用性
        this._setBtnEnable(true);
        //显示
        let toolBarDiv = document.getElementsByClassName('zlWebProxy_toolBar')[0];
        toolBarDiv.style.display = 'block';
        //重置为完整显示模式
        this._changeToFullBar();
    }

    //创建工具栏的 html 元素
    this._createToolBar = function () {
        if (this.toolBarCreated == true) { return; }
        this.toolBarCreated = true;
        //1. 加载 css
        let style = document.createElement('style');
        style.type = 'text/css';
        style.innerHTML = this._css;
        document.head.appendChild(style);
        //2. 加载html
        let toolBarDiv = document.createElement('div');
        toolBarDiv.classList.add('zlWebProxy_toolBar');
        toolBarDiv.innerHTML = zlWebProxyHelper._checkServerUrlUsable() ? this._html : this._noIntallHtml;
        toolBarDiv.oncontextmenu = function () { return false; }
        document.body.appendChild(toolBarDiv);
        //3. 加载固定图标。动态变化的图标，显示时再加载。
        let btnClose = document.getElementsByClassName('zlWebProxy_toolBar_top_close');
        if (btnClose != null && btnClose.length > 0) {
            btnClose = btnClose[0];
            btnClose.innerHTML = this._closeSvg;
            btnClose.onclick = this._clickCloseBtnHandler.bind(this);
        }
        //4. 注册事件
        let iconDiv = document.getElementsByClassName('zlWebProxy_toolBar_mainIcon');
        if (iconDiv != null && iconDiv.length > 0) {
            iconDiv = iconDiv[0];
            iconDiv.onclick = this._clickIconHandler.bind(this);
        }
        //5. 注册展开事件
        let expBtn = document.getElementById("zlWebProxy_toolBar_bottom_Exp");
        if (expBtn != null) {
            expBtn.onclick = function () {
                if (!this.parentElement.classList.contains('open'))
                    this.parentElement.classList.add('open')
                else
                    this.parentElement.classList.remove("open")
                event.stopPropagation();
            }
            document.body.onclick = function () {
                expBtn.parentElement.classList.remove("open");
            }
        }
    }

    //是否已经安装过网页组件
    this._checkWebToolIsInstalled = function () {
        let btn1 = document.getElementsByClassName('zlWebProxy_toolBar_btn_start')[0];
        let btn2 = document.getElementsByClassName('zlWebProxy_toolBar_btn_install')[0];
        let installed = localStorage.getItem("zlWebToolInstalled");
        if (installed === 'true') {
            btn1.title = '如果点击“启动”按钮后无响应，可尝试重新安装网页组件。';
            btn2.innerHTML = '重新安装';
        }
        else {
            btn1.title = '如果点击“启动”按钮后无响应，网页组件可能未安装\r\n，请点击“安装”按钮下载安装包。';
            btn2.innerHTML = '安装';
        }

        btn2.title = '下载网页组件安装包';
    }

    //事件：尝试启动网页组件
    // this.tryStartWebToolClient = function () {
    //     if (typeof CEFAPI != "undefined") {
    //         CEFAPI.trigger("zlcs", "zlcs://start");
    //     }
    //     else {
    //         this._startBtnClicked = true;
    //         let a = document.createElement('a');
    //         a.href = "zlcs://start";
    //         a.click();
    //     }
    // }

    // //事件：安装网页组件
    // this._installWebToolClient = function () {

    //     if (zlWebProxyHelper.webToolServerUrl == null || zlWebProxyHelper.webToolServerUrl == '') {
    //         alert("本系统没有配置网页组件升级服务地址\r\n请联系管理员获取安装包");
    //         return;
    //     }

    //     let installed = localStorage.getItem("zlWebToolInstalled");
    //     if (installed === 'true') {
    //         let msg = '网页组件已安装，建议点击“启动网页组件”按钮。\r\n确定要重新安装？';
    //         if (this._startBtnClicked === true) {
    //             msg = '网页组件已安装，确定要重新安装？';
    //         }
    //         if (confirm(msg) == false) { return; }
    //     }
    //     let url = ``;
    //     if (this._isWindows() === true) {
    //         url = zlWebProxyHelper.webToolServerUrl + "/webplugin/中联网页组件-引导程序.exe?v=" + (new Date()).getTime();
    //     }
    //     else {
    //         url = zlWebProxyHelper.webToolServerUrl + "/webplugin/zlwebtool.deb?v=" + (new Date()).getTime();
    //     }
    //     if (typeof CEFAPI != "undefined") {
    //         CEFAPI.trigger("zlcs", url);
    //     }
    //     else {
    //         let a = document.createElement('a');
    //         a.href = url
    //         a.click();
    //     }
    // }

    //设置 ToolBar 标题
    this._setToolBarTitle = function (title) {
        let titleDiv = document.getElementsByClassName('zlWebProxy_toolBar_top_title');
        let iconDiv = document.getElementsByClassName('zlWebProxy_toolBar_mainIcon');

        if (titleDiv != null && titleDiv.length > 0) {
            titleDiv = titleDiv[0];
            titleDiv.innerHTML = title;
        }
        if (iconDiv != null && iconDiv.length > 0) {
            iconDiv = iconDiv[0];
            iconDiv.title = title;
        }
    }

    //设置 ToolBar 图标类型
    this._setToolBarIcon = function (iconType) {
        let iconDiv = document.getElementsByClassName('zlWebProxy_toolBar_mainIcon')[0];
        if (iconDiv == null) { return; }

        if (iconType == this.iconTypeEnum.success) {
            iconDiv.innerHTML = this._successSvg;
        }
        else if (iconType == this.iconTypeEnum.warn) {
            iconDiv.innerHTML = this._warnSvg;
        }
    }

    //设置 ToolBar 按钮可用性
    this._setBtnEnable = function (isEnable) {
        let startBtn = document.getElementsByClassName('zlWebProxy_toolBar_btn_start');
        let installBtn = document.getElementsByClassName('zlWebProxy_toolBar_btn_install');

        if (isEnable === true) {

            if (startBtn != null && startBtn.length > 0) {
                startBtn = startBtn[0];
                startBtn.onclick = function () {
                    this.tryStartWebToolClient();
                }.bind(this);
                startBtn.classList.remove('zlWebProxy_toolBar_btn_disable');
            }

            if (installBtn != null && installBtn.length > 0) {
                installBtn = installBtn[0];
                //未传入服务地址，则禁用按钮
                if (this._serverUrl) {
                    installBtn.onclick = function () {
                        this._installWebToolClient();
                    }.bind(this);
                    installBtn.classList.remove('zlWebProxy_toolBar_btn_disable');
                }
                else {
                    installBtn.classList.add('zlWebProxy_toolBar_btn_disable');
                }
            }
            let expBtn = document.getElementById("zlWebProxy_toolBar_bottom_Exp");
            if (expBtn != null) {
                expBtn.classList.remove('zlWebProxy_toolBar_btn_disable');
            }
        }
        else {
            if (startBtn != null && startBtn.length > 0) {
                startBtn = startBtn[0];
                startBtn.onclick = null;
                startBtn.classList.add('zlWebProxy_toolBar_btn_disable');
                startBtn.parentElement.classList.add('zlWebProxy_toolBar_btn_disable');
            }

            if (installBtn != null && installBtn.length > 0) {
                installBtn = installBtn[0];
                installBtn.onclick = null;
                installBtn.classList.add('zlWebProxy_toolBar_btn_disable');
            }
            let expBtn = document.getElementById("zlWebProxy_toolBar_bottom_Exp");
            if (expBtn != null) {
                expBtn.classList.add('zlWebProxy_toolBar_btn_disable');
            }
        }
    }

    //将工具条切换为简单模式
    this._changeToSimpleBar = function () {
        let toolBarDiv = document.getElementsByClassName('zlWebProxy_toolBar');
        if (toolBarDiv == null || toolBarDiv.length == 0) { return; }
        toolBarDiv = toolBarDiv[0];
        toolBarDiv.classList.add('zlWebProxy_toolBar_simple');
        this._isSimpleBar = true;
    }

    //this._changeToSimpleBar() 的逆向操作，将工具条切换为完整模式。
    this._changeToFullBar = function () {
        let toolBarDiv = document.getElementsByClassName('zlWebProxy_toolBar');
        if (toolBarDiv == null || toolBarDiv.length == 0) { return; }
        toolBarDiv = toolBarDiv[0];
        toolBarDiv.classList.remove('zlWebProxy_toolBar_simple');
        this._isSimpleBar = false;
    }

    //枚举：图标类型
    this.iconTypeEnum = Object.freeze({
        'success': 0,
        'warn': 1
    });

    //页面加载后超过 6 秒，如果还没有连上网页组件，显示警告状态。
    let timerIDForStart = setTimeout(function () {
        clearTimeout(timerIDForStart);
        if (!(zlWebProxyHelper.connected === true)) {
            this.showToolBar();
        }
    }.bind(this), 6 * 1000);

    //#region ========== 动态加载到界面的 html ==========

    this._html = '\
        <div class="zlWebProxy_toolBar_mainIcon" ></div >\
        <div class="zlWebProxy_toolBar_top" >\
            <span class="zlWebProxy_toolBar_top_title">网页组件 - 未连接</span>\
            <div class="zlWebProxy_toolBar_top_close"></div >\
        </div >\
        <div class="zlWebProxy_toolBar_bottom">\
            <button type="button" class="zlWebProxy_toolBar_btn zlWebProxy_toolBar_btn_start">启动网页组件</button>\
            <button type="button" class="zlWebProxy_toolBar_btn zlWebProxy_toolBar_btn_install">安装</button>\
        </div>';

    this._noIntallHtml = `<div class="zlWebProxy_toolBar_mainIcon" ></div >
        <div class="zlWebProxy_toolBar_top" >
            <span class="zlWebProxy_toolBar_top_title">网页组件 - 未连接</span>
            <div class="zlWebProxy_toolBar_top_close"></div>
        </div>
        <div class="zlWebProxy_toolBar_bottom">
            <div class="zlWebProxy_toolBar_btngroup">
              <button type="button" class="zlWebProxy_toolBar_btn_start tooBarbtn zlWebProxy_toolBar_btn-default" style="width: 150px;">启动网页组件</button>
              <button type="button" id="zlWebProxy_toolBar_bottom_Exp" class="tooBarbtn zlWebProxy_toolBar_btn-default zlWebProxy_toolBar_dropdown-toggle" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
                <span class="zlWebProxy_toolBar_caret"></span>
                <span class="zlWebProxy_toolBar_sr-only">Toggle Dropdown</span>
              </button>
              <ul class="zlWebProxy_toolBar_dropdown-menu">
                <li><a href="#" class="zlWebProxy_toolBar_btn_install">重新安装</a></li>
              </ul>
            </div>
        </div>`;

    this._css = `
    .zlWebProxy_toolBar {
        position: fixed;
        top: 10px;
        right: 10px;
        width: 200px;
        height: 75px;
        margin: 0px;
        padding: 0px;
        border: solid 1px #EFEEEE;
        font-size: 13px;
        color: #303133;
        background-color: white;
        box-shadow: 1px 1px 4px 0px #d9d8d8; 
        z-index: 99999999;
    }
    .zlWebProxy_toolBar_mainIcon {
        position: absolute;
        top: 5px;
        left: 10px;
        margin: 0px;
        padding: 0px; 
        width: 20px;
        height: 20px;
        border: none; 
        cursor: pointer;
    }
    .zlWebProxy_toolBar_top {
        display: flex; 
        align-items: center; 
        width: 100%; 
        height: 30px; 
        margin: 0px; 
        padding: 0px 0px 0px 40px; 
        border: none; 
        font-weight: bold; 
    } 
    .zlWebProxy_toolBar_bottom {
        display: flex;
        align-items: center;
        justify-content: center;
    }
    .zlWebProxy_toolBar_simple {
        width: 30px; 
        height: 30px; 
        border-radius: 50%; 
    }
    .zlWebProxy_toolBar_simple>.zlWebProxy_toolBar_top,
    .zlWebProxy_toolBar_simple>.zlWebProxy_toolBar_bottom {
        display: none;
    }
    .zlWebProxy_toolBar_simple>.zlWebProxy_toolBar_mainIcon
    {
        top: 4px; 
        left: 6px; 
        width: 18px;
        height: 18px;
    }
    .zlWebProxy_toolBar_top_close {
        position: absolute;
        top: 4px;
        right: 4px;
        width: 20px;
        height: 20px;
        cursor: pointer;
    }
    .zlWebProxy_toolBar_top_close:hover, 
    .zlWebProxy_toolBar_btn:hover {
        background-color: #EBEEF5;
    }
    .zlWebProxy_toolBar_btn {
        margin: 5px 0px 5px 5px; 
        padding: 5px 10px; 
        background-color: transparent; 
        border: solid 1px lightgray; 
        cursor: pointer; 
        font-size: 13px; 
        color: #303133; 
    } 
    .zlWebProxy_toolBar_btn_start {
        margin-left: 10px;
    }
    .zlWebProxy_toolBar_btn_disable {
        color: #DDDDDD !important;
    }
    .zlWebProxy_toolBar_btngroup  {
        position: relative;
        display: flex;
        vertical-align: middle;
    }
    .zlWebProxy_toolBar_btngroup>.tooBarbtn {
        position: relative;
        float: left;
    }
    .tooBarbtn {
        display: inline-block;
        margin-bottom: 0;
        font-weight: 400;
        text-align: center;
        white-space: nowrap;
        vertical-align: middle;
        -ms-touch-action: manipulation;
        touch-action: manipulation;
        cursor: pointer;
        background-image: none;
        border: 1px solid transparent;
        padding: 6px 12px;
        font-size: 14px;
        line-height: 1.42857143;
        border-radius: 4px;
        -webkit-user-select: none;
        -moz-user-select: none;
        -ms-user-select: none;
        user-select: none;
    }
    .zlWebProxy_toolBar_btn-default {
        color: #333;
        background-color: #fff;
        border-color: #ccc;
    }
    .zlWebProxy_toolBar_btngroup>.tooBarbtn+.zlWebProxy_toolBar_dropdown-toggle {
        padding-right: 8px;
        padding-left: 8px;
    }
    .open>.zlWebProxy_toolBar_dropdown-menu {
        display: block;
    }
    .zlWebProxy_toolBar_btn-default:hover {
        color: #333;
        background-color: #e6e6e6;
        border-color: #adadad;
    }
    .zlWebProxy_toolBar_btngroup.open .zlWebProxy_toolBar_dropdown-toggle {
        -webkit-box-shadow: inset 0 3px 5px rgb(0 0 0 / 13%);
        box-shadow: inset 0 3px 5px rgb(0 0 0 / 13%);
    }
    .zlWebProxy_toolBar_btngroup > .tooBarbtn:first-child {
        margin-left: 0;
    }
    .zlWebProxy_toolBar_btngroup .zlWebProxy_toolBar_dropdown-toggle:active, .zlWebProxy_toolBar_btngroup.open .zlWebProxy_toolBar_dropdown-toggle {
        outline: 0;
    }
    .zlWebProxy_toolBar_btngroup>.tooBarbtn:last-child:not(:first-child), .zlWebProxy_toolBar_btngroup>.zlWebProxy_toolBar_dropdown-toggle:not(:first-child) {
        border-top-left-radius: 0;
        border-bottom-left-radius: 0;
    }
    .zlWebProxy_toolBar_btngroup .tooBarbtn+.tooBarbtn, .zlWebProxy_toolBar_btngroup .tooBarbtn+.zlWebProxy_toolBar_btngroup, .zlWebProxy_toolBar_btngroup .zlWebProxy_toolBar_btngroup+.tooBarbtn, .zlWebProxy_toolBar_btngroup .zlWebProxy_toolBar_btngroup+.zlWebProxy_toolBar_btngroup {
        margin-left: -1px;
    }
    .zlWebProxy_toolBar_btn-default.active, .zlWebProxy_toolBar_btn-default:active, .open>.zlWebProxy_toolBar_dropdown-toggle.zlWebProxy_toolBar_btn-default {
        color: #333;
        background-color: #e6e6e6;
        background-image: none;
        border-color: #adadad;
    }
    .open>.zlWebProxy_toolBar_dropdown-toggle.zlWebProxy_toolBar_btn-default:hover {
        color: #333;
        background-color: #d4d4d4;
        border-color: #8c8c8c;
    }
    .zlWebProxy_toolBar_btngroup-vertical>.tooBarbtn, .zlWebProxy_toolBar_btngroup>.tooBarbtn {
        position: relative;
        float: left;
    }
    .zlWebProxy_toolBar_dropdown-menu {
        position: absolute;
        top: 100%;
        left: 0;
        z-index: 1000;
        display: none;
        float: left;
        min-width: 160px;
        padding: 5px 0;
        margin: 2px 0 0;
        font-size: 14px;
        text-align: left;
        list-style: none;
        background-color: #fff;
        background-clip: padding-box;
        border: 1px solid #ccc;
        border: 1px solid rgba(0,0,0,.15);
        border-radius: 4px;
        -webkit-box-shadow: 0 6px 12px rgb(0 0 0 / 18%);
        box-shadow: 0 6px 12px rgb(0 0 0 / 18%);
    }
    .zlWebProxy_toolBar_dropdown-menu>li>a {
        display: block;
        padding: 3px 20px;
        clear: both;
        font-weight: 400;
        line-height: 1.42857143;
        color: #333;
        white-space: nowrap;
        text-decoration: none;
        background-color: transparent;
    }
    .zlWebProxy_toolBar_dropdown-menu > li > a:hover, .zlWebProxy_toolBar_dropdown-menu > li > a:focus {
        color: #262626;
        text-decoration: none;
        background-color: #f5f5f5;
    }
    .zlWebProxy_toolBar_sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0,0,0,0);
        border: 0;
    }
    .zlWebProxy_toolBar_caret {
        display: inline-block;
        width: 0;
        height: 0;
        margin-left: 2px;
        vertical-align: middle;
        border-top: 4px dashed;
        border-right: 4px solid transparent;
        border-left: 4px solid transparent;
    }
    .tooBarbtn .zlWebProxy_toolBar_caret {
        margin-left: 0;
    }`;

    this._warnSvg = '<svg viewBox="0 0 1098 1024" xmlns="http://www.w3.org/2000/svg" width="20" height="20"><path d="M610.892409 345.817428C611.128433 343.63044 611.249529 341.409006 611.249529 339.159289 611.249529 305.277109 583.782594 277.810176 549.900416 277.810176 516.018238 277.810176 488.551303 305.277109 488.551303 339.159289 488.551303 339.229063 488.55142 339.298811 488.551654 339.368531L488.36115 339.368531 502.186723 631.80002C502.185201 631.957072 502.184441 632.114304 502.184441 632.271715 502.184441 658.624519 523.547611 679.98769 549.900416 679.98769 576.253221 679.98769 597.616391 658.624519 597.616391 632.271715 597.616391 631.837323 597.610587 631.404284 597.599053 630.972676L610.892409 345.817428ZM399.853166 140.941497C481.4487 1.632048 613.916208 1.930844 695.336733 140.941497L1060.013239 763.559921C1141.608773 902.869372 1076.938039 1015.801995 915.142835 1015.801995L180.047065 1015.801995C18.441814 1015.801995-46.243866 902.570576 35.176659 763.559921L399.853166 140.941497ZM549.900416 877.668165C583.782594 877.668165 611.249529 850.201231 611.249529 816.319053 611.249529 782.436871 583.782594 754.96994 549.900416 754.96994 516.018238 754.96994 488.551303 782.436871 488.551303 816.319053 488.551303 850.201231 516.018238 877.668165 549.900416 877.668165Z" fill="#FAAD14"></path></svg>';

    this._successSvg = '<svg viewBox=\"0 0 1024 1024\" xmlns=\"http://www.w3.org/2000/svg\" width=\"22\" height=\"22\"><path d=\"M512 74.666667C270.933333 74.666667 74.666667 270.933333 74.666667 512S270.933333 949.333333 512 949.333333 949.333333 753.066667 949.333333 512 753.066667 74.666667 512 74.666667z m0 810.666666c-204.8 0-373.333333-168.533333-373.333333-373.333333S307.2 138.666667 512 138.666667 885.333333 307.2 885.333333 512 716.8 885.333333 512 885.333333z\" p-id=\"1914\" fill=\"#67C23A\"></path><path d=\"M701.866667 381.866667L448 637.866667 322.133333 512c-12.8-12.8-32-12.8-44.8 0-12.8 12.8-12.8 32 0 44.8l149.333334 149.333333c6.4 6.4 14.933333 8.533333 23.466666 8.533334s17.066667-2.133333 23.466667-8.533334l277.333333-277.333333c12.8-12.8 12.8-32 0-44.8-14.933333-12.8-36.266667-12.8-49.066666-2.133333z\" fill=\"#67C23A\"></path></svg>';

    this._closeSvg = '<svg viewBox=\"0 0 1024 1024\" xmlns=\"http://www.w3.org/2000/svg\" width=\"20\" height=\"20\"><path d=\"M557.2 512l233.4-233.4c12.5-12.5 12.5-32.8 0-45.2s-32.8-12.5-45.2 0L512 466.8 278.6 233.4c-12.5-12.5-32.8-12.5-45.2 0s-12.5 32.8 0 45.2L466.8 512 233.4 745.4c-12.5 12.5-12.5 32.8 0 45.2 6.2 6.2 14.4 9.4 22.6 9.4s16.4-3.1 22.6-9.4L512 557.2l233.4 233.4c6.2 6.2 14.4 9.4 22.6 9.4s16.4-3.1 22.6-9.4c12.5-12.5 12.5-32.8 0-45.2L557.2 512z\"></path></svg>';


    //#endregion ========== 动态 html ==========
}


function ZLWebProxyStateNoticeBar() {

    //关闭通知
    this._clickCloseBtnHandler = function () {
        var notices = document.getElementsByClassName("zlWebProxy_notice")
        if (notices.length > 0) {
            notices[0].remove();
        }
    }

    //显示通知
    this.showMsg = function (msg, msgType) {

        //1. 加载 css
        let style = document.createElement('style');
        style.type = 'text/css';
        style.innerHTML = this._css;
        document.head.appendChild(style);
        //2. 加载html
        let _msghtml = `\
        <div class="zlWebProxy_notice_mainIcon">${this._warnSvg}</div >
        <div class="zlWebProxy_notice_top" >
            <span class="zlWebProxy_notice_top_title">网页组件 - 警告</span>
            <div class="zlWebProxy_notice_top_close"></div >
        </div >
        <div class="msgcontent">${msg}</div>`;
        let noticeDiv = document.createElement('div');
        noticeDiv.classList.add('zlWebProxy_notice');
        noticeDiv.innerHTML = _msghtml;
        noticeDiv.oncontextmenu = function () { return false; }
        document.body.appendChild(noticeDiv);
        //3. 加载固定图标。动态变化的图标，显示时再加载。
        let btnClose = document.getElementsByClassName('zlWebProxy_notice_top_close');
        if (btnClose != null && btnClose.length > 0) {
            btnClose = btnClose[0];
            btnClose.innerHTML = this._closeSvg;
            btnClose.onclick = this._clickCloseBtnHandler.bind(this);
        }
        noticeDiv.style.display = 'block';
    }


    //#region ========== 动态加载到界面的 html ==========


    this._css = '\
    .zlWebProxy_notice {\
        position: fixed;\
        top: 10px;\
        right: 10px;\
        width: 200px;\
        max-height: 200px;\
        margin: 0px;\
        padding: 0px;\
        border: solid 1px #EFEEEE;\
        font-size: 13px;\
        color: #303133;\
        background-color: white;\
        box-shadow: 1px 1px 4px 0px #d9d8d8; \
        z-index: 99999999;\
    }\
    .zlWebProxy_notice_mainIcon {\
        position: absolute;\
        top: 5px;\
        left: 10px;\
        margin: 0px;\
        padding: 0px; \
        width: 20px;\
        height: 20px;\
        border: none; \
        cursor: pointer;\
    }\
    .zlWebProxy_notice_top {\
        display: flex; \
        align-items: center; \
        width: 100%; \
        height: 30px; \
        margin: 0px; \
        padding: 0px 0px 0px 40px; \
        border: none; \
        font-weight: bold; \
    } \
    .zlWebProxy_notice_simple {\
        width: 30px; \
        height: 30px; \
        border-radius: 50%; \
    }\
    .zlWebProxy_notice_simple>.zlWebProxy_notice_top,\
    .zlWebProxy_notice_simple>.zlWebProxy_notice_bottom {\
        display: none;\
    }\
    .zlWebProxy_notice_simple>.zlWebProxy_notice_mainIcon\
    {\
        top: 4px; \
        left: 6px; \
        width: 18px;\
        height: 18px;\
    }\
    .zlWebProxy_notice_top_close {\
        position: absolute;\
        top: 4px;\
        right: 4px;\
        width: 20px;\
        height: 20px;\
        cursor: pointer;\
    }\
    .zlWebProxy_notice_top_close:hover, \
    .zlWebProxy_notice_btn:hover {\
        background-color: #EBEEF5;\
    }\
    .zlWebProxy_notice_btn {\
        margin: 5px 0px 5px 5px; \
        padding: 5px 10px; \
        background-color: transparent; \
        border: solid 1px lightgray; \
        cursor: pointer; \
        font-size: 13px; \
        color: #303133; \
    } \
    .zlWebProxy_notice_btn_start {\
        margin-left: 10px;\
    }\
    .zlWebProxy_notice_btn_disable {\
        color: #DDDDDD;\
    }\
    .msgcontent{\
    margin: 2px 6px;\
    font-size: 12px;\
    color: darkred;\
    font-weight: bold;\
    word-break: break-all;\
    }\
    ';

    this._warnSvg = '<svg viewBox="0 0 1098 1024" xmlns="http://www.w3.org/2000/svg" width="20" height="20"><path d="M610.892409 345.817428C611.128433 343.63044 611.249529 341.409006 611.249529 339.159289 611.249529 305.277109 583.782594 277.810176 549.900416 277.810176 516.018238 277.810176 488.551303 305.277109 488.551303 339.159289 488.551303 339.229063 488.55142 339.298811 488.551654 339.368531L488.36115 339.368531 502.186723 631.80002C502.185201 631.957072 502.184441 632.114304 502.184441 632.271715 502.184441 658.624519 523.547611 679.98769 549.900416 679.98769 576.253221 679.98769 597.616391 658.624519 597.616391 632.271715 597.616391 631.837323 597.610587 631.404284 597.599053 630.972676L610.892409 345.817428ZM399.853166 140.941497C481.4487 1.632048 613.916208 1.930844 695.336733 140.941497L1060.013239 763.559921C1141.608773 902.869372 1076.938039 1015.801995 915.142835 1015.801995L180.047065 1015.801995C18.441814 1015.801995-46.243866 902.570576 35.176659 763.559921L399.853166 140.941497ZM549.900416 877.668165C583.782594 877.668165 611.249529 850.201231 611.249529 816.319053 611.249529 782.436871 583.782594 754.96994 549.900416 754.96994 516.018238 754.96994 488.551303 782.436871 488.551303 816.319053 488.551303 850.201231 516.018238 877.668165 549.900416 877.668165Z" fill="#FAAD14"></path></svg>';

    this._successSvg = '<svg viewBox=\"0 0 1024 1024\" xmlns=\"http://www.w3.org/2000/svg\" width=\"22\" height=\"22\"><path d=\"M512 74.666667C270.933333 74.666667 74.666667 270.933333 74.666667 512S270.933333 949.333333 512 949.333333 949.333333 753.066667 949.333333 512 753.066667 74.666667 512 74.666667z m0 810.666666c-204.8 0-373.333333-168.533333-373.333333-373.333333S307.2 138.666667 512 138.666667 885.333333 307.2 885.333333 512 716.8 885.333333 512 885.333333z\" p-id=\"1914\" fill=\"#67C23A\"></path><path d=\"M701.866667 381.866667L448 637.866667 322.133333 512c-12.8-12.8-32-12.8-44.8 0-12.8 12.8-12.8 32 0 44.8l149.333334 149.333333c6.4 6.4 14.933333 8.533333 23.466666 8.533334s17.066667-2.133333 23.466667-8.533334l277.333333-277.333333c12.8-12.8 12.8-32 0-44.8-14.933333-12.8-36.266667-12.8-49.066666-2.133333z\" fill=\"#67C23A\"></path></svg>';

    this._closeSvg = '<svg viewBox=\"0 0 1024 1024\" xmlns=\"http://www.w3.org/2000/svg\" width=\"20\" height=\"20\"><path d=\"M557.2 512l233.4-233.4c12.5-12.5 12.5-32.8 0-45.2s-32.8-12.5-45.2 0L512 466.8 278.6 233.4c-12.5-12.5-32.8-12.5-45.2 0s-12.5 32.8 0 45.2L466.8 512 233.4 745.4c-12.5 12.5-12.5 32.8 0 45.2 6.2 6.2 14.4 9.4 22.6 9.4s16.4-3.1 22.6-9.4L512 557.2l233.4 233.4c6.2 6.2 14.4 9.4 22.6 9.4s16.4-3.1 22.6-9.4c12.5-12.5 12.5-32.8 0-45.2L557.2 512z\"></path></svg>';

    //#endregion ========== 动态 html ==========
}

//#endregion  ========== 处理未连接的状态 ==========