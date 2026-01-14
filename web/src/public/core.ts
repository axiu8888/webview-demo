/**
 * 环境工具
 */
export namespace processEnv {
  /**
   * 浏览器类型
   */
  export enum Browser {
    Chrome = 'Chrome',
    Firefox = 'Firefox',
    Safari = 'Safari',
    Edge = 'Edge',
    Opera = 'Opera',
    Unknown = 'Unknown',
  }

  /**
   * 环境类型
   */
  export enum Type {
    Browser = 'browser', // 浏览器
    Electron = 'electron', // Electron
    Node = 'node', // NodeJS
    Uni = 'uni', // UNI
    WeiXin = 'weixin', // 微信小程序
    Unknown = 'unknown', // 未知
  }

  /**
   * 获取环境类型
   */
  export const getType = () => {
    if (isUni()) return Type.Uni;
    if (isWeiXin()) return Type.WeiXin;
    if (isNode()) return isElectron() ? Type.Electron : Type.Node;
    if (isBrowser()) return Type.Browser;
    return Type.Unknown;
  };

  /**
   * 是否为Node环境
   */
  //@ts-ignore
  export const isNode = () => typeof process !== 'undefined' && process.versions != null && process.versions.node != null;
  /**
   * 是否为浏览器环境
   */
  //@ts-ignore
  export const isBrowser = () => typeof window !== 'undefined' && typeof window.document !== 'undefined';
  /**
   * 是否为Electron环境
   */
  //@ts-ignore
  export const isElectron = () => typeof process !== 'undefined' && process.versions != null && process.versions.electron != null;
  /**
   * 判断是否为微信小程序
   */
  //@ts-ignore
  export const isWeiXin = () => typeof wx !== 'undefined' && typeof wx.getSystemInfo === 'function';
  /**
   * 判断是否为UNI app
   */
  //@ts-ignore
  export const isUni = () => typeof uni !== 'undefined' && typeof uni.getSystemInfo === 'function';

  /**
   * 获取浏览器的类型
   */
  export const getBrowser = (userAgent = navigator.userAgent): Browser => {
    if (/chrome/i.test(userAgent) && !/edge/i.test(userAgent)) {
      return Browser.Chrome;
    } else if (/firefox/i.test(userAgent)) {
      return Browser.Firefox;
    } else if (/safari/i.test(userAgent) && !/chrome/i.test(userAgent)) {
      return Browser.Safari;
    } else if (/edge/i.test(userAgent)) {
      return Browser.Edge;
    } else if (/opr/i.test(userAgent)) {
      return Browser.Opera;
    } else {
      return Browser.Unknown;
    }
  };
}

//===========================================================================================================================
import { v4 as uuidv4 } from 'uuid';


/**
 * 处理函数
 */
export interface BiFunction<K, V, D> {
  (key: K, value: V): D;
}

/**
 * 过滤数组
 */
export interface ArrayPredicate<T> {
  /**
   * 数组过滤
   */
  (value: T, index: number, obj: T[]): boolean;
}

/**
 * 通用工具类
 */
export namespace utils {

  // ========================================================
  //npm install uuid @types/uuid
  export const rawUUID = (): string => uuidv4();
  export const uuid = (): string => rawUUID().replace(new RegExp('-', 'gm'), '');

  /**
   * 获取全局的对象
   */
  export const firstNotNull = function (...objs: any) {
    for (const obj of objs) {
      if (typeof obj !== 'undefined') {
        return obj;
      }
    }
    // if (typeof window !== 'undefined') { return window; }
    // if (typeof global !== 'undefined') { return global; }
    // if (typeof self !== 'undefined') { return self; }
    // if (typeof uni !== 'undefined') { return uni; }
    throw new Error('unable to locate global object');
  };

  /**
   * 从 window、global、uni、self 中获取可用的全局对象
   */
  export const getGlobal = () => firstNotNull(
    //@ts-ignore : 忽略可能不存在的实例
    typeof uni !== 'undefined' ? uni : undefined,
    //@ts-ignore : 忽略可能不存在的实例
    typeof window !== 'undefined' ? window : undefined,
    //@ts-ignore : 忽略可能不存在的实例
    typeof global !== 'undefined' ? global : undefined,
    //@ts-ignore : 忽略可能不存在的实例
    typeof self !== 'undefined' ? self : undefined,
    //@ts-ignore : 忽略可能不存在的实例
    typeof context !== 'undefined' ? context : undefined,
  );


  /**
   * 模拟 setInterval
   *
   * @param handler 回调
   * @param timeout 延迟执行时长
   */
  export const setInterval = (handler: Function, timeout: number = 0): { id: number } => {
    const ref = <any>[];
    ref[0] = () => {
      let startAt = Date.now();
      try {
        handler();
      } finally {
        ref[1].id = setTimeout(ref[0], Math.min(timeout, Date.now() - startAt));
      }
    };
    ref[1] = {};
    ref[1].id = setTimeout(ref[0], timeout);
    return ref[1];
  };

  /**
   * 清理定时调度
   *
   * @param id 调度ID
   */
  export const clearInterval = (id: number | { id: number }) => {
    if (typeof id == 'number') {
      clearTimeout(id);
    } else {
      clearTimeout(id.id);
    }
  };

  /**
   * 判断是否仅为ASCII码字符
   *
   * @param str 字符串
   * @returns 返回判断结果
   */
  export const isAscii = (str: string) => /^ [x00-x7F]+$/.test(str);

  /**
   * 判断是否仅为数字或字母
   *
   * @param str 字符串
   * @returns 返回判断结果
   */
  export const isNumberOrLetter = (str: string) => /^[\d\w]+$/.test(str);

  /**
   * JSON格式化
   *
   * @param obj 对象
   * @returns 返回JSON字符串
   */
  export const stringify = (obj: any) => {
    if (typeof obj === 'object') {
      let copy = <any>{};
      let v;
      for (const key in obj) {
        v = obj[key];
        if (v instanceof ArrayBuffer) {
          copy[key] = ab2hex(v);
        } else {
          copy[key] = v;
        }
      }
      return JSON.stringify(obj);
    }
    return JSON.stringify(obj);
  };

  /**
   * ArrayBuffer 转换为16进制
   *
   * @param buffer ArrayBuffer
   * @returns 返回16进制字符串
   */
  export const ab2hex = (buffer: ArrayBuffer) => {
    let u8a = new Uint8Array(buffer);
    return Array.prototype.map.call(u8a, (bit) => ('00' + bit.toString(16)).slice(-2)).join('');
  };

  /**
   * 获取被检查的值，如果不为null/undefined，就返回此值，否则返回默认值
   *
   * @param v 检查的值
   * @param dv  默认值
   */
  export const getOrDefault = <T>(v: any, dv: T) => (v !== null && v !== undefined ? v : dv);

  /**
   * 获取对象属性
   *
   * @param obj 对象
   * @returns 返回属性的数组
   */
  export function obtainKeys(obj: any): string[] {
    let keys = <string[]>[];
    for (const attr in obj) {
      keys.push(attr);
    }
    return keys;
  }

  /**
   * 获取值
   *
   * @param obj 对象
   * @returns 返回值的数组
   */
  export function obtainValues(obj: any): any[] {
    let keys = <any>[];
    for (const attr in obj) {
      keys.push(obj[attr]);
    }
    return keys;
  }

  /**
   * 调用函数
   *
   * @param target 目标对象
   * @param fn 函数
   * @param args 参数
   * @returns 返回调用结果
   */
  export const applyFn = (fn?: Function, ...args: any): any => {
    return fn && fn(...args);
  };

}


/**
 * 日期工具类
 */
export namespace dateUtils {

  /**
    * 日期格式化和解析
    * DateUtils提供format和parse进行日期转换。
    * format(date, pattern)把日期格式化成字符串。
    * 使用方法：
    * var date = new Date();
    * DateUtils.format(date, 'yyyy-MM-dd HH:mm:ss'); //2015-08-12 13:00:00
    *
    * parse(str, pattern)把字符串转成日期。
    * 使用方法：
    * var str = 2015-08-12 13:00:00;
    * DateUtils.format(str, 'yyyy-MM-dd HH:mm:ss');
    *
    * parse有两个参数，如果只传递str参数，会调用浏览器内置的Date.parse()方法进行转换。
    *
    *   格式       描述
    *   --------   ---------------------------------------------------------------
    *   yy         年份后两位，如2015取后两位是15。
    *   yyyy       年份四位。
    *   M          月份，取值1 ~ 12。
    *   MM         月份，取值01 ~ 12，如果月份为个位数，前面补0。
    *   MMM        月份缩写，如一月的英文缩写为Jan，中文缩写为一。
    *   MMMM       月份全称，如January、一月。
    *   d          日期在月中的第几天，取值1~31。
    *   dd         日期在月中的第几天，取值01~31，如果天数为个位数，前面补0。
    *   ddd        星期缩写，取值日、一、二、三、四、五、六。
    *   dddd       星期全称，取值星期日、星期一、星期二、星期三、星期四、星期五、星期六。
    *   H          24小时进制，取值0~23。
    *   HH         24小时进制，取值00~23，如果小时为个位数，前面补0。
    *   h          12小时进制，取值0~11。
    *   hh         12小时进制，取值00~11，如果小时为个位数，前面补0。
    *   m          分钟，取值0~59。
    *   mm         分钟，取值00~59，如果为个位数，前面补0。
    *   s          秒，取值0~59。
    *   ss         秒，取值00~59，如果为个位数，前面补0。
    *   S          毫秒，取值0~999。
    *   SS         毫秒，取值00~999，如果不足两位数，前面补0。
    *   SSS        毫秒，取值000~999，如果不足三位数，前面补0。
    *   t          上午、下午缩写。
    *   tt         上午、下午全称。
    *   --------   ---------------------------------------------------------------
    */
  export class DateUtils {

