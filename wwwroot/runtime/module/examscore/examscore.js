//=====================================
//创 建 人：WRQ
//创建时间：2025-04-22 18:58:31
//功能说明：评分专用部件标签
//=====================================
import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsElement, ElementFactory } from "/runtime/module/elementBase.js?v=[import-ver]";
import { EventHelper } from "/runtime/utils/corehelper.js?v=[import-ver]";
import { Expression } from "/runtime/utils/expression.js?v=[import-ver]";

export class zlExamscore extends zlHrsElement {

    constructor() {
        super();
    }

    /**使用的图标集合 */
    #svgs = {
        "考试中": `<svg t="1745219821835" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2867" width="64" height="64"><path d="M512 16c-273.933 0-496 222.067-496 496s222.067 496 496 496 496-222.067 496-496-222.067-496-496-496zM783.264 394.179l-323.324 323.322c-7.566 7.566-19.834 7.566-27.4 0l-191.803-191.803c-7.566-7.564-7.566-19.832 0-27.398l60.281-60.279c7.566-7.568 19.834-7.566 27.4 0l117.823 117.819 249.345-249.343c7.566-7.566 19.832-7.566 27.4 0l60.28 60.281c7.564 7.566 7.566 19.834-0.002 27.4z" p-id="2868" fill="currentColor"></path></svg>`,
        "未开始考试": `<svg t="1745302096883" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="3792" width="64" height="64" fill="currentColor"><path d="M437.527273 297.890909c-20.945455-11.636364-48.872727-11.636364-69.818182 0-20.945455 11.636364-34.909091 34.909091-34.909091 60.509091v307.2c0 25.6 13.963636 48.872727 34.909091 60.509091 11.636364 6.981818 23.272727 9.309091 34.909091 9.309091s23.272727-2.327273 34.909091-9.309091l267.636363-153.6c20.945455-11.636364 34.909091-34.909091 34.909091-60.509091s-13.963636-48.872727-34.909091-60.509091l-267.636363-153.6z m242.036363 235.054546l-267.636363 153.6c-11.636364 6.981818-20.945455 2.327273-23.272728 0-4.654545-2.327273-11.636364-6.981818-11.636363-20.945455V358.4c0-11.636364 6.981818-18.618182 11.636363-20.945455 2.327273-2.327273 6.981818-2.327273 11.636364-2.327272 2.327273 0 6.981818 0 11.636364 2.327272l267.636363 153.6c11.636364 6.981818 11.636364 16.290909 11.636364 20.945455s0 13.963636-11.636364 20.945455z" fill="" p-id="3793"></path><path d="M923.927273 209.454545c-6.981818-9.309091-23.272727-11.636364-32.581818-4.654545-9.309091 6.981818-11.636364 23.272727-4.654546 32.581818C947.2 316.509091 977.454545 411.927273 977.454545 512c0 256-209.454545 465.454545-465.454545 465.454545S46.545455 768 46.545455 512 256 46.545455 512 46.545455c100.072727 0 195.490909 30.254545 274.618182 90.763636 9.309091 6.981818 25.6 4.654545 32.581818-4.654546s4.654545-25.6-4.654545-32.581818C726.109091 34.909091 621.381818 0 512 0 230.4 0 0 230.4 0 512s230.4 512 512 512 512-230.4 512-512c0-109.381818-34.909091-214.109091-100.072727-302.545455z" fill="" p-id="3794"></path></svg>`,
        "考试已结束": `<svg t="1745301943844" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2670" width="64" height="64"><path d="M793.889347 200.380242c27.648573 20.615681 42.196018 32.710677 63.781037 56.119312 25.313864 27.453234 43.242957 48.52047 64.502857 86.507991 44.537416 79.580127 53.527718 136.949077 53.517684 212.063821 0 64.933675-15.452562 130.459388-40.138263 187.311893-22.076044 50.841799-61.545336 104.359483-101.886297 138.933914-45.506755 39.001681-81.214423 60.462941-137.605337 81.826531-55.699867 21.102023-114.070267 28.641326-181.379458 27.791064-68.274516-0.862973-129.364283-11.040029-180.533878-31.80489-46.159002-18.731189-98.338744-46.827973-141.596418-87.541551-43.946046-41.361142-70.369064-75.958317-93.88139-127.198155-26.157437-57.004361-40.094111-129.065922-39.680686-191.781288 0-36.980719 4.033895-70.902234 12.252873-105.241856 8.532726-35.651474 20.069131-69.572989 38.13135-102.35257 18.856956-34.221214 36.754607-62.067803 58.869452-88.973149 23.248751-28.285434 39.2104-46.417894 64.295476-63.475987 18.297696-12.442861 36.879036-9.295353 47.199252-2.306612 4.403836 2.982273 8.919391 6.577992 12.933218 12.933217 9.572307 15.156208-0.334486 29.769212-6.69038 38.465836-7.148625 9.781026-23.130343 26.023643-38.738775 43.218205-38.192895 42.075603-55.133918 65.965228-74.986303 106.965794-30.772668 63.552249-37.495827 115.718611-38.131349 166.573791-0.668971 53.517684 9.995096 99.647251 27.427813 140.483919 33.916163 80.572211 94.807915 144.44289 175.270414 178.615938 41.108271 17.845472 113.812713 37.319888 181.960793 38.13135 56.193568 0.668971 125.919751-11.321666 166.574459-28.096784 45.935566-18.954626 97.223569-56.862539 127.10383-94.324918 23.013273-28.852721 52.179742-70.910931 64.413884-105.694749 14.863868-42.260239 24.806784-87.661297 24.559934-132.458943 0-54.414105-11.53373-108.417461-36.918505-156.856317-20.16747-38.483228-46.480777-74.607665-84.66899-108.048189-13.377414-11.714352-23.822728-20.067124-38.808348-31.619586-10.191774-7.857065-36.059546-25.027545-28.923632-47.326356 4.970455-15.53217 18.303717-25.294464 31.887843-27.205046 19.456354-2.736092 28.565733 2.427027 43.705885 12.041479l6.179955 4.322891zM510.755379 531.65738c-8.696624-0.668971-10.034566-0.446204-20.738102-6.689711-11.031333-6.434832-17.839451-21.183637-16.514219-35.175166V92.220334c0-18.178619 0.386665-22.815926 8.988295-31.685813 5.351768-5.519011 10.963097-11.381873 26.08987-11.539751 16.055305-0.167243 21.407073 3.846584 27.929542 9.700081 9.70677 8.711341 10.703537 17.56049 10.377078 33.525483v397.5715c-0.509756 15.273947 0.326458 22.967114-11.380535 33.502739-3.884046 3.495374-8.027653 7.693167-20.96087 8.362138l-3.791059 0.000669z m4.453341 0.573308" p-id="2671" fill="currentColor"></path></svg>`,
    }

    #examDataView = null;

    //当前考题
    #activeQuestion = null;
    //当前考题索引
    #activeQuestionIndex = 0;

    //当前试卷数据
    #examPaperData = {};

    #examPaperDataList = [];

    #examQuestions = [];

    #totalHtml = "";

    #complete = "";

    //评卷数据
    #评卷数据 = [];

    #及格分数 = 0;


    #考试状态ID = "";

    #InitStatu = false;

    #是否及格 = "";

    #考试得分 = "";

    #isHistory = false;

    #复评 = false;

    #查询时查看答案 = false;

    #参考答案 = [];
    #选项结果 = [];

    static links = {
        css: ["/runtime/module/examscore/examscore.css?v=[import-ver]"],
        js: [],
    }

    #option = {
        安排期次: "",
        报名人员: "",
        对应考卷: "",
        复考次数: "",
        及格比例: "",
        考期开始时间: "",
        考期结束时间: "",
        是否开卷: "",
        是否顺序随机: "",
        是否正确答案: "",
        选项内容: "",
        试题分数: "",
        试题类型: "",
        试题内容: "",
        答题评卷_资源: "",
        考卷形态: "",
        考试记录_资源: "",
        考试记录_资源视图: "",
        试题选项主数据_资源视图: "",
        试题主数据_资源视图: "",
        数据明细ID: "",
        考试状态: "",
        考卷试题关系资源: "",
        题目附件: "",
        试题与试题选项关系: "",
        关联考试记录: "",
        关联考题: "",
        答题内容: "",
        是否顺序随机: "",
        答案内容: "",
        初评评语: "",
        初评得分: "",
        答案类型: "",
        试题参考答案视图: "",
        复评评语: "",
        复评得分: "",
        考试得分: "",
        是否及格: "",
        答案关联试题: "",
        查询时查看答案: "",
    }

    #closeIndex;

    #及格比例;

    /**
     * 设置选项
     * @param {Object} value
     */
    set option(value) {
        this.#option = { ...this.#option, ...value };
        this.#Init();
    }

    set closeIndex(value) {
        this.#closeIndex = value;
    }

    /**
     * 获取数据
     * @returns {Array}
     */
    get data() {
        return this.component.data;
    }

    Render() {
        if (!this.isRender) {
            this.InitEvent();
            this.Container.innerHTML = `<div class="question-container"></div>`;
        }
    }

    /**初始化事件 */
    InitEvent() {
        let _this = this;

        /**
         * 点击提交事件
         * @returns
         */
        const clickSubmitEvent = () => {
            //提交答案
            let notAnswered = $(_this.Container).find(".question-answer-li:not('.question-answer-li-active')");
            if (notAnswered.length > 0) {
                layer.confirm(`
                                <div>当前考卷未评卷完成，未作答题目为：${$.map(notAnswered, (item) => $(item).text()).join("、")}</div>
                                <div style="color: var(--ErrorText);margin-top: 10px;font-weight: 600;">(评卷内容已实时保存，提交后不可修改，临时退出请【返回】)</div>
                            `, {
                    icon: 2,
                    btn: ["继续提交", "取消"],
                    yes: function (index) {
                        _this.#ChangeExamStatu();
                        layer.close(index);
                    }
                });
                return;
            }
            _this.#ChangeExamStatu();
        }

        EventHelper.Bind(this.Container, "click", (e) => {
            if (e.target.classList.contains("question-answer-submit")) {
                if (!this.#InitStatu) {
                    layer.msg("当前考卷加载异常，请刷新后重试");
                    return;
                }
                clickSubmitEvent();
            }
        })

        //返回
        $(this.Container).on("click", ".close-btn", () => {
            _this.#UnBindEvent();
            layer.close(this.#closeIndex);
        })
    }

    async #Init() {
        await ElementFactory.LoadCustomElement([
            "zl-examconfig",
        ]);
        this.RenderHtml();
    }

    /**初始化基础骨架 */
    RenderBaseHtml() {
        this.Container.querySelector(".question-container").innerHTML = `
                    <div class="question-left">
                        <div class="question-answer-left-container">
                            <div class="question-answer-header">答题卡</div>
                            <div class="question-answer-body">
                    <div class="question-answer-title"></div>
                    <div class="question-answer-list">
                    </div>
                </div>
                <div class="question-answer-bottom">
                    <div class="question-answer-drage">
                    </div>
                </div>
                        </div>
                    </div>
                    <div class="question-answer-right">
                    <div class="question-answer-right-container">
                    <div class="question-answer-right-10">
                        <div class="question-answer-statistics-container">
                            <div class="question-answer-statistics-title">试卷统计</div>
                            <table class="question-answer-statistics-table">
                                <thead class="question-answer-statistics-header">
                                    <tr class="question-answer-statistics-tr">
                                        <td class="question-answer-statistics-td td-flex-grow">初/复评</td>
                                        <td class="question-answer-statistics-td">总分</td>
                                        <td class="question-answer-statistics-td">得分</td>
                                        <td class="question-answer-statistics-td">得分率</td>
                                    </tr>
                                </thead>
                                <tbody class="question-answer-statistics-body">
                                </tbody>
                            </table>
                        </div>
                        <div id="content">
                                 
                        </div>
                    </div>
                    <div class="question-answer-right-2">
                            <div class="question-answer-time">

                                <div class="question-answer-time-top">
                                    <div class="question-answer-time-label">姓名</div>
                                    <div class="question-answer-time-col" id="name"></div>
                                </div><div class="question-answer-time-top">
                                    <div class="question-answer-time-label">成绩</div>
                                    <div class="question-answer-time-col" id="total"></div>
                                </div><div class="question-answer-time-bottom">
                                    <div class="question-answer-time-label">状态</div>
                                    <div class="question-answer-time-col" id="totalStatu">
                                    </div>
                                </div>

                            </div>
                            <div class="question-answer-btn">
                            </div>
                        </div>
                </div>
                </div>`;
    }

    #通用查询(resTypeId, viewId, key, value) {
        let para = {
            "row": 0,
            "source": "资源类型",
            "matching": []
        }
        if (viewId) {
            para["viewId"] = viewId;
        }
        if (resTypeId) {
            para["resTypeId"] = resTypeId;
        }
        if (key) {
            para.matching.push({
                "relId": key,
                "compare": "=",
                "val": value
            });
        }
        let { Data: data } = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify(para), "");
        return data;
    }

    #通用查询一堆(resTypeId, viewId, matching) {
        let para = {
            "row": 0,
            "source": "资源类型",
            "isOr": true,
            "matching": matching
        }
        if (viewId) {
            para["viewId"] = viewId;
        }
        if (resTypeId) {
            para["resTypeId"] = resTypeId;
        }
        let { Data: data } = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify(para), "");
        return data;
    }

    RenderHtml() {
        let _this = this;
        let examData = this.#通用查询(this.#option.考试记录_资源, this.#option.考试记录_资源视图, "resource_detail_id", this.#option.数据明细ID);
        if (examData.length === 0) {
            this.#UnBindEvent(); // 取消绑定事件
            return;
        }
        let examDetail = examData[0];
        this.#考试状态ID = this.#option.考试状态;
        this.#查询时查看答案 = false;
        for (let key in examDetail) {
            if (key.includes(this.#option.查询时查看答案)) {
                if (examDetail[key] == "True") {
                    this.#查询时查看答案 = true;
                }
            }
        }
        // 初始化基本骨架
        this.RenderBaseHtml();
        if (this.#option.考卷形态 === "查询") {
            $(this.Container).find(".question-answer-drage").html(`<span class="question-answer-correct">正确</span>
<span class="question-answer-error">错误</span>
<div class="answer-br"></div>
<span class="question-answer-yesanswer">部分正确</span>
<span class="question-answer-noanswer">未答卷</span>`);
        } else {
            $(this.Container).find(".question-answer-drage").html(` <span class="question-answer-no">未评卷</span>
 <span class="question-answer-yes">已评卷</span>`);
        }
        this.#examPaperData = {};
        let 当前需要答题数据 = [];
        let deatailIds = [];
        let selects = [];
        this.#examPaperDataList = this.#通用查询(this.#option.答题评卷_资源, "", this.#option.关联考试记录, this.#option.数据明细ID);
        let 答卷数据 = this.#通用查询一堆("", this.#option.试题主数据_资源视图, $.map(this.#examPaperDataList, item => {
            return { "relId": "resource_detail_id", "compare": "=", "val": item[this.#option.关联考题] };
        }));
        for (let i = 0; i < this.#examPaperDataList.length; i++) {
            let item = this.#examPaperDataList[i];
            this.#examPaperData[item[this.#option.关联考题]] = item[this.#option.答题内容];
            let 考题 = 答卷数据.find(qu => {
                return qu.resource_detail_id == item[this.#option.关联考题]
            });
            if (考题) {
                当前需要答题数据.push(考题);
                deatailIds.push(考题.resource_detail_id);
                if (["单选题", "多选题", "判断题"].includes(考题[this.#option.试题类型])) {
                    selects.push(考题.resource_detail_id);
                }
            }
        }
        //获取参考答案
        let 试题参考答案视图 = this.#option.试题参考答案视图;
        this.#参考答案 = this.#通用查询一堆("", 试题参考答案视图, $.map(deatailIds, item => {
            return { "relId": this.#option.答案关联试题, "compare": "=", "val": item };
        }));
        //获取选项答案
        this.#选项结果 = this.#通用查询一堆("", this.#option.试题选项主数据_资源视图, $.map(deatailIds, item => {
            return { "relId": this.#option.试题与试题选项关系, "compare": "=", "val": item };
        }));

        if (!Array.isArray(当前需要答题数据) || 当前需要答题数据.length == 0) {
            layer.msg("未获取到考卷数据");
            throw new Error("未获取到考卷数据");
        }
        let 及格比例 = "";
        for (let key in examDetail) {
            if (key.includes(this.#option.及格比例)) {
                if (examDetail[key]) {
                    let exp = JSON.parse(examDetail[key])[this.#option.及格比例];
                    及格比例 = exp;
                    if (及格比例.includes("%")) {
                        及格比例 = 及格比例.replace("%", "");
                        this.#及格比例 = Number(及格比例);
                    }
                }
            }
        }
        if (examDetail[this.#option.复考次数] != null && examDetail[this.#option.复考次数] > 0) {
            this.#isHistory = true;
        }
        let 初评评语 = this.#option.初评评语;
        let 初评得分 = this.#option.初评得分;
        let 复评得分 = this.#option.复评得分;
        let 复评评语 = this.#option.复评评语;
        //加载考卷
        let columns = 当前需要答题数据;
        //识别考题数量
        let showColumns = columns;
        let 单选 = showColumns.filter(item => item[this.#option.试题类型] === "单选题");
        单选 = this.#sortByProperty(单选, this.#option.试题内容, true);
        let 多选 = showColumns.filter(item => item[this.#option.试题类型] === "多选题");
        多选 = this.#sortByProperty(多选, this.#option.试题内容, true);
        let 问答 = showColumns.filter(item => item[this.#option.试题类型] === "问答题");
        问答 = this.#sortByProperty(问答, this.#option.试题内容, true);
        showColumns = [...单选, ...多选, ...问答];
        this.#examQuestions = showColumns;
        //加载考题列表
        let listContent = this.Container.querySelector(".question-answer-list");
        listContent.innerHTML = "";

        this.#评卷数据 = this.#examPaperDataList;

        let 初评得分总计 = 0;
        let 复评得分总计 = 0;
        let totalScore = 0;
        for (let i = 0; i < showColumns.length; i++) {
            let col = showColumns[i];
            let 默认分数 = col[this.#option.试题分数];
            totalScore += 默认分数;
            let li = document.createElement("div");
            li.className = "question-answer-li";
            li.innerHTML = i + 1;
            li.setAttribute("data-id", col.resource_detail_id);
            listContent.appendChild(li);

            let ele = this.#LoadQuestion(col, i, 默认分数, li);
            //点击加载考题内容
            li.addEventListener("click", () => {
                //定位
                let content = $(`.question-answer-right-title[data-id='${col.resource_detail_id}']`);
                if (content.length > 0) {
                    content[0].scrollIntoView({
                        behavior: 'smooth'
                    });
                }
            });
            //加载评卷
            let 当前考题评卷数据 = this.#examPaperDataList.find(item => item[this.#option.关联考题] == col.resource_detail_id);
            let 初评评语数据 = 当前考题评卷数据[初评评语];
            let 初评得分数据 = 当前考题评卷数据[初评得分];
            let 复评得分数据 = 当前考题评卷数据[复评得分];
            let 复评评语数据 = 当前考题评卷数据[复评评语];
            switch (this.#option.考卷形态) {
                case "初评": {
                    ele.find(".复评").hide();
                    初评评语数据 ? ele.find(".初评 .question-answer-score-textarea").text(初评评语数据) : "";
                    //初评改变事件
                    ele.find(".初评 .question-answer-score-textarea").change(function (e) {
                        _this.#SaveProData(当前考题评卷数据, 初评评语, e.target.value);
                    })
                    if (初评得分数据 != null) {
                        ele.find(".初评 .question-answer-score-input").val(初评得分数据);
                        ele.find(".score-text").text(初评得分数据);
                        li.classList.add("question-answer-li-active");
                    }
                    //初评得分更改事件
                    ele.find(".初评 .question-answer-score-input").change(function (e) {
                        let value = e.target.value;
                        if (value > 默认分数) {
                            layer.msg("不能大于当前题目总分！");
                            return;
                        }
                        if (value < 0) {
                            layer.msg("不能小于最低分！");
                            return;
                        }
                        ele.find(".score-text").text(value);
                        _this.#SaveProData(当前考题评卷数据, 初评得分, value);
                        //更改评卷状态
                        li.classList.add("question-answer-li-active");
                        _this.#LoadProgressBar(examDetail);
                    })
                    break;
                }
                case "复评": {
                    ele.find(".初评 .question-answer-score-textarea").attr("disabled", true);
                    ele.find(".初评 .question-answer-score-input").attr("disabled", true);
                    初评评语数据 ? ele.find(".初评 .question-answer-score-textarea").text(初评评语数据) : "";
                    ele.find(".初评 .question-answer-score-input").val(初评得分数据);
                    初评得分总计 += Number(初评得分数据);

                    复评评语数据 ? ele.find(".复评 .question-answer-score-textarea").text(复评评语数据) : "";
                    //复评改变事件
                    ele.find(".复评 .question-answer-score-textarea").change(function (e) {
                        _this.#SaveProData(当前考题评卷数据, 复评评语, e.target.value);
                    })
                    if (复评得分数据 != null) {
                        ele.find(".复评 .question-answer-score-input").val(复评得分数据);
                        ele.find(".score-text").text(复评得分数据);
                        li.classList.add("question-answer-li-active");
                        复评得分总计 += Number(初评得分数据);
                    }
                    //复评得分更改事件
                    ele.find(".复评 .question-answer-score-input").change(function (e) {
                        let value = e.target.value;
                        if (value > 默认分数) {
                            layer.msg("不能大于当前题目总分！");
                            return;
                        }
                        if (value < 0) {
                            layer.msg("不能小于最低分！");
                            return;
                        }
                        ele.find(".score-text").text(value);
                        _this.#SaveProData(当前考题评卷数据, 复评得分, value);
                        //更改评卷状态
                        li.classList.add("question-answer-li-active");
                        _this.#LoadProgressBar(examDetail);
                    })
                    break;
                }
                case "查询": {
                    ele.find(".初评 .question-answer-score-textarea").attr("disabled", true);
                    ele.find(".初评 .question-answer-score-input").attr("disabled", true);
                    ele.find(".复评 .question-answer-score-textarea").attr("disabled", true);
                    ele.find(".复评 .question-answer-score-input").attr("disabled", true);
                    初评评语数据 ? ele.find(".初评 .question-answer-score-textarea").text(初评评语数据) : "";
                    ele.find(".初评 .question-answer-score-input").val(初评得分数据);
                    初评得分总计 += Number(初评得分数据);
                    复评评语数据 ? ele.find(".复评 .question-answer-score-textarea").text(复评评语数据) : "";
                    if (复评得分数据 != null) {
                        ele.find(".复评 .question-answer-score-input").val(复评得分数据);
                        ele.find(".score-text").text(复评得分数据);
                        li.classList.add("question-answer-li-active");
                        复评得分总计 += Number(复评得分数据);
                    }
                    break;
                }
            }

        }
        //及格分数
        this.#及格分数 = totalScore * this.#及格比例 / 100;

        let totalHtml = `题目列表<span class="question-answer-total">(共${showColumns.length}题，${totalScore}分)</span>`;
        this.#totalHtml = totalHtml;
        this.Container.querySelector(".question-answer-title").innerHTML = totalHtml;
        //加载试题统计
        switch (this.#option.考卷形态) {
            case "初评": {
                $(".question-answer-btn").append(`<button class="zl-btn question-answer-submit">提交评卷</button>`);
                $(".question-answer-btn").append(`<button class="zl-btn close-btn">返回</button>`);
                break;
            }
            case "复评": {
                this.#复评 = true;
                $(".question-answer-statistics-body").append(`<tr class="question-answer-statistics-tr">
                        <td class="question-answer-statistics-td td-flex-grow">初评</td>
                        <td class="question-answer-statistics-td">${totalScore}</td>
                        <td class="question-answer-statistics-td">${初评得分总计}</td>
                        <td class="question-answer-statistics-td">${(初评得分总计 * 100 / totalScore).toFixed(2)}%</td>
                    </tr>`);
                $(".question-answer-btn").append(`<button class="zl-btn question-answer-submit">提交评卷</button>`);
                $(".question-answer-btn").append(`<button class="zl-btn close-btn">返回</button>`);
                break;
            }
            case "查询": {
                $(".question-answer-statistics-body").append(`<tr class="question-answer-statistics-tr">
                        <td class="question-answer-statistics-td td-flex-grow">初评</td>
                        <td class="question-answer-statistics-td">${totalScore}</td>
                        <td class="question-answer-statistics-td">${初评得分总计}</td>
                        <td class="question-answer-statistics-td">${(初评得分总计 * 100 / totalScore).toFixed(2)}%</td>
                    </tr>`);

                $(".question-answer-statistics-body").append(`<tr class="question-answer-statistics-tr">
                        <td class="question-answer-statistics-td td-flex-grow">复评</td>
                        <td class="question-answer-statistics-td">${totalScore}</td>
                        <td class="question-answer-statistics-td">${复评得分总计}</td>
                        <td class="question-answer-statistics-td">${(复评得分总计 * 100 / totalScore).toFixed(2)}%</td>
                    </tr>`);
                $(".question-answer-btn").append(`<button class="zl-btn close-btn">返回</button>`);
                break;
            }
        }
        this.#LoadProgressBar(examDetail);
        this.#InitStatu = true;
    }

    /**卸载内容 */
    Unload() {
        this.#UnBindEvent();
    }

    #UnBindEvent() {
        EventHelper.UnBind(this.Container, "click");
        EventHelper.UnBind(this.Container, "change");
    }

    #areArraysEqual(arr1, arr2) {
        if (arr1.length !== arr2.length) return false;
        const sortedArr1 = [...arr1].sort();
        const sortedArr2 = [...arr2].sort();
        return sortedArr1.every((val, index) => val === sortedArr2[index]);
    }

    #sortByProperty(arr, prop, isDesc = false) {
        const result = [...arr];
        const compare = (a, b) => {
            const valA = a[prop];
            const valB = b[prop];

            if (typeof valA === 'string' && typeof valB === 'string') {
                return valA.localeCompare(valB, 'zh-CN');
            }

            if (valA > valB) return 1;
            if (valA < valB) return -1;
            return 0;
        };
        result.sort(compare);
        if (isDesc) {
            result.reverse();
        }
        return result;
    }

    #LoadQuestion(column, index, 默认分数, li) {
        this.#activeQuestion = column;
        this.#activeQuestionIndex = index;
        let column_label_html = "";
        let 考题类型 = column[this.#option.试题类型];
        let value = this.#examPaperData[column.resource_detail_id];
        let isSelect = false;
        let 当前选择题分数 = 0;
        let 标准答案 = [];
        let 答案选项字母 = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T"];
        switch (考题类型) {
            case "单选题":
                let 单选值 = value ? value.split(",") : [];
                let 单选内容 = this.#选项结果.filter(item => {
                    return item[this.#option.试题与试题选项关系] == column.resource_detail_id;
                });
                单选内容 = this.#sortByProperty(单选内容, this.#option.选项内容, true);
                let 单选答案 = $.map(单选内容, item => {
                    if (item[this.#option.是否正确答案] == "是")
                        return item.resource_detail_id;
                });
                标准答案 = $.map(单选内容, (item, i) => {
                    if (item[this.#option.是否正确答案] == "是")
                        return 答案选项字母[i];
                });
                if (this.#areArraysEqual(单选值, 单选答案)) {
                    当前选择题分数 = 默认分数;
                }
                column_label_html = $.map(单选内容, (item) => {
                    return `<label class="question-answer-label">
                            <input type="radio" id="${item.resource_detail_id}" value="${item.resource_detail_id}" ${单选值.includes(item.resource_detail_id) ? "checked" : ""} class="Data question-answer-radio" name="${column.resource_detail_id}">
                            <label class="question-answer-select" for="${item.resource_detail_id}"></label>
                            ${item[this.#option.选项内容]}
                        </label>`;
                }).join("");
                isSelect = true;
                break;
            case "多选题":
                let 多选值 = value ? value.split(",") : [];
                let 多选内容 = this.#选项结果.filter(item => {
                    return item[this.#option.试题与试题选项关系] == column.resource_detail_id;
                });
                多选内容 = this.#sortByProperty(多选内容, this.#option.选项内容, true);
                let 多选答案 = $.map(多选内容, item => {
                    if (item[this.#option.是否正确答案] == "是")
                        return item.resource_detail_id;
                });
                标准答案 = $.map(多选内容, (item, i) => {
                    if (item[this.#option.是否正确答案] == "是")
                        return 答案选项字母[i];
                });
                if (this.#areArraysEqual(多选值, 多选答案)) {
                    当前选择题分数 = 默认分数;
                }
                column_label_html = $.map(多选内容, (item) => {
                    return `<label class="question-answer-label">
                            <input type="checkbox" id="${item.resource_detail_id}" value="${item.resource_detail_id}" ${多选值.includes(item.resource_detail_id) ? "checked" : ""} class="Data question-answer-checkbox"  name="${column.resource_detail_id}">
                            <label class="question-answer-select" for="${item.resource_detail_id}"></label>
                            ${item[this.#option.选项内容]}
                        </label>`;
                }).join("");
                isSelect = true;
                break;
            case "问答题":
                column_label_html = `<textarea class="Data question-answer-textarea" placeholder="请输入答案">${value ? value : ""}</textarea>`;
                break;
        }
        if (isSelect) {
            let 当前考题评卷数据 = this.#examPaperDataList.find(item => item[this.#option.关联考题] == column.resource_detail_id);
            switch (this.#option.考卷形态) {
                case "初评": {
                    if (当前考题评卷数据[this.#option.初评得分] == null) {
                        this.#SaveProData(当前考题评卷数据, this.#option.初评得分, 当前选择题分数);
                    }
                    break;
                }
                case "复评": {
                    if (当前考题评卷数据[this.#option.复评得分] == null) {
                        this.#SaveProData(当前考题评卷数据, this.#option.复评得分, 当前选择题分数);
                    }
                    break;
                }
                case "查询": {
                    if (当前选择题分数 == 默认分数) {
                        //正确
                        li.classList.add("question-answer-li-correct");
                    } else {
                        //错误
                        li.classList.add("question-answer-li-error");
                    }
                }
            }
        } else {
            if (this.#option.考卷形态 == "查询") {
                if (value === "" || value === null || value === undefined) {
                    //未答卷
                    li.classList.add("question-answer-li-noanswer");
                } else {
                    //客观题
                    li.classList.add("question-answer-li-yesanswer");
                }
            }
        }

        let question = column[this.#option.试题内容];
        let content = $(this.Container.querySelector("#content"));
        let fileInfo = column[this.#option.题目附件];
        if (Array.isArray(fileInfo) && fileInfo.length > 0) {
            fileInfo = fileInfo[0];
        }

        //参考答案
        let 答案内容 = this.#option.答案内容;
        let 答案类型 = this.#option.答案类型;
        let 参考答案Data = this.#参考答案.filter(item => {
            return item[this.#option.答案关联试题] == column.resource_detail_id;
        });
        let 参考答案JSON = {};
        for (var i = 0; i < 参考答案Data.length; i++) {
            let 答案 = 参考答案Data[i];
            if (!参考答案JSON[答案[答案类型]]) {
                参考答案JSON[答案[答案类型]] = [];
            }
            参考答案JSON[答案[答案类型]].push(`<div class="zl-fold-text-value">${答案[答案内容]}</div>`);
        }
        if (this.#option.考卷形态 == "查询" && !this.#查询时查看答案) {
            参考答案JSON = {};
        }
        //对参考答案进行排序 评卷标准优先
        参考答案JSON = this.#sortObjectProperties(参考答案JSON);
        let 参考答案Html = "";
        for (let key in 参考答案JSON) {
            if (参考答案JSON[key].length > 0) {
                参考答案Html += `<div class="question-answer-score-row">
                               <div class="question-answer-score-label">${key}:</div>
                               <div class="question-answer-score-col answer">
                                   <input class="zl-fold-content-check" type="checkbox" id="zlFold2_${key}_${column.resource_detail_id}" hidden="">
                                  <div class="zl-fold-content">
                                    <div class="zl-fold-text">
                                        ${参考答案JSON[key].join(`<div class="zl-fold-text-line"></div>`)}
                                    </div>
                                    <label for="zlFold2_${key}_${column.resource_detail_id}" class="zl-fold-btn"></label>
                                  </div>
                               </div>
                           </div>`;
            }
        }
        let ele = $(`<div class="question-answer-right-title" data-id="${column.resource_detail_id}">第<span class="question-answer-right-num">${index + 1}</span>题</div>
                <div class="question-answer-right-content" data-id="${column.resource_detail_id}">
                    <div class="question-answer-right-describe">${question.replaceAll("\n", "<br/>")}
                        <span class="question-answer-span">${column[this.#option.试题类型]}${column[this.#option.试题分数]}分</span>
                        ${fileInfo ?
                `<div class="question-answer-file-row">
                            <img class="question-answer-file" src="${HrsFile.CombineResPathById(webapi.udsCode, fileInfo.id, fileInfo.file_path, fileInfo.file_name)}" crossorigin="anonymous">
                        </div>` : ""}
                    </div>
                    <div class="question-answer-right-input">${column_label_html}</div>
                </div>
               <div class="question-answer-score-container">
                           ${(isSelect && this.#option.考卷形态 == "查询") ? `<div class="question-answer-score-row">
                               <div class="question-answer-score-label">标准答案:</div>
                               <div class="question-answer-score-col">
                                   <span class="score-answer">${标准答案.join(",")}</span>
                               </div>
                           </div>`: ``}
                           <div class="question-answer-score-row">
                               <div class="question-answer-score-label">最终得分:</div>
                               <div class="question-answer-score-col">
                                   <span class="score-text"></span>分
                               </div>
                           </div>
                           ${参考答案Html ? 参考答案Html : ""}
                           ${!isSelect ? `<div class="question-answer-score-row 初评">
                               <div class="question-answer-score-label-line" data-score="初评"></div>
                               <div class="question-answer-score-label">初评评语:</div>
                               <div class="question-answer-score-col">
                                   <textarea class="question-answer-score-textarea"></textarea>
                               </div>
                           </div>`: ""}
                           <div class="question-answer-score-row 初评 ${isSelect ? "zl-hide" : ""}">
                               <div class="question-answer-score-label">初评得分:</div>
                               <div class="question-answer-score-col">
                                   <input type="number" class="question-answer-score-input">共${默认分数}分
                               </div>
                           </div>
                           ${!isSelect ? `<div class="question-answer-score-row 复评">
                               <div class="question-answer-score-label-line" data-score="复评"></div>
                               <div class="question-answer-score-label">复评评语:</div>
                               <div class="question-answer-score-col">
                                   <textarea class="question-answer-score-textarea"></textarea>
                               </div>
                           </div>`: ""}
                           <div class="question-answer-score-row 复评 ${isSelect ? "zl-hide" : ""}">
                               <div class="question-answer-score-label">复评得分:</div>
                               <div class="question-answer-score-col">
                                   <input type="number" class="question-answer-score-input">共${默认分数}分
                               </div>
                           </div>
                       </div>
               </div>`);
        ele.find(".question-answer-right-input .Data").attr("disabled", true);
        content.append(ele);
        return ele;
    }

    #sortObjectProperties(obj, priorityKey = "评卷标准", sortFn = (a, b) => a.localeCompare(b)) {
        const keys = Object.keys(obj).filter(key => key !== priorityKey);
        keys.sort(sortFn);
        if (priorityKey in obj) {
            keys.unshift(priorityKey);
        }
        const sortedObj = {};
        keys.forEach(key => {
            sortedObj[key] = obj[key];
        });
        return sortedObj;
    }

    #LoadProgressBar(examDetail) {
        //加载名称
        $("#name").text(examDetail[this.#option.报名人员 + "_Name"]);
        if (this.#option.考卷形态 == "查询") {
            $("#total").text(examDetail[this.#option.考试得分]);
            if (examDetail[this.#option.是否及格] === "False") {
                $("#total").addClass("answer-red");
                $("#totalStatu").html(`<span class="answe-fail"><svg t="1747386710955" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="5852" width="16" height="16"><path d="M873.130667 151.04c-0.085333 0-0.113778-0.071111-0.156445-0.099556-201.059556-201.216-527.118222-201.244444-728.248889-0.142222-197.745778 204.586667-192.142222 530.801778 12.487111 728.519111 199.68 192.896 516.266667 192.924444 715.946667 0 201.144889-201.073778 201.102222-527.160889-0.028444-728.277333z m-141.070223 587.235556a44.586667 44.586667 0 0 1-61.724444 1.28L508.714667 578.161778 347.420444 739.555556a44.572444 44.572444 0 0 1-62.990222-62.990223l161.521778-161.379555L284.444444 353.806222a44.558222 44.558222 0 0 1 62.961778-62.976l161.308445 161.379556 161.507555-161.564445a44.572444 44.572444 0 0 1 62.990222 63.004445L571.790222 515.128889l161.607111 161.379555a44.572444 44.572444 0 0 1-1.365333 61.724445l0.028444 0.028444z" fill="#d81e06" p-id="5853"></path></svg>不及格</span>`);
            } else {
                $("#total").removeClass("answer-red");
                $("#totalStatu").html(`<span class="answe-success"><svg t="1747386551214" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2806" width="16" height="16"><path d="M512 1024A512 512 0 1 1 512 0a512 512 0 0 1 0 1024z m-49.590857-377.197714L315.977143 498.614857 219.428571 590.848c70.217143 37.814857 168.594286 106.788571 252.854858 213.723429C531.821714 692.662857 715.337143 463.725714 804.571429 443.245714c-14.409143-57.709714-22.528-166.034286 0-223.817143-183.003429 120.685714-342.162286 427.373714-342.162286 427.373715z" fill="#029B00" p-id="2807"></path></svg>及格</span>`);
            }
            return;
        }
        let scores = $(".score-text");
        let total = 0;
        for (var i = 0; i < scores.length; i++) {
            let score = scores.eq(i);
            let value = score.text();
            total += Number(value);
        }
        $("#total").text(total);
        //复考
        if (this.#isHistory) {
            //判断每一道题及格才算及格
            let allPassed = true;
            let 及格比例 = this.#及格比例;
            // 遍历每道题检查是否及格
            for (let i = 0; i < this.#examQuestions.length; i++) {
                let questionCol = this.#examQuestions[i];
                let 默认分数 = questionCol[this.#option.试题分数];
                let 及格分数 = 默认分数 * 及格比例 / 100;

                // 获取当前题目的得分
                let currentScore = Number(scores.eq(i).text()) || 0;

                if (currentScore < 及格分数) {
                    allPassed = false;
                    break;
                }
            }

            if (!allPassed) {
                $("#total").addClass("answer-red");
                $("#totalStatu").html(`<span class="answe-fail"><svg t="1747386710955" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="5852" width="16" height="16"><path d="M873.130667 151.04c-0.085333 0-0.113778-0.071111-0.156445-0.099556-201.059556-201.216-527.118222-201.244444-728.248889-0.142222-197.745778 204.586667-192.142222 530.801778 12.487111 728.519111 199.68 192.896 516.266667 192.924444 715.946667 0 201.144889-201.073778 201.102222-527.160889-0.028444-728.277333z m-141.070223 587.235556a44.586667 44.586667 0 0 1-61.724444 1.28L508.714667 578.161778 347.420444 739.555556a44.572444 44.572444 0 0 1-62.990222-62.990223l161.521778-161.379555L284.444444 353.806222a44.558222 44.558222 0 0 1 62.961778-62.976l161.308445 161.379556 161.507555-161.564445a44.572444 44.572444 0 0 1 62.990222 63.004445L571.790222 515.128889l161.607111 161.379555a44.572444 44.572444 0 0 1-1.365333 61.724445l0.028444 0.028444z" fill="#d81e06" p-id="5853"></path></svg>不及格</span>`);
            } else {
                $("#total").removeClass("answer-red");
                $("#totalStatu").html(`<span class="answe-success"><svg t="1747386551214" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2806" width="16" height="16"><path d="M512 1024A512 512 0 1 1 512 0a512 512 0 0 1 0 1024z m-49.590857-377.197714L315.977143 498.614857 219.428571 590.848c70.217143 37.814857 168.594286 106.788571 252.854858 213.723429C531.821714 692.662857 715.337143 463.725714 804.571429 443.245714c-14.409143-57.709714-22.528-166.034286 0-223.817143-183.003429 120.685714-342.162286 427.373714-342.162286 427.373715z" fill="#029B00" p-id="2807"></path></svg>及格</span>`);
            }
        } else {
            if (total < Number(this.#及格分数)) {
                $("#total").addClass("answer-red");
                $("#totalStatu").html(`<span class="answe-fail"><svg t="1747386710955" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="5852" width="16" height="16"><path d="M873.130667 151.04c-0.085333 0-0.113778-0.071111-0.156445-0.099556-201.059556-201.216-527.118222-201.244444-728.248889-0.142222-197.745778 204.586667-192.142222 530.801778 12.487111 728.519111 199.68 192.896 516.266667 192.924444 715.946667 0 201.144889-201.073778 201.102222-527.160889-0.028444-728.277333z m-141.070223 587.235556a44.586667 44.586667 0 0 1-61.724444 1.28L508.714667 578.161778 347.420444 739.555556a44.572444 44.572444 0 0 1-62.990222-62.990223l161.521778-161.379555L284.444444 353.806222a44.558222 44.558222 0 0 1 62.961778-62.976l161.308445 161.379556 161.507555-161.564445a44.572444 44.572444 0 0 1 62.990222 63.004445L571.790222 515.128889l161.607111 161.379555a44.572444 44.572444 0 0 1-1.365333 61.724445l0.028444 0.028444z" fill="#d81e06" p-id="5853"></path></svg>不及格</span>`);
            } else {
                $("#total").removeClass("answer-red");
                $("#totalStatu").html(`<span class="answe-success"><svg t="1747386551214" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2806" width="16" height="16"><path d="M512 1024A512 512 0 1 1 512 0a512 512 0 0 1 0 1024z m-49.590857-377.197714L315.977143 498.614857 219.428571 590.848c70.217143 37.814857 168.594286 106.788571 252.854858 213.723429C531.821714 692.662857 715.337143 463.725714 804.571429 443.245714c-14.409143-57.709714-22.528-166.034286 0-223.817143-183.003429 120.685714-342.162286 427.373714-342.162286 427.373715z" fill="#029B00" p-id="2807"></path></svg>及格</span>`);
            }
        }
    }

    #SaveProData(para, propId, value) {
        para.save_sign = 1;
        para[propId] = value;
        let ret = hrsPost("/api/FormalResourceDetail/SaveResourceDetail", JSON.stringify(para), "");
        if (!ret.Success) {
            layer.msg("保存失败");
            throw `保存失败！`;
        }
    }

    #ChangeExamStatu() {
        let 状态 = "已" + this.#option.考卷形态;
        let para = {
            "resource_detail_id": this.#option.数据明细ID,
            "resource_view_id": this.#option.考试记录_资源视图,
            "resource_type_id": this.#option.考试记录_资源,
            "save_sign": "1"
        }
        para[this.#考试状态ID] = 状态;

        if (状态 == "已复评") {
            let scores = $(".score-text");
            let total = 0;
            for (var i = 0; i < scores.length; i++) {
                let score = scores.eq(i);
                let value = score.text();
                total += Number(value);
            }
            if (this.#isHistory) {
                //判断每一道题及格才算及格
                let allPassed = true;
                let 及格比例 = this.#及格比例;
                // 遍历每道题检查是否及格
                for (let i = 0; i < this.#examQuestions.length; i++) {
                    let questionCol = this.#examQuestions[i];
                    let 默认分数 = questionCol[this.#option.试题分数];
                    let 及格分数 = 默认分数 * 及格比例 / 100;
                    // 获取当前题目的得分
                    let currentScore = Number(scores.eq(i).text()) || 0;
                    if (currentScore < 及格分数) {
                        allPassed = false;
                        break;
                    }
                }

                if (!allPassed) {
                    para[this.#option.是否及格] = false;
                } else {
                    para[this.#option.是否及格] = true;
                }
            } else {
                if (total < Number(this.#及格分数)) {
                    para[this.#option.是否及格] = false;
                } else {
                    para[this.#option.是否及格] = true;
                }
            }

            para[this.#option.考试得分] = total;
        }
        let ret = hrsPost("/api/FormalResourceDetail/SaveResourceDetail", JSON.stringify(para), "");
        if (!ret.Success) {
            layer.msg("评卷失败");
            throw `评卷失败！`;
        }
        this.#OtherTips(this.#svgs["考试中"], "评卷已完成");
    }

    /**
     * 其他提示
     */
    #OtherTips(svg = "", title = "") {
        this.#complete = false;
        this.#UnBindEvent();
        $(this.Container).find(".question-container").html(`<div class="question-success">
                            <div class="question-success-svg">
                            ${svg}
                            </div>
                            <div class="question-success-text">${title}</div>
                    <div class="question-success-btnground">
                        <button class="zl-btn question-success-btn close-btn">返回</button>
                    </div>
                </div>`);
    }

    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-examscore', zlExamscore);
    }
}
//用于测试
