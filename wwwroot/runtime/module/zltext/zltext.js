import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { HtmlRender } from "/runtime/utils/corehelper.js?v=[import-ver]";
import { TeamApi } from "/runtime/api/hrsqmapi.js?v=[import-ver]";
import "/runtime/module/zldoccomponent/zldoccontainer/index.js?v=[import-ver]"
import "/runtime/module/zlcontainer/zlcontainer.js?v=[import-ver]"
import { ElementFactory } from "/runtime/module/elementBase.js?v=[import-ver]";

export class zlText extends zlHrsElement {

    #commandsRegistry = [];
    #obsGroup;
    #commandContext;
    #blotRegistry = new Map();

    constructor(options) {
        super(options);
        this.#obsGroup = "g_" + uuid();

        // 创建命令上下文
        this.#commandContext = {
            showPopup: (options) => this.#showPopup(options),
            insertEmbed: (index, type, value) => {
                if (this.#editorInstance) {
                    this.#editorInstance._quillInstance.insertEmbed(index, type, value, 'user');
                    this.#editorInstance._quillInstance.setSelection(index + 2, 0);
                }
            },
            deleteAt: (index, length) => {
                if (this.#editorInstance) {
                    this.#editorInstance.delete(index, length);
                }
            },
            handleHrsUrl: (url) => this.#handleHrsUrl(url)
        };

        // 注册默认组件
        this.registerBlot('iframe', {
            className: 'embedded-doc',
            createContent: (value, node) => {
                let url, width = '100%', height = '450px';
                if (typeof value === 'object') {
                    url = value.url;
                    width = value.width || width;
                    height = value.height || height;
                } else {
                    url = value;
                }

                if (this.#isGuid(url)) {
                    node.setAttribute('data-doc-id', url);
                    const sysName = webapi.sysName;
                    url = `/${sysName}/pageViewById?pageid=${url}`;
                } else {
                    url = url.replace(/\/pageWithNav\?/gi, '/pageViewById?');
                    node.setAttribute('data-url', encodeURIComponent(url));
                }

                node.setAttribute('data-width', width);
                node.setAttribute('data-height', height);
                node.style.width = width;
                node.style.height = height;

                const newUrl = this.#handleHrsUrl(url);
                return `<iframe source="${url}" src="${newUrl}" style="width:100%;height:100%;"></iframe>
                           <div class="embedded-doc-split-right"></div>
                           <div class="embedded-doc-split-bottom"></div>`;
            },
            getValue: (node) => ({
                url: node.getAttribute('data-doc-id') || decodeURIComponent(node.getAttribute('data-url')),
                width: node.getAttribute('data-width') || '100%',
                height: node.getAttribute('data-height') || '450px'
            })
        });

        this.registerBlot('doccontainer', {
            className: 'embedded-doc-container',
            createContent: (value, node) => {
                const defaultProps = {
                    id: "",
                    restypeid: "",
                    resviewid: "",
                    resdisplayid: "",
                    width: '100%',
                    height: '450px'
                };
                const { id, restypeid, resviewid, resdisplayid, width, height } = { ...defaultProps, ...value };

                node.setAttribute('data-restypeid', restypeid);
                node.setAttribute('data-resviewid', resviewid);
                node.setAttribute('data-resdisplayid', resdisplayid);
                node.setAttribute('data-width', width);
                node.setAttribute('data-height', height);
                node.style.width = width;
                node.style.height = height;

                return `<zl-doccontainer id="${id}" restypeid="${restypeid}" resviewid="${resviewid}" resdisplayid="${resdisplayid}"></zl-doccontainer>
                           <div class="embedded-doc-split-right"></div>
                           <div class="embedded-doc-split-bottom"></div>`;
            },
            getValue: (node) => {
                const defaultProps = {
                    id: "",
                    restypeid: "",
                    resviewid: "",
                    resdisplayid: "",
                    width: '100%',
                    height: '450px'
                };
                return {
                    id: node.getAttribute("id") || defaultProps.id,
                    restypeid: node.getAttribute('data-restypeid') || defaultProps.restypeid,
                    resviewid: node.getAttribute('data-resviewid') || defaultProps.resviewid,
                    resdisplayid: node.getAttribute('data-resdisplayid') || defaultProps.resdisplayid,
                    width: node.getAttribute('data-width') || defaultProps.width,
                    height: node.getAttribute('data-height') || defaultProps.height
                };
            }
        });

        // 注册默认命令
        this.registerCommand({
            text: "插入链接",
            icon: "link",
            handler: (selection, ctx) => {
                const dialogContent = `
                        <div class="font-edit-pop-title">插入链接</div>
                        <input type="text" placeholder="文档链接" class="font-edit-pop-input">
                        <div class="font-edit-pop-btn">
                            <button class="zl-btn cancel-btn">取消</button>
                            <button class="zl-btn zl-primary confirm-btn">确定</button>
                        </div>
                    `;

                ctx.showPopup({
                    selection,
                    popupHeight: 135,
                    width: 300,
                    content: dialogContent,
                    onSuccess: (layero, layerIndex) => {
                        const $input = $(layero).find('.font-edit-pop-input');
                        const $confirmBtn = $(layero).find('.confirm-btn');
                        const $cancelBtn = $(layero).find('.cancel-btn');

                        // 自动聚焦输入框
                        setTimeout(() => $input.focus(), 0);

                        // 处理确认按钮点击
                        $confirmBtn.on('click', () => {
                            const url = $input.val().trim();
                            if (url) {
                                layer.close(layerIndex);
                                const processedUrl = this.#processUrl(url);
                                const iframeOptions = {
                                    url: processedUrl,
                                    width: '100%',
                                    height: '450px'
                                };
                                ctx.insertEmbed(selection.index, 'iframe', iframeOptions);
                            }
                        });

                        // 处理取消按钮点击
                        $cancelBtn.on('click', () => {
                            layer.close(layerIndex);
                        });

                        // 处理键盘事件
                        $(layero).on('keydown', (e) => {
                            switch (e.keyCode) {
                                case 13:  // Enter
                                    e.preventDefault();
                                    $confirmBtn.click();
                                    break;
                                case 27:  // ESC
                                    e.preventDefault();
                                    $cancelBtn.click();
                                    break;
                            }
                        });
                    }
                });
            }
        });

