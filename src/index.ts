import "dotenv/config";
import { Telegraf } from "telegraf";
import { message } from "telegraf/filters";
import { qualifyLead } from "./qualifier";
import { logToSheet } from "./sheets";

const bot = new Telegraf(process.env.TELEGRAM_BOT_TOKEN!);

bot.command("start", (ctx) => {
  ctx.reply(
    "Bot de cualificación de leads — Orbyn\n\n" +
      "Envíame los datos de un lead en texto libre y te diré si encaja con el ICP.\n\n" +
      "Ejemplo:\n" +
      '"Empresa de consultoría, 15 empleados, Madrid, quieren automatizar su proceso de ventas."'
  );
});

bot.on(message("text"), async (ctx) => {
  const leadText = ctx.message.text;

  if (leadText.startsWith("/")) return;

  const thinking = await ctx.reply("Analizando lead...");

  try {
    const result = await qualifyLead(leadText);

    const emoji = result.qualified ? "✅" : "❌";
    const response = `${emoji} *${result.decision}*\n\n${result.reasoning}`;

    await ctx.telegram.editMessageText(
      ctx.chat.id,
      thinking.message_id,
      undefined,
      response,
      { parse_mode: "Markdown" }
    );

    await logToSheet(leadText, result.decision, result.reasoning);
  } catch (error) {
    console.error("Error processing lead:", error);
    await ctx.telegram.editMessageText(
      ctx.chat.id,
      thinking.message_id,
      undefined,
      "Error procesando el lead. Intenta de nuevo."
    );
  }
});

bot.catch((err, ctx) => {
  console.error("Error en handler:", err);
  ctx.reply("Error interno. Intenta de nuevo.").catch(console.error);
});

bot.launch();
console.log("Bot iniciado correctamente");

process.once("SIGINT", () => bot.stop("SIGINT"));
process.once("SIGTERM", () => bot.stop("SIGTERM"));
