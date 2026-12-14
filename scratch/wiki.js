import https from 'https';

const options = {
    hostname: 'en.wikipedia.org',
    path: '/w/api.php?action=parse&page=2026_FIFA_World_Cup&format=json&prop=text',
    headers: { 'User-Agent': 'Mozilla/5.0' }
};

https.get(options, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
        try {
            const text = JSON.parse(data).parse.text['*'];
            // Extract the whole text and remove tags to find match lines
            const lines = text.replace(/<[^>]+>/g, '|').split('|').filter(l => l.trim().length > 0);
            
            let recording = false;
            let output = [];
            for (let i = 0; i < lines.length; i++) {
                if (lines[i].includes('Round of 16') || lines[i].includes('Round of 32')) recording = true;
                if (recording && lines[i].includes('Match 89')) {
                    output.push(lines.slice(i, i + 50).join(' '));
                    break;
                }
            }
            console.log(output.join('\n').substring(0, 2000));
        } catch(e) { console.error(e); }
    });
});