    constructor(private locale: Local = local_zn) { }

    /**
     * 解析
     *
     * @param value 时间字符串
     * @param pattern 格式
     * @returns 返回解析后的时间
     */
    parse(value: any, pattern: string): Date | null {
      if (!value) {
        return null;
      }

      if (Object.prototype.toString.call(value) === '[object Date]') {
        // 如果value是日期，则返回。
        return value;
      }

      if (Object.prototype.toString.call(value) !== '[object String]') {
        // 如果value不是字符串，则退出。
        return null;
      }

      let time;
      if (Object.prototype.toString.call(pattern) !== '[object String]' || pattern === '') {
        // 如果fmt不是字符串或者是空字符串。
        // 使用浏览器内置的日期解析
        time = Date.parse(value);
        if (isNaN(time)) {
          return null;
        }
        return new Date(time);
      }

      var i,
        token,
        tmpVal,
        tokens = pattern.match(/(\\)?(dd?|MM?|yy?y?y?|hh?|HH?|mm?|ss?|tt?|SS?S?|.)/g) as any,
        dateObj = <any>{
          year: 0,
          month: 1,
          date: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          millisecond: 0,
        };

      for (i = 0; i < tokens.length; i++) {
        token = tokens[i];
        tmpVal = parseToken(token, value, dateObj);
        if (tmpVal !== null) {
          if (value.length > tmpVal.length) {
            value = value.substring(tmpVal.length);
          } else {
            value = '';
          }
        } else {
          value = value.substring(token.length);
        }
      }

      if (dateObj.t) {
        if (this.locale.pm === dateObj.t || this.locale.shortPm === dateObj.t) {
          dateObj.hours = +dateObj.hours + 12;
        }
      }

      dateObj.month -= 1;
      return new Date(dateObj.year, dateObj.month, dateObj.date, dateObj.hours, dateObj.minutes, dateObj.seconds, dateObj.millisecond);
    }

    /**
     * 格式化时间
     *
     * @param value 时间
     * @param pattern 格式
     * @returns 返回格式化后的时间字符串
     */
    format(value: any, pattern: string): string | null {
      if (typeof value == 'number') {
        value = new Date(value);
      }
      if (Object.prototype.toString.call(value) !== '[object Date]') {
        return '';
      }

      if (Object.prototype.toString.call(pattern) !== '[object String]' || pattern === '') {
        pattern = 'yyyy-MM-dd HH:mm:ss';
      }

      var fullYear = value.getFullYear(),
        month = value.getMonth(),
        day = value.getDay(),
        date = value.getDate(),
        hours = value.getHours(),
        minutes = value.getMinutes(),
        seconds = value.getSeconds(),
        milliseconds = value.getMilliseconds();
      var locale = this.locale;
      return pattern.replace(/(\\)?(dd?d?d?|MM?M?M?|yy?y?y?|hh?|HH?|mm?|ss?|tt?|SS?S?)/g, (m) => {
        if (m.charAt(0) === '\\') {
          return m.replace('\\', '');
        }
        switch (m) {
          case 'hh':
            return this.leftPad(hours < 13 ? (hours === 0 ? 12 : hours) : hours - 12, 2);
          case 'h':
            return hours < 13 ? (hours === 0 ? 12 : hours) : hours - 12;
          case 'HH':
            return this.leftPad(hours, 2);
          case 'H':
            return hours;
          case 'mm':
            return this.leftPad(minutes, 2);
          case 'm':
            return minutes;
          case 'ss':
            return this.leftPad(seconds, 2);
          case 's':
            return seconds;
          case 'yyyy':
            return fullYear;
          case 'yy':
            return (fullYear + '').substring(2);
          case 'dddd':
            return locale.dayNames[day];
          case 'ddd':
            return locale.shortDayNames[day];
          case 'dd':
            return this.leftPad(date, 2);
          case 'd':
            return date;
          case 'MMMM':
            return locale.monthNames[month];
          case 'MMM':
            return locale.shortMonthNames[month];
          case 'MM':
            return this.leftPad(month + 1, 2);
          case 'M':
            return month + 1;
          case 't':
            return hours < 12 ? locale.shortAm : locale.shortPm;
          case 'tt':
            return hours < 12 ? locale.am : locale.pm;
          case 'S':
            return milliseconds;
          case 'SS':
            return this.leftPad(milliseconds, 2);
          case 'SSS':
            return this.leftPad(milliseconds, 3);
          default:
            return m;
        }
      });
    }

    /**
     * 左边补0
     */
    private leftPad(str: string, size: number): string {
      let result = '' + str;
      while (result.length < size) {
        result = '0' + result;
      }
      return result;
    }
  }

  export const locale_es = <Local>{
    dayNames: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    shortDayNames: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    monthNames: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    shortMonthNames: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    am: 'AM',
    pm: 'PM',
    shortAm: 'A',
    shortPm: 'P',
  };
  export const local_zn = <Local>{
    dayNames: ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'],
    shortDayNames: ['日', '一', '二', '三', '四', '五', '六'],
    monthNames: ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'],
    shortMonthNames: ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'],
    am: '上午',
    pm: '下午',
    shortAm: '上',
    shortPm: '下',
  };

  export interface Local {
    dayNames: Array<string>;
    shortDayNames: Array<string>;
    monthNames: Array<string>;
    shortMonthNames: Array<string>;
    am: string;
    pm: string;
    shortAm: string;
    shortPm: string;
  }

  const parseToken = (function () {
    let match2 = /\d{2}/, // 00 - 99
      // match3 = /\d{3}/,          // 000 - 999
      match4 = /\d{4}/, // 0000 - 9999
      match1to2 = /\d{1,2}/, // 0 - 99
      match1to3 = /\d{1,3}/, // 0 - 999
      // match1to4 = /\d{1,4}/,     // 0 - 9999
      match2w = /.{2}/, // 匹配两个字符
      match1wto2w = /.{1,2}/, // 匹配1~2个字符
      map = <any>{
        //年的后两位
        yy: {
          regex: match2,
          name: 'year',
        },
        //年
        yyyy: {
          regex: match4,
          name: 'year',
        },
        //两位数的月，不到两位数则补0
        MM: {
          regex: match2,
          name: 'month',
        },
        //月
        M: {
          regex: match1to2,
          name: 'month',
        },
        //两位数的日期，不到两位数则补0
        dd: {
          regex: match2,
          name: 'date',
        },
        //日期
        d: {
          regex: match1to2,
          name: 'date',
        },
        //两位数的小时，24小时进制
        HH: {
          regex: match2,
          name: 'hours',
        },
        //小时，24小时进制
        H: {
          regex: match1to2,
          name: 'hours',
        },
        //两位数的小时，12小时进制
        hh: {
          regex: match2,
          name: 'hours',
        },
        //小时，12小时进制
        h: {
          regex: match1to2,
          name: 'hours',
        },
        //两位数的分钟
        mm: {
          regex: match2,
          name: 'minutes',
        },
        //分钟
        m: {
          regex: match1to2,
          name: 'minutes',
        },
        s: {
          regex: match1to2,
          name: 'seconds',
        },
        ss: {
          regex: match2,
          name: 'seconds',
        },
        //上午、下午
        tt: {
          regex: match2w,
          name: 't',
        },
        //上午、下午
        t: {
          regex: match1wto2w,
          name: 't',
        },
        //毫秒
        S: {
          regex: match1to3,
          name: 'millisecond',
        },
        //毫秒
        SS: {
          regex: match1to3,
          name: 'millisecond',
        },
        //毫秒
        SSS: {
          regex: match1to3,
          name: 'millisecond',
        },
      };

    return function (token: string, str: string, dateObj: any) {
      var result,
        part = map[token];
      if (part) {
        result = str.match(part.regex);
        if (result) {
          dateObj[part.name] = result[0];
          return result[0];
        }
      }
      return null;
    };
  })();

