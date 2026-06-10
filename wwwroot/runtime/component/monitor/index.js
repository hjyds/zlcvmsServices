//=====================================
//创 建 人：CQS
//创建时间：2025-11-03 16:51:39
//功能说明：进程监控图组件
//=====================================

import { ViewDisplayComponent } from "/runtime/component/baseComponent.js?v=[import-ver]";
import { MsgNotify } from "/runtime/utils/msgnotify.js?v=[import-ver]"
export class Monitor extends ViewDisplayComponent {
    LinkType = 3;//联动类型 0-不支持，1-双向支持，2-发起，3-接受

    #chartObj = {};
    #showUdsList = [];
    #udsData = [];

    //配置组件的基本依赖
    static baseDependencies = [
        "/runtime/component/monitor/index.css?v=[import-ver]",
        "/lib/eCharts-6.0.0/echarts.js?v=[import-ver]",
    ];
    //配置组件进入设计状态使的依赖
    static designDependencies = [];


    /**默认属性 */
    static _propertiesDefault = {

    };

    constructor(options) {
        super(options);
    }


    Dispose() {
        super.Dispose();

        if (this.component) this.component?.Dispose();
    }

    /**
     * 设计态选择视图变化
     * @param {*} option 
     */
    PropertyChange(modifyProps, sourceProps) {
        super.PropertyChange(modifyProps, sourceProps);
        this.Render();
    }

    /**渲染事件（执行html渲染） */
    Render() {
        const _this = this;
        super.Render();
        this.Container.innerHTML = `<div class="zl-monitor-chart">
                                        <div class="zl-monitor-chart-row">
                                            <div class="zl-monitor-chart-label">统一数据源:</div>
                                            <div class="uds"></div>
                                        </div>
                                        <div class="monitor-chart-list"></div>
                                    </div>`;
        this.#initUdsSelect();
    }

    GetCurrentData() {

    }

    /**
     * 获取资源编辑权限
     * @returns {boolean} 返回当前权限状态
     * @description 获取当前对象的权限状态值
     */
    GetPowerState() {

    }

    async TriggerAction(action, data) {
        if (this.Action.HasAction(action.OperId)) {
            return await super.TriggerAction(action, data);
        }
        else {
            return await this.component.TriggerAction(action, data);
        }
    }

    /**
     * 获取数据
     * @param {*} data 数据
     */
    LoadData(data) {

    }

    /**
     * 初始化统一数据源选择框
     * @returns 
     */
    #initUdsSelect() {
        const _this = this;
        let result = hrsGet("/api/Monitor/GetDsListByAppID", '');
        if (result.Success == false) {
            layer.alert(result.Msg);
            return;
        } else {
            this.#udsData = result.Data;
        };
        const selectItems = [];
        this.#udsData.forEach(uds => {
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
        $('.uds').dxTagBox({
            items: selectItems,
            displayExpr: 'text',
            valueExpr: "text",
            searchEnabled: true,//允许搜索
            showClearButton: true,//显示清除按钮
            showSelectionControls: true,//允许多选
            applyValueMode: 'useButtons',//显示底部按钮
            onValueChanged: function (e) {
                _this.#CreateChart(e.value);
            }
        }).dxTagBox('instance');
    }

    /**
     * 根据选择的uds列表创建对应数量的图表
     * @param {*} udsList 统一数据源列表
     */
    #CreateChart(udsList) {
        const _this = this;
        //如果勾选了新的uds则在界面中新增图表，如果删除了uds，则删除对应的图表
        const addUsdList = [];
        const delUsdList = [];

        udsList.forEach(uds => {
            if (this.#showUdsList.indexOf(uds) < 0) {
                addUsdList.push(uds);
                this.#showUdsList.push(uds);
            }
        });
        this.#showUdsList.forEach(uds => {
            if (udsList.indexOf(uds) < 0) {
                delUsdList.push(uds);
            }
        })

        const udsListContainer = this.Container.querySelector('.monitor-chart-list');
        udsListContainer.className = `monitor-chart-list monitor-chart-list-${udsList.length}`
        //删除图表
        delUsdList.forEach(uds => {
            const chartContainer = udsListContainer.querySelector(`.zl-monitor-chart-container[data-uds="${uds}"]`);
            chartContainer?.remove();
            this.#chartObj[uds].Destroy();
            this.#chartObj[uds] = null;
            delete this.#chartObj[uds];
            this.#showUdsList = this.#showUdsList.filter(item => item !== uds);
        })
        //新增图表
        addUsdList.forEach(uds => {
            const chartContainer = document.createElement('div');
            chartContainer.classList.add('zl-monitor-chart-container');
            chartContainer.setAttribute('data-uds', uds);
            udsListContainer.appendChild(chartContainer);

            const topContainer = document.createElement('div');
            topContainer.classList.add('zl-monitor-chart-top');
            chartContainer.appendChild(topContainer);

            const nameContainer = document.createElement('div');
            nameContainer.classList.add('zl-monitor-chart-name');
            nameContainer.innerHTML = uds;
            topContainer.appendChild(nameContainer);

            const btnShowInfo = document.createElement('button');
            btnShowInfo.classList.add('zl-monitor-btn-show-info');
            btnShowInfo.innerHTML = '<svg t="1762327880761" class="icon" viewBox="0 0 1518 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2982" width="20" height="20"><path d="M758.518519 104.296296c284.444444 0 530.962963 165.925926 644.740741 407.703704L1517.037037 512C1393.777778 213.333333 1099.851852 0 758.518519 0 417.185185 0 123.259259 213.333333 0 512l113.777778 0C227.555556 270.222222 474.074074 104.296296 758.518519 104.296296L758.518519 104.296296zM758.518519 104.296296M758.518519 919.703704c-284.444444 0-530.962963-165.925926-644.740741-407.703704L0 512c123.259259 298.666667 417.185185 512 758.518519 512 341.333333 0 635.259259-213.333333 758.518519-512l-113.777778 0C1289.481481 753.777778 1042.962963 919.703704 758.518519 919.703704L758.518519 919.703704zM758.518519 919.703704M758.518519 512m-274.962963 0a5.8 5.8 0 1 0 549.925926 0 5.8 5.8 0 1 0-549.925926 0Z" fill="currentColor" p-id="2983"></path></svg>';
            topContainer.appendChild(btnShowInfo);

            btnShowInfo.addEventListener("click", () => {
                layer.open({
                    type: 1,
                    moveOut: true,
                    shadeClose: true,
                    title: '进程监控详情',
                    shade: 0.3,
                    area: ['90%', '90%'],
                    content: '<div class="zl-monitor-show-info"></div>',
                    success: function (layerObj, index) {
                        const $showInfo = layerObj.find(".zl-monitor-show-info");
                        $showInfo[0].innerHTML = "";
                        const findUds = _this.#udsData.find(item => item.Name === uds);
                        const monitorInfo = new MonitorInfo($showInfo[0], false, findUds.Address, _this.#chartObj[uds].GetCacheChartData());
                        monitorInfo.Render();
                    },
                    yes: function (index) {

                    },
                    end: function () {

                    }
                });
            })

            const chartContent = document.createElement('div');
            chartContent.classList.add('zl-monitor-chart-content');
            chartContainer.appendChild(chartContent);

            const findUds = this.#udsData.find(item => item.Name === uds);
            const monitorInfo = new MonitorInfo(chartContent, true, findUds.Address);
            monitorInfo.Render();
            this.#chartObj[uds] = monitorInfo;
        })
    }
}

// 进程监控详情
class MonitorInfo {
    constructor(container, hidTable, udsIp, cacheChartData) {
        this.container = container;
        this.hidTable = hidTable;
        this.udsIp = udsIp;
        this.#cacheChartData = cacheChartData ?? {};
    }

