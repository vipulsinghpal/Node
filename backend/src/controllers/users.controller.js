const store = require('../store/inMemoryStore');
function getUsers(req, res) {
  res.json({ success: true, data: store.getAllUsers() });
}
module.exports = { getUsers };
