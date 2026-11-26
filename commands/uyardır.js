const { PermissionsBitField, EmbedBuilder } = require("discord.js");

module.exports = {
  name: "uyandır",
  description: "Kulaklığı kapalı kullanıcıyı sunucudaki sesli kanallarda dolaştırarak uyandırır.",
  type: 1,
  options: [
    {
      name: "kullanıcı",
      description: "Uyandırılacak kullanıcıyı seç.",
      type: 6, // USER
      required: true,
    }
  ],

  run: async (client, interaction) => {
    const targetMember = interaction.options.getMember("kullanıcı");

    // Kullanıcı ses kanalında mı?
    if (!targetMember || !targetMember.voice.channel) {
      return await interaction.reply({
        content: "<:carpi:1573710006044590201>" + " | Bu komut sadece **ses kanalında olan kullanıcılar** için kullanılabilir.",
        ephemeral: true
      }).catch(() => {});
    }

    // Kullanıcının kulaklığı açık mı?
    if (!targetMember.voice.deaf) {
      return await interaction.reply({
        content: "📰" + " | Kullanıcının kulaklığı açık, uyandırmaya gerek yok.",
        ephemeral: true
      }).catch(() => {});
    }

    const originalChannel = targetMember.voice.channel;

    const voiceChannels = interaction.guild.channels.cache
      .filter(c =>
        c.type === 2 &&
        c.id !== originalChannel.id &&
        c.permissionsFor(targetMember).has(PermissionsBitField.Flags.Connect)
      )
      .map(c => c);

    if (voiceChannels.length < 1) {
      return await interaction.reply({
        content: "<:carpi:1573710006044590201>" + " | Kullanıcıyı taşıyabileceğim başka bir ses kanalı bulamıyorum.",
        ephemeral: true
      }).catch(() => {});
    }

    await interaction.reply(`<:link:1573709734693961859> | ${targetMember} kullanıcısı uyandırılıyor...`).catch(() => {});

    for (const channel of voiceChannels) {
      try {
        if (!targetMember.voice.channel) {
          return await interaction.followUp({
            content: "<:carpi:1573710006044590201>" + " | Kullanıcı artık bir sesli kanalda değil.",
            ephemeral: true
          }).catch(() => {});
        }

        await targetMember.voice.setChannel(channel);
        await new Promise(resolve => setTimeout(resolve, 1000));
      } catch {
        return await interaction.followUp({
          content: "<:carpi:1573710006044590201>" + " | Kullanıcı bir sesli kanalda değil.",
          ephemeral: true
        }).catch(() => {});
      }
    }

    try {
      if (targetMember.voice.channel) {
        await targetMember.voice.setChannel(originalChannel);
      }
    } catch {
      return await interaction.followUp({
        content: "<:carpi:1573710006044590201>" + " | Kullanıcı geri taşınamadı çünkü bir sesli kanalda değil.",
        ephemeral: true
      }).catch(() => {});
    }

    const embed = new EmbedBuilder()
      .setColor("Green")
      .setTitle("<a:bildirim:1573708365920469072>" + " Kullanıcı Uyandırıldı")
      .setDescription(`${targetMember} kullanıcısı başarıyla ses kanallarında dolaştırıldı ve geri getirildi.`)
      .setFooter({ text: `İşlemi yapan: ${interaction.user.username}`, iconURL: interaction.user.displayAvatarURL() })
      .setTimestamp();

    await interaction.followUp({ embeds: [embed] }).catch(() => {});
  }
};
