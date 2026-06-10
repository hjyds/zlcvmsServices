/**
 * Dom相关对象代理处理
 */
export class DomProxy {
    _pageStorage = null;
    _body = null;
    _document = null;
    _window = null;
    _setTimeout = null;
    _setInterval = null;
    _requestAnimation = null;

    static reset() {
        DomProxy._pageStorage = null;
        DomProxy._body = null;
        DomProxy._document = null;
        DomProxy._window = null;
        DomProxy._setTimeout = null;
        DomProxy._setInterval = null;

    }

    static body(injectProp) {
        if (DomProxy._body) return DomProxy._body;
        // 返回 Proxy 包装后的实例
        DomProxy._body = new Proxy(document.body, {
            get(target, prop) {
                if (injectProp && injectProp.length > 0) {
                    let propHandler = injectProp.find(x => x.prop === prop);
                    if (propHandler) {
                        return propHandler.handler(target, prop);
                    }
                }

                // 否则从 _data 中返回
                if (prop === "parentElement" || prop === "addEventListener") return null;

                return (typeof target[prop] === "function") ? target[prop].bind(target) : target[prop];
            },
            set(target, prop, value) {

                if (!target.hasOwnProperty(prop)) window.pageMemory.RegBodyKey(prop);
                target[prop] = value;

                return true;
            }
        });

        return DomProxy._body;
    }

    /**
     * injectProp:{prop:"", handler:(target,prop)=>{}}
     */
    static document(injectProp, documentRootSelector) {
        //return document;
        if (DomProxy._document) return DomProxy._document;


        let findElementById = document.getElementById.bind(document);
        //let querySelector = document.querySelector.bind(document);
        //let querySelectorAll = document.querySelectorAll.bind(document);
        let documentRoot = document.querySelector(documentRootSelector);


        // 返回 Proxy 包装后的实例
        DomProxy._document = new Proxy(document, {
            get(target, prop) {
                if (injectProp && injectProp.length > 0) {
                    let propHandler = injectProp.find(x => x.prop === prop);
                    if (propHandler) {
                        return propHandler.handler(target, prop);
                    }
                }
                // 否则从 _data 中返回
                if (prop === "body") return DomProxy.body();

                if (documentRootSelector) {
                    if (prop === "getElementById") {
                        return (id) => {
                            let ele = findElementById(id);
                            //if (ele.closest(documentRootSelector)) {
                            if (documentRoot.contains(ele)) {
                                return ele;
                            }
                            else {
                                return null;
                            }
                        }
                    }

                    if (prop === "querySelector") {
                        return (selector) => {
                            //return querySelector(`${documentRootSelector} ${selector}`);
                            return documentRoot.querySelector(selector);
                        }
                    }

                    if (prop === "querySelectorAll") {
                            return (selector) => {
                                //return querySelectorAll(`${documentRootSelector} ${selector}`);
                                return documentRoot.querySelectorAll(selector);
                            }
                    }

                    if (prop === "children") {
                        //return querySelector(documentRootSelector)?.children??[];
                        return documentRoot.children;
                    }

                    if (prop === "childNodes") {
                        //return querySelector(documentRootSelector)?.childNodes ?? [];
                        return documentRoot.childNodes;
                    }
                }
                if (prop === "parentElement" || prop === "addEventListener") return null;

                return (typeof target[prop] === "function") ? target[prop].bind(target) : target[prop];
            },
            set(target, prop, value) {

                if (!target.hasOwnProperty(prop)) window.pageMemory.RegDocumentKey(prop);
                target[prop] = value;

                return true;
            }
        });

        return DomProxy._document;
    }

    static window(injectProp) {
        //return window;
        if (DomProxy._window) return DomProxy._window;

        const listener = window.addEventListener;
        window.addShellListener = listener;

        window.regPostMessage = (callBack) => {
            window.addEventListener("message", callBack);
        };

        // 返回 Proxy 包装后的实例
        DomProxy._window = new Proxy(window, {
            get(target, prop) {
                if (injectProp && injectProp.length > 0) {
                    let propHandler = injectProp.find(x => x.prop === prop);
                    if (propHandler) {
                        return propHandler.handler(target, prop);
                    }
                }

                // 否则从 _data 中返回
                if (prop === "document") return DomProxy.document();
                if (prop === "addEventListener" || prop.indexOf("on") === 0) return null;
                if (prop === "setTimeout") return DomProxy.setTimeout();
                if (prop === "setInterval") return DomProxy.setInterval();
                if (prop === "self" || prop === "parent" || prop === "window") return DomProxy.window;

                return (typeof target[prop] === "function") ? target[prop].bind(target) : target[prop];
            },
            set(target, prop, value) {
                if (prop === "setTimeout") return;
                if (prop === "setInterval") return;
                if (prop === "addEventListener" || prop.indexOf("on") === 0) return;

                if (!target.hasOwnProperty(prop)) window.pageMemory.RegWindowKey(prop);
                target[prop] = value;
                return true;
            }
        });

        return DomProxy._window;
    }

    static setInterval() {
        if (DomProxy._setInterval) return DomProxy._setInterval;

        DomProxy._setInterval = (cb, timeLen) => {
            let timeInterval = window.setInterval(cb, timeLen);
            window.pageMemory.RegInterval(timeInterval);

            return timeInterval;
        }

        return DomProxy._setInterval;
    }

