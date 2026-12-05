import { ethers } from "ethers";

const contractAddress = "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0";

const abi = [
  "function rewardPlayer(address player, uint amount) public",
  "function balances(address) public view returns (uint)"
];

export async function connectWallet() {
  if (!window.ethereum) {
    alert("Install MetaMask");
    return null;
  }

  const provider = new ethers.BrowserProvider(window.ethereum);
  await provider.send("eth_requestAccounts", []);

  const signer = await provider.getSigner();
  const contract = new ethers.Contract(contractAddress, abi, signer);

  return contract;
}

import { connectWallet } from "./blockchain";

async function rewardWinner(playerAddress, score) {
  const contract = await connectWallet();

  if (!contract) return;

  const tx = await contract.rewardPlayer(playerAddress, score);
  await tx.wait();

  console.log("Reward sent!");
}