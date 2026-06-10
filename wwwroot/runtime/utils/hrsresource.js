import { ResourceApi, Power } from "/runtime/api/hrsqmapi.js?v=[import-ver]";
import { publicConstVar } from "/runtime/utils/resconstvar.js?v=[import-ver]"

/**
 * 资源
 */
export class Resource {
    #contextInstance;
    #initData;

    get ContextInstance() {
        return this.#contextInstance;
    }

    get InitData() {
        return this.#initData;
    }

    get AllowSwitchDomain() {
        return this.#contextInstance?.AllowSwitchDomain;
    }

    constructor(contextInstance , initData) {
        this.#contextInstance = contextInstance;
        this.#initData = initData;
    }
}


/**
 * 
 * hrs资源数据对象
 */
export class HrsResource extends Resource {
    #resData = null;//资源数据
    #resTypeId;//资源类型ID
    #resViewId;//视图ID
    #resDisplayId;//展现ID
    #udsCodeId = "";//udsCodeid，支持外部数据库
    #udsCode = "";//udsCode，支持外部数据库
    #typeInfo;//资源类型信息
    #viewInfo;//视图信息
    #resProps;//视图列信息
    #rowCount;//查询行数据

    #jsonData;//包含结构和数据的json
    constructor(contextInstance, initData) {
        super(contextInstance, initData);
    }

    /**
     * 资源数据
     */
    get ResData() {
        return this.#resData;
    }

    set ResData(val) {
        return this.#resData = val;
    }

    get RowCount() {
        return this.#rowCount;
    }

    set RowCount(val) {
        return this.#rowCount = val;
    }

    get JsonData() {
        return this.#jsonData;
    }

    //json数据传入
    set JsonData(val) {
        this.#jsonData = val;

        if (val) {
            let curView = val.viewInfo;

            this.#viewInfo = curView;
            this.#resTypeId = curView.view_type_id;
            this.#resViewId = curView.view_id;

            if (curView.ViewShows && curView.ViewShows.length > 0) {
                this.#resDisplayId = curView.ViewShows[0].ViewShowId;
            }
        }
        else {
            this.#viewInfo = null;
            this.#resTypeId = null;
            this.#resViewId = null;
            this.#resDisplayId = null;
        }

    }

