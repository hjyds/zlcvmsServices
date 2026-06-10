import { Dependency } from "/runtime/utils/dependency.js?v=[import-ver]";

//创建对象代理
class ObjectProxy {
    _proxyObj = null;
    _setHandler = null;
    _path = '';
    constructor(obj, setHandler, path) {
        this._proxyObj = obj;
        this._setHandler = setHandler;
        this._path = path;

        this.#bindObj();
    }

    #bindObj() {
        let obj = this._proxyObj;
        if (!obj) return;

        let keys = Object.keys(obj);

        keys.forEach((k) => {
            if (typeof obj[k] == "object") {
                Object.defineProperty(this, k, {
                    get: () => {
                        let curPath = '';
                        if (this._path) {
                            curPath = this._path + "." + k;
                        }
                        else {
                            curPath = k;
                        }
                        return new ObjectProxy(this._proxyObj[k], this._setHandler, curPath);
                    },
                    set: () => {
                        this._proxyObj[k] = val;
                        if (this._setHandler) this._setHandler(this._path, val);
                    },
                    enumerable: false,
                    configurable: true
                });
            }
            else {
                Object.defineProperty(this, k, {
                    get: () => {
                        return this._proxyObj[k];
                    },
                    set: (val) => {
                        this._proxyObj[k] = val;

                        let curPath = '';
                        if (this._path) {
                            curPath = this._path + "." + k;
                        }
                        else {
                            curPath = k;
                        }

                        this._setHandler(curPath, val);
                    },
                    enumerable: false,
                    configurable: true
                });
            }
        });
    }

    get toValue() {
        return this._proxyObj;
    }

}

class zlHtmlElement extends HTMLElement {
    //模板列表
    static templateList = new Map();//[{name:"", template:null}];

    //属性配置
    static props = {
        //cssid:"",
    };

    //事件配置
    static events = {
        onDataChange: null,
    };

    //模板配置
    static templates = {

    };

    //外部链接配置
    static links = {
        css: [],
        js:[],
    }

    //shadow链接配置
    static shadowlinks = {
        css: [],
        js: [],
    }

    //是否使用shadow Dom
    UseShadow = false;
    UseDataBind = false;//启用数据绑定
    UseBindOptimTag = false;//启用绑定优化标记

    constructor() {
        super();

        this._propDefine = {};
        this._propsData = {};

        this._eventDefine = {};
        this._eventFunc = {};

        this.isRender = false;

        //初始化监听属性
        if (this.observedAttributes) {
            for (let item of this.observedAttributes) {
                this.#regProps(item.name, item.defaultValue);
            };
        }

        //初始化事件配置
        if (this.observedEvents) {
            for (let item of this.observedEvents) {
                this.#regEvents(item.name, item.func);
            };
        }

        this.#LoadElementDependencies(this.constructor);

    }

    //载入元素依赖
    #LoadElementDependencies(regClass) {
        let curRegClass = regClass;

        if (curRegClass.LoadedDependence) return;
        curRegClass.LoadedDependence = true;

        let regCssPaths = [];
        let regJsPaths = [];
        while (curRegClass) {
            let csss = (curRegClass.links?.css) ?? [];
            let jss = (curRegClass.links?.js) ?? [];

            csss.forEach((item) => {
                if (regCssPaths.indexOf(item) < 0) {
                    regCssPaths.push(item);
                }
            });

            jss.forEach((item) => {
                if (regJsPaths.indexOf(item) < 0) {
                    regJsPaths.push(item);
                }
            });

            curRegClass = curRegClass.__proto__;
            if (curRegClass == zlHtmlElement) curRegClass = null;
        }

        if (window.define) delete define.amd;

