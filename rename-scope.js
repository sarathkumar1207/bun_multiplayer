const fs = require('fs');
const path = require('path');

const NEW_SCOPE = '@sarathkumarm1207'; // The correct username found via whoami

function walk(dir) {
    if (!fs.existsSync(dir)) return [];
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(file => {
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);
        if (stat && stat.isDirectory()) {
            if (file !== 'node_modules' && file !== '.git') {
                results = results.concat(walk(fullPath));
            }
        } else {
            results.push(fullPath);
        }
    });
    return results;
}

const files = walk('packages');

// We have to be careful with double-replaces if we run this multiple times
// Current state is @sarathkumar1207/... or @sarathkumar/...
const oldScopes = ['@sarathkumar1207', '@sarathkumar', '@aeon-mp'];

files.forEach(file => {
    if (!file.endsWith('.ts') && !file.endsWith('package.json')) return;

    let content = fs.readFileSync(file, 'utf8');
    let original = content;

    oldScopes.forEach(old => {
        // Replace in code imports
        const importRegex = new RegExp(`from ["']${old}/aeon-mp-(.*?)["']`, 'g');
        content = content.replace(importRegex, `from "${NEW_SCOPE}/aeon-mp-$1"`);

        // Handle @aeon-mp/server etc (no 'aeon-mp-' prefix in name part)
        const importRegex2 = new RegExp(`from ["']${old}/(.*?)["']`, 'g');
        content = content.replace(importRegex2, (match, p1) => {
            if (p1.startsWith('aeon-mp-')) return match; // already handled
            return `from "${NEW_SCOPE}/aeon-mp-${p1}"`;
        });

        // Replace in package.json name and dependencies
        if (file.endsWith('package.json')) {
            const nameRegex = new RegExp(`"${old}/aeon-mp-(.*?)"`, 'g');
            content = content.replace(nameRegex, `"${NEW_SCOPE}/aeon-mp-$1"`);

            const nameRegex2 = new RegExp(`"${old}/(.*?)"`, 'g');
            content = content.replace(nameRegex2, (match, p1) => {
                if (p1.startsWith('aeon-mp-')) return match;
                return `"${NEW_SCOPE}/aeon-mp-${p1}"`;
            });
        }
    });

    if (content !== original) {
        fs.writeFileSync(file, content);
        console.log(`Renamed to ${NEW_SCOPE} in: ${file}`);
    }
});
