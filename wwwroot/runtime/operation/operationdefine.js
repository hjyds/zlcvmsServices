import { ElementFactory } from "/runtime/module/elementBase.js?v=[import-ver]";
import { PageApi, ResourceApi } from '/runtime/api/hrsqmapi.js?v=[import-ver]';
import { Expression } from "/runtime/utils/expression.js?v=[import-ver]";
import { FileApi } from "/runtime/api/doctreeapi.js?v=[import-ver]";
import { OptionBuffer } from "/Common/OptionBuffer.js?v=[import-ver]";
import { HrsResource } from "/runtime/utils/hrsresource.js?v=[import-ver]";

//操作过程名称定义
class OperationName {
    //资源明细编辑
    static ResourceDetailEdit = 'b2535812-d42e-ef70-1e1e-7a6a64114cff';
    //树形资源明细编辑
    static TreeBasedResourceDetailEdit = 'b10dd514-aa34-840a-3d1a-e6d7a2f7327f';
    //资源关系编辑
    static ResourceRelationshipEditor = 'cd9c9911-de91-1721-9ed3-d61e288a9e86';
    //编辑保存资源明细关系
    static EditResourceRelationshipEditor = 'c3324cb5-2009-73f4-0ff1-768627edf8db';
    //删除明细
    static DeleteDetail = 'c5f8f079-b2fd-6df1-ea07-b61bc05e5f60';
    //更新明细显示
    static UpdateDetail = 'b18b3b96-0b24-3097-fc51-75cf2d08b227';
    //静默新增明细 【上一版本，暂未使用】
    static SilentAddDetail = 'b13407c4-02fd-ed13-454a-7093204ed47b';
    //静默新增资源类型 【上一版本，暂未使用】
    static SilentAddResourceType = 'db0b4057-2e90-7600-65c6-878d94c3d93f';
    //重命名明细
    static RenameDetail = 'f9a29473-0ba5-edee-dc9a-1aa939b3b004';
    //弹出资源类型展现
    static PopUpResourceTypeDisplay = 'a74a4c6d-92c1-6f13-b716-a0eb111c2914';
    //删除资源 【已弃用，配置中不能直接选择】
    static DeleteResource = 'aecd6e03-0958-92df-f37a-51dace9539d9';
    //保存资源明细 【已弃用，配置中不能直接选择】
    static SaveResourceDetail = 'd4c540d8-6b79-3836-4149-5b474701158f';
    //保存资源 【已弃用，配置中不能直接选择】
    static SaveResource = 'b2919d77-01cd-1dd4-e007-089dfbcd16b1';
    //移除资源明细关系
    static RemoveResourceDetailRelation = 'd87e4dc6-a7b1-6f57-197b-74b32e7e92d2';
    //打开页面
    static OpenPage = 'e5933e4e-51cb-f45f-18b6-7e56479e63c1';
    //查询资源表结构数据 【验证过程，已弃用】
    static QueryResourceTableStructureData = 'cc302e53-e1c7-2689-2e50-61e13986a37b';
    //弹出编辑JSON
    static ShowJson = 'e3b9257c-c274-4139-f090-def3d341b429';
    //新增JSON明细显示
    static AddJSONDetail = '92540286-4f98-0067-d2e0-f35076ca6d2c';
    //更新JSON明细显示
    static UpdateJSONDetail = 'ee4651f8-7e40-11d9-8ee4-3c3ed9c525be';
    //删除JSON明细显示
    static DeleteJSONDetail = '8f47c756-b7eb-ba51-ddbe-7bef888c7c8e';
    //打开内部页面
    static OpenInternalPage = 'ebf4acf9-4860-4c75-bc69-f3f04ede7003';
    //打开页面
    static OpenPageUrl = '31be25d5-32e2-41f9-abe3-6295f46c0447';
    //讨论
    static Discuss = 'd87483bf-807e-48ee-8ad8-f6ad63abb2a1';
    //权限管理
    static RightsManagement = 'b50c1469-8345-46bf-a8a5-f4c22b704938';
    //新增邮箱账号
    static MailUser = "a3bf390e-5ac0-4ae3-9dda-99f2a1401287";
    //新增邮箱组
    static MailGroup = "e5df4fae-2da1-4268-ade9-6c4e159f522c";
    //打开列表
    static OpenList = "d3bc1d0e-9bc5-4508-81dd-d61e55fe1eda";
    // 获取资源明细数据 【已弃用】
    static GetDetailData = "dc6dc081-3af2-41dc-beee-9ca1758335ec";
    // 编辑组成员
    static EditGroupMember = "ae119208-0446-4010-bca3-d2f555c2b35a";
    //打开内容文档
    static OpenContentDocument = "ffb1fe1c-5166-471c-9e30-b190ca468d04";
    //AI会话过程
    static AIConversation = "b420af91-edb9-4611-b2b8-b2d535ed9b4a";
    //打开考卷
    static OpenExamPaper = "fe6939d2-7e5a-4296-8952-0acc8760eda4";
    //打开URL
    static OpenURL = "e34421f4-4271-413d-9951-55563cbd97c5";
    //编辑明细后组合关系过程
    static CombineRelationshipsAfterEditingDetails = "d781a32d-86e9-4272-8d72-7bc18d1f6903";
    //删除明细后组合关系过程
    static CombineRelationshipsAfterDelete = "caee8950-d38b-4adf-a458-b11155078111";
    // 智能文档保存过程
    static IntelligentDocumentSave = "a89f4b8c-8ad7-40ad-b310-34f9c1f969d7";
    //打开智能文档
    static OpenSmartDoc = 'a0b63eca-5cdb-42cd-a2b4-a637d1d17015';
    // 打开关系图
    static OpenRelationGraph = 'e425aef1-e838-42b6-8de9-bbb6a9af7644';
    //批量保存资源明细 [已弃用]
    static SaveResourceDetails = "b08b8beb-3562-405a-af74-c0375a110fdc";
    //API调用
    static ApiCall = "e3dd751d-8ab5-4ffd-a785-7684428f09ef";
    // 创建文档
    static CreateDocument = "e7894e29-e71b-4dc5-b669-da5caae67d8f";
    // 打开文档
    static OpenDocument = "f80b6ab6-080d-4e96-8ad5-9762f6d7d37e";
    //新增扩展资源关系明细
    static AddExtendResourceDetail = "aa74b1e4-dd09-47fd-ac56-c63e8d939d89";
    //删除扩展资源关系明细
    static DeleteExtendResourceDetail = "e7d1f344-abe9-4e87-96c3-65f00827bcaa";
    //刷新界面部件
    static RefreshInterfaceComponents = "ed5db7ff-83c9-4858-abb2-8fb06bb4f009";
    // 调用隔离圈服务
    static CallIsolationCircleServer = "d6c54f6f-ff46-4016-bf3a-3bd511567cbf";
    // 批量选择
    static BatchSelections = "bbbec6ed-c27e-4c01-87ad-93ab2db27bfb";
    // 调用存储过程
    static CallStoredProcedure = "ea8a629e-bd05-44e9-b9c4-e2db51297810";
    // 调用内部服务
    static CallInternalService = "d6e29510-9c6a-4082-8adc-62afae661ac1";
    // 自定义代码
    static CustomCode = "d5e0e653-5f1d-4ae2-b297-902cc9d64c6d";
    // 下载文件
    static DownloadFile = "f6067f0a-bbf0-471f-8d4a-54607a33c55f";
    //网页助手调用
    static CallWebHelper = "c23fd4a1-6e78-4074-9d80-12eb105845bc";
    // 移动端打开页面
    static MobileOpenPage = "ee5e4ef9-d7cb-4ebd-8863-b70d884473cf";
    // 回访录制
    static Review = "c94729b0-dfc5-4b8f-87cb-1c6855693217";
}


//参数名称定义
export class ParameterName {
    static 数据明细ID = 'a65bca21-65fb-8ebc-52cb-6751d0716fe8';
    static 数据更新方式 = 'a80b0f5f-8754-5c5c-a362-1f6e79325e73';
    static 名称关系ID = 'cbb3d2b6-0cf1-76ef-a05a-8f8510ab0b4f';
    static 资源类型 = 'c86eacf5-26b8-1bc2-c897-0d40ea4ed53d';
    static 资源视图 = 'ec18fefb-2013-d2d7-3651-8124762d350f';
    static 资源展现 = 'b2016057-6523-a5b4-8c58-518aa58f94e3';
    static 视图展现编辑形态 = 'a7e0e788-ab12-d7cf-53d1-ae2ab24d2224';
    static 上级资源明细 = 'ac6ada40-3962-6511-b939-55e0c5890c7c';
    static 模板资源类型 = 'c1b65826-d49d-bbed-352e-c200f69a3650';
    static 资源明细内容 = 'be81ec5c-225b-4ea3-a976-926c275f66a6';
    static 上级资源关系 = 'efbaf1b9-b882-b36c-e84e-164276c4aae7';
    static 编辑位置 = 'f03bb50d-5b0b-fdd5-5034-8994f9ff783c';
    static 资源关系分类 = 'eb7e36c2-ae61-7272-2ed4-599b24855972';
    static 页面打开方式 = 'a4ffe1c6-a6f0-8627-a69d-50ffbbe962a8';
    static 部件字段 = '6082d312-5ea5-f41a-de63-36e303e695f4';
    static 圈 = '115b2e76-dc5a-4f11-9aad-bd5ca4e5377e';
    static 是否显示导航栏 = '7c02c23a-c087-4471-b63f-82e8ba5ac8c8';
    static 邮件账号 = 'caef3bac-6818-46b7-a915-aed2ce3e2f97';
    static 邮箱名称 = 'c4988c47-11a1-4897-b211-dd84fe29fe21';
    static 邮箱密码 = 'b941b308-24e9-45c9-b366-6bbfb768a5ef';
    static 邮箱编辑方式CUD = 'e925285b-f6af-4640-a5a7-7d541627678f';
    static 邮箱编辑方式CD = 'a8ee3d46-ea72-4add-ae42-98b024d08736';
    static 成员邮箱账号 = 'ca8ed73e-e4b8-436f-aa5c-d954108dc94c';
    static AI会话URL = 'b3011575-4298-4088-be25-d0bb18d8d9e7';
    static AI会话Token = 'b18a2574-b88b-44a7-b1c7-1b3f2b1227b6';
    static AI会话模型编码 = 'b0c26ea2-e0c4-485f-abfa-a73fe6e96aed';
    static 是否显示AI会话历史 = 'a7c072ef-d126-44bf-8c02-ce017e5192b6';
    static 上级节点 = '8ce4ffc1-2ec1-4205-90d8-ecb5fa3161af';
    static 自定义视图列 = '3f865b9d-3009-4e97-b7ba-0955533401be';//自定义JSON
    static 页面地址 = '0c987199-5973-45c3-aece-40c2f39125cd';
    static 后组合资源 = 'e1c477a3-0613-45a4-ad30-b4e38fa5532f';
    static 名称属性ID = '968840d9-c3d8-48d6-9dd4-3f0279640bee';
    static 打开智能文档方式 = '9d5bf743-2c08-48a3-9322-774a8f9ca0af';
    static 弹窗及侧边栏显示标题 = 'add56596-7f2f-d0c0-7f5e-46d1f590edf9';
    static 资源 = '7e4f0c66-2e94-492d-99b9-2fa74e06e00b';
    static 视图列 = '0a189f4e-9b81-4d0e-ab4c-27219ec132f1';
    static 视图 = 'aa062dae-6ed7-43f9-8002-17c800883cab';
    static 属性结构 = 'c752436e-0bed-46f9-97a6-d50b8df7fcce';
    static 视图列属性 = 'e409e113-06ce-51d6-de9a-7ad659f6a71c';
    static 关系过程Id = 'ce29f9be-568e-4937-a136-16c68f1a47f0';
    static 数据明细 = "1cf4d149-a8da-49da-8bcd-f7f55ae756b6";
    static 请求URL = "a036cc0f-bbbd-4cb8-8039-96aff9b878f1";
    static 请求方式 = "d7bfe9f0-9eee-4adc-80da-48c8c764c7c6";
    static 参数 = "4e77c343-03ad-4129-b173-4fd83e405f5b";
    static 文件 = "37288357-b1b5-4c3b-9f66-32586cad7072";
    static 超时时间 = "ba9c7d83-89e8-4e28-b687-cbf019c3c354";
    static 扩展资源明细ID = "a65bca21-65fb-8ebc-52cb-6751d0716fe8";
    static 扩展资源类型ID = "ae90db85-8e9e-43ef-b105-0c410d9d7385";
    static 查询条件 = "85d75efa-a094-420b-901d-b7e62ebe748a";
    static 对应考卷 = "04972a13-4b23-4747-8840-0e2ddaeac644";
    static 复考次数 = "f0085c59-5379-4f27-8502-c3f8a6a67812";
    static 安排期次 = "e554c32d-177c-4d33-8873-fcb856ab77cc";
    static 报名人员 = "5c75bc64-51e6-4c5f-b729-36879ae2ab27";
    static 考试状态 = 'a5e16f29-ff3a-4dbe-9aec-7b9f7aada737';
    static 考卷形态 = '893ca5d6-2ba1-4990-ad47-8a933a7e88e6';
    static 考期开始时间 = 'f0f6dad2-ed09-45cb-8f3e-2be32f44726c';
    static 考期结束时间 = '01227302-bd14-4e84-b114-4c5b9c1f8e8f';
    static 试题分数 = 'fd13c045-9f72-4469-8ee7-2f95c7c3c832';
    static 答题评卷_资源 = '4e5ab231-6fd3-4fa0-8759-9d54385b9839';
    static 是否开卷 = 'c7ab7ced-16b7-4e5c-9afd-3d536e5fce38';
    static 及格比例 = '0460fbbd-8128-41e3-882e-75bae515014b';
    static 是否顺序随机 = '31025f51-709b-411f-9d26-973e79e6e3bd';
    static 是否正确答案 = 'efdc3906-cbaf-4af5-baa6-1b0b1d1dfb9c';
    static 选项内容 = '31648bc5-53f4-4a06-ac20-867e4c3f8ee7';
    static 试题类型 = '67ee411a-b5d6-4470-bcaf-051b6a0c5c95';
    static 试题内容 = '10b213e9-c41b-4f43-8e5d-6a07e881c2e7';
    static 试题选项视图 = 'b80b5f25-1254-43d6-9277-ef296039d26c';
    static 试题主数据视图 = '632d00c0-871d-4178-ba26-8537f146ab37';
    static 考卷试题关系资源 = '2a483330-69a9-48fb-bb0a-d9355d220b10';
    static 是否及格 = 'cc82bf9c-0b8b-4d04-bf6d-17e23a2ec3bd';
    static 考试得分 = '1a89ec42-9bfd-44a7-8224-4ced84fc6fa6';
    static 关联考题 = 'a2c66a18-1bb3-4856-9997-2c376d468c95';
    static 复评得分 = '06bb9897-a5d1-4f12-81e1-0cf0d25d7d88';
    static 关联考试记录 = 'e32c7f09-b92e-404b-b439-2c73148e769b';
    static 答题内容 = '112673a2-b65e-4e59-9570-ed44b9c3a1a9';
    static 题目附件 = 'cb4ad749-e9a9-4001-bdaf-30ef4b0410ec';
    static 试题与试题选项关系 = '24705265-6d9e-4088-9d6e-8be158557267';
    static 隔离圈服务 = "2e27e58a-0d53-4a48-bbf6-8d8ab6a84d53";
    static 隔离圈服务请求头 = "9be9a97f-a6bd-4429-af9a-dcc01e08594f";
    static 隔离圈服务请求参数 = "4e77c343-03ad-4129-b173-4fd83e405f5b";
    static 答案内容 = "64bae615-5969-47c9-9c16-441065cb6b63";
    static 初评得分 = "109301a1-0bd8-4782-9d60-663a7d20d8a9";
    static 初评评语 = "a9e4d128-28d7-4884-a04b-0136fd5b6c89";
    static 答案类型 = "b7471aa3-5480-4186-8eb7-4f9a5df9e9e2";
    static 试题参考答案视图 = "9b1151ce-ee19-4ff3-992c-adf46e08265f";
    static 复评评语 = "b9931be2-d678-4d4f-9da2-2c8abbd64604";
    static 答案关联试题 = "6fad0ef8-a84f-477c-8765-f01f21f75a51";
    static 查询时查看答案 = "2dfba064-c64c-496a-85d5-3bf3f64eeea8";
    static 考生开始考试时间 = "921b88e1-b6be-4f89-a74b-8bc91061eb0d";
    static 考生结束考试时间 = "a81718f9-40a3-4dad-a5fd-b61c6db6d01a";
    static 进入考试次数 = "2a483330-69a9-48fb-bb0a-d9355d220b10";
    static 批量选择选项ID = "495e5fdb-5a26-414a-8681-8f3949f4e3da";
    static 批量选择选项过滤来源视图 = "4b15b2a5-8fce-46fe-b140-10ccc910a92e";
    static 弹出高度 = "df8f52ba-8a5a-4c2c-87da-054058937d06";
    static 弹出宽度 = "bbae5cb2-b1ba-4283-80d8-f866313200c7";
    static 手机号码 = "fc41d092-9bd5-4698-a4ee-163f4a7816a4";
    static 邮箱拓展信息 = "429eb03e-762b-4bf2-ab0c-3b15a67e3e96";
    static 存储过程名称 = "d5709cf9-45bc-493e-9075-63d76621edd3";
    static 存储过程入参 = "71e19d2a-9333-4266-9f12-a33b5e0d1eb2";
    static 存储过程出参 = "08df92e3-f487-4665-b920-65abdc7e9664";
    static 是否目录树调用 = "f292c275-943f-45da-ba14-e9804fd34bc6";
    static 创建文档新增过程参数名称列 = "050690fe-0e5d-465b-aa33-bc5a67b1643f";
    static 内部服务 = "df9c7504-0bc7-4c9e-8793-5042521b833b";
    static 内部服务保存内容 = "10c5f25f-2bb3-4ec4-9d03-6139c55cfe4c";
    static 自定义代码 = "6f4ba888-faae-499f-a026-30fdee2ce7d5";
    static 圈Id = "115b2e76-dc5a-4f11-9aad-bd5ca4e5377e";
    static 是否明细文件 = "b8b9b523-0056-4157-a96d-a6b803d2941a";
    static 文件属性 = "ff6a6912-afea-479c-b967-b721d39abcc0";

