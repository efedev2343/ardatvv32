const {
  Client,
  EmbedBuilder,
  StringSelectMenuBuilder,
  ActionRowBuilder,
  ChannelType,
} = require("discord.js");
const moment = require("moment");
moment.locale("tr");
const config = require("../config.json");

module.exports = {
  name: "sunucu-bilgi",
  description: "Sunucu hakkında detaylı bilgileri gösterir.",
  type: 1,
  options: [],

  run: async (client, interaction) => {
    try {
      // Defer reply to handle longer processing
      await interaction.deferReply().catch(() => {});

      // Fetch guild data
      const { guild } = interaction;
      await guild.members.fetch().catch(() => {}); // Silent catch for partial fetches

      // Channel type mapping
      const kanalTipleri = {
        kategori: ChannelType.GuildCategory,
        yazı: ChannelType.GuildText,
        ses: ChannelType.GuildVoice,
        altbaşlık: ChannelType.GuildForum,
      };

      // Calculate channel counts
      const kanalSayısı = Object.entries(kanalTipleri).reduce(
        (acc, [key, type]) => {
          acc[key] = guild.channels.cache.filter((c) => c.type === type).size;
          return acc;
        },
        {}
      );

      // Fetch owner and handle potential errors
      const sahip = await guild.fetchOwner().catch(() => null);
      const sahipBilgi = sahip ? `${sahip.user.tag} (${sahip.user.id})` : "Bilinmiyor";

      // Region mapping with broader support
      const bölgeler = {
        "tr": "<:link:1573709734693961859>" + " Türkiye",
        "en-US": "<:link:1573709734693961859>" + " Amerika",
        "en-GB": "<:link:1573709734693961859>" + " Birleşik Krallık",
        "de": "<:link:1573709734693961859>" + " Almanya",
        "fr": "<:link:1573709734693961859>" + " Fransa",
        "ja": "<:link:1573709734693961859>" + " Japonya",
      };
      const ülke = bölgeler[guild.preferredLocale] || guild.preferredLocale;

      // Verification level mapping
      const doğrulamaSeviyeleri = {
        0: "Yok",
        1: "Düşük",
        2: "Orta",
        3: "Yüksek",
        4: "Çok Yüksek",
      };
      const doğrulama = doğrulamaSeviyeleri[guild.verificationLevel] || "Bilinmiyor";

      // Member counts
      const memberCount = guild.memberCount;
      const botCount = guild.members.cache.filter((m) => m.user.bot).size;
      const humanCount = memberCount - botCount;

      // Emoji handling with limit and formatting
      const emojis = guild.emojis.cache.map((e) => e.toString()).slice(0, 25);
      const emojiBilgi = emojis.length ? emojis.join(" ") : "*Sunucuda emoji bulunmuyor.*";

      // Role handling with better sorting and limit
      const roller = guild.roles.cache
        .filter((r) => r.name !== "@everyone")
        .sort((a, b) => b.position - a.position)
        .map((r) => r.toString())
        .slice(0, 15);
      const rolBilgi = roller.length ? roller.join(" ") : "*Yönetilebilir rol bulunmuyor.*";

      // Boost status
      const boostSeviyesi = guild.premiumTier;
      const boostSayısı = guild.premiumSubscriptionCount;

      // Ban count
      const banSayısı = (await guild.bans.fetch().catch(() => ({ size: 0 }))).size;

      // Helper function to create embeds
      const createEmbed = (title, color, fields, thumbnail, footerText) =>
        new EmbedBuilder()
          .setColor(color)
          .setTitle(title)
          .setThumbnail(thumbnail || guild.iconURL({ dynamic: true }) || client.user.displayAvatarURL())
          .addFields(fields)
          .setFooter({ text: footerText, iconURL: guild.iconURL({ dynamic: true }) })
          .setTimestamp();

      // Embed definitions
      const embedler = {
        genel: createEmbed(
          "📰" + " Sunucu Genel Bilgileri",
          "#9b59b6",
          [
            { name: "🧩" + " Sunucu Adı", value: guild.name || "Bilinmiyor", inline: true },
            { name: "🧩" + " Sunucu ID", value: guild.id, inline: true },
            { name: "<:tac:1573708100500721726>" + " Sahip", value: sahipBilgi, inline: true },
            { name: "<:website:1573704993892995112>" + " Bölge", value: ülke, inline: true },
            { name: "<:dev:1572351739561119744>" + " Kuruluş", value: moment(guild.createdAt).format("LLL"), inline: true },
            { name: "<:yetkili:1573489150533836841>" + "Doğrulama", value: doğrulama, inline: true },
            { name: "<:uye:1573466419541180436>" + " Üye Sayısı", value: `${memberCount} (İnsan: ${humanCount}, Bot: ${botCount})`, inline: true },
            { name: "<:oyun:1573710158490767503>" + " Boost Seviyesi", value: `Seviye ${boostSeviyesi} (${boostSayısı} boost)`, inline: true },
            { name: "<:carpi:1573710006044590201>" + " Yasaklama Sayısı", value: `${banSayısı}`, inline: true },
          ],
          guild.iconURL({ dynamic: true }),
          "Sunucu Bilgi Paneli"
        ),

        kanallar: createEmbed(
          "📰" + " Kanal Bilgileri",
          "#3498db",
          [
            {
              name: "🧩" + " Kanal Sayısı",
              value: [
                `Toplam: \`${guild.channels.cache.size}\``,
                `> 📰 Kategori: \`${kanalSayısı.kategori || 0}\``,
                `> 📰 Yazı: \`${kanalSayısı.yazı || 0}\``,
                `> <a:bildirim:1573708365920469072> Ses: \`${kanalSayısı.ses || 0}\``,
                `> 📰 Forum: \`${kanalSayısı.altbaşlık || 0}\``,
              ].join("\n"),
            },
          ],
          guild.iconURL({ dynamic: true }),
          "Kanal Bilgileri"
        ),

        emojiler: createEmbed(
          "<:oyun:1573710158490767503>" + " Emoji Bilgileri",
          "#2ecc71",
          [
            { name: "📰" + " Toplam Emoji", value: `${guild.emojis.cache.size}`, inline: true },
            { name: "<:oyun:1573710158490767503>" + " Animasyonlu", value: `${guild.emojis.cache.filter((e) => e.animated).size}`, inline: true },
            { name: "📰" + " Normal", value: `${guild.emojis.cache.filter((e) => !e.animated).size}`, inline: true },
            { name: "📰" + " Emojiler", value: emojiBilgi },
          ],
          guild.iconURL({ dynamic: true }),
          "Sunucu Emojileri"
        ),

        roller: createEmbed(
          "<:oyun:1573710158490767503>" + " Rol Bilgileri",
          "#f39c12",
          [
            { name: "📰" + " Toplam Rol", value: `${guild.roles.cache.size}`, inline: true },
            { name: "📰" + " İlk 15 Rol", value: rolBilgi },
          ],
          guild.iconURL({ dynamic: true }),
          "Sunucu Rolleri"
        ),
      };

      // Select menu with enhanced styling
      const menu = new StringSelectMenuBuilder()
        .setCustomId("sunucuBilgiMenu")
        .setPlaceholder("<:dev:1572351739561119744>" + " Bilgi Kategorisi Seçin")
        .setMinValues(1)
        .setMaxValues(1)
        .addOptions(
          { label: "Genel Bilgiler", value: "genel", emoji: "📰", description: "Sunucunun temel bilgileri" },
          { label: "Kanallar", value: "kanallar", emoji: "📰", description: "Kanal istatistikleri" },
          { label: "Emojiler", value: "emojiler", emoji: "<:oyun:1573710158490767503>", description: "Sunucu emojileri" },
          { label: "Roller", value: "roller", emoji: "<:oyun:1573710158490767503>", description: "Sunucu rolleri" }
        );

      const row = new ActionRowBuilder().addComponents(menu);

      // Send initial reply
      const response = await interaction.editReply({
        embeds: [embedler.genel],
        components: [row],
        fetchReply: true,
      });

      // Collector for menu interactions
      const filter = (i) => i.user.id === interaction.user.id;
      const collector = response.createMessageComponentCollector({
        filter,
        time: 120000, // Extended timeout to 2 minutes
      });

      collector.on("collect", async (i) => {
        try {
          const secilen = i.values[0];
          await i.update({ embeds: [embedler[secilen]], components: [row] }).catch(() => {});
        } catch (error) {
          console.error("Menu interaction error:", error);
          await i.reply({ content: "Bir hata oluştu, lütfen tekrar deneyin.", ephemeral: true }).catch(() => {});
        }
      });

      collector.on("end", async () => {
        try {
          // Disable menu after timeout
          const disabledMenu = new StringSelectMenuBuilder(menu)
            .setDisabled(true)
            .setPlaceholder("<:dev:1572351739561119744>" + " Süre doldu, tekrar çalıştırın");
          const disabledRow = new ActionRowBuilder().addComponents(disabledMenu);
          await interaction.editReply({ components: [disabledRow] }).catch(() => {});
        } catch (error) {
          console.error("Collector end error:", error);
        }
      });

    } catch (error) {
      console.error("Command execution error:", error);
      await interaction.editReply({
        content: "Bir hata oluştu, lütfen daha sonra tekrar deneyin.",
        ephemeral: true,
      }).catch(() => {});
    }
  },
};