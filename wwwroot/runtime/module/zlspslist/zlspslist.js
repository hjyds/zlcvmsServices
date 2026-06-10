////=====================================
////创 建 人：CQS
////创建时间：2025-02-26 11:49:24
////功能说明：仿SPS列表
////=====================================
//customElements.define('zl-spslist',
//    class extends HTMLElement {
//        constructor() {
//            super();
//        }

//        static links = {
//            css: ["/runtime/module/zlspslist/zlspslist.css?v=[import-ver]"],
//            js: [],
//        }

//        #editInTable = false;
//        #rightClickMenu = null;

//        //数据类型
//        #dataType = [];
//        #option = {
//            view: undefined,    //视图
//            viewShow: undefined,    //展现
//            prop: {},
//            data: [],
//            onColumnChange: undefined,   //列改变事件
//            onSelectDataChanged: undefined,//选择行改变事件
//            onLinkTrigger: undefined,   //触发联动事件
//            onDataLoaded: undefined,//数据加载完成事件
//            useAsComponent: false,   //是否以部件形式使用，作为部件使用时，不显示新增列按钮，不能粘贴数据的列表
//            showName: true, //是否显示表格名称
//        }

//        /**
//         * 设置属性
//         *  @param {object} value 
//         */
//        set option(value) {
//            this.#option = { ...this.#option, ...value };

//            this.#InitDom();
//        }

//        /**
//         * 设置数据
//         * @param {Array} value 
//         */
//        set data(value) {
//            if (!this.#option.view) return;
//            // HtmlRender.Start();
//            this.#option.data = value;
//            this.$dxTable.option({
//                "dataSource": value
//            });
//            this.#CalculateColumnWidth();
//            this.dataLoaded = false;
//            // HtmlRender.End();
//        }

//        /**
//         * 获取数据
//         * @returns {Array}
//         */
//        get data() {
//            return this.$dxTable.option("dataSource");
//        }

//        /**
//         * 设置视图
//         * @param {object} value 视图对象
//         */
//        set View(value) {
//            this.#option.view = value;
//            this.#InitDom();
//        }

//        /**
//         * 获取当前视图
//         * @returns {object} 视图对象
//         */
//        get View() {
//            return this.#option.view;
//        }

//        /**
//         * 设置列变化回调
//         *  @param {function} value 回调函数，回调函数带一个参数，参数为列对象
//         */
//        set onColumnChange(value) {
//            this.#option.onColumnChange = value;
//        }

//        /**
//         * 设置选择数据变化回调
//         *  @param {function} value 回调函数，回调函数带一个参数，参数为当前选择的数据
//         */
//        set onSelectDataChanged(value) {
//            this.#option.onSelectDataChanged = value;
//        }

//        /**
//         * 设置数据加载完成回调
//         *  @param {function} value 回调函数
//         */
//        set onDataLoaded(value) {
//            this.#option.onDataLoaded = value;
//        }

//        /**
//         * 获取当前选择行数据
//         * @returns {object} 选择的数据
//        */
//        GetCurrentData() {
//            let selectData = this.$dxTable.getSelectedRowsData();
//            if (selectData && selectData.length > 0) {
//                let data = this.$dxTable.getSelectedRowsData()[0];
//                data = JSON.parse(JSON.stringify(data));
//                return data;
//            }
//        }



//        /**
//         * 获取当前选择的数据，多选时会返回多行数据，单选时会返回一行数据
//         * @returns {Array} 选择的数据（数组）
//         */
//        GetSelectData() {
//            return this.$dxTable.getSelectedRowsData();
//        }

//        // async TriggerAction(action, data) {
//        //     switch (action.OperId) {
//        //         // case OperationName.RenameDetail: {

//        //         //     break;
//        //         // }
//        //         case OperationName.UpdateDetail: {
//        //             switch (data[ParameterName["数据更新方式"]]) {
//        //                 // 删除
//        //                 case "删除": {
//        //                     // 资源明细数据（待删除的整体数据）
//        //                     this.DeleteRowData();
//        //                     break;
//        //                 }
//        //                 // 新增
//        //                 case "新增": {
//        //                     let inInsertData = data["be81ec5c-225b-4ea3-a976-926c275f66a6"];
//        //                     this.InsertRowData(inInsertData);
//        //                     break;
//        //                 }
//        //                 // 修改
//        //                 case "修改": {
//        //                     let inUpdateData = data["be81ec5c-225b-4ea3-a976-926c275f66a6"];
//        //                     this.UpdateRowData(inUpdateData);
//        //                     break;
//        //                 }
//        //             }
//        //             break;
//        //         }
//        //     }
//        // }

//        /**
//         * 初始化dom
//         */
//        #InitDom() {
//            const _this = this;
//            this.innerHTML = "";
//            this.$container = $(`<div></div>`);
//            this.$container.addClass("zl-list-container");
//            this.appendChild(this.$container[0]);
//            this.$container.css("position", "relative");

//            //表格名称
//            if (this.#option.showName) {
//                this.$tableNameContainer = $(`<div class="view-table-table-name"></div>`);
//                this.$container.append(this.$tableNameContainer);
//            }

//            //工具栏
//            this.$toolbarContainer = $(`<div class="view-table-toolbar-container"></div>`);
//            this.$container.append(this.$toolbarContainer);
//            this.$toolBar = $(`<div class="view-table-toolbar"></div>`);
//            this.$toolbarContainer.append(this.$toolBar);

//            //修改列的侧边栏
//            this.$columnEditSidebarContainer = $(`<div class="view-table-column-edit-sidebar"></div>`);
//            this.$container.append(this.$columnEditSidebarContainer);

//            //数据展示部分
//            this.$dataContainer = $(`<div class="view-table-data-container"></div>`);
//            this.$container.append(this.$dataContainer);

//            //表格容器
//            this.$tableContainer = $(`<div class="view-table-table"></div>`);
//            this.$dataContainer.append(this.$tableContainer);

