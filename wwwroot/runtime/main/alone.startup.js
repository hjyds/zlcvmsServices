
import { Startup } from "/runtime/utils/programhelper.js?v=[import-ver]"

import "/runtime/module/zlpagecontent/zlpagecontent.js?v=[import-ver]";
import "/runtime/module/zlheader/zlheader.js?v=[import-ver]";
import "/runtime/module/zlform/zlform.js?v=[import-ver]";
import "/runtime/module/zlContentHeader/zlContentHeader.js?v=[import-ver]";
import "/runtime/module/zlteamtree/zlteamtree.js?v=[import-ver]";


export class AloneStartup extends Startup {
    static _instance;

    static {
        if (!AloneStartup._instance) {
            AloneStartup._instance = new AloneStartup();
        }

        AloneStartup._instance.Start();
    }

    Start() {
        super.Start();

        window.addEventListener("load", async function () {
            //临时通过url参数隐藏状态栏
            const hideUrl = () => {
                let url = new URL(window.location.href);
                let hideStatus = url.searchParams.get("hide_status");
                if (hideStatus === "true") {
                    let contentTop = document.querySelector(".zl-content-box-top");
                    if (!contentTop) return;
                    contentTop.classList.add("zl-hide");
                    if (document.querySelector(".zl-content-side")) document.querySelector(".zl-content-side").classList.add("zl-hide");
                    if (document.querySelector(".zl-header")) document.querySelector(".zl-header").classList.add("zl-hide");
                } else {
                }
            };
            hideUrl();

            const functionDropdown = document.querySelector(".function-dropdown");
            const contentSide = document.querySelector(".zl-content-side");
            if (functionDropdown && contentSide) {
                functionDropdown.onclick = function (e) {
                    try {
                        e.stopPropagation();
                        if (contentSide.classList.contains("zl-hide")) {
                            contentSide.classList.remove("zl-hide");

                            //如果已经初始化过了，就不再初始化
                            if (!contentSide.classList.contains("zl-tree-inited") && typeof initTree === "function") {
                                initTree();
                            }
                        }
                        else {
                            contentSide.classList.add("zl-hide");
                        }
                    }
                    catch (error) {
                        console.error("function-dropdown click init failed", error);
                    }
                };
            }
            //const pageHelper = new PageHelper({
            //    NoRepeatedClick: true,
            //    UseDiscuss: true,
            //});

            //pageHelper.Init();
        });
    }


}