    static setTimeout() {
        if (DomProxy._setTimeout) return DomProxy._setTimeout;

        DomProxy._setTimeout = (cb, timeLen) => {
            let timeOut = window.setTimeout(cb, timeLen);
            window.pageMemory.RegTimeout(timeOut);

            return timeOut;
        }

        return DomProxy._setTimeout;
    }

    static setRequestAnimationFrame() {
        if (DomProxy._requestAnimation) return DomProxy._requestAnimation;

        DomProxy._requestAnimation = (animate) => {
            let requestAnimation = window.requestAnimationFrame(animate);
            window.pageMemory.RegRequestAnimation(timeOut);

            return requestAnimation;
        }

        return DomProxy._setTimeout;
    }

    static pageStorage(key) {
        if (DomProxy._pageStorage) return DomProxy._pageStorage;

        // 返回 Proxy 包装后的实例
        DomProxy._pageStorage = new Proxy(window.localStorage, {
            get(target, prop) {
                if (prop == "setItem") return (setProp, value) => {
                    target.setItem(`p_${key}_${setProp}`, value);
                };

                if (prop == "getItem") return (getProp) => {
                    return target.getItem(`p_${key}_${getProp}`);
                }

                return target[`p_${key}_${prop}`];
            },
            set(target, prop, value) { 
                target[`p_${key}_${prop}`] = value; 

                return true;
            }
        });

        return DomProxy._pageStorage;
    }

    static GetEnv(pageId, pageContent, pageEleId) {
        return {
            page: pageContent,
            window: DomProxy.window([
                {
                    prop: "document", handler: (target, prop) => {
                        return DomProxy.document([
                            {
                                prop: "body",
                                handler: (target, prop) => {
                                    return pageContent;
                                }
                            },
                            {
                                prop: "documentElement",
                                handler: (target, prop) => {
                                    return pageContent;
                                }
                            }
                        ], pageEleId);
                    }
                },
                {
                    prop: "top",
                    handler: (target, prop) => {
                        return pageContent;
                    }
                }
            ]),
            document: DomProxy.document([
                {
                    prop: "body",
                    handler: (target, prop) => {
                        return pageContent;
                    }
                },
                {
                    prop: "documentElement",
                    handler: (target, prop) => {
                        return pageContent;
                    }
                }
            ], pageEleId),
            globalThis: DomProxy.window(),
            self: DomProxy.window(),
            parent: DomProxy.window(),
            setTimeout: DomProxy.setTimeout(),
            setInterval: DomProxy.setInterval(),
            requestAnimationFrame: DomProxy.setRequestAnimationFrame(),
            pageStorage: DomProxy.pageStorage(pageId),
        }
    }

}


export class PageMemory {

    _windowKeys = [];
    _documentKeys = [];
    _bodyKeys = [];
    _timerInterval = [];
    _timerTimeout = [];
    _requestAnimation = [];
    
    constructor() {
    };

    get HasTimer() {
        return this._timerTimeout.length > 0 || this._timerInterval.length > 0;
    }

    Clear() {
        //清理timeout
        if (this._timerTimeout.length > 0) {
            for (let handle of this._timerTimeout) {
                clearTimeout(handle);
            }
            this._timerTimeout = [];
        }
        //清理interval
        if (this._timerInterval.length > 0) {
            for (let handle of this._timerInterval) {
                clearInterval(handle);
            }
            this._timerInterval = [];
        }

        //清理requestAnimationFrame
        if (this._requestAnimation.length > 0) {
            for (let handle of this._requestAnimation) {
                cancelAnimationFrame(handle);
            }
            this._requestAnimation = [];
        }

        //清理window对象
        if (this._windowKeys.length > 0) {
            for (let key of this._windowKeys) {
                delete window[key];
            }
            this._windowKeys = [];
        }
        //清理document对象
        if (this._documentKeys.length > 0) {
            for (let key of this._documentKeys) {
                delete document[key];
            }
            this._documentKeys = [];
        }
        //清理body对象
        if (this._bodyKeys.length > 0) {
            for (let key of this._bodyKeys) {
                delete document.body[key];
            }
            this._bodyKeys = [];
        }
    }



    RegTimeout(handle) {
        this._timerTimeout.push(handle);
    }

    RegInterval(handle) {
        this._timerInterval.push(handle);
    }

    RegRequestAnimation(handle) {
        this._requestAnimation.push(handle);
    }

    RegWindowKey(key) {
        this._windowKeys.push(key);
    }

    RegDocumentKey(key) {
        this._documentKeys.push(key);
    }

    RegBodyKey(key) {
        this._bodyKeys.push(key);
    }

    static {

        if (jQuery?.fn) {
            // 保存原始 on 方法
            const originalOn = jQuery.fn.on;

            // 重写 on 方法
            jQuery.fn.on = function () {
                if (this[0] &&(this[0] == DomProxy._body || this[0] == DomProxy._document || this[0] == DomProxy._window)) {
                    console.warn("在自定义脚本中，已限制对window,document,body的事件绑定...");
                    return;
                }

                // 调用原始方法
                return originalOn.apply(this, arguments);
            };
        }
    }
}


//if (jQuery?.fn) {
//    // 保存原始 on 方法
//    const originalOn = jQuery.fn.on;

//    // 重写 on 方法
//    jQuery.fn.on = function (e,f,h) {
//        if (this[0] &&(this[0] == DomProxy._body || this[0] == DomProxy._document || this[0] == DomProxy._window)) {
//            console.warn("在自定义脚本中，已限制对window,document,body的事件绑定...");
//            return;
//        }

//        // 调用原始方法
//        return originalOn.apply(this, arguments);
//    };
//}