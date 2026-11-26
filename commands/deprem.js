const { EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const axios = require("axios");
const db = require("croxydb");

module.exports = {
  name: "deprem",
  description: "Son depremler hakkında bilgi alırsınız veya deprem bildirim kanalını ayarlarsınız.",
  type: 1,
  options: [
    {
      name: "kanal-ayarla",
      description: "Deprem bildirimlerinin gönderileceği kanalı ayarlar.",
      type: 7, // CHANNEL
      required: false,
    }
  ],
  run: async (client, interaction) => {
    try {
      const kanal = interaction.options.getChannel("kanal-ayarla");

      if (kanal) {
        db.set(`depremKanal_${interaction.guild.id}`, kanal.id);
        return await interaction.reply(`<a:onay_2:1572348789304332470> | Deprem bildirim kanalı <#${kanal.id}> olarak ayarlandı.`).catch(() => {});
      }

      await interaction.deferReply().catch(() => {});
      // AFAD resmi servis (eski adres deprem.afad.gov.tr -> servisnet.afad.gov.tr)
      const response = await axios.get(
        "https://servisnet.afad.gov.tr/apigateway/deprem/apiv2/event/filter?orderby=timedesc&limit=100&format=json",
        {
          timeout: 15000,
          headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" }
        }
      );

      // AFAD düz JSON dizisi döndürür (result sarmalayıcısı yok); eski formata da toleranslıyız.
      let earthquakes = Array.isArray(response.data)
        ? response.data
        : response.data?.result || [];
      earthquakes = earthquakes.map(eq => {
        const parcalar = String(eq.date || eq.tarih || '').split('T');
        return {
          yer: eq.location || eq.yer || 'Bilinmiyor',
          buyukluk: eq.magnitude ?? eq.mag ?? '?',
          derinlik: eq.depth ?? eq.derinlik ?? '?',
          tur: eq.type || '',
          tarih: parcalar[0] || '',
          saat: (parcalar[1] || eq.time || '').slice(0, 8)
        };
      });

      if (!earthquakes || earthquakes.length === 0) {
        return await interaction.editReply("<:carpi:1573710006044590201>" + "  | Son depremler hakkında bilgi bulunamadı.").catch(() => {});
      }

      const displayCount = 10;
      let currentPage = 0;
      const totalPages = Math.ceil(earthquakes.length / displayCount);

      const createEmbed = (page) => {
        const start = page * displayCount;
        const end = start + displayCount;
        const earthquakesPage = earthquakes.slice(start, end);

        const embedDescription = earthquakesPage
          .map((eq, index) =>
            `#${start + index + 1} - **Yer:** ${eq.yer || 'Bilinmiyor'}
<:istatistik:1572352767807197277> **Büyüklük:** ${eq.buyukluk} ${eq.tur || ''}
<:dev:1572351739561119744> **Derinlik:** ${eq.derinlik} km
<a:simsek:1572348989007728743> **Zaman (UTC):** ${eq.tarih} ${eq.saat}`
          )
          .join("\n\n");

        return new EmbedBuilder()
          .setColor("#e74c3c")
          .setTitle("Son Depremler")
          .setDescription(embedDescription)
          .setFooter({ text: `Kaynak: AFAD • Sayfa ${page + 1} / ${totalPages}` });
      };

      const embed = createEmbed(currentPage);
      const message = await interaction.editReply({ embeds: [embed], fetchReply: true });

      if (totalPages > 1) {
        // İki ayrı emoji: geri / ileri. reaction.emoji.name sadece emoji ADINI döndürür.
        const PREV_EMOJI = "<:davet:1573706216570490912>"; // adı: davet
        const NEXT_EMOJI = "<:link:1573709734693961859>";  // adı: link
        await message.react(PREV_EMOJI);
        await message.react(NEXT_EMOJI);

        const filter = (reaction, user) =>
          ["davet", "link"].includes(reaction.emoji.name) && !user.bot;

        const collector = message.createReactionCollector({ filter, time: 60000 });

        collector.on("collect", async (reaction, user) => {
          if (reaction.emoji.name === "davet" && currentPage > 0) currentPage--;
          if (reaction.emoji.name === "link" && currentPage < totalPages - 1) currentPage++;

          const newEmbed = createEmbed(currentPage);
          await message.edit({ embeds: [newEmbed] });

          if (
            message.guild &&
            message.guild.members.me.permissions.has(PermissionFlagsBits.ManageMessages)
          ) {
            await reaction.users.remove(user.id).catch(() => {});
          }
        });

        collector.on("end", () => {
          if (
            message.guild &&
            message.guild.members.me.permissions.has(PermissionFlagsBits.ManageMessages)
          ) {
            message.reactions.removeAll().catch(() => {});
          }
        });
      }
    } catch (error) {
      console.error("Deprem verisi çekilirken hata oluştu:", error.message);
      // Etkileşim süresi dolmuş olabilir; güvenli bir şekilde cevap vermeye çalış
      try {
        if (interaction.replied || interaction.deferred) {
          return await interaction.editReply("<:carpi:1573710006044590201>" + "  | Deprem bilgileri alınırken bir hata oluştu.").catch(() => {});
        }
        return await interaction.reply("<:carpi:1573710006044590201>" + "  | Deprem bilgileri alınırken bir hata oluştu.").catch(() => {});
      } catch (err) {
        console.error("Deprem hata yanıtı gönderilemedi (etkileşim süresi dolmuş olabilir):", err.message);
      }
    }
  },
};
