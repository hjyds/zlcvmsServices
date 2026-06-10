import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { FileApi } from "/runtime/api/doctreeapi.js?v=[import-ver]";
export class ZLImage extends zlHrsElement {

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

        
    }

    Init(option) {
        let { DocPath } = option

        if (option.Suffix?.toLowerCase() == "svg") {
            let fileContent = FileApi.GetFileContent(option.Id, option.StorageTag);

            let svgContent = fileContent.content;
            this.Container.innerHTML = `<div class="zl-image">${svgContent}</div>`;
        }
        else {
            let zImg = this.Container.querySelector("img");
            if (!zImg) {
                this.Container.innerHTML = `<img class="zl-image" />`;
                zImg = this.Container.querySelector(".zl-image");
            }
            
            zImg.setAttribute("src", DocPath);
        }
    }

    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-image', ZLImage);
    }
}

//zlHtmlElement.zlCustomRegister("zl-image", ZLImage);