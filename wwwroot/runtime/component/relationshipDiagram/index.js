/* eslint-disable */

import { DynamicComponent } from "/runtime/component/baseComponent.js?v=[import-ver]";
import { ButtonTool } from "/runtime/utils/extendtools.js?v=[import-ver]";

export class RelationshipDiagramComponent extends DynamicComponent {
    constructor(options) {
        super(options);
        this.myChart = null;
        this.loadingIndex = null; // 用于存储layer加载框的索引
        this.currentData = [];
        this.relationshipData = [];
        this.expandedNodes = new Set(); // 记录已展开的节点
        this.expandedStatus = false;
        // 添加缓存相关属性
        this.cache = new Map(); // 用于存储缓存数据
        this.cacheExpiration = 5 * 60 * 1000; // 缓存过期时间，默认5分钟
    }

    //配置组件的基本依赖
    static baseDependencies = [
        "/lib/eCharts-6.0.0/echarts.js",
        "/runtime/component/relationshipDiagram/relationshipDiagram.css?v=[import-ver]"
    ];

    static _propertiesDesInfo = [];



    async Init() {
        super.Init()
    }

    initEvent() {
        const expandButton = this.Container.querySelector("#expandButton");
        expandButton.addEventListener("click", (e) => {
            let value = this.Properties.GetValue("selectResourceTypeId") ?? "";
            if (!value) {
                return;
            }
            if ($(expandButton).hasClass("relation-180")) {
                this.expandSecondLevel();
                $(expandButton).removeClass("relation-180");
            } else {
                this.updateChartData(value, this.Properties.GetValue("selectResourceTypeName"));
                $(expandButton).addClass("relation-180");
            }
        });
    }

    async showLoading() {
        this.loadingIndex = layer.load(1, {
            shade: [0.3, 'var(--BodyText)']
        });
    }

    hideLoading() {
        if (this.loadingIndex !== null) {
            layer.close(this.loadingIndex);
            this.loadingIndex = null;
        }
    }

