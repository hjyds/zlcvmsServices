import { Cache } from "/runtime/utils/datacache.js?v=[import-ver]";
import { ElementFactory } from "/runtime/module/elementBase.js?v=[import-ver]";
import { PageApi, ResourceApi } from "/runtime/api/hrsqmapi.js?v=[import-ver]";
import { HtmlRender } from "/runtime/utils/corehelper.js?v=[import-ver]";
import { UserMsgClient } from "/runtime/utils/usermsg.js?v=[import-ver]";
import { NoRepeatedClickHelper } from "/runtime/utils/norepeatedclickhelper.js?v=[import-ver]";

export class PageHelper {

    // 静态属性 ResType (从外部移入)
    static ResType = {
        "资源": "7aac8f4c-60de-42a1-ac2a-430d2ae362f3",
        "页面": "c22a36b5-fe3d-165f-bfaa-b3e5b34199df",
        "清空": "清空",
        "页面内容": "页面内容",
        "列表": "列表",
        "文档": "文档",
        "子页面": "子页面",
        "智能文档": "智能文档",
        "关系图": "关系图",
    }

    #option;

    #zlHeader = null;
    #zldiscuss = null;

    get Option() {
        return this.#option;
    }

    /**
     * * @param {any} option
     * {NoRepeatedClick:true,UseDiscuss:true}
     */
    constructor(option) {
        this.#option = option;
    }

