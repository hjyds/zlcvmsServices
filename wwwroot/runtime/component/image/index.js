/* eslint-disable */

import { BaseComponent, HtmlComponent } from "/runtime/component/baseComponent.js?v=[import-ver]";
import { ButtonTool, ComboboxTool } from "/runtime/utils/extendtools.js?v=[import-ver]";
import { EventHelper } from "/runtime/utils/corehelper.js?v=[import-ver]";

export class ContentAlign {
    static 左上 = 0;
    static 居左= 1;
    static 左下= 2;
    static 中上= 3;
    static 居中= 4;
    static 中下= 5;
    static 右上= 6;
    static 居右= 7;
    static 右下 = 8;
};
export class ImageComponent extends HtmlComponent {
    LinkType = 0;//联动类型 0-不支持，1-双向支持，2-发起，3-接受

    //配置组件的基本依赖
    static baseDependencies = [
        "/runtime/component/image/index.css?v=[import-ver]"
    ];
    //配置组件进入设计状态使的依赖
    static designDependencies = [];
    static _propertiesDefault = {
        src: "",
        contentAlign: ContentAlign.左上
    }
    //属性配置信息
    static _propertiesDesInfo = [
        {
            name: "src",
            alias: "链接地址",
            editType: {
                name: "文本"
            },
            defaultValue: "",
            group: "基本",
            tips: "图片的网络地址，绝对或者相对地址",
            hide: false,
        },
        {
            name: "contentAlign",
            alias: "对齐方式",
            editType: {
                name: "选项",
                data: [
                    {
                        name: "左上",
                        value: ContentAlign.左上
                    },
                    {
                        name: "居左",
                        value: ContentAlign.居左
                    },
                    {
                        name: "左下",
                        value: ContentAlign.左下
                    },
                    {
                        name: "中上",
                        value: ContentAlign.中上
                    },
                    {
                        name: "居中",
                        value: ContentAlign.居中
                    },
                    {
                        name: "中下",
                        value: ContentAlign.中下
                    },
                    {
                        name: "右上",
                        value: ContentAlign.右上
                    },
                    {
                        name: "居右",
                        value: ContentAlign.居右
                    },
                    {
                        name: "右下",
                        value: ContentAlign.右下
                    }
                ],
                valueExpr: "value",
                displayExpr: "name",
            },
            defaultValue: "",
            group: "基本",
            tips: "图片的网络地址，绝对或者相对地址",
            hide: false,
        },
    ];

    #baseContainer;
    #img;

    constructor(options) {
        super(options);
    }

