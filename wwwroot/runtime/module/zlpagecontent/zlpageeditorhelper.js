import { componentType, ComponentLinkType } from "/runtime/component/baseComponent.js?v=[import-ver]";
import { publicConstVar } from "/runtime/utils/resconstvar.js?v=[import-ver]"

//提供页面编辑时的辅助接口方法
export class PageEditorHelper {
    static url_component_id = "com_url";
    #pageContent;
    _isDrawReleation;

    /**
     * @type {Array}
     */
    _relationLines = [];


    constructor(pageContent) {
        this.#pageContent = pageContent;

        this._isDrawReleation = localStorage["DrawReleation"] === 'true';
    }

    get Designer() {
        return this.#pageContent._designer;
    }

    get PageInfo() {
        return this.#pageContent._pageInfo;
    }

    get ComponentList() {
        return this.#pageContent.ComponentList;
    }


    /**
     * 清除关系线
     */
    ClearRelationLine() {
        if (!this._isDrawReleation) return;

        $(".relation-line-node").remove();

        this._relationLines.forEach((x) => {
            x.remove();
        });

        $(".leader-line").remove();
        $("#leader-line-defs").remove();

        this._relationLines = [];
    }

    //绘制关联线条
    #drawLine(srcEle, targetEle, lineType, text, color) {
        if (!this._isDrawReleation) return;

        let lineOption = {
            color: color,
            size: 2,
            dash: { len: 2, gap: 6 },
            endPlug: 'arrow3',
            endPlugColor: '#514f4f',
            endPlugSize: 2,
            path: lineType,
            endLabel: LeaderLine.pathLabel(text, { offset: 20, color: color, outlineSize: 0.08, fontSize: '12px', className: 'relation-text-label' }),
        }

        srcEle.classList.add("relation-line-start");
        targetEle.classList.add("relation-line-end");

        let line = new LeaderLine(srcEle, targetEle, lineOption);

        line.caption = text;
        line.fontColor = color;

