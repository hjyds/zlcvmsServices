import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { ThemeManage } from "/runtime/utils/theme.js?v=[import-ver]";
import { ToolFactory } from "/runtime/utils/extendtools.js?v=[import-ver]"
//import {MsgNotify } from "/runtime/utils/msgnotify.js?v=[import-ver]";
export class ZLHeader extends zlHrsElement {

    UseShadow = false;
    UseDataBind = true;
    UseBindOptimTag = true;

    // 当前主题,当前显示的主题
    #currentThemeData;
    // 保存后的主题
    #savedThemeData;

    #extButtonContainer;

    static props = {
        title: "ZLSOFT",
    }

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

        let userInfo = localStorage.getItem("UserLoginInfo");
        let sessionUserInfo = sessionStorage.getItem("UserLoginInfo");
        if (!sessionUserInfo) {
            userInfo = JSON.parse(userInfo);
        } else {
            userInfo = JSON.parse(sessionUserInfo);
        }

        let mainBar = "";

        this.Container.innerHTML = `
            <div class="zl-header-function">
                <div class="function-dropdown">
                     <svg t="1730778589476" class="icon" viewBox="0 0 1026 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="11096" width="16" height="16"><path d="M113.787259 227.553185a113.787259 113.787259 0 1 0 0-227.531853 113.787259 113.787259 0 0 0 0 227.531853zM511.978668 227.553185A113.787259 113.787259 0 1 0 511.978668 0.021332a113.787259 113.787259 0 0 0 0 227.531853zM910.170076 227.553185a113.787259 113.787259 0 1 0 0-227.531853 113.787259 113.787259 0 0 0 0 227.531853zM113.787259 625.787259a113.787259 113.787259 0 1 0 0-227.574518 113.787259 113.787259 0 0 0 0 227.574518z" fill="currentColor" p-id="11097"></path><path d="M511.978668 625.787259a113.787259 113.787259 0 1 0 0-227.574518 113.787259 113.787259 0 0 0 0 227.574518z" fill="currentColor" p-id="11098"></path><path d="M910.170076 625.787259a113.787259 113.787259 0 1 0 0-227.574518 113.787259 113.787259 0 0 0 0 227.574518zM113.787259 1023.978668a113.787259 113.787259 0 1 0 0-227.531853 113.787259 113.787259 0 0 0 0 227.531853zM511.978668 1023.978668a113.787259 113.787259 0 1 0 0-227.531853A113.787259 113.787259 0 0 0 511.978668 1023.978668zM910.170076 1023.978668a113.787259 113.787259 0 1 0 0-227.531853 113.787259 113.787259 0 0 0 0 227.531853z" fill="currentColor" p-id="11099"></path></svg>
                </div>
            </div>
            <div class="zl-header-name zbind-optim" z-bind="title">${this.title}</div>

            <div class="zl-header-tools-basic">
            ${mainBar}
            </div>

            <div id="extToolbars" class="zl-header-ext-tools"></div>
            <div class="zl-header-tools">
                <div class="header-tools-set"${webapi.theme ? ` style="display: none;"` : ''}>
                    <div class="header-tools-set-btn" data-toggle="modal" data-target="#staticBackdrops">
                        <svg t="1743401468117" class="icon" viewBox="0 0 1204 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="8666" width="18" height="18"><path d="M1162.061265 235.061338l-144.046698-145.905821C975.219448 45.807368 902.890167 0 853.470453 0c-53.043826 0-118.136649 53.643923-154.295406 106.675982-0.600097 0.600097-31.946315 42.195022-97.039137 42.195022-66.293016 0-97.039138-41.583159-97.039138-41.583159C469.502812 56.056075 407.469304 0.600097 355.025575 0.600097c-47.066394 0-116.324593 43.995312-160.319905 87.390526L44.034377 235.661435A144.729161 144.729161 0 0 0 0.015532 341.73732C0.639162 381.520189 18.11256 418.890906 48.258586 445.954083l4.824305 4.224209c33.746604 30.134259 76.541723 47.619424 118.136649 47.619424 23.533197 0 45.207271-5.424402 63.280767-16.273206 0 3.012249 0.600097 6.024498 0.600096 8.436651l-42.806885 382.767449v1.17666c0 82.566222 68.105072 150.071197 151.883253 150.071197H861.330541c83.778181 0 151.883253-67.504976 151.883253-150.68306l-43.418748-383.28518a76.835888 76.835888 0 0 1 0.600097-12.048996c19.285455 12.66086 42.795119 19.285455 68.105072 19.285454 42.795119 0 86.79043-18.085262 119.936938-50.01981 28.934066-27.722106 45.807368-65.092823 46.407464-105.475789 1.247259-39.794636-13.861053-77.765449-42.783352-106.687748zM867.755104 491.679084L908.396935 855.714108c0 32.628778-27.475007 58.950658-60.668582 58.950659H356.614066c-33.193574 0-60.103785-26.333647-60.668582-58.950659L336.540249 492.255648v-1.17666c0-76.694689-37.782548-104.169696-72.694046-104.169697-18.320594 0-36.064624 7.43649-52.655528 22.356538-5.15377 4.577207-14.308184 5.718567-18.885391 5.718566-18.320594 0-38.923908-8.589617-55.514811-23.462597l-4.01241-3.435847c-11.4489-10.30754-18.320594-24.615724-18.320594-39.488704-0.576563-14.884747 5.718567-29.192931 16.60267-40.065268L274.177277 168.262358c37.782548-36.629421 82.989819-58.950658 93.297359-58.950658 5.718567 0 42.924551 21.744674 73.258842 65.822352 2.294487 2.859283 54.373452 76.129892 161.414198 76.129892 105.899386 0 156.260428-68.116839 161.414198-76.129892 30.910854-45.219038 70.399559-65.245789 77.271253-65.245789 10.872337 0 57.232735 20.603314 96.156642 59.527222l136.810241 138.539931a60.903914 60.903914 0 0 1 17.167467 41.783191c0 16.026107-6.871694 30.334291-18.320594 41.183095-16.026107 15.449544-36.629421 24.615724-56.091375 24.615724-6.29513 0-14.884747-1.17666-20.603313-6.295131-17.167467-14.308184-34.911498-21.179877-53.232092-21.179877-34.899731-0.55303-74.964999 26.921977-74.964999 103.616666z" fill="currentColor" p-id="8667"></path></svg>
                    </div>
                    <div class="modal fade theme-modal" id="staticBackdrops"  tabindex="-1" aria-labelledby="staticBackdropLabels" aria-hidden="true">
                        <div class="modal-dialog">
                            <div class="modal-content">
                                <div class="modal-header">
                                    <h5 class="modal-title" id="staticBackdropLabels">换肤</h5>
                                    <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                                        <span aria-hidden="true">×</span>
                                    </button>
                                </div>
                                <div class="modal-body">
                                    <div class="theme-modal-title">选择的主题</div>
                                    <div class="theme-modal-item">
                                        <div class="theme-modal-item-radio">
                                            <label class="zl-table-radio-label">
                                                <input type="radio" name="theme" class="theme-modal-item-input" id="theme1" value="沉浸">
                                                <span class="custom-checkbox"></span>
                                            </label>
                                        </div>
                                        <label class="theme-modal-item-text" for="theme1">沉浸</label>
                                    </div>
                                    <div class="theme-modal-item">
                                        <div class="theme-modal-item-radio">
                                            <label class="zl-table-radio-label">
                                                <input type="radio" name="theme" class="theme-modal-item-input" id="theme2" value="城市">
                                                <span class="custom-checkbox"></span>
                                            </label>
                                        </div>
                                        <label class="theme-modal-item-text" for="theme2">城市</label>
                                    </div>
                                    <div class="theme-modal-item">
                                        <div class="theme-modal-item-radio">
                                            <label class="zl-table-radio-label"><input type="radio" name="theme" class="theme-modal-item-input" id="theme3" value="橙灰"><span class="custom-checkbox"></span></label>
                                        </div>
                                        <label class="theme-modal-item-text" for="theme3">橙灰</label>
                                    </div>
                                    <div class="theme-modal-item">
                                        <div class="theme-modal-item-radio">
                                            <label class="zl-table-radio-label"><input type="radio" name="theme" class="theme-modal-item-input" id="theme32" value="橙色"><span class="custom-checkbox"></span></label>
                                        </div>
                                        <label class="theme-modal-item-text" for="theme32">橙色</label>
                                    </div>
                                    <div class="theme-modal-item">
                                        <div class="theme-modal-item-radio">
                                            <label class="zl-table-radio-label"><input type="radio" name="theme" class="theme-modal-item-input" id="theme4" value="轨道"><span class="custom-checkbox"></span></label>
                                        </div>
                                        <label class="theme-modal-item-text" for="theme4">轨道</label>
                                    </div>
                                    <div class="theme-modal-item">
                                        <div class="theme-modal-item-radio">
                                            <label class="zl-table-radio-label"><input type="radio" name="theme" class="theme-modal-item-input" id="theme5" value="红黑"><span class="custom-checkbox"></span></label>
                                        </div>
                                        <label class="theme-modal-item-text" for="theme5">红黑</label>
                                    </div>
                                    <div class="theme-modal-item">
                                        <div class="theme-modal-item-radio">
                                            <label class="zl-table-radio-label"><input type="radio" name="theme" class="theme-modal-item-input" id="theme6" value="花蕾"><span class="custom-checkbox"></span></label>
                                        </div>
                                        <label class="theme-modal-item-text" for="theme6">花蕾</label>
                                    </div>
                                    <div class="theme-modal-item">
                                        <div class="theme-modal-item-radio">
                                            <label class="zl-table-radio-label"><input type="radio" name="theme" class="theme-modal-item-input" id="theme7" value="灰色"><span class="custom-checkbox"></span></label>
                                        </div>
                                        <label class="theme-modal-item-text" for="theme7">灰色</label>
                                    </div>
                                    <div class="theme-modal-item">
                                        <div class="theme-modal-item-radio">
                                            <label class="zl-table-radio-label"><input type="radio" name="theme" class="theme-modal-item-input" id="theme8" value="绿黑"><span class="custom-checkbox"></span></label>
                                        </div>
                                        <label class="theme-modal-item-text" for="theme8">绿黑</label>
                                    </div>
                                    <div class="theme-modal-item">
                                        <div class="theme-modal-item-radio">
                                            <label class="zl-table-radio-label"><input type="radio" name="theme" class="theme-modal-item-input" id="theme9" value="绿色"><span class="custom-checkbox"></span></label>
                                        </div>
                                        <label class="theme-modal-item-text" for="theme9">绿色</label>
                                    </div>
                                    <div class="theme-modal-item">
                                        <div class="theme-modal-item-radio">
                                            <label class="zl-table-radio-label"><input type="radio" name="theme" class="theme-modal-item-input" id="theme10" value="蓝色"><span class="custom-checkbox"></span></label>
                                        </div>
                                        <label class="theme-modal-item-text" for="theme10">蓝色</label>
                                    </div>
                                    <div class="theme-modal-item">
                                        <div class="theme-modal-item-radio">
                                            <label class="zl-table-radio-label"><input type="radio" name="theme" class="theme-modal-item-input" id="theme11" value="木材"><span class="custom-checkbox"></span></label>
                                        </div>
                                        <label class="theme-modal-item-text" for="theme11">木材</label>
                                    </div>
                                    <div class="theme-modal-item">
                                        <div class="theme-modal-item-radio">
                                            <label class="zl-table-radio-label"><input type="radio" name="theme" class="theme-modal-item-input" id="theme12" value="微风"><span class="custom-checkbox"></span></label>
                                        </div>
                                        <label class="theme-modal-item-text" for="theme12">微风</label>
                                    </div>
                                    <div class="theme-modal-item">
                                        <div class="theme-modal-item-radio">
                                            <label class="zl-table-radio-label"><input type="radio" name="theme" class="theme-modal-item-input" id="theme13" value="紫黑"><span class="custom-checkbox"></span></label>
                                        </div>
                                        <label class="theme-modal-item-text" for="theme13">紫黑</label>
                                    </div>
                                    <div class="theme-modal-item">
                                        <div class="theme-modal-item-radio">
                                            <label class="zl-table-radio-label"><input type="radio" name="theme" class="theme-modal-item-input" id="theme14" value="紫灰"><span class="custom-checkbox"></span></label>
                                        </div>
                                        <label class="theme-modal-item-text" for="theme14">紫灰</label>
                                    </div>
                                    <div class="theme-modal-item">
                                        <div class="theme-modal-item-radio">
                                            <label class="zl-table-radio-label"><input type="radio" name="theme" class="theme-modal-item-input" id="theme15" value="字符"><span class="custom-checkbox"></span></label>
                                        </div>
                                        <label class="theme-modal-item-text" for="theme15">字符</label>
                                    </div>
                                    <div class="theme-modal-item">
                                        <div class="theme-modal-item-radio">
                                            <label class="zl-table-radio-label"><input type="radio" name="theme" class="theme-modal-item-input" id="theme16" value="自然"><span class="custom-checkbox"></span></label>
                                        </div>
                                        <label class="theme-modal-item-text" for="theme16">自然</label>
                                    </div>
                                     <div class="theme-modal-item">
                                        <div class="theme-modal-item-radio">
                                            <label class="zl-table-radio-label"><input type="radio" name="theme" class="theme-modal-item-input" id="theme17" value="住院产品"><span class="custom-checkbox"></span></label>
                                        </div>
                                        <label class="theme-modal-item-text" for="theme17">住院产品</label>
                                    </div>
                                    <div class="theme-modal-item">
                                        <div class="theme-modal-item-radio">
                                            <label class="zl-table-radio-label"><input type="radio" name="theme" class="theme-modal-item-input" id="theme18" value="护理产品"><span class="custom-checkbox"></span></label>
                                        </div>
                                        <label class="theme-modal-item-text" for="theme18">护理产品</label>
                                    </div>
                                </div>
                                <div class="modal-footer">
                                    <button type="button" id="saveTheme" class="zl-btn zl-primary">保存</button>
                                    <button type="button" class="zl-btn" data-dismiss="modal">取消</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="header-tools-user">
                    <div class="header-tools-user-btn" data-toggle="modal" data-target="#userLogindrops">
                        <svg t="1730787072114" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="29667" width="16" height="16"><path d="M508.672 128.64c123.904 0 224.768 100.864 224.768 224.768s-100.864 224.768-224.768 224.768-224.768-100.864-224.768-224.768c0-124.032 100.864-224.768 224.768-224.768m0-79.36c-167.936 0-304.128 136.192-304.128 304.128s136.192 304.128 304.128 304.128S812.8 521.344 812.8 353.408 676.608 49.28 508.672 49.28" fill="currentColor" p-id="29668"></path><path d="M92.288 974.72c-2.304 0-4.608-0.256-6.912-0.64-21.504-3.84-35.968-24.32-32.128-45.952 40.064-227.328 264.576-350.08 455.552-350.08 21.888 0 39.68 17.792 39.68 39.68s-17.792 39.68-39.68 39.68c-126.464 0-340.864 77.184-377.344 284.544-3.584 19.2-20.224 32.768-39.168 32.768" fill="currentColor" p-id="29669"></path><path d="M931.712 974.72c-18.944 0-35.584-13.568-39.04-32.768-36.608-207.232-250.88-284.544-377.344-284.544-21.888 0-39.68-17.792-39.68-39.68s17.792-39.68 39.68-39.68c190.848 0 415.36 122.752 455.552 350.08 3.84 21.632-10.624 42.112-32.128 45.952-2.432 0.384-4.736 0.64-7.04 0.64" fill="currentColor" p-id="29670"></path></svg>
                    </div>
                    <div class="modal fade" id="userLogindrops" tabindex="-1" aria-labelledby="staticBackdropLabel" aria-hidden="true">
                        <div class="modal-dialog modal-dialog-user">
                                <div class="modal-content">
                                  <div class="modal-header">
                                    <h5 class="modal-title" id="exampleModalLabel">登录信息</h5>
                                    <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                                      <span aria-hidden="true">&times;</span>
                                    </button>
                                  </div>
                                  <div class="modal-body">
                                    <div class="zl-user-row">
                                        <div class="zl-user-left">
                                            <img src="/runtime/color/zlimg/zlsoft_big.ico" class="zl-user-img">
                                        </div>
                                        <div class="zl-user-right">
                                            <div class="zl-user-name">${userInfo?.name ?? "未知用户"}</div>
                                            <div class="zl-user-outlook">${userInfo?.account_extend?.Email ?? ""}</div>
                                        </div>
                                    </div>
                                    <div class="zl-user-row">
                                        <div class="zl-user-login">
                                            <div class="zl-user-login-icon"><svg t="1733813929943" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="8567" width="40" height="40"><path d="M575.215 547.318c53.367-24.316 90.562-78.011 90.562-140.522 0-85.257-69.149-154.383-154.406-154.383-85.299 0-154.427 69.126-154.427 154.383 0 62.49 37.172 116.185 90.562 140.522-87.156 27.24-150.586 108.698-150.586 204.715 0 12.071 9.779 21.827 21.827 21.827s21.827-9.756 21.827-21.827c0-94.161 76.613-170.774 170.776-170.774 94.184 0 170.797 76.613 170.797 170.774 0 12.071 9.756 21.827 21.827 21.827 12.07 0 21.827-9.756 21.827-21.827 0.021-95.994-63.43-177.475-150.586-204.715zM400.621 406.817c0-61.072 49.678-110.729 110.773-110.729 61.072 0 110.75 49.657 110.75 110.729 0 61.094-49.678 110.794-110.75 110.794-61.095 0-110.773-49.7-110.773-110.794z" fill="currentColor" p-id="8568"></path><path d="M511.371 960.81c-246.951 0-447.869-200.918-447.869-447.891 0-246.93 200.919-447.871 447.869-447.871 246.973 0 447.892 200.919 447.892 447.871 0 246.973-200.919 447.891-447.892 447.891z m0-854.269c-224.098 0-406.398 182.301-406.398 406.377s182.3 406.397 406.398 406.397c224.099 0 406.42-182.321 406.42-406.397S735.47 106.541 511.371 106.541z" fill="currentColor" p-id="8569"></path></svg></div>
                                            使用其他账户登录
                                        </div>
                                    </div>
                                </div>                             
                            </div>                          
                        </div>
                    </div>
                </div>
         
            </div>
        `;

