import { Startup } from "/runtime/utils/programhelper.js?v=[import-ver]"

export class OnlineUsersPage extends Startup {
    static _instance;

    static {
        if (!OnlineUsersPage._instance) {
            OnlineUsersPage._instance = new OnlineUsersPage();
        }

        OnlineUsersPage._instance.Start();
    }

    Start() {
        super.Start();


        let onlineTableInstance = null;

        // 初始化
        Init();

        function Init() {
            initOnlineTable();
            initResetVerEvent();
        }

        function initResetVerEvent() {
            const resetVerEle = document.querySelector(".resetVer");
            resetVerEle.addEventListener("click", () => {
                const ret = resetVer();
                if (ret.Success) {
                    zlHint.ShowHint("版本号重置成功");
                } else {
                    zlHint.ShowHint("版本号重置失败：" + ret.Msg);
                }
            })
        }


        function initOnlineTable() {
            const data = getOnlineData();

            var userSpan = document.getElementById("userCount");
            userSpan.innerText = data.length;

            const option = {
                dataSource: data,
                keyExpr: '',
                height: "100%",
                showBorders: false,
                noDataText: "",
                searchPanel: {
                    visible: true
                },
                columns: getOnlineTableColumn()
            }
            onlineTableInstance = $('.onlineTable').dxDataGrid(option).dxDataGrid('instance');
        }

        function getOnlineTableColumn() {
            return [
                {
                    dataField: "Ip",
                    caption: "IP地址",
                    alignment: "left" // 设置列对齐方式[1](@ref)
                },
                {
                    dataField: "UserId",
                    caption: "用户ID",
                    visible: false // 默认隐藏用户ID列
                },
                {
                    dataField: "UserName",
                    caption: "用户姓名",
                },
                {
                    dataField: "Account",
                    caption: "账号",
                },
                {
                    dataField: "LoginTime",
                    caption: "首次时间",
                    dataType: "datetime", // 指定数据类型为日期时间[1](@ref)
                    format: "yyyy-MM-dd HH:mm:ss" // 设置日期时间格式
                },
                {
                    dataField: "LastTime",
                    caption: "最近时间",
                    dataType: "datetime", // 指定数据类型为日期时间[1](@ref)
                    format: "yyyy-MM-dd HH:mm:ss" // 设置日期时间格式
                }
            ]
        }

        function getOnlineData() {
            const ret = hrsGet("/api/sm/OnlineUserDetails");
            return ret.Data;
        }

        /**
         * 重置版本号
         */
        function resetVer() {
            const ret = hrsGet("/api/sm/ResetVer");
            return ret;
        }

        /**
         * 获取用户列表
         * @returns
         */
        function getClinetState() {
            const ret = hrsGet("/api/sm/GetClientState");
            return ret.Data;
        }   
    }
}

