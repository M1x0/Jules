const WebSocket = require('ws');
const EventEmitter = require('events');

class Network extends EventEmitter {
    constructor(url) {
        super();
        this.url = url;
        this.ws = null;
        this.connected = false;
    }

    connect() {
        console.log(`[Network] Connecting to ${this.url}...`);
        this.ws = new WebSocket(this.url);

        this.ws.on('open', () => {
            console.log('[Network] Connected.');
            this.connected = true;
            this.emit('connected');
        });

        this.ws.on('message', (data) => {
            try {
                // Assuming JSON messages for this hypothetical game
                const message = JSON.parse(data.toString());
                this.emit('message', message);
            } catch (err) {
                // If it's a binary protocol, parsing would be different
                console.warn('[Network] Failed to parse message as JSON:', err.message);
                this.emit('rawMessage', data);
            }
        });

        this.ws.on('close', () => {
            console.log('[Network] Disconnected.');
            this.connected = false;
            this.emit('disconnected');
        });

        this.ws.on('error', (err) => {
            console.error('[Network] Error:', err.message);
            this.emit('error', err);
        });
    }

    send(type, payload = {}) {
        if (!this.connected || !this.ws) {
            console.warn(`[Network] Cannot send message of type ${type}, not connected.`);
            return;
        }

        const message = JSON.stringify({ type, ...payload });
        this.ws.send(message);
    }

    disconnect() {
        if (this.ws) {
            this.ws.close();
        }
    }
}

module.exports = Network;