//            //新增列按钮，使用另外一个表格实现
//            if (this.#option.useAsComponent == false) {
//                this.$addColumnButtonContainer = $(`<div class="view-table-add-column"></div>`);
//                this.$dataContainer.append(this.$addColumnButtonContainer);
//            } else {
//                this.$tableContainer.css({
//                    "max-width": "100%",
//                    "flex": "100%"
//                });
//            }

//            //编辑数据侧边栏
//            // this.$editDataSidebarContainer = $(`<div class="view-table-edit-data-sidebar"></div>`);
//            // this.$container.append(this.$editDataSidebarContainer);

//            // //右键菜单
//            // this.$contextMenu = $(`<div id="tableContextMenu_${this._id}"></div>`);
//            // this.$container.append(this.$contextMenu);

//            //初始化菜单
//            // this.#rightClickMenu = new RightClickMenu(this.ownerContextObj ?? this);

//            this.#ChangeView();

//            // document.onpaste = function (e) {
//            //     if (_this.selectedHeaderColumn) {
//            //         //在列头上粘贴
//            //         if (_this.#editInTable !== true || _this.#option.useAsComponent == true) return;
//            //         e.stopPropagation();
//            //         const clipboardData = e.clipboardData || window.clipboardData;
//            //         const pastedText = clipboardData.getData('text'); // 从剪贴板中获取纯文本内容
//            //         return _this.#PasteDataOnHeader(pastedText);
//            //     }
//            // }

//            //获取选中的列头
//            document.onclick = function (e) {
//                _this.selectedHeaderColumn = null;
//                const target = e.target;
//                const td = target.closest("td");
//                if (!td) return;
//                const role = td.getAttribute("role");
//                if (role == "columnheader") {
//                    _this.selectedHeaderColumn = td;
//                }
//            }
//        }

//        /**
//         * 切换视图
//         */
//        #ChangeView() {
//            const _this = this;
//            if (!this.#option.view) return;

//            //表格
//            this.#InitTable();

//            //表格名称
//            if (this.#option.showName) {
//                this.$tableNameContainer.text(this.#option.prop.表格名称);
//            }
//            // if (this.#option.viewShow) {
//            //     this.#rightClickMenu.Load(this.#option.viewShow, {
//            //         toolBarContainer: this.$toolBar, //工具栏容器
//            //         editInTableBtn: this.#option.useAsComponent == true ? false : this.#option.prop.是否表内编辑, //是否创建表内编辑按钮,部件不支持表内编辑
//            //         onEditInTableClick: function (editInTable) {
//            //             _this.#editInTable = editInTable;
//            //             //表内编辑时，默认在末尾新增一个空行
//            //             if (_this.#editInTable == true) {
//            //                 //表内编辑时，默认在末尾新增一个空行
//            //                 _this.AddNullRow();
//            //             } else {
//            //                 _this.DeleteNullRow();
//            //             }
//            //             _this.#InitTable(); //为什么要重新加载表格，而不是将单元格中的标签设置为非只读，因为只读情况下，下拉框不会去加载下拉选项，如果只是移除下拉框的disabled属性，这下拉框依然没得下拉选项，所以要重新加载表格中的标签
//            //         }
//            //     });
//            // }
//        }

//        /**
//         * 初始化dom
//         */
//        #InitTable() {
//            let _this = this;
//            this.$tableContainer.html("");
//            this.$dxTableContainer = $(`<div></div>`);
//            this.$tableContainer.append(this.$dxTableContainer);

//            let option = {
//                dataSource: this.#option.data ?? [],
//                keyExpr: 'resource_detail_id',
//                height: "100%",
//                allowColumnReordering: true,
//                showBorders: false,
//                showRowLines: true,
//                // columnAutoWidth: true,
//                allowColumnResizing: true,
//                columnResizingMode: "widget",//拖动改变列宽时，后面的列一起移动
//                selection: {
//                    mode: this.#option.prop.允许多选 === true ? 'multiple' : 'single',
//                    showCheckBoxesMode: 'always'
//                },
//                searchPanel: {
//                    visible: this.#option.prop.是否搜索 ?? false,
//                },
//                noDataText: this.#option.prop.无数据文本 ?? "",
//                rowAlternationEnabled: this.#option.prop.表格渐变行 ?? false,
//                scrolling: {
//                    mode: this.#option.prop.虚拟加载 === true ? 'virtual' : 'standard',
//                    scrollByContent: false,
//                },
//                export: {
//                    enabled: this.#option.prop.允许下载 ?? false,
//                },
//                grouping: {
//                    texts: {
//                        groupContinuesMessage: "",
//                    }
//                },
//                headerFilter: {  //数据筛选
//                    visible: true,
//                    allowSearch: true,
//                    texts: {
//                        ok: "确定"
//                    }
//                },
//                columns: this.#GetTableColumns(),
//                focusedRowEnabled: false,
//                // 编辑时配置
//                editing: {
//                    confirmDelete: false
//                },
//                groupPanel: {
//                    visible: this.#option.prop.分组方式 == "自定义分组",
//                    allowColumnDragging: this.#option.prop.分组方式 == "自定义分组",
//                    emptyPanelText: "拖拽列到此处进行分组"
//                },
//                onExporting: function (e) {
//                    let workbook = new ExcelJS.Workbook();
//                    let worksheet = workbook.addWorksheet('Employees');
//                    let index = {};
//                    DevExpress.excelExporter.exportDataGrid({
//                        component: e.component,
//                        worksheet,
//                        autoFilterEnabled: true,
//                        customizeCell: function (options) {
//                            let { excelCell, gridCell } = options;
//                            let { rowType, data, column: { dataField } } = gridCell;
//                            switch (rowType) {
//                                case 'group':
//                                    // 分组显示问题
//                                    if (excelCell.value && index[gridCell.value] !== undefined) {
//                                        excelCell.value = excelCell.value.replace(gridCell.value, index[gridCell.value]);
//                                    }
//                                    break;
//                                case 'data':
//                                    // 选项显示问题
//                                    if (data[dataField + '_Name']) {
//                                        excelCell.value = data[dataField + '_Name']
//                                    }
//                                    break;
//                            }
//                        },
//                        keepColumnWidths: true,
//                    }).then(() => {
//                        workbook.xlsx.writeBuffer().then((buffer) => {
//                            saveAs(new Blob([buffer], { type: 'application/octet-stream' }), `${_this.#option.prop.表格名称}.xlsx`);
//                        });
//                    });
//                    e.cancel = true;
//                },
//                onRowDblClick: function (e) {
//                    if (_this.#editInTable == true) return;
//                },
//                onRowPrepared: function (e) {
//                    //处理联动填充
//                    // this.reletionLinkChange = new ReletionLinkChange({
//                    //     container: e.rowElement,
//                    //     columns: _this.#option.view.view_columns,
//                    //     blnKeyEvent: true,  //不响应公共的回车事件，因为表格自己进行了处理
//                    //     isLoadedExec: false, // 因为ExecuteChange已经默认执行了，不需要加载时注册统一执行
//                    //     component: _this
//                    // })
//                },
//                onContentReady(e) {
//                    //选中第一个数据行，因为第一行可能是分组行，如果有多个分组行，则需要一直向下查找到数据行
//                    if (_this.dataLoaded != true) {
//                        let selectIndex = 0;
//                        let rowElement = e.component.getRowElement(selectIndex);
//                        if (rowElement && rowElement.length > 0) {
//                            while (!rowElement[0].classList.contains("dx-data-row")) {
//                                selectIndex++;
//                                rowElement = e.component.getRowElement(selectIndex);
//                            }
//                            _this.#option.prop.允许多选 === true ? e.component.focus() : e.component.selectRowsByIndexes(selectIndex);
//                        }
//                    }

