const { expect } = require("chai");

describe("GameReward", function () {

  it("Should update score", async function () {

    const GameReward = await ethers.getContractFactory("GameReward");
    const contract = await GameReward.deploy();

    await contract.updateScore(100);

    const player = await contract.players(
        (await ethers.getSigners())[0].address
    );

    expect(player.score).to.equal(100);
  });

});