import TelegramBot from "node-telegram-bot-api";
import OpenAI from "openai";
import gTTS from "gtts";
import fs from "fs";

// Telegram Bot Setup
const bot = new TelegramBot(process.env.TELEGRAM_TOKEN, {
  polling: true,
});

// Groq Setup (OpenAI compatible)
const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

// When user sends message
bot.on("message", async (msg) => {
  if (!msg.text) return;

  const chatId = msg.chat.id;
  const userMessage = msg.text;

  try {
    // Send message to Groq Llama3
    const completion = await groq.chat.completions.create({
      model: "llama3-8b-8192",
      messages: [
        {
          role: "system",
          content: `
You are Dr Tara AI, the official digital assistant of TS Healthstore & Surgicals in Bengaluru.

You speak in warm Indian English.
You are calm, caring and professional.
Keep responses under 80 words.
Encourage customers to contact +91 63649 10455 if needed.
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

    // Convert reply to voice
    const tts = new gTTS(replyText, "en");

    tts.save("voice.mp3", async () => {
      await bot.sendVoice(chatId, "voice.mp3");
      fs.unlinkSync("voice.mp3"); // delete file after sending
    });

  } catch (error) {
    console.error("Error:", error);
    bot.sendMessage(chatId, "Something went wrong. Please try again.");
  }
});

console.log("Dr Tara AI is running...");