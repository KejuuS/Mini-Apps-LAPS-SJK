const path = require('node:path');
const { createApp } = require('./app');
const { createStore } = require('./store');

const port = process.env.PORT || 3000;
const store = createStore(path.join(__dirname, '..', 'data', 'db.json'));

createApp(store).listen(port, () => {
  console.log(`Aplikasi berjalan di http://localhost:${port}`);
});