        this.Container.querySelector(".zl-user-login").addEventListener("click", (e) => {
            e.stopPropagation();
            localStorage.removeItem("UserLoginInfo");
            localStorage.removeItem("Token");
            sessionStorage.removeItem("UserLoginInfo");
            sessionStorage.removeItem("Token");
            sessionStorage.setItem("lastUrl", window.top.location.href);

            HrsSecurity.Clear();

            window.top.location.href = "/user/ssologin?unauthorized=1";
        });

        this.#extButtonContainer = this.Container.querySelector("#extToolbars");

        this.#bindEvent();

    }

    RegExtTool(extTools) {
        if (Array.isArray(extTools)) {
            ToolFactory.ConfigTools(this.#extButtonContainer, extTools)
        }
        else {
            ToolFactory.ConfigTools(this.#extButtonContainer, [extTools])
        }
    }

    AttachExtTool(extTools) {
        if (Array.isArray(extTools)) {
            ToolFactory.AttachTools(this.#extButtonContainer, extTools)
        }
        else {
            ToolFactory.AttachTools(this.#extButtonContainer, [extTools])
        }
    }

    /**
     * 判断是否有扩展按钮
     * @param {any} toolKey
     * @returns
     */
    HasExtTool(toolKey) {
        return ToolFactory.HasTools(this.#extButtonContainer, toolKey);
    }

    /**
     * 移除扩展按钮
     * @param {any} toolKey
     */
    RemoveExtTool(toolKey) {
        ToolFactory.RemoveTools(this.#extButtonContainer, toolKey);
    }

    /**
     * 隐藏扩展按钮
     * @param {any} toolKey
     */
    HideExtTool(toolKey) {
        ToolFactory.HideTools(this.#extButtonContainer, toolKey);
    }

    /**
     * 显示扩展按钮
     * @param {any} toolKey
     */
    ShowExtTool(toolKey) {
        ToolFactory.ShowTools(this.#extButtonContainer, toolKey);
    }

    #bindEvent() {
        //this.#loadThemeData();
        //保存按钮
        $("#saveTheme").click(() => {
            this.#saveTheme();
        });
        //面板显示前
        $("#staticBackdrops").on("show.bs.modal", () => {
            this.#loadThemeData();
            $(`input[value="${this.#savedThemeData}"]`).prop('checked', true);
        });
        //面板隐藏前
        $("#staticBackdrops").on("hide.bs.modal", () => {
            $("input[name='theme']:checked").prop('checked', false);

            if (this.#savedThemeData == this.#currentThemeData) return;
            ThemeManage.DownloadTheme(this.#savedThemeData, (data) => {
                //msgnotify.PublicMsg("theme", this.#savedThemeData);
            });
            this.#currentThemeData = this.#savedThemeData;
        });

        //$('.tzl-header-tools-conrol').click((e) => {
        //    if ($(e.currentTarget).hasClass('control-hide')) {
        //        $('.zl-tools').show();
        //        $(e.currentTarget).removeClass("control-hide");
        //    }
        //    else {
        //        $('.zl-tools').hide();
        //        $(e.currentTarget).addClass("control-hide");
        //    }
        //});
        //$('.zl-header-tools-control-list').click((e) => {
        //    if ($(e.currentTarget).hasClass('control-hide')) {
        //        $('.zl-module-title').show();
        //        $(e.currentTarget).removeClass("control-hide");
        //    }
        //    else {
        //        $('.zl-module-title').hide();
        //        $(e.currentTarget).addClass("control-hide");
        //    }
        //});

        $('.theme-modal-item-input').change((e) => {
            let v = $(e.currentTarget).val();

            if (v == this.#currentThemeData) return;
            ThemeManage.DownloadTheme(v, (data) => {
                //msgnotify.PublicMsg("theme", v);
            });
            this.#currentThemeData = v;
        });
    };


    #loadThemeData() {
        this.#savedThemeData = localStorage.getItem("theme") ?? "蓝色";
        if (this.#savedThemeData == this.#currentThemeData) return;

        ThemeManage.DownloadTheme(this.#savedThemeData);
        this.#currentThemeData = this.#savedThemeData;
    }

    #saveTheme() {
        let theme = $("input[name='theme']:checked").val();
        this.#savedThemeData = theme;
        localStorage.setItem("theme", theme);
        $("#staticBackdrops").modal("hide");
    }

    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-header', ZLHeader);
    }
}

//zlHtmlElement.zlCustomRegister("zl-header", ZLHeader);
