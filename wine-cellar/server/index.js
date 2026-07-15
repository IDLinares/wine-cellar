import 'dotenv/config';
import https from 'node:https';
import express from 'express';
import cors from 'cors';

const PORT = process.env.SERVER_PORT || 3001;
const API_KEY = process.env.APP_API_KEY;
const API_BASE_URL = 'https://api.grapeminds.eu/public/v1';

if (!API_KEY) {
	throw new Error('APP_API_KEY is not set in .env');
}

const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));

// Uses Node's https module instead of fetch(undici) — the upstream API's
// edge/WAF fingerprints undici's client differently and silently drops
// joined fields (e.g. region) from the response when it's used.
app.use((req, res) => {
	const upstreamUrl = new URL(`${API_BASE_URL}${req.url}`);

	const upstreamReq = https.request(
		upstreamUrl,
		{
			method: req.method,
			headers: {
				Authorization: `Bearer ${API_KEY}`,
				'Content-Type': 'application/json',
				'Accept-Language': req.headers['accept-language'] || 'en',
			},
		},
		(upstreamRes) => {
			let body = '';
			upstreamRes.on('data', (chunk) => (body += chunk));
			upstreamRes.on('end', () => {
				res.status(upstreamRes.statusCode ?? 502);
				try {
					res.json(JSON.parse(body));
				} catch {
					res.send(body);
				}
			});
		},
	);

	upstreamReq.on('error', (error) => {
		console.error('Proxy request failed:', error);
		res.status(502).json({ message: 'Failed to reach wine API' });
	});

	upstreamReq.end();
});

app.listen(PORT, () => {
	console.log(`Wine API proxy server running on http://localhost:${PORT}`);
});
