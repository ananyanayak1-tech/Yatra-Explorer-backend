const https = require('https');

// In-memory LRU-style cache for rapid response and minimal external network calls
const ttsCache = new Map();
const MAX_CACHE_SIZE = 150;

/**
 * Splits text into natural sentence/phrase chunks within Google TTS character limits (~160 chars).
 */
function splitTextIntoChunks(text, maxLen = 160) {
    if (!text || typeof text !== 'string') return [];
    
    // Normalize spaces and linebreaks
    const cleanText = text.replace(/\s+/g, ' ').trim();
    if (cleanText.length <= maxLen) return [cleanText];

    // Match punctuation across Latin, Devanagari, and Kannada scripts
    const sentenceRegex = /[^.!?।,;:]+[.!?।,;:]*/g;
    const rawSentences = cleanText.match(sentenceRegex) || [cleanText];
    const chunks = [];
    let current = '';

    for (const raw of rawSentences) {
        const sentence = raw.trim();
        if (!sentence) continue;

        if ((current ? current + ' ' + sentence : sentence).length <= maxLen) {
            current = current ? current + ' ' + sentence : sentence;
        } else {
            if (current) {
                chunks.push(current);
                current = '';
            }
            if (sentence.length > maxLen) {
                // Split long sentence by spaces
                const words = sentence.split(/\s+/);
                let part = '';
                for (const word of words) {
                    if ((part ? part + ' ' + word : word).length <= maxLen) {
                        part = part ? part + ' ' + word : word;
                    } else {
                        if (part) chunks.push(part);
                        part = word;
                    }
                }
                if (part) current = part;
            } else {
                current = sentence;
            }
        }
    }
    if (current) chunks.push(current);
    return chunks.filter(c => c.length > 0);
}

/**
 * Fetches a single MP3 audio chunk from Google Translate TTS
 */
function fetchAudioChunk(chunk, lang) {
    return new Promise((resolve, reject) => {
        const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=${encodeURIComponent(lang)}&client=tw-ob&q=${encodeURIComponent(chunk)}`;
        const req = https.get(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': '*/*'
            },
            timeout: 8000
        }, (res) => {
            if (res.statusCode !== 200) {
                res.resume();
                return reject(new Error(`TTS returned HTTP ${res.statusCode}`));
            }
            const data = [];
            res.on('data', d => data.push(d));
            res.on('end', () => resolve(Buffer.concat(data)));
        });

        req.on('error', reject);
        req.on('timeout', () => {
            req.destroy();
            reject(new Error('TTS request timed out'));
        });
    });
}

/**
 * Synthesizes full speech audio by chunking, fetching, and concatenating MP3 buffers
 */
async function synthesizeSpeech(text, lang = 'kn') {
    const supportedLangs = ['kn', 'hi', 'en', 'ta', 'te'];
    const selectedLang = supportedLangs.includes(lang.toLowerCase()) ? lang.toLowerCase() : 'kn';

    const cacheKey = `${selectedLang}:${text.trim()}`;
    if (ttsCache.has(cacheKey)) {
        return ttsCache.get(cacheKey);
    }

    const chunks = splitTextIntoChunks(text);
    if (chunks.length === 0) {
        return Buffer.alloc(0);
    }

    // Fetch sequentially to prevent throttling
    const audioBuffers = [];
    for (const chunk of chunks) {
        const buf = await fetchAudioChunk(chunk, selectedLang);
        audioBuffers.push(buf);
    }

    const combined = Buffer.concat(audioBuffers);

    // Save to cache
    if (ttsCache.size >= MAX_CACHE_SIZE) {
        const oldestKey = ttsCache.keys().next().value;
        ttsCache.delete(oldestKey);
    }
    ttsCache.set(cacheKey, combined);

    return combined;
}

module.exports = {
    synthesizeSpeech,
    splitTextIntoChunks
};
