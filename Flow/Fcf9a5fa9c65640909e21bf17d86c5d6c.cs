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
    public class Fcf9a5fa9c65640909e21bf17d86c5d6c : IFlowRun
    {
        public string FlowId => "cf9a5fa9-c656-4090-9e21-bf17d86c5d6c";
        public ServiceSettingBase ServiceSetting { get; set; } = new FunctionServiceSetting();
        public Fcf9a5fa9c65640909e21bf17d86c5d6c()
        {
        }
        public async Task<FlowFeedBackInfo> Call(string bodyNode, Dictionary<string, object> parameter)
        {
            FlowContext context = new FlowContext(FlowId, bodyNode, parameter);
            FlowFeedBackInfo feedBackInfo = new FlowFeedBackInfo();
            try
            {
                await fd9665d48bba942eda4759884e23b4d17(context);
                feedBackInfo.ReturnMsg = context.ReturnMsg;
            } catch (Exception ex)
            {
                feedBackInfo.ReturnMsg = ex.Message;
                feedBackInfo.IsError = true;
            }
            feedBackInfo.Parameter = parameter;

            return feedBackInfo;
        }
        private async Task fd9665d48bba942eda4759884e23b4d17(FlowContext context)
        {
            await this.fbb3cb6f1c57d4461968192ca66ba953d(context);
        }
        private async Task fbb3cb6f1c57d4461968192ca66ba953d(FlowContext context)
        {
            object ReadArg(string key)
            {
                try
                {
                    object bodyValue = null;
                    try
                    {
                        bodyValue = context.Body?[key];
                    } catch (Exception exBody)
                    {
                        throw new Exception("读取 context.Body 参数失败，参数名：" + key + "。详细：" + exBody.Message, exBody);
                    }

                    if (bodyValue != null) return bodyValue;

                    try
                    {
                        return context[key];
                    } catch (Exception exCtx)
                    {
                        throw new Exception("读取 context 参数失败，参数名：" + key + "。详细：" + exCtx.Message, exCtx);
                    }
                } catch (Exception ex)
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
                string mId = ToStr(ReadArg("mId"));
                string type = ToStr(ReadArg("type"));
                context["mId"] = mId;
                context["type"] = type;
            } catch (Exception ex)
            {
                throw new Exception("脚本执行失败：" + ex.Message, ex);
            }
            await this.fb9d0d02c051345cd994d20a04286e44c(context);
        }
        private async Task fb9d0d02c051345cd994d20a04286e44c(FlowContext context)
        {
            string sql = @"select id,姓名 from 人员表 where id=:per_id and rownum<21";
            if (string.IsNullOrEmpty(sql))
                throw new Exception(@"[数据库查询]sql为空");
            var access = DBHelpeFactory.New(@"zlcvms");
            var value = await access.ExecuteQueryJsonArray(sql, false, 0
            , new CustomSqlParam(@"per_id", SqlParamDataType.数字, context.GetParamValue(@"mId"))
            );
            context.SetParamValue(@"json_out", value);
            await this.fc522b98d3fc94862a48558b558bfe3cc(context);
        }
        private async Task fc522b98d3fc94862a48558b558bfe3cc(FlowContext context)
        {


            JsonArray datas = context.GetParamValue("json_out") as JsonArray;



            JsonArray reust = new JsonArray();

            JsonObject j = new JsonObject();
            j["dd1"] = "胡俊勇";
            reust.Add(j);

            for (int i = 0; i < datas.Count; i++)
            {
                //JsonObject j1 = datas[i] as JsonObject;
                //reust.Add(j1);
            }

            context.SetParamValue("result", reust);
            await this.ff258b9bc073f42a89c04b2200932fe60(context);
        }
        private async Task ff258b9bc073f42a89c04b2200932fe60(FlowContext context)
        {
            context.ReturnMsg = context.GetParamValue("result");
        }
    }
}