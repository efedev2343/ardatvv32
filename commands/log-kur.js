const { ChannelType, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");
const db = require('croxydb');

const LOG_KANALLARI = [
  { name: "mesaj-log", dbKey: "mesaj-log" },
  { name: "kanal-log", dbKey: "kanal-log" },
  { name: "rol-log", dbKey: "rol-log" },
  { name: "emoji-log", dbKey: "emoji-log" },
  { name: "sunucu-log", dbKey: "sunucu-log" },
  { name: "ceza-log", dbKey: "ceza-log" },
  { name: "ses-log", dbKey: "ses-log" },
  { name: "gelen-giden-log", dbKey: "gelen-giden-log" }
];

const kategoriKey = (guildId) => `log-kategori_${guildId}`;

const logKur = {
  name: "log-kur",
  description: 'Otomatik log kanallarını kurarsın!',
  type: 1,
  options: [],
  run: async (client, interaction) => {
    await interaction.deferReply().catch(() => {});

    if (interaction.user.id !== interaction.guild.ownerId) {
      return await interaction.editReply("<:carpi:1573710006044590201> | Bu komutu sadece **sunucu sahibi** kullanabilir!").catch(() => {});
    }

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('logkuronay_' + interaction.user.id)
        .setLabel('Onayla')
        .setEmoji("1039607067729727519")
        .setStyle(ButtonStyle.Success),
      new ButtonBuilder()
        .setCustomId('logkurred_' + interaction.user.id)
        .setLabel('İptal')
        .setEmoji("1040649840394260510")
        .setStyle(ButtonStyle.Danger),
    );

    const embed = new EmbedBuilder()
      .setDescription(`<:log:1572349503028068474> | Log kanallarını kurmak istediğinden emin misin?`);

    await interaction.editReply({ embeds: [embed], components: [row] }).catch(() => {});

    const filter = i => i.customId.startsWith('logkur') && i.user.id === interaction.user.id;
    const collector = interaction.channel.createMessageComponentCollector({ filter, time: 60000 });

    collector.on('collect', async i => {
      await i.deferUpdate().catch(() => {});

      if (i.customId === 'logkuronay_' + interaction.user.id) {
        try {
          const mevcutMesajLogId = db.get(`mesaj-log_${interaction.guild.id}`);
          if (mevcutMesajLogId && interaction.guild.channels.cache.has(mevcutMesajLogId)) {
            return await i.editReply({
              content: `<a:onay_2:1572348789304332470> | Log sistemi bu sunucuda **zaten kurulu**, yeni kanal oluşturulmadı.\n> Mevcut mesaj log kanalı: <#${mevcutMesajLogId}>`,
              embeds: [], components: []
            }).catch(() => {});
          }

          const kategori = await interaction.guild.channels.create({
            name: "▬▬ LOGLAR ▬▬",
            type: ChannelType.GuildCategory
          });
          db.set(kategoriKey(interaction.guild.id), kategori.id);

          await kategori.permissionOverwrites.create(kategori.guild.roles.everyone, { ViewChannel: false });

          for (const channelInfo of LOG_KANALLARI) {
            const channel = await interaction.guild.channels.create({
              name: channelInfo.name,
              type: ChannelType.GuildText,
              parent: kategori.id
            });
            db.set(`${channelInfo.dbKey}_${interaction.guild.id}`, channel.id);
          }

          await i.editReply({ content: `<a:onay_2:1572348789304332470> | Log kanalları başarıyla kuruldu!`, embeds: [], components: [] }).catch(() => {});
        } catch (error) {
          console.error(error);
          await i.editReply({ content: `<:carpi:1573710006044590201> | Log kanalları kurulurken bir hata oluştu.`, embeds: [], components: [] }).catch(() => {});
        }
      } else if (i.customId === 'logkurred_' + interaction.user.id) {
        await i.editReply({ content: `<a:onay_2:1572348789304332470> | Log kurma işlemi iptal edildi!`, embeds: [], components: [] }).catch(() => {});
      }
    });

    collector.on('end', collected => {
      if (collected.size === 0) {
        interaction.editReply({ content: `<:carpi:1573710006044590201> | Zaman aşımına uğradı, işlem iptal edildi.`, embeds: [], components: [] }).catch(() => {});
      }
    });
  }
};

