const https = require('https');
const cases = [
  {firstName:'', lastName:'Doe', email:'test@test.com', password:'Pass1!'},
  {firstName:'Jane', lastName:'', email:'test2@test.com', password:'Pass1!'},
  {firstName:'Jane', lastName:'Doe', email:'', password:'Pass1!'},
  {firstName:'Jane', lastName:'Doe', email:'test3@test.com', password:''}
];
const url = new URL('https://thinking-tester-contact-list.herokuapp.com/users');
const makeReq = (data) => new Promise((resolve) => {
  const options = { hostname: url.hostname, path: url.pathname, method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) } };
  const req = https.request(options, (res) => {
    let body = '';
    res.on('data', (chunk) => body += chunk);
    res.on('end', () => resolve({ status: res.statusCode, body }));
  });
  req.on('error', (err) => resolve({ error: err.message }));
  req.write(data);
  req.end();
});
(async () => {
  for (const c of cases) {
    const data = JSON.stringify(c);
    const res = await makeReq(data);
    console.log('CASE', c, 'RESULT', res);
  }
})();
