/*
 * @Author: tyl
 * @Date: 2024-12-30 16:52:24
 * @LastEditors: tyl 
 * @LastEditTime: 2025-01-08 16:36:57
 * @Description: 考试部件
 * 
 * Copyright (c) 2025 by tyl, All Rights Reserved. 
 */

import { DynamicComponent } from "/runtime/component/baseComponent.js?v=[import-ver]";
import { ButtonTool } from "/runtime/utils/extendtools.js?v=[import-ver]";
import { zlExamination } from "/runtime/module/zlexamination/zlexamination.js?v=[import-ver]";

export class examination extends DynamicComponent {
    LinkType = 1;//联动类型 0-不支持，1-双向支持，2-发起，3-接受

    //配置组件的基本依赖
    static baseDependencies = [];
    //配置组件进入设计状态使的依赖
    static designDependencies = [];

    //考试记录资源
    get #examinationRecordResource() {
        return this.Properties.GetValue("examSetId");
    }
    //考试记录视图
    get #examinationRecordView() {
        return this.Properties.GetValue("examSetViewId");
    }
    //考试安排明细ID
    #examinationDetailId = "ae679604-a880-411f-9b0b-0759b838c4ba";
    //试题设置资源
    get #examinationQuestionResource() {
        return this.Properties.GetValue("questionsSettingId");
    }

    /**默认属性 */
    static _propertiesDefault = {

    };

    constructor(options) {
        super(options);
    }

    ExtendTools() {
        return [
            {
                type: ButtonTool,
                caption: "",
                title: "考试专用部件配置",
                icon: `<svg t="1735540506723" class="icon" viewBox="0 0 1182 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="5282" width="16" height="16"><path d="M886.793615 0h-591.323944L0 512 295.613897 1024h591.323943L1182.647887 512z m-71.006948 897.754742H368.303474l-223.789671-387.581596 223.789671-387.533522h447.531268l223.741596 387.581597z" p-id="5283" fill="currentColor"></path><path d="M591.227793 512.384601m-162.013145 0a162.013146 162.013146 0 1 0 324.026291 0 162.013146 162.013146 0 1 0-324.026291 0Z" p-id="5284" fill="currentColor"></path></svg>`,
                onClick: () => {
                    let viewDisplayConfig = {
                        examSetId: this.Properties.GetValue("examSetId"),//考试定义Id
                        examSetViewId: this.Properties.GetValue("examSetViewId"),//考试定义视图Id
                        questionsSettingId: this.Properties.GetValue("questionsSettingId"),//试题设置Id
                    };

                    const configModal = document.createElement('zl-examconfig');
                    $(document.body).append(configModal);
                    configModal.Open();
                    configModal.value = viewDisplayConfig;

                    configModal.onSave = (viewDisplayConfig) => {
                        this.Properties.BeginUpdate();
                        this.Properties.SetValue("examSetId", viewDisplayConfig.examSetId);
                        this.Properties.SetValue("examSetViewId", viewDisplayConfig.examSetViewId);
                        this.Properties.SetValue("questionsSettingId", viewDisplayConfig.questionsSettingId);
                        this.Properties.EndUpdate();

                        ////触发命令响应
                        //msgnotify.PublicMsg("property-sync-display", this.Properties);

                        configModal.remove();
                    }

                    configModal.onClose = () => {
                        configModal.remove();
                    }
                }

            }
        ]
    }

    /**初始化（请求服务） */
    async Init() {
        return new Promise(async (resolve, reject) => { 
            try
            {
                await super.Init().then(e=>{throw e});
                        
                this.#init();

                resolve();
            }
            catch(err){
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
        let component = document.createElement("zl-examination");
        this.Container.appendChild(component);
        component.ownerContextObj = this;
        component.option = {
            examinationRecordResource: this.#examinationRecordResource,
            examinationRecordView: this.#examinationRecordView,
            examinationDetailId: this.#examinationDetailId,
            examinationQuestionResource: this.#examinationQuestionResource,
        }
    }

    GetCurrentData() {
        return null;
    }

    /**
     * 获取资源编辑权限
     * @returns {boolean} 返回当前权限状态
     * @description 获取当前对象的权限状态值
     */
    GetPowerState() {
        return null;
    }

    /**
     * 初始化
     */
    #init() {
        const _this = this;

    }

    async TriggerAction(action, data) {
        this.component.TriggerAction(action, data);
    }

    /**
     * 获取数据
     * @param {*} data 数据
     */
    LoadData(data) {
        //this.component.data = data;

    }
}