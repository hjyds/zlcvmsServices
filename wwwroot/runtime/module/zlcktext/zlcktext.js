import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsElement, ElementFactory } from "/runtime/module/elementBase.js?v=[import-ver]";
import { HtmlRender } from "/runtime/utils/corehelper.js?v=[import-ver]";
import { TeamApi } from "/runtime/api/hrsqmapi.js?v=[import-ver]";
import { zlDocContainer } from "/runtime/module/zldoccomponent/zldoccontainer/index.js?v=[import-ver]"
//import "/runtime/module/zlcontainer/zlcontainer.js?v=[import-ver]"


export class zlCktext extends zlHrsElement {


    #commandsRegistry = [];
    #obsGroup;
    #commandContext;
    #blotRegistry = new Map();

    constructor(options) {
        super(options);

        //ElementFactory.LoadCustomElement(["zl-doccontainer"]);
        //zlDocContainer.RegToElement();

        this.#obsGroup = "g_" + uuid();

        // 创建命令上下文
        this.#commandContext = {
            showPopup: (options) => this.#showPopup(options),
            insertEmbed: (index, type, value) => {
                if (this.#editorInstance) {
                    this.insertEmbed(index, type, value, 'user');
                    // this.#editorInstance._quillInstance.setSelection(index + 2, 0);
                }
            },
            deleteAt: (index, length) => {
                // if (this.#editorInstance) {
                //     this.#editorInstance.delete(index, length);
                // }
            },
            handleHrsUrl: (url) => this.#handleHrsUrl(url)
        };

