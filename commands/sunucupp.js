const {
    Client,
    EmbedBuilder,
    PermissionsBitField,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle
  } = require("discord.js");
  
  module.exports = {
    name: "sunucupp",
    description: "Sunucunun avatarını gösterir!",
    type: 1,
    options: [],
  
    run: async (client, interaction) => {
      const icon = interaction.guild.iconURL({ dynamic: true, size: 4096 });
  
      if (!icon) {
        return await interaction.reply({
          content: "<:carpi:1573710006044590201>" + " Bu sunucunun bir simgesi yok!",
          ephemeral: true,
        }).catch(() => {});
      }
  
      const embed = new EmbedBuilder()
        .setColor("#ff66cc")
        .setTitle(`<:tac:1573708100500721726> ${interaction.guild.name} • Sunucu Avatarı`)
        .setDescription(`<:link:1573709734693961859> [Avatar Bağlantısı](${icon})\n<:oyun:1573710158490767503> Sunucu simgesine bir göz atalım:`)
        .setImage(icon)
        .setFooter({
          text: `Sunucu ID: ${interaction.guild.id} | Üye Sayısı: ${interaction.guild.memberCount}`,
          iconURL: client.user.displayAvatarURL()
        })
        .setTimestamp();
  
      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setLabel("<:link:1573709734693961859>" + " Avatarı Yeni Sekmede Aç")
          .setStyle(ButtonStyle.Link)
          .setURL(icon)
      );
  
      await interaction.reply({
        embeds: [embed],
        components: [row],
      }).catch(() => {});
    },
  };
  