//                    // if (_this.#editInTable == true) {
//                    //     OptionBuffer.RequestOptionBuffer();//从缓存中添加选项数据
//                    // }
//                    // let $tds = e.element.find("tbody td");
//                    // $tds.keydown(function (e) {
//                    //     e.stopPropagation();    //防止冒泡，敲击回车时，如果存在弹窗，那么会触发弹窗中的回车关闭弹窗，导致弹出一闪而逝
//                    //     if (e.key == "Enter") {
//                    //         if (e.target.localName != "textarea" && this.firstChild.localName != "zl-selectpopup") {
//                    //             if (!e.target.value && e.target.hasAttribute("required")) return; //没有值且必填时时不跳转
//                    //             try {
//                    //                 let zlSelect = e.target.closest("zl-select");
//                    //                 $(zlSelect.firstChild).dxSelectBox("instance").close();//关闭当前展开的下矿
//                    //             } catch (error) { }
//                    //             let nextTd = this.nextSibling;
//                    //             //循环查找当前行中的列，直到找到可以编辑的列
//                    //             while (nextTd && (nextTd.firstChild.hasAttribute("disabled") || nextTd.style.display == "none")) {
//                    //                 nextTd = nextTd.nextSibling;
//                    //             }
//                    //             if (nextTd) {
//                    //                 nextTd.firstChild.focus();

//                    //                 //下拉框获取焦点之后自动展开，因为其他标签会报错，所以这里做容错处理
//                    //                 try {
//                    //                     $(nextTd.firstChild.firstChild).dxSelectBox("instance").open();
//                    //                 } catch (error) { }

//                    //             } else {
//                    //                 let nextTr = this.parentNode.nextSibling;
//                    //                 if (nextTr && nextTr.classList.contains("dx-data-row")) {
//                    //                     nextTr.firstChild.firstChild.focus();
//                    //                     //下拉框获取焦点之后自动展开，因为其他标签会报错，所以这里做容错处理
//                    //                     try {
//                    //                         $(nextTr.firstChild.firstChild.firstChild).dxSelectBox("instance").open();
//                    //                     } catch (error) { }
//                    //                 } else {
//                    //                     let rowIndex = parseInt(this.parentNode.getAttribute("aria-rowindex"));
//                    //                     _this.AddNullRow();
//                    //                     setTimeout(() => {
//                    //                         rowIndex = rowIndex + 1;
//                    //                         let nextTr = _this.$dxTable.element().find(`tr[aria-rowindex="${rowIndex}"]`)
//                    //                         if (nextTr.length > 0 && nextTr[0].classList.contains("dx-data-row")) {
//                    //                             nextTr[0].firstChild.firstChild.focus();
//                    //                             //下拉框获取焦点之后自动展开，因为其他标签会报错，所以这里做容错处理
//                    //                             try {
//                    //                                 $(nextTr[0].firstChild.firstChild.firstChild).dxSelectBox("instance").open();
//                    //                             } catch (error) { }
//                    //                         }
//                    //                     }, 200);
//                    //                 }
//                    //             }
//                    //         }
//                    //     }
//                    // });

//                    //粘贴内容事件
//                    // $tds.on('paste', function (e) {
//                    //     e.stopPropagation();
//                    //     if (_this.#editInTable !== true) return;
//                    //     const activeTd = e.target.closest("td");
//                    //     if (activeTd) {
//                    //         const clipboardData = e.originalEvent.clipboardData || window.clipboardData;
//                    //         const htmlText = clipboardData.getData('text/html');
//                    //         if (htmlText.indexOf("colspan") > -1) {
//                    //             layer.alert("粘贴的内容不能包含合并列，请检查");
//                    //             return;
//                    //         }
//                    //         if (htmlText.indexOf("rowspan") > -1) {
//                    //             layer.alert("粘贴的内容不能包含合并行，请检查");
//                    //             return;
//                    //         }
//                    //         const pastedText = clipboardData.getData('text'); // 从剪贴板中获取纯文本内容
//                    //         return _this.#PasteDataToTable(activeTd, pastedText);
//                    //     }
//                    // })

//                    //显示修饰属性
//                    // if (_this.#option.view.is_show_deco_prop == true) {
//                    //     _this.#ShowColumnProperty();
//                    // }

