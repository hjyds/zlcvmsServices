import { zlHtmlElement } from "/runtime/utils/zlCustomElement.js?v=[import-ver]";
import { zlHrsDynamicComponent } from "/runtime/module/zlhrscomponentcore.js?v=[import-ver]";
import { ThemeManage } from "/runtime/utils/theme.js?v=[import-ver]";
import { MsgNotify } from "/runtime/utils/msgnotify.js?v=[import-ver]";
import { FileApi } from "/runtime/api/doctreeapi.js?v=[import-ver]";
import { PublicBaseHelper } from "/component/componentBaseHelper.js?v=[import-ver]";
import { PageApi, ResourceApi, HrsStandardConcept } from "/runtime/api/hrsqmapi.js?v=[import-ver]";
//import { TsmProject } from "/lib/tsmorph-1.0.0/ts-morph-browser.esm.js?v=[import-ver]";

export class parseUtils {
    static parseCSharpVariablesWithCustomTypes = (code) => {
        // 移除注释
        let codeWithoutComments = code
            .replace(/\/\/.*/g, '') // 单行注释
            .replace(/\/\*[\s\S]*?\*\//g, ''); // 多行注释

        const typePattern = (
            '(?:[a-zA-Z_]\\w*\\.)*[a-zA-Z_]\\w*' +
            '(?:<[^<>]*>|(?:<[^<>]*<[^<>]*>[^<>]*>))?' +
            '\\??' +
            '(?:\\[\\s*\\]\\s*)*'
        );

        const variables = [];
        const uniqueKeys = new Set();

        // 步骤1：提取方法参数（包括out/ref参数），并标记参数所在区域
        //const paramListRegex = /\(([^()]+)\)/g;
        const paramListRegex = /(?<!for\s*)(?<!while\s*)(?<!if\s*)(?<!catch\s*)(?<!switch\s*)\(([^()]+)\)/g;
        const paramRanges = [];
        let paramListMatch;
        while ((paramListMatch = paramListRegex.exec(codeWithoutComments)) !== null) {
            const [fullParamMatch, typePart, name] = paramListMatch;
            const start = paramListMatch.index;
            const end = start + paramListMatch[0].length;
            paramRanges.push({ start, end });
        }

        // 步骤2：提取参数变量（增强支持out/ref参数）
        paramListRegex.lastIndex = 0;
        while ((paramListMatch = paramListRegex.exec(codeWithoutComments)) !== null) {
            const paramsContent = paramListMatch[1];
            // 分割参数时，处理带默认值的参数（默认值中可能包含逗号）
            const paramsArray = parseUtils.splitParamsWithDefaults(paramsContent);

            paramsArray.forEach(param => {
                // 匹配规则：支持out/ref + 类型 + 变量名 + [= 默认值]
                //const paramRegex = new RegExp(
                //    `^\\s*(out|ref)?\\s*(${typePattern})\\s+([a-zA-Z_]\\w*)\\s*(=\\s*.+?)?\\s*$`
                //);

                const paramRegex = new RegExp(
                    `^\\s*(\\[.*?\\]|out|ref)?\\s*(${typePattern})\\s+([a-zA-Z_]\\w*)\\s*(=\\s*.+?)?\\s*$`
                );
                const paramMatch = param.match(paramRegex);
                if (paramMatch) {
                    const [fullMatch, modifier, typePart, name, defaultValue] = paramMatch;
                    const type = typePart?.trim();
                    if (type != "out" && type != "ref") {
                        const paramType = modifier ? `${modifier} parameter` : 'parameter';
                        //const key = `${name}-${type}-${paramType}`;
                        const key = `${name}-${type}`;
                        if (!uniqueKeys.has(key)) {
                            uniqueKeys.add(key);
                            variables.push({
                                type,
                                name: name.trim(),
                                initializer: (modifier ? `${modifier}参数` : '方法参数') + (defaultValue
                                    ? `-默认值= ${defaultValue.trim().replace(/^=/, '').trim()}` : ""),
                                context: paramType
                            });
                        }
                    }
                }
            });
        }


        // 新增：步骤3：提取for循环变量（如 for (int i = 0; ...)）
        const forPattern = new RegExp(
            `for\\s*\\(\\s*(${typePattern}|var)\\s+([a-zA-Z_]\\w*)\\s*=`,
            'g'
        );
        let forMatch;
        while ((forMatch = forPattern.exec(codeWithoutComments)) !== null) {
            const [, typePart, name] = forMatch;
            const type = typePart.trim();
            const key = `${name}-${type}`;
            if (!uniqueKeys.has(key)) {
                uniqueKeys.add(key);
                variables.push({
                    type,
                    name: name.trim(),
                    initializer: 'for循环初始化',
                    context: 'for'
                });
            }
        }

        // 新增：步骤4：提取foreach循环变量（如 foreach (var item in list)）
        const foreachPattern = new RegExp(
            `foreach\\s*\\(\\s*(${typePattern}|var)\\s+([a-zA-Z_]\\w*)\\s+in`,
            'g'
        );
        let foreachMatch;
        while ((foreachMatch = foreachPattern.exec(codeWithoutComments)) !== null) {
            const [, typePart, name] = foreachMatch;
            const type = typePart.trim();
            const key = `${name}-${type}`;
            if (!uniqueKeys.has(key)) {
                uniqueKeys.add(key);
                variables.push({
                    type,
                    name: name.trim(),
                    initializer: 'foreach迭代变量',
                    context: 'foreach'
                });
            }
        }

        // 新增：步骤5：提取catch异常变量（如 catch (Exception ex)）
        const catchPattern = new RegExp(
            `catch\\s*\\(\\s*(${typePattern})\\s+([a-zA-Z_]\\w*)\\s*\\)`,
            'g'
        );
        let catchMatch;
        while ((catchMatch = catchPattern.exec(codeWithoutComments)) !== null) {
            const [, typePart, name] = catchMatch;
            const type = typePart.trim();
            const key = `${name}-${type}`;
            if (!uniqueKeys.has(key)) {
                uniqueKeys.add(key);
                variables.push({
                    type,
                    name: name.trim(),
                    initializer: '异常变量',
                    context: 'catch'
                });
            }
        }

        // 步骤6：提取普通变量（排除参数列表区域）
        const variableRegex = new RegExp(
            `(${typePattern}|var)\\s+` +
            '([a-zA-Z_]\\w*)' +
            '(\\s*=\\s*[^;{]+)?' +
            //'(\\s*=\\s*.+?)?' +
            '(?=\\s*;|\\s*\\{|\\s*\\))',
            'g'
        );

        let match;
        while ((match = variableRegex.exec(codeWithoutComments)) !== null) {
            // 检查当前匹配是否在参数列表区域内
            const isInParamRange = paramRanges.some(range =>
                match.index >= range.start && match.index < range.end
            );
            if (isInParamRange) {
                continue; // 跳过参数区域内的匹配
            }

            const [, typePart, name, initializer] = match;
            if (["return", "new", "as", "in"].indexOf(typePart) < 0) {
                const type = typePart.trim();
                const key = `${name}-${type}`;
                if (!uniqueKeys.has(key)) {
                    uniqueKeys.add(key);
                    variables.push({
                        type,
                        name: name.trim(),
                        initializer: initializer ? initializer.trim().replace(/^=/, '').trim() : '无初始值',
                        context: 'variable'
                    });
                }
            }
        }

        return variables;
    }

    static splitParamsWithDefaults = (paramsContent) => {
        const paramsArray = [];
        let currentParam = '';
        let bracketDepth = 0; // 用于处理默认值中的括号（如 new List<int> {1,2}）

        for (const char of paramsContent) {
            if (char === ',' && bracketDepth === 0) {
                // 只有当不在括号内且遇到逗号时，才分割参数
                paramsArray.push(currentParam.trim());
                currentParam = '';
            } else {
                currentParam += char;
                // 跟踪括号深度
                if (char === '(' || char === '{' || char === '<') bracketDepth++;
                if (char === ')' || char === '}' || char === '>') bracketDepth--;
            }
        }

        // 添加最后一个参数
        if (currentParam.trim()) {
            paramsArray.push(currentParam.trim());
        }

        return paramsArray;
    }

    static parse = (code) => {
        let ret = [];

        const tsm = new TsmProject({
            useInMemoryFileSystem: true, // 使用内存文件系统
        });

        const jsCode = code;
        let sf = tsm.createSourceFile(`_tmp_${uuid()}.ts`, jsCode);

        let cls = sf.getClasses();

        let es5Fragment = jsCode;
        let exportNameds = [];
        let exportDefines = [];
        const curExports = sf.getExportDeclarations();

        curExports.forEach((e) => {
            const curDeclarationSource = e.getText();
            exportDefines.push(curDeclarationSource);

            es5Fragment = es5Fragment.replace(curDeclarationSource, "");//将export语句替换为null

            const exportSpecifiers = e.getNamedExports();

            exportSpecifiers.forEach((s) => {
                exportNameds.push({
                    original: s.getName(),
                    alias: (s.getAliasNode()?.getText()) ?? "",
                    //node:s,
                });
            });
        });

        const getExportAlias = (className) => {
            const find = exportNameds.find((f) => f.original === className);
            if (find) return find.alias;

            return "";
        }


        cls.forEach((item) => {
            let classInfo = {};

            let blockInfos = [];
            let methodInfos = [];
            let propInfos = [];
            let varInfos = [];

            let gets = item.getGetAccessors();
            let sets = item.getSetAccessors();

            const hasGeter = (propName) => {
                return gets.find(getter => getter.getName() === propName);
            };

            const hasSetter = (propName) => {
                return sets.find(setter => setter.getName() === propName);
            };

            //遍历静态块
            const curBlocks = item.getStaticBlocks();
            curBlocks.forEach((b) => {
                blockInfos.push({
                    isStatic: true,
                    source: b.getText(),
                });
            });


            //遍历方法
            const curMethods = item.getMethods();
            curMethods.forEach((m) => {
                let parInfos = [];

                const curPars = m.getParameters();
                curPars.forEach((p) => {
                    parInfos.push({
                        name: p.getName(),
                        des: "",
                    });
                });

                methodInfos.push({
                    name: m.getName(),
                    pars: parInfos,
                    parStr: parInfos.map(m => m.name).join(),
                    isStatic: m.isStatic(),
                    isAsync: m.isAsync(),
                    source: m.getText(),
                    des: (m.getJsDocs()[0]?.getText()) ?? "",
                })
            });


            //遍历属性
            const curcProps = item.getStaticProperties().concat(item.getInstanceProperties());
            curcProps.forEach((s) => {
                const propName = s.getName();
                const curGetter = hasGeter(propName);
                const curSetter = hasSetter(propName);

                const curPropInfo = {
                    name: propName,
                    isStatic: s.isStatic(),
                    source: s.getText(),
                    des: "",
                }

                if (curGetter && s === curGetter) {
                    curPropInfo["type"] = "get";
                    curPropInfo["init"] = curGetter.getBodyText();
                }
                if (curSetter && s === curSetter) {
                    curPropInfo["type"] = "set";
                    curPropInfo["init"] = curSetter.getBodyText();
                }

                if (!curGetter && !curSetter) {
                    curPropInfo["init"] = s.getInitializer()?.getText();
                    varInfos.push(curPropInfo);
                }
                else {
                    propInfos.push(curPropInfo);
                }
            });

            const curConstructor = item.getConstructors()[0];
            let constructorInfo = null;
            if (curConstructor) {
                let constructorInfos = [];
                const constructorPars = curConstructor.getParameters();
                constructorPars.forEach((p) => {
                    constructorInfos.push({
                        name: p.getName(),
                        des: "",
                    });
                });

                constructorInfo = {
                    pars: constructorInfos,
                    parStr: constructorInfos.map(m => m.name).join(),
                    source: curConstructor.getText(),
                    des: (curConstructor.getJsDocs()[0]?.getText()) ?? "",
                }
            }

            const classSource = item.getText();
            es5Fragment = es5Fragment.replace(classSource, "");//将类代码替换为""

            const className = item.getName();
            const classDes = (item.getJsDocs()[0]?.getText()) ?? "";

            es5Fragment = es5Fragment.replace(classDes, "");//将类注释替换为""

            const extendsClass = (item.getExtends()?.getText()) ?? "";

            //写入类信息
            ret.push({
                name: className,
                vars: varInfos,
                blocks: blockInfos,
                method: methodInfos,
                props: propInfos,
                source: classSource,
                constructor: constructorInfo,
                isDefaultExport: item.isDefaultExport(),
                isNamedExport: item.isNamedExport(),
                exportAlias: getExportAlias(className),
                extends: extendsClass,
                des: classDes,
            });

        });

        //解析imports
        let importInfos = [];
        const curImports = sf.getImportDeclarations();
        curImports.forEach((i) => {
            let nameInfos = [];
            let defInfos = [];

            let curNames = i.getNamedImports();
            curNames.forEach((n) => {
                //nameInfos.push(n.getText());
                const importName = n.getText();
                const findItem = exportNameds.find(x => x.original === importName);

                nameInfos.push({
                    name: importName,
                    isExport: findItem ? true : false,
                    exportAlias: findItem ? findItem.alias : "",
                });
            });

            let curDefault = i.getDefaultImport();
            if (curDefault) {
                defInfos.push(curDefault.getText());
            }

            const importSource = i.getText();
            es5Fragment = es5Fragment.replace(importSource, "");

            importInfos.push({
                path: i.getModuleSpecifierValue(),
                names: nameInfos,
                defNames: defInfos,
                source: importSource,
            });
        });

        //判断是否严格模式
        const useStrict = (((sf.getStatements()[0]?.getText()) ?? "").includes("use strict"));

        //移除多余的注释
        const curCommentStatements = sf.getStatementsWithComments();
        curCommentStatements.forEach((c) => {
            const kind = c.getKind();
            if (kind === 2 || kind === 3) es5Fragment = es5Fragment.replace(c.getText(), "");
        });


        return {
            classes: ret,
            imports: importInfos,
            exportNameds: exportNameds,
            exportDefines: exportDefines,
            es5Fragment: es5Fragment?.trim(),
            useStrict: useStrict,
        }
    }
}

class 资源 {
    资源类型Id = "";
    视图Id = "";
    var字段 = {
        暂存内容: "",
        正在编辑: "",
        编辑人Id: "",
        编辑人Name: "",
        项目名称: "3a222713-9ff3-4a22-9d72-7dce43271ca4",
        NetCore版本: "73ff530c-ae59-488f-aa27-15f7f5940406",
        调试方式: "da31cf8a-210f-42fa-a3e3-0233586fc079_Name",
        调试服务器: "9d898c9e-6f85-42a6-9845-a511d9d1c2f7_Name",
        代码变动_视图: "",
        代码变动_展现: "",
        代码变动_关联ID: "",
        代码变动_老版本: "",
        代码变动_新版本: "",
    }
    cache = {
        项目信息: null
    }

