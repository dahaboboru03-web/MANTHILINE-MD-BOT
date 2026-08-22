module.exports = async ({ sock, reply, message, sender, react, args }) => {
    const chatId = sender;
    const isGroup = chatId.endsWith('@g.us');

    if (!isGroup) {
        await react('❌');
        return reply('❌ This command only works in groups.');
    }

    try {
        const groupMetadata = await sock.groupMetadata(chatId);
        const myJid = sock.user?.id?.split(':')[0] + '@s.whatsapp.net';
        const myLid = sock.user?.lid?.split(':')[0] + '@lid';
        const myParticipant = groupMetadata.participants.find(p => 
            p.id === myJid || p.id === myLid || p.id.startsWith(sock.user?.id?.split(':')[0])
        );

        if (!myParticipant || !myParticipant.admin) {
            await react('❌');
            return reply('❌ Bot must be a group admin to use this command.');
        }

        const requesterJid = message.key.participant || sender;
        const requester = groupMetadata.participants.find(p => p.id === requesterJid);
        
        const isOwner = groupMetadata.owner === requesterJid;
        const isAdmin = requester?.admin === 'admin' || requester?.admin === 'superadmin';

        if (!requester || (!isAdmin && !isOwner)) {
            await react('❌');
            return reply('❌ Only group admins can use this command.');
        }

        const command = args ? args.split(' ')[0].toLowerCase() : '';
        const commandArgs = args ? args.slice(args.indexOf(' ') + 1).trim() : '';

        switch (command) {
            case 'info':
            case '': {
                await react('ℹ️');
                const admins = groupMetadata.participants.filter(p => p.admin);
                const members = groupMetadata.participants.filter(p => !p.admin);
                const info = `👥 GROUP INFO
─────────────────────────
📛 Name: ${groupMetadata.subject}
📝 Description: ${groupMetadata.desc || 'No description'}
👑 Owner: ${groupMetadata.owner?.split('@')[0] || 'Unknown'}
👥 Total Members: ${groupMetadata.participants.length}
👑 Admins: ${admins.length}
👤 Members: ${members.length}
🆔 Group ID: ${groupMetadata.id}
📅 Created: ${new Date(groupMetadata.creation * 1000).toLocaleString()}
─────────────────────────
Managed by MANTHILINE MD BOT`;
                await reply(info);
                break;
            }

            case 'members':
            case 'list': {
                await react('👥');
                const memberList = groupMetadata.participants.map((p, i) => 
                    `${i + 1}. ${p.admin === 'superadmin' ? '👑' : p.admin === 'admin' ? '🛡️' : '👤'} ${p.id.split('@')[0]}`
                ).join('\n');
                await reply(`👥 GROUP MEMBERS (${groupMetadata.participants.length})\n\n${memberList}`);
                break;
            }

            case 'admins': {
                await react('👑');
                const superadmin = groupMetadata.participants.find(p => p.admin === 'superadmin');
                const admins = groupMetadata.participants.filter(p => p.admin === 'admin');
                
                let adminList = '';
                if (superadmin) {
                    adminList += `👑 SUPERADMIN (Group Creator)\n   @${superadmin.id.split('@')[0]}\n\n`;
                }
                if (admins.length > 0) {
                    adminList += `🛡️ ADMINS (${admins.length})\n`;
                    admins.forEach((admin, i) => {
                        adminList += `   ${i + 1}. @${admin.id.split('@')[0]}\n`;
                    });
                } else {
                    adminList += `🛡️ ADMINS\n   No other admins\n`;
                }
                
                await reply(`👥 GROUP ADMINS\n─────────────────────────\n\n${adminList}\n─────────────────────────\n📊 Total: ${groupMetadata.participants.filter(p => p.admin).length} admins`);
                break;
            }

            case 'promote':
            case 'admin': {
                await react('👑');
                const target = await getTarget(message, commandArgs, groupMetadata, sock);
                if (!target) {
                    return reply('❌ Please reply to a user or provide a number.\n\nUsage: .group promote @user or .group promote 254712345678');
                }
                
                const targetParticipant = groupMetadata.participants.find(p => 
                    p.id === target || p.id.startsWith(target.split('@')[0])
                );
                
                if (!targetParticipant) {
                    return reply('❌ User not found in this group.');
                }
                
                if (targetParticipant.admin) {
                    return reply('❌ This user is already an admin.');
                }

                await sock.groupParticipantsUpdate(chatId, [targetParticipant.id], 'promote');
                await reply(`✅ @${targetParticipant.id.split('@')[0]} has been promoted to admin!`);
                break;
            }

            case 'demote': {
                await react('👤');
                const target = await getTarget(message, commandArgs, groupMetadata, sock);
                if (!target) {
                    return reply('❌ Please reply to a user or provide a number.\n\nUsage: .group demote @user or .group demote 254712345678');
                }
                
                const targetParticipant = groupMetadata.participants.find(p => 
                    p.id === target || p.id.startsWith(target.split('@')[0])
                );
                
                if (!targetParticipant) {
                    return reply('❌ User not found in this group.');
                }
                
                if (!targetParticipant.admin) {
                    return reply('❌ This user is already a member.');
                }

                if (targetParticipant.admin === 'superadmin') {
                    return reply('❌ Cannot demote the group owner.');
                }

                await sock.groupParticipantsUpdate(chatId, [targetParticipant.id], 'demote');
                await reply(`✅ @${targetParticipant.id.split('@')[0]} has been demoted to member!`);
                break;
            }

            case 'kick':
            case 'remove': {
                await react('👢');
                const target = await getTarget(message, commandArgs, groupMetadata, sock);
                if (!target) {
                    return reply('❌ Please reply to a user or provide a number.\n\nUsage: .group kick @user or .group kick 254712345678');
                }
                
                const targetParticipant = groupMetadata.participants.find(p => 
                    p.id === target || p.id.startsWith(target.split('@')[0])
                );
                
                if (!targetParticipant) {
                    return reply('❌ User not found in this group.');
                }
                
                if (targetParticipant.admin === 'superadmin') {
                    return reply('❌ Cannot kick the group owner.');
                }

                if (targetParticipant.id === myJid || targetParticipant.id === myLid) {
                    return reply('❌ Cannot kick myself!');
                }

                await sock.groupParticipantsUpdate(chatId, [targetParticipant.id], 'remove');
                await reply(`✅ @${targetParticipant.id.split('@')[0]} has been kicked from the group!`);
                break;
            }

            case 'add': {
                await react('➕');
                if (!commandArgs) {
                    return reply('❌ Please provide a phone number.\n\nUsage: .group add 254712345678');
                }
                
                const number = commandArgs.replace(/[^0-9]/g, '');
                const jid = number + '@s.whatsapp.net';
                
                try {
                    await sock.groupParticipantsUpdate(chatId, [jid], 'add');
                    await reply(`✅ @${number} has been added to the group!`);
                } catch (e) {
                    await reply(`❌ Could not add @${number}. Make sure the number is valid and registered on WhatsApp.`);
                }
                break;
            }

            case 'kickall':
            case 'removeall': {
                await react('⚠️');
                if (!isOwner) {
                    return reply('❌ Only the group owner can use this command.');
                }
                
                const membersToRemove = groupMetadata.participants.filter(p => 
                    p.id !== myJid && 
                    p.id !== myLid && 
                    p.admin !== 'superadmin'
                );
                
                if (membersToRemove.length === 0) {
                    return reply('❌ No members to remove.');
                }

                await reply(`⚠️ Removing ${membersToRemove.length} members... This may take a while.`);
                
                for (const member of membersToRemove) {
                    try {
                        await sock.groupParticipantsUpdate(chatId, [member.id], 'remove');
                        await new Promise(resolve => setTimeout(resolve, 500));
                    } catch (e) {}
                }
                
                await reply(`✅ All ${membersToRemove.length} members have been removed!`);
                break;
            }

            case 'mute': {
                await react('🔇');
                await sock.groupSettingUpdate(chatId, 'announcement');
                await reply('🔇 Group has been muted! Only admins can send messages now.');
                break;
            }

            case 'unmute': {
                await react('🔊');
                await sock.groupSettingUpdate(chatId, 'not_announcement');
                await reply('🔊 Group has been unmuted! All members can send messages now.');
                break;
            }

            case 'lock': {
                await react('🔒');
                await sock.groupSettingUpdate(chatId, 'locked');
                await reply('🔒 Group settings have been locked! Only admins can change group info.');
                break;
            }

            case 'unlock': {
                await react('🔓');
                await sock.groupSettingUpdate(chatId, 'unlocked');
                await reply('🔓 Group settings have been unlocked! All members can change group info.');
                break;
            }

            case 'link':
            case 'invite': {
                await react('🔗');
                try {
                    const inviteCode = await sock.groupInviteCode(chatId);
                    const inviteLink = `https://chat.whatsapp.com/${inviteCode}`;
                    await reply(`🔗 GROUP INVITE LINK\n\n${inviteLink}\n\nShare this link to invite people to the group!`);
                } catch (e) {
                    await reply('❌ Could not get invite link. Make sure the group allows invite links.');
                }
                break;
            }

            case 'revoke': {
                await react('🔄');
                try {
                    await sock.groupRevokeInvite(chatId);
                    await reply('🔄 Group invite link has been revoked! The old link no longer works.');
                } catch (e) {
                    await reply('❌ Could not revoke invite link.');
                }
                break;
            }

            case 'tagall':
            case 'all': {
                await react('📢');
                if (!commandArgs) {
                    return reply('❌ Please provide a message.\n\nUsage: .group tagall Hello everyone!');
                }
                
                const mentions = groupMetadata.participants.map(p => p.id);
                const tagMessage = `📢 ANNOUNCEMENT\n\n${commandArgs}\n\n─────────────────────────\n👥 Mentioned: ${mentions.length} members`;
                
                await sock.sendMessage(chatId, {
                    text: tagMessage,
                    mentions: mentions
                });
                break;
            }

            case 'tag':
            case 'mention': {
                await react('📢');
                if (!commandArgs) {
                    return reply('❌ Please provide a message.\n\nUsage: .group tag Hello admins!');
                }
                
                const adminMentions = groupMetadata.participants
                    .filter(p => p.admin)
                    .map(p => p.id);
                
                const adminTagMessage = `📢 ADMINS\n\n${commandArgs}\n\n─────────────────────────\n🛡️ Mentioned: ${adminMentions.length} admins`;
                
                await sock.sendMessage(chatId, {
                    text: adminTagMessage,
                    mentions: adminMentions
                });
                break;
            }

            case 'setname':
            case 'name': {
                await react('✏️');
                if (!commandArgs) {
                    return reply('❌ Please provide a new group name.\n\nUsage: .group setname New Group Name');
                }
                
                await sock.groupUpdateSubject(chatId, commandArgs);
                await reply(`✅ Group name has been changed to: ${commandArgs}`);
                break;
            }

            case 'setdesc':
            case 'desc': {
                await react('📝');
                if (!commandArgs) {
                    return reply('❌ Please provide a new description.\n\nUsage: .group setdesc New group description');
                }
                
                await sock.groupUpdateDescription(chatId, commandArgs);
                await reply(`✅ Group description has been updated!`);
                break;
            }

            case 'hidetag':
            case 'ht': {
                await react('👻');
                if (!commandArgs) {
                    return reply('❌ Please provide a message.\n\nUsage: .group hidetag Hello everyone!');
                }
                
                const allMembers = groupMetadata.participants.map(p => p.id);
                await sock.sendMessage(chatId, {
                    text: commandArgs,
                    mentions: allMembers
                });
                break;
            }

            case 'poll': {
                await react('📊');
                if (!commandArgs || !commandArgs.includes(',')) {
                    return reply('❌ Please provide options separated by commas.\n\nUsage: .group poll Question, Option1, Option2, Option3');
                }
                
                const pollParts = commandArgs.split(',').map(s => s.trim());
                const question = pollParts[0];
                const options = pollParts.slice(1);
                
                if (options.length < 2) {
                    return reply('❌ Please provide at least 2 options.');
                }
                
                await sock.sendMessage(chatId, {
                    poll: {
                        name: question,
                        values: options,
                        selectableCount: 1
                    }
                });
                break;
            }

            case 'vote': {
                await react('🗳️');
                if (!commandArgs || !commandArgs.includes(',')) {
                    return reply('❌ Please provide options separated by commas.\n\nUsage: .group vote Question, Option1, Option2, Option3');
                }
                
                const voteParts = commandArgs.split(',').map(s => s.trim());
                const voteQuestion = voteParts[0];
                const voteOptions = voteParts.slice(1);
                
                if (voteOptions.length < 2) {
                    return reply('❌ Please provide at least 2 options.');
                }
                
                await sock.sendMessage(chatId, {
                    poll: {
                        name: `🗳️ ${voteQuestion}`,
                        values: voteOptions,
                        selectableCount: 1
                    }
                });
                break;
            }

            case 'group': {
                await react('ℹ️');
                if (commandArgs === 'open') {
                    await sock.groupSettingUpdate(chatId, 'unlocked');
                    return reply('🔓 Group is now open! Anyone can change group info.');
                } else if (commandArgs === 'close') {
                    await sock.groupSettingUpdate(chatId, 'locked');
                    return reply('🔒 Group is now closed! Only admins can change group info.');
                }
                break;
            }

            default: {
                await react('❓');
                await reply(`❓ Unknown group command.

👥 GROUP COMMANDS
─────────────────────────
.group info - Show group info
.group members - List all members
.group promote @user - Promote to admin
.group demote @user - Demote to member
.group kick @user - Remove from group
.group add 254712345678 - Add member
.group kickall - Remove all members (owner)
.group mute - Mute group (admins only)
.group unmute - Unmute group
.group lock - Lock group settings
.group unlock - Unlock group settings
.group link - Get invite link
.group revoke - Revoke invite link
.group tagall [msg] - Mention everyone
.group tag [msg] - Mention admins only
.group setname [name] - Change group name
.group setdesc [desc] - Change description
.group hidetag [msg] - Tag without notification
.group poll Q,A,B - Create a poll
.group vote Q,A,B - Create a vote
.group open/close - Open/close group`);
                break;
            }
        }
    } catch (e) {
        console.error('Group command error:', e);
        await react('❌');
        await reply('❌ An error occurred: ' + e.message);
    }
};

async function getTarget(message, args, groupMetadata, sock) {
    const quotedMsg = message.message?.extendedTextMessage?.contextInfo?.participant;
    if (quotedMsg) {
        return quotedMsg;
    }
    
    if (args) {
        const number = args.replace(/[^0-9]/g, '');
        if (number.length >= 10) {
            return number + '@s.whatsapp.net';
        }
        
        const index = parseInt(args);
        if (!isNaN(index) && index > 0 && index <= groupMetadata.participants.length) {
            return groupMetadata.participants[index - 1].id;
        }
    }
    
    return null;
}