//                    //触发数据加载完成事件
//                    if (_this.#option.onDataLoaded) {
//                        //启用虚拟加载之后，在加载新的行时也会触发onContentReady，dataLoaded用于避免重复触发onDataLoaded事件
//                        if (_this.#option.prop.虚拟加载 == true) {
//                            if (_this.dataLoaded != true) {
//                                _this.#option.onDataLoaded();
//                            }
//                        } else {
//                            _this.#option.onDataLoaded();
//                        }
//                    }
//                    _this.dataLoaded = true;
//                },
//                // onOptionChanged: function (e) {
//                //     if (e.name == "columns" && e.fullName.indexOf(".visibleIndex") > -1) {
//                //         _this.#GetNewViewColumnSno(e.previousValue, e.value, e.component.option("columns"));
//                //     }
//                // },
//                onSelectionChanged: function (selectedItems) {
//                    if (_this.#option.onSelectDataChanged) {
//                        _this.#option.onSelectDataChanged(selectedItems.selectedRowsData[0]);
//                    }
//                    //触发联动
//                    // if (_this.#option.onLinkTrigger) {
//                    //     _this.#option.onLinkTrigger(selectedItems.selectedRowsData[0]);
//                    // }
//                }
//            }
//            this.$dxTable = this.$dxTableContainer.dxDataGrid(option).dxDataGrid("instance");
//            this.#CalculateColumnWidth();

//            //右键选中处理
//            this.onmousedown = function (e) {
//                if (e.buttons == 2) {
//                    let tr = e.target.closest("tr");
//                    if (tr) {
//                        let uniqueId = tr.getAttribute("data-uniqueid");
//                        if (uniqueId) {
//                            _this.$dxTable.selectRows([uniqueId], false);
//                        }
//                    }
//                }
//            };

//            //编辑数据侧边栏
//            // this.#InitEditDataSidebar();

//            //初始化新增列按钮,表格变化之后要重新初始化，因为表格可能会出现搜索框
//            this.#InitAddColumnButton();
//        }

//        /**
//         * 粘贴数据到表格
//         * @param {*} pastedText 
//         * @returns 
//         */
//        // #PasteDataToTable(td, pastedText) {
//        //     if (!td || !pastedText) return;
//        //     if (!(pastedText.indexOf("\t") > -1 || pastedText.indexOf("\r\n") > -1)) return true;
//        //     let txtTrs = pastedText.split("\r\n");
//        //     const columns = this.$dxTable.option("columns");
//        //     const data = this.$dxTable.getDataSource()._items;
//        //     const colKey = td.getAttribute("col-key");
//        //     if (!colKey) {
//        //         layer.msg("请在点击可以编辑的单元格再进行粘贴");
//        //         return;
//        //     }
//        //     let rowIndex = parseInt(td.parentElement.getAttribute("aria-rowindex")) - 1;
//        //     txtTrs.forEach(txtTr => {
//        //         if (txtTr) {
//        //             let txtTds = txtTr.split("\t");   //按照tab切割字符
//        //             let tdIndex = 0;
//        //             if (rowIndex + 1 > data.length) {
//        //                 data.push({
//        //                     save_sign: 0,
//        //                     resource_detail_id: uuid(),
//        //                 })
//        //             }
//        //             let findFirstColumn = false;  //已经找到当前需要粘贴数据的第一列
//        //             columns.forEach(column => {
//        //                 if (column.visible == true) {
//        //                     const dataField = column.dataField;
//        //                     if (dataField == colKey || findFirstColumn == true) {
//        //                         findFirstColumn = true;
//        //                         if (tdIndex < txtTds.length) {
//        //                             data[rowIndex][dataField] = txtTds[tdIndex];
//        //                             if (data.save_sign != 0 && data.save_sign != 1) data.save_sign = 1;
//        //                         }
//        //                         tdIndex++;
//        //                     }
//        //                 }
//        //             });
//        //             rowIndex++;
//        //         }
//        //     });
//        //     this.$dxTable.option({
//        //         "dataSource": data
//        //     });
//        //     this.#CalculateColumnWidth();
//        //     this.#SavePasteData(data);
//        //     this.#option.data = data;
//        //     if (txtTrs.length > 0) {
//        //         return false
//        //     } else {
//        //         return true;
//        //     };
//        // }

//        /**
//         * 在列头上粘贴
//         * @param {*} pastedText 
//         */
//        // #PasteDataOnHeader(pastedText) {
//        //     if (!pastedText) return;
//        //     if (!(pastedText.indexOf("\t") > -1 || pastedText.indexOf("\r\n") > -1)) return true;
//        //     let txtTrs = pastedText.split("\r\n");
//        //     if (txtTrs.length < 1) return false;
//        //     const headerDate = txtTrs[0];
//        //     if (!headerDate) return false;
//        //     let txtHeaders = headerDate.split("\t");   //按照tab切割字符
//        //     const tableColumns = this.$dxTable.option("columns");

//        //     //获取需要添加的列
//        //     const waitAddColumns = [];
//        //     txtHeaders.forEach(txtHeader => {
//        //         const findColumn = tableColumns.find(m => m.caption == txtHeader);
//        //         if (!findColumn) {
//        //             waitAddColumns.push({
//        //                 owner_resource_type_rel_id: uuid(),
//        //                 column_display_name: txtHeader,
//        //             });
//        //         }
//        //     });

//        //     //重组需要粘贴的数据
//        //     const waitPasteData = [];
//        //     for (let i = 1; i < txtTrs.length - 1; i++) {   //第一行是列头，所以从第二行开始
//        //         const newData = {};
//        //         let txtTds = txtTrs[i].split("\t");   //按照tab切割字符
//        //         txtHeaders.forEach((txtHeader, index) => {
//        //             const findColumn = tableColumns.find(m => m.caption == txtHeader);
//        //             if (findColumn) {
//        //                 newData[findColumn.dataField] = txtTds[index];
//        //             } else {
//        //                 const findWaitAddColumn = waitAddColumns.find(m => m.column_display_name == txtHeader);
//        //                 if (findWaitAddColumn) {
//        //                     newData[findWaitAddColumn.owner_resource_type_rel_id] = txtTds[index];
//        //                 }
//        //             }
//        //         });
//        //         waitPasteData.push(newData);
//        //     }