    /**
     * 获取资源明细
     * @param {any} id
     * @returns
     */
    getResourceDetail(id) {
        const ret = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify({
            "resTypeId": this.资源类型Id,
            "viewId": this.视图Id,
            "row": 0,
            "source": "资源类型",
            "matching": [{
                "relId": "resource_detail_id",
                "compare": "=",
                "val": id
            }]
        }));
        if (!ret.Success) {
            zlHint.Error(ret.Msg);
            return null;
        }
        return ret.Data[0];
    }

    /**
     * 获取项目信息
     * @returns
     */
    getProjectInfo() {
        if (this.cache.项目信息) return this.cache.项目信息;
        const ret = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify({
            "resTypeId": "dbf66542-a737-4286-a5df-f5369bd2028d",
            "viewId": "756f01b1-0680-4062-90b5-dab0a3da3db3",
            "row": 0,
            "skip": 0,
            "take": 1,
            "source": "资源类型",
            "matching": [{
                "relId": "resource_detail_id",
                "compare": "=",
                "val": this._row[this.var字段.项目Id]
            }]
        }));
        if (!ret.Success) {
            zlHint.Error(ret.Msg);
            return null;
        }
        this.cache.项目信息 = ret.Data[0];
        return this.cache.项目信息;
    }

    getDbgServer() {
        const projectInfo = this.getProjectInfo();
        if (projectInfo == null) return null;
        return projectInfo[this.var字段.调试服务器];
    }

    getProjectId() {
        return this._row[this.var字段.项目Id];
    }

    getRelationFieldId(fieldKey) {
        if (!fieldKey) return "";
        if (fieldKey.endsWith("_Name")) {
            return this._row[fieldKey.replace(/_Name$/, "")] ?? "";
        }
        return this._row[fieldKey] ?? "";
    }

    TrySaveCodeAnalysis(code, codeType, classFieldKey) {
        const para = {
            Code: code,
            CodeType: codeType,
            ProjectId: this.getProjectId() ?? "",
            ClassId: this.getRelationFieldId(classFieldKey),
            MethodId: this._row?.resource_detail_id ?? "",
        };
        const ret = hrsPost("/api/CodeManage/SaveCodeAnalysis", JSON.stringify(para), "");
        if (!ret.Success) {
            layer.msg("代码已提交，代码分析保存失败:" + ret.Msg);
            return false;
        }
        return true;
    }

    /**
     * 保存资源明细
     * @param {any} para
     * @returns
     */
    saveResourceDetail(para) {
        let ret = hrsPost("/api/FormalResourceDetail/SaveResourceDetail", JSON.stringify(para), "");
        if (!ret.Success) {
            layer.msg("服务调用失败:" + ret.Msg);
            return false;
        }
        return true;
    }

    /**
     * 获取编辑的代码
     * @returns 计算内容 如果是编辑状态，优先取暂存内容，暂存没有取正式内容
     */
    GetEditingCode() {
        const canEdit = this.CanEdit();

        //计算内容 如果是编辑状态，优先取暂存内容，暂存没有取正式内容
        let codeContent = "";
        if (canEdit) {
            codeContent = this.GetTemporaryCode();
        }
        if (!codeContent) {
            codeContent = this.GetServerCode();
        }

        return codeContent;
    }

    /**
     * 提交操作历史
     * @param {any} id 资源明细Id
     * @param {any} oldCode 旧代码
     * @param {any} newCode 新代码
     * @returns
     */
    async commitHistory(id, oldCode, newCode) {
        const { promise, reject, resolve } = Promise.withResolvers();
        const _this = this;
        let pupPara = {
            type: 1,
            moveOut: true,
            shadeClose: false,//禁止点击遮罩关闭
            title: "提交代码信息",
            shade: 0.3,
            zIndex: 9,
            area: ['500px'],
            content: `<div class="zl-layui"><zl-form class="zl-form"></zl-form></div>`,
            success: function (layero, index) {
                const zlForm = layero.find("zl-form")[0];

                let infoData = null;
                if (infoData == null) {
                    //新增
                    infoData = {
                        [_this.var字段.代码变动_关联ID]: id,
                        [_this.var字段.代码变动_老版本]: oldCode,
                        [_this.var字段.代码变动_新版本]: newCode,
                        "save_sign": 0
                    };
                }
                let viewInfo = PageApi.GetViewInfo(_this.var字段.代码变动_视图, _this.var字段.代码变动_展现, false, infoData.resource_detail_id);
                if (!viewInfo) {
                    return;
                }
                const ViewShows = viewInfo.ViewShows;

                if (ViewShows.length > 0) {
                    const findShow = ViewShows[0];
                    if (findShow) {
                        const prop = findShow.Prop;
                        zlForm.ownerContextObj = {};
                        const option = {
                            viewShow: findShow,    //展现
                            // customView: data[ParameterName.自定义视图列],
                            prop: prop,    //展现属性
                            // btnPara: data,
                            view: viewInfo,
                            onResult: resolve,
                            type: "资源明细",
                            data: infoData
                        }
                        zlForm.option = option;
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

            }
        };
        sideLayer.open(pupPara);
        return promise;
    }

    /**
     * 提交代码
     * @param {any} newCode
     * @returns
     */
    async SubmitCode(newCode) {
        const isOk = await this.commitHistory(this._row.resource_detail_id, this.GetServerCode(), newCode);
        return isOk;
    }

    /**
     * 暂存代码
     * @param {any} newCode
     * @returns
     */
    TemporaryCodeStorage(newCode) {
        const para = {
            resource_detail_id: this._row.resource_detail_id,
            resource_type_id: this.资源类型Id,
            resource_view_id: this.视图Id,
            save_sign: 1,
            [this.var字段.暂存内容]: newCode,
        }
        let isOk = this.saveResourceDetail(para);
        return isOk;
    }

    /**
     * 是否正在编辑 并且当前用户能编辑
     * @returns
     */
    CanEdit() {
        const isEditing = this._row[this.var字段.正在编辑] === "True";
        if (!isEditing) return false;
        const authority_type = this._row["authority_type"];
        //没值或者M权限能编辑
        if (!authority_type || authority_type === 'M') {
            return true;
        }
        const editUserId = this._row[this.var字段.编辑人Id] ?? "";
        if (editUserId === HrsUser.当前操作员ID) {
            return true;
        }
        return false;
    }
}

class 前端页面 extends 资源 {
    资源类型Id = "bad22530-d5bd-4fa2-ab28-ced35c930cb6";
    视图Id = "23e28cf1-7e53-453b-b7ad-1326ea4a70be";
    _row;
    #file;
    #code;
    constructor(id) {
        super(id);
        this.var字段.暂存内容 = "00f87e54-104e-4020-b385-3bd58b9b75e2";
        this.var字段.正在编辑 = "dc4660d4-d7e0-4cdf-a572-eb3bd6ea2ff5";
        this.var字段.编辑人Id = "92c0072d-100a-4efb-93d1-5d445a04c168";
        this.var字段.编辑人Name = "92c0072d-100a-4efb-93d1-5d445a04c168_Name";
        this.var字段.项目Id = "897cdcd6-c702-4219-aed7-f33407ef585d";

        this._row = this.getResourceDetail(id);
        this.#file = this._row.files[0];
    }
    /**
     * 获取代码内容
     * @returns
     */
    GetServerCode() {
        if (this.#code) return this.#code;
        const file = FileApi.GetFileContent(this.#file.file_name, this.#file.file_path);
        if (!file.isExists) {
            return ""
        }
        const code = file.content ?? "";
        this.#code = code;
        return code;
    }

    /**
     * 获取暂存代码
     * @returns
     */
    GetTemporaryCode() {
        const code = this._row[this.var字段.暂存内容] ?? "";
        return code;
    }

    /**
     * 是否正在编辑 并且当前用户能编辑
     * @returns
     */
    CanEdit() {
        return super.CanEdit();
    }

    /**
     * 提交代码
     */
    async SubmitCode(newCode) {
        //保存提交历史
        let isOk = await super.SubmitCode(newCode);
        if (!isOk) return false;
        //保存文件内容
        FileApi.UpdateFileContent({
            fileId: this.#file.file_name,
            storageTag: this.#file.file_path,
            content: newCode
        });
        //清理暂存内容
        const para = {
            resource_detail_id: this._row.resource_detail_id,
            resource_type_id: this.资源类型Id,
            resource_view_id: this.视图Id,
            save_sign: 1,
            [this.var字段.暂存内容]: "",
            [this.var字段.正在编辑]: "False",
            [this.var字段.编辑人Id]: ""
        }
        isOk = this.saveResourceDetail(para);
        if (!isOk) return false;
        return true
    }

    /**
     * 暂存代码
     */
    async TemporaryCodeStorage(newCode) {
        const isOk = await super.TemporaryCodeStorage(newCode);
        if (!isOk) return false;
        return true;
    }
}

class 代码类内容 extends 资源 {
    资源类型Id = "d40e2c53-d5b7-4db3-8fc0-c58edce87367";
    视图Id = "d773f4a1-b501-4c4c-af82-8e6ffd983b1e";//代码类方法_列表
    _row;
    constructor(id) {
        super(id);
        this.var字段.代码内容 = "f4c86029-f44c-44e4-a3fe-b8a5814eeb96";

        this.var字段.暂存内容 = "816891f9-f546-4315-9466-bc653bb8074f";
        this.var字段.正在编辑 = "71962e9e-19b0-4494-b969-9bf664d89c4d";
        this.var字段.编辑人Id = "09f1a818-e6f6-4336-985a-7552883fcaa4";
        this.var字段.编辑人Name = "09f1a818-e6f6-4336-985a-7552883fcaa4_Name";
        this.var字段.类名称 = "70b4ef86-e2eb-4e0d-863b-2eee52727b5b_Name";
        this.var字段.路径 = "98c9f7b7-2cca-43e8-a421-255f1a508f87";
        this.var字段.项目Id = "7f5c98db-cf29-4eec-9762-6267ef4c4686";

        this.var字段.代码变动_视图 = "12ec4e8a-e774-490d-8c38-387d1a8c9b93";
        this.var字段.代码变动_展现 = "2bd3f52d-e7ed-4ae4-a794-d4c984811daf";
        this.var字段.代码变动_关联ID = "c1419cff-d12b-4839-9816-6768bb932de5";
        this.var字段.代码变动_老版本 = "86359fd0-c1a1-49a9-8e93-319af4feb3db";
        this.var字段.代码变动_新版本 = "9e106206-422d-403f-bbe3-d6037e8e1b44";
        this._row = this.getResourceDetail(id);
    }

    GetServerCode() {
        const code = this._row[this.var字段.代码内容] ?? "";
        return code;
    }

    /**
     * 获取暂存代码
     * @returns
     */
    GetTemporaryCode() {
        const code = this._row[this.var字段.暂存内容] ?? "";
        return code;
    }

    /**
     * 是否正在编辑 并且当前用户能编辑
     * @returns
     */
    CanEdit() {
        return super.CanEdit();
    }

    /**
     * 提交代码
     */
    async SubmitCode(newCode) {
        let isOk = await super.SubmitCode(newCode);
        if (!isOk) return false;
        //清理暂存内容 并且保存正式内容
        const para = {
            resource_detail_id: this._row.resource_detail_id,
            resource_type_id: this.资源类型Id,
            resource_view_id: this.视图Id,
            save_sign: 1,
            [this.var字段.暂存内容]: "",
            [this.var字段.正在编辑]: "False",
            [this.var字段.编辑人Id]: "",
            [this.var字段.代码内容]: newCode,
        }
        isOk = this.saveResourceDetail(para);
        if (!isOk) return false;

        this.TrySaveCodeAnalysis(newCode, "CSharp", this.var字段.类名称);

        //const id = this._row.resource_detail_id;
        //if (this._row["471a9013-6456-4e21-838c-295a4f784bce"] === "方法") {
        //    this.#handleMethod(newCode, id);
        //}
        //else if (this._row["471a9013-6456-4e21-838c-295a4f784bce"] === "属性") {
        //    this.#handleAttribute(newCode, id);
        //}

        //this.#handleVariable(newCode, id);

        return true;
    }

    /**
     * 处理方法
     * @param {any} code
     * @param {any} id
     */
    #handleMethod(code, id) {
        /**
        * 主函数：解析包含XML文档注释的 C# 成员。
        * @param {string} fullMemberString - 包含 C# 声明的完整字符串。
        * @returns {object|null} - 包含 'comment', 'attributes', 'modifiers', 'type', 'name' 等的对象。
        */
        function parseCSharpMember(fullMemberString) {
            if (!fullMemberString || !fullMemberString.trim()) {
                return null;
            }

            // 1. (V4) 清理 BOM
            const cleanString = fullMemberString.replace(/^\uFEFF/, '');

            // 2. (V4) 分割注释与代码
            const lines = cleanString.split('\n');
            const commentLines = [];
            const codeLines = [];
            let isCodeStarted = false;

            for (const line of lines) {
                const trimmedLine = line.trim();
                if (!isCodeStarted && (trimmedLine.startsWith('///') || trimmedLine === '')) {
                    if (trimmedLine !== '') {
                        commentLines.push(line);
                    }
                } else {
                    isCodeStarted = true;
                    codeLines.push(line);
                }
            }

            const comment = commentLines.map(l => l.trim()).join('\n');
            let declarationString = codeLines.join('\n').trim(); // 使用 let，并 trim

            if (!declarationString) {
                return null; // 只有注释，没有代码
            }

            // ==================
            // === V6.0 升级 - 解析特性 ===
            // ==================

            // (这是你提供的逻辑，非常好用)
            // 支持多个特性行
            const attrRegex = /^(\s*(?:\[[^\]]+\]\s*)+)/m;
            let attributes = ""; // 用于存储解析出的特性
            const attrMatch = declarationString.match(attrRegex);

            if (attrMatch) {
                attributes = attrMatch[1].trim();
                // 从声明中移除特性，只保留纯代码
                declarationString = declarationString.replace(attrRegex, "").trim();
            }

            // ==================
            // === V6.0 升级结束 ===
            // ==================

            // 3. (V5) 调用核心解析器处理纯代码部分
            const declarationParts = _parseDeclaration(declarationString);

            if (!declarationParts) {
                return null;
            }

            // 4. 组合最终结果
            return {
                comment: comment,
                attributes: attributes, // **新增 'attributes' 字段**
                ...declarationParts // 合并 'modifiers', 'type', 'name' 等
            };
        }

        /**
         * 辅助函数：在字符串中查找匹配的闭合圆括号 ')'。
         * @private
         * @param {string} str - 要搜索的字符串。
         * @param {number} startIndex - 起始的开圆括号 '(' 的索引。
         * @returns {number} - 匹配的闭合圆括号 ')' 的索引，如果未找到则返回 -1。
         */
        const _findMatchingParen = (str, startIndex) => {
            let depth = 1;
            for (let i = startIndex + 1; i < str.length; i++) {
                if (str[i] === '(') {
                    depth++;
                } else if (str[i] === ')') {
                    depth--;
                    if (depth === 0) {
                        return i; // 找到匹配的闭合括号
                    }
                }
            }
            return -1; // 未找到匹配
        }

        /**
        * 辅助函数：解析纯粹的 C# 声明字符串（不含外部注释）。
        * @private
        * @param {string} declarationString - 不含XML注释的 C# 声明代码。
        * @returns {object|null}
        */
        const _parseDeclaration = (declarationString) => {
            // C# 的所有可能修饰符
            const MODIFIERS = new Set([
                'public', 'private', 'protected', 'internal', 'static', 'const',
                'readonly', 'volatile', 'new', 'override', 'abstract', 'sealed',
                'virtual', 'extern', 'async'
            ]);

            const trimmedString = declarationString.trim();
            if (!trimmedString) {
                return null;
            }

            // 1. 查找主体分隔符 (V4 逻辑 - 保持不变)
            const braceIndex = trimmedString.indexOf('{');  // { ... }
            const semiIndex = trimmedString.indexOf(';');   // ;
            const lambdaIndex = trimmedString.indexOf('=>');  // =>

            const delimiterIndices = [braceIndex, semiIndex, lambdaIndex].filter(index => index > -1);

            if (delimiterIndices.length === 0) {
                return null;
            }

            const bodyStartIndex = Math.min(...delimiterIndices);
            const body = trimmedString.substring(bodyStartIndex).trim();
            const declarationPart = trimmedString.substring(0, bodyStartIndex).trim();

            if (!declarationPart) {
                return null;
            }

            // 2. 解析声明
            let name = '';
            let parameters = null;
            let genericParameters = null;
            let modifiersAndTypePart = '';

            const paramIndex = declarationPart.indexOf('(');

            if (paramIndex > -1) {
                // --- 方法或构造函数 ---

                // ** V5.0 修复：使用 _findMatchingParen 替换 lastIndexOf(')') **
                // 这可以正确处理 '...(...) : base(...)'
                const lastParenIndex = _findMatchingParen(declarationPart, paramIndex);

                if (lastParenIndex === -1) {
                    return null; // 括号不匹配，解析失败
                }

                parameters = declarationPart.substring(paramIndex + 1, lastParenIndex).trim();
                const preParamPart = declarationPart.substring(0, paramIndex).trim();

                // (V4 逻辑 - 保持不变)
                const lastNameSeparatorIndex = preParamPart.lastIndexOf(' ');
                let nameAndGenericPart = '';

                if (lastNameSeparatorIndex === -1) {
                    nameAndGenericPart = preParamPart; // 构造函数
                    modifiersAndTypePart = "";
                } else {
                    nameAndGenericPart = preParamPart.substring(lastNameSeparatorIndex + 1);
                    modifiersAndTypePart = preParamPart.substring(0, lastNameSeparatorIndex).trim();
                }

                const genericIndex = nameAndGenericPart.indexOf('<');
                const lastGenericIndex = nameAndGenericPart.lastIndexOf('>');

                if (genericIndex > -1 && lastGenericIndex > genericIndex) {
                    name = nameAndGenericPart.substring(0, genericIndex).trim();
                    genericParameters = nameAndGenericPart.substring(genericIndex);
                } else {
                    name = nameAndGenericPart;
                    genericParameters = null;
                }
            } else {
                // --- 字段/属性 (V4 逻辑 - 保持不变) ---
                const lastNameSeparatorIndex = declarationPart.lastIndexOf(' ');
                if (lastNameSeparatorIndex === -1) return null;

                name = declarationPart.substring(lastNameSeparatorIndex + 1);
                modifiersAndTypePart = declarationPart.substring(0, lastNameSeparatorIndex).trim();
                parameters = null;
                genericParameters = null;
            }

            // 3. 解析修饰符/类型 (V4 逻辑 - 保持不变)
            const parts = modifiersAndTypePart.split(' ').filter(p => p.length > 0);
            const foundModifiers = [];
            const typeParts = [];
            let modifiersDone = false;

            for (const part of parts) {
                if (!modifiersDone && MODIFIERS.has(part)) {
                    foundModifiers.push(part);
                } else {
                    modifiersDone = true;
                    typeParts.push(part);
                }
            }

            const modifiers = foundModifiers.join(' ');
            const type = typeParts.join(' ');

            // 4. 返回结果
            return {
                modifiers: modifiers,
                type: type,
                name: name,
                genericParameters: genericParameters,
                parameters: parameters,
                body: body,
            };
        }

        const getSave方法 = (code, id, className) => {
            // 去掉首尾空白
            code = code.trim();
            const parse = parseCSharpMember(code);
            if (!parse) return;
            //const { name, type, parameters, body, parameters, comment, modifiers } = parse;


            return {
                "33d1173b-8fb3-4af0-9085-3f4e79c1ab17": parse.parameters || "",
                "71135d01-d2a3-4cca-9cfe-1473b56bd970": parse.type || "",
                "7d892562-48d8-4c99-b4f8-f7714194ac5e": parse.body || "",
                "9dc6b4bd-e4c1-42c4-a4fc-167c33f7452b": parse.modifiers.replace(" ", "+") || "",
                "authority_type": null,
                "c8d6bddb-5995-45b5-804f-49d826dc4bda": parse.attributes,
                "detail_name": parse.name || "",
                "e60a253b-1177-405d-91f5-320da8d7174f": parse.name || "",
                [this.var字段.路径]: className + "." + (parse.name || ""),
                "is_edit": true,
                "resource_detail_id": id,
                "resource_type_id": "cbc92673-943e-4627-9072-41bd36977f4c",
                "resource_view_id": "84b1be24-311a-4678-8475-9a250fe63cec",//代码类内容_参数测试
                "save_sign": 1,
                "source": "资源类型"
            }
        }
        const getSave6 = (code, id) => {
            // 去掉首尾空白
            code = code.trim();

            // 支持多个特性行
            const attrRegex = /^(\s*(?:\[[^\]]+\]\s*)+)/m;
            let attributes = "";
            const attrMatch = code.match(attrRegex);
            if (attrMatch) {
                attributes = attrMatch[1].trim();
                code = code.replace(attrRegex, "").trim();
            }

            // 改进版正则：支持 { ... } 或 => ...;
            const methodRegex = /^([\w\s]+?)\s+(?:([\w<>?\[\]]+)\s+)?(\w+)\s*(\([^)]*\))\s*({[\s\S]*}|=>[\s\S]*;)$/m;

            const match = code.match(methodRegex);

            if (!match) {
                return [{
                    "21d57d04-aa87-4db2-a2b3-23ddcf0c5ccf": "",
                    "38d34c41-ea06-4f8a-8b6c-905a7c7f3fa4": "",
                    "d1ba612b-3cb7-4f26-9685-ff3e59867cc7": "默认参数",
                    "resource_detail_id": "a947396b-0444-4c8b-bc38-09c1debdfad4",
                    "resource_type_id": "d2843ee9-ec47-4292-a64b-3b07e6c03c58",
                    "resource_view_id": "71bbaec7-b8bd-4871-a229-7dcd238adbc4",
                    "save_sign": 1,
                    "source": "资源类型"
                }];
            }

            // 去掉括号和多余空格
            let paramStr = match[4].trim();
            paramStr = paramStr.replace(/[()]/g, "").trim();
            if (!paramStr) return [{
                "21d57d04-aa87-4db2-a2b3-23ddcf0c5ccf": "",
                "38d34c41-ea06-4f8a-8b6c-905a7c7f3fa4": "",
                "d1ba612b-3cb7-4f26-9685-ff3e59867cc7": "默认参数",
                "resource_detail_id": "a947396b-0444-4c8b-bc38-09c1debdfad4",
                "resource_type_id": "d2843ee9-ec47-4292-a64b-3b07e6c03c58",
                "resource_view_id": "71bbaec7-b8bd-4871-a229-7dcd238adbc4",
                "save_sign": 1,
                "source": "资源类型"
            }];

            // 按逗号分隔参数
            const params = paramStr.split(",").map(p => p.trim());

            // 构造 JSON
            return params.map((p, index) => {
                const parts = p.split(" ");
                let paramType = null;
                let paramName = null;
                let paramRef = null;

                if (parts.length === 2) {
                    paramType = parts[0];
                    paramName = parts[1];
                } else if (parts.length === 3) {
                    paramRef = parts[0]; // ref 或 out
                    paramType = parts[1];
                    paramName = parts[2];
                }

                return {
                    resource_detail_id: HrsExt.Guid,
                    resource_view_id: "ac4c3811-709a-4860-b40a-8c5e0669595c",
                    resource_type_id: "d2843ee9-ec47-4292-a64b-3b07e6c03c58",
                    is_edit: true,
                    "1ba16af4-22d9-40e9-8ab9-5909595899cf": paramRef || null,
                    "d1ba612b-3cb7-4f26-9685-ff3e59867cc7": paramName,
                    detail_name: paramName,
                    "21d57d04-aa87-4db2-a2b3-23ddcf0c5ccf": paramType,
                    "937873c3-9f5f-4230-bfb7-80e480a7d29d": id,
                    authority_type: null,
                    save_sign: 0
                };
            });
        }
        const className = this._row[this.var字段.类名称] ?? "";
        const save方法 = getSave方法(code, id, className);
        if (save方法) {
            PublicBaseHelper.SaveResourceDetail(save方法, false, false);
        }
        const 待删除数据 = PublicBaseHelper.GetDataByViewConditions("ac4c3811-709a-4860-b40a-8c5e0669595c", false, [
            {
                "relId": "937873c3-9f5f-4230-bfb7-80e480a7d29d",
                "compare": "=",
                "val": id
            }
        ])

        if (Array.isArray(待删除数据)) {
            待删除数据.forEach(item => {
                item.save_sign = 2;
            });
            PublicBaseHelper.SaveResourceDetail({
                resource_view_id: "ac4c3811-709a-4860-b40a-8c5e0669595c",
                resDetails: 待删除数据
            }, true, false);
        }

        const save6 = getSave6(code, id);
        PublicBaseHelper.SaveResourceDetail({
            resource_view_id: "ac4c3811-709a-4860-b40a-8c5e0669595c",
            resDetails: save6
        }, true, false);
    }

    /**
     * 处理属性
     * @param {any} code
     * @param {any} id
     */
    #handleAttribute(code, id) {
        const getSave属性 = (propertyDefinition, id, className) => {

            /**
             * 主函数：解析包含XML文档注释的 C# 成员。
             * @param {string} fullMemberString - 包含 C# 声明的完整字符串（可包含多行注释和代码）。
             * @returns {object|null} - 一个包含 'comment', 'modifiers', 'type', 'name', 'body' 的对象，如果无法解析则返回 null。
             */
            function parseCSharpMember(fullMemberString) {
                if (!fullMemberString || !fullMemberString.trim()) {
                    return null;
                }

                // 1. 分割注释与代码
                const lines = fullMemberString.split('\n');
                const commentLines = [];
                const codeLines = [];
                let isCodeStarted = false;

                for (const line of lines) {
                    const trimmedLine = line.trim();

                    // 如果代码部分还未开始，并且当前行是注释或空行
                    if (!isCodeStarted && (trimmedLine.startsWith('///') || trimmedLine === '')) {
                        // 只收集非空行作为注释
                        if (trimmedLine !== '') {
                            commentLines.push(line);
                        }
                    } else {
                        // 一旦遇到第一行非注释代码，后续所有行都视为代码
                        isCodeStarted = true;
                        codeLines.push(line);
                    }
                }

                const comment = commentLines.map(l => l.trim()).join('\n');
                const declarationString = codeLines.join('\n');

                // 2. 调用核心解析器处理纯代码部分
                const declarationParts = _parseDeclaration(declarationString);

                // 如果代码部分无法解析，则整个解析失败
                if (!declarationParts) {
                    return null;
                }

                // 3. 组合最终结果
                return {
                    comment: comment,
                    ...declarationParts // 使用对象扩展合并结果
                };
            }

            /**
             * 辅助函数：解析纯粹的 C# 声明字符串（不含外部注释）。
             * @private
             * @param {string} declarationString - 不含XML注释的 C# 声明代码。
             * @returns {object|null}
             */
            function _parseDeclaration(declarationString) {
                // C# 的所有可能修饰符
                const MODIFIERS = new Set([
                    'public', 'private', 'protected', 'internal', 'static', 'const',
                    'readonly', 'volatile', 'new', 'override', 'abstract', 'sealed',
                    'virtual', 'extern', 'async'
                ]);

                const trimmedString = declarationString.trim();
                if (!trimmedString) {
                    return null;
                }

                const braceIndex = trimmedString.indexOf('{');
                const eqIndex = trimmedString.indexOf('=');
                const semiIndex = trimmedString.indexOf(';');
                const delimiterIndices = [braceIndex, eqIndex, semiIndex].filter(index => index > -1);

                if (delimiterIndices.length === 0) {
                    return null;
                }

                const bodyStartIndex = Math.min(...delimiterIndices);
                const body = trimmedString.substring(bodyStartIndex).trim();
                const declarationPart = trimmedString.substring(0, bodyStartIndex).trim();

                if (!declarationPart) {
                    return null;
                }

                const lastNameSeparatorIndex = declarationPart.lastIndexOf(' ');
                if (lastNameSeparatorIndex === -1) {
                    return null;
                }
                const name = declarationPart.substring(lastNameSeparatorIndex + 1);
                let modifiersAndTypePart = declarationPart.substring(0, lastNameSeparatorIndex).trim();

                const foundModifiers = [];
                let lastModifierEndIndex = 0;
                let tempPart = modifiersAndTypePart;
                let hasMoreModifiers = true;

                while (hasMoreModifiers && tempPart) {
                    const firstSpaceIndex = tempPart.indexOf(' ');
                    const word = (firstSpaceIndex === -1) ? tempPart : tempPart.substring(0, firstSpaceIndex);

                    if (MODIFIERS.has(word)) {
                        foundModifiers.push(word);
                        const consumedLength = word.length;
                        lastModifierEndIndex += consumedLength;
                        const remainingPart = tempPart.substring(consumedLength).trim();
                        // 计算被 trim 掉的空格数，以保持 index 正确
                        const spacesConsumed = tempPart.length - remainingPart.length - consumedLength;
                        lastModifierEndIndex += spacesConsumed;
                        tempPart = remainingPart;
                    } else {
                        hasMoreModifiers = false;
                    }
                }

                const modifiers = foundModifiers.join(' ');
                const type = modifiersAndTypePart.substring(lastModifierEndIndex).trim();

                return {
                    modifiers: modifiers,
                    type: type,
                    name: name,
                    body: body,
                };
            }


            const result = parseCSharpMember(propertyDefinition);
            if (!result) {
                console.error('无法找到属性或字段体，请检查语法是否正确');
                return;
            }

            return {
                "resource_detail_id": id,
                "resource_view_id": "a643f069-e022-4719-86c6-8c1fb8a90366",//代码类内容_编辑属性
                "resource_type_id": "cbc92673-943e-4627-9072-41bd36977f4c",
                "is_edit": true,
                "e60a253b-1177-405d-91f5-320da8d7174f": result.name,
                "detail_name": result.name,
                "9dc6b4bd-e4c1-42c4-a4fc-167c33f7452b": result?.modifiers?.replaceAll(" ", "+"),
                "71135d01-d2a3-4cca-9cfe-1473b56bd970": result.returnType,
                "7d892562-48d8-4c99-b4f8-f7714194ac5e": result.body,
                [this.var字段.路径]: className + "." + result.name,
                "authority_type": null,
                "save_sign": 1,
                "source": "资源类型"
            }
        }
        const className = this._row[this.var字段.类名称] ?? "";
        const save属性 = getSave属性(code, id, className);
        if (save属性) {
            PublicBaseHelper.SaveResourceDetail(save属性, false, false);
        }
    }

    /**
     * 处理变量
     * @param {any} code
     * @param {any} id
     */
    #handleVariable(code, id) {

        const getSave变量 = (code, id) => {
            const paras = parseUtils.parseCSharpVariablesWithCustomTypes(code);
            // 组装数据
            const resParas = paras.map(item => ({
                "save_sign": 0,
                "5e341fd9-f585-4c15-97b8-ddd87727822b": id,
                "6e74454e-1eb2-4316-b9f2-1c61a7df62cf": item.name,
                "2b5ad294-24f1-4688-868e-831f70d5b6c9": "",
                "651307b5-23f8-42af-9d09-c0a9559c3532": "",
                "a9c24895-913f-436b-95c8-231bf106aecf": item.type,
                "resource_view_id": "b014b9b0-1ffa-43a3-bde2-c2d1636e64cf",
                "resource_type_id": "e76c7127-f68b-4064-9565-895457e575b6",
                "resource_detail_id": uuid(),
                "source": "资源类型"
            }))

            return {
                resDetails: resParas,
                resource_view_id: "b014b9b0-1ffa-43a3-bde2-c2d1636e64cf"
            };
        }

        const delete变量 = (code, id) => {
            const para = {
                "resTypeId": "e76c7127-f68b-4064-9565-895457e575b6",
                "viewId": "144d2abf-2398-4123-8cfb-56d4d6ae1441",
                "row": 0,
                "source": "资源类型",
                "matching": [
                    {
                        "relId": "5e341fd9-f585-4c15-97b8-ddd87727822b",
                        "compare": "=",
                        "val": id
                    }
                ]
            }
            const ret = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify(para));
            if (!ret.Success) return;
            const data = ret.Data;
            const paraDatas = {
                resource_view_id: "b014b9b0-1ffa-43a3-bde2-c2d1636e64cf",
                resDetails: data.map(item => ({
                    ...item,
                    "save_sign": 2
                }))
            }
            if(paraDatas.resDetails && paraDatas.resDetails.length > 0){
                PublicBaseHelper.SaveResourceDetail(paraDatas, true, false);
            }
        }
        // 保存变量
        delete变量(code, id);
        const paraDatas = getSave变量(code, id);
        if(paraDatas.resDetails && paraDatas.resDetails.length > 0){
            PublicBaseHelper.SaveResourceDetail(paraDatas, true, false);
        }
    }

    /**
     * 暂存代码
     */
    async TemporaryCodeStorage(newCode) {
        const isOk = await super.TemporaryCodeStorage(newCode);
        if (!isOk) return false;
        return true;
    }
}