        this.registerCommand({
            text: "插入目录树页面",
            icon: "hierarchy",
            handler: async (selection, ctx) => {
                const dialogContent = `
                        <div class="font-edit-pop-title">插入目录树页面</div>
                        <div class="font-edit-pop-search">
                            <input type="text" placeholder="搜索..." class="font-edit-pop-input search-input">
                        </div>
                        <div class="team-tree-container" style="max-height: 250px; overflow-y: auto; margin-bottom: 10px; border: 1px solid var(--DisabledLines); border-radius: 4px; padding: 5px;"></div>
                        <div class="font-edit-pop-btn">
                            <button class="zl-btn cancel-btn">取消</button>
                            <button class="zl-btn zl-primary confirm-btn" disabled>确定</button>
                        </div>
                    `;

                ctx.showPopup({
                    selection,
                    popupHeight: 350,
                    width: 350,
                    content: dialogContent,
                    onSuccess: async (layero, layerIndex) => {
                        const $searchInput = $(layero).find('.search-input');
                        const $treeContainer = $(layero).find('.team-tree-container');
                        const $confirmBtn = $(layero).find('.confirm-btn');
                        const $cancelBtn = $(layero).find('.cancel-btn');
                        let selectedItem = null;
                        let treeData = [];

                        // 自动聚焦搜索框
                        setTimeout(() => $searchInput.focus(), 0);

                        const renderTreeItems = (items, searchTerm = '') => {
                            $treeContainer.empty();

                            if (!items || items.length === 0) {
                                $treeContainer.html('<div style="padding: 10px; color: var(--SubtleBodyText);">无数据</div>');
                                return;
                            }

                            let filteredItems = items;
                            if (searchTerm) {
                                filteredItems = items.filter(item =>
                                    item.detail_name.toLowerCase().includes(searchTerm.toLowerCase())
                                );
                            }

                            if (filteredItems.length === 0) {
                                $treeContainer.html('<div style="padding: 10px; color: var(--SubtleBodyText);">未找到匹配项</div>');
                                return;
                            }

                            const $list = $('<div class="tree-items-list"></div>').appendTo($treeContainer);

                            filteredItems.forEach((item, index) => {
                                $('<div>')
                                    .addClass('tree-item')
                                    .attr('data-id', item.resource_detail_id)
                                    .css({
                                        padding: '8px 12px',
                                        cursor: 'pointer',
                                        borderBottom: index < filteredItems.length - 1 ? '1px solid var(--DisabledLines)' : 'none',
                                        backgroundColor: selectedItem === item.resource_detail_id ? 'var(--NavigationHover)' : ''
                                    })
                                    .html(`<span class="font-pop-color">${item.detail_name}</span>`)
                                    .on('click', function () {
                                        selectedItem = item.resource_detail_id;
                                        $(this).siblings().css('backgroundColor', '');
                                        $(this).css('backgroundColor', 'var(--NavigationHover)');
                                        $confirmBtn.prop('disabled', false);
                                    })
                                    .appendTo($list);
                            });
                        };

                        // 加载树数据
                        try {
                            $treeContainer.html('<div style="padding: 10px; text-align: center;">加载中...</div>');
                            let requestData = TeamApi.AsyncGetTeamTreeDataByUDS();
                            let { data } = await requestData;
                            treeData = data || [];
                            //只显示页面
                            treeData = treeData.filter(item => item.resource_id === 'c22a36b5-fe3d-165f-bfaa-b3e5b34199df');
                            renderTreeItems(treeData);
                        } catch (error) {
                            console.error("获取目录树数据失败:", error);
                            $treeContainer.html('<div style="padding: 10px; color: var(--ErrorText);">数据加载失败</div>');
                        }

                        // 搜索功能
                        $searchInput.on('input', function () {
                            const searchTerm = $(this).val().trim();
                            renderTreeItems(treeData, searchTerm);
                            selectedItem = null;
                            $confirmBtn.prop('disabled', true);
                        });

                        // 处理确认按钮点击
                        $confirmBtn.on('click', () => {
                            if (selectedItem) {
                                layer.close(layerIndex);
                                const iframeOptions = {
                                    url: selectedItem,
                                    width: '100%',
                                    height: '450px'
                                };
                                ctx.insertEmbed(selection.index, 'iframe', iframeOptions);
                                setTimeout(() => {
                                    this.#baseHtml.find(".embedded-doc iframe").css("pointer-events", "none");
                                }, 300);
                            }
                        });

                        // 处理取消按钮点击
                        $cancelBtn.on('click', () => {
                            layer.close(layerIndex);
                        });

                        // 处理键盘事件
                        $(layero).on('keydown', (e) => {
                            switch (e.keyCode) {
                                case 13:  // Enter
                                    e.preventDefault();
                                    $confirmBtn.click();
                                    break;
                                case 27:  // ESC
                                    e.preventDefault();
                                    $cancelBtn.click();
                                    break;
                            }
                        });
                    }
                });
            }
        });

