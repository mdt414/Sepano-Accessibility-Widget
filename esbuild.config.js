const esbuild = require('esbuild');
const fs = require('fs');
const path = require('path');
const { minify } = require('html-minifier-terser');

const packageJson = JSON.parse(fs.readFileSync('./package.json', 'utf8'));
const isWatch = process.argv.includes('--watch');
const isMinify = process.argv.includes('--minify');

const targetArg = process.argv.find(arg => arg.startsWith('--target='));
const targetFormat = targetArg ? targetArg.split('=')[1] : 'umd';

const baseConfig = {
  bundle: true,
  minify: isMinify,
  sourcemap: true,
  target: ['es2019'],
  alias: { '@': './src' },
  loader: { '.html': 'text', '.svg': 'text' },
  plugins: [
    {
      name: "CSSMinifyPlugin",
      setup(build) {
        build.onLoad({ filter: /\.css$/ }, async (args) => {
          const file = fs.readFileSync(args.path, 'utf8');
          const css = await esbuild.transform(file, { loader: "css", minify: true });
          return { loader: "text", contents: css.code };
        });
      }
    },
    {
      name: "HTMLMinifyPlugin",
      setup(build) {
        build.onLoad({ filter: /\.(html|svg)$/ }, async (args) => {
          const file = fs.readFileSync(args.path, 'utf8');
          const html = (await minify(file, {
            removeComments: true,
            removeEmptyAttributes: true,
            collapseWhitespace: true
          })).trim();
          return { loader: "text", contents: html };
        });
      }
    }
  ],
  banner: {
    js: `/*!
 * Sepano Accessibility Widget v${packageJson.version}
 * License: ${packageJson.license}
 * Based on Sienna Accessibility Widget (c) 2025 Benny Luk, MIT License
 * OpenDyslexic font (fonts/): SIL Open Font License 1.1
 */`
  }
};

// Build targets. The <script> build starts the widget by itself; the module
// builds export init() and do nothing until it is called.
const targets = {
  esm: { format: 'esm', entryPoints: ['./src/index.ts'], outfile: 'dist/sepano-accessibility.esm.js' },
  cjs: { format: 'cjs', entryPoints: ['./src/index.ts'], outfile: 'dist/sepano-accessibility.cjs.js' },
  umd: { format: 'iife', entryPoints: ['./src/entry.ts'], outfile: 'dist/sepano-accessibility.umd.js', globalName: 'SepanoAccessibility' }
};

const buildTarget = targets[targetFormat];

/** The dyslexia font is served next to the script, from dist/fonts/. */
function copyFonts() {
  const from = path.join(__dirname, 'assets', 'fonts');
  const to = path.join(__dirname, 'dist', 'fonts');
  fs.mkdirSync(to, { recursive: true });
  for (const file of fs.readdirSync(from)) {
    fs.copyFileSync(path.join(from, file), path.join(to, file));
  }
}

async function build() {
  copyFonts();

  if (isWatch) {
    const ctx = await esbuild.context({ ...baseConfig, ...buildTarget });
    await ctx.watch();
    console.log(`⚡ Watching ${buildTarget.outfile}...`);
  } else {
    console.log('🏗️  Building all formats...');
    await Promise.all(Object.values(targets).map(target =>
      esbuild.build({ ...baseConfig, ...target })
    ));
    console.log(`✅ Build complete: ${Object.values(targets).map(t => t.outfile).join(', ')}`);
  }
}

build().catch((error) => {
  console.error(error);
  process.exit(1);
});
