// Packs src/ into single.update.check.plg. Usage: node build.js [version]
const fs = require('fs'), path = require('path');
const name = 'single.update.check', version = process.argv[2] || '2026.12.22';
const repo = 'saoneill01-a11y/unraid-single-update-check';
const files = ['single.update.check.page', 'README.md', 'javascript/check.js', 'include/check.php'];
const cdata = f => {
  const s = fs.readFileSync(path.join(__dirname, 'src', f), 'utf8');
  if (s.includes(']]>')) throw new Error(f + ' contains ]]>');
  return s;
};
const dir = `/usr/local/emhttp/plugins/${name}`;
fs.writeFileSync(path.join(__dirname, name + '.plg'), `<?xml version='1.0' standalone='yes'?>
<PLUGIN name="${name}" author="Sean" version="${version}" min="6.12.0" icon="search"
  pluginURL="https://raw.githubusercontent.com/${repo}/main/${name}.plg"
  support="https://github.com/${repo}/issues">

<CHANGES>
### 2026.12.22
- First version.
</CHANGES>

<!-- Unraid never overwrites an existing file, so clear out any older version first. -->
<FILE Run="/bin/bash">
<INLINE>rm -rf ${dir}</INLINE>
</FILE>

${files.map(f => `<FILE Name="${dir}/${f}" Mode="0644">
<INLINE><![CDATA[
${cdata(f)}]]></INLINE>
</FILE>
`).join('\n')}
<FILE Run="/bin/bash" Method="remove">
<INLINE>rm -rf ${dir} /tmp/single.update.check.lock</INLINE>
</FILE>

</PLUGIN>
`);
