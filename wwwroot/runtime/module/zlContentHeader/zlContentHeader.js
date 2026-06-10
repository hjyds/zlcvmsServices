import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsElement } from "/runtime/module/elementBase.js?v=[import-ver]";

export class ZLContentHeader extends zlHrsElement {
    UseDataBind = true;
    UseBindOptimTag = true;

    static props = {
        title: "",
    }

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

        this.Container.innerHTML = `
                <div class="zl-content-header-left">
                    <div class="content-header-img">
                        <div class="content-header-img-block">HRS</div>
                    </div>
                    <div class="content-header-img-name">
                        <div class="content-header-img-name-text zbind-optim" z-bind="title">${this.title}</div>
                    </div>
                </div>
                <div class="zl-content-header-right">
                    <div class="zl-content-header-btngroup">
         
                    </div>
                </div>
        `;
    }

    static {
        //自动注册， 必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-content-header', ZLContentHeader);
    }
}

//zlHtmlElement.zlCustomRegister("zl-content-header", ZLContentHeader);
