import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const exec = promisify(execFile);
const root = new URL('../', import.meta.url);
const SPOTIFY_TOKEN = 'https://accounts.spotify.com/api/token';
const SPOTIFY_API = 'https://api.spotify.com/v1/me/player/';
const stamp = () => new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC';
export function clean(value, width = 52) {
  return [...String(value ?? '').replace(/[\p{Cc}\p{Cs}\u202a-\u202e\u2066-\u2069]/gu,' ').replace(/\s+/gu,' ').trim()].slice(0, width).join('');
}
export const xml = (value) => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'})[c]);
const md = (value) => String(value).replace(/[\\`*_{}\[\]()#+!|~<>]/g, '\\$&').replace(/&(?=[A-Za-z#])/g, '&amp;');

export function track(data) {
  const title = clean(data?.name);
  const artist = clean(Array.isArray(data?.artists) ? data.artists.map(a => a?.name).join(', ') : '');
  const link = data?.external_urls?.spotify;
  if (data?.type !== 'track' || data.is_local || !title || !artist ||
      typeof link !== 'string' || !/^https:\/\/open\.spotify\.com\/track\/[a-zA-Z0-9]{22}$/.test(link)) return null;
  return { title, artist, link };
}

async function request(fetcher, url, opts) {
  try {
    return await fetcher(url, { ...opts, redirect:'error', signal:AbortSignal.timeout(12000) });
  } catch {
    throw new Error('The Spotify request failed or timed out.');
  }
}

export async function spotify(env, fetcher = fetch) {
  for (const key of ['SPOTIFY_CLIENT_ID','SPOTIFY_CLIENT_SECRET','SPOTIFY_REFRESH_TOKEN']) {
    if (!env[key]) throw new Error('Missing a Spotify repository secret.');
  }
  const authorization = 'Basic ' + Buffer.from(env.SPOTIFY_CLIENT_ID + ':' + env.SPOTIFY_CLIENT_SECRET).toString('base64');
  const r = await request(fetcher, SPOTIFY_TOKEN, {
    method:'POST', headers:{ authorization, 'content-type':'application/x-www-form-urlencoded' },
    body:new URLSearchParams({grant_type:'refresh_token',refresh_token:env.SPOTIFY_REFRESH_TOKEN})
  });
  if (!r.ok) throw new Error('Spotify rejected the token refresh (HTTP ' + r.status + ').');
  const tok = await r.json();
  if (typeof tok?.access_token !== 'string' || !tok.access_token) throw new Error('Spotify did not return an access token.');
  if (tok.refresh_token && tok.refresh_token !== env.SPOTIFY_REFRESH_TOKEN) {
    throw new Error('Spotify rotated the refresh token; repeat local authorization to update the repository secret.');
  }
  const headers = { authorization:'Bearer ' + tok.access_token };
  const current = await request(fetcher, SPOTIFY_API + 'currently-playing', { headers });
  if (current.status !== 204) {
    if (!current.ok) throw new Error('Spotify playback check failed (HTTP ' + current.status + ').');
    const state = await current.json();
    if (state?.is_playing === true) {
      const item = track(state.item);
      return item ? { ...item, status:'PLAYING AT LAST UPDATE' } : null;
    }
  }
  const recent = await request(fetcher, SPOTIFY_API + 'recently-played?limit=1', { headers });
  if (!recent.ok) throw new Error('Spotify history check failed (HTTP ' + recent.status + ').');
  const item = track((await recent.json())?.items?.[0]?.track);
  return item ? { ...item, status:'LAST PLAYED' } : null;
}

export function patchSection(source, name, body) {
  if (!['SPOTIFY','MORNYE'].includes(name)) throw new Error('Unknown section.');
  const start = '<!-- ' + name + ':START -->';
  const end = '<!-- ' + name + ':END -->';
  const a = source.indexOf(start), b = source.indexOf(end);
  if (a < 0 || b <= a || source.lastIndexOf(start) !== a || source.lastIndexOf(end) !== b) {
    throw new Error('The README section markers must appear exactly once and in order.');
  }
  return source.slice(0, a + start.length) + '\n' + body + '\n' + source.slice(b);
}

export function card(source, info, at) {
  const title = xml(info?.title ?? 'No shared track');
  const artist = xml(info?.artist ?? 'Manual selection remains available.');
  const status = xml(info?.status ?? 'UNAVAILABLE');
  return '<svg xmlns="http://www.w3.org/2000/svg" width="660" height="150" viewBox="0 0 660 150" role="img" aria-labelledby="title"><title id="title">' +
    xml(source) + ': ' + title + '</title><rect x="1" y="1" width="658" height="148" rx="10" fill="#09090B" stroke="#454650" stroke-width="2"/>' +
    '<g font-family="ui-monospace,Consolas,monospace"><text x="23" y="34" fill="#FF5571" font-size="15">' + xml(source) + ' / ' + status + '</text>' +
    '<text x="23" y="74" fill="#FAFAFA" font-size="20">' + title + '</text><text x="23" y="105" fill="#D4D4D9" font-size="16">' + artist +
    '</text><text x="23" y="132" fill="#A9A9B4" font-size="12">' + xml(at) + '</text></g></svg>\n';
}

export function spotifyBlock(info, at) {
  if (!info) return '> **Spotify · No track to share**  \n> See my manually selected track above.';
  return '[![Spotify snapshot](assets/spotify.svg)](' + info.link + ')\n\n' +
    '**' + md(info.title) + '** · ' + md(info.artist) + ' · [Listen on Spotify](' + info.link + ')  \n' +
    '_' + info.status + ' · Updated ' + at + ' · Snapshot, not a live feed._';
}

async function mornye(player) {
  if (!/^mornye(?:[.][\w.-]+)?$/iu.test(player ?? '')) throw new Error('Pass the exact Mornye player name from playerctl --list-all.');
  const meta = async (key) => clean((await exec('playerctl', ['--player=' + player, 'metadata', key], {timeout:4000,maxBuffer:4096})).stdout);
  const title = await meta('xesam:title');
  const artist = await meta('xesam:artist');
  if (!title || !artist) throw new Error('Mornye did not return both artist and title.');
  return { title, artist, status:'OWNER SELECTED SNAPSHOT' };
}

async function main([mode, player, exact]) {
  if (mode !== 'spotify' && mode !== 'mornye') throw new Error('Use npm-free Node CLI mode: spotify or mornye.');
  // A Spotify update requires explicit opt-in; a local Mornye update requires --apply.
  if (mode === 'spotify' && process.env.SPOTIFY_PROFILE_PUBLISH !== 'true') throw new Error('Spotify sharing is disabled.');
  if (mode === 'mornye' && exact !== '--apply') throw new Error('Review the track, then rerun with --apply to modify local files.');
  const label = mode === 'spotify' ? 'Spotify' : 'Mornye';
  const info = mode === 'spotify' ? await spotify(process.env) : await mornye(player);
  const at = stamp();
  const block = mode === 'spotify' ? spotifyBlock(info, at) :
    '![Mornye snapshot](assets/mornye.svg)\n\n**' + md(info.title) + '** · ' + md(info.artist) + '  \n_Manually updated ' + at + '._';
  const path = new URL('README.md', root);
  const source = await readFile(path,'utf8');
  const changed = patchSection(source, label.toUpperCase(), block);
  await mkdir(new URL('assets/',root), {recursive:true});
  await writeFile(new URL('assets/' + mode + '.svg',root),card(label,info,at));
  await writeFile(path,changed);
  console.log(label + ' snapshot updated.');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch(error => {
    // No raw provider payloads, tokens, stack traces or subprocess output.
    console.error(error instanceof SyntaxError ? 'Could not parse the provider response.' :
      (/^(Missing|Spotify|The Spotify|Pass the exact|Mornye did|Use |Review |Unknown |The README)/.test(error?.message) ? error.message : 'Could not update the requested snapshot.'));
    process.exitCode = 1;
  });
}