    static 网页助手执行命令 = "12915262-5d4a-4aa1-b039-b581ff027599";
    static 网页助手执行参数 = "caf6a2aa-235b-400d-a36d-b428b038d904";
    static 网页助手扩展参数 = "220ce02e-e936-491a-bcae-733c77726043";
    static 助手服务地址 = "59c8986d-2fbe-45f9-b33e-e6d0cf41e272";
    static 报表服务地址 = "ddc5dcca-c4d0-4f01-bc0a-4474f98eaa15";
    static 页面类型 = "fde35662-150d-4cb0-afe1-36888234c8d9";
    static 打开大小 = "3a3f452c-995d-422a-8051-439a8cddad4e";

    static 调用外部存储过程 = "dd4c23a4-8e5e-4a5d-9933-16d44089731c";
    static 外部存储过程名称 = "2ba19320-f882-4155-9e28-d476f9788411";
    static 外部存储过程参数 = "2808a03a-0e3c-497b-bcdd-3adb198aff34";

    static 通过条件获取资源明细 = "f129c0f2-4b94-44b2-aa01-c45178e32727";
    static 通过条件是否或 = "5ee5cb7d-c72c-4c0c-8273-ab1d0f67e470";
    static 通过条件查询条件 = "8bcc595f-74b5-445f-92a0-789d02d6800e";
    static 通过条件视图 = "b167c55d-d577-46f4-b2e8-42050ef126bd";
    static 通过条件资源 = "74a652ba-f4d2-4d1e-a8be-1794bfc99a59";
    static 通过条件圈 = "cd014970-00ee-449d-8477-67f92f1bb050";
    static 通过条件数据条数 = "8590e283-30fc-4181-8c08-c5929094d4a6";
    static 录制JSON = "8723066b-a9fa-4948-a028-616a5e94d0f0";
}

//参数说明
class ParameterInfo {
    static parameterInfos =
        [
            {
                id: ParameterName.关系过程Id,
                name: "关系过程Id",
                isExpress: false
            },
            {
                id: ParameterName.数据明细ID,//表达式
                name: "数据明细ID",
                isExpress: true,
            },
            {
                id: ParameterName.数据更新方式,
                name: "数据更新方式",
                isExpress: false,
            },
            {
                id: ParameterName.名称关系ID,
                name: "名称关系ID",
                isExpress: false,
            },
            {
                id: ParameterName.资源类型,
                name: "资源类型",
                isExpress: false,
            },
            {
                id: ParameterName.资源视图,
                name: "资源视图",
                isExpress: false,
            },

            {
                id: ParameterName.资源展现,
                name: "资源展现",
                isExpress: false,
            },
            {
                id: ParameterName.视图展现编辑形态,
                name: "视图展现编辑形态",
                isExpress: false,
            },

            {
                id: ParameterName.上级资源明细,
                name: "上级资源明细",
                isExpress: true,
            },
            {
                id: ParameterName.资源明细内容,
                name: "资源明细内容",
                isExpress: true
            },
            {
                id: ParameterName.上级资源关系,
                name: "上级资源关系",
                isExpress: false
            },
            {
                id: ParameterName.模板资源类型,
                name: "模板资源类型",
                isExpress: false
            },
            {
                id: ParameterName.编辑位置,
                name: '编辑位置',
                isExpress: false
            },
            {
                id: ParameterName.资源关系分类,
                name: '资源关系分类',
                isExpress: false
            },
            {
                id: ParameterName.页面打开方式,
                name: '页面打开方式',
                isExpress: false
            },
            {
                id: ParameterName.部件字段,
                name: '部件字段',
                isExpress: true
            },
            {
                id: ParameterName.圈,
                name: '圈',
                isExpress: false
            },
            {
                id: ParameterName.是否显示导航栏,
                name: '是否显示导航栏',
                isExpress: false
            },
            {
                id: ParameterName.邮件账号,
                name: '邮件账号',
                isExpress: true
            },
            {
                id: ParameterName.邮箱名称,
                name: '邮箱名称',
                isExpress: true
            },
            {
                id: ParameterName.邮箱密码,
                name: '邮箱密码',
                isExpress: true
            },
            {
                id: ParameterName.邮箱编辑方式CUD,
                name: '邮箱编辑方式CUD',
                isExpress: false
            },
            {
                id: ParameterName.获取明细明细过程ID,
                name: '获取明细明细过程ID',
                isExpress: true
            },
            {
                id: ParameterName.邮箱编辑方式CD,
                name: '邮箱编辑方式CD',
                isExpress: false
            },
            {
                id: ParameterName.成员邮箱账号,
                name: '成员邮箱账号',
                isExpress: true
            },
            {
                id: ParameterName.AI会话URL,
                name: 'AI会话URL',
                isExpress: false
            },
            {
                id: ParameterName.AI会话Token,
                name: 'AI会话Token',
                isExpress: false
            },
            {
                id: ParameterName.AI会话模型编码,
                name: 'AI会话模型编码',
                isExpress: false
            },
            {
                id: ParameterName.是否显示AI会话历史,
                name: '是否显示AI会话历史',
                isExpress: false
            },
            {
                id: ParameterName.上级节点,
                name: '上级节点',
                isExpress: false
            },
            {
                id: ParameterName.自定义视图列,
                name: '自定义视图列',
                isExpress: true
            },
            {
                id: ParameterName.页面地址,
                name: '页面地址',
                isExpress: true
            },
            {
                id: ParameterName.后组合资源,
                name: '后组合资源',
                isExpress: false
            },
            {
                id: ParameterName.名称属性ID,
                name: '名称属性ID',
                isExpress: true
            },
            {
                id: ParameterName.打开智能文档方式,
                name: '打开智能文档方式',
                isExpress: false
            },
            {
                id: ParameterName.弹窗及侧边栏显示标题,
                name: '弹窗及侧边栏显示标题',
                isExpress: false
            },
            {
                id: ParameterName.资源,
                name: '资源',
                isExpress: false
            },
            {
                id: ParameterName.视图列,
                name: '视图列',
                isExpress: false
            },
            {
                id: ParameterName.视图,
                name: '视图',
                isExpress: false
            },
            {
                id: ParameterName.属性结构,
                name: '属性结构',
                isExpress: false
            },
            {
                id: ParameterName.视图列属性,
                name: '视图列属性',
                isExpress: false
            },
            {
                id: ParameterName.数据明细,
                name: '数据明细',
                isExpress: true
            },
            {
                id: ParameterName.请求URL,
                name: '请求URL',
                isExpress: true
            },
            {
                id: ParameterName.请求方式,
                name: '请求方式',
                isExpress: false
            },
            {
                id: ParameterName.参数,
                name: '参数',
                isExpress: true
            },
            {
                id: ParameterName.文件,
                name: '文件',
                isExpress: true
            },
            {
                id: ParameterName.超时时间,
                name: '超时时间',
                isExpress: false
            },
            {
                id: ParameterName.扩展资源明细ID,
                name: '扩展资源明细ID',
                isExpress: true
            },
            {
                id: ParameterName.扩展资源类型ID,
                name: '扩展资源类型ID',
                isExpress: true
            },
            {
                id: ParameterName.查询条件,
                name: '查询条件',
                isExpress: true
            },
            {
                id: ParameterName.对应考卷,
                name: '对应考卷',
                isExpress: false
            },
            {
                id: ParameterName.复考次数,
                name: '复考次数',
                isExpress: false
            },
            {
                id: ParameterName.安排期次,
                name: '安排期次',
                isExpress: false
            },
            {
                id: ParameterName.报名人员,
                name: '报名人员',
                isExpress: false
            },
            {
                id: ParameterName.考试状态,
                name: '考试状态',
                isExpress: false
            },
            {
                id: ParameterName.考卷形态,
                name: '考卷形态',
                isExpress: false
            },
            {
                id: ParameterName.考期开始时间,
                name: '考期开始时间',
                isExpress: false
            },
            {
                id: ParameterName.考期结束时间,
                name: '考期结束时间',
                isExpress: false
            },
            {
                id: ParameterName.试题分数,
                name: '试题分数',
                isExpress: false
            },
            {
                id: ParameterName.答题评卷_资源,
                name: '答题评卷_资源',
                isExpress: false
            },
            {
                id: ParameterName.是否开卷,
                name: '是否开卷',
                isExpress: false
            },
            {
                id: ParameterName.及格比例,
                name: '及格比例',
                isExpress: false
            },
            {
                id: ParameterName.是否顺序随机,
                name: '是否顺序随机',
                isExpress: false
            },
            {
                id: ParameterName.是否正确答案,
                name: '是否正确答案',
                isExpress: false
            },
            {
                id: ParameterName.选项内容,
                name: '选项内容',
                isExpress: false
            },
            {
                id: ParameterName.试题类型,
                name: '试题类型',
                isExpress: false
            },
            {
                id: ParameterName.试题内容,
                name: '试题内容',
                isExpress: false
            },
            {
                id: ParameterName.试题选项视图,
                name: '试题选项视图',
                isExpress: false
            },
            {
                id: ParameterName.试题主数据视图,
                name: '试题主数据视图',
                isExpress: false
            },
            {
                id: ParameterName.隔离圈服务,
                name: '隔离圈服务',
                isExpress: false
            },
            {
                id: ParameterName.考卷试题关系资源,
                name: '考卷试题关系资源',
                isExpress: false
            },
            {
                id: ParameterName.是否及格,
                name: '是否及格',
                isExpress: false
            },
            {
                id: ParameterName.考试得分,
                name: '考试得分',
                isExpress: false
            },
            {
                id: ParameterName.关联考题,
                name: '关联考题',
                isExpress: false
            },
            {
                id: ParameterName.复评得分,
                name: '复评得分',
                isExpress: false
            },
            {
                id: ParameterName.关联考试记录,
                name: '关联考试记录',
                isExpress: false
            },
            {
                id: ParameterName.答题内容,
                name: '答题内容',
                isExpress: false
            },
            {
                id: ParameterName.题目附件,
                name: '题目附件',
                isExpress: false
            },
            {
                id: ParameterName.试题与试题选项关系,
                name: '试题与试题选项关系',
                isExpress: false
            },
            {
                id: ParameterName.隔离圈服务,
                name: '隔离圈服务',
                isExpress: false
            },
            {
                id: ParameterName.隔离圈服务请求头,
                name: '隔离圈服务请求头',
                isExpress: true
            },
            {
                id: ParameterName.隔离圈服务请求参数,
                name: '隔离圈服务请求参数',
                isExpress: true
            },
            {
                id: ParameterName.答案内容,
                name: '答案内容',
                isExpress: false
            },
            {
                id: ParameterName.初评得分,
                name: '初评得分',
                isExpress: false
            },
            {
                id: ParameterName.初评评语,
                name: '初评评语',
                isExpress: false
            },
            {
                id: ParameterName.答案类型,
                name: '答案类型',
                isExpress: false
            },
            {
                id: ParameterName.试题参考答案视图,
                name: '试题参考答案视图',
                isExpress: false
            },
            {
                id: ParameterName.复评评语,
                name: '复评评语',
                isExpress: false
            },
            {
                id: ParameterName.复评得分,
                name: '复评得分',
                isExpress: false
            },
            {
                id: ParameterName.答案关联试题,
                name: '答案关联试题',
                isExpress: false
            },
            {
                id: ParameterName.查询时查看答案,
                name: '查询时查看答案',
                isExpress: false
            },
            {
                id: ParameterName.考生开始考试时间,
                name: '考生开始考试时间',
                isExpress: false
            },
            {
                id: ParameterName.考生结束考试时间,
                name: '考生结束考试时间',
                isExpress: false
            },
            {
                id: ParameterName.进入考试次数,
                name: '进入考试次数',
                isExpress: false
            },
            {
                id: ParameterName.批量选择选项ID,
                name: '批量选择选项ID',
                isExpress: false
            },
            {
                id: ParameterName.批量选择选项过滤来源视图,
                name: '批量选择选项过滤来源视图',
                isExpress: false
            },
            {
                id: ParameterName.弹出高度,
                name: '弹出高度',
                isExpress: true
            },
            {
                id: ParameterName.弹出宽度,
                name: '弹出宽度',
                isExpress: true
            },
            {
                id: ParameterName.手机号码,
                name: '手机号码',
                isExpress: true
            },
            {
                id: ParameterName.邮箱拓展信息,
                name: '邮箱拓展信息',
                isExpress: true
            },
            {
                id: ParameterName.存储过程名称,
                name: '存储过程名称',
                isExpress: false
            },
            {
                id: ParameterName.存储过程入参,
                name: '存储过程入参',
                isExpress: true
            },
            {
                id: ParameterName.存储过程出参,
                name: '存储过程出参',
                isExpress: true
            },
            {
                id: ParameterName.是否目录树调用,
                name: '是否目录树调用',
                isExpress: false
            },
            {
                id: ParameterName.创建文档新增过程参数名称列,
                name: '创建文档新增过程参数名称列',
                isExpress: false
            },
            {
                id: ParameterName.内部服务,
                name: '内部服务',
                isExpress: false
            },
            {
                id: ParameterName.内部服务保存内容,
                name: '内部服务保存内容',
                isExpress: true
            },
            {
                id: ParameterName.自定义代码,
                name: '自定义代码',
                isExpress: false
            },
            {
                id: ParameterName.圈Id,
                name: '圈Id',
                isExpress: false
            },
            {
                id: ParameterName.是否明细文件,
                name: '是否明细文件',
                isExpress: false
            },
            {
                id: ParameterName.文件属性,
                name: '文件属性',
                isExpress: false
            },
            {
                id: ParameterName.网页助手执行命令,
                name: '执行命令',
                isExpress: false
            },
            {
                id: ParameterName.网页助手执行参数,
                name: '执行参数',
                isExpress: true
            },
            {
                id: ParameterName.网页助手扩展参数,
                name: '扩展参数',
                isExpress: true
            },
            {
                id: ParameterName.助手服务地址,
                name: '助手服务地址',
                isExpress: false
            },
            {
                id: ParameterName.报表服务地址,
                name: '报表服务地址',
                isExpress: false
            },
            {
                id: ParameterName.页面类型,
                name: '页面类型',
                isExpress: false
            },
            {
                id: ParameterName.打开大小,
                name: '打开大小',
                isExpress: false
            },
            {
                id: ParameterName.外部存储过程名称,
                name: '外部存储过程名称',
                isExpress: true
            },
            {
                id: ParameterName.外部存储过程参数,
                name: '外部存储过程参数',
                isExpress: true
            },
            {
                id: ParameterName.录制JSON,
                name: '录制JSON',
                isExpress: false
            }
        ];

    static get Parameters() {
        return this.parameterInfos;
    }

    static find(cb) {
        return this.parameterInfos.find(cb);
    }
}

