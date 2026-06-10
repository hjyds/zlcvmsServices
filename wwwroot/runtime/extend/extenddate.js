
export class zlDate extends Date {

    //添加秒
    AddSeconds(s) {
        this.setSeconds(this.getSeconds() + s);
        return this;
    }

    //添加分钟
    AddMinutes(m) {
        this.setMinutes(this.getMinutes() + m);
        return this;
    }

    //添加小时
    AddHours(h) {
        this.setHours(this.getHours() + h);
        return this;
    }

    //添加天
    AddDays(d) {
        this.setDate(this.getDate() + d);
        return this;
    }

    //添加周
    AddWeeks(w) {
        this.addDays(w * 7);
        return this;
    }

    //添加月
    AddMonths(m) {
        var d = this.getDate();
        this.setMonth(this.getMonth() + m);

        if (this.getDate() < d) this.setDate(0);

        return this;
    }
    //添加年
    AddYears(y) {
        var m = this.getMonth();
        this.setFullYear(this.getFullYear() + y);

        if (m < this.getMonth()) {
            this.setDate(0);
        }

        return this;
    }

    ToString() {
        return this.format("yyyy-MM-dd HH:mm:ss");
    }

    ToShortDateString() {
        return this.format("yyyy-MM-dd");
    }

    format(fmt) {
        var o = {
            "M+": this.getMonth() + 1, //月份
            "d+": this.getDate(), //日
            "H+": this.getHours(), //小时
            "h+": this.getHours(), //小时
            "m+": this.getMinutes(), //分
            "s+": this.getSeconds(), //秒
            "q+": Math.floor((this.getMonth() + 3) / 3), //季度
            S: this.getMilliseconds(), //毫秒
        };
        if (/(y+)/.test(fmt))
            fmt = fmt.replace(
                RegExp.$1,
                (this.getFullYear() + "").substr(4 - RegExp.$1.length)
            );
        for (var k in o)
            if (new RegExp("(" + k + ")").test(fmt))
                fmt = fmt.replace(
                    RegExp.$1,
                    RegExp.$1.length == 1
                        ? o[k]
                        : ("00" + o[k]).substr(("" + o[k]).length)
                );
        return fmt;
    }

    /**
     * 格式化天数
     * @param {any} days 天数
     * @param {any} fmt 1-周，2-周天，3-月，4-月周天，5-月天，6-岁月
     * @returns {y:xx,m:xx,w:xx,d:xx}
     */
    static FormatDay(days, fmt) {
        return Date.DaysFormat(days, fmt);
    }

    /**
     * 格式化日期
     * @param {any} curDate 需要格式化的日期
     * @param {any} fmt 格式字符串 
     * yyyy|YYYY 四位年 yy|YY两位年 
     * M月 MM两位月，不足两位前面补0
     * w|W周 
     * d|D天数 dd|DD两位天数，不足两位前面补0
     * h|H小时
     * hh|HH两位小时，不足两位前面补0
     * m分钟
     * mm两位分钟
     * s|S秒
     * ss|SS两位秒数
     */
    static FormatDate(curDate, fmt) {
        if (typeof (curDate) == "string") {
            return new Date(curDate).Format(fmt)
        }
        return curDate.Format(fmt);// dateFormat(curDate, fmt);
    }


    /**
     * 获取转换天数
     * @param {any} jDate{y:xx,m:xx,w:xx,d:xx}
     */
    static ConvertDays(jDate) {
        let days = 0;

        if (jDate.y) days = days + jDate.y * 365;
        if (jDate.m) days = days + jDate.m * 30;
        if (jDate.w) days = days + jDate.w * 7;
        if (jDate.d) days = days + jDate.d;

        return days;
    }
    get 当前日期() {
        return this.ToShortDateString();
    }

    get 当前日期时间() {
        return this.ToString();
    }

    get 当天开始时间() {
        let curDate = new zlDate(this);
        curDate.setHours(0, 0, 0);

        return curDate.ToString();
    }

    get 当天结束时间() {
        return this.ToShortDateString() + " 23:59:59";
    }


    get 前一天开始时间() {
        let curDate = new zlDate(this);
        curDate.AddDays(-1).setHours(0, 0, 0);

        return curDate.ToString();
    }

    get 前一天结束时间() {
        let curDate = new zlDate(this);
        return curDate.AddDays(-1).ToShortDateString() + " 23:59:59";
    }

    get 前一天同时间() {
        let curDate = new zlDate(this);
        return curDate.AddDays(-1).ToString();
    }

    get 后一天同时间() {
        let curDate = new zlDate(this);
        return curDate.AddDays(1).ToString();
    }

    get 后一天结束时间() {
        let curDate = new zlDate(this);
        return curDate.AddDays(1).ToShortDateString() + " 23:59:59";
    }