  /**
   * UTC
   */
  export const _yMd_UTC = "yyyy-MM-dd";
  export const _yMdHm_UTC = "yyyy-MM-dd'T'HH:mm'Z'";
  export const _yMdHms_UTC = "yyyy-MM-dd'T'HH:mm:ss'Z'";
  export const _yMdHmsS_UTC = "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'";
  /**
   * 横线
   */
  export const _yMd = "yyyy-MM-dd";
  export const _ms = "mm:ss";
  export const _Hms = "HH:mm:ss";
  export const _yMdHm = "yyyy-MM-dd HH:mm";
  export const _yMdHms = "yyyy-MM-dd HH:mm:ss";
  export const _yMdHmsS = "yyyy-MM-dd HH:mm:ss.SSS";

  /**
   * 日期格式化工具
   */
  const utils = new DateUtils();

  /**
   * 日期格式化
   *
   * @param value  时间
   * @param pattern 模式: yyyy-MM-dd HH:mm:ss
   * @returns 返回格式化后的字符串或null
   */
  export const fmt = (value: any, pattern: string = _yMdHms): string | null => utils.format(value, pattern);

  /**
   * 日期格式化  yyyy-MM-dd HH:mm:ss.SSS
   */
  export const fmtS = (value: any): string | null => fmt(value, _yMdHmsS);
  
  /**
   * 格式化当前日期  yyyy-MM-dd HH:mm:ss
   */
  export const fmtNow = (): string | null => fmt(Date.now(), _yMdHms);
  
  /**
   * 格式化当前日期  yyyy-MM-dd HH:mm:ss.SSS
   */
  export const fmtNowS = (): string | null => fmt(Date.now(), _yMdHmsS);

  /**
   * 日期格式化 yyyy-MM-dd
   */
  export const fmtDate = (value: any): string | null => fmt(value, _yMd);

  /**
   * 日期格式化 yyyy-MM-dd
   */
  export const fmtDateNow = (): string | null => fmtDate(Date.now());

  /**
   * 时间解析
   *
   * @param value  时间
   * @param pattern 模式: yyyy-MM-dd HH:mm:ss
   * @returns 返回Date或null
   */
  export const parse = (value: any, pattern: string = _yMdHms): Date | null => utils.parse(value, pattern);

  /**
   * 时间解析  yyyy-MM-dd HH:mm:ss.SSS
   */
  export const parseS = (value: any): Date | null => utils.parse(value, _yMdHmsS);

  /**
   * 时间解析  yyyy-MM-dd
   */
  export const parseDate = (value: any): Date | null => parse(value, _yMd);

}
//===========================================================================================================================


/**
 * 日志打印
 */
export namespace logger {
  /**
   * 日志等级
   */
  export enum Level {
    assert = 1, // console.assert();
    debug = 2, // console.debug();
    info = 3, // console.info();
    log = 4, // console.log();
    warn = 5, // console.warn();
    error = 6, // console.error();
    trace = 7, // console.trace();
    none = 1000, // print nothing
  }

  /**
   * 日志打印
   */
  export interface Logger {
    /**
     * 允许答应的日志等级
     */
    level: Level;
    /**
     * 默认的tag
     */
    tag: string;

    /**
     * 打印日志 Console.assert(...msg)
     *
     * @param msg 信息
     */
    assert(...msg: any): void;

    /**
     * 打印日志 Console.debug(...msg)
     *
     * @param msg 信息
     */
    debug(...msg: any): void;

    /**
     * 打印日志 Console.info(...msg)
     *
     * @param msg 信息
     */
    info(...msg: any): void;

    /**
     * 打印日志 Console.log(...msg)
     *
     * @param msg 信息
     */
    log(...msg: any): void;

    /**
     * 打印日志 Console.warn(...msg)
     *
     * @param msg 信息
     */
    warn(...msg: any): void;

    /**
     * 打印日志 Console.error(...msg)
     *
     * @param msg 信息
     */
    error(...msg: any): void;

    /**
     * 打印日志 Console.trace(...msg)
     *
     * @param msg 信息
     */
    trace(...msg: any): void;

  }

  /**
   * 转换打印信息
   */
  export interface MessageConverter {
    /**
     * @param {level} 日志等级
     * @param {tag}  标签
     * @param {msg}  信息
     */
    (level: string, tag: string, ...msg: any): any;
  }

  /**
   * 全局日志操作
   */
  export interface Global {
    /**
     * 允许打印的日志等级
     */
    level: Level;
    /**
     * 消息转换
     */
    convert: MessageConverter;
    /**
     * 打印函数
     */
    printer: Printer;
    /**
     * 日志打印的实现
     */
    log: Logger;
  }

  /**
   * 全局日志等级
   */
  export const global = <Global>{ level: Level.log };
  /**
   * 检查是否打印日志
   *
   * @param standard 标准
   * @param checked 被检查的等级
   * @returns 返回是否打印
   */
  export const isPrint = (standard: Level, checked: Level) => global.level <= checked && standard <= checked;

  /**
   * 转换打印信息
   *
   * @param tag TAG
   * @param msg 信息
   * @returns 返回转换的信息
   */
  export const converter = (level: string, tag: string, ...msg: any): any => {
    //@ts-ignore
    if (typeof uni !== 'undefined') {
      // 如果是uni环境，输出字符串
      const arr: any[] = [];
      msg.forEach((el: any) => {
        if (el instanceof ArrayBuffer) {
          arr.push(`ArrayBuffer[${ab2hex(el)}]`);
        } else if (Array.isArray(el)) {
          arr.push(`[${el.join(', ')}]`);
        } else if (el instanceof Error) {
          arr.push(`${el.name}[ msg: ${el.message}, stack: ${el.stack} ]`);
        } else if (typeof el == 'object') {
          arr.push(JSON.stringify(el));
        } else {
          arr.push(el);
        }
      });
      return `[${processEnv.getType()}] ${level} [${tag}] ==>: ${arr.join(' ')}`;
    }
    //@ts-ignore
    if ((typeof window == 'undefined' || typeof document == 'undefined') && typeof process !== 'undefined' && process.versions.node) {
      // nodejs环境
      let _date = dateUtils.fmt(Date.now(), 'yyyy-MM-dd HH:mm:ss.SSS')
      return [`${_date} [${processEnv.getType()}] ${level} [${tag}] ==>: `, ...msg];
    }
    //@ts-ignore
    if (typeof window !== 'undefined' || typeof document !== 'undefined') {
      // 浏览器环境
      let _date = dateUtils.fmt(Date.now(), 'yyyy-MM-dd HH:mm:ss.SSS')
      return [`${_date} [${processEnv.getType()}] ${level} [${tag}] ==>: `, ...msg];
    }
    return [`[${processEnv.getType()}] ${level} [${tag}] ==>: `, ...msg];
  };

  /**
   * 打印函数
   */
  export interface Printer {
    /**
     * 打印
     *
     * @param current 输出等级
     * @param level 当前日志等级
     * @param tag 标记
     * @param msg 消息
     */
    (current: Level, level: Level, tag: string, ...msg: any): void;
  }

  /**
   * 打印日志
   *
   * @param current 输出等级
   * @param level 当前日志等级
   * @param tag 标记
   * @param msg 消息
   */
  export const print = <Printer>(current: Level, level: Level, tag: string, ...msg: any) => {
    if (isPrint(level, current)) {
      const info = global.convert(levelTag(current), tag, ...msg);
      if (Array.isArray(info)) {
        consoleFn(current)(...info);
      } else {
        consoleFn(current)(info);
      }
    }
  };

  /**
   * 等级标签
   *
   * @param level 日志等级
   * @returns 返回日志等级的标签
   */
  export const levelTag = (level: Level): string => {
    switch (level) {
      case Level.assert:
        return 'assert';
      case Level.debug:
        return 'debug';
      case Level.info:
        return 'info';
      case Level.log:
        return 'log';
      case Level.warn:
        return 'warn';
      case Level.error:
        return 'error';
      case Level.trace:
        return 'trace';
      default:
        return '';
    }
  };

  /**
   * 打印函数
   *
   * @param level 日志等级
   * @returns 返回 console 的函数
   */
  export const consoleFn = (level: Level): Function => {
    switch (level) {
      case Level.assert:
        return console.assert;
      case Level.debug:
        return console.debug;
      case Level.info:
        return console.info;
      case Level.log:
        return console.log;
      case Level.warn:
        return console.warn;
      case Level.error:
        return console.error;
      case Level.trace:
        return console.trace;
      default:
        return console.log;
    }
  };

  /**
   * 日志打印默认实现
   */
  export class SimpleLogger implements Logger {
    constructor(public tag: string, public level: Level = Level.none) { }

