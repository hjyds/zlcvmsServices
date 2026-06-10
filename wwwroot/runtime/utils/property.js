/**
 * 组件属性对象
 */
export class ObjectProperties {
    #instance;
    #propData;
    #propChangeCb;
    #propInfos;

    _instanceId;

    constructor(instance, propData, defaultProp, propInfos, propChangeCb,) {
        this.#instance = instance;
        this.#propData = { ...defaultProp, ...propData };
        this.#propInfos = propInfos ?? [];
        this.#propChangeCb = propChangeCb;

        this._instanceId = instance.Id??uuid();
    }

    get Instance() {
        return this.#instance;
    }

    /**
     * 属性数据
     */
    get Data() {
        return this.#propData;
    }

    /**
     * 属性信息
     */
    get Info() {
        return this.#propInfos;
    }

    /**
     * 注册属性信息
     * @param {any} propInfo
     */
    RegPropInfo(propInfo) {
        if (Array.isArray(propInfo)) {
            for (let propInfoItem of propInfo) {
                this.#propInfos.push(propInfoItem);
            }
        }
        else {
            this.#propInfos.push(propInfo);
        }
    }

    /**
     * 获取属性信息
     * @param {any} propName
     * @returns
     */
    GetPropInfo(name) {
        return this.#propInfos.find(x => x.name == name);
    }

    /**
     * 清空属性信息
     */
    ClearPropInfo() {
        this.#propInfos = [];
    }


    /**
     * 获取属性值
     * @param {any} name
     * @returns
     */
    GetValue(name) {
        return this.#propData[name];
    }


    #isStartUpdate;
    #updateProps = {
        props: [],
    };
    /**
     * 配置属性值
     * @param {any} name
     * @param {any} value
     */
    SetValue(name, value) {
        try {
            //如果值相同，则不更新
            if (this.#propData[name] === value) return;

            this.#propData[name] = value;

            if (this.#isStartUpdate) {
                this.#updateProps[name] = value;
                this.#updateProps.props.push(name);
            }
            else {
                let data = {};
                data[name] = value;
                data["props"] = [name];

                this.#propChangeCb?.(data, this);
            }
        }
        catch (error) {
            zlHint.Error("属性设置异常：" + error);
        }
    }


    BeginUpdate() {
        this.#isStartUpdate = true;
        this.#updateProps = {
            props: []
        };
    }

    EndUpdate() {
        if (this.#isStartUpdate) {
            this.#propChangeCb?.(Object.assign({}, this.#updateProps), this);
        }
        this.#isStartUpdate = false;
        this.#updateProps = {
            props: []
        };
    }
}