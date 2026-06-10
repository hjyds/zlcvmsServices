//=====================================
//创 建 人：CQS
//创建时间：2025-05-28 17:39:37
//功能说明：单记录相关
//=====================================
import { HrsStandardConcept } from "/runtime/api/hrsqmapi.js?v=[import-ver]";
import { Expression } from "/runtime/utils/expression.js?v=[import-ver]"
import { OperationExec } from "/runtime/operation/operation.js?v=[import-ver]"
import { publicConstVar } from "/runtime/utils/resconstvar.js?v=[import-ver]"
import { ElementFactory } from "/runtime/module/elementBase.js?v=[import-ver]";
import { Marks } from "/runtime/utils/marks.js?v=[import-ver]";

class SingleRecord {
    constructor(data, createDoms, component, allowSwitchDomain) {
        this.data = data;
        this.createDoms = createDoms ?? false;
        this.component = component;   //部件对象
        this.AllowSwitchDomain = allowSwitchDomain;   //是否切换数据域
    }

    _$container;//容器元素
    _html;//单记录设计器生成的html
    _resId;//资源id
    _disabledAll;//是否禁用所有
    _viewDes;//视图模板描述
    _propData;//字段数据
    _disTypeFmt;//显示类型格式定义
    global_ResTypeId;//资源类型id
    _callback;//回调函数

    data;//数据

