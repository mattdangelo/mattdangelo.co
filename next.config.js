module.exports = {
  turbopack: {
    resolveAlias: {
      // @mattdangelo/palettegen imports Node's "module" on a code path that
      // only runs in Node, but the bundler still tries to resolve it.
      module: { browser: './src/utils/empty.js' },
    },
  },
};
