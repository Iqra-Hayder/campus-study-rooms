// Vercel entry point. The rewrite in vercel.json sends every path to this function,
// so the requested path arrives in ?__path= and has to be put back on req.url.
const handler = require("../log")(require("../app"));

module.exports = (req, res) => {
  const url = new URL(req.url, "http://localhost");
  const path = url.searchParams.get("__path");
  if (path !== null) {
    url.searchParams.delete("__path");
    req.url = `/${path}${url.search}`;
  }
  return handler(req, res);
};
