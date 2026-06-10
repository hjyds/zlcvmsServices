import { ChartsPlugin } from "./chartsplugin.js?v=[import-ver]"

export class eChartsPlugin extends ChartsPlugin {
    constructor({ owner, iid, graphConfig, setting }) {
        DynamicLoad.LoadScript("/lib/eCharts-6.0.0/echarts.js?v=[import-ver]");

        super({ owner, iid, graphConfig, setting });
    }

    InitData(config) {
        let { 节点 } = this._setting;
        let 连线数据 = this.GetRelationshipData(节点);

        config.series[0].data = [];
        config.series[0].links = [];

        let nodes = [];
        let links = [];
        let name = hrsPost(`/Api/FormalResourceDetail/GetResourceDetailByDetailIds`, JSON.stringify([节点]), "").Data[0].detail_name;
        const nowNode = {
            id: 节点,
            name: name
        }

        nodes.push({
            id: nowNode.id,
            name: nowNode.name,
            label: {
                show: true,
                formatter: (params) => {
                    // 按字符数换行（中文占2个字符宽度）
                    const maxLength = 4; // 每行最大字符数（需根据symbolSize调整）
                    return params.name.replace(
                        new RegExp(`(.{${maxLength}})`, 'g'),
                        '$1\n'
                    );
                }
            }
        });

        // 创建一个Map来存储节点对之间的关系计数
        const relationshipCount = new Map();

        连线数据.forEach((relation, index) => {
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
                // 添加目标节点（如果不存在）
                if (!nodes.some(node => node.id === targetNode.id)) {
                    nodes.push({
                        id: targetNode.id,
                        name: targetNode.name,
                        label: {
                            show: true,
                            formatter: (params) => {
                                const maxLength = 4;
                                return params.name.replace(
                                    new RegExp(`(.{${maxLength}})`, 'g'),
                                    '$1\n'
                                );
                            }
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

                // 根据关系数量调整曲度
                const baseCurveness = 0.2;
                const curvenessStep = 0.1;
                let curveness;

                if (count === 1) {
                    // 第一个关系直线显示
                    curveness = 0;
                } else {
                    // 后续关系交替在两侧显示，并逐渐增加曲度
                    const side = count % 2 === 0 ? 1 : -1;
                    const level = Math.floor((count - 1) / 2);
                    curveness = side * (baseCurveness + level * curvenessStep);
                }

                links.push({
                    source: isForward ? nowNode.id : targetNode.id,
                    target: isForward ? targetNode.id : nowNode.id,
                    name: relation.rel_name,
                    label: {
                        show: true,
                        formatter: (params) => {
                            const maxLength = 7;
                            return params.value.replace(
                                new RegExp(`(.{${maxLength}})`, 'g'),
                                '$1\n'
                            );
                        }
                    },
                    lineStyle: {
                        curveness: curveness
                    },
                    value: relation.rel_name,
                    symbol: ['none', 'arrow'],
                    symbolSize: [10, 15]
                });
            }
        });

        // 计算节点位置
        const centerX = 1500;
        const centerY = 3000;
        const radius = 20;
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
        config.series[0].data = nodes;
        config.series[0].links = links;
    }

    LoadCharts(ele) {
        super.LoadCharts(ele);

        this._chartsInstance = echarts.init(ele, null, {
            renderer: 'svg'  // 使用 SVG 渲染器
        });

        this._chartsInstance.setOption(this._chartsConfig);

        let _this = this;
        // 监听缩放事件
        this._chartsInstance.on('graphRoam', (event) => {
            const currentOption = _this._chartsInstance.getOption();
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
            _this._chartsInstance.setOption(currentOption, true);
        });
    }
}