    assert(...msg: any): void {
      global.printer(Level.assert, this.level, this.tag, ...msg);
    }

    debug(...msg: any): void {
      global.printer(Level.debug, this.level, this.tag, ...msg);
    }

    info(...msg: any): void {
      global.printer(Level.info, this.level, this.tag, ...msg);
    }

    log(...msg: any): void {
      global.printer(Level.log, this.level, this.tag, ...msg);
    }

    warn(...msg: any): void {
      global.printer(Level.warn, this.level, this.tag, ...msg);
    }

    error(...msg: any): void {
      global.printer(Level.error, this.level, this.tag, ...msg);
    }

    trace(...msg: any): void {
      global.printer(Level.trace, this.level, this.tag, ...msg);
    }

  }

  /**
   * 日志代理
   */
  export class LoggerProxy implements Logger {

    constructor(public logger: Logger) { }

    /**
     * 全局日志对象
     */
    global() {
      return logger.global;
    }

    set tag(tag: string) {
      this.logger.tag = tag;
    }

    get tag() {
      return this.logger.tag;
    }

    set level(level: Level) {
      this.logger.level = level;
    }

    get level() {
      return this.logger.level;
    }

    assert(...msg: any): void {
      this.logger.assert(...msg);
    }

    debug(...msg: any): void {
      this.logger.debug(...msg);
    }

    info(...msg: any): void {
      this.logger.info(...msg);
    }

    log(...msg: any): void {
      this.logger.log(...msg);
    }

    warn(...msg: any): void {
      this.logger.warn(...msg);
    }

    error(...msg: any): void {
      this.logger.error(...msg);
    }

    trace(...msg: any): void {
      this.logger.trace(...msg);
    }
  }

  /**
   * 创建日志代理
   *
   * @param tag 标志
   * @param level 日志等级
   * @returns 返回日志代理
   */
  export const newProxy = (tag: string, level: Level = Level.warn) => new LoggerProxy(new SimpleLogger(tag, level));

  // 全局日志打印
  global.log = newProxy('logger', Level.warn);
  global.convert = converter;
  global.printer = print;


  // =====================================================================================================================
  // =====================================================================================================================
  // =====================================================================================================================

  /**
   * ArrayBuffer 转换为16进制
   *
   * @param buffer ArrayBuffer
   * @returns 返回16进制字符串
   */
  const ab2hex = (buffer: ArrayBuffer) => {
    let u8a = new Uint8Array(buffer);
    return Array.prototype.map.call(u8a, (bit) => ('00' + bit.toString(16)).slice(-2)).join('');
  };

}


//===========================================================================================================================


/**
 * 二进制工具类
 */
export class BinaryHelper {
  /**
   * 是否支持 TextEncoder、TextDecoder
   */
  static hasTextCodec: boolean;

  static {
    try {
      //@ts-ignore
      if (typeof TextEncoder == 'undefined') {
        BinaryHelper.hasTextCodec = false;
      } else {
        BinaryHelper.hasTextCodec = new TextEncoder() != null && new TextDecoder('utf-8') != null;
      }
    } catch (err) {
      BinaryHelper.hasTextCodec = false;
    }
  }

  /**
   * 数组拷贝
   *
   * @param src 源数组
   * @param srcPos 源数组的开始位置
   * @param dest 目标数组
   * @param destPos 目标数组的开始位置
   * @param len 拷贝的长度
   * @returns 返回拷贝后的数组
   */
  arraycopy(src: Array<any> | any[], srcPos: number, dest: Array<any> | any[], destPos: number, len: number): number[] {
    if (!dest) {
      dest = new Array(len);
      destPos = 0;
    }
    for (let i = 0; i < len; i++) {
      dest[destPos + i] = src[srcPos + i];
    }
    return dest;
  }

  /**
   * 转换成 number[]
   *
   * @param src 数据源
   * @returns 返回转换后的 number[]
   */
  asNumberArray(src: number[] | Array<number> | Uint8Array | ArrayBuffer): number[] {
    if (typeof src === 'undefined') {
      return [];
    }
    if (src instanceof Array) {
      return src;
    }
    if (src instanceof ArrayBuffer) {
      return [...new Uint8Array(src)];
    }
    if (src instanceof Uint8Array) {
      return [...src];
    }
    return src as any;
  }

  /**
   * 转换成 number[]
   *
   * @param src 数据源
   * @returns 返回转换后的 number[]
   */
  asUint8Array(src: number[] | Array<number> | Uint8Array | ArrayBuffer): Uint8Array {
    if (typeof src === 'undefined') {
      return new Uint8Array([]);
    }
    if (src instanceof Uint8Array) {
      return src;
    }
    if (src instanceof Array) {
      return new Uint8Array(src);
    }
    if (src instanceof ArrayBuffer) {
      return new Uint8Array(src);
    }
    return src as any;
  }

  /**
   * 转换成 ArrayBuffer
   *
   * @param src 数据源
   * @returns 返回转换后的 ArrayBuffer
   */
  asArrayBuffer(src: number[] | Array<number> | Uint8Array | ArrayBuffer): ArrayBuffer {
    if (src instanceof ArrayBuffer) {
      return src;
    }
    if (src instanceof Uint8Array) {
      //@ts-ignore
      return src.buffer.byteLength != src.length ? src.buffer.slice(0, src.length) : src.buffer;
    }
    if (src instanceof Array) {
      return new Uint8Array(src).buffer;
    }
    return src as ArrayBuffer;
  }

  /**
   * 将字符串转换为字符数组
   *
   * @param str 字符串
   * @returns 返回转换后的字符数组
   */
  toCharArray(str: string): number[] {
    if (!str) return [];
    let array = <number[]>[];
    for (let i = 0, len = str.length; i < len; i++) {
      array[i] = str.charCodeAt(i);
    }
    return array;
  }

  /**
   * 转换为 UTF-8 的字节数据
   *
   * @param str 字符串
   * @returns 返回转换后的二进制数据
   */
  encodeUTF8(str: string): ArrayBuffer {
    const chars = this.toCharArray(str);
    const ui8a = new Uint8Array(new ArrayBuffer(chars.length * 4));
    let offset = 0;
    for (let i = 0, len = chars.length, code; i < len; i++) {
      code = chars[i];
      if (code < 0x80) {
        ui8a[offset++] = code;
      } else if (code < 0x800) {
        ui8a[offset++] = 0xc0 | (code >> 6);
        ui8a[offset++] = 0x80 | (code & 0x3f);
      } else if (code < 0x10000) {
        ui8a[offset++] = 0xe0 | (code >> 12);
        ui8a[offset++] = 0x80 | ((code >> 6) & 0x3f);
        ui8a[offset++] = 0x80 | (code & 0x3f);
      } else {
        ui8a[offset++] = 0xf0 | (code >> 18);
        ui8a[offset++] = 0x80 | ((code >> 12) & 0x3f);
        ui8a[offset++] = 0x80 | ((code >> 6) & 0x3f);
        ui8a[offset++] = 0x80 | (code & 0x3f);
      }
    }
    return this.asArrayBuffer(ui8a.subarray(0, offset));
  }

  /**
   * 将字符串转换为字节数组
   *
   * @param {String} str 字节数据
   */
  strToBytes(str: string): ArrayBuffer {
    return this.encodeUTF8(str);
  }

  /**
   * 将二进制字符串转换成Unicode字符串
   *
   * @param {number[]|Buffer|Array} bytes 字节数组
   */
  bytesToStr(bytes: number[] | Array<number> | Uint8Array | ArrayBuffer, charset = 'utf-8'): string {
    bytes = this.asArrayBuffer(bytes);
    if (BinaryHelper.hasTextCodec) {
      // 支持 TextDecoder
      let textDecoder = new TextDecoder(charset);
      return textDecoder.decode(bytes);
    }
    let dv = new DataView(bytes);
    let u8a = new Uint8Array(bytes.byteLength);
    u8a.forEach((v, i, arr) => (arr[i] = dv.getUint8(i)));
    let array = <string[]>[];
    for (let i = 0; i < u8a.length; i++) {
      let bin = u8a[i].toString(2);
      let v = bin.match(/^1+?(?=0)/);
      if (v && bin.length == 8) {
        let bytesLength = v[0].length;
        let store = u8a[i].toString(2).slice(7 - bytesLength);
        for (let st = 1; st < bytesLength; st++) {
          store += u8a[st + i].toString(2).slice(2);
        }
        array.push(String.fromCharCode(parseInt(store, 2)));
        i += bytesLength - 1;
      } else {
        array.push(String.fromCharCode(u8a[i]));
      }
    }
    return array.join('');
  }