    /**
      * 补全数据结构
      * @param {*} data 
      * @param {*} columns 
      * @param {*} columnCustomAttribute 通过自定义设置的属性特性，优先级比视图中html中的属性特性更高
      */
    #AddColumnsToData(columns, columnsCustomAttribute) {
        columns.forEach(column => {
            if (!this.data.hasOwnProperty(column.owner_resource_type_rel_id)) {

                let columnCustomAttribute;
                if (columnsCustomAttribute && columnsCustomAttribute.length > 0) {
                    columnCustomAttribute = columnsCustomAttribute.find(m => m.属性ID == column.owner_resource_type_rel_id);
                }

                let columnCustomAttributeValue;
                if (columnCustomAttribute) {
                    if (columnCustomAttribute.hasOwnProperty("值")) {
                        columnCustomAttributeValue = columnCustomAttribute.值;
                    }
                }

                if (columnCustomAttributeValue !== undefined) {
                    this.data[column.owner_resource_type_rel_id] = columnCustomAttributeValue;
                } else {
                    this.thisMark = $(column.column_label_html);
                    const defaultValueTiming = this.thisMark[0].getAttribute("data-setvalue-timing");
                    const defaultValueExpression = this.thisMark[0].getAttribute("data-setvalue");
                    if (defaultValueTiming && defaultValueExpression) {
                        if ((this.data.save_sign == 0 && defaultValueTiming == "数据新增时") || defaultValueTiming == "加载时") {
                            let defaultValue;
                            //复合类型中的表达式解析，复合类型表达式是json格式，且key中的值为每个组成元素的赋值表达式，所以需要逐节点解析
                            if (column.data_base_type_id === publicConstVar.数据基类.复合) {
                                let expInfo = JSON.parse(defaultValueExpression);
                                for (let key in expInfo) {
                                    const subValue = OperationExec.Expression(expInfo[key], this.component, this.data);
                                    expInfo[key] = subValue
                                }
                                defaultValue = expInfo;
                            } else {
                                defaultValue = OperationExec.Expression(defaultValueExpression, this.component, this.data);
                            }
                            this.data[column.owner_resource_type_rel_id] = defaultValue;
                        }
                    } else {
                        if (column.data_base_type_id == publicConstVar.数据基类.是否) {
                            this.data[column.owner_resource_type_rel_id] = false;
                        } else {
                            this.data[column.owner_resource_type_rel_id] = null;
                        }
                    }
                }
            };
        });
    }

    /**
     * 创建概念提示
     * @param {any} id
     * @param {any} className
     * @returns
     */
    async #CreateTips(className) {
        await ElementFactory.LoadCustomElement([
            "zl-resourcetip"
        ]);
        let tipEle = document.createElement("zl-resourcetip");
        tipEle.classList.add(className);
        return tipEle;
    }

    /**
     * 整体分栏创建单记录，固定为12列，如果分为两栏，则每个属性为6列
     * @param {*} _disabledAll 所有只读
     * @param {*} _columns 分多少栏,默认只有一栏
     * @param {*} _viewInfo 视图信息
     * @param {*} container 容器
     * @param {*} paddingTopAndBottom 展现中设置的上下边距
     * @param {*} columnsCustomAttribute 通过自定义设置的属性特性，优先级比视图中html中的属性特性更高
     * @param {*} labelPosition 标签标题排列方式
     * @param {*} isGroupColumns 是否按属性分组显示
     * @param {*} isMobile 是否是移动端表单
     * @param {*} mobileFixedColumns 移动端固定列
     * @param {*} scrollByGroup 是否按组滚动
     */
    CreateDomsByColumns(_disabledAll, _columns = 1, _viewInfo, container, paddingTopAndBottom = 5, columnsCustomAttribute, labelPosition = "上下排列", isGroupColumns = false, isMobile = false, mobileFixedColumns, scrollByGroup = false) {
        const _this = this;
        this._viewDes = _viewInfo;
        this._$container = $(container);
        this.columnsCustomAttribute = columnsCustomAttribute;
        this.labelPosition = labelPosition;
        this.isMobile = isMobile;
        // this.#AddColumnsToData(_viewInfo.view_columns, columnsCustomAttribute);

        let $singleRecord;
        if (!this.isMobile) {
            let columnsClass = labelPosition === "左右排列" ? "zl-form-record" : "";
            $singleRecord = $(`<div class="single-record ${columnsClass}" id="${guid()}" style="display: flex;flex-wrap: wrap;"></div>`);
        } else {
            const $recordContainer = $(`
                <div class="weui-form__bd">
                     <div class="weui-form__control-area mobile-form-control-area"></div>
                </div>
            `);
            $singleRecord = $recordContainer.find('.weui-form__control-area');
        }
        if (container) {
            container.appendChild($singleRecord[0]);
        }

        let cols = this._viewDes.view_columns ?? [];
        cols.sort(function (a, b) {
            return a.column_sno - b.column_sno;
        })

        //将固定列放到前面
        if (mobileFixedColumns) {
            const findFixedColumns = cols.filter(m => mobileFixedColumns.indexOf(m.owner_resource_type_rel_id) !== -1);
            const elseColumns = cols.filter(m => mobileFixedColumns.indexOf(m.owner_resource_type_rel_id) === -1);
            cols = [...findFixedColumns, ...elseColumns];
        }

        //根据prop_group字段分组
        let blnGroupColumns = false;
        const groupColumns = [];
        if (isGroupColumns === true && !mobileFixedColumns) {
            const addGroupKey = [];
            cols.forEach(item => {
                if (item.prop_group) {
                    blnGroupColumns = true;
                }
                if (!addGroupKey.includes(item.prop_group)) {
                    addGroupKey.push(item.prop_group);
                    const findItems = cols.filter(m => (m.prop_group ?? "未分组") == (item.prop_group ?? "未分组"));
                    groupColumns.push({
                        prop_group: item.prop_group ?? "未分组",
                        items: findItems
                    })
                }
            })
        }

        if (blnGroupColumns) {
            const groupElements = [];
            groupColumns.forEach(groupColumn => {
                //当分组中的所有属性都是隐藏的，则不创建分组
                let hidAllItem = true;
                const findShowItem = groupColumn.items.find(m => m.show_tag !== false);
                if (findShowItem) {
                    hidAllItem = false;
                }
                if (!this.isMobile) {
                    this.#CreateGroupItem(groupColumn.prop_group, $singleRecord, hidAllItem);
                    groupColumn.items.forEach(item => {
                        this.#CreateOneRecordItem(columnsCustomAttribute, item, paddingTopAndBottom, _columns, $singleRecord, _disabledAll, hidAllItem);
                    });
                } else {
                    const $groupContainer = $(`
                            <div class="weui-cells__group weui-cells__group_form">
                                <div class="weui-cells__title" ${hidAllItem===true?'style="display: none;"':''}>${groupColumn.prop_group}</div>
                                <div class="weui-cells weui-cells-form"></div>
                            </div>
                        `);
                    $singleRecord.append($groupContainer);
                    const $groupItemContainer = $groupContainer.find('.weui-cells');
                    groupColumn.items.forEach(item => {
                        this.#CreateOneRecordItem(columnsCustomAttribute, item, paddingTopAndBottom, _columns, $groupItemContainer, _disabledAll, hidAllItem);
                    });
                    groupElements.push($groupContainer[0]);
                }
            });

            //整组滑动
            if (this.isMobile && scrollByGroup === true && this.component.ownerContextObj.Owner) {
                const scrollContainer = this.component.ownerContextObj.Owner.Layouter.GetComponentContainer(this.component);
                if (scrollContainer) {
                    const containerRect = scrollContainer.getBoundingClientRect();
                    const containerScrollHeight = scrollContainer.scrollHeight;
                    if (containerScrollHeight > containerRect.height) {
                        scrollContainer.style.overflow = 'hidden';
                        const $singleRecordParents = $singleRecord.parents();
                        for (let parent of $singleRecordParents) {
                            if (parent != scrollContainer) {
                                parent.style.overflow = 'hidden';
                                parent.style.height = '100%';
                            } else {
                                break;
                            }
                        }
                        this.#InitBlockScroll($singleRecord[0].parentElement, $singleRecord[0], groupElements);
                    }
                }
            }
        } else {
            if (!this.isMobile) {
                for (let i = 0; i < cols.length; i++) {
                    this.#CreateOneRecordItem(columnsCustomAttribute, cols[i], paddingTopAndBottom, _columns, $singleRecord, _disabledAll);
                };
            } else {
                const $groupContainer = $(`
                            <div class="weui-cells__group weui-cells__group_form">
                                <div class="weui-cells weui-cells-form${mobileFixedColumns ? ' fixed-form-cells' : ''}"></div>
                            </div>
                        `);
                $singleRecord.append($groupContainer);
                const $groupItemContainer = $groupContainer.find('.weui-cells');
                let showColumnCount = 1;
                let beginIndex = 0;
                let endIndex = 0;
                let hasNewLine = false; //是否设置了换行
                //计算换行位置
                for (let i = 0; i < cols.length; i++) {
                    if (cols[i].show_tag !== false) {
                        if (cols[i].IsNewLine) {
                            hasNewLine = true;
                            for (let j = beginIndex; j <= i; j++) {
                                this.#CreateOneRecordItem(columnsCustomAttribute, cols[j], paddingTopAndBottom, showColumnCount, $groupItemContainer, _disabledAll, false, mobileFixedColumns);
                            }
                            beginIndex = i < cols.length - 1 ? i + 1 : i;
                            showColumnCount = 1;
                        } else {
                            showColumnCount++;
                            endIndex = i;
                        }
                    }
                }
                for (let j = beginIndex; j < cols.length; j++) {
                    this.#CreateOneRecordItem(columnsCustomAttribute, cols[j], paddingTopAndBottom, hasNewLine ? showColumnCount - 1 : _columns, $groupItemContainer, _disabledAll, false, mobileFixedColumns);
                }

                if (mobileFixedColumns) {//设置了固定显示列
                    //创建展开按钮
                    const $expandBtn = $(`
                            <div class="mobile-form-collapse-btn">
                                    <svg t="1769680324927" class="icon" viewBox="0 0 1708 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="29279" width="20" height="20"><path d="M1482.808812 41.990488a127.754923 127.754923 0 1 1 185.670489 175.450095l-723.944567 766.529541a127.754923 127.754923 0 0 1-185.670489 0l-723.944566-766.529541a127.754923 127.754923 0 0 1 185.670489-175.450095L851.69949 710.233908 1482.808812 41.990488z" fill="currentColor" p-id="29280"></path></svg>
                            </div>
                        `);
                    $singleRecord.append($expandBtn);
                    //向下滑动时展开，向上滑动时折叠
                    const $marks = $groupContainer.find(".mobile-form-collapse");
                    let touchStartY = 0;
                    let isExpand = false;
                    let isBtnClick = false;
                    $expandBtn.on("touchstart", function (e) {
                        e.preventDefault();
                        e.stopPropagation();
                        console.log(isExpand);
                        isBtnClick = true;
                        if (!isExpand) {
                            //向下滑动
                            $marks.removeClass("mobile-form-collapse-hide");
                            $expandBtn.find("svg").css("transform", "rotate(180deg)");
                            isExpand = true;
                        } else {
                            //向上滑动
                            $marks.addClass("mobile-form-collapse-hide");
                            $expandBtn.find("svg").css("transform", "rotate(0deg)");
                            isExpand = false;
                        }
                    });
                    $expandBtn.on("touchend", function (e) {
                        e.preventDefault();
                        e.stopPropagation();
                        $groupItemContainer.css("height", "auto");
                        isBtnClick = false;
                    });

                    let isMoveExpand = false;
                    let containerHeight = 0;
                    $singleRecord.on("touchstart", function (e) {
                        // e.preventDefault();
                        // e.stopPropagation();
                        touchStartY = e.touches[0].clientY;
                        containerHeight = $groupItemContainer[0].getBoundingClientRect().height;
                    });
                    let touchDiffY = 0;
                    $singleRecord.on("touchmove", function (e) {
                        // e.preventDefault();
                        // e.stopPropagation();
                        if (isBtnClick) {
                            return;
                        }
                        isMoveExpand = true;
                        const touchMoveY = e.touches[0].clientY;
                        touchDiffY = touchMoveY - touchStartY;
                        $groupItemContainer.css("height", containerHeight + touchDiffY + "px");
                        if (touchDiffY > 0) {
                            //向下滑动
                            $marks.removeClass("mobile-form-collapse-hide");
                        }
                    });
                    $singleRecord.on("touchend", function (e) {
                        // e.preventDefault();
                        // e.stopPropagation();
                        if (!isMoveExpand) {
                            return;
                        }
                        isMoveExpand = false;
                        if (touchDiffY > 0) {
                            $expandBtn.find("svg").css("transform", "rotate(180deg)");
                            isExpand = true;
                        } else {
                            //向上滑动
                            $marks.addClass("mobile-form-collapse-hide");
                            $expandBtn.find("svg").css("transform", "rotate(0deg)");
                            isExpand = false;
                        }
                        $groupItemContainer.css("height", "auto");
                        containerHeight = $groupItemContainer[0].getBoundingClientRect().height;
                    })
                }
            }
        }

        OptionBuffer.RequestOptionBuffer();//从缓存中添加选项数据
        if (container) {
        } else {
            return $singleRecord[0].outerHTML;
        }
    }

    /**
     * 初始化移动端整块滑动功能
     * @param {HTMLElement} container - 容器元素（带滚动的外层容器）
     * @param {HTMLElement} content - 内容元素（实际移动的元素）
     * @param {NodeList|Array} items - 子项列表（分组块）
     * @param {Object} options - 配置选项
     * @param {number} options.speedThreshold - 速度阈值（像素/毫秒），默认0.5
     * @param {number} options.rubberBandFactor - 橡皮筋阻尼系数，默认0.3
     * @param {string} options.transitionDuration - 过渡动画时长，默认'0.3s'
     * @param {string} options.transitionEasing - 过渡动画缓动函数，默认'ease-out'
     * @returns {Object} 返回控制对象，包含销毁方法等
     */
    #InitBlockScroll(container, content, items, options = {}) {
        // 配置选项
        const config = {
            speedThreshold: options.speedThreshold || 0.5,
            rubberBandFactor: options.rubberBandFactor || 0.3,
            transitionDuration: options.transitionDuration || '0.3s',
            transitionEasing: options.transitionEasing || 'ease-out'
        };

        // 禁用容器的滚动
        container.style.overflow = 'hidden';

        // 触摸相关变量
        let startY = 0; // 触摸开始的Y坐标
        let startTime = 0; // 触摸开始的时间
        let currentTranslateY = 0; // 当前的translateY值
        let isDragging = false; // 是否正在拖动
        let startTranslateY = 0; // 开始拖动时的translateY值

        // 当前激活的分组索引
        let currentIndex = 0;

        // 计算每个分组的offsetTop位置（累积高度）
        const itemPositions = [];
        let totalHeight = 0;
        items.forEach((item) => {
            itemPositions.push(totalHeight);
            const computedStyle = window.getComputedStyle(item);
            totalHeight += item.getBoundingClientRect().height + parseFloat(computedStyle.marginTop ?? 0) + parseFloat(computedStyle.marginBottom ?? 0);
        });

        // 触摸开始处理函数
        const handleTouchStart = (e) => {
            startY = e.touches[0].clientY;
            startTime = Date.now();
            isDragging = true;
            startTranslateY = currentTranslateY;

            // 移除过渡效果，让拖动更跟手
            content.style.transition = 'none';
        };

        // 触摸移动处理函数
        const handleTouchMove = (e) => {
            if (!isDragging) return;

            e.preventDefault(); // 阻止默认滚动行为

            const currentY = e.touches[0].clientY;
            const deltaY = currentY - startY; // 滑动的距离（正数表示向下滑，负数表示向上滑）

            // 计算新的translateY值
            let newTranslateY = startTranslateY + deltaY;

            // 边界限制：不能超过第一个分组和最后一个分组
            const maxTranslateY = 0; // 最上面
            const minTranslateY = -(totalHeight - container.getBoundingClientRect().height); // 最下面

            // 添加橡皮筋效果
            if (newTranslateY > maxTranslateY) {
                newTranslateY = maxTranslateY + (newTranslateY - maxTranslateY) * config.rubberBandFactor;
            } else if (newTranslateY < minTranslateY) {
                newTranslateY = minTranslateY + (newTranslateY - minTranslateY) * config.rubberBandFactor;
            }

            currentTranslateY = newTranslateY;
            content.style.transform = `translateY(${currentTranslateY}px)`;
        };

        // 触摸结束处理函数
        const handleTouchEnd = (e) => {
            if (!isDragging) return;

            isDragging = false;
            const endTime = Date.now();
            const endY = e.changedTouches[0].clientY;

            // 计算滑动距离和时间
            const deltaY = endY - startY;
            const deltaTime = endTime - startTime;

            // 计算滑动速度（像素/毫秒）
            const speed = Math.abs(deltaY) / deltaTime;

            // 恢复过渡效果
            content.style.transition = `transform ${config.transitionDuration} ${config.transitionEasing}`;

            // 判断是快速滑动还是缓慢滑动
            if (speed > config.speedThreshold) {
                // 快速滑动：先找到当前位置最接近的分组，然后移动到下一个/上一个
                // 计算当前实际位置最接近哪个分组
                const currentPosition = -currentTranslateY;
                let nearestIndex = 0;
                let minDistance = Math.abs(currentPosition - itemPositions[0]);

                for (let i = 1; i < itemPositions.length; i++) {
                    const distance = Math.abs(currentPosition - itemPositions[i]);
                    if (distance < minDistance) {
                        minDistance = distance;
                        nearestIndex = i;
                    }
                }

                // 判断当前是否已经吸附到了某个分组（使用容差值，比如5px）
                const snapTolerance = 5; // 容差值（像素）
                const isSnappedToNearest = minDistance < snapTolerance;


                // 计算目标分组
                if (isSnappedToNearest) {
                    // 如果已经吸附到某个分组，则跳到下一个/上一个分组
                    if (deltaY > 0) {
                        // 向下滑动，显示上一个分组
                        currentIndex = Math.max(0, nearestIndex - 1);
                    } else {
                        // 向上滑动，显示下一个分组
                        currentIndex = Math.min(items.length - 1, nearestIndex + 1);
                    }
                } else {
                    // 如果还没有吸附，先吸附到最近的分组
                    currentIndex = nearestIndex;
                }

                // 吸附到目标分组
                snapToIndex(currentIndex);
            } else {
                // 缓慢滑动：不吸附，但需要确保在合法边界内
                const maxTranslateY = 0;
                const minTranslateY = -(totalHeight - container.getBoundingClientRect().height);

                // 如果超出边界，需要回弹到边界
                if (currentTranslateY > maxTranslateY) {
                    currentTranslateY = maxTranslateY;
                    content.style.transform = `translateY(${currentTranslateY}px)`;
                } else if (currentTranslateY < minTranslateY) {
                    currentTranslateY = minTranslateY;
                    content.style.transform = `translateY(${currentTranslateY}px)`;
                }

                // 缓慢滑动结束后，更新currentIndex为当前最接近的分组索引
                const currentPosition = -currentTranslateY;
                let nearestIndex = 0;
                let minDistance = Math.abs(currentPosition - itemPositions[0]);

                for (let i = 1; i < itemPositions.length; i++) {
                    const distance = Math.abs(currentPosition - itemPositions[i]);
                    if (distance < minDistance) {
                        minDistance = distance;
                        nearestIndex = i;
                    }
                }
                currentIndex = nearestIndex;
            }
        };

        // 吸附到指定索引的分组
        function snapToIndex(index) {
            currentIndex = index;
            const targetY = -itemPositions[index];

            // 边界限制
            const maxTranslateY = 0;
            const minTranslateY = -(totalHeight - container.getBoundingClientRect().height);
            currentTranslateY = Math.max(minTranslateY, Math.min(maxTranslateY, targetY));

            content.style.transform = `translateY(${currentTranslateY}px)`;
        }

        // 绑定事件监听
        container.addEventListener('touchstart', handleTouchStart);
        container.addEventListener('touchmove', handleTouchMove);
        container.addEventListener('touchend', handleTouchEnd);

        // 返回控制对象
        return {
            // 销毁方法：移除事件监听
            destroy() {
                container.removeEventListener('touchstart', handleTouchStart);
                container.removeEventListener('touchmove', handleTouchMove);
                container.removeEventListener('touchend', handleTouchEnd);
            },

            // 跳转到指定分组
            scrollToIndex(index) {
                if (index >= 0 && index < items.length) {
                    content.style.transition = `transform ${config.transitionDuration} ${config.transitionEasing}`;
                    snapToIndex(index);
                }
            },

            // 获取当前分组索引
            getCurrentIndex() {
                return currentIndex;
            },

            // 重新计算分组位置（当内容动态变化时使用）
            recalculate() {
                itemPositions.length = 0;
                totalHeight = 0;
                items.forEach((item) => {
                    itemPositions.push(totalHeight);
                    totalHeight += item.getBoundingClientRect().height;
                });
            }
        };
    }



    /**
     * 创建分组项
     * @param {*} groupName 分组名称
     * @param {*} $singleRecord 单条记录容器
     * @param {*} hidGroup 是否隐藏分组
     */
    #CreateGroupItem(groupName, $singleRecord, hidGroup) {
        let groupItem = document.createElement('div');
        groupItem.classList.add('record-group');
        if (hidGroup === true) {
            groupItem.style.display = "none";
        }

        //竖线部分
        let line = document.createElement('div');
        line.classList.add('record-group-line');
        groupItem.appendChild(line);
        //文本部分
        let text = document.createElement('div');
        text.classList.add('record-group-text');
        text.innerText = groupName;
        groupItem.appendChild(text);

        $singleRecord.append(groupItem);
    }

    /**
     * 创建单条记录
     * @param {*} columnsCustomAttribute 通过自定义设置的属性特性，优先级比视图中html中的属性特性更高
     * @param {*} column 属性信息
     * @param {*} paddingTopAndBottom 展现中设置的上下边距
     * @param {*} _columns 分多少栏,默认只有一栏
     * @param {*} $singleRecord 单条记录容器
     * @param {*} _disabledAll 是否禁用所有属性
     * @param {*} hidALL 是否隐藏所有属性
     * @param {*} mobileFixedColumns 移动端固定列
     */
    #CreateOneRecordItem(columnsCustomAttribute, column, paddingTopAndBottom, _columns, $singleRecord, _disabledAll, hidALL, mobileFixedColumns) {
        const _this = this;
        //自定义操作中的属性特性
        let columnCustomAttribute;
        if (columnsCustomAttribute && columnsCustomAttribute.length > 0) {
            columnCustomAttribute = columnsCustomAttribute.find(m => m.属性ID == column.owner_resource_type_rel_id);
        }

        //todo:2025-05-10 临时修改，当前端可以编辑选项数据时，需要清空当前选项的数据重新加载选项            
        try {
            if (column.data_use_type_id == publicConstVar.数据类型.明细简单选项) {
                OptionBuffer.DeleteOptionBuffer(column.column_id);
            }
        }
        catch (err) {
            zlHint.Error("选项删除异常", err);
        }


        let display = "";
        if (column.show_tag === false || hidALL === true) {
            display = "display:none;";
        } else {
            if (columnCustomAttribute && columnCustomAttribute.是否显示 == false) display = "display:none;";
        }
        let paddingBottom = "";
        // if (i !== cols.length - 1) {
        paddingBottom = `padding-bottom: ${paddingTopAndBottom}px;`;
        // }
        let title = "";
        if (column.column_display_name_exp) {
            title = Expression.ExecuteViewColumnExpression(column.column_display_name_exp, this._viewDes, column.owner_resource_type_rel_id);
        } else {
            title = column.column_display_name;
        }
        let $recordItem;
        if (!this.isMobile) {
            $recordItem = $(`<div class="record-item" data-owner-id=${column.owner_resource_type_rel_id} style="width: ${12 / _columns / 12 * 100}%; height: auto;position: relative;${paddingBottom}${display}"></div>`);
            $singleRecord.append($recordItem);
        } else {
            $recordItem = $(`<label class="weui-cell weui-cell_active${this.labelPosition !== '左右排列' ? " weui-cell_vertical" : ""}" style="${paddingBottom}${display}width: ${12 / _columns / 12 * 100}%"></label>`);
            $singleRecord.append($recordItem);
            //非固定显示列
            if (mobileFixedColumns && mobileFixedColumns.indexOf(column.owner_resource_type_rel_id) == -1) {
                $recordItem.addClass("mobile-form-collapse");
                $recordItem.addClass("mobile-form-collapse-hide");
            }
        }
        let labelWidth = 0;
        let $recordLabel;
        if (title.trim() != "") {
            labelWidth = 100;
            //将\n替换为br
            title = title.replace(/\n/g, "<br/>");
            //数据属性添加特殊样式标识
            let dataPropertyClassName = "";
            if (this._viewDes.is_show_detail_prop == true) {
                if (column.column_source == "明细属性") {
                    dataPropertyClassName = "record-label-data-property";
                }
            }
            if (!this.isMobile) {
                $recordLabel = $(`<div class="record-label ${dataPropertyClassName}" title="" style="width: ${labelWidth}px; font-size: 14px; align-items: center; justify-content: flex-start;color: var(--StrongBodyText);">${title}</div>`);
            } else {
                $recordLabel = $(`<div class="weui-cell__hd"><span class="weui-label">${title}</span></div>`);
            }
            $recordItem.append($recordLabel);
        }
        // 新手模式
        if (HrsStandardConcept.IsNewHand() && this._viewDes.view_type_id !== "e916d24e-c4df-480b-ab70-5011c632bdd0") {
            _this.#CreateTips("zl-resourcetip-left").then((tipEle) => {
                tipEle.option = {
                    column: column,
                    value: "",
                    isTitle: true
                };
                $recordLabel.on("mouseenter", function (e) {
                    tipEle.mouseenterEvent($recordLabel)
                });
                $recordLabel.on("mouseleave", function (e) {
                    tipEle.mouseleaveEvent()
                });
                $recordLabel.after(tipEle)
            })
        }
        let $recordInput;
        if (!this.isMobile) {
            $recordInput = $(`<div class="record-input" style="width: calc(100% - ${labelWidth}px);"></div>`);
        } else {
            $recordInput = $(`<div class="weui-cell__bd weui-flex"></div>`);
        }
        $recordItem.append($recordInput);
        if(this.completionData==undefined){
            this.completionData=true;
        }else{
            this.completionData=false;
        }
        const markClass = new Marks({
            column: column,
            view: this._viewDes,
            data: this.data,
            component: this.component,
            allowSwitchDomain: this.AllowSwitchDomain,
            disabled: _disabledAll,
            columnsCustomAttribute: columnsCustomAttribute,
            container: $recordInput[0],
            upLoadFile: false,
            completionData: this.completionData,
            onChange: function (e) {
                if (column?.data_use_type_id == publicConstVar.数据类型.视图选项 && _this._viewDes.view_type_id !== "e916d24e-c4df-480b-ab70-5011c632bdd0") {
                    // 新手模式
                    if (HrsStandardConcept.IsNewHand()) {
                        if ($recordInput.prev("zl-resourcetip.zl-resourcetip-right").length > 0) {
                            $recordInput.prev("zl-resourcetip.zl-resourcetip-right").remove();
                        }
                        _this.#CreateTips("zl-resourcetip-right").then((tipEle) => {
                            tipEle.option = {
                                column: column,
                                value: e.target.value,
                                isTitle: false
                            };
                            $recordInput.before(tipEle)
                        })
                    }
                }
            },
            onValueChange: function (e) {
                if (column?.data_use_type_id == publicConstVar.数据类型.视图选项 && _this._viewDes.view_type_id !== "e916d24e-c4df-480b-ab70-5011c632bdd0") {
                    // 新手模式
                    if (HrsStandardConcept.IsNewHand()) {
                        if ($recordInput.prev("zl-resourcetip.zl-resourcetip-right").length > 0) {
                            $recordInput.prev("zl-resourcetip.zl-resourcetip-right").remove();
                        }
                        _this.#CreateTips("zl-resourcetip-right").then((tipEle) => {
                            tipEle.option = {
                                column: column,
                                value: e.target.value,
                                isTitle: false
                            };
                            $recordInput.before(tipEle)
                        })
                    }
                }
            }
        })

        if (markClass.mark.hasAttribute("required")) {
            const requiredDom = $(`<span title="必填项目" class="quer-pos" value="">*</span>`);
            $recordLabel.append(requiredDom);
        }

        //资源明细属性的修改和删除
        if (this._viewDes.is_show_detail_prop == true && !_disabledAll) {
            if (column.column_source == "明细属性") {
                const $dataPropertyEdit = $(`<div class="record-input-btn record-input-edit" title="修改">
                    <svg t="1747271902225" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="6037" width="16" height="16"><path d="M966.855111 202.254222a150.840889 150.840889 0 0 0-43.363555-96.597333l-6.200889-6.186667c-26.752-26.766222-61.923556-41.500444-99.000889-41.500444-35.057778 0-67.754667 13.383111-92.088889 37.717333L155.591111 666.311111c-44.046222 44.032-89.272889 222.947556-97.891555 258.360889-2.346667 9.671111 0.497778 19.84 7.523555 26.865778l6.186667 6.172444a28.344889 28.344889 0 0 0 26.225778 7.665778c36.138667-7.950222 218.638222-49.863111 262.883555-94.108444L931.185778 300.657778c25.258667-25.258667 37.930667-60.202667 35.669333-98.403556z m-257.052444 67.726222a14.179556 14.179556 0 0 0 20.110222 0l42.894222-42.894222 26.965333 26.951111-497.592888 497.592889-26.951112-26.951111 413.525334-413.511111a14.208 14.208 0 1 0-20.110222-20.110222L255.118222 704.568889l-28.672-28.686222 497.578667-497.564445 28.672 28.657778-42.894222 42.894222a14.222222 14.222222 0 0 0 0 20.110222zM350.933333 800.384l-28.657777-28.657778 497.592888-497.578666 28.672 28.657777-497.607111 497.578667zM146.204444 820.764444l58.126223 58.140445a1755.192889 1755.192889 0 0 1-81.848889 22.257778 1749.617778 1749.617778 0 0 1 23.722666-80.398223z m88.746667 48.540445l-78.634667-78.648889c14.094222-40.120889 28.359111-73.002667 39.495112-84.124444l10.524444-10.524445 38.712889 38.712889 0.014222 0.028444 0.028445 0.014223 85.731555 85.745777-10.524444 10.524445c-11.079111 11.079111-44.487111 24.860444-85.347556 38.272zM890.951111 260.408889l-22.300444 22.300444-85.76-85.76-0.014223-0.014222-0.028444-0.014222-38.698667-38.698667 22.300445-22.300444c13.582222-13.582222 32-21.048889 51.854222-21.048889 21.888 0 42.766222 8.817778 58.780444 24.832l6.186667 6.186667a93.155556 93.155556 0 0 1 26.808889 59.719111c1.265778 21.717333-5.518222 41.187556-19.128889 54.798222z" fill="#707070" p-id="6038"></path></svg>
                    </div>`);
                $recordInput.append($dataPropertyEdit);

                const $dataPropertyDelete = $(`<div class="record-input-btn record-input-delete" title="删除">
                    <svg t="1732272729902" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="3168" width="16" height="16"><path d="M781.28 851.36a58.56 58.56 0 0 1-58.56 58.56H301.28a58.72 58.72 0 0 1-58.56-58.56V230.4h538.56z m-421.6-725.92a11.84 11.84 0 0 1 12-12h281.28a11.84 11.84 0 0 1 12 12V160H359.68zM956.8 160H734.72v-34.56a81.76 81.76 0 0 0-81.76-81.76H371.68a82.08 82.08 0 0 0-81.76 81.76V160H67.2a35.36 35.36 0 0 0 0 70.56h105.12v620.8a128.96 128.96 0 0 0 128.96 128.96h421.44a128.96 128.96 0 0 0 128.96-128.96V230.4H956.8a35.2 35.2 0 0 0 35.2-35.2 34.56 34.56 0 0 0-35.2-35.2zM512 804.16a35.2 35.2 0 0 0 35.2-35.36V393.92a35.2 35.2 0 1 0-70.4 0V768.8a35.2 35.2 0 0 0 35.2 35.36m-164.32 0a35.36 35.36 0 0 0 35.36-35.36V393.92a35.36 35.36 0 1 0-70.56 0V768.8a36.32 36.32 0 0 0 35.2 35.36m328.64 0a35.36 35.36 0 0 0 35.2-35.36V393.92a35.36 35.36 0 1 0-70.56 0V768.8a35.36 35.36 0 0 0 35.36 35.36" fill="currentColor" p-id="3169"></path></svg>
                    </div>`);
                $recordInput.append($dataPropertyDelete);
            }
        }
    }

    /**
     * 获取数据
     */
    GetData() {
        //查找是否存在符合数据类型
        const unitColumns = [];
        const uniteTypeColumns = this._viewDes.view_columns.filter(m => m.data_base_type_id == publicConstVar.数据基类.复合) ?? [];
        uniteTypeColumns.forEach(column => {
            unitColumns.push(...column.comb_res_prop_id);
        });

        let $findDom = this._$container.find(`.Data`);
        const data = {};
        for (let mark of $findDom) {
            const owner_resource_type_rel_id = mark.getAttribute("data-id");
            if (unitColumns.includes(owner_resource_type_rel_id)) {
                continue;
            }
            data[owner_resource_type_rel_id] = mark.value;
            const findColum = this._viewDes.view_columns.find(m => m.owner_resource_type_rel_id == owner_resource_type_rel_id);
            if (findColum) {
                if (findColum.data_use_type_id == publicConstVar.数据类型.视图选项 || findColum && findColum.data_use_type_id == publicConstVar.数据类型.明细简单选项 || findColum.data_use_type_id == publicConstVar.数据类型.弹出选项) {
                    data[owner_resource_type_rel_id + "_Name"] = mark.text;
                }

                //复合类型拆解
                if (findColum.data_base_type_id == publicConstVar.数据基类.复合) {
                    const value = mark.value;
                    for (let key in value) {
                        if (key !== owner_resource_type_rel_id) {
                            data[key] = value[key];
                        }
                    }
                }
            }
        }
        return data;
    }

    /**
     * 设置数据值
     * @param {*} data 
     */
    SetData(data) {
        if (!data) {
            this.data = {};
        } else {
            this.data = data;
        }

        //设置的数据为空时，表示需要重置单记录
        if (Object.keys(this.data).length == 0) {
            this.data.save_sign = 0;
            // this.#AddColumnsToData(this._viewDes.view_columns, this.columnsCustomAttribute);
        }

        const marks = this._$container.find(`.Data`);
        for (let mark of marks) {
            mark.classObj.data = this.data;
        }
        OptionBuffer.RequestOptionBuffer();//如果选项标签设置了只读表达式，且之前是只读，新的数据为非只读，则需要重新请求选项值
    }

    /**
     * 设置整个单击录只读
     *
     * @param {boolean} value - 要设置的禁用状态，true表示禁用，false表示启用
     */
    SetDisabled(value) {
        const mark = this._$container.find(".Data");
        for (const element of mark) {
            let disabled = value;
            const owner_resource_type_rel_id = element.getAttribute("data-id");
            const findColumn = this._viewDes.view_columns.find(m => m.owner_resource_type_rel_id == owner_resource_type_rel_id);
            if (findColumn) {
                const $mark = $(findColumn.column_label_html);
                if ($mark[0].hasAttribute("disabled")) {
                    disabled = true;
                }
            }
            //标签上的只读表达式
            const readonlyExp = element.getAttribute("data-readonly-exp");
            if (readonlyExp && disabled != true) {
                disabled = OperationExec.Expression(readonlyExp, this.component, this.data);
            }
            if (disabled == true) {
                element.setAttribute("disabled", "disabled")
            } else {
                element.removeAttribute("disabled")
            }
        }
    }
}

export { SingleRecord }