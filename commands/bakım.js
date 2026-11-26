const { EmbedBuilder, ActivityType } = require("discord.js");
const { bakim } = require("../function/functions");

module.exports = {
  name: "bakım",
  description: "[BOT OWNER] Botu bakım moduna alır veya çıkarır",
  type: 1,
  options: [
    {
      name: "durum",
      description: "Bakım modunu aç/kapat",
      type: 3,
      required: true,
      choices: [
        { name: "Aç", value: "ac" },
        { name: "Kapat", value: "kapat" },
      ],
    },
    {
      name: "sebep",
      description: "Bakım sebebi (isteğe bağlı)",
      type: 3,
      required: false,
    },
  ],

  run: async (client, interaction) => {
    const sahip = bakim.sahipId();

    if (!sahip) {
      return await interaction.reply({
        content: "<:carpi:1573710006044590201> | `config.json` içinde `sahip` alanı boş. Bu komutu kullanmak için tek bir sahip ID girin.",
        ephemeral: true,
      }).catch(() => {});
    }

    if (!bakim.yetkiliMi(interaction.user.id)) {
      return await interaction.reply({
        content: "<:carpi:1573710006044590201> | Bu komut sadece bot sahibine özeldir!",
        ephemeral: true,
      }).catch(() => {});
    }

    const durum = interaction.options.getString("durum");
    const sebep = interaction.options.getString("sebep") || "Sebep belirtilmedi";
    const onceki = bakim.oku();

    if (durum === "ac") {
      const baslangic = new Date().toISOString();
      bakim.yaz({ aktif: true, acan: interaction.user.id, sebep, baslangic });

      const embed = new EmbedBuilder()
        .setColor("#FF0000")
        .setTitle("<:dev:1572351739561119744> **BAKIM MODU AKTİF**")
        .setDescription(
          `**Sebep:** ${sebep}\n\n` +
          `> ⚠️ **Bot şu anda bakım modunda!**\n` +
          `> Sadece bot sahibi komutları kullanabilir.\n\n` +
          `**Başlangıç:** <t:${Math.floor(Date.now() / 1000)}:R>`
        )
        .setTimestamp();

      const dogrulama = bakim.oku();
      embed.addFields({
        name: "Kayıt Durumu",
        value: dogrulama.aktif
          ? "✅ Bakım aktif — diğer kullanıcılar engellendi"
          : "❌ Kayıt okunamadı! `function/functions.js` ve `bakim.json` dosyalarını kontrol et.",
      });

      await interaction.reply({ embeds: [embed] }).catch(() => {});

      client.user.setPresence({
        status: "dnd",
        activities: [{ name: "Bakım Modu Aktif", type: ActivityType.Playing }],
      });
      return;
    }

    if (durum === "kapat") {
      // Süreyi YAZMADAN ÖNCE al (require cache / undefined sorunu olmasın)
      const baslangicMs = onceki.baslangic ? new Date(onceki.baslangic).getTime() : NaN;
      const sureDakika = Number.isFinite(baslangicMs)
        ? Math.max(0, Math.floor((Date.now() - baslangicMs) / 60000))
        : null;

      bakim.yaz({ aktif: false, acan: "", sebep: "", baslangic: null });

      const embed = new EmbedBuilder()
        .setColor("#00FF00")
        .setTitle("<a:onay_2:1572348789304332470> **BAKIM MODU KAPATILDI**")
        .setDescription("Bot artık normal şekilde çalışıyor.");

      if (sureDakika !== null) {
        embed.setFooter({ text: `Bakım süresi: ${sureDakika} dakika` });
      }
      embed.setTimestamp();

      await interaction.reply({ embeds: [embed] }).catch(() => {});

      client.user.setPresence({
        status: "online",
        activities: [{ name: "/yardım", type: ActivityType.Playing }],
      });
    }
  },
};
