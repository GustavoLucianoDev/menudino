import express from "express";

const app = express();

app.get("/redirect", (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
      <body>
        <script>
          window.location.replace("https://www.google.com");
        </script>
      </body>
    </html>
  `);
});

app.listen(3001, () => {
  console.log("Rodando em http://localhost:3001");
});