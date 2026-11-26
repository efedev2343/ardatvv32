const { Client, EmbedBuilder, PermissionsBitField, MessageFlags } = require('discord.js');
const axios = require('axios');

module.exports = {
  name: 'emojiekle',
  description: 'Bir emoji veya resmi (statik veya GIF) sunucuya ekler.',
  type: 1,
  options: [
    {
      name: 'isim',
      description: 'Yeni emojinin ismi (2-32 karakter).',
      type: 3,
      required: true,
    },
    {
      name: 'emoji',
      description: 'Eklenecek emoji (URL veya emoji kodu).',
      type: 3,
      required: true,
    },
  ],

  run: async (client, interaction) => {
    // Kullanıcının yetkilerini kontrol et
    if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageGuildExpressions)) {
      return await interaction.reply({
        content: "<:carpi:1573710006044590201>" + '  **Emoji ekleyemezsiniz!**\n> Gerekli yetki: `Emojileri ve Çıkartmaları Yönet`',
        flags: MessageFlags.Ephemeral
      }).catch(() => {});
    }

    // Botun yetkilerini kontrol et
    if (!interaction.guild.members.me.permissions.has(PermissionsBitField.Flags.ManageGuildExpressions)) {
      return await interaction.reply({
        content: "<:carpi:1573710006044590201>" + '  **Emoji ekleyemiyorum!**\n> Botta gerekli yetki yok: `Emojileri ve Çıkartmaları Yönet`\n> Lütfen yetkileri kontrol edin.',
        flags: MessageFlags.Ephemeral
      }).catch(() => {});
    }

    const emojiName = interaction.options.getString('isim');
    const emojiInput = interaction.options.getString('emoji');

    // Emoji isim kontrolü (2 ile 32 karakter arası, sadece harf, sayı ve alt çizgi)
    if (!/^[a-zA-Z0-9_]{2,32}$/.test(emojiName)) {
      return await interaction.reply({
        content: "<:carpi:1573710006044590201>" + '  **Geçersiz emoji ismi!**\n> İsim **2 ile 32 karakter** arasında olmalı ve sadece harf, sayı veya alt çizgi içermelidir.',
        flags: MessageFlags.Ephemeral
      }).catch(() => {});
    }

    let emojiUrl;
    if (emojiInput.startsWith('http')) {
      emojiUrl = emojiInput;
    } else if (emojiInput.match(/<a?:.+?:\d+>/)) {
      const emojiCode = emojiInput.split(':').pop().replace('>', '');
      emojiUrl = `https://discordapp.com{emojiCode}.${emojiInput.startsWith('<a:') ? 'gif' : 'png'}`;
    } else {
      return await interaction.reply({
        content: "<:carpi:1573710006044590201>" + '  **Geçersiz emoji formatı!**\n> Lütfen geçerli bir emoji kodu veya URL girin.',
        flags: MessageFlags.Ephemeral
      }).catch(() => {});
    }

    try {
      // URL doğrulama
      const response = await axios.head(emojiUrl);
      if (!response.headers['content-type']?.startsWith('image/')) {
        throw new Error('Geçersiz resim formatı');
      }

      // Emoji boyut kontrolü (256KB'dan küçük olmalı)
      const contentLength = parseInt(response.headers['content-length']);
      if (contentLength > 256 * 1024) {
        return await interaction.reply({
          content: '<:carpi:1573710006044590201>  **Emoji boyutu çok büyük!**\n> Maksimum boyut: 256KB',
          flags: MessageFlags.Ephemeral
        }).catch(() => {});
      }

      // Emoji ekleme
      const addedEmoji = await interaction.guild.emojis.create({
        attachment: emojiUrl,
        name: emojiName,
      });

      const embed = new EmbedBuilder()
        .setTitle('<a:onay_2:1572348789304332470>  Emoji Başarıyla Eklendi!')
        .setDescription(`**${emojiName}** adlı emoji oluşturuldu!\n${addedEmoji} \`${addedEmoji}\``)
        .setThumbnail(addedEmoji.url)
        .setColor('#00ff00')
        .setFooter({
          text: `${interaction.user.tag} tarafından eklendi`,
          iconURL: interaction.user.avatarURL()
        })
        .setTimestamp();

      await interaction.reply({ embeds: [embed] }).catch(() => {});
    } catch (error) {
      console.error('Emoji ekleme hatası:', error);

      let errorMessage = '<:carpi:1573710006044590201>  **Emoji eklenemedi!**\n';
      
      if (error.message.includes('Invalid Form Body')) {
        errorMessage += '> Geçersiz emoji formatı, isim uzunluğu veya boyutu';
      } else if (error.message.includes('Maximum number of emojis reached')) {
        errorMessage += '> Sunucu emoji limiti doldu!';
      } else if (error.code === 'ECONNRESET') {
        errorMessage += '> Ağ bağlantısı hatası, lütfen tekrar deneyin';
      } else if (error.message === 'Geçersiz resim formatı') {
        errorMessage += '> URL geçersiz bir resim içeriyor';
      } else if (error.response?.status === 404) {
        errorMessage += '> Emoji URL\'si geçersiz veya bulunamadı';
      } else {
        errorMessage += '> Bilinmeyen bir hata oluştu';
      }

      await interaction.reply({ 
        content: errorMessage + '\n> Lütfen bilgileri kontrol edip tekrar deneyin.', 
        flags: MessageFlags.Ephemeral 
      }).catch(() => {});
    }
  },
};
