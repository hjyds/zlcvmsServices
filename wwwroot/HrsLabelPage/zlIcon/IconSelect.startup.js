/*
 * @Author: cx
 * @LastEditTime:  2025-05-19 11:18:00
 * @Description: 图标选择
 */

import { Startup } from "/runtime/utils/programhelper.js?v=[import-ver]"


export class IconSelectPage extends Startup {
    static _instance;

    static {
        if (!IconSelectPage._instance) {
            IconSelectPage._instance = new IconSelectPage();
        }

        IconSelectPage._instance.Start();
    }

    Start() {
        super.Start();

        const viewInfo = {
            图标库_默认列表: {
                id: "677e4a1b-8e19-456c-992a-ba02e6c36451",
                viewAttr: {
                    名称: "0196d487-5f1f-46d8-8261-0048db93c5c9", 图标: "b5a204aa-fcd0-47e9-8981-2db89c57d953", 分类: "765ceedf-9039-425c-a353-9e3b49387380"
                }
            }
        };

        $(() => {
            InitHtml();
        });
        function InitHtml() {

            let input = { source: "资源类型", viewId: viewInfo.图标库_默认列表.id, row: 0 };
            let res = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify(input), "");
            if (res.Success && res.Data.length > 0) {
                const classArr = [...new Set(res.Data.map(item => item[viewInfo.图标库_默认列表.viewAttr.分类] || "通用"))].map(m => { return { id: `nav_${uuid()}`, name: m } });

                const ul = document.querySelector("ul");
                const tabContent = document.querySelector(".tab-content");

                ul.innerHTML = ""; // 清空原有内容
                tabContent.innerHTML = ""; // 清空原有内容

                classArr.forEach((item, index) => {
                    // 创建页卡
                    let tagNav = CreateTagNav(item);
                    ul.appendChild(tagNav.page);
                    tabContent.appendChild(tagNav.content);
                    item.page = tagNav.page;
                    item.content = tagNav.content.querySelector(".tag-nav-list");
                });
                // 创建图标内容
                res.Data.forEach(item => {
                    let classItem = classArr.find(m => m.name == (item[viewInfo.图标库_默认列表.viewAttr.分类] || "通用"));
                    if (classItem) {
                        let tagItem = CreateTagItem(item);
                        classItem.content.appendChild(tagItem);
                    }
                });

                // 绑定事件

                $(ul).on("click", "a", function () {

                });

                $(tabContent).on("click", ".tag-nav-svg", function () {
                    $(".tag-nav-svg.active").removeClass("active");
                    $(this).addClass("active");
                });

                // 第一个页卡默认选中
                if (classArr.length > 0) {
                    classArr[0].page.querySelector("a").click();
                }
            }
        }

        //创建页卡
        function CreateTagNav(classItem) {
            let tagNav = {
                page: $(`<li class="nav-item" role="presentation" style="flex:inherit;">
                    <a class="nav-link" data-toggle="tab" href="#${classItem.id}" role="tab" draggable="true" aria-selected="true">${classItem.name}</a>
                </li>`)[0],
                content: $(`<div class="tab-pane fade" id="${classItem.id}" style="width:100%;">
                    <div class="tag-nav-list">
                    </div>
                </div>`)[0]
            };
            return tagNav;
        }

        //创建图标
        function CreateTagItem(item) {
            return $(`<div class="tag-nav-svg" title="${item[viewInfo.图标库_默认列表.viewAttr.名称]}">
                 ${item[viewInfo.图标库_默认列表.viewAttr.图标]}
             </div>`)[0];
        }

        //页卡点击
        function TagNavClick(e) {
            let target = e.target;
            let parent = target.parentElement;
            if (parent.classList.contains("nav-item")) {
                let id = target.getAttribute("href").substring(1);
                let tabContent = document.querySelector(`#${id}`);
                if (tabContent) {
                    tabContent.classList.add("active");
                    tabContent.classList.add("show");
                }
            }
        }


        window.GetSelectIcon = function () {
            return document.querySelector(".tag-nav-svg.active").innerHTML.trim();
        };

    }
}


