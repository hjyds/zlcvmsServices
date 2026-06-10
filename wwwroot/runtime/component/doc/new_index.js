import { DynamicComponent } from "/runtime/component/baseComponent.js?v=[import-ver]";
import { ButtonTool } from "/runtime/utils/extendtools.js?v=[import-ver]";
import { ZLDoc } from "/runtime/module/zldoc/zldoc.js?v=[import-ver]";

export class doc extends DynamicComponent {
    LinkType = 3;//联动类型 0-不支持，1-双向支持，2-发起，3-接受

    //配置组件的基本依赖
    static baseDependencies = [];
    //配置组件进入设计状态使的依赖
    static designDependencies = [];

    static _propertiesDesInfo = [
        {
            name: "禁止编辑",
            alias: "禁止编辑",
            editType: {
                name: "布尔"
            },
            defaultValue: false,
            group: "数据",
            tips: "当勾选后，组件编辑按钮隐藏",
            hide: false,
        },
        {
            name: "禁止下载",
            alias: "禁止下载",
            editType: {
                name: "布尔"
            },
            defaultValue: false,
            group: "数据",
            tips: "当勾选后，组件下载按钮隐藏",
            hide: false,
        }
    ];

    #option = {
        showTree: false,
    };

    get Name() {
        let name = this.Properties.GetValue("name");
        if (!name) {
            name = "文档"
        }
        return name;
    }

    get Resource() {
        return {
            "ViewId": "doc",
        };
    }

    ExtendTools() {
        return [
        ];
    }

    /**
     * 如果可以LinkType不为0,则需要返回联动字段
     * @returns [{field:xxx,fieldName:xxx}]
     */
    GetLinkFields() {
        return [{ field: "文件", fieldName: "文件" }]
    }

    async LinkRefresh(field, value, option, linkConditionType) {
        super.LinkRefresh(field, value, option, linkConditionType);
        this.#option.禁止编辑 = this.Properties.GetValue("禁止编辑");
        this.#option.禁止下载 = this.Properties.GetValue("禁止下载");
        if (field != "文件" || value === null || value === undefined) {
            this.#loadDocOption();
            return;
        };

        if (Array.isArray(value)) {
            this.#loadDocOption({
                files: value,
                is_edit: true,
            });
        }
        //如果是字符串，就把它当成id联动
        else if (typeof value === 'string') {
            this.#loadDocOptionById(value);
        }
        else {
            zlHint.Error("联动类型不支持");
        }
    }

    /**初始化（请求服务） */
    async Init() {
        return new Promise(async (resolve, reject) => {
            try {
                await super.Init().catch(e => { throw e });

                resolve();
            }
            catch (err) {
                zlHint.Error("组件初始化异常", err);
                reject(err);
            }
        });


    }

    Dispose() {
        super.Dispose();

        this.component?.Dispose();
    }

    /**
     * 设计态选择视图变化
     * @param {*} option 
     */
    PropertyChange(modifyProps, sourceProps) {
        super.PropertyChange(modifyProps, sourceProps);
        this.Render();
    }

    /**渲染事件（执行html渲染） */
    Render() {
        super.Render();
        this.Container.innerHTML = "";

        this.component = document.createElement("zl-doc");
        this.Container.appendChild(this.component);
        this.component.ownerContextObj = this;
    }

    #loadDocOption(data) {
        if (!this.component) return;
        this.component.option = {
            ...this.#option,
            docData: data
        }
    }

    #loadDocOptionById(id) {
        if (!this.component) return;
        this.component.option = {
            ...this.#option,
            resource_type_id: id
        }
    }
}