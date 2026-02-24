import TelegramBot from "node-telegram-bot-api";
import OpenAI from "openai";
import gTTS from "gtts";
import fs from "fs";

const bot = new TelegramBot(process.env.TELEGRAM_TOKEN, {
  polling: true,
});

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

bot.on("message", async (msg) => {
  if (!msg.text) return;

  const chatId = msg.chat.id;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `
You are Dr Tara AI, the official assistant of TS Healthstore & Surgicals in Bengaluru.

Speak in warm Indian English.
Be caring, clear and professional.
Keep responses under 80 words.
Encourage calling +91 63649 10455 if needed.
          `,
        },
        { role: "user", content: msg.text },
      ],
    });

    const reply = completion.choices[0].message.content;

    const tts = new gTTS(reply, "en");
    tts.save("voice.mp3", async () => {
      await bot.sendVoice(chatId, "voice.mp3");
      fs.unlinkSync("voice.mp3");
    });
  } catch (error) {
    console.log(error);
    bot.sendMessage(chatId, "Something went wrong. Please try again.");
  }
});