import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsDynamicComponent, zlHrsHtmlComponent } from "/runtime/module/zlhrscomponentcore.js?v=[import-ver]";
import { OperationExec } from "/runtime/operation/operation.js?v=[import-ver]"


export class zlButton extends zlHrsHtmlComponent {


    LinkType = 0;//联动类型 0-不支持，1-双向支持，2-发起，3-接受
    IsGenerateDefName = true;

    constructor() {
        super();
    }

    static _propertiesDesInfo = [
        {
            name: "显示名称",
            alias: "显示名称",
            group: "基本",
            defaultValue: "按钮",
            editType: {
                name: "文本",
            },
        },
        {
            name: "类别",
            alias: "类别",
            group: "样式",
            defaultValue: "0",
            editType: {
                name: "选项",
                valueExpr: "value",
                displayExpr: "name",
                data: [
                    {
                        name: "主按钮",
                        value: "0",
                    },
                    {
                        name: "次按钮",
                        value: "1",
                    },
                    //{
                    //    name: "无背景色按钮",
                    //    value: "2",
                    //}
                ]
            },
        },
        {
            name: "大小",
            alias: "大小",
            group: "样式",
            defaultValue: "1",
            editType: {
                name: "选项",
                valueExpr: "value",
                displayExpr: "name",
                data: [
                    {
                        name: "小",
                        value: "0",
                    },
                    {
                        name: "中",
                        value: "1",
                    },
                    {
                        name: "大",
                        value: "2",
                    },
                    {
                        name: "超大",
                        value: "3",
                    },
                ]
            },
        },
        {
            name: "对齐方式",
            alias: "对齐方式",
            group: "样式",
            defaultValue: "1",
            editType: {
                name: "选项",
                valueExpr: "value",
                displayExpr: "name",
                data: [
                    {
                        name: "居左对齐",
                        value: "0",
                    },
                    {
                        name: "居中对齐",
                        value: "1",
                    },
                    {
                        name: "居右对齐",
                        value: "2",
                    },
                ]
            },
        },
        {
            name: "操作配置",
            alias: "",
            group: "操作",
            editType: {
                name: "按钮",
                btnName: "配置",
                click: function () {
                    let properties = this;

                    //打开操作配置
                    layer.open({
                        type: 2,
                        title: "操作配置",
                        shade: 0.3,
                        btn: ["确定", "取消"],
                        area: ['80vw', "80vh"], //宽高
                        content: "/runtime/module/zlbutton/zlbuttonOperCfg.html?v=[import-ver]",
                        success: function (layero, index) {
                            let iframeWin = window[layero.find('iframe')[0]['name']];
                            //iframeWin.Info = inputPara;
                            iframeWin.InitCfg({webApiEnv:webapi,
                                cfg: properties.GetValue("操作明细"),
                                componentList: [...properties.Instance.Owner.ComponentList.values()],
                                udsCode: webapi.udsCode
                            });
                        },
                        yes: function (index, layero) {
                            let iframeWin = window[layero.find('iframe')[0]['name']];
                            const data = iframeWin.GetCfg();
                            if (data) {
                                layer.close(index);
                                properties.SetValue("操作明细", data);
                            }
                        },
                        end: function () {

                        }
                    });

                }
            },
        },
    ];


    static links = {
        css: ["/runtime/module/zlbutton/zlbutton.css?v=[import-ver]"],
        js: [],
    }