        Dependency.LoadDependencies(regCssPaths);
        Dependency.LoadDependencies(regJsPaths);        
    }

    //更新元素数据
    UpdateElementData(item, val, attr) {

        if (attr) {
            if (item.style[attr] != undefined) {
                item.style[attr] = val;
            }
            else {
                if (attr == "multiple") {
                    if (val) {
                        item.setAttribute("multiple", "");
                    }
                    else {
                        item.removeAttribute("multiple");
                    }
                }
                else {
                    item[attr] = val;
                }
            }
            return;
        }

        if (item.tagName == "INPUT" || item.tagName == "TEXTAREA") {
            if (item.type == "checkbox") {
                item.checked = val;
            }
            else {
                item.value = val;
            }
        }
        else if (item.tagName == "SELECT") {
            let ops = item.querySelectorAll("option");
            ops.forEach((oitem) => {
                if (oitem.value == val) {
                    oitem.selected = true;
                }
                else {
                    oitem.selected = false;
                }
            });
        }
        else {
            item.textContent = val;
        }

    }

    #TraverseProp(item, eleAttr, exceptElement) {
        let attrNames = item.getAttributeNames();
        let zAttrs = attrNames.filter(x => x.startsWith("z-"));
        if (zAttrs.length <= 0) return;

        for (let i = 0; i < zAttrs.length; i++) {
            let name = zAttrs[i];
            let attrValue = item.getAttribute(name);
            if (!attrValue) continue;

            let bindPro = attrValue;

            //是否匹配当前属性
            let isMatchAttr = (bindPro.toLowerCase().indexOf(eleAttr.toLocaleLowerCase()) >= 0 ||
                eleAttr.toLowerCase().indexOf(bindPro.toLocaleLowerCase()) >= 0
            );

            //判断是否匹配绑定的属性
            if (!isMatchAttr) continue;

            if (name == "z-bind") {
                if (item != exceptElement) {
                    let val = this.Get(bindPro);
                    this.UpdateElementData(item, val);
                }
            }
            else {
                let val = this.Get(bindPro);

                this.UpdateElementData(item, val, name.replace("z-", ""));
            }
        }
    }


    //同步绑定数据
    AsyncBindData(eleAttr, exceptElement) {
        //查找绑定的元素
        if (!this.UseDataBind) return;

        if (this.UseBindOptimTag) {
            let bindElements = this.querySelectorAll(".zbind-optim");

            bindElements.forEach((item) => {
                this.#TraverseProp(item, eleAttr, exceptElement);
            });
        }
        else {
            this.TraverseElements((item) => {
                this.#TraverseProp(item, eleAttr, exceptElement);
            });
        }
    }


    static regex = new RegExp('[^.[\\]]+', 'g');
    static pathKeys = new Map();
    #getPropKeys(propPath) {

        let pks = zlHtmlElement.pathKeys;
        let keys = pks.get(propPath);
        if (!keys) {
            //keys = propPath.match(/[^.[\]]+/g) || [];
            keys = propPath.match(zlHtmlElement.regex) || [];
            pks.set(propPath, keys);
        }

        return keys;
    }

    //根据路径获取对象属性值
    #getDataByPathAdvanced(obj, path) {
        const keys = this.#getPropKeys(path);

        if (keys.length == 1) return obj[keys[0]];

        let current = obj;
        for (let i = 0; i < keys.length; i++) {
            const key = keys[i];
            if (isNaN(key)) {
                // 如果key不是数字，就按照对象属性的方式访问
                if (i === keys.length - 1) {
                    return current[key];
                }
                current = current[key];
                if (!current) return current;
            } else {
                // 如果key是数字，就按照数组下标的方式访问
                if (i === keys.length - 1 && value !== undefined) {
                    return current[parseInt(key)];
                }
                current = current[parseInt(key)];
                if (!current) return current;
            }
        }
    }

    //根据路径设置对象属性值
    #setDataByPathAdvanced(obj, path, value) {
        const keys = this.#getPropKeys(path);

        let current = obj;
        let oldValue = null;

        for (let i = 0; i < keys.length; i++) {
            const key = keys[i];
            if (isNaN(key)) {
                // 如果key不是数字，就按照对象属性的方式访问
                if (i === keys.length - 1 && value !== undefined) {
                    oldValue = current[key];
                    current[key] = value;
                }
                current = current[key];
            } else {
                // 如果key是数字，就按照数组下标的方式访问
                if (i === keys.length - 1 && value !== undefined) {
                    oldValue = current[parseInt(key)];
                    current[parseInt(key)] = value;
                }
                current = current[parseInt(key)];
            }
        }

        return {
            data: current,
            oldValue: oldValue,
            newValue: value,
        };
    }

    //遍历元素
    TraverseElements(callBack) {        
        const container = this.Container;
        
        let stack = [container];

        while (stack.length > 0) {
            let currentItem = stack.pop();

            if (container != currentItem) {
                let ret = callBack(currentItem);
                //退出当前循环
                if (ret == false) continue;


                //判断当前元素是否自定义标签
                if (currentItem.tagName.startsWith("ZL-")) {
                    continue;
                }
            }
                         
            for (let i = currentItem.children.length - 1; i >=0; i--) {
                stack.push(currentItem.children[i]);
            }

        }
    }



    ValueFormat(type, value) {
        if (type == "object") {
            return JSON.parse(value);
        }
        else if (type == "number") {
            return Number(value);
        }
        else if (type == 'boolean') {
            return Boolean(value);
        }
        else {
            return value;
        }
    }

    get props() {
        return this._propsData;
    }

    get events() {
        return this._eventFunc;
    }

    _shadowRoot = null;
    get Container() {
        return this._shadowRoot ?? this;
    }

    _bufferTemplates = new Map();
    templateNode(key) {
        if (!this._bufferTemplates.has(key)) {
            //this._bufferTemplates.set(key, document.getElementById(key)?.content);
            this._bufferTemplates.set(key, zlHtmlElement.templateList.get(key)?.content);
        }

        return this._bufferTemplates.get(key).cloneNode(true);
    }

    //根据属性访问路径获取值
    Get(bindPro) {
        let bindVal = this.#getDataByPathAdvanced(this._propsData, bindPro);

        return bindVal;

        if (bindVal?.toValue) {
            return bindVal.toValue;
        }
        else {
            return bindVal;
        }
    }

    //根据属性访问路径配置值
    Set(bindPro, val) {
        let changeData = this.#setDataByPathAdvanced(this._propsData, bindPro, val);

        //同步绑定的数据
        if (this.UseDataBind) this.AsyncBindData(bindPro);

        let curEleProp = bindPro.toLowerCase();

        //触发Render
        if (this.isRender) {
            //已经执行render后，设置属性才需要调用render
            const event = {
                state: "property",
                data: {
                    attrName: curEleProp,
                    oldValue: changeData.oldValue,
                    newValue: changeData.newValue,
                },
                isPropMatch(prop) {
                    return curEleProp == prop.toLowerCase();
                }
            };

            this.Render(event);

            this.Rendered(event);
        }
    }


    #initElementBind() {

        if (this.observedAttributes.length <= 0) return;

        const updateDefaultData = (item) => {
            let attrNames = item.getAttributeNames();
            let zAttrs = attrNames.filter(x => x.startsWith("z-"));
            if (zAttrs.length <= 0) return;

            for (let i = 0; i < zAttrs.length; i++) {
                let name = zAttrs[i];
                let attrValue = item.getAttribute(name);
                if (!attrValue) continue;

                let bindPro = attrValue;

                if (name == "z-bind") {
                    //判断元素在标签上是否配置了value
                    if (item.tagName == "INPUT" || item.tagName == "SELECT" || item.tagName == "TEXTAREA") {
                        if (!item.getAttribute("value")) {
                            this.UpdateElementData(item, this.Get(bindPro));
                        }
                    }
                    else {
                        if (!item.textContent) {
                            this.UpdateElementData(item, this.Get(bindPro));
                        }
                    }
                }
                else {
                    this.UpdateElementData(item, this.Get(bindPro), name.replace("z-", ""));
                }

            }
        }

        if (this.UseBindOptimTag) {
            let bindElements = this.querySelectorAll(".zbind-optim");

            bindElements.forEach(item => { 
                updateDefaultData(item);
            });
        }
        else {
            this.TraverseElements((item) => {
                updateDefaultData(item);

                //let attrs = item.attributes;

                //for (let i = 0; i < attrs.length; i++) {
                //    if (!attrs[i].value) continue;

                //    let name = attrs[i].name;
                //    if (!name.startsWith("z-")) continue;

                //    let bindPro = attrs[i].value;

                //    if (name == "z-bind") {
                //        //判断元素在标签上是否配置了value
                //        if (item.tagName == "INPUT" || item.tagName == "SELECT" || item.tagName == "TEXTAREA") {
                //            if (!item.getAttribute("value")) {
                //                this.UpdateElementData(item, this.Get(bindPro));
                //            }
                //        }
                //        else {
                //            if (!item.textContent) {
                //                this.UpdateElementData(item, this.Get(bindPro));
                //            }
                //        }
                //    }
                //    else {
                //        this.UpdateElementData(item, this.Get(bindPro), name.replace("z-", ""));
                //    }

                //}
            });
        }
    }


    #linkStyle(cssid) {
        const cids = cssid.split(",");
        const sheets = [];

        cids.forEach((item) => {
            let cssSheet = document.querySelector(`link#${item}`)
            if (cssSheet) {
                if (!cssSheet.adopted) {
                    let sheet = cssSheet.sheet;
                    if (sheet) {
                        const newStyleSheet = new CSSStyleSheet();
                        newStyleSheet.replaceSync(Array.from(sheet.cssRules).map(rule => rule.cssText).join('\n'));

                        cssSheet.adopted = newStyleSheet;
                    }
                }

                sheets.push(cssSheet.adopted);
            }
        });

        this.Container.adoptedStyleSheets = sheets;

    }
        
    connectedCallback() {
        if (this.UseShadow && !this._shadowRoot) this._shadowRoot = this.attachShadow({ mode: 'open' });

        if (this.UseShadow) {

            //插入样式引用
            this.observedShadowLinks.css.forEach((item) => {
                const link = document.createElement('link');
                link.rel = 'stylesheet';
                link.href = item;
                this.Container.appendChild(link);
            });

            //插入脚本引用
            this.observedShadowLinks.js.forEach((item) => {
                const script = document.createElement('script');
                script.src = item;
                this.Container.appendChild(script);
            });
        }

        /*
        if (this.cssid) {
            if (this.UseShadow) this.#linkStyle(this.cssid);
        }
        */

        const event = {
            state: "connected",
            data: {},
            isPropMatch(prop) {
                return false;
            }
        };

        this.Render(event);

        this.Rendered(event);


        this.isRender = true;

        if (this.UseDataBind) this.#initDataBindEvent();
    }

    #initDataBindEvent() {
        //初始化默认值
        setTimeout(() => {
            this.#initElementBind();
        }, 0);


        //如果没有属性，则不需要监听input改变
        //if (this.observedAttributes.length <= 0) return;

        //配置事件
        this.oninput = (event) => {
            //let bindAttr = event.srcElement.getAttribute("z-bind");
            let eventSrc;
            if (event.composedPath) {
                eventSrc = event.composedPath()[0];
            }
            else {
                if (event.currentTarget != this) {
                    eventSrc = event.currentTarget;
                }
                else {
                    zlHint.Error("事件源获取失败");
                    return;
                }
            }

            let bindAttr = eventSrc.getAttribute("z-bind");
            if (!bindAttr) return;

            let propNames = bindAttr.split('.');

            let propInfo = this._propDefine[propNames[0]];
            if (!propInfo) return;

            let newValue = eventSrc.value;

            if (propNames.length > 1) {
                //绑定的对象属性的处理
                let objAccess = this._propsData[propInfo.name];

                for (let i = 1; i < propNames.length - 1; i++) {
                    objAccess = objAccess[propNames[i]];
                }

                let objValue = objAccess[propNames[propNames.length - 1]];

                newValue = this.ValueFormat(typeof objValue, newValue);
                objAccess[propNames[propNames.length - 1]] = newValue;

            }
            else {
                //绑定的变量属性的处理
                newValue = this.ValueFormat(propInfo.type, newValue);
                this._propsData[propInfo.name] = newValue;
            }


            this.AsyncBindData(bindAttr, eventSrc);

            this.TriggerEvent("datachange", { propName: propInfo.name, data: newValue })
        }
    }


    disconnectedCallback() {
        if (this.Unload) this.Unload();
    }

    Unload() {

    }

    Dispose() {

    }

    //触发事件
    TriggerEvent(event, data) {
        this.dispatchEvent(new CustomEvent(event.toLowerCase(), {
            bubbles: true, // 事件可以冒泡
            composed: true, // 事件可以穿过Shadow DOM边界
            detail: data
        }));
    }

    Append(node) {
        if (this._shadowRoot) {
            this._shadowRoot.appendChild(node);
        }
        else {
            this.appendChild(node);
        }
    }


    attributeChangedCallback(attrName, oldValue, newValue, namespace) {
        let propInfo = this._propDefine[attrName];
        if (propInfo) {
            //值类型转换
            newValue = this.ValueFormat(propInfo.type, newValue);

            //通过属性赋值，最后存入propsData中
            this[propInfo.name] = newValue;
        }

        if (!this.isRender) return;
        
        const event = {
            state: "element",
            data: {
                attrName,
                oldValue,
                newValue
            },
            isPropMatch(prop) {
                return attrName == prop.toLowerCase();
            }
        };

        this.Render(event);

        this.Rendered(event);

        if (propInfo && this.UseDataBind) this.AsyncBindData(attrName);

    }

    Render(event) {

        /*
        if (this.isRender) {
            if (event.isPropMatch("cssid")) {
                this.#linkStyle(this.cssid);
            }
        }
        */
    }

    Rendered(event) {

    }

    GetChildElementById(id) {
        return (this._shadowRoot ?? this).querySelectorAll(`#${id}`);
    }




    #regProps(propName, defaultVal) {

        let refreshRender = (propName, oldValue, newValue) => {
            //同步绑定的数据
            if (this.UseDataBind) this.AsyncBindData(propName);

            //触发render
            if (this.isRender) {
                const event = {
                    state: "property",
                    data: {
                        attrName: propName,
                        oldValue: oldValue,
                        newValue: newValue,
                    },
                    isPropMatch(prop) {
                        return prop.toLowerCase() == propName.toLowerCase();
                    }
                };

                this.Render(event);

                this.Rendered(event);
            }
        }

        let obsAccess = {
            get: () => {
                let propInfo = this._propDefine[propName];
                if (propInfo) {
                    return this._propsData[propInfo.name];
                }
                else {
                    return undefined;
                }
            },
            set: (val) => {
                let propInfo = this._propDefine[propName];
                if (!propInfo) return;

                let oldValue = this._propsData[propInfo.name];

                if (typeof val == "object") {
                    //如果属性赋予对象类型，则使用代理对象
                    if (val instanceof ObjectProxy) {
                        //已经是objectproxy代理对象
                        this._propsData[propInfo.name] = val;
                    }
                    else {
                        this._propsData[propInfo.name] = new ObjectProxy(val, (path, value) => {
                            if (path) {
                                refreshRender(propName + "." + path, oldValue, val);
                            }
                            else {
                                refreshRender(propName, oldValue, val);
                            }
                        });
                    }
                }
                else {
                    this._propsData[propInfo.name] = val;
                }

                refreshRender(propName, oldValue, val);

            },
            enumerable: false,
            configurable: true
        };

        let propInfo = {
            name: propName,
            type: typeof defaultVal,
        }

        //写入默认值和属性定义信息
        this._propsData[propName] = defaultVal;
        this._propDefine[propName] = propInfo

        Object.defineProperty(this, propName, obsAccess);

        if (propName != propName.toLowerCase()) {
            this._propDefine[propName.toLowerCase()] = propInfo;
            Object.defineProperty(this, propName.toLowerCase(), obsAccess);
        }
    }

    #regEvents(eventName, defaultCallBack) {
        let eventAccess = {
            get: () => {
                return this._eventFunc[this._eventDefine[eventName]];
            },
            set: (val) => {
                this._eventFunc[this._eventDefine[eventName]] = val;

                this.addEventListener(eventName.toLocaleLowerCase().replace("on", ""), (e) => {
                    val(e, e.detail)
                });
            },
            enumerable: false,
            configurable: true
        }

        //设置默认功能调用
        this._eventFunc[eventName] = defaultCallBack;

        this._eventDefine[eventName] = eventName;

        Object.defineProperty(this, eventName, eventAccess);

        if (eventName != eventName.toLowerCase()) {
            this._eventDefine[eventName.toLowerCase()] = eventName;
            //Object.defineProperty(this, eventName.toLowerCase(), eventAccess);
        }
    }

    //仅查找当前自定义元素下的元素
    QuerySelectorAll(selector, callBack) {
        let findResult = [];
        this.TraverseElements((item) => {
            if (item.matches(selector)) {
                if (callBack) {
                    let ret = callBack(item);
                    if (ret == false) return false;
                }

                findResult.push(item);
            }
        });

        return findResult;
    }

    //查询单个满足条件的元素
    QuerySelector(selector, callBack) {
        let findResult = [];
        this.TraverseElements((item) => {
            if (item.matches(selector)) {
                if (callBack) {
                    let ret = callBack(item);
                    if (ret == false) return false;
                }

                findResult.push(item);
                return false;
            }
        });

        return findResult;
    }

    static _regComponents = new Map();
    //自定义注册
    static zlCustomRegister(regName, regComponent) {
        let curRegComponent = zlHtmlElement._regComponents.get(regName);
        if (curRegComponent) {
            //console.warn(`自定义元素【 ${regName}】 已被注册`);
            return;
        }


        
        let regObsTotalAttrs = [];
        let regListenerAttrs = [];
        let regEventAttrs = [];
        let regTemplates = [];
        let regLinks = {
            css: [],
            js:[]
        };
        let regShadowLinks = {
            css: [],
            js: []
        };

        let proto = regComponent;
        while (proto.name != "HTMLElement") {
            
            //配置属性
            if (proto.props) {
                let keys = Object.keys(proto.props);
                keys.forEach((item) => {

                    if (regListenerAttrs.indexOf(item.toLowerCase()) < 0) {
                        regListenerAttrs.push(item.toLowerCase());

                        regObsTotalAttrs.push({
                            name: item,
                            defaultValue: proto.props[item],
                        });
                    }
                });
            }
            

            //配置事件
            if (proto.events) {
                let keys = Object.keys(proto.events);
                keys.forEach((item) => {
                    if (!regEventAttrs.find((fitem) => fitem.name == item)) {
                        regEventAttrs.push({
                            name: item,
                            func: proto.events[item],
                        });
                    }
                });
            }

            /*
            //创建模板字符串
            if (proto.templates) {
                let keys = Object.keys(proto.templates);
                keys.forEach((item) => {
                    if (regTemplates.indexOf(item) < 0 && !document.getElementById(item)) {
                        regTemplates.push(item);

                        const templateEle = document.createElement("template");
                        templateEle.id = item;
                        templateEle.innerHTML = proto.templates[item];

                        //插入到模板列表
                        zlHtmlElement.templateList.set(item, templateEle);

                        //添加模板
                        //if (typeof proto.templates[item] == "string") {
                        //    $(document.head).append(`<template id="${item}">${proto.templates[item]}</template>`);
                        //}
                    }
                });
            }
            */

            //创建外部链接配置
            //if (proto.links) {
                //let csss = proto.links.css ?? [];
                //csss.forEach((item) => {
                //    if (regLinks.css.indexOf(item) < 0) {
                //        regLinks.css.push(item);
                //    }
                //});

                //let jss = proto.links.js ?? [];
                //jss.forEach((item) => {
                //    if (regLinks.js.indexOf(item) < 0) {
                //        regLinks.js.push(item);
                //    }
                //});

            //}

            /*
            //创建Shadow链接配置
            if (proto.shadowlinks) {
                let csss = proto.shadowlinks.css ?? [];
                csss.forEach((item) => {
                    if (regShadowLinks.css.indexOf(item) < 0) {
                        regShadowLinks.css.push(item);
                    }
                });

                let jss = proto.shadowlinks.js ?? [];
                jss.forEach((item) => {
                    if (regShadowLinks.js.indexOf(item) < 0) {
                        regShadowLinks.js.push(item);
                    }
                });

            }
            */
            proto = proto.__proto__;
        }
        

        regComponent.prototype.observedAttributes = regObsTotalAttrs;
        regComponent.prototype.observedEvents = regEventAttrs;//设置事件
        //regComponent.prototype.observedTemplates = regTemplates;
        //regComponent.prototype.observedLinks = regLinks;
        //regComponent.prototype.observedShadowLinks = regShadowLinks;

        //创建自定义元素连接资源
        //Dependency.LoadDependencies(regLinks.css);
        //Dependency.LoadDependencies(regLinks.js);

        regComponent.observedAttributes = regListenerAttrs;

        customElements.define(regName, regComponent);

        zlHtmlElement._regComponents.set(regName, regComponent);

        //处理amd定义冲突问题
        if (window.define) delete define.amd;
    }

}


