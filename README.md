# OpenFront.io AI Bot

This project is an autonomous AI bot for the OpenFront.io RTS game. The bot uses WebSockets to communicate with the game server, tracking the state of entities (workers, soldiers, bases, resources) and using heuristics to decide its next moves (expanding, gathering, attacking).

## Project Structure

- `Network.js`: Manages the WebSocket connection to the game server.
- `GameState.js`: Parses incoming server messages and maintains an up-to-date view of the game world.
- `AI.js`: Implements the decision-making logic using a basic heuristic tree.
- `index.js`: The main entry point that ties the Network, State, and AI together.

## Requirements

- Node.js (v14 or higher)
- NPM

## Installation

1. Clone the repository or navigate to this directory.
2. Install the necessary dependencies:

   ```bash
   npm install
   ```

## Running the Bot

By default, the bot connects to `ws://localhost:3000/game`. You can override the server URL using the `SERVER_URL` environment variable:

```bash
SERVER_URL="ws://game.openfront.io/socket" node index.js
```

## How It Works

1. **Connection**: The bot connects to the game server using a WebSocket.
2. **Initialization**: The server sends the initial state (map details, player ID, starting units).
3. **State Updates**: As the game progresses, the server sends `stateUpdate` messages with the delta of entities and resources.
4. **Decision Cycle**: After each state update, the `AI.js` module runs a tick to evaluate its current resources and units:
   - If workers are scarce and money is sufficient, it trains a new worker.
   - If workers are plentiful and money is sufficient, it trains soldiers.
   - It assigns idle workers to gather the nearest resource.
   - It assigns idle soldiers to attack the nearest enemy or scout the map center.
5. **Reconnection**: If the connection drops, the bot will attempt to reconnect every 5 seconds.

## Improvements

To make the bot more robust or "outperform top human players," consider implementing the following:

1. **Pathfinding**: Integrate A* or Dijkstra's algorithm for better unit navigation around obstacles.
2. **Advanced Strategies**: Move beyond basic heuristics to behavior trees or reinforcement learning (e.g., Q-Learning).
3. **Multi-Agent Coordination**: Make units move in formations or focus-fire high-value targets.
4. **Economy Management**: Balance gathering wood vs. gold dynamically based on upcoming build costs.
5. **Map Awareness**: Keep track of "fog of war" and remember where enemy bases were last seen.
