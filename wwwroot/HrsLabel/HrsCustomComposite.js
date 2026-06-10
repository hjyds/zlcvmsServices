/* *
 * 医学表达式标签：自定义复合标签
 * 作者：陈欣 *
 * 创建时间：2025-04-09
 */
//@ sourceURL=/HrsLabel/HrsCustomComposite.js;

class HrsCustomComposite extends HrsBaseElementCompositeTags {

    constructor() {
        super();
    }

    //根据复合标签的组成定义，创建标签HTML
    //初始化方法：元素首次添加到文档时触发
    connectedCallback() {
        if (this._ready) return;
        this._ready = true;
        this._InitElementType();
        //获取复合标签的组成定义,当前无缓存，从服务获取
        if (this.dataset.compositeproprel) this._compositeproprel = JSON.parse(this.dataset.compositeproprel);
        this._elementDefine = this._GetElementDefine(this.getAttribute("data-datausetypeid"));
        this._F_InitDom();
    }

    static { customElements.define('hrs-customcomposite', HrsCustomComposite); }
}
