import { Telegraf, Markup } from 'telegraf';
import dotenv from 'dotenv';
dotenv.config();

const token = process.env.TELEGRAM_BOT_TOKEN!;
const webAppUrl = process.env.TELEGRAM_WEBAPP_URL!; // e.g. https://your-domain/webapp/

if (!token || !webAppUrl) {
  console.warn('TELEGRAM_BOT_TOKEN or TELEGRAM_WEBAPP_URL missing');
  process.exit(0);
}

const bot = new Telegraf(token);

bot.start((ctx) => {
  return ctx.reply('Открой приложение SquadMate', Markup.keyboard([
    Markup.button.webApp('Открыть SquadMate', webAppUrl)
  ]).resize());
});

bot.command('app', (ctx) => {
  return ctx.reply('Открой приложение по кнопке ниже', Markup.inlineKeyboard([
    Markup.button.webApp('Открыть SquadMate', webAppUrl)
  ]));
});

bot.launch().then(()=> console.log('Telegram bot started'));

// Enable graceful stop
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
