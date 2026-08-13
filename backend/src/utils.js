const neo4j = require('neo4j-driver');

function toNumber(value) {
  if (neo4j.isInt(value)) return value.toNumber();
  return value;
}

module.exports = { toNumber };
