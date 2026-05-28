const fs = require('fs');
const path = require('path');

const dir = 'c:/Users/ADMIN/Documents/GitHub/metro_crm/src/app/(dashboard)';

const replacements = {
  'green': 'primary',
  'indigo': 'secondary',
  'emerald': 'success',
  'amber': 'warning',
  'orange': 'warning',
  'rose': 'danger',
  'green': 'success'
};

function replaceInFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let originalContent = content;

  // Replace exact string mappings for state colors
  content = content.replace(/color:\s*\"(blue|indigo|emerald|amber|orange|rose|green)\"/g, (match, p1) => {
    return 'color: "' + replacements[p1] + '"';
  });

  content = content.replace(/bg-\{(blue|indigo|emerald|amber|orange|rose|green)\}/g, (match, p1) => {
    return 'bg-{' + replacements[p1] + '}';
  });

  // Replace utility classes
  const regexPattern = new RegExp('([a-z-]*:)?(text|bg|border|ring|from|to|via|shadow)-(blue|indigo|emerald|amber|orange|rose|green)-([0-9]{2,3}(/[0-9]+)?)', 'g');

  content = content.replace(regexPattern, (match, p1, p2, p3, p4) => {
    const prefix = p1 || '';
    return `${prefix}${p2}-${replacements[p3]}-${p4}`;
  });

  if (content !== originalContent) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log('Updated: ' + filePath);
  }
}

function traverse(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      traverse(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
      replaceInFile(fullPath);
    }
  }
}

traverse(dir);
