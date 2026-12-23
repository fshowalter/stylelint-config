import frank from "@fshowalter/eslint-config";

export default frank({
  restrictParentImports: false,
  tsconfigRootDir: import.meta.dirname,
});
