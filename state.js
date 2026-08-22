module.exports = {
    autoStatus: true,
    viewedStatuses: new Set(),
    mode: 'public',
    antiDelete: false,
    antiStatus: true,
    cachedMessages: new Map(),
    cachedStatuses: new Map(),
    setAutoStatus(value) {
        this.autoStatus = value;
    },
    isAutoStatusOn() {
        return this.autoStatus;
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
    }
};
