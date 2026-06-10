
/**
 * 选项值域缓存处理
 * 
 * bufferItem{
 * key:"",
 * option:{},
 * callBacks:[{eleTag:null,callBack:null}],
 * isSwitchDomain:false,
 * data:[]
 * }
 */
export class OptionBuffer {
    static _options = [];
    //static _requested = false;

    constructor() {
        window.addEventListener('storage', async (e) => {
            if (e.key === "option-key") {
                const key = e.newValue.split("#")[0];

                OptionBuffer.ClearOptionBufferByKey(key);
                await OptionBuffer.AsyncRequestOptionBuffer();
            }
            else if (e.key === "option-restypeid") {
                const resTypeId = e.newValue.split("#")[0];

                OptionBuffer._options.forEach((item) => {
                    if (item.option?.resource_id == resTypeId) {
                        let key = item.key;
                        OptionBuffer.ClearOptionBufferByKey(key);
                    }
                });

                await OptionBuffer.AsyncRequestOptionBuffer();
            }
        });
    }

    /**
     * 根据key清除指定缓存
     * @param {any} key
     */
    static ClearOptionBufferByKey(key) {
        let bufItem = OptionBuffer._options.find((x) => x.key == key);
        if (!bufItem) return;

        bufItem.data = null;
    }

    /**
     * 通知选项更新
     * @param {any} key
     */
    static async AsyncNotifyOptionUpdate(key) {
        OptionBuffer.ClearOptionBufferByKey(key);

        sessionStorage.setItem("option-key", key + "#" + uuid());

        await OptionBuffer.AsyncRequestOptionBuffer();
    }

    /**
     * 通知选项更新
     * @param {any} key
     */
    static async AsyncNotifyOptionUpdateByResTypeId(resTypeId) {
        if (!OptionBuffer._options || OptionBuffer._options.length == 0) return;

        sessionStorage.setItem("option-restypeid", resTypeId + "#" + uuid());

        OptionBuffer._options.forEach((item) => {
            if (item.resTypeId == resTypeId) {
                let key = item.key;
                OptionBuffer.ClearOptionBufferByKey(key);
            }
        });

        await OptionBuffer.AsyncRequestOptionBuffer();
    }

    /**
     * 从缓存载入选项
     * @param {any} keyItem 下拉选项的唯一识别项
     * @param {any} callBack 选项回调处理函数
     * @param {any} isImmed 是否立即执行
     * @param {any} eleTag 标记元素的识别标记，用于相同选项时的不同元素回调处理
     * {
     * key:null,
     * option:
     *   {
     *   },
     * }
     */
    static LoadOptionByBuffer(keyItem, callBack, isImmed, eleTag) {
        let bufItem = OptionBuffer._options.find((x) => x.key == keyItem.key);
        //处理多个带参服务选项获取值
        if (keyItem.key == "") {
            bufItem = null;
        }
        //判断是否找到
        let find = false;
        if (bufItem) {
            let cb = bufItem.callBacks.find((y) => y.tag == eleTag);
            if (cb) find = true;
        }

        if (isImmed && find && bufItem.data) {
            //有缓存的数据
            callBack(bufItem.data, eleTag);
        }
        else {
            //注册缓存
            if (!bufItem) {
                bufItem = {
                    key: keyItem.key,
                    option: keyItem.option,
                    isSwitchDomain: keyItem.isSwitchDomain,//是否允许切圈
                    callBacks: [{
                        tag: eleTag,
                        callBack: callBack,
                    }],
                    //callBack: callBack
                };

                OptionBuffer._options.push(bufItem);
            }
            else {
                if (!find) {
                    bufItem.callBacks.push({
                        tag: eleTag,
                        callBack: callBack,
                    });
                }
            }

            if (isImmed) {
                let optDatas = webapi.GetOptionValueListByColumnId([keyItem.option], keyItem.isSwitchDomain);
                if (optDatas) {
                    let curOptionData = optDatas[keyItem.key];
                    bufItem.data = curOptionData?.OptionValue;
                    if (optDatas.ViewResList) {
                        const colCfg = optDatas.ViewResList.find(x => x.columnId == keyItem.option.columnId);
                        if (colCfg) {
                            bufItem.resTypeId = colCfg.ResourceId;
                        }
                    }
                }

                if (callBack) callBack(bufItem.data, eleTag);
            }


        }
    }

    /**
     * 清除缓存
     */
    static ClearOptionBuffer() {
        OptionBuffer._options = [];
    }

    /**
     * 清除回掉
     */
    static ClearOptionCallBack() {
        OptionBuffer._options.forEach((item) => {
            item.callBacks = [];
        });
    }


    static getRequestOptions() {
        let ids = "";
        let normalOptions = [];
        let switchOptions = [];

        OptionBuffer._options.forEach((item) => {
            if (item.data) return;//有数据时，则不重复请求

            if (item.key) {
                if (ids.indexOf(item.key) == -1) {
                    if (ids) ids = ids + ",";
                    ids = ids + item.key;

                    if (item.isSwitchDomain) {
                        switchOptions.push(item.option)
                    }
                    else {
                        normalOptions.push(item.option);
                    }
                }
            }
        });

        if (!ids) return null;

        return {
            normalOptions: normalOptions,
            switchOptions: switchOptions
        }
    }