//        //     //更新数据
//        //     const tableData = this.$dxTable.getDataSource()._items;
//        //     waitPasteData.forEach((oneData, index) => {
//        //         if (tableData.length > index) {
//        //             if (tableData[index].save_sign != 0 && tableData[index].save_sign != 1) tableData[index].save_sign = 1;
//        //             tableData[index] = { ...tableData[index], ...oneData };
//        //         } else {
//        //             tableData.push({ ...oneData, save_sign: 0, resource_detail_id: uuid() });
//        //         }
//        //     });
//        //     this.#option.data = tableData;

//        //     //保存列信息
//        //     const dataIn = [];
//        //     waitAddColumns.forEach(columnName => {
//        //         dataIn.push({
//        //             ResRelPropId: columnName.owner_resource_type_rel_id,
//        //             ColumnName: columnName.column_display_name,
//        //             DataUseTypeId: "026482d0-091d-9ffa-fa82-ca90ae67729d",   //默认为文本
//        //             ViewIds: this.#GetSaveColumnViewIds(),
//        //             ResourceTypeId: this.#option.view.view_type_id,
//        //             SaveSign: 0
//        //         })
//        //     })
//        //     if (dataIn.length > 0) {
//        //         let result = hrsPost('/api/FormalResourceView/SaveResourcePageViewColumns', JSON.stringify(dataIn), '');
//        //         if (result.Success == false) {
//        //             layer.alert(result.Msg);
//        //             return;
//        //         };
//        //     }

//        //     //保存数据
//        //     this.#SavePasteData(tableData);

//        //     //重新加载列表
//        //     if (this.#option.onColumnChange) {
//        //         this.#option.onColumnChange();
//        //     }

//        //     return true;
//        // }

//        /**
//         * 保存拖动之后的列序
//         * @returns 
//         */
//        // #GetNewViewColumnSno(previousValue, value, columnsBefore) {
//        //     let changeColumn = columnsBefore[previousValue];
//        //     let columns = this.$dxTable.getVisibleColumns();
//        //     let newColumnSno = [];
//        //     for (let i = 0; i < columns.length; i++) {
//        //         let findColumn = columnsBefore.find(m => m.dataField == columns[i].dataField);
//        //         if (findColumn) {
//        //             newColumnSno.push(findColumn);
//        //         }
//        //     };
//        //     this.$dxTable.option("columns", newColumnSno);
//        //     let result = hrsGet(`/api/FormalResourceView/UpdateResourcePageViewColumnSno?viewId=${this.#option.view.view_id}&columnId=${changeColumn.Item.column_id}&sno=${value + 1}`, '');
//        //     if (result.Success == false) {
//        //         layer.alert(result.Msg);
//        //         return;
//        //     }
//        // }

//        /**
//         * 获取表格列头
//         * @returns 
//         */
//        #GetTableColumns() {
//            let _this = this;
//            let columns = [];
//            this.#option.view.view_columns.forEach((eachColumn, columnIndex) => {
//                let oneColumn = {
//                    dataField: eachColumn.owner_resource_type_rel_id,
//                    caption: eachColumn.column_display_name,
//                    allowSorting: false,
//                    visible: eachColumn.show_tag == false ? false : true,
//                    Item: eachColumn,
//                    minWidth: _this.#GetHeaderTextLength(eachColumn.column_display_name),
//                    calculateCellValue: function (rowData) {
//                        if (rowData[eachColumn.owner_resource_type_rel_id + "_Name"] != null) {
//                            return rowData[eachColumn.owner_resource_type_rel_id + "_Name"];
//                        } else {
//                            return rowData[eachColumn.owner_resource_type_rel_id];
//                        }
//                    },
//                    cellTemplate: (tdDom, tdMsg) => {
//                        tdDom[0].parentElement.setAttribute('data-uniqueid', tdMsg.key);
//                        let { column, data } = tdMsg;
//                        tdDom.attr("col-key", column.dataField);

//                        //创建标签
//                        let html = `<${eachColumn.use_mark_name}`;
//                        if (eachColumn.use_mark_type) {
//                            html += ` type="${eachColumn.use_mark_type}"`;
//                        }
//                        html += ` class="Data" data-id="${eachColumn.owner_resource_type_rel_id}" data-showname="${eachColumn.column_display_name}" disabled></${eachColumn.use_mark_name}>`;
//                        const $mark = $(html);

//                        //选项备选项
//                        // if (eachColumn.options) {
//                        //     $mark[0].option_value = eachColumn.options;
//                        // }

//                        //赋值
//                        if (data[eachColumn.owner_resource_type_rel_id]) {
//                            $mark[0].value = data[eachColumn.owner_resource_type_rel_id];
//                        }
//                        if (data[eachColumn.owner_resource_type_rel_id + "_Name"]) {
//                            $mark[0].text = data[eachColumn.owner_resource_type_rel_id + "_Name"];
//                        }
//                        tdDom.append($mark);
//                        //修改值时更新到数据中
//                        $mark[0].addEventListener("change", function (e) {
//                            tdMsg.data[column.dataField] = e.target.value;
//                            if (eachColumn?.storage_type == 3 || eachColumn?.data_base_type_id == "c863c7d2-85c4-4871-1bf7-73cdf6dcad83") { //选项基类固定id
//                                tdMsg.data[column.dataField + "_Name"] = e.target.text;
//                            }
//                        })

//                        //处理标签默认值，将默认值设置到表格数据中
//                        $mark[0].addEventListener(
//                            "valuechange",
//                            (e) => {
//                                tdMsg.data[column.dataField] = e.target.value;
//                                if (eachColumn?.storage_type == 3 || eachColumn?.data_base_type_id == "c863c7d2-85c4-4871-1bf7-73cdf6dcad83") {
//                                    tdMsg.data[column.dataField + "_Name"] = e.target.text;
//                                }
//                            },
//                            false,
//                        );
//                    },
//                    headerCellTemplate: ($container, component) => {
//                        let html = `<div class="view-table-table-header-cell">
//                                    <span>${component.column.caption}</span>
//                                    <div class="view-table-table-header-btn-container">
//                                        <div class="view-table-table-header-btn"></div>
//                                    </div>
//                                </div>`
//                        $container.html(html);
//                        $container.parent().attr("col-key", eachColumn.owner_resource_type_rel_id);
//                        $container.parent().parent().parent().attr("data-data-table-title", "true")

