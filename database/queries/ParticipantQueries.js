const getParticipants = "SELECT * FROM chat_participants";

const getParticipantsByChat = `
    SELECT * FROM chat_participants WHERE chat_id = $1
`;

const getParticipant = `
    SELECT * FROM chat_participants WHERE chat_id = $1 AND user_id = $2
`;

const addParticipant = `
    INSERT INTO chat_participants (chat_id, user_id)
    VALUES ($1, $2)
`;

const removeParticipant = `
    DELETE FROM chat_participants
    WHERE chat_id = $1 AND user_id = $2
`;
const getUserChats = `
    SELECT c.*
    FROM chat_participants cp
    JOIN chats c ON c.id = cp.chat_id
    WHERE cp.user_id = $1
`;

module.exports = {
    getParticipants,
    getParticipantsByChat,
    getParticipant,
    addParticipant,
    removeParticipant,
    getUserChats,
}