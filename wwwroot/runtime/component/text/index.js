/* eslint-disable */

import { BaseComponent, HtmlComponent } from "/runtime/component/baseComponent.js?v=[import-ver]";
import { ButtonTool, ComboboxTool } from "/runtime/utils/extendtools.js?v=[import-ver]";
import { EventHelper, HtmlRender } from "/runtime/utils/corehelper.js?v=[import-ver]";
import { TeamApi } from "/runtime/api/hrsqmapi.js?v=[import-ver]";

export class TextComponent extends HtmlComponent {
    UsePointEvent = true;

    //配置组件的基本依赖
    static baseDependencies = [
        "/runtime/component/text/index.css?v=[import-ver]"
    ];
    //配置组件进入设计状态使的依赖
    static designDependencies = [];

    #obsGroup;
    #editorInstance;
    #baseHtml;
    #currentMenu = null;  // 添加标记当前菜单
    #currentDialog = null;  // 添加标记当前对话框
    #observer;
    constructor(options) {
        super(options);
        this.#obsGroup = "g_" + uuid();
    }

    async Init() {
        return new Promise(async (resolve, reject) => {
            try {
                await super.Init().catch(e => { throw e });

                let $container = $(this.Container);
                this.#baseHtml = $container.find(".html");
                if (!this.#baseHtml.length) {
                    $container.append("<div class='html'>这是一段文本</div>");
                    this.#baseHtml = $container.find(".html");
                }
                this.InitSplitEvent();
                this.#baseHtml[0].classList.add("dx-htmleditor-content");

                this.registerVisibleObserver(this.#baseHtml);

                resolve();
            }
            catch (error) {
                zlHint.Error("组件初始化异常", error);
                reject(error);
            }
        });


    }

    //注册可见性监视
    registerVisibleObserver($baseHtml) {
        $baseHtml.find("iframe").each((idx, item) => {
            HtmlRender.RegVisibleObserver(item, (entryItem, visibleState) => {
                if (visibleState) {
                    let src = entryItem.getAttribute("src");
                    let source = entryItem.getAttribute("source");
                    if (!source) {
                        source = decodeURIComponent(entryItem.parentNode.dataset.url);
                    }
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

    Unload() {
        // 确保在组件卸载时清理菜单
        if (this.#currentMenu) {
            this.#currentMenu.cleanup();
            this.#currentMenu = null;
        }
        super.Unload();
    }

    Render() {
        super.Render();

        let _this = this;
        // this.#baseHtml.find("iframe").each((idx, item) => {
        //     if (!item.observe) {
        //         _this.#observer.observe(item);
        //         item.observe = true;
        //     }
        // });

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

    QuitDesignMode() {
        super.QuitDesignMode();
        this.#baseHtml.find(".embedded-doc iframe").removeAttr("src");

        HtmlRender.TakeVisibleObserver(true, this.#obsGroup, true);

        this.registerVisibleObserver(this.#baseHtml);
    }

    SaveClear(layout, item) {
        super.SaveClear(layout, item);

        layout.querySelector(".dx-htmleditor-content")?.classList.remove("dx-htmleditor-content");
        //super.QuitDesignMode();
        $(item).find(".embedded-doc iframe").removeAttr("src");
    }

    // 显示斜杠命令菜单
    #showSlashCommandMenu(selection) {
        // 如果已经有菜单，先清理掉
        if (this.#currentMenu) {
            this.#currentMenu.cleanup();
            this.#currentMenu = null;
        }

        const editorElement = this.#editorInstance.$element();
        let currentIndex = 0;
        const items = [{
            text: "插入链接",
            icon: "link"
        }, {
            text: "插入目录树页面",
            icon: "hierarchy"
        }];

        // 获取光标位置
        const quill = this.#editorInstance._quillInstance;
        const bounds = quill.getBounds(selection.index);

        // 创建菜单元素
        const $menu = $('<div class="font-edit-pop"></div>')
            .css({
                position: 'absolute',
                left: bounds.left + 10 + 'px',
                top: bounds.top + bounds.height + 48 + 'px',
                borderRadius: '4px',
                zIndex: 2000,
                minWidth: '200px'
            })
            .appendTo(editorElement);

        // 创建列表
        const $list = $('<div>')
            .css({
                padding: '4px 0'
            })
            .appendTo($menu);

        const cleanup = () => {
            console.log("清理菜单");
            $(document).off('.slashMenu');
            $menu.remove();
            if (this.#currentMenu?.cleanup === cleanup) {
                this.#currentMenu = null;
            }
            // 恢复编辑器输入
            this.#editorInstance._quillInstance.enable();
        };

        // 保存当前菜单的引用和清理方法
        this.#currentMenu = {
            $element: $menu,
            cleanup
        };

        // 添加菜单项
        items.forEach((item, index) => {
            $('<div>')
                .css({
                    padding: '8px 12px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    fontSize: '14px',
                    backgroundColor: index === currentIndex ? 'var(--NavigationHover)' : ''
                })
                .html(`
                    <i class="dx-icon-${item.icon}" style="margin-right: 8px;"></i>
                    <span class="font-pop-color">${item.text}</span>
                `)
                .hover(
                    function () {
                        $(this).css('backgroundColor', 'var(--NavigationHover)');
                        currentIndex = index;
                        updateFocus();
                    },
                    function () {
                        $(this).css('backgroundColor', index === currentIndex ? 'var(--NavigationHover)' : '');
                    }
                )
                .on('click', () => {
                    cleanup();
                    this.#handleMenuItemSelect(item, selection);
                })
                .appendTo($list);
        });

        function updateFocus() {
            $list.children().each((idx, el) => {
                $(el).css('backgroundColor', idx === currentIndex ? 'var(--NavigationHover)' : '');
            });
        }

        // 处理键盘事件
        $(document).on('keydown.slashMenu', (event) => {
            // 阻止所有键盘输入的默认行为
            event.preventDefault();
            event.stopPropagation();

            switch (event.keyCode) {
                case 38: // 上箭头
                    currentIndex = Math.max(0, currentIndex - 1);
                    updateFocus();
                    break;
                case 40: // 下箭头
                    currentIndex = Math.min(items.length - 1, currentIndex + 1);
                    updateFocus();
                    break;
                case 13: // 回车
                    if (currentIndex >= 0) {
                        cleanup();
                        this.#handleMenuItemSelect(items[currentIndex], selection);
                    }
                    break;
                case 27: // ESC
                    cleanup();
                    break;
            }
        });

        // 阻止所有输入相关事件
        $(document).on('keypress.slashMenu keyup.slashMenu input.slashMenu textInput.slashMenu', (event) => {
            event.preventDefault();
            event.stopPropagation();
            return false;
        });

        // 阻止中文输入法事件
        $(document).on('compositionstart.slashMenu compositionupdate.slashMenu compositionend.slashMenu', (event) => {
            event.preventDefault();
            event.stopPropagation();
            return false;
        });

        // 阻止 IME 相关事件
        $(document).on('IME.slashMenu', (event) => {
            event.preventDefault();
            event.stopPropagation();
            return false;
        });

        // 禁用编辑器的输入
        this.#editorInstance._quillInstance.disable();

        // 处理点击外部关闭
        $(document).on('mousedown.slashMenu', (e) => {
            if (!$(e.target).closest($menu).length) {
                cleanup();
            }
        });
    }

    // 处理菜单项选择
    #handleMenuItemSelect(item, selection) {
        const insertPosition = selection.index;
        this.#editorInstance.delete(insertPosition, 1);
        if (item.text === "插入链接") {
            this.#showLinkDialog({ index: insertPosition });
        } else if (item.text === "插入目录树页面") {
            this.#showTeamTreeDialog({ index: insertPosition });
        }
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

    // 显示链接对话框
    #showLinkDialog(selection) {
        if (this.#currentDialog) {
            this.#currentDialog.cleanup();
            this.#currentDialog = null;
        }

        const editorElement = this.#editorInstance.$element();
        const quill = this.#editorInstance._quillInstance;
        const bounds = quill.getBounds(selection.index);

        const $linkDialog = $('<div class="font-edit-pop"></div>')
            .css({
                position: 'absolute',
                width: '300px',
                backgroundColor: 'var(--PageBackground)',
                borderRadius: '4px',
                padding: '16px',
                zIndex: 2000,
                left: bounds.left + 10 + 'px',
                top: bounds.top + bounds.height + 48 + 'px',
            })
            .html(`
                <div class="font-edit-pop-title">插入链接</div>
                <input type="text" placeholder="文档链接" class="font-edit-pop-input">
                <div class="font-edit-pop-btn">
                    <button class="zl-btn cancel-btn">取消</button>
                    <button class="zl-btn zl-primary confirm-btn">确定</button>
                </div>
            `)
            .appendTo(editorElement);

        const $input = $linkDialog.find('input');
        const $confirmBtn = $linkDialog.find('.confirm-btn');
        const $cancelBtn = $linkDialog.find('.cancel-btn');
        let focusedElement = $input;

        setTimeout(() => $input.focus(), 0);
        this.#editorInstance._quillInstance.disable();

        const cleanup = () => {
            $linkDialog.off('keydown');
            $confirmBtn.off('click');
            $cancelBtn.off('click');
            $input.off('keydown');
            $linkDialog.remove();
            if (this.#currentDialog?.cleanup === cleanup) {
                this.#currentDialog = null;
            }
            this.#editorInstance.focus();
            this.#editorInstance._quillInstance.enable();
        };

        const insertIframe = (url, width, height) => {
            if (url) {
                this.#editorInstance._quillInstance.enable();
                // 处理URL
                const processedUrl = this.#processUrl(url);

                // 将宽度和高度信息传递给IframeBlot
                const iframeOptions = {
                    url: processedUrl,
                    width: width || '100%',
                    height: height || '450px'
                };

                // 使用自定义格式插入 iframe
                this.#editorInstance._quillInstance.insertEmbed(
                    selection.index,
                    'iframe',
                    iframeOptions,
                    'user'
                );

                // 设置光标位置到插入内容的末尾
                this.#editorInstance._quillInstance.setSelection(selection.index + 2, 0);
            }
        };

        this.#currentDialog = {
            $element: $linkDialog,
            cleanup
        };

        function focusNext() {
            if (focusedElement === $input) {
                $cancelBtn.focus();
                focusedElement = $cancelBtn;
            } else if (focusedElement === $cancelBtn) {
                $confirmBtn.focus();
                focusedElement = $confirmBtn;
            } else {
                $input.focus();
                focusedElement = $input;
            }
        }

        function focusPrev() {
            if (focusedElement === $input) {
                $confirmBtn.focus();
                focusedElement = $confirmBtn;
            } else if (focusedElement === $confirmBtn) {
                $cancelBtn.focus();
                focusedElement = $cancelBtn;
            } else {
                $input.focus();
                focusedElement = $input;
            }
        }

        $linkDialog.on('keydown', (e) => {
            switch (e.keyCode) {
                case 9:  // Tab
                    e.preventDefault();
                    if (e.shiftKey) {
                        focusPrev();
                    } else {
                        focusNext();
                    }
                    break;
                case 13:  // Enter
                    e.preventDefault();
                    if (focusedElement === $input || focusedElement === $confirmBtn) {
                        const url = $input.val().trim();
                        insertIframe(url);
                        cleanup();
                    } else if (focusedElement === $cancelBtn) {
                        cleanup();
                        this.#editorInstance._quillInstance.setSelection(selection.index, 0);
                    }
                    break;
                case 27:  // ESC
                    e.preventDefault();
                    cleanup();
                    this.#editorInstance._quillInstance.setSelection(selection.index, 0);
                    break;
            }
        });

        $confirmBtn.on('click', () => {
            const url = $input.val().trim();
            insertIframe(url);
            cleanup();
        });

        $cancelBtn.on('click', () => {
            cleanup();
            this.#editorInstance._quillInstance.setSelection(selection.index, 0);
        });
    }

    // 显示目录树对话框
    #showTeamTreeDialog(selection) {
        let _this = this;

        if (this.#currentDialog) {
            this.#currentDialog.cleanup();
            this.#currentDialog = null;
        }

        const editorElement = this.#editorInstance.$element();
        const quill = this.#editorInstance._quillInstance;
        const bounds = quill.getBounds(selection.index);

        const $treeDialog = $('<div class="font-edit-pop"></div>')
            .css({
                position: 'absolute',
                width: '350px',
                backgroundColor: 'var(--PageBackground)',
                borderRadius: '4px',
                padding: '16px',
                zIndex: 2000,
                left: bounds.left + 10 + 'px',
                top: bounds.top + bounds.height + 48 + 'px',
            })
            .html(`
                <div class="font-edit-pop-title">插入目录树页面</div>
                <div class="font-edit-pop-search">
                    <input type="text" placeholder="搜索..." class="font-edit-pop-input search-input">
                </div>
                <div class="team-tree-container" style="max-height: 250px; overflow-y: auto; margin-bottom: 10px; border: 1px solid var(--DisabledLines); border-radius: 4px; padding: 5px;"></div>
                <div class="font-edit-pop-btn">
                    <button class="zl-btn cancel-btn">取消</button>
                    <button class="zl-btn zl-primary confirm-btn" disabled>确定</button>
                </div>
            `)
            .appendTo(editorElement);

        const $searchInput = $treeDialog.find('.search-input');
        const $treeContainer = $treeDialog.find('.team-tree-container');
        const $confirmBtn = $treeDialog.find('.confirm-btn');
        const $cancelBtn = $treeDialog.find('.cancel-btn');

        let selectedItem = null;
        let treeData = [];
        let focusedElement = $searchInput;

        setTimeout(() => $searchInput.focus(), 0);
        this.#editorInstance._quillInstance.disable();

        const cleanup = () => {
            $treeDialog.off('keydown');
            $confirmBtn.off('click');
            $cancelBtn.off('click');
            $searchInput.off('keydown input');
            $treeContainer.off('click');
            $treeDialog.remove();
            if (this.#currentDialog?.cleanup === cleanup) {
                this.#currentDialog = null;
            }
            this.#editorInstance.focus();
            this.#editorInstance._quillInstance.enable();
        };

        const insertIframeWithDocId = (docId) => {
            if (docId) {
                this.#editorInstance._quillInstance.enable();
                // 将宽度和高度信息传递给IframeBlot
                const iframeOptions = {
                    url: docId,
                    width: '100%',
                    height: '450px'
                };

                // 使用自定义格式插入 iframe
                this.#editorInstance._quillInstance.insertEmbed(
                    selection.index,
                    'iframe',
                    iframeOptions,
                    'user'
                );

                // 设置光标位置到插入内容的末尾
                this.#editorInstance._quillInstance.setSelection(selection.index + 2, 0);

                setTimeout(() => {
                    _this.#baseHtml.find(".embedded-doc iframe").css("pointer-events", "none");
                }, 300)
            }
        };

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

        this.#currentDialog = {
            $element: $treeDialog,
            cleanup
        };

        // 加载树数据
        const loadTreeData = async () => {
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
        };

        // 搜索功能
        $searchInput.on('input', function () {
            const searchTerm = $(this).val().trim();
            renderTreeItems(treeData, searchTerm);
            selectedItem = null;
            $confirmBtn.prop('disabled', true);
        });

        function focusNext() {
            if (focusedElement === $searchInput) {
                if ($treeContainer.find('.tree-item').length > 0) {
                    focusedElement = $treeContainer;
                    $treeContainer.focus();
                } else {
                    $cancelBtn.focus();
                    focusedElement = $cancelBtn;
                }
            } else if (focusedElement === $treeContainer) {
                $cancelBtn.focus();
                focusedElement = $cancelBtn;
            } else if (focusedElement === $cancelBtn) {
                $confirmBtn.focus();
                focusedElement = $confirmBtn;
            } else {
                $searchInput.focus();
                focusedElement = $searchInput;
            }
        }

        function focusPrev() {
            if (focusedElement === $searchInput) {
                $confirmBtn.focus();
                focusedElement = $confirmBtn;
            } else if (focusedElement === $treeContainer) {
                $searchInput.focus();
                focusedElement = $searchInput;
            } else if (focusedElement === $cancelBtn) {
                if ($treeContainer.find('.tree-item').length > 0) {
                    $treeContainer.focus();
                    focusedElement = $treeContainer;
                } else {
                    $searchInput.focus();
                    focusedElement = $searchInput;
                }
            } else {
                $cancelBtn.focus();
                focusedElement = $cancelBtn;
            }
        }

        $treeDialog.on('keydown', (e) => {
            switch (e.keyCode) {
                case 9:  // Tab
                    e.preventDefault();
                    if (e.shiftKey) {
                        focusPrev();
                    } else {
                        focusNext();
                    }
                    break;
                case 13:  // Enter
                    e.preventDefault();
                    if (focusedElement === $confirmBtn && !$confirmBtn.prop('disabled')) {
                        insertIframeWithDocId(selectedItem);
                        cleanup();
                    } else if (focusedElement === $cancelBtn) {
                        cleanup();
                        this.#editorInstance._quillInstance.setSelection(selection.index, 0);
                    }
                    break;
                case 27:  // ESC
                    e.preventDefault();
                    cleanup();
                    this.#editorInstance._quillInstance.setSelection(selection.index, 0);
                    break;
            }
        });

        $confirmBtn.on('click', () => {
            if (selectedItem) {
                insertIframeWithDocId(selectedItem);
                cleanup();
            }
        });

        $cancelBtn.on('click', () => {
            cleanup();
            this.#editorInstance._quillInstance.setSelection(selection.index, 0);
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

        // 加载数据
        loadTreeData();
    }

    ActiveDesign() {
        super.ActiveDesign();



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
                        "8pt",
                        "10pt",
                        "12pt",
                        "14pt",
                        "18pt",
                        "24pt",
                        "36pt",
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
                        "Segoe UI",
                        "Roboto",
                        "Arial",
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

        const width = this.Container.offsetWidth;
        const height = this.Container.offsetHeight;
        if (width > 350 && height > 100) {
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
        this.#editorInstance = this.#baseHtml
            .dxHtmlEditor({
                height: 'inherit',
                value: value,
                onInitialized: (e) => {
                    // 获取 Quill 的基类
                    const BlockEmbed = e.component.get('blots/block/embed');
                    const self = this;

                    // 定义自定义的 iframe 格式
                    class IframeBlot extends BlockEmbed {
                        static create(value) {
                            const node = super.create();

                            // 从value中获取url和尺寸信息
                            let url, width = '100%', height = '450px';

                            if (typeof value === 'object') {
                                url = value.url;
                                width = value.width || width;
                                height = value.height || height;
                            } else {
                                url = value;
                            }

                            // 如果是GUID，使用仪表板iframe
                            if (self.#isGuid(url)) {
                                node.setAttribute('data-doc-id', url);
                                const sysName = webapi.sysName;
                                url = `/${sysName}/pageViewById?pageid=${url}`;
                            }
                            else {
                                url = url.replace(/\/pageWithNav\?/gi, '/pageViewById?');
                                node.setAttribute('data-url', encodeURIComponent(url));
                            }

                            // 保存宽度和高度信息到自定义属性
                            node.setAttribute('data-width', width);
                            node.setAttribute('data-height', height);

                            node.style.width = width;
                            node.style.height = height;

                            node.innerHTML = `<iframe source="${url}" src="${url}" style="width:100%;height:100%;"></iframe>
                            <div class="embedded-doc-split-right"></div>
                            <div class="embedded-doc-split-bottom"></div>`;
                            return node;
                        }

                        static value(node) {
                            const url = node.getAttribute('data-doc-id') || decodeURIComponent(node.getAttribute('data-url'));
                            const width = node.getAttribute('data-width') || '100%';
                            const height = node.getAttribute('data-height') || '450px';

                            return {
                                url: url,
                                width: width,
                                height: height
                            };
                        }
                    }

                    // 设置自定义格式的属性
                    IframeBlot.blotName = 'iframe';
                    IframeBlot.tagName = 'div';
                    IframeBlot.className = 'embedded-doc';

                    // 注册自定义格式
                    e.component.register({ 'formats/iframe': IframeBlot });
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

    }

    LeaveDesign() {
        super.LeaveDesign();
        let value = this.#editorInstance.option("value");
        this.#editorInstance.dispose();
        this.#editorInstance = null;
        this.#baseHtml.html(value);
        this.#baseHtml.find(".embedded-doc iframe").css("pointer-events", "");

    }

    ExtendTools() {
        return [
            ...super.ExtendTools(),
        ];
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
                parentEle = e.target.closest(".embedded-doc");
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
                if (newSize < 100) {
                    newSize = 100;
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
}