    Init() {

        let _this = this;
        //获取头部对象
        this.#zlHeader = document.getElementById("header");

        //避免重复点击
        if (this.#option.NoRepeatedClick) {
            NoRepeatedClickHelper.RegNoRepeatedClick();
        }

        //注册扩展按钮
        let regButtons = [
            //{
            //    type: "ButtonTool",
            //    class: "header-tools-simple-btn",
            //    title: "简洁显示",
            //    icon: `<svg t="1757314075795" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="3485" width="20" height="20"><path d="M480 960h-320c-35.328 0-64-28.672-64-64v-128c0-35.328 28.672-64 64-64h320c35.328 0 64 28.672 64 64v128c0 35.328-28.672 64-64 64z m-320-192v128h320v-128h-320z m704-128h-512c-35.328 0-64-28.672-64-64V448c0-35.328 28.672-64 64-64h512c35.328 0 64 28.672 64 64v128c0 35.328-28.672 64-64 64z m-512-192v128h512V448h-512z m256-128h-448c-35.328 0-64-28.672-64-64V128c0-35.328 28.672-64 64-64h448c35.328 0 64 28.672 64 64v128c0 35.328-28.672 64-64 64z m-448-192v128h448V128h-448z" fill="currentColor" p-id="3486"></path></svg>`,
            //    onClick: function () {
            //        let contentTop = document.querySelector(".zl-content-box-top");
            //        if (!contentTop) return;

            //        if (contentTop.classList.contains("zl-hide")) {
            //            contentTop.classList.remove("zl-hide");
            //            if (document.querySelector(".zl-content-side")) document.querySelector(".zl-content-side").classList.remove("zl-hide");
            //            if (document.querySelector(".zl-bar")) document.querySelector(".zl-bar").classList.remove("zl-hide");
            //        }
            //        else {
            //            contentTop.classList.add("zl-hide");
            //            if (document.querySelector(".zl-content-side")) document.querySelector(".zl-content-side").classList.add("zl-hide");
            //            if (document.querySelector(".zl-bar")) document.querySelector(".zl-bar").classList.add("zl-hide");
            //        }
            //    }
            //}
        ];
        if (!window.HrsEnv?.Release) {

            if (webapi.circleType == "外部数据库") {
                regButtons.push({
                    type: "ButtonTool",
                    class: "header-tools-publicsh-btn",
                    title: "发布",
                    icon: `<svg viewBox="0 0 1024 1024" width="20" height="20" xmlns="http://www.w3.org/2000/svg">
  <path d="M938.24 129.706667c0-18.773333-15.36-34.133333-34.133333-34.133334-6.4 0-11.946667 1.706667-17.066667 4.693334L124.16 503.04c-11.093333 5.546667-18.346667 17.92-18.346667 30.72s7.253333 24.32 18.773334 30.293333l197.973333 108.373334c5.12 2.133333 10.666667 3.413333 15.36 3.413333 13.226667 0 24.746667-7.253333 30.72-18.773333 8.106667-16.64 1.28-37.546667-15.36-46.08l-138.24-78.08 553.813333-293.546667-348.16 423.253333c-5.12 6.826667-8.106667 14.506667-8.106666 22.186667v209.493333c0 18.346667 15.786667 34.133333 34.133333 34.133334s34.133333-15.786667 34.133333-34.133334v-196.693333l370.773334-451.413333-71.68 574.293333L571.733333 721.066667c-4.266667-2.56-9.386667-3.413333-14.933333-3.413334-13.226667 0-24.746667 7.253333-30.72 19.2-3.84 8.106667-4.693333 17.493333-1.706667 26.026667 2.986667 8.96 8.96 15.786667 17.066667 19.626667l251.306667 118.613333c4.266667 2.56 9.386667 3.413333 14.933333 3.413333 5.12 0 10.666667-1.28 15.786667-3.84 9.813333-5.12 16.64-14.506667 17.92-25.173333l96.853333-741.546667v-1.28-2.986666z" fill="currentColor"></path>
  
  <rect x="520" y="650" width="480" height="300" rx="100" fill="#f5222d" />
  <text x="760" y="880" font-family="Arial, Helvetica, sans-serif" font-weight="bold" font-size="220" fill="white" text-anchor="middle">DEV</text>
</svg>`,
                    onClick: function () {
                        const getFileUdsCode = () => {
                            const dataIn = {
                                "resTypeId": "ecf1d10d-3183-45a1-890a-eaba66d3e087",
                                "viewId": "7d500349-4c7f-4c2b-a95a-a8bf8e2f587f",
                                "row": 0,
                                "source": "资源类型",
                                "matching": [{
                                    "relId": "f547b909-1d4f-466e-b426-7e324d1a5a58",
                                    "compare": "=",
                                    "val": webapi.udsCodeId
                                }]
                            }
                            let ret = hrsPost(`/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId`, JSON.stringify(dataIn), '', {
                                //udsCode: webapi.sysUdsCode,
                            });
                            if (ret.Data && ret.Data.length > 0) {
                                return ret.Data[0]["detail_name"];
                            }
                            return null;
                        }

                        // --- 1. 定义弹窗的 HTML 内容 ---
                        const contentHtml = `
                    <style>
                        .layui-input {
                            border: none;
                            border-bottom: 1px solid var(--DisabledLines);
                            width: 100%;
                            height: 30px;
                            padding: 0 4px;
                        }
                        label.layui-form-label {
                            margin-top: 8px;
                        }
                        label.layui-checkbox-label {
                            display: inline-flex;
                            align-items: center;
                            margin-right: 4px;
                        }
                        label.layui-checkbox-label > input {
                            margin-right: 2px;
                        }

                        label.layui-checkbox-label:last-child {
                            margin-right: 0;
                        }
                        pre#publishProgress {
                            background-color: var(--ContentAccent7);
                            border: 1px solid var(--DisabledLines);
                            padding: 10px;
                            height: 250px;
                            overflow-y: auto;
                            white-space: pre-wrap;
                            word-wrap: break-word;
                            margin: 0;
                            color: var(--BodyText);
                        }
                        p.msg_err {
                            color: var(--ErrorText);
                        }
                        a.layui-layer-btn0.layui-btn-disabled {
                            pointer-events: none !important;
                            background-color: var(----ButtonDisabledBackground);
                            color: var(--ButtonDisabledText);
                            border-color: var(--ButtonDisabledBorder);
                        }
                    </style>
                    <div style="padding: 4px 16px;">
                        <form id="publishForm" class="layui-form" lay-filter="publishForm">
                            <div class="layui-form-item">
                                <label class="layui-form-label">项目名称</label>
                                <div class="layui-input-block">
                                    <input type="text" id="projectName" name="ProjectName" required lay-verify="required" placeholder="请输入项目名称-中文" autocomplete="off" class="layui-input" value="${webapi.sysName}">
                                </div>
                            </div>
                            <div class="layui-form-item">
                                <label class="layui-form-label">项目代码</label>
                                <div class="layui-input-block">
                                    <input type="text" id="codeName" name="CodeName" required lay-verify="required" placeholder="请输入代码名称-英文" autocomplete="off" class="layui-input" value="${webapi.sysName}">
                                </div>
                            </div>
                            <div class="layui-form-item" id="fileUdsCodeItem">
                                <label class="layui-form-label">文件UDS代码</label>
                                <div class="layui-input-block">
                                    <input type="text" id="fileUdsCode" name="FileUdsCode" placeholder="请输入文件UDS代码" autocomplete="off" class="layui-input" value="">
                                </div>
                            </div>
                            <div class="layui-form-item">
                                <label class="layui-form-label">UDS AppId</label>
                                <div class="layui-input-block">
                                    <input type="text" id="udsAppId" name="UDSAppId" placeholder="请输入发布程序 appsettings 中的 UDSAppId" autocomplete="off" class="layui-input" value="0A33163C-4825-4E4B-AFF3-C41F8756633B">
                                </div>
                            </div>
                            <div class="layui-form-item">
                                <label class="layui-form-label">UDS Secret</label>
                                <div class="layui-input-block">
                                    <input type="text" id="udsAppSecret" name="UDSAppSecret" placeholder="请输入发布程序 appsettings 中的 UDSAppSecret" autocomplete="off" class="layui-input" value="SvqNZ7wiPC4JXnHGJlVRKX+Pd6cUKA2aJhqagJA7uyNjJeOlIitOPg==">
                                </div>
                            </div>
                            <div class="layui-form-item">
                                <label class="layui-form-label">应用端口</label>
                                <div class="layui-input-block">
                                    <input type="text" id="appPort" name="AppPort" placeholder="请输入发布程序端口，例如 8138" autocomplete="off" class="layui-input" value="5001">
                                </div>
                            </div>
                            <div class="layui-form-item">
                                <label class="layui-form-label">系统标题</label>
                                <div class="layui-input-block">
                                    <input type="text" id="publishTitle" placeholder="请输入系统标题" autocomplete="off" class="layui-input" value="">
                                </div>
                            </div>
                            <div class="layui-form-item">
                                <label class="layui-form-label">系统版本</label>
                                <div class="layui-input-block">
                                    <input type="text" id="publishVersion" placeholder="请输入系统版本" autocomplete="off" class="layui-input" value="">
                                </div>
                            </div>
                            <div class="layui-form-item">
                    <label class="layui-form-label">选择主题</label>
                    <div class="layui-input-block">
                        <div id="themeSelector"></div>
                    </div>
                </div>
                            <div class="layui-form-item">
                                <label class="layui-form-label">发布选项</label>
                                <div class="layui-input-block" id="publishOptions">
                                    <label class="layui-checkbox-label">
                                        <input type="checkbox" name="后端文件" checked>
                                        后端文件
                                    </label>
                                    <label class="layui-checkbox-label">
                                        <input type="checkbox" name="前端文件" checked>
                                        前端文件
                                    </label>
                                    <label class="layui-checkbox-label">
                                        <input type="checkbox" name="页面文件" checked>
                                        页面文件
                                    </label>
                                    <label class="layui-checkbox-label">
                                        <input type="checkbox" name="lib文件" checked>
                                        lib文件
                                    </label>
                                    <label class="layui-checkbox-label">
                                        <input type="checkbox" name="HRS数据" checked>
                                        HRS数据
                                    </label>
                                    <label class="layui-checkbox-label">
                                        <input type="checkbox" id="enableCompile" name="编译打包NET程序">
                                        编译打包NET程序
                                    </label>
                                </div>
                            </div>
                            <div id="compileOptionsArea" style="display: none;">
                                <div class="layui-form-item">
                                    <label class="layui-form-label">编译选项</label>
                                    <div class="layui-input-block">
                                        <label class="layui-checkbox-label">
                                            <input type="checkbox" id="includeDependencies" name="包含依赖" checked>
                                            包含依赖
                                        </label>
                                    </div>
                                </div>
                                <div class="layui-form-item">
                                    <label class="layui-form-label">生成平台</label>
                                    <div class="layui-input-block">
                                        <div id="platformSelector"></div>
                                    </div>
                                </div>
                            </div>
                            <div class="layui-form-item">
                                <label class="layui-form-label">SSO登录</label>
                                <div class="layui-input-block">
                                    <label class="layui-checkbox-label">
                                        <input type="checkbox" id="enableSso" name="集成SSO登录">
                                        集成SSO登录
                                    </label>
                                </div>
                            </div>
                            <div id="ssoConfigArea" style="display: none;">
                                <div class="layui-form-item">
                                    <label class="layui-form-label">系统码</label>
                                    <div class="layui-input-block">
                                        <input type="text" id="ssoSystemCode" placeholder="请输入统一认证系统码" autocomplete="off" class="layui-input" value="HRS_ADMIN">
                                    </div>
                                </div>
                                <div class="layui-form-item">
                                    <label class="layui-form-label">主页地址</label>
                                    <div class="layui-input-block">
                                        <input type="text" id="ssoHomePage" placeholder="请输入主页地址" autocomplete="off" class="layui-input" value="">
                                    </div>
                                </div>
                                <div class="layui-form-item">
                                    <label class="layui-form-label">SSO地址</label>
                                    <div class="layui-input-block">
                                        <input type="text" id="ssoUrl" placeholder="请输入SSO登录地址" autocomplete="off" class="layui-input" value="https://sso.zlsoft.cn">
                                    </div>
                                </div>
                            </div>
                        </form>
                        <h4 style="margin-top: 15px; margin-bottom: 10px; font-weight: bold;">发布进度</h4>
                        <pre id="publishProgress"></pre>
                    </div>
                `;

                        // --- 2. 使用 layer 打开弹窗 ---
                        layer.open({
                            type: 1, // 页面层
                            title: '发布测试',
                            area: ['650px', '810px'],
                            zIndex: 201,
                            content: contentHtml,
                            btn: ['立即发布', '取消'],
                            success: function (layero, index) {
                                const backendCheckbox = layero.find('input[name="后端文件"]');
                                const frontendCheckbox = layero.find('input[name="前端文件"]');
                                const libCheckbox = layero.find('input[name="lib文件"]');
                                const compileCheckbox = layero.find("#enableCompile");

                                const syncPublishOptionDependencies = () => {
                                    const frontendEnabled = frontendCheckbox.is(':checked');
                                    libCheckbox.prop('disabled', !frontendEnabled);
                                    if (!frontendEnabled) {
                                        libCheckbox.prop('checked', false);
                                    }

                                    const backendEnabled = backendCheckbox.is(':checked');
                                    compileCheckbox.prop('disabled', !backendEnabled);
                                    if (!backendEnabled) {
                                        compileCheckbox.prop('checked', false);
                                        layero.find("#compileOptionsArea").hide();
                                    }
                                };

                                const themeDataSource = [
                                    '住院产品', '护理产品', '沉浸', '城市', '橙灰', '橙色', '轨道', '红黑', '花蕾', '灰色',
                                    '绿黑', '绿色', '蓝色', '木材', '微风', '紫黑', '紫灰', '字符', '自然'
                                ];
                                layero.find('#themeSelector').dxSelectBox({
                                    dataSource: themeDataSource,
                                    placeholder: '请选择一个主题 (可选)',
                                    showClearButton: true,
                                    searchEnabled: true,
                                    value: null
                                });

                                // 获取并设置 FileUdsCode
                                const fileUdsCode = getFileUdsCode();
                                if (fileUdsCode) {
                                    layero.find("#fileUdsCode").val(fileUdsCode);
                                } else {
                                    layero.find("#fileUdsCodeItem").hide();
                                }

                                // 初始化生成平台选择器
                                const platformDataSource = [
                                    { id: 'win-x64', name: 'Windows x64' },
                                    { id: 'linux-x64', name: 'Linux x64' },
                                    { id: 'osx-x64', name: 'macOS x64 (Intel)' },
                                    { id: 'osx-arm64', name: 'macOS ARM64 (Apple Silicon)' }
                                ];
                                layero.find('#platformSelector').dxSelectBox({
                                    dataSource: platformDataSource,
                                    displayExpr: 'name',
                                    valueExpr: 'id',
                                    placeholder: '请选择生成平台',
                                    showClearButton: false,
                                    searchEnabled: true,
                                    value: 'win-x64'
                                });

                                // SSO主页地址默认值设置
                                const defaultHomePage = `/${webapi.sysName}/dashboard`;
                                layero.find("#ssoHomePage").val(defaultHomePage);
                                layero.find("#publishTitle").val(webapi.sysName || "");

                                // SSO复选框变化事件
                                layero.find("#enableSso").on("change", function () {
                                    if ($(this).is(':checked')) {
                                        layero.find("#ssoConfigArea").show();
                                    } else {
                                        layero.find("#ssoConfigArea").hide();
                                    }
                                });

                                // 编译打包复选框变化事件
                                layero.find("#enableCompile").on("change", function () {
                                    if ($(this).is(':checked')) {
                                        layero.find("#compileOptionsArea").show();
                                    } else {
                                        layero.find("#compileOptionsArea").hide();
                                    }
                                });

                                backendCheckbox.on("change", syncPublishOptionDependencies);
                                frontendCheckbox.on("change", syncPublishOptionDependencies);
                                syncPublishOptionDependencies();
                            },
                            yes: async function (index, layero) {
                                const publishBtn = layero.find('.layui-layer-btn0');
                                const progressDiv = layero.find("#publishProgress")[0];

                                // --- 3. 收集表单数据 ---
                                const publishOptions = {};
                                layero[0].querySelectorAll('#publishOptions input[type="checkbox"]').forEach(checkbox => {
                                    const val = checkbox.checked;
                                    publishOptions[checkbox.name] = val;
                                });

                                // 收集编译选项中的“包含依赖”
                                const includeDependencies = layero.find("#includeDependencies").is(':checked');
                                publishOptions["包含依赖"] = includeDependencies;

                                // 收集"生成平台"选择
                                const selectedPlatform = layero.find('#platformSelector').dxSelectBox('instance').option('value');
                                if (!selectedPlatform) {
                                    layer.msg('生成平台为必填项');
                                    return;
                                }
                                publishOptions["生成平台"] = selectedPlatform;

                                publishOptions["打包结果文件"] = true;

                                const selectedTheme = layero.find('#themeSelector').dxSelectBox('instance').option('value');
                                const udsAppId = $.trim(layero.find("#udsAppId").val());
                                const udsAppSecret = $.trim(layero.find("#udsAppSecret").val());
                                const appPort = $.trim(layero.find("#appPort").val());

                                // 收集SSO配置数据
                                const enableSso = layero.find("#enableSso").is(':checked');
                                const ssoOption = {
                                    EnableSSO: enableSso,
                                    SystemCode: layero.find("#ssoSystemCode").val(),
                                    HomePage: layero.find("#ssoHomePage").val(),
                                    SsoUrl: layero.find("#ssoUrl").val()
                                };

                                const dataToSend = {
                                    ProjectName: layero.find("#projectName").val(),
                                    CodeName: layero.find("#codeName").val(),
                                    UdsCode: webapi.udsCode,
                                    FileUdsCode: layero.find("#fileUdsCode").val(),
                                    Title: $.trim(layero.find("#publishTitle").val()),
                                    Version: $.trim(layero.find("#publishVersion").val()),
                                    Theme: selectedTheme || '', // 添加主题字段
                                    UDSAppId: udsAppId,
                                    UDSAppSecret: udsAppSecret,
                                    AppPort: appPort,
                                    PublishOption: publishOptions,
                                    SsoOption: ssoOption
                                };

                                // --- 4. 校验数据 ---
                                if (!dataToSend.ProjectName || !dataToSend.CodeName) {
                                    layer.msg('项目名称和代码名称不能为空！', { icon: 2 });
                                    return;
                                }

                                if ((udsAppId && !udsAppSecret) || (!udsAppId && udsAppSecret)) {
                                    layer.msg('UDS AppId 和 UDS Secret 需要同时填写，或同时留空！', { icon: 2 });
                                    return;
                                }

                                if (appPort && !/^\d+$/.test(appPort)) {
                                    layer.msg('应用端口必须是数字！', { icon: 2 });
                                    return;
                                }

                                if (appPort) {
                                    const portValue = parseInt(appPort, 10);
                                    if (portValue < 1 || portValue > 65535) {
                                        layer.msg('应用端口必须在 1 到 65535 之间！', { icon: 2 });
                                        return;
                                    }
                                }

                                // SSO配置校验
                                if (enableSso) {
                                    if (!dataToSend.Title || !dataToSend.Version) {
                                        layer.msg('启用SSO后，系统标题和系统版本不能为空！', { icon: 2 });
                                        return;
                                    }

                                    if (!ssoOption.SystemCode || !ssoOption.HomePage || !ssoOption.SsoUrl) {
                                        layer.msg('启用SSO后，系统码、主页地址和SSO地址不能为空！', { icon: 2 });
                                        return;
                                    }
                                }

                                // 清空进度显示并禁用按钮
                                progressDiv.innerHTML = "";
                                publishBtn.addClass('layui-btn-disabled').prop('disabled', true);

                                try {
                                    // --- 5. 调用 Fetch API 发起 POST 请求 ---
                                    const response = await fetch('/res/PublishDev/Release', {
                                        method: 'POST',
                                        headers: {
                                            'Content-Type': 'application/json',
                                            'Authorization': 'Bearer ' + HrsSecurity.GetTokenKey()
                                        },
                                        body: JSON.stringify(dataToSend)
                                    });

                                    if (!response.ok) {
                                        zlHint.ShowError(`服务调用失败: ${response.status}`, new Error(response.statusText));
                                    }

                                    // --- 6. 处理流式响应 ---
                                    const reader = response.body.getReader();
                                    const decoder = new TextDecoder('utf-8');
                                    let buffer = '';

                                    while (true) {
                                        const { value, done } = await reader.read();
                                        if (done) {
                                            break;
                                        }

                                        // 将接收到的数据块解码为字符串并追加到缓冲区
                                        buffer += decoder.decode(value, { stream: true });

                                        // 按 SSE 消息分隔符 "\n\n" 处理
                                        const messages = buffer.split('\n\n');

                                        // 最后一个消息可能不完整，保留在缓冲区中下次处理
                                        buffer = messages.pop();

                                        for (const msg of messages) {
                                            if (msg.startsWith('data:')) {
                                                const data = msg.substring(5).trim(); // 移除 "data:" 前缀
                                                progressDiv.innerHTML += data + "\n"; // 追加内容并换行
                                                // 自动滚动到最底部
                                                progressDiv.scrollTop = progressDiv.scrollHeight;
                                            }
                                        }
                                    }

                                } catch (error) {
                                    console.error('发布过程中发生错误:', error);
                                    layer.msg('发布失败，请查看进度详情', { icon: 2 });
                                } finally {
                                    // 无论成功还是失败，最后都恢复按钮
                                    publishBtn.removeClass('layui-btn-disabled').prop('disabled', false);
                                }
                            },
                            // 按钮2 的回调 (取消)
                            btn2: function (index, layero) {
                                layer.close(index);
                            }
                        });
                    }
                });
            }

            if (this.#option.UseDiscuss) {
                regButtons.push(
                    {
                        key: "discuss",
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
                            const zldiscuss = document.querySelector('#zldiscuss');
                            if (!zldiscuss) return;

                            let id = _this.getPageId();
                            if (!id) {
                                zlHint.ShowInfo("当前内容不支持讨论");
                                return;
                            }

                            zldiscuss.LoadDiscuss(id, null, { sign: 0 });
                            zldiscuss.Show = true;
                        }
                    });

                regButtons.push(
                    {
                        key: "msgNotify",
                        type: "ButtonTool",
                        class: "header-tools-notice",
                        title: "消息",
                        icon: `<svg t="1741773102623" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="6000" width="18" height="18"><path d="M512.64 0a42.666667 42.666667 0 0 1 42.56 39.466667l0.128 3.2-0.021333 49.92c173.226667 15.573333 307.584 176.576 307.584 370.773333v126.72c0 54.954667 18.176 107.733333 50.602666 147.733333l17.408 21.482667c37.738667 46.549333 8.277333 121.706667-53.610666 121.706667h-188.202667a180.074667 180.074667 0 0 1-345.109333 0H155.733333c-61.888 0-91.349333-75.178667-53.589333-121.706667l17.408-21.504c32.426667-39.978667 50.581333-92.757333 50.581333-147.712v-126.72c0-191.296 130.389333-350.357333 299.84-369.962667V42.666667a42.666667 42.666667 0 0 1 42.666667-42.666667z m83.413333 881.002667h-159.082666a94.656 94.656 0 0 0 159.104 0zM527.765333 176.704H512.64l-0.469333-0.021333h-6.890667c-134.741333 0-246.485333 123.605333-249.728 279.68l-0.085333 7.018666v126.698667c0 74.261333-24.704 146.048-69.610667 201.429333l-3.392 4.138667h668.074667l-3.328-4.117333c-43.2-53.269333-67.712-121.685333-69.546667-192.896l-0.106667-8.554667v-126.72c0-159.36-113.045333-286.656-249.813333-286.656z" fill="currentColor" p-id="6001"></path></svg>
                        <span class="header-tools-notice-num"></span>`,
                        onClick: function () {
                            const zldiscuss = document.querySelector('#zldiscuss');
                            if (!zldiscuss) return;

                            let id = _this.getPageId();
                            zldiscuss.LoadMessage(id);
                            zldiscuss.Show = true;
                        }
                    }
                );

            }
        }