    LoadFace() {
        super.LoadFace();

        let maxType = Number(this.Properties.GetValue("大小") ?? 1);
        let height = 24 + (maxType * 8);
        let fontSize = 12 + (maxType * 2);

        let alignType = Number(this.Properties.GetValue("对齐方式") ?? 1);

        let displayName = this.Properties.GetValue("显示名称");
        if (!displayName) {
            displayName = "按钮"
            this.Properties.SetValue("显示名称", displayName);
        }

        let btnType = Number(this.Properties.GetValue("类别") ?? 0);


        let operConfig = this.Properties.GetValue("操作明细");

        this.style.height = height + "px";
        this.style.padding = 2 + (maxType * 2) + "px 10px";
        this.style.fontSize = fontSize + "px";

        if (btnType == 0) {
            this.style.backgroundColor = "var(--ContentAccent1)";
            this.style.color = "var(--PageBackground)";
        }
        else if (btnType == 1) {
            this.style.backgroundColor = "var(--EmphasisBackground)";
            this.style.color = "var(--BodyText)";
        }
        else {
            //扩展其他类别...
        }

        this.style.width = "fit-content";
        this.parentElement.style.display = "flex";
        this.parentElement.style.alignItems = "center";

        if (alignType == 0) {
            this.parentElement.style.justifyContent = "left";
        }
        else if (alignType == 1) {
            this.parentElement.style.justifyContent = "center";
        }
        else {
            this.parentElement.style.justifyContent = "right";
        }

        const buttonEle = document.createElement("div");

        buttonEle.className = "dx-button-content";
        if (operConfig?.OperDescription) {
            buttonEle.title = operConfig?.OperDescription ?? "";
        }

        buttonEle.innerHTML = (operConfig?.Icon ?? "") + `<span class="dx-button-text">${displayName}</span>`;//<i class="dx-icon dx-svg-icon"></i>

        this.innerHTML = "";

        //operConfig = {
        //    Name: this.Properties.GetValue("操作配置"),
        //    BeforeTips: "确认执行吗?",
        //    Operation: [
        //        {
        //            "OperId": "b2535812-d42e-ef70-1e1e-7a6a64114cff",
        //            "Type": null,
        //            "Sno": 1,
        //            "Paras": [
        //                {
        //                    "Name": "c86eacf5-26b8-1bc2-c897-0d40ea4ed53d",
        //                    "Value": "a3f8b9d3-6ba9-4e6a-891d-172d0279d507"
        //                },
        //                {
        //                    "Name": "ec18fefb-2013-d2d7-3651-8124762d350f",
        //                    "Value": "40486932-afcb-4f32-9c58-6da4a732192d"
        //                },
        //                {
        //                    "Name": "b2016057-6523-a5b4-8c58-518aa58f94e3",
        //                    "Value": "bdc86f61-1c1c-45ca-8d1f-9e6a9cba78d4"
        //                },
        //                {
        //                    "Name": "a7e0e788-ab12-d7cf-53d1-ae2ab24d2224",
        //                    "Value": "d739d207-7f21-3744-c3f1-368ca4adbdc5"
        //                },
        //                {
        //                    "Name": "f03bb50d-5b0b-fdd5-5034-8994f9ff783c",
        //                    "Value": "侧边栏"
        //                },
        //                {
        //                    "Name": "a65bca21-65fb-8ebc-52cb-6751d0716fe8",
        //                    "Value": "{\"display\":\"组件资源.字段.资源明细Id\",\"code\":\"组件资源.字段.resource_detail_id\"}"
        //                }
        //            ],
        //            "RunExpress": null,
        //            "RetValueName": "result",
        //            "UseMemo": null,
        //            "IsCheck": false,
        //            "ContextObj": this.Owner.ComponentList.get("com_wssaxnxbxe"),
        //        },
        //        {
        //            "OperId": "b2535812-d42e-ef70-1e1e-7a6a64114cff",
        //            "Type": null,
        //            "Sno": 1,
        //            "Paras": [
        //                {
        //                    "Name": "c86eacf5-26b8-1bc2-c897-0d40ea4ed53d",
        //                    "Value": "a3f8b9d3-6ba9-4e6a-891d-172d0279d507"
        //                },
        //                {
        //                    "Name": "ec18fefb-2013-d2d7-3651-8124762d350f",
        //                    "Value": "40486932-afcb-4f32-9c58-6da4a732192d"
        //                },
        //                {
        //                    "Name": "b2016057-6523-a5b4-8c58-518aa58f94e3",
        //                    "Value": "bdc86f61-1c1c-45ca-8d1f-9e6a9cba78d4"
        //                },
        //                {
        //                    "Name": "a7e0e788-ab12-d7cf-53d1-ae2ab24d2224",
        //                    "Value": "d739d207-7f21-3744-c3f1-368ca4adbdc5"
        //                },
        //                {
        //                    "Name": "f03bb50d-5b0b-fdd5-5034-8994f9ff783c",
        //                    "Value": "侧边栏"
        //                },
        //                {
        //                    "Name": "a65bca21-65fb-8ebc-52cb-6751d0716fe8",
        //                    "Value": "{\"display\":\"组件资源.字段.资源明细Id\",\"code\":\"组件资源.字段.resource_detail_id\"}"
        //                }
        //            ],
        //            "RunExpress": null,
        //            "RetValueName": "result",
        //            "UseMemo": null,
        //            "IsCheck": false,
        //            "ContextObj": this.Owner.ComponentList.get("com_yu7zp4abmcf"),
        //        },
        //    ],
        //};

        if (operConfig) {
            let _this = this;

            let operClone = JSON.parse(JSON.stringify(operConfig));

            operClone.Operation.forEach((oper) => {
                oper.ContextObj = _this.Owner.ComponentList.get(oper.ContextObj);

            });

            buttonEle.addEventListener("click", async () => {
                OperationExec.MultiComponentOperCall(operClone);
            });
        }
        this.Append(buttonEle);
    }

    /**
     * 设计态选择视图变化
     * @param {*} option 
     */
    PropertyChange(modifyProps, sourceProps) {
        super.PropertyChange(modifyProps, sourceProps);
        this.LoadFace();
    }




    VisibilityChanged(val) {
        super.VisibilityChanged(val);
    }

    /*
    * 组件被移除后进行对应的对象或相关元素的释放销毁
    */
    Dispose() {
        super.Dispose();
    }


    /**
     * 获取资源编辑权限
     * @returns {boolean} 返回当前权限状态
     * @description 获取当前对象的权限状态值
     */
    GetPowerState() {
        //return this.#option.view.authority_type;
    }



    async TriggerAction(action, data) {
    }


    static {
        //自动注册，必须放在类的最后
        zlHtmlElement.zlCustomRegister('zl-button', zlButton);
    }
}

//zlHtmlElement.zlCustomRegister('zl-button', zlButton);