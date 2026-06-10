export class DialogExtend {
    static Extend() {

        //同步的消息框 使用前需要加await showDiagAlert('')
        window.zlMsgBox = {
            //弹出提示框
            Show: function (msg, para) {
                return new Promise(function (resolve, reject) {
                    para = para || {};
                    let btns = para.btn == undefined ? [] : para.btn;
                    for (let i = 1; i < btns.length + 1; i++) {
                        if (i === 0) continue;
                        let btn = "btn" + i;
                        para[btn] = function (index, layero) {
                            layer.close(index);
                            resolve(i);
                        }
                    };
                    para.closeBtn = 0,
                        para.success = function (layero) {
                            try {
                                var btn = layero[0].getElementsByClassName('layui-layer-btn')[0].getElementsByTagName('A')[0];
                                btn.href = 'javascript:void(0)';
                                btn.focus();
                            } catch (e) { }
                        }
                    para.yes = function (index, layero) {
                        layer.close(index);
                        resolve(1);
                    }
                    para.cancel = function (index, layero) {
                        resolve(0);
                    }
                    layer.alert(msg, para);
                });
            },
            Prompt: function (msg, value, para) {
                return new Promise(function (resolve, reject) {
                    layer.prompt({
                        title: msg,
                        formType: 2,  // 0为单行输入框，1为密码框，2为多行文本框
                        content: `<input type="text" id="promptInput" style="width:100%;height:25px;" value="${value}"></textarea>`,
                        maxlength: 100,  // 输入字符限制（可选）
                        area: ['400px', '150px'],  // 弹窗尺寸（可选）
                        yes: function (index, layero) {

                            let value = $('#promptInput').val();
                            if (!value) {
                                layer.msg('内容不能为空', { icon: 2 });
                                return false;  // 阻止关闭弹窗
                            }
                            layer.close(index);  // 关闭弹窗
                            resolve(value);
                        },
                        btn2: function (index, layero) {
                            layer.close(index);
                            resolve("");
                        }
                    });
                });
            },
            Open: function (para) {
                return new Promise(function (resolve, reject) {
                    let callYes = para.yes;
                    let callCancel = para.cancel;
                    let callBtn2 = para.btn2;
                    let endBtn = para.end;

                    para.cancel = function (index, layero) {
                        if (typeof (callCancel) == "function") callCancel(index, layero);
                        resolve(0);
                    }
                    para.yes = function (index, layero) {
                        if (typeof (callYes) == "function") callYes(index, layero);
                        resolve(1);
                    }
                    para.btn2 = function (index, layero) {
                        if (typeof (callBtn2) == "function") callBtn2(index, layero);
                        resolve(0);
                    }
                    para.end = function () {
                        if (typeof (endBtn) == "function") endBtn();
                        resolve(0);
                    }
                    layer.open(para);
                });
            },
            Sure: function (msg, para) {
                return new Promise(function (resolve, reject) {
                    layer.confirm(msg, {
                        btn: ['确定', '取消'],
                        icon: 3,
                        title: '提示',
                        area: ['auto', 'auto']
                    },
                        function (index, layero) {
                            layer.close(index);
                            setTimeout(function () {
                                resolve(1);
                            }, 10);
                        },
                        function (index) {
                            layer.close(index);
                            setTimeout(function () {
                                resolve(0);
                            }, 10);
                        });
                });
            },
            Confirm: function (msg, btnNams) {

                return new Promise(function (resolve, reject) {
                    layer.confirm(msg, {
                        btn: btnNams,
                        icon: 3,
                        title: '提示',
                        area: ['auto', 'auto'],
                        btn3: function (index, layero) {
                            layer.close(index);
                            setTimeout(function () {
                                resolve(3);
                            }, 10);
                        },
                        btn4: function (index, layero) {
                            layer.close(index);
                            setTimeout(function () {
                                resolve(4);
                            }, 10);
                        },
                    },
                        function (index, layero) {
                            layer.close(index);
                            setTimeout(function () {
                                resolve(1);
                            }, 10);
                        },
                        function (index, layero) {
                            layer.close(index);
                            setTimeout(function () {
                                resolve(2);
                            }, 10);
                        });
                });
            },
            iframeAuto: function (layero, idnex) {
                let iframe_h = layero.find('iframe')[0].contentWindow.$('html').outerHeight()
                    , n = layero
                    , title_h = n.find(".layui-layer-title").outerHeight() || 0
                    , btn_h = n.find(".layui-layer-btn").outerHeight() || 0;

                //外层layer高度等于容器高度加上头尾
                let layer_h = iframe_h + title_h + btn_h;
                let max_h = 600;
                //如果高度超过max_h就设置为max_h，容器高度因为有头和尾，需要减去
                if (layer_h > max_h) {
                    iframe_h = max_h - title_h - btn_h;
                    layer_h = max_h;
                }
                n.css({
                    height: layer_h
                });
                n.find("iframe").css({
                    height: iframe_h
                });
                this.reset(layero);
            },
            //重置layer的位置
            reset: function (layero) {
                var e = {};
                e.config = this;
                e.layero = layero;
                var g = $(window);
                var t = e.config,
                    i = e.layero,
                    n = [i.outerWidth(), i.outerHeight()],
                    a = "object" == typeof t.offset;
                e.offsetTop = (g.height() - n[1]) / 2,
                    e.offsetLeft = (g.width() - n[0]) / 2,
                    a ? (e.offsetTop = t.offset[0], e.offsetLeft = t.offset[1] || e.offsetLeft) : "auto" !== t.offset && ("t" === t.offset ? e.offsetTop = 0 : "r" === t.offset ? e.offsetLeft = g.width() - n[0] : "b" === t.offset ? e.offsetTop = g.height() - n[1] : "l" === t.offset ? e.offsetLeft = 0 : "lt" === t.offset ? (e.offsetTop = 0, e.offsetLeft = 0) : "lb" === t.offset ? (e.offsetTop = g.height() - n[1], e.offsetLeft = 0) : "rt" === t.offset ? (e.offsetTop = 0, e.offsetLeft = g.width() - n[0]) : "rb" === t.offset ? (e.offsetTop = g.height() - n[1], e.offsetLeft = g.width() - n[0]) : e.offsetTop = t.offset),
                    t.fixed || (e.offsetTop = /%$/.test(e.offsetTop) ? g.height() * parseFloat(e.offsetTop) / 100 : parseFloat(e.offsetTop), e.offsetLeft = /%$/.test(e.offsetLeft) ? g.width() * parseFloat(e.offsetLeft) / 100 : parseFloat(e.offsetLeft), e.offsetTop += g.scrollTop(), e.offsetLeft += g.scrollLeft()),
                    "min" === i.data("maxminStatus") && (e.offsetTop = g.height() - (i.find(u[1]).outerHeight() || 0), e.offsetLeft = i.css("left")),
                    i.css({
                        top: e.offsetTop,
                        left: e.offsetLeft
                    });
            },
        }

        //顶层弹窗处理
        function getTopWindow() {
            let root = window;
            let lastRoot = window;

            while (root != root.parent) {

                try {
                    lastRoot = root;
                    if (root.parent.origin != root.origin) break;
                }
                catch (err) {
                    break;
                }
                root = root.parent;
            }

            return lastRoot;
        }

        const topWindow = getTopWindow();
        window.topLayer = topWindow?.layer ? topWindow.layer : window.layer;

        window.SidePosType = {
            pageRight: 1,
            documentRight: 2,
            documentLeft: 3,
            documentCenter: 4,
        }

        const LeftSideWidth = "30%";
        const RightSideWidth = "30%";

        //侧边弹窗处理
        window.sideLayer = {
            mobileOpen(option) {
                // type 1-底部弹出，2-跳转
                const { type, url, size = "大", title = "" } = option;
                if (type === 1) {
                    let basesizecss = "js_dialog weui-half-screen-dialog weui-half-screen-dialog_show";
                    if (size === "大") {
                        basesizecss += " weui-half-screen-dialog_large";
                    } else if (size === "中") {
                        basesizecss += " weui-bottom-fixed-opr-page";
                    }
                    const dialogPageEle = document.createElement('div');
                    dialogPageEle.className = "js_dialog_wrap";
                    dialogPageEle.innerHTML = `
                    <div class="js_close weui-mask"></div>
                    <div class="${basesizecss}">
                        <div class="weui-half-screen-dialog__hd">
                            <div class="weui-half-screen-dialog__hd__side">
                            </div>
                            <div class="weui-half-screen-dialog__hd__main">
                            <strong class="weui-half-screen-dialog__title" id="js_title1">${title}</strong>
                            </div>
                            <div class="weui-half-screen-dialog__hd__side">
                            <button class="js_close weui-btn_icon weui-wa-hotarea" wah-hotarea="click">关闭<i class="weui-icon-close-thin"></i></button>
                            </div>
                        </div>
                        <div class="weui-half-screen-dialog__bd">
                            <iframe src="${url}" style="width:100%;height:calc(100% - 5px);border:none;"></iframe>
                        </div>
                    </div>
                    `;
                    dialogPageEle.querySelectorAll('.js_close').forEach(btn => {
                        btn.addEventListener('click', () => {
                            dialogPageEle.remove();
                        });
                    });
                    document.body.appendChild(dialogPageEle);
                } else if (type === 2) {
                    window.location.href = url;
                }
            },

            //弹窗
            open(option) {
                let pupPara = {};
                // 计算动态高度
                let height;

                let posType = option.posType;
                if (!posType) posType = SidePosType.pageRight;

                if (posType == SidePosType.pageRight) {
                    let normalAreaEle = document.getElementById("normalArea");
                    if (normalAreaEle) {
                        height = (window.innerHeight - normalAreaEle.getClientRects()[0].top - 40) + "px";
                    } else {
                        let contentAreaEle = document.getElementById("contentArea");
                        height = (window.innerHeight - contentAreaEle.offsetTop) + 'px';
                    }

                    delete option.area;
                    pupPara.area = [RightSideWidth, height];
                    pupPara.offset = 'rb';
                }
                else if (posType == SidePosType.documentRight || posType == SidePosType.documentLeft) {
                    let headerElement = document.getElementById("header");
                    height = window.innerHeight + "px";
                    if (headerElement) {
                        height = (window.innerHeight - headerElement.clientHeight) + "px";
                    }

                    delete option.area;


                    if (posType == SidePosType.documentRight) {
                        pupPara.area = [RightSideWidth, height];
                        pupPara.offset = 'rb';
                    }
                    else {
                        pupPara.area = [LeftSideWidth, height];

                        let barElement = document.getElementById("bar");
                        let leftOffset = "0px";
                        if (barElement) {
                            leftOffset = barElement.clientWidth + "px";
                        }

                        let topOffset = "0px";
                        if (headerElement) {
                            topOffset = headerElement.clientHeight + "px";
                        }

                        pupPara.offset = [topOffset, leftOffset];
                    }
                }
                else {
                    //文档中心弹出
                    pupPara.area = ['80%', '80%'];
                }


                pupPara.shade = 0.1;
                pupPara.shadeClose = true; // 点击遮罩区域，关闭弹层


                //pupPara.closeBtn = 0;
                pupPara.maxmin = false; // 允许全屏最小化
                //pupPara.anim = 'slideLeft';
                pupPara.move = false;
                pupPara.id = 'zl-sidebar-' + uuid();
                pupPara.skin = "no-header";


                let curOption = { ...pupPara, ...option };

                let successCb = curOption.success;

                curOption.success = function (layero, index) {
                    //layero[0].classList.add("no-header");
                    if (successCb) successCb(layero, index);

                    if (posType != SidePosType.documentCenter) {
                        ZlSideSpliter({ container: layero[0], posType });
                    }
                }

                layer.open(curOption);
            }
        }

        function ZlSideSpliter({ container, posType }) {
            let isStart = false;
            let startLeftPos = 0;
            let containerEle = container;
            let startContainerWidth = 0;
            let startClientWidth = 0;
            let maxWidth = (document.querySelector('#contentArea')?.clientWidth ?? document.body.clientWidth) - 20;
            let minWidth = 200;

            let slipterEle = createSideSpliter();
            slipterEle.addEventListener('mousedown', mouseDownEvent);

            containerEle.appendChild(slipterEle)

            function createSideSpliter() {
                let spliterEle = document.createElement('div');
                spliterEle.className = 'layer-split-line';
                if (posType === SidePosType.documentLeft) {
                    spliterEle.setAttribute("style", `right: -8px; left: auto;`);
                }
                return spliterEle;
            }

            function mouseDownEvent(e) {
                isStart = true;
                e.preventDefault();
                startContainerWidth = containerEle.clientWidth;
                startClientWidth = document.body.clientWidth;
                startLeftPos = e.clientX;
                containerEle.querySelector('.layui-layer-content').style.pointerEvents = 'none';
                if (posType === SidePosType.documentLeft) {
                    document.addEventListener('mousemove', mouseMoveLeftEvent);
                } else {
                    document.addEventListener('mousemove', mouseMoveEvent);
                }
                document.addEventListener('mouseup', mouseUpEvent);
            }

            function mouseMoveLeftEvent(e) {
                if (!isStart) return;
                e.preventDefault();
                let curLeftPost = e.clientX;
                let diff = curLeftPost - startLeftPos;
                let diffWidth = startContainerWidth + diff;
                if (diffWidth > maxWidth) {
                    diffWidth = maxWidth;
                } else if (diffWidth < minWidth) {
                    diffWidth = minWidth;
                }
                containerEle.style.width = diffWidth + 'px';
            }

            function mouseMoveEvent(e) {
                if (!isStart) return;
                e.preventDefault();
                let curLeftPost = e.clientX;
                let diff = startLeftPos - curLeftPost;
                let diffWidth = startContainerWidth + diff;
                if (diffWidth > maxWidth) {
                    diffWidth = maxWidth;
                } else if (diffWidth < minWidth) {
                    diffWidth = minWidth;
                }
                let diffLeft = startClientWidth - diffWidth;
                containerEle.style.width = diffWidth + 'px';
                containerEle.style.left = diffLeft + 'px';
            }

            function mouseUpEvent(e) {
                isStart = false;
                containerEle.querySelector('.layui-layer-content').style.pointerEvents = '';
                if (posType === SidePosType.documentLeft) {
                    document.removeEventListener('mousemove', mouseMoveLeftEvent);
                } else {
                    document.removeEventListener('mousemove', mouseMoveEvent);
                }
                document.removeEventListener('mouseup', mouseUpEvent)
            }
        }



        window.zlErrIdentTag = {
            Component: "component",
            CustomDataType: "CustomDataType",
            Operation: "onAction",
        }



        window.zlHint = {
            list: [],

            allowFeedback: false,//允许快捷反馈问题

            IsShowListDetail: false,
            /**
             * 显示列表明细
             * @returns
             */
            ShowListDetail: function () {
                let _this = this;
                if (_this.list.length <= 0) return;
                if (_this.IsShowListDetail) return;
                let _data = _this.list;

                layer.open({
                    type: 1,
                    title: '错误信息',
                    shade: 0.5,
                    area: ['80%', '80%'],
                    content: `<ul id="detail" class="list-group" style="margin: 8px;"></ul>`,
                    btn: ['清除', '关闭'],
                    success: function (layero, idx) {
                        _this.IsShowListDetail = true;
                        let $detailList = $('#detail');
                        let $items = $('<div></div>');

                        let infoCount = _data.length;
                        if (infoCount > 1000) infoCount = 1000;

                        for (let i = 0; i < infoCount; i++) {

                            let info = _data[i];
                            let icon = (info.type == 0) ? "fa-times-circle" : "fa-warning";
                            let txtIcon = "";
                            if (window.HrsPage) {
                                txtIcon = (info.type == 0) ? "❌" : "⚠️";
                            }

                            let color = (info.type == 0) ? "#e51400" : "#f37c36";
                            let btn = (info.stack) ? `<button class='more btn btn-warning' style='height: 16px;display: inline-flex;align-items: center;border-radius: 15px;color:white;background-color:orange;font-weight:bold;' >∨</button>` : "";
                            let owner = (info.owner) ? `<br><label class='owner' style="color:${color}" >【${info.owner}】</label> ` : "";

                            let $item = $(`<li class='list-group-item list-group-item-action' style="color:${color}; line-height:18px;display:block;border-bottom: 1px solid silver;">
                        <label class='msgTime fa ${icon}' style="color:${color};">&nbsp;${txtIcon}${info.time}</label> ${btn}
                        ${owner}
                        <br>
                        <label class='msgInfo' style="word-break: break-all;color:${color}" >${info.message}</label> 
                        <br>
                        <label class='${(info.stack) ? "stackInfo" : ""}' style="margin-top: 8px;display:none;color:#1088e9;white-space: nowrap;width: 100%;overflow-y: hidden;">执行流程:<br>${(info.stack ?? "").replaceAll('at ', '<br>&emsp; at ')}</label>
                        
                    </li>`);

                            $items.append($item);

                            $item.find(".more").on("click", function () {
                                event.stopPropagation();

                                let $stackInfo = $(event.srcElement).parents("li:first").find(".stackInfo");
                                if ($stackInfo.length > 0) {
                                    if ($stackInfo[0].style.display == "none") {
                                        $stackInfo.show();
                                    }
                                    else {
                                        $stackInfo.hide();
                                    }
                                }
                            });
                        }

                        $detailList.append($items);
                    },
                    btn1: function (index, layero) {
                        let root = zlHint.GetRoot();
                        root.zlHint.list = [];
                        root.zlHint.RefershState();

                        layer.close(index);
                    },
                    btn2: function (index, layero) {
                        layer.close(index);
                    },
                    end: function () {
                        _this.IsShowListDetail = false;
                    }
                });


            },

            /**
             * 
             * @param {any} info
             * @param {any} hintType 0-错误，1-警告，2信息
             * @returns
             */
            ShowHintWindow: function (info, hintType) {
                if (!info) return;

                let message = "";
                let icon = (hintType == 1) ? 0 : (hintType == 2) ? 1 : 2;
                let kind = (hintType == 1) ? "警告" : (hintType == 2) ? "提示" : "错误";
                let titleColor = (hintType == 1) ? "#df800a" : (hintType == 2) ? "#1ec2a7" : "#e85445";


                if (info.message || info.attach) {
                    //message = message + "<b style='color:#636161;'>详细信息：</b>";
                    //if (info.attach) message = message + "<br>" + info.attach;
                    if (info.attach) message = message + info.attach;

                    if (info.message) {
                        if (info.attach) message = message + "<br>";
                        if (info.message === "登录授权已过期！") {
                            message = message + `<span class="alert-danger" style="border: 1px solid;padding: 2px;border:1px dotted;border-radius: 3px;">${info.message}</span>`;
                        }
                        else {
                            message = message + info.message;
                        }
                    }
                }

                if (info.stack) {
                    let btn = '<button id="stack" class="" title="展开执行流程" style="color:orange;border:none;background-color:#efefef;height:20px;display: inline-flex;align-items: center;">∨</button>';
                    message = message + `</br></br><b style='color:#636161;'>执行流程：${btn}</b><div id="stackInfo" style="display:none;">` + info.stack + "</div>";
                }

                //替换所有的换行符
                message = message.replace(/\r\n/g, "<br>")
                message = message.replace(/\n/g, "<br>");
                message = message.replace(/(\r\n)|(\n)/g, '<br>');

                message = "<div style='margin-top: -10px;'>" + (info.srcType ? "<b>" + info.srcType + "</b>" + "<br>" : "") + message + "</div>";

                let btns = ['确定'];
                if (this.allowFeedback) {
                    //非发布环境
                    btns = ['确定', '反馈'];
                }

                let _this = this;
                layer.alert(message, {
                    icon: icon,
                    title: `<i aria-hidden="true" style="color: #37a3b8;"></i><a style="color:${titleColor};">${kind}</a>`,
                    maxWidth: '650px',
                    btn: btns,
                    yes: function (index) {
                        layer.close(index);
                    },
                    btn2: function (index) {
                        //执行反馈处理
                        if (!info.snapshot) {
                            setTimeout(function () {
                                if (!info.snapshot) {
                                    setTimeout(function () {
                                        _this.RegisterBugInfo(info);
                                        layer.close(index);
                                    }, 1000);
                                }
                                else {
                                    _this.RegisterBugInfo(info);
                                    layer.close(index);
                                }
                            }, 1000);
                        }
                        else {
                            _this.RegisterBugInfo(info);
                            layer.close(index);
                        }


                    }
                });

                setTimeout(function () {
                    $("#stack").on("click", function () {

                        let dsp = $("#stackInfo")[0].style.display;
                        if (dsp == "none") {
                            $("#stackInfo").css("display", "");
                        }
                        else {
                            $("#stackInfo").css("display", "none");
                        }
                    });
                }, 1000);
            },

            GetRoot: function () {
                let root = window;
                let lastRoot;

                while (root != root.parent) {

                    try {
                        if (root.zlHint) lastRoot = root;
                        if (root.parent.origin != root.origin) break;
                    }
                    catch (err) {
                        break;
                    }
                    root = root.parent;
                }

                if (!root.zlHint && lastRoot) root = lastRoot;

                return root;
            },

            /**
             * 刷新错误状态提示
             * @returns
             */
            RefershState: function () {
                return;

                let _this = this;
                if (_this.list.length <= 0) {
                    $(".zlstateArea").remove();
                    return;
                }

                let $stateArea = $(".zlstateArea");
                if ($stateArea.length <= 0) {
                    $stateArea = $(`<div class='zlstateArea' style="position:fixed;right:1vw;bottom:0vh;z-index:99999999;">
            <div class="zlerror btn" title="错误" style="display:inline;line-height:8px;opacity: 0.5;border-radius: 25px;background-color: #ffb9b6;height: 22px;text-align: center;">0</div>
            <div class="zlwaring btn" title="警告" style="display:inline;line-height:8px;opacity: 0.5;border-radius: 25px;background-color: #f5cc90;height: 22px;text-align: center;">0</div>
            </div>`);

                    $(document.body).append($stateArea);

                    $stateArea.on("click", function () {
                        _this.ShowListDetail();
                    });
                }

                let errs = _this.list.filter((x) => x.type == "0" || x.type == 0);

                let errCount = errs.length;
                let waringCount = _this.list.length - errs.length;


                $stateArea.find(".zlerror").css("display", (errCount > 0) ? "" : "none");
                $stateArea.find(".zlwaring").css("display", (waringCount > 0) ? "" : "none");

                $stateArea.find(".zlerror").text(errCount);
                $stateArea.find(".zlwaring").text(waringCount);
            },

            /**
             * 获取提醒信息
             * @param {any} args
             * @param {any} capSnapshot 是否采集快照
             * @returns
             */
            GetHintInfo: async function (args, errType, capSnapshot) {
                let len = args.length;
                let err = args[len - 1];

                let msgCount = len - 1;
                if (!err.message) {
                    msgCount = len;
                    err = null;
                }

                let attach = "";
                for (let i = 0; i < msgCount; i++) {
                    let msgItem = args[i];
                    if (msgItem) {
                        if (attach) attach = attach + "<br>";

                        try {
                            if (typeof (msgItem) == "object") {
                                attach = attach + JSON.stringify(msgItem);
                            }
                            else {
                                attach = attach + msgItem;
                            }
                        }
                        catch (err) {
                            attach = attach + msgItem.constructor.name;
                        }
                    }
                }

                if (attach) {
                    if (err) {
                        //err.message = `${msg}<br>${err.message}`;
                        err.attach = attach;
                    }
                    else {
                        err = {
                            message: "",
                            attach: attach,
                            stack: null,
                        }
                    }
                }

                err.owner = window.name;

                //获取错误类型
                try {
                    if (args[1].stack.split("\n")[1].indexOf(zlErrIdentTag.Component) > -1) {
                        err.srcType = "组件错误";
                    } else if (args[1].stack.split("\n")[1].indexOf(zlErrIdentTag.CustomDataType) > -1) {
                        err.srcType = "标签错误";
                    } else if (args[1].stack.split("\n")[1].indexOf(zlErrIdentTag.Operation) > -1) {
                        err.srcType = "操作错误";
                    }
                    else {
                        //err.srcType = "其他";
                        err.srcType = "";
                    }
                } catch (e) {

                }

                err.time = new Date().Format("hh:mm:ss") + " " + performance.now();

                err.type = errType;

                //获取url
                err.url = document.location.href;

                //截取图片
                if (capSnapshot) {
                    err.snapshot = null;
                }
                else {
                    err.snapshot = null;
                }


                return err;
            },

            /**
             * 写入提示信息
             * @param {any} info
             * @param {any} type
             */
            InputInfo: function (info) {
                return;
                this.list.push({
                    time: info.time,
                    message: ((info.attach) ? info.attach + "<br>" : "") + info.message,
                    stack: info.stack,
                    owner: info.owner,
                    url: info.url,
                    srcType: info.srcType,
                    snapshot: info.snapshot,
                    //type: ((type == 0) ? "错误" : "警告"),
                    type: info.type,
                });
            },

            /**
             * 显示错误信息         
             */
            ShowError: async function () {
                let _this = this;
                let err = await this.GetHintInfo(arguments, 0, false);

                if (err.message === "abort") {
                    err.type = 1;
                    console.warn(err.srcType ?? "", (err.attach ?? "").replaceAll("<br>", "\r\n") + " 【执行被外部强制终止】", "\r\n\r\n", err);
                }
                else {
                    console.error(err.srcType ?? "", (err.attach ?? "").replaceAll("<br>", "\r\n"), "\r\n\r\n", err);
                }

                this.ShowHintWindow(err, 0);

                setTimeout(async function () {
                    err.snapshot = null;

                    let root = _this.GetRoot();

                    root.zlHint.InputInfo(err);

                    //更新状态
                    root.zlHint.RefershState();
                }, 300);


            },

            Error: async function () {
                let err = await this.GetHintInfo(arguments, 0, false);

                if (err.message === "abort") {
                    err.type = 1;
                    console.warn(err.srcType ?? "", (err.attach ?? "").replaceAll("<br>", "\r\n") + " 【执行被外部强制终止】", "\r\n\r\n", err);
                }
                else {
                    console.error(err.srcType ?? "", (err.attach ?? "").replaceAll("<br>", "\r\n"), "\r\n\r\n", err);
                }

                let root = this.GetRoot();
                root.zlHint.InputInfo(err);

                //更新状态
                root.zlHint.RefershState();
            },

            /**
             * 显示警告信息
             */
            ShowWaring: async function () {
                let _this = this;
                let err = await this.GetHintInfo(arguments, 1, false);

                console.warn(err.srcType ?? "", (err.attach ?? "").replaceAll("<br>", "\r\n"), "\r\n\r\n", err);
                this.ShowHintWindow(err, 1);

                setTimeout(async function () {
                    err.snapshot = null;

                    let root = _this.GetRoot();
                    root.zlHint.InputInfo(err);

                    //更新状态
                    root.zlHint.RefershState();

                }, 300);
            },

            Waring: async function () {
                let err = await this.GetHintInfo(arguments, 1, false);

                console.warn(err.srcType ?? "", (err.attach ?? "").replaceAll("<br>", "\r\n"), "\r\n\r\n", err);

                let root = this.GetRoot();
                root.zlHint.InputInfo(err);

                //更新状态
                root.zlHint.RefershState();
            },

            /**
             * 显示提示信息
             */
            ShowInfo: async function () {
                let err = await this.GetHintInfo(arguments, 2, false);

                this.ShowHintWindow(err, 2);
            },

            /**
             * 写入信息
             */
            Info: async function () {
                let info = await this.GetHintInfo(arguments, 2, false);

                let msg = "";
                if (info.attach) msg = info.attach;
                if (info.message) {
                    if (msg) msg = msg + "\r\n";
                    msg = msg + info.message;
                }

                console.info(msg);
            },

            //显示提示信息
            ShowHint: async function () {
                let msg = await this.GetHintInfo(arguments, 2, false);

                layer.msg(msg.message + msg.attach);
            },

            /**
             *写入日志
             */
            Log: async function () {
                let info = await this.GetHintInfo(arguments, 2, false);

                let msg = "";
                if (info.attach) msg = info.attach;
                if (info.message) {
                    if (msg) msg = msg + "\r\n";
                    msg = msg + info.message;
                }

                //new Date().toLocaleString(),
                console.log(msg);
            },

            /**
             * 清除状态
             * @param {any} $container
             */
            ClearState: function ($container) {
                $container.find(".zlstateArea").remove();
            },

            WriteComponentError: function (msg, container, componentName, componentIcon) {
                if (!container) return;

                this.ErrorState = true;

                let componentTypeName = componentName;// this.constructor.RegClassInfo?.name;

                componentTypeName = (!componentTypeName || componentTypeName == "ErrorComponent") ? "" : `【${componentIcon} ${componentTypeName}】`;

                let errIcon = `<svg t="1745979265499" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="1629" id="mx_n_1745979265501" width="32" height="32"><path d="M554.666667 849.066667a213.418667 213.418667 0 0 0 170.666666-209.066667v-128c0-29.909333-6.144-58.794667-17.706666-85.333333h-391.253334A212.522667 212.522667 0 0 0 298.666667 512v128a213.418667 213.418667 0 0 0 170.666666 209.066667V597.333333h85.333334v251.733334z m-318.464-94.293334A297.813333 297.813333 0 0 1 213.333333 640H85.333333v-85.333333h128v-42.666667c0-27.434667 3.712-53.973333 10.624-79.189333L129.536 378.282667l42.666667-73.898667L258.389333 354.133333a299.093333 299.093333 0 0 1 8.490667-12.8h490.24c2.944 4.181333 5.76 8.490667 8.490667 12.8l86.186666-49.749333 42.666667 73.898667-94.421333 54.528c6.912 25.173333 10.624 51.754667 10.624 79.189333v42.666667h128v85.333333h-128c0 40.661333-8.106667 79.445333-22.869334 114.773333l106.666667 61.610667-42.666667 73.898667-107.776-62.208A298.069333 298.069333 0 0 1 512 938.666667a298.069333 298.069333 0 0 1-232.021333-110.592l-107.776 62.208-42.666667-73.898667 106.666667-61.568zM341.333333 256a170.666667 170.666667 0 1 1 341.333334 0H341.333333z" fill="currentColor" p-id="1630"></path></svg>`;


                container.innerHTML = `
        <div class="alert alert-danger" role="alert" style="height: 100%;">
            <div class="alert-heading">
                <p style="font-weight:bold;">${componentTypeName}：加载失败，请检查组件属性配置等是否正确</p>
            </div>            
            
            <hr>
            <p class="mb-0">错误信息:${msg}</p>
        </div>
        `;
            },


            AsyncCatch: function () {
                let p = {};
                let ret = new Promise((rec, rej) => {
                    p.rec = rec;
                    p.rej = rej;
                });

                ret.resolve = p.rec;
                ret.reject = p.rej;

                return ret;
            }
        };
    }

    static {
        DialogExtend.Extend();
    }
}

