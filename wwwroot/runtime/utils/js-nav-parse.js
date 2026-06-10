//import { ProjectEnv, TsmProject, SyntaxKind } from "/lib/tsmorph-1.0.0/ts-morph-browser.esm.js?v=[import-ver]";

class CodeNodeType {
    static props = 0;
    static var = 1;
    static func = 2;
    static method = 3;
    static class = 4;
    static call = 5;
    static staticProps = 6;
    static statement = 7;
}

class jsNavParse { 
    constructor() { 
        DynamicLoad.LoadScript("/lib/tsmorph-1.0.0/ts-morph-browser.js");
    }

    //解析代码对象
    AnalysisCode(code) {
        try {
            let ret = [];

            let tsm = new TsmProject({
                useInMemoryFileSystem: true, // 使用内存文件系统
            });

            let sf = tsm.createSourceFile(`_tmp_${uuid()}.ts`, code);

            let rootId = `root`;

            this.#idCount = 0;

            ret.push({
                id: rootId,
                name: "脚本导航",
                type: CodeNodeType.page,
                expanded: true,
                pos: {
                    r: 0,
                    c: 0,
                }
            });

            //遍历变量
            this.#traverseVar(sf, rootId, ret);
            //遍历函数
            this.#traverseFunction(sf, rootId, ret);
            //遍历类
            this.#traverseClass(sf, rootId, ret);
            //自执行函数
            this.#traverseSelf(sf, rootId, ret);
            //解析直接赋值调用
            this.#traverseBinary(sf, rootId, ret);

            //todo:处理页面下的直接调用时的参数解析，如aaa（{x:()=>{let b=1;...}}）

            return ret;
        }
        catch (err) {
            zlHint.Error("代码解析错误", err);
            return [];
        }
    }

    AnalysisNode(node, nodeId, type, ret) {

        switch (type) {
            case CodeNodeType.props:
                this.#traverseProps(node, nodeId, ret, false);
                break;
            case CodeNodeType.method:
                this.#traverseMethods(node, nodeId, ret, false);
                break;
            default:
                break;
        }
    }

    #idCount = 0;
    get IdCount() {
        this.#idCount = this.#idCount + 1;
        return this.#idCount;
    }

    #getPos(node) {
        let nameNode = (node.getNameNode) ? node.getNameNode() : null;
        if (!nameNode) nameNode = node;//如果没有名称节点，则使用自身节点

        let cPos = nameNode.getStart() - nameNode.getStartLinePos();
        if (cPos != 0) cPos = cPos + 1;

