const getMessages = "SELECT * FROM messages";

const getMessagesByChat = `
    SELECT * FROM messages WHERE chat_id = $1 ORDER BY "createdAt" ASC
`;

const getMessageById = "SELECT * FROM messages WHERE id = $1";

const addMessage = `
    INSERT INTO messages (chat_id, sender_id, encrypted_content, content_type)
    VALUES ($1, $2, $3, $4)
`;

const removeMessage = "DELETE FROM messages WHERE id = $1";

const updateMessage = `
    UPDATE messages SET
        encrypted_content = COALESCE($1, encrypted_content),
        content_type = COALESCE($2, content_type),
        is_read = COALESCE($3, is_read)
    WHERE id = $4
`;

const markMessageAsRead = `
    UPDATE messages SET is_read = TRUE WHERE id = $1
`;

module.exports = {
    getMessages,
    getMessagesByChat,
    getMessageById,
    addMessage,
    removeMessage,
    updateMessage,
    markMessageAsRead,
}