    async expandSecondLevel() {
        if (this.expandedStatus) {
            layer.msg("当前资源已展开");
            return;
        }
        try {
            await this.showLoading();

            // 使用 Promise 确保加载框显示后再执行数据加载
            await new Promise(resolve => setTimeout(resolve, 0));

            const nodes = this.myChart.getOption().series[0].data;
            const existingNodes = new Set(nodes.map(node => node.id));
            const newNodes = [];
            const newLinks = [];
            const nodeIdsToExpand = nodes
                .filter(node => !this.expandedNodes.has(node.id) && node.itemStyle.color !== '#0072c5')
                .map(node => node.id);

            if (nodeIdsToExpand.length === 0) return;

            const allData = await this.getRelationshipDatas(nodeIdsToExpand);

            // 用于跟踪节点对之间的关系数量
            const relationshipCount = new Map();

            for (const [nodeId, relations] of Object.entries(allData)) {
                if (relations && relations.length > 0) {
                    this.expandedNodes.add(nodeId);

                    // 处理每个二级节点
                    relations.forEach(relation => {
                        let targetNode = null;
                        let isForward = false;

                        if (relation.rel_resource_type_or_other_id === nodeId) {
                            // 正向关系
                            targetNode = {
                                id: relation.resource_type_or_other_id,
                                name: relation.resource_type_or_other_name
                            };
                            isForward = true;
                        } else if (relation.resource_type_or_other_id === nodeId) {
                            // 反向关系
                            targetNode = {
                                id: relation.rel_resource_type_or_other_id,
                                name: relation.rel_resource_type_or_other_name
                            };
                            isForward = false;
                        }

                        if (targetNode && !existingNodes.has(targetNode.id)) {
                            existingNodes.add(targetNode.id);
                            newNodes.push({
                                id: targetNode.id,
                                name: targetNode.name,
                                symbolSize: 55,
                                label: {
                                    color: 'var(--BodyText)',
                                    formatter: (params) => {
                                        // 按字符数换行（中文占2个字符宽度）
                                        const maxLength = 4; // 每行最大字符数（需根据symbolSize调整）
                                        return params.name.replace(
                                            new RegExp(`(.{${maxLength}})`, 'g'),
                                            '$1\n'
                                        );
                                    }
                                },
                                itemStyle: {
                                    color: '#7cbff1'  // 二级节点使用绿色
                                }
                            });

                            // 生成唯一的节点对标识符
                            const nodeKey = isForward ?
                                `${nodeId}-${targetNode.id}` :
                                `${targetNode.id}-${nodeId}`;

                            // 更新该节点对之间的关系计数
                            relationshipCount.set(nodeKey, (relationshipCount.get(nodeKey) || 0) + 1);
                            const count = relationshipCount.get(nodeKey);

                            // 根据关系数量调整曲度，奇数在一边，偶数在另一边
                            const baseCurveness = 0.2;
                            const curvenessStep = 0.1;
                            // 计算当前关系的曲度增量
                            const increment = Math.ceil(count / 2) * curvenessStep;
                            // 奇数在正方向，偶数在负方向
                            const curveness = count % 2 === 1 ? baseCurveness + increment : -(baseCurveness + increment);

                            newLinks.push({
                                source: isForward ? nodeId : targetNode.id,
                                target: isForward ? targetNode.id : nodeId,
                                name: relation.rel_name,
                                value: relation.rel_name,
                                label: {
                                    show: true,
                                    formatter: relation.rel_name,
                                    fontSize: 11,
                                    color: 'var(--BodyText)',
                                },
                                lineStyle: {
                                    width: 1,
                                    curveness: curveness,
                                    type: 'solid'
                                },
                                symbol: ['none', 'arrow'],
                                symbolSize: [10, 15]
                            });
                        }
                    });
                }
            }

            if (newNodes.length > 0) {
                // 重新计算所有节点位置
                const allNodes = [...nodes, ...newNodes];
                const centerX = 500;
                const centerY = 300;
                const radius = 300;  // 一级节点到中心的距离，从200增加到300
                const secondRadius = 250;  // 二级节点到一级节点的距离，从150增加到250

                // 创建一个映射来存储每个一级节点的二级节点
                const firstLevelNodes = nodes.filter(node => node.itemStyle.color === '#4ea1de');
                const nodeConnections = new Map();

                // 为每个一级节点找到其关联的二级节点
                newLinks.forEach(link => {
                    const firstLevelNode = firstLevelNodes.find(n => 
                        n.id === link.source || n.id === link.target
                    );
                    const secondLevelNode = newNodes.find(n => 
                        n.id === link.source || n.id === link.target
                    );
                    
                    if (firstLevelNode && secondLevelNode) {
                        if (!nodeConnections.has(firstLevelNode.id)) {
                            nodeConnections.set(firstLevelNode.id, []);
                        }
                        nodeConnections.get(firstLevelNode.id).push(secondLevelNode);
                    }
                });

                // 计算节点位置
                allNodes.forEach(node => {
                    if (node.itemStyle.color === '#0072c5') {
                        // 中心节点
                        node.x = centerX;
                        node.y = centerY;
                    } else if (node.itemStyle.color === '#4ea1de') {
                        // 一级节点 - 保持原有的圆形布局
                        const index = firstLevelNodes.indexOf(node);
                        const angle = (index * 2 * Math.PI) / firstLevelNodes.length;
                        node.x = centerX + radius * Math.cos(angle);
                        node.y = centerY + radius * Math.sin(angle);
                    } else if (node.itemStyle.color === '#7cbff1') {
                        // 找到该二级节点关联的一级节点
                        for (const [firstLevelId, secondLevelNodes] of nodeConnections.entries()) {
                            const nodeIndex = secondLevelNodes.indexOf(node);
                            if (nodeIndex !== -1) {
                                const firstLevelNode = firstLevelNodes.find(n => n.id === firstLevelId);
                                const totalNodes = secondLevelNodes.length;
                                // 计算二级节点相对于一级节点的角度
                                const baseAngle = Math.atan2(
                                    firstLevelNode.y - centerY,
                                    firstLevelNode.x - centerX
                                );
                                // 在一级节点外围均匀分布二级节点
                                const spreadAngle = Math.PI / 2; // 90度的扇形范围
                                const angleStep = spreadAngle / (totalNodes + 1);
                                const nodeAngle = baseAngle - spreadAngle/2 + angleStep * (nodeIndex + 1);
                                
                                // 设置二级节点位置
                                node.x = firstLevelNode.x + secondRadius * Math.cos(nodeAngle);
                                node.y = firstLevelNode.y + secondRadius * Math.sin(nodeAngle);
                                break;
                            }
                        }
                    }
                });

                // 更新图表
                const option = this.myChart.getOption();
                option.series[0].data = allNodes;
                option.series[0].links = [...option.series[0].links, ...newLinks];
                this.myChart.setOption(option);
            }
        } catch (error) {
            console.error('Error expanding nodes:', error);
        } finally {
            this.hideLoading();
        }
    }