        regButtons.push({
            key: "zlAiChat",
            type: "ButtonTool",
            class: "header-tools-notice",
            title: "中联智能AI",
            icon: `<svg t="1766111537450" class="icon" viewBox="0 0 1042 1024" version="1.1" xmlns=" http://www.w3.org/2000/svg " p-id="29951" width="18" height="18"><path d="M343.771 875.886h-179.2V694.857c0-1.828-1.828-1.828-3.657-1.828H87.771c-1.828 0-3.657 1.828-3.657 1.828v219.429c0 21.943 18.286 38.4 40.229 38.4H343.77c1.829 0 3.658-1.829 3.658-1.829v-73.143s-1.829-1.828-3.658-1.828zM928.914 71.314H709.486c-1.829 0-3.657 1.829-3.657 1.829v73.143c0 1.828 1.828 1.828 3.657 1.828h179.2v181.029c0 1.828 1.828 1.828 3.657 1.828h73.143c1.828 0 3.657-1.828 3.657-1.828V109.714c0-20.114-18.286-38.4-40.229-38.4z m36.572 621.715h-73.143c-1.829 0-3.657 1.828-3.657 1.828v181.029h-179.2c-1.829 0-3.657 1.828-3.657 1.828v73.143c0 1.829 1.828 1.829 3.657 1.829h219.428c21.943 0 40.229-18.286 40.229-38.4V694.857s-1.829-1.828-3.657-1.828zM87.77 332.8h73.143c1.829 0 3.657-1.829 3.657-1.829V149.943h179.2c1.829 0 3.658-1.829 3.658-1.829V74.971c0-1.828-1.829-1.828-3.658-1.828H124.343c-21.943 0-40.229 18.286-40.229 38.4V330.97c1.829 0 1.829 1.829 3.657 1.829z m394.972-42.057H378.514c-1.828 0-1.828 0-1.828 1.828l-140.8 440.686v1.829l1.828 1.828h89.6c1.829 0 1.829 0 1.829-1.828l31.086-111.543H497.37l31.086 111.543c0 1.828 1.829 1.828 1.829 1.828h93.257s1.828 0 1.828-1.828v-1.829l-140.8-440.686c0-1.828-1.828-1.828-1.828-1.828z m-54.857 74.971c5.485 18.286 9.143 36.572 14.628 54.857 7.315 27.429 14.629 56.686 21.943 84.115l12.8 43.885h-96.914l12.8-43.885c10.971-43.886 23.771-93.257 34.743-138.972zM766.17 733.257V292.571c0-1.828-1.828-1.828-3.657-1.828h-87.771c-1.829 0-3.657 1.828-3.657 1.828v440.686c0 1.829 1.828 1.829 3.657 1.829h87.771c1.829 0 3.657 0 3.657-1.829z" p-id="29952" fill="currentColor"></path></svg>
                        <span class="header-tools-notice-num"></span>`,
            onClick: function () {
                const sysName = webapi.sysName;
                if (!sysName) { return zlHint.ShowInfo("请选择圈，再进行AI质询"); }
                const themeInfo = PageApi.GetAITheme();
                let isALL = "";
                if (themeInfo.length === 0) {
                    const pathname = location.pathname;
                    if (pathname.includes(sysName)) {
                        return zlHint.ShowInfo("请设置对话主题，再进行AI质询");
                    }
                    isALL = "?AllSystem=true";
                }
                const url = `/${sysName}/aiserarch` + isALL;
                window.open(url, '_blank');
            }
        });

