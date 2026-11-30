// pm2 で bot を動かす設定。使い方は README の「pm2 で動かす」。
//   pm2 start ecosystem.config.cjs
// 設定ファイルは、このフォルダの config.yaml (別のファイルは環境変数 TECHCHECK_CONFIG で指定する)。
const { existsSync } = require("node:fs");
const { join } = require("node:path");

module.exports = {
    apps: [
        {
            name: "techcheck-bot",
            // Release の資材なら index.js、ソースからビルドしたなら dist/src/index.js
            script: existsSync(join(__dirname, "index.js")) ? "index.js" : "dist/src/index.js",
            cwd: __dirname,
            // bot は 1 つだけ動かす (同じトークンで 2 つ動かすと、返事が衝突する)
            instances: 1,
            exec_mode: "fork",
            autorestart: true,
            // 落ちたら、間を空けながら (最長 15 秒) 起動し直す
            exp_backoff_restart_delay: 1000,
            // 止めるとき、Windows でも bot に「止まる」と知らせ (process.send("shutdown"))、Discord から抜けて保存先を閉じるのを待つ
            shutdown_with_message: true,
            kill_timeout: 10000,
            out_file: "logs/bot.log",
            error_file: "logs/bot.log",
            merge_logs: true,
        },
    ],
};
