const CryptoJS = require('crypto-js');

class Block {
  constructor(index, timestamp, data, previousHash = '') {
    this.index = index;
    this.timestamp = timestamp;
    this.data = data;
    this.previousHash = previousHash;
    this.nonce = 0;
    this.hash = this.calculateHash();
  }
  calculateHash() {
    return CryptoJS.SHA256(
      this.index + this.previousHash + this.timestamp + JSON.stringify(this.data) + this.nonce
    ).toString();
  }
  mineBlock(difficulty = 2) {
    while (this.hash.substring(0, difficulty) !== Array(difficulty + 1).join('0')) {
      this.nonce++;
      this.hash = this.calculateHash();
    }
  }
}

class AgramBlockchain {
  constructor() {
    this.chain = [this.createGenesis()];
    this.difficulty = 2;
  }
  createGenesis() {
    const b = new Block(0, new Date().toISOString(), { msg: 'Agrama Panchayathi Genesis', version: '2.0' }, '0');
    b.hash = b.calculateHash();
    return b;
  }
  getLatest() { return this.chain[this.chain.length - 1]; }
  addBlock(data) {
    const block = new Block(this.chain.length, new Date().toISOString(), data, this.getLatest().hash);
    block.mineBlock(this.difficulty);
    this.chain.push(block);
    return block;
  }
  isValid() {
    for (let i = 1; i < this.chain.length; i++) {
      const cur = this.chain[i], prev = this.chain[i - 1];
      if (cur.hash !== cur.calculateHash()) return false;
      if (cur.previousHash !== prev.hash) return false;
    }
    return true;
  }
  findByKey(key, value) {
    return this.chain.find(b => b.data && b.data[key] === value);
  }
  getChain() { return this.chain; }
  getStats() {
    return { length: this.chain.length, valid: this.isValid(), latestHash: this.getLatest().hash };
  }
}

module.exports = new AgramBlockchain();
