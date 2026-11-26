const { ActivityType, EmbedBuilder } = require('discord.js');
const db = require('croxydb');
const config = require('../config.json');
const { bakim } = require('../function/functions');

// Bot açılış mesajının gönderileceği kanal (config'den de geçirilebilir)
const ACILIS_KANAL_ID = config.aktif_kanal_id || '1573786066111041546';

module.exports = {
  name: 'ready',
  once: true,

  run: async (client) => {
    console.log(`${client.user.tag} Aktif! <a:onay_2:1572348789304332470>`); // Bot aktif olduğunda konsola basılır

    // Bakım modu açıksa açılışta da dnd görün
    if (bakim.oku().aktif) {
      client.user.setPresence({
        status: 'dnd',
        activities: [{ name: 'Bakım Modu Aktif', type: ActivityType.Playing }],
      });
    } else {
      client.user.setPresence({
        activities: [{ name: "/Yardım", type: ActivityType.Custom }],
        status: 'online',
      });
    }

    try {
      
      const botStartTime = Date.now();
      db.set('botAcilis_', botStartTime);


      const activities = [
        { name: "/yardım", type: ActivityType.Playing },
        { name: "Gelişmiş Güvenlik Sistemleriyle Sunucunu Güvene Al", type: ActivityType.Playing },
        { name: "Moderasyon Sistemleriyle Sunucunu Kolay Yönet", type: ActivityType.Playing },
      ];

      
      const setRandomActivity = () => {
        const activity = activities[Math.floor(Math.random() * activities.length)];
        client.user.setPresence({ activities: [activity], status: 'online' });
      };

  
      const updateActivityWithCounts = () => {
        const guildCount = client.guilds.cache.size;
        const memberCount = client.guilds.cache.reduce((acc, guild) => acc + guild.memberCount, 0);
        const currentActivity = { name: `Sunucu: ${guildCount} | Üye: ${memberCount}`, type: ActivityType.Playing };
        client.user.setPresence({ activities: [currentActivity], status: 'online' });
      };

     
      // Bakım modunda activity döndürme, dnd durumunu bozmasın
      if (!bakim.oku().aktif) {
        setRandomActivity();
        setInterval(() => {
          if (bakim.oku().aktif) return;
          Math.random() < 0.5 ? setRandomActivity() : updateActivityWithCounts();
        }, 10000);
      }

      
      const channel = await client.channels.fetch(ACILIS_KANAL_ID).catch(() => null);

      if (!channel || !channel.isTextBased()) {
        console.error(`Açılış mesajı kanalı bulunamadı veya yazılamaz: ${ACILIS_KANAL_ID}`);
        return;
      }

     
      const startDate = new Date(botStartTime);
      const formattedDate = startDate.toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul', hour12: false });

     
      const startupEmbed = new EmbedBuilder()
        .setTitle(":tada: Bot Aktif :tada:")
        .setDescription(`**Bot başarıyla aktif oldu!**\n\nHerhangi bir yardım için /yardım komutunu kullanabilirsiniz.\nAktif olduğu tarih ve saat: **${formattedDate}**\nToplam Sunucu: ${client.guilds.cache.size}\nToplam Üye: ${client.guilds.cache.reduce((acc, guild) => acc + guild.memberCount, 0)}`)
        .setColor("#00FF00")
        .setThumbnail(client.user.displayAvatarURL())
        .setTimestamp()
        .setFooter({ text: 'Bot tarafından gönderildi', iconURL: client.user.displayAvatarURL() });

      await channel.send({ embeds: [startupEmbed] }).catch((err) => {
        console.error('Açılış mesajı gönderilemedi:', err.message);
      });


    } catch (error) {
      console.error("Bot hazır olurken bir hata oluştu:", error);

      
      const errorChannelId = config.hata_kanal_id || '1276899166701752320';
      const errorChannel = await client.channels.fetch(errorChannelId).catch(() => null);

      if (errorChannel) {
        const errorEmbed = new EmbedBuilder()
          .setTitle("<:carpi:1573710006044590201>" + " Hata")
          .setDescription(`Bot başlama mesajı gönderilirken bir hata oluştu:\n\`${error.message}\``)
          .setColor("Red")
          .setTimestamp();

        await errorChannel.send({ embeds: [errorEmbed] }).catch(() => {});
      }
    }
  }
};
