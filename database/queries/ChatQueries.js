const getChats = "SELECT * FROM chats";

const getChatById = "SELECT * FROM chats WHERE id = $1";

const getChatsByUser = `
    SELECT c.*
    FROM chats c
             JOIN chat_participants cp ON cp.chat_id = c.id
    WHERE cp.user_id = $1
`;

const addChat = `
    INSERT INTO chats (is_group, title, created_by)
    VALUES ($1, $2, $3)
`;

const removeChat = "DELETE FROM chats WHERE id = $1";

const updateChat = `
    UPDATE chats SET
                     is_group = COALESCE($1, is_group),
                     title = COALESCE($2, title)
    WHERE id = $3
`;

module.exports = {
    getChats,
    getChatById,
    getChatsByUser,
    addChat,
    removeChat,
    updateChat,
}