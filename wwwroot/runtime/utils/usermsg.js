//import "/lib/signalr-4.2.2/signalr.min.js?v=[import-ver]";
export class UserMsgClient {
    url = "";
    msgConnection = null;
    msgRecevieState = 0;//0未链接，1已链接，2链接中
    onUserStateChange;
    onNotifyChange;
    onSuccess = null;
    userInfo = null;
    processLock = null;
    pauseMsg = false;


    constructor(cbNotifyChange, cbUserChange, cbSuccess, url, des) {
        this.url = url;
        if (!url) this.url = '/usermsg';

        this.clientDes = des;
        this.onUserStateChange = cbUserChange;
        this.onNotifyChange = cbNotifyChange;
        this.onSuccess = cbSuccess;

        //if (!this.pauseMsg) this.ResetConnection();
    }

    async RegUser(userInfo, timeout) {
        if (this.pauseMsg) return;//已暂停消息

        //如果已经退出，则先要退出
        if (this.userInfo) await this.Logout();

        if (this.processLock) await this.processLock;

        let _this = this;
        _this.userInfo = userInfo;        

        try {
            timeout = timeout ?? 0;

            if (timeout > 0) {
                //如果设置了timeout,则延迟执行
                setTimeout(async () => {
                    if (_this.msgConnection?.connectionState != "Connected") {
                        _this.ResetConnection();
                        if (this.processLock) await this.processLock;
                    }

                    _this.msgConnection.invoke("Register", userInfo.id, userInfo.account, userInfo.name, userInfo.des).then(
                        response => {
                            _this.userInfo.clientId = response;
                        }
                    );
                }, timeout);
            }
            else {
                if (_this.msgConnection?.connectionState != "Connected") {
                    _this.ResetConnection();
                    if (this.processLock) await this.processLock;
                }

                _this.msgConnection.invoke("Register", userInfo.id, userInfo.account, userInfo.name, userInfo.des).then(
                    response => {
                        _this.userInfo.clientId = response;
                    }
                );
            }

        } catch (e) {
            zlHint.ShowError(e);
        }
    }

    async Logout() {
        if (this.pauseMsg) return;//已暂停消息

        let _this = this;
        if (!_this.userInfo?.clientId) return; 

        if (this.processLock) await this.processLock;

        try {
            if (_this.msgConnection?.connectionState != "Connected") {
                _this.ResetConnection();
                if (this.processLock) await this.processLock;
            }

            _this.msgConnection.invoke("LogoutClient", _this.userInfo.clientId);
            _this.userInfo = null;

        } catch (e) {
            zlHint.ShowError(e);
        }
    }




     
    async GetUsers() {
        if (this.pauseMsg) return [];//已暂停消息

        let _this = this;
        if (this.processLock) await this.processLock;

        try {
            if (_this.msgConnection?.connectionState != "Connected") {
                _this.ResetConnection();
                if (this.processLock) await this.processLock;
            }

            //return _this.msgConnection.invoke("GetUsers").then(response => JSON.parse(response));
            const response = await _this.msgConnection.invoke("GetUsers");
            return JSON.parse(response);

        } catch (e) {
            zlHint.Error("获取在线用户错误", e);
        }
    }

    async IsOnline(userId) {
        if (this.pauseMsg) return false;//已暂停消息

        let _this = this;
        if(this.processLock) await this.processLock;

        try {
            if (_this.msgConnection?.connectionState != "Connected") {
                _this.ResetConnection();
                if (this.processLock) await this.processLock;
            }

            //return _this.msgConnection.invoke("IsOnline", userId).then(response => JSON.parse(response));
            const response = await _this.msgConnection.invoke("IsOnline", userId);
            return JSON.parse(response);

        } catch (e) {
            zlHint.Error("用户在线状态获取错误", e);
            return false;
        }
    }

    /**
     * 间隔指定时间校验移除链接
     * @param {any} time
     */
    VerifyConnection(time) {
        if (this.pauseMsg) return;//已暂停消息

        let _this = this;
        setInterval(function () {

            let isReConnection = false;

            if (_this.msgRecevieState != 1) isReConnection = true;
            if (_this.msgConnection == null) isReConnection = true;
            if (_this.msgConnection?.state != "Connected") isReConnection = true;

            if (isReConnection) {
                _this.ResetConnection();
            }

        }, time);
    }

