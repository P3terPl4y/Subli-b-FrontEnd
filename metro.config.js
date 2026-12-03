const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');
const fs = require('fs');

const config = getDefaultConfig(__dirname);

// Registrar .glb como asset estático. En esta versión de Expo no viene
// por defecto, así que require('.../archivo.glb') falla sin esto.
if (!config.resolver.assetExts.includes('glb')) {
  config.resolver.assetExts.push('glb');
}
if (!config.resolver.assetExts.includes('gltf')) {
  config.resolver.assetExts.push('gltf');
}

// Resuelve los loaders de Three.js con la ruta real y la extensión correcta.
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName.startsWith('three/examples/jsm/')) {
    const ruta = moduleName.replace('three/examples/jsm/', '');
    const base = path.resolve(__dirname, 'node_modules/three/examples/jsm', ruta);

    if (fs.existsSync(base)) {
      return { filePath: base, type: 'sourceFile' };
    }
    if (fs.existsSync(base + '.js')) {
      return { filePath: base + '.js', type: 'sourceFile' };
    }
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
