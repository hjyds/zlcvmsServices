import { MsgNotify } from "/runtime/utils/msgnotify.js?v=[import-ver]";

export class ThemeManage {
    /**
     * 下载皮肤
     * @param {any} themeName
     * @param {any} loadedCb
     */
    static DownloadTheme(themeName, loadedCb) {
        try {
            fetch(`/runtime/theme/theme-config_${themeName}_.json`).then(res => res.json())
                .then(json => {
                    document.querySelectorAll('.theme-style').forEach(el => el.remove());

                    let colors = json.Palette.Colors;
                    let styles = [];
                    for (let key in colors) {
                        let rgba = colors[key].DefaultColor;
                        styles.push(`--${key}:rgba(${rgba.R},${rgba.G},${rgba.B},${+rgba.A / 255});`);
                    }
                    if (json.BackgroundImageUri)
                        styles.push(`--BackgroundImageUri:url(/runtime/theme/${json.BackgroundImageUri});`);
                    let style = document.createElement('style');
                    style.setAttribute('type', 'text/css');
                    style.classList.add('theme-style');
                    style.textContent = `:root {${styles.join('')}}`;
                    document.head.appendChild(style);

                    localStorage.setItem("tmp_theme", themeName);//保存当前主题
                    MsgNotify.MsgIns.PublicMsg("theme", themeName);

                    if (loadedCb) loadedCb(colors);
                });
        }
        catch (ex) {
            zlHint.Error(`主题加载异常`, ex);
        }
    }

    /**
     * 是否深色主题
     * @param {any} theme
     * @returns
     */
    static IsDarkTheme(theme) {

        let curTheme = theme ?? localStorage.getItem("theme");

        return (["沉浸", "城市", "木材", "轨道", "红黑", "紫黑", "绿黑",].indexOf(curTheme) >= 0)
    }


    static LoadTheme() {
        //载入设置的皮肤

        let currentThemeData = localStorage.getItem("theme");
        if (!currentThemeData) {
            localStorage.setItem("theme", "蓝色");//保存当前主题
            currentThemeData = "蓝色";
        }
        ThemeManage.DownloadTheme(currentThemeData);

        window.addEventListener('storage', function (e) {
            //跨页监听
            if (e.key === "tmp_theme") {
                fetch(`/runtime/theme/theme-config_${e.newValue}_.json`).then(res => res.json())
                    .then(json => {
                        document.querySelectorAll('.theme-style').forEach(el => el.remove());

                        let colors = json.Palette.Colors;
                        let styles = [];
                        for (let key in colors) {
                            let rgba = colors[key].DefaultColor;
                            styles.push(`--${key}:rgba(${rgba.R},${rgba.G},${rgba.B},${+rgba.A / 255});`);
                        }
                        if (json.BackgroundImageUri)
                            styles.push(`--BackgroundImageUri:url(/runtime/theme/${json.BackgroundImageUri});`);
                        let style = document.createElement('style');
                        style.setAttribute('type', 'text/css');
                        style.classList.add('theme-style');
                        style.textContent = `:root {${styles.join('')}}`;
                        document.head.appendChild(style);

                        MsgNotify.MsgIns.PublicMsg("theme", e.newValue);
                    });
            }
        })
    }

    static {
        window.LoadPageTheme = ThemeManage.DownloadTheme;
        window.IsDarkTheme = ThemeManage.IsDarkTheme;
        window.LoadDefaultTheme = ThemeManage.LoadTheme;
    }
}







