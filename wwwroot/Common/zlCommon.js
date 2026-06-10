export class ZlCommon {
    /**
     * 将对象数组按照指定的属性分组
     * @param {Array} arr - 要分组的数组
     * @param {string|Function} key - 分组依据的属性名或函数
     * @returns {Object} 分组后的结果对象
     */
    static groupBy(arr, key) {
        let result = {};
        const isFunc = (typeof key == "function");

        if (arr.forEach) {
            arr.forEach(function (item) {
                let value = isFunc ? key(item) : item[key];
                if (!result[value]) {
                    result[value] = [];
                }
                result[value].push(item);
            });
        } else {
            // 兼容老版本浏览器处理
            let item = arr.next();
            while (!item.done) {
                let value = isFunc ? key(item) : item[key];
                if (!result[value]) {
                    result[value] = [];
                }
                result[value].push(item);
                item = arr.next();
            }
        }
        return result;
    }

    /**
     * 创建GUID
     * @param {string} fmt - 格式参数：l-首字符为字母，s-启用分隔符，f-使用{}包括，u-转换为大写
     * @returns {string} 生成的GUID
     */
    static createGuid(fmt) {
        let curGuid = "";
        let strFmt = fmt || "";

        let firstLetter = strFmt.indexOf("l") >= 0;

        for (let i = 1; i <= 32; i++) {
            let id = "";
            if (i == 1 && firstLetter) {
                id = Math.floor(Math.random() * 6.0 + 10).toString(16);
            } else {
                id = Math.floor(Math.random() * 16.0).toString(16);
            }

            curGuid += id;

            if (strFmt.indexOf("s") >= 0) {
                if ((i == 8) || (i == 12) || (i == 16) || (i == 20))
                    curGuid += "-";
            }
        }

        if (strFmt.indexOf("f") >= 0) {
            curGuid = "{" + curGuid + "}";
        }

        if (strFmt.indexOf("u") >= 0) {
            curGuid = curGuid.toUpperCase();
        }

        return curGuid;
    }

    /**
     * 生成随机GUID（兼容方法）
     * @returns {string} 生成的GUID
     */
    static guid() {
        return this.uuid();
    }

    /**
     * 生成UUID
     * @returns {string} 生成的UUID
     */
    static uuid() {
        let firstChar = String.fromCharCode(97 + Math.floor(Math.random() * 6));
        let uid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
            var r = Math.random() * 16 | 0,
                v = c === 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        }).slice(1);
        return firstChar + uid;
    }

    /**
     * 从URL查询字符串中获取变量值
     * @param {string} variable - 要获取的变量名
     * @returns {string} 变量值
     */
    static getQueryVariable(variable) {
        let query = decodeURIComponent(window.location.search.substring(1));
        let vars = query.split("&");
        for (let i = 0; i < vars.length; i++) {
            let pair = vars[i].split("=");
            if (pair[0].toUpperCase() == variable.toUpperCase()) { return pair[1]; }
        }
        return '';
    }

    /**
     * 从指定URL中获取查询变量值
     * @param {string} url - 要解析的URL
     * @param {string} variable - 要获取的变量名
     * @returns {string} 变量值
     */
    static getQueryVariableByUrl(url, variable) {
        let query = decodeURIComponent(url.split('?')[1]);
        let vars = query.split("&");
        for (let i = 0; i < vars.length; i++) {
            let pair = vars[i].split("=");
            if (pair[0] == variable) { return pair[1]; }
        }
        return '';
    }

    /**
     * 生成随机字符串
     * @param {number} len - 字符串长度，默认为32
     * @returns {string} 随机字符串
     */
    static randomString(len = 32) {
        let $chars = 'ABCDEFGHJKMNPQRSTWXYZabcdefhijkmnprstwxyz';
        let maxPos = $chars.length;
        let pwd = '';
        for (let i = 0; i < len; i++) {
            pwd += $chars.charAt(Math.floor(Math.random() * maxPos));
        }
        return pwd;
    }

    /**
     * 禁止输入非数字（允许小数和负数）
     * @param {Event} evt - 键盘事件
     */
    static keypressPureNumber(evt) {
        if (evt.keyCode != 8 && evt.keyCode != 0 && evt.keyCode != 45 && evt.keyCode != 46 && evt.keyCode < 48 || evt.keyCode > 57) {
            evt.preventDefault();
        }
    }

    /**
     * 禁止输入非数字（不允许小数和负数）
     * @param {Event} evt - 键盘事件
     */
    static keypressWholeNumber(evt) {
        if (evt.keyCode != 8 && evt.keyCode != 0 && evt.keyCode < 48 || evt.keyCode > 57) {
            evt.preventDefault();
        }
    }

    /**
     * 显示服务异常消息
     * @param {string} msg - 消息内容
     * @param {string} errInfo - 错误信息
     * @param {string} api - API地址
     * @param {any} para - 参数
     */
    static layerErrMsg(msg, errInfo, api, para) {
        msg ? layer.alert(msg) : layer.alert(errInfo);
        console.info(`服务调用错误消息：${msg}|${errInfo}\r\n服务：${api}\r\n参数:${para}`);
    }

    /**
     * 获取URL查询字符串参数
     * @param {string} name - 参数名
     * @returns {string|null} 参数值
     */
    static getQueryString(name) {
        let reg = new RegExp("(^|&)" + name + "=([^&]*)(&|$)");
        let r = window.location.search.substr(1).match(reg);
        return r != null ? r[2] : null;
    }

    /**
     * 判断CSS样式是否已定义
     * @param {string} styleName - 样式名称
     * @returns {boolean} 是否已定义
     */
    static isCssStyleDefined(styleName) {
        for (let i = 0; i < document.styleSheets.length; i++) {
            if (document.styleSheets[i].href == null) {
                let rules = document.styleSheets[i].cssRules;
                for (let j = 0; j < rules.length; j++) {
                    if (rules[j].selectorText == styleName) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    /**
     * 获取指定的CSS样式
     * @param {string} styleName - 样式名称
     * @returns {CSSStyleRule|null} CSS样式规则
     */
    static getCssStyle(styleName) {
        for (let i = 0; i < document.styleSheets.length; i++) {
            let sheet = document.styleSheets[i];
            let rules = sheet.rules || sheet.cssRules;
            for (let j = 0; j < rules.length; j++) {
                if (rules[j].selectorText === styleName) {
                    return rules[j];
                }
            }
        }
        return null;
    }

    /**
     * 获取文件服务器地址
     * @returns {string} 文件服务器地址
     */
    static getFileServer() {
        if (this._fileServerAddr) {
            return this._fileServerAddr;
        }
        let ret = hrsGet("/api/FormalCommonProp/GetFileServerAddr", "");
        if (!ret.Success) {
            this.layerErrMsg(ret.Msg, "获取文件服务器失败", "/api/FormalCommonProp/GetFileServerAddr", "");
            return "";
        }
        this._fileServerAddr = ret.Data;
        return this._fileServerAddr;
    }

    /**
     * 保存文件数据
     * @param {jQuery} item - jQuery元素
     * @returns {Object|null} 保存结果
     */
    static saveFileData(item) {
        let original = item.attr("data-id-original");
        if (original) {
            let originalPara = JSON.parse(original);
            let value = item.val();
            let ids = $.map(originalPara, o => o.fileid);
            if (value) {
                this.deleteFileData(ids);
            } else {
                if (item.attr("data-clearTag") == "1") {
                    this.deleteFileData(ids);
                } else {
                    return originalPara;
                }
            }
        }
        let value = item.val();
        if (value?.length > 0) {
            let savaPara = {
                "suffix": "",
                "files": value
            };

            let data = null;
            $.ajax({
                url: `${this.getFileServer()}/File/BatchStream`,
                data: JSON.stringify(savaPara),
                contentType: "application/problem+json; charset=utf-8",
                processData: false,
                cache: false,
                type: 'post',
                async: false,
                success: function (res) {
                    data = res;
                }
            });
            return data;
        }
        return null;
    }

    /**
     * 删除文件数据
     * @param {Array} ids - 文件ID数组
     */
    static deleteFileData(ids) {
        try {
            let ret = hrsPost(`/File/BatchDelete`, JSON.stringify(ids), this.getFileServer());
            if (ret != "成功") {
                console.info(ret, "删除文件失败", `${this.getFileServer()}/File/Delete?fileid=${id}`);
            }
        } catch (e) {
            console.error(e);
        }
    }

    /**
     * 获取隐藏元素的尺寸
     * @param {HTMLElement} dom - DOM元素
     * @param {string} type - 尺寸类型
     * @returns {number} 尺寸值
     */
    static getHideDomSize(dom, type) {
        let parents = [];
        let parentDom = dom;
        while ((parentDom = parentDom.parentNode) && parentDom.nodeType !== 9) {
            if (parentDom.nodeType === 1 && window.getComputedStyle(parentDom).display == "none") {
                parents.push(parentDom);
            }
        }

        let style = 'visibility: hidden !important; display:block !important; ';
        let domStyle = [];
        for (let i = 0; i < parents.length; i++) {
            let thisStyle = parents[i].getAttribute("style");
            domStyle.push(thisStyle);
            parents[i].setAttribute("style", thisStyle ? thisStyle + ';' + style : style);
        };

        let size = 0;
        switch (type) {
            case "offsetHeight": size = dom.offsetHeight; break;
            case "clientHeight": size = dom.clientHeight; break;
            case "offsetWidth": size = dom.offsetWidth; break;
            case "clientWidth": size = dom.clientWidth; break;
            case "offsetTop": size = dom.offsetTop; break;
            case "offsetLeft": size = dom.offsetLeft; break;
        }

        for (let i = 0; i < parents.length; i++) {
            let _tmp = domStyle[i];
            if (_tmp) {
                parents[i].setAttribute('style', _tmp);
            } else {
                parents[i].removeAttribute('style');
            }
        }
        return size;
    }

    /**
     * 将RGBA颜色转换为十六进制
     * @param {string} rgba - RGBA颜色字符串
     * @returns {string|null} 十六进制颜色
     */
    static rgbaToHex(rgba) {
        const rgbaMatch = rgba.match(/^rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)$/);
        if (!rgbaMatch) return null;

        const r = parseInt(rgbaMatch[1], 10);
        const g = parseInt(rgbaMatch[2], 10);
        const b = parseInt(rgbaMatch[3], 10);

        const clamp = (value) => Math.max(0, Math.min(255, value));
        const toHex = (value) => {
            const hex = clamp(value).toString(16);
            return hex.length === 1 ? '0' + hex : hex;
        };

        return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
    }

    /**
     * 将十六进制颜色转换为HSL
     * @param {string} hex - 十六进制颜色
     * @returns {Object} HSL对象
     */
    static hexToHSL(hex) {
        let r, g, b;

        if (hex.indexOf("rgba") > -1) {
            const rgbaMatch = hex.match(/^rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)$/);
            r = parseInt(rgbaMatch[1], 10) / 255;
            g = parseInt(rgbaMatch[2], 10) / 255;
            b = parseInt(rgbaMatch[3], 10) / 255;
        } else {
            r = parseInt(hex.slice(1, 3), 16) / 255;
            g = parseInt(hex.slice(3, 5), 16) / 255;
            b = parseInt(hex.slice(5, 7), 16) / 255;
        }

        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        let h, s, l = (max + min) / 2;

        if (max === min) {
            h = s = 0;
        } else {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            switch (max) {
                case r: h = (g - b) / d + (g < b ? 6 : 0); break;
                case g: h = (b - r) / d + 2; break;
                case b: h = (r - g) / d + 4; break;
            }
            h /= 6;
        }

        return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
    }

    /**
     * 将HSL转换为RGB
     * @param {number} h - 色相
     * @param {number} s - 饱和度
     * @param {number} l - 亮度
     * @returns {Object} RGB对象
     */
    static hslToRGB(h, s, l) {
        h /= 360;
        s /= 100;
        l /= 100;

        let r, g, b;

        if (s === 0) {
            r = g = b = l;
        } else {
            const hue2rgb = (p, q, t) => {
                if (t < 0) t += 1;
                if (t > 1) t -= 1;
                if (t < 1 / 6) return p + (q - p) * 6 * t;
                if (t < 1 / 2) return q;
                if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
                return p;
            };

            const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
            const p = 2 * l - q;

            r = hue2rgb(p, q, h + 1 / 3);
            g = hue2rgb(p, q, h);
            b = hue2rgb(p, q, h - 1 / 3);
        }

        return {
            r: Math.round(r * 255),
            g: Math.round(g * 255),
            b: Math.round(b * 255)
        };
    }

    /**
     * 调整颜色亮度（HSL方式）
     * @param {string} hex - 十六进制颜色
     * @param {number} amount - 调整量
     * @returns {string} 调整后的十六进制颜色
     */
    static adjustBrightnessHSL(hex, amount) {
        const hsl = this.hexToHSL(hex);
        hsl.l = Math.max(0, Math.min(100, hsl.l + amount));
        const rgb = this.hslToRGB(hsl.h, hsl.s, hsl.l);

        return `#${Object.values(rgb).map(v => v.toString(16).padStart(2, '0')).join('')}`;
    }

    /**
     * 将百分比转换为像素
     * @param {string} inputString - 输入字符串
     * @param {number} innerWidth - 内部宽度
     * @returns {string} 转换后的字符串
     */
    static convertPercentageToPixels(inputString, innerWidth) {
        if (!inputString) return inputString;
        return inputString.replace(/(\d+)%/g, (match, percent) => {
            const percentage = parseFloat(percent);
            const pxValue = (percentage / 100) * innerWidth;
            return `${Math.round(pxValue)}px`;
        });
    }

    /**
     * 初始化方法，将所有方法注册到window对象上
     */
    static Extend() {
        // 注册所有方法到window对象
        window.groupBy = ZlCommon.groupBy.bind(ZlCommon);
        window.createGuid = ZlCommon.createGuid.bind(ZlCommon);
        window.guid = ZlCommon.guid.bind(ZlCommon);
        window.uuid = ZlCommon.uuid.bind(ZlCommon);
        window.getQueryVariable = ZlCommon.getQueryVariable.bind(ZlCommon);
        window.getQueryVariableByUrl = ZlCommon.getQueryVariableByUrl.bind(ZlCommon);
        window.randomString = ZlCommon.randomString.bind(ZlCommon);
        window.KeypressPureNumber = ZlCommon.keypressPureNumber.bind(ZlCommon);
        window.KeypressWholeNumber = ZlCommon.keypressWholeNumber.bind(ZlCommon);
        window.LayerErrMsg = ZlCommon.layerErrMsg.bind(ZlCommon);
        window.GetQueryString = ZlCommon.getQueryString.bind(ZlCommon);
        window.IsCssStyleDefined = ZlCommon.isCssStyleDefined.bind(ZlCommon);
        window.GetCssStyle = ZlCommon.getCssStyle.bind(ZlCommon);
        window.GetFileServer = ZlCommon.getFileServer.bind(ZlCommon);
        window.SaveFileData = ZlCommon.saveFileData.bind(ZlCommon);
        window.DeleteFileData = ZlCommon.deleteFileData.bind(ZlCommon);
        window.GetHideDomSize = ZlCommon.getHideDomSize.bind(ZlCommon);
        window.rgbaToHex = ZlCommon.rgbaToHex.bind(ZlCommon);
        window.hexToHSL = ZlCommon.hexToHSL.bind(ZlCommon);
        window.hslToRGB = ZlCommon.hslToRGB.bind(ZlCommon);
        window.adjustBrightnessHSL = ZlCommon.adjustBrightnessHSL.bind(ZlCommon);
        window.convertPercentageToPixels = ZlCommon.convertPercentageToPixels.bind(ZlCommon);

        // 添加hashCode方法到String原型
        String.prototype.hashCode = function () {
            var hash = 0, i, chr;
            if (this.length === 0) return hash;
            for (i = 0; i < this.length; i++) {
                chr = this.charCodeAt(i);
                hash = ((hash << 5) - hash) + chr;
                hash |= 0;
            }
            return hash;
        };

        // 处理layer询问框的ESC和Enter键事件
        window.addEventListener("keydown", function (event) {
            if (event.keyCode === 27) {
                let dialog = $('.layui-layer[type="dialog"]');
                if (dialog.length > 0) {
                    dialog.eq(0).find('.layui-layer-close').click();
                }
            }
            if (event.keyCode === 13) {
                let dialog = $('.layui-layer[type="dialog"]');
                if (dialog.length > 0) {
                    dialog.eq(0).find('.layui-layer-btn0').click();
                }
            }
        });
    }

    static {
        ZlCommon.Extend();
    }
}