const { EmbedBuilder, PermissionsBitField } = require("discord.js");
const ms = require("ms");
const db = require("croxydb");

module.exports = {
  name: "timeout",
  description: "Kullanıcıyı belirttiğin süre boyunca susturursun.",
  options: [
    {
      type: 6,
      name: "kullanıcı",
      description: "Kimi susturmamı istersin?",
      required: true
    },
    {
      type: 3,
      name: "süre",
      description: "Ne kadar süre susturmamı istersin? 1m, 1h, 1d gibi bir süre belirt.",
      required: true
    },
    {
      type: 3,
      name: "sebep",
      description: "Üyeye neden timeout atıyorsun?",
      required: true
    }
  ],
  type: 1,

  run: async (client, interaction) => {
    let data = db.get(`timeoutSistemi_${interaction.guild.id}`);

    if (!data) return await interaction.reply({ content: "<:carpi:1573710006044590201>" + "  | **Timeout Sistemi** ayarlanmamış.", ephemeral: true }).catch(() => {});

    let yetkili = data.yetkili;
    let kanal = data.log;

    let channel = client.channels.cache.get(kanal);
    if (!channel) return await interaction.reply({ content: `<:carpi:1573710006044590201>  | **Timeout Sistemi** log kanalı bulunamadı.`, ephemeral: true }).catch(() => {});

    const uyeYetki = new EmbedBuilder()
      .setColor("Red")
      .setDescription(`<:carpi:1573710006044590201>  | Bu komutu kullanabilmek için <@&${yetkili}> rolüne sahip olmalısın!`);

    const botYetki = new EmbedBuilder()
      .setColor("Red")
      .setDescription("<:carpi:1573710006044590201>" + "  | Bunu yapabilmek için yeterli yetkiye sahip değilim.");

    const uyeBulunamadi = new EmbedBuilder()
      .setColor("Red")
      .setDescription("<:carpi:1573710006044590201>" + "  | Belirttiğin üyeyi bulamadım.");

    const pozisyon = new EmbedBuilder()
      .setColor("Red")
      .setDescription("<:carpi:1573710006044590201>" + "  | Kullanıcının rolü benim rolümden yüksek.");

    const pozisyon2 = new EmbedBuilder()
      .setColor("Red")
      .setDescription("<:carpi:1573710006044590201>" + "  | Kullanıcının rolü senin rolünden yüksek.");

    const sunucuSahibi = new EmbedBuilder()
      .setColor("Red")
      .setDescription("<:carpi:1573710006044590201>" + "  | Sunucu sahibini susturamazsın.");

    const kendiniSusturma = new EmbedBuilder()
      .setColor("Red")
      .setDescription("<:carpi:1573710006044590201>" + "  | Kendine neden timeout atmak istersin ki?");

    const botuSusturma = new EmbedBuilder()
      .setColor("Red")
      .setDescription("<:carpi:1573710006044590201>" + "  | Ben bir botum, beni susturup ne yapacaksın?");

    const gecerliSure = new EmbedBuilder()
      .setColor("Red")
      .setDescription("<:carpi:1573710006044590201>" + "  | Susturabilmem için geçerli bir süre girmelisin.");

    const hata = new EmbedBuilder()
      .setColor("Red")
      .setDescription("<:carpi:1573710006044590201>" + "  | Komutu kullanırken bir hata oluştu.");

    const kullanıcı = interaction.options.getMember("kullanıcı");
    const süre = interaction.options.getString("süre");
    const sebep = interaction.options.getString("sebep");

    if (!interaction.member.roles.cache.has(yetkili)) return await interaction.reply({ embeds: [uyeYetki], ephemeral: true }).catch(() => {});

    let me = interaction.guild.members.cache.get(client.user.id);
    if (!me.permissions.has(PermissionsBitField.Flags.ModerateMembers)) return await interaction.reply({ embeds: [botYetki], ephemeral: true }).catch(() => {});

    if (!kullanıcı) return await interaction.reply({ embeds: [uyeBulunamadi], ephemeral: true }).catch(() => {});
    if (interaction.guild.ownerId === kullanıcı.id) return await interaction.reply({ embeds: [sunucuSahibi], ephemeral: true }).catch(() => {});
    if (interaction.user.id === kullanıcı.id) return await interaction.reply({ embeds: [kendiniSusturma], ephemeral: true }).catch(() => {});
    if (client.user.id === kullanıcı.id) return await interaction.reply({ embeds: [botuSusturma], ephemeral: true }).catch(() => {});

    if (interaction.guild.ownerId !== interaction.user.id) {
      if (kullanıcı.roles.highest.position >= interaction.member.roles.highest.position) return await interaction.reply({ embeds: [pozisyon2], ephemeral: true }).catch(() => {});
    }

    if (kullanıcı.roles.highest.position >= me.roles.highest.position) return await interaction.reply({ embeds: [pozisyon], ephemeral: true }).catch(() => {});

    const timeout = ms(süre);
    if (!timeout) return await interaction.reply({ embeds: [gecerliSure], ephemeral: true }).catch(() => {});

    try {
      await kullanıcı.timeout(timeout, sebep);

      const logMessage = new EmbedBuilder()
        .setColor("Yellow")
        .setTitle("<a:onay_2:1572348789304332470>" + "  | Bir Üye Susturuldu!")
        .setDescription(`<@${interaction.user.id}> adlı yetkili <@${kullanıcı.id}> adlı kişiyi **${süre}** boyunca \`${sebep}\` sebebiyle susturdu!`)
        .setTimestamp()
        .setThumbnail(kullanıcı.displayAvatarURL({ dynamic: true }));

      const basarili = new EmbedBuilder()
        .setColor("Green")
        .setDescription(`<a:onay_2:1572348789304332470>  | ${kullanıcı} adlı kullanıcıya **${süre}** süre boyunca timeout atıldı!`);

      await channel.send({ embeds: [logMessage] });
      await interaction.reply({ embeds: [basarili], ephemeral: false }).catch(() => {});
    } catch (error) {
      console.error(error);
      await interaction.reply({ embeds: [hata], ephemeral: true }).catch(() => {});
    }
  }
};