    static getOptionDatas(normalOptions, switchOptions) {
        let optionDatas = {};

        let switchOptionDatas = {};
        if (switchOptions.length > 0) {
            switchOptionDatas = webapi.GetOptionValueListByColumnId(switchOptions, true);
        }

        let normalOptionDatas = {};
        if (normalOptions.length > 0) {
            normalOptionDatas = webapi.GetOptionValueListByColumnId(normalOptions, false);
        }
        optionDatas = { ...normalOptionDatas, ...switchOptionDatas };


        return optionDatas;
    }

    static async asyncGetOptionDatas(normalOptions, switchOptions) {
        let optionDatas = {};

        let switchOptionDatas = {};
        if (switchOptions.length > 0) {
            switchOptionDatas = await webapi.AsyncGetOptionValueListByColumnId(switchOptions, true);
        }

        let normalOptionDatas = {};
        if (normalOptions.length > 0) {
            normalOptionDatas = await webapi.AsyncGetOptionValueListByColumnId(normalOptions, false);
        }
        optionDatas = { ...normalOptionDatas, ...switchOptionDatas };


        return optionDatas;
    }

    /**
     * 请求选项缓存
     */
    static RequestOptionBuffer() {

        const requestOptions = OptionBuffer.getRequestOptions();

        let optionDatas = {};

        if (requestOptions != null) {
            optionDatas = OptionBuffer.getOptionDatas(requestOptions.normalOptions, requestOptions.switchOptions);
        }

        OptionBuffer._options.forEach((item) => {
            //通过key过滤出当前选项的数据
            if (!item.data) {
                item.data = optionDatas?.[item.key];

                if (optionDatas.ViewResList) {
                    const colCfg = optionDatas.ViewResList.find(x => x.columnId == item.key);
                    if (colCfg) {
                        item.resTypeId = colCfg.ResourceId;
                    }
                }
            }
            //调用回调初始化下拉选项
            if (item.callBacks) {
                item.callBacks.forEach((cb) => {
                    cb.callBack(item.data, cb.tag);
                });
                //item.callBack(item.data);
            }
        });

        OptionBuffer.ClearOptionCallBack();

        //OptionBuffer._requested = true;
    }

    static async AsyncRequestOptionBuffer() {

        const requestOptions = OptionBuffer.getRequestOptions();

        let optionDatas = {};

        if (requestOptions != null) {
            optionDatas = await OptionBuffer.asyncGetOptionDatas(requestOptions.normalOptions, requestOptions.switchOptions);
        }

        OptionBuffer._options.forEach((item) => {
            //通过key过滤出当前选项的数据
            if (!item.data) {
                item.data = optionDatas?.[item.key];

                if (optionDatas.ViewResList) {
                    const colCfg = optionDatas.ViewResList.find(x => x.columnId == item.key);
                    if (colCfg) {
                        item.resTypeId = colCfg.ResourceId;
                    }
                }
            }
            //调用回调初始化下拉选项
            if (item.callBacks) {
                item.callBacks.forEach((cb) => {
                    cb.callBack(item.data, cb.tag);
                });
                //item.callBack(item.data);
            }
        });

        OptionBuffer.ClearOptionCallBack();

        //OptionBuffer._requested = true;
    }

    /**
     * 不适用缓存请求选项，场景：列表顶部的视图过滤项，数据只需要表格中已经存在的数据，然后在编辑表格数据时，又需要所有选项，不能用同一个逻辑来处理，否则编辑表格数据时，也只会有过滤之后的选项值
     * params:{
     *  "key": columnData.column_id,
            "option": {
                "columnId": columnData.column_id,
                "OpView_Id": columnData.OpView_Id,
                "OpView_Data_Source": columnData.OpView_Data_Source,
                "newOption": true,
                Filter
            }
     * }
     */
    static RequestOptionBufferNoCache(params) {
        let ids = "";
        let normalOptions = [];
        let switchOptions = [];

        params.forEach((item) => {
            if (item.key) {
                if (ids.indexOf(item.key) == -1) {
                    if (ids) ids = ids + ",";
                    ids = ids + item.key;

                    if (item.isSwitchDomain) {
                        switchOptions.push(item.option)
                    }
                    else {
                        normalOptions.push(item.option);
                    }
                }
            }
        });

        let optionDatas = {};

        if (ids) {
            let switchOptionDatas = {};
            if (switchOptions.length > 0) {
                switchOptionDatas = webapi.GetOptionValueListByColumnIdNoCache(switchOptions, true);
            }

            let normalOptionDatas = {};
            if (normalOptions.length > 0) {
                normalOptionDatas = webapi.GetOptionValueListByColumnIdNoCache(normalOptions, false);
            }
            optionDatas = { ...normalOptionDatas, ...switchOptionDatas };

        }

        params.forEach((item) => {
            //调用回调初始化下拉选项
            if (item.callBack) {
                item.callBack(optionDatas[item.key]);
            }
        });
    }

    /**
     * 删除指定的选项
     * @param {any} key
     */
    static DeleteOptionBuffer(key) {
        let idx = OptionBuffer._options.findIndex((x) => x.key == key);

        let item = null;
        if (idx >= 0) item = OptionBuffer._options[idx];

        if (!item) return;

        item.data = null;

        //清除选项缓存
        delete webapi[item.option];
    }

    static {
        window.OptionBuffer = OptionBuffer;
    }
}