        return line;
    }

    /**
     * 打开联动配置
     * @param {any} relFilterCB
     */
    OpenLinkageSetting(relFilterCB) {
    }

    /**
     * 绘制关联线条
     * @param {any} item
     * @returns
     */
    DrawRelationLine(item) {
        if (!this._isDrawReleation) return;

        let _this = this;

        this.ClearRelationLine();

        if (item.LinkType == ComponentLinkType.none) return;//不支持联动则退出绘制

        let curLinkages = this.PageInfo.linkage;
        if (this.Designer?.Options?.linkage) {
            curLinkages = this.Designer?.Options?.linkage;
        }

        if (!curLinkages || curLinkages.length <= 0) return;//没有配置联动关系则退出绘制

        try {

            //获取可见的容器
            let getVisibleContainer = function (eleIns) {
                let p = $(eleIns.Parent);
                if (p.length > 0) {
                    while (!p.is(':visible')) {
                        p = p.parent();
                        if (p.hasClass("layout")) break;
                    }
                }
                else {
                    p = $(document.getElementById("btnPageParConfig"));
                }

                return p;
            }

            //重置字体样式
            let resetLines = function () {
                _this._relationLines.forEach((line) => {
                    let srcLabel = LeaderLine.pathLabel(line.caption, { offset: 20, color: line.fontColor, outlineSize: 0.08, fontSize: '12px', className: 'relation-text-label' });
                    line.setOptions({
                        color: line.fontColor,
                        dash: { len: 2, gap: 6 },
                        endLabel: srcLabel
                    });
                })
            }

            //加粗字体
            let boldFont = function (isReset, line, color) {
                if (isReset) resetLines();

                if (line) {
                    let newPathLabel = LeaderLine.pathLabel(line.caption, {
                        color: color,
                        outlineSize: 0.1,
                        fontWeight: "bold",
                        fontSize: '15px',
                        className: 'relation-text-label'
                    });
                    line.setOptions({
                        color: "red",
                        dash: { len: 4, gap: 4 },
                        endLabel: newPathLabel
                    });
                }
            }

            //绘制关联其他组件的关系
            let mainParts = curLinkages.filter((x) => x.MainPart == item.Id) || [];
            if (mainParts && mainParts.length > 0) {
                let $selItemNode = $(item.Parent).children(".relation-line-node");
                if (!$selItemNode || $selItemNode.length <= 0) {
                    $selItemNode = $(`<div class="relation-line-node" id="line-node-${item.Id}" style="top:20%;"></div>`);
                    $(item.Parent).append($selItemNode);

                    $selItemNode.on("mouseover", function (event) {
                        event.stopPropagation();

                        _this._relationLines.forEach((line) => {
                            boldFont(false, line, line.fontColor);
                        });

                    });

                    //鼠标移除
                    $selItemNode.on("mouseout", function (event) {
                        event.stopPropagation();

                        resetLines();
                    });

                    $selItemNode.on("click", function (event) {
                        event.stopPropagation();

                        //this.OpenLinkageSetting((data) => {
                        _this.OpenLinkageSetting((data) => {
                            if (data.MainPart == item.Id || data.LowerPart == item.Id) {
                                return true;
                            }
                            else {
                                return false;
                            }
                        });
                    });
                }

                mainParts.forEach((mitem) => {
                    let lowerPartEle = this.ComponentList.get(mitem.LowerPart);// designPage.AllItems[mitem.LowerPart];
                    if (lowerPartEle) {

                        let lineType = "arc";
                        let hideTagCss = "";
                        let $nodeContainer;

                        //查找可见的父级容器
                        if (!$(lowerPartEle.Container).is(':visible')) {
                            hideTagCss = "relation-hide-node";
                            $nodeContainer = getVisibleContainer(lowerPartEle);
                        }
                        else {
                            $nodeContainer = $(lowerPartEle.Parent);
                        }

                        let $lowerNode = $nodeContainer.children(".relation-line-node");

                        if (!$lowerNode || $lowerNode.length <= 0 || hideTagCss) {
                            if (hideTagCss) {

                                let leftRand = Math.random() * ($nodeContainer.width());
                                $lowerNode = $(`<div class="relation-line-node ${hideTagCss}" id="line-node-${lowerPartEle.Id}" style="left:${leftRand}px;"></div>`);

                                //lineType = "fluid";
                            }
                            else {
                                $lowerNode = $(`<div class="relation-line-node " id="line-node-${lowerPartEle.Id}"></div>`);
                            }

                            //鼠标移入
                            $lowerNode.on("mouseover", function (event) {
                                event.stopPropagation();
                                boldFont(true, event.target?.relationLine, 'var(--ContentAccent2)');
                            });

                            //鼠标移除
                            $lowerNode.on("mouseout", function (event) {
                                event.stopPropagation();

                                resetLines();
                            });

                            $lowerNode.on("click", function (event) {
                                event.stopPropagation();

                                //this.OpenLinkageSetting((data) => {
                                _this.OpenLinkageSetting((data) => {
                                    if (data.MainPart == item.Id && data.LowerPart == lowerPartEle.Id) {
                                        return true;
                                    }
                                    else {
                                        return false;
                                    }
                                });
                            });

                            $nodeContainer.append($lowerNode);

                            if (Math.abs($selItemNode[0].getBoundingClientRect().x - $lowerNode[0].getBoundingClientRect().x) >= 40) {
                                lineType = "fluid";
                            }
                            else {
                                lineType = "arc";
                            }

                        }

                        let linkFieldName = this.ComponentList.get(mitem.MainPart).GetLinkFields().find((x) => x.field == mitem.LinkField)?.fieldName;
                        let toLinkFieldName = this.ComponentList.get(mitem.LowerPart).GetLinkFields().find((x) => x.field == mitem.ToLinkField)?.fieldName;

                        let curLine = null ;
                        if (hideTagCss) {
                            curLine = this.#drawLine($selItemNode[0], $lowerNode[0], lineType, `${linkFieldName}   --▷   ${toLinkFieldName}`, 'var(--DisabledText)');
                        }
                        else {
                            curLine = this.#drawLine($selItemNode[0], $lowerNode[0], lineType, `${linkFieldName}   --▷   ${toLinkFieldName}`, 'var(--ContentAccent2)');
                        }
                        

                        $lowerNode[0].relationLine = curLine;

                        _this._relationLines.push(curLine);
                    }
                });
            }

            //绘制被其他组件关联的关系
            let lowerParts = curLinkages.filter((x) => x.LowerPart == item.Id) || [];
            if (lowerParts && lowerParts.length > 0) {
                let $selItemNode = $(item.Parent).children(".relation-line-node");

                if (!$selItemNode || $selItemNode.length <= 0) {
                    $selItemNode = $(`<div class="relation-line-node" id="line-node-${item.Id}" style="top:20%;"></div>`);
                    $(item.Parent).append($selItemNode);

                    //鼠标移入事件
                    $selItemNode.on("mouseover", function (event) {
                        event.stopPropagation();

                        _this._relationLines.forEach((line) => {
                            boldFont(false, line, line.fontColor);
                        });

                    });

                    //鼠标移除
                    $selItemNode.on("mouseout", function (event) {
                        event.stopPropagation();

                        resetLines();
                    });

                    $selItemNode.on("click", function (event) {
                        event.stopPropagation();

                        //this.OpenLinkageSetting((data) => {
                        _this.OpenLinkageSetting((data) => {
                            if (data.MainPart == item.Id || data.LowerPart == item.Id) {
                                return true;
                            }
                            else {
                                return false;
                            }
                        });
                    });
                }

                lowerParts.forEach((litem) => {
                    let mainPartEle = this.ComponentList.get(litem.MainPart);// designPage.AllItems[litem.MainPart];

                    let lineType = "arc";
                    if (mainPartEle) {
                        let $mainNode;

                        if (mainPartEle.constructor.name == "UrlParaControl") {
                            //url处理
                            $mainNode = $(".demo").find(".relation-url-node");

                            if (!$mainNode || $mainNode.length <= 0) {
                                $mainNode = $(`<div class="relation-line-node relation-url-node" id="line-node-${mainPartEle.Id}">Url</div>`);
                                $(".demo").append($mainNode);
                            }

                            //lineType = "fluid";
                        }
                        else {
                            let hideTagCss = "";
                            let $nodeContainer;

                            //查找可见的父级容器
                            if (!$(mainPartEle.Container).is(':visible')) {
                                hideTagCss = "relation-hide-node";
                                $nodeContainer = getVisibleContainer(mainPartEle);
                            }
                            else {
                                $nodeContainer = $(mainPartEle.Parent);
                            }

                            $mainNode = $nodeContainer.children(".relation-line-node");

                            if (!$mainNode || $mainNode.length <= 0 || hideTagCss) {
                                if (hideTagCss) {
                                    $mainNode = $(`<div class="relation-line-node ${hideTagCss}" id="line-node-${mainPartEle.Id}" style="top:10px; left:${_this._relationLines.length * 20 + 10}px;"></div>`);
                                }
                                else {
                                    $mainNode = $(`<div class="relation-line-node " id="line-node-${mainPartEle.Id}"></div>`);
                                }
                                $nodeContainer.append($mainNode);

                                //鼠标移入
                                $mainNode.on("mouseover", function (event) {
                                    event.stopPropagation();

                                    boldFont(true, event.target?.relationLine, 'var(--BodyText)');
                                });

                                //鼠标移除
                                $mainNode.on("mouseout", function (event) {
                                    event.stopPropagation();

                                    resetLines();
                                });

                                $mainNode.on("click", function (event) {
                                    event.stopPropagation();

                                    //this.OpenLinkageSetting((data) => {
                                    _this.OpenLinkageSetting((data) => {
                                        if (data.MainPart == mainPartEle.Id && data.LowerPart == item.Id) {
                                            return true;
                                        }
                                        else {
                                            return false;
                                        }
                                    });

                                });
                            }
                        }

                        if (Math.abs($selItemNode[0].getBoundingClientRect().x - $mainNode[0].getBoundingClientRect().x) >= 40) {
                            lineType = "fluid";
                        }
                        else {
                            lineType = "arc";
                        }

                        let linkFieldName = this.ComponentList.get(litem.MainPart).GetLinkFields().find((x) => x.field == litem.LinkField)?.fieldName;
                        let toLinkFieldName = this.ComponentList.get(litem.LowerPart).GetLinkFields().find((x) => x.field == litem.ToLinkField)?.fieldName;

                        let curLine = this.#drawLine($mainNode[0], $selItemNode[0], lineType, `${linkFieldName}   --▷   ${toLinkFieldName}`, 'var(--BodyText)');

                        $mainNode[0].relationLine = curLine;

                        _this._relationLines.push(curLine);
                    }
                });

            }
        }
        catch (e) {
            console.error("draw relation line err:" + e.message);
        }
    }

    /**
     * 绘制组件关联线条
     * @param {any} mainPart
     * @param {any} lowerPart
     */
    DrawComponentRelation(mainPart, lowerPart) {
        if (!this._isDrawReleation) return;

        this.ClearRelationLine();

        let mainPartEle = this.ComponentList.get(mainPart);
        let lowerPartEle = this.ComponentList.get(lowerPart);

        if (!mainPartEle || !lowerPartEle) return;

        let $mainNode = $(`<div class="relation-line-node " id="line-node-${mainPartEle.Id}"></div>`);
        $(mainPartEle.Parent).append($mainNode);


        let $lowerNode = $(`<div class="relation-line-node " id="line-node-${lowerPartEle.Id}"></div>`);
        $(lowerPartEle.Parent).append($lowerNode);


        this.#drawLine($mainNode[0], $lowerNode[0], "arc", "", 'var(--BodyText)');

    }

    /**
 * 创建联动部件
 * @returns
 */
    CreateLinkBottom() {
        let _this = this;
        const setLinkData = (data) => {
            this.Designer.Options.linkage = data;
        }
        const getData = () => {
            const componentInstanceList = [..._this.ComponentList.values()]
            let linkData = this.Designer.Options.linkage ?? [];

            let linkBaseData = componentInstanceList
                .filter(item => (item.LinkType > 0) || item.Id === PageEditorHelper.url_component_id)//过滤出能够参与联动的部件
                //.filter(item => (item.LinkType > 0 && item.Resource?.ViewId) || item.Id === url_component_id)//过滤出能够参与联动的部件
                //.filter(item => item.Resource.ViewId)
                .map(item => {
                    return {
                        componentId: item.Id,
                        componentName: item.Name + "(" + item.constructor.name + ")",
                        linkType: item.LinkType,
                        linkFields: item.GetLinkFields.bind(item),
                        canLowerPart:(mainPartId,mainField)=>{
                            if(item?.component?.localName !== 'zl-doc') return true;
                            let main = componentInstanceList.find(m=>m.Id === mainPartId);
                            let field = main.Resource?.ViewInfo?.view_columns?.find(m=>m.owner_resource_type_rel_id===mainField);
                            if(field?.data_base_type_id === publicConstVar.数据基类.文件){
                                return true;
                            }
                            return false;
                        }
                    };
                });
            linkData = linkData.filter(m =>
                linkBaseData.find(n => n.componentId === m.MainPart)
                && linkBaseData.find(n => n.componentId === m.LowerPart)
            );
            linkData = JSON.parse(JSON.stringify(linkData)) ?? [];
            return { linkBaseData, linkData };
        }

        let { linkBaseData, linkData } = getData();
        let zlLink = document.createElement('zl-link');

        zlLink.Init({
            componentInstanceList: [..._this.ComponentList.values()],
            linkBaseData: linkBaseData,
            linkData,
            onEditChange: () => {
                let { linkBaseData, linkData } = getData();
                zlLink.linkBaseData = linkBaseData;
                zlLink.linkData = linkData;
            },
        });

        zlLink.setDataChange((data) => {
            if (data) {
                setLinkData(data);
            }

            //重新绘制部件关联线
            if (_this.Designer.ActiveElement) {
                _this.DrawRelationLine(_this.Designer.ActiveElement.Instance);
            }
            else {
                _this.ClearRelationLine();
            }
        })

        return zlLink
    }


    /**
     * 获取设计态保存需要的的数据
     * @param {any} layout
     */
    GetAndClearDesignInfo(layout) {
        // 页面部件JSON
        let componentInfos = [];
        let cloneLayout = layout;
        cloneLayout.querySelectorAll('.lay_editable-component').forEach((ele) => {
            let componentKind = ele.getAttribute('data-component-kind');
            let componentLabel = ele.getAttribute('data-component-label');

            let instance = this.ComponentList.get(ele.dataset.id);
            let componentInfo = instance.GetConfig();

            componentInfo.componentLabel = componentLabel;

            // 存储部件json结构
            componentInfos.push(componentInfo);
            // 判断是否为活动数据组件
            if (instance.ComponentType === componentType.DataComponentType) {
                // 清空内容      
                //if (kind == "1") {
                //    ele.children(0).innerHTML = "";
                //}
                //else {
                ele.innerHTML = "";
                //}
            }
        });

        componentInfos = componentInfos.sort((x, y) => { return x.properties.depth - y.properties.depth });
        return componentInfos;
    }


    ChangeComponentDesignMode(state) {
        for (let componentItem of this.ComponentList.values()) {
            if (state) {
                componentItem.EnterDesignMode(this.Designer);
            }
            else {
                componentItem.QuitDesignMode();
            }

        }
    }

    async ComputeHash(message) {
        if (!crypto.subtle) {
            zlHint.Waring("当前地址下不支持SHA-256加密计算，请使用localhost或者HTTPS访问方式");
            return "";
        }

        const encoder = new TextEncoder();
        const data = encoder.encode(message);
        const hashBuffer = await crypto.subtle.digest("SHA-256", data);
        const hashHex = Array.from(new Uint8Array(hashBuffer))
            .map(b => b.toString(16).padStart(2, "0"))
            .join("");
        return hashHex;
    }
}