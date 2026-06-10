
const pageTimeParKey = "ab71cc8f-a3fb-4c3c-bf3e-1cb0a6cb8d42";
export class HrsSecurity {
    static GetTokenKey() {
        let strUser = localStorage.getItem("UserLoginInfo");
        let strSessionUser = sessionStorage.getItem("UserLoginInfo");
        
        if (!strSessionUser) {
            return localStorage.getItem("Token");
        }

        const sessionUser = JSON.parse(strSessionUser);

        if (strUser) {
            const user = JSON.parse(strUser);
            if (user.staff_id != sessionUser?.staff_id) {
                return sessionStorage.getItem("Token");
            }
            else {
                return localStorage.getItem("Token");
            }
        }
        else {
            return "";
        }

        //let t = sessionStorage.getItem("Token");
        //if (!t) {
        //    t = localStorage.getItem("Token");
        //    sessionStorage.setItem("Token", t);
        //}

        //return t;
    }

    static GetUserInfo() {
        let u = sessionStorage.getItem("UserLoginInfo");
        if (!u) {
            u = localStorage.getItem("UserLoginInfo");
            if (u) sessionStorage.setItem("UserLoginInfo", u);
        }

        return u;
    }

    static _user;
    static User() {
        try {
            if (!this._user) {
                this._user = JSON.parse(HrsSecurity.GetUserInfo());
            }
            return this._user;
        }
        catch (err) {
            console.error("用户获取异常", err);
            return null;
        }
    }

    static SetSecurity(tk, userInfo) {
        this._user = userInfo;

        sessionStorage.setItem("UserLoginInfo", JSON.stringify(userInfo));
        sessionStorage.setItem("Token", tk);

        localStorage.setItem("UserLoginInfo", JSON.stringify(userInfo));
        localStorage.setItem("Token", tk);
    }

    static Clear() {
        delete sessionStorage.UserLoginInfo;
        delete localStorage.UserLoginInfo;

        delete sessionStorage.Token;
        delete localStorage.Token;

        window.isRelogin = false;
        window.pageLoaded = false;

        this._user = null;
    }

    static {
        window.HrsSecurity = HrsSecurity;
    }
}
export class HrsApiHelper {
    static XHR = new Map();

