import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsElement } from "/runtime/module/elementBase.js?v=[import-ver]";

export class ZLReview extends zlHrsElement {
    static links = {
        css: ["/runtime/module/zlreview/zlreview.css?v=[import-ver]", "/lib/rrweb-1.0.0/rrweb.min.css","/lib/rrweb-player-1.0.0/style.css"],
        js: ["/lib/rrweb-1.0.0/rrweb-all.min.js","/lib/rrweb-player-1.0.0/index.js"],
    }

    #option = {
        json: null, //回放数据的json数据
    }

    set option(value) {
        this.#option = { ...this.#option, ...value };
        this.Init();
    }

    constructor() {
        super();
    }

    Render(event) {
        super.Render(event);

        if (this.isRender) {
            //已经进行了渲染，则判断是否属性发生了更改
            if (event.isPropMatch("xxx")) {
                //属性改变对应的处理...
            }

            return;

        }

        this.Container.innerHTML = `
            <div class="player-wrapper" id="player-wrapper">
                <div id="player"></div>
            </div>`;

    }

    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-review', ZLReview);
    }

    Init() {
        const json = this.#option.json;
        this.#initPlayer(json);
    }

    #initPlayer(data) {
        const playerWrapper = this.querySelector('#player-wrapper');
        const playerContainer = this.querySelector('#player');

        let currentPlayer = null;
        let currentAudio = null;
        let events = [];
        let audioBase64 = null;


        function showError(msg) {
            zlHint.ShowError(msg);
        }
        // 解析数据结构（兼容新旧格式）
        if (Array.isArray(data)) {
            // 旧格式：直接是 events 数组
            events = data;
        } else if (typeof data === 'object' && data.events) {
            // 新格式：{ events: [], audio: "..." }
            events = data.events;
            audioBase64 = data.audio;
        } else {
            showError('未知的数据格式');
            return;
        }

        // 处理压缩数据
        // rrweb.unpack 是 rrweb-all.js 提供的
        // 我们需要在初始化 player 时传入 unpacker 或者先解压
        // 简单起见，我们传入 unpacker 配置给 rrweb-player，让它自动处理
        // 但如果 rrweb-player 版本较旧可能不支持，这里我们尝试检测数据

        // rrweb-player 能够接受 unpacker 参数
        const unpackFn = (typeof rrweb.unpack === 'function') ? rrweb.unpack : undefined;

        // 使用 requestAnimationFrame 确保 DOM 更新后再获取尺寸
        requestAnimationFrame(() => {
            try {
                // 再次确认容器尺寸
                const width = playerWrapper.clientWidth;
                const height = playerWrapper.clientHeight;

                console.log('Initializing player with size:', width, height);
                if (audioBase64) {
                    console.log('Audio data found, length:', audioBase64.length);
                } else {
                    console.log('No audio data found.');
                }

                currentPlayer = new rrwebPlayer({
                    target: playerContainer,
                    props: {
                        events: events,
                        width: width,
                        height: height,
                        autoPlay: true, // 开启自动播放
                        unpacker: unpackFn,
                        showController: true
                    },
                });

                // 处理音频同步
                if (audioBase64) {
                    currentAudio = new Audio(audioBase64);

                    // 调试：监听音频加载状态
                    currentAudio.addEventListener('canplay', () => console.log('Audio ready to play'));
                    currentAudio.addEventListener('error', (e) => console.error('Audio error:', e));

                    // 播放/暂停同步
                    currentPlayer.addEventListener('play', () => {
                        console.log('Player play event');
                        currentAudio.play().catch(e => {
                            console.warn('Audio play blocked:', e);
                            // 如果音频被拦截，可以考虑显示一个“点击播放音频”的按钮，或者只是静音播放
                        });
                    });

                    currentPlayer.addEventListener('pause', () => {
                        console.log('Player pause event');
                        currentAudio.pause();
                    });

                    // 进度跳转同步 (Seek)
                    // 注意：rrweb-player 的 seek 事件 payload 单位是 ms
                    currentPlayer.addEventListener('seek', (event) => {
                        console.log('Player seek event:', event);
                        if (event && typeof event.payload === 'number') {
                            const timeInSeconds = event.payload / 1000;
                            // 只有当偏差较大时才调整，避免频繁抖动
                            if (Math.abs(currentAudio.currentTime - timeInSeconds) > 0.1) {
                                currentAudio.currentTime = timeInSeconds;
                            }
                        }
                    });

                    // 尝试自动播放音频
                    console.log('Attempting audio autoplay...');
                    currentAudio.play().catch(e => {
                        console.warn('Audio autoplay blocked:', e);
                        // 如果音频无法自动播放，为了保持同步，我们应该暂停视频
                        if (currentPlayer) {
                            currentPlayer.pause();
                            showError('自动播放被浏览器拦截，请点击播放按钮开始');
                        }
                    });
                }


            } catch (err) {
                console.error(err);
                showError('播放器初始化失败，请查看控制台详情');
            }
        });


        //// 响应窗口大小调整
        //window.addEventListener('resize', () => {
        //    if (currentPlayer) {
        //        currentPlayer.$set({
        //            width: playerWrapper.clientWidth,
        //            height: playerWrapper.clientHeight
        //        });
        //        currentPlayer.triggerResize();
        //    }
        //});
    }
}