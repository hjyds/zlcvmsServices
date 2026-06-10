import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsElement } from "/runtime/module/elementBase.js?v=[import-ver]";

export class ZLPDF extends zlHrsElement {

    static props = {
    }
    AllowEdit = false;
    constructor() {
        super();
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

        this.Container.innerHTML = `<iframe class="zl-pdf"></iframe>`;

    }

    Init({ DocPath }) {
        let iframe = $(this.Container).find(".zl-pdf");
        iframe[0].addEventListener('error', function (e) {
            layer.msg("加载PDF失败！");
            console.log("加载PDF失败:"+e);
        });

        fetch(DocPath).then((res) => {
            return res.blob()
        }).then(blob => {
            const blobUrl = URL.createObjectURL(blob);
            iframe.attr("src", blobUrl);
        })

    }

    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-pdf', ZLPDF);
    }
}

//zlHtmlElement.zlCustomRegister("zl-pdf", ZLPDF);