    async Init() {
        return new Promise(async (resolve, reject) => { 
            try
            {
                await super.Init().catch(e=>{throw e});

                let $container = $(this.Container);
                this.#baseContainer = $container.find(".zl-image-container");
                if (!this.#baseContainer.length) {
                    $container.append(`<div class="zl-image-container"><img class="zl-image" src="" onerror="this.src='/imags/pic_default.png';"></div>`);
                    this.#baseContainer = $container.find(".zl-image-container");
                }
                this.#img = $container.find(".zl-image");

                this.ImgPreview(this.#img[0]); // 传入img元素

                // 初始化时应用所有属性
                this.#updateProperties({
                    src: this.Properties.GetValue("src"),
                    contentAlign: this.Properties.GetValue("contentAlign")
                });

                resolve();                
            }
            catch(err){
                zlHint.Error("组件初始化异常", err);
                reject(err);
            }
        });
    }

    ImgPreview(img) {
        img.addEventListener("dblclick", (event) => {
            const imgSrc = event.target.src;

            // 打开弹窗
            const layerIndex = layer.open({
                type: 1,
                title: false,
                closeBtn: 0,
                shade: [0.8, '#000'],
                shadeClose: true,
                area: ['90%', '90%'], // 弹窗尺寸
                content: `
    <div style="width: 100%; height: 100%; overflow: auto;">
        <img src="${imgSrc}" style="width: 100%; height: 100%; object-fit: contain;" tabindex="0"> 
    </div>
    <svg style="position: absolute; right: 10px; top: 10px; cursor: pointer;" t="1742018540482" class="icon close" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="18457" xmlns:xlink="http://www.w3.org/1999/xlink" width="32" height="32">
            <path d="M512 883.2A371.2 371.2 0 1 0 140.8 512 371.2 371.2 0 0 0 512 883.2z m0 64a435.2 435.2 0 1 1 435.2-435.2 435.2 435.2 0 0 1-435.2 435.2z" fill="#5A5A68" p-id="18458"></path>
            <path d="M557.056 512l122.368 122.368a31.744 31.744 0 1 1-45.056 45.056L512 557.056l-122.368 122.368a31.744 31.744 0 1 1-45.056-45.056L466.944 512 344.576 389.632a31.744 31.744 0 1 1 45.056-45.056L512 466.944l122.368-122.368a31.744 31.744 0 1 1 45.056 45.056z" fill="currentColor" p-id="18459"></path>
        </svg>
        <button class="btn" style="position: absolute;top: 7px;right: 56px;color: var(--BodyText);">查看原图</button>
`,
                success: function (layero, index) {
                    // 为 SVG 元素添加点击事件，关闭弹窗
                    const svgElement = layero.find(".close")[0];
                    svgElement.addEventListener("click", () => {
                        layer.close(index);
                    });
                    const imgElement = layero.find("img")[0];
                    const btnElement = layero.find("button")[0];
                    btnElement.addEventListener("click", () => {
                        if (imgElement.classList.contains("original")) {
                            // 如果已经是原图，进行缩放
                            imgElement.style.width = "100%";
                            imgElement.style.height = "100%";
                            imgElement.style.maxWidth = "";
                            imgElement.style.maxHeight = "";
                            imgElement.style.objectFit = "contain";
                            btnElement.textContent = "查看原图";
                            imgElement.classList.remove("original");
                        } else {
                            // 如果不是原图，显示原图
                            imgElement.style.width = "auto";
                            imgElement.style.height = "auto";
                            imgElement.style.objectFit = "none";
                            imgElement.style.maxWidth = "none";
                            imgElement.style.maxHeight = "none";
                            btnElement.textContent = "查看缩略图";
                            imgElement.classList.add("original");
                        }
                    });

                    // 添加键盘事件监听，按 ESC 键关闭弹窗
                    document.addEventListener("keydown", function escListener(e) {
                        if (e.key === "Escape") {
                            layer.close(index);
                            document.removeEventListener("keydown", escListener); // 移除事件监听
                        }
                    });
                    imgElement.focus(); // 设置焦点到按钮上
                }
            });
        });
    }

    PropertyChange(modifyProps, sourceProps) {
        super.PropertyChange(modifyProps, sourceProps);

        const props = modifyProps.props;
        const propData = {}
        for (const prop of props) {
            propData[prop] = modifyProps[prop];
        }
        // 直接调用updateProperties方法来更新修改的属性
        this.#updateProperties(propData);
    }

    /**
     * 更新组件属性的统一方法
     * @param {Object} props - 需要更新的属性对象
     */
    #updateProperties(props) {
        for (const prop in props) {
            const value = props[prop];
            switch (prop) {
                case "src":
                    this.#img.attr("src", value);
                    break;
                case "contentAlign":
                    // 使用 justify-content 和 align-items 设置对齐方式
                    const alignSettings = this.#getAlignSettings(Number(value));
                    this.#baseContainer.css({
                        "display": "flex",
                        "justify-content": alignSettings.justifyContent,
                        "align-items": alignSettings.alignItems
                    });
                    break;
            }
        }
    }

    /**
        * 根据对齐方式枚举值获取对应的justify-content和align-items值
        * @param {Number} alignValue - ContentAlign枚举值
        * @returns {Object} - 包含justifyContent和alignItems的对象
        */
    #getAlignSettings(alignValue) {
        switch (alignValue) {
            case ContentAlign.左上:
                return { justifyContent: "flex-start", alignItems: "flex-start" };
            case ContentAlign.居左:
                return { justifyContent: "flex-start", alignItems: "center" };
            case ContentAlign.左下:
                return { justifyContent: "flex-start", alignItems: "flex-end" };
            case ContentAlign.中上:
                return { justifyContent: "center", alignItems: "flex-start" };
            case ContentAlign.居中:
                return { justifyContent: "center", alignItems: "center" };
            case ContentAlign.中下:
                return { justifyContent: "center", alignItems: "flex-end" };
            case ContentAlign.右上:
                return { justifyContent: "flex-end", alignItems: "flex-start" };
            case ContentAlign.居右:
                return { justifyContent: "flex-end", alignItems: "center" };
            case ContentAlign.右下:
                return { justifyContent: "flex-end", alignItems: "flex-end" };
            default:
                return { justifyContent: "flex-start", alignItems: "flex-start" }; // 默认左上
        }
    }

    Unload() {
        super.Unload();
    }

    ActiveDesign() {
        super.ActiveDesign();
    }

    LeaveDesign() {
        super.LeaveDesign();
    }

    ExtendTools() {
        return [
            ...super.ExtendTools(),
        ];
    }
}