        return {
            r: nameNode.getStartLineNumber(),
            c: cPos,
        }
    }

    #traverseInitNode(node, nodeId, ret) {
        if (!node) return;
        if (node.getChildCount() <= 0) return;
        if (node.getKind() == SyntaxKind.NullKeyword || node.getKind() == SyntaxKind.UndefinedKeyword) return;

        try {
            if (node.getKind() == SyntaxKind.FunctionExpression || node.getKind() == SyntaxKind.ArrowFunction) {
                this.#traverseVar(node, nodeId, ret);
                this.#traverseFunction(node, nodeId, ret);
                this.#traverseClass(node, nodeId, ret);
                this.#traverseCall(node, nodeId, ret);

            }
            else if (node.getKind() == SyntaxKind.ObjectLiteralExpression) {
                this.#traverseProps(node, nodeId, ret);
                //this.#traverseMethods(node, nodeId, ret);
            }
        }
        catch (err) {
            zlHint.Waring(`nodetype [${props[i].getKind()}] traverse init node error`, err);
        }
    }

    //遍历变量
    #traverseVar(node, nodeId, ret) {
        if (!node) return;
        if (node.getChildCount() <= 0) return;

        let vars = node.getVariableDeclarations();
        if (vars && vars.length > 0) {
            for (let i = 0; i < vars.length; i++) {
                try {
                    this.#idCount = this.#idCount + 1;
                    let id = `var${this.#idCount}`;
                    ret.push(
                        {
                            categoryId: nodeId,
                            id: id,
                            name: vars[i].getName(),
                            type: CodeNodeType.var,
                            pos: this.#getPos(vars[i]),
                        }
                    );

                    //遍历子级节点
                    //this.#traverseSubNode(vars[i], id, ret);
                    let initNode = vars[i].getInitializer();
                    if (initNode) {
                        this.#traverseInitNode(initNode, id, ret);
                    }
                }
                catch (err) {
                    zlHint.Waring(`nodetype [${props[i].getKind()}] traverse var node error`, err);
                }
            }
        }
    }

    //遍历类
    #traverseClass(node, nodeId, ret) {
        if (!node) return;
        if (node.getChildCount() <= 0) return;

        let classes = node.getClasses();
        if (classes && classes.length > 0) {
            for (let i = 0; i < classes.length; i++) {
                try {
                    this.#idCount = this.#idCount + 1;
                    let id = `class${this.#idCount}`;

                    ret.push(
                        {
                            categoryId: nodeId,
                            id: id,
                            name: classes[i].getName(),
                            type: CodeNodeType.class,
                            pos: this.#getPos(classes[i]),
                        }
                    );

                    //遍历子级节点
                    this.#traverseProps(classes[i], id, ret);
                    this.#traverseMethods(classes[i], id, ret);
                }
                catch (err) {
                    zlHint.Waring(`nodetype [${props[i].getKind()}] traverse  class node error`, err);
                }
            }
        }
    }

    #getDescription(node) {
        if (!node) return "";

        try {
            //let ret = node.getChildSyntaxList(SyntaxKind.JSDoc);
            let ret = node.getChildrenOfKind(SyntaxKind.JSDoc);
            if (!ret) return "";

            let jsdocNode = node.getJsDocs();
            if (jsdocNode) {
                return jsdocNode[jsdocNode.length - 1].getDescription();
            }
        }
        catch (err) {
            return "";
        }
    }

    #traverseBlock(node, nodeId, ret) {
        if (!node) return;

        let curStatements = [];

        let curBlock = node;// node.getDescendantsOfKind(SyntaxKind.Block)[0];
        let statementTypes = [SyntaxKind.ForStatement, SyntaxKind.IfStatement, SyntaxKind.SwitchStatement, SyntaxKind.WhileStatement];

        //curBlock.getChildren()[1].getChildren().forEach((x) => {
        curBlock.getChildren().forEach((x) => {
            if (statementTypes.indexOf(x.getKind()) > -1) curStatements.push(x);
        });
        curStatements = curStatements.sort((a, b) => a.getStart() - b.getStart()); // 按起始位置排序

        curStatements.forEach((statementNode) => {
            switch (statementNode.getKind()) {
                case SyntaxKind.IfStatement:
                    this.#traverseStatementNode(statementNode, "if", 2, 4, nodeId, ret);
                    break;
                case SyntaxKind.SwitchStatement:
                    this.#traverseStatementNode(statementNode, "switch", 2, 4, nodeId, ret);
                    break;
                case SyntaxKind.ForStatement:
                    this.#traverseStatementNode(statementNode, "for", 2, 8, nodeId, ret);
                    break;
                case SyntaxKind.WhileStatement:
                    this.#traverseStatementNode(statementNode, "while", 2, 4, nodeId, ret);
                    break;
                default:
                    break;
            }
        });
    }



    //遍历函数
    #traverseFunction(node, nodeId, ret) {
        if (!node) return;
        if (node.getChildCount() <= 0) return;

        let functions = (node.getFunctions) ? node.getFunctions() : [];
        if (functions && functions.length > 0) {
            for (let i = 0; i < functions.length; i++) {
                try {
                    this.#idCount = this.#idCount + 1;
                    let id = `func${this.#idCount}`;

                    ret.push(
                        {
                            categoryId: nodeId,
                            id: id,
                            name: functions[i].getName(),
                            type: CodeNodeType.func,
                            des: this.#getDescription(functions[i]),
                            pos: this.#getPos(functions[i]),
                        }
                    );

                    this.#traverseVar(functions[i], id, ret);
                    this.#traverseFunction(functions[i], id, ret);
                    this.#traverseClass(functions[i], id, ret);
                    this.#traverseCall(functions[i], id, ret);

                    this.#traverseBlock(functions[i].getDescendantsOfKind(SyntaxKind.Block)[0].getChildren()[1], id, ret);
                }
                catch (err) {
                    zlHint.Waring(`nodetype [${props[i].getKind()}] traverse function node error`, err);
                }
            }
        }
    }


    #traverseStatementNode(node, nodeAlias, nodeAttachIndex, nodeBodyIndex, nodeId, ret) {
        if (!node) return;

        let id = "";
        let statementNode = node;

        this.#idCount = this.#idCount + 1;
        id = nodeAlias + this.#idCount;

        ret.push(
            {
                categoryId: nodeId,
                id: id,
                name: nodeAlias + "  " + statementNode.getChildren()[nodeAttachIndex].getText() + " ...",
                type: CodeNodeType.statement,
                des: this.#getDescription(statementNode),
                pos: this.#getPos(statementNode),
            }
        );

        let curNode = statementNode.getChildren()[nodeBodyIndex];
        if (curNode.getKind() != SyntaxKind.Block && curNode.getKind() != SyntaxKind.CaseBlock) return;

        if (curNode.getKind() == SyntaxKind.CaseBlock) {
            //case块处理...
            const caseNodes = curNode.getChildren()[1].getChildren();
            caseNodes.forEach((caseNode) => {
                this.#idCount = this.#idCount + 1;
                let caseId = "case" + this.#idCount;

                ret.push(
                    {
                        categoryId: id,
                        id: caseId,
                        name: "case  " + caseNode.getChildren()[1].getText() + " ...",
                        type: CodeNodeType.statement,
                        des: this.#getDescription(caseNode),
                        pos: this.#getPos(caseNode),
                    }
                );

                const caseBody = caseNode.getChildren()[3];

                this.#traverseVar(caseNode, caseId, ret);
                this.#traverseFunction(caseNode, caseId, ret);
                this.#traverseClass(caseNode, caseId, ret);
                this.#traverseCall(caseNode, caseId, ret);
                this.#traverseBlock(caseBody, caseId, ret);

            });
        }
        else {
            this.#traverseVar(curNode, id, ret);
            this.#traverseFunction(curNode, id, ret);
            this.#traverseClass(curNode, id, ret);
            this.#traverseCall(curNode, id, ret);
            this.#traverseBlock(curNode, id, ret);
        }
    }

    //遍历属性
    #traverseProps(node, nodeId, ret, isSubNode = true) {
        if (!node) return;
        if (node.getChildCount() <= 0) return;

        let props;
        if (node.getKind() != SyntaxKind.ObjectLiteralExpression) {
            props = node.getInstanceProperties();
        }
        else {
            props = node.getProperties();
        }

        if (props && props.length > 0) {
            for (let i = 0; i < props.length; i++) {
                try {
                    let propKind = props[i].getKind();
                    if (propKind == SyntaxKind.SetAccessor) continue;

                    this.#idCount = this.#idCount + 1;
                    let id = `prop${this.#idCount}`;

                    let name = props[i].getText();
                    let pos = {
                        r: props[i].getStartLineNumber(),
                        c: props[i].getStart() - props[i].getStartLinePos(),
                    }
                    if (propKind != SyntaxKind.SpreadAssignment) {
                        name = props[i].getName();
                        pos = this.#getPos(props[i]);
                    }

                    ret.push(
                        {
                            categoryId: nodeId,
                            id: id,
                            name: name,
                            type: CodeNodeType.props,
                            des: this.#getDescription(props[i]),
                            pos: pos,
                        }
                    )

                    if (isSubNode == false) continue;
                    if (propKind == SyntaxKind.GetAccessor) continue;

                    let initNode;
                    try {
                        initNode = props[i].getInitializer();
                    }
                    catch (err) {
                        initNode = null;
                        zlHint.Waring(`nodetype [${props[i].getKind()}] call getInitializer error`, err);
                    }

                    if (initNode) {
                        this.#traverseInitNode(initNode, id, ret);
                    }
                }
                catch (err) {
                    zlHint.Waring(`nodetype [${props[i].getKind()}] traverse property node error`, err);
                }
            }
        }

        if (node.getKind() != SyntaxKind.ClassDeclaration) return;

        let staticProps = node.getStaticProperties();
        if (staticProps && staticProps.length > 0) {
            for (let i = 0; i < staticProps.length; i++) {
                try {
                    this.#idCount = this.#idCount + 1;
                    let id = `prop${this.#idCount}`;
                    ret.push(
                        {
                            categoryId: nodeId,
                            id: id,
                            name: staticProps[i].getName(),
                            type: CodeNodeType.staticProps,
                            des: this.#getDescription(staticProps[i]),
                            pos: this.#getPos(staticProps[i]),
                        }
                    )

                    if (staticProps[i].getKind() != SyntaxKind.GetAccessor) {
                        let initNode = staticProps[i].getInitializer();
                        if (initNode) {
                            if (isSubNode != false) this.#traverseInitNode(initNode, id, ret);
                        }
                    }
                }
                catch (err) {
                    zlHint.Waring(`nodetype [${staticProps[i].getKind()}] traverse static property node error`, err);
                }
            }
        }
    }

    //遍历方法
    #traverseMethods(node, nodeId, ret, isSubNode = true) {
        if (!node) return;
        if (node.getChildCount() <= 0) return;

        let methods = node.getMethods();
        if (methods && methods.length > 0) {
            for (let i = 0; i < methods.length; i++) {
                try {
                    this.#idCount = this.#idCount + 1;
                    let id = `method${this.#idCount}`;

                    let methodNode = methods[i];
                    let methodDefine = "";
                    let methodChilds = methodNode.getChildren()
                    for (var child of methodChilds) {
                        if (child.getKind() == SyntaxKind.Block) break;

                        methodDefine = methodDefine + child.getText();
                    };

                    ret.push(
                        {
                            categoryId: nodeId,
                            id: id,
                            name: methodNode.getName(),
                            type: CodeNodeType.method,
                            des: this.#getDescription(methodNode),
                            pos: this.#getPos(methodNode),
                            segment: methodDefine,
                        }
                    );

                    if (isSubNode != false) this.#traverseVar(methodNode, id, ret);
                    if (isSubNode != false) this.#traverseFunction(methodNode, id, ret);
                    if (isSubNode != false) this.#traverseClass(methodNode, id, ret);
                    if (isSubNode != false) this.#traverseCall(methodNode, id, ret);
                }
                catch (err) {
                    zlHint.Waring(`nodetype [${methods[i].getKind()}] traverse  method node error`, err);
                }
            }
        }
    }

    //遍历赋值表达式
    #traverseBinary(node, nodeId, ret) {
        if (!node) return;
        if (node.getChildCount() <= 0) return;

        let binarys = node.getChildrenOfKind(SyntaxKind.ExpressionStatement);
        if (binarys && binarys.length > 0) {
            for (let i = 0; i < binarys.length; i++) {
                try {
                    let binaryNode = binarys[i];
                    let expressions = binaryNode.getChildren().find(x => x.getKind() == SyntaxKind.BinaryExpression);//[binaryNode.getChildCount() - 1];

                    if (!expressions || expressions.getChildCount() < 3) continue;

                    let initNode = expressions.getChildren()[2];

                    let initNodeKind = initNode.getKind();

                    if (initNodeKind == SyntaxKind.FunctionExpression ||
                        initNodeKind == SyntaxKind.ArrowFunction ||
                        initNodeKind == SyntaxKind.ObjectLiteralExpression) {

                        this.#idCount = this.#idCount + 1;
                        let id = `binary${this.#idCount}`;

                        let expressionTagNode = expressions.getChildren()[0];

                        ret.push(
                            {
                                categoryId: nodeId,
                                id: id,
                                name: expressionTagNode.getText(),
                                type: CodeNodeType.call,
                                des: this.#getDescription(binaryNode),
                                pos: {
                                    r: expressionTagNode.getStartLineNumber(),
                                    c: expressionTagNode.getStart() - expressionTagNode.getStartLinePos(),
                                }
                            }
                        );

                        this.#traverseInitNode(initNode, id, ret);

                    }
                }
                catch (err) {
                    zlHint.Waring(`nodetype [${binaryNode.getKind()}] traverse binary node error`, err);
                }
            }
        }
    }

    //遍历调用
    #traverseCall(node, nodeId, ret) {
        if (!node) return;
        if (node.getChildCount() <= 0) return;

        let calles = node.getDescendantsOfKind(SyntaxKind.CallExpression);
        if (calles && calles.length > 0) {
            for (let i = 0; i < calles.length; i++) {
                try {
                    //if (calles[i].getParent().getParent().getParent() != node) continue;

                    let callExpression = calles[i].getExpression();
                    let callPars = calles[i].getArguments();

                    if (callPars.length <= 0) continue;

                    let parsObj = [];
                    for (let j = 0; j < callPars.length; j++) {
                        let parKind = callPars[j].getKind();
                        if (parKind == SyntaxKind.ObjectLiteralExpression || parKind == SyntaxKind.FunctionExpression || parKind == SyntaxKind.ArrowFunction) {
                            parsObj.push(callPars[j]);
                        }
                    }

                    //有可解析的参数对象
                    if (parsObj.length > 0) {
                        let curRow = callExpression.getStartLineNumber();
                        let curColumn = callExpression.getStart() - callExpression.getStartLinePos();

                        //判断位置是否存在
                        let samePosNode = ret.find((x) => { return x.pos.r == curRow && x.pos.c == curColumn });
                        if (samePosNode) {
                            samePosNode.categoryId = nodeId;
                        }
                        else {
                            this.#idCount = this.#idCount + 1;
                            let id = `call${this.#idCount}`;

                            ret.push(
                                {
                                    categoryId: nodeId,
                                    id: id,
                                    name: callExpression?.getText(),
                                    type: CodeNodeType.call,
                                    des: this.#getDescription(calles[i].getParent()),
                                    pos: {
                                        r: curRow,
                                        c: curColumn,
                                    }
                                }
                            );

                            for (let k = 0; k < parsObj.length; k++) {
                                this.#traverseInitNode(parsObj[k], id, ret);
                            }
                        }
                    }
                }
                catch (err) {
                    zlHint.Waring(`nodetype [${calles[i].getKind()}] traverse called node error`, err);
                }
            }
        }
    }

    #traverseSelf(node, nodeId, ret) {
        if (!node) return;
        if (node.getChildCount() <= 0) return;

        const callExpressions = node.getDescendantsOfKind(SyntaxKind.CallExpression);
        let selfFunc = [];

        callExpressions.forEach((callExpr) => {
            const callee = callExpr.getExpression();

            // 检查是否为函数表达式或括号包裹的函数
            if (
                callee.getKind() === SyntaxKind.FunctionExpression ||
                callee.getKind() === SyntaxKind.ParenthesizedExpression
            ) {
                if (callExpr.getParent().getKind() != SyntaxKind.BinaryExpression) {
                    // 提取完整的自执行函数定义
                    selfFunc.push(callExpr);
                }
            }
        });

        if (selfFunc.length > 0) {
            for (let i = 0; i < selfFunc.length; i++) {
                try {
                    this.#idCount = this.#idCount + 1;
                    let id = `self${this.#idCount}`;

                    ret.push(
                        {
                            categoryId: nodeId,
                            id: id,
                            name: "(...)()",
                            type: CodeNodeType.func,
                            pos: {
                                r: selfFunc[i].getStartLineNumber(),
                                c: selfFunc[i].getStart - selfFunc[i].getStartLinePos()
                            }
                        }
                    );

                    let funcExpressionNode = selfFunc[i].getChildren()[0]?.getChildren()[1];
                    if (funcExpressionNode?.getKind() == SyntaxKind.FunctionExpression) {

                        //遍历变量
                        this.#traverseVar(funcExpressionNode, id, ret);
                        //遍历函数
                        this.#traverseFunction(funcExpressionNode, id, ret);
                        //遍历类
                        this.#traverseClass(funcExpressionNode, id, ret);
                        //遍历赋值
                        let selfBlock = funcExpressionNode.getChildrenOfKind(SyntaxKind.Block)[0];
                        if (selfBlock) {
                            this.#traverseBinary(selfBlock, id, ret);
                        }
                    }
                }
                catch (err) {
                    zlHint.Waring(`nodetype [${selfFunc[i].getKind()}] traverse self called node error`, err);
                }
            }
        }

    }

    static {
        
    }
}


export { jsNavParse, CodeNodeType };