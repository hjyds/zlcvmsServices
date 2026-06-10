/*
 * @Author: tyl
 * @Date: 2024-12-30 16:52:24
 * @LastEditors: tyl 
 * @LastEditTime: 2025-01-08 16:36:57
 * @Description: 页面部件
 * 
 * Copyright (c) 2025 by tyl, All Rights Reserved. 
 */

import { DynamicComponent } from "/runtime/component/baseComponent.js?v=[import-ver]";

export class PageComponent extends DynamicComponent {
    LinkType = 3;//联动类型 0-不支持，1-双向支持，2-发起，3-接受

    //配置组件的基本依赖
    static baseDependencies = [];
    //配置组件进入设计状态使的依赖
    static designDependencies = [];
    /**默认属性 */
    static _propertiesDefault = {

    };

    constructor(options) {
        super(options);
    }

    get Name() {
        let name = this.Properties.GetValue("name");
        if (!name) {
            name = "页面"
        }
        return name;
    }

    ExtendTools() {
        return []
    }

    get Resource() {
        return {
            "ViewId": "page",
        };
    }

    /**
     * 如果可以LinkType不为0,则需要返回联动字段
     * @returns [{field:xxx,fieldName:xxx}]
     */
    GetLinkFields() {
        return [{ field: "url", fieldName: "url" }]
    }

    async LinkRefresh(field, value, option, linkConditionType) {
        if (field != "url" || value === null || value === undefined) {
            return;
        };
        this.component.src = value
    }

    /**渲染事件（执行html渲染） */
    Render() {
        super.Render();
        this.Container.innerHTML = "";

        this.component = document.createElement("iframe");
        this.Container.appendChild(this.component);
        this.component.ownerContextObj = this;
        this.component.style.width = "100%";
        this.component.style.height = "100%";
        this.component.style.border = "1px solid var(--DisabledLines)";
    }

    /**初始化（请求服务） */
    async Init() {
        await super.Init().catch(e => { throw e });
        this.#init();
    }

    Dispose() {
        super.Dispose();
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