const {
  docker,
  inspect,
  owned,
  removeOwned,
  PROJECT,
} = require('../deploy/docker.cjs');
if (!process.env.GITHUB_RUN_ID || !process.env.GITHUB_RUN_ATTEMPT)
  throw new Error('Run identity required');
const ids = docker([
  'ps',
  '-aq',
  '--filter',
  'label=' + PROJECT + '=true',
  '--filter',
  'label=' + PROJECT + '.purpose=ci',
  '--filter',
  'label=' + PROJECT + '.run=' + process.env.GITHUB_RUN_ID,
  '--filter',
  'label=' + PROJECT + '.attempt=' + process.env.GITHUB_RUN_ATTEMPT,
])
  .split('\n')
  .filter(Boolean);
for (const id of ids) {
  owned(inspect(id));
  removeOwned(id);
  console.log('Removed owned temporary container ' + id);
}
console.log('Remaining owned containers removed: ' + ids.length);
