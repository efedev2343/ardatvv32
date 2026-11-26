const { EmbedBuilder, PermissionsBitField } = require("discord.js");
const db = require("croxydb");

module.exports = {
  name: "oto-tag",
  description: "Sunucuya giren üyelere otomatik tag verir.",
  type: 1,
  options: [
    {
      name: "tag",
      description: "Lütfen bir tag girin (örnek: [TAG] veya kullanıcı adı formatı).",
      type: 3,
      required: true,
    },
  ],
  run: async (client, interaction) => {
    
    if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageNicknames)) {
      return await interaction.reply({
        content: "<:carpi:1573710006044590201>" + "  | İsimleri Yönet yetkiniz yok!",
        ephemeral: true,
      }).catch(() => {});
    }

    
    const tag = interaction.options.getString("tag");

  
    db.set(`ototag_${interaction.guild.id}`, tag);

    
    const embed = new EmbedBuilder()
      .setColor("Blue")
      .setTitle("Oto-Tag Sistemi Başarıyla Ayarlandı!")
      .setDescription(`<a:onay_2:1572348789304332470>  | Sunucuya yeni katılan üyelere başarıyla "${tag}" tag'ı verilecek!`)
      .setFooter({
        text: "Yeni katılan üyeler, bu tag ile etiketlenecektir.",
      });

    await interaction.reply({ embeds: [embed] }).catch(() => {});
  },
};
