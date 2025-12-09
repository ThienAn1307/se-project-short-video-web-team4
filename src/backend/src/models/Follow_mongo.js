const mongoose = require("mongoose");

const FollowSchema = new mongoose.Schema({
    follower: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        index: true, 
        required: true 
    },
    following: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        index: true, 
        required: true 
    },
    createdAt: { 
        type: Date, 
        default: Date.now 
    }
});
FollowSchema.index({ follower: 1, following: 1 }, { unique: true });
