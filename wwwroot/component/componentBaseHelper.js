/**
 * 公共基础
 */


export class PublicBaseHelper {
    //#region 基础方法
    /**
   * 将文本转换成字符串
   * @param {string} txt 需要转换的文本
   * @param {string} defaultVal 缺省值 [可选,默认为""]
   */
    static zlnvl(txt, defaultVal = "") {
        if (txt == undefined) {
            return defaultVal;
        } else if (txt == null) {
            return defaultVal;
        } else if (txt === "") {//0==""
            return defaultVal;
        } else {
            return txt.toString();
        }
    }

    /**
   * 将文本转换成数字
   * @param {string} txt 需要转换的文本
   * @param {number} defaultVal 缺省值 [可选,默认为0]
   */
    static zlval(txt, defaultVal = 0) {
        if (txt == undefined) {
            return defaultVal;
        } else if (txt == null) {
            return defaultVal;
        } else if (txt == "") {
            return defaultVal;
        } else if (txt == NaN) {
            return defaultVal;
        }

        var newVal;
        if (txt.toString().indexOf(".") > -1)
            newVal = parseFloat(txt);
        else
            newVal = parseInt(txt);

        if (newVal == NaN || this.isEmpty(newVal)) {
            return defaultVal;
        } else {
            return newVal;
        }
    }

    /**
   * 判断是否空值
   * @param {*} v 需要判断对象
   */
    static isEmpty(v) {
        switch (typeof v) {
            case 'undefined':
                return true;
            case 'string':
                if (v.replace(/(^[ \t\n\r]*)|([ \t\n\r]*$)/g, '').length == 0) return true;
                break;
            case 'boolean':
                if (!v) return true;
                break;
            case 'number':
                if (isNaN(v)) return true;
                break;
            case 'object':
                if (null === v || v.length === 0) return true;
                for (var i in v) {
                    return false;
                }
                return true;
        }
        return false;
    }
    /**
     * 将对象转为数组。场景：调用其他方法需要传入数组时，不确定当前参数是对象还是数组，均转换为数组
     * @param {string} _obj 需要转换的对象
     */
    static ObjectToArray(_obj) {
        if (Array.isArray(_obj)) {
            return _obj;
        } else if (typeof _obj == 'object') {
            return [_obj];
        } else {
            return null;
        }
    }
    /**
    * 计算小数位数
    * @param {number} num 数字
    */
    static CalcNumberOfDecimalPlaces(num) {
        //if (typeof num != "number") return 0;
        if (num.toString().indexOf('.') < 0) return 0;
        return num.toString().split(".")[1].length;
    }

    /**
    * 将联动入参转换成json对象
    * @param {any} field 字段串
    * @param {any} value 值串
    */
    static GetLinkParaJson(field, value) {
        value = this.zlnvl(value);
        const fields = field.split(",");
        const values = value.split("&NbSP");
        let result = {};
        for (let i = 0; i < fields.length; i++) {
            result[fields[i]] = values[i];
        }
        return result;
    }

    /**
    * 获取url参数value
    * @param paramName url参数名
    * @returns
    */
    static GetUrlParaValue = function (paramName) {
        const queryString = window.location.search; //url地址
        const params = new URLSearchParams(queryString);
        return params.get(paramName);
    };

    /**
    * 获取子页面url地址
    * @param {string} pageId 页面ID
    * @param {object} param 参数对象 {key1:value1,key2:value2}
    * @param {boolean} isEdit 是否带编辑头,默认false
    * @param {boolean} _isSwitch 是否支持切圈 [可选,默认为false]
    * @returns
    */
    static GetSubPageUrl = function (pageId, param, isEdit = false, _isSwitch = false) {
        let url = `/${_isSwitch ? webapi.sysSwitchUdsName ?? webapi.sysName : webapi.sysName}/${isEdit ? "pageWithNav" : "pageViewById"}?pageid=${pageId}`;
        if (param) {
            for (let key in param) {
                url += `&${key}=${param[key]}`;
            }
        }
        return url;
    };

    /**
     * 获取圈切换uds对象
     * @param {boolean} isSwitchDomain 是否切圈
     */
    static GetSwitchCondition(isSwitchDomain) {
        let switchCondition = null;
        if (isSwitchDomain) switchCondition = {
            udsCode: webapi.sysSwitchUds ?? webapi.udsCode,
        };
        return switchCondition;
    }

