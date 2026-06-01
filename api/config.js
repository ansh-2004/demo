module.exports = function handler(req, res) {
  return res.status(200).json({
    success: true,
    demoName: 'Female Fashion Showcase',
    defaultSearch: 'women dresses',
    defaultPlatform: 'taobao',
    pageSize: 24,
    platforms: [
      { label: 'Taobao', value: 'taobao' },
      { label: '1688', value: '1688' },
      { label: 'Tmall', value: 'tmall' }
    ],
    categories: [
      { label: 'Dresses', q: 'women dresses' },
      { label: 'Tops', q: 'women tops' },
      { label: 'Shoes', q: 'women shoes' },
      { label: 'Bags', q: 'women bags' },
      { label: 'Outerwear', q: 'outerwear' },
      { label: 'Accessories', q: 'accessories' }
    ]
  });
};
