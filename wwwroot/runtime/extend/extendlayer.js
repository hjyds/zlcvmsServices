export class LayerExtend {
    static Extend() {
        /**
  * 退出
  * @param {any} idx
  */
        layer.Quit = function (idx) {
            //执行end事件
            if (window.layerBuf) {
                let find = window.layerBuf.find(x => x.index == idx);
                if (find) {
                    find.end();
                }
            }

            $(`#layui-layer${idx}`).css("display", "none");
            $(`#layui-layer-shade${idx}`).css("display", "none");
        };

        /**
         * 显示
         * @param {any} idx
         */
        layer.Show = function (idx) {
            $(`#layui-layer${idx}`).css("display", "block");
            $(`#layui-layer-shade${idx}`).css("display", "block");
        };

        /**
         * 截获close处理
         */
        let close = layer.close;
        layer.close = function (idx) {
            if (window.layerBuf) {
                let find = window.layerBuf.find(x => x.index == idx);
                if (find) {
                    layer.Quit(idx);
                    return;
                }
            }

            close(idx);
        }

        /**
         * 打开后保留到内存
         * @param {any} key
         * @param {any} url
         * @param {any} option
         * @returns
         */
        layer.MemOpen = function (option) {
            let key = option.key;
            let url = option.content;

            option.type = 2;

            if (!window.layerBuf) window.layerBuf = [];

            let bufInfo = window.layerBuf.find(x => x.key == key);
            if (bufInfo) {
                //更新url参数
                let querys = url.split("?");

                //如果有urlchange接口，则调用urlchange处理
                let allowUpdateQuery;
                try {
                    allowUpdateQuery = querys && querys.length > 0 && bufInfo.window?.HrsPage?.UrlChange;
                }
                catch (err) {
                    allowUpdateQuery = false;
                    console.error(err);
                }

                if (allowUpdateQuery) {
                    let query = url.split('?')[1];
                    let vars = query?.split("&");

                    if (vars && vars.length > 0) {
                        let urlData = {};
                        for (let i = 0; i < vars.length; i++) {
                            let pair = vars[i].split("=");

                            urlData[pair[0]] = pair[1];
                        }
                        bufInfo.window.HrsPage.UrlChange(urlData);
                    }
                }

                //非首次执行的事件处理,更新end事件为最新的option指定的事件，并执行option的success事件
                bufInfo.end = option.end;
                option.success(bufInfo.layero, bufInfo.index);

                layer.Show(bufInfo.index);

                return bufInfo;
            }

            bufInfo = {
                key: key,
            };

            let success = option.success;
            option.success = function (layero, index) {
                //保存第一次layer打开后的状态
                bufInfo.layero = layero;
                bufInfo.window = window["layui-layer-iframe" + index];

                success(layero, index);
                layer.Show(index);
            };

            bufInfo.index = layer.open(option);
            bufInfo.end = option.end;//保存end事件，供layer关闭时执行

            window.layerBuf.push(bufInfo);

            return bufInfo;
        }

        /**
         * 根据指定key打开并缓存对应窗口
         * @param {any} key
         * @param {any} url
         * @param {any} option
         * @returns
         */
        layer.MemOpenByKey = function (key, url, option) {
            if (!option) option = {};
            option.key = key;
            option.content = url;

            return layer.MemOpen(option);
        }
    }

    static {
        LayerExtend.Extend();
    }
}