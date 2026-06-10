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
namespace FlowRunCode
{
    public class Fce78b04bc02949a9a6441922ffdda35b : IFlowRun
    {
        public string FlowId => "ce78b04b-c029-49a9-a644-1922ffdda35b";
        public ServiceSettingBase ServiceSetting { get; set; } = new FunctionServiceSetting();
        public Fce78b04bc02949a9a6441922ffdda35b()
        {
        }
        public async Task<FlowFeedBackInfo> Call(string bodyNode, Dictionary<string, object> parameter)
        {
            FlowContext context = new FlowContext(FlowId, bodyNode, parameter);
            FlowFeedBackInfo feedBackInfo = new FlowFeedBackInfo();
            try
            {
                await fc39d1bf28da645309e3f31f0c00aa9c3(context);
                feedBackInfo.ReturnMsg = context.ReturnMsg;
            } catch (Exception ex)
            {
                feedBackInfo.ReturnMsg = ex.Message;
                feedBackInfo.IsError = true;
            }
            feedBackInfo.Parameter = parameter;

            return feedBackInfo;
        }
        private async Task fc39d1bf28da645309e3f31f0c00aa9c3(FlowContext context)
        {
            await this.fc78d883c6c09456ba20b267b5b91e634(context);
        }
        private async Task fc78d883c6c09456ba20b267b5b91e634(FlowContext context)
        {
            string sql = @"select id,姓名 from 人员表 where rownum<21";
            if (string.IsNullOrEmpty(sql))
                throw new Exception(@"[数据库查询]sql为空");
            var access = DBHelpeFactory.New(@"zl_cvms");
            var value = await access.ExecuteQueryJsonArray(sql, false, 0
            , new CustomSqlParam(@"order_id", SqlParamDataType.数字, @"123")
            );
            context.SetParamValue(@"j人员", value);
            await this.fa99abe1301cd43a7bf832052a82195cb(context);
        }
        private async Task fa99abe1301cd43a7bf832052a82195cb(FlowContext context)
        {
            context.ReturnMsg = context.GetParamValue("json_out");
        }
    }
}

