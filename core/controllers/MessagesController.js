const pool = require('../../database/dbConnection');
const queries = require('../../database/queries/MessageQueries');

const getMessages = (req, res) => {
    pool.query(queries.getMessages, (error, response) => {
        if (error) throw error;
        res.status(200).json(response.rows);
    });
};

const getMessagesByChat = (req, res) => {
    const chatId = parseInt(req.params.chatId);

    pool.query(queries.getMessagesByChat , [chatId])
        .then(result => {
            res.status(200).json(result.rows);
        })
        .catch(err => {
            console.error(err);
            res.status(500).send("Server error");
        });
};

const getMessageById = (req, res) => {
    const id = parseInt(req.params.id);

    pool.query(queries.getMessageById, [id])
        .then(result => {
            if (!result.rows.length) {
                res.send("Message not found");
            } else {
                res.status(200).json(result.rows[0]);
            }
        });
};

const addMessage = (req, res) => {
    const { chat_id, sender_id, encrypted_content, content_type } = req.body;

    if (!encrypted_content) {
        return res.send("Encrypted content is required");
    }

    pool.query(queries.addMessage, [
        chat_id,
        sender_id,
        encrypted_content,
        content_type || 'text'
    ])
        .then(() => {
            res.send("Encrypted message stored");
        })
        .catch(err => {
            console.error(err);
            res.status(500).send("Server error");
        });
};

const updateMessage = (req, res) => {
    const id = parseInt(req.params.id);
    const { encrypted_content, content_type, is_read } = req.body;

    pool.query(queries.getMessageById, [id])
        .then(result => {
            if (!result.rows.length) {
                res.send("Message not found");
            } else {
                pool.query(queries.updateMessage, [encrypted_content, content_type, is_read, id]);
                res.send("Message updated");
            }
        });
};

const markMessageAsRead = (req, res) => {
    const id = parseInt(req.params.id);

    pool.query(queries.getMessageById, [id])
        .then(result => {
            if (!result.rows.length) {
                res.send("Message not found");
            } else {
                pool.query(queries.markMessageAsRead, [id]);
                res.send("Message marked as read");
            }
        });
};

const removeMessage = (req, res) => {
    const id = parseInt(req.params.id);

    pool.query(queries.getMessageById, [id])
        .then(result => {
            if (!result.rows.length) {
                res.send("Message not found");
            } else {
                pool.query(queries.removeMessage, [id]);
                res.send("Message deleted");
            }
        });
};

module.exports = {
    getMessages,
    getMessagesByChat,
    getMessageById,
    addMessage,
    updateMessage,
    markMessageAsRead,
    removeMessage,
};