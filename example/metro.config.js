// The app uses the package from the source in the parent folder and shares its node_modules.
// Run `npm install` in the repository root, not here.
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const root = path.resolve(__dirname, '..');
const config = getDefaultConfig(__dirname);

config.watchFolders = [root];
config.resolver.nodeModulesPaths = [path.resolve(root, 'node_modules')];
config.resolver.resolveRequest = (context, name, platform) =>
  name === 'react-native-search-box'
    ? { type: 'sourceFile', filePath: path.join(root, 'src/index.ts') }
    : context.resolveRequest(context, name, platform);

module.exports = config;