    getRelationshipData(nodeId) {
        try {
            // 检查缓存
            const cacheKey = `single_${nodeId}`;
            const cachedData = this.cache.get(cacheKey);
            if (cachedData && (Date.now() - cachedData.timestamp < this.cacheExpiration)) {
                return cachedData.data;
            }

            const response = hrsGet(`/api/FormalResourceType/GetResourceTypeRelByResTypeId?resTypeId=${nodeId}`, "");

            // 存入缓存
            this.cache.set(cacheKey, {
                data: response.Data,
                timestamp: Date.now()
            });

            return response.Data;
        } catch (error) {
            console.error('Error fetching relationship data:', error);
            return [];
        }
    }

    getRelationshipDatas(nodeIds) {
        try {
            // 生成缓存key
            const cacheKey = `multi_${nodeIds.sort().join('_')}`;

            // 检查缓存
            const cachedData = this.cache.get(cacheKey);
            if (cachedData && (Date.now() - cachedData.timestamp < this.cacheExpiration)) {
                return cachedData.data;
            }

            const response = hrsPost(`/api/FormalResourceType/GetResourceTypeRelByResTypeIds`, JSON.stringify(nodeIds), "");

            // 存入缓存
            this.cache.set(cacheKey, {
                data: response.Data,
                timestamp: Date.now()
            });

            return response.Data;
        } catch (error) {
            console.error('Error fetching relationship data:', error);
            return [];
        }
    }

    initEChart() {
        const _this = this;
        if (typeof echarts !== 'undefined') {
            this.myChart = echarts.init(this.Container.querySelector("#relationChart"), null, {
                renderer: 'svg'  // 使用 SVG 渲染器
            });
            this.myChart.setOption({
                series: [{
                    type: 'graph',
                    layout: 'none',
                    symbol: 'roundRect',  // 将节点形状设置为正方形
                    symbolSize: 55,
                    roam: true,
                    draggable: true,
                    focusNodeAdjacency: true,
                    label: {
                        show: true,
                        position: 'inside',
                        fontSize: 11,
                        formatter: (params) => {
                            // 按字符数换行（中文占2个字符宽度）
                            const maxLength = 4; // 每行最大字符数（需根据symbolSize调整）
                            return params.name.replace(
                                new RegExp(`(.{${maxLength}})`, 'g'),
                                '$1\n'
                            );
                        }
                    },
                    edgeLabel: {
                        show: true,
                        fontSize: 11
                    },
                    data: [],
                    links: [],
                    lineStyle: {
                        opacity: 0.9,
                        width: 0.5,
                        curveness: 0.2,
                    },
                    itemStyle: {
                        borderWidth: 1,
                        borderColor: 'var(--DisabledLines)'
                    },

                }]
            });

            // 添加点击事件
            this.myChart.on('click', (params) => {
                if (params.dataType === 'node') {
                    // 点击节点时触发高亮效果
                    this.myChart.dispatchAction({
                        type: 'focusNodeAdjacency',
                        seriesIndex: 0,
                        dataIndex: params.dataIndex
                    });
                }
            });

            // 监听缩放事件
            this.myChart.on('graphRoam', (event) => {
                const currentOption = _this.myChart.getOption();
                const zoomLevel = currentOption.series[0].zoom; // 获取当前缩放比例
                if (!event.zoom) return;//没有zoom说明不是缩放时触发的(拖动改变整个图形的位子也会触发),不处理
                // 计算新字体大小（示例：基础大小 * 缩放系数）
                const nodeFontSize = 11 * zoomLevel;
                const edgeFontSize = 11 * zoomLevel;

                // 更新节点文字
                currentOption.series[0].label.fontSize = nodeFontSize;
                currentOption.series[0].links.forEach(link => {
                    link.label.fontSize = nodeFontSize;
                })

                // 更新边文字（如果有）
                if (currentOption.series[0].edgeLabel) {
                    currentOption.series[0].edgeLabel.fontSize = edgeFontSize;
                }

                // 应用新配置（true表示不合并旧配置）
                _this.myChart.setOption(currentOption, true);
            });

            // 窗口resize监听（新增核心逻辑）
            let resizeTimeout;
            window.addEventListener('resize', () => {
                clearTimeout(resizeTimeout);
                resizeTimeout = setTimeout(() => {
                    // 触发图表重绘
                    _this.myChart.resize();

                    // 可选：重置缩放比例（根据需求）
                    // myChart.dispatchAction({
                    //   type: 'dataZoom',
                    //   dataType: 'all',
                    //   start: 0,
                    //   end: 100
                    // });
                }, 300); // 防抖300ms
            });
        }
    }