    /**
     * 视图信息
     */
    get ViewInfo() {
        if (!this.#resViewId) return null;
        if (this.#viewInfo) return this.#viewInfo;
        
        if (this.InitData?.config) {
            //从initdata中读取视图            
            this.#viewInfo = this.InitData.config;
            this.#viewInfo.view_columns = this.InitData.columns;
            this.#viewInfo.ViewShows = this.InitData.shows;
            this.#viewInfo.Opers = this.InitData.opers;
        }
        else {
            try {
                if (this.UdsCodeId) webapi.blockUseUdsCodeId = this.UdsCodeId;
                this.#viewInfo = ResourceApi.GetResourceView(this.#resViewId, this.AllowSwitchDomain);
                if (this.UdsCodeId) webapi.blockUseUdsCodeId = "";
            }
            catch (err) {
                throw new Error(`资源视图获取异常：${err.message}`, err);
            }
        }

        return this.#viewInfo
    }
    set ViewInfo(val) {
        this.#viewInfo = val;
    }


    get TypeInfo() {
        if (!this.#resTypeId) return null;
        if (this.#typeInfo) return this.#typeInfo;

        try {
            this.#typeInfo = ResourceApi.GetResourceType(this.#resTypeId, this.AllowSwitchDomain);
        }
        catch (err) {
            throw new Error(`资源类型获取异常：${err.message}`, err);
        }

        return this.#typeInfo
    }

    set TypeInfo(val) {
        this.#typeInfo = val;
    }

    /**
     * 资源类型ID
     */
    get TypeId() {
        return this.#resTypeId;
    }

    set TypeId(val) {
        if (val !== this.#resTypeId) {
            this.#typeInfo = null;
            this.#resProps = null;
        }

        this.#resTypeId = val;
    }

    /**
     * 资源视图ID
     */
    get ViewId() {
        return this.#resViewId;
    }

    set ViewId(val) {
        if (val !== this.#resViewId) this.#viewInfo = null;
        this.#resViewId = val;
    }

    /**
     * 展现ID
     */
    get DisplayId() {
        return this.#resDisplayId;
    }

    set DisplayId(val) {
        this.#resDisplayId = val;
    }

    /**
     * udsCodeID
     */
    get UdsCodeId() {
        return this.#udsCodeId;
    }

    set UdsCodeId(val) {
        this.#udsCodeId = val ?? "";
    }


    /**
 * udsCodeID
 */
    get UdsCode() {
        return this.#udsCode;
    }

    set UdsCode(val) {
        this.#udsCode = val ?? "";
    }



    async Init() {
        if (this.#jsonData) return;

        if (this.InitData?.config) {
            //从initdata中读取视图
            this.#viewInfo = this.InitData.config;
            this.#viewInfo.view_columns = this.InitData.columns;
            this.#viewInfo.ViewShows = this.InitData.shows;
            this.#viewInfo.Opers = this.InitData.opers;

        }
        else
        {
            if (this.#resViewId) {
                if (this.#resViewId) {
                    const udsCode = webapi.calcUdsCode({
                        useUdsCodeId: this.UdsCodeId,
                        useUdsCode: this.UdsCode,
                        isSwitchCircle: this.AllowSwitchDomain
                    })
                    this.#viewInfo = await ResourceApi.GetResourceViewAsync(this.#resViewId, false, '', udsCode);//组件的视图结构不允许切圈
                }
            }
        }
    }


    /**
     * 资源权限
     * @returns
     */
    get PowerState() {
        if (!this.#resTypeId) return "";

        let powerInfo = Power.GetEditPagePower(this.#resTypeId);
        return powerInfo ? powerInfo.authority_type : "";

    }

    /**
     * 更新视图信息
     * @param {any} viewId
     * @param {any} resDetailId
     * @returns
     */
    UpdateViewInfo(viewId, resDetailId) {
        this.#resViewId = viewId;

        try {
            if (this.UdsCodeId) webapi.blockUseUdsCodeId = this.UdsCodeId;
            this.#viewInfo = ResourceApi.GetResourceView(this.#resViewId, this.AllowSwitchDomain, resDetailId);
            if (this.UdsCodeId) webapi.blockUseUdsCodeId = "";
        }
        catch (err) {
            throw new Error(`资源视图获取异常：${err.message}`, err);
        }

        return this.#viewInfo
    }

    //从json数据中获取匹配数据
    #getJsonData(matching = []) {
        let curData = this.#jsonData.data;

        if (matching && matching.length > 0) {
            curData = curData.filter((x) => {
                let isMatch = true;

                for (let i = 0; i < matching.length; i++) {
                    const curMatching = matching[i];

                    //判断是否匹配
                    if (x[curMatching.relId] == curMatching.val) {
                        isMatch = true;
                    }
                    else {
                        isMatch = false;
                        break;
                    }
                }

                return isMatch;
            });
        }

        return curData;
    }

    /**
     * 获取资源明细
     */
    GetResourceData(matching = [], AllowSwitchDomain, linkConditionType) {
        if (this.#jsonData) {
            this.#resData = this.#getJsonData(matching);
        }
        else {
            if (!this.#resTypeId || !this.#resViewId) return [];
            let para = {
                "resTypeId": this.#resTypeId,
                "viewId": this.#resViewId,
                "row": 0,
                "source": "资源类型",
                matching
            };

            matching.forEach(m => {
                if (linkConditionType == 2) {
                    m["isOr"] = true;
                }
            })

            if (this.IsOutsideSource) {
                let sqlPara = this.#getOutsidePar(para);

                if (!sqlPara) {
                    this.#resData = [];
                    return this.#resData;
                }

                //从外部源查询数据
                const sqlResult = hrsPost("/res/HCS/Execute", JSON.stringify(sqlPara.para), sqlPara.outsideSource);
                const { Data: sqlData, Success: sqlSuccess, Msg: sqlMsg, Code: sqlCode } = sqlResult;

                if (!sqlSuccess) {
                    if (sqlResult.Data.error === "abort" || sqlMsg === "abort") {
                        sqlData = [];
                    }
                    else {
                        if (sqlCode === 401) {
                            throw new Error(sqlMsg ?? sqlData.error);
                        }
                        else {
                            throw new Error("查询外部资源数据错误" + sqlMsg ?? sqlData.error);
                        }
                    }
                }

                this.#resData = this.#outsideDataConvert(sqlData.data);

            }
            else {
                if (this.#rowCount === 1) {
                    para.skip = 0;
                    para.take = 1;
                }

                //if (this.UdsCodeId) webapi.blockUseUdsCodeId = this.UdsCodeId;
                let { Data, Success, Msg } = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId",
                    JSON.stringify(para),
                    '',
                    {
                        udsCode: webapi.calcUdsCode({
                            useUdsCodeId: this.UdsCodeId,
                            useUdsCode: this.UdsCode,
                            isSwitchCircle: this.AllowSwitchDomain
                        })
                    }
                );

                //if (this.UdsCodeId) webapi.blockUseUdsCodeId = "";
                if (!Success) throw new Error("获取资源明细出错" + Msg);
                this.#resData = Data;

                if (this.#resData) {
                    //处理没有资源明细的情况
                    this.#resData.forEach(oneData => {
                        //只有外部查询的SQL数据才补充资源明细ID
                        if (!oneData.resource_detail_id && this.ViewInfo.resource_category_id && this.ViewInfo.resource_category_id === publicConstVar.其他.SQL查询数据) {
                            oneData.resource_detail_id = uuid();
                        }
                    });
                }
            }
        }



        return this.#resData;
    }

    GetResourceProp() {
        if (this.#resProps) return this.#resProps;

        if (this.#jsonData) {
            this.#resProps = this.#viewInfo.view_columns;
        }
        else {
            //这是url参数的圈id
            let UdsCodeId = webapi.udsCodeId;
            //如果使用圈有值,调整使用圈逻辑
            if (this.UdsCodeId) {
                webapi.blockUseUdsCodeId = this.UdsCodeId;
                UdsCodeId = this.UdsCodeId;
            }
            let ResourceId = this.TypeId;
            let ViewId = this.ViewId;
            //切数据，结构不切圈
            if (webapi.dataSourceSign === 2) {
                UdsCodeId = webapi.udsCodeId;
            }
            else if (this.AllowSwitchDomain === true && webapi.sysSwitchUdsId) {
                UdsCodeId = webapi.sysSwitchUdsId
            }
            // 调整了查询视图属性接口
            let ret = hrsPost('/api/FormalResourceType/GetResourcePropAndRelByResTypeIds?', JSON.stringify([
                {
                    ResourceId,
                    ViewId,
                    UdsCodeId
                }
            ]), "", {
                udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
            });

            if (!ret.Success) throw new Error(ret.Msg);

            if (this.UdsCodeId) webapi.blockUseUdsCodeId = "";
            let propData = ret.Data;
            propData = propData[ResourceId] ? propData[ResourceId] : propData[ViewId];
            this.#resProps = propData.map((x) => { return { owner_resource_type_rel_id: x.Id, column_prop_name: x.Name } });
        }


        return this.#resProps;
    }

    //外部数据转换
    #outsideDataConvert(outdata) {
        // 提取参照数据中的列映射
        const columnMap = {};
        this.ViewInfo.view_columns.forEach(column => {
            columnMap[column.column_prop_name] = {
                column_prop_id: column.column_prop_id,
                resource_prop_id: column.resource_prop_id,
                column_id: column.column_id
            };
        });

        // 转换数据
        const result = outdata.map(item => {
            // 先复制所有原始字段
            const convertedItem = { ...item };
            if (!convertedItem.resource_detail_id) convertedItem.resource_detail_id = uuid();

            // 处理每个字段
            Object.keys(item).forEach(key => {
                if (columnMap[key]) {
                    const columnInfo = columnMap[key];
                    convertedItem[columnInfo.resource_prop_id] = item[key];
                    // 移除原始字段
                    delete convertedItem[key];
                }
            });

            return convertedItem;
        });

        return result;
    }

    //判断是否是外部数据源
    get IsOutsideSource() {
        if (window.ViewBag?.outsideSource) {
            return this.ViewInfo && this.ViewInfo.resource_category_id && (
                this.ViewInfo.resource_category_id === publicConstVar.其他.SQL查询数据 ||
                (this.ViewInfo.resource_category_id === publicConstVar.其他.主数据资源 && !(this.ViewInfo?.is_sys_res === "True"))
            );
        }
        else {
            return false;
        }
    }

    #getSqlPara( outsideUdsCode, sql, paras) {
        return {
                "circleid": "c4e99fd0-4e94-436c-834d-00984713389d",//固定
                "内部服务": "c1cf2b83-c8f6-4be5-b4e5-c73edca0789e",//固定
                "hcsid": "f4514f92-ec63-427a-a79c-cc82b30925d2",//固定
                "inargs": {
                    "udscode": outsideUdsCode,//当前页面udscode
                    "type": "sql",//固定，类型：sql、proc
                    "text": sql,//实际sql
                    "parameters": paras,
                    "timeoutseconds": 30,//sql执行超时时间
                    "auth": "MEEzMzE2M0MtNDgyNS00RTRCLUFGRjMtQzQxRjg3NTY2MzNCOlN2cU5aN3dpUEM0SlhuSEdKbFZSS1grUGQ2Y1VLQTJhSmhxYWdKQTd1eU5qSmVPbElpdE9QZz09",//固定，hrs的appid+appsecret
                    "token": HrsSecurity.GetTokenKey(),//当前登录人员token
                }
        };
    }

    //获取外部数据源查询相关参数
    #getOutsidePar(para) {

        let { Data, Success, Msg, Code } = hrsPost("/api/FormalResourceView/GetExternalResourceViewQuerySql",
            JSON.stringify(para),
            '',
            {
                udsCode: webapi.calcUdsCode({
                    useUdsCodeId: this.UdsCodeId,
                    useUdsCode: this.UdsCode,
                    isSwitchCircle: this.AllowSwitchDomain
                })
            }
        );

        //判断查询结果是否正确
        if (!Success) {
            if (Msg === "abort") {
                return null;
            }
            else {
                if (Code === 401) {
                    throw new Error(Msg);
                }
                else {
                    throw new Error("获取资源查询配置错误" + Msg);
                }
            }
        }

        const outsideUdsCode = window.ViewBag.outsideUdsCode;// "dbv";
        const outsideSource = window.ViewBag.outsideSource;// "https://zsktest.zlsoft.com";

        return {
            para: this.#getSqlPara(outsideUdsCode, Data.sql, Data.params),
            outsideSource: outsideSource,
        };
    }

    //获取外部数据源查询相关参数
    async #getOutsideParAsync(para) {

        let { Data, Success, Msg, Code } = await asyncHrsPost("/api/FormalResourceView/GetExternalResourceViewQuerySql",
            JSON.stringify(para),
            '',
            {
                udsCode: webapi.calcUdsCode({
                    useUdsCodeId: this.UdsCodeId,
                    useUdsCode: this.UdsCode,
                    isSwitchCircle: this.AllowSwitchDomain
                })
            }
        );

        //判断查询结果是否正确
        if (!Success) {
            if (Msg === "abort") {
                return null;
            }
            else {
                if (Code === 401) {
                    throw new Error(Msg);
                }
                else {
                    throw new Error("获取资源查询配置错误" + Msg);
                }
            }
        }

        const outsideUdsCode = window.ViewBag.outsideUdsCode;// "dbv";
        const outsideSource = window.ViewBag.outsideSource;// "https://zsktest.zlsoft.com";

        return {
            para: this.#getSqlPara(outsideUdsCode, Data.sql, Data.params),
            outsideSource: outsideSource,
        };
    }

    /**
     * 获取资源明细
     * @param {any} matching
     * @param {any} AllowSwitchDomain
     * @param {any} linkConditionType 多值联动条件方式
     * @returns
     */
    async GetResourceDataAsync(matching = [], AllowSwitchDomain, linkConditionType) {
        if (this.#jsonData) {
            this.#resData = this.#getJsonData(matching);
        }
        else {

            if (!this.#resTypeId || !this.#resViewId) return [];

            let para = {
                "resTypeId": this.#resTypeId,
                "viewId": this.#resViewId,
                "row": 0,
                "source": "资源类型",
                matching
            };

            matching.forEach(m => {
                if (linkConditionType == 2) {
                    m["isOr"] = true;
                }
            })

            if (this.IsOutsideSource) {
                let sqlPara = await this.#getOutsideParAsync(para);

                if (!sqlPara) {
                    this.#resData = [];
                    return this.#resData;
                }

                //从外部源查询数据
                const sqlResult = await asyncHrsPost("/res/HCS/Execute", JSON.stringify(sqlPara.para), sqlPara.outsideSource);
                const { Data: sqlData, Success: sqlSuccess, Msg: sqlMsg, Code: sqlCode } = sqlResult;

                if (!sqlSuccess) {
                    if (sqlResult.Data.error === "abort" || sqlMsg === "abort") {
                        sqlData = [];
                    }
                    else {
                        if (sqlCode === 401) {
                            throw new Error(sqlMsg ?? sqlData.error);
                        }
                        else {
                            throw new Error("查询外部资源数据错误" + sqlMsg??sqlData.error);
                        }
                    }
                }

                this.#resData = this.#outsideDataConvert(sqlData.data);

            }
            else {

                if (this.#rowCount === 1) {
                    para.skip = 0;
                    para.take = 1;
                }
                //if (this.UdsCodeId) webapi.blockUseUdsCodeId = this.UdsCodeId;
                let { Data, Success, Msg, Code } = await asyncHrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId",
                    JSON.stringify(para),
                    '',
                    {
                        udsCode: webapi.calcUdsCode({
                            useUdsCodeId: this.UdsCodeId,
                            useUdsCode: this.UdsCode,
                            isSwitchCircle: this.AllowSwitchDomain
                        })
                    }
                );
                //if (this.UdsCodeId) webapi.blockUseUdsCodeId = "";
                if (!Success) {
                    if (Msg === "abort") {
                        Data = [];
                    }
                    else {
                        if (Code === 401) {
                            throw new Error(Msg);
                        }
                        else {
                            throw new Error("获取资源明细出错" + Msg);
                        }
                    }
                }
                this.#resData = Data;

                if (this.#resData && this.ViewInfo.resource_category_id && this.ViewInfo.resource_category_id === publicConstVar.其他.SQL查询数据) {
                    //处理没有资源明细的情况
                    this.#resData.forEach(oneData => {
                        //只有外部查询的SQL数据才补充资源明细ID
                        if (!oneData.resource_detail_id) {
                            oneData.resource_detail_id = uuid();
                        }
                    });
                }
            }
        }

        return this.#resData;
    }

