import "/runtime/utils/programhelper.js?v=[import-ver]";
import { PageApi } from "/runtime/api/hrsqmapi.js?v=[import-ver]";
import { Dependency } from "/runtime/utils/dependency.js?v=[import-ver]";

export class Platform {
    //配置组件的基本依赖
    static baseDependencies = [];
    constructor() {

    }

    Init() {

    }
}

export class PcPlatform extends Platform {
    //配置组件的基本依赖
    static baseDependencies = [
        {
            url: "/lib/devexpress-22.2.4/css/dx-diagram.min.css",
            isTop: true,
            loadType: 'outside'
        },
        {
            url: "/lib/devexpress-22.2.4/css/dx.light.css",
            isTop: true,
            loadType: 'outside'
        },
        "/lib/devexpress-22.2.4/js/dx-diagram.min.js",
        "/lib/devexpress-22.2.4/js/dx-quill.min.js",
        "/lib/devexpress-22.2.4/js/dx.all.js",
        "/lib/devexpress-22.2.4/js/localization/dx.messages.zh.js",
        "/css/HrsLabel.css?v=[import-ver]",
        "/HrsLabel/HrsLabel.js?v=[import-ver]",
    ];

    constructor() {
        super();
    }

    Init() {
        super.Init();

        DevExpress.localization.locale(navigator.language);
    }
}

export class MobilePlatform extends Platform {
    //配置组件的基本依赖
    static baseDependencies = [
        {
            url: "/lib/weui-1.2.17/css/weui.min.css",
            isTop: true,
            loadType: 'outside'
        },
        "/HrsMobileLabel/HrsMobileLabel.css?v=[import-ver]",
        "/lib/weui-1.2.17/js/weui.min.js",
        "/HrsMobileLabel/HrsMobileLabel.js?v=[import-ver]",
    ];

    constructor() {
        super();
    }

    Init() {
        super.Init();

        const setFontSize = (val) => {
            const htmlEl = document.documentElement;
            if (val === '1') {
                htmlEl.style.fontSize = '14px';
            } else if (val === '2') {
                htmlEl.style.fontSize = '20px';
            }
        }

        let currentFontSize = localStorage.getItem("fontsize");
        if (currentFontSize) {
            setFontSize(currentFontSize);
        }

        window.addEventListener("storage", function (e) {
            if (e.key === "fontsize") {
                setFontSize(e.newValue);
            }
        })

    }
}


export class PlatformHelper {
    static _isMobile;

    static _isLoaded;
    static _loadPromise;
    static _rec;
    static _rej;


    static get IsLoaded() {
        return PlatformHelper._isLoaded;
    }

    //暂时只区分是否移动端，不细分是否平板
    static IsMobileAgent() {
        if (PlatformHelper._isMobile !== undefined || PlatformHelper._isMobile !== null) return PlatformHelper._isMobile;

        return navigator.maxTouchPoints > 0 && /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile|SymbianOS/i.test(navigator.userAgent);
    }

    static HasMobilePlatformTag() {
        return document.documentElement.dataset.platform == "mobile";
    }

    static HasPcPlatformTag() {
        return document.documentElement.dataset.platform == "pc";
    }

    static async WaitPlatformLoad() {
        if (!PlatformHelper._loadPromise) return;

        await PlatformHelper._loadPromise;
    }

    //平台适配处理
    static async PlatformAdapt(isMobile) {
        try {
            let platformIns = null;

            if (isMobile === undefined || isMobile === null) isMobile = PlatformHelper.IsMobileAgent();

            PlatformHelper._isMobile = isMobile;

            if (isMobile) {
                await Dependency.LoaderAsync(MobilePlatform);

                platformIns = new MobilePlatform();
            }
            else {
                await Dependency.LoaderAsync(PcPlatform);

                platformIns = new PcPlatform();
            }

            platformIns.Init();

            PlatformHelper._isLoaded = true;
        }
        finally {
            if (PlatformHelper._rec) PlatformHelper._rec(1);
        }
    }

    static async AllPlatform() {
        try {
            PlatformHelper._isMobile = false;

            const asyncLoad = [];

            asyncLoad.push(Dependency.LoaderAsync(PcPlatform));
            asyncLoad.push(Dependency.LoaderAsync(MobilePlatform));            

            await Promise.all(asyncLoad);

            const pcPlatform = new PcPlatform();
            pcPlatform.Init();

            const mobilePlatform = new MobilePlatform();
            mobilePlatform.Init();

            PlatformHelper._isLoaded = true;
        }
        finally {
            if (PlatformHelper._rec) PlatformHelper._rec(1);
        }
    }

    static parsePageId() {
        // 1. 定义 UUID 校验正则（匹配 8-4-4-4-12 格式）
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

        const pathSegments = location.pathname.split('/').filter(Boolean);

        // 2. 尝试从路径中找 ID（检查第3位或第2位，看哪个符合 UUID 格式）
        // 针对 /unisource/dashboard/ID 这种情况，ID 在索引 2
        // 针对 /dashboard/ID 这种情况，ID 在索引 1
        let idFromPath = [pathSegments[2], pathSegments[1]].find(seg => uuidRegex.test(seg));

        // 3. 最终赋值：路径里有合法的 UUID 就用路径的，没有就去 QueryString 找
        let pageId = idFromPath || getQueryVariable("pageid");
        //let pageId = getQueryVariable("pageid");
        return pageId;
    }


    static {
        (function () {
            //发布为静态页面
            if (window.HrsEnv?.Release && window.HrsEnv?.ReleaseWay == 0 ) return;

            const { promise, resolve, reject } = Promise.withResolvers();
            PlatformHelper._loadPromise = promise;
            PlatformHelper._rec = resolve;
            PlatformHelper._rej = reject;

            let pageId = PlatformHelper.parsePageId();

            if (pageId && location.href.indexOf("/dashboard") <= 0) {
                let data = PageApi.GetPageInfoByTeamIdOrKnowledgeId(pageId)[0];
                if (data) {
                    window.pageInfo = data;
                    const isMobile = data["f11b5eae-47d1-46f9-a4f4-7c3de2b21d35"]?.toLowerCase() === "true" ? true : false;

                    PlatformHelper.PlatformAdapt(isMobile);
                }
                else {
                    //如果没有读出页面信息，则所有平台都加载
                    PlatformHelper.AllPlatform();
                }
            }
            else {
                const isMobile = PlatformHelper.HasMobilePlatformTag();

                if (isMobile) {
                    PlatformHelper.PlatformAdapt(true);
                }
                else {
                    const isPc = PlatformHelper.HasPcPlatformTag();

                    if (isPc) {
                        PlatformHelper.PlatformAdapt(false);
                    }
                    else {
                        PlatformHelper.AllPlatform();
                    }
                }
            }
        })();
    }

}

