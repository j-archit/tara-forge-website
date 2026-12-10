import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { startPreview } from '../tools/preview.mjs';
test('static preview serves exports, redirects directories and refuses writes and escaped assets', async () => {
  const root = await mkdtemp(join(tmpdir(), 'tf-preview-'));
  let server;
  try {
    await mkdir(join(root, 'gallery'));
    await writeFile(join(root, 'gallery/index.html'), '<h1>Gallery</h1>');
    await symlink('/etc/hosts', join(root, 'outside.txt'));
    server = await startPreview({root, port:0});
    const origin = `http://127.0.0.1:${server.address().port}`;
    const page = await fetch(origin + '/gallery/');
    assert.equal(await page.text(), '<h1>Gallery</h1>');
    assert.match(page.headers.get('content-type'), /text\/html/);
    assert.equal((await fetch(origin + '/gallery', {redirect:'manual'})).status, 308);
    assert.equal((await fetch(origin + '/gallery/', {method:'POST'})).status, 405);
    assert.equal((await fetch(origin + '/outside.txt')).status, 403);
    assert.equal((await fetch(origin + '/missing')).status, 404);
    await assert.rejects(startPreview({root:join(root,'absent')}), /Build the site first/);
  } finally { if(server) { server.closeAllConnections(); await new Promise(resolve=>server.close(resolve)); } await rm(root,{recursive:true,force:true}); }
});
test('preview supports HEAD and rejects encoded traversal and malformed URLs', async()=>{
  const root=await mkdtemp(join(tmpdir(),'tf-preview-'));
  let server;
  try{
    await writeFile(join(root,'index.html'),'hello');
    server=await startPreview({root,port:0});
    const origin=`http://127.0.0.1:${server.address().port}`;
    const head=await fetch(origin+'/',{method:'HEAD'});
    assert.equal(head.status,200);
    assert.equal(await head.text(),'');
    assert.equal(head.headers.get('content-length'),'5');
    assert.equal((await fetch(origin+'/%2e%2e%2fsecret')).status,403);
    assert.equal((await fetch(origin+'/%ZZ')).status,404);
  }finally{if(server){server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}await rm(root,{recursive:true,force:true});}
});
