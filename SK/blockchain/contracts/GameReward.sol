// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract GameReward {

    struct Player {
        uint score;
        uint coins;
    }

    mapping(address => Player) public players;

    event ScoreUpdated(address player, uint score);
    event CoinsRewarded(address player, uint coins);

    function updateScore(uint _score) public {
        players[msg.sender].score = _score;
        emit ScoreUpdated(msg.sender, _score);
    }

    function rewardCoins(uint _coins) public {
        players[msg.sender].coins += _coins;
        emit CoinsRewarded(msg.sender, _coins);
    }

    function getPlayer(address _player) public view returns (uint, uint) {
        return (
            players[_player].score,
            players[_player].coins
        );
    }
}