    get 后一天日期() {
        let curDate = new zlDate(this);
        return curDate.AddDays(1).ToShortDateString();
    }

    get 前一周日期() {
        let curDate = new zlDate(this);
        return curDate.AddDays(-7).ToShortDateString();
    }

    get 前一月日期() {
        let curDate = new zlDate(this);
        return curDate.AddMonths(-1).ToShortDateString();
    }

    get 前一季日期() {
        let curDate = new zlDate(this);
        return curDate.AddMonths(-3).ToShortDateString();
    }

    get 前一年日期() {
        let curDate = new zlDate(this);
        return curDate.AddMonths(-12).ToShortDateString();
    }

    get 下一周日期() {
        let curDate = new zlDate(this);

        return curDate.AddDays(7).ToShortDateString();
    }

    get 下一月日期() {
        let curDate = new zlDate(this);
        return curDate.AddMonths(1).ToShortDateString();
    }

    get 下一季日期() {
        let curDate = new zlDate(this);
        return curDate.AddMonths(3).ToShortDateString();
    }

    get 下一年日期() {
        let curDate = new zlDate(this);
        return curDate.AddYears(1).ToShortDateString();
    }

    get 本月初时间() {
        let curDate = new zlDate(this);
        curDate.AddDays(1 - this.getDate()).setHours(0, 0, 0);

        return curDate.ToString();
    }

    get 本月末时间() {
        let curDate = new zlDate(this);
        curDate.AddMonths(1).AddDays(-curDate.getDate());
        return curDate.ToShortDateString() + " 23:59:59";
    }

    get 上月初时间() {
        let curDate = new zlDate(this);
        curDate.AddMonths(-1).AddDays(1 - curDate.getDate()).setHours(0, 0, 0);
        return curDate.ToString();
    }

    get 上月末时间() {
        let curDate = new zlDate(this);
        return curDate.AddDays(-curDate.getDate()).ToShortDateString() + " 23:59:59";
    }

    get 本年初时间() {
        return this.getFullYear() + "-01-01 00:00:00";
    }

    get 本年末时间() {
        return this.getFullYear() + "-12-31 23:59:59";
    }

    get 上年初时间() {
        let curDate = new zlDate(this);
        return curDate.AddYears(-1).getFullYear() + "-01-01 00:00:00";
    }

    get 上年末时间() {
        let curDate = new zlDate(this);
        return curDate.AddYears(-1).getFullYear() + "-12-31 23:59:59";
    }

    分加减(minutes, type = "日期时间") {
        switch (type) {
            case "日期时间": {
                return new zlDate(this).AddMinutes(minutes).Format("yyyy-MM-dd HH:mm:ss");
            }
            case "日期": {
                return new zlDate(this).AddMinutes(minutes).Format("yyyy-MM-dd");
            }
        }
    }

    时加减(hours, type = "日期时间") {
        switch (type) {
            case "日期时间": {
                return new zlDate(this).AddHours(hours).Format("yyyy-MM-dd HH:mm:ss");
            }
            case "日期": {
                return new zlDate(this).AddHours(hours).Format("yyyy-MM-dd");
            }
        }
    }

    天加减(days, type = "日期时间") {
        switch (type) {
            case "日期时间": {
                return new zlDate(this).AddDays(days).Format("yyyy-MM-dd HH:mm:ss");
            }
            case "日期": {
                return new zlDate(this).AddDays(days).Format("yyyy-MM-dd");
            }
        }
    }

    周加减(weeks, type = "日期时间") {
        switch (type) {
            case "日期时间": {
                return new zlDate(this).AddDays(weeks * 7).Format("yyyy-MM-dd HH:mm:ss");
            }
            case "日期": {
                return new zlDate(this).AddDays(weeks * 7).Format("yyyy-MM-dd");
            }
        }
    }

    月加减(months, type = "日期时间") {
        switch (type) {
            case "日期时间": {
                return new zlDate(this).AddMonths(months).Format("yyyy-MM-dd HH:mm:ss");
            }
            case "日期": {
                return new zlDate(this).AddMonths(months).Format("yyyy-MM-dd");
            }
        }
    }

    年加减(years, type = "日期时间") {
        switch (type) {
            case "日期时间": {
                return new zlDate(this).AddYears(years).Format("yyyy-MM-dd HH:mm:ss");
            }
            case "日期": {
                return new zlDate(this).AddYears(years).Format("yyyy-MM-dd");
            }
        }
    }
}

