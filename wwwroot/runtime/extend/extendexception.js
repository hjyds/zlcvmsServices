/**
 * 作者:
 * 
 */

export class ExceptionExtend {
    static errorHandle = null;
    static Extend() {
        ExceptionExtend.errorHandle = async (error) => {
            if (!error || !error.error) return;
            //临时屏蔽dx交叉表导出Excel时的JSZip应用顺序错误，实际上是可以导出的
            if (error.message.indexOf(`Uncaught Error: E1041 - The 'JSZip'`) > -1) {
                console.warn(error.message);
                return;
            }

            if (error.message.indexOf(`Uncaught Error: E0024 - DevExtreme bundle already included`) > -1) {
                console.warn(error.message);
                return;
            }

            error.error.owner = window.name;
            error.error.type = 0;
            error.error.url = document.location.href;
            error.error.time = new Date().Format("hh:mm:ss") + " " + performance.now();

            //获取错误类型
            try {
                if (error.filename.indexOf("component") > -1) {
                    error.error.srcType = "部件错误";
                } else if (error.filename.indexOf("CustomDataType") > -1) {
                    error.error.srcType = "标签错误";
                }
                else {
                    //error.error.srcType = "其他";
                    error.error.srcType = "";
                }
            } catch (e) {
                error.error.srcType = "未知";
            }

            try {
                let curHint = window.zlHint;
                if (!curHint) return;

                if (error.filename?.indexOf("/lib/") < 0) {
                    //如果文件来源是三方组件的错误，则不弹出错误提示
                    curHint.ShowHintWindow(error.error);
                }

                setTimeout(async function () {
                    try {
                        error.error.snapshot = null;

                        let root = curHint.GetRoot();
                        root.zlHint.InputInfo(error.error);

                        //更新状态
                        root.zlHint.RefershState();
                    }
                    catch (err) {
                        console.error("错误信息记录失败", err);
                    }

                }, 300);
            }
            catch (err) {
                console.error("错误信息记录失败", err);
            }
        };

        //错误消息捕获
        window.removeEventListener("error", ExceptionExtend.errorHandle, true);
        window.addEventListener("error", ExceptionExtend.errorHandle, true);
    }

    static UnExtend() {
        window.removeEventListener("error", ExceptionExtend.errorHandle, true);
    }

    static {
        ExceptionExtend.Extend();
    }
}
