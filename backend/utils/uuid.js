// utils/uuid.js
let uuidv4;

// Initialize immediately when module loads
(async () => {
    const uuid = await import('uuid');
    uuidv4 = uuid.v4;
})();

function getUuid() {
    if (!uuidv4) {
        throw new Error('UUID module not initialized yet');
    }
    return uuidv4();
}

module.exports = { getUuid };