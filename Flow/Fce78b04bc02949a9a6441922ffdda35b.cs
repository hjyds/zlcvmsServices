using System;
using System.IO;
using System.Text;
using System.Data;
using System.Xml;
using System.Linq;
using System.Text.Json.Nodes;
using System.Collections.Generic;
using System.Threading.Tasks;
using System.Collections.Concurrent;
using HCSRunTimeLibrary;
namespace FlowRunCode {
public class Fce78b04bc02949a9a6441922ffdda35b:IFlowRun {
public string FlowId => "ce78b04b-c029-49a9-a644-1922ffdda35b";
public ServiceSettingBase ServiceSetting { get; set; } = new FunctionServiceSetting();
public Fce78b04bc02949a9a6441922ffdda35b() {
  }
public async Task<FlowFeedBackInfo> Call(string bodyNode, Dictionary<string, object> parameter){
FlowContext context = new FlowContext(FlowId, bodyNode, parameter);
   FlowFeedBackInfo feedBackInfo = new FlowFeedBackInfo();
   try
   {
            await fc39d1bf28da645309e3f31f0c00aa9c3(context);
            feedBackInfo.ReturnMsg = context.ReturnMsg;
   }
            catch (Exception ex)
            {
                feedBackInfo.ReturnMsg = ex.Message;
                feedBackInfo.IsError = true;
            }
            feedBackInfo.Parameter = parameter;

            return feedBackInfo;
}
private async Task fc39d1bf28da645309e3f31f0c00aa9c3(FlowContext context) {
await this.fb5cf0543a24c404186a5f96e62192412(context);
}
private async Task fb5cf0543a24c404186a5f96e62192412(FlowContext context) {
object bodyValue = null;
try
{
    bodyValue = context.Body;
}
catch (Exception exBody)
{
    throw new Exception("读取 context.Body 参数失败。详细：" + exBody.Message, exBody);
}

JsonObject 提供数据 = bodyValue as JsonObject;

string lngTemp = 提供数据["诊疗项目id"].ToString();
int lngCvt = Convert.ToInt32(lngTemp);
int lngCvt1 = Convert.ToInt32(提供数据["诊疗项目id"].ToString());
long lngCvt2 = Convert.ToInt64(提供数据["诊疗项目id"].ToString());
decimal decTemp=Convert.ToDecimal(提供数据["诊疗项目id"].ToString());

string strNoVal = "";

try
{
    strNoVal = 提供数据["诊疗项目xxx"].ToString();
}
catch
{
 
}

//通用简单查询函数
async Task GetDataTableBySQL(string sql,string par,string keyval){
    var access = DBHelpeFactory.New(@"zlcvms");
    var value = await access.ExecuteQueryJsonArray(sql, false, 0, new CustomSqlParam(@"key_par", SqlParamDataType.字符串, par));   
    context.SetParamValue(keyval, value);
}

await GetDataTableBySQL("select a.病人id,a.主页id,a.挂号单,a.执行科室id,to_char(sysdate,'yyyy-mm-dd hh24:mi:ss') 当前时间 from 病人医嘱记录 a where a.id=:key_par","2911962","order_data");
await GetDataTableBySQL("select a.姓名 from 人员表 a where a.id=:key_par","142","per_data");

    JsonArray arr医嘱 = context.GetParamValue("order_data") as JsonArray;
    JsonArray arr人员 = context.GetParamValue("per_data") as JsonArray;
    
      //proData["rpt_deptid"] = Convert.ToInt64(arr医嘱[0]["执行科室id"].ToString());;//医嘱执行科室
    string strTemp = arr人员[0]["姓名"].ToString();//操作员姓名
strTemp=arr医嘱[0]["当前时间"].ToString();

strTemp=arr医嘱[0]["执行科室ID"].ToString();

    context.SetParamValue("my_out", strTemp);
await this.fc78d883c6c09456ba20b267b5b91e634(context);
}
private async Task fc78d883c6c09456ba20b267b5b91e634(FlowContext context) {
string sql = @"select id,姓名 from 人员表 where rownum<21 and (1=1 or id=:order_id)";
if (string.IsNullOrEmpty(sql))
throw new Exception(@"[数据库查询]sql为空");
var access = DBHelpeFactory.New(@"zlcvms");
var value = await access.ExecuteQueryJsonArray(sql, false,0
,new CustomSqlParam(@"order_id",SqlParamDataType.数字,context.GetParamValue(@"1"))
);
context.SetParamValue(@"json_out", value);
await this.fa99abe1301cd43a7bf832052a82195cb(context);
}
private async Task fa99abe1301cd43a7bf832052a82195cb(FlowContext context) {
context.ReturnMsg = context.GetParamValue("my_out");
}
}}