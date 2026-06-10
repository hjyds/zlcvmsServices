//消息通知处理，订阅发布模式，不能用于部件之间的联动
class MsgNotify {
    constructor() {
        this.listeners = [];
    }

    static msgInstance = null;

    static get MsgIns() {
        if (!MsgNotify.msgInstance) {
            MsgNotify.msgInstance = new MsgNotify();
        }

        return MsgNotify.msgInstance;
    }


    //发布消息
    PublicMsg(msgPath, data) {
        if (!msgPath) return;

        let msgListeners = this.listeners.filter((item) => msgPath.startsWith(item.msgPath));

        /*
        if (!msgListeners) {
            this.listeners.push({
                msgPath: msgPath,
                subs: []
            });
        }*/

        if (!msgListeners || msgListeners.length === 0) return; 

        //执行订阅处理
        msgListeners.forEach((item) => {
            item.subs.forEach((sub) => {
                try {
                    sub.callback(data, msgPath);
                }
                catch (e) {
                    zlHint.Error(`消息【${msgPath}】处理异常：`, e);
                }
            });
        });


    }

    //移除消息
    RemoveMsg(msgPath) {
        if (!msgPath) return;

        this.listeners = this.listeners.filter((item) => item.msgPath !== msgPath);
    }

    //注册订阅信息{msgPath:"", subKey:"", callback:function(data){}}
    RegSubscribe(subscribeInfo) {
        let msgPath = subscribeInfo.msgPath;
        let subKey = subscribeInfo.subKey;
        let callback = subscribeInfo.callback;

        let dataInfo = this.listeners.find((item) => item.msgPath === msgPath);
        if (dataInfo) {
            let curSubscribe = dataInfo.subs.find((item) => item.subKey === subKey);
            if (!curSubscribe) {
                dataInfo.subs.push({
                    subKey: subKey,
                    callback: callback
                });
            }
        }
        else {
            this.listeners.push({
                msgPath: msgPath,
                subs: [{
                    subKey: subKey,
                    callback: callback
                }]
            });
        }
    }

    //注册订阅信息
    RegSubscribeInfo(msgPath, subKey, callBack) {
        this.RegSubscribe({
            msgPath, subKey, callback: callBack
        });
    }

    //移除订阅
    RemoveSubscribe(msgPath, subKey) {
        if (!msgPath || !subKey) return;

        let dataInfo = this.listeners.find((item) => item.msgPath === msgPath);
        if (dataInfo) {
            dataInfo.subs = dataInfo.subs.filter(s => s.subKey !== subKey);
        }
    }
}


export { MsgNotify }