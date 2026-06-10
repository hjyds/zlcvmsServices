import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsElement } from "/runtime/module/elementBase.js?v=[import-ver]";

export class zlTab extends zlHrsElement {

    constructor() {
        super();
    }

    static links = {
        css: ["/runtime/module/zltab/zltab.css?v=[import-ver]"],
        js: [],
    }

    #ready = false;
    #callOnSelectItem = false;    //是否已经调用过onSelectItem了
    #bindData = undefined;
    #onSelectItemFun = undefined;
    #activeItem = undefined;

    /**
     * 设置数据
     * @param {Array} value 
     */
    set data(value) {
        this.#bindData = value;
        this.#InitItem();
    }

    /**
     * 获取数据
     * @returns {Array}
     */
    get data() {
        return this.#bindData;
    }

    /**
     * 设置事件
     * @param {Function} value 
     */
    set onSelectItem(value) {
        this.#onSelectItemFun = value;
        if (this.#activeItem && this.#bindData && this.#callOnSelectItem == false) {
            let findData = this.#bindData.find(item => item.id == this.#activeItem);
            if (findData) {
                if (this.#onSelectItemFun) this.#onSelectItemFun(findData);
            }
        }
    }

    /**
     * 设置激活的item
     * @param {string} id 
     */
    set activeItem(id) {
        this.#activeItem = id;
        if (this.#ready) this.#SetActiveItem(id);
    }

    connectedCallback() {
        this.#CreateDom();
    }

    #changeViewId(id) {
        //只处理视图级别，展现级别不处理
        if (!this.classList.contains("zl-rightpage-view-list")) {
            return;
        }
        if (this.container.querySelectorAll('.zl-tab-item').length <= 1) {
            //如果只有一个tab，移除viewid参数
            id = '';
        }
        const currentUrl = new URL(window.location.href);

        if (id) {
            // 替换或添加 viewid 参数
            currentUrl.searchParams.set('viewid', id);
        }
        else {
            // 移除 viewid 参数
            currentUrl.searchParams.delete('viewid');
        }

        // 使用 history.replaceState 方法更新 URL，避免在历史记录中增加
        history.replaceState(null, '', currentUrl);
    }

    /**
     * 创建dom
     */
    #CreateDom() {
        if (this.#ready) return;
        this.container = document.createElement('div');
        this.container.className = 'zl-tab-container';
        //将container插入为第一个子元素
        this.insertBefore(this.container, this.firstChild);
        this.#ready = true;
    }

    #InitItem() {
        this.#CreateDom();
        this.container.innerHTML = ``;
        this.#bindData.forEach((item, index) => {
            let itemDom = document.createElement('div');
            itemDom.className = 'zl-tab-item';
            itemDom.innerHTML = item.name;
            itemDom.setAttribute('data-id', item.id);
            this.container.appendChild(itemDom);

            //设置激活的item
            if (this.#activeItem == item.id) {
                itemDom.classList.add('zl-tab-item-active');
                if (this.#onSelectItemFun) {
                    this.#callOnSelectItem == true;
                    this.#onSelectItemFun(item);
                }
            }

            //添加事件
            itemDom.addEventListener('click', () => {
                //移除所有active
                this.container.querySelectorAll('.zl-tab-item-active').forEach(item => {
                    item.classList.remove('zl-tab-item-active');
                });
                itemDom.classList.add('zl-tab-item-active');
                if (this.#onSelectItemFun) {
                    this.#callOnSelectItem == true;
                    this.#onSelectItemFun(item);
                }

                //设置视图id
                this.#changeViewId(item.id);
            });
        });
    }

    /**
     * 设置激活的item
     * @param {string} id 
     */
    #SetActiveItem(id) {
        if (!this.#bindData) return;

        //设置视图id
        this.#changeViewId(id);

        //移除所有active
        this.container.querySelectorAll('.zl-tab-item-active').forEach(item => {
            item.classList.remove('zl-tab-item-active');
        });
        //设置激活的item
        this.container.querySelector(`[data-id="${id}"]`).classList.add('zl-tab-item-active');
        let findData = this.#bindData.find(item => item.id == id);
        if (findData) {
            if (this.#onSelectItemFun) {
                this.#callOnSelectItem = true;
                this.#onSelectItemFun(findData);
            }
        }
    }

    static {
        //自动注册，必须放在类的最后
        zlHtmlElement.zlCustomRegister('zl-tab', zlTab);
    }
}

//zlHtmlElement.zlCustomRegister('zl-tab', zlTab )