    updateChartData(selectedId, selectedName) {
        if (!this.myChart || !selectedId) return;

        try {
            this.showLoading();

            // 使用 Promise 确保加载框显示后再执行数据加载
            new Promise(resolve => setTimeout(resolve, 0));

            const nowNode = {
                id: selectedId,
                name: selectedName
            }

            //加载数据
            let apiData = this.getRelationshipData(nowNode.id);
            let nodes = [];
            let links = [];
            nodes.push({
                id: nowNode.id,
                name: nowNode.name,
                symbolSize: 55,
                type: "1",
                label: {
                    color: 'var(--BodyText)',
                    formatter: (params) => {
                        // 按字符数换行（中文占2个字符宽度）
                        const maxLength = 4; // 每行最大字符数（需根据symbolSize调整）
                        return params.name.replace(
                            new RegExp(`(.{${maxLength}})`, 'g'),
                            '$1\n'
                        );
                    }
                },
                itemStyle: {
                    color: '#0072c5'
                }
            });
            // 处理关系数据
            // 用于跟踪节点对之间的关系数量
            const relationshipCount = new Map();

            apiData.forEach((relation, index) => {
                let targetNode = null;
                let isForward = false;

                // 判断关系方向
                if (relation.rel_resource_type_or_other_id === nowNode.id) {
                    // 正向关系
                    targetNode = {
                        id: relation.resource_type_or_other_id,
                        name: relation.resource_type_or_other_name
                    };
                    isForward = true;
                } else if (relation.resource_type_or_other_id === nowNode.id) {
                    // 反向关系
                    targetNode = {
                        id: relation.rel_resource_type_or_other_id,
                        name: relation.rel_resource_type_or_other_name
                    };
                    isForward = false;
                }

                if (targetNode) {
                    if (!nodes.some(node => node.id === targetNode.id)) {
                        nodes.push({
                            id: targetNode.id,
                            name: targetNode.name,
                            symbolSize: 55,
                            type: "2",
                            label: {
                                color: 'var(--BodyText)',
                                formatter: (params) => {
                                    // 按字符数换行（中文占2个字符宽度）
                                    const maxLength = 4; // 每行最大字符数（需根据symbolSize调整）
                                    return params.name.replace(
                                        new RegExp(`(.{${maxLength}})`, 'g'),
                                        '$1\n'
                                    );
                                }
                            },
                            itemStyle: {
                                color: '#4ea1de'  // 关联节点使用蓝色
                            }
                        });
                    }

                    // 生成唯一的节点对标识符
                    const nodeKey = isForward ?
                        `${nowNode.id}-${targetNode.id}` :
                        `${targetNode.id}-${nowNode.id}`;

                    // 更新该节点对之间的关系计数
                    relationshipCount.set(nodeKey, (relationshipCount.get(nodeKey) || 0) + 1);
                    const count = relationshipCount.get(nodeKey);

                    // 根据关系数量调整曲度，奇数在一边，偶数在另一边
                    const baseCurveness = 0.2;
                    const curvenessStep = 0.1;
                    // 计算当前关系的曲度增量
                    const increment = Math.ceil(count / 2) * curvenessStep;
                    // 奇数在正方向，偶数在负方向
                    const curveness = count % 2 === 1 ? baseCurveness + increment : -(baseCurveness + increment);

                    links.push({
                        source: isForward ? nowNode.id : targetNode.id,
                        target: isForward ? targetNode.id : nowNode.id,
                        name: relation.rel_name,
                        value: relation.rel_name,
                        label: {
                            show: true,
                            formatter: relation.rel_name,
                            color: 'var(--BodyText)',
                            fontSize: 11,
                        },
                        lineStyle: {
                            width: 1,
                            curveness: curveness,
                            type: 'solid'
                        },
                        symbol: ['none', 'arrow'],
                        symbolSize: [10, 15]
                    });
                }
            });
            // 计算节点位置
            const centerX = 500;
            const centerY = 300;
            const radius = 300;  // 一级节点到中心的距离，从200增加到300
            nodes.forEach((node, index) => {
                if (node.id !== nowNode.id) {
                    const angle = (index * 2 * Math.PI) / (nodes.length - 1);
                    node.x = centerX + radius * Math.cos(angle);
                    node.y = centerY + radius * Math.sin(angle);
                } else {
                    node.x = centerX;
                    node.y = centerY;
                }
            });
            // 更新图表
            const option = this.myChart.getOption();
            option.series[0].data = nodes;
            option.series[0].links = links;
            this.myChart.setOption(option);

            // 重置已展开节点记录
            this.expandedNodes.clear();
        } catch (error) {
            console.error('Error updating chart:', error);
        } finally {
            this.hideLoading();
        }
    }

