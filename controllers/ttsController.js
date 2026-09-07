const { synthesizeSpeech } = require('../services/ttsService');

/**
 * GET /api/tts?tl=kn&text=...
 * Synthesizes and streams MP3 audio for Kannada, Hindi, and other languages
 */
async function getAudio(req, res) {
    try {
        const text = (req.query.text || req.body?.text || '').trim();
        const lang = (req.query.tl || req.body?.tl || 'kn').trim();

        if (!text) {
            return res.status(400).json({ message: 'text parameter is required' });
        }

        if (text.length > 2000) {
            return res.status(400).json({ message: 'text exceeds maximum allowed length of 2000 characters' });
        }

        const audioBuffer = await synthesizeSpeech(text, lang);

        res.set({
            'Content-Type': 'audio/mpeg',
            'Content-Length': audioBuffer.length,
            'Cache-Control': 'public, max-age=86400',
            'Accept-Ranges': 'bytes'
        });

        res.status(200).send(audioBuffer);
    } catch (error) {
        console.error('Error in ttsController:', error);
        res.status(500).json({ message: 'Error generating audio stream', error: error.message });
    }
}

module.exports = {
    getAudio
};
