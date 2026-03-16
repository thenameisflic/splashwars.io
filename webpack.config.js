const webpack = require("webpack");
const path = require("path");
const Dotenv = require("webpack-dotenv-plugin");
const MiniCssExtractPlugin = require("mini-css-extract-plugin");
const WebpackNotifierPlugin = require("webpack-notifier");

module.exports = {
  entry: "./src/client/index.ts",
  mode: process.env.NODE_ENV,
  devtool: "source-map",
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        loader: "awesome-typescript-loader",
        exclude: /node_modules/,
        options: {
          useBabel: true
        }
      },
      {
        test: /\.css$/,
        use: [MiniCssExtractPlugin.loader, "css-loader"]
      }
    ]
  },
  resolve: {
    extensions: [".tsx", ".ts", ".js"]
  },
  output: {
    filename: "app.min.js",
    path: path.resolve(__dirname, "www/js")
  },
  plugins: [
    new MiniCssExtractPlugin({
      filename: "../css/app.min.css",
      chunkFilename: "[id].css"
    }),
    new Dotenv({
      sample: "./.env.example",
      path: "./.env",
      allowEmptyValues: true
    }),
    new webpack.DefinePlugin({
      "process.env": {
        SOCKET_HOST: JSON.stringify(
          process.env.SOCKET_HOST || "ws://localhost"
        ),
        SOCKET_PORT: JSON.stringify(process.env.SOCKET_PORT || ""),
        NODE_ENV: JSON.stringify(process.env.NODE_ENV || "production"),
        DEBUG_CELLS: process.env.DEBUG_CELLS,
        DRONES_KILL_PLAYER: process.env.DRONES_KILL_PLAYER
      }
    }),
    new WebpackNotifierPlugin()
  ]
};