    /**
     * 判断当前资源明细是否为系统资源
     * @param {boolean} _isSwitch 是否支持切圈 [可选,默认为false]
     */
    static IsSystemUds(_isSwitch = false) {
        let isSystem = false;
        // a831504b-b043-4269-9bb7-66029c79b388  圈类型
        // 0fe38cd1-8773-40c6-8106-ef1b897b7e87  数据来源
        // ee1006fa-60ad-4c5a-b547-0cb22eebeb19  系统 (圈类型值域)
        let circleDefine = webapi.GetCircleDefinition();
        let sysCode = circleDefine.find(m => m["a831504b-b043-4269-9bb7-66029c79b388"] == 'ee1006fa-60ad-4c5a-b547-0cb22eebeb19')?.["0fe38cd1-8773-40c6-8106-ef1b897b7e87"] ?? webapi.sysUdsCode;
        // let sysCode = webapi.sysUdsCode; //有缓存后，需要从缓存里面获取
        if (_isSwitch) {
            //切圈
            let switchUdsCode = webapi.sysSwitchUds ?? webapi.udsCode;
            if (sysCode == switchUdsCode) isSystem = true;
        } else {
            if (sysCode == webapi.udsCode) isSystem = true;
        }
        return isSystem;
    }

    /**
     * 判断当前资源明细是否为系统资源
     * @param {string} detailIds 资源明细ID
     * @param {boolean} _isSwitch 是否支持切圈 [可选,默认为false]
     */
    static CheckIsSysResourceDetail(detailIds, _isSwitch = false) {
        if (this.isEmpty(detailIds)) return false;
        try {
            let res = hrsPost("/api/FormalResourceDetail/CheckIsSysResourceDetail", JSON.stringify([detailIds]), "", this.GetSwitchCondition(_isSwitch));
            if (res.Success) {
                return res.Data[detailIds];
            } else {
                return false;
            }
        } catch (e) {
            return false;
        }
    }

    //#endregion
    //#region 服务调用

