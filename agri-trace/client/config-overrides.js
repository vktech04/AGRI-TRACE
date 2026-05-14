const { override, fixBabelImports, addWebpackPlugin, overrideDevServer } = require('customize-cra');
const webpack = require('webpack');

module.exports = override(
  // Full warning suppression
  (config) => {
    config.ignoreWarnings = [
      /fs\.F_OK/,
      /onAfterSetupMiddleware/,
      /onBeforeSetupMiddleware/,
      /Failed to parse source map/,
      /DEP_WEBPACK_DEV_SERVER/,
      /DEP0176/
    ];
    config.stats = 'errors-warnings'; // Minimal output
    return config;
  },
  // Disable source-map-loader for html5-qrcode
  (config) => {
    const loader = config.module.rules.find(rule => 
      rule.oneOf?.some(oneOfRule => 
        oneOfRule?.use?.some(use => use.loader?.includes('source-map-loader'))
      )
    );
    if (loader) {
      loader.exclude = /node_modules\/html5-qrcode/;
    }
    return config;
  }
);

