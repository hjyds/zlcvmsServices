// 兼容性处理
export class GlobalCompatibility {
    static Extend() {
        // 处理旧版浏览器不支持Promise.withResolvers的情况
        if (!Promise.withResolvers) {
            Promise.withResolvers = function () {
                let resolve, reject;
                const promise = new Promise((res, rej) => {
                    resolve = res;
                    reject = rej;
                });
                return { promise, resolve, reject };
            };
        }

        //延迟处理
        if (!Promise.delay) {
            Promise.delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));
        }

        // 处理旧版浏览器不支持Object.groupBy的情况
        if (!Object.groupBy) {
            Object.groupBy = (arr, key) => {
                let result = {};
                const isFunc = (typeof key == "function");

                if (arr.forEach) {
                    arr.forEach(function (item) {
                        let value = isFunc ? key(item) : item[key];
                        if (!result[value]) {
                            result[value] = [];
                        }
                        result[value].push(item);
                    });
                } else {
                    // 兼容老版本浏览器处理
                    let item = arr.next();
                    while (!item.done) {
                        let value = isFunc ? key(item) : item[key];
                        if (!result[value]) {
                            result[value] = [];
                        }
                        result[value].push(item);
                        item = arr.next();
                    }
                }
                return result;
            };
        }

        // 处理旧版浏览器不支持String.prototype.replaceAll的情况
        if (!(String.prototype.replaceAll)) {
            String.prototype.replaceAll = function (searchValue, replaceValue) {
                let reg = new RegExp(searchValue, 'g');
                return this.replace(reg, replaceValue);
            }
        }
    }

    static {
        GlobalCompatibility.Extend();
    }
}