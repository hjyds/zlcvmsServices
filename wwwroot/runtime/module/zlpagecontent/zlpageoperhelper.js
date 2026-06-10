
import { Expression } from "/runtime/utils/expression.js?v=[import-ver]";
import { ToolFactory } from "/runtime/utils/extendtools.js?v=[import-ver]";
import { OperationExec } from "/runtime/operation/operation.js?v=[import-ver]";
import { ThemeManage } from "/runtime/utils/theme.js?v=[import-ver]";

const iconColId = "a1f295b5-5bb1-40f1-9029-56d0fec73322";
const urlColId = "8086b7ab-0f14-4009-8018-5e89a3493364";
const opNameColId = "d23b91e6-b609-49ca-ade9-85871aaef3e5";
const opTypeColId = "56b65d56-8105-425c-9ec2-9b93893617e6";
const ownerPageColId = "0c82e733-486d-4ab8-ab19-2c074559c0a2";
const linkOperColId = "bc530b7f-4e3b-439d-be54-8bacdf6d6437";//关联操作ID
const delTagColId = "c104d2b0-1a02-4576-b8b6-02513f191b9d";
const actionPosColId = "0563c2c0-5174-4cc8-adcb-c0fc9c81199b";//动作位置列
const moveTypeColId = "752e4724-f69f-4203-a459-125a7a68cdc8";//滑动方向
const userAccountColId = "ceefd544-ea93-4d8e-8017-a2288f23e50c";

const fingerCountColId = "0a05bbdb-96ff-43bf-a2a5-758cbf566969"; // 指数
/**移动端右滑页面 */
export class CustomPageOperHelper {
    #page = null;
    constructor(page) {
        this.#page = page;
    }
    _isLoad = false;
    _data = null;

    Init(pageInfo) {
        this.InitOps();
        //if (this.#page._pageInfo.pageOperation) this.loadPageOp(this.#page._pageInfo.pageOperation)
    }

    InitOps() {
        //清空操作
        let commonly = document.getElementById("commonlyUsed");
        if (commonly) {
            let popUp = document.getElementById("popUp");
            let tool = document.getElementById("popUpTool");
            commonly.innerHTML = "";
            popUp.innerHTML = "";
            //加载系统操作
            this.#loadSysOp();
            //绑定账户配置
            this.#loadUserOper();
            //加载滑动操作
            this.#loadActionOpt();
            //绑定折叠功能
            tool.onclick = () => {
                // 切换显示/隐藏状态
                const isHidden = popUp.style.display === "none";
                popUp.style.display = isHidden ? "flex" : "none";
                if (isHidden) {
                    tool.classList.add('hrs-tool-active');
                } else {
                    tool.classList.remove('hrs-tool-active');
                }
            };
        }
    }