//操作定义
export class OperationCommand {
    /**
     * 弹出视图展现
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     * @returns
     */
    static async TreeBasedResourceDetailEdit(contextObj, action, data, exeState, isSwitchDomain) {
        const { promise, reject, resolve } = Promise.withResolvers();
        const circleId = data[ParameterName.圈Id]; // 圈Id
        const oldSysSwitchUds = webapi.sysSwitchUds;
        const oldCircleSign = webapi.dataSourceSign;
        const oldBlockUseUdsCodeId = webapi.blockUseUdsCodeId

        if (!window.HrsEnv.Release && circleId) {
            // 查询对应圈的编码
            const findCircle = webapi.GetCircleDefinition().find(c => c.resource_detail_id === circleId);
            webapi.sysSwitchUds = findCircle["0fe38cd1-8773-40c6-8106-ef1b897b7e87"];
            webapi.dataSourceSign = 1;
            webapi.blockUseUdsCodeId = circleId;
            isSwitchDomain = true;
        }
        let pupPara = {
            type: 1,
            moveOut: true,
            shadeClose: false,//禁止点击遮罩关闭
            title: "弹出编辑视图",
            shade: 0.3,
            zIndex: 9,
            area: ['500px'],
            content: `<div class="zl-layui"><zl-form class="zl-form" data-allowswitchdomain="${isSwitchDomain}"></zl-form></div>`,
            success: function (layero, index) {
                const zlForm = layero.find("zl-form")[0];
                let colCount = 1;
                if (data[ParameterName.资源视图]) {
                    let infoData = null;
                    if (data[ParameterName.视图展现编辑形态] != "c4ed56bd-7d44-d013-a2e9-0730caa4f5e1") {
                        let detailData = PageApi.GetResourceDetailRelByResTypeIdAndViewId(data[ParameterName.资源类型], data[ParameterName.资源视图], data[ParameterName.数据明细ID], isSwitchDomain);
                        if (detailData && detailData.length > 0) {
                            let detail = detailData[0];
                            detail.save_sign = 1
                            //修改需要赋值
                            infoData = detail;
                        }
                    }
                    if (infoData == null) {
                        //新增
                        infoData = {
                            "save_sign": 0
                        };
                        // 添加联动值
                        if (contextObj.GetParentLinkData) {
                            const linkValue = contextObj.GetParentLinkData();
                            if (linkValue && Array.isArray(linkValue)) {
                                for (let i = 0; i < linkValue.length; i++) {
                                    infoData[linkValue[i].key] = linkValue[i].value;
                                }
                            }
                        }
                        // 存在上级节点同时新增的情况，需要补充上级信息
                        if (data[ParameterName.上级节点]) {
                            let parentKeyParameter = data[ParameterName.上级节点];
                            let ret = hrsGet(`/api/FormalResourceView/GetResourceViewDataForSetUp?resViewId=${data[ParameterName.资源视图]}&showId=${data[ParameterName.资源展现]}`, "", {
                                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
                            });
                            if (!ret.Success) {
                                zlHint.ShowError("视图信息查询错误", new Error(ret.Msg));
                                return;
                            }
                            let parentKey = ret.Data.view_columns.find(a => a.column_id === parentKeyParameter)?.owner_resource_type_rel_id;
                            infoData[parentKey] = data[ParameterName.上级资源明细];
                        }
                    }
                    let viewInfo = PageApi.GetViewInfo(data[ParameterName.资源视图], data[ParameterName.资源展现]??"", isSwitchDomain, infoData.resource_detail_id);
                    if (!viewInfo) {
                        return;
                    }
                    const ViewShows = viewInfo.ViewShows;

                    if (ViewShows.length > 0) {
                        const findShow = ViewShows[0];
                        if (findShow) {
                            const prop = findShow.Prop;
                            zlForm.ownerContextObj = contextObj;
                            const option = {
                                viewShow: findShow,    //展现
                                customView: data[ParameterName.自定义视图列],
                                prop: prop,    //展现属性
                                btnPara: data,
                                view: viewInfo,
                                onResult: resolve,
                                type: "资源明细",
                                data: infoData,
                                isMobile: contextObj.Owner?._pageInfo?.ismobile ?? contextObj.IsMobile,
                            }
                            zlForm.option = option;
                            if (prop["分栏数"]) {
                                colCount = parseInt(prop["分栏数"]);   
                            }
                        }
                    }

                } else {
                    throw new Error("操作过程未配置资源视图");
                }

                //计算layer的高度与位置，让layer的高度与内容高度相同，且位置居中
                let position = action?.Paras?.find(item => {
                    return item.Name == ParameterName.编辑位置;
                });
                if ((!position || position.Value !== "侧边栏") && !(contextObj.Owner?._pageInfo?.ismobile || contextObj.IsMobile)) {
                    const singleRecord = layero.find(".single-record");
                    if (singleRecord.length > 0) {
                        let singleRecordHeight = singleRecord.height();
                        const findHrsCodetext = singleRecord.find("hrs-codetext");
                        if (findHrsCodetext.length > 0) {
                            let max = Math.min(singleRecordHeight, window.screen.height - 100);
                            let min = Math.max(singleRecordHeight, 180);
                            if (singleRecordHeight < min) {
                                singleRecordHeight = min;
                            }
                            if (singleRecordHeight > max) {
                                singleRecordHeight = max;
                            }
                        }
                        const layerContent = layero.find(".layui-layer-content");
                        const layerContainer = layero;
                        if (layerContent.length > 0) {
                            const height = singleRecordHeight + 85;
                            const oldTop = parseInt(layero.css("top"));
                            if (height > window.innerHeight - 50) {
                                layerContent.css("height", window.innerHeight - 50 + 'px');
                                layero.css("top", "5px");
                            } else {
                                layerContent.css("height", height + 'px');
                                const newTop = oldTop - Math.ceil(height / 2);
                                layero.css("top", newTop + "px");
                            }
                            // 当分栏数大于1时，调整弹窗宽度，保证内容展示完整
                            if (colCount > 1) {
                                let singleRecodWidth = 270 * colCount;
                                const width = singleRecodWidth;
                                if (width > window.innerWidth - 50) {
                                    let contentWidth = window.innerWidth - 50;
                                    let left = window.innerWidth / 2 - contentWidth / 2;
                                    layerContainer.css("width", window.innerWidth - 50 + 'px');
                                    layero.css("left", left + "px");
                                } else {
                                    let contentWidth = width;
                                    let left = window.innerWidth / 2 - contentWidth / 2;
                                    layerContainer.css("width", width + 'px');
                                    layero.css("left", left + "px");
                                }
                            }
                        }
                    }
                }

                //原始数据
                const originalData = JSON.stringify(zlForm.GetSaveData() ?? {});

                $(`.layui-layer-shade[times=${index}]`).on('click', function () {
                    const currentData = JSON.stringify(zlForm.GetSaveData() ?? {});
                    if (originalData !== currentData) {
                        // 如果数据不一致，弹出确认框
                        layer.confirm('当前有未保存的数据，确定要舍弃吗？', {
                            title: '提示',
                            icon: 3, // 问号图标
                            btn: ['舍弃', '取消'] // 按钮
                        }, function (confirmIndex) {
                            resolve(false);
                            // 点击“舍弃”按钮的回调
                            layer.close(index); // 关闭主弹窗
                            layer.close(confirmIndex); // 关闭确认框
                        });

                    } else {
                        resolve(false);
                        // 如果数据没有变化，允许弹窗关闭
                        layer.close(index); // 关闭主弹窗
                    }
                });

            },
            end: function () {
                if (circleId) {
                    webapi.sysSwitchUds = oldSysSwitchUds;
                    webapi.dataSourceSign = oldCircleSign;
                    webapi.blockUseUdsCodeId = oldBlockUseUdsCodeId;
                }
            }
        };

        //移动端全屏弹出
        if (contextObj.Owner?._pageInfo?.ismobile || contextObj.IsMobile) {
            pupPara.area = ['100vw', '80vh'];
            pupPara.offset = 'b'; 
            pupPara.anim = 'up'; 
            pupPara.skin = 'mobile-bottom-sheet';
        }
        await OperationCommand.#OpenDetailForm(contextObj, action, data, exeState, pupPara, isSwitchDomain);
        return promise;
    }

    /**
     * 弹出资源关系编辑
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     * @returns
     */
    static async ResourceRelationshipEditor(contextObj, action, data, exeState, isSwitchDomain) {
        const { promise, reject, resolve } = Promise.withResolvers();
        let tabInstance = null;
        let pupPara = {
            type: 1,
            moveOut: true,
            title: "资源关系编辑保存",
            shade: 0.3,
            area: ['80vw', '40vh'],
            btn: ["确定", "取消"],
            zIndex: 9,
            content: `<div class="resourceType_Content"><div id="ResourceType"></div></div>`,
            success: function (layero, index) {
                let resContent = layero.find("#ResourceType");
                //加载数据
                let resRet = hrsGet(`/api/FormalResourceType/GetResourceBySysIdAndResClassId?sysId=${webapi.sysId}`, "", {
                    udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
                });
                let { Data, Success, Msg } = resRet;
                if (!Success) {
                    layer.msg(Msg);
                }
                tabInstance = resContent.dxDataGrid({
                    dataSource: Data,
                    keyExpr: 'resource_type_id',
                    columns: [{
                        dataField: 'resource_name',
                        caption: '资源类型名称',
                    }],
                    height: '100%',
                    showBorders: true,
                    selection: {
                        mode: 'single',
                        showCheckBoxesMode: 'always'
                    },
                    //搜索工具栏
                    searchPanel: {
                        visible: true,
                    }
                }).dxDataGrid("instance");
            },
            yes: function (index, layero) {
                let retData = tabInstance.getSelectedRowsData();
                if (Array.isArray(retData) && retData.length == 1) {
                    retData = retData[0];
                    let isAppend = contextObj?.IsAppend(retData["resource_type_id"]);
                    //判断是否存在=沟通后实现
                    if (!isAppend) {
                        layer.msg("已经存在该资源类型，新增关系失败！");
                        return;
                    }
                    let para = {
                        "val_resource_detail_id": data[ParameterName.上级资源明细],
                        "resource_detail_id": retData.resource_type_id,
                        "resource_type_rel_id": data[ParameterName.上级资源关系]
                    }
                    let savaRet = hrsPost('/api/FormalResourceDetailRel/SaveResourceDetailRel', JSON.stringify(para), "", {
                        udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
                    });
                    let { Data, Success, Msg } = savaRet;
                    if (!Success) {
                        layer.msg(Msg);
                        resolve(false);
                        return;
                    }
                    resolve({
                        "id": retData.resource_type_id,
                        "name": retData.resource_name,
                        "top": data[ParameterName.上级资源明细]
                    });
                    return;
                }
                resolve(false);
            }
        };
        await OperationCommand.#OpenDetailForm(contextObj, action, data, exeState, pupPara, isSwitchDomain);
        return promise;
    }

    /**
     * 编辑保存资源明细关系
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     * @returns
     */
    static async EditResourceRelationshipEditor(contextObj, action, data, exeState, isSwitchDomain) {
        const { promise, reject, resolve } = Promise.withResolvers();
        let tabInstance = null;
        let pupPara = {
            type: 1,
            moveOut: true,
            title: "编辑保存资源明细关系",
            shade: 0.3,
            area: ['80vw', '40vh'],
            btn: ["确定", "取消"],
            zIndex: 9,
            content: `<div class="resourceType_Content"><div id="ResourceType"></div></div>`,
            success: function (layero, index) {
                let resContent = layero.find("#ResourceType");
                //加载数据
                let resRet = hrsGet(`/api/FormalResourceType/GetResourceBySysIdAndResClassId?sysId=${webapi.sysId}`, "", {
                    udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
                });
                let { Data, Success, Msg } = resRet;
                if (!Success) {
                    layer.msg(Msg);
                    return;
                }
                tabInstance = resContent.dxDataGrid({
                    dataSource: Data,
                    keyExpr: 'resource_type_id',
                    columns: [{
                        dataField: 'resource_name',
                        caption: '资源类型名称',
                    }],
                    height: '100%',
                    showBorders: true,
                    selection: {
                        mode: 'single',
                        showCheckBoxesMode: 'always'
                    },
                    //搜索工具栏
                    searchPanel: {
                        visible: true,
                    }
                }).dxDataGrid("instance");
            },
            yes: function (index, layero) {
                let retData = tabInstance.getSelectedRowsData();
                if (Array.isArray(retData) && retData.length == 1) {
                    let para = {
                        "val_resource_detail_id": retData[0].resource_type_id,
                        "resource_detail_id": data[ParameterName.上级资源明细],
                        "resource_type_rel_id": data[ParameterName.上级资源关系]
                    }
                    //let savaRet = hrsPost('/api/FormalResourceDetailRel/SaveResourceDetailRel', JSON.stringify(para), "");
                    //let { Data, Success, Msg } = savaRet;
                    //if (!Success) {
                    //    layer.msg(Msg);
                    //    resolve(false);
                    //    return;
                    //}
                    resolve({
                        "id": retData[0].resource_type_id,
                        "name": retData[0].resource_name,
                        "top": data[ParameterName.上级资源明细]
                    });
                    return;
                }
                resolve(false);
            }
        };
        await OperationCommand.#OpenDetailForm(contextObj, action, data, exeState, pupPara, isSwitchDomain);
        return promise;
    }

    /**
     * 静默新增明细
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     * @returns
     */
    static async SilentAddDetail(contextObj, action, data, exeState, isSwitchDomain) {
        let viewInfo = PageApi.GetViewInfo(data[ParameterName.资源视图], isSwitchDomain);
        if (!viewInfo) {
            return;
        }
        //找名称的属性
        //9c868ff1-7c12-0cdc-1490-86666d80841b:名称的属性ip，固定
        let nameProp = viewInfo.view_columns.find((x) => x.column_prop_id == '9c868ff1-7c12-0cdc-1490-86666d80841b');
        if (!nameProp) {
            throw new Error("未找到名称属性");
        }
        //找名称属性配置的拓展属性-赋值时机
        let timingProp = nameProp.view_col_extra_prop.find((x) => x.attribute_code == 'data-setvalue-timing');
        if (!timingProp) {
            throw new Error("没有赋值时机")
        }
        if (timingProp.extra_value != '数据新增时') {
            throw new Error("赋值时机错误，必须设置为数据新增时");
        }
        //找名称属性配置的拓展属性-赋值表达式
        let valueProp = nameProp.view_col_extra_prop.find((x) => x.attribute_code == 'data-setvalue');
        if (!valueProp) {
            throw new Error("未找到名称属性定义");
        }
        //取表达式
        let valueExpress = valueProp.extra_value;
        if (!valueExpress) {
            throw new Error("未找到名称默认值表达式");
        }
        //执行表达式
        let valueData = eval(valueExpress);
        let d = {};
        d[nameProp.owner_resource_type_rel_id] = valueData;
        //关系
        d[data[ParameterName.上级资源关系]] = data[ParameterName.上级资源明细];
        //视图ID
        d["resource_view_id"] = data[ParameterName.资源视图];
        //资源类型ID
        d["resource_type_id"] = data[ParameterName.资源类型];
        //更新状态
        d["save_sign"] = 0;
        //资源明细ID
        d["resource_detail_id"] = uuid();
        //数据源
        d["source"] = "资源类型";

        //保存
        hrsPost('/api/FormalResourceDetail/SaveResourceDetail', JSON.stringify(d), "", {
            udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
        });
        return d;
    }

    /**
     * 静默新增资源类型
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     * @returns
     */
    static async SilentAddResourceType(contextObj, action, data, exeState, isSwitchDomain) {
        let viewInfo = PageApi.GetViewInfo(data[ParameterName.资源视图], isSwitchDomain);
        if (!viewInfo) {
            return;
        }
        //找名称的属性
        //9c868ff1-7c12-0cdc-1490-86666d80841b:名称的属性ip，固定
        let nameProp = viewInfo.view_columns.find((x) => x.column_prop_id == '9c868ff1-7c12-0cdc-1490-86666d80841b');
        if (!nameProp) {
            throw new Error("未找到名称属性");
        }
        //找名称属性配置的拓展属性-赋值时机
        let timingProp = nameProp.view_col_extra_prop.find((x) => x.attribute_code == 'data-setvalue-timing');
        if (!timingProp) {
            throw new Error("没有赋值时机")
        }
        if (timingProp.extra_value != '数据新增时') {
            throw new Error("赋值时机错误，必须设置为数据新增时");
        }
        //找名称属性配置的拓展属性-赋值表达式
        let valueProp = nameProp.view_col_extra_prop.find((x) => x.attribute_code == 'data-setvalue');
        if (!valueProp) {
            throw new Error("未找到名称属性定义");
        }
        //取表达式
        let valueExpress = valueProp.extra_value;
        if (!valueExpress) {
            throw new Error("未找到名称默认值表达式");
        }
        //执行表达式
        let valueData = eval(valueExpress);
        let ret = {};
        ret[nameProp.owner_resource_type_rel_id] = valueData;
        //模板ID
        ret['be60498a-c622-2b97-0b5e-ff7f9944437d'] = data[ParameterName.模板资源类型];
        //资源类型名称
        ret["resource_name"] = valueData;
        //资源类型备注
        ret["note"] = '';
        //更新状态
        ret["save_sign"] = 0;
        //资源明细ID
        ret["resource_detail_id"] = uuid();
        //关系ID
        ret["resource_type_rel_id"] = data[ParameterName.上级资源关系];
        //关系明细ID
        ret["rel_resource_detail_id"] = data[ParameterName.上级资源明细];
        //是否记录日志
        if (window?.CircleInfo?.["8cf0f60c-d423-49e6-b951-137100da9430"] === "True") {
            ret["7c00d000-2174-44a7-9b05-c706e7343a31"] = "True";
        }

        //保存
        let apiRes = hrsPost('/api/FormalResourceType/SaveResourceByTemplateId', JSON.stringify(ret), "", {
            udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
        });
        if (apiRes.Success) {
            apiRes.Data["resourceRelDetailId"] = data[ParameterName.上级资源明细];
        }
        return apiRes.Data;
    }

