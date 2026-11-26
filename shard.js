const { ShardingManager, WebhookClient } = require('discord.js');
const config = require('./config.json');

// Webhook artık config.json'dan geliyor. Boşsa gönderim yapılmaz (bot çökmez).
let webhook = null;
try {
  const webhookUrl = config.webhookURL || process.env.WEBHOOK_URL || '';
  if (webhookUrl) webhook = new WebhookClient({ url: webhookUrl });
} catch (err) {
  console.warn('[!] Webhook tanımlanamadı, shard logları sadece konsola yazılacak:', err.message);
}

const gonder = (icerik) => {
  if (!webhook) return;
  webhook.send(icerik).catch(() => {}); // Geçersiz/silınmış webhook botu patlatmasın
};

const manager = new ShardingManager('./index.js', {
  token: config.token,
  totalShards: 1, // Tek shard = tek proses = slash komutlar ve event'ler bir kez tetiklenir
});

manager.on('shardCreate', shard => {
  console.log(`🚀 Shard #${shard.id} başlatılıyor...`);

  shard.on('ready', async () => {
    console.log(`✅ Shard #${shard.id} çalışıyor.`);
    gonder('<a:onay_2:1572348789304332470> **Shard çalışıyor!**');

    try {
      const sunucular = await manager.broadcastEval(c => c.guilds.cache.size);
      const uyeler = await manager.broadcastEval(c => c.users.cache.size);
      const toplamSunucu = sunucular.reduce((a, b) => a + b, 0);
      const toplamUye = uyeler.reduce((a, b) => a + b, 0);

      console.log(`🖥️ Toplam Sunucu: ${toplamSunucu} 👥 Toplam Kullanıcı: ${toplamUye}`);
      gonder(`🖥️ **Toplam Sunucu:** ${toplamSunucu}\n👥 **Toplam Kullanıcı:** ${toplamUye}`);
    } catch (err) {
      console.error('❌ Sunucu veya kullanıcı verisi alınamadı:', err.message);
      gonder(`<:carpi:1573710006044590201> **Hata:** \`\`\`${err.message}\`\`\``);
    }
  });

  shard.on('disconnect', () => {
    console.warn(`⚠️ Shard #${shard.id} bağlantısı koptu.`);
    gonder('⚠️ **Shard bağlantısı koptu.**');
  });

  shard.on('reconnecting', () => {
    console.log(`⏳ Shard #${shard.id} tekrar bağlanıyor.`);
    gonder('⏳ **Shard tekrar bağlanıyor.**');
  });

  shard.on('error', error => {
    console.error(`❌ Shard #${shard.id} hata verdi:`, error.message);
    gonder(`<:carpi:1573710006044590201> **Shard hata verdi!** \`\`\`${error.message}\`\`\``);
  });
});

manager.spawn()
  .then(() => console.log('✅ Tüm shardlar başlatıldı.'))
  .catch(err => console.error('Shard başlatma hatası:', err));
