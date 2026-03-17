const Network = require('./Network');
const GameState = require('./GameState');
const AI = require('./AI');

class Bot {
    constructor(serverUrl) {
        this.serverUrl = serverUrl;
        this.network = new Network(this.serverUrl);
        this.state = new GameState();
        this.ai = new AI(this.state, this.network);

        this.setupEvents();
    }

    setupEvents() {
        this.network.on('connected', () => {
            console.log('[Bot] Connected to server.');
            // Send join request, possibly with a token or username
            this.network.send('join', { username: 'AIBot_v1' });
        });

        this.network.on('message', (message) => {
            // Update state with incoming data
            this.state.update(message);

            // Let AI make decisions after state update
            this.ai.tick(Date.now());
        });

        this.network.on('disconnected', () => {
            console.log('[Bot] Disconnected from server. Reconnecting in 5s...');
            setTimeout(() => this.start(), 5000); // Retry logic
        });

        this.network.on('error', (err) => {
            console.error('[Bot] Network Error:', err);
        });
    }

    start() {
        console.log('[Bot] Starting...');
        this.network.connect();
    }

    stop() {
        console.log('[Bot] Stopping...');
        this.network.disconnect();
    }
}

// Entry point
const serverUrl = process.env.SERVER_URL || 'ws://localhost:3000/game';
const bot = new Bot(serverUrl);
bot.start();

// Handle graceful shutdown
process.on('SIGINT', () => {
    bot.stop();
    process.exit(0);
});