    static Extend() {
        const urlObj = new URL(location.href);
        if (urlObj) {
            let token = urlObj.searchParams.get('token');
            if (!token) token = urlObj.searchParams.get('Token');

            if (token) {
                HrsSecurity.SetSecurity(token, {
                    staff_id: '',
                    staff_name: '',
                    account: '',
                })
            }
        }

        function CalcUdsCode({
            type, url, postData, option
        }) {
            //不计算udsCode
            if (option?.noCalcUdsCode) {
                return (option?.udsCode) ? option?.udsCode : (webapi.udsCode ?? "");
            }
            const udsCode = webapi.calcUdsCode({
                curUdsCode: option?.udsCode
            });
            // 数据来源表示，0||undefined-默认，1-切圈，2-切数据源
            let sign = webapi.dataSourceSign;
            if (sign === 2) {
                return JSON.stringify({
                    "UdsCode": webapi.udsCode,
                    "DataUdsCode": webapi.sysSwitchUds ?? webapi.udsCode
                });
            } else {
                return JSON.stringify({
                    "UdsCode": udsCode,
                    "DataUdsCode": ""
                });
            }

            //暂时不解析请求的方式,采样局部的方式 useUdsCode
            //const urlObj = new URL(location.origin + url.toLowerCase());
            ////通用查询
            //if (urlObj.pathname.endsWith("getresourcedetailrelbyrestypeidandviewid")) {
            //    const params = JSON.parse(postData);
            //    const udsCode = webapi.calcUdsCode({
            //        resTypeId: params.resTypeId,
            //        curUdsCode: option?.udsCode
            //    });
            //    return udsCode;
            //}
            ////查询视图
            //else if (urlObj.pathname.endsWith("getresourceviewdataforsetup")) {
            //    const viewId = urlObj.searchParams.get("resviewid");
            //    const udsCode = webapi.calcUdsCode({
            //        viewId: viewId,
            //        curUdsCode: option?.udsCode
            //    });
            //    return udsCode;
            //}
            ////批量保存
            //else if (urlObj.pathname.endsWith("saveresourcedetails")) {
            //    const params = JSON.parse(postData);
            //    const udsCode = webapi.calcUdsCode({
            //        resTypeId: params.resource_type_id,
            //        curUdsCode: option?.udsCode
            //    });
            //    return udsCode;
            //}
            ////通用保存
            //else if (urlObj.pathname.endsWith("saveresourcedetail")) {
            //    const params = JSON.parse(postData);
            //    const udsCode = webapi.calcUdsCode({
            //        resTypeId: params.resource_type_id,
            //        curUdsCode: option?.udsCode
            //    });
            //    return udsCode;
            //}
            //else {
            //    const udsCode = webapi.calcUdsCode({
            //        curUdsCode: option?.udsCode
            //    });
            //    return udsCode;
            //}
        }

        /**
         * api请求头配置
         * @param {any} xhr
         * @param {any} token
         */
        function apiHeaderConfig(xhr, token) {
            if (token) {
                xhr.setRequestHeader("Authorization", 'Bearer ' + token);
            }
            try {
                //新增请求头信息-用于签到认证
                let UserLoginInfo = sessionStorage.getItem("UserLoginInfo");
                if (UserLoginInfo != null) {
                    UserLoginInfo = JSON.parse(UserLoginInfo);
                    xhr.setRequestHeader("dept_id", UserLoginInfo?.dept_id == undefined ? "" : UserLoginInfo.dept_id);
                    xhr.setRequestHeader("staff_id", UserLoginInfo?.staff_id == undefined ? "" : UserLoginInfo.staff_id);
                    xhr.setRequestHeader("area_id", UserLoginInfo?.area_id == undefined ? "" : UserLoginInfo.area_id);
                }
            } catch (e) {
                console.log("新增请求头信息-用于签到认证失败！");
            }
        }

        function Relogin() {
            try {
                if (window.top.isRelogin == true) return;
                window.top.isRelogin = true;
            }
            catch {
                if (window.isRelogin == true) return;
                window.isRelogin = true;
            }

            if (!window.pageLoaded) {
                window.location.href = "/user/ssologin?unauthorized=1";
                return true;
            }

            window.alert("用户认证已过期，请在新窗口重新登录！");

            const features = `
                                width=800,
                                height=600,
                                left=0,
                                top=0,
                                menubar=no,    
                                toolbar=no,    
                                location=no,    
                                resizable=yes, 
                                scrollbars=yes 
                              `.replace(/\s+/g, '');

            const loginWindow = window.top.open("/user/ssologin?unauthorized=1&autoclose=1", "_blank", features);
            if (loginWindow) loginWindow.focus();

            setTimeout(() => {
                window.isRelogin = false;
            }, 1000 * 60);

            return false;
        }

        /**
         * api请求错误处理
         * @param {any} xhr
         * @param {any} ret
         * @param {any} err
         */
        function apiError(xhr, ret, err) {
            ret.Success = false;
            ret.Code = xhr.status;

            if (xhr.status == 401) {
                sessionStorage.setItem("lastUrl", window.top.location.href);
                //window.top.location.href = "/user/ssologin?unauthorized=1";
                Relogin();
                //throw new Error("登录授权已过期！");
            }
            if (xhr.responseJSON == undefined || xhr.responseJSON == "" || xhr.responseJSON == null) {
                if (xhr.responseText == undefined || xhr.responseText == "" || xhr.responseText == null) {
                    ret.Msg = err ?? "出现未知异常！";
                    ret.Data = null;
                }
                else {
                    let responseResult = JSON.parse(xhr.responseText);

                    ret.Data = responseResult.responseJSON?.Data;
                    ret.Msg = `${err}, ${responseResult.responseJSON?.Msg}`;
                }
            }
            else {
                ret.Data = xhr.responseJSON?.Data;
                ret.Msg = `${err}, ${xhr.responseJSON?.Msg}`;
            }

            if (xhr.status === 401 && (!ret.Msg || ret.Msg === "Unauthorized")) {
                ret.Msg = "登录授权已过期！";
            }

        }

        function configHeaders(option) {
            if (!option) return;

            if (HrsApp.PageUrlPar["time"]) {
                if (!option.headers) option.headers = {};

                option.headers[pageTimeParKey] = HrsApp.PageUrlPar["time"];
            }

            if (HrsApp.UserInfo) {
                if (!option.headers) option.headers = {};

                option.headers["bindmain"] = HrsApp.UserInfo.bindmain ?? false;
            }
        }

        /// <summary>
        /// ajax调用--post方法
        ///<param name="url">调用地址，不包含ip及端口</param>
        ///<param name="postData">请求参数</param>
        ///<param name="rooturl">可选参数，服务器地址</param>
        ///<return>返回对象：{isOk: true,stateCode:"",data: "",msg: ""}</return>
        ///isOk:true||false
        ///stateCode:状态码
        ///data:服务器返回的数据
        ///msg：错误消息
        /// </summary>
        function zlPost(url, postData, rooturl, option) {
            if (window.HrsEnv?.Release) {
                let ret = window.HrsEnv.zlPost(url, postData);
                if (ret) return ret;
            }

            var result = {
                Success: false,
                Code: "",
                Data: undefined,
                Msg: "",
            }
            var token = HrsSecurity.GetTokenKey();

            var ipPath = localStorage.getItem(rooturl);
            if (ipPath == null || ipPath == undefined || ipPath == "") {
                ipPath = rooturl ?? "";
            }

            let timeout = option?.timeout;// ?? 0;
            //超时时间设置
            if (timeout == undefined || timeout == null || timeout == "" || timeout == "null") timeout = $.ajaxSettings.timeout ?? 0;
            // 以下两个配置为了上传文件时配置
            var contentType = option?.contentType ?? "application/json";
            var processData = option?.processData ?? true;

            if (!option) option = {};
            configHeaders(option);

            $.ajax({
                url: ipPath + url,
                type: "post",
                async: false,
                timeout: timeout,
                data: postData,
                processData,
                contentType,
                headers: {
                    "uds_code": CalcUdsCode({
                        type: 'post',
                        url: url,
                        postData: postData,
                        option: option
                    }),
                    ...option?.headers
                },
                beforeSend: (xhr) => {
                    apiHeaderConfig(xhr, token);
                },
                success: function (res, status, xhr) {
                    if (!res.Success && res.Msg == "未经授权的客户端访问，请重新登录确认！") {
                        sessionStorage.setItem("lastUrl", window.top.location.href);
                        //window.top.location.href = "/user/ssologin?unauthorized=1";

                        apiError(xhr, result, new Error("登录授权已过期！"));
                    }
                    else {
                        result = res;
                        if (option?.success) option.success(res, status, xhr);
                    }
                },
                error: function (xhr, status, error) {
                    apiError(xhr, result, error);

                    if (option?.error) option.error(result, status, xhr);

                    let errMsg = error;
                    if (xhr.responseJSON) {
                        errMsg = errMsg + ":" + xhr.responseJSON?.Msg ?? "";
                    }

                    //JSON.parse(postData) 输出基本的错误信息
                    zlHint.Error("POST服务请求错误", url, 'status:' + xhr.status, new Error(errMsg));
                },
            });

            return result;
        }

        function asyncHrsPost(url, postData, rooturl, option) {
            return new Promise((resolve, reject) => {
                var result = {
                    Success: false,
                    Code: "",
                    Data: undefined,
                    Msg: "",
                }
                var token = HrsSecurity.GetTokenKey();

                var ipPath = localStorage.getItem(rooturl);
                if (ipPath == null || ipPath == undefined || ipPath == "") {
                    ipPath = rooturl ?? "";
                }

                //超时时间设置
                let timeout = option?.timeout;// ?? 0;
                if (timeout == undefined || timeout == null || timeout == "" || timeout == "null") timeout = $.ajaxSettings.timeout ?? 0;

                const xhrId = uuid();

                if (!option) option = {};
                configHeaders(option);
                
                const curXhr = $.ajax({
                    url: ipPath + url,
                    type: "post",
                    async: true,
                    timeout: timeout,
                    data: postData,
                    headers: {
                        "uds_code": CalcUdsCode({
                            type: 'post',
                            url: url,
                            postData: postData,
                            option: option
                        }),
                        ...option?.headers
                    },
                    beforeSend: (xhr) => {
                        apiHeaderConfig(xhr, token);
                    },
                    contentType: "application/json",
                    success: function (res, status, xhr) {
                        if (!res.Success && res.Msg == "未经授权的客户端访问，请重新登录确认！") {
                            sessionStorage.setItem("lastUrl", window.top.location.href);
                            //window.top.location.href = "/user/ssologin?unauthorized=1";
                            apiError(xhr, result, new Error("登录授权已过期！"));
                            resolve(result);
                        }
                        else {
                            result = res;
                            if (option?.success) option.success(res, status, xhr);
                            resolve(result);
                        }
                    },
                    error: function (xhr, status, error) {
                        apiError(xhr, result, error);

                        if (option?.error) option.error(result, status, xhr);

                        let errMsg = error;
                        if (xhr.responseJSON) {
                            errMsg = errMsg + ":" + xhr.responseJSON?.Msg ?? "";
                        }

                        //JSON.parse(postData) 输出基本的错误信息
                        if (errMsg === "abort") {
                            zlHint.Waring("POST服务请求已被终止", url, 'status:' + xhr.status, new Error(errMsg));
                        }
                        else {
                            zlHint.Error("POST服务请求错误", url, 'status:' + xhr.status, new Error(errMsg));
                        }
                        resolve(result);
                    },
                    complete: function (xhr, status) {
                        try {                            
                            HrsApiHelper.XHR.delete(xhrId);
                        }
                        catch (error) {
                            console.error(error);
                        }
                    }
                });

                HrsApiHelper.XHR.set(xhrId, curXhr);
            });
        }

        function asyncPost(url, postData, stateCb, option) {
            var result = {
                Success: false,
                Code: "",
                Data: undefined,
                Msg: "",
            }
            var token = HrsSecurity.GetTokenKey();
            //超时时间设置
            let timeout = option?.timeout;// ?? 0;
            if (timeout == undefined || timeout == null || timeout == "" || timeout == "null") timeout = $.ajaxSettings.timeout ?? 0;

            if (!option) option = {};
            configHeaders(option);

            $.ajax({
                url: url,
                type: "post",
                async: true,
                timeout: timeout,
                data: postData,
                headers: {
                    "uds_code": CalcUdsCode({
                        type: 'post',
                        url: url,
                        postData: postData,
                        option: option
                    }),
                    ...option?.headers
                },
                beforeSend: (xhr) => {
                    apiHeaderConfig(xhr, token);
                },
                contentType: "application/json",
                success: function (res, status, xhr) {
                    result = res;
                    if (stateCb) {
                        stateCb({
                            res: res,
                            status: status,
                            xhr: xhr,
                        })
                    }
                },
                error: function (xhr, status, error) {
                    if (stateCb) {
                        stateCb({
                            res: {
                                Success: false,
                                Msg: error
                            }
                        })
                    }
                },
            });

            return result;
        }

        window.asyncHrsPost = asyncHrsPost;
        window.asyncPost = asyncPost;
        window.zlPost = zlPost;
        window.hrsPost = zlPost;



        /// <summary>
        /// ajax调用--GET方法
        ///<param name="url">调用地址，不包含ip及端口</param>
        ///<param name="rooturl">可选参数，服务器地址</param>
        ///<return>返回对象：{isOk: true,stateCode:"",data: "",msg: ""}</return>
        ///isOk:true||false
        ///stateCode:状态码
        ///data:服务器返回的数据
        ///msg：错误消息
        /// </summary>
        function zlGet(url, rooturl, option) {
            var result = {
                Success: false,
                Code: "",
                Data: undefined,
                Msg: "",
            }

            var ipPath = localStorage.getItem(rooturl);
            if (ipPath == null || ipPath == undefined || ipPath == "") {
                ipPath = rooturl ?? "";
            }

            var token = HrsSecurity.GetTokenKey();
            //超时时间设置
            let timeout = option?.timeout;// ?? 0;
            if (timeout == undefined || timeout == null || timeout == "" || timeout == "null") timeout = $.ajaxSettings.timeout ?? 0;

            let asyncState = false;
            if (option?.async) asyncState = option.async;
            // 以下两个配置为了上传文件时配置
            var contentType = option?.contentType ?? "application/json";
            var processData = option?.processData ?? true;

            if (!option) option = {};
            configHeaders(option);

            $.ajax({
                url: ipPath + url,
                type: "get",
                async: asyncState,
                timeout: timeout,
                processData,
                contentType,
                headers: {
                    "uds_code": CalcUdsCode({
                        type: 'get',
                        url: url,
                        option: option
                    }),
                    ...option?.headers
                },
                beforeSend: (xhr) => {
                    apiHeaderConfig(xhr, token);
                },
                success: function (res, status, xhr) {
                    if (!res.Success && res.Msg == "未经授权的客户端访问，请重新登录确认！") {
                        sessionStorage.setItem("lastUrl", window.top.location.href);
                        //window.top.location.href = "/user/ssologin?unauthorized=1";
                        apiError(xhr, result, new Error("登录授权已过期！"));
                    }
                    else {
                        result = res;
                        if (option?.success) option.success(res, status, xhr);
                    }
                },
                error: function (xhr, status, error) {
                    apiError(xhr, result, error);

                    if (option?.error) option.error(result, status, xhr);

                    let errMsg = error;
                    if (xhr.responseJSON) {
                        errMsg = errMsg + ":" + xhr.responseJSON?.Msg ?? "";
                    }

                    zlHint.Error("GET服务请求错误", url, 'status:' + xhr.status, new Error(errMsg));
                },
            });
            return result;
        }

        function asyncHrsGet(url, rooturl, option) {
            return new Promise((resolve, reject) => {

                var result = {
                    Success: false,
                    Code: "",
                    Data: undefined,
                    Msg: "",
                }

                var ipPath = localStorage.getItem(rooturl);
                if (ipPath == null || ipPath == undefined || ipPath == "") {
                    ipPath = rooturl ?? "";
                }
                var token = HrsSecurity.GetTokenKey();
                //超时时间设置
                let timeout = option?.timeout;// ?? 0;
                if (timeout == undefined || timeout == null || timeout == "" || timeout == "null") timeout = $.ajaxSettings.timeout ?? 0;

                let cache = option?.cache ?? true;

                const xhrId = uuid();

                if (!option) option = {};
                configHeaders(option);

                const curXhr = $.ajax({
                    url: ipPath + url,
                    type: "get",
                    async: true,
                    timeout: timeout,
                    cache,
                    contentType: "application/json",
                    headers: {
                        "uds_code": CalcUdsCode({
                            type: 'get',
                            url: url,
                            option: option
                        }),
                        ...option?.headers
                    },
                    beforeSend: (xhr) => {
                        apiHeaderConfig(xhr, token);
                    },
                    success: function (res, status, xhr) {
                        if (!res.Success && res.Msg == "未经授权的客户端访问，请重新登录确认！") {
                            sessionStorage.setItem("lastUrl", window.top.location.href);
                            //window.top.location.href = "/user/ssologin?unauthorized=1";
                            apiError(xhr, result, new Error("登录授权已过期！"));
                            resolve(result);
                        }
                        else {
                            result = res;
                            if (option?.success) option.success(res, status, xhr);
                            resolve(res);
                        }
                    },
                    error: function (xhr, status, error) {
                        apiError(xhr, result, error);

                        if (option?.error) option.error(result, status, xhr);

                        let errMsg = error;
                        if (xhr.responseJSON) {
                            errMsg = errMsg + ":" + xhr.responseJSON?.Msg ?? "";
                        }

                        if (errMsg === "abort") {
                            zlHint.Waring("GET服务请求已被终止", url, 'status:' + xhr.status, new Error(errMsg));
                        }
                        else {
                            zlHint.Error("GET服务请求错误", url, 'status:' + xhr.status, new Error(errMsg));
                        }

                        resolve(result);
                    },
                    complete: function (xhr, status) {
                        try {
                            HrsApiHelper.XHR.delete(xhrId);
                        }
                        catch (error) {
                            console.error(error);
                        }
                    }
                });

                HrsApiHelper.XHR.set(xhrId, curXhr);
            });
        }

        window.zlGet = zlGet;
        window.hrsGet = zlGet;
        window.asyncHrsGet = asyncHrsGet;

        window.AbortXHR = () => {
            if (HrsApiHelper.XHR.size > 0) console.warn("abort xhr count:" + HrsApiHelper.XHR.size);

            HrsApiHelper.XHR.forEach(xhr => {
                xhr.abort();
            });
        };
    }

    static {
        window.isRelogin = false;
        setTimeout(function () {
            window.pageLoaded = true;
        }, 10000);

        HrsApiHelper.Extend();
    }
}