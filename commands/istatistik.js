const { EmbedBuilder } = require("discord.js");
const config = require("../config.json");
const moment = require("moment");
require("moment-duration-format");

module.exports = {
  name: "istatistik",
  description: "Botun gelişmiş istatistiklerini gösterir",
  type: 1,
  options: [],

  run: async (client, interaction) => {
    const uptime = moment
      .duration(client.uptime)
      .format("D [gün], H [saat], m [dakika], s [saniye]");

    // Kullanıcı sayısını hesapla
    let totalUsers = 0;
    client.guilds.cache.forEach((guild) => {
      totalUsers += guild.memberCount || 0;
    });

    const embed = new EmbedBuilder()
      .setColor("#5865F2")
      .setTitle("📰" + " Bot İstatistikleri")
      .setThumbnail(client.user.displayAvatarURL())
      .addFields(
        {
          name: "⏰" + " Çalışma Süresi",
          value: uptime,
          inline: true
        },
        {
          name: "📰" + " Bellek Kullanımı",
          value: `${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2)} MB`,
          inline: true
        },
        {
          name: "<:uye:1573466419541180436>" + " Toplam Kullanıcı",
          value: totalUsers.toLocaleString(),
          inline: true
        },
        {
          name: "<:link:1573709734693961859>" + " Sunucu Sayısı",
          value: client.guilds.cache.size.toLocaleString(),
          inline: true
        },
        {
          name: "<a:bildirim:1573708365920469072>" + " Kanal Sayısı",
          value: client.channels.cache.size.toLocaleString(),
          inline: true
        },
        {
          name: "<a:bildirim:1573708365920469072>" + " Ping",
          value: `${client.ws.ping} ms`,
          inline: true
        },
        {
          name: "<:dev:1572351739561119744>" + " Sistem Bilgileri",
          value: `**OS:** ${process.platform} ${process.arch}\n**Node.js:** ${process.version}\n**Discord.js:** v${require("discord.js").version}`,
          inline: false
        },
        {
          name: "<:tac:1573708100500721726>" + " Bot Sahibi",
          value: `<@${config["sahip"]}>`,
          inline: false
        }
      )
      .setFooter({
        text: `🎮 Hazırlayan: ${config["sahip-adi"]}`,
        iconURL: interaction.user.displayAvatarURL()
      })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] }).catch(() => {});
  }
};