    #tableInstance = null;
    #chartYAxes = [];
    #chartSeries = [];
    #firstDrawData = true;
    #cacheChartData = {};
    #timer;
    #itemTableData = [
        {
            "resource_detail_id": "cbe9dd19-8e79-4a2d-a5dd-5ceb6bec1e62",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "王华川",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/3 14:55:09",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "cpu-usage",
            "detail_name": "cpu-usage",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "systemruntime_cpu_usage_ratio",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "CPU Usage",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "CPU 使用率",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": "第 0 代 GC 预算",
            "d2b53d96-642a-4e08-a68a-27572aa97935": "指标(Metric)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "50.84828393135725",
            "e075045d-7da5-414d-a656-a91f031cf8bf": "2025-10-30T16:25:44.0754982+08:00",
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "System.Runtime",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "CPU使用率 - 进程占用CPU资源的百分比，反映计算密集型任务的负载情况",
            "authority_type": null
        },
        {
            "resource_detail_id": "d665d5c9-aab2-4d48-a224-0f551b4ae7d5",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "王华川",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/3 14:56:37",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "working-set",
            "detail_name": "working-set",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "systemruntime_working_set_bytes",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Working Set",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "工作集内存",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": "MB",
            "d2b53d96-642a-4e08-a68a-27572aa97935": "指标(Metric)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "6281.09312",
            "e075045d-7da5-414d-a656-a91f031cf8bf": "2025-10-30T16:25:44.0755433+08:00",
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "System.Runtime\t",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "工作集内存 - 进程在物理内存中占用的总空间，包含共享内存和私有内存",
            "authority_type": null
        },
        {
            "resource_detail_id": "e35574ca-39f7-4586-960f-6fd1aa6d0e60",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "王华川",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/3 14:57:42",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "gc-heap-size",
            "detail_name": "gc-heap-size",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "systemruntime_gc_heap_size_bytes",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "GC Heap Size",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "GC 堆大小",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": "MB",
            "d2b53d96-642a-4e08-a68a-27572aa97935": "指标(Metric)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "2797.522832",
            "e075045d-7da5-414d-a656-a91f031cf8bf": "2025-10-30T16:25:44.0755565+08:00",
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "System.Runtime",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "GC堆大小 - .NET托管堆当前占用的内存总量，是观察托管内存使用的主要指标",
            "authority_type": null
        },
        {
            "resource_detail_id": "b19aaf73-2cb6-4f50-b0c0-76761a6b8c0d",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "王华川",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/3 14:59:31",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "gen-0-gc-count",
            "detail_name": "gen-0-gc-count",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "systemruntime_gen_0_gc_count",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Gen 0 GC Count",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "第 0 代 GC 次数",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": "比率(Rate)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "0",
            "e075045d-7da5-414d-a656-a91f031cf8bf": "2025-10-30T16:25:44.0755655+08:00",
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "System.Runtime",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "第0代GC次数 - 最频繁的垃圾回收，针对短期存活对象，回收速度快",
            "authority_type": null
        },
        {
            "resource_detail_id": "b937275d-fbeb-4c8a-a5dd-06030429b21f",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "王华川",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/3 15:00:44",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "gen-1-gc-count",
            "detail_name": "gen-1-gc-count",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "systemruntime_gen_1_gc_count",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Gen 1 GC Count",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "第 1 代 GC 次数",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": "比率(Rate)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "0",
            "e075045d-7da5-414d-a656-a91f031cf8bf": "2025-10-30T16:25:44.0755716+08:00",
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "System.Runtime",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "第1代GC次数 - 中等频率回收，会同时回收第0代，对象可能晋升到第2代",
            "authority_type": null
        },
        {
            "resource_detail_id": "f18b36e7-eded-4fa5-a4c1-9a4b4420e855",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "王华川",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/3 15:01:48",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "gen-2-gc-count",
            "detail_name": "gen-2-gc-count",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "systemruntime_gen_2_gc_count",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Gen 2 GC Count",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "第 2 代 GC 次数",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": "比率(Rate)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "0",
            "e075045d-7da5-414d-a656-a91f031cf8bf": "2025-10-30T16:25:44.0755803+08:00",
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "System.Runtime",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "第2代GC次数 - 完整垃圾回收，耗时最长，会回收所有代际的对象",
            "authority_type": null
        },
        {
            "resource_detail_id": "aa221e25-023d-4d1c-a49f-cf44d760d3c6",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "王华川",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/3 15:02:39",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "gen-0-gc-budget",
            "detail_name": "gen-0-gc-budget",
            "f27d5da0-1803-42b5-b78f-021354d2186c": null,
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Gen 0 GC Budget",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "第 0 代 GC 预算",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": "MB",
            "d2b53d96-642a-4e08-a68a-27572aa97935": "指标(Metric) ",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "8",
            "e075045d-7da5-414d-a656-a91f031cf8bf": "2025-10-30T16:25:44.0755846+08:00",
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "System.Runtime",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "第0代GC预算 - 触发下一次第0代GC前堆允许增长到的最大尺寸阈值",
            "authority_type": null
        },
        {
            "resource_detail_id": "c15a78b6-2343-4a91-accc-2be499a5cf15",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "王华川",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/3 15:18:21",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "threadpool-thread-count",
            "detail_name": "threadpool-thread-count",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "systemruntime_threadpool_thread_count",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "ThreadPool Thread Count",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "线程池线程数",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": "指标(Metric) ",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "119",
            "e075045d-7da5-414d-a656-a91f031cf8bf": "2025-10-30T16:25:44.0755918+08:00",
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "System.Runtime",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "线程池线程数 - 线程池中当前存在的线程总数，随工作负载动态调整",
            "authority_type": null
        },
        {
            "resource_detail_id": "ef3dbf0a-8653-4846-93a7-09ba65e5c254",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "王华川",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/3 15:19:14",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "monitor-lock-contention-count",
            "detail_name": "monitor-lock-contention-count",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "systemruntime_monitor_lock_contention_count",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Monitor Lock Contention Count",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "监视器锁争用次数",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": "比率(Rate)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "346",
            "e075045d-7da5-414d-a656-a91f031cf8bf": "2025-10-30T16:25:44.0756133+08:00",
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "System.Runtime",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "锁竞争次数 - 线程在获取锁时发生等待的次数，高值表明并发瓶颈",
            "authority_type": null
        },
        {
            "resource_detail_id": "f8b4a941-af66-4352-8cd8-fded88517bab",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "王华川",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/3 15:20:36",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "threadpool-queue-length",
            "detail_name": "threadpool-queue-length",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "systemruntime_threadpool_queue_length",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "ThreadPool Queue Length",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "线程池队列长度",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": "指标(Metric)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "0",
            "e075045d-7da5-414d-a656-a91f031cf8bf": "2025-10-30T16:25:44.0756305+08:00",
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "System.Runtime",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "线程池队列长度 - 等待线程池执行的任务数量，持续高值表示线程池饱和",
            "authority_type": null
        },
        {
            "resource_detail_id": "d16ecb07-529d-4ce0-b4a0-c24374733eb2",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "王华川",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/3 15:21:26",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "threadpool-completed-items-count",
            "detail_name": "threadpool-completed-items-count",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "systemruntime_threadpool_completed_items_count",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "ThreadPool Completed Work Item Count\t",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "线程池已完成工作项计数",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": "count",
            "d2b53d96-642a-4e08-a68a-27572aa97935": "比率(Rate)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "2541",
            "e075045d-7da5-414d-a656-a91f031cf8bf": "2025-10-30T16:25:44.0756453+08:00",
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "System.Runtime",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "线程池完成项数 - 线程池已处理的工作项数量，反映处理吞吐量",
            "authority_type": null
        },
        {
            "resource_detail_id": "c8633956-7122-4049-92eb-214d07aab8ef",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "王华川",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/3 15:22:27",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "alloc-rate",
            "detail_name": "alloc-rate",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "systemruntime_alloc_rate_bytes",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Allocation Rate",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "内存分配速率",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": "B",
            "d2b53d96-642a-4e08-a68a-27572aa97935": "比率(Rate)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "677945904",
            "e075045d-7da5-414d-a656-a91f031cf8bf": "2025-10-30T16:25:44.0756507+08:00",
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "System.Runtime",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "内存分配速率 - 每秒在托管堆上分配的内存字节数，高值会触发频繁GC",
            "authority_type": null
        },
        {
            "resource_detail_id": "a62c8816-7ca4-48df-856f-a011eb4b868b",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "王华川",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/3 15:23:26",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "active-timer-count",
            "detail_name": "active-timer-count",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "systemruntime_active_timer_count",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Number of Active Timers",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "活动计时器数量",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": "指标(Metric)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "104",
            "e075045d-7da5-414d-a656-a91f031cf8bf": "2025-10-30T16:25:44.0756585+08:00",
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "System.Runtime",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "活跃计时器数 - 系统中当前活动的计时器数量，用于周期性任务调度",
            "authority_type": null
        },
        {
            "resource_detail_id": "b94f66a7-4a16-4e43-83b4-5d1afccc6b54",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "王华川",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/3 15:25:15",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "gc-committed",
            "detail_name": "gc-committed",
            "f27d5da0-1803-42b5-b78f-021354d2186c": null,
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "GC Committed Bytes",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "GC 已提交字节数",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": "MB",
            "d2b53d96-642a-4e08-a68a-27572aa97935": "指标(Metric)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "7028.948992",
            "e075045d-7da5-414d-a656-a91f031cf8bf": "2025-10-30T16:25:44.07567+08:00",
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "System.Runtime",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "GC提交内存 - GC向操作系统申请并承诺的内存总量，通常大于实际使用量",
            "authority_type": null
        },
        {
            "resource_detail_id": "a7ba4b13-bcb9-4c07-99fe-706d308ddfa4",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "王华川",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/3 15:24:12",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "gc-fragmentation",
            "detail_name": "gc-fragmentation",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "systemruntime_gc_fragmentation_ratio",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "GC Fragmentation",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "GC 堆碎片率",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": "%",
            "d2b53d96-642a-4e08-a68a-27572aa97935": "指标(Metric)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "1.139491195615685",
            "e075045d-7da5-414d-a656-a91f031cf8bf": "2025-10-30T16:25:44.0756628+08:00",
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "System.Runtime",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "GC碎片化 - 堆内存中空闲块分散程度，高碎片化影响大对象分配",
            "authority_type": null
        },
        {
            "resource_detail_id": "a039616d-a117-4513-bcb9-6d79597f4269",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "王华川",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/3 15:33:31",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "exception-count",
            "detail_name": "exception-count",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "systemruntime_exception_count",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Exception Count",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "异常计数",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": "比率(Rate)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "0",
            "e075045d-7da5-414d-a656-a91f031cf8bf": "2025-10-30T16:26:04.0666338+08:00",
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "System.Runtime",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "异常计数 - 保持0，应用程序持续稳定运行",
            "authority_type": null
        },
        {
            "resource_detail_id": "c37a8a19-c01e-42a7-8c60-6d621d87fc0b",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "王华川",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/3 15:34:53",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "time-in-gc",
            "detail_name": "time-in-gc",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "systemruntime_time_in_gc_ratio",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "% Time in GC since last GC",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "自上次 GC 后在 GC 中所花时间百分比",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": "%",
            "d2b53d96-642a-4e08-a68a-27572aa97935": "指标(Metric)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "2",
            "e075045d-7da5-414d-a656-a91f031cf8bf": "2025-10-30T16:26:04.0666397+08:00",
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "System.Runtime",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "GC时间占比 - 增加到2%，最近GC操作耗时相对较多",
            "authority_type": null
        },
        {
            "resource_detail_id": "cb1b7496-a208-4e60-a66f-b8c2af31e465",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "王华川",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/3 15:35:59",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "gen-0-size",
            "detail_name": "gen-0-size",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "systemruntime_gen_0_size_bytes",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Gen 0 Size",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "第 0 代大小",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": "B",
            "d2b53d96-642a-4e08-a68a-27572aa97935": "指标(Metric)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "212984",
            "e075045d-7da5-414d-a656-a91f031cf8bf": "2025-10-30T16:26:04.0666519+08:00",
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "System.Runtime",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "第0代大小 - 显著减少到213KB，刚完成第0代GC回收",
            "authority_type": null
        },
        {
            "resource_detail_id": "a3da9217-7e6e-4333-9fff-04966bb5b42b",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "王华川",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/3 15:36:57",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "gen-1-size",
            "detail_name": "gen-1-size",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "systemruntime_gen_1_size_bytes",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Gen 1 Size",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "第 1 代大小",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": "B",
            "d2b53d96-642a-4e08-a68a-27572aa97935": "指标(Metric)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "248024",
            "e075045d-7da5-414d-a656-a91f031cf8bf": "2025-10-30T16:26:04.066657+08:00",
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "System.Runtime",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "第1代大小 - 从248KB微变到248KB，变化很小",
            "authority_type": null
        },
        {
            "resource_detail_id": "c60f1444-41c1-4e2a-a1e9-e29ff6a65c3c",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "王华川",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/3 15:37:46",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "gen-2-size",
            "detail_name": "gen-2-size",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "systemruntime_gen_2_size_bytes",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Gen 2 Size",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "第 2 代大小",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": "B",
            "d2b53d96-642a-4e08-a68a-27572aa97935": "指标(Metric)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "453600",
            "e075045d-7da5-414d-a656-a91f031cf8bf": "2025-10-30T16:26:04.0666621+08:00",
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "System.Runtime",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "第2代大小 - 保持453KB不变，长期对象未被触及",
            "authority_type": null
        },
        {
            "resource_detail_id": "a7ff4f2b-e010-4fd3-9943-ad15c8e2a0b0",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "王华川",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/3 15:38:36",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "loh-size",
            "detail_name": "loh-size",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "systemruntime_loh_size_bytes",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "LOH Size",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "大对象堆 (LOH) 大小",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": "B",
            "d2b53d96-642a-4e08-a68a-27572aa97935": "指标(Metric)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "58005384 ",
            "e075045d-7da5-414d-a656-a91f031cf8bf": "2025-10-30T16:26:04.0666676+08:00",
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "System.Runtime",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "大对象堆大小 - 从1.54GB大幅增长到2.15GB，新分配大量大对象",
            "authority_type": null
        },
        {
            "resource_detail_id": "fa4b3452-f3ae-4213-9fd6-838712e92ba3",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "王华川",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/3 15:39:39",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "poh-size",
            "detail_name": "poh-size",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "systemruntime_poh_size_bytes",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "POH (Pinned Object Heap) Size",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "固定对象堆 (POH) 大小",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": "B",
            "d2b53d96-642a-4e08-a68a-27572aa97935": "指标(Metric)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "32712",
            "e075045d-7da5-414d-a656-a91f031cf8bf": "2025-10-30T16:26:04.0666734+08:00",
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "System.Runtime",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "固定对象堆大小 - 保持32KB稳定，固定对象管理良好",
            "authority_type": null
        },
        {
            "resource_detail_id": "d6977dae-da30-48e1-881b-f9fc2c3a1164",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "王华川",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/3 15:40:20",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "assembly-count",
            "detail_name": "assembly-count",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "systemruntime_assembly_count",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Number of Assemblies Loaded",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "已加载程序集数",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": "指标(Metric)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "21",
            "e075045d-7da5-414d-a656-a91f031cf8bf": "2025-10-30T16:26:04.0666797+08:00",
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "System.Runtime",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "程序集数量 - 保持21个，应用程序域稳定",
            "authority_type": null
        },
        {
            "resource_detail_id": "b4bc44b3-fe12-4ea2-b46c-3410f2d082a4",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "王华川",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/3 15:41:10",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "il-bytes-jitted",
            "detail_name": "il-bytes-jitted",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "systemruntime_il_bytes_jitted_bytes",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "IL Bytes Jitted",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "已 JIT 编译的 IL 字节数",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": "B",
            "d2b53d96-642a-4e08-a68a-27572aa97935": "指标(Metric)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "144226",
            "e075045d-7da5-414d-a656-a91f031cf8bf": "2025-10-30T16:26:04.0666856+08:00",
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "System.Runtime",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "JIT编译IL字节数 - 保持稳定，无新方法需要编译",
            "authority_type": null
        },
        {
            "resource_detail_id": "faf47acf-b135-406e-8a8c-d4b3506068f9",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "王华川",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/3 15:41:54",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "methods-jitted-count",
            "detail_name": "methods-jitted-count",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "systemruntime_methods_jitted_count",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Number of Methods Jitted",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "已 JIT 编译的方法数",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": "指标(Metric)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "1292",
            "e075045d-7da5-414d-a656-a91f031cf8bf": "2025-10-30T16:26:04.066692+08:00",
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "System.Runtime",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "JIT编译方法数 - 保持1292个，JIT编译活动暂停",
            "authority_type": null
        },
        {
            "resource_detail_id": "ab86afee-cb86-4678-83e7-48ea52cc0bf5",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "王华川",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/3 15:42:48",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "time-in-jit",
            "detail_name": "time-in-jit",
            "f27d5da0-1803-42b5-b78f-021354d2186c": null,
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Time spent in JIT",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "JIT 编译耗时",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": "ms",
            "d2b53d96-642a-4e08-a68a-27572aa97935": "比率(Rate)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "0",
            "e075045d-7da5-414d-a656-a91f031cf8bf": "2025-10-30T16:26:04.0666974+08:00",
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "System.Runtime",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "JIT编译时间 - 归零，近期无JIT编译活动",
            "authority_type": null
        },
        {
            "resource_detail_id": "e2018520-96fd-49f2-ba5a-4fb2577ef150",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "陈丹",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/4 15:31:14",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "connections-timed-out",
            "detail_name": "connections-timed-out",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "microsoftaspnetcorehttpconnections_connections_timed_out",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Connections Timed Out",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "超时的连接数",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": "比率(Rate)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "0",
            "e075045d-7da5-414d-a656-a91f031cf8bf": null,
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "microsoft.aspnetcore.http.connections",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "每秒因超时而关闭的连接数。 这是一个重要的错误/健康指标。",
            "authority_type": null
        },
        {
            "resource_detail_id": "e01d1990-5f80-4eb9-8737-f9300880ed47",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "陈丹",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/4 15:32:18",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "requests-per-second",
            "detail_name": "requests-per-second",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "microsoftaspnetcorehosting_requests_per_second",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Requests per Second",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "每秒请求数",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": "比率(Rate)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "145.7",
            "e075045d-7da5-414d-a656-a91f031cf8bf": "2025-10-30T16:25:44.0754982+08:00",
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "microsoft.aspnetcore.serverkestrel",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "每秒处理的请求数。 这是最直接、最经典的 \"Request Rate\" 指标。它反映了应用程序在单位时间内的吞吐能力。",
            "authority_type": null
        },
        {
            "resource_detail_id": "a96a6a29-3f5f-41a2-8f46-9c58956df21a",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "陈丹",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/4 15:27:18",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "connections-duration",
            "detail_name": "connections-duration",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "microsoftaspnetcorehttpconnections_connections_duration_ms",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Connections Duration",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "连接持续时间",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": "ms",
            "d2b53d96-642a-4e08-a68a-27572aa97935": "指标(Metric)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "0",
            "e075045d-7da5-414d-a656-a91f031cf8bf": null,
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "microsoft.aspnetcore.http.connections",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "连接存续的平均时间。 这是一个关键的性能与行为指标。",
            "authority_type": null
        },
        {
            "resource_detail_id": "f676b421-2712-434f-92e3-db0d3b1e5321",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "陈丹",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/4 15:29:44",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "current-connections",
            "detail_name": "current-connections",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "microsoftaspnetcorehttpconnections_current_connections",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Current Connections",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "当前连接数",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": "指标(Metric)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "17",
            "e075045d-7da5-414d-a656-a91f031cf8bf": null,
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "microsoft.aspnetcore.htt.pconnections",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "当前处于活跃状态的连接总数。 这是最直接的负载指标。",
            "authority_type": null
        },
        {
            "resource_detail_id": "c02c5071-4062-439b-a734-895ff3eb0ec0",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "陈丹",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/4 15:32:03",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "connections-stopped",
            "detail_name": "connections-stopped",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "microsoftaspnetcorehttpconnections_connections_stopped",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Connections Stopped",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "已停止的连接数",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": "比率(Rate)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "20",
            "e075045d-7da5-414d-a656-a91f031cf8bf": null,
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "microsoft.aspnetcore.http.connections",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "每秒被停止的连接总数（无论正常或异常）。 这是一个连接终结的汇总指标。",
            "authority_type": null
        },
        {
            "resource_detail_id": "ab601bbd-374f-4b1e-9828-eddcc864bc51",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "陈丹",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/4 15:32:46",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "connections_started",
            "detail_name": "connections_started",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "microsoftaspnetcorehttpconnections_connections_started",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Connections Started",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "已启动的连接数",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": "比率(Rate)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "29",
            "e075045d-7da5-414d-a656-a91f031cf8bf": null,
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "microsoft.aspnetcore.http.connections",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "每秒新建立的连接数量。",
            "authority_type": null
        },
        {
            "resource_detail_id": "fa34715e-5910-4e6f-ac0b-1d4c7cc3ef8b",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "陈丹",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/4 15:32:53",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "total-requests",
            "detail_name": "total-requests",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "microsoftaspnetcorehosting_total_requests",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Total Requests",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "请求总数",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": "求和(Sum)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "100",
            "e075045d-7da5-414d-a656-a91f031cf8bf": null,
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "microsoft.aspnetcore.serverkestrel",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "自应用程序启动以来处理的请求总数。 这个值是累加的，通过计算其在不同时间点的差值并除以时间间隔，也可以推算出平均请求速率。",
            "authority_type": null
        },
        {
            "resource_detail_id": "a03015ea-52e2-4930-831e-5ca8dd85a68a",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "陈丹",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/4 15:33:15",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "current-requests",
            "detail_name": "current-requests",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "microsoftaspnetcorehosting_current_requests",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Current Requests",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "当前请求数",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": "指标(Metric)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "8",
            "e075045d-7da5-414d-a656-a91f031cf8bf": "2025-10-30T16:25:44.0755433+08:00",
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "microsoft.aspnetcore.serverkestrel",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "当前正在被处理的并发请求数。 这个指标反映了服务器的瞬时负载。如果这个数值持续很高，说明服务器正在全力工作，可能存在瓶颈。",
            "authority_type": null
        },
        {
            "resource_detail_id": "eb44de4c-51c2-4545-b556-bbd850c80d32",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "陈丹",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/4 16:04:40",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "http20-requests-queue-duration",
            "detail_name": "http20-requests-queue-duration",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "systemnethttp_http20_requests_queue_duration_ms",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Http20 Requests Queue Duration",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "HTTP/2 请求队列等待时间",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": "ms",
            "d2b53d96-642a-4e08-a68a-27572aa97935": "指标(Metric)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "0",
            "e075045d-7da5-414d-a656-a91f031cf8bf": null,
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "system.net.http",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "测量 HTTP/2 请求在发送前在连接队列中等待的平均时间。高值表示 HTTP/2 连接池饱和",
            "authority_type": null
        },
        {
            "resource_detail_id": "da97f221-1787-45e4-8814-a5a4be929795",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "陈丹",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/4 16:06:00",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "http11-requests-queue-duration",
            "detail_name": "http11-requests-queue-duration",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "systemnethttp_http11_requests_queue_duration_ms",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Http11 Requests Queue Duration",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "HTTP/1.1 请求队列等待时间",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": "ms",
            "d2b53d96-642a-4e08-a68a-27572aa97935": "指标(Metric)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "0",
            "e075045d-7da5-414d-a656-a91f031cf8bf": null,
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "system.net.http",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "测量 HTTP/1.1 请求在发送前在连接队列中等待的平均时间。高值表示 HTTP/1.1 连接池需要更多连接。",
            "authority_type": null
        },
        {
            "resource_detail_id": "b96bbed3-f636-469c-be22-4be4062aef27",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "陈丹",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/4 16:06:54",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "http20-connections-current-total",
            "detail_name": "http20-connections-current-total",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "systemnethttp_http20_connections_current_total",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Http20 Connections Current Total",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "HTTP/2 当前连接总数",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": "指标(Metric)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "0",
            "e075045d-7da5-414d-a656-a91f031cf8bf": null,
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "system.net.http",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "所有主机的活跃 HTTP/2 连接数。HTTP/2 连接是多路复用的（一个连接可并行处理多个请求）。",
            "authority_type": null
        },
        {
            "resource_detail_id": "cf8ec553-bdda-4caa-b58c-b4dfe7d5e0d9",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "陈丹",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/4 16:07:45",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "http11-connections-current-total",
            "detail_name": "http11-connections-current-total",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "systemnethttp_http11_connections_current_total",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Http11 Connections Current Total",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "HTTP/1.1 当前连接总数",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": "指标(Metric)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "0",
            "e075045d-7da5-414d-a656-a91f031cf8bf": null,
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "system.net.http",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "所有主机的活跃 HTTP/1.1 连接数。HTTP/1.1 连接是非多路复用的（每个请求需要独立连接或等待连接空闲）。",
            "authority_type": null
        },
        {
            "resource_detail_id": "e1b41840-c786-42cb-90d1-496f65480feb",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "陈丹",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/4 16:08:24",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "current-requests",
            "detail_name": "current-requests",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "systemnethttp_current_requests",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Current Requests",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "当前请求数",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": "指标(Metric)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "0",
            "e075045d-7da5-414d-a656-a91f031cf8bf": null,
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "system.net.http",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "服务器当前正在活跃处理的并发请求数量。反映服务器的实时负载。",
            "authority_type": null
        },
        {
            "resource_detail_id": "a662f64a-4129-4162-bb99-cfa832a1339a",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "陈丹",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/4 16:09:46",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "requests-failed-rate",
            "detail_name": "requests-failed-rate",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "systemnethttp_requests_failed_rate",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Requests Failed Rate",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "请求失败率",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": "指标(Metric)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "0",
            "e075045d-7da5-414d-a656-a91f031cf8bf": null,
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "system.net.http",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "每秒处理失败的请求数量。反映服务的错误率。\n",
            "authority_type": null
        },
        {
            "resource_detail_id": "b05222d2-0015-446a-b0a5-2c03081911a8",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "陈丹",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/4 16:10:41",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "requests-failed",
            "detail_name": "requests-failed",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "systemnethttp_requests_failed",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Requests Failed",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "失败的请求数",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": "指标(Metric)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "0",
            "e075045d-7da5-414d-a656-a91f031cf8bf": null,
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "system.net.http",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "自服务器启动以来处理失败的请求累计总数。",
            "authority_type": null
        },
        {
            "resource_detail_id": "dbe87273-749f-4d2c-ae8d-759862d6fbf6",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "陈丹",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/4 16:11:51",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "requests-started-rate",
            "detail_name": "requests-started-rate",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "systemnethttp_requests_started_rate",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Requests Started Rate",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "请求启动速率",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": "指标(Metric)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "0",
            "e075045d-7da5-414d-a656-a91f031cf8bf": null,
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "system.net.http",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "每秒新接收到的请求数量（QPS）。反映入口流量水平。",
            "authority_type": null
        },
        {
            "resource_detail_id": "bf2f751c-976f-49a5-884f-81e0fc9d49db",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "陈丹",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/4 16:12:31",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "requests-started",
            "detail_name": "requests-started",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "systemnethttp_requests_started",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Requests Started",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "已启动的请求数",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": "指标(Metric)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": null,
            "e075045d-7da5-414d-a656-a91f031cf8bf": null,
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "system.net.http",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "自服务器启动以来接收到的请求累计总数。",
            "authority_type": null
        },
        {
            "resource_detail_id": "eead43d7-57c6-49a1-b585-68807d7da4c7",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "陈丹",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/4 16:14:44",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "current-upgraded-requests",
            "detail_name": "current-upgraded-requests",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "microsoftaspnetcoreserverkestrel_current_upgraded_requests",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Current Upgraded Requests",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "当前已升级的请求数",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": "指标(Metric)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": null,
            "e075045d-7da5-414d-a656-a91f031cf8bf": null,
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "microsoft.aspnetcore.server.kestrel",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "已从 HTTP 升级到 WebSocket 或其他协议的连接数。这些连接是长连接，会持续占用服务器资源。",
            "authority_type": null
        },
        {
            "resource_detail_id": "b2664061-31f6-4ce9-b051-397637748f94",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "陈丹",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/4 16:15:53",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "request-queue-length",
            "detail_name": "request-queue-length",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "microsoftaspnetcoreserverkestrel_request_queue_length",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Request Queue Length",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "请求队列长度",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": "指标(Metric)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": null,
            "e075045d-7da5-414d-a656-a91f031cf8bf": null,
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "microsoft.aspnetcore.server.kestrel",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "在 HTTP 服务器队列中等待被处理的请求数量。高值表示服务器处理能力不足。",
            "authority_type": null
        },
        {
            "resource_detail_id": "cfa60bcc-1c2d-4e5a-a180-ae8e008370ba",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "陈丹",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/4 16:16:35",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "connection-queue-length",
            "detail_name": "connection-queue-length",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "microsoftaspnetcoreserverkestrel_connection_queue_length",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Connection Queue Length",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "连接队列长度",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": null,
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": null,
            "e075045d-7da5-414d-a656-a91f031cf8bf": null,
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "microsoft.aspnetcore.server.kestrel",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "在 TCP 层等待被 HTTP 服务器接受的连接数量。反映服务器接受新连接的能力。",
            "authority_type": null
        },
        {
            "resource_detail_id": "bc1887cb-0288-4d7e-878b-4a4fc43c5810",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "陈丹",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/4 16:17:28",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "current-connections",
            "detail_name": "current-connections",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "microsoftaspnetcoreserverkestrel_current_connections",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Current Connections",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "当前连接数",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": null,
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "1",
            "e075045d-7da5-414d-a656-a91f031cf8bf": null,
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "microsoft.aspnetcore.server.kestrel",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "服务器当前维护的所有活跃网络连接总数（包括 HTTP、WebSocket、原始 TCP 等）。",
            "authority_type": null
        },
        {
            "resource_detail_id": "c8b54599-e089-4c6a-8fd9-ed3c919b0a1b",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "陈丹",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/4 16:18:32",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "failed-tls-handshakes",
            "detail_name": "failed-tls-handshakes",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "microsoftaspnetcoreserverkestrel_failed_tls_handshakes",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Failed Tls Handshakes",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "失败的 TLS 握手数",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": null,
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "2",
            "e075045d-7da5-414d-a656-a91f031cf8bf": null,
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "microsoft.aspnetcore.server.kestrel",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "TLS 握手失败的累计次数。可能由于证书问题、协议不匹配或客户端错误。",
            "authority_type": null
        },
        {
            "resource_detail_id": "ab3c012c-f31e-4ebc-aa5d-05ced8c22b53",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "陈丹",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/4 16:19:26",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "current-tls-handshakes",
            "detail_name": "current-tls-handshakes",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "microsoftaspnetcoreserverkestrel_current_tls_handshakes",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Current Tls Handshakes",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "当前 TLS 握手数",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": null,
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": null,
            "e075045d-7da5-414d-a656-a91f031cf8bf": null,
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "microsoft.aspnetcore.server.kestrel",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "正在进行 TLS 协商的连接数量。TLS 握手是 CPU 密集型操作。",
            "authority_type": null
        },
        {
            "resource_detail_id": "fcc46e47-3148-499c-8334-549c240a181e",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "陈丹",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/4 16:20:24",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "total-tls-handshakes",
            "detail_name": "total-tls-handshakes",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "microsoftaspnetcoreserverkestrel_total_tls_handshakes",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Total Tls Handshakes",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "TLS 握手总数",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": null,
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "4",
            "e075045d-7da5-414d-a656-a91f031cf8bf": null,
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "microsoft.aspnetcore.server.kestrel",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "自服务器启动以来累计完成的 TLS 握手次数。",
            "authority_type": null
        },
        {
            "resource_detail_id": "d50852fb-ae79-4161-a5d2-f59adfdc2a8b",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "陈丹",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/4 16:21:19",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "tls-handshakes-per-second",
            "detail_name": "tls-handshakes-per-second",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "microsoftaspnetcoreserverkestrel_tls_handshakes_per_second",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Tls Handshakes Per Second",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "每秒 TLS 握手数",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": null,
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": null,
            "e075045d-7da5-414d-a656-a91f031cf8bf": null,
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "microsoft.aspnetcore.server.kestrel",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "每秒完成的TLS 握手数量。高值表示大量新安全连接建立。",
            "authority_type": null
        },
        {
            "resource_detail_id": "be6b8908-c8e0-49b1-8f42-80901d26b01f",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "陈丹",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/4 16:22:03",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "total-connections",
            "detail_name": "total-connections",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "microsoftaspnetcoreserverkestrel_total_connections",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Total Connections",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "连接总数",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": null,
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": null,
            "e075045d-7da5-414d-a656-a91f031cf8bf": null,
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "microsoft.aspnetcore.server.kestrel",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "自服务器启动以来累计建立的连接数。反映服务器的历史负载。",
            "authority_type": null
        },
        {
            "resource_detail_id": "ce19624e-782d-4671-82ae-82afe5ec43f0",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "陈丹",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/4 16:22:44",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "connections-per-second",
            "detail_name": "connections-per-second",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "microsoftaspnetcoreserverkestrel_connections_per_second",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Connections Per Second",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "每秒连接数",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": null,
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": null,
            "e075045d-7da5-414d-a656-a91f031cf8bf": null,
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "microsoft.aspnetcore.server.kestrel",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "每秒建立的新连接数量。反映客户端的连接频率和连接复用效果。",
            "authority_type": null
        },
        {
            "resource_detail_id": "e3f85d79-d548-4dd1-8ed5-6b23a58cde9c",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "陈丹",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/4 16:23:49",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "datagrams-sent",
            "detail_name": "datagrams-sent",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "systemnetsockets_datagrams_sent",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Datagrams Sent",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "已发送数据报",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": null,
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": null,
            "e075045d-7da5-414d-a656-a91f031cf8bf": null,
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "system.net.sockets",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "通过 UDP 协议发送的数据报数量。",
            "authority_type": null
        },
        {
            "resource_detail_id": "f5f82f76-4d14-4f81-aed0-819f53ca856d",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "陈丹",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/4 16:24:27",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "datagrams-received",
            "detail_name": "datagrams-received",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "systemnetsockets_datagrams_received",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Datagrams Received",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "已接收数据报",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": null,
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": null,
            "e075045d-7da5-414d-a656-a91f031cf8bf": null,
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "system.net.sockets",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "通过 UDP 协议接收的数据报数量。",
            "authority_type": null
        },
        {
            "resource_detail_id": "ceef9e9e-00dc-4429-92d4-ef020da0a51b",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "陈丹",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/4 16:25:00",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "bytes-sent",
            "detail_name": "bytes-sent",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "systemnetsockets_bytes_sent",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Bytes Sent",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "发送字节数",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": "指标(Metric)",
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "188511",
            "e075045d-7da5-414d-a656-a91f031cf8bf": null,
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "system.net.sockets",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "服务器发送的网络字节总数。反映出口流量。",
            "authority_type": null
        },
        {
            "resource_detail_id": "cc89ceaf-7231-4357-9fa1-92daea7de5b8",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "陈丹",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/4 16:27:42",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "bytes-received",
            "detail_name": "bytes-received",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "systemnetsockets_bytes_received",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Bytes Received",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "接收字节数",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": null,
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "167032",
            "e075045d-7da5-414d-a656-a91f031cf8bf": null,
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "system.net.sockets",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "服务器接收的网络字节总数。反映入口流量。",
            "authority_type": null
        },
        {
            "resource_detail_id": "dad696bf-5976-419f-b7da-fe92671926a7",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "陈丹",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/4 16:28:33",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "incoming-connections-established",
            "detail_name": "incoming-connections-established",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "systemnetsockets_incoming_connections_established",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Incoming Connections Established",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "建立的入站连接数",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": null,
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": "4",
            "e075045d-7da5-414d-a656-a91f031cf8bf": null,
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "system.net.sockets",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "已建立的传入连接数，即当前有多少个来自客户端的连接已经成功建立到你的服务器或服务上。",
            "authority_type": null
        },
        {
            "resource_detail_id": "a6e8318a-5f97-4b03-907d-d500c077aee8",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "陈丹",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/4 16:29:23",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "outgoing-connections-established",
            "detail_name": "outgoing-connections-established",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "systemnetsockets_outgoing_connections_established",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Outgoing Connections Established",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "建立的出站连接数",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": null,
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": null,
            "e075045d-7da5-414d-a656-a91f031cf8bf": null,
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "system.net.sockets",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "已建立的传出连接数，即你的服务器或服务主动发起并已成功建立的、连接到外部目标（如数据库、第三方API、其他微服务等）的连接数量。",
            "authority_type": null
        },
        {
            "resource_detail_id": "d6f1d5e4-8900-4939-8f9c-9113d089bbfc",
            "resource_view_id": "17a2ab6d-513d-4c50-9707-5d6fdc806f18",
            "resource_type_id": "efde4564-6bc3-4cf9-af4c-2c09a21f9aef",
            "is_edit": true,
            "b4a44093-b5e7-4a92-a33c-bb495d188ef6": "陈丹",
            "966b31b3-7e11-401f-b9cc-d34407a89769": "2025/11/4 16:30:15",
            "a8ec9d12-1ded-4476-8b87-9531c37d9b58": "failed-requests",
            "detail_name": "failed-requests",
            "f27d5da0-1803-42b5-b78f-021354d2186c": "microsoftaspnetcorehosting_failed_requests",
            "c1e4dd85-9241-4d70-b720-0aa8686b2483": "Failed Requests",
            "fd530e52-624b-4479-b8ac-7f5972591c56": "失败的请求数",
            "ca2f2a74-bc27-4d49-8d2f-f758a2d597b1": null,
            "d2b53d96-642a-4e08-a68a-27572aa97935": null,
            "b055dc5d-3a3f-48e8-8f11-8946ca1d829e": null,
            "e075045d-7da5-414d-a656-a91f031cf8bf": null,
            "ddd93528-7ef0-4d0c-9bc0-53e20a929ca3": "microsoft.aspnetcore.hosting",
            "ca799955-7352-4dd4-8d3e-a0da41d9fc32": "失败的请求数，即客户端向你的服务发起请求，但由于某种原因未能成功处理的请求数量。",
            "authority_type": null
        }
    ]

    /**渲染事件（执行html渲染） */
    Render() {
        const _this = this;
        this.container.innerHTML = `<div class="zl-monitor-container">
                                            <div class="zl-monitor-row">
                                                <div class="zl-monitor-left">
                                                    <div class="zl-monitor-filter">
                                                        <div class="zl-monitor-item">
                                                            <div class="zl-monitor-label">应用进程:</div>
                                                            <div class="zl-monitor-col">
                                                                <select class="zl-monitor-select process"></select>
                                                            </div>
                                                        </div><button class="zl-btn zl-primary btn-clear">确定</button>
                                                    </div>
                                                    <div class="zl-monitor-chart zl-monitor-charts">数据图表</div>
                                                </div>
                                                <div class="zl-monitor-right">
                                                    <div class="zl-monitor-list">
                                                        <div class="zl-monitor-list-header">
                                                            <div class="zl-monitor-list-tr">
                                                                <div class="zl-monitor-list-item">指标</div>
                                                                <div class="zl-monitor-list-item">指标名</div>
                                                            </div>
                                                        </div>
                                                        <div class="zl-monitor-list-body">
                                                            <div class="zl-monitor-list-tr">
                                                                <div class="zl-monitor-list-item">
                                                                    <input type="checkbox" class="zl-monitor-list-checkbox">
                                                                </div>
                                                                <div class="zl-monitor-list-item">指标名</div>
                                                            </div>
                                                            <div class="zl-monitor-list-tr">
                                                                <div class="zl-monitor-list-item">
                                                                    <input type="checkbox" class="zl-monitor-list-checkbox">
                                                                </div>
                                                                <div class="zl-monitor-list-item">指标名</div>
                                                            </div>
                                                            <div class="zl-monitor-list-tr">
                                                                <div class="zl-monitor-list-item">
                                                                    <input type="checkbox" class="zl-monitor-list-checkbox">
                                                                </div>
                                                                <div class="zl-monitor-list-item">指标名</div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>`;
        if (this.hidTable !== true) {
            this.#initProcessSelect();
        } else {
            this.container.querySelector(".zl-monitor-filter").classList.add("zl-monitor-hidden");
            this.container.querySelector(".zl-monitor-right").classList.add("zl-monitor-hidden");
        }
        if (this.#InitChart() === false) {
            return;
        }

        const btnClear = this.container.querySelector(".btn-clear");
        btnClear.addEventListener("click", () => {
            _this.#cacheChartData = [];
            _this.#firstDrawData = true;
            if (_this.#GetChartData() === false) {
                return;
            };
        })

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

    GetCacheChartData() {
        return this.#cacheChartData;
    }

    Destroy() {
        clearInterval(this.#timer);
        this.chart.clear();
        this.chart?.dispose();
    }

    /**
     * 初始化图形
     */
    #InitChart() {
        const _this = this;
        if (!this.chart) {
            this.chart = echarts.init(this.container.querySelector(".zl-monitor-chart"));
            //echarts随浏览器大小改变而改变
            new ResizeObserver(() => {
                _this.chart.resize();
            }).observe(_this.container);
        }

        if (this.#GetChartData() === false) {
            return false;
        };
        this.#timer = setInterval(function () {
            if (_this.#GetChartData() === false) {
                clearInterval(_this.#timer);
                return false;
            };
        }, 10000)
    }

    /**
     * 选中指标项改变时调用
     * @param {*} data 指标数据
     */
    #SelectItemChanged(selectItems) {
        this.#chartYAxes = [];
        this.#chartSeries = [];
        //根据选中的指标生成对应数量的Y轴，因为数据的单位不一样，所以一个指标要使用一个Y轴
        selectItems.forEach((item, index) => {
            const findYAxes = this.#chartYAxes.find(m => m.itemName === item);
            if (!findYAxes) {
                this.#chartYAxes.push({
                    itemName: item,
                    type: 'value',
                    boundaryGap: [0, '100%'],
                    splitLine: {
                        show: index === 0 ? true : false //只显示一个Y轴切割线，不然看起来很乱
                    },
                    axisTick: {
                        show: false
                    },
                    axisLabel: {
                        show: false
                    }
                });
            }
        });

        //根据选中的指标生成对应数量的series
        selectItems.forEach((item, index) => {
            const findSeries = this.#chartSeries.find(m => m.name === item);
            if (!findSeries) {
                this.#chartSeries.push({
                    name: item,
                    type: 'line',
                    yAxisIndex: index,
                    showSymbol: false,  //不显示数据点
                    data: [],
                    lineStyle: {
                        width: 1
                    }
                });
            }
        });
        this.#ChangeChartData();
    }

    /**
     * 调用API获取图表数据
     * @returns 
     */
    #GetChartData() {
        let data = [];
        if (!this.udsIp) return;
        let result = hrsGet(`/api/Monitor/GetMonitorDataByMetrics?ip=${this.udsIp}`, `http://${this.udsIp}:8999`);
        if (result.Success == false) {
            this.container.querySelector(".zl-monitor-chart").innerHTML = `<div style="color:red;width: 100%;height: 100%;display: flex
;justify-content: center;align-items: center;">${result.Msg || "无法获取监控数据"}</div>`
            return false;
        } else {
            data = result;
            data = this.#PromToJson(data);
        };
        data = Object.groupBy(data, item => item.name);
        for (let key in data) {
            const findCacheData = this.#cacheChartData[key];
            if (findCacheData) {
                //避免重复数据
                data[key].forEach(oneData => {
                    const findData = findCacheData.find(m => m.time === oneData.time);
                    if (!findData) {
                        //只缓存100个点的数据，避免数据量太大导致图表卡顿
                        if (findCacheData.length >= 100) {
                            findCacheData.shift();
                        }
                        findCacheData.push(oneData);
                    }
                });
            } else {
                this.#cacheChartData[key] = data[key];
            }
        }
        if (this.hidTable) {
            const selectItems = [];
            for (let key in data) {
                const findItem = this.#itemTableData.find(m => m["c1e4dd85-9241-4d70-b720-0aa8686b2483"] === key);
                if (selectItems.indexOf(key) === -1 && findItem) {
                    selectItems.push(key);
                }
            }
            this.#SelectItemChanged(selectItems)
        } else {
            this.#initIndicatorItemTableEle(data);
        }
        this.#ChangeChartData();
    }

    /**
     * 更新图表数据
     */
    #ChangeChartData() {
        let xAxisData = [];
        for (let key in this.#cacheChartData) {
            const findSeries = this.#chartSeries.find(m => m.name === key);
            if (findSeries) {
                let data = [];
                const findItem = this.#itemTableData.find(m => m["c1e4dd85-9241-4d70-b720-0aa8686b2483"] === key);
                this.#cacheChartData[key].forEach(oneData => {
                    const itemValue = [oneData.time, oneData.value];
                    if (findItem) {
                        itemValue.push(findItem["ca2f2a74-bc27-4d49-8d2f-f758a2d597b1"] ?? "");
                    }
                    data.push(itemValue);
                    if (!xAxisData.includes(oneData.time)) {
                        xAxisData.push(oneData.time);
                    }
                });
                findSeries.data = data;
            }
        }
        this.chart.clear();
        if (xAxisData.length > 0 && this.#chartSeries.length > 0 && this.#chartYAxes.length > 0) {
            xAxisData.sort(function (a, b) {
                return new Date(a) - new Date(b);
            })
            const option = {
                animation: false,
                grid: {
                    left: 10,
                    right: 10,
                    top: 0,
                    bottom: 0,
                },
                legend: {
                    show: false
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
                    data: xAxisData,
                    boundaryGap: false,
                    splitLine: {
                        show: true
                    },
                    axisLabel: {
                        show: true,
                        color: 'var(--BodyText)',
                        color_var: 'var(--BodyText)',
                        formatter: function (value) {
                            //只显示时分秒，且每个字段都补0
                            const date = new Date(value);
                            return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}:${date.getSeconds().toString().padStart(2, '0')}`
                        }
                    }
                },
                yAxis: this.#chartYAxes,
                series: this.#chartSeries
            }
            this.chart.setOption(option);
        }

    }

    /**
     * 解析数据
     * @param {*} promText 
     * @returns 
     */
    #PromToJson(promText) {
        const data = [];
        let currentMetric = null;
        const unprocessedLines = []; // 存储未匹配的行（用于调试）

        // 按行分割，保留所有非空行（仅过滤纯空行）
        const lines = promText
            .split('\n')
            .map(line => line.trim())
            .filter(line => line !== '');

        // 调整正则：支持指标名中的特殊字符（如.），数值支持整数/小数
        const helpReg = /^# HELP (\S+) (.*)$/; // \S+ 匹配非空白字符（支持.等）
        const typeReg = /^# TYPE (\S+) (\w+)$/;
        const dataReg = /^(\S+) (\d+(?:\.\d+)?) (\d+)$/;

        lines.forEach((line, index) => {
            let matched = false;

            // 匹配HELP行
            const helpMatch = line.match(helpReg);
            if (helpMatch) {
                const [, metricName, helpDesc] = helpMatch;
                if (currentMetric) {
                    data.push(currentMetric);
                }
                currentMetric = {
                    name: metricName,
                    help: helpDesc,
                    type: '',
                    datapoints: []
                };
                matched = true;
            }

            // 匹配TYPE行
            if (!matched && currentMetric) {
                const typeMatch = line.match(typeReg);
                if (typeMatch) {
                    const [, metricName, metricType] = typeMatch;
                    if (metricName === currentMetric.name) {
                        currentMetric.type = metricType;
                        matched = true;
                    }
                }
            }

            // 匹配数据行
            if (!matched && currentMetric) {
                const dataMatch = line.match(dataReg);
                if (dataMatch) {
                    const [, metricName, valueStr, timestampStr] = dataMatch;
                    if (metricName === currentMetric.name) {
                        currentMetric.datapoints.push({
                            value: Number(valueStr),
                            timestamp: Number(timestampStr)
                        });
                        matched = true;
                    }
                }
            }

            // 收集未匹配的行（用于调试）
            if (!matched) {
                unprocessedLines.push({ line, index });
            }
        });

        // 处理最后一个指标
        if (currentMetric) {
            data.push(currentMetric);
        }

        // 输出调试信息（可选）
        if (unprocessedLines.length > 0) {
            console.warn('存在未解析的行（可能格式错误）：', unprocessedLines);
        }

        const newData = [];
        const dateNow = new Date();
        //第一次绘制数据时，绘制所有的五个点，后续只绘制最新的一个点
        if (this.#firstDrawData) {
            this.#firstDrawData = false;
            data.forEach(oneData => {
                oneData.datapoints.forEach(datapoint => {
                    newData.push({
                        name: oneData.help,
                        value: datapoint.value,
                        time: `${dateNow.getFullYear()}-${dateNow.getMonth() + 1}-${dateNow.getDate()} ${new Date(datapoint.timestamp).toLocaleTimeString()}`,
                    })
                });
            });
        } else {
            data.forEach(oneData => {
                const lastDatapoint = oneData.datapoints[oneData.datapoints.length - 1];
                newData.push({
                    name: oneData.help,
                    value: lastDatapoint.value,
                    time: new Date().toLocaleString(),
                })
            });
        }
        return newData;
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

    /**
     * 初始化指标项表格元素
     * @param {*} dataIn 指标项数据
     */
    #initIndicatorItemTableEle(dataIn) {
        const unionData = Object.keys(dataIn).map(d => {
            const info = this.#itemTableData.find(a => a["c1e4dd85-9241-4d70-b720-0aa8686b2483"] === d);
            return info;
        }).filter(Boolean);
        if (this.#tableInstance) {
            this.#tableInstance.option('dataSource', unionData ?? []);
            return;
        }
        const ele = this.container.querySelector('.zl-monitor-list');
        this.#tableInstance = $(ele).dxDataGrid({
            dataSource: unionData ?? [],
            keyExpr: 'resource_detail_id',
            height: "100%",
            allowColumnReordering: true,
            showBorders: false,
            showRowLines: true,
            columnAutoWidth: true,
            allowColumnResizing: true,
            hoverStateEnabled: false,   //鼠标移动到行上时，不突出显示行
            columnResizingMode: "widget",//拖动改变列宽时，后面的列一起移动
            selection: {
                mode: 'multiple',
                showCheckBoxesMode: 'always'
            },
            paging: {
                enabled: false // 强制关闭分页
            },
            searchPanel: {
                visible: true,
                searchVisibleColumnsOnly: true   //只允许搜索看得见的列
            },
            noDataText: "",
            rowAlternationEnabled: false,
            scrolling: {
                mode: 'virtual',// this.#option.prop.虚拟加载 === true ? 'virtual' : 'standard',
                scrollByContent: false,
                // useNative:true//滚动条一直显示，不隐藏
            },
            export: {
                enabled: false,
            },
            grouping: {
                texts: {
                    groupContinuesMessage: "",
                }
            },
            headerFilter: {  //数据筛选
                visible: true,
                allowSearch: true,
                texts: {
                    ok: "确定"
                }
            },
            columns: [
                {
                    dataField: "fd530e52-624b-4479-b8ac-7f5972591c56", caption: "显示名称", width: 200
                },
                {
                    dataField: "c1e4dd85-9241-4d70-b720-0aa8686b2483", caption: "指标", width: 200
                }
            ],
            focusedRowEnabled: false,
            // 编辑时配置
            editing: {
                confirmDelete: false
            },
            onSelectionChanged: (e) => {
                this.#onSelectionChanged(e);
            },
            onContentReady: (e) => {
                // 当网格内容准备就绪时，默认选中所有行
                e.component.selectAll();
                this.#tableInstance.option("onContentReady", null)
            }

        }).dxDataGrid('instance');
    }

    /**
     * 初始化进程选择框
     */
    #initProcessSelect() {
        const data = hrsGet('/api/Monitor/GetMonitorDataByProcesses?ip=' + this.udsIp, `http://${this.udsIp}:8999`);
        const ele = this.container.querySelector('.process');
        ele.innerHTML = data.map(a => `<option value=${a.pid}>${a.name}</option>`).join("");
        ele.addEventListener("change", (e) => {
            this.#UpdateMonitorConfig(e.currentTarget.selectedOptions[0].text)
        })
        if (data.length > 0) {
            this.#UpdateMonitorConfig(data[0].name);
        }
    }

    /**
     * 指标项选择改变事件
     * @param {*} e 事件对象
     */
    #onSelectionChanged(e) {
        const itemData = [];
        const selectItems = this.#tableInstance.getSelectedRowsData();
        selectItems.forEach(item => {
            if (itemData.indexOf(item["c1e4dd85-9241-4d70-b720-0aa8686b2483"]) == -1) {
                itemData.push(item["c1e4dd85-9241-4d70-b720-0aa8686b2483"]);
            }
        });
        this.#SelectItemChanged(itemData);
    }

    /**
     * 修改需要监控的进程
     * @param {*} progName 进程名称
     */
    #UpdateMonitorConfig(progName) {
        hrsGet(`/api/Monitor/UpdateMonitorConfig?targetProgram=${progName}`, `http://${this.udsIp}:8999`);
    }
}