    //判断视图是否为外部数据源
    static IsOutsideSource(viewInfo) {
        if (window.ViewBag?.outsideSource) {
            return viewInfo && viewInfo.resource_category_id && (
                viewInfo.resource_category_id === publicConstVar.其他.SQL查询数据 ||
                (viewInfo.resource_category_id === publicConstVar.其他.主数据资源 && !(this.ViewInfo?.is_sys_res === "True"))
            );
        }
        else {
            return false;
        }
    }

    /**
     * 外部数据源执行存储过程
     * @param {any} param0
     */
    static async ExecuteStoredProcedure({ 存储过程名称, 存储过程参数 }) {
        const outsideUdsCode = window.ViewBag.outsideUdsCode;// "dbv";
        const outsideSource = window.ViewBag.outsideSource;// "https://zsktest.zlsoft.com";

        let sqlPara = {
            para: this.GetProcPara(outsideUdsCode, 存储过程名称, 存储过程参数),
            outsideSource: outsideSource,
        };

        if (!sqlPara) {
            this.#resData = [];
            return this.#resData;
        }
        //从外部源查询数据
        const sqlResult = await asyncHrsPost("/res/HCS/Execute", JSON.stringify(sqlPara.para), sqlPara.outsideSource);
        const { Data: sqlData, Success: sqlSuccess, Msg: sqlMsg, Code: sqlCode } = sqlResult;

        if (!sqlSuccess) {
            if (sqlResult.Data?.error === "abort" || sqlMsg === "abort") {
                sqlData = {};
            }
            else {
                if (sqlCode === 401) {
                    throw new Error(sqlData?.error);
                }
                else {
                    throw new Error("查询外部资源执行存储过程失败:" + sqlData?.error);
                }
            }
        }
        if (sqlData?.error) {
            throw new Error("查询外部资源执行存储过程失败:" + sqlData?.error);
        }

        //this.#resData = this.#outsideDataConvert(sqlData.data);
        return sqlData?.data;
    }

