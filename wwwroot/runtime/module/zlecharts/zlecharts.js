//=====================================
//创 建 人：CQS
//创建时间：2025-08-21 11:54:11
//功能说明：根据echarts实现的统计图
//=====================================
import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlDataElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { HtmlRender } from "/runtime/utils/corehelper.js?v=[import-ver]";
import { Quality } from "/runtime/module/zlecharts/quality.js?v=[import-ver]";
import { Pie } from "/runtime/module/zlecharts/pie.js?v=[import-ver]";
import { Bar } from "/runtime/module/zlecharts/bar.js?v=[import-ver]";
import { Line } from "/runtime/module/zlecharts/line.js?v=[import-ver]";
import { Scatter } from "/runtime/module/zlecharts/scatter.js?v=[import-ver]";
import { Marks } from "/runtime/utils/marks.js?v=[import-ver]";
import { MsgNotify } from "/runtime/utils/msgnotify.js?v=[import-ver]"
import { OperationExec } from "/runtime/operation/operation.js?v=[import-ver]"

export class zlEcharts extends zlDataElement {

    constructor() {
        super();
    }

    static links = {
        css: ["/runtime/module/zlecharts/zlecharts.css?v=[import-ver]"],
        js: ["/lib/eCharts-6.0.0/echarts.js"],
    }

    #option = {
        view: undefined,    //视图明细
        viewShow: undefined,    //展现
        prop: {},
        data: [],   //数据
        showName: true
    }
    #currData;
    #currColumnData;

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
        this.#ExpressionValue();
        this.#Init();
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
            this.#ExpressionValue();
        }
        finally {
            this._htmlRenderPromise.End();
        }
        this.#InitChart();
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
        return this.#currData;
    }

    GetCurrentColumn() {
        return this.#currColumnData;
    }

    /**
     * 获取资源编辑权限
     * @returns {boolean} 返回当前权限状态
     * @description 获取当前对象的权限状态值
     */
    GetPowerState() {
        return this.#option.view.authority_type;
    }

    /**
     * 因为此部件不会创建标签，但是又需要执行默认值等表达式
     * @returns 
     */
    #ExpressionValue() {
        if (!this.#option.data) return
        this.#option.data.forEach(oneData => {
            const markClass = new Marks({
                view: this.#option.view,
                data: oneData,
                component: this,
                allowSwitchDomain: this.AllowSwitchDomain,
            })
        });

    }

    #Init() {
        this.innerHTML = '';
        this.container = document.createElement('div');
        this.container.classList.add('zl-echarts-container');

        //展现名称
        if (this.#option.showName && !this.#option.prop.隐藏展现名称 && this.#option.viewShow.ViewShowName) {
            const nameContainer = document.createElement('div');
            nameContainer.classList.add('zl-echarts-name');
            nameContainer.innerHTML = this.#option.viewShow.ViewShowName;
            this.container.append(nameContainer);
        }

        //图形部分
        this.chartContainer = document.createElement('div');
        this.chartContainer.classList.add('zl-echarts-chart');
        this.container.append(this.chartContainer);

        this.appendChild(this.container);
        this.#InitChart();

    }

    /**
     * 初始化图表
     */
    #InitChart() {
        const _this = this;
        if (this.chart) {
            this.chart.clear();
            this.chart = null;
        }
        if (this.#option.data.length === 0) return;

        //对数据排序
        this.SortDataByView(this.#option.data, this.#option.view);

        if (!this.chart) {
            this.chart = echarts.init(this.chartContainer);
            this.#option.chartObj = this.chart;
            this.#option.parentComponent = this;
            //echarts随浏览器大小改变而改变
            new ResizeObserver(() => {
                if (this.chart) this.chart.resize();
            }).observe(this.container);
        }
        if (this.#option.prop.图形类型 === "标准差分布图") {
            const quality = new Quality(this.#option);
        }
        if (this.#option.prop.图形类型 === "饼图") {
            const pie = new Pie(this.#option);
        }
        if (this.#option.prop.图形类型 === "柱状图") {
            const bar = new Bar(this.#option);
        }
        if (this.#option.prop.图形类型 === "折线图") {
            const line = new Line(this.#option);
        }
        if (this.#option.prop.图形类型 === "散点图") {
            const scatter = new Scatter(this.#option);
        }

        //点击时出发单元格自定义事件
        if (this.#option.view.Opers && this.#option.view.Opers.length > 0) {
            this.chart.off('click').on('click', function (params) {
                _this.#currData = params.data.rowData;
                _this.#currColumnData = {
                    value: params.data.value,
                    owner_resource_type_rel_id: params.data.owner_resource_type_rel_id,
                }
                _this.#option.view.Opers.forEach(oper => {
                    if (oper.IsLinkOper === true && oper.OperViewColumnId) {
                        const findColumn = _this.#option.view.view_columns.find(m => m.column_id === oper.OperViewColumnId);
                        if (findColumn) {
                            if (findColumn.owner_resource_type_rel_id === params.data.owner_resource_type_rel_id) {
                                OperationExec.Call(oper, _this.ownerContextObj ?? _this);
                            }
                        }
                    }
                })
            });
        }

        this.#ChangeTheme();//应用主题颜色

        //注册主题改变消息
        MsgNotify.MsgIns.RegSubscribe({
            msgPath: "theme",
            subKey: uuid(),
            callback: (msg) => {
                _this.#ChangeTheme();
            },
        });

    }

    /**
     * 修改主题
     */
    #ChangeTheme() {
        const option = this.chart.getOption();
        this.#ChangeColor(option);
        this.chart.setOption(option);
    }

    #ChangeColor(option) {
        for (let key in option) {
            if (typeof option[key] === "string" && key === "color_var") {
                option["color"] = this.#GetColor(option["color_var"]);
            } else if (typeof option[key] === "object") {
                this.#ChangeColor(option[key]);
            }
        }
    }

    /**
     * 解析主题中的色点
     * @param {*} colorValue 
     * @returns 
     */
    #GetColor(colorValue) {
        if (colorValue.startsWith("var(")) {
            let varName = colorValue.substring(4, colorValue.length - 1);
            return getComputedStyle(document.body).getPropertyValue(varName);
        }
        else {
            return colorValue;
        }
    }

    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-echarts', zlEcharts);
    }
}

//zlHtmlElement.zlCustomRegister('zl-echarts',
//    zlEcharts
//)