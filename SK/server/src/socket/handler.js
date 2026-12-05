module.exports = (io, gameState) => {

  io.on("connection", (socket) => {

    console.log("🔥 Client Connected:", socket.id);

    // Create player when connected
    gameState.createPlayer(socket.id);

    // Send initial state
    socket.emit("state", gameState.getState());

    // Receive gesture from frontend (optional)
    socket.on("gesture", (data) => {
      gameState.updatePlayer(socket.id, data.gesture);

      io.emit("state", gameState.getState());
    });

    socket.on("disconnect", () => {
      console.log("❌ Client Disconnected:", socket.id);

      gameState.removePlayer(socket.id);

      io.emit("state", gameState.getState());
    });

  });

};