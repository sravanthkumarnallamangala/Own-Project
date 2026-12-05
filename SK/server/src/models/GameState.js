class GameState {
  constructor() {
    this.players = {};
  }

  createPlayer(id) {
    this.players[id] = {
      id,
      x: 0,
      y: 0,
      z: 0,
      rotation: 0,
      health: 100,
      action: "IDLE"
    };
  }

  removePlayer(id) {
    delete this.players[id];
  }

  updatePlayer(id, gesture) {
    if (!this.players[id]) {
      this.createPlayer(id);
    }

    const player = this.players[id];

    switch (gesture) {
      case "MOVE_FORWARD":
        player.z -= 0.5;
        player.action = "FLY";
        break;

      case "ROTATE_L":
        player.rotation -= 0.1;
        player.action = "TURN_LEFT";
        break;

      case "ROTATE_R":
        player.rotation += 0.1;
        player.action = "TURN_RIGHT";
        break;

      case "ATTACK":
        player.action = "ATTACK";
        break;

      case "SPECIAL_FIRE":
        player.action = "FIRE";
        break;

      default:
        player.action = "IDLE";
    }
  }

  getState() {
    return this.players;
  }
}

module.exports = GameState;