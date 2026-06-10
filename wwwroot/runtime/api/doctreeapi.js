import { Cache } from "/runtime/utils/datacache.js?v=[import-ver]";

class DocApi {

    static DirResTypeId;
    static DirViewId;
    static DirParentId
    static DirDisplayNameId;
    static DirDocListId;

    //关系表左侧属性ID
    static LeftRefId;

    static DocDisplayNameId;
    static DocListId;
    static DocResTypeId;
    static DocViewId;

    /**
     * 保存目录
     * @param {any} name
     * @param {any} topId
     * @param {any} docList
     * @returns
     */
    static SaveDocCatalogue(name, topId, docList) {
        let para = {
            "save_sign": 0,
            "resource_view_id": this.DirViewId,
            "resource_type_id": this.DirResTypeId,
            "resource_detail_id": uuid(),
            "source": "资源类型"
        };
        //目录名称
        para[this.DirDisplayNameId] = name;
        //目录所属文档库
        para[this.DirDocListId] = docList;

        let ret = hrsPost("/api/FormalResourceDetail/SaveResourceDetail", JSON.stringify(para), "");
        if (!ret.Success) {
            layer.msg("保存失败");
            return false;
        }
        //关系参数
        let p = {
            "save_sign": 0,
            "resource_view_id": "b9d8ee2d-7726-4c68-9d4a-c4962d016b67",
            "resource_type_id": "e4345b91-a6d1-47ed-bd63-9c5948590e0d",
            "resource_detail_id": uuid(),
            "source": "资源类型"
        }
        //本身节点
        p[this.LeftRefId] = para.resource_detail_id;
        //目录上级ID
        p[this.DirParentId] = topId;
        //保存关系
        hrsPost("/api/FormalResourceDetail/SaveResourceDetail", JSON.stringify(p), "");
        //目录上级ID
        para[this.DirParentId] = topId;
        return para;
    }

    /**
     * 删除目录
     * @param {any} row
     * @returns
     */
    static DeleteDocCatalogue(row) {
        let para = { "save_sign": 2, "resource_detail_id": row.resource_detail_id };
        if (Array.isArray(row.files) && row.files.length > 0) {
            para.files = [];
            para.files.push(...row.files.map(item => {
                item.SaveSign = 2;
                return item;
            }));
        }

        let ret = hrsPost("/api/FormalResourceDetail/SaveResourceDetail", JSON.stringify(para), "");
        if (!ret.Success) {
            layer.msg("删除失败");
            return false;
        }
        return [ret.Data];

    }

    /**
     * 修改名称（目录文件通用）
     * @param {any} para
     */
    static UpdateName(para) {
        let files = para.files;
        if (Array.isArray(files) && files.length > 0) {
            files[0].SaveSign = 1;
        }
        para.save_sign = 1;
        let ret = hrsPost("/api/FormalResourceDetail/SaveResourceDetail", JSON.stringify(para), "");
        if (!ret.Success) {
            layer.msg("修改名称失败");
            return false;
        }
        return true;
    }

    /**
     * 新增文档
     * @param {any} fileName
     * @param {any} docListId
     * @param {any} param2
     * @returns
     */
    static InsertDocument(fileName, docListId, {
        fileId, file_type_id, file_path, storage_location_id
    }) {
        let resource_detail_id = uuid()
        let para = {
            "save_sign": 0,
            "resource_view_id": this.DocViewId,//视图ID
            "resource_type_id": this.DocResTypeId,//资源类型
            "resource_detail_id": resource_detail_id,
            "source": "资源类型"
        };

        //文档名称
        para[this.DocDisplayNameId] = fileName;
        //文档所属目录
        para[this.DocListId] = docListId;
        //文件字段
        para.files = [{
            id: fileId,//文件ID
            file_type_id: file_type_id,//文件类型ID
            source_type: "记录",//文档来源类型
            source_data_id: resource_detail_id,//数据明细ID
            file_name: fileName,//文件标题
            file_path: file_path,//文件相对路径
            storage_location_id: storage_location_id,//存储位置ID
            SaveSign: 0
        }]

        let ret = hrsPost("/api/FormalResourceDetail/SaveResourceDetail", JSON.stringify(para), "");
        if (!ret.Success) {
            layer.msg("保存文件失败");
            return false;
        }
        return ret.Data;
    }



}

/**
 * 文档服务
 */