class JS类内容 extends 资源 {
    资源类型Id = "c79e9b43-6d8c-4236-8a4b-93e5e1771da7";
    视图Id = "788cfc82-6fc4-40b7-9cf2-7103ee5f207f";//JS类内容_默认列表
    _row;
    constructor(id) {
        super(id);
        this.var字段.代码内容 = "59d6370d-b472-4a92-a86c-7f2b7a6039a8";

        this.var字段.暂存内容 = "c3bf9d2c-5fc5-4a78-9df8-5bfb19ab6fa8";
        this.var字段.正在编辑 = "9ed29e5b-0ec2-45e4-94ba-57e18a8dac73";
        this.var字段.编辑人Id = "bc55cc92-7be2-45b8-9698-495fd4611502";
        this.var字段.编辑人Name = "bc55cc92-7be2-45b8-9698-495fd4611502_Name";
        this.var字段.类名称 = "1b385eff-6856-40c7-be59-1721142ee3f7_Name";
        this.var字段.路径 = "";
        this.var字段.项目Id = "e9a68363-488a-46db-8af8-d565dbcc2d8e";
        this.var字段.性质 = "b67b11cc-5824-47a4-b659-49063fee6a8b";

        this.var字段.代码变动_视图 = "5a67df87-db69-4ace-b15f-b2ee214af3f1";
        this.var字段.代码变动_展现 = "3fa528ce-cd4f-4452-8103-f5272f8b0d71";
        this.var字段.代码变动_关联ID = "e27d7544-9c87-4ef4-be8d-f9223cf787d7";
        this.var字段.代码变动_老版本 = "729402c7-979e-4240-81ce-4f85e6792173";
        this.var字段.代码变动_新版本 = "50adac65-8a84-4d2e-b2c0-70bb0ef08d59";
        this._row = this.getResourceDetail(id);
    }

