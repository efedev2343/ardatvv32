const { EmbedBuilder, PermissionsBitField } = require("discord.js");
const db = require("croxydb");

module.exports = {
  name: "oto-tag-kapat",
  description: "Oto-tag sistemini devre dışı bırakır ve ilgili verileri temizler.",
  type: 1,
  options: [],
  run: async (client, interaction) => {

    if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageNicknames)) {
      return await interaction.reply({
        content: "<:carpi:1573710006044590201>" + "  | İsimleri Yönet yetkiniz yok!",
        ephemeral: true,
      }).catch(() => {});
    }

   
    const otoTagVerisi = db.fetch(`ototag_${interaction.guild.id}`);

    if (!otoTagVerisi) {
      return await interaction.reply({
        content: "⚠️" + "  | Oto-tag sistemi zaten kapalı veya veriler bulunamadı.",
        ephemeral: true,
      }).catch(() => {});
    }

 
    db.delete(`ototag_${interaction.guild.id}`);

    
    const embed = new EmbedBuilder()
      .setColor("Red")
      .setTitle("Oto-Tag Sistemi Kapatıldı!")
      .setDescription("<a:onay_2:1572348789304332470>" + "  | Oto-tag başarıyla devre dışı bırakıldı ve ayarlar sıfırlandı.")
      .setFooter({
        text: "Oto-tag sistemini tekrar aktif hale getirebilirsiniz.",
      });

    await interaction.reply({ embeds: [embed] }).catch(() => {});
  },
};
