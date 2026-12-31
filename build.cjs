// SPDX-License-Identifier: MPL-2.0
// This Source Code Form is subject to the Mozilla Public License, v. 2.0.
// If a copy of the MPL was not distributed with this file, obtain one at https://mozilla.org/MPL/2.0/.
const fs=require('node:fs');
const read=file=>fs.readFileSync(file,'utf8');
const css=read('style.css');
fs.writeFileSync('export-style.js','// SPDX-License-Identifier: MPL-2.0\nconst QUEST_EXPORT_STYLE = '+JSON.stringify(css)+';\n');
const html=read('index.html').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>').replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>'<script>'+read(file)+'</script>');
fs.writeFileSync('Quest-Studio.html',html);
