class SystemEnv {
    static Extend() {debugger
        /**
         * HRS环境
         */
        window.HrsEnv = {
            PackagePath:"",
            Package:false,
            Release: false,
            ReleaseWay:1,//0-html or 1-services
            UseSideBar: false,//是否使用侧边栏
        }

        //获取环境脚本
        HrsEnv.GetEnvScript = function (src){
            if (HrsEnv.Package == true) {
                return HrsEnv.PackagePath;
            }
            else {
                return src;
            }
        }

        HrsEnv.zlPost = function (url, postData) {
            return null;
        }

        HrsEnv.zlGet = function (url, option) {
            return null;
        }

        /**
        * 屏蔽网页默认右键
        * @param {any} e
        * @returns
        */
        document.oncontextmenu = function (e) {
            window.event.returnValue = false;
            return false;
        };


        if (window.ViewBag) {
            if (ViewBag.IsRelease) {
                window.HrsEnv.Release = true;
                if (!location.search?.toLocaleLowerCase().includes("token") && ViewBag.EnableSSOAuth === false) {
                    HrsSecurity.SetSecurity("", {
                        staff_id: '',
                        staff_name: '',
                        account: '',
                    })
                }
            }
            else {
                window.HrsEnv.Release = false;
            }

            window.HrsEnv.ReleaseWay = ViewBag.ReleaseWay;

            webapi.circleType = ViewBag.circleType;
            webapi.udsCode = ViewBag.udsCode;
            webapi.sysId = ViewBag.sysId;
            // webapi.sysList = @Html.Raw(ViewBag.sysList);
            //就是第一段url，比如：qm
            webapi.sysName = ViewBag.sysName;
            webapi.udsCodeId = ViewBag.udsCodeId;
            //是否开发形态的圈
            webapi.isDevelop = ViewBag.isDevelop;
            //组织圈
            webapi.orgUdsCode = ViewBag.orgUdsCode;
            //系统圈
            webapi.sysUdsCode = ViewBag.sysUdsCode;
            //主题
            webapi.theme = ViewBag.theme;
            //目录树是否层级加载
            window.isLevelLoad = ViewBag.isLevelLoad;
            if (webapi.theme) {
                localStorage.setItem("theme", webapi.theme);
            }

            webapi.sysSwitchUds = getQueryVariable("udscode") ?? "";
            webapi.fileSaveType = ViewBag.fileSaveType;
            //NodeJS服务地址
            webapi.NodeJSServer = ViewBag.NodeJSServer;
            var authInfo = ViewBag.UserInfoAndToken;
            if (authInfo) {
                authInfo = JSON.parse(authInfo);
                let userInfo = authInfo.UserInfo;
                userInfo.sys_list = [];
                HrsSecurity.SetSecurity(authInfo.Token, userInfo);
            }

            if (ViewBag.CircleInfo) {
                window.CircleInfo = JSON.parse(ViewBag.CircleInfo);
            }
        }
    }

    static {
        SystemEnv.Extend();
    }

}