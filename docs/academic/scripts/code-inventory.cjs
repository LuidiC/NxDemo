// Reproduzir na raiz do repositório: node docs/academic/scripts/code-inventory.cjs
// Ferramenta de auditoria: não participa da contagem do código da aplicação.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '../../..');
const ts = require(path.join(root, 'node_modules/typescript'));
const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: root })
  .toString()
  .split('\0')
  .filter(Boolean);
const files = tracked.filter(
  (file) =>
    /^(apps\/api\/src\/|packages\/types\/src\/)/.test(file) &&
    file.endsWith('.ts') &&
    !/\.(spec|test|d)\.ts$/.test(file),
);
const inventory = files.map((file) => {
  const source = ts.createSourceFile(
    file,
    fs.readFileSync(path.join(root, file), 'utf8'),
    ts.ScriptTarget.Latest,
    true,
  );
  let classes = 0;
  let methods = 0;
  let functions = 0;
  let interfaces = 0;
  const implemented = [];
  function visit(node) {
    if (ts.isClassDeclaration(node)) classes++;
    if (ts.isInterfaceDeclaration(node)) interfaces++;
    if (
      (ts.isMethodDeclaration(node) ||
        ts.isGetAccessorDeclaration(node) ||
        ts.isSetAccessorDeclaration(node)) &&
      node.body
    ) {
      methods++;
      implemented.push(node.name.getText(source));
    }
    if (ts.isFunctionDeclaration(node) && node.body && node.name) {
      functions++;
      implemented.push(node.name.text);
    }
    // Funções atribuídas a variáveis nomeadas; callbacks anônimos não contam.
    if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      node.initializer &&
      (ts.isArrowFunction(node.initializer) ||
        ts.isFunctionExpression(node.initializer))
    ) {
      functions++;
      implemented.push(node.name.text);
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  return {
    file,
    classes,
    methods,
    functions,
    interfaces,
    implemented,
    hasImplementedLogic: methods + functions > 0,
  };
});
const totals = inventory.reduce(
  (sum, item) => {
    sum.productionFiles++;
    sum.logicFiles += Number(item.hasImplementedLogic);
    sum.classes += item.classes;
    sum.methods += item.methods;
    sum.functions += item.functions;
    sum.interfaces += item.interfaces;
    return sum;
  },
  {
    productionFiles: 0,
    logicFiles: 0,
    classes: 0,
    methods: 0,
    functions: 0,
    interfaces: 0,
  },
);
console.log(
  JSON.stringify({ typescript: ts.version, inventory, totals }, null, 2),
);
