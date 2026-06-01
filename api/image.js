const { imageProxyHandler } = require('../src/imageProxy');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).send('Method not allowed. Use GET.');
  }

  return imageProxyHandler(req, res);
};
