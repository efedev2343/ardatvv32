const { EmbedBuilder } = require("discord.js");
const axios = require("axios");
const db = require("croxydb");

let lastCheckedUnix = null;
let isChecking = false;

async function kontrolEt(client) {
  if (isChecking) return;
  isChecking = true;

  try {
    // AFAD resmi servis (eski adres deprem.afad.gov.tr -> servisnet.afad.gov.tr)
    const response = await axios.get(
      "https://servisnet.afad.gov.tr/apigateway/deprem/apiv2/event/filter?orderby=timedesc&limit=10&format=json",
      {
        timeout: 10000,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" }
      }
    );

    // AFAD düz JSON dizisi döndürür; eski result sarmalayıcısına da toleranslıyız.
    const raw = Array.isArray(response.data) ? response.data : response.data?.result || [];
    const deprem = raw[0];
    if (!deprem) return;

    // AFAD'da unix alanı yok. eventID benzersiz ve her yeni depremde değişiyor.
    const depremUnix = deprem.eventID || deprem.unix || deprem.date || Date.now();
    if (depremUnix === lastCheckedUnix) return;
    lastCheckedUnix = depremUnix;

    const parcalar = String(deprem.date || deprem.tarih || '').split('T');
    const tarih = parcalar[0] || deprem.tarih || '';
    const saat = (parcalar[1] || deprem.time || deprem.saat || '').slice(0, 8);

    const embed = new EmbedBuilder()
      .setColor("#e74c3c")
      .setTitle("<a:bildirim:1573708365920469072>" + " Yeni Deprem Tespit Edildi!")
      .setDescription(
        `**Yer:** ${deprem.location || deprem.yer || 'Bilinmiyor'}\n<:istatistik:1572352767807197277> **Büyüklük:** ${deprem.magnitude ?? deprem.mag ?? '?'} ${deprem.type || ''}\n<:dev:1572351739561119744> **Derinlik:** ${deprem.depth ?? deprem.derinlik ?? '?'} km\n<a:simsek:1572348989007728743> **Zaman (UTC):** ${tarih} ${saat}`
      )
      .setFooter({ text: "Kaynak: AFAD" })
      .setTimestamp();

    const allData = db.all();
    const kanallar = Object.entries(allData)
      .filter(([key]) => key.startsWith("depremKanal_"))
      .map(([key, value]) => ({
        guildId: key.split("_")[1],
        channelId: value
      }));

    for (const { guildId, channelId } of kanallar) {
      try {
        const guild = await client.guilds.fetch(guildId).catch(() => null);
        const channel = guild?.channels.cache.get(channelId);
        if (channel?.isTextBased()) {
          await channel.send({ embeds: [embed] });
        }
      } catch (err) {
        console.error(`[${guildId}/${channelId}] kanalına mesaj gönderilemedi:`, err.message);
      }
    }
  } catch (err) {
    if (err.code !== 404 && !err.message.includes("404")) {
      console.error("Deprem kontrol hatası:", err.message);
    }
  } finally {
    isChecking = false;
  }
}

module.exports = { kontrolEt };
