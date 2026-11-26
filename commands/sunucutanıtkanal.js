const { Client, PermissionsBitField } = require("discord.js");
const db = require("croxydb");

module.exports = {
  name: "bump-kanal-ayarla",
  description: "Sunucuda tanıtım yapılacak kanalı ayarlayın!",
  type: 1,
  options: [
    {
      name: 'kanal',
      description: 'Tanıtım yapılacak kanalı seçin.',
      type: 7, // CHANNEL tipi
      required: true,
    },
  ],

  run: async (client, interaction) => {
    if (!interaction.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return await interaction.reply({ content: "<:carpi:1573710006044590201>" + "  | Bu komutu kullanmak için yönetici yetkisine sahip olmalısınız!", ephemeral: true }).catch(() => {});
    }

    const channel = interaction.options.getChannel('kanal');
    if (!channel || channel.type !== 0) {
      return await interaction.reply({ content: "<:carpi:1573710006044590201>" + "  | Lütfen geçerli bir metin kanalı seçin!", ephemeral: true }).catch(() => {});
    }

    // Sunucuya özel kanal ID'sini veritabanında kaydediyoruz
    db.set(`tanıtChannel_${interaction.guild.id}`, channel.id);

    await interaction.reply({ content: `<a:onay_2:1572348789304332470>  | Tanıtım kanalı başarıyla **${channel.name}** olarak ayarlandı! Bu kanal bu sunucuda kullanılacak.`, ephemeral: true }).catch(() => {});
  },
};