    GetServerCode() {
        const code = this._row[this.var字段.代码内容] ?? "";
        return code;
    }

    /**
     * 获取暂存代码
     * @returns
     */
    GetTemporaryCode() {
        const code = this._row[this.var字段.暂存内容] ?? "";
        return code;
    }

    /**
     * 是否正在编辑 并且当前用户能编辑
     * @returns
     */
    CanEdit() {
        return super.CanEdit();
    }

    /**
     * 提交代码
     */
    async SubmitCode(newCode) {
        let isOk = await super.SubmitCode(newCode);
        if (!isOk) return false;
        //清理暂存内容 并且保存正式内容
        let extJson = {};
        //if (this._row[this.var字段.性质] === "方法") {
        //    extJson = this.#handleMethod(newCode);
        //}
        //else if (this._row[this.var字段.性质] === "属性") {
        //    extJson = this.#handleAttribute(newCode);
        //}
        const para = {
            resource_detail_id: this._row.resource_detail_id,
            resource_type_id: this.资源类型Id,
            resource_view_id: this.视图Id,
            save_sign: 1,
            [this.var字段.暂存内容]: "",
            [this.var字段.正在编辑]: "False",
            [this.var字段.编辑人Id]: "",
            [this.var字段.代码内容]: newCode,
            ...extJson
        }
        isOk = this.saveResourceDetail(para);
        if (!isOk) return false;

        this.TrySaveCodeAnalysis(newCode, "JavaScript", this.var字段.类名称);

        return true;
    }

