pragma solidity ^0.8.0;

contract ComplaintLog {
    struct Data {
        string id;
        string hash;
    }

    Data[] public logs;

    function store(string memory _id, string memory _hash) public {
        logs.push(Data(_id,_hash));
    }
}