const mongoose = require(`mongoose`);
const Campground = require(`../models/campground`);
const cities = require(`./cities`);
const { descriptors, places } = require(`./seedHelpers`);
require('dotenv').config();
const maptilerClient = require("@maptiler/client");
const maptilerApiKey = process.env.MAPTILER_API_KEY ;
maptilerClient.config.apiKey = maptilerApiKey;

mongoose.connect(`mongodb://localhost:27017/yelp-camp`,
    { useNewUrlParser: true, useUnifiedTopology: true, useCreateIndex: true })
    .then(() => {
        console.log(`mongooseからmongodbへの接続成功！！！！`)
    })
    .catch(err => {
        console.log(`mongooseからmongodbへの接続失敗！！！！`);
        console.log(err);
    });

const sample = (array) => array[Math.floor(Math.random() * array.length)]


const seedDB = async () => {
    await Campground.deleteMany({});
    for (let i = 0; i < 10; i++) {
        const randomCityIndex = Math.floor(Math.random() * cities.length);
        const price = Math.floor(Math.random() * 2000 + 1000)

        const camp = new Campground({
            author: `69ed071745a62a42ee64e4e5`,
            location: `${cities[randomCityIndex].prefecture}${cities[randomCityIndex].city}`,
            title: `${sample(descriptors)}・${sample(places)}`,
            image: `https://picsum.photos/400/300`,
            description: `吾輩は猫である。名前はまだ無い。どこで生れたかとんと見当がつかぬ。何でも薄暗いじめじめした所でニャーニャー泣いていた事だけは記憶している。吾輩はここで始めて人間というものを見た。しかもあとで聞くとそれは書生という人間中で一番獰悪な種族であったそうだ。この書生というのは時々我々を捕えて煮て食うという話である。しかしその当時は何という考もなかったから別段恐しいとも思わなかった。`,
            price: price,
            images: [
                {
                    url: 'https://res.cloudinary.com/daerghzuu/image/upload/v1778594180/YelpCamp/yefizhuxf5cf2fwng15o.jpg',
                    filename: 'YelpCamp/yefizhuxf5cf2fwng15o'
                },
                {
                    url: 'https://res.cloudinary.com/daerghzuu/image/upload/v1778594181/YelpCamp/vdpsvmhvrav5vipytxlw.jpg',
                    filename: 'YelpCamp/vdpsvmhvrav5vipytxlw'
                },
                {
                    url: 'https://res.cloudinary.com/daerghzuu/image/upload/v1778594182/YelpCamp/cpaf35ttj4syewmdejsc.jpg',
                    filename: 'YelpCamp/cpaf35ttj4syewmdejsc'
                }
            ]
        });

        const geoData = await maptilerClient.geocoding.forward(
            camp.location,
            { limit: 1 }
        );
        camp.geometry = geoData.features[0].geometry;
    
        await camp.save();
    }
    console.log(`mongodbへの保存完了`)
}

seedDB().then(() => {
    mongoose.connection.close();
    console.log(`mongodbへの接続を正常に切断しました`)
});

