const { productsHandler } = require('../src/elimClient');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({
      success: false,
      message: 'Method not allowed. Use GET.'
    });
  }

  return productsHandler(req, res);
};
