//=====================================
//创 建 人：CQS
//创建时间：2025-11-13 16:59:37
//功能说明：增量折线图
//=====================================
import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlDataElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { HtmlRender } from "/runtime/utils/corehelper.js?v=[import-ver]";
import { Expression } from "/runtime/utils/expression.js?v=[import-ver]"
import { MsgNotify } from "/runtime/utils/msgnotify.js?v=[import-ver]"
export class zlIncrementchart extends zlDataElement {
    static links = {
        css: ["/runtime/module/zlincrementchart/zlincrementchart.css?v=[import-ver]"],
        js: ["/lib/eCharts-6.0.0/echarts.js?v=[import-ver]"],
    }

    constructor() {
        super();
        this.parameters = {
            view: undefined,    //视图明细
            viewShow: undefined,    //展现
            prop: {},
            data: [],   //数据
            showLegend: true,   //是否显示图例
        }
        this.cacheData = [];

        Object.defineProperty(this, 'option', {
            get() {
                return this.parameters;
            },
            set(value) {
                // 获取父类原型上的 option 属性描述符
                const parentDescriptor = Object.getOwnPropertyDescriptor(
                    Object.getPrototypeOf(Object.getPrototypeOf(this)),
                    'option'
                );

                // 调用父类的 setter
                if (parentDescriptor && parentDescriptor.set) {
                    parentDescriptor.set.call(this, value);
                }

                this.parameters = { ...this.parameters, ...value };
                this.Init();
                this.CacheData();

            }
        });

        // Object.defineProperty(this, 'data', {
        //     get() {
        //         return this.parameters.data;
        //     },
        //     set(value) {
        //         if (!this.parameters.view) {
        //             throw new Error("请先设置视图在设置数据");
        //         };
        //         if (!Array.isArray(value)) {
        //             throw new Error("数据必须是数组");
        //         };

        //         this.parameters.data = value;
        //         this.CacheData();
        //     }
        // });

        Object.defineProperty(this, 'View', {
            get() {
                return this.parameters.view;
            },
            set(value) {
                // 获取父类原型上的 option 属性描述符
                const parentDescriptor = Object.getOwnPropertyDescriptor(
                    Object.getPrototypeOf(Object.getPrototypeOf(this)),
                    'View'
                );

                // 调用父类的 setter
                if (parentDescriptor && parentDescriptor.set) {
                    parentDescriptor.set.call(this, value);
                }

                this.parameters.view = value;
                if (value && value.ViewShows) {
                    this.parameters.viewShow = value.ViewShows.find(m => m.isMasterShow === true);
                    if (this.parameters.viewShow) {
                        this.parameters.prop = this.parameters.viewShow.Prop;
                    } else {
                        if (value.ViewShows.length > 0) {
                            this.parameters.viewShow = value.ViewShows[0];
                            this.parameters.prop = this.parameters.viewShow.Prop;
                        } else {
                            this.innerHTML = '';
                            throw new Error("视图没有配置展现");
                        }
                    }
                } else {
                    this.innerHTML = '';
                    return;
                }
                this.Init();
            }
        });

        /**
         * 获取当前选择行数据
         * @returns {object} 选择的数据
        */
        this.GetCurrentData = () => {

        }

        /**
         * 获取资源编辑权限
         * @returns {boolean} 返回当前权限状态
         * @description 获取当前对象的权限状态值
         */
        this.GetPowerState = () => {
            return this.parameters.view.authority_type;
        }

        /**
         * 缓存数据
         */
        this.CacheData = () => {
            //先对数据按时间排序
            this.parameters.data.sort((a, b) => new Date(a[this.parameters.prop.增量折线图_X轴]) - new Date(b[this.parameters.prop.增量折线图_X轴]));
            this.parameters.data.forEach(oneData => {
                //避免重复数据
                const findData = this.cacheData.find(m => m[this.parameters.prop.增量折线图_X轴] === oneData[this.parameters.prop.增量折线图_X轴]);
                if (!findData) {
                    //时间比最后一个时间小的，不缓存
                    const lastData = this.cacheData[this.cacheData.length - 1];
                    if (lastData) {
                        if (new Date(oneData[this.parameters.prop.增量折线图_X轴]) > new Date(lastData[this.parameters.prop.增量折线图_X轴])) {
                            this.cacheData.push(oneData);
                        }
                    } else {
                        this.cacheData.push(oneData);
                    }
                }
            });
            if (this.cacheData.length > this.parameters.prop.增量折线图_显示点数) {
                this.cacheData.shift();
            }
            for (let chart in this.chartObj) {
                this.chartObj[chart].data = this.cacheData;
            }
        }

        /**
         * 初始化组件
         */
        this.Init = () => {
            this.innerHTML = '';
            this.cacheData = [];
            this.chartObj = {};

            //展现名称
            if (this.parameters.viewShow.ViewShowName) {
                const viewNameContainer = document.createElement('div');
                viewNameContainer.classList.add('zl-incrementchart-name-container');

                const viewName = document.createElement('span');
                viewName.classList.add('zl-incrementchart-name-text');
                viewNameContainer.appendChild(viewName);
                viewName.textContent = this.parameters.viewShow.ViewShowName;

                //讨论按钮
                if (window?.HrsEnv?.Release !== true) {
                    const headerBtn = $(`<div class="header-tools-message-btn" title="讨论">
                        <svg t="1741593091273" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="10613" width="22" height="22">
                            <path d="M832 128H192c-70.656 0-128 57.344-128 128v384c0 70.656 57.344 128 128 128h127.808v65.408c0 24 13.44 45.568 34.944 56.192 8.896 4.288 18.368 6.464 27.776 6.464 13.504 0 26.88-4.416 38.08-12.992L570.048 768H832c70.656 0 128-57.344 128-128V256c0-70.656-57.344-128-128-128z m64 512c0 35.392-28.608 64-64 64l-272.576-0.064c-7.04 0-13.888 2.304-19.456 6.592L383.744 833.472v-97.536c0-17.664-14.336-31.936-31.936-31.936H192c-35.392 0-64-28.608-64-64V256c0-35.392 28.608-64 64-64h640c35.392 0 64 28.608 64 64v384zM320 384c-35.392 0-64 28.608-64 64 0 35.392 28.608 64 64 64 35.392 0 64-28.608 64-64 0-35.392-28.608-64-64-64z m192 0c-35.392 0-64 28.608-64 64 0 35.392 28.608 64 64 64 35.392 0 64-28.608 64-64 0-35.392-28.608-64-64-64z m192 0c-35.392 0-64 28.608-64 64 0 35.392 28.608 64 64 64 35.392 0 64-28.608 64-64 0-35.392-28.608-64-64-64z" fill="currentColor" p-id="10614"></path>
                        </svg>
                    </div>`);
                    headerBtn.click(() => {
                        const zldiscuss = document.querySelector('#zldiscuss');
                        if (zldiscuss) {
                            const id = this.parameters.view.view_id;
                            const resId = this.parameters.view.view_type_id;
                            const viewId = this.parameters.view.view_id;
                            zldiscuss.LoadDiscuss(id, null, { sign: 1, resId, viewId });
                            zldiscuss.Show = true;
                        }
                    })
                    viewNameContainer.appendChild(headerBtn[0]);
                }
                this.appendChild(viewNameContainer);
            }

            //#region uds
            const usdContainer = document.createElement('div');
            usdContainer.classList.add('zl-incrementchart-uds-container');

            const usdName = document.createElement('div');
            usdName.classList.add('zl-incrementchart-uds-text');
            usdName.textContent = "统一数据源";
            usdContainer.appendChild(usdName);

            const udsSelect = document.createElement('div');
            udsSelect.classList.add('zl-incrementchart-uds-select');
            usdContainer.appendChild(udsSelect);
            this.InitUdsSelect(udsSelect);

            this.appendChild(usdContainer);
            //#endregion

            //图表容器
            this.chartContainer = document.createElement('div');
            this.chartContainer.classList.add('zl-incrementchart-chart-container');
            this.appendChild(this.chartContainer);
        }

        /**
         * 初始化统一数据源选择框
         * @param {*} udsSelect 统一数据源选择框元素
         * @returns 
         */
        this.InitUdsSelect = (udsSelect) => {
            const _this = this;
            let result = hrsGet("/api/Monitor/GetDsListByAppID", '');
            if (result.Success == false) {
                zlHint.ShowError("获取统一数据源列表失败", '/api/Monitor/GetDsListByAppID', '', new Error(result.Msg));
                return;
            } else {
                this.udsData = result.Data;
            };
            const selectItems = [];
            this.udsData.forEach(uds => {
                const oneItem = {
                    text: uds.Name,
                    disabled: uds?.Description.indexOf("[dotnet-monitor]") === -1,
                }
                selectItems.push(oneItem);
            });
            //按名称排序
            selectItems.sort((a, b) => {
                return a.text.localeCompare(b.text);
            })
            //将disabled为false的排在前面
            selectItems.sort((a, b) => {
                return a.disabled - b.disabled;
            })
            $(udsSelect).dxTagBox({
                items: selectItems,
                displayExpr: 'text',
                valueExpr: "text",
                searchEnabled: true,//允许搜索
                showClearButton: true,//显示清除按钮
                showSelectionControls: true,//允许多选
                applyValueMode: 'useButtons',//显示底部按钮
                onValueChanged: function (e) {
                    _this.CreateChartsByUsd(e.value);
                }
            }).dxTagBox('instance');
        }

        this.showUdsList = [];
        this.chartObj = {};
        /**
         * 根据统一数据源创建图表
         * @param {*} udsList 统一数据源列表
         */
        this.CreateChartsByUsd = (udsList) => {
            const _this = this;
            //如果勾选了新的uds则在界面中新增图表，如果删除了uds，则删除对应的图表
            const addUsdList = [];
            const delUsdList = [];

            udsList.forEach(uds => {
                if (this.showUdsList.indexOf(uds) < 0) {
                    addUsdList.push(uds);
                    this.showUdsList.push(uds);
                }
            });
            this.showUdsList.forEach(uds => {
                if (udsList.indexOf(uds) < 0) {
                    delUsdList.push(uds);
                }
            })

            if (this.showUdsList.length > 0) {
                this.GetData();
                //启动定时器
                this.timer = setInterval(() => {
                    this.GetData();
                }, 10000);
            } else {
                //如果删除了所有的uds，则清除定时器
                clearInterval(this.timer);
            }

            this.chartContainer.classList.add(`zl-incrementchart-chart-list-${udsList.length}`);
            //删除图表
            delUsdList.forEach(uds => {
                const chartContainer = this.chartContainer.querySelector(`.zl-incrementchart-chart[data-uds="${uds}"]`);
                chartContainer?.remove();
                this.chartObj[uds].Destroy();
                this.chartObj[uds] = null;
                delete this.chartObj[uds];
                this.showUdsList = this.showUdsList.filter(item => item !== uds);
            })
            //新增图表
            addUsdList.forEach(uds => {
                const chartContainer = document.createElement('div');
                chartContainer.classList.add('zl-incrementchart-chart');
                chartContainer.setAttribute('data-uds', uds);
                this.chartContainer.appendChild(chartContainer);

                const topContainer = document.createElement('div');
                topContainer.classList.add('zl-incrementchart-chart-top');
                chartContainer.appendChild(topContainer);

                const nameContainer = document.createElement('div');
                nameContainer.classList.add('zl-incrementchart-chart-name');
                nameContainer.innerHTML = uds;
                topContainer.appendChild(nameContainer);

                const btnShowInfo = document.createElement('button');
                btnShowInfo.classList.add('zl-incrementchart-btn-show-info');
                btnShowInfo.innerHTML = '<svg t="1762327880761" class="icon" viewBox="0 0 1518 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2982" width="20" height="20"><path d="M758.518519 104.296296c284.444444 0 530.962963 165.925926 644.740741 407.703704L1517.037037 512C1393.777778 213.333333 1099.851852 0 758.518519 0 417.185185 0 123.259259 213.333333 0 512l113.777778 0C227.555556 270.222222 474.074074 104.296296 758.518519 104.296296L758.518519 104.296296zM758.518519 104.296296M758.518519 919.703704c-284.444444 0-530.962963-165.925926-644.740741-407.703704L0 512c123.259259 298.666667 417.185185 512 758.518519 512 341.333333 0 635.259259-213.333333 758.518519-512l-113.777778 0C1289.481481 753.777778 1042.962963 919.703704 758.518519 919.703704L758.518519 919.703704zM758.518519 919.703704M758.518519 512m-274.962963 0a5.8 5.8 0 1 0 549.925926 0 5.8 5.8 0 1 0-549.925926 0Z" fill="currentColor" p-id="2983"></path></svg>';
                topContainer.appendChild(btnShowInfo);

                btnShowInfo.addEventListener("click", () => {
                    layer.open({
                        type: 1,
                        moveOut: true,
                        shadeClose: true,
                        title: uds,
                        shade: 0.3,
                        area: ['90%', '90%'],
                        content: '<div class="zl-incrementchart-show-info"></div>',
                        success: function (layerObj, index) {
                            const $showInfo = layerObj.find(".zl-incrementchart-show-info");
                            $showInfo[0].innerHTML = "";
                            _this.openIncrementChartInfo = new IncrementChartInfo();
                            _this.openIncrementChartInfo.option = {
                                target: $showInfo[0],
                                view: _this.parameters.view,
                                viewShow: _this.parameters.viewShow,    //展现
                                prop: _this.parameters.prop,
                                data: _this.cacheData,
                                showLegend: true,   //是否显示图例
                            }
                        },
                        yes: function (index) {

                        },
                        end: function () {
                            _this.openIncrementChartInfo.Destroy();
                            _this.openIncrementChartInfo = null;
                        }
                    });
                })

                const chartContent = document.createElement('div');
                chartContent.classList.add('zl-incrementchart-chart-content');
                chartContainer.appendChild(chartContent);

                const incrementChartInfo = new IncrementChartInfo();
                incrementChartInfo.option = {
                    target: chartContent,
                    view: this.parameters.view,
                    viewShow: this.parameters.viewShow,    //展现
                    prop: this.parameters.prop,
                    data: this.cacheData,
                    showLegend: false,   //是否显示图例
                }
                this.chartObj[uds] = incrementChartInfo;
            })
        }

        /**
         * 获取数据
         */
        this.GetData = () => {
            const dataIn = {
                "resTypeId": "b39c2045-cf65-4519-ae7a-0ba3c7f37151",
                "viewId": "6e6b6af1-e8f6-408c-bd1e-1f33c84a1f08",
                "row": 0,
                "source": "资源类型",
                "matching": []
            }
            let result = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify(dataIn), '');
            if (result.Success == false) {
                zlHint.ShowError("获取资源数据失败", '/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify(dataIn), new Error(result.Msg));
                return;
            };
            this.parameters.data = result.Data;
            this.CacheData();
        };
    }

    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-incrementchart', zlIncrementchart);
    }
}