    /**
     * 删除明细
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     */
    static async DeleteDetail(contextObj, action, data, exeState, isSwitchDomain) {
        let isRel = data[ParameterName.关系过程Id];
        isRel = isRel ? isRel : "false"
        let ret = hrsPost('/API/FormalResourceDetail/SaveResourceDetail', JSON.stringify({
            save_sign: 2,
            resource_detail_id: data[ParameterName.数据明细ID],
            resource_type_id: data[ParameterName.资源类型],
            delete_rel: isRel.toLocaleLowerCase() === "true"
        }), '', {
            udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
        });
        if (!ret.Success) {
            throw new Error("删除明细错误DeleteResourceDetailRelAndRelPropByResDetailRelId" + ret.Msg);
        }
        return ret.Data;
    }

    /**
     * 弹出资源类型展现
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     * @returns
     */
    static async PopUpResourceTypeDisplay(contextObj, action, data, exeState, isSwitchDomain) {
        const { promise, reject, resolve } = Promise.withResolvers();
        let pupPara = {
            type: 1,
            moveOut: true,
            title: "弹出编辑资源",
            shade: 0.3,
            area: ['500px'],
            content: `<div class="zl-layui"><zl-form class="zl-form" data-allowswitchdomain="${isSwitchDomain}"></zl-form></div>`,
            success: function (layero, index) {
                let zlForm = layero.find("zl-form")[0];
                if (data[ParameterName.资源视图]) {
                    let viewInfo = PageApi.GetViewInfo(data[ParameterName.资源视图], data[ParameterName.资源展现], isSwitchDomain);
                    if (!viewInfo) {
                        return;
                    }
                    let infoData = null;
                    if (data[ParameterName.视图展现编辑形态] != "c4ed56bd-7d44-d013-a2e9-0730caa4f5e1") {
                        let detailData = PageApi.GetResourceDetailRelByResTypeIdAndViewId(data[ParameterName.资源类型], data[ParameterName.资源视图], data[ParameterName.数据明细ID], isSwitchDomain);
                        if (detailData && detailData.length > 0) {
                            let detail = detailData[0];
                            detail.save_sign = 1;
                            //修改需要赋值
                            infoData = detail;
                        }
                    }
                    if (infoData == null) {
                        //新增
                        infoData = {
                            "save_sign": 0
                        };
                    }
                    const ViewShows = viewInfo.ViewShows;
                    if (ViewShows.length > 0) {
                        const findShow = ViewShows[0];
                        if (findShow) {
                            const prop = findShow.Prop;
                            zlForm.ownerContextObj = contextObj;
                            const option = {
                                viewShow: findShow,    //展现
                                prop: prop,    //展现属性
                                btnPara: data,
                                view: viewInfo,
                                onResult: resolve,
                                type: "资源",
                                data: infoData
                            }
                            zlForm.option = option;
                        }
                    }
                } else {
                    throw new Error("操作过程未配置资源视图");
                }

                //计算layer的高度与位置，让layer的高度与内容高度相同，且位置居中
                let position = action?.Paras?.find(item => {
                    return item.Name == ParameterName.编辑位置;
                });
                if (!position || position.Value !== "侧边栏") {
                    const singleRecord = layero.find(".single-record");
                    if (singleRecord.length > 0) {
                        const singleRecordHeight = singleRecord.height();
                        const layerContent = layero.find(".layui-layer-content");
                        if (layerContent.length > 0) {
                            const height = singleRecordHeight + 85;
                            const oldTop = parseInt(layero.css("top"));
                            if (height > window.innerHeight - 50) {
                                layerContent.css("height", window.innerHeight - 50 + 'px');
                                layero.css("top", "5px");
                            } else {
                                layerContent.css("height", height + 'px');
                                const newTop = oldTop - Math.ceil(height / 2);
                                layero.css("top", newTop + "px");
                            }

                        }
                    }
                }
            },
        };
        await OperationCommand.#OpenDetailForm(contextObj, action, data, exeState, pupPara, isSwitchDomain);
        return promise;
    }

    /**
     * 删除资源
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     */
    static async DeleteResource(contextObj, action, data, exeState, isSwitchDomain) {
        let ret = hrsGet('/api/FormalResourceType/DeleteResourceById?resId=' + data[ParameterName.数据明细ID], '', {
            udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
        });
        if (!ret.Success) {
            throw new Error("删除资源错误 DeleteResourceById" + ret.Msg);
        }
        return ret.Data;
    }

