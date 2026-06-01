function sendPlain(res, statusCode, message) {
  if (typeof res.status === 'function') {
    return res.status(statusCode).send(message);
  }

  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  return res.end(message);
}

function getQueryUrl(req) {
  const value = req.query?.url;
  if (Array.isArray(value)) return value[0];
  return value;
}

async function imageProxyHandler(req, res) {
  const input = getQueryUrl(req);

  if (!input) {
    return sendPlain(res, 400, 'Missing image url');
  }

  let imageUrl = input;

  try {
    imageUrl = decodeURIComponent(input);
  } catch {
    imageUrl = input;
  }

  if (!/^https?:\/\//i.test(imageUrl)) {
    return sendPlain(res, 400, 'Invalid image url');
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);

  try {
    const response = await fetch(imageUrl, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122 Safari/537.36',
        Accept: 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
        Referer: 'https://item.taobao.com/'
      }
    });

    clearTimeout(timeout);

    if (!response.ok) {
      return sendPlain(res, response.status, `Image fetch failed: ${response.status}`);
    }

    const contentType = response.headers.get('content-type') || 'image/jpeg';
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=86400');
    res.setHeader('Access-Control-Allow-Origin', '*');

    return res.end(buffer);
  } catch (error) {
    clearTimeout(timeout);
    return sendPlain(res, 504, `Image timeout: ${error.message}`);
  }
}

module.exports = { imageProxyHandler };
