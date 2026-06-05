/** @type {import('dependency-cruiser').IConfiguration} */
export default {
  forbidden: [
    {
      name: "no-app-to-app",
      comment: "Apps talk over HTTP, not package imports",
      from: { path: "^apps/" },
      to: { path: "^apps/", pathNot: "^apps/[^/]+/node_modules" },
    },
    {
      name: "api-no-ui-packages",
      comment: "Nest API must not depend on React UI packages",
      from: { path: "^apps/api" },
      to: { path: "^packages/(platform|kernel)" },
    },
    {
      name: "core-no-ui",
      comment: "Core stays framework-free",
      from: { path: "^packages/core" },
      to: { path: "^packages/(platform|kernel)|^apps/" },
    },
    {
      name: "platform-no-apps",
      from: { path: "^packages/platform" },
      to: { path: "^apps/" },
    },
    {
      name: "kernel-no-upstack",
      from: { path: "^packages/kernel" },
      to: { path: "^packages/(core|platform)|^apps/" },
    },
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    tsPreCompilationDeps: true,
    combinedDependencies: true,
  },
};
