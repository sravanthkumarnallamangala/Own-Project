const hre = require("hardhat");

async function main() {

  const GameReward = await hre.ethers.getContractFactory("GameReward");
  const contract = await GameReward.deploy();

  await contract.waitForDeployment();

  console.log("GameReward deployed to:", contract.target);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});