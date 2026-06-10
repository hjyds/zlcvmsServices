export class DynamicLoad {
    static cacheLoadFiles = new Set();

    static headerFiles;//html中引入的文件

    static cacheLoadContent = new Map();

    /**
     * 缓存一组文件名称
     * @param {any} files
     * @returns
     */
    static CacheFiles(files) {
        if (!files || files.length <= 0) return;

        files.forEach((item) => {
            DynamicLoad.cacheLoadFiles.add(item);
        });
    }

    /**
     * 缓存单个文件名称
     * @param {any} file
     * @returns
     */
    static CacheFile(file) {
        if (!file) return;

        DynamicLoad.cacheLoadFiles.add(file);
    }

    /**
     * 移除缓存的文件
    */
    static RemoveCacheFile(file) {
        DynamicLoad.cacheLoadFiles.delete(file);
    }

    /**
     * 判断文件是否缓存
     */
    static HasCacheFile(url) {
        if (DynamicLoad.cacheLoadFiles.has(url)) return true;

        if (!DynamicLoad.headerFiles) {
            DynamicLoad.headerFiles = [];

            for (let i = 0; i < document.scripts.length; i++) {
                let src = document.scripts[i].getAttribute("src");
                if (src) {
                    DynamicLoad.headerFiles.push(src.split('?')[0]);
                }
            }

            const links = document.querySelectorAll("link");
            for (let i = 0; i < links.length; i++) {
                if (links[i].rel === "preload") continue;

                let src = links[i].getAttribute("href");
                
                if (src) {
                    DynamicLoad.headerFiles.push(src.split('?')[0]);
                }
            }
        }

        return DynamicLoad.headerFiles.includes(url);
    }

    static ConfigUrlVersion(url, jsVersion) {
        let callUrl = url;
        if (jsVersion) {
            let version = jsVersion ? "ver=" + jsVersion : "";

            if (url.indexOf('?') > 0) {
                callUrl = `${url}&${version}`;
            }
            else {
                callUrl = `${url}?${version}`;
            }
        }

        return callUrl;
    }

    /**
     * 载入js脚本
     * @param {any} url
     */
    static PostScript(url, jsVersion, pars) {
        if (!url) return;

        if (DynamicLoad.HasCacheFile(url)) return;
        DynamicLoad.CacheFile(url);

        let callUrl = DynamicLoad.ConfigUrlVersion(url, jsVersion);
                
        pars.ver = jsVersion;

        $.ajax({
            type: "Post",
            url: callUrl,
            dataType: "script",
            data: JSON.stringify(pars),    
            async: false,
            cache: true,
            error: function (hRequest, state, errorThrown) {
                zlHint.Error("JS载入错误", url, 'status:' + hRequest.status, new Error(errorThrown + ":" + (hRequest.responseJSON?.Msg) ?? ""));
            },
        });
    }


    /**
     * 载入js脚本
     * @param {any} url
     */
    static LoadScript(url, jsVersion) {
        if (!url) return false;

        let curUrl = url;
        if (typeof url === "object") {
            curUrl = url.url;
        }

        if (DynamicLoad.HasCacheFile(curUrl)) return true;
        DynamicLoad.CacheFile(curUrl);
                 
        let callUrl = DynamicLoad.ConfigUrlVersion(curUrl, jsVersion);

        let isOk = true;

        $.ajax({
            type: "GET",
            url: callUrl,
            dataType: "script",
            async: false,
            cache: true,
            error: function (hRequest, state, errorThrown) {
                isOk = false;
                DynamicLoad.RemoveCacheFile(curUrl);
                zlHint.Error("JS载入错误", curUrl, 'status:' + hRequest.status, new Error(errorThrown + ":" + (hRequest.responseJSON?.Msg) ?? ""));

            },
        });

        return isOk;       
    }

    static LoadScripts(urls) {
        if (!urls || urls.length <= 0) return;

        urls.forEach((item) => {
            DynamicLoad.LoadScript(item.url, item.ver);
        });
    }

    /**
     * 载入脚本文本内容
     * @param {any} url
     * @param {any} jsVersion
     * @returns
     */
    static LoadScriptText(url, jsVersion) {
        let context = "";

        if (!url) return context;

        let curUrl = url;
        if (typeof url === "object") {
            curUrl = url.url;
        }

        if (DynamicLoad.cacheLoadContent.has(curUrl)) return DynamicLoad.cacheLoadContent.get(curUrl);
        DynamicLoad.cacheLoadContent.set(curUrl,"");

        let callUrl = DynamicLoad.ConfigUrlVersion(curUrl, jsVersion);
                
        $.ajax({
            url: callUrl,
            type: "GET",
            dataType: "text",
            async: false,
            success: function (result) {
                context = result;
                DynamicLoad.cacheLoadContent.set(curUrl,context);
            },
            error: function (hRequest, state, errorThrown) {
                zlHint.Error("JS载入错误", curUrl, 'status:' + hRequest.status, new Error(errorThrown + ":" + (hRequest.responseJSON?.Msg) ?? ""));
            },

        });

        return context;
    }

    /**
     * 载入json类型的配置文件，不使用磁盘缓存
     */
    static LoadJsonCfg(url) {
        let context = null;
        if (!url) return context;

        if (DynamicLoad.cacheLoadContent.has(url)) return DynamicLoad.cacheLoadContent.get(url);
        DynamicLoad.cacheLoadContent.set(url,"");

        $.ajax({
            url: url,
            type: "GET",
            contentType: "application/json",
            dataType: "json",
            async: false,
            cache: false,
            success: function (result) {
                context = result;
                DynamicLoad.cacheLoadContent.set(url,context);
            },
            error: function (hRequest, state, errorThrown) {
                zlHint.Error("JSON载入错误", url, 'status:' + hRequest.status, new Error(errorThrown + ":" + (hRequest.responseJSON?.Msg) ?? ""));
            },
        });

        return context;
    }


    /**
     * 载入json内容
     * @param {any} url
     * @param {any} jsVersion
     * @returns
     */
    static LoadJson(url, jsVersion) {
        let context = null;
        if (!url) return context;

        if (DynamicLoad.cacheLoadContent.has(url)) return DynamicLoad.cacheLoadContent.get(url);
        DynamicLoad.cacheLoadContent.set(url, "");

        let callUrl = DynamicLoad.ConfigUrlVersion(url, jsVersion);

                
        $.ajax({
            url: callUrl,
            type: "GET",
            contentType:"application/json",
            dataType: "json",
            async: false,
            cache: true,
            success: function (result) {
                context = result;
                DynamicLoad.cacheLoadContent.set(url, context);
            },
            error: function (hRequest, state, errorThrown) {
                zlHint.Error("JSON载入错误", url, 'status:' + hRequest.status, new Error(errorThrown + ":" + (hRequest.responseJSON?.Msg) ?? ""));
            },
        });

        return context;
    }


    /**
     * 载入css样式
     * @param {any} url
     */
    static PostStyles(url, version, pars) {
        if (!url) return;

        if (DynamicLoad.HasCacheFile(url)) return;

        let callUrl = DynamicLoad.ConfigUrlVersion(url, jsVersion);

        pars.ver = version;

        $.ajax({
            type: "POST",
            url: callUrl,
            dataType: "text",
            data: JSON.stringify(pars),
            async: false,
            cache: true,
            success: (res) => {
                var style = $(`<style type="text/css">${res}</style>`)
                $("head").append(style);

                DynamicLoad.CacheFile(url);
            }
        });
    }


    /**
     * 载入css样式
     * @param {any} url
     */
    static LoadStyles(url, version) {
        if (!url) return;

        if (DynamicLoad.HasCacheFile(url.url??url)) return;

        let loadType;//载入方式，默认为内联方式，1-外联方式
        let callUrl = url;

        let verPar = "";
        if (version) verPar = `?ver=${version}`

        if (typeof (url) == 'object') {
            callUrl = url.url;
            loadType = url.loadType;
        }

        if (loadType == 1 || loadType == 'outside') {
            DynamicLoad.CacheFile(callUrl);

            let style = $(`<link rel="stylesheet" href="${callUrl}${verPar}">`);
            if (url.isTop) {
                $("head").prepend(style);
            }
            else {
                $("head").append(style);
            }
        }
        else {
            $.ajax({
                type: "GET",
                url: `${callUrl}${verPar}`,
                dataType: "text",
                async: false,
                cache: true,
                success: (res) => {
                    var style = $(`<style url="${callUrl}" type="text/css">${res}</style>`)
                    $("head").append(style);

                    DynamicLoad.CacheFile(url);
                }
            });
        }
    }


    /**
     * 载入HTML内容
     * @param {any} url
     * @param {any} jsVersion
     * @returns
     */
    static LoadHtml(url, jsVersion, throwErr) {
        var context = "";
        if (!url) return context;

        if (DynamicLoad.cacheLoadContent.has(url)) return DynamicLoad.cacheLoadContent.get(url);
        DynamicLoad.cacheLoadContent.set(url,"");

        let callUrl = DynamicLoad.ConfigUrlVersion(url, jsVersion);

        $.ajax({
            url: callUrl,
            type: "GET",
            async: false,
            success: function (result) {
                var htmlParse = new DOMParser();
                var doc = htmlParse.parseFromString(result, "text/html");

                context = $.trim(doc.body.innerHTML);

                DynamicLoad.cacheLoadContent.set(url, context);
            },
            error: function (hRequest, state, errorThrown) {
                if (throwErr != false) {
                    zlHint.Error("HTML载入错误", url, 'status:' + hRequest.status, new Error(errorThrown + ":" + (hRequest.responseJSON?.Msg) ?? ""));
                }
            },
        });

        return context;

    }

    /**
     * 等待脚本执行
     * @param {any} url
     * @param {any} jsVersion
     * @returns
     */
    static async WaitExeScript(url, jsVersion, loadProcess) {
        if (!url) return;

        if (DynamicLoad.HasCacheFile(url)) return;
        DynamicLoad.CacheFile(url);

        let callUrl = DynamicLoad.ConfigUrlVersion(url, jsVersion);

        return $.ajax({
            type: "GET",
            url: callUrl,
            dataType: "text",
            async: false,
            cache: true,
            error: function (e) {
                DynamicLoad.RemoveCacheFile(url);
            }
        }).then(function (e) {
            if (loadProcess) {
                loadProcess(e);
            }
            else {
                eval(e);
            }
        });
    }

    static async LoadScriptAsync(url, jsVersion) {
        if (!url) return false;

        let curUrl = url;
        if (typeof url === "object") {
            curUrl = url.url;
        }

        if (DynamicLoad.HasCacheFile(curUrl)) return true;
        DynamicLoad.CacheFile(curUrl);

        let callUrl = DynamicLoad.ConfigUrlVersion(curUrl, jsVersion);

        const { promise, resolve, reject } = Promise.withResolvers();

        $.ajax({
            type: "GET",
            url: callUrl,
            dataType: "script",
            async: true,
            cache: true,
            error: function (hRequest, state, errorThrown) {
                resolve(0);

                DynamicLoad.RemoveCacheFile(curUrl);
                zlHint.Error("JS载入错误", curUrl, 'status:' + hRequest.status, new Error(errorThrown + ":" + (hRequest.responseJSON?.Msg) ?? ""));
            },
        }).then(function (e) {
            resolve(1);
        });

        return await promise;    
    }

    static {
        window.DynamicLoad = DynamicLoad;
    }
}