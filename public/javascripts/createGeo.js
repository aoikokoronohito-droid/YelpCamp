const createGeo = async (location, campground) => {

require('dotenv').config();
const maptilerClient = require("@maptiler/client");
const maptilerApiKey = process.env.MAPTILER_API_KEY ;
maptilerClient.config.apiKey = maptilerApiKey;

   const geoData = await maptilerClient.geocoding.forward(
        location,
        { limit: 1 }
    );

    if (geoData.features.length > 0) {
        campground.geometry = geoData.features[0].geometry;
    }
}

module.exports = { createGeo };