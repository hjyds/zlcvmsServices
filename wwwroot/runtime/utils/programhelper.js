import  "/Common/compatibility.js?v=[import-ver]"//处理兼容性
import "/runtime/extend/extenddate.js?v=[import-ver]";//日期扩展
import "/runtime/extend/extenddialog.js?v=[import-ver]";//对话框扩展
import "/runtime/extend/extendexception.js?v=[import-ver]";//异常扩展
import "/Common/DynamicLoad.js?v=[import-ver]"//动态载入
import "/Common/zlApiHelper.js?v=[import-ver]"//api辅助处理
import "/Common/zlHrsApi.js?v=[import-ver]"//hrsapi处理
import "/Common/zlHrsPublic.js?v=[import-ver]"//hrs公共处理
import "/Common/zlCommon.js?v=[import-ver]"//公共函数
import "/runtime/utils/environment.js?v=[import-ver]"//环境变量
import "/component/ComponentThirdLibRes.js?v=[import-ver]"//三方库资源
import "/Common/OptionBuffer.js?v=[import-ver]"//选项缓存
import "/component/componentBaseHelper.js?v=[import-ver]";//
import "/runtime/utils/customscripthelper.js?v=[import-ver]"//自定义脚本处理
import "/runtime/utils/theme.js?v=[import-ver]"//主题处理
//import "/HrsLabel/HrsLabel.js?v=[import-ver]"//自定义标签类型
//import "/HrsMobileLabel/HrsMobileLabel.js?v=[import-ver]"//自定义移动端标签类型

export class Startup {
    Start() {
        LoadDefaultTheme();//载入主题
    }

}