    /**
     * 处理方法 更新 名称 参数 修饰类型
     * @param {any} code
     * @param {any} id
     */
    #handleMethod(code) {
        let extJson = {};
        const obj = parseUtils.parse(`
        class Test {
            ${code}
        }
        `);
        if (obj.classes && obj.classes.length > 0) {
            const cls = obj.classes[0];
            if (cls.constructor) {
                extJson["2edf251b-b46d-4658-924e-fbc582b3439e"] = "constructor";//名称
                extJson["3aa53bbe-6f99-4d15-8b2b-cf2e81f3eeeb"] = constructor.parStr;//参数
                extJson["1b954a48-572a-4468-8664-9f6482abfb51"] = null//修饰类型
            } else if (cls.method && cls.method.length > 0) {
                const method = cls.method[0];
                let 修饰类型 = null;
                if (method.isAsync) {
                    修饰类型 = "async";
                }
                if (method.isStatic) {
                    if (修饰类型) {
                        修饰类型 = 修饰类型 + "+static";
                    }
                    else {
                        修饰类型 = "static";
                    }
                }
                extJson["2edf251b-b46d-4658-924e-fbc582b3439e"] = method.name;//名称
                extJson["3aa53bbe-6f99-4d15-8b2b-cf2e81f3eeeb"] = method.parStr;//参数
                extJson["1b954a48-572a-4468-8664-9f6482abfb51"] = 修饰类型//修饰类型
            } else if (cls.blocks && cls.blocks.length > 0) {
                //块区域没什么需要更新的
            }
        }
        return extJson;
    }

    /**
     * 处理属性 名称 修饰类型
     * @param {any} code
     * @param {any} id
     */
    #handleAttribute(code) {
        let extJson = {};
        const obj = parseUtils.parse(`
        class Test {
            ${code}
        }
        `);
        if (obj.classes && obj.classes.length > 0) {
            const cls = obj.classes[0];
            if (cls.props && cls.props.length > 0) {
                const props = cls.props[0];
                let 修饰类型 = null;
                if (props.isStatic) {
                    修饰类型 = "static+" + props.type;
                }
                else {
                    修饰类型 = props.type;
                }
                extJson["2edf251b-b46d-4658-924e-fbc582b3439e"] = props.name;//名称
                extJson["1b954a48-572a-4468-8664-9f6482abfb51"] = 修饰类型//修饰类型
            }
            else if (cls.vars && cls.vars.length > 0) {
                const vars = cls.vars[0];

                let 修饰类型 = null;
                if (vars.isStatic) {
                    修饰类型 = "static";
                }
                extJson["2edf251b-b46d-4658-924e-fbc582b3439e"] = vars.name;//名称
                extJson["1b954a48-572a-4468-8664-9f6482abfb51"] = 修饰类型//修饰类型
            }
        }
        return extJson;
    }

    /**
     * 处理变量
     * @param {any} code
     * @param {any} id
     */
    #handleVariable(code, id) {

        const getSave变量 = (code, id) => {
            const paras = parseUtils.parseCSharpVariablesWithCustomTypes(code);
            // 组装数据
            const resParas = paras.map(item => ({
                "save_sign": 0,
                "5e341fd9-f585-4c15-97b8-ddd87727822b": id,
                "6e74454e-1eb2-4316-b9f2-1c61a7df62cf": item.name,
                "2b5ad294-24f1-4688-868e-831f70d5b6c9": "",
                "651307b5-23f8-42af-9d09-c0a9559c3532": "",
                "a9c24895-913f-436b-95c8-231bf106aecf": item.type,
                "resource_view_id": "b014b9b0-1ffa-43a3-bde2-c2d1636e64cf",
                "resource_type_id": "e76c7127-f68b-4064-9565-895457e575b6",
                "resource_detail_id": uuid(),
                "source": "资源类型"
            }))

            return {
                resDetails: resParas,
                resource_view_id: "b014b9b0-1ffa-43a3-bde2-c2d1636e64cf"
            };
        }

        const delete变量 = (code, id) => {
            const para = {
                "resTypeId": "e76c7127-f68b-4064-9565-895457e575b6",
                "viewId": "144d2abf-2398-4123-8cfb-56d4d6ae1441",
                "row": 0,
                "source": "资源类型",
                "matching": [
                    {
                        "relId": "5e341fd9-f585-4c15-97b8-ddd87727822b",
                        "compare": "=",
                        "val": id
                    }
                ]
            }
            const ret = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify(para));
            if (!ret.Success) return;
            const data = ret.Data;
            const paraDatas = {
                resource_view_id: "b014b9b0-1ffa-43a3-bde2-c2d1636e64cf",
                resDetails: data.map(item => ({
                    ...item,
                    "save_sign": 2
                }))
            }
            if(paraDatas.resDetails && paraDatas.resDetails.length > 0){
                ResourceApi.SaveResourceDetail(paraDatas, true, false);
            }
        }
        // 保存变量
        delete变量(code, id);
        const paraDatas = getSave变量(code, id);
        if(paraDatas.resDetails && paraDatas.resDetails.length > 0){
            ResourceApi.SaveResourceDetail(paraDatas, true, false);
        }
    }

    /**
     * 暂存代码
     */
    async TemporaryCodeStorage(newCode) {
        const isOk = await super.TemporaryCodeStorage(newCode);
        if (!isOk) return false;
        return true;
    }
}

class HTML页面 extends 资源 {
    资源类型Id = "a95e5c97-83b3-4de6-a0ae-eadc3eac2329";
    视图Id = "9d44b707-38a3-4959-af65-c2760a3e9242";//JS类内容_默认列表
    _row;
    constructor(id) {
        super(id);
        this.var字段.代码内容 = "de6d76d5-5639-4d38-a9aa-c7ac80bf6204";

        this.var字段.暂存内容 = "0606e701-f404-4728-8147-fb466f475751";
        this.var字段.正在编辑 = "df5dca2b-368f-4c92-b8b9-b8dca1e10e91";
        this.var字段.编辑人Id = "e016f040-c9d6-4aa7-9352-63d960782a61";
        this.var字段.编辑人Name = "e016f040-c9d6-4aa7-9352-63d960782a61_Name";
        this.var字段.类名称 = "19345c7d-a6cc-4d57-8ff8-39f9892afa3a";
        this.var字段.路径 = "";
        this.var字段.项目Id = "2fef588e-d3c2-466c-b543-8876b96795d6";

        this.var字段.代码变动_视图 = "5a67df87-db69-4ace-b15f-b2ee214af3f1";
        this.var字段.代码变动_展现 = "3fa528ce-cd4f-4452-8103-f5272f8b0d71";
        this.var字段.代码变动_关联ID = "e27d7544-9c87-4ef4-be8d-f9223cf787d7";
        this.var字段.代码变动_老版本 = "729402c7-979e-4240-81ce-4f85e6792173";
        this.var字段.代码变动_新版本 = "50adac65-8a84-4d2e-b2c0-70bb0ef08d59";
        this._row = this.getResourceDetail(id);
    }

    GetServerCode() {
        const code = this._row[this.var字段.代码内容] ?? "";
        return code;
    }

    /**
     * 获取暂存代码
     * @returns
     */
    GetTemporaryCode() {
        const code = this._row[this.var字段.暂存内容] ?? "";
        return code;
    }

    /**
     * 是否正在编辑 并且当前用户能编辑
     * @returns
     */
    CanEdit() {
        return super.CanEdit();
    }

    /**
     * 提交代码
     */
    async SubmitCode(newCode) {
        let isOk = await super.SubmitCode(newCode);
        if (!isOk) return false;
        //清理暂存内容 并且保存正式内容
        const para = {
            resource_detail_id: this._row.resource_detail_id,
            resource_type_id: this.资源类型Id,
            resource_view_id: this.视图Id,
            save_sign: 1,
            [this.var字段.暂存内容]: "",
            [this.var字段.正在编辑]: "False",
            [this.var字段.编辑人Id]: "",
            [this.var字段.代码内容]: newCode,
        }
        isOk = this.saveResourceDetail(para);
        if (!isOk) return false;

        return true;
    }

