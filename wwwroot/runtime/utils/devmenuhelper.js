
class DevMenuHelper {
    //刷新锁
    static _reloadObject = false;

    /**
     * 获取菜单节点
     * @param {any} itemData
     * @param {any} menuName
     */
    DevGetMenuNode(itemData, menuName) {
        let nodes = itemData.filter(function (item) {
            return item.text == menuName;
        });

        //查找下级
        if (nodes && nodes.length <= 0) {
            if (!itemData || itemData.length <= 0) return [];

            itemData.forEach(function (item, idx) {
                if (item.items) {
                    nodes = DevGetMenuNode(item.items, menuName);
                    if (nodes && nodes.length > 0) return true;
                }
            });
        }

        return nodes;
    }

    /**
     * 触发菜单showing事件
     * @param {any} itemData
     * @param {any} e
     */
    static DevMenuItemShowing(itemData, e, sharedData) {
        if (!itemData || itemData.length <= 0) return;

        itemData.forEach(function (item, idx) {
            if (typeof (item.showing) == "function") item.showing(item, e, sharedData);

            if (typeof (item.disable) == "function") item.disable(item, e, sharedData);

            if (item.items && item.items.length > 0) DevMenuHelper.DevMenuItemShowing(item.items, e, sharedData);
        });
    }

    /**
     * 绑定dev的右键菜单
     * @param {any} menuTag
     * @param {any} itemDatas
     * [
     * {
     * text:
     * icon:
     * items:[...]
     * command:function(e){...}
     * showing:function(itemData,e){...}
     * }
     * ]
     * @param {any} targetTag
     */
    static DevBindContextMenu(menuTag, itemDatas, targetTag, menuWidth, showEvent = 'dxcontextmenu') {
        let $menu = $(menuTag);
        let curWidth = menuWidth;
        let currentTarget = null;
        if (!curWidth) curWidth = 200;

        return $menu.dxContextMenu(
            {
                dataSource: itemDatas,
                width: curWidth,
                target: targetTag,
                animation: {
                    show: {
                        type: 'fade',
                        from: 0,
                        to: 100,
                        duration: 500
                    }
                },
                hoverStateEnabled: true,
                itemTemplate: function (itemData, itemIndex, itemElement) {
                    let menuCaption = itemData.caption;
                    //菜单标题
                    if (!menuCaption) {
                        menuCaption = itemData.text;
                    }

                    let template = "";

                    if (menuCaption == "-") {
                        template = $('<div class="menuCaption" style="width:100%;height:1px;background-color:var(--Lines,#999999);" disabled="true"></div>');
                    }
                    else {
                        template = $('<div title="' + (itemData?.title ?? "") + '" id="' + itemData.text + '"></div>');
                        let hasIcon = false;

                        //图片类
                        if (itemData.icon) {
                            template.append('<span class="' + itemData.icon + '"></span>');
                            hasIcon = true;
                        }

                        //iconHtml类
                        if (itemData.iconHtml) {
                            template.append(itemData.iconHtml);
                            hasIcon = true;
                        }

                        //图片路径
                        if (itemData.src) {
                            template.append('<img src="' + itemData.src + '">');
                            hasIcon = true;
                        }

                        template.append('<span class="menuCaption" style="padding-left:' + ((hasIcon) ? 8 : 28) + 'px;">' + menuCaption + '</span>');

                        if (itemData.items && itemData.items.length > 0) {
                            template.append("<span>&emsp;▶</span>");
                        }
                    }
                    return template;
                },
                showEvent: showEvent,
                onItemClick: function (e) {
                    let item = e.itemData;
                    if (item && typeof (item.command) == "function") {
                        item.command(e, currentTarget);
                    }
                },
                onShowing: function (e) {
                    if (!itemDatas) return;
                    currentTarget = e.jQEvent?.currentTarget;
                    let sharedData = [];


                    //加上锁不死循环
                    if (!DevMenuHelper._reloadObject) {
                        DevMenuHelper._reloadObject = true;
                        DevMenuHelper.DevMenuItemShowing(itemDatas, e, sharedData);
                        e.component.getDataSource().reload().then((ds) => {
                            setTimeout(() => {
                                DevMenuHelper._reloadObject = false;
                            }, 100);
                        })
                    }
                }
            }
        ).dxContextMenu('instance');

    }
}

export { DevMenuHelper };

