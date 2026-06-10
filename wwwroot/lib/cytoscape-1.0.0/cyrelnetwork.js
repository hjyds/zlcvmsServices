//import "/lib/cytoscape/cytoscape.min.js"
//import "/lib/cytoscape/cytoscape-navigator.js"
//import "/lib/cytoscape/cytoscape-context-menus.js"
//import "/lib/cytoscape/cytoscape-node-html.js"
//import "/lib/cytoscape/cyrelnetwork.css"

export class cyrelnetwork {
    _options;
    _container;
    _cyContainer;
    _miniContainer;
    _menuOption;
    _contextMenu;
    _datas=[];
    _edges=[];
    _cy;

    _selectTextColor = "";
    _selectBorderColor = "#085a9b";// "rgb(8,90,155)";
    _selectBgColor = "";

    _nodeBgColor = "#627bca"; //"#738ddd";// "#5470c6";// "rgb(84, 112, 198)";
    _nodeBorderColor = "#15518a";// rgb(21,81,138)";
    _nodeTextColor = "white";

    _edgeTextColor = "gray";// "rgb(80,80,80)";
    _edgeLineColor = "gray";

    _lineWidth = 1;
    _highlightLineWidth = 2;
    constructor() {

    }

    get Cytoscape() {
        return this._cy;
    }

    get SelectNodes() {
        return this._cy.nodes(':selected');
    }

    get SelectEdges() {
        return this._cy.edges(':selected');
    }

    get Datas() {
        return this._datas;
    }

    get Links() {
        return this._edges;
    }

    get Nodes() {
        return this._cy.nodes();
    }

    #rgbaToHex(rgba) {
        // 去掉 rgba( 和 )，并按逗号分割
        var parts = "";
        if (rgba.startsWith('rgba(')) {
            parts = rgba.replace('rgba(', '').replace(')', '').split(',');
        }
        else {
            parts = rgba.replace('rgb(', '').replace(')', '').split(',');
        }

        // 提取 r, g, b, a 值
        const r = parseInt(parts[0].trim(), 10);
        const g = parseInt(parts[1].trim(), 10);
        const b = parseInt(parts[2].trim(), 10);
        // const a = parseFloat(parts[3].trim()); // 如果需要处理透明度

        // 将 r, g, b 转换为两位的 16 进制字符串
        const toHex = (component) => component.toString(16).padStart(2, '0');

        // 拼接成 16 进制颜色值
        const hex = `#${toHex(r)}${toHex(g)}${toHex(b)}`;

