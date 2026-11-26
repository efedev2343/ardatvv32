// destek.js
const { EmbedBuilder } = require('discord.js');
const config = require("../config.json");

module.exports = {
  name: 'destek',
  description: 'Sunucu destek linkini paylaşır.',
  
  run: async (client, interaction) => {
    try {
      const embed = new EmbedBuilder()
        .setTitle("<:dev:1572351739561119744>" + ' **Destek İhtiyacınız Var mı?** ' + "<:dev:1572351739561119744>")
        .setDescription('**Merhaba!** ' + "<:oyun:1573710158490767503>" + '\n\nEğer herhangi bir sorun yaşıyorsanız veya bir konuda yardıma ihtiyacınız varsa, doğru yerdesiniz! Biz buradayız ve size yardımcı olmaktan mutluluk duyarız. ' + "<:oyun:1573710158490767503>" + '\n\nBize her zaman ulaşabilirsiniz. Sorularınızı sormak veya önerilerinizi iletmek için destek sunucumuza katılmayı unutmayın!')
        .addFields(
          { name: "📰" + ' **Destek Sunucusu Bağlantısı**', value: `[Buraya Tıklayın ve Bize Katılın!](${config["desteksunucu"]})` },
          { name: "📰" + ' **Neler Yapabilirsiniz?**', value: '• Sorularınızı sorabilirsiniz.\n• Önerilerinizi iletebilirsiniz.\n• Diğer topluluk üyeleriyle etkileşime geçebilirsiniz.\n• Eğlenceli etkinliklere katılabilirsiniz!' },
          { name: "⚠️" + '  **Hata Alıyorsanız:**', value: `Bot ile ilgili bir sorun yaşıyorsanız, lütfen destek almak için [buraya tıklayarak sunucumuza katılın!](${config["desteksunucu"]})` },
          { name: "📰" + ' **Öneri Yapmak İçin:**', value: 'Öneri yapmak için `/öneri <öneriniz>` yazabilirsiniz.' }, // Öneri komutu hakkında bilgi
          { name: "📰" + ' **Bot ile İletişim:**', value: 'Botumuzla etkileşimde bulunarak çeşitli komutları kullanabilirsiniz. Öneri veya destek almak için her zaman buradayız!' } // Bot ile etkileşim bilgisi
        )
        .setColor('#3498db')
        .setFooter({ text: '🎮 Sizin için buradayız!' })
        .setTimestamp();

      await interaction.reply({ embeds: [embed] }).catch(() => {});
    } catch (error) {
      console.error(error); // Hatanın detaylarını konsola yazdır
      await interaction.reply(`Bir hata oluştu, lütfen daha sonra tekrar deneyin. Eğer sorun devam ederse, [destek sunucumuza katılmayı unutmayın!](${config["desteksunucu"]})`).catch(() => {}); // Kullanıcıya hata mesajı
    }
  }
};
