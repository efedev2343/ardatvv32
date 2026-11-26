const { PermissionsBitField, EmbedBuilder } = require("discord.js");
const db = require("croxydb");

module.exports = {
  name: "giriş-çıkış-kapat",
  description: "Giriş Çıkış Sistemini devre dışı bırakır.",
  type: 1,
  options: [],

  run: async (client, interaction) => {
    if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageChannels)) {
      return await interaction.reply({ 
        content: "<:carpi:1573710006044590201>" + "  | Bu komutu kullanabilmek için **Kanalları Yönet** yetkisine sahip olmalısın!", 
        ephemeral: true 
      }).catch(() => {});
    }

    const kanalID = db.get(`hgbb_${interaction.guild.id}`);
    
    if (!kanalID) {
      return await interaction.reply({ 
        content: "⚠️" + "  | Giriş çıkış sistemi zaten kapalı!", 
        ephemeral: true 
      }).catch(() => {});
    }

    db.delete(`hgbb_${interaction.guild.id}`);
    db.delete(`hgbb1_${interaction.guild.id}`);

    const embed = new EmbedBuilder()
      .setColor("Random")
      .setTitle("<:dev:1572351739561119744>" + " Giriş Çıkış Sistemi Kapatıldı!")
      .setDescription(`<a:onay_2:1572348789304332470>  | **${interaction.guild.name}** sunucusunda giriş çıkış mesajları kapatıldı!`)
      .setFooter({ text: "Sistemi tekrar açmak için giriş-çıkış-ayarla komutunu kullanabilirsiniz." });

    await interaction.reply({ embeds: [embed] }).catch(() => {});
  }
};
