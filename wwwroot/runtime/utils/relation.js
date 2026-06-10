import { Expression } from "/runtime/utils/expression.js?v=[import-ver]";
import { publicConstVar } from "/runtime/utils/resconstvar.js?v=[import-ver]"

class CacheRequest {
    static cacheData = {};

    static requestOption = (paras, allowCache = false) => {
        let result = {};
        let newPara = [];
        paras.forEach(a => {
            let cacheKey = JSON.stringify(a);
            if (CacheRequest.cacheData[cacheKey] && allowCache === true) {
                const curTime = new Date().getTime();
                const cacheTime = CacheRequest.cacheData[cacheKey + "_Time"] || 0;
                // 如果缓存时间超过3秒，则认为缓存过期，重新请求接口
                if (curTime - cacheTime > 3000) {
                    newPara.push(a);
                } else {
                    result[a.columnId] = CacheRequest.cacheData[cacheKey];
                }
            } else {
                newPara.push(a);
            }
        })
        if (newPara.length === 0) return result;
        let ret = hrsPost("/API/FormalResourceView/GetOptionValueListOfViewOption", JSON.stringify(newPara), "", {
            udsCode: webapi.sysSwitchUds ? webapi.sysSwitchUds : webapi.udsCode
        });
        newPara.forEach(a => {
            let cacheKey = JSON.stringify(a);
            CacheRequest.cacheData[cacheKey] = ret.Data[a.columnId];
            CacheRequest.cacheData[cacheKey + "_Time"] = new Date().getTime();
        })
        delete ret.Data["ViewResList"];
        return { ...result, ...ret.Data };
    }

    static getUniqueListBy(arr, key) {
        // 1. 创建Map，将数组元素按指定key的值映射为键值对
        const map = new Map();
        // 2. 遍历原数组，以每个对象的key属性值为键，对象本身为值存入Map（重复的键会自动覆盖）
        // 3. 获取Map中所有的值，即为去重后的数组
        return [...new Map(arr.map(item => [item[key], item])).values()];
    }
}

/**
 * blnKeyEvent 是否响应回车事件
 */
class ReletionLinkChange {
    #isLoadedExec = true; // 是否加载完成后默认执行当前部分的表达式操作
    #columns = []; // 当前资源列信息
    #inputData = null; // 当前资源对应界面值
    #domsData = null; // 当前资源容器下所有属性标签
    #container = null; // 资源容器
    #detailIndex = null; // 记录detail填充
    #immediately = true; // 判断是否立即执行标签的赋值操作（通过内如自动调用，不会立即执行，只有外部调用该类api的时候，会开启赋值功能）
    #component = null; // 部件对象
    #execScriptsObJ = null; // 表达式对象（包含各个时机的表达式）
    #changedData = null; // 记录在整个流程中变化了的数据id
    #isReadDisabled = true; // 记录是否读取只读值域
    // 改变资源后，列信息变化
    set columns(val) {
        this.#columns = val;
        this.#loadData();
    }
    // 获取是否加载完成后默认执行当前部分的表达式操作标识
    get allowLoadedExec() {
        return this.#isLoadedExec;
    }

    /**获取容器 */
    get container() {
        return this.#container;
    }

    /**获取部件对象 */
    get component() {
        return this.#component;
    }

    /**获取表达式对象 */
    get execScript() {
        return this.#execScriptsObJ;
    }

    get detailIndex() {
        return this.#detailIndex;
    }

    set isReadDisabled(val) {
        this.#isReadDisabled = val;
    }

