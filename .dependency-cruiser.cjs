/** Architecture rules. Changing this file needs a lead. */
const inModule = (names) => `^src/modules/(${names})/`;
module.exports = {
  forbidden: [
    { name: 'no-circular', severity: 'error', from: {}, to: { circular: true } },
    {
      name: 'module-private',
      severity: 'error',
      comment: "Another module's data.ts and ui/ are private; import its api.ts, domain.ts, or rules/*.ts",
      from: { path: '^src/modules/([^/]+)/' },
      to: {
        path: '^src/modules/',
        pathNot: '^src/modules/$1/|^src/modules/[^/]+/[^/]+/(api|domain)\\.ts$|^src/modules/[^/]+/rules/[^/]+\\.ts$',
      },
    },
    {
      name: 'no-module-rules-side-effects',
      severity: 'error',
      comment: 'Only pure rule modules belong in rules/',
      from: { path: '^src/modules/([^/]+)/' },
      to: { path: '^src/modules/(?!$1/)[^/]+/rules/(data|ui)\\.ts$' },
    },
    {
      name: 'projects-is-base',
      severity: 'error',
      from: { path: inModule('projects') },
      to: { path: inModule('costs|cash|documents') },
    },
    {
      name: 'costs-direction',
      severity: 'error',
      from: { path: inModule('costs') },
      to: { path: inModule('cash|documents') },
    },
    {
      name: 'cash-direction',
      severity: 'error',
      from: { path: inModule('cash') },
      to: { path: inModule('documents') },
    },
    {
      name: 'platform-is-base',
      severity: 'error',
      from: { path: '^src/platform/' },
      to: { path: '^src/(modules|app|ui)/' },
    },
    {
      name: 'ui-is-presentational',
      severity: 'error',
      from: { path: '^src/ui/' },
      to: { path: '^src/(modules|db|app)/' },
    },
    {
      name: 'db-is-base',
      severity: 'error',
      from: { path: '^src/db/' },
      to: { path: '^src/(modules|app|ui)/' },
    },
    {
      name: 'domain-is-pure',
      severity: 'error',
      from: { path: '^src/modules/.+(/domain\\.ts|/rules/.+\\.tsx?)$', pathNot: '\\.test\\.tsx?$' },
      to: {
        path: '(^src/(db|ui)/|/data\\.ts$|/api\\.ts$|/ui/|^node:|^(fs|path|crypto|child_process)$|node_modules/(next|react|drizzle-orm|postgres|better-auth|@react-pdf/renderer)/)',
      },
    },
    {
      name: 'app-is-thin',
      severity: 'error',
      from: { path: '^src/app/' },
      to: { path: '(^src/db/|^src/modules/.+/data\\.ts$|node_modules/(drizzle-orm|postgres)/)' },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.json' },
  },
};