        this.registerCommand({
            text: "插入展现",
            icon: "hierarchy",
            handler: async (selection, ctx) => {
                const dialogContent = `
                        <div class="zl-modal-forms">
                            <div class="zl-overlay">
                                <div class="zl-qmlist-mark-item">
                                    <label class="zl-modal-label zl-qmlist-mark-label">资源类型</label>
                                    <div class="zl-modal-input resType"></div>
                                </div>
                                <div class="zl-qmlist-mark-item">
                                    <label class="zl-modal-label zl-qmlist-mark-label">资源视图</label>
                                    <div class="zl-modal-input resView"></div>
                                </div>
                                <div class="zl-qmlist-mark-item">
                                    <label class="zl-modal-label zl-qmlist-mark-label">视图展现</label>
                                    <div class="zl-modal-input viewDisplay"></div>
                                </div>
                            </div>
                        </div>
                        <div class="font-edit-pop-btn">
                            <button class="zl-btn cancel-btn">取消</button>
                            <button class="zl-btn zl-primary confirm-btn">确定</button>
                        </div>
                    `;

                // 加载自定义元素
                await ElementFactory.LoadCustomElement([
                    "zl-resconfig"
                ]);

                ctx.showPopup({
                    selection,
                    popupHeight: 255,
                    width: 350,
                    content: dialogContent,
                    onSuccess: (layero, layerIndex) => {
                        const $confirmBtn = $(layero).find('.confirm-btn');
                        const $cancelBtn = $(layero).find('.cancel-btn');

                        const dxDefaultConfig = {
                            showClearButton: true,
                            displayExpr: 'name',
                            valueExpr: 'id',
                            searchTimeout: 400,
                            searchEnabled: true,
                            noDataText: '',
                            placeholder: "请选择",
                            opened: false,
                            value: "",
                            dataSource: [],
                            onValueChanged(data) {

                            }
                        }

                        let resTypEle = $(layero).find('.resType');
                        let resViewEle = $(layero).find('.resView');
                        let resDisplayEle = $(layero).find('.viewDisplay');

                        // 初始化时禁用确定按钮
                        $confirmBtn.prop('disabled', true);

                        // 检查所有字段是否已选择
                        const checkFormValid = () => {
                            const resTypeValue = resTypeEleInstance.option('value');
                            const resViewValue = resViewEleInstance.option('value');
                            const resDisplayValue = resDisplayEleInstance.option('value');
                            $confirmBtn.prop('disabled', !resTypeValue || !resViewValue || !resDisplayValue);
                        };

                        let resTypeEleInstance = LoadResType.call(this);
                        let resViewEleInstance = LoadResTypeView.call(this);
                        let resDisplayEleInstance = LoadResDisplay.call(this);

                        function LoadResType() {
                            let udsCodeId = webapi.udsCodeId;
                            let { Data, Success,Msg } = GetResourceByUdsCodeId.call(this, udsCodeId);
                            if (!Success) throw new Error("获取资源类型出错，" + Msg);
                            return $(resTypEle).dxSelectBox({
                                ...dxDefaultConfig,
                                displayExpr: 'resource_name',
                                valueExpr: 'resource_type_id',
                                dataSource: new DevExpress.data.DataSource({
                                    store: {
                                        type: "array",
                                        key: "resource_type_id",
                                        data: Data,
                                        name: "resource_name",
                                    }
                                }),
                                onValueChanged: (data) => {
                                    let { Data, Success, Msg } = GetResViewsByResTypeId.call(this, data.value)
                                    if (!Success) throw new Error("获取资源类型视图出错，" + Msg);
                                    resViewEleInstance.option("dataSource", Data);
                                    resDisplayEleInstance.option("dataSource", []);
                                    // 清空其他下拉框的值
                                    resViewEleInstance.option("value", "");
                                    resDisplayEleInstance.option("value", "");
                                    checkFormValid();
                                }
                            }).dxSelectBox("instance");
                        }

                        function LoadResTypeView() {
                            return $(resViewEle).dxSelectBox({
                                ...dxDefaultConfig,
                                displayExpr: 'view_name',
                                valueExpr: 'view_id',
                                dataSource: [],
                                onValueChanged(data) {
                                    let { Data, Success, Msg } = GetResourceViewDataForSetUp.call(this, data.value);
                                    if (!Success) throw new Error("获取资源类型视图详情出错，" + Msg);
                                    let { ViewShows } = Data;
                                    if (!Array.isArray(ViewShows)) {
                                        ViewShows = []
                                    }
                                    resDisplayEleInstance.option('dataSource', ViewShows);
                                    // 清空展现下拉框的值
                                    resDisplayEleInstance.option("value", "");
                                    checkFormValid();
                                }
                            }).dxSelectBox("instance");
                        }

                        function LoadResDisplay() {
                            return $(resDisplayEle).dxSelectBox({
                                ...dxDefaultConfig,
                                displayExpr: 'ViewShowName',
                                valueExpr: 'ViewShowId',
                                dataSource: [],
                                onValueChanged(data) {
                                    checkFormValid();
                                }
                            }).dxSelectBox("instance");
                        }

                        function GetResourceByUdsCodeId(udsCodeId) {
                            return hrsGet(`/api/FormalResourceType/GetResourceByUdsCodeId?udsCodeId=${udsCodeId}&isLoadCommonData=true`, '', {
                                udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
                            });
                        }

                        function GetResViewsByResTypeId(resTypeId) {
                            if (!resTypeId) return { Success: true, Data: [] };
                            return hrsGet('/api/FormalResourceView/GetResViewsByResTypeId?resTypeId=' + resTypeId, '', {
                                udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
                            });
                        }

                        function GetResourceViewDataForSetUp(viewId) {
                            if (!viewId) return { Success: true, Data: [] }
                            return hrsGet(`/api/FormalResourceView/GetResourceViewDataForSetUp?resViewId=${viewId}&source=%E8%B5%84%E6%BA%90%E7%B1%BB%E5%9E%8B`, '', {
                                udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
                            });
                        }

                        // 处理确认按钮点击
                        $confirmBtn.on('click', () => {
                            layer.close(layerIndex);
                            let info = {
                                id: uuid(),
                                restypeid: resTypeEleInstance.option('value'),
                                resviewid: resViewEleInstance.option('value'),
                                resdisplayid: resDisplayEleInstance.option('value')
                            }
                            ctx.insertEmbed(selection.index, 'doccontainer', info);

                            let insertDocContainer = this.Container.querySelector(`#${info.id}`);
                            if (insertDocContainer) {
                                $(insertDocContainer).css("pointer-events", "none");

                                HtmlRender.RegVisibleObserver(insertDocContainer, (entryItem, visibleState) => {
                                    entryItem.IntersectionObserverChanged(visibleState);
                                }, this.#obsGroup);
                            }
                        });

                        // 处理取消按钮点击
                        $cancelBtn.on('click', () => {
                            layer.close(layerIndex);
                        });
                    }
                });
            }
        });
    }

