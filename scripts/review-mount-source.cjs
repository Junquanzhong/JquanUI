'use strict';
const ts = require('typescript');

// Bind each supplied script independently in memory.
function collectMounts({ast, checker}, start, moduleInfo, resolveNamed) {
    const mounts = [];

    function localComponent(decl) {
        if (!decl || !ts.isVariableDeclaration(decl) || !(decl.parent.flags & ts.NodeFlags.Const)) return;
        const init = decl.initializer;
        if (!init || !ts.isAwaitExpression(init) || !ts.isCallExpression(init.expression)) return;
        const call = init.expression, prop = call.expression;
        if (!ts.isPropertyAccessExpression(prop) || prop.name.text !== 'import' ||
            !ts.isIdentifier(prop.expression) || prop.expression.text !== 'JquanUI' ||
            checker.getSymbolAtLocation(prop.expression) || !call.arguments[0] || !ts.isStringLiteral(call.arguments[0])) return;
        return call.arguments[0].text;
    }

    const { names:namedExports, stars } = moduleInfo;
    // Every explicit export shadows stars, including ordinary non-component values.
    const moduleSymbol = checker.getSymbolAtLocation(ast);
    if (moduleSymbol) {
        for (const symbol of checker.getExportsOfModule(moduleSymbol)) namedExports.set(symbol.name, null);
    }
    for (const statement of ast.statements) {
        if (ts.isExportDeclaration(statement) && !statement.exportClause && statement.moduleSpecifier &&
            ts.isStringLiteral(statement.moduleSpecifier)) {
            stars.push(statement.moduleSpecifier.text);
            continue;
        }
        if (ts.isExportDeclaration(statement) && statement.moduleSpecifier &&
            ts.isStringLiteral(statement.moduleSpecifier) && statement.exportClause && ts.isNamedExports(statement.exportClause)) {
            for (const item of statement.exportClause.elements) {
                namedExports.set(item.name.text, {
                    from:statement.moduleSpecifier.text, name:(item.propertyName || item.name).text
                });
            }
            continue;
        }
        if (!ts.isVariableStatement(statement) || !statement.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)) continue;
        for (const decl of statement.declarationList.declarations) {
            const component = localComponent(decl);
            if (component && ts.isIdentifier(decl.name)) namedExports.set(decl.name.text, component);
        }
    }

    function bindingFor(receiver) {
        if (!ts.isIdentifier(receiver)) return () => undefined;
        const symbol = checker.getSymbolAtLocation(receiver);
        const decl = symbol?.declarations?.[0];
        if (decl && ts.isImportSpecifier(decl)) {
            const from = decl.parent.parent.parent.moduleSpecifier.text;
            const name = (decl.propertyName || decl.name).text;
            return () => resolveNamed(from, name);
        }
        const component = localComponent(symbol?.valueDeclaration);
        return () => component;
    }

    function visit(node) {
        if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) && node.expression.name.text === 'mount') {
            const [target, options] = node.arguments;
            const binding = bindingFor(node.expression.expression);
            mounts.push({binding, selector:target && ts.isStringLiteral(target) ? target.text : null, options});
        }
        ts.forEachChild(node, visit);
    }
    visit(ast);
    return mounts.map(mount => ({
        binding:mount.binding,
        selector:mount.selector,
        field(name) {
            const object = mount.options;
            if (!object || !ts.isObjectLiteralExpression(object)) throw Error('mount-options-needs-review');
            const found = [];
            for (const property of object.properties) {
                if (!property.name || ts.isComputedPropertyName(property.name)) throw Error('mount-options-needs-review');
                if (property.name.text === name) found.push(property);
            }
            if (found.length !== 1 || !ts.isPropertyAssignment(found[0])) throw Error('mount-option-not-unique: ' + name);
            const literal = found[0].initializer;
            let value;
            if (ts.isNumericLiteral(literal)) value = Number(literal.text);
            else if (literal.kind === ts.SyntaxKind.TrueKeyword) value = true;
            else if (literal.kind === ts.SyntaxKind.FalseKeyword) value = false;
            else throw Error('mount-value-needs-review: ' + name);
            const point = ast.getLineAndCharacterOfPosition(literal.getStart(ast));
            return {value, location:{
                startLine:start.endLine + point.line,
                startCol:(point.line === 0 ? start.endCol : 1) + point.character
            }, attribute:'mount().' + name};
        }
    }));
}

module.exports = { collectMounts };