    /**
     * 暂存代码
     */
    async TemporaryCodeStorage(newCode) {
        const isOk = await super.TemporaryCodeStorage(newCode);
        if (!isOk) return false;
        return true;
    }
}

class CSS文件 extends 资源 {
    资源类型Id = "fad1b4ef-3772-4304-9514-1ef8fb364ba8";
    视图Id = "43ca7c5b-151d-44b8-950a-bfb74722e70e";
    _row;
    constructor(id) {
        super(id);
        this.var字段.代码内容 = "dfcf2259-cb19-473f-ad15-5f0123da201e";

        this.var字段.暂存内容 = "f97f836e-ddeb-47d0-844a-079dd5fb969a";
        this.var字段.正在编辑 = "4adb1989-1a8c-4dd9-a4ab-52a592105dce";
        this.var字段.编辑人Id = "0609e7d8-0a60-4c9d-a4b5-949743cc87dd";
        this.var字段.编辑人Name = "0609e7d8-0a60-4c9d-a4b5-949743cc87dd_Name";
        this.var字段.类名称 = "6201ec6e-2717-49af-85ed-ec4634b9b6a2";
        this.var字段.路径 = "";
        this.var字段.项目Id = "49b375f2-4898-4c2c-aeba-837557788a24";

        this.var字段.代码变动_视图 = "5a67df87-db69-4ace-b15f-b2ee214af3f1";
        this.var字段.代码变动_展现 = "3fa528ce-cd4f-4452-8103-f5272f8b0d71";
        this.var字段.代码变动_关联ID = "e27d7544-9c87-4ef4-be8d-f9223cf787d7";
        this.var字段.代码变动_老版本 = "729402c7-979e-4240-81ce-4f85e6792173";
        this.var字段.代码变动_新版本 = "50adac65-8a84-4d2e-b2c0-70bb0ef08d59";
        this._row = this.getResourceDetail(id);
    }

    GetServerCode() {
        const code = this._row[this.var字段.代码内容] ?? "";
        return code;
    }

    /**
     * 获取暂存代码
     * @returns
     */
    GetTemporaryCode() {
        const code = this._row[this.var字段.暂存内容] ?? "";
        return code;
    }

    /**
     * 是否正在编辑 并且当前用户能编辑
     * @returns
     */
    CanEdit() {
        return super.CanEdit();
    }

    /**
     * 提交代码
     */
    async SubmitCode(newCode) {
        let isOk = await super.SubmitCode(newCode);
        if (!isOk) return false;
        //清理暂存内容 并且保存正式内容
        const para = {
            resource_detail_id: this._row.resource_detail_id,
            resource_type_id: this.资源类型Id,
            resource_view_id: this.视图Id,
            save_sign: 1,
            [this.var字段.暂存内容]: "",
            [this.var字段.正在编辑]: "False",
            [this.var字段.编辑人Id]: "",
            [this.var字段.代码内容]: newCode,
        }
        isOk = this.saveResourceDetail(para);
        if (!isOk) return false;

        return true;
    }

    /**
     * 暂存代码
     */
    async TemporaryCodeStorage(newCode) {
        const isOk = await super.TemporaryCodeStorage(newCode);
        if (!isOk) return false;
        return true;
    }
}
export class zlCodeShow extends zlHrsDynamicComponent {


    LinkType = 3;//联动类型 0-不支持，1-双向支持，2-发起，3-接受
    IsGenerateDefName = true;

    constructor() {
        super();
    }

    static links = {
        css: ["/runtime/module/zlcodeshow/zlcodeshow.css?v=[import-ver]"],
        js: ["/lib/tsmorph-1.0.0/ts-morph-browser.js"],
    }
    #monaco;
    #editorInstance;
    #codeType = "csharp";

