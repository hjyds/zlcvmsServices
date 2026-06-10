import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsElement } from "/runtime/module/elementBase.js?v=[import-ver]";
import { ResourceApi, Power } from "/runtime/api/hrsqmapi.js?v=[import-ver]";

export class zlDiscuss extends zlHrsElement {

    constructor() {
        super();
    }

    static links = {
        css: ["/runtime/module/zldiscuss/zldiscuss.css?v=[import-ver]"],
        js: [],
    };

    #container = null;

    //配置
    #options = {
        resTypeId: "33304939-ec0d-489a-b161-7963a2e53de4",
        resViewId: "5708c27f-6196-4d0e-9825-99d7ff636bc1",
        //上级数据节点id，和reseource_detail_id对应
        writeParentDataNodeId: "3379dc09-aca8-47ea-974e-eb371a072065",
        readParentDataNodeId: "3379dc09-aca8-47ea-974e-eb371a072065",
        //外面的 上级节点id，可以理解为key
        outsideParentNodeId: "ca055af7-5f61-4601-8ff2-ab5e2d05d590",
        //外面传进来的 上级id,可以理解为上面那个的value
        outsideParentId: "",
        创建人_Id: "14817e93-471d-4650-b167-9599803ebf5e",
        创建人_Name: "14817e93-471d-4650-b167-9599803ebf5e_Name",
        创建时间: "0d405974-1196-43e0-891b-82259aa37643",
        修改时间: "1ae8f846-d7df-424b-9ef7-a0f4726b3196",
        消息主体: "c7abfb55-35cf-4180-8349-86b0d3bc4834",
        创建人_账号: "a7a7134a-8da7-46ca-bff9-69f8b445d045"
    }

    #currShow = false;
    #discussData = [];
    #rpalyData;
    #editData;
    #onLineUser;
    #cancelDom;
    #inited = false;
    #linkOption = null; // sign: 0-页面，1-视图，2-明细
    #names = ["陈丹", "肖林利", "欧雪娥"]

    //当前数字id需要转为为uuid
    #idMap = {
        //肖林利
        "25676759": "eb63a0bf-6333-d903-2f0c-9dbdb2961b97",
        //陈欣
        "25830489": "b5c9f4a9-ff9b-4dba-9449-0418484cb2e7",
        //欧雪娥
        "25831363": "daf106d1-940e-4f53-9ef2-ec0c7e56fd3c"
    }

    // 添加人员列表数据
    #staffList = [
        //{ id: '25676759', name: '肖林利', code: 'xll' },
        //{ id: 'dd1f8d93-cb9b-4982-9633-f45252a1bb7b', name: '陈丹', code: 'cd' },
        //{ id: '08361a98-d866-4da5-ab18-01efc01d2a65', name: '胡涛', code: 'ht' },
        //{ id: 'be489659-a1c0-4930-8ba3-4f74cfeda125', name: '杨东明', code: 'ydm' },
        //{ id: "25830489", name: '陈欣', code: 'cx' },
        //{ id: "6df5679e-8d57-ea02-5a5f-9920a78934ca", name: '郭小斌', code: 'gxb' },
        //{ id: "399ee198-1f1c-4aa3-b826-a4361b477137", name: '刘尔旋', code: 'lex' },
        //{ id: "bcf2fa5a-e7cc-4771-9b09-6b32ad9e993a", name: '王华川', code: 'whc' },
        //{ id: "12ad27d2-d67c-46cc-b221-8d4e20352642", name: '吴瑞强', code: 'wrq' },
        //{ id: "386bcb44-4216-4120-9167-cc1f4a2abb70", name: '蔡青松', code: 'cqs' },
        //{ id: "5fd32c5d-3f46-4582-958b-8a1c58a28b86", name: '刘畅', code: 'lc' },
        //{ id: "25831363", name: '欧雪娥', code: 'oxe' },
        //{ id: "7e1fbcf4-b46e-4633-982c-75ff9134a1e6", name: '唐渝林', code: 'tyl' },
        //{ id: "1bad3830-1eb9-4193-a425-216ca78ac651", name: '涂建华', code: 'tjh' },
    ];

    #mentionListVisible = false;
    #mentionStartIndex = -1;
    #searchText = '';
    #msgList = [];

    get Show() {
        return this.#currShow;
    }

    set Show(value) {
        if (value) {
            this.ShowPanle();
        } else {
            if (this.#container.querySelector('.message-fixed-input').checked === false)
                this.HidePanle();
        }
    }

    get Pid() {
        return this.#options.outsideParentId;
    }

    async #onlineUser() {
        let lineUser = await userMsgClient.GetUsers();

        return lineUser.reduce((prv, cur) => {
            prv[cur.UserId] = true;
            prv[cur.Account] = true;
            return prv;
        }, {})
    }

    connectedCallback() { }

    /**
     * 创建容器
     */
    #CreateContainer() {
        if (this.#container) return;
        this.#container = document.createElement("div");
        this.#container.classList.add("zl-discuss-container");
        //将container插入为第一个子元素
        this.insertBefore(this.#container, this.firstChild);
    }

    Init(initOption = {}) {
        if (this.#inited) return;
        this.#inited = true;
        this.#CreateContainer();
        let domOption = {
            loadEmergency: true
        }
        if (initOption?.loadEmergency === false) {
            domOption.loadEmergency = false;
        }
        this.#InitDom(domOption);

    }

    LoadUserData(id, resId) {
        let ret = hrsGet(`/API/Authority/GetUserAuthoritybyDetailId?detailId=${id}&resId=${resId}`, '', {
            udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
        })
        if (!ret.Success) {
            zlHint.ShowError("获取用户错误", new Error(ret.Msg));
            return [];
        }

        const data = ret.Data || [];
        this.#staffList = data.map(m => {
            return {
                id: m.resource_detail_id || '',
                name: m.detail_name || '',
                code: m.detail_code || '',
            }
        }).filter(m => m.id && m.name && m.code)
    }

    /**
     * 
     * @param {any} pid
     * @param {any} resId 资源类型Id，用于明细讨论时@ 问题
     * @param {any} linkOption 链接配置，如打开讨论详情等
     */
    async LoadDiscuss(pid, resId = null, linkOption = null) {
        this.#hideMentionList();
        this.#container.querySelector('.modal-title').textContent = '讨论';
        this.#container.querySelector('.modal-body').style.display = 'block';
        this.#container.querySelector('.notice-container').style.display = 'none';
        const atUserId = resId ? resId : pid;
        let { sign, resId: resourceId } = linkOption;
        if (sign === 0) {
            resourceId = "c22a36b5-fe3d-165f-bfaa-b3e5b34199df"
        } else if (sign === 1) {
            resourceId = "7aac8f4c-60de-42a1-ac2a-430d2ae362f3"
        }
        this.LoadUserData(atUserId, resourceId);
        this.#onLineUser = await this.#onlineUser();
        this.#options.outsideParentId = pid;
        this.#options.atUersId = resId;
        this.#discussData = await this.#GetDiscussData();
        const listDom = this.#container.querySelector('.message-list');
        this.#LoadNextData(null, listDom, 1);
        this.#Cancel();
        this.#linkOption = linkOption;
    }

    async LoadMessage() {
        this.#container.querySelector('.modal-title').textContent = '消息';
        this.#container.querySelector('.modal-body').style.display = 'none';

        const noticeContainer = this.#container.querySelector('.notice-container');
        noticeContainer.style.display = 'block';

        this.#msgList = await userMsgClient.GetNotifys();

        if (!this.#msgList || this.#msgList.length === 0) {
            // 无消息时的展示
            noticeContainer.innerHTML = `
                    <div class="notice-empty">
                        <div class="notice-empty-icon">
                            <svg t="1741684666545" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="9022" width="64" height="64">
                                <path d="M28.009026 512C28.009026 244.696615 244.696615 28.009026 512 28.009026S995.990974 244.696615 995.990974 512 779.303385 995.997538 512 995.997538 28.009026 779.303385 28.009026 512z" fill="#EDEEF5" p-id="9023"></path>
                                <path d="M512.052513 971.487179a456.323282 456.323282 0 0 0 392.940308-226.579692v-0.643282c-23.105641-35.820308-181.956923-90.059487-244.171488-90.059487-123.588923 220.054974-290.395897 37.874872-287.382974 2.054564-86.38359-6.038974-190.339282 57.45559-248.123077 98.724103A455.811282 455.811282 0 0 0 512.052513 971.487179z" fill="#586ABA" p-id="9024"></path>
                                <path d="M372.59159 670.470564c19.410051 50.267897 173.981538 192.085333 290.724102-11.986051h2.907898c-21.943795-20.808205-38.872615-55.414154-32.361026-118.272-58.637128 91.753026-170.253128 97.188103-227.61682 2.389333 4.174769 27.700513 2.133333 71.220513-33.654154 127.789949v0.078769z" fill="#EDE7E6" p-id="9025"></path>
                            </svg>
                        </div>
                        <div class="notice-empty-text">暂无消息通知</div>
                    </div>`;
            return;
        }

        let html = this.#msgList.map(msg => {
            const { CallUserId, CreateTime, CreateUserId, CreateUserName, Url, key } = msg;
            return `    <div class="notice-list">
                    <div class="notice-left">
                        <div class="notice-user-svg">
                            <svg t="1741684666545" class="icon" viewBox="0 0 1024 1024" version="1.1"
                                xmlns="http://www.w3.org/2000/svg" p-id="9022" width="28" height="28">
                                <path
                                    d="M28.009026 512C28.009026 244.696615 244.696615 28.009026 512 28.009026S995.990974 244.696615 995.990974 512 779.303385 995.997538 512 995.997538 28.009026 779.303385 28.009026 512z"
                                    fill="#EDEEF5" p-id="9023"></path>
                                <path
                                    d="M512.052513 971.487179a456.323282 456.323282 0 0 0 392.940308-226.579692v-0.643282c-23.105641-35.820308-181.956923-90.059487-244.171488-90.059487-123.588923 220.054974-290.395897 37.874872-287.382974 2.054564-86.38359-6.038974-190.339282 57.45559-248.123077 98.724103A455.811282 455.811282 0 0 0 512.052513 971.487179z"
                                    fill="#586ABA" p-id="9024"></path>
                                <path
                                    d="M372.59159 670.470564c19.410051 50.267897 173.981538 192.085333 290.724102-11.986051h2.907898c-21.943795-20.808205-38.872615-55.414154-32.361026-118.272-58.637128 91.753026-170.253128 97.188103-227.61682 2.389333 4.174769 27.700513 2.133333 71.220513-33.654154 127.789949v0.078769z"
                                    fill="#EDE7E6" p-id="9025"></path>
                                <path
                                    d="M402.917744 549.021538c5.185641 18.379487 139.185231 143.537231 260.621128 112.843488-35.544615-43.756308-22.954667-112.114872-20.729436-152.746667 12.570256-27.661128-236.196103 15.327179-239.891692 39.896615z"
                                    fill="#E3DCDB" p-id="9026"></path>
                                <path
                                    d="M669.144615 403.213128a296.776205 296.776205 0 0 1-20.217436 106.601026c67.288615-19.193436 83.147487-170.469744 20.217436-106.601026zM371.436308 403.213128a296.736821 296.736821 0 0 0 20.217436 106.601026c-67.268923-19.186872-83.154051-170.450051-20.217436-106.601026z"
                                    fill="#EFE7E6" p-id="9027"></path>
                                <path
                                    d="M637.256205 305.158564c-132.332308 29.682872-186.866872-30.713436-213.884718-49.132308-43.244308 34.553436-32.439795 114.379487-46.329436 128.971488a92.645744 92.645744 0 0 1-6.564102-9.412923c-12.091077 329.366974 304.233026 307.049026 301.312 17.460512-28.507897-43.782564-23.394462-44.767179-34.533744-87.893333z"
                                    fill="#F7EDEB" p-id="9028"></path>
                                <path
                                    d="M423.246769 261.316923c27.017846 18.379487 81.591795 78.815179 213.884718 49.132308 11.316513 44.018872 5.658256 44.018872 36.279795 90.578051 22.38359 7.68 87.263179-212.637538-102.708513-242.609231C348.310974 123.864615 313.796923 329.859282 370.937436 400.475897c13.915897-14.539487 9.058462-104.618667 52.309333-139.158974z"
                                    fill="#586ABA" p-id="9029"></path>
                            </svg>
                        </div>
                        <div class="notice-info">
                            <div class="notice-info-detail">${CreateUserName} 在评论中提到了我</div>
                            <div class="notice-info-time">${this.#TimeFormat(CreateTime)}</div>
                        </div>
                    </div>
                    <div class="notice-right"><button class="zl-btn notice-btn" data-id="${key}">查看</button></div>
                </div>`;
        }).join('');
        noticeContainer.innerHTML = html;
    }

    #LoadNextData(pid, listDom, leven) {
        const options = this.#options;
        let parentData = []

        if (leven >= 3) {
            parentData = this.#GetRecursiveData(pid);
        }
        else {
            parentData = this.#discussData.filter(m => m[options.readParentDataNodeId] == pid);
        }
        if (parentData.length == 0 && listDom.classList.contains("message-list-ul")) {
            listDom.remove();
            return;
        }
        parentData = parentData.sort((a, b) => new Date(a[this.#options.创建时间]) - new Date(b[this.#options.创建时间]));
        let html = parentData.map(item => {
            const 创建人ID = item[options.创建人_Id];
            const isMe = 创建人ID == HrsSecurity.User().staff_id;
            const isOnline = this.#onLineUser[创建人ID] === true ? " user-state-online" : "";
            return `<div class="message-list-li" data-id="${item.resource_detail_id}">
                            <div class="message-list-row">
                                <div class="message-list-left">
                                    ${this.#names.includes(item[options.创建人_Name]) ? `<span class="discuss_user message-list-header-female${isOnline} data-userid="${创建人ID}"">
                                        <svg t="1741685042953" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="15711" width="28" height="28"><path d="M552.018565 724.039942a29.563225 29.563225 0 0 0 8.244178-4.205902 241.626025 241.626025 0 0 1-46.722086 4.86117c12.770094 0 25.494471-0.12191 38.477908-0.655268z m-67.9497 0c7.787014 0.320014 15.43688 0.487641 23.086745 0.594313a241.199339 241.199339 0 0 1-26.393559-1.935325 9.006116 9.006116 0 0 0 3.306814 1.341012z m0 0" fill="#F8F7F8" p-id="15712"></path><path d="M511.666287 0a511.413307 511.413307 0 0 0-291.868268 931.363483 279.235323 279.235323 0 0 1 179.299433-188.625563c-22.858163-35.171094-31.11758-55.057696-30.081342-64.825751a242.18986 242.18986 0 0 1-51.476584-51.537539c-250.830245-28.633659-36.207331-532.625683 194.248672-411.44694a153.012545 153.012545 0 0 1 148.71521 0.7467c18.576067-21.334286 41.921872-37.335 47.712606-21.517151l17.341727 47.240204 16.381684 44.862956 1.98104 2.544875 48.306919 8.990878 49.434588 9.143265c25.342084 4.754498-16.244535 62.768516-43.963868 78.494933 41.632335 110.115392 26.667857 229.587392-92.118398 241.336488a242.144143 242.144143 0 0 1-42.577139 44.512463c9.310892 4.769737 4.571633 25.342084-28.420316 75.401462a278.320996 278.320996 0 0 1 169.013259 184.693959A511.38283 511.38283 0 0 0 511.696765 0.060955z m0 0" fill="#F8F7F8" p-id="15713"></path><path d="M480.746812 722.69893a241.214578 241.214578 0 0 0 26.393559 1.935325h6.400286a241.306011 241.306011 0 0 0 46.722086-4.86117c22.995312-13.928241 85.824784-57.25208 102.709347-48.626933a242.113666 242.113666 0 0 0 42.577139-44.512463 208.71027 208.71027 0 0 1-17.067429 0.944804 266.541423 266.541423 0 0 0 41.998065-193.959135l-216.390612 1.066714h-2.590592l-215.537241-1.051475a266.495707 266.495707 0 0 0 41.998065 193.959135 201.959492 201.959492 0 0 1-20.450437-1.203863 242.18986 242.18986 0 0 0 51.476584 51.537538c3.200143-29.868 92.651755 34.561543 111.730702 44.771523z m0 0" fill="#FCE9EA" p-id="15714"></path><path d="M634.506057 746.623808l-0.670506 1.005759-115.814694-0.12191-115.814694 0.12191-3.200143-4.891647a279.220084 279.220084 0 0 0-179.299433 188.625563 511.702844 511.702844 0 0 0 583.782252 0A278.320996 278.320996 0 0 0 634.506057 746.623808z m0 0" fill="#f6b4d5" p-id="15715" data-spm-anchor-id="a313x.search_index.0.i23.22c53a81Sv8vFJ" class="selected"></path><path d="M518.036096 747.507657l115.814694 0.12191 0.670506-1.005759c33.052904-50.059378 37.731208-70.646963 28.420316-75.401462-16.899802-8.625147-79.714035 34.683453-102.709347 48.626933a29.593702 29.593702 0 0 1-8.244178 4.205902q-22.431478 0.914327-44.862955 0.594312-11.550992-0.137149-23.086745-0.594312a9.036594 9.036594 0 0 1-3.306814-1.341012c-19.078947-10.20998-108.530559-74.67-111.730702-44.786762-1.036237 9.768055 7.162225 29.654657 30.081343 64.825752l3.200143 4.891647z m0 0" fill="#FEFEFE" p-id="15716"></path><path d="M296.007136 433.695552l215.537241 1.051475h2.590592l216.390613-1.066714a266.556662 266.556662 0 0 1-41.998066 193.959135q8.533714-0.106671 17.05219-0.944804c118.771017-11.749096 133.750733-131.236335 92.118398-241.336488-9.448041 5.364049-17.29601 5.836451-20.328526-2.407727l-17.235055-47.240204-17.341727-47.240204-49.434588-9.143265-49.327916-9.143266c-17.524592-3.276337-3.200143-31.86428 16.473116-54.463383a153.012545 153.012545 0 0 0-148.71521-0.7467c-230.456003-121.209221-445.078917 382.798042-194.248672 411.446939a203.468131 203.468131 0 0 0 20.465675 1.264819 266.526184 266.526184 0 0 1-41.998065-193.959136z m446.78566-145.103621l1.127669 0.198104-1.98104-2.544875z m0 0" fill="#A1A1A1" p-id="15717"></path><path d="M742.731841 288.576692l17.341726 47.240205 17.235056 47.240204c3.047755 8.244178 10.880486 7.771776 20.328526 2.407726 27.734571-15.741655 69.32119-73.755674 43.963868-78.494933l-49.434588-9.143265-48.306919-8.990877z m-98.747266-18.40844l49.312678 9.143265 49.434588 9.143265-0.853372-2.331532-16.381683-44.862956-17.341727-47.240204c-5.790735-15.817849-29.136539 0.182865-47.712606 21.517151-19.673259 22.599104-33.997708 51.187047-16.473116 54.463384z m0 0" fill="#f6b4d5" p-id="15718" data-spm-anchor-id="a313x.search_index.0.i27.22c53a81Sv8vFJ" class="selected"></path></svg>
                                    </span>` : `<span class="discuss_user message-list-header-male${isOnline}" data-userid="${创建人ID}">
                                        <svg t="1741684666545" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="9022" width="28" height="28"><path d="M28.009026 512C28.009026 244.696615 244.696615 28.009026 512 28.009026S995.990974 244.696615 995.990974 512 779.303385 995.997538 512 995.997538 28.009026 779.303385 28.009026 512z" fill="#EDEEF5" p-id="9023"></path><path d="M512.052513 971.487179a456.323282 456.323282 0 0 0 392.940308-226.579692v-0.643282c-23.105641-35.820308-181.956923-90.059487-244.171488-90.059487-123.588923 220.054974-290.395897 37.874872-287.382974 2.054564-86.38359-6.038974-190.339282 57.45559-248.123077 98.724103A455.811282 455.811282 0 0 0 512.052513 971.487179z" fill="#586ABA" p-id="9024"></path><path d="M372.59159 670.470564c19.410051 50.267897 173.981538 192.085333 290.724102-11.986051h2.907898c-21.943795-20.808205-38.872615-55.414154-32.361026-118.272-58.637128 91.753026-170.253128 97.188103-227.61682 2.389333 4.174769 27.700513 2.133333 71.220513-33.654154 127.789949v0.078769z" fill="#EDE7E6" p-id="9025"></path><path d="M402.917744 549.021538c5.185641 18.379487 139.185231 143.537231 260.621128 112.843488-35.544615-43.756308-22.954667-112.114872-20.729436-152.746667 12.570256-27.661128-236.196103 15.327179-239.891692 39.896615z" fill="#E3DCDB" p-id="9026"></path><path d="M669.144615 403.213128a296.776205 296.776205 0 0 1-20.217436 106.601026c67.288615-19.193436 83.147487-170.469744 20.217436-106.601026zM371.436308 403.213128a296.736821 296.736821 0 0 0 20.217436 106.601026c-67.268923-19.186872-83.154051-170.450051-20.217436-106.601026z" fill="#EFE7E6" p-id="9027"></path><path d="M637.256205 305.158564c-132.332308 29.682872-186.866872-30.713436-213.884718-49.132308-43.244308 34.553436-32.439795 114.379487-46.329436 128.971488a92.645744 92.645744 0 0 1-6.564102-9.412923c-12.091077 329.366974 304.233026 307.049026 301.312 17.460512-28.507897-43.782564-23.394462-44.767179-34.533744-87.893333z" fill="#F7EDEB" p-id="9028"></path><path d="M423.246769 261.316923c27.017846 18.379487 81.591795 78.815179 213.884718 49.132308 11.316513 44.018872 5.658256 44.018872 36.279795 90.578051 22.38359 7.68 87.263179-212.637538-102.708513-242.609231C348.310974 123.864615 313.796923 329.859282 370.937436 400.475897c13.915897-14.539487 9.058462-104.618667 52.309333-139.158974z" fill="#586ABA" p-id="9029"></path></svg>
                                    </span>`} 
                                </div>
                                <div class="message-list-right">
                                    <div class="message-list-header">
                                        <span class="message-list-header-value">${item[options.创建人_Name]}</span>
  
                                        <!-- <span class="message-list-header-status">已批注</span> -->
                                        <span class="message-list-fotter-titme">${this.#TimeFormat(item[options.创建时间])}</span>
                                    </div>
                                    <div class="message-list-body">
                                      <!--   <span class="message-list-body-user">@${item[options.创建人_Name]}</span>-->
                                        <p class="message-list-body-value" data-id="${item.resource_detail_id}"></p>
                                    </div>
                                    <div class="message-list-tools">
                                      <span class="once-rpaly" data-id="${item.resource_detail_id}">回复</span>
                                      ${isMe ? `<span class="once-eidt-rpaly" data-id="${item.resource_detail_id}">编辑</span>` : ``}
                                      ${isMe ? ` <span class="once-delet-rpaly" data-id="${item.resource_detail_id}">删除</span>` : ``}
                                  </div>
                                    <div class="message-list-ul"></div>
                                </div>
                            </div>
                        </div>`;
        }).join('');

        listDom.innerHTML = html;
        const valueDoms = listDom.querySelectorAll('.message-list-body-value');
        for (let i = 0; i < valueDoms.length; i++) {
            const dom = valueDoms[i];
            const id = dom.dataset.id;
            const itemData = this.#discussData.find(m => m.resource_detail_id == id);
            const text = itemData[this.#options.消息主体] ?? "";

            // 解析并高亮@用户
            const highlightedText = this.#highlightMentions(text);
            dom.innerHTML = highlightedText; // 使用innerHTML因为我们需要渲染HTML标签
        }
        if (leven >= 3) {
            return;
        }
        leven++;
        const doms = listDom.querySelectorAll('.message-list-li');
        for (let i = 0; i < doms.length; i++) {
            const dom = doms[i];
            const id = dom.dataset.id;
            this.#LoadNextData(id, dom.querySelector('.message-list-ul'), leven);
        }
    }

    #GetRecursiveData(pid) {
        const options = this.#options;
        let ret = [];
        let data = this.#discussData.filter(m => m[options.writeParentDataNodeId] == pid);
        data.forEach(item => {
            ret.push(item);
            ret.push(...this.#GetRecursiveData(item.resource_detail_id));
        })
        return ret;
    }

    ShowPanle() {
        this.#currShow = true;
        this.#container.classList.add('zl-discuss-show');
    }

    HidePanle() {
        this.#currShow = false;
        this.#container.classList.remove('zl-discuss-show');
    }

    EmergencyMessage(msgId) {
        if (!msgId) return;

        // 找到对应消息的DOM元素
        const messageElement = this.#container.querySelector(`.message-list-li[data-id="${msgId}"]`);
        if (!messageElement) return;

        messageElement.classList.add('emergency-li');
    }

    RollingMessage(msgId,) {
        return new Promise((resolve, reject) => {
            if (!msgId) return;

            // 找到对应消息的DOM元素
            const messageElement = this.#container.querySelector(`.message-list-li[data-id="${msgId}"]`);
            if (!messageElement) return;

            // 展开消息面板（如果未展开）
            if (!this.#currShow) {
                this.ShowPanle();
            }

            // 滚动到消息位置
            const messageList = this.#container.querySelector('.message-list');
            const elementTop = messageElement.offsetTop;
            messageList.scrollTo({
                top: elementTop - 100, // 留出一些顶部空间
                behavior: 'smooth'
            });

            // 添加高亮动画效果
            messageElement.classList.add('message-highlight');
            // 动画结束后移除高亮效果
            setTimeout(() => {
                messageElement.classList.remove('message-highlight');
                resolve();
            }, 2000);
        });
    }

    async UserStatusChange() {
        if (this.#currShow === false) return; 
        this.#onLineUser = await this.#onlineUser();
        let userEles = this.#container.querySelectorAll('.discuss_user');
        for (let i = 0; i < userEles.length; i++) {
            const userEle = userEles[i];
            const userId = userEle.dataset.userid;
            const isOnline = this.#onLineUser[userId] ?? false;

            userEle.classList.remove("user-state-online");
            if (isOnline) {
                userEle.classList.add("user-state-online");
            }
        }
    }

    #TimeFormat(timeStr) {
        const time = new Date(timeStr);
        const now = new Date();
        const diff = (now - time) / 1000; // difference in seconds

        if (diff < 60) {
            return `${Math.floor(diff)}秒前`;
        } else if (diff < 3600) {
            return `${Math.floor(diff / 60)}分钟前`;
        } else if (diff < 86400) {
            return `${Math.floor(diff / 3600)}小时前`;
        } else if (diff < 172800) {
            return `昨天`;
        } else if (diff < 259200) {
            return `前天`;
        } else {
            const days = Math.floor(diff / 86400);
            return `${days}天前`;
        }
    }

    #GetDiscussData() {
        let retData = ResourceApi.GetResourceDetailRelByResTypeIdAndViewId({
            resTypeId: this.#options.resTypeId,
            viewId: this.#options.resViewId,
            matching: [
                {
                    "relId": this.#options.outsideParentNodeId,
                    "compare": "=",
                    "val": this.#options.outsideParentId
                }
            ],
            isSwitchDomain: this.AllowSwitchDomain
        })
        return retData;
        //let ret = hrsGet(`/api/FormalResourceDetail/GetResourceDetailByParResDetailId?parResDetailId=${this.#options.outsideParentId}&resTypeId=${this.#options.resTypeId}`, '', {
        //    udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
        //})
        //if (!ret.Success) {
        //    zlHint.ShowError("获取评论错误",new Error(ret.Msg));
        //    return;
        //}
        //const options = this.#options;
        //const data = ret.Data || [];
        //const retData = data.map(m => {
        //    let obj = {
        //        "resource_type_id": this.#options.resTypeId,
        //        "resource_view_id": this.#options.resViewId,
        //        "source": "资源类型",
        //    }

        //    obj["resource_detail_id"] = m.resource_detail_id;
        //    //obj[options.创建人_Id] = this.GetConvertId(m.creator_id);
        //    //obj[options.创建人_Name] = m.creator_name || "匿名";
        //    obj[options.创建时间] = m.create_time;
        //    obj[options.修改时间] = m.record_time;
        //    obj[options.消息主体] = m.detail_name;
        //    obj[this.#options.writeParentDataNodeId] = m.par_resource_detail_id;
        //    return obj;
        //});
        //return retData;
    }

    /**保存方法 */
    #SaveDiscuss() {
        const msgInput = this.#container.querySelector('.message-input-textarea');
        const msg = msgInput.value;
        msgInput.placeholder = "";
        if (!msg) {
            return layer.msg('请输入内容');
        }
        const nowDate = new Date().Format('yyyy-MM-dd HH:mm:ss');
        const options = this.#options;
        let obj = {
            "resource_type_id": this.#options.resTypeId,
            "resource_view_id": this.#options.resViewId,
            "source": "资源类型",
        }
        if (this.#editData) {
            obj["resource_detail_id"] = this.#editData.resource_detail_id;
            obj["save_sign"] = 1;
            obj[options.创建人_Id] = this.#editData[options.创建人_Id];
            obj[options.创建人_Name] = this.#editData[options.创建人_Name];
            obj[options.创建人_账号] = this.#editData[options.创建人_账号];
            obj[options.创建时间] = this.#editData[options.创建时间];
            obj[options.修改时间] = nowDate;
        }
        else {
            obj["resource_detail_id"] = uuid();
            obj["save_sign"] = 0;
            obj[options.创建人_Id] = HrsSecurity.User().staff_id;
            obj[options.创建人_Name] = HrsSecurity.User().staff_name;
            obj[options.创建人_账号] = HrsSecurity.User().account;
            obj[options.创建时间] = nowDate;
            obj[options.修改时间] = nowDate;
        }
        obj[options.消息主体] = msg;
        //填充回复的上级id
        if (this.#rpalyData) {
            obj[this.#options.writeParentDataNodeId] = this.#rpalyData.resource_detail_id;
        }
        //填充编辑的上级id
        else if (this.#editData) {
            obj[this.#options.writeParentDataNodeId] = this.#editData[this.#options.writeParentDataNodeId];
        }
        else {
            obj[this.#options.writeParentDataNodeId] = "";
        }
        //始终填充外面的上级id
        obj[this.#options.outsideParentNodeId] = this.#options.outsideParentId;
        let ret = hrsPost('/API/FormalResourceDetail/SaveResourceDetail', JSON.stringify(obj), '', {
            udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
        });
        if (!ret.Success) {
            zlHint.ShowError("保存评论错误", new Error(ret.Msg));
            return;
        }

        //不是编辑，回复需要检查一下是否发生消息
        if (!this.#editData) {
            this.#MsgSend(obj);
        }

        this.LoadDiscuss(this.#options.outsideParentId, this.#options.atUersId, this.#linkOption).then(() => {
            this.RollingMessage(obj.resource_detail_id);
        });
        this.#Cancel();
    }

    #MsgSend(obj) {
        const msg = obj[this.#options.消息主体];
        // 提取所有@用户
        const mentionedUsers = this.#ExtractMentionedUsers(msg);

        const getUrl = () => {
            let search = new URLSearchParams(location.search);
            search.set('msgid', obj.resource_detail_id);
            search.set('discussid', this.#options.outsideParentId);
            let url = location.pathname + "?" + search.toString();
            return url;
        }

        // 是否需要发邮件通知
        const linkSpan = this.#container.querySelector('.link-emergency');
        const isLink = linkSpan?.classList?.contains("link-select");
        if (isLink && obj[this.#options.writeParentDataNodeId]) {
            const replyData = this.#discussData.find(m => m.resource_detail_id == obj[this.#options.writeParentDataNodeId]);
            const replyUserId = replyData[this.#options.创建人_Id];
            const replyUserName = replyData[this.#options.创建人_Name];
            const replyUserStaffName = replyData[this.#options.创建人_账号];
            const url = getUrl();
            const emailBody = {
                replyWaySign: 1, // 回复方式：1-正常回复，2-@方法
                replyUrl: this.#getEmailUrl(),
                replyAccount: replyUserStaffName,
                content: msg,
            }
            userMsgClient.SendNotify(replyUserId, replyUserName, url, JSON.stringify(emailBody));
        }

        if (mentionedUsers.length > 0) {
            const url = getUrl();
            const span = this.#container.querySelector('.message-emergency');
            const isEmergency = span?.classList?.contains("emergency-select");
            let emailBody = {
                replyWaySign: 2, // 回复方式：1-正常回复，2-@方法
                replyUrl: this.#getEmailUrl(),
                content: msg
            }
            for (let user of mentionedUsers) {
                emailBody.replyAccount = user.code;
                //紧急
                if (isEmergency) {
                    userMsgClient.SendUrgentMsg(user.id, user.name, url, JSON.stringify(emailBody));
                }
                else {
                    userMsgClient.SendNotify(user.id, user.name, url, JSON.stringify(emailBody));
                }
            }
        }
    }

    #ExtractMentionedUsers(text) {
        // 匹配@开头空格结尾的内容
        const mentionRegex = /@([^@\s]+)\s/g;
        const matches = text.matchAll(mentionRegex);
        const mentionedUsers = [];

        for (const match of matches) {
            const userName = match[1];
            // 从用户列表中查找对应的用户
            const user = this.#staffList.find(staff => staff.name === userName);
            if (user) {
                mentionedUsers.push({
                    id: this.GetConvertId(user.id),
                    name: user.name,
                    code: user.code
                });
            }
        }

        return mentionedUsers;
    }

    #DeleteDiscuss(id) {
        const _this = this;
        layer.confirm(`确定要删除此条数据吗？`, {
            btn: ['确定', '取消']
        }, function (index, layero) {
            layer.close(index);
            let ret = hrsGet(`/api/FormalResourceDetail/DeleteResourceDetailAndResourceDetailRel?resourceDetailId=${id}`, '', {
                udsCode: (this.AllowSwitchDomain) ? webapi.sysSwitchUds : null,
            });
            if (!ret.Success) {
                zlHint.ShowError("删除评论错误", new Error(ret.Msg));
                return;
            }
            _this.LoadDiscuss(_this.#options.outsideParentId, _this.#options.atUersId, _this.#linkOption);
            layer.msg("删除成功");
        });

    }

    #ViewMessage(msgId) {
        const msg = this.#msgList.find(m => m.key == msgId);
        const url = JSON.parse(msg.Body).replyUrl; //msg.Url;
        userMsgClient.RemoveNotify(msg.key);//读取消息后，移除通知信息
        
        window.open(url, "_blank");
        userMsgClient.RefreshMsgCount();
    }

    GetConvertId(id) {
        let uid = this.#idMap[id];
        if (uid) return uid;
        return id;
    }

    #EditDiscuss(id) {
        const editData = this.#discussData.find(m => m.resource_detail_id == id);
        if (!editData) return zlHint.ShowError("编辑的评论不存在");
        const msg = editData[this.#options.消息主体];
        const msgInput = this.#container.querySelector('.message-input-textarea');
        msgInput.value = msg;
        this.#editData = editData;
        this.#rpalyData = null;
        this.#cancelDom.title = '取消编辑';
        this.#cancelDom.style.display = 'block';
    }

    #RpalyDiscuss(id) {
        const rpalyData = this.#discussData.find(m => m.resource_detail_id == id);
        if (!rpalyData) return zlHint.ShowError("回复的评论不存在");
        const msgInput = this.#container.querySelector('.message-input-textarea');
        msgInput.placeholder = `回复 ${rpalyData[this.#options.创建人_Name]}`;
        this.#rpalyData = rpalyData;
        this.#editData = null;
        this.#cancelDom.title = '取消回复';
        this.#cancelDom.style.display = 'block';
    }

    #Cancel() {
        const msgInput = this.#container.querySelector('.message-input-textarea');
        msgInput.value = '';
        msgInput.placeholder = '';
        this.#rpalyData = null;
        this.#editData = null;
        this.#cancelDom.style.display = 'none';
        const span = this.#container.querySelector('.message-emergency');
        span?.classList.remove("emergency-select");
        const linkSpan = this.#container.querySelector('.link-emergency');
        linkSpan.classList.remove("link-select");
    }

    /**初始化事件 */
    #InitEvent() {
        this.#cancelDom = this.#container.querySelector('.cancel');
        this.#cancelDom.onclick = () => {
            this.#Cancel();
        }

        this.#container.onclick = (e) => {
            const target = e.target;
            const classList = e.target.classList || [];
            if (classList.contains('sendBtn')) {
                this.#SaveDiscuss();
                return;
            }

            if (classList.contains('once-eidt-rpaly')) {
                const id = target.dataset.id;
                this.#EditDiscuss(id);
                return;
            }

            if (classList.contains('once-delet-rpaly')) {
                const id = target.dataset.id;
                this.#DeleteDiscuss(id);
                return;
            }

            if (classList.contains('once-rpaly')) {
                const id = target.dataset.id;
                this.#RpalyDiscuss(id);
                return;
            }

            if (classList.contains('close')) {
                this.HidePanle();
                return;
            }

            if (classList.contains('notice-btn')) {
                const id = target.dataset.id;
                this.#ViewMessage(id);
                return;
            }
            
            if (classList.contains('message-emergency')) {
                const span = e.target;
                if (span.classList.contains("emergency-select")) {
                    span.classList.remove("emergency-select")
                }
                else {
                    span.classList.add("emergency-select")
                }
                return;
            }
            if (classList.contains("link-emergency")) {
                const span = e.target;
                if (span.classList.contains("link-select")) {
                    span.classList.remove("link-select")
                }
                else {
                    span.classList.add("link-select");
                }
                return;
                
            }
        }
    }

    #InitDom({ loadEmergency }) {
        this.#container.innerHTML = `
            <div class="messageBackdrop">
                <div class="messageBackdrop-dialog">
                    <div class="messageBackdrop-content">
                        <div class="modal-header">
                            <h5 class="modal-title" id="messageModalLabel">讨论</h5>
                            <label class="message-fixed">
                            <input type="checkbox" class="message-fixed-input">
                                                      <div class="message-fixed-active">
                                                          <svg t="1770775816725" class="icon fixed-full" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="7199" width="20" height="20"><path d="M363.5909375 476.87937501l-104.5434375 104.5434375 0.4621875 50.28 208.145625 1.8346875 44.3596875 413.22 59.79562501-412.250625 206.90812499 1.7896875-0.4621875-51.9215625-103.1259375-106.3171875-49.355625-366.01218751 95.9221875 0.88031251-0.388125-46.3875-414.935625-3.684375 0.388125 46.3565625 103.87125 1.4025-47.0428125 366.26625z" p-id="7200" fill="currentColor"></path></svg>
                        <svg t="1770775879565" class="icon fixed-outline" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="8390" width="20" height="20"><path d="M393.856074 64.1926l117.439926 0.384h1.216l117.439926-0.384-10.431993 10.367993a90.431943 90.431943 0 0 0-26.239984 71.487956l20.287988 250.495843c3.007998 36.671977 18.047989 72.191955 42.431973 99.647938l34.239979 38.719976-122.239924-0.896-55.487965-0.447999h-1.024l-55.487965 0.447999-122.431923 0.768 34.175978-38.655976c24.383985-27.583983 39.487975-62.975961 42.495974-99.711938l20.287987-250.367843a90.239944 90.239944 0 0 0-26.239984-71.487956l-10.431993-10.367993zM675.711898 0.00064h-0.192L512.384 0.64064h-0.768L348.352102 0.00064H348.160102a47.35997 47.35997 0 0 0-45.567971 33.599979c-4.095997 13.951991-1.919999 30.847981 17.791989 47.55197l38.591976 38.591976a26.879983 26.879983 0 0 1 7.743995 21.119987l-20.287988 250.367843c-1.919999 23.231985-11.199993 45.119972-26.559983 62.463961L257.920159 523.584313a56.703965 56.703965 0 0 0-14.399991 35.391978 39.487975 39.487975 0 0 0 8.575994 27.263983c6.911996 8.319995 17.279989 12.927992 28.031983 12.927992h0.256l175.99989-1.216 55.167965 422.847736 0.384 3.071998 0.384-3.071998 55.167965-422.847736 175.99989 1.216h0.256a36.095977 36.095977 0 0 0 27.967983-12.927992 40.511975 40.511975 0 0 0 8.575994-27.263983 56.191965 56.191965 0 0 0-14.335991-35.391978L704.12788 453.760356a107.391933 107.391933 0 0 1-26.623983-62.463961L657.279909 140.864552a26.751983 26.751983 0 0 1 7.807995-21.119987l38.591976-38.591976c19.711988-16.63999 21.887986-33.599979 17.791989-47.55197A47.67997 47.67997 0 0 0 675.711898 0.00064z" fill="#707070" p-id="8391"></path></svg>
                                                      </div>
                            </label>
                            <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                                &times;
                            </button>
                        </div>
                        <div class="modal-body">
                            <div class="message-row">
                                <!-- <div class="message-title">今天</div> -->
                                <div class="message-list">

                                </div>
                            </div>
                            <div class="message-row">
                                <div class="message-input">
                                    <div class="mention-wrapper">
                                        <textarea class="message-input-textarea" rows="4" placeholder="在这里录入讨论内容"></textarea>
                                        <div class="mention-list" style="display: none;">
                                            <ul></ul>
                                        </div>
                                    </div>
                                    ${loadEmergency === true ? `<span class="message-emergency"><svg t="1741847354145" class="icon" viewBox="0 0 1092 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="3337" width="16" height="16"><path d="M1006.933333 921.6h-119.466666V546.133333c0-187.733333-153.6-341.333333-341.333334-341.333333s-341.333333 153.6-341.333333 341.333333v375.466667H85.333333c-10.24 0-17.066667 6.826667-17.066666 17.066667v68.266666c0 10.24 6.826667 17.066667 17.066666 17.066667h921.6c10.24 0 17.066667-6.826667 17.066667-17.066667v-68.266666c0-10.24-6.826667-17.066667-17.066667-17.066667z m-221.866666-102.4H307.2V546.133333c0-131.413333 107.52-238.933333 238.933333-238.933333s238.933333 107.52 238.933334 238.933333v273.066667zM512 0h68.266667c10.24 0 17.066667 6.826667 17.066666 17.066667v102.4c0 10.24-6.826667 17.066667-17.066666 17.066666h-68.266667c-10.24 0-17.066667-6.826667-17.066667-17.066666V17.066667c0-10.24 6.826667-17.066667 17.066667-17.066667zM244.053333 90.453333l59.733334-34.133333c8.533333-5.12 18.773333-1.706667 23.893333 6.826667l51.2 88.746666c5.12 8.533333 1.706667 18.773333-6.826667 23.893334l-59.733333 34.133333c-8.533333 5.12-18.773333 1.706667-23.893333-6.826667l-51.2-88.746666c-5.12-8.533333-1.706667-18.773333 6.826666-23.893334zM56.32 302.08l34.133333-59.733333c5.12-8.533333 15.36-10.24 23.893334-6.826667l88.746666 51.2c8.533333 5.12 10.24 15.36 6.826667 23.893333l-34.133333 59.733334c-5.12 8.533333-15.36 10.24-23.893334 6.826666l-88.746666-51.2c-8.533333-5.12-11.946667-15.36-6.826667-23.893333zM890.88 288.426667l88.746667-51.2c8.533333-5.12 18.773333-1.706667 23.893333 6.826666l34.133333 59.733334c5.12 8.533333 1.706667 18.773333-6.826666 23.893333l-88.746667 51.2c-8.533333 5.12-18.773333 1.706667-23.893333-6.826667l-34.133334-59.733333c-5.12-8.533333-1.706667-18.773333 6.826667-23.893333zM715.093333 150.186667l51.2-88.746667c5.12-8.533333 15.36-10.24 23.893334-6.826667l59.733333 34.133334c8.533333 5.12 10.24 15.36 6.826667 23.893333l-51.2 88.746667c-5.12 8.533333-15.36 10.24-23.893334 6.826666l-59.733333-34.133333c-8.533333-5.12-11.946667-15.36-6.826667-23.893333z" fill="currentColor" p-id="3338"></path><path d="M680.96 494.933333h-107.52l20.48-141.653333c0-5.12-3.413333-8.533333-6.826667-10.24h-1.706666c-1.706667 0-5.12 1.706667-6.826667 3.413333L404.48 549.546667c-3.413333 3.413333-1.706667 8.533333 1.706667 11.946666 1.706667 1.706667 3.413333 1.706667 5.12 1.706667h109.226666l-20.48 141.653333c0 5.12 3.413333 8.533333 6.826667 10.24h1.706667c1.706667 0 5.12-1.706667 6.826666-3.413333l174.08-203.093333c3.413333-3.413333 1.706667-8.533333-1.706666-11.946667-3.413333-1.706667-5.12-1.706667-6.826667-1.706667z" fill="currentColor" p-id="3339"></path></svg></span>` : ""}
                                    <span class="link-emergency" ${loadEmergency !== true ? `style="right:26px"`: ""}><svg t="1768461447122" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="5188" width="16" height="16"><path fill="currentColor" d="M970.56 267.52a85.76 85.76 0 0 0 0-10.24v-2.88l-17.92 1.6 15.68-3.84v-3.52A141.44 141.44 0 0 0 960 227.2a128 128 0 0 0-11.2-20.48 123.84 123.84 0 0 0-103.04-54.72H176.96a123.84 123.84 0 0 0-102.72 55.36 128 128 0 0 0-11.84 22.72 124.8 124.8 0 0 0-6.72 22.72l16 3.2h-16.64a81.92 81.92 0 0 0-1.6 11.84v512a124.48 124.48 0 0 0 124.16 124.16h668.8a124.48 124.48 0 0 0 124.16-124.16v-512zM883.2 304v448a64 64 0 0 1-64 64H205.12a64 64 0 0 1-64-64v-448a64 64 0 0 1 1.92-16l334.4 267.84 2.56 3.2a48.96 48.96 0 0 0 26.88 11.84h6.08a42.24 42.24 0 0 0 31.04-11.84L880.96 288a62.08 62.08 0 0 1 2.24 16zM512 472.96l-290.88-233.6h581.76z" p-id="5189"></path></svg></span>

                                    <button type="button" class="message-input-textarea-icon-cancel cancel" style="display: none;" title="取消">
                                        <svg t="1741681775356" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="3610" width="20" height="20"><path d="M923.00956367 369.5144583L766.92970039 290.19461592l87.41440899-173.27217129A32.48204589 32.48204589 0 0 0 854.62084707 71.81425742 32.68959873 32.68959873 0 0 0 809.30510615 71.08782207l-96.78888721 191.53683545-134.56353427-68.07738692c-14.42493457-7.26435527-27.98506406-10.9311249-40.2652837-10.9311249-22.24276435 0-36.73688291 11.62296826-42.99806513 22.62327803l-1.1415419 2.21389893C394.61419268 426.52235146 109.05584258 546.66095205 106.08091631 547.90626992c-12.45318047 5.50015488-21.23959131 15.25514589-24.76799209 27.43158955-5.7768917 19.95968145 5.1542332 37.80923994 7.40272412 41.19927275l3.49380879 5.25800919 521.4769374 322.95248349c18.33384903 11.27704658 33.96950947 16.77720146 47.7371918 16.77720146 13.14502383 0 21.2741833-5.05045635 25.04473067-8.19834345l1.45287069-1.27990986c188.56190918-179.60253838 249.27116484-443.64455859 255.22101827-504.5267751 5.05045635-52.23417451-10.30846641-71.19068203-20.13264229-78.00533965z m-37.32494942 72.29763193c-0.03459199 0.41510566-5.91526055 44.41634385-26.18627167 110.59116152-94.19447461-46.28432109-309.32316914-170.36642901-379.89119268-211.32355605a548.1820916 548.1820916 0 0 0 61.91998154-98.76064043c2.35226777 0.58806651 5.84607656 1.79879238 10.58520323 4.15106015 29.78385732 15.01300107 254.04488437 128.61368174 322.19145615 163.13666573l11.2078626 5.67311572c0.79562021 4.32402099 1.52205557 12.55695732 0.17296084 26.53219336z m-262.69292636 294.13720724a32.51663789 32.51663789 0 0 0 0.72643536-45.59247862 32.68959873 32.68959873 0 0 0-45.31574093-0.72643536l-100.14432714 97.54991456a28.36557773 28.36557773 0 0 0-3.11329512 3.56299365l-152.44768564-94.40202744L425.19366934 626.08457041a32.41286191 32.41286191 0 0 0 8.44048915-44.79685752 32.03234825 32.03234825 0 0 0-44.5201207-8.47508115l-115.22651308 78.97391982a31.30591201 31.30591201 0 0 0-8.61345 8.95937168l-112.9434293-69.91077217c56.93870917-26.56678536 185.48320693-94.26365859 288.91379004-204.95859696 72.78192247 42.34081377 301.81666904 174.72504199 399.47035957 221.87416727-30.64866153 82.05262295-87.17226416 198.35149307-184.20329619 294.10261524a86.68797363 86.68797363 0 0 1-12.62614131-6.60710391l-112.77046846-69.84158818 91.87679883-89.45534707z" p-id="3611" fill="currentColor"></path></svg>
                                    </button>
                                    <span class="message-input-textarea-icon sendBtn" title="发送">
                                        <svg t="1741829971022" class="icon" viewBox="0 0 1092 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="6856" width="18" height="18"><path d="M259.413333 477.866667h320.853334c20.48 0 34.133333 13.653333 34.133333 34.133333s-13.653333 34.133333-34.133333 34.133333H259.413333c0 6.826667-6.826667 13.653333-6.826666 27.306667L68.266667 955.733333l955.733333-443.733333L68.266667 68.266667l184.32 382.293333c6.826667 13.653333 6.826667 20.48 6.826666 27.306667z m791.893334 95.573333l-955.733334 443.733333c-34.133333 13.653333-75.093333 0-88.746666-34.133333-6.826667-20.48-6.826667-40.96 0-61.44l184.32-382.293333c6.826667-20.48 6.826667-40.96 0-61.44L6.826667 95.573333C-6.826667 61.44 6.826667 20.48 40.96 6.826667c13.653333-6.826667 40.96-6.826667 54.613333 0l955.733334 443.733333c34.133333 13.653333 47.786667 54.613333 34.133333 88.746667-6.826667 13.653333-20.48 27.306667-34.133333 34.133333z" fill="currentColor" p-id="6857"></path></svg>
                                    </span>
                                </div>
                            </div>
                        </div>
                        <div class="notice-container">
                        </div>
                    </div>
                </div>
            </div>
            `

        this.#InitEvent();
        this.#InitMentionEvent();
    }

    #InitMentionEvent() {
        const textarea = this.#container.querySelector('.message-input-textarea');
        const mentionList = this.#container.querySelector('.mention-list');

        textarea.addEventListener('input', (e) => {
            const text = textarea.value;
            const cursorPos = textarea.selectionStart;

            // 查找@符号位置
            const lastAtPos = text.lastIndexOf('@', cursorPos - 1);

            if (lastAtPos !== -1 && lastAtPos < cursorPos) {
                this.#mentionStartIndex = lastAtPos;
                this.#searchText = text.substring(lastAtPos + 1, cursorPos).toLowerCase();

                // 过滤并显示匹配的人员
                const matchedStaff = this.#staffList.filter(staff =>
                    staff.name.includes(this.#searchText) ||
                    staff.code.toLowerCase().includes(this.#searchText)
                );

                if (matchedStaff.length > 0) {
                    this.#showMentionList(matchedStaff);
                } else {
                    this.#hideMentionList();
                }
            } else {
                this.#hideMentionList();
            }
        });

        textarea.addEventListener('keydown', (e) => {
            if (!this.#mentionListVisible) return;

            const selectedItem = mentionList.querySelector('.selected');

            switch (e.key) {
                case 'ArrowDown':
                    e.preventDefault();
                    this.#selectNextItem(selectedItem);
                    break;
                case 'ArrowUp':
                    e.preventDefault();
                    this.#selectPrevItem(selectedItem);
                    break;
                case 'Enter':
                    e.preventDefault();
                    if (selectedItem) {
                        this.#insertMention(selectedItem.dataset.id, selectedItem.dataset.name);
                    }
                    break;
                case 'Escape':
                    this.#hideMentionList();
                    break;
            }
        });

        // 点击选择人员
        mentionList.addEventListener('click', (e) => {
            const item = e.target.closest('li');
            if (item) {
                this.#insertMention(item.dataset.id, item.dataset.name);
            }
        });
    }

    #showMentionList(staffList) {
        const mentionList = this.#container.querySelector('.mention-list');
        const ul = mentionList.querySelector('ul');

        // 统计@次数
        const mentionCounts = {};
        this.#discussData.forEach(item => {
            const userId = item[this.#options.创建人_Id];
            mentionCounts[userId] = (mentionCounts[userId] || 0) + 1;
        });
        // 根据@次数排序staffList
        const sortedStaffList = staffList.sort((a, b) => {
            const countA = mentionCounts[this.GetConvertId(a.id)] || 0;
            const countB = mentionCounts[this.GetConvertId(b.id)] || 0;
            if (countB !== countA) {
                return countB - countA; // 按@次数降序
            }
            // 如果@次数相同，按名字排序
            return a.name.localeCompare(b.name, 'zh-CN');
        });

        ul.innerHTML = sortedStaffList.map((staff, index) => {
            const mentionCount = mentionCounts[this.GetConvertId(staff.id)] || 0;
            return `
                    <li data-id="${staff.id}" data-name="${staff.name}" class="${index === 0 ? 'selected' : ''}">
                        <span class="mention-name">${staff.name}</span>
                        ${mentionCount > 0 ? `<span class="mention-count">(${mentionCount})</span>` : ''}
                    </li>
                `;
        }).join('');

        mentionList.style.display = 'block';
        this.#mentionListVisible = true;

        // 立即重置滚动条位置到顶部
        mentionList.scrollTop = 0;
    }

    #hideMentionList() {
        const mentionList = this.#container.querySelector('.mention-list');
        mentionList.style.display = 'none';
        this.#mentionListVisible = false;
        this.#mentionStartIndex = -1;
    }

    #selectNextItem(currentItem) {
        const nextItem = currentItem.nextElementSibling;
        if (nextItem) {
            currentItem.classList.remove('selected');
            nextItem.classList.add('selected');
            // 确保下一项可见
            this.#ensureItemVisible(nextItem);
        }
    }

    #selectPrevItem(currentItem) {
        const prevItem = currentItem.previousElementSibling;
        if (prevItem) {
            currentItem.classList.remove('selected');
            prevItem.classList.add('selected');
            // 确保上一项可见
            this.#ensureItemVisible(prevItem);
        }
    }

    #ensureItemVisible(item) {
        const container = this.#container.querySelector('.mention-list');
        const containerRect = container.getBoundingClientRect();
        const itemRect = item.getBoundingClientRect();

        if (itemRect.bottom > containerRect.bottom) {
            // 如果选中项在可视区域下方，向下滚动
            container.scrollTop += itemRect.bottom - containerRect.bottom;
        } else if (itemRect.top < containerRect.top) {
            // 如果选中项在可视区域上方，向上滚动
            container.scrollTop -= containerRect.top - itemRect.top;
        }
    }

    #insertMention(id, name) {
        const textarea = this.#container.querySelector('.message-input-textarea');
        const text = textarea.value;
        const newText = text.substring(0, this.#mentionStartIndex) +
            `@${name} ` +
            text.substring(textarea.selectionStart);

        textarea.value = newText;
        textarea.focus();
        const cursorPos = this.#mentionStartIndex + name.length + 2;
        textarea.setSelectionRange(cursorPos, cursorPos);

        this.#hideMentionList();
    }

    // 添加新方法用于解析和高亮@用户
    #highlightMentions(text) {
        // 匹配@开头空格结尾的内容
        const mentionRegex = /@([^@\s]+)\s/g;
        let lastIndex = 0;
        let result = '';

        // 遍历所有匹配项
        for (const match of text.matchAll(mentionRegex)) {
            const userName = match[1];
            const matchStart = match.index;
            const matchEnd = matchStart + match[0].length;

            // 添加匹配前的文本
            result += text.slice(lastIndex, matchStart);

            // 检查是否是有效的用户
            const isValidUser = this.#staffList.some(staff => staff.name === userName);
            if (isValidUser) {
                // 添加带样式的@用户
                result += `<span class="mention-user">@${userName}</span> `;
            } else {
                // 如果不是有效用户，保持原样
                result += match[0];
            }

            lastIndex = matchEnd;
        }

        // 添加剩余的文本
        result += text.slice(lastIndex);

        return result;
    }

    /**
     * 获取邮件链接地址
     * @returns
     */
    #getEmailUrl() {
        if (!this.#linkOption) return null;
        const { sign, resId, viewId, detailId } = this.#linkOption;
        const sysName = webapi.sysName;
        let url = "";
        switch (sign) {
            case 0:
                url = location.href;
                break;
            case 1:
                url = `${location.origin}/site/${sysName}/${resId}/${viewId}`;
                break;
            case 2:
                url = `${location.origin}/site/${sysName}/${resId}/${viewId}/${detailId}`;
        }
        return url;
    }

    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-discuss', zlDiscuss);
    }
}

//zlHtmlElement.zlCustomRegister(
//    "zl-discuss",
//    zlDiscuss
//);
