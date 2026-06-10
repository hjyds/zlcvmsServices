/* eslint-disable */

import { ContainerComponent } from "/runtime/component/baseComponent.js?v=[import-ver]";
import { ButtonTool, ComboboxTool } from "/runtime/utils/extendtools.js?v=[import-ver]";

export class ButtonComponent extends ContainerComponent {
    constructor(options) {
        super(options);
    }

    async Init() {
        return new Promise(async (resolve, reject) => {
            try
            {
                await super.Init().catch((e)=>{throw e});
                this.Container.innerHTML = '<button class="zl-btn">我是按钮组件</button>';

                resolve();
            }
            catch (error) {
                zlHint.Error("组件初始化异常", error);
                reject(error);
            }
        });

    }

    Loaded() {
        super.Loaded();
        console.log("ButtonComponent OnInited");
    }

    Unload() {
        super.Unload();
        console.log("ButtonComponent OnDestroy");
    }

    ActiveDesign() {
        super.ActiveDesign();
        console.log("ButtonComponent OnEdit");
    }
    LeaveDesign() {
        super.LeaveDesign();
        console.log("ButtonComponent OnExitEdit");
    }

    ExtendTools() {
        return [...super.ExtendTools()];
    }
}
