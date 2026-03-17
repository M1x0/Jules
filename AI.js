class AI {
    constructor(state, network) {
        this.state = state;
        this.network = network;
        this.lastActionTime = 0;
        this.actionInterval = 100; // ms between actions to not flood the server
    }

    tick(currentTime) {
        if (!this.state.playerId) return; // not initialized yet
        if (currentTime - this.lastActionTime < this.actionInterval) return;
        this.lastActionTime = currentTime;

        // Basic Decision Tree:
        // 1. Train workers if we don't have enough
        // 2. Build defense/expansion if we have money
        // 3. Assign idle units to gather or attack

        const myEntities = this.state.getMyEntities();
        const workers = myEntities.filter(e => e.type === 'worker');
        const soldiers = myEntities.filter(e => e.type === 'soldier');
        const bases = myEntities.filter(e => e.type === 'base');

        if (bases.length === 0) {
            console.log('[AI] We have no bases. We lost or starting phase.');
            return;
        }

        // Example: If we have few workers and money, train a worker
        if (workers.length < 5 && this.state.money >= 50) { // Assuming 50 is worker cost
            console.log('[AI] Training worker...');
            this.network.send('train', { baseId: bases[0].id, unitType: 'worker' });
            return; // Action taken
        }

        // Example: If we have many workers and money, train a soldier
        if (workers.length >= 5 && this.state.money >= 100) { // Assuming 100 is soldier cost
            console.log('[AI] Training soldier...');
            this.network.send('train', { baseId: bases[0].id, unitType: 'soldier' });
            return; // Action taken
        }

        // Command idle workers to gather
        for (const worker of workers) {
            if (!worker.action || worker.action === 'idle') {
                const closestResource = this.state.getClosestResource(worker.x, worker.y);
                if (closestResource) {
                    console.log(`[AI] Commanding worker ${worker.id} to gather resource ${closestResource.id}...`);
                    this.network.send('command', { entityId: worker.id, targetId: closestResource.id, action: 'gather' });
                }
            }
        }

        // Command soldiers to attack closest enemy
        for (const soldier of soldiers) {
            if (!soldier.action || soldier.action === 'idle' || soldier.action === 'patrol') {
                const closestEnemy = this.state.getClosestEnemy(soldier.x, soldier.y);
                if (closestEnemy) {
                    console.log(`[AI] Commanding soldier ${soldier.id} to attack enemy ${closestEnemy.id}...`);
                    this.network.send('command', { entityId: soldier.id, targetId: closestEnemy.id, action: 'attack' });
                } else {
                    // Scout or move to center
                    const mapCenter = { x: this.state.mapData?.width / 2 || 500, y: this.state.mapData?.height / 2 || 500 };
                    console.log(`[AI] Commanding soldier ${soldier.id} to move to center...`);
                    this.network.send('command', { entityId: soldier.id, x: mapCenter.x, y: mapCenter.y, action: 'move' });
                }
            }
        }
    }
}

module.exports = AI;
