import http from 'http';

const posts = [
  { id: 1, title: 'hello', body: 'world', userId: 1 },
  { id: 2, title: 'second', body: 'post', userId: 1 }
];

const server = http.createServer((req, res) => {
  const { method, url } = req;
  if (method === 'GET' && url === '/posts') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify(posts));
  }
  if (method === 'GET' && url === '/posts/1') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify(posts[0]));
  }
  if (method === 'POST' && url === '/posts') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      const parsed = JSON.parse(body || '{}');
      const created = { id: 101, ...parsed };
      res.writeHead(201, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(created));
    });
    return;
  }
  if (method === 'PUT' && url === '/posts/1') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      const parsed = JSON.parse(body || '{}');
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(parsed));
    });
    return;
  }
  if (method === 'DELETE' && url === '/posts/1') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({}));
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ message: 'Not found' }));
});

server.listen(3000, () => {
  console.log('Mock API listening on http://127.0.0.1:3000');
});
