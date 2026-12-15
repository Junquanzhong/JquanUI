'use strict';
const ts = require('typescript');

// Bind a single supplied script in memory, without loading its imports.
module.exports = function bindScript(script) {
    const file = 'inline.js';
    const options = {allowJs:true, noLib:true, noResolve:true, types:[]};
    const host = ts.createCompilerHost(options);
    const ast = ts.createSourceFile(file, script, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
    host.getSourceFile = name => name === file ? ast : undefined;
    const program = ts.createProgram([file], options, host);
    if (program.getSyntacticDiagnostics(ast).length) throw Error('mount-script-parse-error');
    return {ast, checker:program.getTypeChecker()};
};
