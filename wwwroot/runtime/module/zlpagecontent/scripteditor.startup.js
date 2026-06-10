import { Startup } from "/runtime/utils/programhelper.js?v=[import-ver]"
//页面特有模块引用
import { EventHelper } from "/runtime/utils/corehelper.js?v=[import-ver]";
//import { ProjectEnv, TsmProject } from "/lib/tsmorph-1.0.0/ts-morph-browser.esm.js?v=[import-ver]";
import { jsNavParse, CodeNodeType } from "/runtime/utils/js-nav-parse.js?v=[import-ver]";

class CodeEditor {
    _layer;
    _contextObj;
    _editor;
    //_sourceMap; 
    _extFile;
    _isModify;
    _objTree;
    constructor(layer, contextObj) {
        this._layer = layer;
        this._contextObj = contextObj;
        this._isModify = false;
        this._extFile = new Map();
        //this._sourceMap = new Map();        
        DynamicLoad.LoadScript("/lib/tsmorph-1.0.0/ts-morph-browser.js");
    }
     

    Init() {
        const currentThemeData = localStorage.getItem("theme") ?? "蓝色";
        LoadPageTheme(currentThemeData);   

        this.#bindEvent();
        this.#initMonaco();
        this.#initSide();

        this.#initSearch();
    }

    #initSearch() {
        let _this = this;

        $("[name=search]").on("keyup", function(e){
            let searchText = $(this).val();

            //获取ztree树对象
            let ztreeObj = _this._objTree;

            if (searchText != null && searchText != "") {
                //隐藏所有节点
                ztreeObj.hideNodes(ztreeObj.transformToArray(ztreeObj.getNodes()));

                var pattern = new RegExp(searchText, "i");

                //需要显示的报表节点
                let showNodes = ztreeObj.getNodesByFilter(p => (p.type != 0 && pattern.test(p.name)));
                if (showNodes && showNodes.length > 0) {
                    ztreeObj.showNodes(showNodes);
                    ztreeObj.showNodes(_this.#getAllParentShowAbleNodes(showNodes));
                }
            } else {
                ztreeObj.showNodes(ztreeObj.transformToArray(ztreeObj.getNodes()));
            }
        });
    }

    /**
     * 获取所有应该显示的父级节点
     * @param {any} nodes
     * @returns
     */
    #getAllParentShowAbleNodes(nodes) {
        let Nodes = [];
        for (var i = nodes.length - 1; i >= 0; i--) {
            let node = nodes[i];
            Nodes.push(...this.#getParentNodes(node));
        }
        return Nodes;
    }

    /**
     * 获取父级节点
     * @param {any} node
     * @returns
     */
    #getParentNodes(node) {
        let Nodes = [];
        let pNode = node.getParentNode();
        if (pNode != null) {
            Nodes.push(pNode);
            Nodes.push(...this.#getParentNodes(pNode));
        }
        return Nodes;
    }

    //初始化侧边栏
    #initSide() {
        //return;//暂时不初始化侧边栏
        let _this = this;

        if (!this._contextObj.env) return;

        const hideMethods = ["QuitDesignMode", "Dispose", "VisibilityChanged", "ValueFormat", "Show", "Set", "Get", "SaveClear", "Rendered", "Render",
            "LoadFace", "DataRender", "LoadPlaceholder", "LeaveDesign", "Hide", "EnterDesignMode", "ActiveDesign", "Unload", "ResetError", "GetConfig", "TriggerEvent",
            "Init", "InitOption","PropertyChange", "TriggerAction", "ExtendTools","GetDataMatch","InitExtendTools","PreparedData"];
        const hideProps = ["UseShadow", "UsePointEvent", "UseDataBind", "LinkType", "ErrorState", "ComponentType", "UseBindOptimTag", "LoadInitialData",
            "Depth","IsActiveDesigning","Designer","IsDesignMode","ManualDataModel","Owner"];

       

        let envInfos = [];

        let tsm = new TsmProject({
            useInMemoryFileSystem: true, // 使用内存文件系统
        });

        let sfMap = new Map();
        let analyzeRetMap = new Map();

