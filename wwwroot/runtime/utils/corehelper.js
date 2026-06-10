export class EventHelper {
    static handlerStorage = new WeakMap();

    // 绑定事件
    static Bind(element, event, filterOrHandler, handler) {
        if (!(element instanceof HTMLElement) && !(element instanceof Document) && element !== window) {
            throw new Error("元素事件绑定异常：绑定元素必须是 DOM 元素");
            return;
        }

        if (!EventHelper.handlerStorage.has(element)) {
            EventHelper.handlerStorage.set(element, new Map());
        }

        //if (!element.handlers) element.handlers = new Map();

        let bindHandler;
        if (typeof filterOrHandler == "function") {
            //不使用filter的处理
            bindHandler = filterOrHandler;
        }            
        else {
            if (!handler) {
                throw `绑定元素【${element.tagName}】的【${event}】事件时，没有可执行的事件处理函数`;
            }

            //传递了filter的处理
            bindHandler = (e) => {
                let target;
                if (e.target.matches(filterOrHandler)) {
                    target = e.target;
                }
                else{
                    const p = e.target.closest(filterOrHandler);
                    if (!p) return;

                    target = p;
                }
                //判断element是否包含target目标元素
                if (!element.contains(target)) return;

                //调用handler处理
                handler(e);                
            }
        }

        //判断是否有绑定的事件
        //let bindHandlers = element.handlers.get(event);
        let bindHandlers = EventHelper.handlerStorage.get(element).get(event);
        if (!bindHandlers) {
            bindHandlers = [];

            //element.handlers.set(event, bindHandlers);
            EventHelper.handlerStorage.get(element).set(event, bindHandlers);
        }

        bindHandlers.push({
            event: event,
            handler: bindHandler,
        });

        element.addEventListener(event, bindHandler);
    }

    //判断是否绑定了事件
    static HasBind(element, event) {
        //return element.handlers && element.handlers.find(h => h.event === event);
        if (!EventHelper.handlerStorage.has(element)) return false;

        const handlers = EventHelper.handlerStorage.get(element);

        return handlers.has(event);
    }

    /**
     * 根据handler移除事件
     * @param {any} element
     * @param {any} eventHandler
     * @returns
     */
    static UnBindByHandler(element, eventHandler) {
        if (!EventHelper.handlerStorage.has(element)) return;

        const handlers = EventHelper.handlerStorage.get(element);

        let curEvent;
        for (let events of handlers.values()) {
            for (let i = events.length - 1; i >= 0; i--) {
                if (events[i].handler === eventHandler) {
                    curEvent = events[i].event;
                    events.splice(i, 1);
                }
            }
        }

        if (curEvent && handlers.get(curEvent)?.length <= 0) {
            handlers.delete(curEvent);
        }
    }

    //移除元素事件
    static UnBind(element, event, exceptEvent) {
        //if (!element.handlers) return;
        if (!EventHelper.handlerStorage.has(element)) return;

        const handlers = EventHelper.handlerStorage.get(element);

        for (let events of handlers.values()) {
            for (let i = events.length - 1; i >= 0; i--) {

                let handlerItem = events[i];

                //排除不需要移除的事件
                if (exceptEvent && exceptEvent.indexOf(handlerItem.event) >= 0) continue;

                if (event) {
                    if (handlerItem.event == event) {
                        element.removeEventListener(handlerItem.event, handlerItem.handler);
                        events.splice(i, 1);
                    }
                }
                else {
                    element.removeEventListener(handlerItem.event, handlerItem.handler);
                    events.splice(events.indexOf(handlerItem), 1);
                }
            }
        }

        if (event) {
            handlers.delete(event);
        }
        else {
            if (exceptEvent) {
                for (let key of Array.from(handlers.keys())) {
                    if (exceptEvent.indexOf(key) >= 0) continue;

                    handlers.delete(key);
                }
            }
            else {
                handlers.clear();
            }
        }
    }

    //阻止事件冒泡
    static StopPropagation(element, event) {
        EventHelper.Bind(element, event, (e) => {
            e.stopPropagation();
        });
    }
}


export class Mutex {

    constructor() {
        this.queue = [];
        this.locked = false;
    }

