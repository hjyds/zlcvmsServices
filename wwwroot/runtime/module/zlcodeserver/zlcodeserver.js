import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsElement } from "/runtime/module/elementBase.js?v=[import-ver]";

export class zlCodeServer extends zlHrsElement {

    constructor() {
        super();
    }

    static links = {
        css: ["/runtime/module/zlcodeserver/zlcodeserver.css?v=[import-ver]"],
        js: [],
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

        this.Container.innerHTML = `<div class="zl-code-server-save">
            <div class="zl-code-server-save-btn">
            <svg t="1756189422442" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="4226" width="20" height="20"><path d="M819 65H205c-77.2 0-140 62.8-140 140v614c0 77.2 62.8 140 140 140h614c77.2 0 140-62.8 140-140V205c0-77.2-62.8-140-140-140z m-459.4 80h304.8v260.8c0 31.6-25.7 57.4-57.4 57.4H416.9c-31.6 0-57.4-25.7-57.4-57.4V145zM879 819c0 33.1-26.9 60-60 60H205c-33.1 0-60-26.9-60-60V205c0-33.1 26.9-60 60-60h74.6v260.8c0 75.7 61.6 137.4 137.4 137.4h190.1c75.7 0 137.4-61.6 137.4-137.4V145H819c33.1 0 60 26.9 60 60v614z" fill="#515151" p-id="4227"></path><path d="M574.3 393.1c22.1 0 40-17.9 40-40v-93.8c0-22.1-17.9-40-40-40s-40 17.9-40 40v93.8c0 22 17.9 40 40 40z" fill="#515151" p-id="4228"></path></svg>
        </div>
</div><iframe style="width: 100%;height: 100%;border: none;" class="zl-pdf"></iframe>`;
    }

    set src(url) {
        this.Container.querySelector('.zl-pdf').src = url;
    }

    Init() {
        const iframe = this.Container.querySelector(".zl-pdf");

        iframe.onload = () => {

        }

        iframe.onerror = (e) => {
            layer.msg("加载失败！");
            console.error("加载失败:" + e);
        }
    }


    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-codeserver', zlCodeServer);
    }
}

//zlHtmlElement.zlCustomRegister("zl-codeserver", zlCodeServer);