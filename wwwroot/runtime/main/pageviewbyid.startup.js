
import { Startup } from "/runtime/utils/programhelper.js?v=[import-ver]"

import { PlatformHelper } from "/runtime/platform/platform.js?v=[import-ver]";

//页面特有的引用
import { ElementFactory } from "/runtime/module/elementBase.js?v=[import-ver]";
import { PageApi } from "/runtime/api/hrsqmapi.js?v=[import-ver]";
import { PageHelper } from "/runtime/main/pagehelper.js?v=[import-ver]";



export class PageviewbyidPage extends Startup {
    static _instance;

    static {
        if (!PageviewbyidPage._instance) {
            PageviewbyidPage._instance = new PageviewbyidPage();
        }

        PageviewbyidPage._instance.Start();
    }

    Start() {
        super.Start();


        window.onload = async function () {
            await PlatformHelper.WaitPlatformLoad();

            //临时通过url参数隐藏状态栏
            const hideUrl = () => {
                let url = new URL(window.location.href);
                let hideStatus = url.searchParams.get("hide_status");
                if (hideStatus === "true") {
                    let contentTop = document.querySelector(".zl-content-box-top");
                    if (!contentTop) return;
                    contentTop.classList.add("zl-hide");
                    if (document.querySelector(".zl-content-side")) document.querySelector(".zl-content-side").classList.add("zl-hide");
                    if (document.querySelector(".zl-bar")) document.querySelector(".zl-bar").classList.add("zl-hide");
                    if (document.querySelector(".zl-header")) document.querySelector(".zl-header").classList.add("zl-hide");
                } else {
                }
            };
            hideUrl();
            const pageHelper = new PageHelper({
                NoRepeatedClick: true,
                UseDiscuss: true,
            });

            let modules = [
                "zl-header",//顶部页头
                "zl-bar",//左侧工具栏
                "zl-form",//单记录显示
                "zl-content-header",//页面区域头部
                "zl-link",//联动配置组件
                "zl-resconfig",//展现配置
                "zl-discuss"
            ];

            if (window.HrsEnv?.Release) {
                modules = [
                    "zl-header",//顶部页头
                    "zl-form",//单记录显示
                    "zl-content-header",//页面区域头部
                ];
            }

            //加载页面必须的元素
            await ElementFactory.LoadCustomElement(modules);

            const initDiscuss = () => {
                const zldiscuss = document.createElement("zl-discuss");

                zldiscuss.id = "zldiscuss";
                zldiscuss.classList.add("message-btn-pos-discuss");

                document.querySelector('.zl-container').appendChild(zldiscuss);

                if (zldiscuss) {
                    zldiscuss.Init();
                }
            };

            //发布环境和移动端界面下不加载评论
            const 页面是否移动端属性ID = "f11b5eae-47d1-46f9-a4f4-7c3de2b21d35";

            pageHelper.Init();

            const pathSegments = location.pathname.split('/').filter(Boolean);
            // 优先判断路径第三位是否存在 ID，如果没有，再回退到 URLSearchParams 获取
            let Id = (pathSegments.length >= 3) ? pathSegments[2] : getQueryVariable("pageid");
            if (Id) {
                let data;

                if (window.pageInfo) {
                    data = window.pageInfo;
                }
                else {
                    data = PageApi.GetPageInfoByTeamIdOrKnowledgeId(Id)[0];
                }

                if (!window.HrsEnv?.Release && data && data[页面是否移动端属性ID] !== "True") {
                    initDiscuss();
                }

                if (!data) {
                    document.querySelector('#contentArea').innerHTML = `
                    <div class="alert alert-error" role="alert" style="height: 100%;width: 100%;margin: 0 auto;display: flex;align-items: center;justify-content: center;">
                        <div class="error-center" style="text-align: center;margin: auto;position: relative;top: -8px;">
                            <img src="/imags/pic_default.png">
                            <h4 class="alert-heading">没有查看权限</h4>
                        </div>
                    </div>`;
                    return;
                }
                let showBar = location.pathname.toLocaleLowerCase().endsWith("pagewithnav");
                let isEdit = new URLSearchParams(location.search).get('isEdit');

                if (!window.HrsEnv?.Release && pageInfo[页面是否移动端属性ID] !== "True") !showBar && (document.querySelector('.message-btn-pos').style.display = '')// 显示评论按钮

                document.title = data["bdf6939a-6f5e-320d-3db5-3b2b8dccdacf"];
                //调用初始化
                pageHelper.LoadNodeContent({
                    pageId: data["resource_detail_id"],
                    loadType: "内容区",
                    resTypeId: "页面内容"
                }, {
                    isOnlyread: !showBar && isEdit === null
                });

                $('.message-btn-pos').click(() => {
                    if (window.HrsEnv?.Release) {
                        layer.msg("发布环境不支持评论");
                        return;
                    }
                    if (pageInfo[页面是否移动端属性ID] === "True") {
                        layer.msg("移动端界面不支持评论");
                        return;
                    }
                    const zldiscuss = document.querySelector('#zldiscuss');
                    if (!zldiscuss) return;

                    let id = HrsApp.PageUrlPar.pageid;

                    zldiscuss.Init();
                    zldiscuss.LoadDiscuss(id, null, { sign: 0 });
                    zldiscuss.Show = true;
                });
            }
            else {
                if (!window.HrsEnv?.Release) initDiscuss(); 
            }
        }
    }


}