//                        //创建列头上的右键菜单
//                        let $cellHeaderBtnContainer = $container.find(".view-table-table-header-btn");
//                        const items = [
//                            {
//                                id: uuid(),
//                                text: "升序",
//                                columnId: eachColumn.owner_resource_type_rel_id,
//                                onClick: function (e) {
//                                    _this.$dxTable.columnOption(e.itemData.columnId, { sortOrder: "asc" });
//                                }
//                            },
//                            {
//                                id: uuid(),
//                                text: "降序",
//                                columnId: eachColumn.owner_resource_type_rel_id,
//                                onClick: function (e) {
//                                    _this.$dxTable.columnOption(e.itemData.columnId, { sortOrder: "desc" });
//                                }
//                            },
//                            {
//                                id: uuid(),
//                                text: "清除排序",
//                                columnId: eachColumn.owner_resource_type_rel_id,
//                                onClick: function (e) {
//                                    _this.$dxTable.columnOption(e.itemData.columnId, { sortOrder: null });
//                                }
//                            }]

//                        //设置了筛选的列显示数据筛选按钮
//                        if (!Array.isArray(this.#option.prop.筛选列)) {
//                            this.#option.prop.筛选列 = [];
//                        }
//                        if (this.#option.prop.筛选列.indexOf(eachColumn.owner_resource_type_rel_id) > -1) {
//                            items.push({
//                                id: uuid(),
//                                text: "筛选数据",
//                                onClick: function (e) {
//                                    const columnId = eachColumn.owner_resource_type_rel_id;
//                                    const $clickHeader = _this.$tableContainer.find(`.dx-datagrid-headers td[col-key="${columnId}"]`);
//                                    const $filterBtn = $clickHeader.find(`.dx-column-indicators .dx-header-filter`);
//                                    if ($filterBtn.length > 0) {
//                                        $filterBtn.click();
//                                    }
//                                }
//                            });
//                        }
//                        items.push({
//                            id: uuid(),
//                            text: "",//分割线
//                            template: function (e, index, $container) {
//                                $container.addClass("view-table-table-header-drop-button-split-line-container");
//                                return `<div class="view-table-table-header-drop-button-split-line"></div>`;
//                            }
//                        })
//                        items.push({
//                            id: uuid(),
//                            text: "列设置",
//                            onClick: function (e) {
//                                // _this.#EditViewColumns(eachColumn);
//                            }
//                        }
//                        );
//                        // //只有文本列才能转为选项列
//                        // if (eachColumn.data_use_type_id == "026482d0-091d-9ffa-fa82-ca90ae67729d") { //文本数据类型固定ID
//                        //     items.push({
//                        //         id: uuid(),
//                        //         text: "",//分割线
//                        //         template: function (e, index, $container) {
//                        //             $container.addClass("view-table-table-header-drop-button-split-line-container");
//                        //             return `<div class="view-table-table-header-drop-button-split-line"></div>`;
//                        //         }
//                        //     })
//                        //     items.push({
//                        //         id: uuid(),
//                        //         text: "设为选项列",
//                        //         onClick: function (e) {
//                        //             _this.#SetColumnAsOption(eachColumn);
//                        //         }
//                        //     })
//                        // }
//                        $cellHeaderBtnContainer.dxDropDownButton({
//                            text: "",
//                            useItemTextAsTitle: false,//鼠标浮动到按钮上时不显示title
//                            dropDownOptions: {
//                                width: 150,
//                            },
//                            items: items,
//                            stylingMode: 'text',
//                        });
//                    },
//                    sortingMethod: function (a, b) {
//                        if (!a && b) return 1;
//                        if (a && !b) return -1;
//                        if (typeof a == "number" && typeof b == "number") {
//                            return Number(a) - Number(b);
//                        } else {
//                            if (!a) a = "";
//                            if (!b) b = "";
//                            return a.toString().localeCompare(b.toString());
//                        }
//                    }
//                }

//                let sortType = eachColumn.column_sort_order ? (eachColumn.column_sort_order == "升序" ? oneColumn.sortOrder = "asc" : oneColumn.sortOrder = "desc") : "";
//                if (sortType) {
//                    oneColumn.sortOrder = sortType;
//                }

//                if (this.#option.prop.分组列 == eachColumn.owner_resource_type_rel_id) {
//                    oneColumn.groupIndex = columnIndex;
//                }
//                columns.push(oneColumn)
//            })
//            return columns
//        }

//        /**
//         * 显示列修饰属性
//         */
//        // #ShowColumnProperty() {
//        //     const _this = this;
//        //     const $container = this.$dxTableContainer.find(".dx-datagrid-headers").find("tbody");
//        //     $container.find(".view-table-table-header-property-row").remove();
//        //     $container.find(".view-table-table-header-property-collapse-row").remove();
//        //     const columnPropertyData = this.#GetColumnPropertyData(true);
//        //     let showColumnId = [];
//        //     const propertyRowClass = _this.columnPropertyHide == true ? "view-table-table-header-property-row-hide" : "view-table-table-header-property-row-show";
//        //     const hideBtnRotate = _this.columnPropertyHide == true ? 0 : "180";
//        //     columnPropertyData.forEach(oneData => {
//        //         const viewColumns = this.$dxTable.option("columns");
//        //         const $propertyRow = $(`<tr class="view-table-table-header-property-row ${propertyRowClass}"></tr>`);
//        //         viewColumns.forEach(viewColumn => {
//        //             if (viewColumn.Item.show_tag !== false) {
//        //                 const $propertyValue = $(`<td class="view-table-table-header-property-value">${oneData[viewColumn.Item.owner_resource_type_rel_id] ?? ""}</td>`);
//        //                 $propertyRow.append($propertyValue);
//        //                 if (showColumnId.indexOf(viewColumn.Item.owner_resource_type_rel_id) == -1) {
//        //                     showColumnId.push(viewColumn.Item.owner_resource_type_rel_id);
//        //                 }
//        //             };
//        //         });
//        //         $container.append($propertyRow);
//        //     });