        regButtons.push({
            key: "screenshot",
            type: "ButtonTool",
            class: "header-tools-notice",
            title: "页面截图",
            icon: `<svg t="1768808779804"  fill="currentColor" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="4751" width="18" height="18"><path d="M146.348651 0.464372h73.049302v876.27014h-73.049302V0.464372z m73.049302 803.339907h803.56614v72.94214H219.397953v-72.94214z m0 0" p-id="4752"></path><path d="M803.804279 439.081674h73.049302v583.549024h-73.049302V439.081674zM0.512 146.443907h584.132465v72.94214H0.512v-72.94214z m193.107349 631.581767L923.850419 47.794605l51.581023 51.581023-730.23107 730.219163-51.581023-51.569117z m0 0" p-id="4753"  fill="currentColor"></path></svg>
                        <span class="header-tools-notice-num"></span>`,
            onClick: async function () {
                const zlPage = document.querySelector('zl-pagecontent');
                if (!zlPage) {
                    return zlHint.ShowInfo("仅支持页面内容截图");
                }
                let chart = zlPage.querySelectorAll('.zl-hrscomponent');
                if (chart.length == 1) {
                    //单页面关系图导出
                    await chart[0].ExportImage();
                    return;
                }
                zlPage.ExportToImg();
            }
        });

        this.#zlHeader?.RegExtTool(regButtons);

        //if (this.#zlHeader) {
        //启用讨论,且非发布状态下才有讨论功能
        if (this.#option.UseDiscuss && !window.HrsEnv?.Release) {
            try {
                this.#loadDiscussEle();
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
            catch (ex) {
                zlHint.Error("讨论加载异常", ex);
            }
        }
        //}        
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
            const url = new URL(location.origin + msg.Url);
            const urlPars = url.searchParams;
            const discussid = urlPars.get('discussid');
            const msgid = urlPars.get('msgid');
            let pageid = urlPars.get('id') ?? urlPars.get('pageid');

            if (!pageid) {
                if (url.search) {
                    const curUrlPar = HrsApp.CreateUrlPar(url.href);
                    pageid = curUrlPar.id ?? curUrlPar.pageid;
                }
                else {
                    pathPart = url.pathname;
                    // 3. 特殊处理：从路径中提取 id / pageid
                    // 定义 UUID 正则
                    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
                    const pathSegments = pathPart.split('/').filter(Boolean);
                    const lastSegment = pathSegments[pathSegments.length - 1];

                    if (lastSegment && uuidRegex.test(lastSegment)) {
                        // 如果路径末尾是 UUID，则覆盖或填充 id 和 pageid
                        // 优先保证路径里的 ID 权重最高
                        pageid = lastSegment;
                    }
                }
            }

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
        this.#zldiscuss.UserStatusChange();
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

    /**
     * 初始化讨论组件
     */
    #loadDiscussEle() {
        if (window.HrsEnv?.Release) {
            layer.msg("发布环境不支持讨论");
            return;
        }
        const zldiscuss = document.querySelector('#zldiscuss');
        if (zldiscuss) {
            this.#zldiscuss = zldiscuss;
        }
        else {
            this.#zldiscuss = document.createElement('zl-discuss');
            this.#zldiscuss.setAttribute("id", "zldiscuss");

            document.querySelector('.zl-content-body').appendChild(this.#zldiscuss);
            this.#zldiscuss.Init();
        }
    }

    getPageId() {
        return HrsApp.PageUrlPar.id ?? HrsApp.PageUrlPar.pageid;
    }

    #configSettingBtn() {
        let _this = this;
        //创建列表设置按钮
        if (!window.HrsEnv?.Release && !this.#zlHeader?.HasExtTool("listConfig")) {
            this.#zlHeader.AttachExtTool({
                key: "listConfig",
                type: "HtmlTool",
                title: "资源设置",
                html: `
            
                 <div class="header-tools-set-basic">
                    <div class="header-tools-set-basic-btn" data-toggle="modal" data-target="#basicBackdrop">
                        <svg t="1730786970755" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="27709" width="16" height="16"><path d="M833.75 911.25l136.25-170L900 630l11.25-51.25 110-67.5-48.75-213.75-128.75-15-32.5-41.25L825 111.25 627.5 15l-91.25 91.25-52.5 0-91.25-92.5L195 107.5l15 128.75-32.5 41.25L48.75 291.25 1.25 505l110 70L122.5 625l-68.75 108.75 136.25 172.5 122.5-42.5 47.5 23.75 42.5 122.5L622.5 1012.5l42.5-122.5 47.5-22.5L833.75 911.25zM566.25 933.75l-107.5-1.25-35-101.25-106.25-51.25-100 35L150 730l56.25-90L180 525l-90-57.5L112.5 363.75l106.25-11.25 72.5-91.25-12.5-106.25 96.25-46.25 75 76.25 117.5 1.25 75-75 96.25 47.5-11.25 106.25 73.75 92.5 106.25 12.5 23.75 105-90 56.25-26.25 115 57.5 90-66.25 83.75-100-36.25-106.25 50L566.25 933.75zM662.5 391.25c-67.5-85-191.25-100-275-32.5-83.75 67.5-97.5 190-30 275s191.25 100 275 32.5C717.5 600 730 476.25 662.5 391.25zM415 588.75c-42.5-53.75-33.75-131.25 18.75-172.5 52.5-41.25 130-32.5 172.5 20 42.5 53.75 33.75 131.25-18.75 172.5C533.75 651.25 456.25 642.5 415 588.75z" fill="currentColor" p-id="27710"></path></svg>
                    </div>
                    <div class="modal fade" id="basicBackdrop" tabindex="-1" aria-labelledby="basicBackdropLabel" aria-hidden="true">
                      <div class="modal-dialog">
                        <div class="modal-content">
                          <div class="modal-header">
                            <h5 class="modal-title" id="basicBackdropLabel">设置</h5>
                            <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                              <span aria-hidden="true">&times;</span>
                            </button>
                          </div>
                          <div class="modal-body">
                            <div class="theme-modal-title" style="display: block;">基础设置</div>
                            <div class="theme-modal-form" style="display: block;">
                                <div class="theme-modal-form-link">资源设置</div>
                            </div>
                          </div>
                          <div class="modal-footer">

                          </div>
                        </div>
                      </div>
                    </div>
                </div>            
                `,
            });

            //设置
            //显示面板
            this.#zlHeader.querySelector(".header-tools-set-basic-btn").addEventListener("click", () => {
                $("#basicBackdrop").modal("show");

                let isList = false;
                const calcType = (id) => {
                    let ret = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify({
                        "resTypeId": "7aac8f4c-60de-42a1-ac2a-430d2ae362f3",
                        "viewId": "a060e94f-64f0-424c-848d-0db45b6401ab",
                        "row": 0,
                        "source": "资源类型",
                        "matching": [
                            {
                                "relId": "resource_detail_id",
                                "compare": "=",
                                "val": id
                            }
                        ]
                    }), "");
                    if (!ret.Success) {
                        return;
                    }
                    let typeData = ret.Data;
                    if (!typeData || typeData.length == 0) {
                        return;
                    }
                    typeData = typeData[0];