export class DateExtend {
    static Extend() {
        //---------------------------------------------------  
        // 日期格式化  格式 YYYY/yyyy/YY/yy 表示年份  MM/M 月份  W/w 星期  
        // dd/DD/d/D 日期  
        // hh/HH/h/H 时间  
        // mm/m 分钟  
        // ss/SS/s/S 秒  
        //---------------------------------------------------  
        Date.prototype.Format = function (formatStr) {
            let str = formatStr;
            let Week = ['日', '一', '二', '三', '四', '五', '六'];

            str = str.replace(/yyyy|YYYY/, this.getFullYear());
            str = str.replace(/yy|YY/, (this.getYear() % 100) > 9 ? (this.getYear() % 100).toString() : '0' + (this.getYear() % 100));

            str = str.replace(/MM/, this.getMonth() + 1 > 9 ? (this.getMonth() + 1).toString() : "0" + (this.getMonth() + 1));
            str = str.replace(/M/g, this.getMonth() + 1);

            str = str.replace(/w|W/g, Week[this.getDay()]);

            str = str.replace(/dd|DD/, this.getDate() > 9 ? this.getDate().toString() : '0' + this.getDate());
            str = str.replace(/d|D/g, this.getDate());

            str = str.replace(/hh|HH/, this.getHours() > 9 ? this.getHours().toString() : '0' + this.getHours());
            str = str.replace(/h|H/g, this.getHours());
            str = str.replace(/mm/, this.getMinutes() > 9 ? this.getMinutes().toString() : '0' + this.getMinutes());
            str = str.replace(/m/g, this.getMinutes());

            str = str.replace(/ss|SS/, this.getSeconds() > 9 ? this.getSeconds().toString() : '0' + this.getSeconds());
            str = str.replace(/s|S/g, this.getSeconds());

            return str;
        }

        /**
         * 天数格式化
         * @param {any} days
         * @param {any} fmt 1-周，2-周天，3-月，4-月周天，5-月天，6-岁月
         */
        Date.DaysFormat = function (days, fmt) {
            let iDays = Number(days);
            let cyear = null;
            let cmonth = null;
            let cweek = null;
            let cday = null;

            switch (fmt) {
                case 1:
                case "周":
                    {//周
                        cweek = Math.trunc(iDays / 7);
                        break;

                    }
                case 2:
                case "周天":
                    {//周天
                        cweek = Math.trunc(iDays / 7);
                        cday = iDays % 7;

                        break;
                    }
                case 3:
                case "月":
                    {//月
                        cmonth = Math.trunc(iDays / 30);
                        break;
                    }
                case 4:
                case "月周天":
                    {//月周天
                        cmonth = Math.trunc(iDays / 30);
                        let monthDay = iDays % 30;

                        cweek = Math.trunc(monthDay / 7);
                        cday = monthDay % 7;

                        break;
                    }
                case 5:
                case "月天":
                    {//月天
                        cmonth = Math.trunc(iDays / 30);
                        cday = iDays % 30;

                        break;
                    }
                case 6:
                case "岁月":
                    {//岁月
                        cyear = Math.trunc(iDays / 365);
                        let yearDay = iDays % 365;

                        cmonth = Math.trunc(yearDay / 30);

                        break;
                    }
            }

            if (cyear <= 0) cyear = null;
            if (cmonth <= 0) cmonth = null;
            if (cweek <= 0) cweek = null;
            if (cday <= 0) cday = null;

            return {
                y: cyear,
                m: cmonth,
                w: cweek,
                d: cday
            };
        }

        Date.StringToDate = function (str) {

            let tempStrs = str.split(" ");
            if (tempStrs.length <= 1) {
                tempStrs = str.split("T");
            }

            let dateStrs = tempStrs[0].split("-");
            if (dateStrs.length <= 1) {
                dateStrs = tempStrs[0].split("/");
            }

            let year = NaN;
            let month = NaN;
            let day = NaN;

            if (dateStrs.length <= 1) {
                let dateTmps = tempStrs[0].split("年");
                year = dateTmps[0];

                dateTmps = dateTmps[1].split("月");
                month = dateTmps[0];

                dateTmps = dateTmps[1].split("日");
                day = dateTmps[0];
            }
            else {
                year = parseInt(dateStrs[0], 10);
                month = parseInt(dateStrs[1], 10) - 1;
                day = parseInt(dateStrs[2], 10);
            }

            let hour = NaN;
            let minute = NaN;
            let second = NaN;

            if (tempStrs.length > 1) {
                let timeStrs = tempStrs[1].split(":");

                if (timeStrs <= 1) {
                    let timeTmps = tempStrs[0].split("时");
                    hour = timeTmps[0];

                    timeTmps = timeTmps[1].split("分");
                    minute = timeTmps[0];

                    timeTmps = timeTmps[1].split("秒");
                    second = timeTmps[0];
                }
                else {
                    hour = parseInt(timeStrs[0], 10);
                    minute = parseInt(timeStrs[1], 10);
                    second = parseInt(timeStrs[2], 10);
                }
            }

            let date = new Date(isNaN(year) ? 0 : year,
                isNaN(month) ? 0 : month,
                isNaN(day) ? 0 : day,
                isNaN(hour) ? 0 : hour,
                isNaN(minute) ? 0 : minute,
                isNaN(second) ? 0 : second);

            return date;

        }

        Date.stringToDateTime = function (str) {

            let tempStrs = str.split(" ");

            let dateStrs = tempStrs[0].split("-");

            let year = parseInt(dateStrs[0], 10);

            let month = parseInt(dateStrs[1], 10) - 1;

            let day = parseInt(dateStrs[2], 10);

            let timeStrs = tempStrs[1].split(":");

            let hour = parseInt(timeStrs[0], 10);

            let minute = parseInt(timeStrs[1], 10);

            let second = parseInt(timeStrs[2], 10);

            let date = new Date(year, month, day, hour, minute, second);

            return date;

        }

        //日期计算  
        Date.prototype.DateAdd = function (strInterval, Number) {
            let dtTmp = this;
            switch (strInterval) {
                case 's': return new Date(Date.parse(dtTmp) + (1000 * Number));
                case 'n': return new Date(Date.parse(dtTmp) + (60000 * Number));
                case 'h': return new Date(Date.parse(dtTmp) + (3600000 * Number));
                case 'd': return new Date(Date.parse(dtTmp) + (86400000 * Number));
                case 'w': return new Date(Date.parse(dtTmp) + ((86400000 * 7) * Number));
                case 'q': return new Date(dtTmp.getFullYear(), (dtTmp.getMonth()) + Number * 3, dtTmp.getDate(), dtTmp.getHours(), dtTmp.getMinutes(), dtTmp.getSeconds());
                case 'm': return new Date(dtTmp.getFullYear(), (dtTmp.getMonth()) + Number, dtTmp.getDate(), dtTmp.getHours(), dtTmp.getMinutes(), dtTmp.getSeconds());
                case 'y': return new Date((dtTmp.getFullYear() + Number), dtTmp.getMonth(), dtTmp.getDate(), dtTmp.getHours(), dtTmp.getMinutes(), dtTmp.getSeconds());
            }
        }

        //比较日期差 dtEnd为较大的日期，格式为日期型或者有效日期格式字符串 
        Date.prototype.DateDiff = function (strInterval, dtEnd) {
            let dtStart = this;
            if (typeof dtEnd == 'string')//如果是字符串转换为日期型  
            {
                dtEnd = stringToDate(dtEnd);
            }
            switch (strInterval) {
                case 's': return parseInt((dtEnd - dtStart) / 1000);
                case 'n': return parseInt((dtEnd - dtStart) / 60000);
                case 'h': return parseInt((dtEnd - dtStart) / 3600000);
                case 'd': return parseInt((dtEnd - dtStart) / 86400000);
                case 'w': return parseInt((dtEnd - dtStart) / (86400000 * 7));
                case 'm': return (dtEnd.getMonth() + 1) + ((dtEnd.getFullYear() - dtStart.getFullYear()) * 12) - (dtStart.getMonth() + 1);
                case 'y': return dtEnd.getFullYear() - dtStart.getFullYear();
            }
        }

        Date.prototype.FmtAddSeconds = function (offset) {
            return new Date(this.getTime() + offset * 1000).Format(
                "yyyy-MM-dd HH:mm:ss"
            );
        };


        //分钟递减
        Date.prototype.FmtAddMinutes = function (offset) {
            return new Date(this.getTime() + offset * 60 * 1000).Format(
                "yyyy-MM-dd HH:mm:ss"
            );
        };
        //小时递减
        Date.prototype.FmtAddHours = function (offset) {
            return new Date(this.getTime() + offset * 60 * 60 * 1000).Format(
                "yyyy-MM-dd HH:mm:ss"
            );
        };

        //天增减
        Date.prototype.FmtAddDays = function (offset) {
            return new Date(this.getTime() + offset * 24 * 60 * 60 * 1000).Format(
                "yyyy-MM-dd HH:mm:ss"
            );
        };

        //月份增减
        Date.prototype.FmtAddMonths = function (offset) {
            let t = new Date(this);
            return new Date(t.setMonth(t.getMonth() + offset)).Format(
                "yyyy-MM-dd HH:mm:ss"
            );
        };

        //年增减
        Date.prototype.FmtAddYears = function (offset) {
            let t = new Date(this);
            return new Date(t.setFullYear(t.getFullYear() + offset)).Format(
                "yyyy-MM-dd HH:mm:ss"
            );
        };

        //兼容后端的js表达式执行
        //var window = {}
        globalThis.MyDate = zlDate;
        globalThis.zlDate = zlDate;
    }

    static {
        DateExtend.Extend();
    }
}