    Render() {
        super.Render();
    }

    DataRender(data) {
        super.DataRender(data);
        this.Container.innerHTML = `
                    <div class="relation">
                        <div class="relation-row-pos">
                            <button id="expandButton" class="relation-row-btn relation-180">
                                <svg t="1748596533784" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="23183" width="16" height="16"><path d="M512 453.44695467l-418.43496128-418.5045844a52.98319559 52.98319559 0 0 0-74.84485579-1.11396994 52.98319559 52.98319559 0 0 0 1.04434683 74.84485579L473.63765995 562.7552557a54.30603491 54.30603491 0 0 0 18.93748911 12.11442318c2.29756302 0.9747237 4.87361852 0.9747237 7.31042776 1.6013318 3.96851794 0.83547746 7.93703586 2.15831676 12.11442318 2.15831678s8.07628212-1.25321619 12.11442318-2.15831678c2.36718613-0.6266081 5.01286475-0.6266081 7.31042776-1.6013318a53.6098037 53.6098037 0 0 0 18.93748911-12.11442318l453.94275331-454.01237644a52.91357247 52.91357247 0 0 0 1.11396996-74.8448558 52.91357247 52.91357247 0 0 0-74.77523269 1.11396994L512 453.44695467z" p-id="23184" fill="currentColor"></path><path d="M512 879.95819804l-418.43496128-418.50458438a52.98319559 52.98319559 0 0 0-74.84485579-1.11396994 52.91357247 52.91357247 0 0 0 0.97472371 74.91447892l453.8731302 453.94275331a54.30603491 54.30603491 0 0 0 18.93748909 12.11442319c2.29756302 0.9747237 4.87361852 0.9747237 7.38005089 1.53170868 3.96851794 0.90510058 7.93703585 2.22793989 12.11442318 2.22793987s8.07628212-1.32283931 12.04480005-2.22793987c2.43680926-0.6266081 5.01286475-0.6266081 7.38005089-1.53170869a53.6098037 53.6098037 0 0 0 18.93748911-12.11442318l453.87313019-453.94275331a52.91357247 52.91357247 0 0 0 1.18359308-74.91447891 52.98319559 52.98319559 0 0 0-74.84485581 1.0443468L512 879.95819804z" p-id="23185" fill="currentColor"></path></svg>
                            </button>
                        </div>
                        <div id="relationChart" class="relation-row-chart" style="width: 100%; height: 100%;min-height: 500px;"></div>
                    </div>`;
        // 初始化图表
        this.initEChart();

        // 初始化事件
        this.initEvent();

        let allRes = this.#GetComponentTypeIds();
        // 更新数据源
        this.currentData = allRes;

        const selectResourceTypeId = this.Properties.GetValue("selectResourceTypeId") ?? "";
        const selectResourceTypeName = this.Properties.GetValue("selectResourceTypeName") ?? "";

        if (selectResourceTypeId) {
            this.updateChartData(selectResourceTypeId, selectResourceTypeName);
        }

        $(expandButton).addClass("relation-180");
    }

