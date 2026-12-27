// Makes sure the Portuguese and English suites stay equivalent:
// same number of tests, with the same tags, in every layer.
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const cli = createRequire(import.meta.url).resolve('@playwright/test/cli');
const layers = ['api', 'bdd', 'ui', 'mobile'];

function summarize(project) {
  const output = execFileSync(
    process.execPath,
    [cli, 'test', '--list', '--reporter=json', `--project=${project}`],
    { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
  );
  // Only tags shared by both languages can be compared.
  const shared = ['smoke', 'regression', 'mock', 'hybrid', 'a11y', 'mobile', 'fail', 'known-bug'];
  const counts = { tests: 0 };
  const visit = (suite) => {
    for (const spec of suite.specs ?? []) {
      counts.tests++;
      const tags = new Set(spec.tags.map((tag) => tag.replace('@', '')));
      for (const tag of shared) if (tags.has(tag)) counts[tag] = (counts[tag] ?? 0) + 1;
    }
    suite.suites?.forEach(visit);
  };
  JSON.parse(output).suites.forEach(visit);
  return counts;
}

let equivalent = true;
for (const layer of layers) {
  const pt = summarize(`pt-${layer}`);
  const en = summarize(`en-${layer}`);
  const keys = new Set([...Object.keys(pt), ...Object.keys(en)]);
  const differences = [...keys].filter((key) => pt[key] !== en[key]);
  if (differences.length > 0) equivalent = false;
  console.log(
    `${differences.length === 0 ? 'OK  ' : 'DIFF'} ${layer.padEnd(6)} pt=${pt.tests} en=${en.tests}` +
      differences.map((key) => ` | ${key}: pt=${pt[key] ?? 0} en=${en[key] ?? 0}`).join(''),
  );
}
if (!equivalent) {
  console.error('The Portuguese and English suites are not equivalent.');
  process.exit(1);
}
