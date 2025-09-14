const handler = require('../dist/src/main').default;

module.exports = async (req, res) => {
	console.log('Vercel NestJS handler called:', req.method, req.url);
	if (!req.url.startsWith('/')) req.url = '/' + req.url;
	await handler(req, res);
};