    Lock() {
        const unlockNext = () => {
            this.locked = false;
            if (this.queue.length > 0) {
                this.queue.shift()(); // 处理下一个锁请求
            }
        };

        if (this.locked) {
            return new Promise(resolve => this.queue.push(() => resolve(unlockNext)));
        } else {
            this.locked = true;
            return Promise.resolve(unlockNext);
        }
    }

}


export class HtmlRender {
    static #renderProcess = [];
    static #observer = new Map();

    static Start() {
        HtmlRender.#renderProcess.push(1);
    }

    static End() {
        setTimeout(() => {
            HtmlRender.#renderProcess.shift();
        }, 100);
    }

    static Abort() {
        HtmlRender.#renderProcess.length = 0;
    }

    static StartPromise(timeout) {
        let _this = this;
        HtmlRender.#renderProcess.push(1);

        const { promise, resolve } = Promise.withResolvers();

        setTimeout(() => {
            resolve(true);
        }, timeout ?? 3000);

        return {
            Release: () => {
                resolve(true);
            },
            End: async () => {
                await promise;
                setTimeout(() => { 
                    HtmlRender.#renderProcess.shift();
                }, 10);
            }
        }
    }

    static RegVisibleObserver(element, intersectionChange, groupKey) {
        if (element._onIntersectionChange) return;
        
        if (!groupKey) groupKey = "documentGroup";

        let curObs = HtmlRender.#observer.get(groupKey);
        if (!curObs) {
            curObs = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    try {
                        let item = entry.target;

                        item.isIntersecting = entry.isIntersecting;

                        if (item._onIntersectionChange) item._onIntersectionChange(item, entry.isIntersecting);
                    }
                    catch (err) {
                        zlHint.Error("IntersectionObserver Error", err);
                    }
                });
            });

            curObs.regElements = [];

            HtmlRender.#observer.set(groupKey, curObs);
        }

        element._onIntersectionChange = intersectionChange;
        curObs.regElements.push(element);
        curObs.observe(element);
    }

    static TakeVisibleObserver(state, groupKey, isForce) {

        if (!groupKey) groupKey = "documentGroup";

        let curObs = HtmlRender.#observer.get(groupKey)
        if (!curObs) return;
        
        let entrieItems = curObs.regElements;
        if (!entrieItems) return;

        entrieItems.forEach(item => {
            //元素进入视口
            if (item.isIntersecting != state || isForce) {
                item.isIntersecting = state;
                if (item._onIntersectionChange) item._onIntersectionChange(item, state);
            }
        });
    }

    static IsUpdating() {
        return HtmlRender.#renderProcess.length > 0;
    }

    /**
     * 等待更新完成，异步方式
     * @returns
     */
    static async WaitUpdatingAsync() {
        return new Promise((resolve) => {
            let loopTime = setInterval(() => {
                if (!HtmlRender.IsUpdating()) {
                    clearInterval(loopTime);
                    resolve(1);
                }
            }, 10);
        });
    }

    /**
     * 等待更新完成
     * @param {any} cb
     */
    static WaitUpdating(cb) {
        let loopTime = setInterval(() => {
            if (!HtmlRender.IsUpdating()) {
                clearInterval(loopTime);
                cb();
            }
        }, 10);
    }

    static {
        window.HtmlRender = HtmlRender;
    }
}


/**
* render管理，增加防抖处理
*/
export class RenderManager {
    static pendingUpdates = new Map();
    static updateTimer = null;

    /**
     * 设置render任务
     * @param {any} component
     * @param {any} data
     */
    static RenderTask(component, data) {
        RenderManager.pendingUpdates.set(component, data);

        if (RenderManager.updateTimer) {
            clearTimeout(RenderManager.updateTimer);
        }

        RenderManager.updateTimer = setTimeout(() => {
            RenderManager.FlushUpdates();
        },16); // 约等于一帧的时间
    }

    static FlushUpdates() {
        RenderManager.pendingUpdates.forEach((data, component) => {
            component.LoadData(data);
        });
        RenderManager.pendingUpdates.clear();
        RenderManager.updateTimer = null;
    }
}