        for (let envObj of this._contextObj.env) {
            let curObj = envObj.ins;

            if (!curObj) continue;

            let curInfo = {
                id: envObj.id,
                name: envObj.name,
                type:"object",
                des: envObj.des,
                props: [],
                methods:[],
            };

            //是否已经解析相同的类型
            let analyzeRet = analyzeRetMap.get(envObj.type);
            if (!analyzeRet) {
                let curObjProps = [];
                let curObjMethods = [];

                while (curObj.constructor.name != "HTMLElement" && curObj.constructor.name != "Object") {
                    let sf = sfMap.get(curObj.constructor.name);

                    if (!sf) {
                        const jcode = curObj.constructor.toString();

                        sf = tsm.createSourceFile(`_tmp_${uuid()}.ts`, jcode);
                        sfMap.set(curObj.constructor.name, sf);
                    }

                    const jsParse = new jsNavParse();

                    //读取属性
                    let props = [];
                    //this.#traverseProps(sf.getClasses()[0], 'root', props, false);
                    jsParse.AnalysisNode(sf.getClasses()[0], 'root', CodeNodeType.props, props);
                    curObjProps = curObjProps.concat(props);

                    //读取方法
                    let methods = [];
                    //this.#traverseMethods(sf.getClasses()[0], 'root', methods, false);
                    jsParse.AnalysisNode(sf.getClasses()[0], 'root', CodeNodeType.method, methods);
                    curObjMethods = curObjMethods.concat(methods);

                    curObj = curObj.__proto__;
                }

                const uniqueProps = new Map(curObjProps.map(item => [item.name, item]));
                const uniqueMethods = new Map(curObjMethods.map(item => [item.name, item]));

                curObjProps = [...uniqueProps.values()];
                curObjMethods = [...uniqueMethods.values()];

                curObjProps = curObjProps.filter(x => !x.name.startsWith("#") && !x.name.startsWith("_") && x.name.substr(0, 1) != x.name.substr(0, 1).toLowerCase() && hideProps.indexOf(x.name) < 0);
                curObjMethods = curObjMethods.filter(x => !x.name.startsWith("#") && !x.name.startsWith("_") && x.name.substr(0, 1) != x.name.substr(0, 1).toLowerCase() && hideMethods.indexOf(x.name) < 0);

                analyzeRet = {
                    props: curObjProps.sort((a, b) => a.name.localeCompare(b.name)),
                    methods: curObjMethods.sort((a, b) => a.name.localeCompare(b.name))
                }

                analyzeRetMap.set(envObj.type, analyzeRet);
            }

            curInfo.props = analyzeRet.props;
            curInfo.methods = analyzeRet.methods;
            curInfo.children = curInfo.props.concat(curInfo.methods);

            envInfos.push(curInfo);
        }



        let setting = {
            view: {
                showIcon: false,
                addDiyDom: function (id, node) {
                    // 清空默认内容
                    var $span = $("#" + node.tId + "_span");
                    $span.empty();

                    if (node.type == "object") {
                        $span.html(`<span class="code-nav-item code-class">${_this.#getIcon(node.type)}</span><span>${node.name}</span>`);//<span>${node.des}</span>
                    }
                    else if (node.type == CodeNodeType.props || node.type == CodeNodeType.staticProps) {
                        $span.html(`<span class="code-nav-item code-props">${_this.#getIcon(node.type)}</span><span>${node.name}</span><span class="env-obj-des">${node.des}</span>`);
                    }
                    else {
                        $span.html(`<span class="code-nav-item code-method">${_this.#getIcon(node.type)}</span><span title="${node.segment??''}">${node.name}</span><span class="env-obj-des">${node.des}</span>`);
                    }
                },
            },
            data: {
                simpleData: { enable: false },
                //key: { name: "name" }
            },
            callback: {
                onDblClick: function (event, id, node) {
                    if (!node) return;
                    if (node.type == "object") return;

                    let objNode = node.getParentNode();

                    if (node.type == CodeNodeType.props || node.type == CodeNodeType.staticProps) {
                        //插入属性
                        _this.#insertCode(`_${objNode.name}.${node.name}`);
                    }
                    else {
                        //插入方法调用
                        _this.#insertCode(`_${objNode.name}.${node.name}()`);
                    }
                }
            }
        }

