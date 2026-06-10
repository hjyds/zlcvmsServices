//=====================================
//修 改 人：
//修改时间：2025-08-22 15:38:56
//修改说明：质控图
//=====================================
import { Expression } from "/runtime/utils/expression.js?v=[import-ver]"
import { OperationExec } from "/runtime/operation/operation.js?v=[import-ver]"
import { Marks } from "/runtime/utils/marks.js?v=[import-ver]";

class Quality {
    constructor(option) {
        this.#option = option;
        this.#Init();

    }

    #option = {}

    #Init() {
        const _this = this;

        //必要属性校验
        if (!this.#option.prop.X轴) {
            throw new Error("标准差分布图必须在展现上设置【X轴】属性");
        }
        if (!this.#option.prop.统计度量) {
            throw new Error("标准差分布图必须在展现上设置【统计度量】属性");
        }

        const option = {
            tooltip: {
                show: true,
                trigger: 'item',
                formatter: function (params) {
                    if (_this.#option.prop.鼠标浮动提示) {
                        let formatterValue = OperationExec.Expression(_this.#option.prop.鼠标浮动提示, _this.#option.parentComponent, params.data.rowData);
                        formatterValue = formatterValue.replaceAll("{a}", params.seriesName).replaceAll("{b}", params.name).replaceAll("{c}", params.data.realValue);
                        return formatterValue;
                    } else {
                        return `${params.seriesName}<br/>${params.name}&nbsp;&nbsp;&nbsp;&nbsp;${params.data.realValue}`
                    }
                }
            },
            toolbox: {
                feature: {
                    saveAsImage: {},
                    myFullScreen: {
                        show: true,
                        title: '全屏显示',
                        icon: 'path://M919.920093 725.414549q3.014188 26.122962 7.033105 58.776664t7.53547 66.814498 7.53547 67.819227 7.033105 60.786122q6.028376 47.222277-41.193901 44.208089-25.118232-2.009459-56.767205-5.526011t-64.805039-7.53547-65.809769-8.037834-59.781393-7.033105q-29.137149-3.014188-37.174984-16.578033t9.042564-30.644243q11.052022-10.047293 27.127691-27.630056t27.127691-28.634785q11.052022-12.056752 7.033105-22.104044t-16.075669-23.108774q-28.13242-27.127691-51.241194-49.231735t-51.241194-51.241194q-6.028376-6.028376-12.056752-13.061481t-9.042564-15.573304-1.004729-18.085127 13.061481-20.59695q6.028376-6.028376 10.047293-10.549658t8.037834-8.037834 8.540199-8.037834 11.554387-12.559116q20.094586-20.094586 37.174984-17.080398t37.174984 23.108774 41.193901 40.691536 47.222277 46.719912q19.089857 18.085127 32.653702 25.118232t26.625326-6.028376q9.042564-9.042564 22.606409-21.60168t23.611138-22.606409q17.080398-17.080398 30.644243-13.061481t16.578033 30.141879zM43.79615 383.80659q-3.014188-26.122962-7.033105-58.776664t-7.53547-66.814498-7.53547-67.819227-7.033105-60.786122q-3.014188-26.122962 6.53074-36.170255t33.658431-8.037834q25.118232 2.009459 56.767205 5.526011t64.805039 7.53547 65.809769 8.037834 59.781393 7.033105q30.141879 3.014188 37.677348 16.578033t-9.544928 30.644243q-10.047293 10.047293-24.615868 26.122962t-25.620597 27.127691q-12.056752 12.056752-8.037834 22.104044t17.080398 23.108774q13.061481 14.06621 24.615868 24.615868t22.606409 21.099315 23.108774 22.606409l25.118232 25.118232q6.028376 6.028376 11.554387 14.06621t8.037834 17.080398-0.502365 19.089857-13.061481 20.094586l-11.052022 11.052022q-4.018917 4.018917-7.53547 8.037834t-8.540199 8.037834l-11.052022 12.056752q-20.094586 20.094586-34.663161 15.070939t-34.663161-25.118232-38.179713-37.677348-44.208089-43.705724q-18.085127-18.085127-32.151337-25.118232t-27.127691 6.028376q-9.042564 10.047293-25.118232 24.615868t-26.122962 24.615868q-17.080398 17.080398-30.141879 13.061481t-16.075669-30.141879zM905.853883 84.397261q26.122962-3.014188 36.170255 6.53074t8.037834 34.663161-5.526011 56.767205-7.53547 64.805039-8.037834 65.809769-7.033105 59.781393q-3.014188 29.137149-16.578033 37.174984t-30.644243-10.047293q-10.047293-10.047293-26.122962-24.615868t-27.127691-25.620597q-12.056752-11.052022-22.104044-7.53547t-23.108774 16.578033q-27.127691 27.127691-47.724641 49.231735t-48.729371 50.236465q-6.028376 6.028376-14.06621 11.554387t-17.080398 8.037834-19.089857-0.502365-20.094586-14.06621q-6.028376-6.028376-10.549658-10.047293t-8.540199-8.037834-8.540199-8.037834-11.554387-12.056752q-20.094586-20.094586-16.075669-35.165525t25.118232-35.165525l38.179713-40.189172q19.089857-20.094586 45.212818-46.217547 19.089857-18.085127 26.122962-32.151337t-7.033105-26.122962q-9.042564-9.042564-23.108774-24.615868t-24.113503-25.620597q-17.080398-17.080398-13.061481-30.141879t30.141879-16.075669 58.776664-7.033105 67.316863-7.53547 67.819227-7.53547 60.283758-7.033105zM350.238584 640.012559q6.028376 6.028376 10.549658 10.047293t8.540199 8.037834l8.037834 9.042564 12.056752 11.052022q20.094586 20.094586 17.582763 36.672619t-23.611138 37.677348q-19.089857 19.089857-40.189172 40.691536t-47.222277 47.724641q-18.085127 18.085127-22.606409 29.639514t8.540199 24.615868q10.047293 9.042564 22.606409 22.606409t22.606409 23.611138q17.080398 17.080398 12.559116 30.141879t-30.644243 16.075669-58.274299 7.033105-66.814498 8.037834-68.321592 8.037834-60.786122 7.033105q-25.118232 2.009459-35.66789-7.53547t-8.540199-33.658431q2.009459-25.118232 5.526011-56.767205t7.53547-64.805039 8.037834-65.809769 7.033105-59.781393q3.014188-30.141879 16.578033-37.677348t30.644243 9.544928q10.047293 10.047293 27.630056 26.122962t28.634785 27.127691q12.056752 12.056752 20.094586 10.549658t20.094586-14.568575q13.061481-13.061481 25.118232-25.620597t24.113503-24.615868 24.615868-25.118232 26.625326-27.127691q6.028376-6.028376 13.061481-12.056752t15.573304-9.042564 18.085127-0.502365 20.59695 13.563845z',
                        onclick: function () {
                            var imgUrl = _this.#option.chartObj.getDataURL({
                                type: 'png', // 可以是 'png', 'jpeg' 等格式
                                excludeComponents: ['toolbox'],//忽略工具栏
                                backgroundColor: _this.#GetColor("var(--PageBackground)") // 背景色
                            });
                            _this.#ShowImage(imgUrl);
                        }
                    }
                }
            },
            legend: this.#GetLegend(),
            xAxis: this.#GetXAxis(),
            yAxis: this.#GetYAxis(),
            series: this.#GetAllSeries(),
        }
        this.#option.chartObj.setOption(option);
    }

    /**
     * 获取图例
     * @returns {object} 图例对象
     */
    #GetLegend() {
        let showLegend = false;
        if (this.#option.prop.图例说明位置 != "不显示") {
            showLegend = true;
        }
        const legend = {
            show: showLegend,
            textStyle: {
                color: "var(--BodyText)",
                color_var: "var(--BodyText)"
            }
        }
        if (this.#option.prop.图例说明位置 == "上") {
            legend.top = "top";
            legend.left = "center";
        } else if (this.#option.prop.图例说明位置 == "下") {
            legend.bottom = "bottom";
            legend.left = "center";
        } else if (this.#option.prop.图例说明位置 == "左") {
            legend.left = "left";
            legend.top = "center";
        } else if (this.#option.prop.图例说明位置 == "右") {
            legend.right = "right";
            legend.top = "center";
        }

        return legend;
    }

    /**
    * 获取X轴
    * @returns {object} X轴对象
    */
    #GetXAxis() {
        const oneXAxis = {
            type: 'category',
            axisLine: {
                show: false
            },
            axisLabel: {
                show: false,
                color: "var(--BodyText)",
                color_var: "var(--BodyText)"
            },
            splitLine: {    //分割线
                show: false
            },
            axisTick: {    //刻度线
                show: false
            },
            data: this.#GetXData(),
        }
        const xAxis = [oneXAxis]
        return xAxis;
    }

    /**
    * 获取X轴数据
    */
    #GetXData() {
        const xData = [];
        this.#option.data.forEach(oneData => {
            xData.push(this.#GetShowText(this.#option.prop.X轴, oneData));
        });
        return xData;
    }

    /**
     * 获取Y轴
     * @returns {object} Y轴对象
     */
    #GetYAxis() {
        const _this = this;
        //判断显示几倍标准差
        let showSDCount = 1;
        if (this.#option.prop.标准差显示) {
            showSDCount = parseInt(this.#option.prop.标准差显示.replace("±", "")) + 1;
        }

        const yAxis = [];
        const oneYAxis = {
            type: 'value',
            name: "",
            axisLine: { //坐标轴线
                show: false
            },
            splitLine: {    //分割线
                show: true,
                showMinLine: false,
                showMaxLine: false,
                lineStyle: {
                    color: "var(--DisabledLines)",
                    color_var: "var(--DisabledLines)"
                }
            },
            axisTick: {    //刻度线
                show: false
            },
            axisLabel: {    //刻度标签
                interval: 0, //显示所有刻度标签，如果不指定该属性，当图片被挤压时，有些标签会隐藏
                overflow: "breakAll",//换行
                formatter: function (value, index) {
                    if (value === 0) {
                        return _this.#option.prop.Y轴名称;
                    }
                    return "";
                },
                color: "var(--BodyText)",
                color_var: "var(--BodyText)"
            },
            max: showSDCount,
            min: showSDCount * -1,
            minInterval: 1,

        }


        //第二根Y轴，用来显示右侧刻度
        const rightYAxis = JSON.parse(JSON.stringify(oneYAxis));
        rightYAxis.name = "";
        rightYAxis.splitLine.show = false;
        rightYAxis.position = "right";
        rightYAxis.max = showSDCount;
        rightYAxis.min = showSDCount * -1;;
        rightYAxis.minInterval = 1;
        rightYAxis.data = this.#option.prop.分割线名称;
        rightYAxis.axisLabel.formatter = function (value, index) {
            if (index > 0) {
                const splitLineNames = _this.#option.prop.分割线名称.split(',');
                return splitLineNames[index - 1];
            }
            return "";
        }
        rightYAxis.axisLabel.color = "var(--BodyText)",
            rightYAxis.axisLabel.color_var = "var(--BodyText)"
        yAxis.push(rightYAxis);

        //地三根Y轴，用来显示附加文本
        const textSplitLineNames = this.#option.prop.分割区域名称.split(',');
        const textYAxis = {
            type: 'category',
            name: "",
            position: 'right',
            data: textSplitLineNames,
            axisLine: { //坐标轴线
                show: false
            },
            splitLine: {    //分割线
                show: false
            },
            axisTick: {    //刻度线
                show: false
            },
            axisLabel: {    //刻度标签
                interval: 0, //显示所有刻度标签，如果不指定该属性，当图片被挤压时，有些标签会隐藏
                overflow: "breakAll",//换行
                color: "var(--BodyText)",
                color_var: "var(--BodyText)"
            },
        }
        yAxis.push(textYAxis);

        yAxis.push(oneYAxis);
        return yAxis;
    }

    /**
     * 获取所有系列
     * @returns 
     */
    #GetAllSeries() {
        let series = [];
        if (!this.#option.prop.统计度量) return;
        const rsData = this.#GetSeries(this.#option.prop.统计度量);
        series = series.concat(rsData);
        return series;
    }

    /**
     * 获取系列
     * @returns {object} 系列对象
     */
    #GetSeries(owner_resource_type_rel_ids) {
        const _this = this;
        let  measures =[];
        //根据视图顺序进行排序
        this.#option.view.view_columns.forEach(column => {
            if (column.owner_resource_type_rel_id && owner_resource_type_rel_ids.includes(column.owner_resource_type_rel_id)) {
                measures.push(column.owner_resource_type_rel_id);
            }
        });
        const series = [];
        measures.forEach(measure => {
            const findColumn = this.#option.view.view_columns.find(m => m.owner_resource_type_rel_id === measure);
            let column_display_name = findColumn.column_display_name;
            if (findColumn.column_display_name_exp) {
                column_display_name = Expression.ExecuteViewColumnExpression(findColumn.column_display_name_exp, this.#option.view, findColumn.owner_resource_type_rel_id);
            }
            const oneSeries = {
                name: column_display_name,
                type: "scatter",
                labelLine: {    //不显示标签线
                    show: false
                },
                label: {    //不显示图形上的标签
                    show: false,
                },
                data: this.#GetSeriesData(measure),
            }
            if (this.#option.prop.度量值标签) {
                oneSeries.label = {
                    show: true,
                    position: this.#option.prop.度量值标签位置 ?? "inside",
                    color: "var(--BodyText)",
                    color_var: "var(--BodyText)",
                    formatter: function (params) {
                        let formatterValue = OperationExec.Expression(_this.#option.prop.度量值标签, _this.#option.parentComponent, params.data.rowData);
                        formatterValue = formatterValue.replaceAll("{a}", params.seriesName).replaceAll("{b}", params.name).replaceAll("{c}", params.value);
                        return formatterValue;
                    }
                }
            }
            series.push(oneSeries);
        });
        return series;
    }

    /**
     * 获取度量值数据
     * @param {*} owner_resource_type_rel_id 
     */
    #GetSeriesData(owner_resource_type_rel_id) {
        const rsData = [];
        const data = this.#GetColumnData(owner_resource_type_rel_id);
        let avg = 0;
        if (this.#option.prop.靶值) {
            avg = Number(this.#option.prop.靶值);
        } else {
            avg = this.#GetAvg(data);
        }
        let stdDev = 0;
        if (this.#option.prop.标准差) {
            stdDev = Number(this.#option.prop.标准差);
        } else {
            stdDev = this.#GetSD(data);
        }

        let showSDCount = parseInt((this.#option.prop.标准差显示 ?? "±1").replace("±", "")) + 1;
        this.#option.data.forEach(oneData => {
            const xAxisValue = oneData[this.#option.prop.X轴];
            let value = 0;
            if (oneData[owner_resource_type_rel_id]) {
                if (this.#option.data.length === 1) {//当只有一条数据时，均值就是本身的值，点的位置就应该在靶值上，即在0刻度线上
                    value = Number(oneData[owner_resource_type_rel_id]) - avg;
                } else {
                    value = (Number(oneData[owner_resource_type_rel_id]) - avg) / stdDev;
                }
                if (value > showSDCount) {
                    value = showSDCount;
                }
                if (value < showSDCount * -1) {
                    value = showSDCount * -1;
                }
                const oneRsData = {
                    value: [xAxisValue, value],
                    realValue: oneData[owner_resource_type_rel_id],
                    name: this.#GetShowText(this.#option.prop.维度名称, oneData),
                    owner_resource_type_rel_id: owner_resource_type_rel_id,
                    rowData: oneData,
                }
                rsData.push(oneRsData);
            }
        })
        return rsData;
    }

    /**
     * 获取度量值数据
     * @param {*} owner_resource_type_rel_id 
     * @returns 
     */
    #GetColumnData(owner_resource_type_rel_id) {
        const data = [];
        this.#option.data.forEach(oneData => {
            //饼图必须是{value:name:}结构，且其他图形也兼容这种格式，所以都用这种格式
            data.push(oneData[owner_resource_type_rel_id])
        })
        return data;
    }

    /**
     * 计算平均值
     * @param {*} data 
     */
    #GetAvg(data) {
        let sum = 0;
        data.forEach(item => {
            sum += item;
        })
        return sum / data.length;
    }

    /**
     * 计算标准差
     * @param {*} data 
     */
    #GetSD(data) {
        let avg = this.#GetAvg(data);
        let sum = 0;
        data.forEach(item => {
            sum += Math.pow(item - avg, 2);
        })
        return Math.sqrt(sum / data.length);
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

    /**
     * 获取显示文本
     * @param {*} owner_resource_type_rel_id 
     * @param {*} data 
     */
    #GetShowText(owner_resource_type_rel_id, data) {
        let showText = "";
        const findColumn = this.#option.view.view_columns.find(m => m.owner_resource_type_rel_id == owner_resource_type_rel_id);
        if (findColumn) {
            let markContainer = document.createElement("div");
            markContainer.style.position = "fixed";
            markContainer.style.left = "-9999px";
            markContainer.style.top = "-9999px";
            document.body.appendChild(markContainer);
            const mark = new Marks(
                {
                    column: findColumn,
                    view: this.#option.view,
                    data: data,
                    component: this,
                    container: markContainer
                }
            );
            showText = markContainer.firstChild.textContent;
            markContainer.remove();
        }
        return showText;
    }

    /**
     * 显示图片
     * @param {*} imgUrl 
     */
    #ShowImage(imgUrl) {
        // 创建遮罩层
        const overlay = document.createElement('div');
        overlay.style.position = 'fixed';
        overlay.style.top = '0';
        overlay.style.left = '0';
        overlay.style.width = '100%';
        overlay.style.height = '100%';
        overlay.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
        overlay.style.zIndex = '9999';
        overlay.style.display = 'flex';
        overlay.style.justifyContent = 'center';
        overlay.style.alignItems = 'center';
        overlay.style.cursor = 'pointer';

        // 创建图片容器
        const imageContainer = document.createElement('div');
        imageContainer.style.position = 'relative';
        imageContainer.style.maxWidth = '90%';
        imageContainer.style.maxHeight = '90%';
        imageContainer.style.cursor = 'grab';

        // 创建图片元素
        const img = document.createElement('img');
        img.src = imgUrl;
        img.style.maxWidth = '100%';
        img.style.maxHeight = '100%';
        img.style.display = 'block';
        img.style.userSelect = 'none';
        img.style.transformOrigin = 'center center';

        // 创建关闭按钮
        const closeButton = document.createElement('button');
        closeButton.innerHTML = '×';
        closeButton.style.position = 'absolute';
        closeButton.style.top = '20px';
        closeButton.style.right = '20px';
        closeButton.style.width = '40px';
        closeButton.style.height = '40px';
        closeButton.style.background = 'rgba(0, 0, 0, 0.5)';
        closeButton.style.color = 'white';
        closeButton.style.border = 'none';
        closeButton.style.borderRadius = '50%';
        closeButton.style.fontSize = '24px';
        closeButton.style.cursor = 'pointer';
        closeButton.style.zIndex = '10000';
        closeButton.style.display = 'flex';
        closeButton.style.justifyContent = 'center';
        closeButton.style.alignItems = 'center';
        closeButton.style.transition = 'background 0.3s';

        // 鼠标悬停效果
        closeButton.addEventListener('mouseenter', () => {
            closeButton.style.background = 'rgba(255, 0, 0, 0.7)';
        });
        closeButton.addEventListener('mouseleave', () => {
            closeButton.style.background = 'rgba(0, 0, 0, 0.5)';
        });

        // 关闭功能
        const closeImage = () => {
            document.body.removeChild(overlay);
        };

        closeButton.addEventListener('click', (e) => {
            e.stopPropagation();
            closeImage();
        });

        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                closeImage();
            }
        });

        // 图片缩放和拖动变量
        let scale = 1;
        let isDragging = false;
        let startX = 0;
        let startY = 0;
        let translateX = 0;
        let translateY = 0;

        // 鼠标滚轮缩放
        imageContainer.addEventListener('wheel', (e) => {
            e.preventDefault();
            const delta = e.deltaY > 0 ? -0.1 : 0.1;
            scale = Math.max(0.1, Math.min(5, scale + delta));
            updateImageTransform();
        });

        // 鼠标拖动
        imageContainer.addEventListener('mousedown', (e) => {
            if (e.button === 0) { // 左键
                isDragging = true;
                imageContainer.style.cursor = 'grabbing';
                startX = e.clientX;
                startY = e.clientY;
                e.preventDefault();
            }
        });

        const handleMouseMove = (e) => {
            if (isDragging) {
                const deltaX = e.clientX - startX;
                const deltaY = e.clientY - startY;
                translateX += deltaX;
                translateY += deltaY;
                startX = e.clientX;
                startY = e.clientY;
                updateImageTransform();
            }
        };

        const handleMouseUp = () => {
            if (isDragging) {
                isDragging = false;
                imageContainer.style.cursor = 'grab';
                document.removeEventListener('mousemove', handleMouseMove);
                document.removeEventListener('mouseup', handleMouseUp);
            }
        };

        imageContainer.addEventListener('mousedown', (e) => {
            if (e.button === 0) { // 左键
                isDragging = true;
                imageContainer.style.cursor = 'grabbing';
                startX = e.clientX;
                startY = e.clientY;
                document.addEventListener('mousemove', handleMouseMove);
                document.addEventListener('mouseup', handleMouseUp);
                e.preventDefault();
            }
        });

        // 更新图片变换
        const updateImageTransform = () => {
            img.style.transform = `scale(${scale}) translate(${translateX}px, ${translateY}px)`;
        };

        // 双击重置
        imageContainer.addEventListener('dblclick', () => {
            scale = 1;
            translateX = 0;
            translateY = 0;
            updateImageTransform();
        });

        // 键盘事件（ESC键关闭）
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                closeImage();
            }
        };

        document.addEventListener('keydown', handleKeyDown);

        // 清理事件监听器
        overlay.addEventListener('click', function cleanup() {
            document.removeEventListener('keydown', handleKeyDown);
            overlay.removeEventListener('click', cleanup);
        });

        // 组装元素
        imageContainer.appendChild(img);
        overlay.appendChild(imageContainer);
        overlay.appendChild(closeButton);
        document.body.appendChild(overlay);

        // 阻止页面滚动
        document.body.style.overflow = 'hidden';

        // 恢复页面滚动
        overlay.addEventListener('click', function restoreScroll() {
            document.body.style.overflow = '';
            overlay.removeEventListener('click', restoreScroll);
        });
    }
}
export { Quality };