  /**
   * base64字符串转为ArrayBuffer
   *
   * @param base64 base64字符串
   * @returns 返回ArrayBuffer
   */
  base64ToArrayBuffer(base64: string): ArrayBuffer {
    const binStr = atob(base64); // 解码 Base64 字符串
    const length = binStr.length;
    const bytes = new Uint8Array(length);
    for (let i = 0; i < length; i++) {
      bytes[i] = binStr.charCodeAt(i); // 将每个字符的 ASCII 值存入 TypedArray
    }
    return bytes.buffer; // 返回 ArrayBuffer 对象
  }

  /**
   * 16进制字符串转换为二进制数组
   *
   * @param {String} hex 16进制字符串
   */
  hexToBytes(hex: string): number[] {
    if (hex.length % 2 != 0) {
      throw new Error('不是16进制数据: ' + hex);
    }

    let array = <number[]>[];
    for (let i = 0; i < hex.length; i += 2) {
      array.push(parseInt(hex.substring(i, i + 2), 16));
    }
    return array;
  }

  /**
   * 字节数组转换为16进制
   *
   * @param {Array<number>|Uint8Array|ArrayBuffer} bytes 字节数组
   * @param {boolean} trim 是否清除空格
   */
  bytesToHex(bytes: Array<number> | Uint8Array | ArrayBuffer, trim = false): string {
    if (typeof bytes === 'undefined') return '';
    bytes = this.asNumberArray(bytes);
    let array = <string[]>[];
    for (let i = 0, len = bytes.length, tmp; i < len; i++) {
      tmp = (bytes[i] & 0xff).toString(16);
      if (tmp.length == 1) {
        array.push('0');
      }
      tmp = tmp.toUpperCase();
      if (!(trim && tmp === 'FF')) {
        array.push(tmp);
      }
    }
    return array.join('');
  }

  /**
   * 将数字转换为bit数组
   * 
   * @param value 数值
   * @param bits bit 数，默认至少8位
   * @returns 返回bit数组
   */
  numberToBinary(value: number, bits?: number): number[] {
    let buf: number[] = [];
    let v = value;
    let byteCount = (bits || 8) / 8;
    do {
      byteCount--;
      for (let i = 0; i < 8; i++) {
        buf.push(v & 1 ? 1 : 0);
        v = v >> 1;
      }
    } while (v != 0 && byteCount > 0);
    return buf;
  }

  /**
   * 将数字转换为bit字符串
   * 
   * @param value 数值
   * @param bits bit 数，默认至少8位
   * @returns 返回bit字符串
   */
  numberToBinaryStr(value: number, bits?: number): string {
    return this.numberToBinary(value, bits).join('');
  }

  /**
   * 往数组中push整数数据
   *
   * @param {Array<number>} bytes 原字节数组
   * @param {Number|String|Array<number>} payload  push的数据
   */
  pushBytes(bytes: Array<number>, payload: Number | String | Array<number>) {
    if (payload instanceof Number) {
      bytes.push((payload as Number).valueOf());
    } else if (payload instanceof String) {
      bytes.push(parseInt(payload.toString()));
    } else if (payload.length) {
      payload.forEach((v) => this.pushBytes(bytes, v));
    } else {
      if (typeof payload === 'number') {
        bytes.push(payload);
      } else if (typeof payload === 'string') {
        bytes.push(parseInt(payload));
      } else {
        throw new Error('不支持的类型数据: ' + JSON.stringify(payload));
      }
    }
  }

  /**
   * 将IP和端口转换为字节数组
   *
   * @param {string} ip IP地址
   * @param {number} port 端口
   * @param {boolean} bigEndian 端口是否为大端存储，默认为小端存储
   */
  hostToBytes(ip: string, port: number, bigEndian = false) {
    let array = <number[]>[];
    let splits = (ip + '').split('.');
    splits.forEach((v) => array.push(parseInt(v) & 0xff));
    if (port) {
      if (bigEndian) {
        // 大端存储
        array.push((port >> 8) & 0xff); // 端口高位
        array.push(port & 0xff); // 端口低位
      } else {
        // 小端存储
        array.push(port & 0xff); // 端口低位
        array.push((port >> 8) & 0xff); // 端口高位
      }
    }
    return array;
  }

  /**
   * 数值转换成字节数组
   *
   * @param num 数值
   * @param bit  位长度: 8/16/32/64
   * @param bigEndian 是否为大端
   */
  numberToBytes(num: number, bit: number, bigEndian = true): number[] {
    if (![8, 16, 32, 64].includes(bit)) {
      throw new Error('错误的字节位数(8/16/32/64): ' + bit);
    }
    let size = Math.floor(bit / 8);
    let bytes = <number[]>[];
    for (let i = 0; i < size; i += 1) {
      // 大端存储：高位在前，低位在后  数值先高字节位移，后低字节
      // 小端存储：低位在前，高位在后  数值先取低字节，后高字节依次右移
      bytes.push((bigEndian ? num >> (bit - 8 - i * 8) : num >> (i * 8)) & 0xff);
    }
    return bytes;
  }

  /**
   * 字节数组转换成整数
   *
   * @param bytes  字节数组
   * @param bigEndian  大端
   * @param signed 是否为有符号整数
   * @return 返回一个整数
   */
  bytesToNumber(bytes: Array<number> | Uint8Array | ArrayBuffer, bigEndian = true, signed = false): number {
    bytes = this.asNumberArray(bytes);
    // 大端存储：高位在前，低位在后
    // 小端存储：低位在前，高位在后
    let value = 0;
    // 正数的原码，高位为0，反码/补码均与原码相同；
    // 负数的原码：高位为1, 其他为正数的原码；反码是除符号位，其它按位取反；补码在反码的基础上 + 1
    if (bigEndian) {
      if (signed && (bytes[0] & 0b10000000) >> 7 == 1) {
        for (let b of bytes) {
          value <<= 8;
          value |= ~b & 0xff;
        }
        value = -value - 1;
      } else {
        for (let b of bytes) {
          value <<= 8;
          value |= b & 0xff;
        }
      }
    } else {
      if (signed && (bytes[bytes.length - 1] & 0b10000000) >> 7 == 1) {
        for (let i = bytes.length - 1; i >= 0; i--) {
          value <<= 8;
          value |= ~bytes[i] & 0xff;
        }
        value = -value - 1;
      } else {
        for (let i = bytes.length - 1; i >= 0; i--) {
          value <<= 8;
          value |= bytes[i] & 0xff;
        }
      }
    }
    return value;
  }

  /**
   * 字节数组转换成数字数组
   *
   * @param bytes  字节数组
   * @param bit 每一位的大小: 8/16/32/64  分別对应 1/2/4/8 个字节
   * @param bigEndian  大端
   * @param signed 是否为有符号整数
   * @param skipBefore 执行前跳过的字节数
   * @param skipAfter 执行后跳过的字节数
   * @return 返回一个整数
   */
  bytesToNumberArray(bytes: Array<number> | Uint8Array | ArrayBuffer, bit: number, bigEndian = true, signed = false, skipBefore = 0, skipAfter = 0): number[] {
    if (![8, 16, 32, 64].includes(bit)) {
      throw new Error('错误的字节位数(8/16/32/64): ' + bit);
    }
    bytes = this.asNumberArray(bytes);
    let size = bit / 8;
    let array = new Array<number>(bytes.length / (size + skipBefore + skipAfter));
    for (let i = 0, j = 0; i < bytes.length; i += size) {
      i += skipBefore;
      array[j++] = this.bytesToNumber(bytes.slice(i, i + size), bigEndian, signed);
      i += skipBefore;
    }
    return array;
  }

  /**
   * 整数转换成16进制字符串
   *
   * @param bytes  字节
   * @param bitSize  字节大小: 8/16/32/64
   * @param bigEndian 是否为大端存储
   * @param upperCase 是否为大写字母
   * @return 返回一个16进制字符串
   */
  numberToHex(value: number, bitSize: number, bigEndian = true): string {
    let bytes = this.numberToBytes(value, bitSize, bigEndian);
    return this.bytesToHex(bytes, false);
  }

  /**
   * 16进制字符串转换成整数
   *
   * @param hex  16进制字符串
   * @param order  字节序
   * @param signed 是否为有符号整数
   * @return 返回一个整数
   */
  hexToNumber(hex: string, bigEndian = true, signed = false) {
    let bytes = this.hexToBytes(hex);
    return this.bytesToNumber(bytes, bigEndian, signed);
  }

  /**
   * 整形转单精度浮点数
   *
   * @param value 可转换为float的整数值
   * @returns 返回float值
   */
  intBitsToFloat(value: number) {
    const buffer = new ArrayBuffer(4);
    const intArray = new Int32Array(buffer);
    const floatArray = new Float32Array(buffer);
    intArray[0] = value;
    return floatArray[0];
  }

  /**
   * 单精度浮点数转为整形
   *
   * @param value 单浮点数
   * @returns 返回转换后的整形
   */
  floatToIntBits(value: number) {
    const buffer = new ArrayBuffer(4);
    const floatArray = new Float32Array(buffer);
    const intArray = new Uint32Array(buffer);
    floatArray[0] = value;
    return intArray[0];
  }

