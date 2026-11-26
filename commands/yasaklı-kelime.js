const { Client, EmbedBuilder, PermissionsBitField } = require("discord.js");
const db = require('croxydb');

module.exports = {
  name: "yasaklı-kelime",
  description: 'Yasaklı kelimeyi ayarlarsınız ya da sıfırlarsınız!',
  type: 1,
  options: [
    {
      name: "kelime",
      description: "Lütfen bir kelime girin (Yasaklı kelimeyi ayarlamak için)!",
      type: 3,
      required: false,
    },
    {
      name: "sıfırla",
      description: "Yasaklı kelimeyi sıfırlamak için bunu işaretleyin!",
      type: 5,
      required: false,
    },
  ],

  run: async (client, interaction) => {
    if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageMessages)) 
      return await interaction.reply({ content: "<:carpi:1573710006044590201>" + "  | Mesajları Yönet Yetkin Yok!", ephemeral: true }).catch(() => {});

    const kelime = interaction.options.getString("kelime");
    const sıfırla = interaction.options.getBoolean("sıfırla");

    if (sıfırla) {
      db.delete(`yasaklı_kelime_${interaction.guild.id}`);
      return await interaction.reply({ content: "<a:onay_2:1572348789304332470>" + "  | Başarıyla yasaklı kelime sistemini sıfırladım!" }).catch(() => {});
    }
    if (kelime) {
      db.push(`yasaklı_kelime_${interaction.guild.id}`, kelime);
      return await interaction.reply({ content: `<a:onay_2:1572348789304332470>  | Başarıyla yasaklı kelimeyi **${kelime}** olarak ayarladım!` }).catch(() => {});
    }

    return await interaction.reply({ content: "<:carpi:1573710006044590201>" + "  | Lütfen bir kelime girin veya yasaklı kelimeyi sıfırlayın!" }).catch(() => {});
  },
};