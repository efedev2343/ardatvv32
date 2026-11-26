const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");

const OWNER_IDS = [require("../config.json")["sahip"]];
const ITEMS_PER_PAGE = 10;

module.exports = {
  name: "sunucular",
  description: "Botun bulunduğu sunucuları listeler ve davet bağlantılarını gösterir.",
  type: 1,

  run: async (client, interaction) => {
    if (!OWNER_IDS.includes(interaction.user.id)) {
      return await interaction.reply({
        content: "<:carpi:1573710006044590201>  Bu komutu sadece bot sahibi kullanabilir!",
        ephemeral: true,
      }).catch(() => {});
    }

    // Her sunucu için davet isteği atıldığı için 3 saniye aşılabiliyor.
    // interaction'ı hemen defer edip editReply ile gönderiyoruz (10062 önlenir).
    await interaction.deferReply({ ephemeral: true }).catch(() => {});

    try {
      const guilds = Array.from(client.guilds.cache.values());

      if (guilds.length === 0) {
        return await interaction.editReply({
          content: "<:carpi:1573710006044590201>  Bot hiçbir sunucuda bulunmuyor.",
        }).catch(() => {});
      }

      let page = 0;
      const totalPages = Math.ceil(guilds.length / ITEMS_PER_PAGE);

      const createEmbed = async (page) => {
        const start = page * ITEMS_PER_PAGE;
        const end = start + ITEMS_PER_PAGE;
        const currentPageGuilds = guilds.slice(start, end);

        const embedDescription = await Promise.all(
          currentPageGuilds.map(async (guild) => {
            let inviteLink = "<:carpi:1573710006044590201>  **Davet bağlantısı oluşturulamıyor.** (Yetki eksikliği)";
            try {
              if (guild.members.me?.permissions.has("CreateInstantInvite")) {
                const invites = await guild.invites.fetch().catch(() => null);
                if (invites && invites.size > 0) {
                  inviteLink = invites.first().url;
                } else {
                  const firstTextChannel = guild.channels.cache.find(c => c.isTextBased());
                  if (firstTextChannel) {
                    const newInvite = await firstTextChannel.createInvite({ maxAge: 0, maxUses: 0 });
                    inviteLink = newInvite.url;
                  }
                }
              }
            } catch (err) {
              console.error(`Sunucu (${guild.name}) için davet linki alınamadı:`, err.message);
            }

            return `**${guild.name}** (${guild.id}) - Üye Sayısı: **${guild.memberCount}**\n[🔗 Davet Linki](${inviteLink})`;
          })
        );

        return new EmbedBuilder()
          .setTitle("📰 Botun Bulunduğu Sunucular")
          .setColor("#00FF00")
          .setDescription(embedDescription.join("\n\n") || "Bot hiçbir sunucuda bulunmuyor.")
          .setFooter({ text: `Toplam Sunucu Sayısı: ${guilds.length} | Sayfa ${page + 1} / ${totalPages}` });
      };

      const buildButtons = () => new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId("previous")
          .setLabel("🔗 Önceki")
          .setStyle(ButtonStyle.Primary)
          .setDisabled(page === 0),
        new ButtonBuilder()
          .setCustomId("next")
          .setLabel("🔗 Sonraki")
          .setStyle(ButtonStyle.Primary)
          .setDisabled(page === totalPages - 1)
      );

      const msg = await interaction.editReply({
        embeds: [await createEmbed(page)],
        components: [buildButtons()],
      });

      const filter = (i) => i.user.id === interaction.user.id;
      const collector = msg.createMessageComponentCollector({ filter, time: 60000 });

      collector.on("collect", async (i) => {
        if (i.customId === "next" && page < totalPages - 1) page++;
        else if (i.customId === "previous" && page > 0) page--;
        else return await i.deferUpdate().catch(() => {});

        await i.update({
          embeds: [await createEmbed(page)],
          components: [buildButtons()],
        }).catch(() => {});
      });

      collector.on("end", async () => {
        await msg.edit({
          components: [new ActionRowBuilder().addComponents(
            new ButtonBuilder()
              .setCustomId("previous")
              .setLabel("🔗 Önceki")
              .setStyle(ButtonStyle.Primary)
              .setDisabled(true),
            new ButtonBuilder()
              .setCustomId("next")
              .setLabel("🔗 Sonraki")
              .setStyle(ButtonStyle.Primary)
              .setDisabled(true)
          )],
        }).catch(() => {});
      });
    } catch (error) {
      console.error("Sunucular listelenirken hata oluştu:", error);
      await interaction.editReply({
        content: "<:carpi:1573710006044590201>  Sunucular listelenirken bir hata oluştu!",
      }).catch(() => {});
    }
  },
};
