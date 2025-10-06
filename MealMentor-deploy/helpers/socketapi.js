// helpers/socketapi.js
const { Server } = require('socket.io');

const socketapi = {
    io: null,
};

socketapi.init = (server) => {
    socketapi.io = new Server(server);

    socketapi.io.on('connection', (client) => {
        console.log('Client connected:', client.id);

        client.on('join', (data) => {
            console.log('User joined:', data);
        });

        client.on('recipe added', (data) => {
            client.broadcast.emit('broad', data);
        });

        client.on('disconnect', () => {
            console.log('Client disconnected:', client.id);
        });
    });
};

module.exports = socketapi;