//=====================================
//创 建 人：WRQ
//创建时间：2025-04-22 18:58:31
//功能说明：考试专用部件标签
//=====================================
import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsElement, ElementFactory } from "/runtime/module/elementBase.js?v=[import-ver]";
import { EventHelper } from "/runtime/utils/corehelper.js?v=[import-ver]";
import { Expression } from "/runtime/utils/expression.js?v=[import-ver]";

export class zlExamination extends zlHrsElement {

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
    //当前考试剩余时间
    #remainingTime = 0;

    //全部考题
    #examQuestions = [];

    //当前试卷数据
    #examPaperData = {};

    #examPaperDataList = [];

    #是否顺序随机 = false;

    #是否开卷 = false;

    #visbleChangeNum = 0; // 页面可见切换次数
    #fockChangeNum = 0; // 页面可见切换次数
    #可切换次数 = 3;
    #进入考试次数 = 0;

    #考试状态ID = "";

    static links = {
        css: ["/runtime/module/zlexamination/zlexamination.css?v=[import-ver]"],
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
        考生开始考试时间: "",
        考生结束考试时间: "",
        进入考试次数: "",
    }

    #closeIndex;

    #complete = true;

    #totalHtml = "";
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
         * 点击上一题事件
         * @returns
         */
        const clickPrevEvent = () => {
            if (_this.#activeQuestionIndex == 0) {
                return;
            }
            _this.#activeQuestionIndex--;
            _this.#LoadQuestion(_this.#examQuestions[_this.#activeQuestionIndex], _this.#activeQuestionIndex);
        }
        
        /**
         * 点击下一题事件
         * @returns
         */
        const clickNextEvent = () => {
            if (_this.#activeQuestionIndex == _this.#examQuestions.length - 1) {
                return;
            }
            _this.#activeQuestionIndex ++;
            _this.#LoadQuestion(_this.#examQuestions[_this.#activeQuestionIndex], _this.#activeQuestionIndex);
        }

        /**
         * 点击提交事件
         * @returns
         */
        const clickSubmitEvent = () => {
            //提交答案
            let notAnswered = $(_this.Container).find(".question-answer-li:not('.question-answer-li-active')");
            if (notAnswered.length > 0) {
                layer.confirm("当前考卷未作答完毕，未作答题目为：" + $.map(notAnswered, (item) => $(item).text()).join("、"), {
                    icon: 2,
                    btn: ["继续交卷", "取消"],
                    yes: function (index) {
                        _this.#ChangeExamStatu();
                        _this.#ChangeExamData(_this.#option.考生结束考试时间, HrsDate.当前日期时间);
                        _this.#OtherTips(_this.#svgs["考试中"], "交卷成功");
                        layer.close(index);
                    }
                });
                return;
            }
            layer.confirm("作答完毕，确认交卷？", {
                icon: 1,
                btn: ["交卷", "取消"],
                yes: function (index) {
                    _this.#ChangeExamStatu();
                    _this.#ChangeExamData(_this.#option.考生结束考试时间, HrsDate.当前日期时间);
                    _this.#OtherTips(_this.#svgs["考试中"], "交卷成功");
                    layer.close(index);
                }
            });
        }
        let status = true;
        let timerStatus = true;

        EventHelper.Bind(this.Container, "click", (e) => {
            status = false;
            // 点击上一题
            if (e.target.classList.contains("top")) {
                clickPrevEvent();
            } else if (e.target.classList.contains("but")) {
                clickNextEvent();
            } else if (e.target.classList.contains("but-submit")) {
                clickSubmitEvent();
            }
        })