const logSifirla = {
  name: "log-sıfırla",
  description: 'Log kanallarını ve kayıtlarını siler!',
  type: 1,
  options: [],
  run: async (client, interaction) => {
    await interaction.deferReply().catch(() => {});

    if (interaction.user.id !== interaction.guild.ownerId) {
      return await interaction.editReply("<:carpi:1573710006044590201> | Bu komutu sadece **sunucu sahibi** kullanabilir!").catch(() => {});
    }

    const kategoriId = db.get(kategoriKey(interaction.guild.id));
    const kayitVar = !!kategoriId || LOG_KANALLARI.some(k => db.get(`${k.dbKey}_${interaction.guild.id}`));
    if (!kayitVar) {
      return await interaction.editReply("<:carpi:1573710006044590201> | Bu sunucuda sıfırlanacak log kaydı bulunamadı.").catch(() => {});
    }

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('logsifirlaonay_' + interaction.user.id)
        .setLabel('Evet, sil')
        .setEmoji("1040649840394260510")
        .setStyle(ButtonStyle.Danger),
      new ButtonBuilder()
        .setCustomId('logsifirlaiptal_' + interaction.user.id)
        .setLabel('İptal')
        .setEmoji("1039607067729727519")
        .setStyle(ButtonStyle.Success),
    );

    const embed = new EmbedBuilder()
      .setColor("#ED4245")
      .setDescription(`<:log:1572349503028068474> | **Tüm log kanalları ve kayıtları silinecek.** Bu işlem geri alınamaz. Onaylıyor musun?`);

    await interaction.editReply({ embeds: [embed], components: [row] }).catch(() => {});

    const filter = i => i.customId.startsWith('logsifirla') && i.user.id === interaction.user.id;
    const collector = interaction.channel.createMessageComponentCollector({ filter, time: 60000 });

    collector.on('collect', async i => {
      await i.deferUpdate().catch(() => {});

      if (i.customId === 'logsifirlaiptal_' + interaction.user.id) {
        return await i.editReply({ content: `<a:onay_2:1572348789304332470> | Log sıfırlama iptal edildi.`, embeds: [], components: [] }).catch(() => {});
      }

      try {
        let silinen = 0;

        if (kategoriId) {
          const kategori = await interaction.guild.channels.fetch(kategoriId).catch(() => null);
          if (kategori) {
            for (const child of [...kategori.children.cache.values()]) {
              await child.delete().catch(() => {});
              silinen++;
            }
            await kategori.delete().catch(() => {});
            silinen++;
          }
        }

        for (const k of LOG_KANALLARI) {
          const key = `${k.dbKey}_${interaction.guild.id}`;
          const channelId = db.get(key);
          if (channelId && !kategoriId) {
            const ch = await interaction.guild.channels.fetch(channelId).catch(() => null);
            if (ch) { await ch.delete().catch(() => {}); silinen++; }
          }
          db.delete(key);
        }
        db.delete(kategoriKey(interaction.guild.id));

        await i.editReply({
          content: `<a:onay_2:1572348789304332470> | Log sistemi sıfırlandı. ${silinen} kanal/kategori silindi, tüm kayıtlar temizlendi.`,
          embeds: [], components: []
        }).catch(() => {});
      } catch (error) {
        console.error(error);
        await i.editReply({ content: `<:carpi:1573710006044590201> | Log sıfırlanırken bir hata oluştu.`, embeds: [], components: [] }).catch(() => {});
      }
    });

    collector.on('end', collected => {
      if (collected.size === 0) {
        interaction.editReply({ content: `<:carpi:1573710006044590201> | Zaman aşımına uğradı, işlem iptal edildi.`, embeds: [], components: [] }).catch(() => {});
      }
    });
  }
};

// İki slash komut tek dosyada
module.exports = [logKur, logSifirla];