    #getPersonalOper() {
        const ret = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify({
            "resTypeId": "f2668b17-f510-402b-8d55-65fc6cce50c0",
            "viewId": "b9d9e446-02e1-461a-a114-d9a8908b08c0",
            "row": 0,
            "source": "资源类型",
            "matching": [
                {
                    "relId": userAccountColId,
                    "isOr": false,
                    "compare": "=",
                    "val": HrsApp.UserInfo.staff_name
                }
            ]
        }));

        if (!ret.Success) {
            return [];
        }

        return ret.Data.filter(item => {
            //如果没有关联操作id,则说明是系统或页面级操作
            
            if (!item[linkOperColId] && item[opTypeColId] != "个人") return false;
            if (item[delTagColId] == "True") return false;//如果添加了删除标记，则不返回当前数据
            if (!item[actionPosColId]) return false;//如果没有加载位置区域，则不返回数据

            if (item[opTypeColId] == "页面") {
                return item[ownerPageColId] == this.#page._pageInfo.id;
            }

            return true;
        });
    }

    #getSysAndPageOper() {
        const ret = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify({
            "resTypeId": "f2668b17-f510-402b-8d55-65fc6cce50c0",
            "viewId": "b9d9e446-02e1-461a-a114-d9a8908b08c0",
            "row": 0,
            "source": "资源类型",
            "isOr": true,
            "matching": [
                {
                    "relId": "56b65d56-8105-425c-9ec2-9b93893617e6",
                    "compare": "=",
                    "val": "页面"
                },
                {
                    "relId": "56b65d56-8105-425c-9ec2-9b93893617e6",
                    "compare": "=",
                    "val": "系统"
                }]
        }));
        if (!ret.Success) {
            return [];
        }

        //8086b7ab-0f14-4009-8018-5e89a3493364所属页面
        //bc530b7f-4e3b-439d-be54-8bacdf6d6437关联操作ID
        return ret.Data.filter(item => {
            //如果有关联操作id，则不返回数据
            if (item[linkOperColId]) return false;
            if (!item[actionPosColId]) return false;//如果没有加载位置区域，则不返回数据

            if (item[opTypeColId] == "页面") { 
                return item[ownerPageColId] == this.#page._pageInfo.id;
            }

            return true;
        });
    }

    /**
     * 获取动作操作
     * @returns
     */
    #getFingerMoveOper(pageId) {
        const ret = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify({
            "resTypeId": "f2668b17-f510-402b-8d55-65fc6cce50c0",
            "viewId": "b9d9e446-02e1-461a-a114-d9a8908b08c0",
            "row": 0,
            "source": "资源类型",
            "matching": [{
                "relId": "56b65d56-8105-425c-9ec2-9b93893617e6",
                "isOr": false,
                "compare": "=",
                "val": "页面"
            }, {
                "relId": "0c82e733-486d-4ab8-ab19-2c074559c0a2",
                "compare": "=",
                "val": pageId
            }]
        }));
        if (!ret.Success) {
            return [];
        }

        //8086b7ab-0f14-4009-8018-5e89a3493364所属页面
        //bc530b7f-4e3b-439d-be54-8bacdf6d6437关联操作ID
        const fingerDatas = ret.Data.filter(item => {
            //如果有关联操作id，则不返回数据
            if (item[linkOperColId]) return false;
            if (!item[moveTypeColId]) return false;//如果没有配置滑动类型，则不返回数据

            return true;
        });

        const personal = fingerDatas.filter(item => {
            return item[userAccountColId] == HrsApp.UserInfo.staff_name && (item[linkOperColId] ? true: false);
        });

        if (personal.length > 0) return personal;

        return fingerDatas;
    }


    /**加载系统操作 */
    #loadSysOp() {
        const orderCode = {
            "系统": 0,
            "页面": 1,
            "个人": 2
        };

        const selfCenterPageId = (new URLSearchParams(location.search)).get("id") ?? (new URLSearchParams(location.search)).get("pageid");
        //默认按钮：个人中心
        this.#loadOpsConfig("popUp", `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" t="1747885541359" class="icon" viewBox="0 0 1045 1024" version="1.1" p-id="2381" width="20.41015625" height="20"><path d="M874.432451 229.907546c9.256018 65.501257 45.123088 106.257595 107.526566 122.231691 42.062631 10.82357 63.075285 36.42691 63.075284 76.959312v170.415236c0 37.322654-18.885263 62.328832-56.693111 75.205147-65.949129 22.393592-98.905032 69.308168-98.905032 140.781049 0 10.189084 0.970389 20.228878 2.94849 30.119382 7.725789 38.442333-4.292105 67.068809-35.979038 85.804781l-135.29462 79.945124c-34.859358 20.602105-67.554003 15.563547-98.009288-15.078352-27.99199-28.178603-61.545056-42.249244-100.584551-42.249244-39.076818 0-72.592561 14.07064-100.584552 42.249244-30.455285 30.641899-63.112607 35.680457-98.009288 15.078352l-120.738785-71.360914c-33.030548-19.519748-44.787184-49.153935-35.232585-88.902561 2.761876-11.644668 4.142815-23.513272 4.142815-35.605812 0-77.22057-36.352265-125.142858-109.056794-143.804184C21.012654 660.872227 0 635.231564 0 594.736485v-153.582719c0-37.285331 18.885263-62.328832 56.693111-75.167825 65.949129-22.393592 98.905032-69.308168 98.905032-140.781049 0-13.510801-1.679519-26.685697-5.150526-39.52469-10.898215-40.681692 0.634485-71.062332 34.635422-91.179243L323.848665 12.503089c34.896681-20.602105 67.591326-15.600869 98.083934 15.078352 27.954668 28.141281 61.47041 42.211921 100.584552 42.211921 39.114141 0 72.629884-14.07064 100.584551-42.174598 30.492608-30.716544 63.187253-35.71778 98.083934-15.115675l120.664139 71.286268c32.993226 19.55707 44.787184 49.153935 35.232585 88.902561a152.276427 152.276427 0 0 0-4.180137 35.643134h-74.645308c0-17.989519 2.090069-35.680457 6.232884-52.998168 0.970389-4.030847 0.746453-6.419496-0.634486-7.240594l-120.664139-71.323592c-1.567551-0.933066-3.918879 0.223936-7.128626 3.433685-42.547825 42.846406-93.754506 64.232287-153.545397 64.232286-59.790891 0-110.997572-21.385881-153.545397-64.232286-3.209748-3.209748-5.598398-4.36675-7.128627-3.433685L223.077501 158.770568c-1.492906 0.858421-1.642197 3.359039-0.522518 7.539176 5.150526 19.221167 7.725789 38.81556 7.72579 58.895148 0 107.116016-49.863065 177.655831-149.589196 211.470155-4.030847 1.380938-6.04627 2.873844-6.04627 4.478719v153.582719c0 1.903455 2.314005 3.471007 6.979336 4.665332 110.101828 28.253249 165.11542 100.28597 165.11542 216.098164 0 17.989519-2.052746 35.643134-6.232883 52.998169-0.970389 3.993524-0.746453 6.419496 0.634485 7.240594l120.738784 71.360914c1.567551 0.895744 3.956201-0.223936 7.091305-3.433684C411.631547 900.819568 462.800905 879.396364 522.517151 879.396364s110.922927 21.423203 153.508074 64.26961c3.172426 3.209748 5.561075 4.329428 7.091304 3.433684l135.294619-79.945124c1.26897-0.746453 1.530229-3.023135 0.783776-6.830046a226.623153 226.623153 0 0 1-4.441396-44.787184c0-107.190661 49.863065-177.655831 149.589196-211.544801 4.030847-1.343616 6.04627-2.836522 6.04627-4.478718v-170.415236c0-1.903455-2.314005-3.433684-6.942014-4.628009-94.687572-24.259725-148.992033-85.618167-162.913383-184.075328l73.898854-10.450343z m-2.239359-22.318947l0.746453 0.746453c0 20.900686-16.421968 37.322654-37.322653 37.322654s-37.322654-16.421968-37.322654-37.322654l0.746453-0.746453h73.152401z m-70.838396 33.441098l-0.821099-0.634485a36.949427 36.949427 0 0 1 31.724256-42.174599 36.949427 36.949427 0 0 1 42.174598 31.724256l-0.634485 0.821098-72.405948 10.26373z" fill="#626262" p-id="2382"></path><path d="M522.517151 659.565935a147.797708 147.797708 0 0 0 147.648417-147.648418A147.797708 147.797708 0 0 0 522.517151 364.269099a147.797708 147.797708 0 0 0-147.685741 147.648418A147.797708 147.797708 0 0 0 522.517151 659.603257z m54.752332-92.858763c-12.167185 12.167185-30.417963 18.250778-54.752332 18.250778-24.33437 0-42.585148-6.083593-54.752333-18.2881-12.167185-12.129862-18.2881-30.417963-18.288101-54.752333 0-24.33437 6.120915-42.585148 18.288101-54.752333 12.167185-12.167185 30.417963-18.2881 54.752333-18.2881 24.33437 0 42.585148 6.120915 54.752332 18.2881 12.167185 12.167185 18.2881 30.417963 18.288101 54.752333 0 24.33437-6.120915 42.62247-18.288101 54.789655z" fill="#626262" p-id="2383"></path></svg>`,
            `/${webapi.sysName}/pageviewbyid?pageid=ff00f65d-1106-416b-b047-7bed4da90972`, "设置", "弹窗", false, "大");

        let opers = this.#getPersonalOper();
        if (!opers || opers.length <= 0) opers = this.#getSysAndPageOper();

        if (!opers || opers.length <= 0) return;
 
        const orderKey = "af47a2fe-0924-48fc-a518-a9a87370c551"; // 序号
        let commonlyUsedOps = opers.filter(op => op["0563c2c0-5174-4cc8-adcb-c0fc9c81199b"] === "常用区").sort((a, b) => {            
            if (a[opTypeColId] != b[opTypeColId]) {
                return orderCode[a[opTypeColId]] - orderCode[b[opTypeColId]];
            }
            else {
                return Number(a[orderKey]) - Number(b[orderKey]);
            }
        });

        let popUpOps = opers.filter(op => op["0563c2c0-5174-4cc8-adcb-c0fc9c81199b"] === "弹出区").sort((a, b) => {
            if (a[opTypeColId] != b[opTypeColId]) {
                return orderCode[a[opTypeColId]] - orderCode[b[opTypeColId]];
            }
            else {
                return Number(a[orderKey]) - Number(b[orderKey]);
            }
        });
        //加载系统操作
        commonlyUsedOps.forEach(op => {
            this.#loadOpsConfig("commonlyUsed", op[iconColId], op[urlColId], op["detail_name"], op["fa0605a5-89b8-4915-b8f4-54cc76867252"], true, "大");
        });

        popUpOps.forEach(op => {
            this.#loadOpsConfig("popUp", op[iconColId], op[urlColId], op["detail_name"], op["fa0605a5-89b8-4915-b8f4-54cc76867252"], true, "大");
        });
    }

    #loadUserOper() {
        //获取用户
        const userOpersRet = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify({
            "resTypeId": "f2668b17-f510-402b-8d55-65fc6cce50c0",
            "viewId": "26d65d01-a7fa-4962-afa6-9af92413925c",
            "row": 0,
            "source": "资源类型",
            "matching": []
        }));
        const { Data: userOpers } = userOpersRet;
        if (userOpers.length > 0) {
            userOpers.forEach(op => {
                this.#loadOpsConfig("popUp", `<svg t="1772087901874" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="12277" width="20" height="20"><path d="M512 490.666667c-136.533333 0-247.466667-110.933333-247.466667-247.466667S375.466667 0 512 0s247.466667 110.933333 247.466667 247.466667-110.933333 243.2-247.466667 243.2zM512 85.333333C422.4 85.333333 349.866667 157.866667 349.866667 247.466667S422.4 405.333333 512 405.333333s162.133333-72.533333 162.133333-162.133333S601.6 85.333333 512 85.333333zM938.666667 1024c-25.6 0-42.666667-17.066667-42.666667-42.666667 0-187.733333-170.666667-341.333333-384-341.333333s-384 153.6-384 341.333333c0 25.6-17.066667 42.666667-42.666667 42.666667s-42.666667-17.066667-42.666666-42.666667c0-234.666667 209.066667-426.666667 469.333333-426.666666s469.333333 192 469.333333 426.666666c0 25.6-17.066667 42.666667-42.666666 42.666667z" p-id="12278" fill="#515151"></path></svg>`,
                    op["8086b7ab-0f14-4009-8018-5e89a3493364"], "个人", op["fa0605a5-89b8-4915-b8f4-54cc76867252"], true, "小");
            });
        }
    }

    #loadOpsConfig(idName, icon, url, opName, openType, isExp = true, size = "大", inparaType = "url") {
        // 替换location.href为当前地址
        if (url === "location.href") {
            url = location.href;
        }
        const container = document.getElementById(idName);
        if (!container) return;
        if (!icon) {
            icon = `<svg t="1770197676962" class="icon" viewBox="0 0 1168 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="3781" width="20" height="20"><path d="M327.314956 97.793533C200.770124 97.793533 97.793533 205.953181 97.793533 338.854593c0 81.853187 40.095349 140.822688 79.017175 198.129699 94.175173 139.257992 330.346556 325.261292 408.581383 382.568303 72.269421-53.493063 310.396675-241.35444 408.288002-381.981542l3.618361-5.672025c35.98802-56.329075 73.149563-114.418434 73.149563-193.044435C1070.448017 205.855388 966.20011 97.793533 838.286168 97.793533c-67.868712 0-134.759489 33.152008-179.059959 88.600942l-77.550272 97.011185-76.181163-98.184708A224.142779 224.142779 0 0 0 327.314956 97.793533m0-97.793533A321.740725 321.740725 0 0 1 582.849459 125.273516C643.970417 48.70118 737.167655 0 838.286168 0c183.558462 0 329.955382 153.144673 329.955382 338.854593 0 111.386835-53.199682 190.306216-93.197237 252.894078-125.077929 181.01583-433.714321 408.483589-447.014241 417.773974a71.095899 71.095899 0 0 1-42.540188 13.886682 71.095899 71.095899 0 0 1-42.63798-13.886682c-13.299921-9.290386-324.674531-236.660351-447.014241-417.773974C53.199682 529.160809 0 450.241428 0 338.854593 0 153.144673 146.39692 0 327.314956 0z" fill="currentColor" p-id="3782"></path></svg>`;
        }
        const itemDiv = document.createElement('div');
        itemDiv.className = 'weui-tabbar__item';

        const iconDiv = document.createElement('div');
        iconDiv.className = 'hrs-mobile-tabbar-icon';
        iconDiv.innerHTML = icon;

        const labelP = document.createElement('p');
        labelP.className = 'weui-tabbar__label';
        labelP.textContent = opName;

        itemDiv.appendChild(iconDiv);
        if (opName) {
            itemDiv.appendChild(labelP);
        }

        itemDiv.onclick = () => {
            if (inparaType === "url") {
                let curUrl = url;
                if (curUrl && openType) {
                    if (isExp) {
                        curUrl = this.getUrl(curUrl);
                    }
                    let type = 1;
                    if (openType == "跳转") {
                        type = 2;
                    }
                    sideLayer.mobileOpen({
                        type: type,
                        size: size,
                        url: curUrl
                    })
                }
            } else if (inparaType === 'function') {
                typeof url === 'function' && url.call(this);
            }
            
        };

        container.appendChild(itemDiv);
    }

    getUrl(url) {
        return `/${webapi.sysName}/pageviewbyid?pageid=${url}`;
    }

    /**
     * 初始化滑动操作
     * @returns
     */
    #loadActionOpt() {
        let _this = this;
        const pageId = this.#page._pageInfo.id;
        let opers = this.#getFingerMoveOper(pageId);
        if (opers.length === 0) return;
        const singleOper = {
            top: opers.filter(a => a[moveTypeColId] == "上" && a[fingerCountColId] == "单指"),
            down: opers.filter(a => a[moveTypeColId] == "下" && a[fingerCountColId] == "单指"),
            left: opers.filter(a => a[moveTypeColId] == "左" && a[fingerCountColId] == "单指"),
            right: opers.filter(a => a[moveTypeColId] == "右" && a[fingerCountColId] == "单指"),
        }
        const doubleOper = {
            top: opers.filter(a => a[moveTypeColId] == "上" && a[fingerCountColId] == "双指"),
            down: opers.filter(a => a[moveTypeColId] == "下" && a[fingerCountColId] == "双指"),
            left: opers.filter(a => a[moveTypeColId] == "左" && a[fingerCountColId] == "双指"),
            right: opers.filter(a => a[moveTypeColId] == "右" && a[fingerCountColId] == "双指"),
        }
        
        // --- 配置参数 ---
        const CONFIG = {
            threshold: 50, // 最小滑动距离阈值 (单位: px)
        };

        // 状态记录
        let startTouches = [];

        // 辅助函数：判断方向
        function getDirection(dx, dy) {
            if (Math.abs(dx) > Math.abs(dy)) {
                return dx > 0 ? '右' : '左';
            } else {
                return dy > 0 ? '下' : '上';
            }
        }

        function sliderOpen(op) {
            let type = 1;
            if (op["fa0605a5-89b8-4915-b8f4-54cc76867252"] === "跳转") {
                type = 2;
            }
            sideLayer.mobileOpen({
                type,
                size: "大",
                url: _this.getUrl(op[urlColId])
            })
        }

        document.addEventListener('touchstart', (e) => {
            // 记录初始触点坐标
            startTouches = Array.from(e.touches).map(t => ({ x: t.clientX, y: t.clientY }));
        }, { passive: false });

        document.addEventListener('touchend', (e) => {
            if (startTouches.length === 0) return;

            // 获取结束时的触点信息（注意：touchend 触发时 e.touches 可能为空，需从 changedTouches 获取）
            const endTouches = Array.from(e.changedTouches);

            // --- 逻辑：单指滑动 ---
            if (startTouches.length === 1 && endTouches.length === 1) {
                const dx = endTouches[0].clientX - startTouches[0].x;
                const dy = endTouches[0].clientY - startTouches[0].y;

                if (Math.abs(dx) > CONFIG.threshold || Math.abs(dy) > CONFIG.threshold) {
                    const dir = getDirection(dx, dy);
                    switch (dir) {
                        case "上":
                            if (singleOper.top.length > 0) {
                                singleOper.top.forEach((item) => {
                                    sliderOpen(item);
                                })
                            }
                            break;
                        case "下":
                            if (singleOper.down.length > 0) {
                                singleOper.down.forEach((item) => {
                                    sliderOpen(item);
                                })
                            }
                            break;
                        case "左":
                            if (singleOper.left.length > 0) {
                                singleOper.left.forEach((item) => {
                                    sliderOpen(item);
                                })
                            }
                            break;
                        case "右":
                            if (singleOper.right.length > 0) {
                                singleOper.right.forEach((item) => {
                                    sliderOpen(item);
                                })
                            }
                            break;
                    }
                }
            }

            // --- 逻辑：双指滑动 ---
            // 为了简化，我们取两指的中点位移或者第一根手指的位移作为参考
            if (startTouches.length === 2) {
                // 找到对应的第二根手指（简单处理：取结束时的前两个触点）
                const dx1 = endTouches[0].clientX - startTouches[0].x;
                const dy1 = endTouches[0].clientY - startTouches[0].y;

                // 只有当两根手指都离开，或者我们至少拿到了一根手指的位移
                if (Math.abs(dx1) > CONFIG.threshold || Math.abs(dy1) > CONFIG.threshold) {
                    const dir = getDirection(dx1, dy1);
                    switch (dir) {
                        case "上":
                            if (doubleOper.top.length > 0) {
                                doubleOper.top.forEach((item) => {
                                    sliderOpen(item);
                                })
                            }
                            break;
                        case "下":
                            if (doubleOper.down.length > 0) {
                                doubleOper.down.forEach((item) => {
                                    sliderOpen(item);
                                })
                            }
                            break;
                        case "左":
                            if (doubleOper.left.length > 0) {
                                doubleOper.left.forEach((item) => {
                                    sliderOpen(item);
                                })
                            }
                            break;
                        case "右":
                            if (doubleOper.right.length > 0) {
                                doubleOper.right.forEach((item) => {
                                    sliderOpen(item);
                                })
                            }
                            break;
                    }
                }
            }

            // 重置状态
            startTouches = [];
        }, { passive: false });

        // 防止微信等浏览器下拉刷新干扰
        document.addEventListener('touchmove', (e) => {
            //e.preventDefault();
        }, { passive: false });
    }
}