import test from 'node:test';
import assert from 'node:assert/strict';
import { clean, xml, track, patchSection, card, spotifyBlock, spotify } from './profile-cards.mjs';
const link = 'https://open.spotify.com/track/0123456789ABCDEFGHIJKL';
const song = {name:'Bogotá & Sol',artists:[{name:'Sol'}],type:'track',external_urls:{spotify:link}};
const env = {SPOTIFY_CLIENT_ID:'id',SPOTIFY_CLIENT_SECRET:'secret',SPOTIFY_REFRESH_TOKEN:'refresh'};
const json = (value,status=200)=>new Response(JSON.stringify(value),{status});
function sim(responses) {
  return async (url,options) => {
    assert.match(url,/^https:\/\/(accounts|api)\.spotify\.com\//);
    assert.equal(options.redirect,'error');
    assert.ok(responses.length, 'Unexpected request');
    return responses.shift();
  };
}
test('metadata keeps accents and rejects lookalike URLs',()=>{
  assert.deepEqual(track(song),{title:'Bogotá & Sol',artist:'Sol',link});
  assert.equal(track({...song,external_urls:{spotify:link.replace('spotify.com','spotify.com.invalid')}}),null);
});
test('local songs, episodes and missing artists are not published',()=>{
  assert.equal(track({...song,is_local:true}),null);
  assert.equal(track({...song,type:'episode'}),null);
  assert.equal(track({...song,artists:[]}),null);
});
test('strips control characters and bounds output',()=>{
  assert.equal(clean('uno\u202Edos\n tres '),'uno dos tres');
  assert.equal([...clean('é'.repeat(99))].length,52);
});
test('XML and Markdown escape user-controlled text',()=>{
  assert.equal(xml('<test & "x">'),'&lt;test &amp; &quot;x&quot;&gt;');
  assert.ok(card('Source',{title:'<script>',artist:'A',status:'B'},'now').includes('&lt;script&gt;'));
  assert.ok(spotifyBlock({title:'<tag>',artist:'[a](b)',status:'LAST PLAYED',link},'now').includes('\\<tag\\>'));
});
test('switches only the selected section',()=>{
  const old = 'head\n<!-- SPOTIFY:START -->\nold\n<!-- SPOTIFY:END -->\nfoot';
  assert.equal(patchSection(old,'SPOTIFY','new'),old.replace('old','new'));
  assert.throws(()=>patchSection(old+old,'SPOTIFY','new'),/markers/);
});
test('active track avoids unnecessary history requests',async()=>{
  const rows=[json({access_token:'t'}),json({is_playing:true,item:song})];
  const result=await spotify(env,sim(rows));
  assert.equal(result.status,'PLAYING AT LAST UPDATE');
  assert.equal(rows.length,0);
});
test('204 falls back to one historical track',async()=>{
  const result=await spotify(env,sim([json({access_token:'t'}),new Response(null,{status:204}),json({items:[{track:song}]})]));
  assert.equal(result.status,'LAST PLAYED');
});
test('rejects missing secrets without contacting Spotify',async()=>{
  await assert.rejects(spotify({}, () => assert.fail()),/Missing/);
});
test('no disclosure when token endpoint responds with a private error',async()=>{
  await assert.rejects(spotify(env,sim([json({error:'secret'},403)])),e=>/403/.test(e.message)&&!e.message.includes('secret'));
});
test('a rotated refresh token never appears in the error',async()=>{
  await assert.rejects(spotify(env,sim([json({access_token:'t',refresh_token:'new-token'})])),e=>/rotated/.test(e.message)&&!e.message.includes('new-token'));
});
test('empty history results in a manual fallback',async()=>{
  const result=await spotify(env,sim([json({access_token:'t'}),new Response(null,{status:204}),json({items:[]})]));
  assert.equal(result,null);
  assert.match(spotifyBlock(result,'now'),/manually selected/i);
});
