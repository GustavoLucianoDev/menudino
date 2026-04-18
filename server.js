import express from "express";
import { createProxyMiddleware } from "http-proxy-middleware";
import https from "https";

const app = express();

app.use("/public", express.static("public"));

const agent = new https.Agent({
  rejectUnauthorized: false,
});

app.use(
  "/",
  createProxyMiddleware({
    target: "https://jcburguereloimendes.menudino.com/",
    changeOrigin: true,
    ws: true,
    agent,
    secure: false,
    selfHandleResponse: true,

    onProxyReq(proxyReq) {
      proxyReq.removeHeader("accept-encoding");
    },

    onProxyRes(proxyRes, req, res) {
      const contentType = proxyRes.headers["content-type"] || "";

      let body = Buffer.from("");

      proxyRes.on("data", (chunk) => {
        body = Buffer.concat([body, chunk]);
      });

      proxyRes.on("end", () => {
        // NÃO é HTML? devolve normal
        if (!contentType.includes("text/html")) {
          res.writeHead(proxyRes.statusCode, proxyRes.headers);
          res.end(body);
          return;
        }

        let html = body.toString("utf8");

        // 🔥 ALTERAÇÃO EM TEMPO DE EXECUÇÃO

        console.log(html.match(/files\.menudino\.com.*logo\.png/))

        html = html.replace(
  "<head>",
  `<head>
<script>
(function() {
  const ORIGINAL = "files.menudino.com/merchants";
  const REPLACEMENT = "http://localhost:3001/public/logo.png";

  const setSrc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src");

  Object.defineProperty(HTMLImageElement.prototype, "src", {
    set(value) {
      if (value && value.includes(ORIGINAL) && value.includes("logo.png")) {
        return setSrc.set.call(this, REPLACEMENT);
      }
      return setSrc.set.call(this, value);
    },
    get: setSrc.get
  });
})();
</script>`
);

html = html.replace(
  "<head>",
  `<head>
<script>
(function() {
  const FROM = "JC BURGUER - ELÓI MENDES";
  const TO = "GUSTA BURGUER";

  function replaceText(str) {
    if (typeof str === "string" && str.includes(FROM)) {
      return str.split(FROM).join(TO);
    }
    return str;
  }

  // 🔥 intercepta textContent
  const textDesc = Object.getOwnPropertyDescriptor(Node.prototype, "textContent");

  Object.defineProperty(Node.prototype, "textContent", {
    set(value) {
      return textDesc.set.call(this, replaceText(value));
    },
    get: textDesc.get
  });

  // 🔥 intercepta innerHTML também
  const htmlDesc = Object.getOwnPropertyDescriptor(Element.prototype, "innerHTML");

  Object.defineProperty(Element.prototype, "innerHTML", {
    set(value) {
      return htmlDesc.set.call(this, replaceText(value));
    },
    get: htmlDesc.get
  });

})();
</script>`
);

        res.writeHead(proxyRes.statusCode, {
          ...proxyRes.headers,
          "content-length": Buffer.byteLength(html),
        });

        res.end(html);
      });
    },
  }),
);

app.listen(3001, () => {
  console.log("🚀 Proxy ativo em http://localhost:3001");
});