        return hex;
    }


    #getColor(colorValue) {
        if (colorValue.startsWith("var(")) {
            let varName = colorValue.substring(4, colorValue.length - 1);
            return getComputedStyle(document.body).getPropertyValue(varName);
        }/*
        else if (colorValue.startsWith("rgb")) {
            return this.#rgbaToHex(colorValue);
        }*/
        else {
            return colorValue;
        }
    }

    ThemeColor(config) {
        if (config.selectTextColor) this._selectTextColor = config.selectTextColor;
        if (config.selectBgColor) this._selectBgColor = config.selectBgColor;
        if (config.selectBorderColor) this._selectBorderColor = config.selectBorderColor;

        if (config.nodeBgColor) this._nodeBgColor = config.nodeBgColor;
        if (config.nodeBorderColor) this._nodeBorderColor = config.nodeBorderColor;
        if (config.nodeTextColor) this._nodeTextColor = config.nodeTextColor;

        if (config.linkTextColor) this._edgeTextColor = config.linkTextColor;
        if (config.linkLineColor) this._edgeLineColor = config.linkLineColor;
    }

    ThemeChange() {
        this._cy.style().update();
    }

    /**
     * 
     * @param {any} container 关系图容器
     * @param {any} menuOption 菜单配置项
     * {menu:{node:[{id:"",name:"",tip:"",onClick:()=>{}},{...}],edge:[{},{...}]},
     * nodeClick:()=>{},
     * nodeDblClick:()=>{},
     * edgeClick:()=>{},
     * edgeDblClick:()=>{},
     *}
     */
    Init(container, options) {
        this._options = options;
        this._menuOption = options.menu;

        container.style.position = "relative";
        

        let cyContainer = document.createElement("div");
        cyContainer.setAttribute("tabindex", "0");
        cyContainer.classList.add("relnetwork-container");
        
        container.appendChild(cyContainer);

        if (this._options?.miniMap != false) {
            let miniContainer = document.createElement("div");
            miniContainer.classList.add("cytoscape-navigator");
            container.appendChild(miniContainer);
            this._miniContainer = miniContainer;
        }

        this._container = container;
        this._cyContainer = cyContainer;        

        this.#initCy();
        this.#initNodeRender();

        if (this._options?.miniMap != false) {
            this.#initMiniMap();
        }

        this.#bindEvent();
        this.#bindMenu();

        //DynamicLoad.LoadStyles("/lib/cytoscape/cyrelnetwork.css");
    }

    #toCyData(datas) {
        if (!datas || datas.length <= 0) return [];

        let ret = [];

        for (let data of datas) {
            if (data.colorStyle) {
                //处理兼容数据
                data.color = data.colorStyle.color;
                data.bgColor = data.colorStyle.bgColor;

                delete data.colorStyle;
            }
            delete data.emphasis;
            delete data.itemStyle;
            delete data.label;

            ret.push({
                data: {
                    id: data.id,
                    name: data.name,
                    type: data.type ?? "",
                    data: data,
                    //color:null,因原始节点不绘制文本，因此不需要配置文本颜色
                    bgColor: data.bgColor ? data.bgColor: this._nodeBgColor,
                },
                position: {
                    x: data.x,
                    y: data.y
                }
            });
        }

        return ret;
    }

    #toCyEdge(edges) {
        if (!edges || edges.length <= 0) return [];
        if (!this._datas || this._datas.length <= 0) return [];

        let ret = [];

        let nodeMaps = new Map();
        for (let dItem of this._datas) {
            nodeMaps.set(dItem.id, dItem);
        }

        for (let edge of edges) {
            if (!edge.id) edge.id = uuid();

            if (!nodeMaps.has(edge.source) || !nodeMaps.has(edge.target)) {
                console.warn(`连线【${edge.id}】对应的原节点或目的节点无效`);
                continue;
            }

            //处理兼容数据
            delete edge.emphasis;
            if (edge.linkColor) {
                edge.color = edge.linkColor;
                delete edge.linkColor;
            }

            if (edge.linkBgColor) {
                edge.lineColor = edge.linkBgColor;
                delete edge.linkBgColor;
            }

            ret.push({
                data: {
                    id: edge.id,
                    source: edge.source,
                    target: edge.target,
                    label: edge.linkName,
                    data: edge,
                    color: edge.color ? edge.color: this._edgeTextColor,
                    lineColor: edge.lineColor ? edge.lineColor: this._edgeLineColor,
                }
            });
        }

        return ret;
    }

    #initCy() {
        this._cy = cytoscape({
            container: this._cyContainer,
            zoom: 1,
            minZoom: 0.05,
            maxZoom: 3,
            pixelRatio: 2, // 或者设置为1以强制使用设备像素比
            //quality: 'high', // 设置渲染质量为高
            wheelSensitivity: 0.2,
            hideEdgesOnViewport: false,
            textureOnViewport:false,
            layout: {
                name: 'preset',
            },
            renderer: { name: 'canvas' },
            style: [
                {
                    selector: 'node',
                    style: {
                        'opacity': '0.5',//'0.9',
                        'shape': 'round-rectangle', //'round-rectangle',
                        'padding': "4px",
                        //'text-valign': 'center',
                        //'text-halign': 'center',
                        //'text-max-width': '60', // 设置每行的最大宽度
                        //'text-wrap': 'wrap',
                        //'text-overflow-wrap': 'anywhere',
                        //'text-outline-width': 0, // 设置文本轮廓宽度

                        //'font-family': 'Arial, sans-serif', // 设置字体族
                        //'font-size': '16px',

                        //'font-weight': 'none',
                        'width': '62px',
                        'height': '62px',
                        //'background- color': 'black',
                        //'background-color':'rgba(0,0,0,0) !important',
                        
                        'background-color': (event) => {
                            let data = event.data("data");
                            return this.#getColor(data.bgColor ? data.bgColor: this._nodeBgColor);
                        }, //'data(bgColor)',                        
                        /*
                        'border-color': 'rgb(21,81,138)',
                        'border-style': 'solid',
                        'border-width': 1,
                        //*/
                        //'label': 'data(name)',
                        'label':'',


                        /*
                        'background-image': 'data(icon)', // 使用节点数据中的图标 URL
                        'background-fit': 'none', // 图标适应节点大小
                        'background-clip': 'none', // 不裁剪图标
                        'background-position-x': '100%', // 图标水平位置在右边缘
                        'background-position-y': '0%', // 图标垂直位置在上边缘
                        'background-width': 20, // 图标宽度
                        'background-height': 20, // 图标高度
                        */
                    }
                },
                {
                    selector: 'node[type="memo"]',
                    style: {
                        'background-color': 'rgb(255,247,229)',
                        'label': 'data(name)',
                        'shape': 'bottomroundrectangle',
                        'color': "black",
                        'font-size': '1em',
                    }
                },
                {
                    selector: 'node[type="main"]',
                    style: {
                        'background-color': 'gray',
                    }
                },
                /*
                {
                    selector: 'node:selected',
                    style: {
                        //'background-color': 'yellowgreen' // 选中节点的颜色
                        'border-color': (event) => {
                            if (this._selectBorderColor) {
                                return this.#getColor(this._selectBorderColor);
                            }
                            else {
                                return this.#getColor(this._nodeBorderColor);
                            }
                        },//'rgb(8,90,155)',
                        'color': (event) => {
                            if (this._selectTextColor) {
                                return this.#getColor(this._selectTextColor);
                            }
                            else {
                                let data = event.data();
                                return this.#getColor(data.color??this._nodeTextColor);
                            }
                        },
                        'background-color': (event) => {
                            if (this._selectBgColor) {
                                return this.#getColor(this._selectBgColor);
                            }
                            else {
                                let data = event.data();
                                return this.#getColor(data.bgColor??this._nodeBgColor);
                            }
                        },
                        'border-style': 'solid',
                        'border-width': 3,
                    }
                },*/
                {
                    selector: 'edge',
                    style: {
                        'min-zoomed-font-size':"12px",
                        'width': this._lineWidth,
                        //'line-color': 'skyblue',
                        'line-color': (event) => {
                            let data = event.data("data");
                            return this.#getColor(data.lineColor ? data.lineColor: this._edgeLineColor);
                        },//'data(lineColor)',
                        'line-style': 'solid',
                        'curve-style': 'bezier',
                        'control-point-step-size': 60, // 控制点步长
                        'target-arrow-shape': 'triangle',
                        //'target-arrow-border-width': 1,
                        //'target-arrow-border-color': 'gray',
                        //'target-arrow-scale': 3, // 调整目标箭头的大小
                        //'source-arrow-color': '#ff0000', // 设置起始箭头颜色为红色
                        //'target-arrow-color': 'skyblue', // 设置结束箭头颜色为绿色          
                        'target-arrow-color': 'data(lineColor)',
                        'text-justification': 'auto', // 自动调整文本位置，使其在边上居中显示
                        //'text-halign': 'center', // 文本水平居中对齐
                        //'text-valign': 'top', // 垂直对齐为顶部
                        //'text-margin': '25px', // 设置统一的边距
                        //'text-clip': 'yes', // 确保文本不会超出边界
                        'text-rotation': 'autorotate', // 根据边的曲度自动旋转文本     
                        //'text-background-color': '#fffaf0', // 设置文本背景颜色为白色
                        //'text-background-opacity': 0.5, // 设置文本背景透明度为半透明
                        'text-border': 'none', // 设置文本边框宽度
                        'text-margin-x': function (ele) {
                            // 获取连线的起点和终点
                            var sourcePos = ele.sourceEndpoint();
                            var targetPos = ele.targetEndpoint();
                            var dx = targetPos.x - sourcePos.x;
                            var dy = targetPos.y - sourcePos.y;
                            var angle = Math.atan2(dy, dx);
                            // 计算文本的偏移量，使其位于连线的左侧
                            return Math.sin(angle) * 10; // 10 是间隔距离
                        },
                        'text-margin-y': function (ele) {
                            // 获取连线的起点和终点
                            var sourcePos = ele.sourceEndpoint();
                            var targetPos = ele.targetEndpoint();
                            var dx = targetPos.x - sourcePos.x;
                            var dy = targetPos.y - sourcePos.y;
                            var angle = Math.atan2(dy, dx);
                            // 计算文本的偏移量，使其位于连线的左侧
                            return -Math.cos(angle) * 10; // 10 是间隔距离
                        },
                        'opacity': '0.9', // 设置透明度为半透明
                        'font-size': '12px',
                        'font-weight': 'normal',
                        //'color': 'rgb(56,56,56)',
                        'color': (event) => {
                            let data = event.data("data");
                            return this.#getColor(data.color ? data.color: this._edgeTextColor);
                        }, //'data(color)',
                        'label': 'data(label)', // 显示边的数据中的 label 字段
                        //'source-label': 'data(source)', // 源端文本
                        //'target-label': 'data(target)', // 目标端文本
                        //'source-text-offset': 20, // 源端文本偏移
                        //'target-text-offset': 20, // 目标端文本偏移
                    }
                },
            ],

            elements: null,
        });
    }

    /**
     * 初始化节点自定义渲染
     */
    #initNodeRender() {
        this._cy.nodeHtmlLabel([
            {
                query: 'node',
                cssClass: 'cy-title',
                halign: 'center', // title vertical position. Can be 'left',''center, 'right'
                valign: 'center', // title vertical position. Can be 'top',''center, 'bottom'
                halignBox: 'center', // title vertical position. Can be 'left',''center, 'right'
                valignBox: 'center', // title relative box vertical position. Can be 'top',''center, 'bottom'
                tpl: (nodeData, node) => {

                    let data = nodeData.data;
                    let color = data.color ? data.color: this._nodeTextColor;
                    let bgColor = data.bgColor ? data.bgColor: this._nodeBgColor;
                    let borderColor = this._nodeBorderColor;
                    let borderWidth = 1;

                    //配置选中状态样式
                    if (this._cy.getElementById(data.id)?.selected()) {
                        if (this._selectTextColor) color = this._selectTextColor;
                        if (this._selectBgColor) bgColor = this._selectBgColor;
                        if (this._selectBorderColor) borderColor = this._selectBorderColor;
                        borderWidth = 3;
                    }

                    //配置hover状态样式
                    if (this._cy.getElementById(data.id)?.active() || this._cy.getElementById(data.id).hover) {
                        if (this._selectBorderColor) borderColor = this._selectBorderColor;
                        borderWidth = 3;
                    }

                    let style = `color:${this.#getColor(color)};background-color:${this.#getColor(bgColor)};outline:${borderWidth}px solid ${this.#getColor(borderColor)};`;

                    if (data.attachInfo) {
                        return `<p class="cy-title__name" style="${style}">${nodeData.name}</p><p class="cy-title__info">${data.attachInfo.info[data.attachInfo.infoKey]}</p>`;
                    }
                    else {
                        return `<p class="cy-title__name" style="${style};">${nodeData.name}</p>`;
                        //return `<p class="cy-title__name" style="${style};height:100px;">${nodeData.name}<p class='cy-title__info'>测试</p></p>`;
                    }
                }
            },/*
            {
                query: 'node[type=0]',
                cssClass: 'cy-title',
                valign: "top",
                valignBox: "top",
                tpl: function (data) {
                    return '<p class="cy-title__main">' + data.name + '</p>';
                }
            }*/
        ]);
    }

    #initMiniMap() {
        this._cy.navigator({
            container: ".cytoscape-navigator",//this._miniContainer, // 小地图容器
            viewLiveFramerate: 0, // 设置为0以提高性能
            thumbnailEventFramerate: 30
        });
    }

    #fit() {
        this._cy.fit(); // 使图形适应容器

        if (this._cy.zoom() > 1) {
            this._cy.zoom(1);
            this._cy.center();
        }
    }
    /*
    #saveView() {
        this._zoomLevel = this._cy.zoom();
        this._panPosition = this._cy.pan();
        // 获取容器的宽度和高度
        this._sourceWidth = this._cy.container().clientWidth;
        this._sourceHeight = this._cy.container().clientHeight;
    }
    */

    #bindEvent() {
        /*
        this._cy.on('zoom', (event) => {
            this.#saveView();
        });

        // 监听 Cytoscape 的平移事件
        this._cy.on('pan', (event) => {
            this.#saveView();
        });

        window.addEventListener('resize', (e) => {
            // 计算初始缩放比例
            const zoomX = this._cy.container().clientWidth / this._sourceWidth;
            const zoomY = this._cy.container().clientHeight / this._sourceHeight;

            var initialZoom = 1;
            var x = this._panPosition.x;
            var y = this._panPosition.y;

            if (this._lastZoomX != zoomX && this._lastZoomY != zoomY) {

                if (zoomX > zoomY) {
                    initialZoom = zoomX;
                    this._lastZoomX = zoomX;
                    x = this._panPosition.x * zoomX;
                    y = this._panPosition.y * zoomX;
                }
                else {
                    initialZoom = zoomY;
                    this._lastZoomY = zoomY;

                    x = this._panPosition.x * zoomY;
                    y = this._panPosition.y * zoomY;
                    
                }


            }
            else if (this._lastZoomX != zoomX) {
                initialZoom = zoomX;
                this._lastZoomX = zoomX;
                x = this._panPosition.x * zoomX;
            }
            else if (this._lastZoomY != zoomY) {
                initialZoom = zoomY;
                this._lastZoomY = zoomY;
                y = this._panPosition.y * zoomY;
            }
             

            // 应用最终的缩放比例
            this._cy.zoom({ level: initialZoom * this._zoomLevel });
            this._cy.pan({
                x: x,
                y: y
            });


        });
        */

        this._cy.on('mouseover', 'node', (event)=>{
            var node = event.target;
            var connectedEdges = node.connectedEdges();
            node.hover = true;

            // 加粗节点文本
            node.style('font-weight', 'bold');

            // 加粗连线及连线文本
            connectedEdges.style({
                'width': this._highlightLineWidth, // 增加连线宽度
                'font-weight': 'bold' // 加粗连线文本
            });
        });

        this._cy.on('mouseout', 'node', (event)=>{
            var node = event.target;
            var connectedEdges = node.connectedEdges();
            node.hover = false;

            // 恢复节点文本样式
            node.style('font-weight', 'normal');

            // 恢复连线及连线文本样式
            connectedEdges.style({
                'width': this._lineWidth, // 恢复连线宽度
                'font-weight': 'normal' // 恢复连线文本样式
            });
        });

        this._cy.on('mouseover', 'edge', (event)=>{
            var edge = event.target;

            // 高亮连线
            edge.style({
                'width': this._highlightLineWidth, // 增加连线宽度
                'font-weight': 'bold' // 加粗连线文本
            });
        });

        this._cy.on('mouseout', 'edge', (event)=>{
            var edge = event.target;

            // 恢复连线样式
            edge.style({
                'width': this._lineWidth, // 恢复连线宽度
                'font-weight': 'normal' // 恢复连线文本样式
            });
        });

        this._cy.on('position', 'node', (event) => {
            const node = event.target;
            const nodeId = node.id();
            const position = node.position();

            let findData = this._datas.find((x) => x.id == nodeId);
            if (findData) {
                findData.x = position.x;
                findData.y = position.y;
            }

            //处理位置变化事件
            if (this._options.nodePositionChange) {
                this._options.nodePositionChange(event);
            }
            
        });

        
        this._cy.on("cxttap", (event)=>{
            this._cy.nodes()?.unselect();
            if (event.target?.select) event.target.select();
        });
        


        if (this._options.nodeKeyDown) {
            this._cyContainer.addEventListener('keydown', (event) => {
                if (!this.SelectNodes || this.SelectNodes?.length <= 0) return;

                this._options.nodeKeyDown(event);
            });

            this._cy.on("click", (event) => {
                this._cyContainer.focus();
            });
        }

        if (this._options.nodeClick) {
            this._cy.on('click', 'node', (event) => {
                if (event.originalEvent.detail === 1) {
                    this._options.nodeClick(event);
                }
            });
        }

        if (this._options.nodeDblClick) {
            this._cy.on('dblclick', 'node', (event) => {
                this._options.nodeDblClick(event);
            });
        }

        if (this._options.edgeClick) {
            this._cy.on('click', 'edge', (event) => {
                if (event.originalEvent.detail === 1) {
                    this._options.edgeClick(event);
                }
            });
        }

        if (this._options.edgeDblClick) {
            this._cy.on('dblclick', 'edge', (event) => {
                this._options.edgeDblClick(event);
            });
        }
    }

    #bindMenu() {
        if (!this._menuOption) return;

        let menus = [];

        if (this._menuOption.node) {
            for (let i = 0; i < this._menuOption.node.length; i++) {
                const element = this._menuOption.node[i];
                menus.push({
                    id: element.id,
                    content: element.name,
                    selector: 'node',
                    coreAsWell: false,
                    show:true,
                    onClickFunction: (event) => {
                        element.onClick(event);
                    }
                });
            }
        }

        if (this._menuOption.edge) {
            for (let i = 0; i < this._menuOption.edge.length; i++) {
                const element = this._menuOption.edge[i];
                menus.push({
                    id: element.id,
                    content: element.name,
                    selector: 'edge',
                    coreAsWell: false,
                    show:true,
                    onClickFunction: (event) => {
                        element.onClick(event);
                    }
                });
            }
        }

        this._contextMenu = this._cy.contextMenus({
            menuItems:menus
        });
    }

    /**
     * 加载数据
     * @param {*} datas 
     * @param {*} links 
     */
    LoadData(datas,links) {
        this._datas = datas;
        this._edges = links;

        this._cy.remove('*');

        try {
            this._cy.add({
                nodes: this.#toCyData(datas),
                edges: this.#toCyEdge(links),
            });
        }
        catch (err) {
            console.error(err);
        }

        this.#fit();
    }

    GetData() {
        return {
            data: this._datas??[],
            links: this._edges??[]
        }
    }

    /**
     * 添加主点
     */
    AddMainNode(data) {
        if (this._cy.getElementById('main').length > 0) {
            console.warn('根节点已存在');
            return;
        }

        if (data) {
            this._cy.add([
                { group: 'nodes', data: { id: data.id, name: data.name, type: "", bgColor: data.bgColor, data: data }, position: { x: data.x ?? 0, y: data.y??0 } }
            ]);
        }
        else {
            this._cy.add([
                { group: 'nodes', data: { id: 'main', name: "", type: "main", bgColor: "gray", data: {} }, position: { x: 0, y: 0 } }
            ]);
        }

        this._cy.center();
    }

    /**
     * 绑定主点
     */
    BindMainNode(data) {
        let rootNode = this._cy.getElementById('main');
        if (!rootNode) {
            console.warn('根节点不存在');
            return;
        }

        rootNode.remove();

        data.bgColor = this._nodeBgColor;

        if (!this._datas) this._datas = [];
        if (!this._edges) this._edges = [];
        this._datas.push(data);

        this.AddMainNode(data);

        let createNode = this._cy.getElementById(data.id);
        if (createNode) createNode.select();
    }

    BindAttachInfo(nodeId, info, infoKey) {
        //let data = this._datas.find(x => x.id == nodeId);
        //if (!data) return;

        let node = this._cy.getElementById(nodeId);
        let data = node.data("data");
        data.attachInfo = {
            info: info,
            infoKey: infoKey
        };

        this._cy.style().update();
    }

    #getRandomInt(min, max) {
        // 生成随机整数，包含 min 和 max
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    AppendNodeRel(prevNodeData, data, nodeKeyName,lineId, lineCaption, lineColor) {
        let selectedNode = this._cy.getElementById(prevNodeData.id);

        if (!selectedNode) {
            console.warn('请先选中一个节点');
            return;
        }

        // 获取选中节点的位置
        const pos = selectedNode.position();

        let random = this.#getRandomInt(1, 100);
        let nX = this.#getRandomInt(100, 400);
        let nY = this.#getRandomInt(0, 250);
        if (random % 2) {
            nY = -nY;
        }

        let newNodePosition = {
            x: pos.x + nX, // 初始位置在选中节点右侧
            y: pos.y + nY
        };

        let shapeType = "";
        //if (type == 1) shapeType = "memo";

        let nodeDatas = [];

        let dataNode = null;
        //判断当前数据是否已经存在对应的节点
        if (prevNodeData[nodeKeyName] != data[nodeKeyName]) {
            //非自关联情况下，节点不允许重复添加
            let keyValue = data[nodeKeyName];
            dataNode = this._datas.find((x) => x[nodeKeyName] == keyValue);
            if (!dataNode) {
                nodeDatas.push({
                    group: 'nodes',
                    data: {
                        id: data.id,
                        name: data.name,
                        type: shapeType,
                        bgColor: this._nodeBgColor,
                        data: data,
                    }, position: newNodePosition
                });

                data.x = newNodePosition.x;
                data.y = newNodePosition.y;

                this._datas.push(data);
            }
            else {
                dataNode = this._cy.getElementById(dataNode.id);
            }
        }
        else {
            //自关联情况处理
            /*
            nodeDatas.push({
                group: 'nodes',
                data: {
                    id: data.id,
                    name: data.name,
                    type: shapeType,
                    bgColor: this._nodeBgColor,
                    data: data
                }, position: newNodePosition
            });

            data.x = newNodePosition.x;
            data.y = newNodePosition.y;

            this._datas.push(data);
            */

           //先与自己建立关联
           data.id = selectedNode.id();
        }

        let linkData = {
            id: lineId,//uuid(),
            source: selectedNode.id(),
            target: dataNode?.id()??data.id,
            //color: lineColor ? lineColor: this._edgeTextColor,
            //lineColor: lineColor ? lineColor: this._edgeLineColor,
            linkName: lineCaption
        }

        if (lineColor) {
            linkData.color = lineColor;
            linkData.lineColor = lineColor;
        }

        nodeDatas.push({
            group: 'edges',
            data: {
                id: linkData.id,
                source: linkData.source,
                target: linkData.target,
                color: linkData.color,
                lineColor: linkData.lineColor,
                label: linkData.linkName,
                data:linkData,
            }
        });
        this._edges.push(linkData);

        // 添加新节点和边
        this._cy.add(nodeDatas);
    }

    /**
     * 修改选中节点的样式
     * @param {string} bgColor 背景色
     * @param {string} color 字体颜色
     */
    ChangeSelectNodeStyle(color, bgColor) {
        const selectNodes = this.SelectNodes;

        for (let node of selectNodes) {
            let nodeStyle = {};

            if (bgColor) {
                nodeStyle['background-color'] = bgColor;
            }

            if (color) {
                nodeStyle['color'] = color;
            }

            let data = this._datas.find((x) => x.id == node.id());
            if (data) {
                if (bgColor) data.bgColor = bgColor;
                if (color) data.color = color;
            }

            node.style(nodeStyle);
        }
    }

    /**
     * 修改指定节点的样式
     * @param {string} id 节点id
     * @param {string} bgColor 背景色
     * @param {string} color 字体颜色
     */
    ChangeNodeStyleById(id, color, bgColor) {
        let nodeEle = this._cy.getElementById(id);

        if (!nodeEle) {
            console.warn('当前id对应的节点无效');
            return;
        }

        let nodeStyle = {};

        if (bgColor) {
            nodeStyle['background-color'] = bgColor;
        }

        if (color) {
            nodeStyle['color'] = bgColor;
        }

        let data = this._datas.find((x) => x.id == id);
        if (data) {
            if (bgColor) data.bgColor = bgColor;
            if (color) data.color = color;
        }

        nodeEle.style(nodeStyle);
    }

    /**
     * 修改选中连线的样式
     * @param {string} color 字体颜色
     * @param {string} linecolor 线条颜色
     */
    ChangeSelectLinkStyle(color, lineColor) {
        const selectEdges = this.selectedEdges;

        for (let edge of selectEdges) {
            let edgeStyle = {};

            if (color) {
                edgeStyle['color'] = color;
            }

            if (lineColor) {
                edgeStyle['line-color'] = lineColor;
                edgeStyle['target-arrow-color'] = lineColor;
            }

            let data = this._edges.find((x) => x.id == edge.id());
            if (data) {
                if (color) data.color = color;
                if (lineColor) data.lineColor = lineColor;
            }

            edge.style(edgeStyle);
        }
    }

    /**
     * 修改指定连线的样式
     * @param {string} id 连线id
     * @param {string} color 字体颜色
     * @param {string} linecolor 线条颜色
     */
    ChangeLinkStyleById(id, color, lineColor) {
        let edgeEle = this._cy.getElementById(id);

        if (!edgeEle) {
            console.warn('当前id对应的连线无效');
            return;
        }

        let edgeStyle = {};

        if (color) {
            edgeStyle['color'] = color;
        }

        if (lineColor) {
            edgeStyle['line-color'] = lineColor;
            edgeStyle['target-arrow-color'] = lineColor;
        }

        let data = this._edges.find((x) => x.id == id);
        if (data) {
            if (color) data.color = color;
            if (lineColor) data.lineColor = lineColor;
        }

        edgeEle.style(edgeStyle);
    }


    /**
     * 删除选中的节点
     * @returns
     */
    DelSelectNode() {
        let selectNodes = this.SelectNodes;
        if (selectNodes.length <= 0) {
            console.warn('没有被选中的节点');
            return;
        }

        for (let i = selectNodes.length - 1; i >= 0; i--) {
            let nodeId = selectNodes[i].id();

            let idx = this._datas.findIndex((x) => x.id == nodeId);
            if (idx >= 0) {
                this._datas.splice(idx, 1);
            }

            //判断连线中是否有包含该节点的
            this.#delNodeEdges(nodeId);

            selectNodes[i].remove();
        }
    }

    /**
     * 删除选中的连线
     * @returns
     */
    DelSelectEdge() {
        let selectEdges = this.SelectEdges;
        if (selectEdges.length <= 0) {
            console.warn('没有被选中的连线');
            return;
        }

        debugger;
        for (let i = selectEdges.length - 1; i >= 0; i--) {
            let edgeId = selectEdges[i].id();

            let lineIdx = this._edges.findIndex((x) => x.id == edgeId);
            if (lineIdx >= 0) {
                this._edges.splice(lineIdx, 1);
            }

            selectEdges[i].remove();
        }
    }

    /**
     * 删除子节点
     * @param {*} pid
     */
    DelSubNode(pid,delIds) {
        let edges = this._edges.filter(x => x.source == pid);
      

        for (let edge of edges) {
            delIds.push(edge.source);

            let subs = this._edges.filter(x => x.source == edge.target);
            if (subs.length > 0 && delIds.indexOf(edge.target) < 0) {
                this.DelSubNode(edge.target, delIds);
            }

            this.DelNodeById(edge.target, false);
        }
    }

    #delNodeEdges(nodeId) {
        //判断连线中是否有包含该节点的
        let lines = this._edges.filter((x) => x.source == nodeId || x.target == nodeId);
        for (let i = lines.length - 1; i >= 0; i--) {
            let lineIdx = this._edges.findIndex((x) => x.id == lines[i].id);
            if (lineIdx >= 0) {
                this._edges.splice(lineIdx, 1);
            }
        }
    }

    /**
     * 根据id删除节点
     * @param {*} id
     */
    DelNodeById(id,isDelSubNode) {
        let node = this._cy.getElementById(id);
        if (!node) {
            console.warn('节点id不存在');
            return;
        }

        if (isDelSubNode) this.DelSubNode(id, [id]);

        let nodeId = node.id();

        let idx = this._datas.findIndex((x) => x.id == nodeId);
        if (idx >= 0) {
            this._datas.splice(idx, 1);
        }

        //判断连线中是否有包含该节点的
        this.#delNodeEdges(nodeId);

        node.remove();
    }

    /**
     * 根据id删除连线
     * @param {*} id
     */
    DelEdgeById(id) {
        let curEdge = this._cy.getElementById(id);
        if (!curEdge) {
            console.warn('节点id不存在');
            return;
        }

        let edgeId = curEdge.id();

        let lineIdx = this._edges.findIndex((x) => x.id == edgeId);
        if (lineIdx >= 0) {
            this._edges.splice(lineIdx, 1);
        }

        curEdge.remove();
    }

    /**
     * 根据节点id和关系名称删除连线
     * @param {any} nodeId
     * @param {any} relName
     */
    DelEdgeByName(nodeId, relName) {
        let findData = this._edges.find((x) => x.source === nodeId && x.linkName === relName);
        if (!findData) return false;
        this.DelEdgeById(findData.id);
        return true
    }

    static {
        window.cyrelnetwork = cyrelnetwork;
    }
}