import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { Expression } from "/runtime/utils/expression.js?v=[import-ver]";
import { DevMenuHelper } from "/runtime/utils/devmenuhelper.js?v=[import-ver]";

export class ZLBar extends zlHrsElement {

    static props = {
    }

    #ClickEvent = null;
    #currentLink;
    #customLinks = [];

    constructor() {
        super();
    }

    Render(event) {
        super.Render(event);

        if (this.isRender) {
            //已经进行了渲染，则判断是否属性发生了更改
            if (event.isPropMatch("xxx")) {
                //属性改变对应的处理...
            }
            return;
        }

        this.Container.innerHTML = `<div class="zl-bar-ul"></div>`;
    }

    async Init({ ClickEvent }) {
        $(this.Container).find(".zl-bar-ul").html("");
        this.#ClickEvent = ClickEvent;
        await this.#LoadPersonalFixedLink();
        $(this.Container).find(".zl-bar-ul").append(`<div class="zl-bar-line"></div>`);
        $(this.Container).find(".zl-bar-ul").append(`<div class="zl-bar-custom"></div>`);
        await this.#LoadPersonalCustomLink();
        let edit = $(`<div class="zl-bar-li" title="新增">
                    <a class="zl-bar-li-svg">
                        <svg t="1747824357229" class="icon icon-add-p-1" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="4322" width="20" height="20"><path d="M512 1024a64.896 64.896 0 0 1-64.896-64.768V64.896a64.896 64.896 0 1 1 129.792 0v894.336A64.896 64.896 0 0 1 512 1024z" fill="currentColor" p-id="4323"></path><path d="M959.232 576.896H64.896a64.896 64.896 0 1 1 0-129.792h894.336a64.896 64.896 0 1 1 0 129.792z" fill="currentColor" p-id="4324"></path></svg>
                    </a>
                </div>`);
        edit.click(() => {
            this.AddCurrentLink();
            // sideLayer.open({
            //     title: "编辑侧边栏",
            //     type: 2,
            //     content: "/org/pageViewById?pageid=f3614b3b-f258-4731-8b6c-46876d0c88b9",
            //     posType: SidePosType.documentLeft,
            //     btn: ["确定"],
            //     yes: function (index, layero) {
            //         layer.close(index);
            //     },
            //     end: () => {
            //         this.Init({ "ClickEvent": this.#ClickEvent });
            //     }
            // })
        })
        $(this.Container).find(".zl-bar-ul").append(edit);
        this.#BindAllContextMenu4Temp();


        //右键选中处理
        this.onmousedown = (e) => {
            if (e.buttons == 2) {
                const cardItem = e.target.closest(".zl-bar-li");
                if (cardItem) {
                    const uniqueId = $(cardItem).data('id');
                    if (uniqueId) {
                        this.#currentLink = this.#customLinks.find(link => link.resource_detail_id == uniqueId);
                    } else {
                        this.#currentLink = null;
                    }
                }
            }
        };
    }


