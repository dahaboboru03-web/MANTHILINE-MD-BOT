module.exports = {
    autoStatus: true,
    autoDownloadStatus: true,
    autoLikeStatus: false,
    likeEmojis: ['❤️', '👍', '🔥', '💯', '😍', '🥰', '✨', '💫', '🌟', '💖'],
    viewedStatuses: new Set(),
    mode: 'public',
    antiDelete: false,
    antiStatus: true,
    cachedMessages: new Map(),
    cachedStatuses: new Map(),
    chatbotEnabled: false,
    chatbotChats: new Set(),
    chatbotModel: 'gpt-3.5-turbo',
    chatbotApiKey: null,
    chatbotPrefix: '.',
    chatbotSystemPrompt: 'You are MANTHILINE MD BOT, a helpful WhatsApp assistant. Be friendly, concise, and helpful.',
    fakeTyping: true,
    fakeRecording: true,
    fakeTypingDuration: 30000,
    fakeRecordingDuration: 30000,
    setAutoStatus(value) {
        this.autoStatus = value;
    },
    isAutoStatusOn() {
        return this.autoStatus;
    },
    setAutoDownloadStatus(value) {
        this.autoDownloadStatus = value;
    },
    isAutoDownloadStatusOn() {
        return this.autoDownloadStatus;
    },
    setAutoLikeStatus(value) {
        this.autoLikeStatus = value;
    },
    isAutoLikeStatusOn() {
        return this.autoLikeStatus;
    },
    setLikeEmojis(emojis) {
        if (Array.isArray(emojis) && emojis.length > 0) {
            this.likeEmojis = emojis;
        }
    },
    getLikeEmojis() {
        return this.likeEmojis;
    },
    getRandomEmoji() {
        const emojis = this.likeEmojis;
        return emojis[Math.floor(Math.random() * emojis.length)];
    },
    setMode(value) {
        this.mode = value === 'public' ? 'public' : 'private';
    },
    isPublic() {
        return this.mode === 'public';
    },
    isPrivate() {
        return this.mode === 'private';
    },
    setAntiDelete(value) {
        this.antiDelete = value;
    },
    isAntiDeleteOn() {
        return this.antiDelete;
    },
    setAntiStatus(value) {
        this.antiStatus = value;
    },
    isAntiStatusOn() {
        return this.antiStatus;
    },
    setChatbotEnabled(value) {
        this.chatbotEnabled = value;
    },
    isChatbotEnabled() {
        return this.chatbotEnabled;
    },
    addChatbotChat(jid) {
        this.chatbotChats.add(jid);
    },
    removeChatbotChat(jid) {
        this.chatbotChats.delete(jid);
    },
    isChatbotEnabledInChat(jid) {
        return this.chatbotChats.has(jid);
    },
    getChatbotChats() {
        return Array.from(this.chatbotChats);
    },
    setChatbotApiKey(key) {
        this.chatbotApiKey = key;
    },
    getChatbotApiKey() {
        return this.chatbotApiKey;
    },
    setChatbotModel(model) {
        this.chatbotModel = model;
    },
    getChatbotModel() {
        return this.chatbotModel;
    },
    setChatbotSystemPrompt(prompt) {
        this.chatbotSystemPrompt = prompt;
    },
    getChatbotSystemPrompt() {
        return this.chatbotSystemPrompt;
    },
    setFakeTyping(value) {
        this.fakeTyping = value;
    },
    isFakeTypingOn() {
        return this.fakeTyping;
    },
    setFakeRecording(value) {
        this.fakeRecording = value;
    },
    isFakeRecordingOn() {
        return this.fakeRecording;
    },
    setFakeTypingDuration(ms) {
        this.fakeTypingDuration = ms;
    },
    getFakeTypingDuration() {
        return this.fakeTypingDuration;
    },
    setFakeRecordingDuration(ms) {
        this.fakeRecordingDuration = ms;
    },
    getFakeRecordingDuration() {
        return this.fakeRecordingDuration;
    }
};
