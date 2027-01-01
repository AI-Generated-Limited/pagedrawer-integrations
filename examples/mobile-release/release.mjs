// Node 22+. Default demonstration is offline. Explicit live mode requires a human at a terminal.
import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline/promises';
import { pathToFileURL } from 'node:url';
import { strict as assert } from 'node:assert';

function check(ok, message) {
  if (!ok) throw new Error(message);
}
const doc = (title, content) => ({title, content});
export async function publish({brand, slug, source, intent, token, request, approve, origin}) {
  check(/^https:\/\/pagedrawer\.(com|test)$/.test(origin), 'Unexpected API origin');
  check(/^[a-z0-9][a-z0-9_-]{0,47}$/.test(brand) && brand !== 'putcue', 'Use your own workspace');
  check(['privacy','support'].includes(slug) && ['create','edit'].includes(intent), 'Check slug and intent');
  check(token && source.title.trim() && source.content.trim(), 'Missing credential or document');
  const path = '/api/workspaces/' + brand + '/pages/' + slug;
  const api = (route, init = {}) => request(origin + route, {
    ...init, redirect:'error', signal:AbortSignal.timeout(15000),
    headers:{...init.headers, Authorization:'Bearer ' + token}
  });
  const read = async route => {
    const r = await api(route);
    check(r.status === 200, 'Authenticated read returned HTTP ' + r.status);
    return r.json();
  };
  const access = await read('/api/credential');
  const workspace = access.workspaces.find(w => w.brand === brand);
  check(access.active && (!access.expires_at || access.expires_at > Date.now()/1000) &&
    ['pages:read','pages:write'].every(s => access.scopes.includes(s)) && workspace, 'Check access and expiry with the owner');
  const price = await request(origin + '/api/pricing', {redirect:'error', signal:AbortSignal.timeout(15000)});
  check(price.status === 200 && (await price.json()).workspace_hosts, 'Workspace hosting unavailable');
  const host = workspace.workspace_origin;
  check(/^https:\/\/[a-z0-9-]+\.pagedrawer\.(com|test)$/.test(host) &&
    host.endsWith('.' + new URL(origin).hostname), 'Unexpected workspace hostname');
  const url = host + '/' + slug;
  const existing = await api(path);
  const headers = {'Content-Type':'application/json'};
  let before = null;
  if (intent === 'create') {
    check(existing.status === 404, 'Expected an unused address. Inspect the target before doing anything else.');
    headers['If-None-Match'] = '*';
  } else {
    check(existing.status === 200, 'Cannot review current source');
    const current = await existing.json();
    check(current.brand === brand && current.page.slug === slug, 'Wrong source');
    before = doc(current.page.title, current.page.content);
    const tag = existing.headers.get('ETag');
    check(/^"pd-[a-f0-9]{32}"$/.test(tag || ''), 'Missing or unrecognized source revision');
    headers['If-Match'] = tag;
    check(before.title !== source.title || before.content !== source.content, 'Already identical. Verify the existing page.');
  }
  const body = JSON.stringify(doc(source.title,source.content));
  check(await approve({intent,brand,url,before,after:JSON.parse(body)}), 'Stopped before writing');
  const result = await api(path,{method:'PUT',headers,body});
  check(result.status !== 412, 'Conflict. Read the source again and get fresh approval.');
  check(result.status === 200, 'Write returned HTTP ' + result.status + '. Check actual state before retrying.');
  const saved = await result.json();
  check((saved.preferred_url || saved.url) === url && saved.slug === slug, 'Check the returned address manually');
  check(!saved.review_flags?.length,'Review flags returned. Inspect the saved document.');
  const actual = await read(path);
  const expected = JSON.parse(body);
  check(actual.brand === brand && actual.page.slug === slug &&
    actual.page.title === expected.title && actual.page.content === expected.content, 'Source verification failed');
  // Never send API credentials to the public host.
  const page = await request(url,{redirect:'error',credentials:'omit',signal:AbortSignal.timeout(15000)});
  check(page.status === 200 && page.headers.get('content-type')?.includes('text/html'), 'Check public availability');
  const html = await page.text();
  const escaped = expected.title.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  check(html.includes(escaped), 'Check the published title in a signed-out browser');
  return {url,html};
}