//        //     //将所有标签改为只读
//        //     const marks = $container.find(".Data");
//        //     for (let mark of marks) {
//        //         mark.setAttribute("disabled", "disabled");
//        //     }

//        //     //创建折叠按钮
//        //     const btnWidth = this.$dataContainer.width() - 80;
//        //     const $collapseRow = $(`<tr class="view-table-table-header-property-collapse-row"></tr>`);
//        //     const $collapseCell = $(`<td class="view-table-table-header-property-collapse-cell" colspan="${showColumnId.length}"></td>`);
//        //     const $collapseButton = $(`<button class="view-table-table-header-property-collapse-button" data-hide="true" style="width:${btnWidth}px;"></button>`);
//        //     const $btnSvg = $(`<svg t="1739513664650" class="icon" viewBox="0 0 1034 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2390" width="16" height="16"><path d="M905.191956 206.759169H129.383107c-45.539559 0-71.687792 51.828938-44.637896 88.463181L472.649636 820.435613c22.185368 30.033178 67.090423 30.033178 89.275791 0l387.904424-525.213263c27.049897-36.634243 0.901663-88.463181-44.637895-88.463181z" p-id="2391" fill="currentColor"></path></svg>`);
//        //     $btnSvg.css("transform", `rotate(${hideBtnRotate}deg)`);
//        //     $collapseButton.append($btnSvg);
//        //     $collapseCell.append($collapseButton);
//        //     $collapseRow.append($collapseCell);
//        //     $container.append($collapseRow);

//        //     $collapseButton.click(function (e) {
//        //         e.preventDefault();
//        //         const $findRow = $container.find(".view-table-table-header-property-row");
//        //         if (_this.columnPropertyHide == true) {
//        //             //显示
//        //             $findRow.addClass("view-table-table-header-property-row-show");
//        //             $findRow.removeClass("view-table-table-header-property-row-hide");
//        //             $btnSvg.css("transform", "rotate(180deg)");
//        //             _this.#CalculateColumnWidth(true);
//        //             _this.columnPropertyHide = false;
//        //         } else {
//        //             //隐藏
//        //             $findRow.addClass("view-table-table-header-property-row-hide");
//        //             $findRow.removeClass("view-table-table-header-property-row-show");
//        //             $btnSvg.css("transform", "rotate(0deg)");
//        //             _this.#CalculateColumnWidth(false);
//        //             _this.columnPropertyHide = true;
//        //         }

//        //         //设置新增列的按钮所在行的高度与数据表的列头高度一致
//        //         if (_this.#option.useAsComponent !== true) {
//        //             const $dataTile = _this.$tableContainer.find(`tbody[data-data-table-title="true"]`);
//        //             if ($dataTile.length > 0) {
//        //                 _this.$addColumnButtonContainer.find("tbody").find(".dx-header-row").css("height", $dataTile.height());
//        //             }
//        //         }
//        //     });

//        //     //因为在列头上添加了一个按钮行，所以表格数据行整体被向下挤了一段高度，所以要在底部占位行中减去这个高度，不然始终表格会有纵向滚动条，因为原本底部占位行的高度加上数据行的高度是刚好等于表格的高度，手动添加了按钮行，按钮行加上数据行再加上底部占位行的总高度就大于了表格高度，所以会出现纵向滚动条
//        //     const $freeSpaceRow = this.$dxTableContainer.find(".dx-freespace-row");
//        //     if ($freeSpaceRow.length > 0) {
//        //         let addRowHeight = $collapseRow.height();
//        //         const $propertyRows = $container.find(".view-table-table-header-property-row");
//        //         for (let propertyRow of $propertyRows) {
//        //             addRowHeight += $(propertyRow).height();
//        //         }
//        //         const freeSpaceRowHeight = $freeSpaceRow.height();
//        //         if (freeSpaceRowHeight >= addRowHeight) {
//        //             $freeSpaceRow.css("height", (freeSpaceRowHeight - addRowHeight) + "px");
//        //         }
//        //     }
//        // }

//        /**
//         * 计算列宽
//         * @param {*} getColumnProperty 是否将修饰属性数据纳入计算
//         */
//        #CalculateColumnWidth(getColumnProperty = true) {
//            let data = this.data;
//            // if (getColumnProperty == true) {
//            //     const columnPropertyData = this.#GetColumnPropertyData();
//            //     data = data.concat(columnPropertyData);
//            // }

//            const maxLength = this.$tableContainer.width() / 2;
//            const columns = this.#option.view.view_columns ?? [];
//            const colWidth = {};

//            //文件
//            // const prohibitList = ["a2a4f88d-6205-030f-0866-1deb79f58dd5"];
//            //初始列
//            let showColumnCount = 0;
//            for (const column of columns) {
//                if (column.show_tag == false) continue;
//                // if (prohibitList.includes(column.data_use_type_id)) continue;
//                showColumnCount++;
//                colWidth[column.owner_resource_type_rel_id] = {
//                    title: column.column_display_name
//                };
//            }

//            //每列选出最长的数据
//            for (const item of data) {
//                for (var field in colWidth) {
//                    let value = '';
//                    if (item.hasOwnProperty(field + "_Name")) {
//                        value = item[field + "_Name"] ?? "";
//                    }
//                    else {
//                        value = item[field] ?? "";
//                    }
//                    value = value.toString();
//                    let len = value.byteLength;
//                    let oldLen = (colWidth[field]?.value ?? "").byteLength;
//                    if (len > oldLen) {
//                        colWidth[field].value = value;
//                    }
//                }
//            }
//            //处理最长的数据计算宽度
//            const updateWidth = {};
//            for (let field in colWidth) {
//                const textArray = (colWidth[field].value ?? "").split("\n");
//                let maxRowLength = 0;
//                textArray.forEach(item => {
//                    let textLength = this.#TextWidth(item);
//                    if (maxRowLength < textLength) maxRowLength = textLength;
//                });
//                let titleLength = this.#TextWidth(colWidth[field].title) + 20;
//                if (maxRowLength < titleLength) maxRowLength = titleLength;
//                if (maxRowLength > maxLength) maxRowLength = maxLength;
//                updateWidth[field] = {
//                    width: maxRowLength + 40
//                }
//            }

