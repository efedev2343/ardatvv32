const { EmbedBuilder, AttachmentBuilder } = require("discord.js");
const db = require("croxydb");
const { WelcomeLeave } = require("canvafy");

function kanalIdAl(deger) {
  if (!deger) return null;
  if (typeof deger === "string") return deger;
  if (typeof deger === "object") return deger.channel || deger.kanal || deger.id || null;
  return null;
}

module.exports = {
  name: "guildMemberRemove",
  run: async (client, member) => {
    try {
      const hgbb1 = db.get(`hgbb1_${member.guild.id}`);
      const kanalId = kanalIdAl(hgbb1);
      console.log(`[çıkış] Event tetiklendi: ${member.user.tag} | kanalId: ${kanalId || 'YOK'}`);
      if (!kanalId) return;

      let kanal = member.guild.channels.cache.get(kanalId);
      if (!kanal) kanal = await member.guild.channels.fetch(kanalId).catch(() => null);
      if (!kanal || !kanal.isTextBased()) {
        console.error(`[çıkış] Kanal bulunamadı veya metin kanalı değil: ${kanalId}`);
        return;
      }

      const botMember = member.guild.members.me || await member.guild.members.fetch(client.user.id).catch(() => null);
      const yetkiVar = !botMember || kanal.permissionsFor(botMember).has(["SendMessages", "AttachFiles"]);
      console.log(`[çıkış] Kanal: #${kanal.name} | botMember: ${!!botMember} | yetki: ${yetkiVar}`);
      if (!yetkiVar) {
        console.error(`[çıkış] Botun #${kanal.name} kanalında mesaj/ek yetkisi yok.`);
        return;
      }

      const memberCount = member.guild.memberCount.toLocaleString("tr-TR");

      // Özel çıkış mesajı var mı kontrol et
      const ozelMesaj = db.get(`sayacmessageCikis_${member.guild.id}`);
      let aciklama;
      if (ozelMesaj) {
        aciklama = ozelMesaj
          .replace(/{guild\.memberCount}/g, memberCount)
          .replace(/{guild\.name}/g, member.guild.name)
          .replace(/{member}/g, member.user.username)
          .replace(/{owner\.name}/g, (member.guild.members.cache.get(member.guild.ownerId)?.user?.username || "Sahip"));
      } else {
        aciklama = `${member.guild.name} sunucusundan ayrildi.\nSunucuda ${memberCount} kisi kaldi.`;
      }

      const kartOlustur = async () => {
        const b = new WelcomeLeave()
          .setAvatar(member.user.displayAvatarURL({ forceStatic: true, extension: "png", size: 256 }))
          .setBackground("color", "#1a1d23")
          .setTitle("— GORUSURUZ —")
          .setDescription(aciklama)
          .setBorder("#ED4245")
          .setAvatarBorder("#ED4245")
          .setOverlayOpacity(0.6);
        return b.build();
      };

      try {
        const leaveImage = await kartOlustur();
        const attachment = new AttachmentBuilder(leaveImage, { name: `leave-${member.id}.png` });
        await kanal.send({
          content: `> 👋 ${member.user} sunucudan ayrıldı.`,
          files: [attachment]
        });
      } catch (canvasErr) {
        console.error("Canvas leave 1. deneme hatasi:", canvasErr.message);
        try {
          const leaveImage = await kartOlustur();
          const attachment = new AttachmentBuilder(leaveImage, { name: `leave-${member.id}.png` });
          await kanal.send({
            content: `> 👋 ${member.user} sunucudan ayrıldı.`,
            files: [attachment]
          });
        } catch (e) {
          console.error("Canvas leave 2. deneme hatasi:", e.message);
          // Canvafy çalışmazsa embed ile fallback
          const fallbackEmbed = new EmbedBuilder()
            .setColor("#ED4245")
            .setTitle("— Görüşürüz... —")
            .setDescription(`👋 **${member.user.tag}** sunucudan ayrıldı.\n\n${aciklama}`)
            .setThumbnail(member.user.displayAvatarURL({ dynamic: true, size: 256 }))
            .addFields(
              { name: "👤 Üye", value: `${member.user.tag}`, inline: true },
              { name: "👥 Kalan Üye", value: `${memberCount}`, inline: true },
              { name: "📅 Katılım Tarihi", value: member.joinedAt ? `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>` : "Bilinmiyor", inline: true }
            )
            .setFooter({ text: `${member.guild.name}`, iconURL: member.guild.iconURL({ dynamic: true }) })
            .setTimestamp();
          await kanal.send({ embeds: [fallbackEmbed] }).catch(err => {
            console.error('[çıkış] Embed de gönderilemedi:', err.message);
          });
        }
      }

      // SAYAÇ SİSTEMİ
      const sayac = db.get(`sayac_${member.guild.id}`);
      if (sayac?.sayi && sayac?.kanal) {
        const kalan = sayac.sayi - member.guild.memberCount || 0;
        const sayacKanal = member.guild.channels.cache.get(sayac.kanal);
        if (sayacKanal?.isTextBased()) {
          await sayacKanal.send(
            `Güle güle <@${member.id}>! Sensiz şimdi **${member.guild.memberCount}** kişiyiz... \n **${sayac.sayi}** kişiye ulaşmamıza **${kalan}** kişi kaldı!`
          ).catch(() => {});
        }
      }
    } catch (err) {
      console.error(`[MEMBER_LEAVE_ERROR] Sunucu: ${member.guild.id} - Üye: ${member.id} - Hata:`, err);
    }
  },
};
