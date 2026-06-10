import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsDynamicComponent } from "/runtime/module/zlhrscomponentcore.js?v=[import-ver]";
//import { zlHrsElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { FileApi } from "/runtime/api/doctreeapi.js?v=[import-ver]";
import { EventHelper } from "/runtime/utils/corehelper.js?v=[import-ver]";

class path {
    static extname = (filename) => {
        if (!filename || typeof filename != 'string') {
            return false
        }
        ;
        let a = filename.split('').reverse().join('');
        let b = a.substring(0, a.search(/\./)).split('').reverse().join('');
        return b
    }

    static basename = function (str) {
        var idx = str.lastIndexOf('/')
        idx = idx > -1 ? idx : str.lastIndexOf('\\')
        if (idx < 0) {
            return str
        }
        return str.substring(idx + 1);
    }
}

class utils {
    fileName = 'content';
    kityminder = 'kityminder.json'
    imgRegex = /\.(png|jpe?g|gif)/i
    task = ['start', 'oct', 'quarter', '3oct', 'half', '5oct', '3quar', '7oct', 'done', 'pause']

    //唯一id
    guid() {
        const S4 = () => (((1 + Math.random()) * 0x10000) | 0).toString(16).substring(1)
        return (S4() + S4() + '-' + S4() + '-' + S4() + '-' + S4() + '-' + S4() + S4() + S4())
    }

    // 对象模糊匹配key值
    objMatchingkey(obj = {}, key) {
        return Object.keys(obj).find((v) => v.indexOf(key) >= 0)
    }
}

class xmindToJSON extends utils {
    //读取图片文件信息
    async getImageInfo(res, v) {
        const file = await res.file(v).async('base64')
        const base64 = `data:image/${(path.extname(v) || 'png').replace(/\./g, '')};base64,` + file
        if (typeof window === 'object') {
            const img = new Image()
            img.src = base64
            // 加载完成执行
            img.onload = () => {
                let {
                    width,
                    height
                } = img
                const maxWith = 200
                if (width > maxWith) {
                    const scale = maxWith / width
                    width = width * scale
                    height = height * scale
                }
                return Promise.resolve({
                    width,
                    height,
                    base64,
                    name: v
                })
            }
            img.onerror = () => {
                return Promise.resolve({
                    base64,
                    name: v
                })
            }
        }
        return {
            base64,
            name: v
        }
    }

    // 素组递归格式化
    toKityJSON(data = [], imgFiles) {
        const list = data.attached || (Array.isArray(data) ? data : data.title ? [data] : [])
        return list.map((v) => {
            const {
                topic
            } = v || {}
            return this.rootFormData((topic || v), imgFiles)
        })
    }

    //xmind 转 json需要的数据格式
    rootFormData(data, imgFiles) {
        const {
            title = '', notes = {
                plain: {
                    content: ''
                }
            }, image = {
                src: ''
            }, 'xhtml:img': xmlInfo, markers = [], 'marker-refs': markerRefs = {}
        } = data || {}
        let {
            children
        } = data || {}
        // 百度脑图xml转json的children属性
        const {
            topics = {}
        } = children || {}
        const {
            topic
        } = topics || {}
        if (Array.isArray(topics)) {
            children = topics
        } else if (Array.isArray(topic)) {
            children = topic
        } else if (Array.isArray(data)) {
            children = data
        }
        const text = title[super.objMatchingkey(title, 'text')] || title
        //图片
        const imageAttr = (xmlInfo || {})['_attributes'] || {}
        const src = imageAttr['xhtml:src']
        let imageSize = {
            width: imageAttr['svg:width'],
            height: imageAttr['svg:height']
        }
        const imageData = imgFiles[path.basename(src || image.src)] || {}
        const imageBase = imageData.base64
        if (imageBase && (!imageSize.width || !imageSize.height)) {
            imageSize = {
                width: imageData.width,
                height: imageData.height
            }
        }
        //标记属性
        let priority, progress
        let markerList = markerRefs['marker-ref'] || markers
        if (!Array.isArray(markerList)) {
            let arrayNew = [];
            arrayNew.push(markerList)
            markerList = arrayNew;
        }
        markerList.forEach(v => {
            const attr = v['_attributes'] || v
            const markerId = attr['markerId'] || attr['marker-id']
            if (markerId.indexOf('priority') >= 0) {
                const num = Number(markerId.replace(/[^0-9]/ig, ''))
                if (!isNaN(num)) priority = num
            } else if (markerId.indexOf('task') >= 0) {
                const index = this.task.findIndex(r => markerId.split('-').pop() === r)
                progress = index + 1
            }
        })
        const params = {
            children: this.toKityJSON(topic || children, imgFiles),
            data: {
                text,
                priority,
                progress,
                note: notes.plain.content,
                image: imageBase,
                imageSize
            }
        }
        return params
    }

