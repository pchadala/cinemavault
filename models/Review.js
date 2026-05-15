"use strict";

const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema({
    movieId: Number,
    movieTitle: String,
    username: String,
    rating: Number,
    comment: String,
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model("Review", reviewSchema);