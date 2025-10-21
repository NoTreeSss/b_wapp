const express = require('express');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

const config = {
    accessToken: 'EAAUO5XmZCuY4BPnea3KRuKtKapmjFICoY0yZBhw2qhKmK9RdnfpQqTunoBpRN8hmQFD1UzWKGyxPZBiSXNUQz9QRZBIfaGGXNZA1Q7YJsVYPhSH2RaFxbd9c2QKBESvg6kwJZARAm5uZAZAICBGWBkZB4EovyBrrQSmosd0ALtHZCDljulyCYsQzN1C8KZA9mVli7cyswZDZD',
    phoneNumberId: '755018967704858',
    verifyToken: 'test123'
};

const userFirstMessage = new Map();

// Webhook verification
app.get('/webhook', (req, res) => {
    console.log('🔐 Webhook verification called');
    
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token']; 
    const challenge = req.query['hub.challenge'];

    console.log('Query params:', req.query);

    if (mode === 'subscribe' && token === config.verifyToken) {
        console.log('✅ Verification SUCCESS');
        return res.send(challenge);
    } else {
        console.log('❌ Verification FAILED');
        return res.sendStatus(403);
    }
});

// Receive messages
app.post('/webhook', (req, res) => {
    console.log('📨 Message received');
    res.sendStatus(200);
    
    // Process message
    if (req.body.entry?.[0]?.changes?.[0]?.value?.messages?.[0]) {
        const message = req.body.entry[0].changes[0].value.messages[0];
        const from = message.from;
        
        if (!userFirstMessage.has(from)) {
            userFirstMessage.set(from, true);
            sendWelcomeMessage(from);
        }
    }
});

async function sendWelcomeMessage(to) {
    try {
        // Send text
        await axios.post(
            `https://graph.facebook.com/v18.0/${config.phoneNumberId}/messages`,
            {
                messaging_product: 'whatsapp',
                to: to,
                type: 'text',
                text: { body: 'Добро пожаловать! Вот наш файл:' }
            },
            {
                headers: {
                    'Authorization': `Bearer ${config.accessToken}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        // Send file
        await axios.post(
            `https://graph.facebook.com/v18.0/${config.phoneNumberId}/messages`,
            {
                messaging_product: 'whatsapp', 
                to: to,
                type: 'document',
                document: {
                    link: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
                    caption: 'Ознакомительная информация'
                }
            },
            {
                headers: {
                    'Authorization': `Bearer ${config.accessToken}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        console.log('✅ Welcome message sent to', to);
    } catch (error) {
        console.error('❌ Error:', error.response?.data || error.message);
    }
}

app.get('/', (req, res) => {
    res.send('WhatsApp Bot is Running!');
});

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});