    /**
     * 重连
     * @returns
     */
    async ResetConnection() {
        if (this.pauseMsg) return;//已暂停消息

        let _this = this;
        let recCb;

        this.processLock = new Promise((rec, rej) => {
            recCb = rec;
        });

        try {
            if (_this.msgRecevieState == 2) {
                recCb(1);
                _this.processLock = null;
                return;
            }

            _this.msgRecevieState = 2;

            let conState = "";
            if (_this.msgConnection?.state) conState = _this.msgConnection.state;

            if (conState != "" && conState != "Connected") {
                //关闭链接
                await _this.msgConnection.stop();
                _this.msgConnection = null;
            }

            if (_this.msgConnection == null) {
                _this.msgConnection = new signalR.HubConnectionBuilder()
                    .withUrl(_this.url, {
                        transport: signalR.HttpTransportType.WebSockets | signalR.HttpTransportType.LongPolling,//优先使用websocket,如果失败，则使用长轮询
                        timeout: 60000

                    })
                    .configureLogging(signalR.LogLevel.Debug)
                    .withAutomaticReconnect([0, 3000, 10000, 30000, 60000, 300000])//0秒，3秒，10秒，30秒，1分钟，5分钟
                    .build();

                //与服务端保持相同配置
                _this.msgConnection.keepAliveIntervalInMilliseconds = 5 * 60 * 1000;
                _this.msgConnection.serverTimeoutInMilliseconds = 10 * 60 * 1000;


                _this.msgConnection.on("UserStateChange", function (userId, isOnline) {
                    //接受到服务端的消息通知，更新未读消息数量,如果是消息界面，则需要直接显示接收到的消息内容...
      

                    //消息处理
                    if (typeof (_this.onUserStateChange) == "function") {
                        _this.onUserStateChange(userId, isOnline);
                    }
                });


                _this.msgConnection.on("NotifyChange", function (userId, msgKey, isUrgent) {
                    //接受到服务端的消息通知，更新未读消息数量,如果是消息界面，则需要直接显示接收到的消息内容...


                    //消息处理
                    if (typeof (_this.onNotifyChange) == "function") {
                        _this.onNotifyChange(userId, msgKey, isUrgent);
                    }
                });
            }

            _this.msgConnection.start()
                .then(function () {                   

                    if (typeof (_this.onSuccess) == "function") {
                        _this.onSuccess();
                    }

                    _this.msgRecevieState = 1;

                    recCb(1);
                    _this.processLock = null;
                })
                .catch(err => {
                    _this.msgRecevieState = 0;
                    recCb(0);
                    _this.processLock = null;
                    zlHint.Error("SignalR连接错误", err);
                });
        } catch (e) {
            recCb(0);
            _this.processLock = null;
            zlHint.Error("SignalR配置错误", e)
        }
    }

    async SendNotify(callUserId, callUserName, url, body) {
        if (this.pauseMsg) return;//已暂停消息
        if (!this.userInfo) return;

        let _this = this;
        if (this.processLock) await this.processLock;

        try {
            if (_this.msgConnection?.connectionState != "Connected") {
                _this.ResetConnection();
                if (this.processLock) await this.processLock;
            }

            //return _this.msgConnection.invoke("AddMsgNotify", _this.userInfo.id, callUserId + "", url);
            const response = await _this.msgConnection.invoke("AddMsgNotify", _this.userInfo.id, _this.userInfo.name, callUserId + "", callUserName, url, body);
            return JSON.parse(response);

        } catch (e) {
            zlHint.Error("消息通知发送错误",e);
        }
    }

    /**
     * 发送加急消息
     * @param {any} callUserId
     * @param {any} url
     * @returns
     */
    async SendUrgentMsg(callUserId, callUserName, url, body) {
        if (this.pauseMsg) return;//已暂停消息
        if (!this.userInfo) return;

        let _this = this;
        if (this.processLock) await this.processLock;

        try {
            if (_this.msgConnection?.connectionState != "Connected") {
                _this.ResetConnection();
                if (this.processLock) await this.processLock;
            }

            //return _this.msgConnection.invoke("AddUrgentMsgNotify", _this.userInfo.id, callUserId + "", url);
            const response = await _this.msgConnection.invoke("AddUrgentMsgNotify", _this.userInfo.id, _this.userInfo.name, callUserId + "", callUserName, url, body??"");
            return JSON.parse(response);
        } catch (e) {
            zlHint.Error("消息通知发送错误",e);
        }
    }

    /**
     * 获取通知
     * @returns
     */
    async GetNotifys() {
        if (this.pauseMsg) return [];//已暂停消息
        if (!this.userInfo) return [];//没有注册用户则不获取通知

        let _this = this;
        if (this.processLock) await this.processLock;

        try {
            if (_this.msgConnection?.connectionState != "Connected") {
                _this.ResetConnection();
                if (this.processLock) await this.processLock;
            }

            //return _this.msgConnection.invoke("GetMsgNotify", _this.userInfo.id).then(response => JSON.parse(response));
            const response = await _this.msgConnection.invoke("GetMsgNotify", _this.userInfo.id);
            return JSON.parse(response);

        } catch (e) {
            zlHint.Error("用户消息通知获取错误", e);
        }
    }

    /**
     * 移除通知
     * @param {any} key
     * @returns
     */
    async RemoveNotify(key) {
        if (this.pauseMsg) return;//已暂停消息

        let _this = this;
        if (this.processLock) await this.processLock;

        try {
            if (_this.msgConnection?.connectionState != "Connected") {
                _this.ResetConnection();
                if (this.processLock) await this.processLock;
            }

            //return _this.msgConnection.invoke("RemoveMsgNotify", key);
            const response = await _this.msgConnection.invoke("RemoveMsgNotify", key);
            return JSON.parse(response);

        } catch (e) {
            zlHint.Error("用户消息通知移除错误", e);
        }
    }

    static {
        DynamicLoad.LoadScript("/lib/signalr-4.2.2/signalr.min.js");
    }
}
