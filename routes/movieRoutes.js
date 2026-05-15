"use strict";

const express = require("express");

const Review = require("../models/Review");

const router = express.Router();

router.get("/", (req, res) => {

    const currentYear = new Date().getFullYear();

    let years = [];

    for (let i = 0; i < 20; i++) {
        years.push(currentYear - i);
    }

    res.render("index", {
        years
    });
});

router.get("/year/:year", async (req, res) => {

    try {

        const year = req.params.year;

        const url =
`https://api.themoviedb.org/3/discover/movie?api_key=${process.env.TMDB_API_KEY}&primary_release_year=${year}&sort_by=popularity.desc`;

        const response = await fetch(url);

        const data = await response.json();

        const movies = data.results.slice(0, 10);

        res.render("year", {
            year,
            movies
        });

    } catch (err) {

        console.log(err);

        res.send("Failed to load movies");

    }

});

router.get("/movie/:id", async (req, res) => {

    try {

        const movieId = req.params.id;

        const movieURL =
`https://api.themoviedb.org/3/movie/${movieId}?api_key=${process.env.TMDB_API_KEY}`;

        const movieResponse = await fetch(movieURL);

        const movie = await movieResponse.json();

        const creditsURL =
`https://api.themoviedb.org/3/movie/${movieId}/credits?api_key=${process.env.TMDB_API_KEY}`;

        const creditsResponse = await fetch(creditsURL);

        const creditsData = await creditsResponse.json();

        const cast = creditsData.cast.slice(0, 5);

        const reviewsURL =
`https://api.themoviedb.org/3/movie/${movieId}/reviews?api_key=${process.env.TMDB_API_KEY}`;

        const reviewsResponse = await fetch(reviewsURL);

        const reviewsData = await reviewsResponse.json();

        const apiReviews = reviewsData.results.slice(0, 4);

        let userReviews = [];

        try {

            userReviews = await Review.find({
                movieId: movieId
            });

        } catch (dbErr) {

            console.log("MongoDB review fetch failed");

        }

        res.render("movie", {
            movie,
            cast,
            apiReviews,
            userReviews
        });

    } catch (err) {

        console.log(err);

        res.send("Movie page failed to load");

    }

});

router.post("/review", async (req, res) => {

    try {

        const {
            movieId,
            movieTitle,
            username,
            rating,
            comment
        } = req.body;

        const review = new Review({
            movieId,
            movieTitle,
            username,
            rating,
            comment
        });

        await review.save();

        res.redirect(`/movie/${movieId}`);

    } catch (err) {

        console.log(err);

        res.send("Review submission failed");

    }

});

module.exports = router;