// A small HTTP contract fixture, not a hosted service or a timing benchmark.
export async function demonstrate() {
  const pages = new Map(), host = 'https://orbit.pagedrawer.test';
  let revision = 0, writes = 0;
  async function mock(url, init) {
    const u = new URL(url), slug = u.pathname.split('/').pop();
    if (u.origin === host) {
      assert(!init.headers?.Authorization);
      const {title,content} = pages.get(slug).source;
      return new Response('<h1>'+title+'</h1><p>'+content+'</p>', {headers:{'Content-Type':'text/html'}});
    }
    assert.equal(u.origin,'https://pagedrawer.test');
    if (slug === 'pricing') return Response.json({workspace_hosts:true});
    assert.equal(init.headers.Authorization,'Bearer offline');
    if (slug === 'credential') return Response.json({active:true, scopes:['pages:read','pages:write'],
      workspaces:[{brand:'orbit',workspace_origin:host}]});
    assert.equal(u.pathname,'/api/workspaces/orbit/pages/'+slug);
    const old = pages.get(slug);
    if (init.method === 'PUT') {
      if (old ? init.headers['If-Match'] !== old.tag : init.headers['If-None-Match'] !== '*')
        return new Response(null,{status:412});
      const tag = '"pd-'+String(++revision).padStart(32,'0')+'"';
      pages.set(slug,{source:JSON.parse(init.body),tag});
      writes++;
      return Response.json({slug,preferred_url:host+'/'+slug});
    }
    return old ? Response.json({brand:'orbit',page:{slug,...old.source}}, {headers:{ETag:old.tag}})
               : new Response(null,{status:404});
  }
  const run = (slug,intent,body,approve=async()=>true) => publish({brand:'orbit',slug,intent,
    token:'offline',origin:'https://pagedrawer.test',source:doc('Orbit '+slug,body),request:mock,approve});
  const a = await run('privacy','create','Sample only. Policy revision 1.');
  const b = await run('support','create','Sample only. Contact help@example.test.');
  assert(b.html.includes('help@example.test'));
  await assert.rejects(run('privacy','create','Duplicate'),/unused address/);
  await assert.rejects(run('privacy','edit','Unapproved',async()=>false),/Stopped/);
  await assert.rejects(run('privacy','edit','Stale',async()=>{
    pages.get('privacy').tag = '"pd-'+'f'.repeat(32)+'"';
    return true;
  }),/Conflict/);
  assert.equal(writes,2);
  const edit = await run('privacy','edit','Sample only. Policy revision 2.');
  assert.equal(a.url,edit.url);
  assert(a.html.includes('revision 1') && edit.html.includes('revision 2'));
  console.log('Offline checks passed. Two pages, one reviewed edit, three safe stops. No network.');
}
async function main(args) {
  if (!args.length) return demonstrate();
  const [mode,intent,brand,slug,file] = args;
  check(mode === '--live' && args.length === 5 && process.stdin.isTTY && process.stdout.isTTY,
    'Live mode requires an interactive terminal. See README.md.');
  const md = readFileSync(file,'utf8').trim().replaceAll('\r\n','\n');
  const match = /^# ([^\n]+)\n\n([\s\S]+)$/.exec(md);
  check(match,'Use a heading, blank line and Markdown body');
  const approve = async review => {
    console.log(JSON.stringify(review,null,2));
    const prompt = createInterface({input:process.stdin,output:process.stdout});
    const phrase = 'PUBLISH '+review.url;
    try { return await prompt.question('Owner approved this exact public change? Type '+phrase+' to proceed: ') === phrase; }
    finally { prompt.close(); }
  };
  const result = await publish({origin:'https://pagedrawer.com',brand,slug,intent,source:doc(match[1],match[2]),
    token:process.env.PAGEDRAWER_TOKEN,request:globalThis.fetch,approve});
  console.log('Source and public response checked. Inspect the full rendered copy signed out:',result.url);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main(process.argv.slice(2)).catch(e=>{ console.error(e.message,'Do not retry an uncertain write without inspecting the current state.');process.exitCode=1; });