    /**
     * 打开自动单记录页面
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     * @param {any} pupPara
     */
    static async #OpenDetailForm(contextObj, action, data, exeState, pupPara, isSwitchDomain) {
        await ElementFactory.LoadCustomElement(["zl-form"]);
        //编辑位置
        let position = action?.Paras?.find(item => {
            return item.Name == ParameterName.编辑位置;
        });
        //侧边栏弹出
        if (position && position.Value == "侧边栏") {
            sideLayer.open(pupPara);
        } else {
            layer.open(pupPara);
        }
    }

    /**
     * 保存资源明细
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     */
    static async SaveResourceDetail(contextObj, action, data, exeState, isSwitchDomain) {
        let saveData = data[ParameterName.资源明细内容];
        if (!saveData) {
            throw new Error("未获取到保存的数据");
        }
        //必填等校验
        if (contextObj.reportValidity) {
            if (contextObj.reportValidity() == false) {
                exeState.isAbort = true;
                return false;
            }
        }

        //保存前调用标签-检查值是否有效
        let tags = contextObj?.container?.querySelectorAll(".Data") ?? [];
        for (var i = 0; i < tags.length; i++) {
            let tag = tags[i];
            let check = tag?.CheckValue(saveData);
            if (check === false) {
                exeState.isAbort = true;
                console.error("标签保存校验未通过：", tag, saveData);
                return false;
            }
        }
        //保存
        let apiRes = hrsPost('/api/FormalResourceDetail/SaveResourceDetail', JSON.stringify(saveData), "", {
            udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
        });
        if (apiRes.Success) {
            return apiRes.Data;
        }
        layer.msg(apiRes.Msg);
        return false;
    }

    /**
     * 保存资源
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     */
    static async SaveResource(contextObj, action, data, exeState, isSwitchDomain) {
        let saveData = data[ParameterName.资源明细内容];
        if (!saveData) {
            throw new Error("未获取到保存的数据");
        }
        //必填等校验
        if (contextObj.form.reportValidity() == false) return false;
        //保存前调用标签-检查值是否有效
        let tags = contextObj.container.querySelectorAll(".Data");
        for (var i = 0; i < tags.length; i++) {
            let tag = tags[i];
            let check = tag?.CheckValue(saveData);
            if (check === false) {
                console.error("标签保存校验未通过：", tag, saveData);
                return false;
            }
        }
        //保存
        let apiRes = hrsPost('/api/FormalResourceType/SaveResourceByTemplateId', JSON.stringify(saveData), "", {
            udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
        });
        if (apiRes.Success) {
            apiRes.Data["rel_resource_detail_id"] = saveData['rel_resource_detail_id'];
            return apiRes.Data;
        }
        layer.msg(apiRes.Msg);
        return false;
    }

    /**
     * 移除资源明细关系
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     */
    static async RemoveResourceDetailRelation(contextObj, action, data, exeState, isSwitchDomain) {
        let relId = data[ParameterName.上级资源关系];
        let resDetailId = data[ParameterName.数据明细ID];
        let relDetailId = data[ParameterName.上级资源明细];
        if (!relId || !resDetailId || !relDetailId) {
            layer.msg("参数获取失败！");
            return false;
        }
        //加载数据
        let resRet = hrsGet(`/api/FormalResourceDetailRel/DelResourceDetailRelByRelIdAndDetailIdAndRelDetailId?relId=${relId}&resDetailId=${resDetailId}&relDetailId=${relDetailId}`, "", {
            udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
        });
        let { Data, Success, Msg } = resRet;
        if (!Success) {
            layer.msg(Msg);
            return false;
        }
        return true;
    }

    /**
    * 打开页面
    * @param {any} contextObj
    * @param {any} action
    * @param {any} data
    * @param {any} exeState
    */
    static async OpenPage(contextObj, action, data, exeState, isSwitchDomain) {
        let openPageType = data[ParameterName.页面打开方式];
        let detailId = data[ParameterName.数据明细ID];

        let url = "/HRSQM/Page?pageid=" + detailId;

        if (url.indexOf("?") > 0) {
            url = `${url}&time=${HrsApp.PageUrlPar["time"]}`;
        }
        else {
            url = `${url}?time=${HrsApp.PageUrlPar["time"]}`;
        }

        switch (openPageType) {
            // 弹出
            case "弹出":
                layer.open({
                    type: 2,
                    title: "",
                    area: ['90%', '90%'], //设置宽高
                    content: url
                });
                break;
            // 新页卡
            case "新页卡":
                window.open(url);
                break;
        }
    }

    /**
     * 查询资源表结构数据
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     */
    static async QueryResourceTableStructureData(contextObj, action, data, exeState, isSwitchDomain) {
        const { promise, reject, resolve } = Promise.withResolvers();
        let detailId = data[ParameterName.数据明细ID];
        if (!detailId) {
            layer.msg("未获取到数据明细ID！");
            return false;
        }
        let GetData = (detId, isRel = false) => {
            let resRet = hrsGet(`/api/FormalResourceDetailRel/GetResourceDetailRelByResDetailId?resDetailId=${detId}&isVal=false&isRel=${isRel}`, "", {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
            });
            let { Data, Success, Msg } = resRet;
            if (!Success) {
                layer.msg(Msg);
                return [];
            }
            return Data;
        };
        let tabInstance = null;
        let pupPara = {
            type: 1,
            moveOut: true,
            title: "查询资源表结构数据",
            shade: 0.3,
            area: ['80vw', '40vh'],
            btn: ["关闭"],
            zIndex: 9,
            content: `<div class="resourceType_Content">   
                        <div class="check-wrap-des">查询关系:</div>
                        <div class="check-wrap">                           
                            <input type="checkbox" class="switch-an" id="switchResourceType"/>
                            <label for="switchResourceType"></label>
                        </div>
                        <div id="ResourceType"></div>
                    </div>`,
            success: function (layero, index) {
                let resContent = layero.find("#ResourceType");
                //加载数据
                let Data = GetData(detailId);
                let columnsFalse = [{
                    dataField: 'resource_detail_rel_id',
                    caption: '主键ID',
                }, {
                    dataField: 'resource_detail_id',
                    caption: '资源明细ID',
                }, {
                    dataField: 'resource_type_rel_id',
                    caption: '资源属性ID',
                }, {
                    dataField: 'val_resource_detail_id',
                    caption: '选项属性明细ID',
                }, {
                    dataField: 'val',
                    caption: '值',
                }];
                let columnsTrue = [{
                    dataField: 'resource_detail_rel_id',
                    caption: '主键ID',
                }, {
                    dataField: 'resource_detail_id',
                    caption: '资源明细ID',
                }, {
                    dataField: 'resource_type_rel_id',
                    caption: '资源属性ID/关系许可ID',
                }, {
                    dataField: 'val_resource_detail_id',
                    caption: '选项属性明细ID/关系明细ID',
                }, {
                    dataField: 'val',
                    caption: '值',
                }];

                tabInstance = resContent.dxDataGrid({
                    dataSource: Data,
                    keyExpr: 'resource_detail_rel_id',
                    columns: columnsFalse,
                    height: '100%',
                    showBorders: true,
                    selection: {
                        mode: 'single',
                        showCheckBoxesMode: 'always'
                    },
                    //搜索工具栏
                    searchPanel: {
                        visible: false,
                    }
                }).dxDataGrid("instance");

                //切换开关事件
                layero.find("#switchResourceType").change(() => {
                    let val = layero.find("#switchResourceType").prop("checked");
                    let data = GetData(detailId, val);
                    if (val) {
                        tabInstance.option("columns", columnsTrue);
                        tabInstance.option("dataSource", data);
                    } else {
                        tabInstance.option("columns", columnsFalse);
                        tabInstance.option("dataSource", data);
                    }
                })
            }
        };
        await OperationCommand.#OpenDetailForm(contextObj, action, data, exeState, pupPara, isSwitchDomain);
        return promise;
    }

    /**
     * 弹出JSON展现
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     */
    static async ShowJson(contextObj, action, data, exeState, isSwitchDomain) {
        const { promise, reject, resolve } = Promise.withResolvers();
        let pupPara = {
            type: 1,
            moveOut: true,
            title: "弹出编辑视图",
            shade: 0.3,
            zIndex: 9,
            area: ['500px'],
            btn: ["确认", "取消"],
            content: `<div class="zl-layui"><zl-dragdataform data-allowswitchdomain="${isSwitchDomain}"></zl-dragdataform></div>`,
            success: function (layero) {
                let zlForm = layero.find("zl-dragdataform")[0];
                if (data[ParameterName.部件字段]) {
                    zlForm.columns = data[ParameterName.部件字段];
                    //有数据
                    if (data[ParameterName.资源明细内容]) {
                        //修改需要赋值
                        zlForm.data = data[ParameterName.资源明细内容];
                    }
                }

                //计算layer的高度与位置，让layer的高度与内容高度相同，且位置居中
                let position = action?.Paras?.find(item => {
                    return item.Name == ParameterName.编辑位置;
                });
                if (!position || position.Value !== "侧边栏") {
                    const singleRecord = layero.find(".single-record");
                    if (singleRecord.length > 0) {
                        const singleRecordHeight = singleRecord.height();
                        const layerContent = layero.find(".layui-layer-content");
                        if (layerContent.length > 0) {
                            const height = singleRecordHeight + 65;
                            const oldTop = parseInt(layero.css("top"));
                            if (height > window.innerHeight - 50) {
                                layerContent.css("height", window.innerHeight - 50 + 'px');
                                layero.css("top", "5px");
                            } else {
                                layerContent.css("height", height + 'px');
                                const newTop = oldTop - Math.ceil(height / 2);
                                layero.css("top", newTop + "px");
                            }

                        }
                    }
                }
            },
            btn1: function (index, layero) {
                let zlForm = layero.find("zl-dragdataform")[0];
                resolve(zlForm.data);
                layer.close(index);
            },
            btn2: function (index, layero) {
                let zlForm = layero.find("zl-dragdataform")[0];
                resolve(false);
            }
        };
        await OperationCommand.#OpenDetailForm(contextObj, action, data, exeState, pupPara, isSwitchDomain);
        return promise;
    }

    /**
     * 新增JSON明细
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     */
    static async AddJSONDetail(contextObj, action, data, exeState, isSwitchDomain) {
        let result = data['result'];
        if (result) {
            contextObj.InsertRowData(result, isSwitchDomain);
        }
    }

    /**
     * 修改JSON明细
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     */
    static async UpdateJSONDetail(contextObj, action, data, exeState, isSwitchDomain) {
        let result = data['result'];
        if (result) {
            contextObj.UpdateRowData(result, isSwitchDomain);
        }
    }

    /**
     * 删除JSON明细
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     */
    static async DeleteJSONDetail(contextObj, action, data, exeState, isSwitchDomain) {
        let result = data[ParameterName.资源明细内容];
        if (result) {
            contextObj.DeleteRowData(result, isSwitchDomain);
        }
    }

    /**
     * 打开内部页面
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     */
    static async OpenInternalPage(contextObj, action, data, exeState, isSwitchDomain) {
        let loadType = data[ParameterName.页面打开方式];
        switch (loadType) {
            case "内容区": {
                let resTypeId = data[ParameterName.资源类型];
                let resDesId = data[ParameterName.数据明细ID];
                let showId = data[ParameterName.资源展现];
                let viewId = data[ParameterName.资源视图];
                contextObj.LoadPage({ loadType, resTypeId, resDesId, showId, viewId });
                break;
            }
        }
    }

    /**
     * 打开智能文档
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     */
    static async OpenSmartDoc(contextObj, action, data, exeState, isSwitchDomain) {
        let loadType = data[ParameterName.页面打开方式];
        const openType = data[ParameterName.打开智能文档方式];
        let resTypeId = data[ParameterName.资源类型];
        let resViewId = data[ParameterName.资源视图];
        let resDetailId = data[ParameterName.数据明细ID];
        switch (loadType) {
            // 弹出
            case "弹出":
                return new Promise(async (rec, rej) => {
                    await ElementFactory.LoadCustomElement([
                        "zl-editpage",
                    ]);
                    let curLayerName = "";

                    layer.open({
                        type: 1,
                        title: "",
                        zIndex: 8,
                        area: ['90%', '90%'], //设置宽高
                        content: `<zl-editpage id="normalArea" class="zl-home"></zl-editpage>`,
                        success: async (layero, index) => {
                            const zlEditPage = layero.find('zl-editpage')[0];
                            switch (openType) {
                                case "预览打开": {
                                    await zlEditPage.LoadDetailPage({
                                        resTypeId,
                                        resViewId,
                                        resDetailId,
                                        readonly: true
                                    });
                                    break;
                                }
                                case "编辑打开": {
                                    await zlEditPage.LoadDetailPage({
                                        resTypeId,
                                        resViewId,
                                        resDetailId
                                    });
                                    break;
                                }
                                case "模版打开": {
                                    await zlEditPage.LoadModelPage({
                                        resDetailId
                                    });
                                    break;
                                }
                            }
                        },
                        yes: (index, layero) => {
                            let ret = HrsRuningHelper.GetWindowData(curLayerName);

                            rec(ret);
                        },
                        end: () => {
                            let ret = HrsRuningHelper.GetWindowData(curLayerName);

                            rec(ret);
                        }
                    });
                });
            case "内容区": {
                let resTypeId = "智能文档"
                let udsCode = data[ParameterName.圈];
                let showNav = data[ParameterName.是否显示导航栏];
                showNav = (typeof showNav === "string" ? showNav.toLowerCase() === "true" : showNav);
                contextObj.LoadPage({ loadType, resTypeId, resDetailId, udsCode, showNav });
                break;
            }
        }
    }

    /**
     * 打开列表
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     * @param {any} isSwitchDomain
     */
    static async OpenList(contextObj, action, data, exeState, isSwitchDomain) {
        let loadType = data[ParameterName.页面打开方式];
        switch (loadType) {
            case "内容区": {
                let resTypeId = "列表";
                contextObj.LoadPage({ resTypeId, resDelId: data[ParameterName.数据明细ID] });
                break;
            }
        }
    }

    /**
     * 打开页面
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     */
    static async OpenPageUrl(contextObj, action, data, exeState, isSwitchDomain) {
        let openPageType = data[ParameterName.页面打开方式];
        let circle = data[ParameterName.圈];
        let isShowBar = data[ParameterName.是否显示导航栏];
        isShowBar = (typeof isShowBar === "string" ? isShowBar.toLowerCase() === "true" : isShowBar);
        let pageId = data[ParameterName.数据明细ID];
        let actionStr = "pageViewById";
        let title = data[ParameterName.弹窗及侧边栏显示标题];
        let height = data[ParameterName.弹出高度];
        let width = data[ParameterName.弹出宽度];
        if (circle) {
            //圈名称转换
            let circleData = ResourceApi.GetResourceDetailRelByResTypeIdAndViewId({
                "resTypeId": "9d60ea62-1ff1-42b6-bf78-270d41c99ad4",
                "viewId": "548fdb3d-30dd-4c92-9074-b46593651844",
                "row": 0,
                "source": "资源类型",
                "matching": [
                    {
                        "relId": "resource_detail_id",
                        "compare": "=",
                        "val": circle
                    }
                ]
            });

            if (circleData && circleData.length > 0) {
                circleData = circleData[0];
                circle = circleData["3213904c-13bd-453b-ae62-c06c04f2c42e"];
            }
            else {
                circle = null;
            }
        }

        if (!circle) {
            circle = webapi.sysName;
        }
        if (isShowBar === "True") {
            actionStr = "pageWithNav";
        }
        if (!pageId) {
            layer.msg("未配置页面ID");
            return;
        }
        let url = `/${circle}/${actionStr}?pageid=${pageId}`;

        if (HrsApp.PageUrlPar["time"]) {
            if (url.indexOf("?") > 0) {
                url = `${url}&time=${HrsApp.PageUrlPar["time"]}`;
            }
            else {
                url = `${url}?time=${HrsApp.PageUrlPar["time"]}`;
            }
        }

        switch (openPageType) {
            // 弹出
            case "弹出":
                return new Promise((rec, rej) => {
                    let curLayerName = "";
                    let option = {
                        type: 2,
                        title: title,
                        area: ['90%', '90%'], //设置宽高
                        content: url,
                        success: function (layero, index) {
                            curLayerName = layero.find('iframe')[0]['name'];
                        },
                        yes: function (index, layero) {
                            let ret = HrsRuningHelper.GetWindowData(curLayerName);

                            rec(ret);
                        },
                        end: () => {
                            let ret = HrsRuningHelper.GetWindowData(curLayerName);

                            rec(ret);
                        }
                    }
                    if (width) {
                        option.area[0] = width;
                    }
                    if (height) {
                        option.area[1] = height;
                    }
                    layer.open(option);
                });
                break;
            // 新页卡
            case "新页卡":
                window.open(url);
                break;
            // 内容区
            case "内容区":
                let pageType = data[ParameterName.页面类型];

                let para = {
                    "resTypeId": "页面内容",
                    "pageId": pageId,
                    "isCustomPage": pageType === "自定义页面"
                }
                contextObj.LoadPage(para);
                break;
            case "侧边栏":
                return new Promise((rec, j) => {
                    let curLayerName = "";
                    sideLayer.open({
                        title: title,
                        type: 2,
                        closeBtn: 1,
                        content: url,
                        end: () => {
                            let ret = HrsRuningHelper.GetWindowData(curLayerName);
                            rec(ret);
                        }
                    })
                })
        }
    }

    /**
     * 讨论
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     */
    static async Discuss(contextObj, action, data, exeState, isSwitchDomain) {
        if (window.HrsEnv?.Release) {
            layer.msg("发布环境不支持讨论");
            return;
        }
        let resDesId = data[ParameterName.数据明细ID];
        if (!resDesId) {
            layer.msg("未获取到明细数据ID");
            return;
        }
        const zldiscuss = document.querySelector('#zldiscuss');
        if (!zldiscuss) return;
        const compoent = contextObj?.component?.component ? contextObj?.component?.component : contextObj?.component ? contextObj?.component : contextObj;
        let linkOption = null;
        if (compoent) {
            const view = compoent.View;
            const viewTypeName = view.resource_view_type;
            const resId = view.view_type_id;
            const detailId = resDesId;
            let viewId = "";
            if ("界面视图,选项视图".includes(viewTypeName)) {
                const retData = ResourceApi.GetDefaultSingleViewByResTypeId(resId, isSwitchDomain);
                viewId = retData?.resource_detail_id;
            } else if ("关系视图,关系选项视图".includes(viewTypeName)) {
                const retData = ResourceApi.GetDefaultSingleViewByRelationResTypeId(resId, isSwitchDomain);
                viewId = retData?.resource_detail_id;
            }
            linkOption = {
                sign: 2,
                resId,
                viewId,
                detailId
            }
        }
        zldiscuss.LoadDiscuss(resDesId, null, linkOption);
        zldiscuss.Show = true;
    }

    /**
     * 权限管理
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     */
    static async RightsManagement(contextObj, action, data, exeState, isSwitchDomain) {
        let resDesId = data[ParameterName.数据明细ID];
        let resTypeId = data[ParameterName.资源类型];
        let UdsCode = webapi.udsCode;
        let allowSwitchDomain = contextObj?.AllowSwitchDomain;
        if (allowSwitchDomain === true && webapi.sysSwitchUds) {
            UdsCode = webapi.sysSwitchUds;
        }
        if (!resDesId) {
            return;
        }
        let iframeWin = null;
        //初始化状态：只允许本人编辑
        let statuEdit = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify({
            "resTypeId": "7aac8f4c-60de-42a1-ac2a-430d2ae362f3",
            "viewId": "a060e94f-64f0-424c-848d-0db45b6401ab",
            "row": 0,
            "source": "资源类型",
            "matching": [
                {
                    "relId": "resource_detail_id",
                    "compare": "=",
                    "val": resDesId
                }
            ]
        }), '')?.Data;
        let isEdit = 0;
        if (Array.isArray(statuEdit) && statuEdit.length > 0) {
            let statuEditData = statuEdit[0]?.["57350357-2601-4410-af53-455a0425c731"];
            if (statuEditData == "True") {
                isEdit = 1;
            } else {
                isEdit = 2;
            }
        }
        let option = {
            type: 2,
            moveOut: true,
            title: "管理权限",
            shade: 0.3,
            zIndex: 9,
            area: ['80vw', '80vh'],
            content: `/hrsqm/Ermission?isEdit=${isEdit}`,
            success: function (layero) {
                iframeWin = window[layero.find('iframe')[0]['name']];
                iframeWin.webapi.udsCode = UdsCode;
                iframeWin.webapi.sysId = webapi.sysId;
                iframeWin.InitTable(resDesId, resTypeId);
            }
        };
        if (isEdit) {
            option.btn = ["保存", "关闭"];
            option.btn1 = function (index, layero) {
                iframeWin.SaveEditChange();
                layer.close(index);
            };
        } else {
            option.btn = ["关闭"];
        }
        option.btn2 = function (index, layero) {
            layer.close(index);
        };
        option.end = function () {
        };
        layer.open(option);
    }

    /**
     * 邮箱用户
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     */
    static async MailUser(contextObj, action, data, exeState, isSwitchDomain) {
        //判断是否为纯对象
        const isPlainObject = (value) => {
            // 首先排除 null 和非 object 类型
            if (value === null || value === undefined || typeof value !== 'object') {
                return false;
            }
            // 使用 Object.prototype.toString.call 来获取精确的类型
            return Object.prototype.toString.call(value) === '[object Object]';
        }
        const { LdapApi: { addUser, modifyUser, deleteUser } } = await import('/runtime/api/ldapApi.js?v=638981335456298880');
        const mailAccount = data[ParameterName.邮件账号];
        const mailName = data[ParameterName.邮箱名称];
        const mobile = data[ParameterName.手机号码];
        let expandJson = data[ParameterName.邮箱拓展信息];
        if (!isPlainObject(expandJson)) expandJson = {};
        const mailPassword = data[ParameterName.邮箱密码];
        const mailEditType = data[ParameterName.邮箱编辑方式CUD];

        const userData = {
            "account": mailAccount,
            "name": mailName,
            "password": mailPassword,
            "mobile": mobile,
            ...expandJson
        }

        if (mailEditType === '新增') {
            if (!mailAccount) {
                exeState.isAbort = true;
                zlHint.ShowInfo("请填写邮件账号");
                return;
            }

            if (!mailName) {
                exeState.isAbort = true;
                zlHint.ShowInfo("请填写人员姓名");
                return;
            }

            if (!mailPassword) {
                exeState.isAbort = true;
                zlHint.ShowInfo("请填写完整邮箱密码");
                return;
            }
            //拆分姓名，按照第一个字符为姓，其余为名
            const nameArr = mailName.split("");
            const sn = nameArr[0];
            const givenname = nameArr.slice(1).join("");

            userData.sn = sn;
            userData.givenname = givenname;
        }
        else {
            if (!mailAccount) {
                exeState.isAbort = true;
                zlHint.ShowInfo("请填写邮件账号");
                return;
            }
        }

        if (mailEditType === '新增') {
            try {
                const ret = await addUser(userData);
                return ret;
                //if (!ret.success) {
                //    exeState.isAbort = true;
                //    //console.error('添加用户失败:', ret);
                //    //layer.alert("添加用户失败:" + ret.msg, {});
                //    zlHint.ShowError("添加用户失败",new Error(ret.Msg));
                //    return;
                //}
            } catch (error) {
                exeState.isAbort = true;
                //console.error('添加用户失败:', error);
                //layer.alert("添加用户失败");
                zlHint.ShowError("添加用户失败", error);
            }
        }
        else if (mailEditType === '修改') {
            try {
                const ret = await modifyUser(userData);
                return ret;
                //if (!ret.success) {
                //    exeState.isAbort = true;
                //    //console.error('修改用户失败:', ret);
                //    //layer.alert("修改用户失败:" + ret.msg);
                //    zlHint.ShowError("修改用户失败",new Error(ret.Msg));
                //    return;
                //}
            } catch (error) {
                exeState.isAbort = true;
                //console.error('修改用户失败:', error);
                //layer.alert("修改用户失败");
                zlHint.ShowError("修改用户失败", error);
            }
        }
        else if (mailEditType === '删除') {
            try {
                const ret = await deleteUser(userData);
                return ret;
                //if (!ret.success) {
                //    exeState.isAbort = true;
                //    //console.error('删除用户失败:', ret);
                //    //layer.alert("删除用户失败:" + ret.msg);
                //    zlHint.ShowError("删除用户失败",new Error(ret.Msg));
                //    return;
                //}
            } catch (error) {
                exeState.isAbort = true;
                //console.error('删除用户失败:', error);
                //layer.alert("删除用户失败");
                zlHint.ShowError("删除用户失败", error);
            }
        }

    }

    /**
     * 邮箱组
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     */
    static async MailGroup(contextObj, action, data, exeState, isSwitchDomain) {
        const { LdapApi: { addGroup, modifyGroup, deleteGroup } } = await import('/runtime/api/ldapApi.js?v=638981335456298880');
        const mailAccount = data[ParameterName.邮件账号];
        const mailName = data[ParameterName.邮箱名称];
        const mailEditType = data[ParameterName.邮箱编辑方式CUD];
        if (mailEditType === '新增') {
            if (!mailAccount) {
                exeState.isAbort = true;
                zlHint.ShowInfo("请填写邮件账号");
                return;
            }
            if (!mailName) {
                exeState.isAbort = true;
                zlHint.ShowInfo("请填写邮箱组名称");
                return;
            }
        }
        else {
            if (!mailAccount) {
                exeState.isAbort = true;
                zlHint.ShowInfo("请填写邮件账号");
                return;
            }
        }
        const groupData = {
            account: mailAccount,
            name: mailName,
        }
        if (mailEditType === '新增') {
            try {
                groupData.listmemberaccount = [];
                const ret = await addGroup(groupData);
                return ret;
                //if (!ret.success) {
                //    exeState.isAbort = true;
                //    //console.error('添加用户组失败:', ret);
                //    //layer.alert("添加用户组失败:" + ret.msg);
                //    zlHint.ShowError("添加用户组失败",new Error(ret.Msg));
                //    return;
                //}
            } catch (error) {
                exeState.isAbort = true;
                //console.error('添加用户组失败:', error);
                //layer.alert("添加用户组失败");
                zlHint.ShowError("添加用户组失败", error);
            }
        }
        else if (mailEditType === '修改') {
            try {
                const ret = await modifyGroup(groupData);
                return ret;
                //if (!ret.success) {
                //    exeState.isAbort = true;
                //    //console.error('修改用户组失败:', ret);
                //    //layer.alert("修改用户组失败:" + ret.msg);
                //    zlHint.ShowError("修改用户组失败",new Error(ret.Msg));
                //    return;
                //}
            } catch (error) {
                exeState.isAbort = true;
                //console.error('修改用户组失败:', error);
                //layer.alert("修改用户组失败");
                zlHint.ShowError("修改用户组失败", error);
            }
        }
        else if (mailEditType === '删除') {
            try {
                const ret = await deleteGroup(groupData);
                return ret;
                //if (!ret.success) {
                //    exeState.isAbort = true;
                //    //console.error('删除用户组失败:', ret);
                //    //layer.alert("删除用户组失败:" + ret.msg);
                //    zlHint.ShowError("删除用户组失败",new Error(ret.Msg));
                //    return;
                //}
            } catch (error) {
                exeState.isAbort = true;
                //console.error('删除用户组失败:', error);
                //layer.alert("删除用户组失败");
                zlHint.ShowError("删除用户组失败", error);
            }
        }

    }

    /**
     * 获取资源明细数据
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     * @param {any} isSwitchDomain
     * @returns
     */
    static async GetDetailData(contextObj, action, data, exeState, isSwitchDomain) {
        let resTypeId = data[ParameterName.资源类型];
        let viewId = data[ParameterName.资源视图];
        let resDetailId = data[ParameterName.数据明细ID];
        let matching = []
        let matchParas = data[ParameterName.查询条件];
        let para = {
            "resTypeId": resTypeId,
            "viewId": viewId,
            "row": 0,
            "source": "资源类型"
        }

        // 如果有资源明细ID，则添加匹配条件
        if (resDetailId) {
            matching.push({
                "relId": "resource_detail_id",
                "compare": "=",
                "val": resDetailId
            });
        }
        if (matchParas) {
            if (Array.isArray(matchParas)) {
                matching.push(...matchParas);
            } else {
                matching.push(matchParas)
            }
        }
        if (matching.length > 0) {
            para["matching"] = matching;
        }

        let ret = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify(para), "",
            {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
            });
        // 如果有资源明细ID，则返回单条数据，否则返回数组
        return resDetailId ? ret.Data[0] : ret.Data;
    }

    /**
     * 编辑组成员
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     */
    static async EditGroupMember(contextObj, action, data, exeState, isSwitchDomain) {
        const { LdapApi: { addMembersToGroup, removeMembersFromGroup } } = await import('/runtime/api/ldapApi.js?v=638981335456298880');
        const groupAccount = data[ParameterName.邮件账号];
        const groupMemberAccount = data[ParameterName.成员邮箱账号];
        const groupType = data[ParameterName.邮箱编辑方式CD];
        if (!groupAccount || !groupMemberAccount) {
            exeState.isAbort = true;
            //layer.alert("请填写完整邮箱组信息");
            zlHint.ShowInfo("请填写完整邮箱组信息");
            return;
        }
        const save_data = {
            groupaccount: groupAccount,
            listmemberaccount: [groupMemberAccount]
        }
        if (groupType === '新增') {
            try {
                const ret = await addMembersToGroup(save_data);
                return ret;
                //if (!ret.success) {
                //    exeState.isAbort = true;
                //    //console.error('添加组成员失败:', ret);
                //    //layer.alert("添加组成员失败:" + ret.msg);
                //    zlHint.ShowError("添加组成员失败",new Error(ret.Msg));
                //    return;
                //}
            } catch (error) {
                exeState.isAbort = true;
                //console.error('添加组成员失败:', error);
                //layer.alert("添加组成员失败");
                zlHint.ShowError("添加组成员失败", error);
            }
        }
        else if (groupType === '移除') {
            try {
                const ret = await removeMembersFromGroup(save_data);
                return ret;
                //if (!ret.success) {
                //    exeState.isAbort = true;
                //    //console.error('移除组成员失败:', ret);
                //    //layer.alert("移除组成员失败:" + ret.msg);
                //    zlHint.ShowError("移除组成员失败",new Error(ret.Msg));
                //    return;
                //}
            } catch (error) {
                exeState.isAbort = true;
                //console.error('移除组成员失败:', error);
                //layer.alert("移除组成员失败");
                zlHint.ShowError("移除组成员失败", error);
            }
        }
    }

    /**
     * 打开内容文档
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     */
    static async OpenContentDocument(contextObj, action, data, exeState, isSwitchDomain) {
        let openPageType = data[ParameterName.页面打开方式];
        let detailId = data[ParameterName.数据明细ID];
        let isShowBar = data[ParameterName.是否显示导航栏];
        let url = `/${webapi.sysName}/dashboard?id=${detailId}`; //isShowBar === "true" ? `/${webapi.sysName}/pageWithNav?pageid=${detailId}` : `/${webapi.sysName}/pageViewById?pageid=${detailId}`;
        switch (openPageType) {
            // 弹出
            case "弹出":
                layer.open({
                    type: 2,
                    title: "",
                    area: ['90%', '90%'], //设置宽高
                    content: url
                });
                break;
            // 新页卡
            case "新页卡":
                window.open(url);
                break;
            // 内容区
            case "内容区":
                {
                    let ret = hrsPost('/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId', JSON.stringify({
                        "resTypeId": "7aac8f4c-60de-42a1-ac2a-430d2ae362f3",
                        "viewId": "a060e94f-64f0-424c-848d-0db45b6401ab",
                        "row": 0,
                        "source": "资源类型",
                        "matching": [
                            {
                                "relId": "resource_detail_id",
                                "compare": "=",
                                "val": detailId
                            }
                        ]
                    }), "", {
                        udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
                    });
                    if (!ret.Success) {
                        exeState.isAbort = true;
                        //layer.alert(ret.Msg);
                        zlHint.ShowError(new Error(ret.Msg));
                        return;
                    }
                    let typeData = ret.Data;
                    if (!typeData || typeData.length == 0) {
                        exeState.isAbort = true;
                        //layer.alert("未找到内容文档");
                        zlHint.ShowInfo("未找到内容文档");
                        return;
                    }
                    typeData = typeData[0];
                    // 获取文档类型
                    const docType = typeData["bfc644fd-5e6a-41d1-b31f-50778b0d4672"];
                    let type = "";
                    let nodeTypeId = "";
                    let useAsComponent = false;
                    nodeTypeId = typeData["resource_type_id"];
                    switch (docType) {
                        //文档库资源
                        // 值域
                        case 'a81d7212-fbd1-f238-e9fd-346b454e77b1':
                            type = "文档";
                            break;
                        // 智能文档
                        case 'e47a7cdc-f0d5-4ef6-baea-c6a54e698bfb':
                            type = "智能文档";
                            break;
                        case null:
                        case undefined:
                        case "":
                            exeState.isAbort = true;
                            //layer.alert(`当前类型${docType}不支持`);
                            zlHint.ShowInfo(`当前类型${docType}不支持`);
                            return;
                        default: {
                            type = "列表";
                            break;
                        }
                    }

                    let para = {
                        "resTypeId": type,
                        "pageId": detailId,
                        "resDelId": detailId,
                        "useAsComponent": useAsComponent,
                        nodeTypeId
                    }
                    contextObj.LoadPage(para);
                }
                break;
            default: {
                exeState.isAbort = true;
                //layer.alert(`当前类型${openPageType}不支持`);
                zlHint.ShowInfo(`当前类型${openPageType}不支持`);
                return;
            }
        }
    }

    /**
     * AI会话过程
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     */
    static async AIConversation(contextObj, action, data, exeState, isSwitchDomain) {
        if (window.HrsEnv?.Release) {
            layer.msg("发布环境不支持AI会话");
            return;
        }
        await ElementFactory.LoadCustomElement(["zl-aichat"]);
        let showHistory = data[ParameterName.是否显示AI会话历史];
        const detail = data[ParameterName.资源明细内容];
        const detailId = detail.resource_detail_id;
        const trueArr = [
            'true',
            'TRUE',
            'True',
            true,
            1,
            "1"
        ]
        if (trueArr.includes(showHistory)) {
            showHistory = true;
        }
        //Ai存的数据视图Id
        const view = await ResourceApi.GetResourceViewAsync("fda12c7d-fd27-4a74-9483-9503b05c2b5f");
        //对应的展现Id
        const viewShowId = 'dc53122b-47f0-48e1-8c5a-ec441e3b5295';
        if (!view) {
            exeState.isAbort = true;
            zlHint.ShowError("未找到资源视图");
            return;
        }
        const ViewShows = view.ViewShows;
        if (ViewShows.length === 0) {
            exeState.isAbort = true;
            zlHint.ShowError("未找到视图展现");
            return;
        }
        const findShow = ViewShows.find(m => m.ViewShowId === viewShowId);
        if (!findShow) {
            exeState.isAbort = true;
            zlHint.ShowError("未找到视图展现");
            return;
        }
        const prop = findShow.Prop;
        const option = {
            curModelId: detailId,
            hideSession: !showHistory,
            view: view,
            viewShow: findShow,
            prop: prop,
            onLinkTrigger: function (selectedItems) {

            }
        }

        layer.open({
            type: 1,
            title: "",
            area: ['80vw', '80vh'], //设置宽高
            content: `<div id="ai-conversation" style="width: 100%;height: 100%;"><zl-aichat></zl-aichat></div>`,
            success: function (layero, index) {
                const chat = layero.find("zl-aichat")[0];
                chat.option = option;
            }
        });
    }

    /**
     * 打开考卷
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     */
    static async OpenExamPaper(contextObj, action, data, exeState, isSwitchDomain) {
        const option = {
            安排期次: data[ParameterName.安排期次],
            报名人员: data[ParameterName.报名人员],
            对应考卷: data[ParameterName.对应考卷],
            复考次数: data[ParameterName.复考次数],
            及格比例: data[ParameterName.及格比例],
            考期开始时间: data[ParameterName.考期开始时间],
            考期结束时间: data[ParameterName.考期结束时间],
            是否开卷: data[ParameterName.是否开卷],
            是否顺序随机: data[ParameterName.是否顺序随机],
            是否正确答案: data[ParameterName.是否正确答案],
            选项内容: data[ParameterName.选项内容],
            试题分数: data[ParameterName.试题分数],
            试题类型: data[ParameterName.试题类型],
            试题内容: data[ParameterName.试题内容],
            答题评卷_资源: data[ParameterName.答题评卷_资源],
            考卷形态: data[ParameterName.考卷形态],
            考试记录_资源: data[ParameterName.资源类型],
            考试记录_资源视图: data[ParameterName.资源视图],
            试题选项主数据_资源视图: data[ParameterName.试题选项视图],
            试题主数据_资源视图: data[ParameterName.试题主数据视图],
            数据明细ID: data[ParameterName.数据明细ID],
            考试状态: data[ParameterName.考试状态],
            考卷试题关系资源: data[ParameterName.考卷试题关系资源],
            题目附件: data[ParameterName.题目附件],
            试题与试题选项关系: data[ParameterName.试题与试题选项关系],
            关联考试记录: data[ParameterName.关联考试记录],
            关联考题: data[ParameterName.关联考题],
            答题内容: data[ParameterName.答题内容],
            是否顺序随机: data[ParameterName.是否顺序随机],
            答案内容: data[ParameterName.答案内容],
            初评评语: data[ParameterName.初评评语],
            初评得分: data[ParameterName.初评得分],
            答案类型: data[ParameterName.答案类型],
            试题参考答案视图: data[ParameterName.试题参考答案视图],
            复评评语: data[ParameterName.复评评语],
            复评得分: data[ParameterName.复评得分],
            考试得分: data[ParameterName.考试得分],
            是否及格: data[ParameterName.是否及格],
            答案关联试题: data[ParameterName.答案关联试题],
            查询时查看答案: data[ParameterName.查询时查看答案],
            考生开始考试时间: data[ParameterName.考生开始考试时间],
            考生结束考试时间: data[ParameterName.考生结束考试时间],
            进入考试次数: data[ParameterName.进入考试次数],
        }
        switch (option.考卷形态) {
            case "答卷": {
                await ElementFactory.LoadCustomElement(["zl-examination"]);
                return new Promise((rec, rej) => {
                    layer.open({
                        type: 1,
                        title: "",
                        closeBtn: 0,
                        area: ['100vw', '100vh'], //设置宽高
                        content: `<div id="ai-conversation" style="width: 100%;height: 100%;"><zl-examination></zl-examination></div>`,
                        success: function (layero, index) {
                            const chat = layero.find("zl-examination")[0];
                            chat.option = option;
                            chat.closeIndex = index;
                        },
                        move: false,
                        resize: false,
                        shadeClose: false,
                        end: () => {
                            rec(true);
                        }
                    });
                });

                break;
            }
            case "初评": {
            }
            case "复评": {
            }
            case "查询": {
                await ElementFactory.LoadCustomElement(["zl-examscore"]);
                return new Promise((rec, rej) => {
                    layer.open({
                        type: 1,
                        title: "",
                        closeBtn: 0,
                        area: ['100vw', '100vh'], //设置宽高
                        content: `<div id="ai-conversation" style="width: 100%;height: 100%;"><zl-examscore></zl-examscore></div>`,
                        success: function (layero, index) {
                            const chat = layero.find("zl-examscore")[0];
                            chat.option = option;
                            chat.closeIndex = index;
                        },
                        move: false,
                        resize: false,
                        shadeClose: false,
                        end: () => {
                            rec(true);
                        }
                    });
                });
                break;
            }
            default: {
                layer.msg("未知考卷形态：" + 考卷形态);
            }
        }
    }

    /**
     * 打开URL
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     */
    static async OpenURL(contextObj, action, data, exeState, isSwitchDomain) {
        let openPageType = data[ParameterName.页面打开方式];
        let url = data[ParameterName.页面地址];
        let title = data[ParameterName.弹窗及侧边栏显示标题];
        let height = data[ParameterName.弹出高度];
        let width = data[ParameterName.弹出宽度];

        if (HrsApp.PageUrlPar["time"]) {
            if (url.indexOf("?") > 0) {
                url = `${url}&time=${HrsApp.PageUrlPar["time"]}`;
            }
            else {
                url = `${url}?time=${HrsApp.PageUrlPar["time"]}`;
            }
        }

        switch (openPageType) {
            // 弹出
            case "弹出":
                return new Promise((rec, rej) => {
                    let curLayerName = "";
                    let option = {
                        type: 2,
                        title: title,
                        area: ['90%', '90%'], //设置宽高
                        content: url,
                        success: function (layero, index) {
                            curLayerName = layero.find('iframe')[0]['name'];
                        },
                        yes: function (index, layero) {
                            let ret = HrsRuningHelper.GetWindowData(curLayerName);

                            rec(ret);
                        },
                        end: () => {
                            let ret = HrsRuningHelper.GetWindowData(curLayerName);

                            rec(ret);
                        }
                    }
                    if (width) {
                        option.area[0] = width;
                    }
                    if (height) {
                        option.area[1] = height;
                    }
                    layer.open(option);
                });
                break;
            // 新页卡
            case "新页卡":
                window.open(url);
                break;
            // 内容区
            case "内容区":
                let para = {
                    "resTypeId": "子页面",
                    "url": url
                }
                contextObj.LoadPage(para);
                break;
            case "侧边栏":
                return new Promise((rec, j) => {
                    let curLayerName = "";
                    sideLayer.open({
                        title: title,
                        type: 2,
                        closeBtn: 1,
                        content: url,
                        end: () => {
                            let ret = HrsRuningHelper.GetWindowData(curLayerName);
                            rec(ret);
                        }
                    })
                })
        }
    }

    /**
     * 编辑明细后组合关系过程
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     */
    static async CombineRelationshipsAfterEditingDetails(contextObj, action, data, exeState, isSwitchDomain) {
        const { promise, reject, resolve } = Promise.withResolvers();
        let 后组合资源 = data[ParameterName.后组合资源];
        let 编辑位置 = data[ParameterName.编辑位置];
        let 名称属性ID = data[ParameterName.名称属性ID];

        let para = {
            type: 1,
            title: "后组合资源",
            zIndex: 15,
            area: ['600px', '250px'], //设置宽高
            btn: ["确定", "取消"],
            content: `<div class="zl-single-container">
                            <div class="zl-modal-label">后组合主资源</div>
                            <div class="zl-col">
                                <div id="主资源" class="zl-modal-input"></div>
                            </div>
                            <div class="zl-modal-label">资源明细</div>
                            <div class="zl-col">
                                <div id="资源明细" class="zl-modal-input"></div>
                            </div>    
                        </div>`,
            success: function (layero, index) {
                let 主数据列表 = zlPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify({
                    "resTypeId": "d798320d-d873-4843-9031-a03ffe379d3f",
                    "viewId": "bb57f5d2-411e-4f51-9f58-f7677a72500e",
                    "source": "资源类型",
                    "matching": [
                        {
                            "relId": "be2e2b22-be64-48d6-af93-92ae7138b8a4",
                            "compare": "=",
                            "val": 后组合资源
                        }
                    ]
                }), "").Data;
                $("#主资源").dxSelectBox({
                    dataSource: 主数据列表,
                    displayExpr: 'da35f463-f652-4c50-9e3e-4a686907ec69_Name',
                    valueExpr: 'da35f463-f652-4c50-9e3e-4a686907ec69',
                    searchEnabled: true,
                    onValueChanged(data) {
                        let { value } = data;
                        let 资源明细 = [];
                        if (value) {
                            资源明细 = zlPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify({
                                "resTypeId": value,
                                "source": "资源类型"
                            }), "").Data;
                        }
                        $("#资源明细").dxTagBox("instance").option("dataSource", 资源明细);
                    }
                })

                $("#资源明细").dxTagBox({
                    dataSource: [],
                    displayExpr: 'detail_name',
                    valueExpr: 'resource_detail_id',
                    searchEnabled: true,
                    onValueChanged(data) {
                    }
                })
            },
            yes: function (index, layero) {
                let selectItem = $("#资源明细").dxTagBox("instance").option("selectedItems");
                let 主资源 = layero.find("#主资源").dxSelectBox("instance").option("value");
                //新增
                let savaData = {
                    "resource_detail_id": $("#资源明细").dxTagBox("instance").option("value").join(","),
                    "aftercombine_resource_id": 后组合资源,
                    resource_id: 主资源
                };
                let ret = zlPost("/api/ResourceDetailAftercombineRel/SaveResourceDetailAftercombinRel", JSON.stringify(savaData), "");
                layer.close(index);
                if (!ret.Success) {
                    zlHint.ShowError("保存失败！", new Error(ret.Msg));
                    resolve(false);
                }
                selectItem.forEach(item => {
                    item[名称属性ID] = item['detail_name'];//名称
                });
                resolve(selectItem);
            }
        };
        //侧边栏弹出
        if (编辑位置 == "侧边栏") {
            sideLayer.open(para);
        } else {
            layer.open(para);
        }
        return promise;
    }

    /**
    * 删除明细后组合关系过程
    * @param {any} contextObj
    * @param {any} action
    * @param {any} data
    * @param {any} exeState
    */
    static async CombineRelationshipsAfterDelete(contextObj, action, data, exeState, isSwitchDomain) {
        const { promise, reject, resolve } = Promise.withResolvers();
        let 后组合资源 = data[ParameterName.后组合资源];
        let 数据明细ID = data[ParameterName.数据明细ID];

        layer.confirm("确认删除？", {
            btn: ['确定', '取消'],
            icon: 3,
            title: '提示'
        },
            function (index, layero) {
                layer.close(index);
                let ret = zlPost("/api/ResourceDetailAftercombineRel/RvkSaveResourceDetailAftercombinRel", JSON.stringify([
                    {
                        "resource_detail_id": 数据明细ID,
                        "aftercombine_resource_id": 后组合资源
                    }
                ]), "");
                if (!ret.Success) {
                    zlHint.ShowError("删除失败！", new Error(ret.Msg));
                    resolve(false);
                }
                resolve(true);
            },
            function (index) {
                layer.close(index);
            });

        return promise;
    }

    /**
     * 智能文档保存
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     * @param {any} isSwitchDomain
     * @returns
     */
    static IntelligentDocumentSave(contextObj, action, data, exeState, isSwitchDomain) {
        let saveData = data[ParameterName.资源明细内容];
        if (!saveData) {
            throw new Error("未获取到保存的数据");
        }
        // 判断是否选择了智能文档模板
        if (saveData["9be35999-37a5-4868-8bfb-f16943287521"]) {
            let para = {
                "resTypeId": "ea4829d7-c266-4379-bece-dce73cf49aa0",
                "viewId": "bb11d1b6-d569-4f10-83a2-7b95a64edf0d",
                "row": 0,
                "source": "资源类型",
                "matching": [
                    {
                        "relId": "resource_detail_id",
                        "compare": "=",
                        "val": saveData["9be35999-37a5-4868-8bfb-f16943287521"]
                    }
                ]
            }
            let templateData = zlPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify(para), "", {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
            });
            if (!templateData.Success) {
                zlHint.Error(templateData.Msg + "查询模板数据出错");
                return
            }
            saveData["15671013-5a69-4421-8f1f-77fdebce49a5"] = templateData.Data[0]["c92b7ca8-8210-4107-ae23-2dad5fe75efb"];
        }
        //必填等校验
        if (contextObj?.form?.reportValidity() == false) return false;
        //保存前调用标签-检查值是否有效
        let tags = contextObj?.container?.querySelectorAll(".Data") ?? [];
        for (var i = 0; i < tags.length; i++) {
            let tag = tags[i];
            let check = tag?.CheckValue(saveData);
            if (check === false) {
                console.error("标签保存校验未通过：", tag, saveData);
                return false;
            }
        }
        //保存
        let apiRes = hrsPost('/api/FormalResourceDetail/SaveResourceDetail', JSON.stringify(saveData), "", {
            udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
        });
        if (apiRes.Success) {
            return apiRes.Data;
        }
        layer.msg(apiRes.Msg);
        return false;
    }

    /**
     * 打开关系图
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     * @param {any} isSwitchDomain
     */
    static OpenRelationGraph(contextObj, action, data, exeState, isSwitchDomain) {
        let openType = data[ParameterName.页面打开方式];
        let resDelId = data[ParameterName.数据明细ID];
        switch (openType) {
            case "内容区":
                contextObj.LoadPage({ resDelId, resTypeId: "关系图" });
                break;
        }
    }

    /**
     * 批量保存源明细
     * @param {*} contextObj 
     * @param {*} action 
     * @param {*} data 
     * @param {*} exeState 
     * @param {*} isSwitchDomain 
     */
    static SaveResourceDetails(contextObj, action, data, exeState, isSwitchDomain) {
        const resource_type_id = data[ParameterName.资源类型];
        const resource_view_id = data[ParameterName.资源视图];
        const saveData = data[ParameterName.数据明细];
        if (!saveData) {
            layer.msg("没有需要保存的数据");
            return
        };
        if (!Array.isArray(saveData)) {
            layer.msg("数据必须是数组");
            return;
        }
        saveData.forEach(oneData => {
            oneData.resource_type_id = resource_type_id;
            oneData.resource_view_id = resource_view_id;
        });
        let dataIn = {
            "resource_view_id": resource_view_id,
            "resDetails": saveData,
        }
        let UdsCode;
        let allowSwitchDomain = contextObj?.AllowSwitchDomain;
        if (allowSwitchDomain === true && webapi.sysSwitchUds) {
            UdsCode = webapi.sysSwitchUds;
        }
        let result = hrsPost('/api/FormalResourceDetail/SaveResourceDetails', JSON.stringify(dataIn), '', {
            udsCode: UdsCode ?? null,
        });
        if (result.Success == false) {
            layer.alert(result.Msg);
            return;
        } else {
            saveData.forEach(oneDate => {
                delete oneDate.save_sign;
            });
            return saveData;
        };
    }

    /**
     * API调用
     * @param {*} contextObj 
     * @param {*} action 
     * @param {*} data 
     * @param {*} exeState 
     * @param {*} isSwitchDomain 
     * @returns 
     */
    static ApiCall(contextObj, action, data, exeState, isSwitchDomain) {
        const 请求URL = data[ParameterName.请求URL];
        const 请求方式 = data[ParameterName.请求方式];
        let 参数 = data[ParameterName.参数];
        let 超时时间 = data[ParameterName.超时时间];
        const requestHeader = data[ParameterName.隔离圈服务请求头];

        if (!请求URL) {
            layer.msg("【请求URL】参数未配置");
            return;
        }
        if (!请求方式) {
            layer.msg("【请求方式】参数未配置");
            return;
        }
        if (!超时时间) {
            layer.msg("【超时时间】参数未配置");
            return;
        }

        超时时间 = parseInt(超时时间);

        //post请求
        const zlPost = function (url, postData, timeOut) {
            var result = {
                Success: false,
                Code: "",
                Data: undefined,
                Msg: "",
            }
            $.ajax({
                url: url,
                type: "post",
                async: false,
                timeout: timeOut,
                data: postData,
                processData: true,
                headers: {
                    ...requestHeader
                },
                contentType: "application/json",
                success: function (res, status, xhr) {
                    result = res;
                },
                error: function (xhr, status, error) {
                    let errMsg = error;
                    if (xhr.responseJSON) {
                        errMsg = errMsg + ":" + xhr.responseJSON?.Msg ?? "";
                    }
                    layer.alert(`POST服务调用错误,url:${url},status:${status},err:${errMsg}`)
                    result.Msg = errMsg;
                },
            });
            return result;
        }

        //get请求
        const zlGet = function (url, timeOut) {
            var result = {
                Success: false,
                Code: "",
                Data: undefined,
                Msg: "",
            }
            $.ajax({
                url: url,
                type: "get",
                async: false,
                timeout: timeOut,
                headers: {
                    ...requestHeader
                },
                processData: true,
                contentType: "application/json",
                success: function (res, status, xhr) {
                    result = res;
                },
                error: function (xhr, status, error) {
                    let errMsg = error;
                    if (xhr.responseJSON) {
                        errMsg = errMsg + ":" + xhr.responseJSON?.Msg ?? "";
                    }
                    layer.alert(`GET服务调用错误,url:${url},status:${status},err:${errMsg}`)
                },
            });
            return result;
        }

        if (请求方式 == "post") {
            if (!参数) {
                layer.msg("参数未配置");
                return;
            }
            if (typeof 参数 !== "string") {
                参数 = JSON.stringify(参数);
            }
            return zlPost(请求URL, 参数, 超时时间);
        } else if (请求方式 == "get") {
            return zlGet(请求URL, 超时时间);
        }
    }

    /**
     * 创建文档
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     * @param {any} isSwitchDomain
     */
    static async CreateDocument(contextObj, action, data, exeState, isSwitchDomain) {
        await ElementFactory.LoadCustomElement(["zl-docconfig"]);
        const resTypeId = data[ParameterName.资源类型] ? data[ParameterName.资源类型] : "fe2fad99-ec9f-4a02-9a98-87232e237334";
        const resDelId = data[ParameterName.数据明细ID];
        const isTree = ["True", "true", true].includes(data[ParameterName.是否目录树调用]) && webapi.fileSaveType === "按结构存储";
        const nameCol = data[ParameterName.创建文档新增过程参数名称列];
        let path = contextObj.GetPath();
        return new Promise((rec, rej) => {
            layer.open({
                type: 1,
                title: "创建文档",
                zIndex: 15,
                btn: ["保存"],
                area: ['400px', '220px'], //设置宽高
                content: `<zl-docconfig></zl-docconfig>`,
                success: async (layero, index) => {
                    const docconfig = layero.find('zl-docconfig')[0];
                    docconfig.option = {
                        isTree,
                        resTypeId,
                        path,
                    }
                },
                yes: async (index, layero) => {
                    const docconfig = layero.find('zl-docconfig')[0];
                    let fileInfo = await docconfig.saveFile();
                    let resource_detail_id = uuid();
                    fileInfo.source_data_id = resource_detail_id;
                    let para = {
                        "save_sign": 0,
                        "resource_type_id": resTypeId,
                        "resource_detail_id": resource_detail_id,
                        "source": "资源类型",
                        "files": [
                            {
                                ...fileInfo
                            }
                        ]
                    }
                    para[data[ParameterName.上级资源关系]] = resDelId;
                    para[nameCol] = fileInfo.file_name;
                    let ret = hrsPost("/api/FormalResourceDetail/SaveResourceDetail", JSON.stringify(para), "", {
                        udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
                    })
                    if (ret.Success === false) {
                        layer.alert(result.Msg);
                        rec({});
                        return;
                    }
                    rec(ret.Data);
                    layer.close(index);
                },
            });
        })
    }

    /**
    * 打开文档
    * @param {any} contextObj
    * @param {any} action
    * @param {any} data
    * @param {any} exeState
    * @param {any} isSwitchDomain
    */
    static OpenDocument(contextObj, action, data, exeState, isSwitchDomain) {
        const id = data[ParameterName.数据明细ID];
        const openType = data[ParameterName.页面打开方式] ?? "内容区";
        const resource_type_id = data[ParameterName.资源类型]
        switch (openType) {
            case "内容区":
                contextObj.LoadPage({
                    resTypeId: "文档",
                    resource_type_id,
                    resDelId: id,
                    option: {
                        showTree: false,
                    }
                });
                break;
        }
    }

    /**
     * 新增扩展资源关系明细
     * @param {*} contextObj 
     * @param {*} action 
     * @param {*} data 
     * @param {*} exeState 
     * @param {*} isSwitchDomain 
     * @returns 
     */
    static AddExtendResourceDetail(contextObj, action, data, exeState, isSwitchDomain) {
        const extendResTypeId = data[ParameterName.扩展资源类型ID];
        const extendResDelId = data[ParameterName.扩展资源明细ID];
        let dataIn = {
            "resource_detail_id": extendResDelId,
            "aftercombine_resource_id": extendResTypeId
        }
        let result = hrsPost("/api/ResourceDetailAftercombineRel/SaveResourceDetailAftercombinRel", JSON.stringify(dataIn), "");
        if (result.Success == false) {
            layer.alert(result.Msg);
            return;
        } else {
            return result.Data;
        };
    }

    /**
     * 删除扩展资源关系明细
     * @param {*} contextObj 
     * @param {*} action 
     * @param {*} data 
     * @param {*} exeState 
     * @param {*} isSwitchDomain 
     * @returns 
     */
    static DeleteExtendResourceDetail(contextObj, action, data, exeState, isSwitchDomain) {
        const extendResTypeId = data[ParameterName.扩展资源类型ID];
        const extendResDelId = data[ParameterName.扩展资源明细ID];

        let dataIn = {
            "resource_detail_id": extendResDelId,
            "aftercombine_resource_id": extendResTypeId
        }
        let result = hrsPost("/api/ResourceDetailAftercombineRel/RvkSaveResourceDetailAftercombinRel", JSON.stringify([dataIn]), "");
        if (result.Success == false) {
            layer.alert(result.Msg);
            return;
        } else {
            return result.Data;
        };
    }

    /**
     * 刷新界面部件
     * @param {*} contextObj 
     * @param {*} action 
     * @param {*} data 
     * @param {*} exeState 
     * @param {*} isSwitchDomain 
     * @returns 
     */
    static RefreshInterfaceComponents(contextObj, action, data, exeState, isSwitchDomain) {
        const zlPagecontent = document.querySelector("zl-pagecontent");
        if (!zlPagecontent) {
            zlHint.ShowError("当前不是页面界面");
            exeState.isAbort = true;
            return;
        }
        //这儿是刷新当前页面的界面部件，所以不能配置使用圈，因为可能是使用圈的部件发起的刷新
        webapi.blockUseUdsCodeId = "";
        zlPagecontent.pageContent.RefreshInterfaceComponents();
        //因为页面上的筛选列不是基础框架内的东西，属于部件范围，但是在刷新页面部件时，没有重新去调用查询，导致通过筛选列查询出来的数据在刷新页面部件时没有更新，所以需要手动去调用一下按钮的查询功能，从而实现数据的更新
        $("button.view-filter-button").click();
    }

    /**
     * 调用隔离圈服务
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     * @param {any} isSwitchDomain
     */
    static async CallIsolationCircleServer(contextObj, action, data, exeState, isSwitchDomain) {
        const circleServerHeader = data[ParameterName.隔离圈服务请求头];
        const circleServerParameter = data[ParameterName.隔离圈服务请求参数];
        const circleServerId = data[ParameterName.隔离圈服务];
        const detail = PageApi.GetResourceDetailRelByResTypeIdAndViewId("a3f8b9d3-6ba9-4e6a-891d-172d0279d507", "72ec6fea-93f1-45db-8c41-a4f20f818967", circleServerId, isSwitchDomain);
        if (!detail || detail.length === 0) throw "获取隔离圈服务配置明细数据错误";
        const pathName = detail[0]["48011620-4c32-463e-a93f-11ea19d0ee4c"];
        const sysName = detail[0]["d587e7bf-6586-4756-9ec9-d452f10a1bcc_3213904c-13bd-453b-ae62-c06c04f2c42e"];
        const nodeServer = webapi.NodeJSServer;
        const url = `/api/${sysName}/${pathName}`;
        const para = {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...circleServerHeader
            }
        }
        circleServerParameter && (para.body = JSON.stringify(circleServerParameter));
        let info = await fetch(nodeServer + url, para);
        let json = await info.json();
        return json;

    }

    /**
     * 批量选择
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     * @param {any} isSwitchDomain
     */
    static async BatchSelections(contextObj, action, data, exeState, isSwitchDomain) {
        return new Promise(async (rec, rej) => {
            await ElementFactory.LoadCustomElement([
                "zl-leveltreelist",
            ]);
            const circleId = data[ParameterName.圈Id]; // 圈Id
            const oldSysSwitchUds = webapi.sysSwitchUds;
            const oldCircleSign = webapi.dataSourceSign;
            const oldBlockUseUdsCodeId = webapi.blockUseUdsCodeId
            if (circleId) {
                // 查询对应圈的编码
                const findCircle = webapi.GetCircleDefinition().find(c => c.resource_detail_id === circleId);
                webapi.sysSwitchUds = findCircle["0fe38cd1-8773-40c6-8106-ef1b897b7e87"];
                webapi.blockUseUdsCodeId = circleId;
                webapi.dataSourceSign = 1;
            }
            const resTypeId = data[ParameterName.资源类型];
            const resViewId = data[ParameterName.资源视图];
            const resDisplay = data[ParameterName.资源展现];
            const editType = data[ParameterName.编辑位置];
            const paraId = data[ParameterName.批量选择选项ID];

            let ret = hrsGet(`/api/FormalResourceView/GetResourceViewDataForSetUp?resViewId=${resViewId}&showId=${resDisplay}`, "", {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
            });
            if (!ret.Success) {
                zlHint.ShowError("视图信息查询错误", new Error(ret.Msg));
                return;
            }
            let contextObjView = null;
            let contextObjData = null;
            if (!contextObj.component) {
                contextObjView = contextObj.View;
                contextObjData = contextObj.data;
            } else {
                contextObjView = contextObj.component.View;
                contextObjData = contextObj.component.data;
            }
            let view = ret.Data;
            let columnInfo = contextObjView.view_columns.find(a => a.column_id === paraId)
            const viewShow = view.ViewShows.find(a => a.ViewShowId === resDisplay);
            const option = {
                data: [],
                prop: viewShow.Prop,
                view,
                viewShow,
                selectData: contextObjData.map(a => a[columnInfo.owner_resource_type_rel_id]),
                allowSwitchDomain: circleId !== undefined || isSwitchDomain
            }
            let zlEditPage = null;
            const para = {
                type: 1,
                btn: ["确认", "取消"],
                title: "批量选择",
                zIndex: 15,
                area: ['60%', '60%'], //设置宽高
                content: `<zl-leveltreelist id="normalArea" class="zl-home" data-allowswitchdomain="${isSwitchDomain}"></zl-leveltreelist>`,
                success: async (layero, index) => {
                    zlEditPage = layero.find('zl-leveltreelist')[0];
                    zlEditPage.option = option;
                },
                yes: (index, layero) => {
                    let data = zlEditPage.GetSelectData();
                    rec({
                        status: true,
                        data
                    });
                    layer.close(index);
                },
                end: () => {
                    let data = zlEditPage.GetCurrentData(contextObjData.map(a => a[columnInfo.owner_resource_type_rel_id]));
                    if (circleId) {
                        webapi.sysSwitchUds = oldSysSwitchUds;
                        webapi.dataSourceSign = oldCircleSign;
                        webapi.blockUseUdsCodeId = oldBlockUseUdsCodeId;
                    }
                    rec({
                        status: false,
                        data
                    });
                }
            }
            switch (editType) {
                case "弹出":
                    layer.open(para);
                    break;
                case "侧边栏":
                    sideLayer.open(para);
                    break;
            }
        });
    }

    /**
     * 调用存储过程
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     * @param {any} isSwitchDomain
     */
    static async CallStoredProcedure(contextObj, action, data, exeState, isSwitchDomain) {
        const circle = data[ParameterName.圈];
        const name = data[ParameterName.存储过程名称];
        const inargs = data[ParameterName.存储过程入参];
        const outargs = data[ParameterName.存储过程出参];

        if (!circle) {
            exeState.isAbort = true;
            zlHint.ShowError("请填写圈");
            return;
        }

        if (!name) {
            exeState.isAbort = true;
            zlHint.ShowError("请填写存储过程名称");
            return;
        }

        const url = `/api/DBOperation/Procedure`;
        const para = {
            "name": name,
            "circleid": circle,
            "inargs": inargs,
            "outargs": outargs
        }

        let savaRet = hrsPost(url, JSON.stringify(para), "", {
            udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
        });
        let { Data, Success, Msg } = savaRet;
        if (!Success) {
            exeState.isAbort = true;
            zlHint.ShowInfo(Msg);
            return;
        }

        return Data;

    }

    /**
     * 内部操作服务
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     * @param {any} isSwitchDomain
     * @returns
     */
    static CallInternalService(contextObj, action, data, exeState, isSwitchDomain) {
        let view = contextObj?.Resource?.ViewInfo || contextObj?.component?.View || contextObj?.View;
        //判断是不是外部服务
        if (view) {
            if (HrsResource.IsOutsideSource(view)) {
                let ret = null;
                switch (data[ParameterName.内部服务]) {
                    case ParameterName.调用外部存储过程: {
                        let 存储过程名称 = data[ParameterName.外部存储过程名称];
                        let 存储过程参数 = data[ParameterName.外部存储过程参数];
                        ret = HrsResource.ExecuteStoredProcedure({ 存储过程名称, 存储过程参数 });
                        break
                    }
                    case ParameterName.通过条件获取资源明细: {
                        let 圈 = data[ParameterName.通过条件圈];
                        let linkConditionType = data[ParameterName.通过条件是否或] === "True" ? true : false;
                        let 通过条件视图 = data[ParameterName.通过条件视图];
                        let 通过条件资源 = data[ParameterName.通过条件资源];
                        let 通过条件查询条件 = data[ParameterName.通过条件查询条件];
                        let 通过条件数据条数 = data[ParameterName.通过条件数据条数] ?? 0;
                        ret = HrsResource.QueryResourceData({
                            "resTypeId": 通过条件资源,
                            "viewId": 通过条件视图,
                            "row": 通过条件数据条数,
                            "source": "资源类型",
                            "matching": 通过条件查询条件
                        }, view, webapi.GetCircleDefinitionCode(圈), contextObj.AllowSwitchDomain, linkConditionType);
                        break
                    }
                }
                return ret;
            }
        }
        const saveUrl = action["ApiUrl"]; // 接口地址
        const isPostMethod = action["ApiType"].toLocaleLowerCase() === "post"; // 请求模式
        let resdata = null;
        //必填等校验
        if (action["IsCheckData"] === "True") {
            const reportValidity = contextObj.component?.component?.reportValidity ? contextObj?.component?.component?.reportValidity?.bind(contextObj.component.component) : contextObj?.reportValidity?.bind(contextObj);
            if (reportValidity && reportValidity() == false) {
                exeState.isAbort = true;
                return false;
            }
        }
        if (isPostMethod) {
            const isArrayInput = action["IsApiInputArray"] === "True";
            // 组装入参
            let para = {};
            for (let p of action.Paras) {
                if (p.DisplayName) {
                    para[p.DisplayName] = data[p.Name];
                }
            }
            if (isArrayInput) {
                para = [para];
            }
            const ret = hrsPost(saveUrl, JSON.stringify(para), "", {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
            });
            if (!ret.Success) {
                exeState.isAbort = true;
                zlHint.ShowError(new Error(ret.Msg));
                return false;
            }
            resdata = ret.Data;
        } else {
            let paraStr = "";
            for (let p of action.Paras) {
                if (p.DisplayName) {
                    paraStr += `${paraStr ? "&" : "?"}${p.DisplayName}=${data[p.Name]}`;
                }
            }
            const ret = hrsGet(saveUrl + paraStr, "", {
                udsCode: (isSwitchDomain) ? webapi.sysSwitchUds : null,
            })
            if (!ret.Success) {
                exeState.isAbort = true;
                zlHint.ShowError(new Error(ret.Msg));
                return false;
            }
            resdata = ret.Data;
        }

        //更新选项缓存
        try {
            if (saveUrl.indexOf("/SaveResDetail") >= 0 || saveUrl.indexOf("/SaveResourceDetail") >= 0) {
                const resTypeId = data["10c5f25f-2bb3-4ec4-9d03-6139c55cfe4c"]?.resource_type_id || data["b0735fb8-b476-40d6-ae18-12c80deb2b7d"];
                if (resTypeId) OptionBuffer.AsyncNotifyOptionUpdateByResTypeId(resTypeId);
            }
        }
        catch (err) {
            zlHint.Error("选项更新失败", err);
        }

        //todo:临时处理内部服务出参
        if (data[ParameterName.内部服务] === "bd482221-029a-42f2-99a6-01bb7ddcc587" && Array.isArray(resdata) && resdata.length === 1) {
            resdata = resdata[0];
        }
        return resdata;
    }


    /**
    * 自定义代码
    * @param {any} contextObj
    * @param {any} action
    * @param {any} data
    * @param {any} exeState
    * @param {any} isSwitchDomain
    */
    static async CustomCode(contextObj, action, data, exeState, isSwitchDomain) {
        const code = data[ParameterName.自定义代码];
        const pars = data["envPars"]; // 获取环境参数
        const retData = data["retData"]; // 获取历史操作过程返回数据
        return await Expression.ExecuteAsync(Expression.DecodeExpCode(code), pars, retData, contextObj);
    }

    /**
     * 下载文件
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     * @param {any} isSwitchDomain
     */
    static async DownloadFile(contextObj, action, data, exeState, isSwitchDomain) {
        const isDetailInfo = data[ParameterName.是否明细文件] === "True";
        const fileProp = data[ParameterName.文件属性];
        const currentDetail = contextObj.GetCurrentData();
        const componet = contextObj?.component?.component ? contextObj?.component?.component : contextObj?.component ? contextObj?.component : contextObj;
        const viewColumns = componet.View.view_columns;
        const filecolumn = viewColumns.find(a => a.column_id === fileProp);
        const ownId = filecolumn.owner_resource_type_rel_id;
        if (isDetailInfo === false) {
            const fileInfo = currentDetail[ownId];
            if (fileInfo.length > 0) {
                const DownLoadDoc = async (files) => {
                    if (!files) {
                        zlHint.ShowError(new Error("未找到文件！"))
                        return;
                    }
                    let { id, file_path, file_name, file_type_id } = files;
                    let fileType = await FileApi.GetDocTypeListByDocTypeId(file_type_id);
                    if (!fileType) {
                        zlHint.ShowError(new Error("未找到文件类型信息！"))
                        return;
                    }
                    let { "a6ab15c5-57b6-479b-b73a-2c774c2b90f2": suffix } = fileType;
                    let finalFileName = file_name;
                    if (suffix && !file_name.toLowerCase().endsWith("." + suffix.toLowerCase())) {
                        finalFileName = file_name + "." + suffix;
                    }
                    let filePathInfo = FileApi.GetFilePath(id, file_path);
                    if (filePathInfo.isExists === false) {
                        zlHint.ShowError(new Error("未找到文件！"))
                        return;
                    }
                    let filePath = filePathInfo.file;
                    let aLink = document.createElement('a');
                    aLink.href = HrsFile.CombineResPath(webapi.udsCode, filePath, finalFileName);
                    aLink.download = finalFileName;
                    aLink.click();
                    aLink.remove();
                }
                fileInfo.forEach(file => {
                    DownLoadDoc(file);

                })
            }
        }
    }

    /**
     * 调用网页助手
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     * @param {any} isSwitchDomain
     */
    static async CallWebHelper(contextObj, action, data, exeState, isSwitchDomain) {
        return await HrsRuningHelper.WebHelperCall(
            data[ParameterName.网页助手执行命令],
            data[ParameterName.网页助手执行参数],
            data[ParameterName.网页助手扩展参数],
            undefined,
            data[ParameterName.网页助手服务地址],
            data[ParameterName.报表服务地址]);
    }

    /**
     * 移动端打开页面
     * @param {any} contextObj
     * @param {any} action
     * @param {any} data
     * @param {any} exeState
     * @param {any} isSwitchDomain
     */
    static MobileOpenPage(contextObj, action, data, exeState, isSwitchDomain) {
        const pageUrl = data[ParameterName.页面地址];
        let title = data[ParameterName.弹窗及侧边栏显示标题] || "";
        const size = data[ParameterName.打开大小] || "小";
        sideLayer.mobileOpen({
            type: 1,
            size,
            url: pageUrl,
            title
        });
    }

    static async Review(contextObj, action, data, exeState, isSwitchDomain) {
        await ElementFactory.LoadCustomElement(["zl-review"]);

        const jsonProp = data[ParameterName["录制JSON"]];
        const height = data[ParameterName["弹出高度"]] || "90%";
        const width = data[ParameterName["弹出宽度"]] || "90%";
        const curData = contextObj.GetCurrentData();
        const componet = contextObj?.component?.component ? contextObj?.component?.component : contextObj?.component ? contextObj?.component : contextObj;
        const jsonOwnId = componet.View.view_columns.find(a => a.column_id === jsonProp)?.owner_resource_type_rel_id;
        const files = curData[jsonOwnId][0];

        let { id, file_path, file_name, file_type_id } = files;
        let fileType = await FileApi.GetDocTypeListByDocTypeId(file_type_id);
        if (!fileType) {
            zlHint.ShowError(new Error("未找到文件类型信息！"))
            return;
        }
        let { "a6ab15c5-57b6-479b-b73a-2c774c2b90f2": suffix } = fileType;
        let finalFileName = encodeURIComponent(file_name);
        if (suffix && !file_name.toLowerCase().endsWith("." + suffix.toLowerCase())) {
            finalFileName = encodeURIComponent(file_name) + "." + suffix;
        }
        let filePathInfo = FileApi.GetFilePath(id, file_path);
        if (filePathInfo.isExists === false) {
            zlHint.ShowError(new Error("未找到文件！"))
            return;
        }
        let filePath = filePathInfo.file;
        const fileUrl = HrsFile.CombineResPath(webapi.udsCode, filePath, finalFileName);
        const jsonData = await fetch(fileUrl).then(res => res.json()).then(json => json);
        sideLayer.open({
            posType: SidePosType.documentCenter,
            type: 1,
            title: "录制回放",
            area: [width, height], //设置宽高
            content: `<zl-review></zl-review>`,
            success: (layero, index) => {
                const zlReviewEle = layero.find("zl-review")[0];
                zlReviewEle.option = {
                    json: jsonData,
                }
            }
        });
    }
}

