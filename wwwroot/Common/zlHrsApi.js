export class HrsApi {
    cache_json = {}
    //系统id
    sysId = sessionStorage.SelectSysId;

    #udsCode = "";

    get udsCode() {
        return (this.#udsCode || sessionStorage.UdsCode) ?? "";
    }

    set udsCode(val) {
        this.#udsCode = val;
        sessionStorage.UdsCode = (val ?? "");
    }

    //资源类型或者视图对于udsCodeId的映射
    #useCircleMap = new Map();
    setUseCircleMap(id, udsCodeId) {
        this.#useCircleMap.set(id, udsCodeId);
    }

    //使用资源类型id或者视图id 获取udsCodeId
    getUseUdsCodeId(id) {
        if (this.#useCircleMap.has(id)) {
            return this.#useCircleMap.get(id);
        }
        return "";
    }

    //区域块的方式，使用前设置，使用后清除
    #blockUseUdsCodeId = "";
    get blockUseUdsCodeId() {
        return this.#blockUseUdsCodeId;
    }
    set blockUseUdsCodeId(val) {
        this.#blockUseUdsCodeId = val;
    }

    /**
     * 计算udsCode
     * @param {any} param0
     * @returns
     */
    calcUdsCode({
        resTypeId,
        viewId,
        useUdsCodeId,//前三个都是为了得到useUdsCode
        useUdsCode,
        isSwitchCircle,
        curUdsCode //传入的udsCode，如果没有传入，则使用当前圈的udsCode，传入了，在本圈的地方，就使用传入的udsCode
    }) {
        //开始udsCode的计算
        //1、先处理使用圈相关的
        let udsCode = useUdsCode ?? "";

        if (resTypeId) {
            const tempCodeId = this.getUseUdsCodeId(resTypeId);
            if (tempCodeId) useUdsCodeId = tempCodeId;
        }

        if (viewId) {
            const tempCodeId = this.getUseUdsCodeId(viewId);
            if (tempCodeId) useUdsCodeId = tempCodeId;
        }

        if (!useUdsCodeId) {
            const tempCodeId = this.blockUseUdsCodeId;
            if (tempCodeId) useUdsCodeId = tempCodeId;
        }

        //优先级别: useUdsCode(使用圈的code) > resTypeId、resViewId、blockUseUdsCodeId(区块) useUdsCodeId(使用圈的id) > isSwitchCircle(切圈) > 传入的curUdsCode > 本圈
        if (!udsCode && useUdsCodeId) {
            //如果使用圈的id和当前圈的id一样，就代表是自己圈不处理
            if (useUdsCodeId != this.udsCodeId) {
                const sysList = this.GetSystemList();
                const findSys = sysList.find(m => m["resource_detail_id"] === useUdsCodeId);
                if (findSys) {
                    udsCode = findSys["0fe38cd1-8773-40c6-8106-ef1b897b7e87"];
                }
            }
        }

        //使用圈处理完后，如果udsCode还没值，开始处理切圈相关的
        if (!udsCode && isSwitchCircle) {
            //如果没有切圈的udsCode，就判断是否允许切圈
            udsCode = this.sysSwitchUds;
        }

        //如果传入的curUdsCode有值，就使用传入的curUdsCode
        if (!udsCode && curUdsCode) {
            udsCode = curUdsCode;
        }

        //如果还是没有值，就使用当前圈的udsCode
        if (!udsCode) {
            udsCode = this.udsCode;
        }

        return udsCode;
    }

    /**
     * 服务日期
     */
    get ServerDate() {
        let server_date_info = this.cache_json["server_date"];

        if (!server_date_info) {
            server_date_info = {};

            let ret = hrsGet("/api/system/curdate", "");
            if (ret && ret.Success) {
                server_date_info.startDate = new MyDate(ret.Data);
                server_date_info.startPerformance = performance.now();

                this.cache_json["server_date"] = server_date_info;
            }
        }

        if (server_date_info) {
            let curDate = new MyDate(server_date_info.startDate);
            let millisecondsToAdd = performance.now() - server_date_info.startPerformance;

            curDate.setMilliseconds(curDate.getMilliseconds() + millisecondsToAdd);

            return curDate;
        }
        else {
            return null;
        }
    }

    /**
     * 获取资源类型下的视图列表 比上面那个快
     * @param {any} resTypeId 资源类型id
     */
    GetResViewsByResTypeId(resTypeId) {
        if (!resTypeId) return [];
        var key = "GetResViewsByResTypeId" + resTypeId;
        if (this.cache_json.hasOwnProperty(key)) {
            return this.cache_json[key];
        }
        let ret = hrsGet(`/api/FormalResourceView/GetResViewsByResTypeId?resTypeId=${resTypeId}`, '');

        if (!ret.Success) {
            zlHint.ShowError("获取资源类型下的视图列表失败", '/api/FormalResourceView/GetResViewsByResTypeId', `resTypeId=${resTypeId}`, new Error(ret.Msg));
            return;
        }

        let retData = ret.Data;
        this.cache_json[key] = retData;

        return retData;
    }

    /**
     * 获取具体的视图内容
     * @param {any} resViewId 资源视图id
     * @param {any} partid 组件id
     * @param {any} staffid 人员id
     * @param {any} source 来源
     * @param {any} udsCodeId 圈的udscode
     * @returns
     */
    GetResourceViewDataForSetUp(resViewId, partid = "", staffid = "", source = "", udsCodeId = "") {
        //关闭视图缓存
        var key = "GetResourceViewDataForSetUp" + resViewId;
        if (this.cache_json.hasOwnProperty(key)) {
            return this.cache_json[key];
        }
        let url = `/api/FormalResourceView/GetResourceViewDataForSetUp?resViewId=${resViewId}`;
        if (partid && staffid) {
            url += `&partid=${partid}&staffid=${staffid}`;
        }
        if (source) {
            url += `&source=${source}`;
        }
        if (udsCodeId) {
            url += `&udsCodeId=${udsCodeId}`;
        }
        let ret = hrsGet(url, '');

        if (!ret.Success) {
            zlHint.ShowError("获取具体的视图内容失败", url, `resViewId=${resViewId}`, new Error(ret.Msg));
            return;
        } else {
            if (!ret.Data) {
                zlHint.ShowError("获取具体的视图内容失败", url, `resViewId=${resViewId}`, new Error(ret.Msg));
                return;
            }
        }

        let retData = ret.Data;

        //处理时间默认值需求
        if (retData && retData.view_columns) {
            retData.view_columns.forEach(m => {
                //绑定视图，用于发布
                m["Now_View_ID"] = retData.view_id;
            })
        }
        //发布时不获取互斥条件
        //try {
        //    if (!window.HrsEnv?.Release) {
        //        try {
        //            //处理互斥列
        //            this.HandlingMutuallyExclusiveColumns(retData);
        //        } catch (e) {
        //            zlHint.ShowError(view, "处理互斥列失败", '', `resViewId=${resViewId}`);
        //        }
        //    }
        //} catch (error) { }
        this.cache_json[key] = retData;

        return retData;
    }

    /**
     * 处理互斥列
     * @param {any} view 视图
     */
    HandlingMutuallyExclusiveColumns(view, isSwitchDomain) {
        let column_ids = "";
        let multipleCodes = ["zl-multipleselect", "zl-multipleoptionflat", "zl-mmultipleselect"];
        column_ids = $.map(view.view_columns, columnData => {
            let showDisplay = webapi.GetDataTypeDisplayAndAttributeAllNew(columnData.data_use_type_id, "", isSwitchDomain);
            if (columnData.storage_type == 3) {
                if (multipleCodes.includes(showDisplay.html_label_code)) {
                    return columnData.column_id;
                }
            }
        });
        if (column_ids.length == 0) return;
        let ret = hrsPost(`/api/FormalResourceDetailRel/GetMutexResourceDetailRelByColumnIds`, JSON.stringify(column_ids), '');
        if (!ret.Success) {
            zlHint.ShowError("获取视图互斥列情况失败", '/api/FormalResourceDetailRel/GetMutexResourceDetailRelByColumnIds', `参数=${JSON.stringify(column_ids)}`, new Error(ret.Msg));
            return;
        }
        let retData = ret.Data;
        view.view_columns.forEach(item => {
            if (retData[item.column_id]) {
                //互斥条件
                item.mutex = encodeURI(JSON.stringify(retData[item.column_id]));
            }
        })
    }

    /**
     * 封装获取服务选项数据
     * @param {any} columnData 列属性
     * @param {any} inputParaObj 输入参数对象
     * @param {any} rowData 当前数据
     * */
    GetQueryServiceOptionData(columnData, inputParaObj, rowData, viewId, source = "", readDetail = "", isSwitchDomain) {
        let extra_values = JSON.parse(inputParaObj.extra_value);
        let paraInput = [];
        for (let i = 0; i < extra_values.length; i++) {
            let ext = extra_values[i];
            let v = rowData?.[ext.val];
            if (v === undefined) {
                v = "";
            }
            paraInput.push({ "relId": ext.relId, "compare": ext.compare, "val": v });
        }
        let serviceViewAttrChars = [];
        for (var i = 0; i < columnData.view_col_extra_prop.length; i++) {
            serviceViewAttrChars.push({
                attribute_code: columnData.view_col_extra_prop[i]['attribute_code'],
                attr_value: columnData.view_col_extra_prop[i]['extra_value'],
                attr_id: columnData.view_col_extra_prop[i]['extra_id']
            })
        }
        let para = { "columnId": columnData.column_id, "viewId": viewId, "matching": paraInput, "serviceViewAttrChars": serviceViewAttrChars };
        if (readDetail) {
            para.readDetail = readDetail;
        }
        if (source) {
            para.source = source;
        }
        return this.QueryServiceOptionData(para, isSwitchDomain);
    }

    /**获取服务选项数据 */
    QueryServiceOptionData(queryPara, isSwitchDomain) {
        let key = JSON.stringify(queryPara);
        if (key == "") return [];
        if (this.cache_json.hasOwnProperty(key) && this.cache_json[key].length > 0) {
            return this.cache_json[key];
        }
        let ret = hrsPost("/api/FormalResourceView/GetOptionData", JSON.stringify(queryPara), "", {
            "uds-code": isSwitchDomain ? webapi.sysSwitchUds : null,
        });
        if (!ret.Success) {
            zlHint.ShowError("服务条件查询失败", '/api/FormalResourceView/GetOptionData', JSON.stringify(queryPara), new Error(ret.Msg));
            return [];
        }
        let data = ret.Data;
        this.cache_json[key] = data;
        return data;
    }

    //清除缓存
    ClearCacheJson(key) {
        delete this.cache_json[key];
    }


    /**
     * 获取数据类型展示以及所有属性
     * @param {any} column_display_type 表现类型ID
     * @param {any} use_place 应用位置：attr-资源属性;resource-资源类型;view-视图
     * @returns
     */
    GetDataTypeDisplayAndAttributeAll(column_display_type, use_place = "", isSwitchDomain) {
        let abc_disTypeFmt = null;
        if (this.cache_json.hasOwnProperty("abc_disTypeFmt")) {
            abc_disTypeFmt = this.cache_json["abc_disTypeFmt"];
        }
        else {
            let platForm = "";
            if (window.HrsPage) {
                platForm = HrsPage.ComponentEnv.PlatformType == "pc" ? "桌面端" : "移动端";//pc,mobile
            }
            let ret = hrsGet(`/api/DataType/GetDataTypeDisplayAndAttributeAll?platform=${platForm}&use_place=${use_place}`, '', {
                "uds-code": isSwitchDomain ? webapi.sysSwitchUds : null,
            });
            if (!ret.Success) {
                zlHint.ShowError("获取数据类型展示以及所有属性失败", '/api/DataType/GetDataTypeDisplayAndAttributeAll', "", new Error(ret.Msg));
                return [];
            }
            abc_disTypeFmt = ret.Data;

            this.cache_json["abc_disTypeFmt"] = abc_disTypeFmt;
        }

        if (column_display_type) {
            return abc_disTypeFmt.find(o => o.display_id == column_display_type);
        }
        else {
            return abc_disTypeFmt;
        }
    }

    /**
     * 获取新数据类型基类
     *
     * @returns {any[]} 返回新数据类型基类数组
     */
    GetDataTypeBaseNew() {
        let abc_disTypeBase = null;
        if (this.cache_json.hasOwnProperty("abc_disTypeBase")) {
            abc_disTypeBase = this.cache_json["abc_disTypeBase"];
        }
        else {
            let platForm = "";
            if (window.HrsPage) {
                platForm = HrsPage.ComponentEnv.PlatformType == "pc" ? "桌面端" : "移动端";//pc,mobile
            }
            const dataIn = {
                "resTypeId": "ea26fc0b-3323-807d-bc88-a1f4021dbdab",
                "viewId": "59685cda-90cc-4757-bbe0-f7b6fa124d97",
                "row": 0,
                "source": "资源类型",
                "matching": []
            }
            let ret = hrsPost(`/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId`, JSON.stringify(dataIn), '', {
                //udsCode: webapi.sysUdsCode,
            });
            if (!ret.Success) {
                zlHint.ShowError("获取新数据类型基类失败", '/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', "", new Error(ret.Msg));
                return [];
            }
            abc_disTypeBase = ret.Data;

            this.cache_json["abc_disTypeBase"] = abc_disTypeBase;
        }

        return abc_disTypeBase;
    }

    /**
     * 获取新的数据类型
     *
     * @param {string} dataTypeBaseId - 数据类型基础ID
     * @returns {any[]} 返回新的数据类型列表
     */
    GetDataTypeNew(dataTypeBaseId) {
        let abc_disType = null;
        if (this.cache_json.hasOwnProperty("abc_disType")) {
            abc_disType = this.cache_json["abc_disType"];
        }
        else {
            let platForm = "";
            if (window.HrsPage) {
                platForm = HrsPage.ComponentEnv.PlatformType == "pc" ? "桌面端" : "移动端";//pc,mobile
            }
            const dataIn = {
                "resTypeId": "c45b1057-edd6-34ae-47f0-04906e7fd943",//detial_name:数据类型
                "viewId": "7968a7c5-5282-432b-8895-e995798e9a1c",
                "row": 0,
                "source": "资源类型",
                "matching": []
            }
            let ret = hrsPost(`/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId`, JSON.stringify(dataIn), '', {
                //udsCode: webapi.sysUdsCode,
            });
            if (!ret.Success) {
                zlHint.ShowError("获取新数据类型失败", '/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', "", new Error(ret.Msg));
                return [];
            }
            abc_disType = ret.Data;

            this.cache_json["abc_disType"] = abc_disType;
        }

        if (dataTypeBaseId) {
            abc_disType = abc_disType.filter(o => o["ba0d9bf3-4a5c-9e6f-f166-956db165d2c7"] == dataTypeBaseId);//"ba0d9bf3-4a5c-9e6f-f166-956db165d2c7"数据类型中基类资源关联的属性ID
        }

        return abc_disType;
    }

    /**
     * 获取数据类型展示以及所有属性*新
     * @param {any} column_display_type 表现类型ID
     * @param {any} use_place 应用位置：attr-资源属性;resource-资源类型;view-视图
     * @returns
     */
    GetDataTypeDisplayAndAttributeAllNew(column_display_type, use_place = "", isSwitchDomain) {
        let abc_disTypeFmt = null;
        if (this.cache_json.hasOwnProperty("abc_disTypeFmtNew")) {
            abc_disTypeFmt = this.cache_json["abc_disTypeFmtNew"];
        }
        else {
            let platForm = "";
            if (window.HrsPage) {
                platForm = HrsPage.ComponentEnv.PlatformType == "pc" ? "桌面端" : "移动端";//pc,mobile
            }
            let ret = hrsGet(`/api/DataType/GetDataUseTypeAndExtraPropAll?platform=${platForm}&use_place=${use_place}`, '', {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
            });
            if (!ret.Success) {
                zlHint.ShowError("获取新数据类型展示以及所有属性失败", '/api/DataType/GetDataUseTypeAndExtraPropAll', "", new Error(ret.Msg));
                return [];
            }
            abc_disTypeFmt = ret.Data;

            this.cache_json["abc_disTypeFmtNew"] = abc_disTypeFmt;
        }

        if (column_display_type) {
            return abc_disTypeFmt.find(o => o.DataUseTypeId == column_display_type);
        }
        else {
            return abc_disTypeFmt;
        }
    }

    /**
   * 根据关系id和明细id去获取关联明细数据
   * @param {any} relation_resource_rel
   */
    GetRelationDeatilData = function (relation_resource_rel, relDetailId, column, viewId, viewTypeId, source = "", isSwitchDomain) {
        //是否读取选项明细
        let showDisplay = webapi.GetDataTypeDisplayAndAttributeAll(column.column_display_type);
        let attributeItem = showDisplay.DataTypeAttribute.find(o => o.attribute_code == "data-readdetail");
        let readDetail = false;
        if (attributeItem) {
            let dynamic_prop = column.view_col_extra_prop;
            let propItem = dynamic_prop.find(r => { return r.extra_id == attributeItem.attribute_id });
            if (propItem) {
                readDetail = propItem.extra_value == "true";
            }
        }
        let relation_resource_rels = relation_resource_rel.split(",");
        let relDetailIds = relDetailId.toString().split(",");
        let matching = [];
        for (var i = 0; i < relation_resource_rels.length; i++) {
            matching.push({ "relId": relation_resource_rels[i], "compare": "=", "val": relDetailIds[i] });
        }
        let selectColIds = [{
            viewId: viewId,
            viewType: viewTypeId,
            propId: column.column_prop_id,
            columnId: column.column_id,
            matching: matching,
            readDetail: readDetail,
            serviceViewAttrChars: column?.view_col_extra_prop?.map(a => ({
                attribute_code: a['attribute_code'],
                attr_value: a['extra_value'],
                attr_id: a['extra_id']
            })),
            source: source
        }];
        let key = JSON.stringify(selectColIds);
        if (this.cache_json.hasOwnProperty(key)) {
            return this.cache_json[key];
        }
        // 查询明细数据
        let ret = hrsPost("/API/FormalResourceView/GetOptionValueListByColumnId", JSON.stringify(selectColIds), "", {
            udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
        });
        if (!ret.Success) return layer.msg(ret.Msg) && [];
        this.cache_json[key] = ret.Data[column.column_id];
        return ret.Data[column.column_id];
    }

    GetOptionValueListByColumnId(par, isSwitchDomain) {
        let oldArrray = [];
        let newArrray = [];
        par.forEach(item => {
            if (item.newOption) {
                newArrray.push({ ...item, udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null });
            } else {
                oldArrray.push({ ...item, udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null });
            }
        });
        let data = {};
        if (oldArrray.length > 0) {
            let key1 = JSON.stringify(oldArrray);
            if (this.cache_json.hasOwnProperty(key1)) {
                data = { ...this.cache_json[key1] };
            } else {
                //如果已经请求过，则单独发送请求
                let ret1 = hrsPost("/API/FormalResourceView/GetOptionValueListByColumnId", JSON.stringify(oldArrray), "", {
                    udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
                });
                if (ret1.Success) {
                    this.cache_json[key1] = ret1.Data;
                    data = { ...ret1.Data };
                }
            }
        }

        if (newArrray.length > 0) {
            let key2 = JSON.stringify(newArrray);
            if (this.cache_json.hasOwnProperty(key2)) {
                data = { ...data, ...this.cache_json[key2] };
            } else {
                //如果已经请求过，则单独发送请求
                let ret2 = hrsPost("/API/FormalResourceView/GetOptionValueListOfViewOption", JSON.stringify(newArrray), "", {
                    udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
                });
                if (!ret2.Success) {
                    return data;
                }
                this.cache_json[key2] = ret2.Data;
                data = { ...data, ...ret2.Data };
            }
        }
        return data;
    }

    /**
     * 不使用缓存获取选项值
     * @param {*} par 
     * @param {*} isSwitchDomain 
     * @returns 
     */
    GetOptionValueListByColumnIdNoCache(par, isSwitchDomain) {
        let oldArrray = [];
        let newArrray = [];
        par.forEach(item => {
            if (item.newOption) {
                newArrray.push({ ...item, udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null });
            } else {
                oldArrray.push({ ...item, udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null });
            }
        });
        let data = {};
        if (oldArrray.length > 0) {
            //如果已经请求过，则单独发送请求
            let ret1 = hrsPost("/API/FormalResourceView/GetOptionValueListByColumnId", JSON.stringify(oldArrray), "", {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
            });
            if (ret1.Success) {
                return ret1.Data;
            }
        }

        if (newArrray.length > 0) {
            //如果已经请求过，则单独发送请求
            let ret2 = hrsPost("/API/FormalResourceView/GetOptionValueListOfViewOption", JSON.stringify(newArrray), "", {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
            });
            if (!ret2.Success) {
                return data;
            }
            return ret2.Data;
        }
        return data;
    }

    async AsyncGetOptionValueListByColumnId(par, isSwitchDomain) {
        let oldArrray = [];
        let newArrray = [];
        par.forEach(item => {
            if (item.newOption) {
                newArrray.push({ ...item, udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null });
            } else {
                oldArrray.push({ ...item, udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null });
            }
        });
        let data = {};
        if (oldArrray.length > 0) {
            let key1 = JSON.stringify(oldArrray);

            //如果已经请求过，则单独发送请求
            let ret1 = await asyncHrsPost("/API/FormalResourceView/GetOptionValueListByColumnId", JSON.stringify(oldArrray), "", {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
            });
            if (ret1.Success) {
                this.cache_json[key1] = ret1.Data;
                data = { ...ret1.Data };
            }
        }

        if (newArrray.length > 0) {
            let key2 = JSON.stringify(newArrray);

            //如果已经请求过，则单独发送请求
            let ret2 = await asyncHrsPost("/API/FormalResourceView/GetOptionValueListOfViewOption", JSON.stringify(newArrray), "", {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
            });
            if (!ret2.Success) {
                return data;
            }
            this.cache_json[key2] = ret2.Data;
            data = { ...data, ...ret2.Data };
        }
        return data;
    }

    /**获取本地缓存图片 */
    GetSysLoadPictures() {
        let key = "image_loaded_" + this.sysId
        if (this.cache_json.hasOwnProperty(key)) {
            return this.cache_json[key];
        }

        let ret = hrsGet('/api/FileToLocal/GetSysLoadPictures?sysId=' + this.sysId, '')
        if (!ret.Success) {
            zlHint.ShowError("获取本地缓存图片", '/api/FileToLocal/GetSysLoadPictures', new Error(ret.Msg));
            return [];
        }

        this.cache_json[key] = ret.Data;
        return ret.Data;
    }

    /**
     * 更新本地缓存图片路径
     * @param {any} imageUrl
     */
    UpdateSysLoadPictures(imageUrl) {
        let key = "image_loaded_" + this.sysId
        if (this.cache_json.hasOwnProperty(key)) {
            let data = this.cache_json[key];
            if (!data.includes(imageUrl)) {
                data.push(imageUrl);
            }
            this.cache_json[key] = data;
        }
    }

    /** 根据资源类型ID找字段 */
    GetResourcePropAndRelByResTypeId(resTypeId) {
        let key = "GetResourcePropAndRelByResTypeId" + resTypeId
        if (this.cache_json.hasOwnProperty(key)) {
            return this.cache_json[key];
        }

        let ret = hrsGet('/api/FormalResourceType/GetResourcePropAndRelByResTypeId?resTypeId=' + resTypeId, '')
        if (!ret.Success) {
            zlHint.ShowError("根据资源类型", '/api/FormalResourceType/GetResourcePropAndRelByResTypeId', new Error(ret.Msg));
            return [];
        }

        this.cache_json[key] = ret.Data;
        return ret.Data;
    }

    /**
     *获取复合标签的组成
     */
    GetCompositeLabelConsist() {
        let key = "composite_label_consist"
        if (this.cache_json.hasOwnProperty(key)) {
            return this.cache_json[key];
        }

        let ret = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify({
            "resTypeId": "a33ba7e8-70e7-bcaa-c67d-6e06043da40b",
            "viewId": "ad952c5e-6b3c-491d-9e7c-cb144dc47ac1",
            "row": 0,
            "source": "资源类型"
        }), "");

        this.cache_json[key] = ret.Data;
        return ret.Data;
    }

    GetDocTypeList() {
        let key = "document_type_list"
        if (this.cache_json.hasOwnProperty(key)) {
            return this.cache_json[key];
        }
        let ret = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify({
            "resTypeId": "c4dea48e-0665-49f5-8017-45bfdc10e766",
            "viewId": "27484939-64bf-40f0-b8db-352deb6682fa",
            "row": 0,
            "source": "资源类型",
        }), "", {
            //udsCode: webapi.sysUdsCode,
        });
        let data = ret.Data === "" ? [] : ret.Data;
        this.cache_json[key] = data;
        return data;
    }

    /**
     *获取数据类型
     */
    GetLabelDataType() {
        let key = "label_data_type"
        if (this.cache_json.hasOwnProperty(key)) {
            return this.cache_json[key];
        }

        let ret = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify({
            "resTypeId": "c45b1057-edd6-34ae-47f0-04906e7fd943",
            "viewId": "8acac04e-432d-427f-a50c-bc5a1b8a53ae",
            "row": 0,
            "source": "资源类型"
        }), "");

        this.cache_json[key] = ret.Data;
        return ret.Data;
    }

    /**
     *获取圈定义
     */
    GetCircleDefinition() {
        let key = "CircleDefinition"
        if (this.cache_json.hasOwnProperty(key)) {
            if (this.cache_json[key].length === 0) {
                throw new Error("当前账号没有任何圈权限");
            }
            return this.cache_json[key];
        }
        let ret = hrsGet("/api/FormalResourceDetailRel/GetStaffCircleDefines");
        this.cache_json[key] = ret.Data;
        if (ret.Data.length === 0) {
            throw new Error("当前账号没有任何圈权限");
        }
        return ret.Data;
    }

    /**
     * 获取圈编码
     * @param {any} id
     * @returns
     */
    GetCircleDefinitionCode(id) {
        let key = "GetCircleDefinitionCode"
        if (this.cache_json.hasOwnProperty(key)) {
            if (this.cache_json[key].length === 0) {
                throw new Error("当前账号没有任何圈权限");
            }
            return this.cache_json[key].find(c => c.resource_detail_id === id)?.["0fe38cd1-8773-40c6-8106-ef1b897b7e87"];
        }
        let ret = hrsGet("/api/FormalResourceDetailRel/GetStaffCircleDefines");
        this.cache_json[key] = ret.Data;
        if (ret.Data.length === 0) {
            throw new Error("当前账号没有任何圈权限");
        }
        return ret.Data.find(c => c.resource_detail_id === id)?.["0fe38cd1-8773-40c6-8106-ef1b897b7e87"];
    }

    /**
     * 获取系统列表(不需要uds-code)
     */
    GetSystemList() {
        let key = "GetSystemList"
        if (this.cache_json.hasOwnProperty(key)) {
            return this.cache_json[key];
        }
        let ret = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify({
            "resTypeId": "9d60ea62-1ff1-42b6-bf78-270d41c99ad4",
            "viewId": "548fdb3d-30dd-4c92-9074-b46593651844",
            "row": 0,
            "source": "资源类型",
            "matching": []
        }), "");

        this.cache_json[key] = ret.Data;
        return ret.Data;
    }


    /**
     * 获取资源数据
     * @param {any} resId
     * @param {any} viewId
     * @param {any} retCount
     * @param {any} matching
     * @param {any} source
     * @returns
     */
    GetResData(resId, viewId, retCount, matching, source = "", isSwitchDomain) {
        //请求服务获取数据
        let ret;

        if (!retCount) retCount = 0;

        let par = {
            resTypeId: resId,
            viewId: viewId,
            row: retCount,
            source: source
        }

        if (!resId && !viewId) return;

        if (matching?.length > 0) par.matching = matching

        ret = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify(par), '', {
            udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
        });

        if (!ret.Success) {
            zlHint.ShowError("获取资源数据失败", '/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify(par), new Error(ret.Msg));
            return;
        }
        //成功则返回获取的数据
        let data = ret.Data;
        return data;

    }


    /**
     * 获取下级资源数据
     * @param {any} viewId
     * @param {any} relId
     * @param {any} relDetailId
     * @param {any} source
     * @returns
     */
    GetNextResData(viewId, relId, relDetailId, source = "") {
        //请求服务获取数据
        var ret = hrsGet(`/api/FormalResourceDetailRel/GetResourceDetailRelByViewIdAndRelIdAndRelDetailId?viewId=${viewId}&relId=${relId}&relDetailId=${relDetailId}&source=${source}`, '');
        if (!ret.Success) {
            //失败弹出提示
            zlHint.ShowError("获取下级资源数据失败", '/api/FormalResourceDetailRel/GetResourceDetailRelByViewIdAndRelIdAndRelDetailId', `viewId=${viewId}&relId=${relId}&relDetailId=${relDetailId}&source=${source}`, new Error(et.Msg));
            return;
        }
        //成功则返回获取的数据
        let data = ret.Data;
        return data;
    }

    /**
     * 获取下级资源数据根据
     * @param {any} viewId
     * @param {any} relId
     * @param {any} relDetailId
     * @param {any} source
     * @returns
     */
    GetNextResDataByPost(viewId, relId, relDetailId, source) {
        if (typeof relDetailId == "number") relDetailId = relDetailId.toString();
        let relDetailIds = relDetailId.split("&NbSP");
        //兼容之前的参数联动处理
        if (relDetailIds.length === 1 && relId.split(',').length > 1) {
            return this.GetNextResData(viewId, relId, relDetailId);
        }
        let relIds = relId.split(",");
        if (relIds.length != relDetailIds.length) {
            if (relIds.length < relDetailIds.length)
                return [];
            //向后补齐空参数参数
            for (var i = 0; i < relIds.length - relDetailIds.length; i++) {
                relDetailIds.push("");
            }
        }
        let para = relIds.map((relId, index) => ({
            compare: "=",
            relId,
            val: relDetailIds[index]
        }));
        //请求服务获取数据
        var ret = hrsPost(`/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId`, JSON.stringify({
            viewId,
            isOr: false,
            matching: para,
            source: source
        }), '');
        if (!ret.Success) {
            //失败弹出提示
            zlHint.ShowError("获取下级资源数据失败", '/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify(para), new Error(ret.Msg));
            return;
        }
        //成功则返回获取的数据
        let data = ret.Data;
        return data;
    }

    static {
        window.webapi = new HrsApi();
    }
}