    //当前的对象
    #currentObj;
    #var字段 = {
        正在编辑: "71962e9e-19b0-4494-b969-9bf664d89c4d",
        编辑人Id: "09f1a818-e6f6-4336-985a-7552883fcaa4",
        编辑人Name: "09f1a818-e6f6-4336-985a-7552883fcaa4_Name"
    }

    #option = {
        value: "",
        readonly: false,
        baseType: [],
        var: null
    };

    #until = {
        uniqueByTwoFields: (arr, field1, field2) => {
            const seen = new Map();
            return arr.filter(item => {
                // 生成复合键，结合两个字段的值
                const compositeKey = `${item[field1]}_${item[field2]}`;
                // 如果此键尚未存在，则保留该项并记录
                if (!seen.has(compositeKey)) {
                    seen.set(compositeKey, true);
                    return true;
                }
                return false;
            });
        },
        /**
         * 
         * @param {any} code 代码片段
         * @param {any} type 类型 1-补全，2-提示, 3-参数
         */
        requestCode: (code, type = 1, projectId = "") => {
            let url = `/api/CodeManage/GetCodeIntelliSense?code=${code}`;
            switch (type) {
                case 1:
                    break;
                case 2:
                    url += `&type=.`;
                    break;
                case 3:
                    url += `&type=(`;
                    break;
            }
            if (projectId) {
                url += `&projectId=${projectId}`;
            }
            const req = hrsGet(url);
            if (!req.Success) {
                zlHint.Error(req.Msg);
                return [];
            }
            return req.Data;
        },
        /**
         * 根据资源类型ID获取代码提示类型
         * @param {any} typeId
         * @param {any} win
         * @returns
         */
        getCodeKindByTypeId: (typeId, win) => {
            switch (typeId) {
                case "cbc92673-943e-4627-9072-41bd36977f4c": // 方法"
                    return win.monaco.languages.CompletionItemKind.Function;
                case "e154b9cb-f7c4-4e40-b240-4000d05e55a3": // 属性
                    return win.monaco.languages.CompletionItemKind.Field;
                case "fff199af-7d27-4bfd-9fc8-494cb5821536": // 类
                    return win.monaco.languages.CompletionItemKind.Class;
                default:
                    return win.monaco.languages.CompletionItemKind.Field;

            }
        }
    }

    #baseData = {
        "运算符": ["+", "-", "*", "/", "%", "++", "--", "=", "==", "!=", ">", "<", ">=", "<=", "&&", "`", "&", "?", "(", ")", ","]
    }


    GetCodeData() {
        return {
            data: this.#editorInstance.getValue()
        }
    }

    get editorInstance() {
        return this.#editorInstance;
    }

    GetLinkFields() {
        return [{
            field: "id",
            fieldName: "代码明细Id"
        }, {
            field: "type",
            fieldName: "代码类型"
        }];
        //return [{
        //    field: "codeContent",
        //    fieldName: "代码内容"
        //},
        //{
        //    field: "readonly",
        //    fieldName: "是否只读"
        //}];
    }

    InitBaseTypeInfo() {
        const ret = hrsPost("/api/FormalResourceDetailRel/GetResourceDetailRelByResTypeIdAndViewId", JSON.stringify({
            "resTypeId": "aab64978-9739-4b1e-b040-9074e2befc7e",
            "viewId": "3538a22a-6485-480d-b7b1-bfb5e65d5a8f",
            "row": 0,
            "source": "资源类型",
            "matching": []
        }));
        if (!ret.Success) {
            zlHint.Error(ret.Msg);
            return [];
        }
        this.#option.baseType = ret.Data.map((item) => ({
            name: item["079edd9d-2d6a-4d25-9a51-f6dabf104da0"],
            nameSapce: item["a7233042-8cfc-4e64-aa56-4704f1209fcf"]
        }));
    }

    LoadFace(event) {
        super.LoadFace();
        this.innerHTML = ``;
        const iframeEle = this.createIframe();
        const topDiv = document.createElement("div");
        topDiv.className = "code-main-content";
        topDiv.appendChild(iframeEle);
        const bottomDiv = document.createElement("div");
        bottomDiv.className = "code-bottom-content";

        //加载完成
        iframeEle.onload = async () => {
            const win = iframeEle.contentWindow;
            const doc = iframeEle.contentDocument;
            this.#editorInstance = await this.initEditor(win, doc, this.#option.value);
            this.#editorInstance.setValue(this.#option.value || "");
            this.#editorInstance.updateOptions({ readOnly: this.#option.readonly });
            //注册主题改变消息
            MsgNotify.MsgIns.RegSubscribe({
                msgPath: "theme",
                subKey: "zlcodeshow",
                callback: (msg) => {
                    //同步调整主题
                    let codeTheme = "";
                    if (ThemeManage.IsDarkTheme(msg)) codeTheme = "vs-dark";

                    this.#monaco.editor.setTheme(codeTheme);
                },
            });
        }

        this.appendChild(topDiv);
        this.appendChild(bottomDiv);
        const btnDiv = document.createElement('div');
        btnDiv.style.display = "none";
        btnDiv.className = "zl-code-server-save"
        btnDiv.innerHTML = `
                <div class="zl-code-server-save-time" title="暂存">
                    <svg t="1758093986394" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="7920" width="26" height="26"><path d="M793.24999973 90.125c77.69531223 0.14062527 140.62500027 62.2265625 140.76562554 138.86718723v253.7578125c-5.0625 21.515625-16.94531223 32.34374973-35.6484375 32.34375054-18.63281223 0-30.51562527-10.82812473-35.6484375-32.34375054V228.64062527a68.765625 68.765625 0 0 0-53.22656304-66.09375054v182.39062527c0 52.66406277-43.2421875 95.27343777-96.53906196 95.27343777H314.3515625a95.90625027 95.90625027 0 0 1-96.53906277-95.27343777V161.91406223a69.04687473 69.04687473 0 0 0-55.96874973 67.078125v565.734375c0 37.82812473 31.14843777 68.5546875 69.46874973 68.5546875h244.6875c23.69531223 0.49218723 35.6484375 12.234375 35.6484375 35.29687554s-11.95312527 34.8046875-35.71874973 35.29687473H231.03125c-77.69531223-0.35156277-140.62500027-62.50781223-140.76562473-139.14843777V228.99218723C90.40624973 152.3515625 153.33593777 90.26562527 231.03125 90.125h562.21874973zM722.58593723 512a210.9375 210.9375 0 1 1 0 421.875 210.9375 210.9375 0 0 1 0-421.875z m0 70.31249973a140.62500027 140.62500027 0 1 0 0 281.25000054 140.62500027 140.62500027 0 0 0 0-281.25000054z m0 36.28125a35.15625027 35.15625027 0 0 1 34.52343777 28.82812527l0.6328125 6.328125v35.15625027h35.15625027a35.15625027 35.15625027 0 0 1 6.328125 69.74999946l-6.328125 0.56250027h-70.31250054a35.15625027 35.15625027 0 0 1-35.15624946-35.15625027v-70.31249973a35.15625027 35.15625027 0 0 1 35.15624946-35.15625027z m14.9765625-457.87499946H289.39062527v184.21874973c0 13.64062527 11.24999973 24.60937527 24.96093723 24.60937527h397.96875027a25.38281223 25.38281223 0 0 0 25.3125-24.60937527v-184.21874973z m-118.61718723 33.25781196a38.67187473 38.67187473 0 0 1 39.0234375 38.46093804v57.65624973a38.1796875 38.1796875 0 0 1-11.32031277 27.421875 39.234375 39.234375 0 0 1-55.33593723 0 38.1796875 38.1796875 0 0 1-11.32031277-27.421875v-57.65624973a38.67187473 38.67187473 0 0 1 38.95312527-38.46093804z" fill="currentColor" p-id="7921"></path></svg>
                </div>
                <div class="zl-code-server-save-btn" title="保存">
                    <svg t="1756189422442" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="4226" width="24" height="24"><path d="M819 65H205c-77.2 0-140 62.8-140 140v614c0 77.2 62.8 140 140 140h614c77.2 0 140-62.8 140-140V205c0-77.2-62.8-140-140-140z m-459.4 80h304.8v260.8c0 31.6-25.7 57.4-57.4 57.4H416.9c-31.6 0-57.4-25.7-57.4-57.4V145zM879 819c0 33.1-26.9 60-60 60H205c-33.1 0-60-26.9-60-60V205c0-33.1 26.9-60 60-60h74.6v260.8c0 75.7 61.6 137.4 137.4 137.4h190.1c75.7 0 137.4-61.6 137.4-137.4V145H819c33.1 0 60 26.9 60 60v614z" fill="currentColor" p-id="4227"></path><path d="M574.3 393.1c22.1 0 40-17.9 40-40v-93.8c0-22.1-17.9-40-40-40s-40 17.9-40 40v93.8c0 22 17.9 40 40 40z" fill="currentColor" p-id="4228"></path></svg>
                </div>`

        this.appendChild(btnDiv);
        webapi.udsCodeId === "c254d39d-e734-44d9-a555-fafab7d23216" && this.InitBaseTypeInfo();

        //注册事件
        btnDiv.querySelector('.zl-code-server-save-time').onclick = async () => {
            const newCode = this.#editorInstance.getValue();
            const isOk = await this.#currentObj.TemporaryCodeStorage(newCode);
            if (!isOk) return;
            layer.msg("暂存成功");
        }

        btnDiv.querySelector('.zl-code-server-save-btn').onclick = async () => {
            const newCode = this.#editorInstance.getValue();
            const isOk = await this.#currentObj.SubmitCode(newCode);
            if (!isOk) return;
            normalArea.pageContent.RefreshInterfaceComponents();
            layer.msg("提交成功")
        }
    }

    typeMap = {
        js: 'javascript',
        cs: 'csharp',
        cshtml: 'razor',
        html: 'html',
    }

    LinkRefresh(filed, value, option, linkConditionType) {
        super.LinkRefresh(filed, value, option, linkConditionType);
        this.querySelector(".code-bottom-content").innerHTML = "";
        const { id, type } = this.parseToObject(filed, value);
        if (!id) {
            this.#option.value = "";
            if (this.#editorInstance) {
                this.#editorInstance.setValue("");
            }
            this.#option.readonly = true;
            this.querySelector('.zl-code-server-save').style.display = "none";
            if (this.#editorInstance) {
                this.#editorInstance.updateOptions({ readOnly: true });
            }
            return;
        }

        this.#codeType = this.typeMap[type] ?? type;
        const model = this.#editorInstance?.getModel();
        if (model) {
            this.#monaco.editor.setModelLanguage(model, this.#codeType);
        }
        if (type == 'cs') {
            this.#currentObj = new 代码类内容(id);
            this.#option.projectId = this.#currentObj.getProjectId();
        }
        else if (type == 'js') {
            this.#currentObj = new JS类内容(id);
            this.#option.projectId = this.#currentObj.getProjectId();
        }
        else if (type == 'html') {
            this.#currentObj = new HTML页面(id);
            this.#option.projectId = this.#currentObj.getProjectId();
        }
        else if (type == 'css') {
            this.#currentObj = new CSS文件(id);
            this.#option.projectId = this.#currentObj.getProjectId();
        }
        else {
            return layer.msg(`不支持的类型[${type}]`);
            //this.#currentObj = new 前端页面(id)
        }
        //编辑状态
        const canEdit = this.#currentObj.CanEdit();

        //获取编辑内容
        let codeContent = this.#currentObj.GetEditingCode();

        this.#option.value = codeContent;
        if (this.#editorInstance) {
            this.#editorInstance.setValue(codeContent);
        }
        this.#option.readonly = !canEdit;
        this.querySelector('.zl-code-server-save').style.display = this.#option.readonly ? "none" : "";
        if (this.#editorInstance) {
            this.#editorInstance.updateOptions({ readOnly: this.#option.readonly });
        }
        //const fileds = filed.split(",");
        //const values = value.split("&NbSP");
        //fileds.forEach((f, index) => {
        //    const val = values[index];
        //    if (f === "codeContent") {
        //        this.#option.value = val;
        //        if (!this.#editorInstance) {
        //            return;
        //        }
        //        this.#editorInstance.setValue(val || "");
        //    } else if (f === "readonly") {
        //        this.#option.readonly = val === "true";
        //        this.querySelector('.zl-code-server-save').style.display = this.#option.readonly ? "none" : "";
        //        if (!this.#editorInstance) {
        //            return;
        //        }
        //        this.#editorInstance.updateOptions({ readOnly: this.#option.readonly });
        //    }
        //})
    }

    /**
     * 解析字段和值字符串，并将它们组合成一个对象。
     * @param {string} fieldsStr - 以逗号分隔的字段名字符串，例如 'id,type'。
     * @param {string} valuesStr - 以特定分隔符分隔的值字符串，例如 '...&NbSPcss'。
     * @returns {object} - 解析后生成的对象。
     */
    parseToObject(fieldsStr, valuesStr) {
        // 'id,type' -> ['id', 'type']
        const keys = fieldsStr.split(',');

        // 'c0852bbe-3ca6-4d59-b9e4-54a0b37f4dd5&NbSPcss' -> ['c0852bbe-3ca6-4d59-b9e4-54a0b37f4dd5', 'css']
        const values = valuesStr.split('&NbSP');

        const resultObject = {};

        keys.forEach((key, index) => {
            const value = values[index];

            resultObject[key] = value;
        });

        // 返回构建完成的对象。
        return resultObject;
    }



    AppendCode(code) {
        const iframeEle = this.createIframe();
        //加载完成
        iframeEle.onload = async () => {
            const win = iframeEle.contentWindow;
            const doc = iframeEle.contentDocument;
            this.#editorInstance = await this.initEditor(win, doc, code);
        }
        this.querySelector(".code-bottom-content").appendChild(iframeEle);
    }

    LoadData(data) {
        super.LoadData(data);
    }

    GetParameters() {
        const { data } = this.GetCodeData();
        return parseUtils.parseCSharpVariablesWithCustomTypes(data);
    }

    createIframe() {
        const iframeEle = document.createElement("iframe");
        iframeEle.srcdoc = `
            <link rel="stylesheet" href="/lib/monaco-0.52.2/min/vs/editor/editor.main.css" >
            <link href="/runtime/color/color.css?v=[import-ver]" rel="stylesheet" />
            <script src="/lib/monaco-0.52.2/min/vs/loader.js"></script>
            <style>
                div#codeEditor {
                    height: 100vh;
                    background-color: var(--BackgroundOverlay);
                }
                body {
                    margin: 0;
                }
            </style>
            <script type="module">
               function DownloadTheme(themeName, loadedCb) {
                    try {
                        fetch(\`/runtime/theme/theme-config_\${themeName}_.json\`).then(res => res.json())
                            .then(json => {
                                document.querySelectorAll('.theme-style').forEach(el => el.remove());

                                let colors = json.Palette.Colors;
                                let styles = [];
                                for (let key in colors) {
                                    let rgba = colors[key].DefaultColor;
                                    styles.push(\`--\${key}:rgba(\${rgba.R},\${rgba.G},\${rgba.B},\${+rgba.A / 255});\`);
                                }
                                if (json.BackgroundImageUri)
                                    styles.push(\`--BackgroundImageUri:url(/runtime/theme/\${json.BackgroundImageUri});\`);
                                let style = document.createElement('style');
                                style.setAttribute('type', 'text/css');
                                style.classList.add('theme-style');
                                style.textContent = \`:root {\${styles.join('')}}\`;
                                document.head.appendChild(style);

                                localStorage.setItem("tmp_theme", themeName);//保存当前主题

                                if (loadedCb) loadedCb(colors);
                            });
                    }
                    catch (ex) {
                        zlHint.Error(\`主题加载异常\`, ex);
                    }
                }

                function LoadTheme() {
                    //载入设置的皮肤

                    let currentThemeData = localStorage.getItem("theme");
                    if (!currentThemeData) {
                        localStorage.setItem("theme", "蓝色");//保存当前主题
                        currentThemeData = "蓝色";
                    }
                    DownloadTheme(currentThemeData);

                    window.addEventListener('storage', function (e) {
                        //跨页监听
                        if (e.key === "tmp_theme") {
                            fetch(\`/runtime/theme/theme-config_\${e.newValue}_.json\`).then(res => res.json())
                                .then(json => {
                                    document.querySelectorAll('.theme-style').forEach(el => el.remove());

                                    let colors = json.Palette.Colors;
                                    let styles = [];
                                    for (let key in colors) {
                                        let rgba = colors[key].DefaultColor;
                                        styles.push(\`--\${key}:rgba(\${rgba.R},\${rgba.G},\${rgba.B},\${+rgba.A / 255});\`);
                                    }
                                    if (json.BackgroundImageUri)
                                        styles.push(\`--BackgroundImageUri:url(/runtime/theme/\${json.BackgroundImageUri});\`);
                                    let style = document.createElement('style');
                                    style.setAttribute('type', 'text/css');
                                    style.classList.add('theme-style');
                                    style.textContent = \`:root {\${styles.join('')}}\`;
                                    document.head.appendChild(style);
                                });
                        }
                    })
                }
                LoadTheme();
            </script>
            <div class="container-fluid zl-container" style="display: block;">
                <div id="codeEditor" class="code"></div>
            </div>
        `;
        return iframeEle;
    }

    /**
     * 
     * @param {any} win
     * @param {any} data
     * @param {any} isComplement 是否补全整个命名空间上屏
     * @returns
     */
    #suggestionsFromServer(win, data, isComplement = false) {
        return data.map(item => {
            const kind = this.#until.getCodeKindByTypeId(item.resource_type_id, win);
            if (!item["detail_desc"] && isComplement === true) {
                item["detail_desc"] = item["detail_name"];
            }
            return {
                label: item["detail_name"],
                kind, // 你可以根据需要调整类型
                insertText: isComplement === true ? item["detail_desc"] : item["detail_name"], // 补全时插入的文本
                detail: item["detail_desc"],
                documentation: ''
            }
        })
    }

    #suggestionsServer(textUntilPosition) {
        let data = this.#until.requestCode(textUntilPosition, 1);

        data.sort((a, b) => {
            let aDesc = a["detail_desc"] || "";
            let bDesc = b["detail_desc"] || "";
            // 计算字符串中 '.' 的数量
            const aCount = (aDesc.match(/\./g) || []).length;
            const bCount = (bDesc.match(/\./g) || []).length;
            return aCount - bCount;
        });

        return data;
    }

    #complementServer(textUntilPosition) {
        textUntilPosition = textUntilPosition.slice(0, textUntilPosition.lastIndexOf("."));
        let hasProject = false;
        if (this.#option.var) {
            const varInfo = this.#option.var[textUntilPosition];
            if (varInfo) {
                hasProject = true;
                const type = varInfo.type;
                const nameType = this.#option.baseType.find(a => a.name === type);
                // 判断是否是命名空间符合
                if (nameType) {
                    textUntilPosition = nameType.nameSapce;
                } else {
                    // 固定判断类型
                    if (type.endsWith("[]")) {
                        textUntilPosition = "System.Array";
                    } else {
                        textUntilPosition = type;
                    }
                }
            } else {
                const varInfos = this.#option.var;
                for (let a in varInfos) {
                    let varInfo = varInfos[a];
                    if (textUntilPosition.includes(varInfo.name)) {
                        hasProject = true;
                        const type = varInfo.type;
                        const nameType = this.#option.baseType.find(a => a.name === type);
                        // 判断是否是命名空间符合
                        if (nameType) {
                            textUntilPosition = textUntilPosition.replace(varInfo.name, nameType.nameSapce);
                        } else {
                            // 固定判断类型
                            if (type.endsWith("[]")) {
                                textUntilPosition = textUntilPosition.replace(varInfo.name, "System.Array");
                            } else {
                                textUntilPosition = textUntilPosition.replace(varInfo.name, type);
                            }
                        }
                        break;
                    }
                }
            }
        }
        let data = this.#until.requestCode(textUntilPosition, 2, hasProject ? this.#option.projectId : "");
        return data;
    }

    #paraServer(text) {
        let hasProject = false;
        if (this.#option.var) {
            const varInfos = this.#option.var;
            for (let a in varInfos) {
                let varInfo = varInfos[a];
                if (text.includes(varInfo.name)) {
                    hasProject = true;
                    const type = varInfo.type;
                    const nameType = this.#option.baseType.find(a => a.name === type);
                    // 判断是否是命名空间符合
                    if (nameType) {
                        text = text.replace(varInfo.name, nameType.nameSapce);
                    } else {
                        // 固定判断类型
                        if (type.endsWith("[]")) {
                            text = text.replace(varInfo.name, "System.Array");
                        }
                    }
                    break;
                }
            }
        }
        const data = this.#until.requestCode(text, 3, hasProject ? this.#option.projectId : "");
        const groupData = Object.groupBy(data, (i) => { return i["func_resource_detail_id"] });
        return Object.values(groupData);
    }

    #paraFromServer(win, data) {
        let paras = data.sort((a, b) => { return a.length - b.length }).filter(a => a.length > 0);
        return paras.map(para => {
            const label = para[0]["func_name"] + `(${para.map(p => `${p.para_type} ${p.detail_name}`).join(", ")})`;
            return {
                label,
                documentation: { value: para[0]["func_detail_desc"] },
                parameters: para.map(p => ({
                    label: `${p["para_type"]} ${p["detail_name"]}`,
                    documentation: { value: p["detail_desc"] }
                }))
            }
        });
    }

    initEditor(window, docu, value) {
        const _this = this;
        return new Promise((r) => {
            //配置编辑器的使用目录
            window.require.config({
                baseUrl: top.window.origin + '/lib/monaco-0.52.2/min',
                paths: { 'vs': top.window.origin + '/lib/monaco-0.52.2/min/vs' },
                'vs/nls': {
                    availableLanguages: { '*': 'zh-cn' } // 强制使用中文语言包
                }
            });
            //处理amd定义冲突问题
            window.require(['vs/editor/editor.main'], () => {

                let codeTheme = "";
                if (ThemeManage.IsDarkTheme()) codeTheme = "vs-dark";

                const ele = docu.querySelector("#codeEditor");
                this.#monaco = window.monaco;
                const instance = window.monaco.editor.create(ele, {
                    value: value,
                    language: _this.#codeType,
                    readOnly: false, // 是否只读
                    sandbox: false,
                    externalScripts: [],
                    suggest: { showMethods: true },  // 启用方法建议
                    hover: { enabled: true },        // 启用悬停提示
                    quickSuggestions: true,           // 实时建议
                    theme: codeTheme,
                    maxTokenizationLineLength: 100000,
                    // 启用格式化相关选项
                    formatOnType: true,    // 输入时自动格式化
                    formatOnPaste: true,   // 粘贴时自动格式化
                    automaticLayout: true, // 自动调整布局
                    minimap: {
                        enabled: false, // 禁用缩略图
                    },
                    // 启用快速修复灯泡
                    lightbulb: {
                        enabled: true
                    }
                });

                let lastCallTime = 0;
                const debounceDelay = 300; // 延迟时间
                window.monaco.languages.registerCompletionItemProvider('csharp', {
                    provideCompletionItems: async (model, position, context, token) => {
                        // 获取当前光标前的文本
                        const textUntilPosition = model.getValueInRange({
                            startLineNumber: position.lineNumber,
                            startColumn: 1,
                            endLineNumber: position.lineNumber,
                            endColumn: position.column
                        }).trim();
                        let lastText = textUntilPosition.split(" ").at(-1);
                        const isEndsWithDot = lastText.endsWith(".");
                        const now = Date.now();
                        // 如果调用过于频繁，并且 token 没有要求取消，则返回空结果
                        if (!isEndsWithDot && now - lastCallTime < debounceDelay && !token.isCancellationRequested) {
                            // 也可以选择返回之前缓存的结果（如果有且合适）
                            return {
                                suggestions: [{
                                    detail: lastText,
                                    documentation: "",
                                    insertText: lastText,
                                    kind: 3,
                                    label: lastText,
                                }]
                            };
                        }
                        // 更新最后一次调用时间
                        lastCallTime = now;
                        // 处理是否有运算符
                        const operators = this.#baseData["运算符"];
                        for (let op of operators) {
                            if (isEndsWithDot && op === ")") {
                                continue;
                            }
                            const oIdx = lastText.lastIndexOf(op);
                            // 说明当前输入过程中含有运算符
                            if (oIdx > -1) {
                                // 去除运算符
                                lastText = lastText.slice(oIdx + 1);
                                break;
                            }
                        }

                        if (lastText.length < 2) {
                            return {
                                suggestions: [{
                                    detail: lastText,
                                    documentation: "",
                                    insertText: lastText,
                                    kind: 3,
                                    label: lastText,
                                }]
                            }
                        }
                        let suggestions = [];
                        if (lastText.endsWith(".")) {
                            let data = this.#complementServer(lastText);
                            suggestions = this.#suggestionsFromServer(window, data, false);
                        } else {
                            let data = this.#suggestionsServer(lastText);
                            if (lastText.includes(".")) {
                                suggestions = this.#suggestionsFromServer(window, data, false);
                            } else {
                                suggestions = this.#suggestionsFromServer(window, data, true);
                            }
                        }
                        return {
                            suggestions
                        }
                    },
                    // 定义触发自动完成的字符，例如输入点（.）后触发
                    triggerCharacters: ['.']
                });

                window.monaco.languages.registerSignatureHelpProvider('csharp', {
                    signatureHelpTriggerCharacters: ['(', ','],
                    provideSignatureHelp: async (model, position, token) => {
                        // 获取当前光标前的文本
                        const textUntilPosition = model.getValueInRange({
                            startLineNumber: position.lineNumber,
                            startColumn: 1,
                            endLineNumber: position.lineNumber,
                            endColumn: position.column
                        }).trim();
                        let lastText = textUntilPosition.split(" ").at(-1);
                        // 处理是否有运算符
                        const operators = this.#baseData["运算符"];
                        for (let op of operators) {
                            const oIdx = lastText.lastIndexOf(op);
                            // 说明当前输入过程中含有运算符
                            if (oIdx > -1) {
                                // 去除运算符
                                lastText = lastText.slice(0, oIdx);
                                break;
                            }
                        }
                        if (lastText.length < 2) {
                            return {
                                value: [],
                                dispose: () => { } // 可选的清理函数
                            }
                        }
                        const paraInfo = this.#paraServer(lastText);
                        if (paraInfo.length === 0) {
                            return {
                                value: [],
                                dispose: () => { } // 可选的清理函数
                            }
                        }

                        const signatures = this.#paraFromServer(window, paraInfo);
                        return {
                            value: {
                                signatures,
                                activeSignature: 0, // 当前活动的签名索引（如果有重载函数会有多个签名）
                                activeParameter: 0,
                            },
                            dispose: () => { } // 可选的清理函数
                        }
                    }
                });

                window.monaco.languages.registerDocumentFormattingEditProvider('csharp', {
                    /**
                     * @param {monaco.editor.ITextModel} model
                     * @param {monaco.languages.FormattingOptions} options
                     * @param {monaco.CancellationToken} token
                     * @returns {Promise<monaco.languages.TextEdit[] | null | undefined>}
                     */
                    async provideDocumentFormattingEdits(model, options, token) {
                        const API_URL = _this.#currentObj.getDbgServer();
                        const MARKER_OWNER = 'csharp-backend'; // 用于标记错误来源

                        /**
                         * 解析你 API 返回的错误字符串
                         * 示例: "(37,26): error CS1514: 应为 {"
                         * @param {string} errorString
                         * @returns {monaco.editor.IMarkerData | null}
                         */
                        function parseErrorString(errorString) {
                            // 正则表达式匹配: (行,列): (error|warning) (代码): (消息)
                            const errorRegex = /\((\d+),(\d+)\):\s(error|warning)\s(CS\d+):\s(.*)/;
                            const match = errorString.match(errorRegex);

                            if (match) {
                                const line = parseInt(match[1], 10) - 1;
                                const column = parseInt(match[2], 10);
                                const severity = match[3] === 'error' ? window.monaco.MarkerSeverity.Error : window.monaco.MarkerSeverity.Warning;
                                const code = match[4];
                                const message = match[5];

                                return {
                                    message: `${code}: ${message}`,
                                    severity: severity,
                                    startLineNumber: line,
                                    startColumn: column,
                                    // 假设错误只在单个点，你也可以尝试解析更复杂的范围
                                    endLineNumber: line,
                                    endColumn: column + 1, // 标记一个字符的长度
                                };
                            }
                            return null;
                        }

                        const currentCode = model.getValue();

                        try {
                            const response = await fetch(API_URL + "/Edit/CSharpCodeFormatVerify", {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json',
                                    'Accept': 'application/json',
                                    'Authorization': 'Bearer ' + HrsSecurity.GetTokenKey()
                                },
                                body: JSON.stringify({ code: currentCode })
                            });

                            if (!response.ok) {
                                console.error('API request failed:', response.statusText);
                                // 清除旧错误
                                monaco.editor.setModelMarkers(model, MARKER_OWNER, []);
                                return []; // API 失败，不进行任何编辑
                            }

                            const result = await response.json();

                            // 1. 处理 API 返回的错误 (Errors)
                            let markers = [];
                            if (result.Data && result.Data.errors && Array.isArray(result.Data.errors)) {
                                markers = result.Data.errors
                                    .map(parseErrorString)
                                    .filter(marker => marker !== null);
                            }
                            // 更新编辑器中的错误标记
                            window.monaco.editor.setModelMarkers(model, MARKER_OWNER, markers);

                            // 2. 处理 API 返回的格式化代码 (Formatting)
                            if (result.Success && result.Data && typeof result.Data.formatcode === 'string') {
                                // API 成功返回了格式化后的代码

                                // 创建一个替换整个文档内容的编辑操作
                                const fullRange = model.getFullModelRange();
                                return [
                                    {
                                        range: fullRange,
                                        text: result.Data.formatcode
                                    }
                                ];
                            } else {
                                // API 报告了业务失败，或数据格式不正确
                                console.error('API call successful, but formatting failed:', result.Msg || 'No format code returned');
                                // 即使格式化失败，我们仍然设置了 markers，所以用户能看到错误
                                return [];
                            }

                        } catch (error) {
                            console.error('Error during formatting request:', error);
                            // 清除旧错误
                            window.monaco.editor.setModelMarkers(model, MARKER_OWNER, []);
                            return []; // 网络或其他JS错误
                        }
                    }
                });

                instance.onDidChangeModelContent(async (event) => {
                    const varInfo = parseUtils.parseCSharpVariablesWithCustomTypes(instance.getValue());
                    if (varInfo.length === 0) return;
                    this.#option.var = varInfo.reduce((acc, curr) => {
                        acc[curr.name] = curr;
                        return acc;
                    }, this.#option.var ?? {});
                });

                r(instance);
            })
        })
    }

    /**
     * 添加外部变量
     * @param {any} info
     */
    addVars(infos) {
        if (!Array.isArray(infos) || infos.length === 0) return;
        const vars = this.#option.var ?? {};
        infos.forEach(info => {
            vars[info.name] = info;
        })
        this.#option.var = vars;
    }


    static {
        //自动注册，必须放在类的最后面
        zlHtmlElement.zlCustomRegister('zl-codeshow', zlCodeShow);
    }
}


//zlHtmlElement.zlCustomRegister('zl-codeshow', zlCodeShow);
