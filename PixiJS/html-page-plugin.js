import fs from 'node:fs';
import path from 'node:path';

// Emit the template with the assets belonging to each entry point in webpack order.
export default class HtmlPagePlugin {
  apply(compiler) {
    const template = path.resolve(compiler.context, 'public/index.html');
    compiler.hooks.thisCompilation.tap('HtmlPagePlugin', (compilation) => {
      compilation.fileDependencies.add(template);
      compilation.hooks.processAssets.tap(
        { name: 'HtmlPagePlugin', stage: compiler.webpack.Compilation.PROCESS_ASSETS_STAGE_ADDITIONAL },
        () => {
          const files = [...new Set([...compilation.entrypoints.values()].flatMap((entry) => entry.getFiles()))];
          const prefix = compilation.outputOptions.publicPath === 'auto' ? '' : (compilation.outputOptions.publicPath || '');
          const styles = files.filter((file) => file.endsWith('.css')).map((file) => `<link rel="stylesheet" href="${prefix}${file}">`).join('\n');
          const scripts = files.filter((file) => file.endsWith('.js')).map((file) => `<script defer src="${prefix}${file}"></script>`).join('\n');
          const html = fs.readFileSync(template, 'utf8').replace('</head>', `${styles}\n</head>`).replace('</body>', `${scripts}\n</body>`);
          compilation.emitAsset('index.html', new compiler.webpack.sources.RawSource(html));
        },
      );
    });
  }
}