    /**
     * 获取存储过程参数
     * @param {any} outsideUdsCode
     * @param {any} procName
     * @param {any} paras
     * @returns
     */
    static GetProcPara(outsideUdsCode, procName, paras) {
        let parasConverted = this.ConvertJsonToSqlParameters(paras);
        return {
            "circleid": "c4e99fd0-4e94-436c-834d-00984713389d",//固定
            "内部服务": "c1cf2b83-c8f6-4be5-b4e5-c73edca0789e",//固定
            "hcsid": "f4514f92-ec63-427a-a79c-cc82b30925d2",//固定
            "inargs": {
                "udscode": outsideUdsCode,//当前页面udscode
                "type": "proc",//固定，类型：sql、proc
                "text": procName,//实际sql
                "parameters": parasConverted,
                "timeoutseconds": 30,//sql执行超时时间
                "auth": "MEEzMzE2M0MtNDgyNS00RTRCLUFGRjMtQzQxRjg3NTY2MzNCOlN2cU5aN3dpUEM0SlhuSEdKbFZSS1grUGQ2Y1VLQTJhSmhxYWdKQTd1eU5qSmVPbElpdE9QZz09",//固定，hrs的appid+appsecret
                "token": HrsSecurity.GetTokenKey(),//当前登录人员token
            }
        };
    }