class IncrementChartInfo {
    constructor() {
        this.parameters = {
            target: undefined,    //目标元素
            view: undefined,    //视图明细
            viewShow: undefined,    //展现
            prop: {},
            data: [],   //数据
            showLegend: true,   //是否显示图例
        }

        Object.defineProperty(this, 'option', {
            get() {
                return this.parameters;
            },
            set(value) {
                this.parameters = { ...this.parameters, ...value };
                this.InitChart();
            }
        });

        Object.defineProperty(this, 'data', {
            get() {
                return this.parameters.data;
            },
            set(value) {
                if (!this.parameters.view) {
                    throw new Error("请先设置视图在设置数据");
                };
                if (!Array.isArray(value)) {
                    throw new Error("数据必须是数组");
                };
                this.parameters.data = value;
                this.GetSeriesData();
            }
        });

        this.Destroy = () => {
            this.chart.clear();
            this.chart?.dispose();
        }

        /**
         * 初始化图表
         */
        this.InitChart = () => {
            const _this = this;
            if (!this.chart) {
                this.chart = echarts.init(this.parameters.target);
                //echarts随浏览器大小改变而改变
                // new ResizeObserver(() => {
                //     _this.chart.resize();
                //     _this.chart.setOption({
                //         legend: {
                //             left: _this.parameters.target.clientWidth - 180,
                //         },
                //     });
                // }).observe(this.parameters.target);
            } else {
                this.chart.clear();
            }

            const yPara = (this.parameters.prop.增量折线图_Y轴 ?? "").split(",");
            const yAxis = [{//默认添加一个Y轴，用来显示分割线
                type: 'value',
                // boundaryGap: [0, '100%'],
                splitLine: {
                    show: true,
                    lineStyle: {
                        color: this.GetColor("var(--DisabledLines)"),
                        color_var: "var(--DisabledLines)",
                    }
                },
                axisTick: {
                    show: false
                },
                axisLabel: {
                    show: false
                },
                axisLine: {
                    show: true,
                    lineStyle: {
                        color: this.GetColor("var(--DisabledLines)"),
                        color_var: "var(--DisabledLines)",
                    }
                },
                interval: 1,
                max: 10,
                min: 0,
                position: 'left',
            }];
            const series = [];
            for (let i = 0; i < yPara.length; i++) {
                const findColumn = this.parameters.view.view_columns.find(m => m.owner_resource_type_rel_id === yPara[i]);
                if (findColumn) {
                    let column_display_name = findColumn.column_display_name;
                    if (findColumn.column_display_name_exp) {
                        column_display_name = Expression.ExecuteViewColumnExpression(findColumn.column_display_name_exp, this.parameters.view, findColumn.owner_resource_type_rel_id);
                    }
                    //组装Y轴，Y轴的数量和series的数量相同
                    yAxis.push({
                        itemName: column_display_name,
                        type: 'value',
                        splitLine: {
                            show: false,
                            lineStyle: {
                                color: this.GetColor("var(--DisabledLines)"),
                                color_var: "var(--DisabledLines)",
                            }
                        },
                        axisTick: {
                            show: false
                        },
                        axisLabel: {
                            show: false
                        },
                        axisLine: {
                            show: i === 0 ? true : false,
                            lineStyle: {
                                color: this.GetColor("var(--DisabledLines)"),
                                color_var: "var(--DisabledLines)",
                            }
                        },
                        position: 'right',
                    })

                    //组装series
                    series.push({
                        name: column_display_name,
                        type: 'line',
                        yAxisIndex: i + 1,//因为默认添加了一个用于显示分割线的Y轴，所以这里的索引要加1
                        showSymbol: false,  //不显示数据点
                        data: [],
                        lineStyle: {
                            width: 1
                        }
                    })
                }
            };
            this.GetSeriesData(series);//获取series数据
            const option = {
                animation: false,
                grid: {
                    left: 10,
                    right: this.parameters.showLegend ? 200 : 10,
                    top: 0,
                    bottom: 0,
                },
                legend: {
                    show: this.parameters.showLegend,
                    left: this.parameters.target.clientWidth - 180,
                    top: "middle",
                    type: 'scroll',
                    orient: 'vertical',
                    textStyle: {
                        color: this.GetColor("var(--BodyText)"),
                        color_var: 'var(--BodyText)',
                    },
                },
                tooltip: {
                    show: true,
                    trigger: 'axis',
                    backgroundColor: 'var(--PageBackground)',
                    formatter: function (params) {
                        let html = ``;
                        params.forEach(param => {
                            html += `<div style="display: flex; align-items: center;justify-content: space-between;background-color: var(--PageBackground);color: var(--BodyText);">
                            <div>${param.marker}${param.seriesName}</div>&nbsp;&nbsp;
                            <div>${param.value[1]}${param.value[2] ?? ""}</div>
                        </div>`
                        });
                        return html;
                    }
                },
                xAxis: {
                    type: 'category',
                    data: this.parameters.data.map(m => m[this.parameters.prop.增量折线图_X轴]),
                    axisLabel: {
                        show: true,
                        color: this.GetColor("var(--BodyText)"),
                        color_var: 'var(--BodyText)',
                        formatter: function (value) {
                            //只显示时分秒，且每个字段都补0
                            const date = new Date(value);
                            return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}:${date.getSeconds().toString().padStart(2, '0')}`
                        }
                    },
                    splitLine: {
                        show: true
                    },
                    axisLine: {
                        show: false //不显示坐标轴线
                    },
                    boundaryGap: false,
                    axisTick: {
                        show: false
                    },
                },
                yAxis: yAxis,
                series: series
            };
            this.chart.setOption(option);
        }

        /**
         * 获取series数据
         */
        this.GetSeriesData = (series) => {
            let hasPara = true;
            if (!series) {
                hasPara = false;
                series = this.chart.getOption().series;
            }
            const yPara = (this.parameters.prop.增量折线图_Y轴 ?? "").split(",");
            for (let i = 0; i < yPara.length; i++) {//循环指标
                const findColumn = this.parameters.view.view_columns.find(m => m.owner_resource_type_rel_id === yPara[i]);
                if (findColumn) {
                    let column_display_name = findColumn.column_display_name;
                    if (findColumn.column_display_name_exp) {
                        column_display_name = Expression.ExecuteViewColumnExpression(findColumn.column_display_name_exp, this.parameters.view, findColumn.owner_resource_type_rel_id);
                    }
                    const findSeries = series.find(m => m.name === column_display_name);
                    if (findSeries) {
                        const oneSeriesData = [];
                        this.parameters.data.forEach(oneData => {
                            const xValue = oneData[this.parameters.prop.增量折线图_X轴];
                            const yValue = oneData[findColumn.owner_resource_type_rel_id];
                            const unit = oneData[this.parameters.prop.增量折线图_单位] ?? "";
                            oneSeriesData.push([xValue, yValue, unit]); //[x轴坐标，y轴数值，单位]
                        });
                        findSeries.data = oneSeriesData;
                    }
                }
            };
            if (!hasPara) {
                this.chart.setOption({
                    series: series,
                    xAxis: {
                        data: this.parameters.data.map(m => m[this.parameters.prop.增量折线图_X轴])
                    },
                });
            }
        }

        /**
         * 修改主题
         */
        this.ChangeTheme = () => {
            const option = this.chart.getOption();
            this.ChangeColor(option);
            this.chart.setOption(option);
        }

        this.ChangeColor = (option) => {
            for (let key in option) {
                if (typeof option[key] === "string" && key === "color_var") {
                    option["color"] = this.GetColor(option["color_var"]);
                } else if (typeof option[key] === "object") {
                    this.ChangeColor(option[key]);
                }
            }
        }

        /**
         * 解析主题中的色点
         * @param {*} colorValue 
         * @returns 
         */
        this.GetColor = (colorValue) => {
            if (colorValue.startsWith("var(")) {
                let varName = colorValue.substring(4, colorValue.length - 1);
                return getComputedStyle(document.body).getPropertyValue(varName);
            }
            else {
                return colorValue;
            }
        }

        //注册主题改变消息
        MsgNotify.MsgIns.RegSubscribe({
            msgPath: "theme",
            subKey: uuid(),
            callback: (msg) => {
                _this.ChangeTheme();
            },
        });
    }
}