    Unload() {
        if (this.myChart) {
            this.myChart.dispose();
            this.myChart = null;
        }
        if (this.loadingIndex !== null) {
            layer.close(this.loadingIndex);
            this.loadingIndex = null;
        }
        // 清除缓存
        this.cache.clear();
        super.Unload();
    }

    ActiveDesign() {
        super.ActiveDesign();
    }

    LeaveDesign() {
        super.LeaveDesign();
    }

    ExtendTools() {
        const _this = this;
        return [
            ...super.ExtendTools(),
            {
                type: ButtonTool,
                caption: "",
                title: "展现配置",
                icon: `<svg t="1735540506723" class="icon" viewBox="0 0 1182 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="5282" width="16" height="16"><path d="M886.793615 0h-591.323944L0 512 295.613897 1024h591.323943L1182.647887 512z m-71.006948 897.754742H368.303474l-223.789671-387.581596 223.789671-387.533522h447.531268l223.741596 387.581597z" p-id="5283" fill="currentColor"></path><path d="M591.227793 512.384601m-162.013145 0a162.013146 162.013146 0 1 0 324.026291 0 162.013146 162.013146 0 1 0-324.026291 0Z" p-id="5284" fill="currentColor"></path></svg>`,
                onClick: () => {
                    layer.open({
                        type: 1,
                        moveOut: true,
                        shadeClose: true,
                        title: '资源类型选择',
                        shade: 0.3,
                        area: ['400px', '100%'],
                        btn: ['确定', '取消'],
                        offset: 'r',
                        anim: 'slideLeft',
                        content: `<div class="resource-type-id-container">
                                    <div class="resource-type-id-title">资源类型</div>
                                    <div class="resource-type-id"></div>
                                </div>`,
                        success: function (layero, index) {
                            const $container = layero.find(".resource-type-id");
                            const select = document.createElement("select");
                            select.classList.add("resource-type-id-select");
                            const options = _this.#GetComponentTypeIds();
                            options.forEach(option => {
                                const opt = document.createElement("option");
                                opt.value = option.id;
                                opt.textContent = option.name;
                                select.appendChild(opt);
                            });
                            select.value = _this.Properties.GetValue("selectResourceTypeId");
                            $container[0].appendChild(select);
                        },
                        yes: function (index, layero) {
                            const $select = layero.find(".resource-type-id-select");
                            const value = $select[0].value;
                            _this.Properties.SetValue("selectResourceTypeId", value);
                            _this.Properties.SetValue("selectResourceTypeName", $select[0].options[$select[0].selectedIndex].text);
                            _this.expandedStatus = false;
                            layer.close(index);
                            _this.updateChartData(value, $select[0].options[$select[0].selectedIndex].text);
                            //$(expandButton).addClass("relation-180");
                        }
                    });
                }

            }];
    }

    #GetComponentTypeIds() {
        let list = this.Owner.ComponentList;
        let allRes = [];
        // 遍历组件列表
        list.forEach((component, key) => {
            if (component.Resource) {
                let name = component.Container.getAttribute("data-restypename");
                if (name) {
                    allRes.push({
                        id: component.Resource.TypeId,
                        name: name
                    });
                }
            }
        });

        return allRes;
    }
}