class FileApi {
    /**
     * 获取文档类型列表
     * @returns
     */
    static async GetDocTypeList() {
        let docCache = Cache.getCache("DocTypeList");
        if (docCache !== null) return docCache;
        let ret = await asyncHrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify({
            "resTypeId": "c4dea48e-0665-49f5-8017-45bfdc10e766",
            "viewId": "27484939-64bf-40f0-b8db-352deb6682fa",
            "row": 0,
            "source": "资源类型",
        }), "", {
            //udsCode: webapi.sysUdsCode,
        });
        let data = ret.Data === "" ? [] : ret.Data;
        Cache.setCache("DocTypeList", data);
        return data;
    }

    static GetDocTypeListSync() {
        let docCache = Cache.getCache("DocTypeList");
        if (docCache !== null) return docCache;
        let ret = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify({
            "resTypeId": "c4dea48e-0665-49f5-8017-45bfdc10e766",
            "viewId": "27484939-64bf-40f0-b8db-352deb6682fa",
            "row": 0,
            "source": "资源类型",
        }), "", {
            //udsCode: webapi.sysUdsCode,
        });
        let data = ret.Data === "" ? [] : ret.Data;
        Cache.setCache("DocTypeList", data);
        return data;
    }

    /**
     * 根据文档类型ID获取文档类型
     */
    static async GetDocTypeListByDocTypeId(id) {
        let allList = await FileApi.GetDocTypeList();
        return allList.find(a => a.resource_detail_id === id);
    }

    /**
     * 根据后缀获取文档类型
     * @param {any} suffix
     * @returns
     */
    static async GetDocTypeListBySuffix(suffix) {
        let allList = await FileApi.GetDocTypeList();
        return allList.find(a => suffix === (a["a6ab15c5-57b6-479b-b73a-2c774c2b90f2"]));
    }

    /**
     * 获取文档状态
     * @param {any} fileId
     * @returns
     */
    static GetState(fileId) {
        let ret = hrsGet("/API/OnlyOfficeProxy/GetState?fileId=" + fileId);
        return ret.Data;
    }

    /**
     * 清除文档状态
     * @param {any} fileId
     * @returns
     */
    static ClearState(fileId) {
        let ret = hrsGet("/API/OnlyOfficeProxy/ClearState?fileId=" + fileId);
        return ret.Data;
    }

    /**
     * 设置文档状态
     * @param {any} fileId
     * @returns
     */
    static SetState(fileId, storageTag) {
        let ret = hrsGet(`/API/OnlyOfficeProxy/SetState?fileId=${fileId}&storageTag=${storageTag}`);
        return ret.Data;
    }

    /**
     * 设置文档状态
     * @param {any} config
     * @returns
     */
    static GetOnlyOfficeToken(config) {
        let ret = hrsPost("/API/OnlyOfficeProxy/GetOnlyOfficeToken", JSON.stringify(config));
        return ret.Data;
    }

    /**
     * 添加文件
     * @param {any} file
     */
    static AddFile(file) {
        return new Promise((resolve, reject) => {
            var formData = new FormData();
            formData.append("file", file);

            let token = HrsSecurity.GetTokenKey();
            let result = {
                Success: false,
                Code: "",
                Data: undefined,
                Msg: "",
            }
            $.ajax({
                url: '/api/HrsFileServer/SaveFile',
                type: 'post',
                contentType: false,
                processData: false,
                data: formData,
                headers: {
                    "uds_code": webapi.sysSwitchUds ? webapi.sysSwitchUds : (webapi.udsCode ?? ""),
                },
                beforeSend: function (xhr) {
                    xhr.setRequestHeader("Authorization", "Bearer " + token);
                },
                success: function (ret) {
                    result = ret;

                    resolve(result)
                },
                error: function (err) {
                    result.Success = false;
                    result.Msg = err.statusText;

                    resolve(result);
                }
            })
        });
    }

    /**
     * 添加文件
     * @param {any} file
     */
    static AddFileStorageTag(file, storageTag, fileName) {
        return new Promise((resolve, reject) => {
            var formData = new FormData();
            formData.append("file", file);
            let token = HrsSecurity.GetTokenKey();
            let result = {
                Success: false,
                Code: "",
                Data: undefined,
                Msg: "",
            }
            $.ajax({
                url: `/api/HrsFileServer/SaveFile?storageTag=${storageTag}&fileName=${fileName}`,
                type: 'post',
                contentType: false,
                processData: false,
                data: formData,
                headers: {
                    "uds_code": webapi.sysSwitchUds ? webapi.sysSwitchUds : (webapi.udsCode ?? ""),
                },
                beforeSend: function (xhr) {
                    xhr.setRequestHeader("Authorization", "Bearer " + token);
                },
                success: function (ret) {
                    result = ret;

                    resolve(result)
                },
                error: function (err) {
                    result.Success = false;
                    result.Msg = err.statusText;

                    resolve(result);
                }
            })
        });
    }

    /**
     * 添加文件（同步方法）
     * @param {any} file
     */
    static AddFileSync(file) {
        var formData = new FormData();
        formData.append("file", file);
        let token = HrsSecurity.GetTokenKey();
        let result = {
            Success: false,
            Code: "",
            Data: undefined,
            Msg: "",
        }
        $.ajax({
            url: '/api/HrsFileServer/SaveFile',
            type: 'post',
            contentType: false,
            processData: false,
            data: formData,
            async: false,
            headers: {
                "uds_code": webapi.sysSwitchUds ? webapi.sysSwitchUds : (webapi.udsCode ?? ""),
            },
            beforeSend: function (xhr) {
                xhr.setRequestHeader("Authorization", "Bearer " + token);
            },
            success: function (ret) {
                result = ret;
            },
            error: function (err) {
            }
        })

        return result;
    }

    /**
     * 修改文件
     * @param {any} file
     * @param {any} storageTag
     */
    static UpdateFile(file, storageTag) {
        return new Promise((r) => {
            var formData = new FormData();
            formData.append("file", file);

            let token = HrsSecurity.GetTokenKey();
            let result = {
                Success: false,
                Code: "",
                Data: undefined,
                Msg: "",
            }
            $.ajax({
                url: '/api/HrsFileServer/SaveFile?storageTag=' + storageTag,
                type: 'post',
                contentType: false,
                processData: false,
                data: formData,
                headers: {
                    "uds_code": webapi.sysSwitchUds ? webapi.sysSwitchUds : (webapi.udsCode ?? ""),
                },
                beforeSend: function (xhr) {
                    xhr.setRequestHeader("Authorization", "Bearer " + token);
                },
                success: function (ret) {
                    result = ret;
                    r(result)
                },
                error: function (err) {
                    r(result);
                }
            })
        })
    }

    /**
     * 删除文件
     * @param {any} fileId
     * @param {any} storageTag
     * @returns
     */
    static DeleteFile(fileId, storageTag) {
        let ret = hrsGet(`/api/HrsFileServer/DeleteFile?fileId=${fileId}&storageTag=${storageTag}`);
        if(!ret.Success){
            zlHint.ShowError("删除文件错误", new Error(ret.Msg));
            return;
        }
        return ret.Data;
    }

    /**
     * 获取文件完整路径
     * @param {any} fileId
     * @param {any} storageTag
     * @returns
     */
    static GetFilePath(fileId, storageTag) {
        let ret = hrsGet(`/api/HrsFileServer/GetFile?fileId=${fileId}&storageTag=${storageTag}`);
        if(!ret.Success){
            zlHint.ShowError("获取文件完整路径错误", new Error(ret.Msg));
            return;
        }
        return ret.Data;
    }

    /**
     * 创建文件
     * @param {any} extType
     * @returns
     */
    static CreateFile(extType) {
        let ret = hrsGet(`/api/HrsFileServer/CreateFile?extType=` + extType);
        if(!ret.Success){
            zlHint.ShowError("创建文件错误", new Error(ret.Msg));
            return;
        }
        return ret.Data;
    }

    static CreateFileStorageTag(extType, storageTag, fileName) {
        let ret = hrsGet(`/api/HrsFileServer/CreateFile?extType=${extType}&storageTag=${storageTag}&fileName=${fileName}`);
        if (!ret.Success) {
            zlHint.ShowError("创建文件错误", new Error(ret.Msg));
            return;
        }
        return ret.Data;
    }

    /**
     * 创建html文件
     * @param {any} content
     * @returns
     */
    static CreateHtml(content) {
        let ret = hrsPost(`/api/HrsFileServer/CreateHtml`, JSON.stringify(content));
        if(!ret.Success){
            zlHint.ShowError("创建HTML文件错误", new Error(ret.Msg));
            return;
        }
        return ret.Data;
    }

    /**
     * 更新文件内容
     * @param {any} content
     * @returns
     */
    static UpdateFileContent(content) {
        let ret = hrsPost(`/api/HrsFileServer/UpdateFileContent`, JSON.stringify(content));
        if(!ret.Success){
            zlHint.ShowError("更新文件内容错误", new Error(ret.Msg));
            return;
        }
        return ret.Data;
    }

    /**
     * 获取文件内容
     */
    static GetFileContent(fileId, storageTag) {
        let ret = hrsGet(`/api/HrsFileServer/GetFileContent?fileId=${fileId}&storageTag=${storageTag}`);
        if(!ret.Success){
            zlHint.ShowError("获取文件内容错误", new Error(ret.Msg));
            return;
        }
        return ret.Data;
    }

    /**
     * 复制文件
     * @param {any} fileId
     * @param {any} storageTag
     * @returns 返回复制后产生的新的文件信息
     */
    static CopyFile(fileId, storageTag, targetFileId, targetStorageTag) {
        let ret = hrsGet(`/api/HrsFileServer/CopyFile?fileId=${fileId}&storageTag=${storageTag}&targetFileId=${targetFileId ? targetFileId : ""}&targetStorageTag=${targetStorageTag ? targetStorageTag : ""}`);
        if(!ret.Success){
            zlHint.ShowError("复制文件错误", new Error(ret.Msg));
            return;
        }
        return ret.Data;
    }
}

export { DocApi, FileApi };