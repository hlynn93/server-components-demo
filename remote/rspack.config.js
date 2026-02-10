const { ModuleFederationPlugin } = require("@rspack/core").container;
const path = require("path");

const isDev = process.env.NODE_ENV !== "production";

/** @type {import('@rspack/core').Configuration} */
module.exports = {
  entry: "./src/index.ts",
  mode: isDev ? "development" : "production",
  experiments: { css: true },
  devtool: isDev ? "source-map" : false,
  devServer: {
    port: 4001,
    hot: false,
    liveReload: true,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, PATCH, OPTIONS",
      "Access-Control-Allow-Headers":
        "X-Requested-With, content-type, Authorization",
    },
    static: {
      directory: path.join(__dirname, "dist"),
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
      name: "financial_remote",
      filename: "remoteEntry.js",
      exposes: {
        "./StockCard": "./src/components/StockCard.tsx",
      },
      shared: {
        react: { singleton: true, requiredVersion: "^18.3.1" },
        "react-dom": {
          singleton: true,
          requiredVersion: "^18.3.1",
        },
      },
    }),
  ],
  output: {
    path: path.resolve(__dirname, "dist"),
    publicPath: "http://localhost:4001/",
    uniqueName: "financial_remote",
  },
};