        this._objTree = $.fn.zTree.init($("#pageObjTree"), setting, envInfos);
    }

    #getIcon(type) {
        if (type == CodeNodeType.object || type == "object") {
            //对象
            return `<svg t="1749808345818" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="85306" id="mx_n_1749808345819" width="16" height="16"><path d="M671.616 202.816L864 395.264v224l-448 248.896-192.384-192.576v-224z" fill="#2c2c2c" opacity=".1" p-id="85307"></path><path d="M896 395.264v224l-16.384 27.968-448 248.768-38.4-5.376L200.96 698.24 192 675.584v-224l16.064-27.968-7.104 50.624 54.656 54.592v133.376L384 790.72v-133.376l9.408 9.408 38.4 5.376 16.192-9.152v150.656l384-213.312V449.664l47.616-26.432 7.04-50.624z" fill="#2c2c2c" opacity=".75" p-id="85308" data-spm-anchor-id="a313x.search_index.0.i10.2fd13a81eqbqmS" class=""></path><path d="M864 395.264l-448 248.896-192.384-192.448 448-248.896z" fill="currentColor" opacity=".1" p-id="85309"></path><path d="M431.616 672l-38.4-5.376L200.96 474.368l7.104-50.624 448-248.896 38.4 5.376 192.384 192.384-7.04 50.624zM276.224 459.072l145.344 145.344 389.824-216.512-145.344-145.408z" fill="#2c2c2c" p-id="85310" data-spm-anchor-id="a313x.search_index.0.i9.2fd13a81eqbqmS" class=""></path><path d="M256 896H96l-32-32v-704l32-32H256v64H128v640h128zM992 128H832v64h128v640h-128v64h160l32-32v-704z" fill="currentColor" p-id="85311"></path></svg>`;
        }
        else if (type == CodeNodeType.var) {
            //变量
            //return `<svg t="1747297418812" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="5021" width="16" height="16"><path d="M1024 292.571429c0-7.314286-7.314286-7.314286-14.628571-7.314286H804.571429l51.2-204.8V65.828571c0-7.314286-7.314286-7.314286-14.628572-7.314285h-73.142857c-7.314286 0-14.628571 7.314286-14.628571 14.628571l-65.828572 212.114286H446.171429l51.2-204.8V65.828571H409.6c-7.314286 0-14.628571 7.314286-14.628571 14.628572l-58.514286 204.8H124.342857c-7.314286 0-14.628571 7.314286-14.628571 14.628571l-21.942857 73.142857v14.628572c7.314286 7.314286 7.314286 7.314286 14.628571 7.314286h204.8l-58.514286 234.057142H36.571429c-7.314286 0-14.628571 7.314286-14.628572 14.628572l-21.942857 73.142857v14.628571c0 7.314286 7.314286 7.314286 14.628571 7.314286H219.428571l-51.2 204.8v14.628572c0 7.314286 7.314286 7.314286 14.628572 7.314285h73.142857c7.314286 0 14.628571-7.314286 14.628571-14.628571l51.2-212.114286h241.371429L512 943.542857v14.628572c7.314286 7.314286 7.314286 7.314286 14.628571 7.314285h73.142858c7.314286 0 14.628571-7.314286 14.628571-14.628571l51.2-212.114286H877.714286c7.314286 0 14.628571-7.314286 14.628571-14.628571l21.942857-73.142857v-14.628572c-7.314286-7.314286-7.314286-7.314286-14.628571-7.314286H709.485714l58.514286-234.057142h212.114286c7.314286 0 14.628571-7.314286 14.628571-14.628572l21.942857-73.142857c7.314286-7.314286 7.314286-7.314286 7.314286-14.628571zM599.771429 629.028571H358.4l58.514286-234.057142H658.285714l-58.514285 234.057142z" fill="currentColor" p-id="5022"></path></svg>`;
            return `<svg t="1749808998156" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="97514" width="16" height="16"><path d="M876.6 239.5c-0.5-0.9-1.2-1.8-2-2.5-5-5-13.1-5-18.1 0L684.2 409.3l-67.9-67.9L788.7 169c0.8-0.8 1.4-1.6 2-2.5 3.6-6.1 1.6-13.9-4.5-17.5-98.2-58-226.8-44.7-311.3 39.7-67 67-89.2 162-66.5 247.4l-293 293c-3 3-2.8 7.9 0.3 11l169.7 169.7c3.1 3.1 8.1 3.3 11 0.3l292.9-292.9c85.5 22.8 180.5 0.7 247.6-66.4 84.4-84.5 97.7-213.1 39.7-311.3zM786 499.8c-58.1 58.1-145.3 69.3-214.6 33.6l-8.8 8.8-0.1-0.1-274 274.1-79.2-79.2 230.1-230.1s0 0.1 0.1 0.1l52.8-52.8c-35.7-69.3-24.5-156.5 33.6-214.6 39.2-39.2 92.1-57.3 144-53.5L537 318.9c-12.5 12.5-12.5 32.8 0 45.3l124.5 124.5c12.5 12.5 32.8 12.5 45.3 0l132.8-132.8c3.7 51.8-14.4 104.8-53.6 143.9z" fill="currentColor" p-id="97515"></path></svg>`;
        }
        else if (type == CodeNodeType.props || type == CodeNodeType.staticProps) {
            //属性
            //return `<svg t="1749786387656" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="10490" width="16" height="16"><path d="M553.625 864.594c-7.875 18.843-29.531 27.843-48.375 19.968L76.156 706.345c-18.844-7.875-27.844-29.532-19.969-48.375 7.876-18.844 29.532-27.844 48.376-19.969l429 178.313C552.5 824 561.5 845.75 553.625 864.592z" fill="currentColor" p-id="10491"></path><path d="M485.656 864.406c7.875 18.844 29.531 27.844 48.375 19.969l414.375-172.219c18.844-7.875 27.844-29.531 19.969-48.375-7.875-18.843-29.531-27.843-48.375-19.968L505.625 816.03c-18.844 7.875-27.844 29.532-19.969 48.375z m67.969-159.187c-7.875 18.843-29.531 27.843-48.375 19.968L76.156 546.97c-18.844-7.875-27.844-29.532-19.969-48.375 7.876-18.844 29.532-27.844 48.376-19.969l429 178.313c18.937 7.687 27.937 29.437 20.062 48.28z" fill="currentColor" p-id="10492"></path><path d="M485.656 705.031c7.875 18.844 29.531 27.844 48.375 19.969l414.375-172.219c18.844-7.875 27.844-29.531 19.969-48.375S938.844 476.562 920 484.437l-414.375 172.22c-18.844 7.874-27.844 29.53-19.969 48.374zM969.031 335.47c-3.375-9.563-10.593-17.719-20.718-21.938l-429-178.312c-4.782-1.969-9.75-2.906-14.625-2.813-4.875-0.094-9.844 0.844-14.625 2.813L76.438 307.063c-10.97 4.5-18.563 13.687-21.47 24.28-0.093 0.188-0.093 0.47-0.187 0.657v0.094c-4.968 17.719 4.032 36.844 21.469 44.062l429 178.313c9.563 3.937 19.875 3.656 28.688-0.094h0.093l414.375-172.219c18.375-7.594 27.375-28.219 20.625-46.687z" fill="currentColor" p-id="10493"></path></svg>`;            
            return `<svg t="1749872328904" class="icon" viewBox="0 0 1460 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="60480" width="14" height="14"><path d="M1038.277004 21.980619l345.257707 171.93333A139.104636 139.104636 0 0 1 1460.59868 318.412599v375.37386a208.656954 208.656954 0 0 1-176.454231 206.153071l-782.880893 122.41208a139.104636 139.104636 0 0 1-91.948164-17.596736l-306.447514-180.279609A208.656954 208.656954 0 0 1 0 644.612971V308.327513a208.656954 208.656954 0 0 1 180.696922-206.779042L917.255971 1.949551a208.656954 208.656954 0 0 1 121.021033 20.031068zM1321.494044 359.378914L535.483297 479.634872v396.517765l727.169485-113.648487A69.552318 69.552318 0 0 0 1321.494044 693.786459zM139.104636 347.346363v297.266608a69.552318 69.552318 0 0 0 34.289293 59.954098l222.984732 131.245224V464.681124zM944.24227 139.176275l-8.346278 0.625971L228.827126 235.367131l247.049834 112.674755 692.462879-105.92818-192.03395-95.634438a69.552318 69.552318 0 0 0-23.786893-6.955231z"  p-id="60481" fill="currentColor"></path></svg>`;
            
        }
        else if (type == CodeNodeType.func) {
            //函数
            return `<svg t="1747298310130" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="29350" width="16" height="16"><path d="M848.457143 29.257143a117.028571 117.028571 0 0 1 116.970057 113.371428L965.485714 146.285714v550.999772a117.028571 117.028571 0 0 1-113.371428 116.970057l-3.657143 0.058514H146.285714V877.714286a29.257143 29.257143 0 0 0 27.062857 29.184L175.542857 906.971429h746.057143a43.885714 43.885714 0 0 1 2.574629 87.698285L921.6 994.742857H175.542857a117.028571 117.028571 0 0 1-116.970057-113.371428L58.514286 877.714286V146.285714a117.028571 117.028571 0 0 1 113.371428-116.970057L175.542857 29.257143h672.914286z m0 87.771428H175.542857a29.257143 29.257143 0 0 0-29.184 27.062858L146.285714 146.285714v580.256915h702.171429a29.257143 29.257143 0 0 0 29.184-27.062858l0.073143-2.194285V146.285714a29.257143 29.257143 0 0 0-27.062857-29.184L848.457143 117.028571z m-145.846857 83.850972a43.885714 43.885714 0 0 1 2.589257 87.683657l-2.589257 0.087771H391.226514l84.567772 94.427429a58.514286 58.514286 0 0 1 1.667657 76.127086l-2.091886 2.428343-82.695314 90.331428H702.610286a43.885714 43.885714 0 0 1 43.812571 41.296457l0.073143 2.589257a43.885714 43.885714 0 0 1-41.296457 43.797943l-2.589257 0.087772H326.231771a58.514286 58.514286 0 0 1-45.2608-95.597715l2.106515-2.428342 109.641143-119.808-110.562743-123.479772a58.514286 58.514286 0 0 1-14.818743-35.722971l-0.1024-3.306057a58.514286 58.514286 0 0 1 55.588571-58.455772l2.925715-0.058514H702.610286z" fill="currentColor" p-id="29351"></path></svg>`;
        }
        else if (type == CodeNodeType.class) {
            //类
            return `<svg t="1749797424446" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="1492" width="16" height="16"><path d="M653.198 541.634v-31.377H377.774v261.479h327.72l122.023-122.023h45.323l87.16 87.16v48.809L785.681 960h-48.809l-83.673-87.16v-34.864H346.397l-31.377-31.377V426.584l-73.214 76.7h-48.809L64 370.802v-45.323L325.479 64h45.323l132.483 128.996v48.809L381.261 360.342v83.673h327.72l118.537-118.537h45.323l87.16 87.16v45.323L785.681 632.28h-45.323l-87.16-90.646z m66.242-17.432l41.837 41.837 128.996-132.483-41.837-38.35L719.44 524.202z m0 327.72l41.837 41.837 128.996-132.482-41.837-41.837L719.44 851.922zM433.556 217.401l-87.16-83.673-212.668 212.669 83.673 87.16 216.155-216.156z" p-id="1493" fill="currentColor"></path></svg>`;
        }
        else if (type == CodeNodeType.method) {
            //方法
            return `<svg t="1742018065186" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="11153" width="16" height="16" xmlns:xlink="http://www.w3.org/1999/xlink"><path d="M512 8.416438l-436.252055 252.493151v503.583562l436.252055 251.090411 436.252055-251.090411V260.909589L512 8.416438z m328.241096 270.728767L512 471.320548 183.758904 279.145205 512 89.775342l328.241096 189.369863z m-694.356164 58.915069L476.931507 531.638356v381.545206L145.884932 723.813699V338.060274zM547.068493 914.586301V531.638356l331.046575-193.578082v384.350685L547.068493 914.586301z" fill="currentColor" p-id="11154"></path></svg>`;
        }
        else {
            return "";
        }
    }

    #insertCode(code) {
        let editor = this._editor;

        const position = editor.getPosition();
        const lineNumber = position.lineNumber;
        const column = position.column;


        editor.executeEdits("insert-method", [{
            range: new monaco.Range(lineNumber, column, lineNumber, column),
            text: code,
            forceMoveMarkers: true
        }]);

        // 调整光标到方法末尾
        const lines = code.split('\n');
        const newPosition = {
            lineNumber: lineNumber + lines.length - 1,
            column: lines[lines.length - 1].length + column
        };
        editor.setPosition(newPosition);
        editor.focus();
    }


    #dropDownBox;
    #treeView;
    #oldCode;

    async #initCodeDropDown(code) {
        let _this = this;

        this.#oldCode = code;

        let rootId = `root`;
        let rootData = [{
            id: rootId,
            name: "脚本导航",
            type: CodeNodeType.page,
            expanded: true,
            pos: {
                r: 0,
                c: 0,
            }
        }];


        let codeNavEle = document.getElementById("codeNav");
        EventHelper.Bind(codeNavEle, 'click', (e) => {
            let curCode = this._editor.getValue();
            if (curCode == this.#oldCode) return;

            this.#oldCode = curCode;

            const jsParse = new jsNavParse();
            //let parseCode = this.#analysisCode(curCode);
            let parseCode = jsParse.AnalysisCode(curCode);

            _this.#treeView.option({
                dataSource: parseCode,
            })

        });

        if (!this.#dropDownBox) {
            this.#dropDownBox = $('#codeNav').dxDropDownBox({
                value: 'root',
                valueExpr: 'id',
                displayExpr: 'name',
                placeholder: 'Select a value...',
                showClearButton: false,
                inputAttr: { 'aria-label': 'Owner' },
                dataSource: rootData,
                contentTemplate(e) { 
                    let curCode = _this._editor.getValue();
                    const jsParse = new jsNavParse();
                    //let bindData = _this.#analysisCode(curCode);
                    let bindData = jsParse.AnalysisCode(curCode);

                    _this.#oldCode = curCode;

                    const $treeView = $('<div>').dxTreeView({
                        dataSource: bindData,
                        dataStructure: 'plain',
                        keyExpr: 'id',
                        parentIdExpr: 'categoryId',
                        selectionMode: 'single',
                        displayExpr: 'name',
                        selectByClick: true,
                        searchEnabled: true,
                        itemTemplate(data, index, element) {
                            let item = document.createElement('a');
                            item.classList.add('code-nav-link');

                            let des = "";
                            if (data.des) {
                                des = `<span class="code-nav-des">(${data.des})</span>`
                            }

                            if (data.type == CodeNodeType.var) {
                                //变量
                                item.innerHTML = `<span class="code-nav-item code-var">${_this.#getIcon(data.type)}</span><span>${data.name}</span>${des}`;
                            }
                            else if (data.type == CodeNodeType.props || data.type == CodeNodeType.staticProps) {
                                //属性
                                item.innerHTML = `<span class="code-nav-item code-props">${_this.#getIcon(data.type)}</span><span>${data.name}</span>${des}`;
                            }
                            else if (data.type == CodeNodeType.func) {
                                //函数
                                item.innerHTML = `<span class="code-nav-item code-func">${_this.#getIcon(data.type)}</span><span>${data.name}</span>${des}`;
                            }
                            else if (data.type == CodeNodeType.class) {
                                //类
                                item.innerHTML = `<span class="code-nav-item code-class">${_this.#getIcon(data.type)}</span><span>${data.name}</span>${des}`;
                            }
                            else if (data.type == CodeNodeType.method) {
                                //方法
                                item.innerHTML = `<span class="code-nav-item code-method">${_this.#getIcon(data.type)}</span><span>${data.name}</span>${des}`;
                            }
                            else {
                                item.innerHTML = `<span>${data.name}</span>${des}`;
                            }


                            element.append(item);
                        },
                        onContentReady(args) {
                            //const value = e.component.option('value');
                            //_this.#syncTreeViewSelection(args.component, value);
                        },
                        selectNodesRecursive: false,
                        onItemSelectionChanged(args) {
                            if (!args.node?.selected) return;

                            let curDs = args.component.getDataSource()._items;
                            let curData = curDs.find((x) => { return x.id == args.node.key });
                            if (curData) {
                                _this._editor.setPosition({
                                    lineNumber: curData.pos.r,
                                    column:curData.pos.c,
                                });

                                _this._editor.focus();
                                _this._editor.revealPositionInCenterIfOutsideViewport({
                                    lineNumber: curData.pos.r,
                                    column: curData.pos.c,
                                });
                            }

                            e.component.close();
                        },
                    });

                    _this.#treeView = $treeView.dxTreeView('instance');

                    return $treeView;
                }

            });
        }
    }

    #initMonaco() {
        let _this = this;

        try {
            this.#initCodeDropDown((this._contextObj?.code) ?? "");
        }
        catch (err) {
            zlHint.Error("脚本导航处理异常", err);
        }

        //处理amd定义冲突问题
        if (window.define) delete define.amd;

        //配置编辑器的使用目录
        require.config({
            baseUrl: window.location.origin + '/lib/monaco-0.52.2/min',
            paths: { 'vs': window.location.origin + '/lib/monaco-0.52.2/min/vs' },
            'vs/nls': {
                availableLanguages: { '*': 'zh-cn' } // 强制使用中文语言包
            }
        });

        require(['vs/editor/editor.main'], function () {
            try {
                delete define.amd;//处理amd定义冲突

                monaco.languages.typescript.javascriptDefaults.setCompilerOptions({
                    target: monaco.languages.typescript.ScriptTarget.ES6,
                    allowNonTsExtensions: true,
                    //moduleResolution: monaco.languages.typescript.ModuleResolutionKind.NodeJs,
                    module: monaco.languages.typescript.ModuleKind.ES2015,
                    noEmit: true,
                    checkJs: true, // 启用对 JavaScript 文件的类型检查
                    allowJs: true,
                });

                /*
                monaco.languages.registerCompletionItemProvider('javascript', {
                    provideCompletionItems: function (model, position) {
                        let sugges = [];
    
                        var word = model.getWordUntilPosition(position);
                        var range = {
                            startLineNumber: position.lineNumber,
                            endLineNumber: position.lineNumber,
                            startColumn: word.startColumn,
                            endColumn: word.endColumn
                        };
    
                        sugges.push({
                            label: 'customMethod',
                            kind: monaco.languages.CompletionItemKind.Function,
                            insertText: '【customMethod】',
                            range: range,
                            detail: '这是一个自定义方法',
                            documentation: '这是一个自定义方法的文档说明'
                        });
                         
                        return {suggestions: sugges};
                    }
                });
                */

                _this.#initScriptEnv();

                //_this.#initPageEnv();

                //_this.#initProvider();

                _this.#initPageObjScript();

                let codeTheme = "";
                if (IsDarkTheme()) codeTheme = "vs-dark";


                _this._editor = monaco.editor.create(document.getElementById('codeEditor'), {
                    value: _this._contextObj.code ? _this._contextObj.code : `
/**在当前脚本中需要遵循以下调用规范
 *
 * 关于对象的访问说明：
 *     1.脚本中可使用page对象进行页面元素访问；
 *     2.脚本中使用“ _组件名称 ” 前缀可直接操作指定组件的属性或方法，如 _列表1.Name;
 *     3.如需要根据视图的展现名称访问组件，可使用page.pageContent.GetComponents方法查询组件；
 *     4.page.pageContent.ComponentList包含了界面组件的所有实例对象
 * 关于事件的说明：
 *     1.page提供了onComponentLoaded事件和onLoaded事件供自定义扩展使用；
 *     2.page.onComponentLoaded 在页面内所有组件完成初始化后触发
 *     3.page.onLoaded 在所有组件加载和页面内容载入完成后触发
 *
 */




/**
 * 组件加载完成事件处理
 * @param {PageContent} pageContent
*/
page.onComponentLoaded=(pageContent)=>{

}

/**
 * 页面载入完成事件处理
 * @param {PageContent} pageContent
*/
page.onLoaded=(pageContent)=>{

}
`,
                    language: 'javascript',
                    sandbox: false,
                    externalScripts: [],
                    suggest: { showMethods: true },  // 启用方法建议
                    hover: { enabled: true },        // 启用悬停提示
                    quickSuggestions: true,           // 实时建议
                    theme: codeTheme,
                    /*
                    javascriptOptions: {
                        enableJavaScriptLanguageService: true,
                        types: ['node'],
                    }*/
                });
                 

                // 添加“折叠当前代码块”菜单项
                _this._editor.addAction({
                    id: 'fold-current',
                    label: '折叠当前区域',
                    contextMenuGroupId: 'outline',
                    contextMenuOrder: 990,
                    run: function (editor) {
                        editor.trigger('', 'editor.fold');
                    }
                });

                // 添加“展开当前代码块”菜单项
                _this._editor.addAction({
                    id: 'unfold-current',
                    label: '展开当前区域',
                    contextMenuGroupId: 'outline',
                    contextMenuOrder: 991,
                    run: function (editor) {
                        editor.trigger('', 'editor.unfold');
                    }
                });

                // 折叠所有代码块
                _this._editor.addAction({
                    id: 'fold-all',
                    label: '折叠所有',
                    contextMenuGroupId: 'outline',
                    contextMenuOrder: 992,
                    run: function (editor) {
                        editor.trigger('', 'editor.foldAll');
                    }
                });

                // 展开所有代码块
                _this._editor.addAction({
                    id: 'unfold-all',
                    label: '展开所有',
                    contextMenuGroupId: 'outline',
                    contextMenuOrder: 993,
                    run: function (editor) {
                        editor.trigger('', 'editor.unfoldAll');
                    }
                }); 

                /*
                // 设置 TypeScript 编译选项
                monaco.languages.typescript.typescriptDefaults.setCompilerOptions({
                    target: monaco.languages.typescript.ScriptTarget.ES2015,
                    module: monaco.languages.typescript.ModuleKind.ES2015,
                    allowNonTsExtensions: true,
                });
                */

                //*/            
            }
            catch (e) {
                zlHint.Error("编辑器初始化异常", e);
            }

            window.addEventListener('resize', function () {
                _this._editor.layout();
            });
        });
    }

    #initScriptEnv() {
        let _this = this;
        if (_this._contextObj.js) {
            _this._contextObj.js.forEach(async (filePath) => {
                const scriptContent = await _this.#loadScriptContent(filePath);
                monaco.languages.typescript.javascriptDefaults.addExtraLib(scriptContent, filePath);

                _this._extFile.set(filePath, 1);
            });
        }

        if (_this._contextObj.es) {
            _this._contextObj.es.forEach(async (filePath) => {
                let scriptContent = await _this.#loadScriptContent(filePath);
                
                scriptContent = scriptContent.replaceAll("import", "//import");
                scriptContent = scriptContent.replaceAll("export {", "//export {");
                scriptContent = scriptContent.replaceAll("export", "");
                
                monaco.languages.typescript.javascriptDefaults.addExtraLib(scriptContent, filePath);

                _this._extFile.set(filePath, 1);
            });
        }

        if (_this._contextObj.globalScript) {
            monaco.languages.typescript.javascriptDefaults.addExtraLib(_this._contextObj.globalScript, `global_cus_script.js`);
        }
    }

    #initPageObjScript() {
        if (!this._contextObj.env) return;

        for (let evnObj of this._contextObj.env) {
            this.#loadPageObjScript(evnObj);
        }
    }

    async #loadPageObjScript(envObj) {
        if (!envObj) return;

        let importFile = envObj.file;
        if (!importFile) return;

        let referFiles = [importFile]; 

        while (referFiles.length > 0) {
            let curFile = referFiles.shift();

            if (this._extFile.has(curFile)) continue; 

            this._extFile.set(curFile, 1);

            let scriptContent = await this.#loadScriptContent(curFile);

            let sf = ProjectEnv.getSourceFile(curFile);
            if (!sf) sf = ProjectEnv.createSourceFile(curFile, scriptContent);
            if (sf) {
                let imports = sf.getImportDeclarations();
                for (let imp of imports) {
                    let filePath = imp.getModuleSpecifierValue();
                    referFiles.push(filePath);
                }
            }

            scriptContent = scriptContent.replaceAll("import", "//import");
            scriptContent = scriptContent.replaceAll("export {", "//export {");
            scriptContent = scriptContent.replaceAll("export", "");

            monaco.languages.typescript.javascriptDefaults.addExtraLib(scriptContent, curFile);
        }

        //添加声明定义
        let declare = envObj.script;
        monaco.languages.typescript.javascriptDefaults.addExtraLib(declare, `${envObj.type}_${uuid()}_cus_script.js`);
    }
         

    /**
     * 载入脚本内容
     * @param {any} filePath
     * @returns
     */
    async #loadScriptContent(filePath) {
        const response = await fetch(filePath, { mode: 'same-origin' });
        return await response.text();
    }


    #bindEvent() {
        let btnClose = document.getElementById("btnClose");
        EventHelper.Bind(btnClose, "click", (ev) => { this.#closeEditor(); });
        let btnSave = document.getElementById("btnSave");
        EventHelper.Bind(btnSave, "click", async (ev) => {
            //校验脚本成功后，在保存
            if (await this.#scriptValid() == 1) {
                this.#saveEditor();
            }
        });
    }

    #closeEditor() {
        this._layer.layer.close(this._layer.idx);
    }

    //保存脚本
    #saveEditor() {
        // 调用回调onSave
        if(typeof this._contextObj.onSave === "function") {
            this._contextObj.onSave(this._editor.getValue());
        }
        this.#closeEditor();
    }

    //脚本验证
    async #scriptValid() {
        try {
            if (typeof this._contextObj.onValid === "function") {
                await this._contextObj.onValid(this._editor.getValue());
            }

            return true;
        }
        catch (err) {
            let stack = ""; //err.stack.substring(1, err.stack.indexOf(`at async #debugScript`)).replaceAll("at ", "<br><b>at </b>");
            //return await zlMsgBox.Sure("当前脚本执行异常，是否继续保存？<br>错误信息:" + err.message + "<br>" + stack);
            let emsg = err.message?.replaceAll("<", "&lt;");
            emsg = emsg?.replaceAll(">", "&gt;");

            return await zlMsgBox.Confirm("当前脚本执行异常，是否应用当前脚本？<br>错误信息:<a style='color:red;'>" + emsg + "</a><br>" + stack, ["应用", "取消"]);
        }
    }

    static {
        //import { ProjectEnv, TsmProject } from "/lib/tsmorph-1.0.0/ts-morph-browser.esm.js?v=[import-ver]";
    }
}


export class ScripteditorPage extends Startup {
    static _instance;

    static {
        if (!ScripteditorPage._instance) {
            ScripteditorPage._instance = new ScripteditorPage();
        }

        ScripteditorPage._instance.Start();
    }

    Start() {
        super.Start();

        window.InitCodeEditor = function (layer, contextObj) {
            let codeEditor = new CodeEditor(layer, contextObj);
            codeEditor.Init();
        }
    }


}