    /**
     * 将JSON参数转换为SQL参数
     * @param {any} 参数
     */
    static ConvertJsonToSqlParameters(obj) {
        if (!obj || typeof obj !== 'object') return [];

        return Object.entries(obj).map(([key, value], index) => {
            let type = "String"; // 默认映射为字符串
            let finalValue = value;

            if (value === null) {
                // 重点：Oracle 处理 null 建议显式指定为 String 或其具体列类型，
                // 避免触发 UDT (User Defined Type) 检查
                type = "String";
                finalValue = null;
            } else if (typeof value === "boolean") {
                // 重点：Oracle 没有布尔型，通常映射为 Int32 (1/0)
                type = "Int32";
                finalValue = value ? 1 : 0;
            } else if (typeof value === "number") {
                if (Number.isInteger(value)) {
                    type = "Int32";
                } else {
                    type = "Double";
                }
            }

            return {
                "name": key, // 按照 p1, p2... 命名
                "value": value
            };
        });
    }




    //异步查询资源数据
    static async QueryResourceDataAsync(para, viewInfo, udsCode, allowSwitchDomain, linkConditionType) {
        if (!para) {
            throw new Error("查询参数无效");
        }

        let hrsResource = new HrsResource({
            AllowSwitchDomain: allowSwitchDomain
        }, null);

        hrsResource.UdsCode = udsCode;

        hrsResource.TypeId = para.resTypeId;
        hrsResource.ViewId = para.viewId;

        hrsResource.ViewInfo = viewInfo;

        return await hrsResource.GetResourceDataAsync(para.matching, allowSwitchDomain, linkConditionType);
    }

    //异步查询资源数据
    static QueryResourceData(para, viewInfo, udsCode, allowSwitchDomain, linkConditionType) {
        if ( !para) {
            throw new Error("查询参数无效");
        }

        let hrsResource = new HrsResource({
            AllowSwitchDomain: allowSwitchDomain
        }, null);

        hrsResource.UdsCode = udsCode;

        hrsResource.TypeId = para.resTypeId;
        hrsResource.ViewId = para.viewId;

        hrsResource.ViewInfo = viewInfo;

        return hrsResource.GetResourceData(para.matching, allowSwitchDomain, linkConditionType);
    }
}