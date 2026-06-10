
import { Startup } from "/runtime/utils/programhelper.js?v=[import-ver]"

import { PlatformHelper } from "/runtime/platform/platform.js?v=[import-ver]";

//页面特有的引用
import { ElementFactory } from "/runtime/module/elementBase.js?v=[import-ver]";
import { UserMsgClient } from "/runtime/utils/usermsg.js?v=[import-ver]";

export class SitePage extends Startup {
    static _instance;

    static {
        if (!SitePage._instance) {
            SitePage._instance = new SitePage();
        }

        SitePage._instance.Start();
    }


    /**
     * 消息通知改变处理
     * @param {any} 用户Id
     * @param {any} 消息ID
     * @param {any} 是否加急
     */
    async #notifyChangeProcess(用户Id, 消息ID, 是否加急) {
        // 接收用户消息通知
        this.#changeNotifyNum();

        if (是否加急) {
            const msgList = await userMsgClient.GetNotifys();
            const msg = msgList.find(m => m.key == 消息ID);
            const urlPars = new URL(location.origin + msg.Url).searchParams;
            const discussid = urlPars.get('discussid');
            const msgid = urlPars.get('msgid');
            const pageid = urlPars.get('id');

            const regex = /^\/(.*?)\/dashboard/;

            let m = regex.exec(msg.Url);
            const sysName = m ? m[1] : webapi.sysName;


            const pageUrl = `/${sysName}/pageViewById?pageid=${pageid}`;

            layer.open({
                type: 2,
                moveOut: true,
                title: '紧急消息',
                shade: 0.3,
                area: ['80vw', "80vh"],
                content: pageUrl,
                success: async function (layero, index) {
                    let iframeWin = window[`layui-layer-iframe${index}`];

                    setTimeout(() => {
                        const discuss = iframeWin.document.querySelector('zl-discuss');
                        discuss.Show = true;

                        discuss.LoadDiscuss(discussid, null, { sign: 0 }).then(async () => {
                            await discuss.RollingMessage(msgid);
                            discuss.EmergencyMessage(msgid)
                        });
                    }, 2000)
                },
                yes: function (index, layero) {
                }
            });
        }
    }

    /**
     * 用户状态改变处理
     */
    #userStateChangeProcess() {
        const zldiscuss = document.querySelector('#zlfixdiscuss');
        zldiscuss.UserStatusChange();
    }

    /**
     * 注册用户消息通知
     */
    #changeNotifyNum() {
        let _this = this;
        const numele = document.querySelector('#header .header-tools-notice-num');
        numele && userMsgClient.GetNotifys().then((arr) => {
            let count = arr.length;
            numele.innerText = count > 0 ? count > 99 ? "99+" : count : "";
            if (count > 0) _this.#shakeDom(document.querySelector('#header .header-tools-notice'));
        })
    }

    #shakeDom(html) {
        let pos = 0;
        const amplitude = 8; // 震动幅度
        const duration = 800; // 持续时间

        const start = Date.now();

        function update() {
            const progress = (Date.now() - start) / duration;
            if (progress >= 1) {
                html.style.transform = '';
                return;
            }
            const currentAmp = amplitude * (1 - progress);
            pos = Math.sin(progress * 10 * Math.PI) * currentAmp;

            html.style.transform = `translate(${pos}px, 1px)`;
            requestAnimationFrame(update);
        }

        update();
    }


    Start() {
        super.Start();


        window.onload = async ()=> {
            await PlatformHelper.WaitPlatformLoad();

            let modules = [
                "zl-header",//顶部页头
                "zl-form",//单记录显示
                "zl-resconfig",//展现配置
                "zl-discuss",
                "zl-rightpage",
            ];

            //加载页面必须的元素
            await ElementFactory.LoadCustomElement(modules);

            const resTypeId = window.ViewBag.CurrentResourceTypeId;//"b3d87d50-e696-4c64-88b6-ed73688f584e"
            const viewId = window.ViewBag.CurrentViewId;// "80c66b65-f47e-4516-8c4f-35c01f663eda";
            const detailId = window.ViewBag.CurrentDetailId;// null;
            const discussid = detailId ? detailId: viewId;// new URLSearchParams(location.search).get('discussid');

            let regButtons = [];

            regButtons.push(
                {
                    type: "ButtonTool",
                    class: "header-tools-message-btn",
                    title: "讨论",
                    icon: `<svg t="1741593091273" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg"
                                p-id="10613" width="20" height="20">
                                <path
                                    d="M832 128H192c-70.656 0-128 57.344-128 128v384c0 70.656 57.344 128 128 128h127.808v65.408c0 24 13.44 45.568 34.944 56.192 8.896 4.288 18.368 6.464 27.776 6.464 13.504 0 26.88-4.416 38.08-12.992L570.048 768H832c70.656 0 128-57.344 128-128V256c0-70.656-57.344-128-128-128z m64 512c0 35.392-28.608 64-64 64l-272.576-0.064c-7.04 0-13.888 2.304-19.456 6.592L383.744 833.472v-97.536c0-17.664-14.336-31.936-31.936-31.936H192c-35.392 0-64-28.608-64-64V256c0-35.392 28.608-64 64-64h640c35.392 0 64 28.608 64 64v384zM320 384c-35.392 0-64 28.608-64 64 0 35.392 28.608 64 64 64 35.392 0 64-28.608 64-64 0-35.392-28.608-64-64-64z m192 0c-35.392 0-64 28.608-64 64 0 35.392 28.608 64 64 64 35.392 0 64-28.608 64-64 0-35.392-28.608-64-64-64z m192 0c-35.392 0-64 28.608-64 64 0 35.392 28.608 64 64 64 35.392 0 64-28.608 64-64 0-35.392-28.608-64-64-64z"
                                    fill="currentColor" p-id="10614"></path>
                            </svg>`,
                    onClick: function () {

                        const zldiscuss = document.querySelector('#zlfixdiscuss');
                        if (!zldiscuss) return;

                        zldiscuss.LoadDiscuss(discussid, null, { sign: 0 });
                        zldiscuss.Show = true;
                    }
                });

            regButtons.push(
                {
                    type: "ButtonTool",
                    class: "header-tools-notice",
                    title: "消息",
                    icon: `<svg t="1741773102623" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="6000" width="18" height="18"><path d="M512.64 0a42.666667 42.666667 0 0 1 42.56 39.466667l0.128 3.2-0.021333 49.92c173.226667 15.573333 307.584 176.576 307.584 370.773333v126.72c0 54.954667 18.176 107.733333 50.602666 147.733333l17.408 21.482667c37.738667 46.549333 8.277333 121.706667-53.610666 121.706667h-188.202667a180.074667 180.074667 0 0 1-345.109333 0H155.733333c-61.888 0-91.349333-75.178667-53.589333-121.706667l17.408-21.504c32.426667-39.978667 50.581333-92.757333 50.581333-147.712v-126.72c0-191.296 130.389333-350.357333 299.84-369.962667V42.666667a42.666667 42.666667 0 0 1 42.666667-42.666667z m83.413333 881.002667h-159.082666a94.656 94.656 0 0 0 159.104 0zM527.765333 176.704H512.64l-0.469333-0.021333h-6.890667c-134.741333 0-246.485333 123.605333-249.728 279.68l-0.085333 7.018666v126.698667c0 74.261333-24.704 146.048-69.610667 201.429333l-3.392 4.138667h668.074667l-3.328-4.117333c-43.2-53.269333-67.712-121.685333-69.546667-192.896l-0.106667-8.554667v-126.72c0-159.36-113.045333-286.656-249.813333-286.656z" fill="currentColor" p-id="6001"></path></svg>
                        <span class="header-tools-notice-num"></span>`,
                    onClick: function () {

                        const zldiscuss = document.querySelector('#zlfixdiscuss');
                        if (!zldiscuss) return;

                        zldiscuss.LoadMessage();
                        zldiscuss.Show = true;
                    }
                }
            );

            const zlHeader = document.getElementById("header");
            zlHeader?.RegExtTool(regButtons);

        
            //加载消息处理
            try {
                window.userMsgClient = new UserMsgClient();

                //if (msgid) {
                //注册用户
                userMsgClient.RegUser({
                    id: HrsSecurity.User().staff_id,// HrsSecurity.User().account,
                    account: HrsSecurity.User().account,
                    name: HrsSecurity.User().staff_name,
                    des: ""
                });
                /*}
                else {
                    //注册用户
                    userMsgClient.RegUser({
                        id: HrsSecurity.User().staff_id,// HrsSecurity.User().account,
                        account: HrsSecurity.User().account,
                        name: HrsSecurity.User().staff_name,
                        des: ""
                    },3000);
                }
                */

                // 刷新消息通知数量
                userMsgClient.RefreshMsgCount = () => {
                    try {
                        this.#changeNotifyNum();
                    }
                    catch (ex) {
                        zlHint.Error("刷新消息通知数量异常", ex);
                    }
                }

                userMsgClient.onNotifyChange = (用户Id, 消息ID, 是否加急) => {
                    try {
                        this.#notifyChangeProcess(用户Id, 消息ID, 是否加急);
                    }
                    catch (ex) {
                        zlHint.Error("消息接收处理异常", ex);
                    }
                }
                userMsgClient.onUserStateChange = () => {
                    try {
                        this.#userStateChangeProcess();
                    }
                    catch (ex) {
                        zlHint.Error("用户状态改变处理异常", ex);
                    }
                }
            }
            catch (error) {
                zlHint.Error("讨论加载异常", error);
            }


            //载入讨论面板
            const zldiscuss = document.querySelector('#zlfixdiscuss');

            if (zldiscuss) {
                zldiscuss.Init({ loadEmergency: false });

                let loadDiscussMessage = () => {
                    //更新用户消息数量
                    try {
                        this.#changeNotifyNum();

                        if (discussid) {
                            zldiscuss.LoadDiscuss(discussid, null, { sign: 0 });
                            zldiscuss.Show = true;
                        }
                    }
                    catch (ex) {
                        zlHint.Error("载入讨论异常", ex);
                    }
                }
                 
                setTimeout(() => {
                    loadDiscussMessage();
                }, 100);
            }

            //todo：初始化容器显示
            const rightPage = document.querySelector("zl-rightpage#viewContent");

            rightPage.viewId = viewId;
            rightPage.option = {
                resource_type_id: resTypeId,
                view_id: viewId,
                detailId: detailId,
            }

        }
    }


}