//操作名称与定义关联
class CommandMap {
    static commandMaps = new Map([
        [OperationName.ResourceDetailEdit, OperationCommand.TreeBasedResourceDetailEdit],
        [OperationName.TreeBasedResourceDetailEdit, OperationCommand.TreeBasedResourceDetailEdit],
        [OperationName.ResourceRelationshipEditor, OperationCommand.ResourceRelationshipEditor],
        [OperationName.EditResourceRelationshipEditor, OperationCommand.EditResourceRelationshipEditor],
        [OperationName.SilentAddDetail, OperationCommand.SilentAddDetail],
        [OperationName.DeleteDetail, OperationCommand.DeleteDetail],
        [OperationName.PopUpResourceTypeDisplay, OperationCommand.PopUpResourceTypeDisplay],
        [OperationName.DeleteResource, OperationCommand.DeleteResource],
        [OperationName.SilentAddResourceType, OperationCommand.SilentAddResourceType],
        [OperationName.SaveResourceDetail, OperationCommand.SaveResourceDetail],
        [OperationName.SaveResource, OperationCommand.SaveResource],
        [OperationName.RemoveResourceDetailRelation, OperationCommand.RemoveResourceDetailRelation],
        [OperationName.OpenPage, OperationCommand.OpenPage],
        [OperationName.QueryResourceTableStructureData, OperationCommand.QueryResourceTableStructureData],
        [OperationName.ShowJson, OperationCommand.ShowJson],
        [OperationName.AddJSONDetail, OperationCommand.AddJSONDetail],
        [OperationName.UpdateJSONDetail, OperationCommand.UpdateJSONDetail],
        [OperationName.DeleteJSONDetail, OperationCommand.DeleteJSONDetail],
        [OperationName.OpenInternalPage, OperationCommand.OpenInternalPage],
        [OperationName.OpenPageUrl, OperationCommand.OpenPageUrl],
        [OperationName.Discuss, OperationCommand.Discuss],
        [OperationName.RightsManagement, OperationCommand.RightsManagement],
        [OperationName.MailUser, OperationCommand.MailUser],
        [OperationName.MailGroup, OperationCommand.MailGroup],
        [OperationName.OpenList, OperationCommand.OpenList],
        [OperationName.GetDetailData, OperationCommand.GetDetailData],
        [OperationName.EditGroupMember, OperationCommand.EditGroupMember],
        [OperationName.OpenContentDocument, OperationCommand.OpenContentDocument],
        [OperationName.AIConversation, OperationCommand.AIConversation],
        [OperationName.OpenExamPaper, OperationCommand.OpenExamPaper],
        [OperationName.OpenURL, OperationCommand.OpenURL],
        [OperationName.CombineRelationshipsAfterEditingDetails, OperationCommand.CombineRelationshipsAfterEditingDetails],
        [OperationName.CombineRelationshipsAfterDelete, OperationCommand.CombineRelationshipsAfterDelete],
        [OperationName.IntelligentDocumentSave, OperationCommand.IntelligentDocumentSave],
        [OperationName.OpenSmartDoc, OperationCommand.OpenSmartDoc],
        [OperationName.OpenRelationGraph, OperationCommand.OpenRelationGraph],
        [OperationName.SaveResourceDetails, OperationCommand.SaveResourceDetails],
        [OperationName.ApiCall, OperationCommand.ApiCall],
        [OperationName.CreateDocument, OperationCommand.CreateDocument],
        [OperationName.OpenDocument, OperationCommand.OpenDocument],
        [OperationName.AddExtendResourceDetail, OperationCommand.AddExtendResourceDetail],
        [OperationName.DeleteExtendResourceDetail, OperationCommand.DeleteExtendResourceDetail],
        [OperationName.RefreshInterfaceComponents, OperationCommand.RefreshInterfaceComponents],
        [OperationName.CallIsolationCircleServer, OperationCommand.CallIsolationCircleServer],
        [OperationName.BatchSelections, OperationCommand.BatchSelections],
        [OperationName.CallStoredProcedure, OperationCommand.CallStoredProcedure],
        [OperationName.CallInternalService, OperationCommand.CallInternalService],
        [OperationName.CustomCode, OperationCommand.CustomCode],
        [OperationName.DownloadFile, OperationCommand.DownloadFile],
        [OperationName.CallWebHelper, OperationCommand.CallWebHelper],
        [OperationName.MobileOpenPage, OperationCommand.MobileOpenPage],
        [OperationName.Review, OperationCommand.Review]
    ]);

    static get(key) {
        return this.commandMaps.get(key);
    }
}

export { OperationName, CommandMap, ParameterInfo };
