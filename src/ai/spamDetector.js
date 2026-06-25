const Filter = require('bad-words')

const filter = new Filter()

const detectSpam = (text) => {
  return filter.isProfane(text)
}

module.exports = detectSpam