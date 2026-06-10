import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsElement } from "/runtime/module/elementBase.js?v=[import-ver]";

export class zlCodeReader extends zlHrsElement {

    static props = {
    }
    AllowEdit = false;

    constructor() {
        super();
    }

    #type = {
        "js": "text/javascript",
        "json": "application/json",
        "cs": "text/plain",
        "sln": "text/plain",
        "css": "text/css",
    }

    #option = {
        Suffix: "",
        FileName: "",
        Id: "",
        onLoaded: null,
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

        this.Container.innerHTML = `<iframe class="zl-pdf" src="/HrsLabelPage/zlCodeEditor/CodeEditor.html"></iframe>`;

    }

    set onLoaded(call) {
        this.#option.onLoaded = call;
    }

    Init({ DocPath, Suffix, FileName, Id }) {
        let codelanguage = Suffix;
        if (Suffix === "cs") {
            codelanguage = "csharp";
        } else if (Suffix === 'sln') {
            codelanguage = 'xml';
        } else if (Suffix === "js") {
            codelanguage = "javascript";
        } else if (Suffix === "cshtml") {
            codelanguage = "html";
        }
        let iframe = $(this.Container).find(".zl-pdf");
        this.#option.Suffix = Suffix;
        this.#option.FileName = FileName;
        this.#option.Id = Id;
        iframe[0].addEventListener('error', function (e) {
            layer.msg("加载失败！");
            console.error("加载失败:" + e);
        });

        iframe[0].onload = async () => {
            const code = await (await fetch(DocPath)).text();
            iframe[0].contentWindow.InitEditor({
                value: code,
                language: codelanguage,
                readOnly: true,
                minimap: false,
                onLoaded: (editor, e) => {
                    typeof this.#option.onLoaded === 'function' && this.#option.onLoaded(editor, e);
                }
            });
        }
    }

    get value() {
        return $(this.Container).find(".zl-pdf")[0].contentWindow.GetCodeContent();
    }

    get fileBlob() {
        const type = this.#type[this.#option.Suffix];
        const blob = new Blob([this.value], { type });
        const fileName = `${this.#option.Id}`;
        const file = new File([blob], fileName, {
            type,
            lastModified: new Date()
        });
        return file;
    }


    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-codereader', zlCodeReader);
    }
}

//zlHtmlElement.zlCustomRegister("zl-codereader", zlCodeReader);