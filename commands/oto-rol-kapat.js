const { EmbedBuilder, PermissionsBitField } = require("discord.js");
const db = require("croxydb");

module.exports = {
  name: "oto-rol-kapat",
  description: "Oto-Rol sistemini devre dışı bırakır ve ilgili verileri temizler.",
  type: 1,
  options: [],
  run: async (client, interaction) => {
 
    if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageRoles)) {
      return await interaction.reply({
        content: "<:carpi:1573710006044590201>" + "  | Rolleri Yönet yetkiniz yok!",
        ephemeral: true,
      }).catch(() => {});
    }

   
    const otoRolVerisi = db.fetch(`otorol_${interaction.guild.id}`);
    const botRolVerisi = db.fetch(`botrol_${interaction.guild.id}`);

    if (!otoRolVerisi || !botRolVerisi) {
      return await interaction.reply({
        content: "⚠️" + "  | Oto-rol sistemi zaten kapalı veya veriler bulunamadı.",
        ephemeral: true,
      }).catch(() => {});
    }

    db.delete(`otorol_${interaction.guild.id}`);
    db.delete(`botrol_${interaction.guild.id}`);

   
    const embed = new EmbedBuilder()
      .setColor("Green")
      .setTitle("Oto-Rol Sistemi Kapatıldı!")
      .setDescription("<a:onay_2:1572348789304332470>" + "  | Oto-Rol başarıyla devre dışı bırakıldı ve tüm ayarlar silindi.")
      .setFooter({
        text: "Oto-rol sistemi hakkında daha fazla bilgi için yardım komutlarına bakabilirsiniz.",
      });

    await interaction.reply({ embeds: [embed] }).catch(() => {});
  },
};
