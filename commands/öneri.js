const { EmbedBuilder, WebhookClient } = require('discord.js');

module.exports = {
  name: 'öneri',
  description: 'Önerinizi paylaşın, öneriniz özel olarak iletilecektir.',
  options: [
    {
      name: 'öneri',
      description: 'Paylaşmak istediğiniz öneri',
      type: 3, // STRING type
      required: true
    }
  ],

  run: async (client, interaction) => {
    const öneri = interaction.options.getString('öneri');

    const webhookURL = 'https://discord.com/api/webhooks/1329114712088252417/QFJN5W54BTXKnG2XmNgLhl7jFCNwm4iGJefEfpKCX0LGZtBtDxFQHidDTcLoigS5Decv';
    const [_, webhookID, webhookToken] = webhookURL.match(/webhooks\/(\d+)\/(.+)/) || [];

    if (!webhookID || !webhookToken) {
      return await interaction.reply({ content: "<:carpi:1573710006044590201>" + '  Webhook bilgileri hatalı veya eksik!', ephemeral: true }).catch(() => {});
    }

    const webhookClient = new WebhookClient({ id: webhookID, token: webhookToken });

    const embed = new EmbedBuilder()
      .setTitle("📰" + ' Yeni Öneri')
      .setDescription(`<a:bildirim:1573708365920469072> **Öneri:** ${öneri}`)
      .addFields(
        { name: "<:uye:1573466419541180436>" + ' Öneren Kullanıcı', value: `${interaction.user.username}`, inline: true },
        { name: "<:dev:1572351739561119744>" + ' Öneri Tarihi', value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: true }
      )
      .setColor('#3498db')
      .setTimestamp();

    try {
      await webhookClient.send({ embeds: [embed] });
      await interaction.reply({ content: "<a:onay_2:1572348789304332470>" + '  Öneriniz başarıyla iletildi!', ephemeral: true }).catch(() => {});
    } catch (error) {
      console.error('Öneri gönderilirken hata oluştu:', error);
      await interaction.reply({ content: "<:carpi:1573710006044590201>" + '  Öneriniz gönderilemedi. Lütfen tekrar deneyin.', ephemeral: true }).catch(() => {});
    }
  }
};
