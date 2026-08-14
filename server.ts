import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { consultCropAdvisor } from './src/agents/cropAdvisor.js';
import { fetchProvinceWeather } from './src/agents/weatherAgent.js';
import { getMarketCommodities, calculateProfitProjection, getCommodityPriceInfo } from './src/agents/marketPriceAgent.js';
import { diagnoseCropImage } from './src/agents/pestDiagnosisAgent.js';
import { logSMS, getSMSLogs, compressToSMS, parseSemaphoreInbound } from './src/agents/smsRelayAgent.js';
import { registerUser, loginUser, getAllUsers } from './src/agents/authAgent.js';
import cropsData from './src/data/crops.json' with { type: 'json' };
import pestCalendarData from './src/data/pestCalendar.json' with { type: 'json' };
import provincesData from './src/data/provinces.json' with { type: 'json' };
import { getGeminiAI } from './src/agents/geminiClient.js';
import { Modality } from '@google/genai';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = parseInt(process.env.PORT || '3000', 10);

  // JSON Body Parser with 25MB limit for crop photo diagnostics
  app.use(express.json({ limit: '25mb' }));
  app.use(express.urlencoded({ extended: true, limit: '25mb' }));

  // 1. Health check
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      app: 'AnluwagiFarm',
      version: '1.0.0',
      timestamp: new Date().toISOString()
    });
  });

  // 2. Multi-Agent Chat Advisor
  app.post('/api/chat', async (req, res) => {
    try {
      const { message, province, crop, language, month } = req.body;
      if (!message) {
        return res.status(400).json({ error: 'Message is required' });
      }

      const result = await consultCropAdvisor({
        userQuery: message,
        province: province || 'Batangas',
        crop: crop || 'Mais',
        language: language || 'tl',
        month: month ? parseInt(month) : new Date().getMonth() + 1
      });

      res.json(result);
    } catch (error: any) {
      console.error('Chat endpoint error:', error);
      res.status(500).json({ error: error.message || 'Internal server error' });
    }
  });

  // 3. Open-Meteo Philippine Weather Endpoint
  app.get('/api/weather', async (req, res) => {
    try {
      const province = (req.query.province as string) || 'Batangas';
      const weather = await fetchProvinceWeather(province);
      res.json(weather);
    } catch (error: any) {
      console.error('Weather endpoint error:', error);
      res.status(500).json({ error: error.message || 'Failed to fetch weather' });
    }
  });

  // 4. DA Bantay Presyo Market Prices
  app.get('/api/market-prices', (req, res) => {
    try {
      const commodities = getMarketCommodities();
      res.json({
        updatedDate: '2026-08-14',
        source: 'DA-AMAS Bantay Presyo',
        commodities
      });
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to fetch market prices' });
    }
  });

  // 5. Profit Projection Calculator
  app.post('/api/market-projection', (req, res) => {
    try {
      const { commodityId, harvestKg, costPerKg } = req.body;
      const projection = calculateProfitProjection(
        commodityId || 'mais_yellow',
        parseFloat(harvestKg) || 1000,
        parseFloat(costPerKg) || 0
      );
      res.json(projection);
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to compute projection' });
    }
  });

  // 6. Gemini Vision Crop Pest/Disease Diagnosis
  app.post('/api/diagnose-crop', async (req, res) => {
    try {
      const { image, mimeType, notes, language } = req.body;
      if (!image) {
        return res.status(400).json({ error: 'Image base64 data is required' });
      }

      const diagnosis = await diagnoseCropImage(
        image,
        mimeType || 'image/jpeg',
        notes || '',
        language || 'tl'
      );

      res.json(diagnosis);
    } catch (error: any) {
      console.error('Diagnosis error:', error);
      res.status(500).json({ error: error.message || 'Failed to diagnose image' });
    }
  });

  // 7. Static Knowledge Bases (Crops, Pests, Provinces)
  app.get('/api/crops', (req, res) => {
    res.json(cropsData);
  });

  app.get('/api/pest-calendar', (req, res) => {
    res.json(pestCalendarData);
  });

  app.get('/api/provinces', (req, res) => {
    res.json(provincesData);
  });

  // 8. Semaphore PH SMS Inbound Webhook
  // When a farmer texts the Semaphore number, Semaphore posts to /api/sms-webhook
  app.post('/api/sms-webhook', async (req, res) => {
    try {
      const { phoneNumber, message } = parseSemaphoreInbound(req.body);
      console.log(`[SMS INBOUND from ${phoneNumber}]: "${message}"`);

      // Log inbound SMS
      logSMS({
        phoneNumber,
        direction: 'inbound',
        messageText: message,
        charCount: message.length,
        status: 'received',
        rawPayload: req.body
      });

      // Process via multi-agent advisor
      const advisorResult = await consultCropAdvisor({
        userQuery: message,
        language: 'tl'
      });

      const replySMS = advisorResult.smsSummary;

      // Log outbound reply SMS
      const outboundLog = logSMS({
        phoneNumber,
        direction: 'outbound',
        messageText: replySMS,
        charCount: replySMS.length,
        status: 'sent'
      });

      // Semaphore expects 200 OK or response text
      res.status(200).json({
        success: true,
        reply: replySMS,
        charCount: replySMS.length,
        logId: outboundLog.id
      });
    } catch (error: any) {
      console.error('SMS Webhook error:', error);
      res.status(500).json({ error: 'Failed to process SMS webhook' });
    }
  });

  // 9. Outbound SMS Simulator & Test Sender
  app.post('/api/sms-send', async (req, res) => {
    try {
      const { phoneNumber, message, crop, province } = req.body;
      if (!message) {
        return res.status(400).json({ error: 'Message is required' });
      }

      // Automatically compress if longer than 160 characters
      const compressedText = message.length > 160 ? compressToSMS(message, crop || 'Pananim', province || 'PH') : message;

      const newLog = logSMS({
        phoneNumber: phoneNumber || '+639171234567',
        direction: 'outbound',
        messageText: compressedText,
        charCount: compressedText.length,
        status: 'sent'
      });

      res.json({
        success: true,
        log: newLog
      });
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to send SMS' });
    }
  });

  // 10. SMS Logs
  app.get('/api/sms-logs', (req, res) => {
    res.json(getSMSLogs());
  });

  // 11. Auth - Register
  app.post('/api/auth/register', (req, res) => {
    try {
      const { fullName, province, phoneNumber, password, preferredLanguage, primaryCrop } = req.body;
      const result = registerUser({ fullName, province, phoneNumber, password, preferredLanguage, primaryCrop });

      if (!result.success) {
        return res.status(400).json({ error: result.error });
      }

      res.status(201).json({ success: true, user: result.user });
    } catch (error: any) {
      console.error('Registration error:', error);
      res.status(500).json({ error: 'Hindi nagtagumpay ang pagpaparehistro. Subukang muli.' });
    }
  });

  // 12. Auth - Login
  app.post('/api/auth/login', (req, res) => {
    try {
      const { phoneNumber, password } = req.body;
      const result = loginUser({ phoneNumber, password });

      if (!result.success) {
        return res.status(401).json({ error: result.error });
      }

      res.json({ success: true, user: result.user });
    } catch (error: any) {
      console.error('Login error:', error);
      res.status(500).json({ error: 'Hindi nagtagumpay ang pag-login. Subukang muli.' });
    }
  });

  // 13. Auth - Get all users (admin/demo)
  app.get('/api/auth/users', (req, res) => {
    res.json({ users: getAllUsers() });
  });

  // 11. TTS Audio Generation via Gemini TTS (with graceful fallback)
  app.post('/api/speech-generate', async (req, res) => {
    try {
      const { text } = req.body;
      if (!text) {
        return res.status(400).json({ error: 'Text is required' });
      }

      const ai = getGeminiAI();
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-tts-preview',
        contents: [{ parts: [{ text: `Say warmly and clearly in Tagalog: ${text.slice(0, 300)}` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        res.json({ audioBase64: base64Audio, format: 'audio/pcm;rate=24000' });
      } else {
        res.json({ audioBase64: null, message: 'Web Speech API fallback recommended' });
      }
    } catch (error) {
      // Fallback for TTS
      res.json({ audioBase64: null, message: 'Web Speech API fallback recommended' });
    }
  });

  // Vite middleware for development vs static build serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🌾 AnluwagiFarm Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
