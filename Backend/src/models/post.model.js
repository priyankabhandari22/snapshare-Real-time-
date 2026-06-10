const mongoose = require('mongoose');

const postSchema = mongoose.Schema({
    image: String,
    caption: String,
    likes: { type: Number, default: 0 },
    comments: [{ text: String, user: String }],
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    username: { type: String, default: "Anonymous" }
}, { timestamps: true });

const postModel = mongoose.model('post', postSchema);
module.exports = postModel;
