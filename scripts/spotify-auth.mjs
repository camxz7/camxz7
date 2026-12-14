import http from 'node:http';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';

const id = process.env.SPOTIFY_CLIENT_ID;
const secret = process.env.SPOTIFY_CLIENT_SECRET;
if (!id || !secret) {
  console.error('Set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in your local terminal.');
  process.exit(1);
}
const host = '127.0.0.1', port = 4378;
const redirect = 'http://' + host + ':' + port + '/callback';
const state = randomBytes(24).toString('hex');
const auth = new URL('https://accounts.spotify.com/authorize');
auth.search = new URLSearchParams({response_type:'code',client_id:id,redirect_uri:redirect,state,scope:'user-read-currently-playing user-read-recently-played'});
const output = join(homedir(), '.camxz7-spotify-refresh-token');
let processing = false;
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', redirect);
  if (req.method !== 'GET' || url.origin !== new URL(redirect).origin || url.pathname !== '/callback') {
    res.writeHead(404).end(); return;
  }
  const returned = Buffer.from(url.searchParams.get('state') ?? '');
  if (returned.length !== state.length || !timingSafeEqual(returned,Buffer.from(state))) {
    res.writeHead(400).end('Invalid state.'); return;
  }
  const code = url.searchParams.get('code');
  if (!code || processing) { res.writeHead(400).end('No usable authorization code.'); return; }
  processing = true;
  try {
    const token = await fetch('https://accounts.spotify.com/api/token',{
      method:'POST',redirect:'error',signal:AbortSignal.timeout(15000),
      headers:{authorization:'Basic ' + Buffer.from(id + ':' + secret).toString('base64'),'content-type':'application/x-www-form-urlencoded'},
      body:new URLSearchParams({grant_type:'authorization_code',code,redirect_uri:redirect})
    });
    if (!token.ok) throw new Error('Token exchange failed.');
    const data = await token.json();
    if (typeof data?.refresh_token !== 'string' || !data.refresh_token) throw new Error('No refresh token.');
    await writeFile(output,data.refresh_token+'\n',{mode:0o600,flag:'wx'});
    res.writeHead(200,{'Cache-Control':'no-store','Content-Type':'text/plain; charset=utf-8'}).end('Done. Return to your terminal.');
    console.log('Refresh token saved to ~/.camxz7-spotify-refresh-token (not printed).');
  } catch {
    res.writeHead(500,{'Cache-Control':'no-store','Content-Type':'text/plain; charset=utf-8'}).end('Authorization did not finish. Return to your terminal.');
    console.error('Authorization failed or the token file already exists. No file was overwritten.');
    process.exitCode=1;
  }
  clearTimeout(timer);
  server.close();
});
const timer = setTimeout(() => { server.close(); console.error('Authorization window expired.');process.exitCode=1; }, 180000);
server.on('error',()=>{ clearTimeout(timer); console.error('Cannot listen on 127.0.0.1:4378.');process.exitCode=1; });
server.listen(port,host,()=>console.log('Open in your browser:\n'+auth.href));
