import frank from "eslint-config-frank";

export default frank({
  restrictParentImports: false,
  tsconfigRootDir: import.meta.dirname,
});