//            this.$dxTable.beginUpdate();
//            if (showColumnCount > 1) {
//                for (const field in updateWidth) {
//                    this.$dxTable.columnOption(field, "width", updateWidth[field].width);
//                }
//            } else if (showColumnCount == 1) {
//                for (const field in updateWidth) {
//                    this.$dxTable.columnOption(field, "width", updateWidth[field].width * 2);
//                }
//            }
//            this.$dxTable.endUpdate();
//        }

//        /**
//         * 将列修饰属性组装为数组
//         * @param {boolean} blnGetHtml 是否获取html,true=获取html，false=获取数据
//         * @returns 
//         */
//        // #GetColumnPropertyData(blnGetHtml = false) {
//        //     const columnPropertyData = [];
//        //     if (this.#option.view.is_show_deco_prop !== true) return columnPropertyData;
//        //     const viewColumns = this.$dxTable.option("columns");
//        //     let titleColumnProps = [];
//        //     let firstShowColumnInfo;
//        //     for (let viewColumn of viewColumns) {
//        //         if (viewColumn.Item.show_tag !== false) {
//        //             if (!firstShowColumnInfo) firstShowColumnInfo = viewColumn;
//        //             if (viewColumn.Item.deco_prop && viewColumn.Item.deco_prop.length > 0) {
//        //                 const columnProps = viewColumn.Item.deco_prop;
//        //                 columnProps.forEach(columnProp => {
//        //                     const findItem = titleColumnProps.find(m => m.id == columnProp.id);
//        //                     if (!findItem) {
//        //                         titleColumnProps.push(columnProp);
//        //                         let oneData = {
//        //                             resource_detail_id: columnProp.id,
//        //                         };
//        //                         oneData[firstShowColumnInfo.Item.owner_resource_type_rel_id] = columnProp.name;
//        //                         columnPropertyData.push(oneData);
//        //                     }
//        //                 });
//        //             }
//        //         }
//        //     }

//        //     let showColumnIndex = 0;
//        //     viewColumns.forEach(viewColumn => {
//        //         if (viewColumn.Item.show_tag !== false) {
//        //             if (showColumnIndex > 0) {
//        //                 const decoProps = viewColumn.Item.deco_prop ?? [];
//        //                 decoProps.forEach(decoProp => {
//        //                     let findData = columnPropertyData.find(m => m.resource_detail_id == decoProp.id);
//        //                     findData[viewColumn.Item.owner_resource_type_rel_id] = blnGetHtml ? decoProp.html : decoProp.value;
//        //                 });
//        //             }
//        //             showColumnIndex++;
//        //         }
//        //     });
//        //     return columnPropertyData;
//        // }

//        /**
//         * 计算文本宽度
//         * @param {any} text
//         * @returns
//         */
//        #TextWidth(text) {
//            text = (text ?? '') + '';
//            const length = text.length;
//            const zhLen = text.replace(/[^\u4e00-\u9fa5]/g, '').length;
//            const cnLen = length - zhLen;
//            const width = (cnLen * 7) + (zhLen * 13);
//            return width + 26;
//        }

//        /**
//         * 列头宽度
//         * @param {any} headerText 列头文本
//         * @returns
//         */
//        #GetHeaderTextLength(headerText) {
//            let text = (headerText ?? '') + '';
//            let len = text.length;
//            let zhLen = text.replace(/[^\u4e00-\u9fa5]/g, '').length;
//            let cnLen = len - zhLen;
//            let width = (cnLen * 7) + (zhLen * 13);
//            return width + 60; //预留下拉按钮宽度
//        }

//        /**
//         * 新增列的按钮，使用另外一个表格实现
//         */
//        #InitAddColumnButton() {
//            let _this = this;
//            if (!this.$addColumnButtonContainer) return;
//            this.$addColumnButtonContainer.html("");
//            let $addColumnButton = $(`<div></div>`);
//            this.$addColumnButtonContainer.append($addColumnButton);
//            let option = {
//                dataSource: [],
//                keyExpr: 'resource_detail_id',
//                height: "100%",
//                showBorders: false,
//                noDataText: "",
//                searchPanel: {
//                    visible: this.#option.prop.是否搜索 ?? false,
//                },
//                columns: [
//                    {
//                        dataField: "_addColumnBtn",
//                        blnAddColumnBtn: true,
//                        width: 80,
//                        allowSorting: false,
//                        cellTemplate: (tdDom, tdMsg) => {
//                            tdDom.css({
//                                "border": "none",
//                                "pointer-events": "none",
//                                "background-color": "white"
//                            });
//                        },
//                        headerCellTemplate: ($container, component) => {
//                            let html = `<div class="view-table-table-header-cell">
//                                <span class="view-table-table-header-cell-add-column-ico">
//                                <svg t="1732176180462" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="4178" width="16" height="16"><path d="M544 213.333V480h266.667v64H544v266.667h-64V544H213.333v-64H480V213.333z" p-id="4179" fill="currentColor"></path></svg>
//                                </span>
//                                <span>新增列</span>
//                            </div>`

//                            //设置新增列的按钮所在行的高度与数据表的列头高度一致
//                            const $dataTile = _this.$tableContainer.find(`tbody[data-data-table-title="true"]`);
//                            if ($dataTile.length > 0) {
//                                $container.parent().parent().css("height", $dataTile.height());
//                            }

//                            $container.html(html);
//                            let $addColumnBtn = $container.find(".view-table-table-header-cell");
//                            $addColumnBtn.click(function (e) {
//                                e.preventDefault();
//                                e.stopPropagation();
//                                //修改列的侧边栏
//                                // _this.#EditViewColumns();
//                            });
//                        }
//                    }
//                ],
//            }
//            this.$dxAddButtonTable = $addColumnButton.dxDataGrid(option).dxDataGrid("instance");
//        }
//    }
//)