    constructor({ container, columns, isLoadedExec = true, blnKeyEvent = true, component, isReadDisabled = true }) {
        const _this = this;
        this.#container = container;
        this.#component = component;
        this.columns = columns;
        this.#isLoadedExec = isLoadedExec;
        this.#isReadDisabled = isReadDisabled;
        this.#detailIndex = {};
        this.#changedData = new Set();
        this.container[0].addEventListener("change", (e) => {
            let target = e.target;
            if (target.classList.contains("Data") === false) return;
            let id = target.dataset.id;
            try {
                this.#updateInputData(id);
                this.#immediately = false;
                this.#addDetailIndex(id);
                this.SetColumnRelation(id);
                this.SetPropDetail(id);
                this.SetAnyAttributeChangeValue(id);
                this.SetAssociatedAttributeValue(id);
                this.SetReadonly(id);
                this.SetOptionFilter(id);
                this.#execChangedData();
            } catch {
            }
            finally {
                this.#immediately = true;
                this.#changedData.clear();
            }
        }, true)

        let blush = new Set(); // 记录属性过滤
        let relationBlush = new Set(); // 记录关联列和关联关系表达式的变化
        let detailBlush = new Set(); // 记录属性填充
        let relationExpBlush = new Set(); // 记录关联关系表达式变化
        let p = Promise.resolve();
        let d = true;
        function jobBlush() {
            if (!d) return
            d = false
            p.then(() => {
                if (!_this.execScript["属性明细填充"] || detailBlush.size === 0) return;
                _this.#immediately = false;
                detailBlush.forEach((combinationId) => {
                    detailBlush.delete(combinationId);
                    let columnId = combinationId.split("&")[0];
                    let curDetailsId = _this.execScript["属性明细填充"][columnId];
                    if (!curDetailsId) return;
                    // 获取明细列属性信息
                    let columnInfo = _this.#columns.find(c => c.column_id === columnId);
                    let { owner_resource_type_rel_id } = columnInfo;
                    let { ele: targetDom } = _this.#getDomInfoById(owner_resource_type_rel_id);

                    // 获取明细数据
                    let detailInfo = targetDom[0].GetSelectItem();
                    if (!detailInfo) {
                        // 选项类型修改值
                        if (columnInfo.data_use_type_id == publicConstVar.数据类型.视图选项 || columnInfo.data_use_type_id == publicConstVar.数据类型.明细简单选项) {
                            if (Boolean(targetDom.attr("disabled")) && _this.#isReadDisabled) {
                                let findDetailCol = _this.#columns.find(column => columnInfo.column_id === column.column_rel_id);
                                if (findDetailCol) {
                                    let newValue = _this.#getInputData(owner_resource_type_rel_id);
                                    if (newValue != "" && newValue !== null) {
                                        let detilData = CacheRequest.requestOption([
                                            {
                                                "columnId": columnInfo.column_id,
                                                "OpView_Id": columnInfo.OpView_Id,
                                                "OpView_Data_Source": columnInfo.OpView_Data_Source,
                                                "newOption": true,
                                                matching: [
                                                    {
                                                        "relId": "resource_detail_id",
                                                        "compare": "=",
                                                        "val": newValue
                                                    }
                                                ],
                                                "Filter": "",
                                            }
                                        ], true);
                                        targetDom[0].option_value(detilData[columnInfo.column_id]);
                                        detailInfo = targetDom[0].GetSelectItem();
                                    }
                                }
                            }
                        }
                        if (!detailInfo) {
                            return;
                        }
                    }
                    // 判断是否为多选
                    if (targetDom[0].getAttribute("multiple") === "true" && Array.isArray(detailInfo) && detailInfo.length > 0) {
                        const detail = detailInfo.reduce((acc, cur) => {
                            for (let key in cur.detail) {
                                if (!acc[key]) {
                                    acc[key] = [];
                                }
                                // 将当前对象的该属性值加入到数组中（避免重复添加唯一标识符如id）
                                if (!acc[key].includes(cur.detail[key])) {
                                    acc[key].push(cur.detail[key]);
                                }
                            }
                            return acc;
                        }, {});
                        for (let key in detail) {
                            detail[key] = detail[key].join(",");
                        }
                        detailInfo = { detail };
                    }
                    let { detail } = detailInfo;
                    if (!detail) return;
                    for (let prop in detail) {
                        if (prop.includes("_Name")) continue;
                        // 填充明细值
                        let columnDatas = curDetailsId.filter((curDel) => {
                            let { id } = curDel;
                            let { column } = _this.#getDomInfoById(id);
                            if (column.column_source === "选项属性" && column.owner_resource_type_rel_id.includes(column.column_rel_id) && column.owner_resource_type_rel_id.length > 36) {
                                let find = prop.includes(column.owner_resource_type_rel_id.replace(columnId + "_", ""));
                                if (find) {
                                    return true;
                                }
                            }
                            return false;
                        }).map(curDel => {
                            let { id } = curDel;
                            let { column } = _this.#getDomInfoById(id);
                            return column;
                        });
                        if (Array.isArray(columnDatas) && columnDatas.length > 0) {
                            columnDatas.forEach((col) => {
                                // 查找列元素
                                let { ele, column } = _this.#getDomInfoById(col.owner_resource_type_rel_id);
                                if (column.column_rel_id === null || columnInfo.column_id !== column.column_rel_id) return;
                                if (ele.length === 0) return;
                                // 如果列元素不是当前操作的元素，进行赋值
                                if (targetDom[0] !== ele[0]) {
                                    _this.#updateInputData(col.owner_resource_type_rel_id, detail[prop], _this.#immediately);
                                    if (detail.hasOwnProperty(prop + "_Name")) {
                                        _this.#inputData[col.owner_resource_type_rel_id + "_Name"] = detail[prop + "_Name"];
                                    }
                                }
                            });
                            columnDatas = null;
                        }
                    }
                });
                _this.#execChangedData();
            }).then(() => {
                if (!_this.execScript["关联属性变动时"] || relationExpBlush.size === 0) return;
                relationExpBlush.forEach((combinationId) => {
                    relationExpBlush.delete(combinationId);
                    let ownId = combinationId.split("&")[0];
                    let { id, execScript } = _this.execScript["关联属性变动时"].find(a => a.id === ownId);
                    if (!id) return;
                    let execValue = _this.#executeScript(id, execScript);
                    _this.#updateInputData(id, execValue, _this.#immediately);
                })
                _this.#execChangedData();
            }).then(() => {
                if (!_this.execScript["任意属性变动时"]) return;
                _this.execScript["任意属性变动时"].forEach(({ id, execScript }) => {
                    let execValue = _this.#executeScript(id, execScript);
                    _this.#updateInputData(id, execValue, _this.#immediately);
                })
                _this.#execChangedData();
            }).then(() => {
                if (!_this.execScript["选项过滤表达式"] || blush.size === 0) return;
                let paras = [];
                blush.forEach(combinationId => {
                    blush.delete(combinationId);
                    let targetId = combinationId.split("&")[0];
                    _this.execScript["选项过滤表达式"].forEach(({ id, execScript }) => {
                        if (execScript.indexOf(targetId) !== -1) {
                            let { column, ele } = _this.#getDomInfoById(id);
                            let curValue = _this.#getInputData(id); // 当前列值
                            let curText = _this.#getInputData(id + "_Name"); // 当前列文本值
                            const isRead = Boolean(ele[0].getAttribute("disabled") || ele[0].getAttribute("readonly")); // 当前列是否只读或者禁用
                            // 如果当前列只读，并且值为null，则不进行联动。减少没必要网络请求
                            if (isRead && (curValue === null || (curText !== null && curText !== "" && curText !== undefined))) return;
                            let execValue = _this.#executeOptionFilterScript(execScript);
                            let matching = [];
                            if (column.data_use_type_id === publicConstVar.数据类型.明细简单选项) {
                                matching.push({
                                    "relId": publicConstVar.其他.明细依赖资源,
                                    "compare": "=",
                                    "val": column.resource_id
                                })
                            }
                            const para = {
                                "columnId": column.column_id,
                                "OpView_Id": column.OpView_Id,
                                "OpView_Data_Source": column.OpView_Data_Source,
                                "newOption": true,
                                matching,
                                "Filter": execValue,
                                "ownId": id, // 不会带入查询，只是用于我找元素方便
                            }
                            if (column.CirlceSourceProp && !column.OpView_Data_Source) {
                                para.OpView_Data_Source = _this.#getInputData(column.CirlceSourceProp);
                            }
                            paras.push(para);
                        }
                    })
                })
                if (paras.length === 0) return;
                paras = CacheRequest.getUniqueListBy(paras, "columnId");
                let allData = CacheRequest.requestOption(paras, true);
                paras.forEach(para => {
                    let id = para.ownId;
                    let columnId = para.columnId;
                    let data = allData[columnId];
                    let { ele } = _this.#getDomInfoById(id);
                    ele[0].option_value(data);
                    let value = _this.#getInputData(id);
                    if (ele[0].tagName.toLocaleLowerCase() === "hrs-select-detail-simple") {
                        value = value ? JSON.parse(value) : {};
                        value = JSON.parse(value);
                        value = Object.entries(value).map(([key, value]) => {
                            return {
                                resource_detail_id: key,
                                value: value
                            }
                        });
                        value = value.filter(a => data.find(b => b.resource_detail_id === a.resource_detail_id));
                        value = value.map(a => a.resource_detail_id);
                    } else {
                        value = value === null ? "" : value;
                        value = value.split(',');
                        value = value.filter(a => data.find(b => b.resource_detail_id === a));
                    }
                    _this.#updateInputData(id, value.join(","), _this.#immediately);
                })
                _this.#execChangedData();
            }).then(() => {
                if (!_this.execScript["关联列和关联关系表达式"] || relationBlush.size === 0) return;
                let paras = [];
                const col_own_Index = {};
                relationBlush.forEach((combinationId) => {
                    relationBlush.delete(combinationId);
                    let columnId = combinationId.split("&")[0];
                    let curRels = _this.execScript["关联列和关联关系表达式"][columnId];
                    if (!curRels) return;
                    let parentCoulumn = _this.#columns.find(c => c.column_id === columnId);
                    curRels.forEach((curRel) => {
                        let { id, relationId } = curRel;
                        let { column, ele } = _this.#getDomInfoById(id);
                        let curValue = _this.#getInputData(id); // 当前列值
                        let curText = _this.#getInputData(id + "_Name"); // 当前列文本值
                        const isRead = Boolean(ele[0].getAttribute("disabled") || ele[0].getAttribute("readonly")); // 当前列是否只读或者禁用
                        // 如果当前列只读，并且值为null，则不进行联动。减少没必要网络请求
                        if (isRead && (curValue === null || (curText !== null && curText !== "" && curText !== undefined))) return;
                        let relDetailId = _this.#getInputData(parentCoulumn.owner_resource_type_rel_id); // 获取当前选中值
                        let matching = [];
                        if (column.data_use_type_id === publicConstVar.数据类型.明细简单选项) {
                            matching.push({
                                "relId": publicConstVar.其他.明细依赖资源,
                                "compare": "=",
                                "val": column.resource_id
                            })
                        }
                        if (relDetailId) {
                            matching.push({
                                "relId": column.relation_resource_rel,
                                "compare": "=",
                                "val": relDetailId
                            });
                            const para = {
                                "columnId": column.column_id,
                                "OpView_Id": column.OpView_Id,
                                "OpView_Data_Source": column.OpView_Data_Source,
                                "newOption": true,
                                matching,
                                "Filter": "",
                                "ownId": id, // 不会带入查询，只是用于我找元素方便
                            }
                            if (column.CirlceSourceProp && !column.OpView_Data_Source) {
                                para.OpView_Data_Source = _this.#getInputData(column.CirlceSourceProp);
                            }
                            paras.push(para);
                            col_own_Index[column.column_id] = id;
                        }
                    });

                });
                if (paras.length > 0) {
                    paras = CacheRequest.getUniqueListBy(paras, "columnId");
                    let allData = CacheRequest.requestOption(paras, true);
                    for (let columnId in allData) {
                        let id = col_own_Index[columnId];
                        let { ele } = _this.#getDomInfoById(id);
                        let data = allData[columnId];
                        ele[0].option_value(data);
                        let value = _this.#getInputData(id);
                        if (ele[0].tagName.toLocaleLowerCase() === "hrs-select-detail-simple") {
                            value = value ? JSON.parse(value) : {};
                            value = Object.entries(value).map(([key, value]) => {
                                return {
                                    resource_detail_id: key,
                                    value: value
                                }
                            });
                            value = value.filter(a => data.find(b => b.resource_detail_id === a.resource_detail_id));
                            value = value.map(a => a.resource_detail_id);
                        } else {
                            value = value === null ? "" : value;
                            value = value.split(',');
                            value = value.filter(a => data.find(b => b.resource_detail_id === a));
                        }
                        _this.#updateInputData(id, value.join(","), _this.#immediately);
                    }
                    _this.#execChangedData();
                }
            }).finally(() => {
                d = true;
                _this.#immediately = true;
                p = Promise.resolve();
                // 由于初次执行过程中，其中会有新的联动，需要再次赋值，直到清空所有联动为止
                if (blush.size > 0 || relationBlush.size > 0 || detailBlush.size > 0 || relationExpBlush.size > 0) {
                    jobBlush();
                    d = false;
                }
            })
        }

        this.container.on("valuechange", ".Data", (e) => {
            let target = e.target;
            if (target.classList.contains("Data") === false) return;
            let owner_resource_type_rel_id = target.dataset.id;
            let { ele, column } = this.#getDomInfoById(owner_resource_type_rel_id);
            if (ele.length === 0 || !column) return;
            let newval = ele.val(); // 当前页面新数据
            this.#inputData[owner_resource_type_rel_id] = newval;
            this.#inputData[column.column_display_name] = newval;
            if (column.data_base_type_id == publicConstVar.数据基类.选项) {
                this.#inputData[column.owner_resource_type_rel_id + "_Name"] =
                    ele?.[0]?.text === null ? "" : ele?.[0]?.text;
            }
            if (this.execScript["选项过滤表达式"]) {
                this.execScript["选项过滤表达式"].forEach(({ id, execScript }) => {
                    if (execScript.indexOf(owner_resource_type_rel_id) !== -1) {
                        // 选项类型修改值
                        if (column.data_use_type_id == publicConstVar.数据类型.视图选项 || column.data_use_type_id == publicConstVar.数据类型.明细简单选项 || column.data_use_type_id === publicConstVar.数据类型.简单选项) {
                            this.#inputData[owner_resource_type_rel_id + "_Name"] = ele[0].text;
                        }
                        blush.add(owner_resource_type_rel_id + "&" + new Date().getTime());
                        jobBlush();
                    }
                })
            }


            if (column.data_base_type_id === publicConstVar.数据基类.选项 && this.execScript["关联列和关联关系表达式"]) {
                if (this.execScript["关联列和关联关系表达式"][column.column_id]) {
                    relationBlush.add(column.column_id + "&" + new Date().getTime());
                    jobBlush();
                }
            }
            if (column.data_base_type_id === publicConstVar.数据基类.选项 && this.execScript["属性明细填充"]) {
                if (this.execScript["属性明细填充"][column.column_id]) {
                    detailBlush.add(column.column_id + "&" + new Date().getTime());
                    jobBlush();
                }
            }
            if (this.execScript["关联属性变动时"]) {
                this.execScript["关联属性变动时"].forEach(({ id, execScript }) => {
                    let curId = owner_resource_type_rel_id.replace(/([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})/gi, (match) => {
                        return match.replace(/-/g, '_');
                    });
                    if (execScript.indexOf(curId) !== -1) {
                        relationExpBlush.add(id + "&" + new Date().getTime());
                        jobBlush();
                    }
                })
            }
        });

        // 注册回车跳转标签
        blnKeyEvent === true && this.#registerEvents();
    }

