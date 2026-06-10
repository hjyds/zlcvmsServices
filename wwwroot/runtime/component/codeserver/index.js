import { BaseComponent, DataComponent, HtmlComponent } from "/runtime/component/baseComponent.js?v=[import-ver]";
import { zlCodeServer } from  "/runtime/module/zlcodeserver/zlcodeserver.js?v=[import-ver]"

export class CodeServerComponent extends HtmlComponent {
    constructor(options) {
        super(options);
    }

    LinkType = 0;//联动类型 0-不支持，1-双向支持，2-发起，3-接受

    Render() {
        super.Render();

        if (this.IsRender) {
            //已经进行了渲染，则判断是否属性发生了更改
            if (this.isPropMatch("src")) {
                this.component.src = this.properties.src;
            }
            return;
        }
        this.Container.innerHTML = `<zl-codeserver style="height: 100%;display: flex;width: 100%;align-items: flex-start;"></zl-codeserver>`;

    }

    async Init() {
    }
}