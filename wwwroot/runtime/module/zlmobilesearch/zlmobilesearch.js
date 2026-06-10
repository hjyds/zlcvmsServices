//=====================================
//创 建 人：CQS
//创建时间：2026-01-05 14:07:18
//功能说明：移动端搜索组件
//=====================================
import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlDataElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { Expression } from "/runtime/utils/expression.js?v=[import-ver]"
import { Marks } from "/runtime/utils/marks.js?v=[import-ver]";
export class zlMobileSearch extends zlDataElement {
    constructor() {
        super();
    }

    static links = {
        css: ["/runtime/module/zlmobilesearch/zlmobilesearch.css?v=[import-ver]"],
        js: [],
    }

    #option = {
        view: undefined, //视图
        viewShow: undefined, //视图展示
        data: [],   // 数据
        titleName: "",  //显示标题
        onSearch: undefined, //搜索事件
    }

    #inputTimer = null; //输入框定时器
    #cacheSearchValue = {}; //缓存搜索关键词

    /**
     * 设置选项
     * @param {Object} value
     */
    set option(value) {
        super.option = value;
        this.#option = { ...this.#option, ...value };
        this.#Init();
    }

    /**
     * 设置数据
     * @param {Array} value
     */
    set data(value) {
        if (!this.#option.view) return;
        this.#option.data = value;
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

    get ResourceView() {
        return this.#option.view;
    }

    /**
     * 搜索事件
     * @param {string} value 搜索关键词
     */
    set onSearch(value) {
        this.#option.onSearch = value;
    }

    GetCurrentData() {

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
        const _this = this;
        this.innerHTML = ``;
        this.container = document.createElement('div');
        this.container.classList.add('zl-mobileselector-container');
        this.appendChild(this.container);

        let html = `
            <div class="weui-search-bar weui-search-bar_outlined">
                <form role="combobox" aria-haspopup="true" aria-expanded="false" aria-owns="searchResult" class="weui-search-bar__form">
                    <div aria-hidden="true" class="weui-search-bar__box">
                        <i class="weui-icon-search"></i>
                        <span class="weui-search-bar__words">${this.#option.prop.移动端搜索框_标题 ?? ""}</span>`;
        //有选项列时不显示输入框
        if (this.#option.prop.移动端搜索框_选项列) {
            html += `<div type="search" aria-controls="searchResult" class="weui-search-bar__input zl-mobile-search-input"></div>`;
        } else {
            html += `<input type="search" aria-controls="searchResult" class="weui-search-bar__input zl-mobile-search-input" placeholder="搜索" required="" />`;
        }
        html += `<div class="weui-search-bar__mask"></div>
                    <a href="javascript:" role="button" title="清除" class="weui-icon-clear zl-mobile-search-clear ${this.#option.view ? 'zl-mobile-search-clear-hide' : ''}" wah-hotarea="click"></a>
                </div>
            </form>
            ${this.#option.prop?.移动端搜索框_显示搜索按钮 === true ? '<a href="javascript:" role="button" class="weui-search-bar__search-btn weui-btn weui-btn_primary">搜索</a>' : ''}
        </div>`

        if (this.#option.prop.移动端搜索框_选项列) {
            html += `<div role="dialog" aria-modal="true" class="js_dialog zl-mobile-search-dialog" style="display: none;">
                        <div class="weui-mask zl-mobile-search-dialog-mask"></div>
                        <div class="weui-half-screen-dialog zl-mobile-search-dialog-content">
                            <div class="weui-half-screen-dialog__hd">
                                <div class="weui-half-screen-dialog__hd__side">
                                    <button class="weui-icon-btn zl-mobile-search-dialog-close">关闭<i class="weui-icon-close-thin"></i></button>
                                </div>
                                <div class="weui-half-screen-dialog__hd__main">
                                </div>
                            </div>
                            <div class="weui-half-screen-dialog__bd zl-mobile-search-dialog-content-bd"></div>
                        </div>
                    </div>
        `;
        }
        this.container.innerHTML = html;
        let $searchInput = $(this.container).find('.zl-mobile-search-input');
        let $searchClear = $(this.container).find('.zl-mobile-search-clear');
        let $searchBtn = $(this.container).find('.weui-search-bar__search-btn');

        //有选项列时点击搜索图标显示弹窗
        if (this.#option.prop.移动端搜索框_选项列) {
            const $dialog = $(this.container).find('.zl-mobile-search-dialog');
            const $dialogContent = $(this.container).find('.zl-mobile-search-dialog-content');
            const $dialogClose = $(this.container).find('.zl-mobile-search-dialog-close');
            const $dialogMask = $(this.container).find('.zl-mobile-search-dialog-mask');
            const $dialogContentBd = $(this.container).find('.zl-mobile-search-dialog-content-bd');

            $searchInput.click(function (e) {
                e.preventDefault();
                $dialog.fadeIn(200);
                $dialog.addClass('weui-half-screen-dialog_show');
                $dialog.attr('aria-modal', 'true');
                setTimeout(function () {
                    $('#dialogClose').trigger('focus');
                }, 500);
            });

            //关闭弹窗
            $dialogClose.on('click', function () {
                $dialogContent.removeClass('weui-half-screen-dialog_show');
                $(this).parents('.js_dialog').fadeOut(200);
                $dialog.attr('aria-modal', 'false');
                $('#showIOSDialog1').attr('tabindex', '-1').trigger('focus');
            });

            $dialogMask.on('click', function () {
                $dialogContent.removeClass('weui-half-screen-dialog_show');
                $(this).parents('.js_dialog').fadeOut(200);
                $dialog.attr('aria-modal', 'false');
                $('#showIOSDialog1').attr('tabindex', '-1').trigger('focus');
            });

            //初始化选项数据
            this.#RenderDialogData($dialogContentBd);
            if (this.#option.prop?.移动端搜索框_显示搜索按钮) {
                $searchBtn.click(function (e) {
                    e.preventDefault();
                    if (_this.#option.onSearch) {
                        _this.#option.onSearch(_this.#cacheSearchValue);
                    }
                });
            }
        } else {
            //无视图时点击搜索图标触发搜索事件
            if (this.#option.prop?.移动端搜索框_显示搜索按钮) {
                $searchBtn.click(function (e) {
                    e.preventDefault();
                    if (_this.#option.onSearch) {
                        _this.#option.onSearch($searchInput.val().trim());
                    }
                });
                $searchInput.on('input', function (e) {
                    if ($searchInput.val() === "") {
                        $searchClear.addClass('zl-mobile-search-clear-hide');
                    } else {
                        $searchClear.removeClass('zl-mobile-search-clear-hide');
                    }
                })
            } else {
                $searchInput.on('input', function (e) {
                    if (_this.#option.onSearch) {
                        clearTimeout(_this.#inputTimer);
                        _this.#inputTimer = setTimeout(() => {
                            _this.#option.onSearch(e.target.value.trim());
                        }, 500);
                    }
                    if ($searchInput.val() === "") {
                        $searchClear.addClass('zl-mobile-search-clear-hide');
                    } else {
                        $searchClear.removeClass('zl-mobile-search-clear-hide');
                    }
                })
            }
        }

        //点击清除按钮清空搜索框
        $searchClear.on('click', function () {
            if (_this.#option.prop.移动端搜索框_选项列) {
                $searchInput.html("");
                _this.#cacheSearchValue = {};
                //清空标签的值
                const $findMarks = $(_this.container).find(".Data");
                for (let mark of $findMarks) {
                    if (mark.multiple === true) {
                        mark.value = [];
                    } else {
                        mark.value = "";
                    }
                }
                if (_this.#option.onSearch) {
                    _this.#option.onSearch();
                }
            } else {
                $searchInput.val('');
                $searchInput.focus();
                if (_this.#option.onSearch) {
                    clearTimeout(_this.#inputTimer);
                    _this.#inputTimer = setTimeout(() => {
                        _this.#option.onSearch();
                    }, 500);
                }
            }
            let $searchClear = $(_this.container).find('.zl-mobile-search-clear');
            if ($searchInput.html() === "" || $searchInput.val() === "") {
                $searchClear.addClass('zl-mobile-search-clear-hide');
            } else {
                $searchClear.removeClass('zl-mobile-search-clear-hide');
            }
        });
    }


    /**
     * 渲染弹窗数据
     * @param {*} $container 弹窗内容容器
     */
    #RenderDialogData($container) {
        const arrSelect = (this.#option.prop.移动端搜索框_选项列 ?? "").split(',');
        arrSelect.forEach(oneSelect => {
            const findColumn = this.#option.view.view_columns.find(m => m.owner_resource_type_rel_id === oneSelect);
            if (findColumn) {
                let column_display_name = findColumn.column_display_name;
                if (findColumn.column_display_name_exp) {
                    column_display_name = Expression.ExecuteViewColumnExpression(this.#option.column.column_display_name_exp, this.#option.view, this.#option.column.owner_resource_type_rel_id);
                }
                const $group = $(`
                            <div class="weui-cells__group weui-cells__group_form">
                                ${arrSelect.length > 0 ? '<div class="weui-cells__title">' + column_display_name + '</div>' : ''}
                                <div class="weui-cells"></div>
                            </div>
                        `);
                const $groupContainer = $group.find('.weui-cells');
                this.#RenderSelect(findColumn, $groupContainer);
                $container.append($group);
            }
        })
        OptionBuffer.RequestOptionBuffer();//从缓存中添加选项数据
    }

    /**
     * 渲染选择框
     * @param {*} column 列对象
     * @param {*} $container 容器
     */
    #RenderSelect(column, $container) {
        const _this = this;
        $container.html(`
                <label for="js_input1" class="weui-cell weui-cell_active" id="js_cell">
                    <div class="weui-cell__bd weui-flex"></div>
                </label>`);
        const $markContainer = $container.find('.weui-cell__bd');
        new Marks({
            column: column,
            view: this.#option.view,
            data: {},
            component: this,
            allowSwitchDomain: this.AllowSwitchDomain,
            container: $markContainer[0],
            disabled: false,
            onChange: function (e) {
                _this.#AddSelectValueMark(e.target.text, column);
                if (_this.#option.onSearch && !_this.#option.prop.移动端搜索框_显示搜索按钮) {
                    _this.#option.onSearch(e.target.value, e.target.text, column);
                } else {
                    _this.#cacheSearchValue[column.owner_resource_type_rel_id] = {
                        value: e.target.value,
                        text: e.target.text,
                    };
                }
            }
        })
    }

    /**
     * 添加选择框值到搜索框
     * @param {*} value 
     */
    #AddSelectValueMark(text, column) {
        let $searchInput = $(this.container).find('.zl-mobile-search-input');
        let $findValueDom = $searchInput.find(`div[data-column="${column.owner_resource_type_rel_id}"]`);
        if (!text || text.length === 0) {
            $findValueDom.remove();
        } else {
            let html = "";
            if (Array.isArray(text)) {
                text.forEach(oneText => {
                    html += ` <div class="zl-mobile-search-value-item">
                                <span>${oneText}</span>
                                <i class="zl-iconfont zl-iconfont-delete"></i>
                            </div>`;
                })
            } else {
                html = `<div class="zl-mobile-search-value-item">
                            <span>${text}</span>
                            <i class="zl-iconfont zl-iconfont-delete"></i>
                        </div>`;
            }

            if ($findValueDom.length > 0) {
                $findValueDom.html(html);
            } else {
                $findValueDom = $(`<div data-column="${column.owner_resource_type_rel_id}" class="zl-mobile-search-value">${html}</div>`);
                $searchInput.append($findValueDom);
            }
        }
        let $searchClear = $(this.container).find('.zl-mobile-search-clear');
        if ($searchInput.html() === "") {
            $searchClear.addClass('zl-mobile-search-clear-hide');
        } else {
            $searchClear.removeClass('zl-mobile-search-clear-hide');
        }
    }


    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-mobilesearch', zlMobileSearch);
    }

}