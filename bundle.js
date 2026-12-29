// Builds assets/react.js and assets/angular.js. Usage: node bundle.js <node_modules folder>
const path = require('node:path'), modules = path.resolve(process.argv[2] || 'node_modules')
const esbuild = require(path.join(modules, 'esbuild'))
for (const [from, to] of [['src/react.jsx', 'assets/react.js'], ['src/angular.ts', 'assets/angular.js']]) {
  esbuild.buildSync({ entryPoints: [from], outfile: to, bundle: true, minify: true, format: 'iife', platform: 'browser', nodePaths: [modules],
    define: { 'process.env.NODE_ENV': '"production"' }, legalComments: 'eof', tsconfigRaw: { compilerOptions: { experimentalDecorators: true } } })
}
