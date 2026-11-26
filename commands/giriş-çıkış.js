const { PermissionsBitField, EmbedBuilder } = require("discord.js");
const db = require("croxydb");

module.exports = {
  name: "giriş-çıkış",
  description: "Giriş Çıkış Sistemini Ayarlarsın!",
  type: 1,
  options: [
    {
      name: "giriskanal",
      description: "Üyelerin giriş mesajının atılacağı kanalı seçin!",
      type: 7,
      required: true,
      channel_types: [0],
    },
    {
      name: "cikiskanal",
      description: "Üyelerin çıkış mesajının atılacağı kanalı seçin!",
      type: 7,
      required: true,
      channel_types: [0],
    },
  ],

  run: async (client, interaction) => {
    if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageChannels))
      return await interaction.reply({
        content: "<:carpi:1573710006044590201>  | Kanalları Yönet Yetkin Yok!",
        ephemeral: true
      }).catch(() => {});

    const girisKanal = interaction.options.getChannel("giriskanal");
    const cikisKanal = interaction.options.getChannel("cikiskanal");

    // Düz ID string olarak kaydet - kanalIdAl() fonksiyonu bu formatı destekler
    db.set(`hgbb_${interaction.guild.id}`, girisKanal.id);
    db.set(`hgbb1_${interaction.guild.id}`, cikisKanal.id);

    const embed = new EmbedBuilder()
      .setColor("#5865F2")
      .setTitle("<a:onay_2:1572348789304332470> Giriş Çıkış Sistemi Kuruldu!")
      .setDescription(
        `Giriş çıkış sistemi başarıyla ayarlandı!\n\n` +
        `🟢 **Giriş Kanalı:** <#${girisKanal.id}>\n` +
        `🔴 **Çıkış Kanalı:** <#${cikisKanal.id}>\n\n` +
        `> Üyeler sunucuya katıldığında veya ayrıldığında ilgili kanala canvafy kartı gönderilecek!\n` +
        `> Mesajı özelleştirmek için \`/giriş-çıkış-mesaj\` komutunu kullanabilirsin.`
      )
      .setThumbnail(interaction.guild.iconURL({ dynamic: true }))
      .setFooter({ text: `${interaction.guild.name} • Giriş Çıkış Sistemi`, iconURL: interaction.guild.iconURL({ dynamic: true }) })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] }).catch(() => {});
  },
};
