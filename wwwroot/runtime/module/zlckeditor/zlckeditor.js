import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { EventHelper } from "/runtime/utils/corehelper.js?v=[import-ver]";

export class zlCkeditor extends zlHrsElement {

    constructor() {
        super();
    }

    #onlyRead = true; // 默认只读
    #value = ""; // 默认值
    #container = null; // 容器
    #editorInstance = null; // 编辑器的实例
    #reloadHeightEvent = null;
    #pathValue = ""; // 路径值
    #option = null; // 配置项

    static links = {
        css: ["/runtime/module/zlckeditor/zlckeditor.css?v=[import-ver]"],
        js: [],
    }

    get AllowEdit() {
        return true;
    }

    Init(option) {
        this.className = "ck-content";
        this.#container = this.#createContainer();
        this.#Render();
        if (option) {
            this.#option = option;
            if (this.#option.DocPath) {
                this.pathValue = option.DocPath;
            }
        }
    }

    #initEditor() {
        if (this.#onlyRead) {
            this.#container.innerHTML = this.#value;
        }
        else {
            if (this.#editorInstance) return;

            // 引入编辑器js
            DynamicLoad.LoadScript("/lib/ckeditor-31.1.0/ckeditor.js");

            // 🌟 修复：改写为标准的 Class 类结构，防止 "is not a constructor" 错误
            class Base64UploadAdapterPlugin {
                constructor(editor) {
                    this.editor = editor;
                }
                init() {
                    this.editor.plugins.get('FileRepository').createUploadAdapter = (loader) => {
                        return {
                            upload: () => loader.file.then(file => new Promise((resolve, reject) => {
                                const reader = new FileReader();
                                reader.onload = () => resolve({ default: reader.result });
                                reader.onerror = error => reject(error);
                                reader.readAsDataURL(file);
                            })),
                            abort: () => { }
                        };
                    };
                }
            }

            ClassicEditor.create(this.#container, {
                height: '100%',
                extraPlugins: [Base64UploadAdapterPlugin], // 👈 注入这个类
                toolbar: {
                    items: [
                        'heading', '|',
                        'bold', 'italic', 'underline', 'stritethrough', 'subscript', 'superscript', 'removeFormat', '|',
                        'fontFamily', 'fontSize', 'fontColor', 'fontBackgroundColor', '|',
                        'alignment:left', 'alignment:center', 'alignment:right', 'alignment:justify', '|',
                        'numberedList', 'bulletedList', 'outdent', 'indent', '|',
                        'link', 'imageUpload', 'insertTable', 'horizontalLine', 'blockQuote', 'codeBlock', '|',
                        'undo', 'redo'
                    ],
                    shouldNotGroupWhenFull: true
                },
                table: {
                    contentToolbar: ['tableColumn', 'tableRow', 'mergeTableCells', 'tableProperties', 'tableCellProperties']
                }
            }).then(editor => {
                this.#editorInstance = editor;

                const resize = function () {
                    let editor = this.#editorInstance;
                    if (!editor) return;
                    let { editable, stickyPanel } = editor.ui.view;
                    let h = this.clientHeight - stickyPanel.element.clientHeight;
                    editable.element.parentElement.style.height = h + 'px';
                }
                this.#reloadHeightEvent = resize.bind(this);

                this.#reloadHeightEvent();
                EventHelper.Bind(window, "resize", this.#reloadHeightEvent);

                editor.setData(this.#value);
                editor.model.document.on('change', () => {
                    this.#value = editor.getData();
                });
            }).catch(error => {
                if (typeof zlHint !== 'undefined') zlHint.Error(error);
                else console.error(error);
            });
        }
    }

    #Render() {
        this.#initEditor();
        this.appendChild(this.#container);
    }

    #createContainer() {
        let div = document.createElement("div");
        div.addEventListener('contextmenu', function (event) {
            event.stopPropagation(); // 阻止事件冒泡
        });
        return div;
    }

    get Instance() {
        return this.#editorInstance;
    }

    #setValue() {
        if (this.#onlyRead === false) {
            if (this.#editorInstance === null) {
                this.#initEditor();
            } else {
                this.#editorInstance.setData(this.#value);
            }
        } else {
            this.#initEditor();
        }
    }

    #setReadOnly() {
        this.#initEditor();
    }

    set onlyRead(val) {
        if (this.#onlyRead === val) return;
        if (val === true) EventHelper.UnBind(window, "resize");
        this.#onlyRead = val;
        if (this.#editorInstance !== null) {
            this.innerHTML = "";
            this.#container = this.#createContainer();
            this.appendChild(this.#container);
            this.#editorInstance = null;
        }
        this.#setReadOnly();
    }

    get onlyRead() {
        return this.#onlyRead;
    }

    set value(val) {
        if (this.#value === val) return;
        this.#value = val;
        this.#setValue(val);
    }

    get value() {
        return this.#value;
    }

    Unload() {
        EventHelper.UnBind(window, "resize");
    }

    set pathValue(val) {
        this.#pathValue = val;
        const connectChar = val.includes('?') ? '&' : '?';
        const noCacheUrl = `${val}${connectChar}_t=${new Date().getTime()}`;
        fetch(noCacheUrl)
            .then(s => s.arrayBuffer())
            .then((buffer) => {
                let text = "";
                try {
                    const utf8Decoder = new TextDecoder('utf-8', { fatal: true });
                    text = utf8Decoder.decode(buffer);
                } catch (err) {
                    console.warn("UTF-8 解码失败，正在尝试使用 GBK 解码...");
                    const gbkDecoder = new TextDecoder('gbk');
                    text = gbkDecoder.decode(buffer);
                }

                if (!text.trim().startsWith('<') && !text.includes('</')) {
                    text = text.split(/\r?\n/)
                        .map(line => `<p>${line || '&nbsp;'}</p>`)
                        .join('');
                }

                this.value = text;
            })
            .catch(err => console.error("读取或解析文件失败:", err));
    }

    get pathValue() {
        return this.#pathValue;
    }

    get fileBlob() {
        const blob = new Blob([this.value], { type: 'text/plain' });
        const file = new File([blob], this.#option.Id);
        return file;
    }


    static {
        //自动注册，必须放在类的最后
        zlHtmlElement.zlCustomRegister('zl-ckeditor', zlCkeditor);
    }
}

//zlHtmlElement.zlCustomRegister("zl-ckeditor",
//    zlCkeditor
//)