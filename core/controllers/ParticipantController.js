const pool = require('../../database/dbConnection');
const queries = require('../../database/queries/ParticipantQueries');

const getParticipants = (req, res) => {
    pool.query(queries.getParticipants, (error, response) => {
        if (error) throw error;
        res.status(200).json(response.rows);
    });
};

const getParticipantsByChat = (req, res) => {
    const chatId = parseInt(req.params.chatId);

    pool.query(queries.getParticipantsByChat, [chatId])
        .then(result => {
            res.status(200).json(result.rows);
        })
        .catch(err => {
            console.error(err);
            res.status(500).send("Server error");
        });
};

const getParticipant = (req, res) => {
    const { chatId, userId } = req.params;

    pool.query(queries.getParticipant, [chatId, userId])
        .then(result => {
            if (!result.rows.length) {
                res.send("Participant not found");
            } else {
                res.status(200).json(result.rows[0]);
            }
        });
};

const getUserChats = (req, res) => {
    const userId = parseInt(req.params.userId);

    pool.query(queries.getUserChats, [userId])
        .then(result => {
            res.status(200).json(result.rows);
        });
};

const addParticipant = (req, res) => {
    const { chat_id, user_id } = req.body;

    pool.query(queries.getParticipant, [chat_id, user_id])
        .then(result => {
            if (result.rows.length) {
                res.send("Participant already exists");
            } else {
                pool.query(queries.addParticipant, [chat_id, user_id]);
                res.send("Participant added");
            }
        });
};

const removeParticipant = (req, res) => {
    const { chat_id, user_id } = req.body;
    console.log(chat_id)
    console.log(user_id)

    pool.query(
        queries.removeParticipant,
        [chat_id, user_id]
    )
        .then(() => res.send("Deleted"))
        .catch(err => {
            console.error(err);
            res.status(500).send("Server error");
        });
};

module.exports = {
    getParticipants,
    getParticipantsByChat,
    getParticipant,
    getUserChats,
    addParticipant,
    removeParticipant,
};