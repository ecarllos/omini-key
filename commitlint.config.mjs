export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [
      2,
      'always',
      ['feat', 'fix', 'chore', 'refactor', 'style', 'docs', 'test', 'build', 'perf', 'ci'],
    ],
    'header-max-length': [2, 'always', 72],
  },
};
