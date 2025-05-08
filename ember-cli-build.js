'use strict';;
const EmberApp = require('ember-cli/lib/broccoli/ember-app');

const Funnel = require('broccoli-funnel');
const { WatchedDir } = require('broccoli-source');
const { MergeTrees } = require('broccoli-merge-trees');

const isProduction = EmberApp.env() === 'production';

const {
  compatBuild
} = require("@embroider/compat");

module.exports = async function(defaults) {
  const {
    buildOnce
  } = await import("@embroider/vite");

  const app = new EmberApp(defaults, {
    'ember-cli-babel': { enableTypeScriptTransform: true },

    // Add options here
    trees: { app: getAppTree() },
  });
  return compatBuild(app, buildOnce, {
    staticAddonTestSupportTrees: true,
    staticAddonTrees: true,
    staticHelpers: true,
    staticModifiers: true,
    staticComponents: true,
    staticEmberSource: true,

    packagerOptions: {
      webpackConfig: {
        module: {
          rules: [
            {
              test: /\.css$/i,
              use: [
                {
                  loader: 'postcss-loader',
                  options: {
                    postcssOptions: {
                      config: 'postcss.config.js',
                    },
                  },
                },
              ],
            },
          ],
        },
      },
    }
  });
};

function getAppTree() {
  let appTree = new WatchedDir('app');

  if (!isProduction) {
    appTree = new MergeTrees([
      appTree,
      new Funnel(new WatchedDir('mirage'), { destDir: 'mirage' }),
    ]);
  }

  return appTree;
}
