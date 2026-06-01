if (process.env.NODE_ENV !== `production`) {
    require(`dotenv`).config();
};

const express = require(`express`);
const app = express();
const path = require(`path`);
const mongoose = require(`mongoose`);
const ejsMate = require(`ejs-mate`);
const Joi = require(`joi`);
const methodOverride = require(`method-override`);
const ExpressError = require(`./utils/ExpressError`);
const session = require(`express-session`);
const {MongoStore} = require('connect-mongo');
const passport = require(`passport`)
const LocalStrategy = require(`passport-local`);
const User = require(`./models/user`);
const { validateStrictQuery } = require(`./middleware`);
const helmet = require(`helmet`);

dbUrl =process.env.DB_URL

// const mongoSanitize = require(`express-mongo-sanitize`);

const userRoutes = require(`./routes/users`);
const campgroundsRoutes = require(`./routes/campground`);
const reviewRoutes = require(`./routes/review`);

mongoose.connect(dbUrl,
    { useNewUrlParser: true, useUnifiedTopology: true, useCreateIndex: true, useFindAndModify: false })
    .then(() => {
        console.log(`mongooseからmongodbへの接続成功！！！！`)
    })
    .catch(err => {
        console.log(`mongooseからmongodbへの接続失敗！！！！`);
        console.log(err);
    });

app.engine(`ejs`, ejsMate);
app.set(`view engine`, `ejs`);
app.set(`views`, path.join(__dirname, `views`));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride(`_method`));
app.use(express.static(path.join(__dirname, `public`)));
const flash = require(`connect-flash`);
const { default: passportLocalMongoose } = require("passport-local-mongoose");
// app.use(mongoSanitize());

const store = MongoStore.create({
    mongoUrl: dbUrl,
    touchAfter: 24 * 60 * 60,  // 24時間ごとにセッションを更新
    crypto: {
        secret: 'mySecret'
    }
});

store.on(`error`, (e =>{
    console.log(`セッションストアエラー`,e)
}))


const sessionOptions = {
    store,
    name: `hoge`,
    secret: `mySecret`,
    resave: false,
    saveUninitialized: true,
    cookie: {
        httpOnly: true,
        maxAge: 1000 * 60 * 60 * 24 * 7
    }
};

// app.use(validateStrictQuery);
app.use(session(sessionOptions));
app.use(flash());


const scriptSrcUrls = [
    'https://api.maptiler.com',
    'https://cdn.maptiler.com',
    'https://cdn.jsdelivr.net'
];
const styleSrcUrls = [
    'https://api.maptiler.com',
    'https://cdn.maptiler.com',
    'https://cdn.jsdelivr.net'
];
const connectSrcUrls = [
    'https://api.maptiler.com', // 💡 MapTilerのタイルデータやAPIとの通信を許可
    'https://cdn.jsdelivr.net'
];
const fontSrcUrls = [
    'https://api.maptiler.com', // 💡 地図上の文字（フォント）を読み込むために追加
    'https://cdn.jsdelivr.net'
];
const imgSrcUrls = [
    `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/`,
    'https://images.unsplash.com',
    'https://api.maptiler.com' // 💡 サテライト画像（航空写真）などを読み込むために追加
];

app.use(helmet({
    contentSecurityPolicy: {
        directives: { // 👈 💡 コレ！！！この部屋の文字が抜けていたのが最大の原因！
            defaultSrc: [],
            connectSrc: ["'self'", ...connectSrcUrls],
            scriptSrc: ["'unsafe-inline'", "'self'", ...scriptSrcUrls],
            styleSrc: ["'self'", "'unsafe-inline'", ...styleSrcUrls],
            workerSrc: ["'self'", "blob:"],
            childSrc: ["blob:"],
            objectSrc: [],
            imgSrc: ["'self'", 'blob:', 'data:', ...imgSrcUrls],
            fontSrc: ["'self'", ...fontSrcUrls]
        }
    }
}));


app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next) => {
    res.locals.currentUser = req.user;
    res.locals.success = req.flash(`success`);
    res.locals.error = req.flash(`error`);
    next();
})

app.use(`/`, userRoutes);
app.use(`/campgrounds`, campgroundsRoutes);
app.use(`/campgrounds/:id/reviews`, reviewRoutes);


app.get(`/`, (req, res) => {
    res.render(`home`)
});

app.get(`/fakeUser`, async (req, res) => {
    const user = new User({ email: `a`, username: `i` })
    const newUser = await User.register(user, `message`);
    res.send(newUser);
})

app.all(/(.*)/, (req, res, next) => {
    next(new ExpressError(`ページが見つからなかった`, 404))
});

app.use((err, req, res, next) => {
    const { statusCode = 500 } = err;
    if (!err.message) {
        err.message = `何か問題が発生したぞ`;

    }

    res.locals.currentUser = req.user || null;
    res.locals.success = [];                   // ➔ 💡 【追加】成功メッセージ用ポケットを安全に空にする
    res.locals.error = [];

    res.status(statusCode).render(`error`, { err, message: err.message })

})

// app.listen(3000, () => {
//     console.log(`ポート3000で受付中・・・・・・・・・・`)
// })

const port = process.env.PORT || 3000;
app.listen(port, () => {
    console.log(`ポート:${port} で受付中・・・`);
});