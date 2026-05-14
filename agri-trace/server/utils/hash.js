const CryptoJS = require('crypto-js');

module.exports.computeHash = (prevHash, data) => {
  const blockString = prevHash + JSON.stringify(data) + new Date().getTime();
  return CryptoJS.SHA256(blockString).toString();
};
