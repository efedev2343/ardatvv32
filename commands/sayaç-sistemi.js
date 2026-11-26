const { PermissionsBitField, EmbedBuilder, ChannelType, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const db = require('croxydb');

const sayaç = {
  name: 'sayaç',
  description: 'Sunucuda sayaç sistemini ayarlar.',
  type: 1,
  options: [
    {
      name: 'kanal',
      description: 'Sayaç bildiriminin yapılacağı kanal',
      type: 7,
      required: true,
      channel_types: [ChannelType.GuildText]
    },
    {
      name: 'sayı',
      description: 'Sayaç hedef sayısı',
      type: 4,
      required: true
    }
  ],

  run: async (client, interaction) => {
    if (!interaction.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return await interaction.reply({ content: 'Bu komutu kullanmak için **Yönetici** yetkisine sahip olmalısın.', ephemeral: true }).catch(() => {});
    }

    const kanal = interaction.options.getChannel('kanal');
    const sayi = interaction.options.getInteger('sayı');
    const üyeSayısı = interaction.guild.memberCount;

    if (sayi < üyeSayısı) {
      return await interaction.reply({
        content: `Girdiğiniz sayı, sunucudaki mevcut üye sayısından büyük olmalıdır. Mevcut üye sayısı: **${üyeSayısı}**`,
        ephemeral: true
      }).catch(() => {});
    }

    db.set(`sayac_${interaction.guild.id}`, {
      sayi: sayi,
      kanal: kanal.id
    });

    const embed = new EmbedBuilder()
      .setAuthor({ name: interaction.user.tag, iconURL: interaction.user.displayAvatarURL({ dynamic: true }) })
      .setColor('Red')
      .setDescription(`╔▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
║
║ • Ayarlanan Kanal: ${kanal}
║
║ • Ayarlanan Sayı: ${sayi}
║
║ • Sayaç Sistemi Aktif Edildi, Hedefimize Ulaşmak İçin **${sayi - üyeSayısı}** Kişi Kaldı 
║
╚▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬`)
      .setFooter({ text: `${client.user.username} Sayaç Sistemi`, iconURL: client.user.displayAvatarURL({ dynamic: true }) })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] }).catch(() => {});
  }
};

const sayaçSıfırla = {
  name: 'sayaç-sıfırla',
  description: 'Sayaç sistemini sıfırlar ve kayıtlarını siler.',
  type: 1,
  options: [],

  run: async (client, interaction) => {
    if (!interaction.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return await interaction.reply({ content: 'Bu komutu kullanmak için **Yönetici** yetkisine sahip olmalısın.', ephemeral: true }).catch(() => {});
    }

    const dbKey = `sayac_${interaction.guild.id}`;
    const mevcut = db.get(dbKey);
    if (!mevcut) {
      return await interaction.reply({
        content: '<:carpi:1573710006044590201> | Bu sunucuda sıfırlanacak sayaç kaydı bulunamadı.',
        ephemeral: true
      }).catch(() => {});
    }

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('sayacsifirlaonay_' + interaction.user.id)
        .setLabel('Evet, sıfırla')
        .setEmoji('1040649840394260510')
        .setStyle(ButtonStyle.Danger),
      new ButtonBuilder()
        .setCustomId('sayacsifirlaiptal_' + interaction.user.id)
        .setLabel('İptal')
        .setEmoji('1039607067729727519')
        .setStyle(ButtonStyle.Success),
    );

    const embed = new EmbedBuilder()
      .setColor('#ED4245')
      .setDescription(`<:carpi:1573710006044590201> | **Sayaç sistemi sıfırlanacak.**\n> Hedef: **${mevcut.sayi}**\n> Kanal: <#${mevcut.kanal}>\n\nBu işlem geri alınamaz. Onaylıyor musun?`);

    await interaction.reply({ embeds: [embed], components: [row], ephemeral: true }).catch(() => {});

    const filter = i => i.customId.startsWith('sayacsifirla') && i.user.id === interaction.user.id;
    const collector = interaction.channel.createMessageComponentCollector({ filter, time: 60000 });

    collector.on('collect', async i => {
      await i.deferUpdate().catch(() => {});

      if (i.customId === 'sayacsifirlaiptal_' + interaction.user.id) {
        return await i.editReply({
          content: '✅ | Sayaç sıfırlama iptal edildi.', embeds: [], components: []
        }).catch(() => {});
      }

      try {
        db.delete(dbKey);
        await i.editReply({
          content: '✅ | Sayaç sistemi sıfırlandı, kayıtlar temizlendi.', embeds: [], components: []
        }).catch(() => {});
      } catch (error) {
        console.error('Sayaç sıfırlama hatası:', error);
        await i.editReply({
          content: '<:carpi:1573710006044590201> | Sayaç sıfırlanırken bir hata oluştu.', embeds: [], components: []
        }).catch(() => {});
      }
    });

    collector.on('end', collected => {
      if (collected.size === 0) {
        interaction.editReply({
          content: '<:carpi:1573710006044590201> | Zaman aşımına uğradı, işlem iptal edildi.', embeds: [], components: []
        }).catch(() => {});
      }
    });
  }
};

// İki slash komut tek dosyada
module.exports = [sayaç, sayaçSıfırla];
