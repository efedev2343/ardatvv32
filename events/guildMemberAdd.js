const { EmbedBuilder, PermissionsBitField, AttachmentBuilder } = require("discord.js");
const db = require("croxydb");
const moment = require("moment");
require("moment-duration-format");
moment.locale("tr");
const { WelcomeLeave } = require("canvafy");

function kanalIdAl(deger) {
  if (!deger) return null;
  if (typeof deger === "string") return deger;
  if (typeof deger === "object") return deger.channel || deger.kanal || deger.id || null;
  return null;
}

module.exports = {
  name: "guildMemberAdd",
  run: async (client, member) => {
    const guild = member.guild;
    const guildId = guild.id;

    try {
      /** =======================
       * HOŞGELDİN / DAVET / SAYAC
       * ======================= */
      const hgbb = db.get(`hgbb_${guildId}`);
      const memberCount = guild.memberCount.toLocaleString("tr-TR");

      let inviter = null;
      let inviteCode = null;
      let totalInvites = 0;

      const oldInvites = db.get(`invites_${guildId}`) || {};
      const newInvites = await guild.invites.fetch().catch(() => null);

      if (newInvites) {
        for (const [code, invite] of newInvites) {
          const oldUses = oldInvites[code]?.uses || 0;
          if (invite.uses > oldUses) {
            inviter = invite.inviter;
            inviteCode = code;
            break;
          }
        }

        const updatedInvites = {};
        newInvites.forEach((invite) => {
          updatedInvites[invite.code] = {
            uses: invite.uses,
            inviter: invite.inviter?.id,
          };
        });
        db.set(`invites_${guildId}`, updatedInvites);

        if (inviter) {
          totalInvites = [...newInvites.values()]
            .filter((i) => i.inviter?.id === inviter.id)
            .reduce((sum, i) => sum + (i.uses || 0), 0);
        }
      }

      // Kanal ID'yi al
      const kanalId = kanalIdAl(hgbb);
      let channel = kanalId ? guild.channels.cache.get(kanalId) : null;
      if (!channel && kanalId) channel = await guild.channels.fetch(kanalId).catch(() => null);

      console.log(`[giris] Event tetiklendi: ${member.user.tag} | kanalId: ${kanalId || 'YOK'} | kanalBulundu: ${!!channel}`);

      if (channel?.isTextBased()) {
        const botMember = guild.members.me || await guild.members.fetch(client.user.id).catch(() => null);
        const yetkiVar = !botMember || channel.permissionsFor(botMember).has(["SendMessages", "AttachFiles"]);
        console.log(`[giris] Kanal: #${channel.name} | botMember: ${!!botMember} | yetki: ${yetkiVar}`);

        if (yetkiVar) {
          // Özel giriş mesajı var mı kontrol et
          const ozelMesaj = db.get(`sayacmessage_${guildId}`);
          let aciklama;
          if (ozelMesaj) {
            aciklama = ozelMesaj
              .replace(/{guild\.memberCount}/g, memberCount)
              .replace(/{guild\.name}/g, guild.name)
              .replace(/{member}/g, member.user.username)
              .replace(/{owner\.name}/g, (guild.members.cache.get(guild.ownerId)?.user?.username || "Sahip"));
          } else {
            aciklama = `${guild.name} sunucusuna hos geldin!\nSunucuda artik ${memberCount} kisi var!`;
          }

          const kartOlustur = async () => {
            const b = new WelcomeLeave()
              .setAvatar(member.user.displayAvatarURL({ forceStatic: true, extension: "png", size: 256 }))
              .setBackground("color", "#1a1d23")
              .setTitle("— HOS GELDIN —")
              .setDescription(aciklama)
              .setBorder("#5865F2")
              .setAvatarBorder("#5865F2")
              .setOverlayOpacity(0.6);
            return b.build();
          };

          try {
            const welcomeImage = await kartOlustur();
            const attachment = new AttachmentBuilder(welcomeImage, { name: `welcome-${member.id}.png` });
            await channel.send({
              content: `> 🎉 ${member.user} sunucumuza katıldı!`,
              files: [attachment]
            });
          } catch (canvasErr) {
            console.error("Canvas welcome 1. deneme hatasi:", canvasErr.message);
            try {
              const welcomeImage = await kartOlustur();
              const attachment = new AttachmentBuilder(welcomeImage, { name: `welcome-${member.id}.png` });
              await channel.send({
                content: `> 🎉 ${member.user} sunucumuza katıldı!`,
                files: [attachment]
              });
            } catch (e) {
              console.error("Canvas welcome 2. deneme hatasi:", e.message);
              // Canvafy çalışmazsa embed ile fallback
              const fallbackEmbed = new EmbedBuilder()
                .setColor("#5865F2")
                .setTitle("— Hoş Geldin! —")
                .setDescription(`🎉 ${member.user} sunucumuza katıldı!\n\n${aciklama}`)
                .setThumbnail(member.user.displayAvatarURL({ dynamic: true, size: 256 }))
                .addFields(
                  { name: "👤 Üye", value: `${member.user.tag}`, inline: true },
                  { name: "👥 Toplam Üye", value: `${memberCount}`, inline: true },
                  { name: "📅 Hesap Tarihi", value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>`, inline: true }
                )
                .setFooter({ text: `${guild.name}`, iconURL: guild.iconURL({ dynamic: true }) })
                .setTimestamp();
              await channel.send({ content: `${member.user}`, embeds: [fallbackEmbed] }).catch(err => {
                console.error('[giris] Embed de gönderilemedi:', err.message);
              });
            }
          }
        } else {
          console.error(`[giris] Botun #${channel.name} kanalinda mesaj/ek yetkisi yok.`);
        }
      } else if (kanalId) {
        console.error(`[giris] Giriş kanali bulunamadi veya metin kanali degil: ${kanalId}`);
      } else {
        console.log(`[giris] Bu sunucuda giriş kanalı ayarlanmamış (hgbb_${guildId} kaydı yok).`);
      }

      /** ================
       * OTO TAG SİSTEMİ
       * ================ */
      const tag = db.get(`ototag_${guildId}`);
      if (tag) {
        try {
          const newNickname = `${tag} | ${member.displayName}`.substring(0, 32);
          await member.setNickname(newNickname);
        } catch (err) {
          console.error("Kullanıcı adı değiştirilirken hata oluştu:", err);
        }
      }

      /** ================
       * OTO ROL SİSTEMİ
       * ================ */
      const acc = member.user.bot ? db.get(`botrol_${guildId}`) : db.get(`otorol_${guildId}`);
      if (acc) {
        try {
          const role = member.guild.roles.cache.get(acc);
          const botMember = await member.guild.members.fetch(client.user.id);

          if (
            !role ||
            !botMember.permissions.has(PermissionsBitField.Flags.ManageRoles) ||
            role.position >= botMember.roles.highest.position
          ) {
            console.log("Botun rol atama yetkisi yok veya rol pozisyonu uygun değil.");
          } else {
            await member.roles.add(role);

            const roleLogChannel = db.get(`roleLogChannel_${guildId}`);
            if (roleLogChannel) {
              const logChannel = member.guild.channels.cache.get(roleLogChannel);
              if (logChannel) {
                const embed = new EmbedBuilder()
                  .setTitle("Yeni Rol Eklendi! 🔐")
                  .setDescription(`**${member.user.tag}** adlı üyeye ${role} rolü verildi! 🎮`)
                  .setColor("#FFD700")
                  .setFooter({
                    text: "Rol Verildi",
                    iconURL: member.user.displayAvatarURL({ dynamic: true }),
                  })
                  .setTimestamp();

                await logChannel.send({ embeds: [embed] }).catch(() => {});
              }
            }
          }
        } catch (err) {
          console.error("Rol eklenirken hata oluştu:", err);
        }
      }

      /** =======================
       * HESAP KORUMA SİSTEMİ
       * ======================= */
      const hesapKoruma1 = db.get(`hesapkoruma1_${guildId}`);
      const hesapkorumaSystem = db.get(`hesapkoruma_${guildId}`);
      if (hesapKoruma1 && hesapkorumaSystem) {
        const logChannel = member.guild.channels.cache.get(hesapKoruma1.channel);
        const isRisky = new Date().getTime() - member.user.createdAt.getTime() < 1296000000;
        if (isRisky) {
          try {
            await member.ban({ reason: "Yeni riskli hesap ❌" });
            if (logChannel) {
              const embed = new EmbedBuilder()
                .setDescription(`⚠️  | **${member.user.tag}**, Hesabı yeni olduğu için sunucudan yasaklandı! ❌`)
                .setColor("#FEE75C")
                .setFooter({
                  text: member.user.tag,
                  iconURL: member.user.displayAvatarURL({ dynamic: true }),
                })
                .setTimestamp();

              await logChannel.send({ embeds: [embed] }).catch(() => {});
            }
          } catch (err) {
            console.error("Hesap koruma sırasında hata oluştu:", err);
          }
        }
      }

      /** ================
       * SAYAC SİSTEMİ
       * ================ */
      const sayac = db.get(`sayac_${guildId}`);
      if (sayac && sayac.sayi && sayac.kanal) {
        const kalan = sayac.sayi - guild.memberCount || 0;
        const kanal = client.channels.cache.get(sayac.kanal);
        if (kanal?.isTextBased()) {
          await kanal.send(
            `Hoşgeldin **${member.user.tag}**! Seninle beraber **${guild.memberCount}** kişi olduk! \n **${sayac.sayi}** kişiye ulaşmamıza sadece **${kalan}** kişi kaldı!`
          ).catch(() => {});
        }
      }
    } catch (error) {
      console.error("guildMemberAdd eventinde beklenmeyen hata:", error);
    }
  },
};
