import {mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs';

// Each page can be uploaded directly through the IONOS Webspace Explorer.
mkdirSync('dist/ionos', {recursive:true});
const read = path => readFileSync('dist/'+path,'utf8');
for (const page of readdirSync('dist').filter(path => path.endsWith('.html'))) {
  const html = read(page)
    .replace(/<script [^>]*src="\.\/(assets\/[^"]+)"[^>]*><\/script>/g, (_,path) =>
      '<script type="module">'+read(path)+'</script>')
    .replace(/<link rel="stylesheet" [^>]*href="\.\/(assets\/[^"]+)"[^>]*>/g, (_,path) =>
      '<style>'+read(path)+'</style>')
    .replace(/src="\.\/(assets\/[^"]+\.jpg)"/g, (_,path) =>
      'src="data:image/jpeg;base64,'+readFileSync('dist/'+path).toString('base64')+'"');
  if (html.includes('./assets/') || !html.includes('<style>') || !html.includes('data:image/jpeg')) {
    throw Error('Check asset paths in '+page);
  }
  writeFileSync('dist/ionos/'+page,html);
}
