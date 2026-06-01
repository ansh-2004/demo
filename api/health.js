module.exports = function handler(req, res) {
  return res.status(200).json({
    success: true,
    message: 'Elim Fashion Showcase API is running on Vercel',
    hasElimApiKey: Boolean(process.env.ELIM_API_KEY)
  });
};
