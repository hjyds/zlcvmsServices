class AiChatApi {
    #aiBaseUrl;
    //模型资源类型
    #modelRes;
    #aiModelNameList;
    //会话资源类型
    #sessionInfoResType;
    //会话资源视图
    #sessionInfoView;
    //会话视图名称字段
    #sessionInfoViewName;

    //AI聊天记录资源类型
    #chatHistoryResType;
    //AI聊天记录视图
    #chatHistoryResView;
    //Ai聊天记录会话
    #chatHistorySessionId;
    //Ai聊天记录内容
    #chatHistoryContent
    //Ai聊天记录模型
    #chatHistoryModel;
    //Ai聊天记录是否AI
    #chatHistoryIsAi = "bfc92478-9345-4819-8cf5-fceafb9a2ece";
    constructor(option) {
        //固定先写死三个ID
        option.prop["AI-存储-模型"] = "ed25d143-3287-4acb-a86b-d25ce0d0a6a1";
        option.prop["AI-存储-会话"] = "ef0b85cc-5d9d-471f-a71d-0ed4936c9a73";
        option.prop["AI-存储-内容"] = "b810fdaa-70f0-405a-acd6-b39ee8bd82d2";
        this.#aiBaseUrl = "/v1/chat/completions";
        this.#option = option;
        let { prop: { "AI-存储-会话": own_id, "AI-会话-模型资源": modelRes, "AI-存储-会话": token, "AI-存储-内容": content, "AI-存储-模型": model }, view } = this.#option;
        let { view_columns } = view;
        this.#modelRes = modelRes;
        this.#chatHistoryResView = view;
        this.#chatHistoryResType = view.view_type_id;
        this.#chatHistorySessionId = token;
        this.#chatHistoryContent = content;
        this.#chatHistoryModel = model;

        let sessionCol = view_columns.find(item => item.owner_resource_type_rel_id == own_id);
        this.#sessionInfoView = zlGet(`/api/FormalResourceView/GetResourceViewDataForSetUp?resViewId=${sessionCol.OpView_Id}&source=资源类型`, "").Data;
        this.#sessionInfoResType = this.#sessionInfoView.view_type_id;
        this.#sessionInfoViewName = this.#sessionInfoView.view_columns.find(item => item.column_prop_id == "9c868ff1-7c12-0cdc-1490-86666d80841b")?.owner_resource_type_rel_id;
    }
    get aiModel() {
        return this.#chatHistoryModel;
    }

    get displayName() {
        return this.#chatHistoryContent;
    }

    get isAi() {
        return this.#chatHistoryIsAi;
    }

    get aiModelNameIndex() {
        return this.#aiModelNameList;
    }

    get aiCreateTime() {
        return '55759d24-1f10-453a-bb5d-d4d3b4403aaa';
    }

    #option = {
        view: undefined,
        viewShow: undefined,
        prop: {

        },
        onLinkTrigger: undefined,   //触发联动事件
        data: [],   //数据
        showName: true, //是否显示表格名称
    };
    /**
     * 获取AI类型
     * @returns
     */
    GetAiType() {
        let _this = this;
        let ret = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify({
            "source": "资源类型",
            "resTypeId": _this.#modelRes,
            "isOr": true,
        }), "");
        if (!ret.Success) {
            zlHint.ShowError(new Error(ret.Msg));
            return [];
        }
        this.#aiModelNameList = ret.Data.reduce((pre, cur) => {
            pre[cur.resource_detail_id] = cur.detail_name;
            return pre;
        }, {});
        return ret.Data;
    }

    /**
     * 创建会话
     * @param {any} title
     * @returns
     */
    CreateSession(title) {
        let paraData = {};
        paraData.resource_detail_id = uuid();
        paraData.resource_view_id = this.#sessionInfoView.view_id;
        paraData.resource_type_id = this.#sessionInfoResType;
        paraData[this.#sessionInfoViewName] = title;
        paraData.save_sign = 0;
        let url = "/api/FormalResourceDetail/SaveResourceDetail";
        let ret = zlPost(url, JSON.stringify(paraData), "");
        if (!ret.Success) {
            zlHint.ShowError("创建会话失败！", new Error(ret.Msg));
            return false;
        }
        paraData.detail_name = title;
        return paraData;
    }

    /**
     * 发送Ai消息
     * @param {any} aiUrl Ai访问链接
     * @param {any} model Ai模型编码
     * @param {any} modelId Ai模型Id
     * @param {any} oldData 历史消息
     * @param {any} msg 当前消息
     * @param {any} token 当前会话
     * @returns
     */
    async SendAiMsg(para) {
        let { aiUrl, model, modelId, oldData, msg, token, fnStart, fnProcess, fnEnd, fnError } = para;
        let _this = this;
        if (!aiUrl) {
            layer.msg("Ai模型Url为空");
            return false;
        }
        if (!msg) {
            layer.msg("发送消息不能为空");
            return false;
        }

        _this.FetchChatCompletion(aiUrl, {
            "model": model,
            "messages": [
                ...oldData,
                {
                    "role": "user",
                    "content": msg
                }
            ],
            "stream": true
        }, fnStart, fnProcess, (content) => {
            let replyMessage = content;
            if (replyMessage === false) {
                return false;
            }
            let tokenTitle = "";
            let tokenRet = null;
            if (token == null || token == "") {
                //新建一个会话
                tokenTitle = msg.substr(0, 15);
                tokenRet = _this.CreateSession(tokenTitle);
                if (tokenRet == false) {
                    return false;
                }
                token = tokenRet.resource_detail_id;
            }
            //保存提问
            let paraMsg = {};
            paraMsg[_this.#chatHistorySessionId] = token;
            paraMsg[_this.#chatHistoryContent] = msg;
            paraMsg[_this.#chatHistoryModel] = modelId;
            paraMsg[_this.#chatHistoryIsAi] = false;
            _this.SaveResourcesMsg(paraMsg);
            //保存AI回答
            let paraReplyMessage = {};
            paraReplyMessage[_this.#chatHistorySessionId] = token;
            paraReplyMessage[_this.#chatHistoryContent] = replyMessage;
            paraReplyMessage[_this.#chatHistoryModel] = modelId;
            paraReplyMessage[_this.#chatHistoryIsAi] = true;
            setTimeout(async () => {
                _this.SaveResourcesMsg(paraReplyMessage);
            }, 100);
            fnEnd({
                TokenData: tokenRet,
                TokenTitle: tokenTitle,
                Token: token,
                Msg: paraMsg,
                ReplyMsg: paraReplyMessage
            })
        }, fnError);
    }

    /**
     * 调用三方API
     * @param {any} aiUrl
     * @param {any} data
     * @returns
     */
    FetchChatCompletion = function (aiUrl, data, fnStart, fnProcess, fnEnd, fnError) {
        let _this = this;

        return fetch(aiUrl + _this.#aiBaseUrl, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(data)
        }).then(response => {
            if (!response.ok) {
                throw new Error(`网络响应错误: ${response.status} ${response.statusText}`);
            }
            const reader = response.body.getReader();
            const decoder = new TextDecoder("utf-8");
            let accumulatedResponse = ''; // 用于累积AI的完整回复
            let curRowText = '';
            // 定义一个递归函数来处理流
            function processStream() {
                return reader.read().then(({ done, value }) => {
                    if (done) {
                        // 流结束
                        fnEnd(accumulatedResponse);
                        // console.log("结束：", accumulatedResponse)
                        return;
                    }

                    let currentContent = decoder.decode(value, { stream: true });
                    // 解码并追加到结果
                    curRowText += currentContent;
                    if (curRowText.includes('\n\n') || curRowText.includes("\r\n\r\n")) {
                        let rows = [];
                        if (curRowText.includes('\n\n')) {
                            rows = curRowText.split('\n\n');
                        } else if (curRowText.includes("\r\n\r\n")) {
                            rows = curRowText.split('\r\n\r\n');
                        }
                        let rText = '';
                        for (const row of rows) {
                            if (!row.startsWith("data: ")) continue;
                            if (row === 'data: [DONE]') continue;
                            let curRowJson = row.substring(6);
                            curRowJson = JSON.parse(curRowJson);
                            const text = curRowJson.choices
                                //.filter(m => m.delta.role === "assistant")
                                .sort((a, b) => a.index - b.index)
                                .map(m => m.delta.content)
                                .join('');
                            rText += text;
                        }
                        curRowText = '';
                        accumulatedResponse += rText
                        //判断是否有深度思考标记，有的话，不返回给用户
                        if (accumulatedResponse.startsWith('<think>')) {
                            if (accumulatedResponse.startsWith('<think>') && accumulatedResponse.includes('</think>')) {
                                fnStart();
                                const startIndex = accumulatedResponse.indexOf('<think>');
                                const endIndex = accumulatedResponse.indexOf('</think>') + '</think>'.length;
                                accumulatedResponse = accumulatedResponse.substring(0, startIndex) + accumulatedResponse.substring(endIndex);
                            }
                        }
                        else {
                            fnProcess(rText);
                        }
                    }

                    // 继续读取下一个数据块
                    return processStream();
                });
            }

            return processStream(); // 开始处理流
        })
            .catch((e) => {
                fnError(e)
            });
    }

    /**
     * 保存AI记录信息
     * @param {any} paraData
     * @returns
     */
    SaveResourcesMsg(paraData) {
        paraData["resource_type_id"] = this.#chatHistoryResType;
        paraData["resource_view_id"] = this.#chatHistoryResView.view_id;
        paraData["resource_detail_id"] = uuid();
        paraData.save_sign = 0;
        let url = "/api/FormalResourceDetail/SaveResourceDetail";
        let ret = zlPost(url, JSON.stringify(paraData), "");
        if (!ret.Success) {
            layer.msg("保存AI记录信息失败！", ret.Msg);
        }
        return paraData;
    }

    /**
     * 读取当前所有会话
     * @returns
     */
    ReadAllCurrentSessions() {
        let _this = this;
        let create = this.#sessionInfoView.view_columns.find(item => item.column_prop_id == "b34f5d2d-470e-fcdd-c0a8-7d1f3e446ac2")?.owner_resource_type_rel_id;
        let matching = [];
        if (create) {
            matching.push({
                "relId": create,
                "compare": "=",
                "val": HrsSecurity.User().staff_id
            });
        }
        let ret = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify({
            "source": "资源类型",
            "resTypeId": _this.#sessionInfoResType,
            "viewId": _this.#sessionInfoView.view_id,
            "isOr": true,
            "matching": matching
        }), "");
        if (!ret.Success) {
            zlHint.ShowError(new Error(ret.Msg));
            return [];
        }
        return ret.Data;
    }

    /**
     * 根据会话读取聊天消息
     * @param {any} token
     * @returns
     */
    ReadTheCurrentSessionMessage(token) {
        let _this = this;
        let ret = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify({
            "source": "资源类型",
            "resTypeId": _this.#chatHistoryResType,
            "viewId": _this.#chatHistoryResView.view_id,
            "isOr": true,
            "matching": [{
                "relId": _this.#chatHistorySessionId,
                "compare": "=",
                "val": token
            }]
        }), "");
        if (!ret.Success) {
            zlHint.ShowError(new Error(ret.Msg));
            return [];
        }
        return ret.Data;
    }
}

export { AiChatApi }