import { ChartsPlugin } from "./chartsplugin.js?v=[import-ver]"

export class g6Plugin extends ChartsPlugin {
    constructor({ owner, iid, graphConfig, setting }) {
        DynamicLoad.LoadScript("/lib/g6/g6.min.js");

        super({ owner, iid, graphConfig, setting });
    }


    InitData(config) {

    }


    LoadCharts(ele) {
        let _this = this;

        const { Graph, NodeEvent } = G6;

        //销毁之前绘制的图形
        if (this._chartsInstance) this._chartsInstance.destroy();

        config.container = ele;

        //配置右键菜单插件
        config.plugins = [
            {
                type: 'contextmenu',
                // 只在节点上开启右键菜单，默认全部元素都开启
                enable: (e) => e.targetType === 'node',
                getContent: (e) => {
                    return _this.#getG6Menu(e);
                },
            },
        ];

        this._chartsInstance = new Graph(config);

        this._chartsInstance.render();

        this._chartsInstance.on(NodeEvent.CLICK, (e) => {
            //todo:g6节点点击事件...
        });
    }
    
    // 创建g6框架的右键菜单
    #getG6Menu(e) {
        const id = e.target.id;
        const node = e.target;
        const nodeData = this._chartsInstance.getNodeData(id);

        let menu = document.createElement("ul");
        menu.innerHTML = `
<li>查看详情</li>
<li class="g6-has-submenu">
  <span>加载子节点</span>
  <ul class="g6-submenu">
    <li >子节点1</li>
    <li>子节点2</li>
  </ul>
</li>
                        `;

        menu.addEventListener("click", (menuItem) => {
            //todo:右键菜单点击事件...

            console.log(nodeData);
        });

        return menu;
    }
}