  /**
   * 长整形转双精度浮点数
   *
   * @param value 可转换为double的整数值
   * @returns 返回double值
   */
  longBitsToDouble(value: number) {
    const buffer = new ArrayBuffer(8);
    const intArray = new BigInt64Array(buffer);
    const floatArray = new Float64Array(buffer);
    intArray[0] = BigInt(value);
    return floatArray[0];
  }

  /**
   * 双精度浮点数转为长整形
   *
   * @param value 双浮点数
   * @returns 返回转换后的长整形
   */
  doubleToLongBits(value: number) {
    const buffer = new ArrayBuffer(8);
    const doubleArray = new Float64Array(buffer);
    const longArray = new BigInt64Array(buffer);
    doubleArray[0] = value;
    return longArray[0];
  }

  /**
   * 将浮点数转换为16进制字符串
   *
   * @param float32 浮点数
   * @returns 返回转换后的16进制字符串
   */
  float32ToHex(float32: number): string {
    const getHex = (i: number) => ('00' + i.toString(16)).slice(-2);
    let view = new DataView(new ArrayBuffer(4));
    view.setFloat32(0, float32);
    return Array.apply(null, { length: 4 } as any)
      .map((_, i) => getHex(view.getUint8(i)))
      .join('');
  }

  /**
   * 将浮点数转换为2进制字符串
   *
   * @param float32 浮点数
   * @returns 返回转换后的2进制字符串
   */
  float32ToBin(float32: number): string {
    const HexToBin = (hex: string) => parseInt(hex, 16).toString(2).padStart(32, '0');
    const getHex = (i: number) => ('00' + i.toString(16)).slice(-2);
    let view = new DataView(new ArrayBuffer(4));
    view.setFloat32(0, float32);
    return HexToBin(
      Array.apply(null, { length: 4 } as any)
        .map((_, i) => getHex(view.getUint8(i)))
        .join(''),
    );
  }

  /**
   * 16进制转换为浮点数
   *
   * @param str 16进制字符串
   * @param decimalBits 小数点后保留几位
   * @param floor 是否向下取整
   * @returns 返回转换后的值
   */
  hexToFloat32(str: string, decimalBits = -1, floor = false): number {
    let int = parseInt(str, 16);
    if (int > 0 || int < 0) {
      let sign = int >>> 31 ? -1 : 1;
      let exp = ((int >>> 23) & 0xff) - 127;
      let mantissa = ((int & 0x7fffff) + 0x800000).toString(2);
      let float32 = 0;
      for (let i = 0; i < mantissa.length; i += 1) {
        float32 += parseInt(mantissa[i]) ? Math.pow(2, exp) : 0;
        exp--;
      }
      return this.decimal(float32 * sign, decimalBits, floor);
    } else return 0;
  }

  /**
   * 2进制转换为浮点数
   *
   * @param str 2进制字符串
   * @param decimalBits 小数点后保留几位
   * @param floor 是否向下取整
   * @returns 返回转换后的值
   */
  binToFloat32(str: string, decimalBits = -1, floor = false): number {
    let int = parseInt(str, 2);
    if (int > 0 || int < 0) {
      let sign = int >>> 31 ? -1 : 1;
      let exp = ((int >>> 23) & 0xff) - 127;
      let mantissa = ((int & 0x7fffff) + 0x800000).toString(2);
      let float32 = 0;
      for (let i = 0; i < mantissa.length; i += 1) {
        float32 += parseInt(mantissa[i]) ? Math.pow(2, exp) : 0;
        exp--;
      }
      return this.decimal(float32 * sign, decimalBits, floor);
    } else return 0;
  }

  /**
   * 浮点数的参数
   */
  decimal(value: number, decimalBits = -1, floor = false): number {
    let delta = this.delta(decimalBits);
    return decimalBits > 0 ? (floor ? Math.floor(value * delta) / delta : Math.round(value * delta) / delta) : value;
  }

  /**
   * 浮点数的参数
   */
  delta(bits: number): number {
    let delta = 1;
    for (let i = 0; i < bits; i++) {
      delta *= 10;
    }
    return delta;
  }

  /**
   * 解析波形
   *
   * @param data      数据
   * @param start     开始的位置
   * @param end       结束的位置
   * @param pos       每组位置
   * @param size      每组的数量
   * @param perOffset 每个点的偏移量
   * @param step      每组的步长，比如：28个字节一个循环
   * @param bigEndian  大端
   * @param signed 是否为有符号整数
   * @return 返回解析后的数据
   */
  parseWave(data: number[], start: number = 0, end: number = data.length, pos: number, size: number, perOffset: number, step: number, bigEndian = true, signed = false): number[] {
    // (600 - 0) / 24 * size = 25 * size = 400 // 单导
    // (600 - 0) / 24 * 8 = 25 * 8 = 200 // 单导
    // (600 - 0) / 24 * size = 25 * size = 400 // 6导
    // (600 - 0) / 24 * 8 = 25 * 8 = 200 // 6导
    let wave = new Array<number>(((end - start) / step) * size);
    let buf = [];
    for (let i = start, j = 0; i < end; i += step) {
      for (let k = 0; k < size; k++, j++) {
        buf[0] = data[i + 2 * k + k * perOffset + pos];
        buf[1] = data[i + 1 + 2 * k + k * perOffset + pos];
        wave[j] = this.bytesToNumber(buf, bigEndian, signed);
      }
    }
    return wave;
  }

  /**
   * 判断两个数据是否相等
   *
   * @param src 源数组
   * @param srcPos 源数组开始的位置
   * @param dest 目标数组
   * @param destPos 目标数组开始的位置
   * @param len 比较的长度
   * @returns 返回判断的结果
   */
  isEquals(src: any[], srcPos: number, dest: any[], destPos: number, len: number) {
    if (src.length < len || dest.length < len) {
      return false;
    }
    for (let i = 0; i < len; i++) {
      if (src[i + srcPos] !== dest[i + destPos]) {
        return false;
      }
    }
    return true;
  }

  /**
   * ArrayBuffer 转换为16进制
   *
   * @param buffer ArrayBuffer
   * @returns 返回16进制字符串
   */
  ab2hex(buffer: ArrayBuffer) {
    let u8a = new Uint8Array(buffer);
    return Array.prototype.map.call(u8a, (bit) => ('00' + bit.toString(16)).slice(-2)).join('');
  }
}

export const binary = new BinaryHelper();

/**
 * 字节数据缓冲区
 */
export class ByteBuf {
  private _buf: number[] = [];

  clear() {
    this._buf = this._buf.length > 0 ? [] : this._buf;
  }

  /**
   * 返回数据长度
   */
  size(): number {
    return this._buf.length;
  }

  /**
   * 添加数据
   *
   * @param data 数据
   * @returns  返回添加后的长度
   */
  write(data: number[] | Array<number> | Uint8Array): number {
    return this._buf.push(...data);
  }

  /**
   * 读取数据
   *
   * @param start 开始的位置
   * @param len 长度
   * @param removed 是否移除读取的数据
   * @returns  返回读取的数组
   */
  read(start: number = 0, len: number = this.size(), removed = true): number[] {
    if (this.size() <= 0) {
      return [];
    }
    if (removed) {
      return this._buf.splice(start, len);
    }
    return this._buf.slice(start, len);
  }

  /**
   * 查找匹配数据的索引
   *
   * @param segment 检查的数据，如：[0x55, 0xaa]
   * @returns 返回索引的下标
   */
  find(segment: number[] | Array<number> | Uint8Array, offset = 0): number {
    const head = segment.slice(0, 1)[0];
    for (let start = offset; this._buf.length >= start + segment.length;) {
      start = findIndexOf<number>(this._buf, start, (v) => v == head);
      if (start < 0) {
        return -1;
      }
      let flag = true;
      for (let k = 0; k < segment.length; k++) {
        if (this._buf[start + k] != segment[k]) {
          flag = false;
          break;
        }
      }
      if (flag) {
        return start;
      }
      start++;
    }
    return -1;
  }
}

export function findIndexOf<T>(array: Array<T>, start: number, predicate: ArrayPredicate<T>) {
  for (let i = start; i < array.length; i++) {
    if (predicate(array[i], i, array)) {
      return start;
    }
  }
  return -1;
}

/**
 * 获取验证码byte数组，基于Modbus CRC16的校验算法
 */
