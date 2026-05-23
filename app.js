if (process.env.NODE_ENV !== `production`){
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
const passport = require(`passport`)
const LocalStrategy = require(`passport-local`);
const User = require(`./models/user`);

const mongoSanitize = require(`express-mongo-sanitize`);

const userRoutes = require(`./routes/users`);
const campgroundsRoutes = require(`./routes/campground`);
const reviewRoutes = require(`./routes/review`);

mongoose.connect(`mongodb://localhost:27017/yelp-camp`,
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
const flash =  require(`connect-flash`);
const { default: passportLocalMongoose } = require("passport-local-mongoose");
app.use(mongoSanitize());

const sessionOptions = {
    secret: `mySecret`,
    resave: false,
    saveUninitialized: true,
    cookie: {
        httpOnly: true,
        maxAge: 1000 * 60 * 60 * 24 * 7
    }
};

app.use(session(sessionOptions));
app.use(flash());
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req,res,next)=>{
    console.log(req.query);
    res.locals.currentUser=req.user || null;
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

app.get(`/fakeUser`,async(req,res)=>{
    const user = new User({email:`a`,username:`i`})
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
    res.status(statusCode).render(`error`, { err })
})

app.listen(3000, () => {
    console.log(`ポート3000で受付中・・・・・・・・・・`)
})