    // 注册自定义组件
    registerBlot(name, config) {
        this.#blotRegistry.set(name, {
            name,
            className: config.className,
            tagName: config.tagName || 'div',
            createContent: config.createContent,
            getValue: config.getValue
        });
    }

    // 注册新的斜杠命令
    registerCommand(command) {
        if (!command.text || !command.handler) {
            console.error('Command must have text and handler properties');
            return;
        }
        const wrappedCommand = {
            ...command,
            handler: (selection) => {
                this.#editorInstance.delete(selection.index, 1);
                command.handler.call(this, selection, this.#commandContext);
            }
        };
        this.#commandsRegistry.push(wrappedCommand);
    }

    // 获取所有注册的命令
    getCommands() {
        return [...this.#commandsRegistry];
    }

    static links = {
        css: [`/runtime/module/zltext/zltext.css?v=[import-ver]`],
        js: [],
    };

    #editorInstance;
    #baseHtml;
    #resourceTypeId;

    get resourceTypeId() {
        return this.#resourceTypeId;
    }

    set resourceTypeId(value) {
        this.#resourceTypeId = value;
    }

    async Init(value) {
        let $container = $(this.Container);

        //参数归一化
        this.#baseHtml = $container.find(".html");
        if (!this.#baseHtml.length) {
            let $value;
            if (value) {
                $value = $(value);
                if (!$value.hasClass('.html')) {
                    $value = $('<div>').addClass('html').html($value)
                }
            }
            else {
                $value = $("<div class='html'>这是一段文本</div>");
            }
            $container.html($value)
        }
        this.#baseHtml = $container.find(".html");
        this.InitSplitEvent();
        this.#baseHtml[0].classList.add("dx-htmleditor-content");

        this.registerVisibleObserver(this.#baseHtml);
    }

    Unload() {
        super.Unload();
    }

    Render() {
        super.Render();

    }

    QuitDesign() {
        this.#baseHtml.find(".embedded-doc iframe").removeAttr("src");
        this.#baseHtml.find(".embedded-doc-container zl-doccontainer").html('');
    }

    Clear() {
        this.SetData("");
    }

    SaveClear(layout, item) {
        super.SaveClear(layout, item);

        $(item).find(".embedded-doc iframe").removeAttr("src");
        $(item).find(".embedded-doc-container zl-doccontainer").html('');
    }

    #handleHrsUrl(url) {
        const domain = [
            "https://hrs.zlsoft.com/"
        ]

        // 检查URL是否以指定域名开头
        if (!domain.some(d => url.startsWith(d))) {
            return url;
        }

        const urlObj = new URLSearchParams(url);
        urlObj.set('Token', HrsSecurity.GetTokenKey());
        const newUrl = decodeURIComponent(urlObj.toString());
        return newUrl;
    }

    GetData() {
        this.QuitDesign();
        let data = this.#editorInstance.option("value");

        // 如果存在a4-page的div包装，则移除它们
        if (data) {
            let $content = $("<div>");
            $content.html(data);
            $content.find(".embedded-doc iframe").removeAttr("src");
            $content.find(".embedded-doc-container zl-doccontainer").html('');
            data = $content.html();
        }

        return data;
    }

    SetData(data) {
        this.#editorInstance.option("value", data);
    }

    #calculatePopupPosition(bounds, editorElement, popupHeight) {
        const offset = editorElement.offset();
        let top = offset.top + bounds.top + bounds.height + 48;
        const left = offset.left + bounds.left + 10;

        // 获取窗口高度
        const windowHeight = $(window).height();
        // 计算弹窗底部位置
        const popupBottom = top + popupHeight;

        // 如果弹窗底部超出窗口
        if (popupBottom > windowHeight) {
            // 向上偏移，使弹窗完全显示在窗口内
            const overflow = popupBottom - windowHeight;
            top -= overflow;
        }

        return { top, left };
    }

    #showPopup(options) {
        const {
            selection,          // 光标位置
            popupHeight,        // 弹出层高度
            width = 350,        // 弹出层宽度
            content,           // 弹出层内容
            onSuccess,         // 成功回调
            onEnd             // 结束回调
        } = options;

        const editorElement = this.#editorInstance.$element();
        const quill = this.#editorInstance._quillInstance;
        const bounds = quill.getBounds(selection.index);

        // 计算弹出层位置
        const { top, left } = this.#calculatePopupPosition(bounds, editorElement, popupHeight);

        // 禁用编辑器的输入
        this.#editorInstance._quillInstance.disable();

        const layerIndex = layer.open({
            type: 1,
            title: false,
            zIndex: 16,
            closeBtn: 0,
            shade: 0,
            anim: 0,
            isOutAnim: false,
            offset: [top + 'px', left + 'px'],
            area: [width + 'px', popupHeight + 'px'],
            skin: 'font-edit-pop',
            content: `<div class="font-edit-pop-container">${content}</div>`,
            success: (layero, index) => {
                if (onSuccess) {
                    onSuccess(layero, index);
                }
            },
            end: () => {
                // 清理事件绑定
                this.#editorInstance._quillInstance.enable();
                //focus
                this.#editorInstance._quillInstance.focus();
                if (onEnd) {
                    onEnd();
                }
            }
        });

        return layerIndex;
    }

    // 显示斜杠命令菜单
    #showSlashCommandMenu(selection) {
        const commands = this.getCommands();

        // 创建菜单HTML内容
        const menuContent = `
                <div class="slash-menu-content" style="padding: 4px 0;">
                    ${commands.map((command, index) => `
                        <div class="slash-menu-item" data-index="${index}" style="padding: 8px 12px; cursor: pointer; display: flex; align-items: center; font-size: 14px;">
                            <i class="dx-icon-${command.icon || 'custom'}" style="margin-right: 8px;"></i>
                            <span class="font-pop-color">${command.text}</span>
                        </div>
                    `).join('')}
                </div>
            `;

        this.#showPopup({
            selection,
            popupHeight: Math.min(commands.length * 40 + 20, 250),
            width: 200,
            content: menuContent,
            onSuccess: (layero, layerIndex) => {
                let currentIndex = 0;
                const updateFocus = () => {
                    $(layero).find('.slash-menu-item').each((idx, el) => {
                        $(el).css('backgroundColor', idx === currentIndex ? 'var(--NavigationHover)' : '');
                    });
                };
                updateFocus();

                // 绑定点击事件
                $(layero).find('.slash-menu-item').on('click', (e) => {
                    const index = $(e.currentTarget).data('index');
                    layer.close(layerIndex);
                    commands[index].handler(selection);
                });

                // 绑定hover效果
                $(layero).find('.slash-menu-item').hover(
                    function () {
                        const index = $(this).data('index');
                        currentIndex = index;
                        updateFocus();
                    },
                    function () {
                        $(this).css('backgroundColor', '');
                    }
                );

                // 处理键盘事件
                $(document).on('keydown.slashMenu', (event) => {
                    switch (event.keyCode) {
                        case 38: // 上箭头
                            event.preventDefault();
                            currentIndex = Math.max(0, currentIndex - 1);
                            updateFocus();
                            break;
                        case 40: // 下箭头
                            event.preventDefault();
                            currentIndex = Math.min(commands.length - 1, currentIndex + 1);
                            updateFocus();
                            break;
                        case 13: // 回车
                            event.preventDefault();
                            if (currentIndex >= 0) {
                                layer.close(layerIndex);
                                commands[currentIndex].handler(selection);
                            }
                            break;
                        case 27: // ESC
                            event.preventDefault();
                            layer.close(layerIndex);
                            break;
                    }
                });

                // 点击外部关闭
                $(document).on('mousedown.slashMenu', (e) => {
                    if (!$(e.target).closest(layero).length) {
                        layer.close(layerIndex);
                    }
                });
            },
            onEnd: () => {
                // 清理事件绑定
                $(document).off('.slashMenu');
            }
        });
    }

    // 添加GUID验证方法
    #isGuid(value) {
        const guidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        return guidRegex.test(value);
    }

    // 处理URL
    #processUrl(url) {
        if (!url) return url;
        // 处理特殊的URL格式
        const urlPatterns = [
            'http://localhost:8889',
            'http://127.0.0.1:8889'
        ];

        let processedUrl = url;
        for (const pattern of urlPatterns) {
            if (url.startsWith(pattern)) {
                processedUrl = url.substring(pattern.length);
                break;
            }
        }

        // 不是GUID，返回原始URL
        return processedUrl;
    }

    // 显示目录树对话框
    #showTeamTreeDialog(selection) {
        const dialogContent = `
                <div class="font-edit-pop-title">插入目录树页面</div>
                <div class="font-edit-pop-search">
                    <input type="text" placeholder="搜索..." class="font-edit-pop-input search-input">
                </div>
                <div class="team-tree-container" style="max-height: 250px; overflow-y: auto; margin-bottom: 10px; border: 1px solid var(--DisabledLines); border-radius: 4px; padding: 5px;"></div>
                <div class="font-edit-pop-btn">
                    <button class="zl-btn cancel-btn">取消</button>
                    <button class="zl-btn zl-primary confirm-btn" disabled>确定</button>
                </div>
            `;

        this.#showPopup({
            selection,
            popupHeight: 350,
            width: 350,
            content: dialogContent,
            onSuccess: async (layero, layerIndex) => {
                let _this = this;
                const $searchInput = $(layero).find('.search-input');
                const $treeContainer = $(layero).find('.team-tree-container');
                const $confirmBtn = $(layero).find('.confirm-btn');
                const $cancelBtn = $(layero).find('.cancel-btn');
                let selectedItem = null;
                let treeData = [];
                let focusedElement = $searchInput;

                // 自动聚焦搜索框
                setTimeout(() => $searchInput.focus(), 0);

                const renderTreeItems = (items, searchTerm = '') => {
                    $treeContainer.empty();

                    if (!items || items.length === 0) {
                        $treeContainer.html('<div style="padding: 10px; color: var(--SubtleBodyText);">无数据</div>');
                        return;
                    }

                    let filteredItems = items;
                    if (searchTerm) {
                        filteredItems = items.filter(item =>
                            item.detail_name.toLowerCase().includes(searchTerm.toLowerCase())
                        );
                    }

                    if (filteredItems.length === 0) {
                        $treeContainer.html('<div style="padding: 10px; color: var(--SubtleBodyText);">未找到匹配项</div>');
                        return;
                    }

                    const $list = $('<div class="tree-items-list"></div>').appendTo($treeContainer);

                    filteredItems.forEach((item, index) => {
                        $('<div>')
                            .addClass('tree-item')
                            .attr('data-id', item.resource_detail_id)
                            .css({
                                padding: '8px 12px',
                                cursor: 'pointer',
                                borderBottom: index < filteredItems.length - 1 ? '1px solid var(--DisabledLines)' : 'none',
                                backgroundColor: selectedItem === item.resource_detail_id ? 'var(--NavigationHover)' : ''
                            })
                            .html(`<span class="font-pop-color">${item.detail_name}</span>`)
                            .on('click', function () {
                                selectedItem = item.resource_detail_id;
                                $(this).siblings().css('backgroundColor', '');
                                $(this).css('backgroundColor', 'var(--NavigationHover)');
                                $confirmBtn.prop('disabled', false);
                            })
                            .appendTo($list);
                    });
                };

                // 加载树数据
                try {
                    $treeContainer.html('<div style="padding: 10px; text-align: center;">加载中...</div>');
                    let requestData = TeamApi.AsyncGetTeamTreeDataByUDS();
                    let { data } = await requestData;
                    treeData = data || [];
                    //只显示页面
                    treeData = treeData.filter(item => item.resource_id === 'c22a36b5-fe3d-165f-bfaa-b3e5b34199df');
                    renderTreeItems(treeData);
                } catch (error) {
                    console.error("获取目录树数据失败:", error);
                    $treeContainer.html('<div style="padding: 10px; color: var(--ErrorText);">数据加载失败</div>');
                }

                // 搜索功能
                $searchInput.on('input', function () {
                    const searchTerm = $(this).val().trim();
                    renderTreeItems(treeData, searchTerm);
                    selectedItem = null;
                    $confirmBtn.prop('disabled', true);
                });

                // 处理确认按钮点击
                $confirmBtn.on('click', () => {
                    if (selectedItem) {
                        layer.close(layerIndex);
                        const iframeOptions = {
                            url: selectedItem,
                            width: '100%',
                            height: '450px'
                        };
                        this.#commandContext.insertEmbed(selection.index, 'iframe', iframeOptions);
                        setTimeout(() => {
                            _this.#baseHtml.find(".embedded-doc iframe").css("pointer-events", "none");
                        }, 300);
                    }
                });

                // 处理取消按钮点击
                $cancelBtn.on('click', () => {
                    layer.close(layerIndex);
                });

                // 处理键盘事件
                $(layero).on('keydown', (e) => {
                    switch (e.keyCode) {
                        case 13:  // Enter
                            e.preventDefault();
                            if (focusedElement === $confirmBtn && !$confirmBtn.prop('disabled')) {
                                $confirmBtn.click();
                            } else if (focusedElement === $cancelBtn) {
                                $cancelBtn.click();
                            }
                            break;
                        case 27:  // ESC
                            e.preventDefault();
                            $cancelBtn.click();
                            break;
                    }
                });

                // 处理树项目的键盘导航
                $treeContainer.on('keydown', (e) => {
                    const $items = $treeContainer.find('.tree-item');
                    if (!$items.length) return;

                    const currentIndex = $items.index($items.filter('[data-selected="true"]'));
                    let newIndex = currentIndex;

                    switch (e.keyCode) {
                        case 38: // Up arrow
                            e.preventDefault();
                            newIndex = Math.max(0, currentIndex - 1);
                            break;
                        case 40: // Down arrow
                            e.preventDefault();
                            newIndex = Math.min($items.length - 1, currentIndex + 1);
                            break;
                        case 13: // Enter
                            e.preventDefault();
                            if (currentIndex >= 0) {
                                $items.eq(currentIndex).click();
                            }
                            break;
                    }

                    if (newIndex !== currentIndex) {
                        $items.removeAttr('data-selected').css('backgroundColor', '');
                        $items.eq(newIndex).attr('data-selected', 'true').css('backgroundColor', 'var(--PageBackground)');
                        selectedItem = $items.eq(newIndex).data('id');
                        $confirmBtn.prop('disabled', false);
                    }
                });
            }
        });
    }

    // 显示插入展现
    async #showInsertShow(selection) {
        const dialogContent = `
                <div class="zl-modal-forms">
                    <div class="zl-overlay">
                        <div class="zl-qmlist-mark-item">
                            <label class="zl-modal-label zl-qmlist-mark-label">资源类型</label>
                            <div class="zl-modal-input resType"></div>
                        </div>
                        <div class="zl-qmlist-mark-item">
                            <label class="zl-modal-label zl-qmlist-mark-label">资源视图</label>
                            <div class="zl-modal-input resView"></div>
                        </div>
                        <div class="zl-qmlist-mark-item">
                            <label class="zl-modal-label zl-qmlist-mark-label">视图展现</label>
                            <div class="zl-modal-input viewDisplay"></div>
                        </div>
                    </div>
                </div>
                <div class="font-edit-pop-btn">
                    <button class="zl-btn cancel-btn">取消</button>
                    <button class="zl-btn zl-primary confirm-btn">确定</button>
                </div>
            `;

        // 加载自定义元素
        await ElementFactory.LoadCustomElement([
            "zl-resconfig"
        ]);

        this.#showPopup({
            selection,
            popupHeight: 255,
            width: 350,
            content: dialogContent,
            onSuccess: (layero, layerIndex) => {
                const $confirmBtn = $(layero).find('.confirm-btn');
                const $cancelBtn = $(layero).find('.cancel-btn');

                const dxDefaultConfig = {
                    showClearButton: true,
                    displayExpr: 'name',
                    valueExpr: 'id',
                    searchTimeout: 400,//指定在输入最后一个字符之后执行搜索之前的时间延迟（以毫秒为单位）。
                    searchEnabled: true,
                    noDataText: '',//无数据
                    placeholder: "请选择",//输入提示
                    opened: false,//默认不展开下拉列表
                    value: "",
                    dataSource: [],
                    onValueChanged(data) {

                    }
                }

                let resTypEle = $(layero).find('.resType');
                let resViewEle = $(layero).find('.resView');
                let resDisplayEle = $(layero).find('.viewDisplay');

                // 初始化时禁用确定按钮
                $confirmBtn.prop('disabled', true);

                // 检查所有字段是否已选择
                const checkFormValid = () => {
                    const resTypeValue = resTypeEleInstance.option('value');
                    const resViewValue = resViewEleInstance.option('value');
                    const resDisplayValue = resDisplayEleInstance.option('value');
                    $confirmBtn.prop('disabled', !resTypeValue || !resViewValue || !resDisplayValue);
                };

                let resTypeEleInstance = LoadResType.call(this);
                let resViewEleInstance = LoadResTypeView.call(this);
                let resDisplayEleInstance = LoadResDisplay.call(this);

                function LoadResType() {
                    let udsCodeId = webapi.udsCodeId;
                    let { Data, Success, Msg } = GetResourceByUdsCodeId.call(this, udsCodeId);
                    if (!Success) throw new Error("获取资源类型出错，" + Msg);
                    let newData = Data.map((item) => {
                        let resTypeId = item["799dd276-076a-43b2-bd14-a1710587d4e3"];
                        let resTypeName = item["799dd276-076a-43b2-bd14-a1710587d4e3_Name"];
                        let resourceTypeId = this.resourceTypeId;
                        if (resTypeId === resourceTypeId) {
                            resTypeId = item["fb669814-bcad-428b-a083-374432af7f6c"];
                            resTypeName = item["fb669814-bcad-428b-a083-374432af7f6c_Name"];
                        }
                        resTypeName += `(${item["detail_name"]})`;
                        return {
                            ...item,
                            resTypeName,
                            resTypeId
                        }
                    });

                    return $(resTypEle).dxSelectBox({
                        ...dxDefaultConfig,
                        displayExpr: 'resTypeName',
                        valueExpr: 'resource_detail_id',
                        dataSource: new DevExpress.data.DataSource({
                            store: {
                                type: "array",
                                key: "resource_detail_id",
                                data: newData,
                                name: "resTypeName",
                            }
                        }),
                        onValueChanged: (data) => {
                            let resTypeId = data.component.option("selectedItem").resTypeId;
                            let { Data, Success, Msg } = GetResViewsByResTypeId.call(this, resTypeId)
                            if (!Success) throw new Error("获取资源类型视图出错，" + Msg);
                            resViewEleInstance.option("dataSource", Data);
                            resDisplayEleInstance.option("dataSource", []);
                            // 清空其他下拉框的值
                            resViewEleInstance.option("value", "");
                            resDisplayEleInstance.option("value", "");
                            checkFormValid();
                        }
                    }).dxSelectBox("instance");
                }

                function LoadResTypeView() {
                    return $(resViewEle).dxSelectBox({
                        ...dxDefaultConfig,
                        displayExpr: 'view_name',
                        valueExpr: 'view_id',
                        dataSource: [],
                        onValueChanged(data) {
                            let { Data, Success, Msg } = GetResourceViewDataForSetUp.call(this, data.value);
                            if (!Success) throw new Error("获取资源类型视图详情出错，" + Msg);
                            let { ViewShows } = Data;
                            if (!Array.isArray(ViewShows)) {
                                ViewShows = []
                            }
                            resDisplayEleInstance.option('dataSource', ViewShows);
                            // 清空展现下拉框的值
                            resDisplayEleInstance.option("value", "");
                            checkFormValid();
                        }
                    }).dxSelectBox("instance");
                }

                function LoadResDisplay() {
                    return $(resDisplayEle).dxSelectBox({
                        ...dxDefaultConfig,
                        displayExpr: 'ViewShowName',
                        valueExpr: 'ViewShowId',
                        dataSource: [],
                        onValueChanged(data) {
                            checkFormValid();
                        }
                    }).dxSelectBox("instance");
                }

                function GetResourceByUdsCodeId() {
                    let resourceId = this.resourceTypeId;
                    let match = [
                        {
                            compare: "=",
                            relId: "799dd276-076a-43b2-bd14-a1710587d4e3", //【资源关系】的{资源}属性ID
                            val: resourceId,
                        },
                        {
                            compare: "=",
                            relId: "fb669814-bcad-428b-a083-374432af7f6c", //【资源关系】的{关联资源}属性ID
                            val: resourceId,
                        },
                    ];

                    let inputData = {
                        viewId: "0db817c6-e29e-4e4a-8905-cdbf6a066e30",
                        isOr: true,
                        matching: match,
                        source: "资源类型",
                    };
                    return hrsPost(`/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId`, JSON.stringify(inputData), "", {
                        udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
                    });
                }

                function GetResViewsByResTypeId(resTypeId) {
                    if (!resTypeId) return { Success: true, Data: [] };
                    return hrsGet('/api/FormalResourceView/GetResViewsByResTypeId?resTypeId=' + resTypeId, '', {
                        udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
                    });
                }

                function GetResourceViewDataForSetUp(viewId) {
                    if (!viewId) return { Success: true, Data: [] }
                    return hrsGet(`/api/FormalResourceView/GetResourceViewDataForSetUp?resViewId=${viewId}&source=%E8%B5%84%E6%BA%90%E7%B1%BB%E5%9E%8B`, '', {
                        udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
                    });
                }

                // 处理确认按钮点击
                $confirmBtn.on('click', () => {
                    let info = {
                        id: uuid(),
                        restypeid: resTypeEleInstance.option('value'),
                        resviewid: resViewEleInstance.option('value'),
                        resdisplayid: resDisplayEleInstance.option('value')
                    }
                    this.#commandContext.insertEmbed(selection.index, 'doccontainer', info);

                    let insertDocContainer = this.Container.querySelector(`#${info.id}`);
                    if (insertDocContainer) {
                        $(insertDocContainer).css("pointer-events", "none");

                        HtmlRender.RegVisibleObserver(insertDocContainer, (entryItem, visibleState) => {
                            entryItem.IntersectionObserverChanged(visibleState);
                        }, this.#obsGroup);
                    }

                    // 设置光标位置到插入内容的末尾
                    this.#editorInstance._quillInstance.setSelection(selection.index + 2, 0);
                    layer.close(layerIndex);
                });

                // 处理取消按钮点击
                $cancelBtn.on('click', () => {
                    layer.close(layerIndex);
                });
            }
        });
    }

    ActiveDesign() {
        if (this.#editorInstance) return;
        const value = this.#baseHtml.html();
        const toolbar = {
            container: this.ToolsBar,
            multiline: false,
            items: [
                {
                    name: "undo",
                    locateInMenu: "always",
                    options: { hint: '撤销', placeholder: '撤销' }
                },
                {
                    name: "redo",
                    locateInMenu: "always",
                    options: { hint: '重做', placeholder: '重做' }
                },
                "separator",
                {
                    name: "color",
                    options: {
                        hint: '文本颜色',
                        placeholder: '文本颜色'
                    }
                },
                {
                    name: "background",
                    locateInMenu: "always",
                    options: { hint: '背景颜色', placeholder: '背景颜色' }
                },
                {
                    name: "bold",
                    options: { hint: '加粗', placeholder: '加粗' }
                },
                "separator",
                {
                    name: "separator",
                    locateInMenu: "always",
                },

                {
                    name: "size",
                    acceptedValues: [
                        "8px",
                        "10px",
                        "12px",
                        "14px",
                        "18px",
                        "24px",
                        "36px",
                    ],
                    options: {
                        inputAttr: {
                            "aria-label": "Font size",
                        },
                        hint: '大小',
                        placeholder: '大小'
                    },
                },
                {
                    name: "separator",
                    locateInMenu: "always",
                },
                {
                    name: "italic",
                    locateInMenu: "always",
                },
                {
                    name: "strike",
                    locateInMenu: "always",
                    options: { hint: '删除线', placeholder: '删除线' }
                },
                {
                    name: "underline",
                    locateInMenu: "always",
                    options: { hint: '下划线', placeholder: '下划线' }
                },
                {
                    name: "separator",
                    locateInMenu: "always",
                },
                {
                    name: "increaseIndent",
                    locateInMenu: "always",
                    options: { hint: '增加缩进', placeholder: '增加缩进' }
                },
                {
                    name: "decreaseIndent",
                    locateInMenu: "always",
                    options: { hint: '减少缩进', placeholder: '减少缩进' }
                },
                {
                    name: "orderedList",
                    locateInMenu: "always",
                    options: { hint: '有序列表', placeholder: '有序列表' }
                },
                {
                    name: "bulletList",
                    locateInMenu: "always",
                    options: { hint: '项目列表', placeholder: '项目列表' }
                },
                {
                    name: "separator",
                    locateInMenu: "always",
                },
                {
                    name: "alignLeft",
                    locateInMenu: "always",
                    options: { hint: '左对齐', placeholder: '左对齐' }
                },
                {
                    name: "alignCenter",
                    locateInMenu: "always",
                    options: { hint: '居中', placeholder: '居中' }
                },
                {
                    name: "alignRight",
                    locateInMenu: "always",
                    options: { hint: '右对齐', placeholder: '右对齐' }
                },
                {
                    name: "alignJustify",
                    locateInMenu: "always",
                    options: { hint: '两端对齐', placeholder: '两端对齐' }
                },
                {
                    name: "separator",
                    locateInMenu: "always",
                },
                {
                    name: "link",
                    locateInMenu: "always",
                    options: { hint: '超链接', placeholder: '超链接' }
                },
                {
                    name: "image",
                    locateInMenu: "always",
                    options: { hint: '图像', placeholder: '图像' }
                },
                {
                    name: "separator",
                    locateInMenu: "always",
                },
                {
                    name: "font",
                    acceptedValues: [
                        "微软雅黑",
                        "宋体",
                        "黑体",
                        "楷体",
                        "BlinkMacSystemFont",
                        "Roboto",
                        "Arial",
                        "Segoe UI Light WestEuropean",
                        "Segoe UI Light",
                        "Segoe UI",
                        "Tahoma",
                        "sans-serif"
                    ],
                    options: {
                        inputAttr: {
                            "aria-label": "Font family",
                        },
                        hint: '字体',
                        placeholder: '字体'
                    },
                    locateInMenu: "always",
                },
            ],
        };

        if (this.ToolsBar) {
            const width = this.Container.offsetWidth;
            if (width > 350) {
                delete toolbar.container;
                //删除数组中的locateInMenu字段
                toolbar.items.forEach(item => {
                    delete item.locateInMenu;
                });
                this.ToolsBar.style.width = "0px";
            }
            else {
                this.ToolsBar.style.width = "230px";
            }
        }
        else {
            delete toolbar.container;
            //删除数组中的locateInMenu字段
            toolbar.items.forEach(item => {
                delete item.locateInMenu;
            });
        }
        this.#editorInstance = this.#baseHtml
            .dxHtmlEditor({
                height: 'inherit',
                value: value,
                onInitialized: (e) => {
                    // 注册所有组件
                    for (const [name, config] of this.#blotRegistry) {
                        const BlockEmbed = e.component.get('blots/block/embed');
                        class CustomBlot extends BlockEmbed {
                            static create(value) {
                                const node = super.create();
                                node.innerHTML = config.createContent(value, node);
                                return node;
                            }

                            static value(node) {
                                return config.getValue ? config.getValue(node) : {};
                            }
                        }

                        CustomBlot.blotName = name;
                        CustomBlot.tagName = config.tagName;
                        CustomBlot.className = config.className;

                        e.component.register({ [`formats/${name}`]: CustomBlot });
                    }
                },
                toolbar,
                onValueChanged: ({ value, previousValue, event, element, component }) => {
                    if (!event) return;

                    const selection = component.getSelection();
                    if (!selection) return;

                    let text = component.getText(selection.index, 1);
                    if (text === '\n')
                        text = component.getText(--selection.index, 1);
                    if (text === '/') {
                        this.#showSlashCommandMenu(selection);
                    }
                }
            })
            .dxHtmlEditor("instance");

        this.#baseHtml.find(".embedded-doc iframe").css("pointer-events", "none");
        this.#baseHtml.find("zl-doccontainer").css("pointer-events", "none");

        this.registerVisibleObserver(this.#baseHtml);

    }

    //注册可见性监视
    registerVisibleObserver($baseHtml) {
        $baseHtml.find("iframe").each((idx, item) => {
            HtmlRender.RegVisibleObserver(item, (entryItem, visibleState) => {
                if (visibleState) {
                    let src = entryItem.getAttribute("src");
                    let source = entryItem.getAttribute("source");
                    if (!src && source) {
                        source = this.#handleHrsUrl(source);
                        entryItem.setAttribute("src", source);
                    }
                }
            }, this.#obsGroup);
        });

        $baseHtml.find("zl-doccontainer").each((idx, item) => {
            HtmlRender.RegVisibleObserver(item, (entryItem, visibleState) => {
                entryItem.IntersectionObserverChanged(visibleState);
            }, this.#obsGroup);
        });
    }

    LeaveDesign() {
        let value = this.#editorInstance.option("value");
        this.#editorInstance.dispose();
        this.#editorInstance = null;
        this.#baseHtml.html(value);
        this.#baseHtml.find(".embedded-doc iframe").css("pointer-events", "");
        this.#baseHtml.find("zl-doccontainer").css("pointer-events", "");
    }

    ExtendTools() {
        return [];
    }

    InitSplitEvent() {
        let isStartDrag = false;
        let isRight = false;
        let initPos = 0;
        let parentEle = null;
        let initSize = 0;
        const mousedownEvent = (e) => {
            let isRightEle = e.target.classList.contains("embedded-doc-split-right");
            let isBottomEle = e.target.classList.contains("embedded-doc-split-bottom");
            if (isRightEle || isBottomEle) {
                e.preventDefault();
                e.stopPropagation();
                isStartDrag = true;
                parentEle = e.target.parentElement;
                this.Container.querySelectorAll("iframe").forEach((item) => {
                    item.style.pointerEvents = "none";
                })
                isRight = isRightEle;
                initPos = isRightEle ? e.clientX : e.clientY;
                initSize = isRightEle ? parentEle.clientWidth : parentEle.clientHeight;
                document.addEventListener("mousemove", mousemoveEvent);
                document.addEventListener("mouseup", mouseupEvent)
            }
        };
        const mousemoveEvent = (e) => {
            if (isStartDrag) {
                e.preventDefault();
                let curPos = isRight ? e.clientX : e.clientY;
                let newSize = initSize - (initPos - curPos);
                if (newSize < 40) {
                    newSize = 40;
                }
                if (isRight) {
                    parentEle.style.width = newSize + "px";
                    parentEle.setAttribute('data-width', newSize + "px");
                }
                else {
                    parentEle.style.height = newSize + "px";
                    parentEle.setAttribute('data-height', newSize + "px");
                }
            }
        };
        const mouseupEvent = (e) => {
            try {
                isStartDrag = false;
                if (!this.IsDesignMode) {
                    this.Container.querySelectorAll("iframe").forEach((item) => {
                        item.style.pointerEvents = "";
                    });
                }
            } catch {

            } finally {
                document.removeEventListener("mousemove", mousemoveEvent);
                document.removeEventListener("mouseup", mouseupEvent);
            }
        };

        this.Container.addEventListener("mousedown", mousedownEvent);
    }


    static {
        //自动注册，必须放在类的最后
        zlHtmlElement.zlCustomRegister("zl-text", zlText);
    }

}

//zlHtmlElement.zlCustomRegister(
//    "zl-text",
//    zlText
//);


