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
public class Fd3d17391233c4caf8f76b095f46130e1:IFlowRun {
public string FlowId => "d3d17391-233c-4caf-8f76-b095f46130e1";
public ServiceSettingBase ServiceSetting { get; set; } = new FunctionServiceSetting();
public Fd3d17391233c4caf8f76b095f46130e1() {
  }
public async Task<FlowFeedBackInfo> Call(string bodyNode, Dictionary<string, object> parameter){
FlowContext context = new FlowContext(FlowId, bodyNode, parameter);
   FlowFeedBackInfo feedBackInfo = new FlowFeedBackInfo();
   try
   {
            await fb3e1f713539e4dc88f53ecbfb1617f32(context);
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
private async Task fb3e1f713539e4dc88f53ecbfb1617f32(FlowContext context) {
await this.fbebb6516fb9342e19a292ba46a54b91a(context);
}
private async Task fbebb6516fb9342e19a292ba46a54b91a(FlowContext context) {
object ReadArg(string key)
 {
     try
     {
         object bodyValue = null;
         try
         {
             bodyValue = context.Body?[key];
         }
         catch (Exception exBody)
         {
             throw new Exception("读取 context.Body 参数失败，参数名：" + key + "。详细：" + exBody.Message, exBody);
         }

         if (bodyValue != null) return bodyValue;

         try
         {
             return context[key];
         }
         catch (Exception exCtx)
         {
             throw new Exception("读取 context 参数失败，参数名：" + key + "。详细：" + exCtx.Message, exCtx);
         }
     }
     catch (Exception ex)
     {
         throw new Exception("读取入参失败，参数名：" + key + "。详细：" + ex.Message, ex);
     }
 }

 string ToStr(object value)
 {
     return value == null ? null : value.ToString();
 }


 try
 {
     //获取调用服务入参
     string 诊疗项目id = ToStr(ReadArg("诊疗项目id"));
     context["诊疗项目id"] = 诊疗项目id;
 }
 catch (Exception ex)
{
    throw new Exception("脚本执行失败：" + ex.Message, ex);
}
await this.fd88db549e8774bbab8ec407fd37bb9ac(context);
}
private async Task fd88db549e8774bbab8ec407fd37bb9ac(FlowContext context) {
string sql = @"Select Max(a.项目id) 项目id, Max(a.历史记录) 历史记录
From (Select a.项目id, Decode(a.检查方式, '3', 1, 0) 历史记录
       From Ai_危急值提示词 A, 诊疗项目目录 B
       Where a.项目id = b.Id And b.类别 = 'C' And a.项目id 
in (Select /*+cardinality(y,10)*/ y.Column_Value From Table(f_Num2List( :诊疗项目id)) Y)
) A";
if (string.IsNullOrEmpty(sql))
throw new Exception(@"[数据库查询]sql为空");
var access = DBHelpeFactory.New(@"zlcvms");
var value = await access.ExecuteQueryJsonArray(sql, false,0
,new CustomSqlParam(@"诊疗项目id",SqlParamDataType.字符串,context.GetParamValue(@"诊疗项目id"))
);
context.SetParamValue(@"json_out", value);
await this.fa8154fa4e1aa4c7c944cf6bcfc789333(context);
}
private async Task fa8154fa4e1aa4c7c944cf6bcfc789333(FlowContext context) {
context.ReturnMsg = context.GetParamValue("json_out");
}
}}