    #BindAllContextMenu4Temp() {
        this.Container.appendChild(document.createElement("div")).id = "BindZlBar";
        let { operMenu } = this.#getMenus();
        DevMenuHelper.DevBindContextMenu("#BindZlBar", operMenu, $(this.Container).find(".zl-bar-custom"), 150, 'dxcontextmenu');
    }

    GetEditViewInfo(resViewId, showId, resource_detail_id) {
        let viewInfo = hrsGet(`/api/FormalResourceView/GetResourceViewDataForSetUp?resViewId=${resViewId}&showId=${showId}&resDetailId=${resource_detail_id}`, '',
            {
                udsCode: webapi.orgUdsCode,
            });
        if (!viewInfo.Success) {
            zlHint.ShowError(new Error(viewInfo.Msg));
            return null;
        }
        return viewInfo.Data;
    }

    AddCurrentLink() {
        const oldUds = webapi.udsCode;
        let pupPara = {
            type: 1,
            posType: SidePosType.documentLeft,
            moveOut: true,
            title: "新增个人链接",
            shade: 0.3,
            zIndex: 9,
            area: ['500px'],
            content: `<div class="zl-layui"><zl-form class="zl-form" data-allowswitchdomain="true"></zl-form></div>`,
            success: (layero, index) => {
                let zlForm = layero.find("zl-form")[0];
                let resViewId = "b9b0059b-c065-4b7a-b3cf-d24507a87468";
                let disPlayId = "a62adb11-6a33-4785-9688-432b4f9fd0e2";
                let viewInfo = this.GetEditViewInfo(resViewId, disPlayId);
                const ViewShows = viewInfo.ViewShows;
                if (ViewShows.length > 0) {
                    const findShow = ViewShows[0];
                    if (findShow) {
                        const prop = findShow.Prop;
                        zlForm.ownerContextObj = this;
                        const option = {
                            viewShow: findShow,    //展现
                            customView: null,
                            prop: prop,    //展现属性
                            view: viewInfo,
                            onResult: (arg) => {
                                this.#LoadPersonalCustomLink();
                            },
                            type: "资源明细",
                            data: null
                        }
                        webapi.udsCode = webapi.orgUdsCode;
                        zlForm.option = option;
                    }
                }
            },
            end: () => {
                webapi.udsCode = oldUds;
            }
        };
        sideLayer.open(pupPara);
    }

    UpdateCurrentLink(link) {
        this.#currentLink = link;
        const oldUds = webapi.udsCode;
        let pupPara = {
            type: 1,
            posType: SidePosType.documentLeft,
            moveOut: true,
            title: "编辑个人链接",
            shade: 0.3,
            zIndex: 9,
            area: ['500px'],
            content: `<div class="zl-layui"><zl-form class="zl-form" data-allowswitchdomain="true"></zl-form></div>`,
            success: (layero, index) => {
                let zlForm = layero.find("zl-form")[0];
                let resViewId = "b9b0059b-c065-4b7a-b3cf-d24507a87468";
                let disPlayId = "a62adb11-6a33-4785-9688-432b4f9fd0e2";
                let resDetailId = link.resource_detail_id;
                let detailData = link;
                detailData.save_sign = 1;
                let viewInfo = this.GetEditViewInfo(resViewId, disPlayId, resDetailId);
                const ViewShows = viewInfo.ViewShows;
                if (ViewShows.length > 0) {
                    const findShow = ViewShows[0];
                    if (findShow) {
                        const prop = findShow.Prop;
                        zlForm.ownerContextObj = this;
                        const option = {
                            viewShow: findShow,    //展现
                            customView: null,
                            prop: prop,    //展现属性
                            view: viewInfo,
                            onResult: (arg) => {
                                this.#LoadPersonalCustomLink();
                            },
                            type: "资源明细",
                            data: detailData
                        }
                        webapi.udsCode = webapi.orgUdsCode;
                        zlForm.option = option;
                    }
                }
            },
            end: () => {
                webapi.udsCode = oldUds;
            }
        };
        sideLayer.open(pupPara);
    }

    DeleteCurrentLink(link) {
        layer.confirm('确定要删除吗？', {
            btn: ['确定', '取消'] // 按钮
        }, (index, layero) => {
            layer.close(index);
            let para = { "save_sign": 2, "resource_detail_id": link.resource_detail_id };
            let ret = hrsPost("/api/FormalResourceDetail/SaveResourceDetail", JSON.stringify(para), "", {
                udsCode: webapi.orgUdsCode
            });
            if (!ret.Success) {
                layer.msg("删除失败");
                return false;
            }
            this.#LoadPersonalCustomLink();
        });
    }

    #getMenus() {
        let _this = this;
        const operMenu = [{
            text: "UpdateCurrentLink",
            caption: "修改",
            src: "/imags/修改.png",
            width: "20px",
            height: "20px",
            command: function (e) {
                let selected = _this.#currentLink;
                if (!selected) {
                    layer.msg('请先选择一条数据');
                    return;
                }
                _this.UpdateCurrentLink(selected)
            },
            showing: function (itemData, e, sharedData) {
                itemData.disabled = true;

                let selected = _this.#currentLink;
                if (!selected) {
                    return;
                }
                itemData.disabled = false;
            }
        },
        {
            text: "DeleteCurrentLink",
            caption: "删除",
            src: "/imags/删除.png",
            width: "20px",
            height: "20px",
            command: function (e) {
                let selected = _this.#currentLink;
                if (!selected) {
                    layer.msg('请先选择一条数据');
                    return;
                }
                _this.DeleteCurrentLink(selected)
            },
            showing: function (itemData, e, sharedData) {
                itemData.disabled = true;
                let selected = _this.#currentLink;
                if (!selected) {
                    return;
                }
                itemData.disabled = false;
            }
        }];
        return { operMenu };
    }

    async #LoadPersonalFixedLink() {
        let links = await this.#GetData("ad352094-bd89-4ab4-9702-45166204d9a8", "6b4730d5-5e63-4d31-aa65-1c7dc505bd0d");
        links.forEach(link => {
            let icon = link["32e92971-db88-4650-9b46-9610ac52ee6d"];
            let name = link["detail_name"];
            let url = link["0ac0930e-fb48-4424-9fbc-a7baba16cb9e"];
            let openPosition = link["f3169c4d-f917-4feb-b2a3-509528ba89d8"];
            let linkObj = $(`<div class="zl-bar-li" title="${name}">
                    <a class="zl-bar-li-svg">
                        ${icon ? icon : `<svg t="1747877675225" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="13659" width="20" height="20"><path d="M358.4 0H102.4a102.4 102.4 0 0 0-102.4 102.4v256a102.4 102.4 0 0 0 102.4 102.4h256a102.4 102.4 0 0 0 102.4-102.4V102.4a102.4 102.4 0 0 0-102.4-102.4z m0 332.8a25.6 25.6 0 0 1-25.6 25.6H128a25.6 25.6 0 0 1-25.6-25.6V128a25.6 25.6 0 0 1 25.6-25.6h204.8a25.6 25.6 0 0 1 25.6 25.6zM921.6 0H665.6a102.4 102.4 0 0 0-102.4 102.4v256a102.4 102.4 0 0 0 102.4 102.4h256a102.4 102.4 0 0 0 102.4-102.4V102.4a102.4 102.4 0 0 0-102.4-102.4z m0 332.8a25.6 25.6 0 0 1-25.6 25.6h-204.8a25.6 25.6 0 0 1-25.6-25.6V128a25.6 25.6 0 0 1 25.6-25.6h204.8a25.6 25.6 0 0 1 25.6 25.6zM358.4 563.2H102.4a102.4 102.4 0 0 0-102.4 102.4v256a102.4 102.4 0 0 0 102.4 102.4h256a102.4 102.4 0 0 0 102.4-102.4V665.6a102.4 102.4 0 0 0-102.4-102.4z m0 332.8a25.6 25.6 0 0 1-25.6 25.6H128a25.6 25.6 0 0 1-25.6-25.6v-204.8a25.6 25.6 0 0 1 25.6-25.6h204.8a25.6 25.6 0 0 1 25.6 25.6zM921.6 563.2H665.6a102.4 102.4 0 0 0-102.4 102.4v256a102.4 102.4 0 0 0 102.4 102.4h256a102.4 102.4 0 0 0 102.4-102.4V665.6a102.4 102.4 0 0 0-102.4-102.4z m0 332.8a25.6 25.6 0 0 1-25.6 25.6h-204.8a25.6 25.6 0 0 1-25.6-25.6v-204.8a25.6 25.6 0 0 1 25.6-25.6h204.8a25.6 25.6 0 0 1 25.6 25.6z" p-id="13660" fill="currentColor"></path></svg>`}
                    </a>
                </div>`);
            link.打开位置 = openPosition;
            link.url = url;
            linkObj.click(() => {
                this.#OpenUrl(link);
            });
            $(this.Container).find(".zl-bar-ul").append(linkObj);
        })
    }

    async #LoadPersonalCustomLink() {
        let links = await this.#GetData("ba7ce404-ed16-4ec4-a4e3-dc485739a43f", "c06a43d7-6cdb-4f17-ad4a-239c1e9c300e");
        this.#customLinks = links;
        this.#currentLink = null;
        $(this.Container).find(".zl-bar-custom").html("");
        links.forEach(link => {
            let icon = link["ccf1b999-31a2-4849-8c72-029e8e571278"];
            let name = link["detail_name"];
            let url = link["ad31ac22-a98d-4cee-9fa9-bf9754e18cf5"];
            let openPosition = link["01029cb6-e2d9-4633-8088-6198139c98b6"];
            let linkObj = $(`<div class="zl-bar-li" title="${name}" data-id="${link.resource_detail_id}">
                    <a class="zl-bar-li-svg">
                        ${icon ? icon : `<svg t="1747877675225" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="13659" width="20" height="20"><path d="M358.4 0H102.4a102.4 102.4 0 0 0-102.4 102.4v256a102.4 102.4 0 0 0 102.4 102.4h256a102.4 102.4 0 0 0 102.4-102.4V102.4a102.4 102.4 0 0 0-102.4-102.4z m0 332.8a25.6 25.6 0 0 1-25.6 25.6H128a25.6 25.6 0 0 1-25.6-25.6V128a25.6 25.6 0 0 1 25.6-25.6h204.8a25.6 25.6 0 0 1 25.6 25.6zM921.6 0H665.6a102.4 102.4 0 0 0-102.4 102.4v256a102.4 102.4 0 0 0 102.4 102.4h256a102.4 102.4 0 0 0 102.4-102.4V102.4a102.4 102.4 0 0 0-102.4-102.4z m0 332.8a25.6 25.6 0 0 1-25.6 25.6h-204.8a25.6 25.6 0 0 1-25.6-25.6V128a25.6 25.6 0 0 1 25.6-25.6h204.8a25.6 25.6 0 0 1 25.6 25.6zM358.4 563.2H102.4a102.4 102.4 0 0 0-102.4 102.4v256a102.4 102.4 0 0 0 102.4 102.4h256a102.4 102.4 0 0 0 102.4-102.4V665.6a102.4 102.4 0 0 0-102.4-102.4z m0 332.8a25.6 25.6 0 0 1-25.6 25.6H128a25.6 25.6 0 0 1-25.6-25.6v-204.8a25.6 25.6 0 0 1 25.6-25.6h204.8a25.6 25.6 0 0 1 25.6 25.6zM921.6 563.2H665.6a102.4 102.4 0 0 0-102.4 102.4v256a102.4 102.4 0 0 0 102.4 102.4h256a102.4 102.4 0 0 0 102.4-102.4V665.6a102.4 102.4 0 0 0-102.4-102.4z m0 332.8a25.6 25.6 0 0 1-25.6 25.6h-204.8a25.6 25.6 0 0 1-25.6-25.6v-204.8a25.6 25.6 0 0 1 25.6-25.6h204.8a25.6 25.6 0 0 1 25.6 25.6z" p-id="13660" fill="currentColor"></path></svg>`}
                    </a>
                </div>`);
            link.打开位置 = openPosition;
            link.url = url;
            linkObj.click(() => {
                this.#OpenUrl(link);
            });
            $(this.Container).find(".zl-bar-custom").append(linkObj);
        })
    }

    async #GetData(resId, viewId) {
        let ret = await asyncHrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify({
            "resTypeId": resId,
            "viewId": viewId,
            "row": 0,
            "source": "资源类型",
            "matching": []
        }), "", { "udsCode": webapi.orgUdsCode });
        let { Data, Success } = ret;
        if (!Success) {
            return false;
        }
        return Data;
    }

    #OpenUrl(link) {
        if (this.#ClickEvent) {
            this.#ClickEvent(link);
        }
    }

    #Expression(expression) {
        try {
            let expressionStatment = Expression.DecodeExpCode(expression);// JSON.parse(decodeURIComponent(expression));
            if (expressionStatment) {
                return Expression.Execute(expressionStatment, {
                    viewInfo: null,
                }, null);
            } else {
                return "";
            }
        } catch (e) {
            zlHint.ShowError("侧边栏链接表达式解析失败，请检查表达式", e);
            return "";
        }
    }

    static {
        //自动注册，必须放在类的最后
        zlHtmlElement.zlCustomRegister('zl-bar', ZLBar);
    }
}

//zlHtmlElement.zlCustomRegister("zl-bar", ZLBar);