export function CRC16(data: Array<number> | number[], start: number = 0, len: number = data.length, bigEndian = true) {
  // 预置 1 个 16 位的寄存器为十六进制FFFF, 称此寄存器为 CRC寄存器。
  let crc = 0xffff;
  for (let i = 0; i < len; i++) {
    let b = data[start + i];
    // 把第一个 8 位二进制数据 与 16 位的 CRC寄存器的低 8 位相异或, 把结果放于 CRC寄存器
    crc = (crc & 0xff00) | ((crc & 0x00ff) ^ (b & 0xff));
    for (let j = 0; j < 8; j++) {
      // 把 CRC 寄存器的内容右移一位( 朝低位)用 0 填补最高位, 并检查右移后的移出位
      if ((crc & 0x0001) > 0) {
        // 如果移出位为 1, CRC寄存器与多项式A001进行异或
        crc = crc >> 1;
        crc = crc ^ 0xa001;
      }
      // 如果移出位为 0,再次右移一位
      else crc = crc >> 1;
    }
  }
  return binary.numberToBytes(crc & 0xffff, 16, bigEndian);
}


//===========================================================================================================================

/**
 * 多线程
 * 
 * 需要在 index.html 的<head>标签内添加: worker-src 'self' 'unsafe-inline' * blob:; 
 * 
 * <p>
 * 如: <meta http-equiv="Content-Security-Policy" content="script-src 'self' 'unsafe-inline'; worker-src 'self' 'unsafe-inline' * blob:;" />
 * </p>
 */
export namespace thread {

  /**
   * 检查是否在主线程中
   */
  export function isMainThread() {
    if (self && self?.constructor?.name === "DedicatedWorkerGlobalScope") {
      return false; // 在 Worker 中
    } else if (typeof window != 'undefined') {
      return true; // 在主线程中
    } else {
      return undefined; // 无法确定线程环境
    }
  }

  /**
   * 创建工作线程
   * 
   * @param func 函数 (function(){ 在函数处理业务 }).toString()
   * @returns 返回工作线程
   */
  export function create(func: Function | string, tag = 'worker.js', level = logger.Level.debug) {
    let blob = new Blob([`
    (function(){
      try {
        if (typeof self['exportModule'] == 'undefined') {
          self['exportModule'] = function (src, dest) {
            const _exports_ = { ...src };
            for (let key in _exports_) {
              if (key !== 'default' && key !== '__esModule') {
                dest[key] = _exports_[key];
              }
            }
            return dest;
          }
        }

        const core = require('@benefitjs/core');
        self.core = core;
        self['exportModule'](core, self);//导出 core 模块下的所有子模块
        
        try {
          // 日志模块
          self.logger.global.level = ${level};
          self.log = self.logger.newProxy('${tag}', ${level});
        } catch(e) {
          console.error('warn --->:', e);
        } finally {
          (${func.toString()})();
        }
      } catch(e) {
        console.error(e);
      }
    })()
    `], { type: 'application/javascript' });
    let url = window.URL.createObjectURL(blob);
    let worker = new Worker(url, { type: 'module' });
    return worker;
  }

  export function createTimer(level = logger.Level.debug) {
    return create(() => {
      const channel = new MessageChannel();
      function isCloneable(obj: any) {
        try {
          // 尝试通过MessageChannel克隆
          channel.port1.postMessage(obj);
          return true;
        } catch (e) {
          return false;
        }
      }

      //@ts-ignore
      const printer = self['exportModule'](console, {});
      //@ts-ignore
      self.printer = printer; // 保留原始 console 对象

      try {//日志处理
        function copy(obj: any) {//拷贝对象
          const target = <any>{};
          let v;
          for (const key in obj) {
            v = obj[key];
            target[key] = typeof v === 'function' ? 'function' : (v ? String(v) : v); // 函数转换为字符串
          }
          return target;
        }
        const map: Function = (...args: any[]) => args.map(a => isCloneable(a) ? a : copy(a));
        console.debug = (...args) => self.postMessage({ type: 'log', level: 'debug', msg: map(...args) });
        console.log = (...args) => self.postMessage({ type: 'log', level: 'log', msg: map(...args) });
        console.info = (...args) => self.postMessage({ type: 'log', level: 'info', msg: map(...args) });
        console.warn = (...args) => self.postMessage({ type: 'log', level: 'warn', msg: map(...args) });
        console.error = (...args) => self.postMessage({ type: 'log', level: 'error', msg: map(...args) });
        console.trace = (...args) => self.postMessage({ type: 'log', level: 'trace', msg: map(...args) });
        console.assert = (...args) => self.postMessage({ type: 'log', level: 'assert', msg: map(...args) });
      } catch (err) {
        //ignore
      }


      try {
        //@ts-ignore
        const log = self.log as logger.Logger;
        var safeEval: Function
        try {
          //@ts-ignore
          safeEval = require('safe-eval');
          log.info('[worker] 使用 safe-eval 模块执行任务代码');
        } catch (e) {
          log.warn('[worker] 建议安装 safe-eval 模块: npm install safe-eval');
          safeEval = eval;
        }

        self.addEventListener('message', (event) => {
          log.info('[worker] message =>:', event);
          const { type, id, interval, fun } = event.data;
          let timerId: any = self[id] || null; // 获取定时器 ID 
          if (type === 'start') {
            if (timerId) clearInterval(timerId); // 避免重复
            //@ts-ignore
            const fn = safeEval(`${fun}`, { self, console, log, ...self['core'] });
            self[id] = fn;
            timerId = setInterval(() => {
              try {
                //@ts-ignore
                let result = self[id]();
                self.postMessage({ id, type: 'tick', data: result });
              } catch (err) {
                self.postMessage({ id, type: 'error', error: (err as any).toString() });
              }
            }, interval);
          }
          if (type === 'stop') {
            clearInterval(timerId);
            delete self[id]; // 清除定时器 ID
            self.postMessage({ id, type: 'stopped' });
          }
        });

        self.addEventListener('error', (event) => {
          log.error('[worker] error =>:', event);
        });

        self.addEventListener('abort', (event) => {
          log.info('[worker] abort =>:', event);
        });

      } catch (e) {
        console.error(e);
      }
    }, 'WorkerTimer', level);
  }

  /**
   * 工作线程定时器
   * 
   * @param level 日志等级
   */
  export class WorkerTimer {

    private worker: Worker;
    private idIndexer: number;
    private readonly callbacks: Map<number, Task> = new Map();

    public readonly log = logger.newProxy('WorkerTimer', logger.Level.info);

    constructor(level: logger.Level = logger.Level.debug) {
      this.worker = createTimer(level = level);
      this.idIndexer = 0;
      this.log.level = level;

      this.worker.onmessage = (event) => {
        const { id, type, data, error } = event.data;
        if (type === 'log') {
          //@ts-ignore
          console[event.data.level](...event.data.msg); //打印日志
          return;
        }

        const cb = this.callbacks.get(id);
        if (!cb) return;
        if (type === 'tick') cb.onTick && cb.onTick(data);
        else if (type === 'stopped') cb.onStop && cb.onStop();
        else if (type === 'error') cb.onError && cb.onError(error);
        else this.log.warn(`未处理的消息类型: ${type}，ID: ${id}`, data);
      };
    }

    /**
     * 开始一个新任务
     * 
     * @param task 任务对象
     * @returns 任务 ID
     */
    start(task: Task) {
      const id = ++this.idIndexer;
      this.callbacks.set(id, task);
      this.worker.postMessage({
        type: 'start',
        id,
        interval: task.interval,
        fun: task.fun.toString()
      });
      return id;
    }

    /**
     * 停止任务
     * 
     * @param id 任务 ID
     */
    stop(id: number) {
      this.worker.postMessage({ type: 'stop', id });
      this.callbacks.delete(id);
    }

    /**
     * 终止工作线程
     */
    terminate() {
      this.callbacks.forEach((task, id) => this.stop(id));
      this.worker.terminate();
    }

  }

  /**
   *任务
   */
  export interface Task {
    /**
     * ID
     */
    id: number;
    /**
     * 间隔时间
     */
    interval: number;
    /**
     * 异步函数
     */
    fun: Function;
    /**
     * 每次执行任务时的回调
     */
    onTick?: Function;
    /**
     * 任务执行出错时的回调
     */
    onError?: Function;
    /**
     * 任务停止时的回调
     */
    onStop?: Function;
  }

}

// 代码 demo =============================================================================
`
let worker = thread.create(function(){
  const core = require('@benefitjs/core');
  // 日志模块
  const logger = core['logger']
  const utils = core['utils']
  /**
   * 日志打印
   */
  const log = logger.newProxy('worker', logger.Level.debug);
  logger.global.level = logger.Level.debug;

  addEventListener('message', (event) => { 
    log.info('[worker] message =>:', event);
    setTimeout(() => self.postMessage('[worker -> main] send ==>: ' + utils.dateFmt(Date.now())), 1000);
  });
  addEventListener('error', (event) => { log.info('[worker] error =>:', event); });
  addEventListener('abort', (event) => { log.info('[worker] abort =>:', event); });

}.toString());
worker.onmessage = function(event) {
  log.info('[main] onmessage ==>:', event.data);
}
worker.onmessageerror = function(event) {
  log.error('[main] onmessageerror ==>:', event);
}
worker.onerror = function(event) {
  log.error('[main] onerror ==>:', event);
}

setInterval(() => {
  worker.postMessage('[main -> worker] render thread =>: 哈哈哈...');
}, 5000);
`

