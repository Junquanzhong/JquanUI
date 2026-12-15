'use strict';
const ts = require('typescript');
const {parseFragment} = require('parse5');

// Keep the original offsets for every contiguous piece of HTML. Expressions
// are never evaluated. Escaped literals need a cooked-to-raw map of their own.
function collectHtmlLiterals({ast, checker}, start, onFragment) {
    function pieces(expression) {
        const pending = [expression], parts = [];
        let length = 0, steps = 0;
        while (pending.length) {
            const node = pending.pop();
            if (++steps > 32768) throw Error('innerHTML-expression-too-large');
            if (ts.isParenthesizedExpression(node)) pending.push(node.expression);
            else if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PlusToken) {
                pending.push(node.right, node.left);
            } else if (ts.isIdentifier(node)) {
                const decl = checker.getSymbolAtLocation(node)?.valueDeclaration;
                if (!decl || !ts.isVariableDeclaration(decl) || !ts.isIdentifier(decl.name) ||
                    !(decl.parent.flags & ts.NodeFlags.Const) || !decl.initializer || decl.end > node.getStart(ast)) return;
                pending.push(decl.initializer);
            } else if (ts.isTemplateExpression(node)) {
                // Pop head, expression, middle, ... in source order. Each expression
                // must resolve entirely through the same string-only rules.
                for (let i = node.templateSpans.length - 1; i >= 0; i--) {
                    const span = node.templateSpans[i];
                    pending.push(span.literal, span.expression);
                }
                pending.push(node.head);
            } else if (ts.isStringLiteral(node) || ts.isTemplateLiteralToken(node)) {
                const offset = node.getStart(ast) + 1;
                const suffix = node.kind === ts.SyntaxKind.TemplateHead || node.kind === ts.SyntaxKind.TemplateMiddle ? 2 : 1;
                const raw = ast.text.slice(offset, node.end - suffix);
                if (raw.includes('\\')) return;
                length += raw.length;
                if (length > 1048576) throw Error('innerHTML-expression-too-large');
                parts.push({raw, offset});
            } else return;
        }
        return parts;
    }
    const pending = [ast];
    while (pending.length) {
        const node = pending.pop();
        let markup, method;
        if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
            ts.isPropertyAccessExpression(node.left) && node.left.name.text === 'innerHTML') {
            markup = node.right;
            method = 'innerHTML';
        } else if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) &&
            node.expression.name.text === 'insertAdjacentHTML' && node.arguments.length === 2 &&
            ts.isStringLiteralLike(node.arguments[0]) && /^(beforebegin|afterbegin|beforeend|afterend)$/i.test(node.arguments[0].text)) {
            markup = node.arguments[1];
            method = 'insertAdjacentHTML';
        }
        if (markup) {
            const parts = pieces(markup);
            if (parts) {
                const fragment = parseFragment(parts.map(part => part.raw).join(''), {sourceCodeLocationInfo:true});
                onFragment(fragment, location => {
                    let offset = location.startOffset;
                    for (const part of parts) {
                        if (offset < part.raw.length) {
                            const point = ast.getLineAndCharacterOfPosition(part.offset + offset);
                            return {startLine:start.endLine + point.line,
                                startCol:point.character + (point.line === 0 ? start.endCol : 1)};
                        }
                        offset -= part.raw.length;
                    }
                    throw Error('literal-position-missing');
                }, method);
            }
        }
        ts.forEachChild(node, child => { pending.push(child); });
    }
}
module.exports = {collectHtmlLiterals};
