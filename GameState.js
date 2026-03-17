class GameState {
    constructor() {
        this.reset();
    }

    reset() {
        this.me = null;
        this.playerId = null;
        this.players = new Map();
        this.entities = new Map(); // units, buildings, etc.
        this.resources = new Map(); // nodes on the map
        this.mapData = null; // dimensions, obstacles, etc.
        this.time = 0;
        this.money = 0; // or gold, wood, etc.
    }

    update(message) {
        // Here we parse different message types and update the state
        switch (message.type) {
            case 'init':
                console.log(`[GameState] Initializing... Player ID: ${message.playerId}`);
                this.playerId = message.playerId;
                this.mapData = message.map;
                break;
            case 'stateUpdate':
                this.time = message.time || this.time;
                this.money = message.money !== undefined ? message.money : this.money;

                // Update players
                if (message.players) {
                    for (const p of message.players) {
                        this.players.set(p.id, p);
                        if (p.id === this.playerId) {
                            this.me = p;
                        }
                    }
                }

                // Update entities
                if (message.entities) {
                    for (const e of message.entities) {
                        if (e.dead || e.health <= 0) {
                            this.entities.delete(e.id);
                        } else {
                            this.entities.set(e.id, { ...this.entities.get(e.id), ...e });
                        }
                    }
                }

                // Removed entities (if explicitly sent)
                if (message.removedEntities) {
                    for (const id of message.removedEntities) {
                        this.entities.delete(id);
                    }
                }

                // Update resources
                if (message.resources) {
                    for (const r of message.resources) {
                        if (r.depleted) {
                            this.resources.delete(r.id);
                        } else {
                            this.resources.set(r.id, r);
                        }
                    }
                }
                break;
            case 'gameOver':
                console.log(`[GameState] Game Over! Winner: ${message.winner}`);
                break;
            default:
                // Other messages might be chat, errors, etc.
                break;
        }
    }

    // Helper functions for AI
    getMyEntities() {
        const myEnts = [];
        for (const [_, e] of this.entities) {
            if (e.ownerId === this.playerId) {
                myEnts.push(e);
            }
        }
        return myEnts;
    }

    getEnemyEntities() {
        const enemyEnts = [];
        for (const [_, e] of this.entities) {
            if (e.ownerId !== this.playerId && e.ownerId !== null) { // null might be neutral
                enemyEnts.push(e);
            }
        }
        return enemyEnts;
    }

    getClosestResource(x, y) {
        let minDest = Infinity;
        let closest = null;
        for (const [_, r] of this.resources) {
            const dist = Math.hypot(r.x - x, r.y - y);
            if (dist < minDest) {
                minDest = dist;
                closest = r;
            }
        }
        return closest;
    }

    getClosestEnemy(x, y) {
        let minDest = Infinity;
        let closest = null;
        const enemies = this.getEnemyEntities();
        for (const e of enemies) {
            const dist = Math.hypot(e.x - x, e.y - y);
            if (dist < minDest) {
                minDest = dist;
                closest = e;
            }
        }
        return closest;
    }
}

module.exports = GameState;
