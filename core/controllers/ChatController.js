const pool = require('../../database/dbConnection');
const queries = require('../../database/queries/ChatQueries');

const getChats = (req, res) => {
    pool.query(queries.getChats, (error, response) => {
        if (error) throw error;
        const data = response.rows;
        const formattedData = JSON.stringify(data, null, 2);
        res.setHeader('Content-Type', 'application/json');
        res.status(200).send(formattedData);
    });
};

const getChatById = (req, res, next) => {
    const id = parseInt(req.params.id);

    pool.query(queries.getChatById, [id])
        .then(result => {
            if (!result.rows.length) {
                res.send("Chat not found");
            } else {
                res.status(200).json(result.rows);
            }
        })
        .catch(err => {
            console.error(err);
            next(err);
        });
};

const getChatsByUser = (req, res) => {
    const userId = parseInt(req.params.userId);

    pool.query(queries.getChatsByUser, [userId])
        .then(result => {
            res.status(200).json(result.rows);
        })
        .catch(error => {
            console.error(error);
            res.status(500).send("Server error");
        });
};

const addChat = (req, res) => {
    const { is_group, title, created_by } = req.body;

    pool.query(queries.addChat, [is_group, title, created_by])
        .then(() => {
            res.send("Chat created successfully");
        })
        .catch(error => {
            console.error(error);
            res.status(500).send("Server error");
        });
};

const updateChat = (req, res) => {
    const id = parseInt(req.params.id);
    const { is_group, title } = req.body;

    pool.query(queries.getChatById, [id])
        .then(result => {
            if (!result.rows.length) {
                res.send("Chat does not exist");
            } else {
                pool.query(queries.updateChat, [is_group, title, id]);
                res.send("Chat updated successfully");
            }
        });
};

const removeChat = (req, res) => {
    const id = parseInt(req.params.id);

    pool.query(queries.getChatById, [id])
        .then(result => {
            if (!result.rows.length) {
                res.send("Chat does not exist");
            } else {
                pool.query(queries.removeChat, [id]);
                res.send("Chat removed successfully");
            }
        })
        .catch(error => {
            console.error(error);
            res.status(500).send("Server error");
        });
};

module.exports = {
    getChats,
    getChatById,
    getChatsByUser,
    addChat,
    updateChat,
    removeChat,
};