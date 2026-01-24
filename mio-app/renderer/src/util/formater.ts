export default class FormatUtil {

    public static formatLatestRunTime(timestamp: number): null | string {
        if (timestamp < 0) { return null }
        return this.getTimeFromMSTimestamp(timestamp)
    }

    public static formatPlayTime(playTime: number): string {
        if (!playTime || playTime < 0 || playTime < 1000 * 60) {
            return "尚未游玩";
        }
        const totalMinutes = Math.floor(playTime / (1000 * 60));
        if (totalMinutes < 60) {
            return `${totalMinutes}分`;
        } else {
            const hours = Math.floor(totalMinutes / 60);
            const minutes = totalMinutes % 60;
            if (minutes === 0) {
                return `${hours}时`;
            } else {
                return `${hours}时${minutes}分`;
            }
        }
    }

    public static getTimeFromMSTimestamp(timestamp: number): string {
        const date = new Date(timestamp);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}年${month}月${day}日`;
    }

    /**
     * 格式化时间戳为自定义格式
     * @param timestamp 毫秒时间戳
     * @param format 格式字符串，支持 YYYY,YY,MM,M,DD,D,HH,H,hh,h,mm,m,ss,s,A,a
     * @param use12Hour 是否使用12小时制
     */
    public static formatTimestamp(timestamp: number, format: string = 'YYYY-MM-DD hh:mm', use12Hour: boolean = false): string {
        const date = new Date(timestamp);
        const year = date.getFullYear();
        const month = date.getMonth() + 1;
        const day = date.getDate();
        let hours = date.getHours();
        const minutes = date.getMinutes();
        const seconds = date.getSeconds();

        const padZero = (num: number): string => num.toString().padStart(2, '0');

        let hour12 = hours % 12;
        if (hour12 === 0) hour12 = 12;

        const ampm = hours < 12 ? 'AM' : 'PM';
        const ampmLower = hours < 12 ? 'am' : 'pm';

        // 如果指定了使用12小时制，但format中包含24小时制的标记，自动转换
        if (use12Hour) {
            format = format.replace(/HH/g, 'hh').replace(/H/g, 'h');
        }

        // 按长->短顺序替换，避免部分标记被提前替换
        const replacements: [string, string][] = [
            ['YYYY', year.toString()],
            ['YY', year.toString().slice(-2)],
            ['MM', padZero(month)],
            ['M', month.toString()],
            ['DD', padZero(day)],
            ['D', day.toString()],
            ['hh', padZero(hour12)],
            ['h', hour12.toString()],
            ['HH', padZero(hours)],
            ['H', hours.toString()],
            ['mm', padZero(minutes)],
            ['m', minutes.toString()],
            ['ss', padZero(seconds)],
            ['s', seconds.toString()],
            ['A', ampm],
            ['a', ampmLower],
        ];

        let result = format;
        for (const [key, value] of replacements) {
            result = result.replace(new RegExp(key, 'g'), value);
        }
        return result;
    }

}