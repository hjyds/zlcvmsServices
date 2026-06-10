/**
 * 数据缓存buffer
 */
export class Cache {
    static dataBuffer = new Map();
    /**
     * 获取缓存
     * @param {any} key
     * @returns
     */
    static getCache = (key) => {
        const item = Cache.dataBuffer.get(key);
        if (!item) {
            return null
        }
        const now = new Date();

        // 检查缓存是否过期
        if (item.expiry && now.getTime() > item.expiry) {
            Cache.dataBuffer.delete(key);
            return null
        }
        return item.value;
    }

    /**
     * 设置缓存
     * @param {any} key
     * @param {any} val
     * @param {any} expireInMinutes
     */
    static setCache = (key, val, expireInMinutes) => {
        const now = new Date();
        const item = {
            value: val,
            expiry: expireInMinutes ? (now.getTime() + expireInMinutes * 60000) : null
        };
        Cache.dataBuffer.set(key, item);
    }

    /**
     * 移除缓存
     * @param {any} key
     */
    static removeCache = (key) => {
        Cache.dataBuffer.delete(key)
    }

    /**
     * 清空缓存
     */
    static clearCache = () => {
        Cache.dataBuffer.clear();
    }

}