    /**
     * 获取指定资源类型的资源明细
     * @param {string} _resTypeId 资源类型ID
     * @param {string} [_source="资源类型"] 资源来源
     * @param {boolean} _isSwitch 是否支持切圈 [可选,默认为false]
     * @param {string} [udsCodeId=null] 指定统一数据源ID [可选,默认为""]
     */
    static GetDataByResTypeId(_resTypeId, _source = "资源类型", _isSwitch = false, udsCodeId = null) {
        let data = [];
        if (!this.isEmpty(_resTypeId)) {
            try {
                let input = { source: _source, resTypeId: _resTypeId };
                if (udsCodeId) input["udsCodeId"] = udsCodeId;
                let ret = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify(input), "", this.GetSwitchCondition(_isSwitch));
                if (ret.Success) {
                    data = ret.Data;
                } else {
                    console.log("获取资源明细数据失败：" + ret.Msg);
                }
            } catch (error) {
                console.error(`获取数据失败：${error}`);
            }
        }
        return data;
    }

    /**
    * 获取指定视图数据
    * @param {string} _viewId 视图ID
    * @param {string} _columnName 条件字段
    * @param {string} _value  条件值
    * @param {string} _source 视图来源 [可选,默认为资源类型]
    * @param {boolean} _isSwitch 是否支持切圈 [可选,默认为false]
    * @param {string} [udsCodeId=null] 指定统一数据源ID [可选,默认为""]
    */
    static GetDataByView(_viewId, _columnName, _value, _source = "资源类型", _isSwitch = false, udsCodeId = null) {
        let data = [];
        if (!this.isEmpty(_viewId)) {
            try {
                let input = {};
                if (!this.isEmpty(_columnName)) {
                    input = { "source": _source, "viewId": _viewId, "isOr": false, "matching": [{ "relId": _columnName, "compare": "=", "val": _value }] };
                }
                else {
                    input = { "source": _source, "viewId": _viewId, "row": 0 };
                }
                if (udsCodeId) input["udsCodeId"] = udsCodeId;
                let ret = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify(input), '', this.GetSwitchCondition(_isSwitch));
                if (ret.Success) {
                    data = ret.Data;
                } else {
                    console.log("获取资源明细数据失败：" + ret.Msg);
                }
            } catch (error) {
                console.error(`获取数据失败${error}`);
            }
        }
        return data;
    }
    /**
      * 多个条件关系获取指定视图数据
      * @param {string} _viewId 视图ID
      * @param {boolean} _isOr 条件关系-true：or；false：and
      * @param {object} _conditions 选择条件，数组，格式 [{ "relId": "病人ID", "compare": "=", "val": Common.zlval(Url参数.字段.pati_id) }]
      * @param {string} _source 视图来源 [可选,默认为资源类型]
      * @param {boolean} _isSwitch 是否支持切圈 [可选,默认为false]
      * @param {string} [udsCodeId=null] 指定统一数据源ID [可选,默认为""]
      */
    static GetDataByViewConditions(_viewId, _isOr, _conditions, _source = "资源类型", _isSwitch = false, udsCodeId = null, resTypeId = null) {
        let data = [];
        _conditions = this.ObjectToArray(_conditions);
        try {
            let input = { "source": _source, "viewId": _viewId, "isOr": _isOr, "matching": _conditions }
            if (udsCodeId) input["udsCodeId"] = udsCodeId;
            if (resTypeId) input["resTypeId"] = resTypeId;
            let ret = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify(input), '', this.GetSwitchCondition(_isSwitch));
            if (ret.Success) {
                data = ret.Data;
            } else {
                console.log("获取资源明细数据失败：" + ret.Msg);
            }

        }
        catch (error) {
            console.error(`获取数据失败：${error}`);
        }
        return data;
    }
    /**
      * 获取视图结构信息
      * @param {string} viewId 视图ID
      * @param {boolean} _isSwitch 是否支持切圈 [可选,默认为false]
      * @param {string} [udsCodeId=null] 指定统一数据源ID [可选,默认为""]
      * @param {boolean} _isCache 是否校验缓存 [可选,默认为true]
      */
    static GetResourceViewDataForSetUp(viewId, _isSwitch = false, udsCodeId = null, _isCache = true) {
        var key = `/api/FormalResourceView/GetResourceViewDataForSetUp?resViewId=${viewId}&udsCodeId=${udsCodeId ?? ""}`;
        let data;
        if (_isCache) {
            data = HrsRuningHelper.GetWindowData(key);
            if (data) {
                return JSON.parse(JSON.stringify(data));
            }
        }
       
        data = [];
        try {
            let resultData = hrsGet(key, '', this.GetSwitchCondition(_isSwitch));
            if (resultData.Success) {
                data = resultData.Data;
                HrsRuningHelper.SetWindowData(data, key); //添加缓存
            } else {
                console.log("获取视图结构信息失败：" + ret.Msg);
            }
        } catch (error) {
            console.error(`获取视图结构信息失败：${error}`);
        }
        return JSON.parse(JSON.stringify(data));
    }

    /**
    * 获取指定视图列结构
    * @param {string} viewId 视图ID
    * @param {boolean} _isSwitch 是否支持切圈 [可选,默认为false]
    */
    static GetViewColById(viewId, _isSwitch = false) {
        let data = [];
        if (!this.isEmpty(viewId)) {
            try {
                let ret = hrsGet('/API/ZlhisBase/GetTableViewFieldByViewId?viewId=' + viewId, '', this.GetSwitchCondition(_isSwitch));
                if (ret.Success) {
                    data = ret.Data;
                    if (data.length > 0) {
                        data = data.sort((a, b) => a.ViewFieldSno - b.ViewFieldSno);
                    }
                } else {
                    console.log("获取资源明细数据失败：" + ret.Msg);
                }
            } catch (error) {
                console.error(`获取数据失败${error}`);
            }
        }
        return data;
    }

    /**
     * 批量保存资源明细
     * @param {*} saveResDetails
     * @param {boolean} [isBatch=false] 是否批量保存 [可选,默认为false]
     * @param {boolean} [_isSwitch=false] 是否支持切圈 [可选,默认为false]
     * @returns
     */
    static SaveResourceDetail(saveResDetail, isBatch = false, _isSwitch = false) {
        let saveUrl = `/API/FormalResourceDetail/SaveResourceDetail${isBatch ? "s" : ""}`;
        let resultData = hrsPost(saveUrl, JSON.stringify(saveResDetail), '', this.GetSwitchCondition(_isSwitch));
        if (!resultData.Success) {
            console.log("保存资源明细信息失败：" + resultData.Msg);
        }
        if (isBatch === false) {
            resultData.Data = [resultData.Data];
        }
        return resultData;
    }


    //#endregion
    static {
        window.PublicBaseHelper = PublicBaseHelper;
    }
}