    /**
     * 
     * @returns 缓存当前容器下所有所需数据（目的避免重复通过dom查询方式去找属性标签，提升性能）
     */
    #loadData = function () {
        if (!this.container) return console.error("联动表达式容器值异常");
        let container = this.container;
        this.#domsData = {};
        this.#inputData = {};
        this.#execScriptsObJ = {};

        this.#columns.forEach((column) => {
            // 1、缓存获取标签元素
            let ele = container.find(`.Data[data-id="${column.owner_resource_type_rel_id}"]:not('.record-item')`);
            this.#domsData[column.owner_resource_type_rel_id] = {
                ele, // 标签对象
                column: column // 属性信息
            };

            // 2、缓存数据
            this.#inputData[column.owner_resource_type_rel_id] = ele.val() === undefined ? null : ele.val();
            this.#inputData[column.column_display_name] = ele.val() === undefined ? null : ele.val();
            // 选项类型修改值
            if (column.data_base_type_id == publicConstVar.数据基类.选项) {
                this.#inputData[column.owner_resource_type_rel_id + "_Name"] =
                    ele?.[0]?.text === null ? "" : ele?.[0]?.text;
            }
            // 3、缓存表达式
            // 获取时机
            let data_setvalue_timing = column.column_label_html.match(/data-setvalue-timing='([^']*)'/);
            if (data_setvalue_timing) {
                let data_setvalue_timing_extra_value = data_setvalue_timing[1]
                // 缓存当前时机类型表达式
                let execType = this.#execScriptsObJ[data_setvalue_timing_extra_value];
                if (!execType) {
                    this.#execScriptsObJ[data_setvalue_timing_extra_value] = [];
                }
                // 获取表达式值
                let data_setvalue = column.column_label_html.match(/data-setvalue='([^']*)'/);
                if (!data_setvalue || data_setvalue[1].length === 0) return;
                if (publicConstVar.数据基类.复合 === column.data_base_type_id) {
                    let execInfo = JSON.parse(data_setvalue[1]);
                    for (let key in execInfo) {
                        execInfo[key] = Expression.DecodeExpCode(execInfo[key]); // 解码表达式
                    }
                    this.#execScriptsObJ[data_setvalue_timing_extra_value].push({ id: column.owner_resource_type_rel_id, execScript: execInfo });
                } else {
                    this.#execScriptsObJ[data_setvalue_timing_extra_value].push({ id: column.owner_resource_type_rel_id, execScript: Expression.DecodeExpCode(data_setvalue[1]) });//JSON.parse(decodeURIComponent(data_setvalue[1])).code
                }
            }
            // 获取只读表达式的时机
            let readonly_data_readonly_exp = column.column_label_html.match(/data-readonly-exp='([^']*)'/);
            if (readonly_data_readonly_exp && readonly_data_readonly_exp[1].length > 0) {
                let execType = this.#execScriptsObJ["只读表达式"];
                if (!execType) {
                    this.#execScriptsObJ["只读表达式"] = [];
                }
                this.#execScriptsObJ["只读表达式"].push({ id: column.owner_resource_type_rel_id, execScript: Expression.DecodeExpCode(readonly_data_readonly_exp[1]) });//JSON.parse(decodeURIComponent(readonly_data_readonly_exp[1])).code
            }
            // 获取选项过滤表达式的时机
            let data_option_filter = column.column_label_html.match(/data-option-filter='([^']*)'/);
            if (data_option_filter && data_option_filter[1].length > 0) {
                let execType = this.#execScriptsObJ["选项过滤表达式"];
                if (!execType) {
                    this.#execScriptsObJ["选项过滤表达式"] = [];
                }
                this.#execScriptsObJ["选项过滤表达式"].push({
                    id: column.owner_resource_type_rel_id,
                    execScript: Expression.DecodeExpCode(data_option_filter[1]).replace(/([0-9a-f]{8}(?:_[0-9a-f]{4}){3}_[0-9a-f]{12})/gi, (match) => {
                        return match.replace(/_/g, '-');
                    })
                });
            }
            // 获取关联列和关联关系表达式
            let { relation_resource_column, relation_resource_rel, column_rel_id } = column;
            if (relation_resource_column && relation_resource_rel) {
                let execType = this.#execScriptsObJ["关联列和关联关系表达式"];
                if (!execType) {
                    this.#execScriptsObJ["关联列和关联关系表达式"] = {};
                }
                if (!this.#execScriptsObJ["关联列和关联关系表达式"][relation_resource_column]) {
                    this.#execScriptsObJ["关联列和关联关系表达式"][relation_resource_column] = [];
                }
                this.#execScriptsObJ["关联列和关联关系表达式"][relation_resource_column].push({
                    id: column.owner_resource_type_rel_id,
                    relationId: relation_resource_rel
                });
            }
            // 属性明细填充
            if (column_rel_id) {
                let execType = this.#execScriptsObJ["属性明细填充"];
                if (!execType) {
                    this.#execScriptsObJ["属性明细填充"] = {};
                }
                if (!this.#execScriptsObJ["属性明细填充"][column_rel_id]) {
                    this.#execScriptsObJ["属性明细填充"][column_rel_id] = [];
                }
                this.#execScriptsObJ["属性明细填充"][column_rel_id].push({
                    id: column.owner_resource_type_rel_id
                });
            }
        });
    };

    /**
     * 根据owner_resource_type_rel_id查询标签信息
     * @param {*} owner_resource_type_rel_id 
     */
    #getDomInfoById = function (owner_resource_type_rel_id) {
        let container = this.container;
        let info = this.#domsData[owner_resource_type_rel_id]; // 先通过缓存查询，如果失败，则重新通过容器查询
        let isReFind = false;
        if (!info) {
            isReFind = true
        } else {
            let { ele, column } = info;
            if (ele.length === 0 || !column) {
                isReFind = true;
            }
        }
        if (isReFind) {
            let col = this.#columns.find(a => a.owner_resource_type_rel_id === owner_resource_type_rel_id);
            info = {
                ele: container.find(`.Data[data-id="${owner_resource_type_rel_id}"]:not('.record-item')`)
                    .not(container.find(`zl-selectpopup [data-id="${owner_resource_type_rel_id}"]`)),
                column: col
            }

        }
        return info;
    }

    /**
     * 获取缓存数据
     * @returns 
     */
    #getInputsData = function () {
        const oData = this.component.GetCurrentData();
        const nData = {};
        for (let i in oData) {
            if (i.indexOf("_Name") > -1) {
                nData[i] = oData[i];
            }
        }
        return { ...this.#inputData, ...nData };
    }

    /**
     * 根据owner_resource_type_rel_id获取标签数据
     * @param {*} owner_resource_type_rel_id 
     */
    #getInputData = function (owner_resource_type_rel_id) {
        return this.#inputData[owner_resource_type_rel_id];
    }

    /**
     * 根据owner_resource_type_rel_id更新标签数据
     * @param {*} owner_resource_type_rel_id 
     * @param {*} newValue 如果传入则按照当前值为准，否则直接根据owner_resource_type_rel_id获取当前标签值
     * @param {*} immediately 立即执行
     * @returns 
     */
    #updateInputData = function (owner_resource_type_rel_id, newValue, immediately = false) {
        let { ele, column } = this.#getDomInfoById(owner_resource_type_rel_id);
        if (ele.length === 0) return;
        let oldVal = this.#getInputData(owner_resource_type_rel_id); // 获取旧数据
        let newval = newValue === undefined ? ele.val() : newValue; // 当前页面新数据
        if (oldVal === newval) return;
        this.#changedData.add(owner_resource_type_rel_id); // 记录变化了的数据
        this.#inputData[owner_resource_type_rel_id] = newval;
        this.#inputData[column.column_display_name] = newval;
        // 当传入了值或者选项类型（因为需要获取选项的text）的立即执行
        if (immediately === true) {
            ele.val(newValue);
        }
        // 选项类型修改值
        if (column.data_use_type_id == publicConstVar.数据类型.视图选项 || column.data_use_type_id == publicConstVar.数据类型.明细简单选项) {
            let text = ""
            if (ele.attr("disabled") !== undefined && ele.is(":hidden") === false) {
                if (newValue != "" && newValue != null) {
                    let detilData = CacheRequest.requestOption([
                        {
                            "columnId": column.column_id,
                            "OpView_Id": column.OpView_Id,
                            "OpView_Data_Source": column.OpView_Data_Source,
                            "newOption": true,
                            matching: [
                                {
                                    "relId": "resource_detail_id",
                                    "compare": "=",
                                    "val": newval
                                }
                            ],
                            "Filter": "",
                        }
                    ]);
                    if (detilData[column.column_id].length > 0) {
                        text = detilData[column.column_id][0].detail_name;
                    }
                }
            } else {
                text = ele[0].text;
            }
            this.#inputData[owner_resource_type_rel_id + "_Name"] = text;
            if (immediately === true) {
                ele[0].text = text;
            }
        }
        this.SetReadonly(owner_resource_type_rel_id);
    }

    /**注册回车跳转事件 */
    #registerEvents = function () {
        let _this = this;
        //回车跳转事件
        _this.container.on("keydown", ".Data", function (e) {
            let keyCode = e.keyCode;
            let shiftKey = e.shiftKey; // 判断是否含有shiftKey
            if (shiftKey === true && (keyCode == 13 || keyCode === 9)) {
                e.preventDefault();
                return false;
            }
            try {
                //回车或者tab
                if (keyCode == 13 || keyCode === 9) {
                    keyCode === 9 && e.preventDefault();
                    if (this.nodeName.toLowerCase() === "hrs-multilinetext" && keyCode == 13) return true;
                    // 去除disabled的
                    let inputs = _this.container.find(".Data:visible").filter((index, d) => {
                        let disVal = d.getAttribute('disabled');
                        let readOnlyVal = d.getAttribute('readonly');
                        return (disVal === null || disVal === undefined) && (readOnlyVal === null || readOnlyVal === undefined);
                    });
                    inputs.sort((a, b) => {
                        if ($(a).parents(".record-item,.record-row").offset().top === $(b).parents(".record-item,.record-row").offset().top) {
                            return $(a).parents(".record-item,.record-row").offset().left - $(b).parents(".record-item,.record-row").offset().left;
                        }
                        return $(a).parents(".record-item,.record-row").offset().top - $(b).parents(".record-item,.record-row").offset().top;
                    });
                    // 当dx下拉框出现时，阻止跳转
                    const columnId = $(this).attr("data-id");
                    const findColumn = _this.#columns.find(r => r.owner_resource_type_rel_id === columnId);
                    if (findColumn) {
                        if (findColumn.data_base_type_id == publicConstVar.数据基类.选项) {
                            return;
                        }
                    }
                    let index = inputs.index($(this));
                    if (index != inputs.length - 1) {
                        inputs.eq(index + 1).focus();
                    }
                }
            }
            catch (e) {
                console.error("回车跳转发生错误，错误信息：", e);
            }
        });
    }

    /**
     * 添加选项的detail节点的空数据
     * @param {*} owner_resource_type_rel_id 
     * @returns 
     */
    #addDetailIndex(owner_resource_type_rel_id) {
        let { ele } = this.#getDomInfoById(owner_resource_type_rel_id);
        if (ele[0]?.GetSelectItem === undefined) return;
        // 获取选中数据
        let seldata = ele[0].GetSelectItem();
        if (seldata) {
            if (ele[0].getAttribute("multiple") === "true" && Array.isArray(seldata) && seldata.length > 0) {
                seldata = seldata[0];
            }
            let { detail } = seldata;
            // 存在detail明细，进行赋值
            if (detail) {
                this.#detailIndex[owner_resource_type_rel_id] = Object.keys(detail);
            }
        }
    }

    /**
     * 根据owner_resource_type_rel_id获取选项的空数据节点
     * @param {*} owner_resource_type_rel_id 
     * @returns 
     */
    #getDetailIndex(owner_resource_type_rel_id) {
        return this.#detailIndex[owner_resource_type_rel_id];
    }

    /**
     * 执行属性填充(detail)
     * @param {*} ele 可能会为操作标签，也可能为字符串owner_resource_type_rel_id(为了兼容以前的操作)
     * @param {*} optionValue 
     */
    SetPropDetail = function (eleOrId, optionValue = null) {
        let columns = this.#columns;
        let container = this.container;
        let targetId = eleOrId; // 当前操作的标签的owner_resource_type_rel_id
        if (typeof eleOrId !== "string") {
            targetId = eleOrId.dataset.id;
        }
        let { ele: targetDom, column: columnData } = this.#getDomInfoById(targetId);
        targetDom = targetDom[0];
        this.#immediately === true && this.#updateInputData(targetId); // 更新当前操作的数据
        // 选项类型同时可以获取选中值的标签才可以进入后续
        if (columnData.data_base_type_id !== publicConstVar.数据基类.选项 || targetDom.GetSelectItem === undefined) return;
        let seldata = targetDom.GetSelectItem(); // 获取选中的数据
        // 判断是否为多选
        if (targetDom.getAttribute("multiple") === "true" && Array.isArray(seldata) && seldata.length > 0) {
            const detail = seldata.reduce((acc, cur) => {
                for (let key in cur.detail) {
                    if (!acc[key]) {
                        acc[key] = [];
                    }
                    // 将当前对象的该属性值加入到数组中（避免重复添加唯一标识符如id）
                    if (!acc[key].includes(cur.detail[key])) {
                        acc[key].push(cur.detail[key]);
                    }
                }
                return acc;
            }, {});
            for (let key in detail) {
                detail[key] = detail[key].join(",");
            }
            seldata = { detail };
        }
        let targetDetailIndex = this.#getDetailIndex(targetId); // 获取选项的空detail节点数据
        let readItem = false;

        if (!seldata && targetDetailIndex) {
            seldata = { detail: Object.fromEntries(targetDetailIndex.map(s => [s, ""])) }
        }
        if (!seldata) return;
        let { detail, inputDimeReduPropExampleOuts } = seldata;
        if (!detail) return;
        for (let prop in detail) {
            if (prop.includes("_Name")) continue;
            let columnDatas = columns.filter((a) => {
                if (a.column_rel_id === null || a.column_rel_id !== columnData.column_id) return false;
                let find = false;
                find = a.owner_resource_type_rel_id.includes(prop);
                if (find === false && a.column_source === "选项属性" && a.owner_resource_type_rel_id.includes(a.column_rel_id) && a.owner_resource_type_rel_id.length > 36) {
                    find = prop.includes(a.owner_resource_type_rel_id.replace(a.column_rel_id + "_", ""));
                }
                return find;
            });

            if (Array.isArray(columnDatas) && columnDatas.length > 0) {
                // 查找父级和父级关系
                let r = columnDatas.filter((columnData) =>
                    columnData.owner_resource_type_rel_id.includes(targetDom.id)
                );
                if (r.length > 0) {
                    columnDatas = r;
                }
                columnDatas.forEach((col) => {
                    // 查找列元素
                    let { ele, column } = this.#getDomInfoById(col.owner_resource_type_rel_id);
                    if (column.column_rel_id === null || columnData.column_id !== column.column_rel_id) return;
                    if (ele.length === 0) return;
                    // 如果列元素不是当前操作的元素，进行赋值
                    if (targetDom !== ele[0]) {
                        this.#updateInputData(col.owner_resource_type_rel_id, detail[prop], this.#immediately);
                        if (detail.hasOwnProperty(prop + "_Name")) {
                            this.#inputData[col.owner_resource_type_rel_id + "_Name"] = detail[prop + "_Name"];
                        }
                    }
                });
                columnDatas = null;
            }
        }
    }

    /**
     * 执行表达式功能
     * @param {*} owner_resource_type_rel_id 
     * @param {*} execScript 
     * @returns 
     */
    #executeScript = function (owner_resource_type_rel_id, execScript) {
        let { ele, column } = this.#getDomInfoById(owner_resource_type_rel_id);
        if (ele.length === 0 || !column) return;
        try {

            let data_setvalue = execScript;
            if (column.data_base_type_id === publicConstVar.数据基类.复合) {
                let info = {}
                for (let key in data_setvalue) {
                    info[key] = Expression.Execute(data_setvalue[key], {
                        resData: this.#getInputsData(),
                        viewInfo: this.component.View,
                        columns: this.component.ViewCols
                    });
                }
                return JSON.stringify(info);

            } else {
                let attr = Expression.Execute(data_setvalue, {
                    resData: this.#getInputsData(),
                    viewInfo: this.component.View,
                    columns: this.component.ViewCols
                });
                return attr;
            }
        } catch {
            HrsMsg.ShowError("表达式执行出错:", execScript);
        }
    }

    /**
     * 执行选项过滤表达式
     * @param {any} execScript
     * @returns
     */
    #executeOptionFilterScript = function (execScript) {
        // 处理UUID_转换为-
        let code = execScript
        // 处理特殊结构
        code = code.replaceAll("环境变量.d5edfbb5-5697-424b-aa2f-e8f07837691b", HrsSecurity.User().staff_id); //(操作人员)
        code = code.replaceAll("环境变量.fbaa9166-cf33-446e-840c-6a626fb7148a", new Date().Format("yyyy-MM-dd hh:mm:ss")); //(当前时间)
        // 替代结构表达式
        //code = code.replaceAll("资源字段.", "");
        //code = code.replaceAll("组件资源.", "");
        //code = code.replaceAll("资源变量.", "");
        //code = code.replaceAll("资源试图列.", "");
        //code = code.replaceAll(`组件资源.字段.`, "");
        let data = this.#getInputsData();
        if (execScript.indexOf("resource_detail_id") !== -1) {
            const detailData = this.component.GetCurrentData();
            data = { ...data, resource_detail_id: detailData["resource_detail_id"] };
        }
        for (let i in data) {
            if (code.indexOf(i) !== -1) {
                code = code.replaceAll("组件资源.资源字段." + i, data[i] ? data[i] : null);
                code = code.replaceAll("组件资源.资源变量." + i, data[i] ? data[i] : null);
                code = code.replaceAll("组件资源.资源视图列." + i, data[i] ? data[i] : null);
                code = code.replaceAll("组件资源.字段." + i, data[i] ? data[i] : null);
            }
        }
        return code;
    }

    /**
     * 任意属性变动填充
     * @param {*} eleOrId 
     */
    SetAnyAttributeChangeValue(eleOrId) {
        let targetId = typeof eleOrId === "string" ? eleOrId : eleOrId.dataset.id;
        this.#immediately === true && this.#updateInputData(targetId);
        if (!this.execScript["任意属性变动时"]) return;
        this.execScript["任意属性变动时"].forEach(({ id, execScript }) => {
            if (id !== targetId) {
                let execValue = this.#executeScript(id, execScript);
                this.#updateInputData(id, execValue, this.#immediately);
            }
        })
    }

    /**
     * 关联属性变动填充
     * @param {*} eleOrId 
     */
    SetAssociatedAttributeValue(eleOrId) {
        let targetId = typeof eleOrId === "string" ? eleOrId : eleOrId.dataset.id;
        this.#immediately === true && this.#updateInputData(targetId);
        if (!this.execScript["关联属性变动时"]) return;
        this.execScript["关联属性变动时"].forEach(({ id, execScript }) => {
            let curId = targetId.replace(/([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})/gi, (match) => {
                return match.replace(/-/g, '_');
            });
            if (execScript.indexOf(curId) !== -1) {
                let execValue = this.#executeScript(id, execScript);
                this.#updateInputData(id, execValue, this.#immediately);
                if (targetId !== id) {
                    this.SetAssociatedAttributeValue(id)
                }
            }
        })
    }

    /**
     * 设置只读属性
     * @param {*} eleOrId 
     */
    SetReadonly(eleOrId) {
        let targetId = typeof eleOrId === "string" ? eleOrId : eleOrId.dataset.id;
        this.#immediately === true && this.#updateInputData(targetId);
        if (!this.execScript["只读表达式"]) return;
        this.execScript["只读表达式"].forEach(({ id, execScript }) => {
            let curId = targetId.replace(/([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})/gi, (match) => {
                return match.replace(/-/g, '_');
            });
            if (execScript.indexOf(curId) !== -1) {
                let execValue = this.#executeScript(id, execScript);
                let { ele, column } = this.#getDomInfoById(id);
                if (execValue === true) {
                    ele.attr("disabled", true);
                } else {
                    ele.removeAttr("disabled");
                    if (column.data_use_type_id == publicConstVar.数据类型.视图选项 || column.data_use_type_id == publicConstVar.数据类型.明细简单选项) {
                        ele[0].classObj.ReGetSelectOptionData();
                    }
                }
                if (targetId !== id) {
                    this.SetReadonly(id);
                }
            }
        })
        OptionBuffer.RequestOptionBuffer();//从缓存中添加选项数据
    }

    /**
     * 设置选项过滤
     * @param {any} eleOrId
     * @returns
     */
    SetOptionFilter(eleOrId, isClear = true) {
        let targetId = typeof eleOrId === "string" ? eleOrId : eleOrId.dataset.id;
        this.#immediately === true && this.#updateInputData(targetId);
        if (!this.execScript["选项过滤表达式"]) return;
        let paras = [];
        this.execScript["选项过滤表达式"].forEach(({ id, execScript }) => {
            if (execScript.indexOf(targetId) !== -1) {
                let { column, ele } = this.#getDomInfoById(id);
                let curValue = this.#getInputData(id); // 当前列值
                let curText = this.#getInputData(id + "_Name"); // 当前列文本值
                const isRead = Boolean(ele[0].getAttribute("disabled") || ele[0].getAttribute("readonly")); // 当前列是否只读或者禁用
                // 如果当前列只读，并且值为null，则不进行联动。减少没必要网络请求
                if (isRead && (curValue === null || (curText !== null && curText !== "" && curText !== undefined))) return;
                let execValue = this.#executeOptionFilterScript(execScript);
                let para = {
                    "columnId": column.column_id,
                    "OpView_Id": column.OpView_Id,
                    "OpView_Data_Source": column.OpView_Data_Source,
                    "newOption": true,
                    "Filter": execValue,
                    "OwnId": id
                };
                if (column.CirlceSourceProp && !column.OpView_Data_Source) {
                    para.OpView_Data_Source = this.#getInputData(column.CirlceSourceProp);
                }
                paras.push(para);
                if (isClear === true) {
                    this.#inputData[id] = "";
                    this.#inputData[id + "_Name"] = "";
                    ele[0].value = ""
                }
                this.SetOptionFilter(id, isClear);
            }
        });
        if (paras.length === 0) return;
        paras = CacheRequest.getUniqueListBy(paras, "columnId");
        let allData = CacheRequest.requestOption(paras);
        paras.forEach(para => {
            let data = allData[para.columnId];
            let id = para.OwnId;
            let { ele } = this.#getDomInfoById(id);
            ele[0].option_value(data);
        })
    }

    /**
     * 设置关联列和关联关系表达式
     * @param {any} eleOrId
     * @param {any} isClear
     * @param {any} isNext // 是否处理下一个关联关系(如果为true则需要清除下一个属性)
     * @returns
     */
    SetColumnRelation = function (eleOrId, isClear = true, isNext = false) {
        let targetId = typeof eleOrId === "string" ? eleOrId : eleOrId.dataset.id;
        this.#immediately === true && this.#updateInputData(targetId);
        let { column: targetColumn } = this.#getDomInfoById(targetId);
        let columnId = targetColumn.column_id;
        if (!this.execScript["关联列和关联关系表达式"]) return;
        let relationInfos = this.execScript["关联列和关联关系表达式"][columnId];
        if (!relationInfos) return;
        let paras = [];
        let col_own_Index = {};
        relationInfos.forEach((relationInfo) => {
            let { id, relationId } = relationInfo;
            let { column, ele } = this.#getDomInfoById(id);
            let curValue = this.#getInputData(id); // 当前列值
            let curText = this.#getInputData(id + "_Name"); // 当前列文本值
            const isRead = Boolean(ele[0].getAttribute("disabled") || ele[0].getAttribute("readonly")); // 当前列是否只读或者禁用
            // 如果当前列只读，并且值为null，则不进行联动。减少没必要网络请求
            if (isRead && (curValue === null || (curText !== null && curText !== "" && curText !== undefined))) return;
            let relDetailId = this.#getInputData(targetId);
            let matching = [];
            if (column.data_use_type_id === publicConstVar.数据类型.明细简单选项) {
                matching.push({
                    "relId": publicConstVar.其他.明细依赖资源,
                    "compare": "=",
                    "val": column.resource_id
                })
            }
            if (relDetailId) {
                matching.push({
                    "relId": column.relation_resource_rel,
                    "compare": "=",
                    "val": relDetailId
                });
                const para = {
                    "columnId": column.column_id,
                    "OpView_Id": column.OpView_Id,
                    "OpView_Data_Source": column.OpView_Data_Source,
                    "newOption": true,
                    matching,
                    "Filter": null,
                    "ownId": id, // 不会带入查询，只是用于我找元素方便
                }
                if (column.CirlceSourceProp && !column.OpView_Data_Source) {
                    para.OpView_Data_Source = this.#getInputData(column.CirlceSourceProp);
                }
                paras.push(para);
            }
            col_own_Index[column.column_id] = id;
            if (isClear === true) {
                this.#inputData[id] = "";
                this.#inputData[id + "_Name"] = "";
                ele[0].value = ""
                ele[0].option_value([]);
            }
            this.SetColumnRelation(id, isClear, true); // 递归调用，处理下一个关联关系)
        });
        if (paras.length > 0) {
            paras = CacheRequest.getUniqueListBy(paras, "columnId");
            let allData = CacheRequest.requestOption(paras);
            for (let columnId in allData) {
                let id = col_own_Index[columnId];
                let { ele } = this.#getDomInfoById(id);
                let data = allData[columnId];
                ele[0].option_value(data);
            }
        }
    }

    /**
     * 恢复默认值
     * @param {*} eleOrId 
     */
    RestoreDefaultValues = function (eleOrId = null) {
        if (!this.execScript["数据新增时"]) return;
        this.execScript["数据新增时"].forEach(({ id, execScript }) => {
            if (eleOrId !== null) {
                let targetId = typeof eleOrId === "string" ? eleOrId : eleOrId.dataset.id;
                if (targetId !== id) return;
            }
            let execValue = this.#executeScript(id, execScript);
            let oldValue = this.#getInputData(id);
            if (execValue === oldValue) return;
            this.#updateInputData(id, execValue, this.#immediately)
        })
    }

    /**
     * 执行流程中变化的数据
     * @returns 
     */
    #execChangedData() {
        if (this.#immediately === true) return;
        this.#changedData.forEach((id) => {
            let { ele, column } = this.#getDomInfoById(id);
            let newValue = this.#getInputData(id);
            let oldVal = ele[0].value;
            if (oldVal === newValue) return;
            if ((column.data_use_type_id == publicConstVar.数据类型.视图选项 || column.data_use_type_id == publicConstVar.数据类型.明细简单选项) && this.#inputData[id + "_Name"]) {
                ele[0].text = this.#inputData[id + "_Name"];
            }
            ele[0].value = newValue;
            if (ele[0].tagName === "TEXTAREA") {
                ele.html(newValue);
            }
        })
    }
}

export { ReletionLinkChange };