/* eslint-disable */

import { BaseComponent, HtmlComponent } from "/runtime/component/baseComponent.js?v=[import-ver]";
import { ButtonTool, ComboboxTool } from "/runtime/utils/extendtools.js?v=[import-ver]";
import { EventHelper } from "/runtime/utils/corehelper.js?v=[import-ver]";

export class FlowContainer extends HtmlComponent {
    UsePointEvent = true;

    //配置组件的基本依赖
    static baseDependencies = [
    ];
    //配置组件进入设计状态使的依赖
    static designDependencies = [];

    #layoutContainer;
     
    constructor(options) {
        super(options);
    }

    async Init() {
        return new Promise(async (resolve, reject) => {
            try
            {
                await super.Init().catch(e=>{throw e});

                this.#layoutContainer = this.Container.querySelector(".lay_layout-row-container");
                if (!this.#layoutContainer) {
                    this.#layoutContainer = this.Owner._designer.CreateContainer();

                    this.Container.append(this.#layoutContainer);

                    this.Owner?._designer?.ResetContainerHelper(this.#layoutContainer);
                }

                resolve();
            }
            catch(err){
                zlHint.Error("组件初始化异常", err);
                reject(err);
            }
        });
    }
    /*
    Loaded() {
        super.Loaded();
    }*/

    Unload() {
        super.Unload();
    }

    ActiveDesign() {
        super.ActiveDesign();

        this.Owner?._designer?.ResetContainerHelper(this.#layoutContainer);
    }

    LeaveDesign() {
        super.LeaveDesign();

    }

    ExtendTools() {
        return [
            ...super.ExtendTools(),
            {
                type: ButtonTool,
                caption: "",
                title: "添加列",
                icon: `<svg t="1745734738513" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="5309" width="16" height="16"><path d="M434.902576 435.039187l0-7.656377c0-84.99479 0-214.688617 0-299.704896 0-34.795481 24.739451-61.302181 59.513442-61.912072 41.624003-0.741897-6.065136-0.720408 35.602869-0.021489 34.164101 0.566912 59.032488 27.182083 59.07649 61.739133 0.086981 84.797291 0.044002 214.274178 0.044002 299.07147l0 8.486278 8.289804 0c84.164888 0 213.008348 0 297.173237 0 38.395472 0 63.963801 25.546839 64.051805 64.029292 0.086981 38.482453 0.086981-12.391215 0 26.113751-0.088004 38.526455-25.65531 64.028269-64.007803 64.028269L597.473185 589.212546l-8.02886 0c-0.130983 2.182712-0.304945 4.01443-0.304945 5.824659-0.044002 85.234243 0.042979 215.125569-0.044002 300.337299 0 30.345122-17.671475 54.342676-45.245484 61.301158-5.454222 1.375324-11.257391 1.963725-16.929578 1.985214-39.530318 0.174985 10.253528 0.130983-29.275767 0.086981-36.650735-0.042979-62.698994-26.004257-62.741973-62.698994-0.042979-85.429695 0-215.538985 0-300.968679l0-5.868661-7.67889 0c-84.99479 0-214.710107 0-299.703873-0.021489-35.733852 0-62.087057-26.200732-62.175061-61.978587-0.086981-39.987736-0.086981 9.402137 0-30.563086 0.086981-35.384905 26.440186-61.58666 61.956074-61.58666 84.775802-0.044002 214.274178-0.021489 299.04998-0.021489C428.881442 435.039187 431.412079 435.039187 434.902576 435.039187L434.902576 435.039187zM434.902576 435.039187" p-id="5310" fill="currentColor"></path></svg>`,
                onClick: () => {
                    this.#layoutContainer.addColumn();
                }
            },
            {
                type: ButtonTool,
                caption: "",
                title: "删除列",
                icon: `<svg t="1745734862530" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="9114" width="16" height="16"><path d="M794.7 926.4H235.3c-73.7 0-133.6-59.9-133.6-133.6V231.9c0-73.7 59.9-133.6 133.6-133.6h559.4c73.7 0 133.6 59.9 133.6 133.6v560.9c0.1 73.7-59.9 133.6-133.6 133.6zM235.3 187.8c-24.3 0-44.1 19.8-44.1 44.1v560.9c0 24.3 19.8 44.1 44.1 44.1h559.4c24.3 0 44.1-19.8 44.1-44.1V231.9c0-24.3-19.8-44.1-44.1-44.1H235.3z" fill="currentColor" p-id="9115"></path><path d="M677.7 550.7H356.3c-24.7 0-44.8-20-44.8-44.8s20-44.8 44.8-44.8h321.4c24.7 0 44.8 20 44.8 44.8s-20.1 44.8-44.8 44.8z" fill="currentColor" p-id="9116"></path></svg>`,
                onClick: () => {
                    this.#layoutContainer.delColumn();
                }
            }
        ];
    }
}