    async xmindToJSON(data) {
        try {
            if (typeof data === 'string') {
                let r = await fetch(data);
                data = await r.arrayBuffer();
            }

            const zip = new JSZip()
            //xmind解压
            const res = await zip.loadAsync(data, {
                optimizedBinaryString: true
            })
            const {
                files
            } = res
            //查找xmind content json或xml文件
            const keys = super.objMatchingkey(files, `${this.fileName}.json`) || super.objMatchingkey(files, this.fileName)
            const isJsonFile = path.extname(keys).indexOf('json') >= 0
            //查找是否存在kityminder.json文件
            const kityminderFile = files[this.kityminder]
            const file = kityminderFile || files[keys]
            if (!file) {
                return Promise.reject(new Error('文件解析失败'))
            }
            const fileVal = await res.file(file.name).async('string')
            //如果存在kityminder.json文件直接返回
            if (kityminderFile) {
                return Promise.resolve(fileVal)
            } else {
                //获取解压包的图片列表
                const imglist = Object.keys(files).filter(v => this.imgRegex.test(path.basename(v)))
                let imgListBase = await Promise.all(imglist.map(v => this.getImageInfo(res, v)))
                const imgFiles = {}
                imgListBase.forEach(v => {
                    imgFiles[path.basename(v.name)] = v
                })
                //读取content.json 或者 content.xml 转换成脑图数据
                const xmindData = {
                    template: 'default',
                    theme: 'fresh-blue',
                    root: {
                        data: {
                            text: ''
                        },
                        children: []
                    }
                }
                let content
                if (!isJsonFile) {
                    //xml转json
                    const json = JSON.parse(xml2json(format(fileVal, {
                        collapseContent: true
                    }), {
                        compact: true,
                        spaces: 4
                    }))
                    content = json['xmap-content'].sheet.topic
                } else {
                    content = (JSON.parse(fileVal).shift() || {
                        rootTopic: {}
                    }).rootTopic
                }

                xmindData.root = {
                    ...xmindData.root,
                    //格式化为kityminder文件格式
                    ...this.rootFormData(content, imgFiles)
                }
                return Promise.resolve(xmindData)
            }
        } catch (e) {
            return Promise.reject(e)
        }
    }
}


export class zlMind extends zlHrsDynamicComponent { 


//export class zlMind extends zlHrsElement { 
    _option;
    _mindContainer;
    _editor;
    _minder;
    _waitPromise;
    _readOnly;
    _xmindParser;

    static links = {
        css: [
            "/runtime/module/zldoclib-mind/zlmind.css?v=[import-ver]"],
        js: ["/lib/jszip-3.10.1/jszip.min.js", "/lib/xmltojson-1.0.0/xml-parser-xo.js", "/lib/xmltojson-1.0.0/xml-format.js","/lib/xmltojson-1.0.0/xml-json.js"],
    }
    constructor() {
        super();
        this._waitPromise = Promise.withResolvers();
        this._xmindParser = new xmindToJSON();
    }

