const { ModuleFederationPlugin } = require("@rspack/core").container;
const { HtmlRspackPlugin } = require("@rspack/core");

const path = require("path");

const isDev = process.env.NODE_ENV !== "production";

/** @type {import('@rspack/core').Configuration} */
module.exports = {
  entry: "./src/bootstrap.ts",
  mode: isDev ? "development" : "production",
  experiments: { css: true },
  devtool: isDev ? "source-map" : false,
  devServer: {
    port: 4000,
    hot: false,
    liveReload: true,
    historyApiFallback: true,
    static: {
      directory: path.join(__dirname, "public"),
    },
  },
  resolve: {
    extensions: [".tsx", ".ts", ".js", ".jsx"],
  },
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        use: {
          loader: "builtin:swc-loader",
          options: {
            jsc: {
              parser: {
                syntax: "typescript",
                tsx: true,
              },
              transform: {
                react: {
                  runtime: "automatic",
                  development: isDev,
                  refresh: false,
                },
              },
            },
          },
        },
        exclude: /node_modules/,
      },
      {
        test: /\.css$/,
        use: ["postcss-loader"],
        type: "css",
      },
    ],
  },
  plugins: [
    new ModuleFederationPlugin({
      name: "financial_host",
      // No hardcoded remotes — we load them dynamically at runtime
      shared: {
        react: { singleton: true, requiredVersion: "^18.3.1" },
        "react-dom": {
          singleton: true,
          requiredVersion: "^18.3.1",
        },
      },
    }),
    new HtmlRspackPlugin({
      template: "./public/index.html",
    }),
  ],
  output: {
    path: path.resolve(__dirname, "dist"),
    publicPath: "http://localhost:4000/",
    uniqueName: "financial_host",
  },
};