        // 注册默认组件
        this.registerBlot('iframe', {
            className: 'embedded-doc',
            tagName: 'div',
            cleanContent: (node) => {
                node.innerHTML = ''; // 清空内容
            },
            createContent: (value, node, mode) => {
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
                const divs = $('<div>').html(`<iframe source="${url}" src="${newUrl}" style="width:100%;height:100%;"></iframe>
                           <span class="embedded-doc-split-right"></span>
                           <span class="embedded-doc-split-bottom"></span>`).children().get();

                if (mode == "预览") {
                    const iframe = divs[0];
                    iframe.setAttribute("src", ""); // 移除source属性
                    return iframe; // 返回第一个div作为预览内容
                }
                return divs; // 返回所有div作为编辑内容
            },
            getValue: (node) => ({
                url: node.getAttribute('data-doc-id') || decodeURIComponent(node.getAttribute('data-url')),
                width: node.getAttribute('data-width') || '100%',
                height: node.getAttribute('data-height') || '450px'
            })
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
    }

    // 注册自定义组件
    registerBlot(name, config) {
        this.#blotRegistry.set(name, {
            name,
            className: config.className,
            tagName: config.tagName || 'div',
            createContent: config.createContent,
            cleanContent: config.cleanContent || (() => { }),
            getValue: config.getValue
        });
    }

    insertEmbed(index, type, info) {
        if (!this.#editorInstance) return;

        const blot = this.#blotRegistry.get(type);
        if (!blot) {
            console.error(`Blot type "${type}" not registered`);
            return;
        }

        // 创建临时容器来生成HTML
        const tempDiv = document.createElement(blot.tagName);
        const id = this.randomString(6);
        tempDiv.id = id;
        tempDiv.className = blot.className;
        tempDiv.setAttribute('data-type', type);
        tempDiv.setAttribute('contenteditable', 'false');

        let content = blot.createContent(info, tempDiv, '编辑');

        // 将生成的HTML插入到编辑器
        const html = tempDiv.outerHTML;
        this.#editorInstance.insertHtml(html);
        if (content) {
            const newNode = this.#editorInstance.editable().findOne(`#${id}`).$;
            if (!Array.isArray(content)) {
                newNode.appendChild(content);
            }
            else {
                for (const item of content) {
                    newNode.appendChild(item);
                }
            }
        }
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
                command.handler.call(this, selection, this.#commandContext);
            }
        };
        this.#commandsRegistry.push(wrappedCommand);
    }

    //随机生成字符串
    randomString(length = 6) {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
        let result = '';
        for (let i = 0; i < length; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
    }

    // 获取所有注册的命令
    getCommands() {
        return [...this.#commandsRegistry];
    }

    /**
     * 注册内容变化回调函数
     * @param {any} fnContentChange
     */
    registerContentChange(fnContentChange) {
        this.#fnContentChange = fnContentChange;
    }
    get ObsId() {
        return this.#obsGroup;
    }

    static links = {
        css: [
            `/runtime/module/zlcktext/zlcktext.css?v=[import-ver]`,
        ],
        js: [
            `/lib/ckeditor-4.16.1/ckeditor.js`,
        ],
    };

    #editorInstance;
    #baseHtml;

    /**内容变化回调 */
    #fnContentChange;

    async Init(value) {
        let $container = $(this.Container);

        if (value) {
            let $value = $(value);
            if (!$value.hasClass('.html')) {
                $value = $('<div>').addClass('html').html($value)
            }
            $container.html($value)
        }
        else {
            $container.html('<div class="html"></div>');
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

    /** 内容变化事件 */
    OnContentChange() {
        if (typeof this.#fnContentChange === 'function') {
            this.#fnContentChange()
        }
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
        let data = this.CleanHtmlWithRegex(this.#editorInstance.editable().$);
        //if (data) {
        //    let $content = $("<div>");
        //    $content.html(data);
        //    $content.find(".embedded-doc iframe").removeAttr("src");
        //    $content.find(".embedded-doc-container zl-doccontainer").html('');
        //    $content.find(".embedded-docproperty-container .Data").html('');
        //    data = $content.html();
        //}
        // 清理HTML内容
        //data = this.CleanHtmlWithRegex(this.#editorInstance.editable().$);

        //data = data.replaceAll("\n", "");
        //data = data.replaceAll("<p></p>", "");
        //data = data.replaceAll("<div style=\"text-align: left;\">&nbsp;</div>", "");

        return data;
    }

    SetData(data) {
        //data = this.CleanHtmlWithRegex(data);
        this.#editorInstance.setData(data);
    }

    CleanHtmlWithRegex(content, mode) {
        let $content = $(content);

        for (const map of this.#blotRegistry) {
            const [name, blot] = map;
            if (blot && blot.cleanContent) {
                const nodes = $content.find(`.${blot.className}`);
                if (nodes.length === 0) continue; // 如果没有找到对应的节点，跳过清理
                for (let i = 0; i < nodes.length; i++) {
                    const node = nodes[i];
                    try {
                        blot.cleanContent(node);
                    } catch (ex) {
                        console.error(`清理html失败: ${blot.name}`, node, ex);
                    }
                }
            }
        }
        $content.find('.embedded-doc-split-left').remove();
        $content.find('.embedded-doc-split-right').remove();
        let data = $content.html();
        return data;
        //let cleanedData = data;

        //// 1. 移除 iframe 的 src 属性 (不变)
        //const iframeRegex = /<iframe([^>]*)(\s+src\s*=\s*(['"])[^'"]*\3)([^>]*>)/gi;
        //cleanedData = cleanedData.replace(iframeRegex, '<iframe$1$4');

        //// 2. 清空 <zl-doccontainer> 的内容 (不变)
        //const docContainerRegex = /(<zl-doccontainer[^>]*>)([\s\S]*?)(<\/zl-doccontainer>)/gi;
        //cleanedData = cleanedData.replace(docContainerRegex, '$1$3');

        //// 3. (已更新) 清空 class 包含 "Data" 的元素的内部内容
        //// 更新了正则表达式，使其可以匹配像 "hrs-input" 这样包含中划线的自定义标签名。
        //// ([a-z0-9]+) -> (hrs-[a-z0-9-]+|[a-z0-9]+)
        //// 这个改动表示：匹配一个以 "hrs-" 开头的标签，或者匹配一个常规标签。
        //const dataClassRegex = /(<((?:hrs-)?[a-z0-9-]+)\s[^>]*?class\s*=\s*(['"])[^'"]*\bData\b[^'"]*\3[^>]*>)([\s\S]*?)(<\/\2>)/gi;
        //cleanedData = cleanedData.replace(dataClassRegex, '$1$5');

        //// 4
        //let dataClassSplit = /(<span class="embedded-doc-split-bottom">)([\s\S]*?)(<\/span>)/gi;
        //cleanedData = cleanedData.replace(dataClassSplit, '');
        //dataClassSplit = /(<span class="embedded-doc-split-right">)([\s\S]*?)(<\/span>)/gi;
        //cleanedData = cleanedData.replace(dataClassSplit, '');
        //return cleanedData;
    }

    /**
     * 渲染节点
     * @param {any} data
     * @returns
     */
    RenderNodes(content, customCreateOrMode) {
        let $content = $(content);
        for (const map of this.#blotRegistry) {
            const [name, blot] = map;
            if (blot && blot.createContent) {
                const nodes = $content.find(`.${blot.className}`);
                if (nodes.length === 0) continue; // 如果没有找到对应的节点，跳过创建
                for (let i = 0; i < nodes.length; i++) {
                    const node = nodes[i];
                    try {
                        const value = blot.getValue(node);
                        let content;
                        if (customCreateOrMode && typeof customCreateOrMode === 'function') {
                            content = customCreateOrMode(blot, value, node);
                        }
                        else {
                            content = blot.createContent(value, node, customCreateOrMode);
                        }
                        if (content) {
                            node.innerHTML = '';
                            if (!Array.isArray(content)) {
                                node.appendChild(content);
                            }
                            else {
                                for (const item of content) {
                                    node.appendChild(item);
                                }
                            }
                        }
                    } catch (ex) {
                        console.error(`创建节点失败: ${blot.name}`, ex);
                    }
                }
            }
        }

        //由于行内元素不能嵌套块级元素导致，只能返回js dom对象
        return $content[0];
    }

    #calculatePopupPosition(top, left, popupHeight) {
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

    getCursorCoordinates(editor) {
        var selection = editor.getSelection();
        var range = selection.getRanges()[0];

        // 处理空选区情况
        if (range.collapsed) {
            // 创建临时span标记
            var span = editor.document.createElement('span');
            span.setAttribute('id', 'cursor-position-marker');
            span.setText('\u200b'); // 零宽度空格

            // 插入标记
            range.insertNode(span);

            // 获取位置
            var rect = span.getClientRect();
            var offsetTop = span.$.offsetTop;
            var offsetLeft = span.$.offsetLeft;

            // 移除标记
            span.remove();

            if (rect) {
                return {
                    x: rect.left + window.pageXOffset,
                    y: rect.top + window.pageYOffset,
                    offsetTop: offsetTop,
                    offsetLeft: offsetLeft,
                    width: rect.width,
                    height: rect.height
                };
            }
        }

        // 处理非空选区情况
        var nativeRange = range.getNative();
        var rect = nativeRange.getBoundingClientRect();

        if (rect) {
            return {
                x: rect.left + window.pageXOffset,
                y: rect.top + window.pageYOffset,
                offsetTop: rect.top + window.pageYOffset - editor.editable().$.getBoundingClientRect().top,
                offsetLeft: rect.left + window.pageXOffset - editor.editable().$.getBoundingClientRect().left,
                width: rect.width,
                height: rect.height
            };
        }

        return null;
    }

    #showPopup(options) {
        const {
            _,          // 光标位置
            popupHeight,        // 弹出层高度
            width = 350,        // 弹出层宽度
            content,           // 弹出层内容
            onSuccess,         // 成功回调
            onEnd             // 结束回调
        } = options;
        // const cursorPosition = this.getCursorCoordinates(this.#editorInstance);

        let { selection } = options;
        const { top, left } = this.#calculatePopupPosition(selection.top, selection.left, popupHeight);
        this.#editorInstance.setReadOnly(true);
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
                this.#editorInstance.setReadOnly(false);
                if (onEnd) {
                    onEnd();
                }
                this.#editorInstance.focus();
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

    ActiveDesign(data) {
        if (this.#editorInstance) return;
        //const data = this.#baseHtml.html();
        this.#baseHtml.html("");
        this.#baseHtml.attr("id", "content");
        const editor = CKEDITOR.replace('content', {
            language: 'zh-cn',
            extraPlugins: 'divarea',  // 启用 divarea 插件
            height: document.body.clientHeight - 150,//页面可见区域高度
            removePlugins: 'sourcearea',//去掉源码
            bodyId: "contentEditBody",
            //filebrowserImageUploadUrl: `/api/file/upload/${docId}?1`,
            toolbarCanCollapse: true,
            toolbar: 'Basic',
            allowedContent: true,
            extraAllowedContent: 'iframe[*]{*}(*)', // 允许iframe标签及其所有属性
            on: {
                instanceReady: (e) => {
                    const editor = e.editor;
                    const contnet = editor.editable().$;
                    this.RenderNodes(contnet, '编辑');
                }
            },
            toolbarGroups: [
                { name: 'document', groups: ['mode', 'document', 'doctools'] },
                { name: 'clipboard', groups: ['undo', 'clipboard', 'Paste', 'Copy'] },
                { name: 'editing', groups: ['find', 'selection', 'spellchecker', 'editing'] },
                { name: 'forms', groups: ['forms'] },
                { name: 'insert', groups: ['insert'] },
                { name: 'tools', groups: ['tools'] },
                '/',
                { name: 'basicstyles', groups: ['basicstyles', 'cleanup'] },
                { name: 'colors', groups: ['colors'] },
                { name: 'paragraph', groups: ['list', 'indent', 'blocks', 'align', 'bidi', 'paragraph'] },
                { name: 'links', groups: ['links'] },
                '/',
                { name: 'styles', groups: ['styles'] },
                { name: 'others', groups: ['others'] },
                { name: 'about', groups: ['about'] }
            ],
            removeButtons: "Source,Save,Preview,Templates,PasteFromWord,PasteText,Cut,SelectAll,Scayt,Form,ImageButton,HiddenField,Button,Checkbox,Radio,TextField,Textarea,Select,CreateDiv,Blockquote,Language,Anchor,Flash,PageBreak,Iframe,ShowBlocks,About"
        });
        let lastCursorPosition = null;
        editor.on('focus', (event) => {
            updateCursorPosition();
        });
        editor.on('selectionChange', (event) => {
            updateCursorPosition();
        });

        function updateCursorPosition() {
            const selection = editor.getSelection();
            const ranges = selection.getRanges();

            if (ranges.length > 0) {
                const range = ranges[0];

                const bookmark = range.createBookmark();

                const marker = editor.document.createElement('span');
                marker.setAttribute('id', 'cursor-position-marker');
                marker.setStyles({
                    position: 'absolute',
                    visibility: 'hidden',
                    display: 'inline'
                });

                range.insertNode(marker);

                const markerElement = editor.document.getById('cursor-position-marker');
                const rect = markerElement.getClientRect();

                if (rect) {
                    lastCursorPosition = {
                        left: rect.left + window.pageXOffset,
                        top: rect.top + window.pageYOffset,
                        range: range
                    };
                }
                marker.remove();
                selection.selectBookmarks([bookmark]);
            }
        }

        // 在按键事件中使用存储的位置
        editor.on('key', (event) => {
            const keyCode = event.data.keyCode;
            if (keyCode === 191) { // '/' 键
                event.cancel();
                if (lastCursorPosition) {
                    this.#showSlashCommandMenu({
                        index: lastCursorPosition.range.startContainer,
                        left: lastCursorPosition.left,
                        top: lastCursorPosition.top
                    });
                }
            }
            this.OnContentChange();
        });

        this.#editorInstance = editor;

        this.SetData(data);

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
        //let value = this.GetData();
        this.#editorInstance.destroy();

        this.#editorInstance = null;
        // this.Init(value);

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
        window.CKEDITOR_BASEPATH = '/lib/ckeditor-4.16.1/';
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister("zl-cktext", zlCktext);
    }

}

//zlHtmlElement.zlCustomRegister(
//    "zl-cktext",
//    zlCktext
//);


