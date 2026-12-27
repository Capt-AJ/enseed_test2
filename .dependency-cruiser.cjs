/** Architecture rules. Changing this file needs a lead. */
const inModule = (names) => `^src/modules/(${names})/`;
module.exports = {
  forbidden: [
    { name: 'no-circular', severity: 'error', from: {}, to: { circular: true } },
    {
      name: 'module-private',
      severity: 'error',
      comment: "Another module's data.ts and ui/ are private; import its api.ts or domain.ts",
      from: { path: '^src/modules/([^/]+)/' },
      to: { path: '^src/modules/', pathNot: '^src/modules/$1/|/(api|domain)\\.ts$|^src/modules/[^/]+/rules/' },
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
      name: 'domain-is-pure',
      severity: 'error',
      from: { path: '^src/modules/.+(/domain\\.ts|/rules/.+\\.ts)$', pathNot: '\\.test\\.ts$' },
      to: { path: '(^src/db/|/data\\.ts$|/api\\.ts$|node_modules/(next|react|drizzle-orm|postgres)/)' },
    },
    {
      name: 'app-is-thin',
      severity: 'error',
      from: { path: '^src/app/' },
      to: { path: '(^src/db/|^src/modules/.+/data\\.ts$)' },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.json' },
  },
};
