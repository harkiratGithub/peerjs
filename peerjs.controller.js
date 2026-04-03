const ExpressPeerServer = require('peer').ExpressPeerServer;

const options = {
	debug: true,
	allow_discovery: true,
	secure: true,
	path: '/',
	key: process.env.SECRET_KEY,
	proxied: true
};

let server;
let peerServer;
let connectedPeers = [];
const initPeer = s => {
	server = s;
	peerServer = ExpressPeerServer(server, options);
	peerServer.on('connection', (client) => {
		const idx = connectedPeers.indexOf(client); // only add id if it's not in the list yet
		if (idx === -1) { connectedPeers.push(client); }
		return client;
	});
	peerServer.on('message', (msg) => { });
	peerServer.on('disconnect', (client) => {
		const idx = connectedPeers.indexOf(client); // only attempt to remove id if it's in the list
		if (idx !== -1) { connectedPeers.splice(idx, 1); }
	});
	peerServer.on('error', (err) => {
		console.log(err);
	});
	
	return peerServer;
};

const getConnectedPeers = (req, res, next) => {
	res.json(connectedPeers);
};

const disconnectConnectedPeers = (req, res) => {
	const currPeer = connectedPeers.find((peer => peer.id === req.body.peerId.toString()));
	if (currPeer) {
		currPeer.socket.send(JSON.stringify(
			{
				type: 'DESTROYPEER',
				payload:
				{
					msg: ''
				}
			}));
	}
	return res.status(200).json({success: true});
};

module.exports = {
	initPeer,
	getConnectedPeers,
	disconnectConnectedPeers,
	connectedPeers
};