        // 保存当前回答数据
        EventHelper.Bind(this.Container, "change", (e) => {
            if (e.target.classList.contains("Data")) {
                let dataEle = $(e.target).parents(".question-answer-right-input").find(".Data");
                let value = "";
                if (dataEle.length == 1) {
                    value = dataEle.val();
                } else {
                    let arr = [];
                    dataEle.each(function () {
                        if ($(this).prop("checked")) {
                            arr.push($(this).val());
                        }
                    })
                    value = arr.join(",");
                }
                let li = this.Container.querySelectorAll(".question-answer-li")[_this.#activeQuestionIndex];
                let question = _this.#activeQuestion;
                _this.#SaveProData(question.resource_detail_id, value);
                if (value === "" || value === null) {
                    this.#examPaperData[question.resource_detail_id] = "";
                    li.classList.remove("question-answer-li-active");
                    _this.#LoadProgressBar();
                    return;
                }
                this.#examPaperData[question.resource_detail_id] = value;
                //将试题标记完成
                li.classList.add("question-answer-li-active");
                _this.#LoadProgressBar();
            }
        })

        // 限制部件中复制粘贴
        EventHelper.Bind(this.Container, "copy", (e) => {
            e.preventDefault();
        })

        EventHelper.Bind(this.Container, "paste", (e) => {
            e.preventDefault();
        })

        //返回
        $(this.Container).on("click", ".close-btn", () => {
            layer.close(this.#closeIndex);
        })

        //全屏
        $(this.Container).on("click", ".fullScreen-btn", () => {
            _this.#toggleFullscreen();
        })

        /**键盘事件 */
        EventHelper.Bind(document, "keydown", (e) => {
            if (e.key === 'F12' || e.keyCode === 123 ||
                (e.ctrlKey && e.shiftKey && e.key === 'I') ||
                (e.metaKey && e.altKey && e.key === 'I')) {
                e.preventDefault();
                console.log("开发者工具已禁用");
                return false;
            }

            // 禁用 Tab 键
            if (e.key === 'Tab' || e.keyCode === 9) {
                e.preventDefault();
                console.log("Tab 键已禁用");
                return false;
            }
        })

        // 切换页面事件
        EventHelper.Bind(window, "visibilitychange", () => {
            if (!_this.#是否开卷) {
                if (_this.#visbleChangeNum > _this.#可切换次数) {
                    _this.#ChangeExamStatu();
                    _this.#OtherTips(_this.#svgs["考试中"], "切换次数过多，已自动交卷");
                    return;
                }
                if (document.visibilityState === 'hidden') {
                } else if (document.visibilityState === 'visible' && _this.#complete) {
                    _this.#visbleChangeNum++;
                    zlHint.ShowWaring("请勿切换当前考试页面");
                }
            }
        });

        const showFullScreenCountdown = () => {
            let _this = this;
            timerStatus = false;
            // 防止重复弹窗
            if (document.getElementById('exam-warning-overlay')) {
                return;
            }

            const 剩余次数 = _this.#可切换次数 - _this.#fockChangeNum;
            let countdown = 10;

            // 创建全屏遮罩层
            const overlay = document.createElement('div');
            overlay.id = 'exam-warning-overlay';
            overlay.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                z-index: 9999999;
                display: flex;
                justify-content: center;
                align-items: center;
                font-family: Arial, sans-serif;
                color: white;
                background-color: #0000001a;
            `;

            // 创建内容容器
            const content = document.createElement('div');
            content.style.cssText = `
                    background: var(--TileText);
                    color: var(--ErrorText);
                    padding: 80px 30px;
                    border-radius: 10px;
                    text-align: center;
                    max-width: 500px;
                    box-shadow: var(--DisabledText) 0px 0px 20px;
            `;

            // 主警告标题
            const title = document.createElement('h2');
            title.textContent = '⚠️ 警告：禁止将鼠标移出答卷界面！';
            title.style.cssText = 'margin-bottom: 20px; font-size: 24px;';

            const warningsText = document.createElement('div');
            warningsText.id = 'countdown-text';
            warningsText.textContent = `请立即移回，并点击确认，否则将自动交卷！`;
            warningsText.style.cssText = 'font-size: 20px; font-weight: bold;';

            // 倒计时显示
            const countdownText = document.createElement('div');
            countdownText.id = 'countdown-text';
            countdownText.textContent = `当前移出倒计时 ${countdown} 秒`;
            countdownText.style.cssText = 'font-size: 20px; margin-bottom: 20px; font-weight: bold;';

            // 剩余次数警告
            const warningText = document.createElement('div');
            warningText.id = 'warning-text';
            warningText.textContent = `【您将有${_this.#可切换次数}次误移出机会，目前剩余${剩余次数}次！】`;
            warningText.style.cssText = 'font-size: 20px; margin-bottom: 20px; color: #ecaa00;';

            // 继续考试按钮
            const continueButton = document.createElement('button');
            continueButton.textContent = '继续考试';
            continueButton.style.cssText = `
                background: var(--ContentAccent1);
                color: var(--TileText);
                border: none;
                padding: 12px 30px;
                font-size: 18px;
                border-radius: 4px;
                cursor: pointer;
                margin-top: 10px;
            `;

            // 组装元素
            content.appendChild(title);
            content.appendChild(warningsText);
            content.appendChild(countdownText);
            content.appendChild(warningText);
            content.appendChild(continueButton);
            overlay.appendChild(content);
            _this.Container.appendChild(overlay);

            // 倒计时逻辑
            const countdownInterval = setInterval(function () {
                countdown--;
                countdownText.textContent = `当前移出倒计时 ${countdown} 秒`;
                if (countdown <= 0) {
                    timerStatus = true;
                    clearInterval(countdownInterval);
                    $(_this.Container).find("#exam-warning-overlay").remove();
                    // 倒计时结束后可以添加额外逻辑，比如强制交卷等
                    _this.#OtherTips(_this.#svgs["考试中"], "未及时确认，已自动交卷");
                }
            }, 1000);

            continueButton.onclick = function () {
                timerStatus = true;
                clearInterval(countdownInterval);
                $(_this.Container).find("#exam-warning-overlay").remove();
            };

            // 点击遮罩层也可以关闭（可选）
            overlay.addEventListener('click', function (e) {
                if (e.target === overlay) {
                    timerStatus = true;
                    clearInterval(countdownInterval);
                    $(_this.Container).find("#exam-warning-overlay").remove();
                }
            });
        }


        // 可选：补充 blur/focus 监听
        window.addEventListener('blur', function (e) {
            if (!_this.#是否开卷 && timerStatus) {
                if (_this.#fockChangeNum >= _this.#可切换次数) {
                    _this.#ChangeExamStatu();
                    _this.#OtherTips(_this.#svgs["考试中"], "鼠标移出次数过多，已自动交卷");
                    return;
                }
                if (document.visibilityState === 'hidden' && _this.#fockChangeNum != 1) {
                } else if (document.visibilityState === 'visible' && _this.#complete) {
                    showFullScreenCountdown();
                    _this.#fockChangeNum++;
                }
            }
        });

        EventHelper.Bind(this.Container, "mouseleave", (e) => {
            if (!_this.#是否开卷 && status && timerStatus) {
                if (_this.#fockChangeNum == _this.#可切换次数) {
                    _this.#ChangeExamStatu();
                    _this.#OtherTips(_this.#svgs["考试中"], "鼠标移出次数过多，已自动交卷");
                    return;
                }
                if (document.visibilityState === 'hidden' && _this.#fockChangeNum != 1) {
                } else if (document.visibilityState === 'visible' && _this.#complete) {
                    showFullScreenCountdown();
                    _this.#fockChangeNum++;
                }
            }
            status = true;
        })

        /**禁用拖放复制方式 */
        EventHelper.Bind(this.Container, "dragover", (e) => {
            e.preventDefault();
            e.stopPropagation();
        })
        EventHelper.Bind(this.Container, "drop", (e) => {
            e.preventDefault();
            e.stopPropagation();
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
        this.Container.querySelector(".question-container").innerHTML = `  <div class="question-left">
                    <div class="question-answer-left-container">
                        <div class="question-answer-header">答题卡</div>
                        <div class="question-answer-body">
                            <div class="question-answer-title"></div>
                            <div class="question-answer-list"></div>
                        </div>
                        <div class="question-answer-bottom">
                            <div class="question-answer-drage"><span class="question-answer-no">未作答</span><span class="question-answer-yes">已作答</span></div>
                        </div>
                    </div>
                </div>
                <div class="question-answer-right">
                    <div class="question-answer-right-container">
                        <div class="question-answer-right-10 content">
                        
                        </div>
                        <div class="question-answer-right-2">
                            <div class="question-answer-time">
                                <div class="question-answer-time-top">
                                    <div class="question-answer-time-label">剩余时间</div>
                                    <div class="question-answer-time-value">00分00秒</div>
                                </div>
                                <div class="question-answer-time-bottom">
                                </div>
                            </div>
                            <div class="question-answer-btn"></div>
                        </div>
                    </div>
                </div>
                <button class="fullScreen-btn" style="display: none;" title="全屏显示"></button>
                `;
    }

    #toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen()
                .then(() => console.log("已进入全屏"))
                .catch(err => console.error("全屏错误:", err));
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen()
                    .then(() => console.log("已退出全屏"))
                    .catch(err => console.error("退出全屏错误:", err));
            }
        }
    }

    RenderHtml() {
        let _this = this;
        let examData = this.#通用查询(this.#option.考试记录_资源, this.#option.考试记录_资源视图, "resource_detail_id", this.#option.数据明细ID);
        if (examData.length === 0) {
            this.#UnBindEvent(); // 取消绑定事件
            return;
        }

        let examDetail = examData[0];
        //考试状态公共属性ID
        this.#考试状态ID = this.#option.考试状态;
        let 考试状态ID = this.#考试状态ID;
        for (let key in examDetail) {
            if (key.includes(this.#option.是否开卷)) {
                if (examDetail[key] == "True") {
                    this.#是否开卷 = true;
                }
            }
        }
        let 进入考试次数Id = this.#option.进入考试次数;
        if (!this.#是否开卷) {
            if (examDetail[进入考试次数Id] == null) {
                examDetail[进入考试次数Id] = 0;
            }
            this.#ChangeExamData(进入考试次数Id, examDetail[进入考试次数Id] + 1);
            if (examDetail[进入考试次数Id] + 1 >= this.#可切换次数) {
                this.#OtherTips(this.#svgs["考试中"], "重新进入考试次数过多，已交卷！");
                this.#ChangeExamStatu();
                return;
            }
            setTimeout(() => {
                //开启全屏
                $(".fullScreen-btn").click();
            }, 1000);
        }

        let 考试开始时间ID = this.#option.安排期次 + "_" + this.#option.考期开始时间;
        let startTime = examDetail[考试开始时间ID]; // 开始时间
        let 考试结束时间ID = this.#option.安排期次 + "_" + this.#option.考期结束时间;
        let endTime = examDetail[考试结束时间ID]; // 结束时间

        // 当开始时间大于当前时间时，显示考试未开始
        if (new Date(startTime).getTime() > new Date().getTime()) {
            this.#OtherTips(this.#svgs["未开始考试"], "当前考试未开始");
            return;
        }
        // 当结束时间小于当前时间时，显示考试已结束
        if (new Date(endTime).getTime() < new Date().getTime()) {
            this.#ChangeExamStatu();
            this.#OtherTips(this.#svgs["考试已结束"], "当前考试已结束，已自动交卷");
            return;
        }
        //判断已安排状态跟考试开始时间是否已到达
        if (examDetail[考试状态ID] == "已安排") {
            this.#ChangeExamStatu("考试中");
            examDetail[考试状态ID] = "考试中";
        }

        if (examDetail[考试状态ID] !== "考试中") {
            this.#OtherTips(this.#svgs["考试中"], `当前考卷状态：${examDetail[考试状态ID]}`);
            return;
        }
        if (!examDetail[this.#option.考生开始考试时间]) {
            this.#ChangeExamData(this.#option.考生开始考试时间, HrsDate.当前日期时间);
        }
        // 初始化基本骨架
        this.RenderBaseHtml();
        this.#examPaperData = {};
        let 当前需要答题数据 = [];
        this.#examPaperDataList = this.#通用查询(this.#option.答题评卷_资源, "", this.#option.关联考试记录, this.#option.数据明细ID);
        let 答卷数据 = this.#通用查询一堆("", this.#option.试题主数据_资源视图, $.map(this.#examPaperDataList, item => {
            return { "relId": "resource_detail_id", "compare": "=", "val": item[this.#option.关联考题] };
        }));
        for (let i = 0; i < this.#examPaperDataList.length; i++) {
            let item = this.#examPaperDataList[i];
            this.#examPaperData[item[this.#option.关联考题]] = item[this.#option.答题内容];
            let 考题 = 答卷数据.find(qu => {
                return qu.resource_detail_id == item[this.#option.关联考题]
            })
            if (考题)
                当前需要答题数据.push(考题);
        }
        if (!Array.isArray(当前需要答题数据) || 当前需要答题数据.length == 0) {
            layer.msg("未获取到考卷数据");
            throw new Error("未获取到考卷数据");
        }
        //加载考卷
        let columns = 当前需要答题数据;
        //识别考题数量
        let showColumns = columns;
        for (let key in examDetail) {
            if (key.includes(this.#option.是否顺序随机)) {
                if (examDetail[key] == "True") {
                    this.#是否顺序随机 = true;
                }
            }
        }
        let 单选 = showColumns.filter(item => item[this.#option.试题类型] === "单选题");
        单选 = this.#sortByProperty(单选, this.#option.试题内容, true);
        let 多选 = showColumns.filter(item => item[this.#option.试题类型] === "多选题");
        多选 = this.#sortByProperty(多选, this.#option.试题内容, true);
        let 问答 = showColumns.filter(item => item[this.#option.试题类型] === "问答题");
        问答 = this.#sortByProperty(问答, this.#option.试题内容, true);
        if (this.#是否顺序随机) {
            单选 = [...单选].sort(() => Math.random() - 0.5);
            多选 = [...多选].sort(() => Math.random() - 0.5);
            问答 = [...问答].sort(() => Math.random() - 0.5);
        }
        showColumns = [...单选, ...多选, ...问答];
        this.#examQuestions = showColumns;

        //加载考题列表
        let listContent = this.Container.querySelector(".question-answer-list");
        listContent.innerHTML = "";
        let totalScore = 0;
        for (let i = 0; i < showColumns.length; i++) {
            let col = showColumns[i];
            let 默认分数 = col[this.#option.试题分数];
            totalScore += 默认分数;
            let li = document.createElement("div");
            li.className = "question-answer-li";
            li.innerHTML = i + 1;
            listContent.appendChild(li);
            if (this.#examPaperData[col.resource_detail_id]) {
                li.classList.add("question-answer-li-active");
            }
            //点击加载考题内容
            li.addEventListener("click", () => {
                this.#LoadQuestion(showColumns[i], i);
            });
        }

        this.#LoadQuestion(showColumns[0], 0);
        this.#LoadProgressBar();

        //加载总分
        let totalHtml = `题目列表<span class="question-answer-total">(共${showColumns.length}题，${totalScore}分)</span>`;
        this.#totalHtml = totalHtml;
        this.Container.querySelector(".question-answer-title").innerHTML = totalHtml;

        let timerEle = this.Container.querySelector(".question-answer-time-value");
        // 启动计时器
        const stopTimer = this.#StartTimer(endTime, (ms, isend) => {
            // 直接更新显示
            timerEle.textContent = ms;
            if (isend) {
                _this.#ChangeExamStatu();
                _this.#OtherTips(_this.#svgs["考试中"], "自动交卷成功");
            }
        });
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

    /**
     * 时间差工具
     * @param {any} endTime
     * @param {any} callback
     * @returns
     */
    #StartTimer(endTime, callback) {
        // 计算初始差值（单位：秒）
        const getInitialDiff = () => {
            const start = new Date(new Date().Format("yyyy-MM-dd HH:mm:ss")).getTime();
            const end = new Date(endTime).getTime();
            return Math.floor((end - start) / 1000);
        };
        // 获取初始差值
        let remainingSeconds = getInitialDiff();
        let lastTick = performance.now();
        let rafId;
        let correction = 0;

        const formatTime = (seconds) => {
            const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
            const secs = String(seconds % 60).padStart(2, '0');
            return `${mins}分${secs}秒`;
        };

        const tick = (now) => {
            // 双重校验机制
            const elapsed = now - lastTick + correction;
            if (elapsed >= 1000) {
                correction = 1000 - (elapsed % 1000);
                remainingSeconds--;
                callback(formatTime(remainingSeconds), remainingSeconds === 0 ? true : false);
                lastTick = now + correction;
            }

            // 继续执行或停止
            if (remainingSeconds > 0) {
                rafId = requestAnimationFrame(tick);
            } else {
                cancelAnimationFrame(rafId);
            }
        };

        // 立即执行首次回调
        callback(formatTime(remainingSeconds));

        // 启动计时器
        rafId = requestAnimationFrame(tick);

        return {
            stop: () => {
                cancelAnimationFrame(rafId);
                callback('00分00秒');
            }
        };
    }

    /**卸载内容 */
    Unload() {
        this.#UnBindEvent();
    }

    #UnBindEvent() {
        EventHelper.UnBind(window, "visibilitychange");
        EventHelper.UnBind(this.Container, "click");
        EventHelper.UnBind(this.Container, "change");
        EventHelper.UnBind(this.Container, "copy");
        EventHelper.UnBind(this.Container, "paste");
        EventHelper.UnBind(document, "keydown");
        EventHelper.UnBind(this.Container, "drop");
        EventHelper.UnBind(this.Container, "dragover");
        EventHelper.UnBind(this.Container, "mouseleave");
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

    #LoadQuestion(column, index) {
        $(this.Container).find(".question-answer-btn").html("");
        this.#activeQuestion = column;
        this.#activeQuestionIndex = index;

        let column_label_html = "";
        let 考题类型 = column[this.#option.试题类型];
        let value = this.#examPaperData[column.resource_detail_id];
        switch (考题类型) {
            case "单选题":
                let 单选值 = value ? value.split(",") : [];
                let 单选内容 = this.#通用查询("", this.#option.试题选项主数据_资源视图, this.#option.试题与试题选项关系, column.resource_detail_id);
                单选内容 = this.#sortByProperty(单选内容, this.#option.选项内容, true);
                if (this.#是否顺序随机) {
                    单选内容 = [...单选内容].sort(() => Math.random() - 0.5);
                }
                column_label_html = $.map(单选内容, (item) => {
                    return `<label class="question-answer-label">
                            <input type="radio" id="${item.resource_detail_id}" value="${item.resource_detail_id}" ${单选值.includes(item.resource_detail_id) ? "checked" : ""} class="Data question-answer-radio" name="${column.resource_detail_id}">
                            <label class="question-answer-select" for="${item.resource_detail_id}"></label>
                            ${item[this.#option.选项内容]}
                        </label>`;
                }).join("");
                break;
            case "多选题":
                let 多选值 = value ? value.split(",") : [];
                let 多选内容 = this.#通用查询("", this.#option.试题选项主数据_资源视图, this.#option.试题与试题选项关系, column.resource_detail_id);
                多选内容 = this.#sortByProperty(多选内容, this.#option.选项内容, true);
                if (this.#是否顺序随机) {
                    多选内容 = [...多选内容].sort(() => Math.random() - 0.5);
                }
                column_label_html = $.map(多选内容, (item) => {
                    return `<label class="question-answer-label">
                            <input type="checkbox" id="${item.resource_detail_id}" value="${item.resource_detail_id}" ${多选值.includes(item.resource_detail_id) ? "checked" : ""} class="Data question-answer-checkbox"  name="${column.resource_detail_id}">
                            <label class="question-answer-select" for="${item.resource_detail_id}"></label>
                            ${item[this.#option.选项内容]}
                        </label>`;
                }).join("");
                break;
            case "问答题":
                column_label_html = `<textarea class="Data question-answer-textarea" placeholder="请输入答案">${value ? value : ""}</textarea>`;
                break;
        }
        let question = column[this.#option.试题内容];
        let content = $(this.Container.querySelector(".content"));
        let fileInfo = column[this.#option.题目附件];
        if (Array.isArray(fileInfo) && fileInfo.length > 0) {
            fileInfo = fileInfo[0];
        }
        content.html(`<div class="question-answer-right-title">第<span class="question-answer-right-num">${index + 1}</span>题</div>
            <div class="question-answer-right-content" data-id="${column.resource_detail_id}">
                <div class="question-answer-right-describe">${question.replaceAll("\n", "<br/>")}
                    <span class="question-answer-span">${column[this.#option.试题类型]}${column[this.#option.试题分数]}分</span>
                    ${fileInfo ?
                `<div class="question-answer-file-row">
                        <img class="question-answer-file" src="${HrsFile.CombineResPathById(webapi.udsCode, fileInfo.id, fileInfo.file_path, fileInfo.file_name)}" crossorigin="anonymous">
                    </div>` : ""}
                </div>
                <div class="question-answer-right-input">${column_label_html}</div>
            </div>`);
        if (content.find("img").length > 0) {
            content.find("img")[0].addEventListener("dblclick", (event) => {
                const imgSrc = event.target.src;

                // 打开弹窗
                const layerIndex = layer.open({
                    type: 1,
                    title: false,
                    closeBtn: 0,
                    shade: [0.8, '#000'],
                    shadeClose: true,
                    area: ['90%', '90%'], // 弹窗尺寸
                    content: `
            <div style="width: 100%; height: 100%; overflow: auto;">
                <img src="${imgSrc}" style="width: 100%; height: 100%; object-fit: contain;" tabindex="0"> 
            </div>
            <svg style="position: absolute; right: 10px; top: 10px; cursor: pointer;" t="1742018540482" class="icon close" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="18457" xmlns:xlink="http://www.w3.org/1999/xlink" width="32" height="32">
                    <path d="M512 883.2A371.2 371.2 0 1 0 140.8 512 371.2 371.2 0 0 0 512 883.2z m0 64a435.2 435.2 0 1 1 435.2-435.2 435.2 435.2 0 0 1-435.2 435.2z" fill="#5A5A68" p-id="18458"></path>
                    <path d="M557.056 512l122.368 122.368a31.744 31.744 0 1 1-45.056 45.056L512 557.056l-122.368 122.368a31.744 31.744 0 1 1-45.056-45.056L466.944 512 344.576 389.632a31.744 31.744 0 1 1 45.056-45.056L512 466.944l122.368-122.368a31.744 31.744 0 1 1 45.056 45.056z" fill="currentColor" p-id="18459"></path>
                </svg>
                <button class="btn" style="position: absolute;top: 7px;right: 56px;color: var(--BodyText);">查看原图</button>
        `,
                    success: function (layero, index) {
                        // 为 SVG 元素添加点击事件，关闭弹窗
                        const svgElement = layero.find(".close")[0];
                        svgElement.addEventListener("click", () => {
                            layer.close(index);
                        });
                        const imgElement = layero.find("img")[0];
                        const btnElement = layero.find("button")[0];
                        btnElement.addEventListener("click", () => {
                            if (imgElement.classList.contains("original")) {
                                // 如果已经是原图，进行缩放
                                imgElement.style.width = "100%";
                                imgElement.style.height = "100%";
                                imgElement.style.maxWidth = "";
                                imgElement.style.maxHeight = "";
                                imgElement.style.objectFit = "contain";
                                btnElement.textContent = "查看原图";
                                imgElement.classList.remove("original");
                            } else {
                                // 如果不是原图，显示原图
                                imgElement.style.width = "auto";
                                imgElement.style.height = "auto";
                                imgElement.style.objectFit = "none";
                                imgElement.style.maxWidth = "none";
                                imgElement.style.maxHeight = "none";
                                btnElement.textContent = "查看缩略图";
                                imgElement.classList.add("original");
                            }
                        });

                        // 添加键盘事件监听，按 ESC 键关闭弹窗
                        document.addEventListener("keydown", function escListener(e) {
                            if (e.key === "Escape") {
                                layer.close(index);
                                document.removeEventListener("keydown", escListener); // 移除事件监听
                            }
                        });
                        imgElement.focus(); // 设置焦点到按钮上
                    }
                });
            });
        }

        $(this.Container).find(".answer-active").removeClass("answer-active");
        //增加选中效果
        $(this.Container).find(".question-answer-li").eq(index).addClass("answer-active");
        //加载选项
        if (index == 0) {
            $(this.Container).find(".question-answer-btn").append(`<button class="zl-btn zl-primary but">下一题</button><button class="zl-btn zl-primary but-submit">交卷</button>`);
        } else if (index == this.#examQuestions.length - 1) {
            $(this.Container).find(".question-answer-btn").append(`<button class="zl-btn zl-primary top">上一题</button><button class="zl-btn zl-primary but-submit">交卷</button>`);
        } else {
            $(this.Container).find(".question-answer-btn").append(`<button class="zl-btn zl-primary top">上一题</button><button class="zl-btn zl-primary but">下一题</button><button class="zl-btn zl-primary but-submit">交卷</button>`);
        }
    }

    #LoadProgressBar() {
        //处理进度条
        let li = $(this.Container).find(".question-answer-li");
        let answered = $(this.Container).find(".question-answer-li-active");
        $(this.Container).find(".question-answer-time-bottom").html(`<div class="question-answer-time-label">答题进度</div>
        <div class="question-answer-time-label-bottom">${answered.length}/${li.length}</div>
        <div class="question-answer-time-input"><input type="range" class="question-answer-time-range" min="0" max="${li.length}" value="${answered.length}" style="--progress: ${((answered.length) / li.length) * 100}%;"></div>`);
    }

    #SaveProData(propId, value) {
        let para = this.#examPaperDataList.find(item => item[this.#option.关联考题] === propId);
        if (!para) {
            layer.msg("未获取到考卷数据");
            return;
        }
        para["save_sign"] = "1";
        para[this.#option.答题内容] = value;
        let ret = hrsPost("/api/FormalResourceDetail/SaveResourceDetail", JSON.stringify(para), "");
        if (!ret.Success) {
            layer.msg("保存失败");
            throw `保存失败！`;
        }
    }

    #ChangeExamStatu(状态 = "已交卷") {
        let para = {
            "resource_detail_id": this.#option.数据明细ID,
            "resource_view_id": this.#option.考试记录_资源视图,
            "resource_type_id": this.#option.考试记录_资源,
            "save_sign": "1"
        }
        para[this.#考试状态ID] = 状态;
        let ret = hrsPost("/api/FormalResourceDetail/SaveResourceDetail", JSON.stringify(para), "");
        if (!ret.Success) {
            layer.msg("交卷失败");
            throw `交卷失败！`;
        }
    }

    #ChangeExamData(prop, value) {
        let para = {
            "resource_detail_id": this.#option.数据明细ID,
            "resource_view_id": this.#option.考试记录_资源视图,
            "resource_type_id": this.#option.考试记录_资源,
            "save_sign": "1"
        }
        para[prop] = value;
        let ret = hrsPost("/api/FormalResourceDetail/SaveResourceDetail", JSON.stringify(para), "");
        if (!ret.Success) {
            layer.msg("保存考试数据失败");
            throw `保存考试数据失败！`;
        }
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
        zlHtmlElement.zlCustomRegister('zl-examination', zlExamination);
    }
}

//用于测试
//zlHtmlElement.zlCustomRegister('zl-examination',
//    zlExamination
//)