    get AllowEdit() {
        return true;
    }
    /**
     * 渲染html
     */
    Render(event) {
        super.Render(event);

        if (this.isRender) {
            return;
        }

        this._mindContainer = document.createElement("iframe");
        this._mindContainer.classList.add("zl-mind-frame");
        this._mindContainer.srcdoc = `
        <html>
        <head>
    <link rel="stylesheet" href="/lib/local-kitymind-1.0.55/bower_components/bootstrap/dist/css/bootstrap.css" />
    <link rel="stylesheet" href="/lib/local-kitymind-1.0.55/bower_components/codemirror/lib/codemirror.css" />
    <link rel="stylesheet" href="/lib/local-kitymind-1.0.55/bower_components/hotbox/hotbox.css" />
    <link rel="stylesheet" href="/lib/local-kitymind-1.0.55/bower_components/kityminder-core/dist/kityminder.core.css" />
    <link rel="stylesheet" href="/lib/local-kitymind-1.0.55/bower_components/color-picker/dist/color-picker.min.css" />    
    <!-- endbower -->
    <link rel="stylesheet" href="/lib/local-kitymind-1.0.55/kityminder.editor.min.css">
    <link rel="stylesheet" href="/runtime/module/zldoclib-mind/zlmind.css" />

<script src="/lib/jquery-3.5.1/jquery.min.js"></script>
 <script src="/lib/local-kitymind-1.0.55/bower_components/jquery/dist/jquery.js"></script>
<script src="/lib/local-kitymind-1.0.55/bower_components/bootstrap/dist/js/bootstrap.js"></script>
<script src="/lib/local-kitymind-1.0.55/bower_components/angular/angular.js"></script>
<script src="/lib/local-kitymind-1.0.55/bower_components/angular-bootstrap/ui-bootstrap-tpls.js"></script>
<script src="/lib/local-kitymind-1.0.55/bower_components/codemirror/lib/codemirror.js"></script>
<script src="/lib/local-kitymind-1.0.55/bower_components/codemirror/mode/xml/xml.js"></script>
<script src="/lib/local-kitymind-1.0.55/bower_components/codemirror/mode/javascript/javascript.js"></script>
<script src="/lib/local-kitymind-1.0.55/bower_components/codemirror/mode/css/css.js"></script>
<script src="/lib/local-kitymind-1.0.55/bower_components/codemirror/mode/htmlmixed/htmlmixed.js"></script>
<script src="/lib/local-kitymind-1.0.55/bower_components/codemirror/mode/markdown/markdown.js"></script>
<script src="/lib/local-kitymind-1.0.55/bower_components/codemirror/addon/mode/overlay.js"></script>
<script src="/lib/local-kitymind-1.0.55/bower_components/codemirror/mode/gfm/gfm.js"></script>
<script src="/lib/local-kitymind-1.0.55/bower_components/angular-ui-codemirror/ui-codemirror.js"></script>
<script src="/lib/local-kitymind-1.0.55/bower_components/marked/lib/marked.js"></script>
<script src="/lib/local-kitymind-1.0.55/bower_components/kity/dist/kity.min.js"></script>
<script src="/lib/local-kitymind-1.0.55/bower_components/hotbox/hotbox.js"></script>
<script src="/lib/local-kitymind-1.0.55/bower_components/json-diff/json-diff.js"></script>
<script src="/lib/local-kitymind-1.0.55/bower_components/kityminder-core/dist/kityminder.core.min.js"></script>
<script src="/lib/local-kitymind-1.0.55/bower_components/color-picker/dist/color-picker.min.js"></script>
<!-- endbower -->
<script src="/lib/local-kitymind-1.0.55/kityminder.editor.min.js"></script>
<script src="/lib/local-kitymind-1.0.55/diy.js"></script>
        </head>
        <body ng-app="kityminderDemo" ng-controller="MainController">
            <kityminder-editor on-init="initEditor(editor, minder)" data-theme="fresh-green"></kityminder-editor>
            <iframe name="frameFile" style="display:none;"></iframe>
        </body>
        </html>


        <script>
            var mindInstance;

                //思维导图初始化
                angular.module('kityminderDemo', ['kityminderEditor'])
                    .controller('MainController', ['$scope', function ($scope) {
                        $scope.initEditor = function (editor, minder) {
                            window._editor = editor;
                            window._minder = minder;

                            minder.disable();
                        };
                    }]);


            window.Init = function(self){
                mindInstance = self;
                mindInstance._editor = window._editor;
                mindInstance._minder = window._minder;

                self._waitPromise.resolve(1);
            }

        </script>
        `;
        this.append(this._mindContainer);

        let _this = this;

        this._mindContainer.addEventListener('load', (e)=>{
            _this._mindContainer.contentWindow.Init(_this);
        });

        //超时自动解锁
        setTimeout(() => {
            this._waitPromise.resolve(1);
        }, 3000);
    }


    /**
     * {
            Id: "文件ID",
            DocPath: srcFile,
            StorageTag: "文件相对路径",
            Suffix: "文件扩展名称",
            FileName: "文件显示名称",
        }
     * @param {any} option
     */

    Init(option) {
        let _this = this;
        this._option = option;

        this._waitPromise.promise.then(async (par) => { 
            //读取文件内容
            let fileContent = FileApi.GetFileContent(option.Id, option.StorageTag);
            
            let fileType ="json";
            if (option.Suffix == 'xmind') {
                if (fileContent.content.startsWith("PK\x03\x04\x14\x00")) {
                    let xmindContent = await _this._xmindParser.xmindToJSON(option.DocPath);
                    fileContent.content = JSON.stringify(xmindContent);
                }
            }

            this._editor.minder.importData(fileType, fileContent.content)
                .then(function (data) {

                });
        });
    }

    get fileBlob() {
        let content = this._editor.minder.exportData("json");
        return content.then(c => {
            const blob = new Blob([c], { type: 'text/plain' });
            const file = new File([blob], this._option.Id);
            return file;
        });
    }

    get onlyRead() {
        return this._readOnly;
    }

    set onlyRead(val) {
        if (this._readOnly === val) return;

        this._readOnly = val;

        if (val) {
            this._minder.disable();
        }
        else {
            this._minder.enable();
        }

        this._editor.hotbox.state("main").deactive();        
    }



    /**
     * 初始化组件参数
     * @param {any} option
     * @returns
     */
    async InitOption(option) {
        return new Promise(async (resolve, reject) => {
            try {
                await super.InitOption(option).catch(e => { throw e });

                //this.#container = option?.container;
                resolve();
            }
            catch (error) {
                reject(error);
            }
        });
    }


    async DataRender() {
        await super.DataRender();
    }


    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister("zl-mind", zlMind);
    }
}

//zlHtmlElement.zlCustomRegister("zl-mind", zlMind);