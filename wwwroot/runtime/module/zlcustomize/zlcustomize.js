//=====================================
//创 建 人：CQS
//创建时间：2025-08-21 11:54:11
//功能说明：自定义HTML模板部件
//=====================================
import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlDataElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { HtmlRender } from "/runtime/utils/corehelper.js?v=[import-ver]";
import { Expression } from "/runtime/utils/expression.js?v=[import-ver]"
export class zlCustomize extends zlDataElement {

    constructor() {
        super();
    }

    static links = {
        css: ["/runtime/module/zlcustomize/zlcustomize.css?v=[import-ver]"],
        js: [],
    }

    #option = {
        view: undefined,    //视图明细
        viewShow: undefined,    //展现
        prop: {},
        data: [],   //数据
        showName: true,
        onLinkTrigger: undefined,   //触发联动事件
    }

    //iframe 高度自适应相关（仅流式布局使用）
    #iframeResizeObserver = null;   //监听 iframe 内容尺寸变化
    #iframeResizeDebounceTimer = null;  //防抖定时器
    #lastIframeHeight = 0;          //上次设置的高度，用于去重

    /**
    * 设置属性
    *  @param {object} value
    */
    set option(value) {
        super.option = value;
        this.#option = { ...this.#option, ...value };
        if (!this.#option.data) {
            this.#option.data = [];
        }
        this.#Init();
        if (this.#option.onLinkTrigger) {
            this.#option.onLinkTrigger(this.GetCurrentData());
        }
    }

    /**
    * 设置数据
    * @param {Array} value 
    */
    set data(value) {
        if (!this.#option.view) return;
        if (!Array.isArray(value)) return;

        if (this._htmlRenderPromise) this._htmlRenderPromise.Release();
        this._htmlRenderPromise = HtmlRender.StartPromise(3000);

        try {
            this.#option.data = value ?? [];
            this.#InitHtml();
            if (this.#option.onLinkTrigger) {
                this.#option.onLinkTrigger(this.GetCurrentData());
            }
        }
        finally {
            this._htmlRenderPromise.End();
        }
    }

    /**
     * 获取数据
     * @returns {Array}
     */
    get data() {
        return this.#option.data;
    }

    /**
     * 设置视图
     * @param {object} value 视图对象
     */
    set View(value) {
        super.View = value;
        this.#option.view = value;
        if (value && value.ViewShows) {
            this.#option.viewShow = value.ViewShows.find(m => m.isMasterShow === true);
            if (this.#option.viewShow) {
                this.#option.prop = this.#option.viewShow.Prop;
            } else {
                if (value.ViewShows.length > 0) {
                    this.#option.viewShow = value.ViewShows[0];
                    this.#option.prop = this.#option.viewShow.Prop;
                } else {
                    this.innerHTML = '';
                    throw new Error("视图没有配置展现");
                }
            }
        } else {
            this.innerHTML = '';
            return;
        }
        this.#Init();
    }

    /**
    * 获取当前视图
    * @returns {object} 视图对象
    */
    get View() {
        return this.#option.view;
    }

    GetCurrentData() {
        if (this.#option.data) {
            if (Array.isArray(this.#option.data)) {
                if (this.#option.data.length > 0) {
                    return this.#option.data[0];
                }
            } else {
                return this.#option.data;
            }
        }
    }

    /**
     * 获取资源编辑权限
     * @returns {boolean} 返回当前权限状态
     * @description 获取当前对象的权限状态值
     */
    GetPowerState() {
        return this.#option.view.authority_type;
    }

    #Init() {
        //清理上一次的iframe高度自适应监听（防止重建iframe时旧observer泄漏）
        if (this.#iframeResizeObserver) {
            this.#iframeResizeObserver.disconnect();
            this.#iframeResizeObserver = null;
        }
        if (this.#iframeResizeDebounceTimer) {
            clearTimeout(this.#iframeResizeDebounceTimer);
            this.#iframeResizeDebounceTimer = null;
        }
        this.#lastIframeHeight = 0;

        this.innerHTML = '';
        this.container = document.createElement('div');
        this.container.classList.add('zl-customize-container');

        //展现名称
        if (this.#option.showName && !this.#option.prop.隐藏展现名称 && this.#option.viewShow.ViewShowName) {
            const nameContainer = document.createElement('div');
            nameContainer.classList.add('zl-customize-name');
            nameContainer.innerHTML = this.#option.viewShow.ViewShowName;
            this.container.append(nameContainer);
        }

        //使用iframe嵌入自定义HTML模板
        this.htmlContainer = document.createElement('iframe');
        this.htmlContainer.classList.add('zl-customize-html');

        //流式布局下做高度自适应：load 时初始计算一次，ResizeObserver 监听后续变化（200ms 防抖 + 高度去重）
        this.htmlContainer.addEventListener('load', () => {
            if (this.ownerContextObj?.Owner?.PageInfo?.layoutType !== "流式布局") return;

            //srcdoc 重新赋值会再次触发 load，先清理上一次的监听
            if (this.#iframeResizeObserver) this.#iframeResizeObserver.disconnect();
            if (this.#iframeResizeDebounceTimer) clearTimeout(this.#iframeResizeDebounceTimer);
            this.#lastIframeHeight = 0;

            try {
                const doc = this.htmlContainer?.contentDocument || this.htmlContainer?.contentWindow?.document;
                if (!doc) return;

                //计算当前内容高度并去重应用到iframe
                const applyHeight = () => {
                    const h = Math.round(Math.max(
                        doc.body?.scrollHeight || 0,
                        doc.body?.offsetHeight || 0,
                        doc.documentElement?.scrollHeight || 0,
                        doc.documentElement?.offsetHeight || 0
                    ));
                    if (h !== this.#lastIframeHeight && this.htmlContainer) {
                        this.#lastIframeHeight = h;
                        this.htmlContainer.style.height = h + 'px';
                    }
                };

                applyHeight();

                this.#iframeResizeObserver = new ResizeObserver(() => {
                    if (this.#iframeResizeDebounceTimer) clearTimeout(this.#iframeResizeDebounceTimer);
                    this.#iframeResizeDebounceTimer = setTimeout(applyHeight, 200);
                });
                if (doc.body) this.#iframeResizeObserver.observe(doc.body);
                if (doc.documentElement) this.#iframeResizeObserver.observe(doc.documentElement);
            } catch (ex) {
                console.error('设置iframe高度自适应失败:', ex);
            }
        });

        this.container.append(this.htmlContainer);
        this.appendChild(this.container);
        this.#InitHtml();
    }

    /**
     * 展示HTML模板
     */
    #InitHtml() {
        let htmlInfo = this.#option.prop.HTML内容 ?? "";
        if (htmlInfo) {
            htmlInfo = decodeURIComponent(htmlInfo);
            htmlInfo = JSON.parse(htmlInfo);
            htmlInfo = htmlInfo.code;
        }
        //替换变量
        const data = this.GetCurrentData();
        if (!data) return;
        for (let key in data) {
            //创建标签
            const findColumn = this.#option.view.view_columns.find(m => m.owner_resource_type_rel_id == key);
            if (findColumn) {
                htmlInfo = htmlInfo.replaceAll(`{组件资源.资源字段.${key.replaceAll("-", "_")}}`, this.GetShowText(this.#option.view, key, data) ?? "");
            }
        }

        //拼接引用文件字符串
        const refFiles = `
        <link rel="stylesheet" href="/runtime/color/color.css?v=[import-ver]">

        <script src="/lib/jquery-3.7.1/jquery.min.js?v=[import-ver]"></script>
        `;

        //导入的js
        const importFiles = `
        <script type="module">
        import "/runtime/utils/customscripthelper.js?v=[import-ver]"
        import "/Common/zlHrsApi.js?v=[import-ver]"
        import "/Common/zlApiHelper.js?v=[import-ver]"
        </script>
        `;

        //切换主题相关代码
        const themeScript = `
               function DownloadTheme(themeName, loadedCb) {
                    try {
                        fetch(\`/runtime/theme/theme-config_\${themeName}_.json\`).then(res => res.json())
                            .then(json => {
                                document.querySelectorAll('.theme-style').forEach(el => el.remove());

                                let colors = json.Palette.Colors;
                                let styles = [];
                                for (let key in colors) {
                                    let rgba = colors[key].DefaultColor;
                                    styles.push(\`--\${key}:rgba(\${rgba.R},\${rgba.G},\${rgba.B},\${+rgba.A / 255});\`);
                                }
                                if (json.BackgroundImageUri)
                                    styles.push(\`--BackgroundImageUri:url(/runtime/theme/\${json.BackgroundImageUri});\`);
                                let style = document.createElement('style');
                                style.setAttribute('type', 'text/css');
                                style.classList.add('theme-style');
                                style.textContent = \`:root {\${styles.join('')}}\`;
                                document.head.appendChild(style);

                                localStorage.setItem("tmp_theme", themeName);//保存当前主题

                                if (loadedCb) loadedCb(colors);
                            });
                    }
                    catch (ex) {
                        zlHint.Error(\`主题加载异常\`, ex);
                    }
                }

                function LoadTheme() {
                    //载入设置的皮肤

                    let currentThemeData = localStorage.getItem("theme");
                    if (!currentThemeData) {
                        localStorage.setItem("theme", "蓝色");//保存当前主题
                        currentThemeData = "蓝色";
                    }
                    DownloadTheme(currentThemeData);

                    window.addEventListener('storage', function (e) {
                        //跨页监听
                        if (e.key === "tmp_theme") {
                            fetch(\`/runtime/theme/theme-config_\${e.newValue}_.json\`).then(res => res.json())
                                .then(json => {
                                    document.querySelectorAll('.theme-style').forEach(el => el.remove());

                                    let colors = json.Palette.Colors;
                                    let styles = [];
                                    for (let key in colors) {
                                        let rgba = colors[key].DefaultColor;
                                        styles.push(\`--\${key}:rgba(\${rgba.R},\${rgba.G},\${rgba.B},\${+rgba.A / 255});\`);
                                    }
                                    if (json.BackgroundImageUri)
                                        styles.push(\`--BackgroundImageUri:url(/runtime/theme/\${json.BackgroundImageUri});\`);
                                    let style = document.createElement('style');
                                    style.setAttribute('type', 'text/css');
                                    style.classList.add('theme-style');
                                    style.textContent = \`:root {\${styles.join('')}}\`;
                                    document.head.appendChild(style);
                                });
                        }
                    })
                }
                LoadTheme();
            `;

        //获取注入数据
        const thisComponentData = this.#AddDisplayNameProperty();

        //写入HTML
        this.htmlContainer.srcdoc = `${refFiles}${importFiles}<script>${themeScript}const thisComponentData=${JSON.stringify(thisComponentData)};</script>` + htmlInfo;
    }

    /**
     * 添加显示名称属性
     */
    #AddDisplayNameProperty() {
        const newData = [];
        this.#option.data.forEach(oneData => {
            const newOneData = { ...oneData };
            this.#option.view.view_columns.forEach(column => {
                let column_display_name = column.column_display_name;
                if (column.column_display_name_exp) {
                    column_display_name = Expression.ExecuteViewColumnExpression(column.column_display_name_exp, this.#option.view, column.owner_resource_type_rel_id);
                }
                newOneData[column_display_name] = oneData[column.owner_resource_type_rel_id];
                if (oneData.hasOwnProperty(column.owner_resource_type_rel_id + "_Name")) {
                    newOneData[column_display_name + "_Name"] = oneData[column.owner_resource_type_rel_id + "_Name"];
                }
            });
            newData.push(newOneData);
        });
        return newData;
    }

    static {
        //自动注册，必须放在类的最后
        zlHtmlElement.zlCustomRegister('zl-customize', zlCustomize);
    }
}

//zlHtmlElement.zlCustomRegister('zl-customize',
//    zlCustomize
//)