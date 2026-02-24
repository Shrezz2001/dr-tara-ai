import TelegramBot from "node-telegram-bot-api";
import OpenAI from "openai";
import gTTS from "gtts";
import fs from "fs";

// Telegram Bot Setup
const bot = new TelegramBot(process.env.TELEGRAM_TOKEN, {
  polling: true,
});

// Groq Setup (OpenAI compatible format)
const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

// Bot Listener
bot.on("message", async (msg) => {
  if (!msg.text) return;

  const chatId = msg.chat.id;
  const userMessage = msg.text;

  try {
    // Ask Groq (Llama 3.1)
    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        {
          role: "system",
          content: `
You are Dr Tara AI, the official digital assistant of TS Healthstore & Surgicals in Bengaluru.

You speak in warm Indian English.
You are calm, caring and professional.
Keep responses under 80 words.
Encourage customers to contact +91 63649 10455 when needed.
Never sound robotic.
          `,
        },
        {
          role: "user",
          content: userMessage,
        },
      ],
    });

    const replyText = completion.choices[0].message.content;

    if (!replyText) {
      return bot.sendMessage(chatId, "Sorry, I could not generate a response.");
    }

    // Convert reply to voice
    const tts = new gTTS(replyText, "en");

    tts.save("voice.mp3", async () => {
      await bot.sendVoice(chatId, "voice.mp3");
      fs.unlinkSync("voice.mp3");
    });

  } catch (error) {
    console.error("Groq Error:", error);
    bot.sendMessage(chatId, "Something went wrong. Please try again.");
  }
});

console.log("Dr Tara AI (Groq Mode) is running...");