//===========================================================================================================================
// ========================================================

/**
 * 代理工具
 */
export namespace proxy {
  /**
   * 代理函数
   */
  export interface ProxyMethod {
    /**
     * 被调用的方法:
     *   get、set、has、construct、apply、defineProperty、deleteProperty、
     *   getPrototypeOf、setPrototypeOf、getOwnPropertyDescriptor、isExtensible、
     *   ownKeys、preventExtensions
     */
    readonly name: string;
    /**
     * 有序的参数名
     */
    readonly parameters: string[];
    /**
     * Reflect 的方法
     */
    readonly fn: Function;
  }

  // ~~
  export const proxy_apply = <ProxyMethod>{ name: 'apply', parameters: ['target', 'thisArg', 'argArray'], fn: Reflect.apply };
  export const proxy_construct = <ProxyMethod>{ name: 'construct', parameters: ['target', 'argArray', 'newTarget'], fn: Reflect.construct };
  export const proxy_defineProperty = <ProxyMethod>{ name: 'defineProperty', parameters: ['target', 'property', 'attributes'], fn: Reflect.defineProperty };
  export const proxy_deleteProperty = <ProxyMethod>{ name: 'deleteProperty', parameters: ['target', 'p'], fn: Reflect.deleteProperty };
  export const proxy_get = <ProxyMethod>{ name: 'get', parameters: ['target', 'p', 'receiver'], fn: Reflect.get };
  export const proxy_getOwnPropertyDescriptor = <ProxyMethod>{ name: 'getOwnPropertyDescriptor', parameters: ['target', 'p'], fn: Reflect.getOwnPropertyDescriptor };
  export const proxy_getPrototypeOf = <ProxyMethod>{ name: 'getPrototypeOf', parameters: ['target'], fn: Reflect.getPrototypeOf };
  export const proxy_has = <ProxyMethod>{ name: 'has', parameters: ['target', 'p'], fn: Reflect.has };
  export const proxy_isExtensible = <ProxyMethod>{ name: 'isExtensible', parameters: ['target'], fn: Reflect.isExtensible };
  export const proxy_ownKeys = <ProxyMethod>{ name: 'ownKeys', parameters: ['target'], fn: Reflect.ownKeys };
  export const proxy_preventExtensions = <ProxyMethod>{ name: 'preventExtensions', parameters: ['target'], fn: Reflect.preventExtensions };
  export const proxy_set = <ProxyMethod>{ name: 'set', parameters: ['target', 'p', 'newValue', 'receiver'], fn: Reflect.set };
  export const proxy_setPrototypeOf = <ProxyMethod>{ name: 'setPrototypeOf', parameters: ['target', 'v'], fn: Reflect.setPrototypeOf };
  /**
   * 代理方法
   */
  export const proxy_methods = <ProxyMethod[]>[
    proxy_apply,
    proxy_construct,
    proxy_defineProperty,
    proxy_deleteProperty,
    proxy_get,
    proxy_getOwnPropertyDescriptor,
    proxy_getPrototypeOf,
    proxy_has,
    proxy_isExtensible,
    proxy_ownKeys,
    proxy_preventExtensions,
    proxy_set,
    proxy_setPrototypeOf,
  ];

  /**
   * 是否有忽略的代理方法
   *
   * @param pm 代理方法
   * @returns 返回判断结果
   */
  export const hasProxyIgnore = (pm: ProxyMethod) => {
    switch (pm.name) {
      case proxy_apply.name:
      case proxy_construct.name:
      case proxy_defineProperty.name:
      case proxy_deleteProperty.name:
      case proxy_getOwnPropertyDescriptor.name:
      case proxy_getPrototypeOf.name:
      case proxy_isExtensible.name:
      case proxy_ownKeys.name:
      case proxy_preventExtensions.name:
      case proxy_setPrototypeOf.name:
        return true;
      default:
        return false;
    }
  };

  /**
   * 调用反射方法
   *
   * @param proxy 代理
   * @param pm 代理的方法
   * @param args 参数 {arg1: value, arg2: value ...}
   * @returns 返回调用结果
   */
  export function invokeReflect(pm: ProxyMethod, args: any): any {
    return pm.fn(...pm.parameters.map((name) => args[name]));
  }

  /**
   * 代理器拦截器
   */
  export interface ProxyHandlerInterceptor {
    /**
     * 拦截或处理具体的操作
     *
     * @param pm 拦截的方法信息
     * @param target 被代理的目标对象
     * @param args 参数 {arg1: value, arg2: value ...}
     */
    (pm: ProxyMethod, target: any, args: any): any;
  }

  /**
   * 代理处理器统一处理类
   *
   * 注意：避免递归调用
   */
  export class ProxyHandlerImpl<T extends object> implements ProxyHandler<T> {
    /**
     * 代理器处理器
     *
     * @param original 原始对象
     * @param interceptor 拦截器
     */
    constructor(public readonly original: T, public readonly interceptor: ProxyHandlerInterceptor) {}

    protected invoke(pm: ProxyMethod, target: T, args: any): any {
      return this.interceptor(pm, target, args);
    }

    apply(target: T, thisArg: any, argArray: any[]): any {
      return this.invoke(proxy_apply, target, { target: target, thisArg: thisArg, argArray: argArray });
    }

    construct(target: T, argArray: any[], newTarget: Function): any {
      return this.invoke(proxy_construct, target, { target: target, argArray: argArray, newTarget: newTarget });
    }

    defineProperty(target: T, property: string | symbol, attributes: PropertyDescriptor): any {
      return this.invoke(proxy_defineProperty, target, { target: target, property: property, attributes: attributes });
    }

    deleteProperty(target: T, p: string | symbol): any {
      return this.invoke(proxy_deleteProperty, target, { target: target, p: p });
    }

    get(target: T, p: string | symbol, receiver: any) {
      return this.invoke(proxy_get, target, { target: target, p: p, receiver: receiver });
    }

    getOwnPropertyDescriptor(target: T, p: string | symbol): any {
      return this.invoke(proxy_getOwnPropertyDescriptor, target, { target: target, p: p });
    }

    getPrototypeOf(target: T): any {
      return this.invoke(proxy_getPrototypeOf, target, { target: target });
    }

    has(target: T, p: string | symbol): any {
      return this.invoke(proxy_has, target, { target: target, p: p });
    }

    isExtensible(target: T): any {
      return this.invoke(proxy_isExtensible, target, { target: target });
    }

    ownKeys(target: T): any {
      return this.invoke(proxy_ownKeys, target, { target: target });
    }

    preventExtensions(target: T): any {
      return this.invoke(proxy_preventExtensions, target, { target: target });
    }

    set(target: T, p: string | symbol, newValue: any, receiver: any): any {
      return this.invoke(proxy_set, target, { target: target, p: p, newValue: newValue, receiver: receiver });
    }

    setPrototypeOf(target: T, v: object | null): any {
      return this.invoke(proxy_setPrototypeOf, target, { target: target, v: v });
    }
  }

  /**
   * 创建代理对象
   *
   * @param target 被代理的目标对象
   * @param interceptor 拦截器
   * @returns 返回代理
   */
  export const newProxy = <T>(target: any, interceptor: ProxyHandlerInterceptor): T => {
    if (typeof target != 'object' || !target) {
      throw new Error('错误的代理对象: ' + typeof target + ', target: ' + target);
    }
    return new Proxy(target, new ProxyHandlerImpl(target, interceptor)) as T;
  };

  /**
   * 代理 set / get
   *
   * @param target 被代理的目标对象
   * @param interceptor 拦截器
   * @param callTarget 其他方法是否调用 target 的原生函数
   * @returns 返回代理
   */
  export const newSetGetProxy = <T>(target: any, interceptor: ProxyHandlerInterceptor, callTarget: boolean = true): T => {
    return newProxy<T>(target, (pm: ProxyMethod, original: any, args: any) => {
      switch (pm.name) {
        case proxy_get.name:
        case proxy_set.name:
          return interceptor(pm, original, args);
        default:
          // 调用target的方法或返回undefined
          return callTarget ? invokeReflect(pm, args) : undefined;
      }
    });
  };

  /**
   * 创建代理对象
   *
   * @param target 被代理的目标对象
   * @returns 返回代理
   */
  export const newTargetProxy = <T>(target: any) => {
    return newProxy(target, (pm: ProxyMethod, _target: any, args: any) => invokeReflect(pm, args));
  };

  // ~
}

//===========================================================================================================================
