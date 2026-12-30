const http = require("node:http");
const handler = require("./log")(require("./app"));

const port = Number(process.env.PORT) || 4000;
http.createServer(handler).listen(port, () => console.log(`Booking API on http://localhost:${port}`));