                    // 获取文档类型
                    const docType = typeData["bfc644fd-5e6a-41d1-b31f-50778b0d4672"];
                    const authority_type = typeData["authority_type"];
                    if ((authority_type?.toLocaleUpperCase() == "M" || authority_type == null || authority_type === "") && (docType == "b238cf12-ac0b-bdea-4bd8-079ceb05cd3b" || docType == "e47a7cdc-f0d5-4ef6-baea-c6a54e698bfb" || docType == "b082654b-a9fb-a9cc-875b-3e4c95db1b51")) {
                        isList = true;
                    }
                }
                let id = _this.getPageId();
                if (id) {
                    calcType(id);
                }
                const chis = basicBackdrop.querySelector('.modal-body').children;
                if (isList) {
                    //chis[0].style.display = 'block';
                    chis[1].style.display = 'block';
                }
                else {
                    //chis[0].style.display = 'none';
                    chis[1].style.display = 'none';
                }
            });

            let modalLink = this.#zlHeader.querySelector('.theme-modal-form-link');
            if (modalLink) {
                modalLink.onclick = () => {
                    $("#basicBackdrop").modal("hide");
                    let id = _this.getPageId();
                    const qmList = [...document.querySelectorAll('zl-qmlist')].filter(m => m.View?.view_type_id == id);
                    const url = `/sys/pageViewById?pageid=bd6bd0ac-57d6-4531-893e-5fe7f5255b22&resourceId=${id}&udscode=${webapi.udsCode}`;
                    layer.open({
                        type: 2,
                        title: "列表设置",
                        shade: 0.3,
                        btn: [],
                        area: ['85vw', "85vh"], //宽高
                        content: url,
                        success: function (layero, index) {
                        },
                        end: function () {
                            qmList.forEach(m => m.ReLoadDom());
                        }
                    });
                }
            }
        }
        else {
            //显示列表配置按钮
            if (!window.HrsEnv?.Release) this.#zlHeader?.ShowExtTool("listConfig");
        }
    }

    /**
     * 载入节点内容
     * @param {any} pageData
     * @param {any} option
     */
    async LoadNodeContent(pageData, option = {
        isOnlyread: false, // 默认可编辑
        allowReadOnlaySwitchCircle: false // 允许圈加载
    }) {
        let _this = this;
        const content = document.getElementById("contentArea");

        this.#zlHeader?.HideExtTool("listConfig");

        if (pageData.nodeTypeId === "7aac8f4c-60de-42a1-ac2a-430d2ae362f3") {
            //创建列表设置按钮
            _this.#configSettingBtn();
        }

        if (pageData.resTypeId === PageHelper.ResType["清空"]) {
            content.innerHTML = "";
        }
        else if (pageData.resTypeId == PageHelper.ResType["资源"]) {
            //载入数据区域相关的元素
            await ElementFactory.LoadCustomElement([
                "zl-rightpage"
            ]);
            // 获取权限信息
            content.innerHTML = `<zl-rightpage id="listContent"></zl-rightpage>`;
            const list = content.querySelector("zl-rightpage#listContent");
            //获取url中的viewId参数
            let viewId = new URLSearchParams(location.search).get("viewid");
            if (viewId) {
                list.view_id = viewId;
            }
            const option = {
                resource_type_id: pageData.Id,
                view_id: viewId
            }
            list.option = option;
        }
        else if (pageData.resTypeId === PageHelper.ResType["列表"]) {
            //载入数据区域相关的元素
            await ElementFactory.LoadCustomElement([
                "zl-rightpage",
            ]);
            content.innerHTML = `<zl-rightpage id="listContent"></zl-rightpage>`;
            const list = content.querySelector("zl-rightpage#listContent");
            const option = {
                resource_type_id: pageData.resDelId,
                useAsComponent: pageData.useAsComponent,
            }
            list.option = option;
        }
        else if (pageData.resTypeId == PageHelper.ResType["文档"]) {
            //载入数据区域相关的元素
            await ElementFactory.LoadCustomElement([
                "zl-ckeditor",
                "zl-doctree",
                "zl-office",
                "zl-doc",
            ]);
            content.innerHTML = `<zl-doc id="docContent"></zl-doc>`;
            const docEle = content.querySelector("zl-doc#docContent");
            const option = {
                resource_type_id: pageData.resDelId,
                ...pageData.option,
                resourceTypeId: pageData.resource_type_id
            }
            docEle.option = option;
        }
        else if (pageData.resTypeId === PageHelper.ResType["页面"]) {
            //载入内容区域相关的元素
            await ElementFactory.LoadCustomElement([
                "zl-pagecontent",
            ]);
            //获取页面信息
            const pageContentInfo = this.#GetPageInfo(pageData);
            const executePageLoad = () => {
                // 获取权限信息
                let editPagePower = pageContentInfo.authority_type;
                // 获取是否切圈权限
                let switchCirclePower = pageContentInfo.allowSwitchDomin || pageContentInfo.allowExternalDataSource;
                //载入布局相关依赖,需要再元素之前提前载入布局的依赖，这里主要指对应的样式
                let layoutType = pageContentInfo.layoutType ?? "流式布局";
                (async () => {
                    //加载界面
                    let isReadonly = !editPagePower ? `onlyread="true"` : "";
                    let allowchangecircle = (switchCirclePower && option.allowReadOnlaySwitchCircle) ? `allowswitchcircle=true` : "";
                    if (content.children[0]?.Dispose) content.children[0].Dispose();
                    let hidemobleframeClass = "";
                    if (pageContentInfo.ismobile === true && getQueryVariable("hideframe") === "true") {
                        hidemobleframeClass = "mobile_section_footer-hide";
                    }
                    content.innerHTML = `<zl-pagecontent id="normalArea" class="zl-home ${hidemobleframeClass}" ${allowchangecircle} ismobile="${pageContentInfo.ismobile}" layouttype="${layoutType}" ${isReadonly}></zl-pagecontent>`;
                    const pageContent = content.querySelector("zl-pagecontent#normalArea");
                    await pageContent.LoadPage(pageContentInfo);
                    pageContent.onSavePage = (event, data) => {
                        this.#SaveInfo({
                            pageData: pageData,
                            layout: data.layout,
                            componentInfos: data.componentInfos,
                            linkage: data.linkage,
                            code: data.code,
                            onlyPageId: false,
                            urlParameters: data.urlParameters,
                            pageOperation: data.pageOperation
                        });
                    }
                })();
            }
            const storageKey = `page_refresh_lock_${window.location.href}`;
            const limitMs = pageContentInfo.refreshTime * 1000;

            const lastTime = localStorage.getItem(storageKey);
            const now = Date.now();
            //判断页面刷新时间
            if (pageContentInfo.refreshTime !== null) {
                if (lastTime && (now - lastTime < limitMs)) {
                    const remainingMs = limitMs - (now - lastTime);
                    const remainingSec = Math.ceil(remainingMs / 1000);

                    if (content.children[0]?.Dispose) content.children[0].Dispose();

                    const warningHtml = `
                <div style="display: flex; flex-direction: column; justify-content: center; align-items: center; height: 100%; width: 100%; background-color: #f8f9fa; color: #333; font-family: system-ui, -apple-system, sans-serif; text-align: center; padding: 20px; box-sizing: border-box;">
                    <div style="font-size: 48px; margin-bottom: 20px; color: #ff9800;">⏳</div>
                    <div style="font-size: 20px; font-weight: 600; margin-bottom: 10px;">访问过于频繁</div>
                    <div style="font-size: 14px; color: #666; margin-bottom: 20px;">
                        请等待 <span id="coolDownTimer" style="font-size: 24px; font-weight: bold; color: #dc3545; padding: 0 5px;">${remainingSec}</span> 秒后再次加载。
                    </div>
                    <button id="manualRefreshBtn" style="padding: 8px 24px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 14px; opacity: 0.5; pointer-events: none; transition: all 0.3s;">
                        重新加载
                    </button>
                </div>
            `;
                    //localStorage.setItem(storageKey, now);
                    content.innerHTML = warningHtml;

                    const timerSpan = content.querySelector('#coolDownTimer');
                    const btn = content.querySelector('#manualRefreshBtn');
                    let counter = remainingSec;

                    const timerId = setInterval(() => {
                        counter--;
                        if (timerSpan) timerSpan.innerText = counter;
                        if (counter <= 0) {
                            clearInterval(timerId);
                            if (timerSpan) timerSpan.innerText = 0;
                            if (btn) {
                                btn.innerText = "点击重新加载";
                                btn.style.opacity = '1';
                                btn.style.pointerEvents = 'auto';
                                btn.style.background = '#0056b3'; // 变深色提示可点击

                                btn.onclick = () => {
                                    executePageLoad();
                                    const now = Date.now();
                                    localStorage.setItem(storageKey, now);
                                }
                            }
                        }
                    }, 1000);
                    return;
                } else {
                    localStorage.setItem(storageKey, now);
                }
            }

            executePageLoad();

        }
        else if (pageData.resTypeId === PageHelper.ResType["页面内容"]) {
            //载入内容区域相关的元素
            await ElementFactory.LoadCustomElement([
                "zl-pagecontent",
            ]);
            const pageId = pageData.pageId;
            // 判断是否为自定义页面
            if (pageData.isCustomPage === true) {
                content.innerHTML = ``;
                // 获取页面信息
                const pageContentInfo = this.#GetCustomPageInfoByPageId({ Id: pageId });
                const selfHtml = pageContentInfo["449a8a19-c7a5-47b8-b7ea-bf8ded079618"] ?? "";
                const selfCss = pageContentInfo["629c2d73-398e-414a-ad52-22cddd17b19e"] ?? "";
                const selfJs = pageContentInfo["aa595736-d6c8-4565-affc-6f10bf8ecf02"] ?? "";
                const iframe = document.createElement("iframe");
                iframe.style.width = "100%";
                iframe.style.height = "100%";
                iframe.style.border = "0";
                iframe.onload = function () {
                    try {
                        const doc = iframe.contentDocument || iframe.contentWindow.document;
                        doc.open();
                        doc.write(selfHtml);
                        doc.close();
                        // 创建css
                        const style = doc.createElement("style");
                        style.textContent = selfCss;
                        doc.head.appendChild(style);
                        // 创建js
                        const script = doc.createElement("script");
                        script.type = "text/javascript";
                        script.text = selfJs;
                        doc.body.appendChild(script);
                    } catch (e) {
                        zlHint.Error("自定义页面脚本加载错误", e);
                    }
                }
                content.appendChild(iframe);
            } else {
                //获取页面信息
                const pageContentInfo = this.#GetPageInfoByPageId({ Id: pageId });
                // 获取权限信息
                let editPagePower = pageContentInfo.authority_type;
                // 获取是否切圈权限
                let switchCirclePower = pageContentInfo.allowSwitchDomin || pageContentInfo.allowExternalDataSource;
                //载入布局相关依赖,需要再元素之前提前载入布局的依赖，这里主要指对应的样式
                let layoutType = pageContentInfo.layoutType ?? "流式布局";
                (async () => {
                    let isReadonly = (option.isOnlyread || !editPagePower) ? `onlyread="true"` : "";
                    let allowchangecircle = (switchCirclePower && option.allowReadOnlaySwitchCircle) ? `allowswitchcircle=true` : "";
                    let hidemobleframeClass = "";
                    if (pageContentInfo.ismobile === true && getQueryVariable("hideframe") === "true") {
                        hidemobleframeClass = "mobile_section_footer-hide";
                    }
                    //加载界面
                    content.innerHTML = `<zl-pagecontent id="normalArea" ${allowchangecircle} class="zl-home ${hidemobleframeClass}" ismobile="${pageContentInfo.ismobile}" layouttype="${layoutType}" ${isReadonly}></zl-pagecontent>`;

                    const pageContent = content.querySelector("zl-pagecontent#normalArea");
                    await pageContent.LoadPage(pageContentInfo);
                    pageContent.onSavePage = (event, data) => {
                        this.#SaveInfo({
                            pageData: pageData,
                            layout: data.layout,
                            componentInfos: data.componentInfos,
                            linkage: data.linkage,
                            code: data.code,
                            onlyPageId: true,
                            urlParameters: data.urlParameters,
                            pageOperation: data.pageOperation
                        });
                    }
                })();
            }
        }
        else if (pageData.resTypeId === PageHelper.ResType["子页面"]) {
            let url = new URLSearchParams(pageData.url);
            //url.set('isEdit', true);
            content.innerHTML = `<iframe src="${decodeURIComponent(url.toString())}" style="border: 0"></iframe>`;
        }
        else if (pageData.resTypeId === PageHelper.ResType["智能文档"]) {
            //载入内容区域相关的元素
            await ElementFactory.LoadCustomElement([
                "zl-editpage",
                "zl-texttree"
            ]);
            //获取页面信息
            //const pageContentInfo = GetPageInfoByPageId({ Id: pageData.pageId });
            // 获取权限信息
            //let editPagePower = pageContentInfo.authority_type;
            //载入布局相关依赖,需要再元素之前提前载入布局的依赖，这里主要指对应的样式
            //let layoutType = pageContentInfo.layoutType ?? "流式布局";
            (async () => {
                //let isReadonly = (option.isOnlyread || !editPagePower) ? `onlyread="true"` : "";
                //加载界面
                content.innerHTML = `<div class="editpage-table"></div><zl-editpage id="normalArea" class="zl-home"></zl-editpage>`;
                const pageContent = content.querySelector("zl-editpage#normalArea");

                let viewInfo = ResourceApi.GetDetailResViewIsAllViewByResTypeId(pageData.resDelId);
                //viewInfo.view_columns = viewInfo.view_columns.filter(a => a.column_prop_id === "9c868ff1-7c12-0cdc-1490-86666d80841b")
                let viewData = ResourceApi.GetResourceDetailRelByResTypeIdAndViewId({ resTypeId: viewInfo.view_type_id, viewId: viewInfo.view_id });
                let viewShow = viewInfo.ViewShows[0];
                let canEdit = viewInfo.authority_type !== "W" && viewInfo.authority_type !== "R";
                const option = {
                    title: viewInfo.view_type_name,
                    view: viewInfo,
                    viewShow: viewShow,
                    prop: viewShow.Prop ?? {},
                    data: viewData, //this.#filterData ?? this.#showData,    //数据
                    editPermission: true,//表格管理全权限
                    editDataPower: true,//数据编辑权限
                    useAsComponent: true,    //是否以部件形式使用，作为部件使用时，不显示新增列按钮，不能粘贴数据的列表
                    async onSelectDataChanged(data) {
                        //能不能编辑明细
                        let canEditDetail = data.authority_type !== "R";
                        await pageContent.LoadDetailPage({
                            detailData: data,
                            readonly: !canEditDetail,
                            onSaveDetailData(saveData) {
                                //处理垃圾文件数据
                                if (Array.isArray(saveData?.files) && saveData?.files.length == 2 && saveData?.files[0]?.SaveSign == 2) {
                                    let fileNewInfo = saveData?.files[1];
                                    saveData.files = [fileNewInfo];
                                }
                                qmList.UpdateRowData(saveData);
                            },
                            onQuitEdit() {
                                if (canEdit) qmList.SetEditBtn(true);
                            },
                            onActiveEdit() {
                                if (canEdit) qmList.SetEditBtn(false);
                            }
                        });
                        pageContent.ReloadData(data);
                    },
                    async onClickEdit() {
                        await pageContent.LoadModelPage({
                            resDetailId: viewInfo.view_type_id,
                            onQuitEdit() {
                                option.onSelectDataChanged(qmList.GetSelectData()[0]);
                                if (canEdit) qmList.SetEditBtn(true);
                            },
                            onActiveEdit() {
                                if (canEdit) qmList.SetEditBtn(false);
                            }
                        });
                        pageContent.ActiveEdit();
                    }
                }
                let qmList = document.createElement("zl-texttree");
                qmList.option = option;
                qmList.SetEditBtn(canEdit);
                content.querySelector(".editpage-table").appendChild(qmList);
            })();
        }
        else if (pageData.resTypeId === PageHelper.ResType["关系图"]) {
            if (window.HrsEnv?.Release) {
                layer.msg("发布环境不支持关系图");
                return;
            }
            //载入数据区域相关的元素
            await ElementFactory.LoadCustomElement([
                "zl-charts"
            ]);
            let data = PageApi.GetRealtionGraphInfo(pageData.resDelId);
            let { "efe051f1-a470-4500-9bd8-ced46c7b9d42": 图形类型,
                "c8f586ea-f2bf-4fdc-a96c-35cfce3dd64a": 节点,
                "31770824-3fe9-40a4-8f68-1101e8375e01": 操作,
                "31770824-3fe9-40a4-8f68-1101e8375e01_Name": 操作名称 } = data[0];
            if (!图形类型 || !节点) {
                content.innerHTML = `<div class="zl-charts-page-container"><zl-charts-single-prop></zl-charts-single-prop></div>`;
                let charts = content.querySelector("zl-charts-single-prop");
                charts.option = {
                    value: {},
                    onSave: async (value) => {
                        content.innerHTML = `<div class="zl-charts-page-container-set"><svg t="1730786970755" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="27709" width="16" height="16"><path d="M833.75 911.25l136.25-170L900 630l11.25-51.25 110-67.5-48.75-213.75-128.75-15-32.5-41.25L825 111.25 627.5 15l-91.25 91.25-52.5 0-91.25-92.5L195 107.5l15 128.75-32.5 41.25L48.75 291.25 1.25 505l110 70L122.5 625l-68.75 108.75 136.25 172.5 122.5-42.5 47.5 23.75 42.5 122.5L622.5 1012.5l42.5-122.5 47.5-22.5L833.75 911.25zM566.25 933.75l-107.5-1.25-35-101.25-106.25-51.25-100 35L150 730l56.25-90L180 525l-90-57.5L112.5 363.75l106.25-11.25 72.5-91.25-12.5-106.25 96.25-46.25 75 76.25 117.5 1.25 75-75 96.25 47.5-11.25 106.25 73.75 92.5 106.25 12.5 23.75 105-90 56.25-26.25 115 57.5 90-66.25 83.75-100-36.25-106.25 50L566.25 933.75zM662.5 391.25c-67.5-85-191.25-100-275-32.5-83.75 67.5-97.5 190-30 275s191.25 100 275 32.5C717.5 600 730 476.25 662.5 391.25zM415 588.75c-42.5-53.75-33.75-131.25 18.75-172.5 52.5-41.25 130-32.5 172.5 20 42.5 53.75 33.75 131.25-18.75 172.5C533.75 651.25 456.25 642.5 415 588.75z" fill="currentColor" p-id="27710"></path></svg></div><zl-charts id="reldiagramContent"></zl-charts>`;
                        let containerCharts = content.querySelector("zl-charts#reldiagramContent");
                        const chartOption = {
                            ...value,
                            操作: value.操作.map(a => ({
                                operationType: a.resource_detail_id,
                                operationName: a.detail_name,
                                Id: uuid()
                            }))
                        }
                        const nodeSave = [];
                        for (let i in value) {
                            if (i.includes("节点")) {
                                const val = value[i];
                                if (val) {
                                    nodeSave.push({
                                        name: i,
                                        value: val
                                    });
                                }
                            }
                        }
                        const saveData = {
                            ...data[0],
                            save_sign: 1,
                            "efe051f1-a470-4500-9bd8-ced46c7b9d42": chartOption.图形类型,
                            "c8f586ea-f2bf-4fdc-a96c-35cfce3dd64a": JSON.stringify(nodeSave),
                            "31770824-3fe9-40a4-8f68-1101e8375e01": value.操作.map(a => a.resource_detail_id).join(",")
                        }

                        let ret = hrsPost("/API/FormalResourceDetail/SaveResourceDetail", JSON.stringify(saveData), "", {
                            udsCode: null
                        });
                        if (!ret.Success) {
                            zlHint.ShowError("关系图保存失败", new Error(ret.Msg));
                            return;
                        }
                        const option = {
                            container: containerCharts,
                            id: "com_fd60vkq67y",
                            properties: {
                                uuid: pageData.resDelId,
                                setting: JSON.stringify(chartOption),
                                depth: 0
                            }
                        }
                        await containerCharts.InitOption(option);
                        containerCharts.LoadData({ sava_sign: 1 });
                    }
                };
                charts.InitDom();
            } else {
                content.innerHTML = `<div class="zl-charts-page-container-set"><svg t="1730786970755" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="27709" width="16" height="16"><path d="M833.75 911.25l136.25-170L900 630l11.25-51.25 110-67.5-48.75-213.75-128.75-15-32.5-41.25L825 111.25 627.5 15l-91.25 91.25-52.5 0-91.25-92.5L195 107.5l15 128.75-32.5 41.25L48.75 291.25 1.25 505l110 70L122.5 625l-68.75 108.75 136.25 172.5 122.5-42.5 47.5 23.75 42.5 122.5L622.5 1012.5l42.5-122.5 47.5-22.5L833.75 911.25zM566.25 933.75l-107.5-1.25-35-101.25-106.25-51.25-100 35L150 730l56.25-90L180 525l-90-57.5L112.5 363.75l106.25-11.25 72.5-91.25-12.5-106.25 96.25-46.25 75 76.25 117.5 1.25 75-75 96.25 47.5-11.25 106.25 73.75 92.5 106.25 12.5 23.75 105-90 56.25-26.25 115 57.5 90-66.25 83.75-100-36.25-106.25 50L566.25 933.75zM662.5 391.25c-67.5-85-191.25-100-275-32.5-83.75 67.5-97.5 190-30 275s191.25 100 275 32.5C717.5 600 730 476.25 662.5 391.25zM415 588.75c-42.5-53.75-33.75-131.25 18.75-172.5 52.5-41.25 130-32.5 172.5 20 42.5 53.75 33.75 131.25-18.75 172.5C533.75 651.25 456.25 642.5 415 588.75z" fill="currentColor" p-id="27710"></path></svg></div><zl-charts id="reldiagramContent"></zl-charts>`;
                let containerCharts = content.querySelector("zl-charts#reldiagramContent");
                let nodeInfo = {};
                if (节点) {
                    JSON.parse(节点).forEach((item) => {
                        nodeInfo[item.name] = item.value;
                    })
                }
                let operationInfo = [];
                if (操作) {
                    let operationArr = 操作.split(",");
                    let operationNameArr = 操作名称.split(",");
                    operationArr.forEach((item, index) => {
                        operationInfo.push({
                            operationType: item,
                            operationName: operationNameArr[index],
                            Id: uuid()
                        });
                    });
                }

                const chartOption = {
                    "图形类型": 图形类型,
                    ...nodeInfo,
                    操作: operationInfo
                }
                const option = {
                    container: containerCharts,
                    id: "com_fd60vkq67y",
                    properties: {
                        uuid: pageData.resDelId,
                        setting: JSON.stringify(chartOption),
                        depth: 0
                    }
                }
                await containerCharts.InitOption(option);
                containerCharts.LoadData();
            }
            $(content).on("click", ".zl-charts-page-container-set", () => {
                content.innerHTML = `<div class="zl-charts-page-container"><zl-charts-single-prop></zl-charts-single-prop></div>`;
                let charts = content.querySelector("zl-charts-single-prop");
                charts.option = {
                    value: {
                        图形类型, 操作, 操作名称, 节点
                    },
                    onSave: async (value) => {
                        content.innerHTML = `<div class="zl-charts-page-container-set"><svg t="1730786970755" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="27709" width="16" height="16"><path d="M833.75 911.25l136.25-170L900 630l11.25-51.25 110-67.5-48.75-213.75-128.75-15-32.5-41.25L825 111.25 627.5 15l-91.25 91.25-52.5 0-91.25-92.5L195 107.5l15 128.75-32.5 41.25L48.75 291.25 1.25 505l110 70L122.5 625l-68.75 108.75 136.25 172.5 122.5-42.5 47.5 23.75 42.5 122.5L622.5 1012.5l42.5-122.5 47.5-22.5L833.75 911.25zM566.25 933.75l-107.5-1.25-35-101.25-106.25-51.25-100 35L150 730l56.25-90L180 525l-90-57.5L112.5 363.75l106.25-11.25 72.5-91.25-12.5-106.25 96.25-46.25 75 76.25 117.5 1.25 75-75 96.25 47.5-11.25 106.25 73.75 92.5 106.25 12.5 23.75 105-90 56.25-26.25 115 57.5 90-66.25 83.75-100-36.25-106.25 50L566.25 933.75zM662.5 391.25c-67.5-85-191.25-100-275-32.5-83.75 67.5-97.5 190-30 275s191.25 100 275 32.5C717.5 600 730 476.25 662.5 391.25zM415 588.75c-42.5-53.75-33.75-131.25 18.75-172.5 52.5-41.25 130-32.5 172.5 20 42.5 53.75 33.75 131.25-18.75 172.5C533.75 651.25 456.25 642.5 415 588.75z" fill="currentColor" p-id="27710"></path></svg></div><zl-charts id="reldiagramContent"></zl-charts>`;
                        let containerCharts = content.querySelector("zl-charts#reldiagramContent");
                        const chartOption = {
                            ...value,
                            操作: value.操作.map(a => ({
                                operationType: a.resource_detail_id,
                                operationName: a.detail_name,
                                Id: uuid()
                            }))
                        }
                        const nodeSave = [];
                        for (let i in value) {
                            if (i.includes("节点")) {
                                const val = value[i];
                                if (val) {
                                    nodeSave.push({
                                        name: i,
                                        value: val
                                    });
                                }
                            }
                        }
                        const saveData = {
                            ...data[0],
                            save_sign: 1,
                            "efe051f1-a470-4500-9bd8-ced46c7b9d42": chartOption.图形类型,
                            "c8f586ea-f2bf-4fdc-a96c-35cfce3dd64a": JSON.stringify(nodeSave),
                            "31770824-3fe9-40a4-8f68-1101e8375e01": value.操作.map(a => a.resource_detail_id).join(",")
                        }
                        操作 = value.操作.map(a => a.resource_detail_id).join(",");

                        let ret = hrsPost("/API/FormalResourceDetail/SaveResourceDetail", JSON.stringify(saveData), "", {
                            udsCode: null
                        });
                        if (!ret.Success) {
                            zlHint.ShowError("关系图保存失败", new Error(ret.Msg));
                            return;
                        }
                        const option = {
                            container: containerCharts,
                            id: "com_fd60vkq67y",
                            properties: {
                                uuid: pageData.resDelId,
                                setting: JSON.stringify(chartOption),
                                depth: 0
                            }
                        }
                        await containerCharts.InitOption(option);
                        containerCharts.LoadData();
                    }
                };
                charts.InitDom();
            })
        }
        else {
            // 明细
            await ElementFactory.LoadCustomElement([
                "zl-rightpagesingle"
            ]);

            content.innerHTML = `<zl-rightpagesingle id="listContent"></zl-rightpagesingle>`;
            const list = content.querySelector("zl-rightpagesingle#listContent");
            //获取url中的viewId参数
            let { viewId, resTypeId, showId, resDesId } = pageData;
            if (viewId) {
                list.view_id = viewId;
            }
            const option = {
                resource_type_id: resTypeId,
                view_id: viewId,
                view_display_id: showId,
                detail_id: resDesId,
            }
            list.option = option;
        }

        //延迟加载讨论内容
        if (this.#option.UseDiscuss && !window.HrsEnv?.Release) {
            //判断是否传递msgid,如果有则不延迟加载，避免感觉卡顿
            const msgid = new URLSearchParams(location.search).get('msgid');
            const zldiscuss = document.querySelector('#zldiscuss');

            let loadDiscussMessage = () => {
                try {
                    //更新用户消息数量
                    _this.#changeNotifyNum();

                    if (zldiscuss) {
                        const discussid = new URLSearchParams(location.search).get('discussid');
                        if (discussid) {
                            if (discussid !== zldiscuss.Pid) {
                                zldiscuss.Show = false;
                            }
                            zldiscuss.LoadDiscuss(discussid, null, { sign: 0 });
                            zldiscuss.Show = true;
                            zldiscuss.RollingMessage(msgid);
                        }
                    }
                }
                catch (error) {
                    zlHint.Error("载入讨论异常", error);
                }
            }

            if (msgid || zldiscuss?.Show) {
                //如果指定了消息id,或当前讨论面板处于显示状态,则降低延迟加载时间
                setTimeout(() => {
                    loadDiscussMessage();
                }, 500);
            }
            else {
                setTimeout(() => {
                    loadDiscussMessage();
                }, 4000);
            }
            if (zldiscuss) {
                let id = this.getPageId();
                if (zldiscuss.Show) {
                    if (id !== zldiscuss.Pid) {
                        zldiscuss.Show = false;
                    }
                    zldiscuss.LoadDiscuss(id, null, { sign: 0 });
                }
            }
        }
    }

    #ConvertPageStructor(pageInfo) {
        if (!pageInfo) {
            pageInfo = {
                "f706530b-caf7-1323-1647-a82c51c8f86d": "",//页面HTML
                "b887a3ed-b4ce-892f-f1b7-5d9569f6d6cf": null,//组件配置
                "ade041f1-b0bc-81d9-e8e0-a842b5146235": null,//联动配置
                "ae973c51-bf25-9496-081d-5e40e0320142": "流式布局",//布局器类别
                "f51f07ad-a9dd-4608-8898-bf9a1fba9ad3": "",//页面自定义代码"
                "a9a765ec-94e1-4a9b-9aff-f801a7346926": null, // 页面URL参数
                "f11b5eae-47d1-46f9-a4f4-7c3de2b21d35": null, // 是否移动端 
                "65cc79bc-f370-495f-a2d2-15a8d342c47e": null, // 移动端右侧页面URL
                "22b4cdcc-8edd-40d5-9830-036242d7e051": null // 刷新时间"
            };

        }
        let { "f706530b-caf7-1323-1647-a82c51c8f86d": a, "b887a3ed-b4ce-892f-f1b7-5d9569f6d6cf": b,
            "ade041f1-b0bc-81d9-e8e0-a842b5146235": c, "ae973c51-bf25-9496-081d-5e40e0320142": d,
            "a9a765ec-94e1-4a9b-9aff-f801a7346926": e, "f11b5eae-47d1-46f9-a4f4-7c3de2b21d35": f,
            "22b4cdcc-8edd-40d5-9830-036242d7e051": g, "65cc79bc-f370-495f-a2d2-15a8d342c47e": h } = pageInfo;
        return {
            id: pageInfo["resource_detail_id"],
            layout: a,
            componentInfos: b,
            linkage: c,
            layoutType: d ?? "流式布局",
            code: pageInfo["f51f07ad-a9dd-4608-8898-bf9a1fba9ad3"] ?? "",
            allowSwitchDomin: pageInfo["7e079660-e7ca-4c3b-a820-d503396c00c1"] === "True" ?? "",
            allowExternalDataSource: pageInfo["91e926cf-bcd4-41c1-8765-2a8fc4fe4bbb"] === "True" ?? "",
            authority_type: pageInfo["authority_type"] !== "R" ? true : false,
            urlParameters: e,
            ismobile: f === "True" ? true : false,
            refreshTime: g ?? null,
            pageOperation: h
        };
    }


    #GetPageInfo(treeInfo) {
        let { resTypeId, viewId, resDesId } = treeInfo;
        if (Cache.getCache(resDesId)) return Cache.getCache(resDesId);

        //根据明细id获取页面明细信息
        let pageInfo = PageApi.GetPageDetailInfo(resTypeId, viewId, resDesId);

        let ret = this.#ConvertPageStructor(pageInfo[0]);

        Cache.setCache(resDesId, ret);

        return ret;
    }


    #GetPageInfoByPageId(treeInfo) {
        let { Id, Type, ResType } = treeInfo;
        if (Cache.getCache(Id)) return Cache.getCache(Id);

        let pageInfo;
        pageInfo = PageApi.GetPageInfoByTeamIdOrKnowledgeId(Id);

        let ret = this.#ConvertPageStructor(pageInfo[0]);

        Cache.setCache(Id, ret);
        return ret;
    }

    #GetCustomPageInfoByPageId(treeInfo) {
        let { Id, Type, ResType } = treeInfo;
        //if (Cache.getCache(Id)) return Cache.getCache(Id);
        let ret = PageApi.GetCustomPageInfoByPageId(Id)[0];
        //Cache.setCache(Id, ret);
        return ret;
    }


    /**
     * 异步保存方式
     * @param {any} param0
     */
    #SaveInfo({ pageData, layout, componentInfos, linkage, code = "", onlyPageId, urlParameters, pageOperation }) {
        // 保存的信息
        return new Promise((r) => {
            let obj = { pageData, layout, componentInfos, linkage, code, onlyPageId, urlParameters, pageOperation };
            setTimeout(() => {
                r(obj)
            }, 300)
        }).then(({ pageData, layout, componentInfos, linkage, code, onlyPageId, urlParameters, pageOperation }) => {

            let { htmlSaveInfo, componentDetailInfos, parameterDetailInfos } = this.#GetSaveInfoByTree({ pageData, layout, componentInfos, linkage, code, onlyPageId, urlParameters, pageOperation });

            // 获取保存页面到服务的结果
            let savePageSign = PageApi.SavePageInfo(htmlSaveInfo);
            let { "f706530b-caf7-1323-1647-a82c51c8f86d": a, "b887a3ed-b4ce-892f-f1b7-5d9569f6d6cf": b, "ade041f1-b0bc-81d9-e8e0-a842b5146235": c,
                "ae973c51-bf25-9496-081d-5e40e0320142": d, "a9a765ec-94e1-4a9b-9aff-f801a7346926": e, "f11b5eae-47d1-46f9-a4f4-7c3de2b21d35": f,
                "22b4cdcc-8edd-40d5-9830-036242d7e051": g, "65cc79bc-f370-495f-a2d2-15a8d342c47e": h } = htmlSaveInfo;
            // 更新缓存
            Cache.setCache(htmlSaveInfo.resource_detail_id, {
                id: htmlSaveInfo["resource_detail_id"],
                layout: a,
                componentInfos: b,
                linkage: c,
                layoutType: d ?? "流式布局",
                code: htmlSaveInfo["f51f07ad-a9dd-4608-8898-bf9a1fba9ad3"] ?? "",
                allowSwitchDomin: htmlSaveInfo["7e079660-e7ca-4c3b-a820-d503396c00c1"] === "True" ?? "",
                allowExternalDataSource: htmlSaveInfo["91e926cf-bcd4-41c1-8765-2a8fc4fe4bbb"] === "True" ?? "",
                authority_type: (htmlSaveInfo["authority_type"] === null || htmlSaveInfo["authority_type"] === "M") ? true : false,
                urlParameters: e,
                ismobile: f === "True" ? true : false,
                refreshTime: g ?? null,
                pageOperation: h
            });
            try {
                // 保存组件结构化信息
                let deleteComponentSign = PageApi.DeleteComponentInfos(htmlSaveInfo.resource_detail_id);
                if (deleteComponentSign) {
                    for (const componentDetailInfo of componentDetailInfos) {
                        const name = componentDetailInfo["fbdc7284-1d07-43dc-b17f-f626543caa59"];
                        if ((name ?? "").startsWith("多资源视图")) {
                            delete componentDetailInfo["fbdc7284-1d07-43dc-b17f-f626543caa59"];
                        }
                    }
                    PageApi.SaveComponentInfos(componentDetailInfos);
                }
                // 保存页面参数结构化信息
                let deleteParameterSign = PageApi.DeletePageParameterInfos(htmlSaveInfo.resource_detail_id);
                if (deleteParameterSign) {
                    PageApi.SavePageParameterInfos(parameterDetailInfos)
                }
            } catch (error) {
                //zlHint.Error(error);
            }
            return savePageSign;
        })
    }


    /**
     * 获取设计器待保存数据根据团队树信息
     * @param {any} pageData 选中树信息
     * @param {any} layout 布局器元素
     * @returns
     */
    #GetSaveInfoByTree({ pageData, layout, componentInfos, linkage, code, onlyPageId, urlParameters, pageOperation }) {
        let { resTypeId, viewId, resDesId, pageId } = pageData;
        //根据明细id获取页面明细信息
        let pageInfo = onlyPageId === true ? PageApi.GetPageInfoByTeamIdOrKnowledgeId(pageId) : PageApi.GetPageDetailInfo(resTypeId, viewId, resDesId);
        pageInfo = pageInfo[0];
        // 组装页面保存信息
        let htmlSaveInfo = {
            ...pageInfo,
            "f51f07ad-a9dd-4608-8898-bf9a1fba9ad3": code, // 页面自定义代码
            "f706530b-caf7-1323-1647-a82c51c8f86d": layout, // 页面html
            "b887a3ed-b4ce-892f-f1b7-5d9569f6d6cf": JSON.stringify(componentInfos), // 组件Json
            "ade041f1-b0bc-81d9-e8e0-a842b5146235": JSON.stringify(linkage),//页面联动配置
            "a9a765ec-94e1-4a9b-9aff-f801a7346926": urlParameters ? JSON.stringify(urlParameters) : null, // url参数,
            "65cc79bc-f370-495f-a2d2-15a8d342c47e": pageOperation ? JSON.stringify(pageOperation) : null, // 页面操作
            save_sign: 1
        };

        // 获取组件结构化信息
        let componentDetailInfos = componentInfos.filter(a => a.constructor.name !== "UrlComponent").map(item => ({
            "571c7448-1101-40c0-b705-05b54df012f4": item.id, // 组件id
            "c6732e8a-bdf8-4a4c-978d-e3f6ee65f922": item?.properties?.name, // 组件名称
            "fbdc7284-1d07-43dc-b17f-f626543caa59": item?.properties?.resTypeId, // 组件资源类型id
            "4d44353b-affb-4b4d-ba98-c7165d9d01a7": item?.properties?.resViewId, // 组件资源视图id
            "7863d548-7a93-4a07-913c-992ecf908c03": item?.properties?.resDisplayId, // 组件资源展现id
            "bb14c917-ceff-4997-ba9b-c9bcd9b90f3b": item?.properties?.isSystemResource, // 是否系统资源
            "f2f1b252-d6c0-49f0-a009-6dcf68a4ee42": pageInfo.resource_detail_id,
            resource_type_id: "c613effb-64df-41d0-b174-36a0779c1219",
            resource_view_id: "8ec16294-e2f7-49d8-8ec4-b021168e51da",
            save_sign: 0
        }));

        // 获取页面参数结构化信息
        let parameterDetailInfos = (urlParameters ?? []).map(item => ({
            "caeb29bd-7a94-4f7c-9ab6-6a60f9c3a47d": item.parameterName,
            "01ecc6a7-35c0-44b1-aa3d-0b70f18be482": item.defaultValue,
            "e68936fe-b737-4817-a932-de7a4a127e37": item.parameterDescribe,
            "d54c9720-aefe-4e49-b96f-8a50e848953b": pageInfo.resource_detail_id,
            "resource_view_id": "70a4ffc3-cd48-47f5-bf3f-77b1aa77e5b8",
            "resource_type_id": "d962bb3c-fb58-4d41-b144-32f6ebfb0656",
            resource_detail_id: item.Id,
            "source": "资源类型",
            save_sign: 0
        }));

        return {
            htmlSaveInfo,
            componentDetailInfos,
            parameterDetailInfos
        };
    }
}
