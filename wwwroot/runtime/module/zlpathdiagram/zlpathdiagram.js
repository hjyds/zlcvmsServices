import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { EventHelper } from "/runtime/utils/corehelper.js?v=[import-ver]";

class PathDiagram {
    #jsplumnInstance;
    #datas={node:[],links:[] };
    #options;
    #drawContainer;
    #connections;

    constructor() {

    }

    Init(datas, containerid, options) {
        this.#options = options;

        this.#drawContainer = document.getElementById(containerid);

        jsPlumb.ready(() => {
            this.#jsplumnInstance = jsPlumb.getInstance({
                Container: containerid,
            });

            this.#bindData(datas);
        });
    }

    #drawNode(item) {
        let drawNode = document.createElement("div");

        drawNode.classList.add("pathnode");
        drawNode.id = "p_" + item.id;

        if (item.x.endsWith("px")) {
            item.x = Number(item.x.replace("px", "")) / this.#drawContainer.clientWidth * 100;
        }

        if (item.y.endsWith("px")) {
            item.y = Number(item.y.replace("px", "")) / this.#drawContainer.clientHeight * 100;
        }

        drawNode.style.left = item.x + "%";
        drawNode.style.top = item.y + "%";


        this.#drawContainer.appendChild(drawNode);

        return drawNode;

    }

    #getLinkOption(source, target) {
        return {
            source: source,
            target: target,
            anchor: "Continuous",
            endpoint: ["Dot", { radius: 2 }],
            reattach: false, // 禁止重新连接
            detachable: false, // 禁止断开连接
            paintStyle: { stroke: "#456", strokeWidth: 1, zIndex: -1 },
            hoverPaintStyle: { stroke: "#18f", strokeWidth: 2 },
            connector: ["Bezier", { curviness: 100 }],
            overlays: [
                ["Arrow", { location: 1 }] // 在连接线的中间位置添加箭头
            ]
        }
    }

    // 更新文字位置和旋转角度
    #updateLabelPosition(connection) {
        var connector = connection.getConnector();
        var svgElement = connector.path;

        // 确保路径元素有唯一的 ID
        var pathId = "path_" + connection.id;
        svgElement.setAttribute("id", pathId);

        // 创建文本路径元素
        var textPathElement = document.createElementNS("http://www.w3.org/2000/svg", "textPath");
        textPathElement.setAttribute("startOffset", "50%");
        textPathElement.setAttribute("href", "#" + pathId);

        // 创建文本元素
        var textElement = document.createElementNS("http://www.w3.org/2000/svg", "text");
        textElement.setAttribute("fill", "black");
        textElement.setAttribute("font-size", "12px");
        textElement.setAttribute("text-anchor", "middle");

        // 创建文本节点
        var textNode = document.createTextNode(connection.text);

        // 将文本节点添加到文本路径元素
        textPathElement.appendChild(textNode);

        // 将文本路径元素添加到文本元素
        textElement.appendChild(textPathElement);

        // 将文本元素添加到 SVG 容器
        let texts = svgElement.parentNode.querySelectorAll("text");
        for (let i = texts.length - 1; i >= 0; i--) {
            texts[i].remove();
        }
        svgElement.parentNode.appendChild(textElement);
    }

    #bindElementNodeEvent(drawItem) {
        //绑定事件
        EventHelper.Bind(drawItem, "mouseup", () => {
            return;
            let connection = drawItem.connection;
            if (!connection) return;

            for (let connectionId of drawItem.connection) {
                let curConnection = this.#connections.find(x => x.id == connectionId);
                if (curConnection) {
                    this.#updateLabelPosition(curConnection);
                }
            }
        });
    }

    #bindData(datas) {
        this.#datas = datas;

        this.#connections = [];

        //绘制元素节点
        for (let dataItem of this.#datas.node) {
            const drawItem = this.#drawNode(dataItem);

            this.#bindElementNodeEvent(drawItem);

            this.#jsplumnInstance.draggable(drawItem.id);
        }

        this.#jsplumnInstance.setSuspendDrawing(true);

        //绘制关系连线
        for (let linkItem of this.#datas.links) {
            let sourceItem = this.#getNodeElement(linkItem.source);
            let targetItem = this.#getNodeElement(linkItem.target);

            if (sourceItem && targetItem) {
                let connection = this.#jsplumnInstance.connect(this.#getLinkOption("p_" + linkItem.source, "p_" + linkItem.target));
                if (!sourceItem.connection) sourceItem.connection = [];
                if (!targetItem.connection) targetItem.connection = [];

                sourceItem.connection.push(connection.id);
                targetItem.connection.push(connection.id);

                connection.text = linkItem.name;
                this.#connections.push(connection);
            }
        }

        this.#jsplumnInstance.setSuspendDrawing(false, true);
        return;
        //绘制文本
        for (let connection of this.#connections) {
            this.#updateLabelPosition(connection, connection.text);
        }
    }

    #getNodeElement(id) {
        return this.#drawContainer.querySelector(`#p_${id}`);
    }

    Insert(data, link) {
        if (!data) return;

        this.#datas.node.push(data);
        this.#datas.links.push(link);

        const drawItem = this.#drawNode(dataItem);
        this.#bindElementNodeEvent(drawItem);

        this.#jsplumnInstance.draggable(drawItem.id);

        let connection;

        if (link.source) connection = this.#jsplumnInstance.connect(this.#getLinkOption(link.source, data.id));
        if (link.target) connection = this.#jsplumnInstance.connect(this.#getLinkOption(data.id, link.target));

        if (!connection) return;

        connection.text = linkItem.text;

        let sourceItem = this.#getNodeElement(linkItem.source);
        let targetItem = this.#getNodeElement(linkItem.target);

        if (!sourceItem.connection) sourceItem.connection = [];
        if (!targetItem.connection) targetItem.connection = [];

        sourceItem.connection.push(connection.id);
        targetItem.connection.push(connection.id);

    }

    Remove(id) {
        for (let i = this.#datas.node.length - 1; i >= 0; i--) {
            if (this.#datas.node[i].id == id) {
                this.#datas.node.splice(i, 1);
            }
        }

        for (let i = this.#datas.links.length - 1; i >= 0; i--) {
            if (this.#datas.links[i].source == id || this.#datas.links[i].target == id) {
                this.#datas.links.splice(i, 1);
            }
        }

        let removeElement = this.#getNodeElement(id);
        let connections = removeElement.connection;

        for (let conId of connections) {
            for (let i = this.#connections.length - 1; i >= 0; i--) {
                if (this.#connections[i].id == conId) {
                    this.#connections.splice(i, 1);
                }
            }
        }


        this.#jsplumnInstance.removeAllConnections(id);

        removeElement.remove();

    }

    Clear() {
        this.#datas.node = [];
        this.#datas.links = [];
        this.#connections = [];

        if (this.#jsplumnInstance) this.#jsplumnInstance.reset();
        if (this.#drawContainer) this.#drawContainer.innerHTML = "";
    }

    GetData() {

    }
}

export class ZLPathDiagram extends zlHtmlElement {

    static props = {
        id: "",
    }

    static links = {
        css: ["/runtime/module/zlpathdiagram/zlpathdiagram.css?v=[import-ver]"],
        js: ["/lib/jsplumb-2.8.0/jsplumb2.15.js"],
    }

    #pathDiagram;
    constructor() {
        super();
        this.id = uuid();
        this.#pathDiagram = new PathDiagram();
    }

    Render(event) {
        super.Render(event);

        if (this.isRender) {
            //已经进行了渲染，则判断是否属性发生了更改
            if (event.isPropMatch("xxx")) {
                //属性改变对应的处理...
            }

            return;

        }
        this.Container.innerHTML = `<div id="container_${this.id}" class="pathdiagram"></div>`;
        

    }

    BindData(datas, options) {
        this.#pathDiagram.Clear();
        this.#pathDiagram.Init(datas, `container_${this.id}`, {});
    }
 

    Insert(data, link) {
        this.#pathDiagram.Insert(data, link);
    }

    Remove(id) {
        this.#pathDiagram.Remove(id);
    }

    Clear() {
        this.#pathDiagram.Clear();
    }


    GetData() {

    }

    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-pathdiagram', ZLPathDiagram);
    }
}

//zlHtmlElement.zlCustomRegister("zl-pathdiagram", ZLPathDiagram);