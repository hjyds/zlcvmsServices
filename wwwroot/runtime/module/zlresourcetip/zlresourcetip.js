import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { HrsStandardConcept } from '/runtime/api/hrsqmapi.js?v=[import-ver]';
import { publicConstVar } from "/runtime/utils/resconstvar.js?v=[import-ver]";

export class zlResourcetip extends zlHrsElement {

    constructor() {
        super();
    }

    static links = {
        css: ["/runtime/module/zlresourcetip/zlresourcetip.css?v=[import-ver]"],
        js: [],
    }

    #hasTip = false;
    #power = null;
    #timerIndex = 0;
    #tipIndex = null;
    #closeSign = true; // 是否关闭标志

    #option = {
        column: null,
        value: "",
        isTitle: true,
        editAfterShow: true, // 是否编辑后显示
    }
    set option(opt) {
        this.#option = { ...this.#option, ...opt };
        let isTitle = this.#option.isTitle; // 是否应用标题
        let data = null;
        if (isTitle) {
            data = this.getTitleTip();
        } else {
            data = this.getContentTip();
        }
        if (!data) {
            this.classList.add("resourcetip-hide")
        }
    }

    get option() {
        return this.#option;
    }

    getTitleTip() {
        let column = this.option.column;
        let data = null;
        let isCheckType = column.data_base_type_id === publicConstVar.数据基类.是否; //判断是否为是否类型
        let val = column.column_prop_id;
        if (isCheckType) {
            data = HrsStandardConcept.GetPropValueObjectById(val);
            if (Array.isArray(data) && data.length > 0) {
                data = data.map(a => this.#getTipsData(a.resource_detail_id));
            }
        }
        if (!data) {
            data = HrsStandardConcept.GetStandardConceptById(val);
        }
        return data;
    }

    getContentTip() {
        let val = this.option.value;
        return HrsStandardConcept.GetStandardConceptById(val);
    }

    connectedCallback() {
        this.#CreateDom();
    }

    #CreateDom() {
        let _this = this;
        var svg = `<svg t="1747797847212" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="28839" width="18" height="18"><path d="M512 204.8c168.96 0 307.2 138.24 307.2 307.2s-138.24 307.2-307.2 307.2-307.2-138.24-307.2-307.2 138.24-307.2 307.2-307.2m0-51.2c-197.12 0-358.4 161.28-358.4 358.4s161.28 358.4 358.4 358.4 358.4-161.28 358.4-358.4-161.28-358.4-358.4-358.4z" fill="currentColor" p-id="28840"></path><path d="M550.4 368.64m-38.4 0a38.4 38.4 0 1 0 76.8 0 38.4 38.4 0 1 0-76.8 0Z" fill="currentColor" p-id="28841"></path><path d="M486.4 716.8c-7.68 0-15.36-2.56-20.48-7.68-5.12-5.12-7.68-15.36-5.12-23.04l38.4-179.2c-10.24 7.68-23.04 5.12-30.72-2.56-10.24-10.24-12.8-25.6-2.56-35.84 30.72-33.28 66.56-35.84 71.68-33.28 7.68 0 15.36 5.12 20.48 10.24 5.12 5.12 7.68 12.8 5.12 20.48l-38.4 179.2c7.68-5.12 20.48-5.12 28.16 0 12.8 7.68 15.36 23.04 7.68 35.84-25.6 30.72-66.56 35.84-74.24 35.84z" fill="currentColor" p-id="28842"></path></svg>`;
        _this.innerHTML = `<div class="select-info">${svg}`;
        _this.querySelector('.select-info').onmouseenter = (e) => {
            e.stopPropagation();
            e.preventDefault();
            _this.mouseenterEvent(this);
        }

        _this.querySelector('.select-info').onmouseleave = (e) => {
            _this.mouseleaveEvent(this);
        }
    }

    mouseenterEvent(ele = null) {
        let _this = this;
        if (_this.#tipIndex !== undefined) {
            layer.close(_this.#tipIndex);
            _this.#hasTip = false;
        }
        if (_this.#hasTip) return;
        this.#timerIndex = setTimeout(() => {
            if (document.contains($(ele)[0]) === false) return this.mouseleaveEvent();
            _this.#tipIndex = layer.tips(_this.#changeInfo(), ele ? $(ele) : $(_this.querySelector('.select-info')), {
                tips: [1, 'var(--ContentAccent1)'],
                time: 0,
                area: ['auto', 'auto'],
                success(ele, index) {
                    let closeTimerIndex;

                    ele.on("mouseenter", (e) => {
                        clearTimeout(closeTimerIndex);
                        _this.#closeSign = false;
                    })

                    ele.on("mouseleave", (e) => {
                        _this.#closeSign = true;
                        closeTimerIndex = setTimeout(() => {
                            layer.close(index);
                        }, 500);
                    })

                    if (ele.find("svg.search").length > 0) {
                        ele.find("svg.search").on("click", function (e) {
                            e.stopPropagation();
                            e.preventDefault();
                            let id = e.target.dataset.id
                            _this.openReadOnly(id);
                        });
                    }
                    if (ele.find("svg.add").length > 0) {
                        ele.find("svg.add")[0].onclick = function (e) {
                            e.stopPropagation();
                            e.preventDefault();
                            _this.openAdd();
                        }
                    }
                    _this.#hasTip = true;
                },
                end() {
                    _this.#hasTip = false;
                    _this.#closeSign = true;
                }
            });
        }, 500);
    }

    mouseleaveEvent() {
        let _this = this;
        clearTimeout(_this.#timerIndex);
        setTimeout(() => {
            if (_this.#closeSign === false) return;
            layer.close(_this.#tipIndex);
            this.#closeSign = true;
        }, 500)
    }

    #changeInfo() {
        let isTitle = this.option.isTitle; // 是否应用标题
        let data = null;
        let column = this.option.column;
        if (isTitle) {
            data = this.getTitleTip();
        } else {
            data = this.getContentTip();
        }
        if (!data) {
            let tipMsg = column.column_prop_remark ? column.column_prop_remark : column.column_display_name;
            let svg = `<svg t="1747807138271" class="icon add" style="position: relative;top: -1px;margin-left: 4px;cursor: pointer;" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="15837" width="16" height="16"><path d="M480 64A416.64 416.64 0 0 0 64 480 416.64 416.64 0 0 0 480 896 416.64 416.64 0 0 0 896 480 416.64 416.64 0 0 0 480 64z m0 64C674.752 128 832 285.248 832 480S674.752 832 480 832A351.552 351.552 0 0 1 128 480C128 285.248 285.248 128 480 128zM448 320v128H320v64h128v128h64V512h128V448H512V320z" fill="currentColor" p-id="15838"></path></svg>`;
            return `<div class='tip-info'>${tipMsg}${svg}</div>`;
        } else {
            let isCheckType = column.data_base_type_id === publicConstVar.数据基类.是否; //判断是否为是否类型
            let tipInfos = Array.isArray(data) ? data : [data];
            let propValues = null;
            if (isCheckType) {
                propValues = HrsStandardConcept.GetPropValueObjectById(column.column_prop_id);
            }
            if (tipInfos.length > 0) {
                return tipInfos.map(tipInfo => {
                    let name = "概念名称：" + (tipInfo["9f583443-2523-449d-8dee-b131ab3735a1"] ?? "") + `<svg data-id="${tipInfo.resource_detail_id}" t="1747636603879" class="icon search" style="position: relative;top: -2px;margin-left: 4px;cursor: pointer;" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2844" width="14" height="14"><path d="M714.2309 207.350669a358.255878 358.255878 0 0 0-506.857192 0A358.255878 358.255878 0 0 0 460.802304 819.163138a357.55191 357.55191 0 0 0 253.428596-104.955277A357.039933 357.039933 0 0 0 819.186177 460.779265a357.039933 357.039933 0 0 0-104.955277-253.428596zM0.023039 460.779265a460.779265 460.779265 0 1 1 921.55853 0A460.779265 460.779265 0 0 1 0.023039 460.779265z m1006.22672 545.575449a59.837307 59.837307 0 0 1-84.860182 0l-84.732187-84.860181a59.901304 59.901304 0 1 1 84.860182-84.860182l84.860181 84.732188a60.029299 60.029299 0 0 1-0.127994 84.988175z" fill="currentColor" p-id="2845"></path></svg>`;
                    let note = "概念定义：" + (tipInfo["1bf6f20f-0cb3-4c11-b1bb-d3a9242d5978"] ?? "");
                    let html = "<div class='tip-info tip-info-top'>" + name + "</div><div class='tip-info-two'>" + note + "</div>";
                    if (isCheckType && propValues) {
                        let propVal = propValues.find(a => a["resource_detail_id"] === tipInfo["resource_detail_id"]);
                        if (propVal) {
                            html += `<div class='tip-info-two'>${column.column_display_name}：${(propVal["4a256a68-3e1f-4a8f-82ab-d587580e8bd4"] ?? "")}</div>`;

                        }
                    }
                    return html;
                }).join("")
            } else {
                return ""
            }
        }
    }

    /**
     * 获取提示数据
     */
    #getTipsData(id) {
        return HrsStandardConcept.GetStandardConceptById(id);
    }

    openReadOnly(id) {
        let _this = this;
        let curInfo = _this.#getTipsData(id);
        top.sideLayer.open({
            title: "标准概念",
            type: 1,
            moveOut: true,
            shade: 0.3,
            zIndex: 9,
            btn: null,
            content: `<div class="zl-layui"><div class="pos-edit-side"><svg t="1740363458209" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="1613" width="16" height="16"><path d="M509.714286 676.571429l66.285714-66.285714-86.857143-86.857143-66.285714 66.285714 0 32 54.857143 0 0 54.857143 32 0zM761.142857 265.142857q-9.142857-9.142857-18.857143 0.571429l-200 200q-9.714286 9.714286-0.571429 18.857143t18.857143-0.571429l200-200q9.714286-9.714286 0.571429-18.857143zM806.857143 604.571429l0 108.571429q0 68-48.285714 116.285714t-116.285714 48.285714l-475.428571 0q-68 0-116.285714-48.285714t-48.285714-116.285714l0-475.428571q0-68 48.285714-116.285714t116.285714-48.285714l475.428571 0q36 0 66.857143 14.285714 8.571429 4 10.285714 13.142857 1.714286 9.714286-5.142857 16.571429l-28 28q-8 8-18.285714 4.571429-13.142857-3.428571-25.714286-3.428571l-475.428571 0q-37.714286 0-64.571429 26.857143t-26.857143 64.571429l0 475.428571q0 37.714286 26.857143 64.571429t64.571429 26.857143l475.428571 0q37.714286 0 64.571429-26.857143t26.857143-64.571429l0-72q0-7.428571 5.142857-12.571429l36.571429-36.571429q8.571429-8.571429 20-4t11.428571 16.571429zM752 182.857143l164.571429 164.571429-384 384-164.571429 0 0-164.571429zM1005.714286 258.285714l-52.571429 52.571429-164.571429-164.571429 52.571429-52.571429q16-16 38.857143-16t38.857143 16l86.857143 86.857143q16 16 16 38.857143t-16 38.857143z" p-id="1614" fill="currentColor"></path></svg></div>
                            <zl-form class="zl-form" data-allowswitchdomain=""></zl-form></div>`,
            success: function (layero, index) {
                let zlForm = layero.find("zl-form")[0];
                let readview = HrsStandardConcept.GetEditViewInfo("fcf68b5d-829c-4b50-909c-c6326123c185", "63e8ad9d-57cc-47b3-8ac6-1eea6e8d43f5", curInfo.resource_detail_id); //HrsStandardConcept.GetReadOnlyViewInfo("fcf68b5d-829c-4b50-909c-c6326123c185");
                const ViewShows = readview.ViewShows;
                if (ViewShows.length > 0) {
                    const findShow = ViewShows.find(m => m.ViewShowId === "63e8ad9d-57cc-47b3-8ac6-1eea6e8d43f5");
                    if (findShow) {
                        const prop = findShow.Prop;
                        zlForm.ownerContextObj = _this;
                        const option = {
                            view: readview,
                            viewShow: findShow,    //展现
                            prop: prop,    //展现属性
                            data: curInfo
                        }
                        zlForm.option = option;
                    }
                }
                let zlIcon = layero.find(".pos-edit-side")[0];
                zlIcon.onclick = (e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    let resViewId = "6c4765a8-7cee-429f-b878-f25102bcb670";
                    let disPlayId = "cb8d86b1-1664-44e7-b103-f6c11f810e0c";
                    let resDetailId = curInfo.resource_detail_id;
                    let detailData = curInfo;
                    detailData.save_sign = 1;
                    let viewInfo = HrsStandardConcept.GetEditViewInfo(resViewId, disPlayId, resDetailId);
                    _this.#power = viewInfo.authority_type;
                    const ViewShows = viewInfo.ViewShows;
                    if (ViewShows.length > 0) {
                        const findShow = ViewShows[0];
                        if (findShow) {
                            const prop = findShow.Prop;
                            zlForm.ownerContextObj = _this;
                            const option = {
                                viewShow: findShow,    //展现
                                customView: null,
                                prop: prop,    //展现属性
                                view: viewInfo,
                                onResult: (arg) => {
                                    for (let i in arg) {
                                        if (detailData[i] !== undefined) {
                                            detailData[i] = arg[i];
                                        }
                                    }
                                },
                                type: "资源明细",
                                data: detailData
                            }
                            zlForm.option = option;
                        }
                    }
                }
            }
        })
    }

    openAdd() {
        let _this = this;
        let id = HrsStandardConcept.SaveStandardConcept(this.option.column.column_prop_id);
        let curInfo = HrsStandardConcept.GetStandardConceptById(id);
        if (id === false || !curInfo) return;
        top.sideLayer.open({
            title: "标准概念",
            type: 1,
            moveOut: true,
            shade: 0.3,
            zIndex: 9,
            btn: null,
            content: `<div class="zl-layui"><div class="pos-edit-side"><svg t="1740363458209" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="1613" width="16" height="16"><path d="M509.714286 676.571429l66.285714-66.285714-86.857143-86.857143-66.285714 66.285714 0 32 54.857143 0 0 54.857143 32 0zM761.142857 265.142857q-9.142857-9.142857-18.857143 0.571429l-200 200q-9.714286 9.714286-0.571429 18.857143t18.857143-0.571429l200-200q9.714286-9.714286 0.571429-18.857143zM806.857143 604.571429l0 108.571429q0 68-48.285714 116.285714t-116.285714 48.285714l-475.428571 0q-68 0-116.285714-48.285714t-48.285714-116.285714l0-475.428571q0-68 48.285714-116.285714t116.285714-48.285714l475.428571 0q36 0 66.857143 14.285714 8.571429 4 10.285714 13.142857 1.714286 9.714286-5.142857 16.571429l-28 28q-8 8-18.285714 4.571429-13.142857-3.428571-25.714286-3.428571l-475.428571 0q-37.714286 0-64.571429 26.857143t-26.857143 64.571429l0 475.428571q0 37.714286 26.857143 64.571429t64.571429 26.857143l475.428571 0q37.714286 0 64.571429-26.857143t26.857143-64.571429l0-72q0-7.428571 5.142857-12.571429l36.571429-36.571429q8.571429-8.571429 20-4t11.428571 16.571429zM752 182.857143l164.571429 164.571429-384 384-164.571429 0 0-164.571429zM1005.714286 258.285714l-52.571429 52.571429-164.571429-164.571429 52.571429-52.571429q16-16 38.857143-16t38.857143 16l86.857143 86.857143q16 16 16 38.857143t-16 38.857143z" p-id="1614" fill="currentColor"></path></svg></div>
                            <zl-form class="zl-form" data-allowswitchdomain=""></zl-form></div>`,
            success: function (layero, index) {
                let zlForm = layero.find("zl-form")[0];
                let resViewId = "6c4765a8-7cee-429f-b878-f25102bcb670";
                let disPlayId = "cb8d86b1-1664-44e7-b103-f6c11f810e0c";
                let resDetailId = id;
                let detailData = curInfo;
                detailData.save_sign = 1;
                let viewInfo = HrsStandardConcept.GetEditViewInfo(resViewId, disPlayId, resDetailId);
                const ViewShows = viewInfo.ViewShows;
                if (ViewShows.length > 0) {
                    const findShow = ViewShows[0];
                    if (findShow) {
                        const prop = findShow.Prop;
                        zlForm.ownerContextObj = _this;
                        const option = {
                            viewShow: findShow,    //展现
                            customView: null,
                            prop: prop,    //展现属性
                            view: viewInfo,
                            onResult: (arg) => {
                                for (let i in arg) {
                                    if (detailData[i] !== undefined) {
                                        detailData[i] = arg[i];
                                    }
                                }
                                _this.option.editAfterShow === true && _this.classList.remove("resourcetip-hide");
                            },
                            type: "资源明细",
                            data: detailData
                        }
                        zlForm.option = option;
                    }
                }
            }
        })
    }

    GetPowerState() {
        return this.#power;
    }

    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-resourcetip', zlResourcetip);
    }
}

//zlHtmlElement.zlCustomRegister('zl-resourcetip',
//    zlResourcetip
//)