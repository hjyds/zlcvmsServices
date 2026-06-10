export class PageOperConfig {
    #操作定义 = {
        操作类型: "d7bdb5fe-7909-42df-877e-aef99d96009b",
    }

    _page;
    _pageInfo;
    _opts;
    ComponentList;

    constructor(pageContent, opts) {
        this._page = pageContent;
        this._pageInfo = pageContent.PageInfo;
        this.ComponentList = pageContent.ComponentList;
        this._opts = opts;
    }

    ShowConfig() {
        const search = new URLSearchParams(location.search);
        const url = search.get("id") ?? search.get("pageid")
        layer.open({
            type: 2,
            moveOut: true,
            shadeClose: true,
            title: '页面配置',
            shade: 0.3,
            area: ['80vw', "80vh"],
            btn: ['关闭'],
            content: `/sys/pageviewbyid?pageid=d38d68f2-6f35-46d4-92cd-4f54e1de8bf2&udscode=${webapi.udsCode}&belongpageid=${url}`
        })
    }
}