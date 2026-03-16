const fs = require('fs');
const path = require('path');

function replaceInFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Replace input styles
  content = content.replace(/border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500/g, 'border border-slate-300 px-3 py-2 text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500');
  
  // Replace indigo colors
  content = content.replace(/indigo-600/g, 'teal-600');
  content = content.replace(/indigo-500/g, 'teal-500');
  content = content.replace(/indigo-700/g, 'teal-700');
  content = content.replace(/indigo-50/g, 'teal-50');
  content = content.replace(/indigo-900/g, 'teal-900');
  
  // Replace button styles
  content = content.replace(/bg-slate-900(.*?)hover:bg-slate-800/g, 'bg-teal-600$1hover:bg-teal-700');
  content = content.replace(/shadow-sm /g, ''); // Remove shadow-sm from buttons and inputs if any left
  
  fs.writeFileSync(filePath, content, 'utf8');
}

function walkDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      walkDir(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
      replaceInFile(fullPath);
    }
  }
}

walkDir(path.join(__dirname, 'src'));
console.log('Replacements done!');