class zlBindElement extends zlHtmlElement { 
    UseDataBind = true;
}


//

//数据绑定组件
//class zlAppComponent extends zlHtmlElement {
//    static props = {
//        data: {}
//    }
//}
//zlHtmlElement.zlCustomRegister("zl-app", zlAppComponent);
//

//
// 自动配置监视属性
// 自动创建属性访问器
// 属性元素直接映射
// 变量绑定
// 事件绑定
//

//验证总结：
//1.shadowndom中引入过多的样式或包含过多样式的文件，会影响加载性能,最好使用全局样式（样式穿透），可参考对part.css的样式使用；
//2.自定义标签如果要嵌套自己或其他自定义标签，则最好在标签内部使用shadowdom方式，否则可能造成父级在查找子级元素时对处理逻辑或元素访问产生错误，尤其是嵌套自身的情况下；
//3.使用shadowdom时，如果mode选项设置为closed，则事件触发时，event的srcElement获取不到shadowdom内部的触发元素，需要将mode设置为open；
//4.shadowdom中触发自定义事件时，需要允许事件冒泡和边界穿透，不然外部响应不到自定义事件，可参考TriggerEvent中的事件处理；
//5.使用html模板+shadowdom方式有助于页面显示速度的提升，创建html模板后，使用模板节点的cloneNode方法，减少了html解析及多次appendChild的时间;
//6.相对情况下，在加载大量自定义元素的情况下，使用shandowdom比不使用shadowdom方式性能会有一定降低，因为shadowdom会有额外的开销，如维护shadowdom根节点，创建自己的样式作用域等；

export { zlHtmlElement}; 
