require("dotenv").config();
require("rootpath")();

const fs = require("fs");
const express = require("express");
const https = require("https");
const axios = require("axios");
const cors = require("cors");
const bodyParser = require("body-parser");
const peerController = require("./peerjs.controller");
const morgan = require("morgan");

const app = express();
app.use(morgan("dev"));
app.enable("trust proxy");
let server;
if (process.env.NODE_ENV === "development") {
  server = https
    .createServer(
      {
        key: fs.readFileSync("server.key"),
        cert: fs.readFileSync("server.cert"),
      },
      app
    )
    .listen(process.env.PORT || 3001, function () {});
} else {
  server = app.listen(process.env.PORT || 3001);
}

const peerServer = peerController.initPeer(server);
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

server.on("upgrade", async (req, socket, head) => {
  try {
    let cookie = req.headers.cookie;
    let sid;
    console.error("cookie: ", cookie);

    if (cookie.includes("__cfduid") && !cookie.includes("sid=")) {
      sid = cookie.substring(cookie.lastIndexOf("__cfduid") + 9);
    } else {
      const slicedCookie = cookie.slice(cookie.lastIndexOf("sid=") + 8);
      sid = slicedCookie.substring(0, slicedCookie.indexOf("."));
    }
    let id = req.url.substring(
      req.url.lastIndexOf("id=") + 3,
      req.url.lastIndexOf("&")
    );
    console.error("sid: ", sid);
    const api = `${process.env.REABILITY_URL}/users/authenticate_user`;
    const res = await axios.post(api, { peer_id: id, sid });
    if (!res || !res.data || !res.data.isUserAuthenticate) {
      throw "user not authenticate";
    }
  } catch (err) {
    console.error("err: ", err);
    socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
    socket.destroy();
    return;
  }
});

app.use("/api", peerServer);
app.get("/peerjs/getConnectedPeers", peerController.getConnectedPeers);
app.post(
  "/peerjs/disconnectConnectedPeers",
  peerController.disconnectConnectedPeers
);
