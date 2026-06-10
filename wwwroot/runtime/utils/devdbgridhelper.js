export class DevDbGridHelper {

    /**
     * 获取选中节点的数据
     * @param {any} table
     */
    static DevTableSelectDatas(table) {
        let ins = $(table).dxDataGrid("instance");
        if (!ins) return [];

        return ins.getSelectedRowsData();
    }

    /**
     * 获取选中节点的数据
     * @param {any} table
     */
    static DevTableAllDatas(table) {
        let ins = $(table).dxDataGrid("instance");
        if (!ins) return [];

        return ins.getDataSource()?._items;
    }

    /**
     * 插入范围数据
     * @param {any} treeTag
     * @param {any} detailData 插入到明细数据
     * @param {any} insertVirual 是否插入虚拟节点
     * @param {any} syncRefresh 是否同步刷新
     */
    static DevTableInsertData(treeTag, detailData) {
        let ins = $(treeTag).dxDataGrid("instance");
        if (!ins) return;

        let mainItem;
        let ds = ins.getDataSource();
        if (Array.prototype.isPrototypeOf(detailData)) {

            detailData.forEach(function (item, idx) {
                ds.store().insert(item);
                //ds.store().push([{ type: "insert", detailData: item, index: 0 }]);
            });

            mainItem = detailData[0];
        }
        else {
            mainItem = detailData;
            if (Array.isArray(mainItem) && mainItem.length > 0) {
                mainItem = mainItem[0];
            }

            ds.store().insert(mainItem);
            //ds.store().push([{ type: "insert", data: mainItem, index: 0} ]);
        }

        ins.getDataSource().reload();

        let key = ins.option().keyExpr;
        if (key) {
            setTimeout(function () {
                ins.selectRows([mainItem[key]]);
                ins.navigateToRow(mainItem[key]);
            }, 10);
        }
    }

    /**
     * 删除表格数据
     * @param {any} table
     */
    static DevTableDeleteSelectData(table) {
        let ins = $(table).dxDataGrid("instance");
        if (!ins) return false
        let index = ins.getRowIndexByKey(ins.getSelectedRowKeys()[0])
        ins.deleteRow(index)
    }

    /**
     * 更新表格数据
     * @param {any} treeTag
     * @param {any} detailData
     */
    static DevTableUpdateData(treeTag, detailData) {
        if (Array.isArray(detailData) && detailData.length > 0) detailData = detailData[0]
        let ins = $(treeTag).dxDataGrid("instance");

        if (!ins) return;
        let uniKey = ins.getDataSource().store()._key; // 获取唯一键属性

        let key = detailData[uniKey];
        let curData = (ins.getDataSource().store()._array || ins.getDataSource()._items).find(a => a[uniKey] === detailData[uniKey]);

        if (!curData) return;

        let updateKeys = Object.keys(detailData);

        updateKeys.forEach(function (item, idx) {
            curData[item] = detailData[item];
        });

        let index = ins.getRowIndexByKey(key);
        ins.repaintRows([index]);
    }


    static DevTableLocationRowByIndex(dgTag, index) {
        let ins = $(dgTag).dxDataGrid("instance");
        if (!ins) return;

        //let row = ins.getRowElement(index);
        ins.selectRowsByIndexes([index], true);
        //ins.focus(row);
    }

    static DevTableLocationRowByRowKey(dgTag, key) {
        let ins = $(dgTag).dxDataGrid("instance");
        if (!ins) return;
        let index = ins.getRowIndexByKey(key);
        ins.selectRowsByIndexes([index], true);
    }




}