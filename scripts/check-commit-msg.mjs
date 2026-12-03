import { readFileSync } from 'node:fs';

const [firstLine = '', ...rest] = readFileSync(process.argv[2], 'utf8')
  .split('\n')
  .filter((line) => !line.startsWith('#'));
const body = rest.join('').trim();

if (!/^(feat|hotfix|refactor|chore): [a-z0-9].*[^.]$/.test(firstLine) || body) {
  process.stderr.write(
    'Commit messages are one line: "type: description" (feat, hotfix, refactor or chore), lowercase, no final period.\n',
  );
  process.exit(1);
}
